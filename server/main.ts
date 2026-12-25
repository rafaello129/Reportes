import 'reflect-metadata'
import {
  Body,
  Controller,
  Get,
  Module,
  Post,
  Req,
  Res,
  ServiceUnavailableException,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { randomBytes } from 'node:crypto'
import express, { type Request, type Response } from 'express'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { credentials } from './account.js'
import { report, maxBytes, parseReport, activeId, publish, type Report } from './report.js'
import { cloud, configureStorage } from './storage.js'

const sessions = new Map<string, number>()
const duration = 8 * 3600
const token = (req: Request) =>
  req.headers.cookie?.match(/(?:^|;\s*)parleys=([a-f0-9]{64})(?:;|$)/)?.[1] || ''
let check: Awaited<ReturnType<typeof credentials>>

const authorized = (req: Request) => (sessions.get(token(req)) || 0) > Date.now()
const previews = new Map<string, { id: string; bytes: Buffer; data: Report; base: string | null }>()
let processing = false

@Controller('api')
class Reports {
  @Post('login')
  async login(@Body() body: unknown, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const { user, password } = (body || {}) as Record<string, unknown>
    if (
      typeof user !== 'string' ||
      typeof password !== 'string' ||
      !user ||
      user.length > 80 ||
      !password ||
      password.length > 256 ||
      !(await check.check(user, password))
    )
      throw new UnauthorizedException()
    previews.delete(token(req))
    sessions.delete(token(req))
    for (const [key, expiry] of sessions) if (expiry <= Date.now()) sessions.delete(key)
    const id = randomBytes(32).toString('hex')
    sessions.set(id, Date.now() + duration * 1000)
    res.cookie('parleys', id, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: duration * 1000,
      path: '/api',
      secure: cloud || req.secure,
    })
    return { ok: true }
  }

  @Post('password')
  async changePassword(@Req() req: Request, @Body() body: unknown) {
    if ((sessions.get(token(req)) || 0) <= Date.now()) throw new UnauthorizedException()
    const { previous, password } = (body || {}) as Record<string, unknown>
    if (
      typeof previous !== 'string' ||
      previous.length > 256 ||
      typeof password !== 'string' ||
      password.length < 12 ||
      password.length > 256 ||
      password === previous
    )
      throw new BadRequestException()
    if (!(await check.change(previous, password))) throw new UnauthorizedException()
    sessions.clear()
    previews.clear()
    return { ok: true }
  }

  @Post('logout')
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    previews.delete(token(req))
    sessions.delete(token(req))
    res.clearCookie('parleys', { path: '/api' })
    return { ok: true }
  }

  @Get('health')
  health() {
    return { ok: true }
  }

  @Post('report/preview')
  async preview(@Req() req: Request) {
    const session = token(req)
    if (!authorized(req)) throw new UnauthorizedException()
    if (!Buffer.isBuffer(req.body) || !req.body.length) throw new BadRequestException()
    if (processing) throw new ConflictException()
    processing = true
    try {
      const base = await activeId()
      const time = Number(req.headers['x-file-modified'])
      const modified =
        time > 0 && time <= Date.now() ? new Date(time).toISOString() : new Date().toISOString()
      const data = await parseReport(req.body, modified).catch(() => {
        throw new BadRequestException('Excel incompatible')
      })
      if (!authorized(req)) throw new UnauthorizedException()
      const id = randomBytes(24).toString('hex')
      // Dos borradores como máximo en el servicio gratuito. Cerrar una pestaña no bloquea la siguiente carga.
      previews.delete(session)
      if (previews.size >= 2) {
        const oldest = previews.keys().next().value
        if (oldest) previews.delete(oldest)
      }
      previews.set(session, { id, bytes: req.body, data, base })
      setTimeout(() => {
        if (previews.get(session)?.id === id) previews.delete(session)
      }, 600000).unref()
      return {
        id,
        records: data.rows.length,
        units: new Set(data.rows.map((r) => r.id)).size,
        sheets: data.sheets,
        undated: data.rows.filter((r) => !r.date).length,
        modified,
      }
    } finally {
      processing = false
    }
  }

  @Post('report/discard')
  discard(@Req() req: Request, @Body() body: unknown) {
    if (!authorized(req)) throw new UnauthorizedException()
    const session = token(req)
    if (previews.get(session)?.id === (body as { id?: unknown } | null)?.id) previews.delete(session)
    return { ok: true }
  }

  @Post('report/confirm')
  async commit(@Req() req: Request, @Body() body: unknown) {
    if (!authorized(req)) throw new UnauthorizedException()
    const session = token(req)
    const upload = previews.get(session)
    if (!upload || upload.id !== (body as { id?: unknown } | null)?.id || processing)
      throw new ConflictException()
    processing = true
    try {
      if (!(await publish(upload.bytes, upload.data, upload.base))) throw new ConflictException()
      previews.clear()
      return upload.data
    } catch (error) {
      if (error instanceof ConflictException) throw error
      throw new ServiceUnavailableException()
    } finally {
      processing = false
    }
  }

  @Get('report')
  async data(@Req() req: Request) {
    if ((sessions.get(token(req)) || 0) <= Date.now()) throw new UnauthorizedException()
    try {
      const result = await report()
      if (!result) throw new NotFoundException()
      return result
    } catch (error) {
      if (error instanceof NotFoundException) throw error
      throw new ServiceUnavailableException()
    }
  }
}

@Module({ controllers: [Reports] })
class AppModule {}

async function start() {
  await configureStorage()
  check = await credentials()
  const app = await NestFactory.create(AppModule, { logger: false })
  if (process.env.RENDER) app.getHttpAdapter().getInstance().set('trust proxy', 1)
  app.use(
    helmet({
      strictTransportSecurity: false,
      contentSecurityPolicy: { directives: { 'upgrade-insecure-requests': null } },
    }),
  )
  app.use('/api', (req: Request, res: Response, next: express.NextFunction) => {
    res.set('Cache-Control', 'no-store')
    if (req.method === 'POST' && req.headers['x-parleys'] !== '1') return res.sendStatus(403)
    next()
  })
  app.use('/api/login', rateLimit({ windowMs: 60000, limit: 8, skipSuccessfulRequests: true }))
  app.use('/api/password', rateLimit({ windowMs: 60000, limit: 8, skipSuccessfulRequests: true }))
  app.use(
    '/api/report/preview',
    (req: Request, res: Response, next: express.NextFunction) => {
      if (!authorized(req)) return res.sendStatus(401)
      if (!req.is('application/octet-stream')) return res.sendStatus(415)
      if (processing) return res.sendStatus(409)
      next()
    },
    rateLimit({ windowMs: 60000, limit: 6 }),
    express.raw({ type: 'application/octet-stream', limit: maxBytes, inflate: false }),
    (err: { status?: number }, _req: Request, res: Response, _next: express.NextFunction) => {
      res.sendStatus(err.status === 413 ? 413 : 400)
    },
  )
  app.use(express.static('dist'))
  await app.listen(Number(process.env.PORT || 3100), process.env.RENDER ? '0.0.0.0' : '127.0.0.1')
  console.log('DelValle · ' + (await app.getUrl()))
}
void start()

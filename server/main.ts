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
} from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { randomBytes } from 'node:crypto'
import express, { type Request, type Response } from 'express'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { credentials } from './account.js'
import { report } from './report.js'

const sessions = new Map<string, number>()
const duration = 8 * 3600
const token = (req: Request) =>
  req.headers.cookie?.match(/(?:^|;\s*)parleys=([a-f0-9]{64})(?:;|$)/)?.[1] || ''
let check: Awaited<ReturnType<typeof credentials>>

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
    sessions.delete(token(req))
    for (const [key, expiry] of sessions) if (expiry <= Date.now()) sessions.delete(key)
    const id = randomBytes(32).toString('hex')
    sessions.set(id, Date.now() + duration * 1000)
    res.cookie('parleys', id, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: duration * 1000,
      path: '/api',
      secure: req.secure,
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
    return { ok: true }
  }

  @Post('logout')
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    sessions.delete(token(req))
    res.clearCookie('parleys', { path: '/api' })
    return { ok: true }
  }

  @Get('report')
  async data(@Req() req: Request) {
    if ((sessions.get(token(req)) || 0) <= Date.now()) throw new UnauthorizedException()
    try {
      return await report()
    } catch {
      throw new ServiceUnavailableException()
    }
  }
}

@Module({ controllers: [Reports] })
class AppModule {}

async function start() {
  check = await credentials()
  const app = await NestFactory.create(AppModule, { logger: false })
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
  app.use(express.static('dist'))
  await app.listen(Number(process.env.PORT || 3100), '127.0.0.1')
  console.log('DelValle · ' + (await app.getUrl()))
}
void start()

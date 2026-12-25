import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

const root = join(process.env.LOCALAPPDATA || homedir(), 'ParleysReportes')
const url = process.env.SUPABASE_URL?.replace(/\/$/, '')
const secret = process.env.SUPABASE_SECRET_KEY
export const cloud = Boolean(process.env.RENDER || url || secret)
const bucket = 'delvalle'
const excelType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

async function storage(path: string, method = 'GET', content?: Buffer, overwrite = false) {
  const headers = new Headers({ apikey: secret! })
  if (secret!.startsWith('ey')) headers.set('Authorization', 'Bearer ' + secret)
  if (content) {
    headers.set('Content-Type', path.endsWith('.json') ? 'application/json' : excelType)
    headers.set('x-upsert', String(overwrite))
    headers.set('Cache-Control', 'max-age=0')
  }
  const result = await fetch(url + '/storage/v1/' + path, {
    method,
    headers,
    body: content && new Uint8Array(content),
    signal: AbortSignal.timeout(25000),
    redirect: 'error',
  })
  if (method === 'GET' && path.startsWith('object/') && [400, 404].includes(result.status)) {
    const error = await result.json()
    if (String(error.statusCode) === '404' && /object not found|no such key/i.test(error.message)) return null
  }
  if (!result.ok) throw Error('Supabase Storage: ' + result.status)
  return Buffer.from(await result.arrayBuffer())
}

export async function configureStorage() {
  if (!cloud) return
  if (!url || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) || !secret) {
    throw Error('Configura SUPABASE_URL y SUPABASE_SECRET_KEY en el servidor.')
  }
  const meta = await storage('bucket/' + bucket)
  if (!meta || JSON.parse(meta.toString()).public !== false)
    throw Error('Se necesita el bucket privado delvalle.')
}

export async function readPrivate(name: string): Promise<Buffer | null> {
  if (cloud) return storage('object/authenticated/' + bucket + '/' + name + '?v=' + randomUUID())
  try {
    return await readFile(join(root, name))
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw err
  }
}

export async function writePrivate(name: string, content: Buffer, overwrite = false) {
  if (cloud) {
    await storage('object/' + bucket + '/' + name, 'POST', content, overwrite)
    return
  }
  await mkdir(root, { recursive: true, mode: 0o700 })
  const target = join(root, name)
  const temp = target + '.' + randomUUID() + '.tmp'
  try {
    await writeFile(temp, content, { flag: 'wx', mode: 0o600 })
    await rename(temp, target)
  } finally {
    await rm(temp, { force: true })
  }
}

export async function removeWorkbook(id: string) {
  if (!/^[a-f0-9-]{36}$/.test(id)) throw Error('Versión inválida')
  if (cloud) await storage('object/' + bucket + '/' + id + '.xlsx', 'DELETE')
  else await rm(join(root, id + '.xlsx'), { force: true })
}

import { hash, verify } from '@node-rs/argon2'
import { mkdirSync, readFileSync, writeFileSync, existsSync, renameSync, rmSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { randomBytes } from 'node:crypto'
import { cloud, readPrivate, writePrivate } from './storage.js'

const folder = join(process.env.LOCALAPPDATA || homedir(), 'ParleysReportes')
const account = join(folder, 'cuenta.json')
const initial = join(folder, 'acceso-inicial.txt')

const digest = (password: string) => hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 })

export async function credentials() {
  let stored = cloud ? await readPrivate('account.json') : null
  if (cloud && !stored) {
    const password = process.env.ADMIN_PASSWORD
    if (!password || password.length < 12 || password.length > 256)
      throw Error('Configura ADMIN_PASSWORD para iniciar la cuenta.')
    stored = Buffer.from(JSON.stringify({ user: 'admin', passwordHash: await digest(password) }))
    await writePrivate('account.json', stored)
  }
  if (!cloud) mkdirSync(folder, { recursive: true, mode: 0o700 })
  if (!cloud && !existsSync(account)) {
    const password = randomBytes(18).toString('base64url')
    const user = 'admin'
    const passwordHash = await digest(password)
    writeFileSync(initial, 'Usuario: ' + user + '\nContraseña: ' + password + '\n', {
      flag: 'wx',
      mode: 0o600,
    })
    writeFileSync(account, JSON.stringify({ user, passwordHash }), { flag: 'wx', mode: 0o600 })
  }
  let { user, passwordHash } = JSON.parse((stored ?? readFileSync(account)).toString('utf8'))
  let changing = false
  return {
    async check(name: string, password: string) {
      const original = passwordHash
      return (await verify(original, password)) && user === name && original === passwordHash
    },
    async change(previous: string, password: string) {
      const original = passwordHash
      if (!(await verify(original, previous))) return false
      const next = await digest(password)
      if (original !== passwordHash) return false
      if (changing) return false
      changing = true
      try {
        const content = JSON.stringify({ user, passwordHash: next })
        if (cloud) await writePrivate('account.json', Buffer.from(content), true)
        else {
          const temp = account + '.tmp'
          writeFileSync(temp, content, { mode: 0o600 })
          renameSync(temp, account)
          rmSync(initial, { force: true })
        }
        passwordHash = next
        return true
      } finally {
        changing = false
      }
    },
  }
}

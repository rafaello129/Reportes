import { hash, verify } from '@node-rs/argon2'
import { mkdirSync, readFileSync, writeFileSync, existsSync, renameSync, rmSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { randomBytes } from 'node:crypto'

const folder = join(process.env.LOCALAPPDATA || homedir(), 'ParleysReportes')
const account = join(folder, 'cuenta.json')
const initial = join(folder, 'acceso-inicial.txt')

const digest = (password: string) => hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 })

export async function credentials() {
  mkdirSync(folder, { recursive: true, mode: 0o700 })
  if (!existsSync(account)) {
    const password = randomBytes(18).toString('base64url')
    const user = 'admin'
    const passwordHash = await digest(password)
    writeFileSync(initial, 'Usuario: ' + user + '\nContraseña: ' + password + '\n', {
      flag: 'wx',
      mode: 0o600,
    })
    writeFileSync(account, JSON.stringify({ user, passwordHash }), { flag: 'wx', mode: 0o600 })
  }
  let { user, passwordHash } = JSON.parse(readFileSync(account, 'utf8'))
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
      const temp = account + '.tmp'
      writeFileSync(temp, JSON.stringify({ user, passwordHash: next }), { mode: 0o600 })
      renameSync(temp, account)
      passwordHash = next
      rmSync(initial, { force: true })
      return true
    },
  }
}

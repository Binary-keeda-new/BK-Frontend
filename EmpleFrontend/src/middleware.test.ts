import { beforeAll, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { exportJWK, generateKeyPair, SignJWT, createLocalJWKSet, type KeyLike } from 'jose'
import { descopeKeysUrl, isGenuineSessionToken } from '@/shared/utils/verifySessionToken'

// Serves test keys to the middleware in place of Descope's key endpoint.
const served = vi.hoisted(() => ({ keys: [] as import('jose').JWK[] }))
vi.mock('jose', async (importOriginal) => {
  const jose = await importOriginal<typeof import('jose')>()
  return {
    ...jose,
    createRemoteJWKSet: () => {
      const resolve: ReturnType<typeof jose.createLocalJWKSet> = (header, token) =>
        jose.createLocalJWKSet({ keys: served.keys })(header, token)
      return resolve
    },
  }
})

const PROJECT = 'Ptestproject'
let privateKey: KeyLike
let otherKey: KeyLike
let keys: ReturnType<typeof createLocalJWKSet>

beforeAll(async () => {
  const pair = await generateKeyPair('RS256')
  privateKey = pair.privateKey
  otherKey = (await generateKeyPair('RS256')).privateKey
  keys = createLocalJWKSet({
    keys: [{ ...(await exportJWK(pair.publicKey)), kid: 'k1', alg: 'RS256' }],
  })
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

const sign = (
  { iss = PROJECT, sub = 'user-1', exp = '1h', key }: { iss?: string; sub?: string; exp?: string | number; key?: KeyLike } = {}
) =>
  new SignJWT({})
    .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
    .setIssuer(iss)
    .setSubject(sub)
    .setExpirationTime(exp)
    .sign(key ?? privateKey)

describe('session token check', () => {
  const check = (token?: string) => isGenuineSessionToken(token, PROJECT, keys)

  it('accepts a token from this project, in either issuer form', async () => {
    expect(await check(await sign())).toBe(true)
    expect(await check(await sign({ iss: `https://api.descope.com/v1/apps/${PROJECT}` }))).toBe(true)
  })
  it('accepts an expired but genuine token so the browser can refresh it', async () => {
    expect(await check(await sign({ exp: 1_000_000 }))).toBe(true)
  })
  it('rejects missing, malformed and unsigned tokens', async () => {
    const part = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
    for (const token of [
      undefined,
      '',
      'x',
      'a.b.c',
      `${part({ alg: 'none' })}.${part({ iss: PROJECT, sub: 'u' })}.`,
    ]) {
      expect(await check(token)).toBe(false)
    }
  })
  it('rejects a wrong key, altered payload, other project or empty subject', async () => {
    const [head, , signature] = (await sign()).split('.')
    const forged = Buffer.from(JSON.stringify({ iss: PROJECT, sub: 'someone-else' })).toString('base64url')
    expect(await check(await sign({ key: otherKey }))).toBe(false)
    expect(await check(`${head}.${forged}.${signature}`)).toBe(false)
    expect(await check(await sign({ iss: 'Pother' }))).toBe(false)
    expect(await check(await sign({ sub: '' }))).toBe(false)
  })
  it('rejects everything when the project ID is missing or keys cannot be loaded', async () => {
    const token = await sign()
    expect(await isGenuineSessionToken(token, undefined, keys)).toBe(false)
    const unavailable = async () => {
      throw new Error('network down')
    }
    expect(await isGenuineSessionToken(token, PROJECT, unavailable)).toBe(false)
  })
  it('builds regional key URLs from long project IDs', () => {
    expect(descopeKeysUrl('P'.padEnd(28, 'a'))).toContain('https://api.descope.com/v2/keys/')
    expect(descopeKeysUrl('Puse1'.padEnd(32, 'a'))).toContain('https://api.use1.descope.com/v2/keys/')
  })
})

describe('middleware routing', () => {
  let run: (path: string, cookies?: Record<string, string>) => Promise<string>
  let valid: string

  beforeAll(async () => {
    vi.stubEnv('NEXT_PUBLIC_DESCOPE_PROJECT_ID', PROJECT)
    const pair = await generateKeyPair('RS256')
    const jwk = { ...(await exportJWK(pair.publicKey)), kid: 'k2', alg: 'RS256' }
    served.keys = [jwk]
    valid = await new SignJWT({})
      .setProtectedHeader({ alg: 'RS256', kid: 'k2' })
      .setIssuer(PROJECT)
      .setSubject('user-1')
      .sign(pair.privateKey)
    const { middleware } = await import('./middleware')
    run = async (path, cookies = {}) => {
      const cookie = Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ')
      const response = await middleware(
        new NextRequest(`http://localhost:3000${path}`, { headers: cookie ? { cookie } : {} })
      )
      const location = response.headers.get('location')
      return location ? new URL(location).pathname : 'allowed'
    }
  })

  const privateUser = ['/user', '/user/practice', '/user/practice/quiz/a/b', '/user/dashboard', '/user/resources', '/user/tech-shop']
  const admin = ['/dashboard', '/dashboard/x', '/admin/profiles', '/quiz', '/quiz/1', '/test', '/question-bank/1', '/coding-problems', '/sessions', '/tech-shop']
  const open = ['/', '/resources', '/resources/blogs', '/jobs', '/auth/login', '/team', '/terms', '/u/name', '/user/sessions', '/user/events/1', '/user/visualizer/basics', '/testimonials']

  it('sends signed-out and forged sessions to login', async () => {
    for (const path of [...privateUser, ...admin]) {
      expect(await run(path), path).toBe('/auth/login')
      expect(await run(path, { DS: 'forged', app_role: 'admin' }), path).toBe('/auth/login')
    }
  })
  it('leaves public pages open', async () => {
    for (const path of open) expect(await run(path), path).toBe('allowed')
  })
  it('gives the browser-controlled role cookie no say', async () => {
    // The admin check happens against the backend, in AdminGate
    for (const path of [...privateUser, ...admin]) {
      for (const app_role of ['admin', 'user', 'anything']) {
        expect(await run(path, { DS: valid, app_role }), path).toBe('allowed')
        expect(await run(path, { app_role }), path).toBe('/auth/login')
      }
      expect(await run(path, { DS: valid }), path).toBe('allowed')
    }
  })
  it('redirects /events to the public events pages', async () => {
    expect(await run('/events')).toBe('/user/events')
    expect(await run('/events/techfest')).toBe('/user/events/techfest')
  })
})

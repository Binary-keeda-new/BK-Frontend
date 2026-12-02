import { describe, expect, it, vi } from 'vitest'
import { checkAdminAccess, sessionSubject } from './adminAccess'

const reply = (status: number, body: unknown = {}) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch

describe('checkAdminAccess', () => {
  it('accepts only the role the backend reports as admin', async () => {
    expect(await checkAdminAccess('t', reply(200, { user: { role: 'admin' } }))).toBe('admin')
    expect(await checkAdminAccess('t', reply(200, { data: { user: { role: 'admin' } } }))).toBe('admin')
    for (const role of ['user', 'ADMIN', 'superadmin', '']) {
      expect(await checkAdminAccess('t', reply(200, { user: { role } })), role).toBe('not-admin')
    }
  })

  it('sends the session token to the backend', async () => {
    const fetcher = reply(200, { user: { role: 'admin' } })
    await checkAdminAccess('the-token', fetcher)
    const [url, init] = vi.mocked(fetcher).mock.calls[0]
    expect(String(url)).toMatch(/\/api\/v1\/users\/me$/)
    expect(init?.headers).toEqual({ Authorization: 'Bearer the-token' })
  })

  it('treats rejected and missing sessions as signed out', async () => {
    expect(await checkAdminAccess('expired', reply(401))).toBe('signed-out')
    const fetcher = reply(200)
    expect(await checkAdminAccess('', fetcher)).toBe('signed-out')
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('never grants access when the answer is unclear', async () => {
    expect(await checkAdminAccess('t', reply(403))).toBe('not-admin')
    for (const status of [404, 429, 500, 503]) {
      expect(await checkAdminAccess('t', reply(status, { user: { role: 'admin' } }))).toBe('unavailable')
    }
    expect(await checkAdminAccess('t', reply(200, {}))).toBe('unavailable')
    const html = vi.fn(async () => new Response('<html>', { status: 200 })) as unknown as typeof fetch
    expect(await checkAdminAccess('t', html)).toBe('unavailable')
    const offline = vi.fn(async () => { throw new TypeError('offline') }) as unknown as typeof fetch
    expect(await checkAdminAccess('t', offline)).toBe('unavailable')
  })
})

describe('sessionSubject', () => {
  it('reads the user from a token and tolerates malformed input', () => {
    const token = `x.${Buffer.from(JSON.stringify({ sub: 'user-1' })).toString('base64url')}.y`
    expect(sessionSubject(token)).toBe('user-1')
    for (const bad of ['', 'x', 'a.b.c']) expect(sessionSubject(bad)).toBe('')
  })
})

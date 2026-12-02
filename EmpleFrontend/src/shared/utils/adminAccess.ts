// Asks the backend whether a session belongs to an administrator. The answer
// comes from the backend's own user record, the same source its admin APIs use.
// Nothing stored in the browser (cookie or localStorage) takes part.

export type AdminAccess = 'admin' | 'not-admin' | 'signed-out' | 'unavailable'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

/** Never throws. Anything other than a clear answer is 'unavailable'. */
export async function checkAdminAccess(
  sessionToken: string,
  fetcher: typeof fetch = fetch
): Promise<AdminAccess> {
  if (!sessionToken) return 'signed-out'

  try {
    const response = await fetcher(`${API_BASE_URL}/api/v1/users/me`, {
      headers: { Authorization: `Bearer ${sessionToken}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    })

    // The backend rejects expired and invalid sessions
    if (response.status === 401) return 'signed-out'
    if (response.status === 403) return 'not-admin'
    if (!response.ok) return 'unavailable'

    const body = await response.json()
    const role = (body?.user ?? body?.data?.user ?? body?.data)?.role
    if (typeof role !== 'string') return 'unavailable'
    return role === 'admin' ? 'admin' : 'not-admin'
  } catch {
    return 'unavailable'
  }
}

/** The user a session token belongs to. Used only to notice an account change. */
export function sessionSubject(sessionToken: string): string {
  try {
    const payload = sessionToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const subject = JSON.parse(atob(payload)).sub
    return typeof subject === 'string' ? subject : ''
  } catch {
    return ''
  }
}

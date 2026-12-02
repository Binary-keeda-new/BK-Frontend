// Server-side check of the Descope session cookie, used by the middleware.
//
// It proves the token was signed by this Descope project. It deliberately does
// NOT enforce expiry: the `DS` cookie outlives the session JWT inside it, and the
// browser SDK refreshes that JWT after the page loads. Rejecting expired tokens
// here would sign returning users out. The backend still enforces expiry on
// every API call.
import { compactVerify, createRemoteJWKSet, type CompactVerifyGetKey } from 'jose'

/** Project IDs of 32+ characters carry their region in characters 2–5. */
export const descopeKeysUrl = (projectId: string) => {
  const region = projectId.length >= 32 ? `${projectId.slice(1, 5)}.` : ''
  return `https://api.${region}descope.com/v2/keys/${projectId}`
}

/** Descope issues either the bare project ID or a URL containing it. */
const issuedBy = (issuer: unknown, projectId: string) =>
  typeof issuer === 'string' && issuer.split('/').filter(Boolean).slice(-2).includes(projectId)

const keySets = new Map<string, CompactVerifyGetKey>()

const remoteKeys = (projectId: string) => {
  let keys = keySets.get(projectId)
  if (!keys) {
    keys = createRemoteJWKSet(new URL(descopeKeysUrl(projectId)))
    keySets.set(projectId, keys)
  }
  return keys
}

/** Returns false for anything unverifiable, including when the keys cannot be fetched. */
export async function isGenuineSessionToken(
  token: string | undefined,
  projectId: string | undefined,
  getKey?: CompactVerifyGetKey
): Promise<boolean> {
  if (!token || !projectId) return false

  try {
    const { payload } = await compactVerify(token, getKey ?? remoteKeys(projectId), {
      algorithms: ['RS256'],
    })
    const claims = JSON.parse(new TextDecoder().decode(payload))
    return issuedBy(claims?.iss, projectId) && typeof claims.sub === 'string' && claims.sub !== ''
  } catch (error) {
    // The token itself is never logged.
    console.warn('Session check failed:', (error as { code?: string }).code ?? (error as Error).message)
    return false
  }
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

/**
 * Resolves a stored image path/URL to a renderable browser URL.
 * - Preserves absolute http(s), data:, and blob: URLs without double-prefixing.
 * - Prefixes relative paths (e.g. "/uploads/...") with NEXT_PUBLIC_API_URL.
 */
export function resolveImageUrl(path?: string | null): string {
  if (!path || typeof path !== 'string') return '';
  const trimmed = path.trim();
  if (!trimmed) return '';

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  const normalizedBase = API_BASE_URL.replace(/\/+$/, '');
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${normalizedBase}${normalizedPath}`;
}

/**
 * Returns true if the URL is a temporary browser object URL (blob:),
 * which must never be persisted to the backend database.
 */
export function isTemporaryBlobUrl(url?: string | null): boolean {
  return typeof url === 'string' && url.trim().startsWith('blob:');
}


/** True for URLs pointing at the developer machine (localhost / loopback). */
export function isLocalhostUrl(url?: string | null): boolean {
  if (typeof url !== 'string') return false;
  return /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:\d+)?(\/|$)/i.test(url.trim());
}

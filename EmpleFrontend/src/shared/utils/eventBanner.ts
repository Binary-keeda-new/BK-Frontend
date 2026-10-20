/**
 * Utility functions for normalizing and validating Event banner URLs.
 */

/**
 * Normalizes an event banner URL.
 * Converts GitHub blob/raw webpage links:
 *   https://github.com/:owner/:repo/blob/:branch/:filePath...
 *   https://github.com/:owner/:repo/raw/:branch/:filePath...
 * into direct raw image URLs:
 *   https://raw.githubusercontent.com/:owner/:repo/:branch/:filePath...
 *
 * Preserves direct image URLs from other public hosts (Unsplash, Imgur, S3, Cloudinary, etc.)
 */
export function normalizeBannerUrl(url?: string | null): string {
  if (!url || typeof url !== 'string') return ''
  const trimmed = url.trim()
  if (!trimmed) return ''

  try {
    const parsed = new URL(trimmed)
    const hostname = parsed.hostname.toLowerCase()

    // GitHub repository blob or raw webpage URLs
    if (hostname === 'github.com' || hostname === 'www.github.com') {
      const pathParts = parsed.pathname.split('/').filter(Boolean)
      // Expecting: [owner, repo, 'blob' | 'raw', branch, ...restOfPath]
      if (pathParts.length >= 4 && (pathParts[2] === 'blob' || pathParts[2] === 'raw')) {
        const owner = pathParts[0]
        const repo = pathParts[1]
        const branchAndPath = pathParts.slice(3).join('/')
        return `https://raw.githubusercontent.com/${owner}/${repo}/${branchAndPath}`
      }
    }

    return trimmed
  } catch {
    return trimmed
  }
}

/**
 * Checks whether the URL is a GitHub blob/raw webpage URL that can be normalized.
 */
export function isGitHubBlobUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false
  try {
    const parsed = new URL(url.trim())
    const hostname = parsed.hostname.toLowerCase()
    if (hostname === 'github.com' || hostname === 'www.github.com') {
      const pathParts = parsed.pathname.split('/').filter(Boolean)
      return pathParts.length >= 4 && (pathParts[2] === 'blob' || pathParts[2] === 'raw')
    }
    return false
  } catch {
    return false
  }
}

/**
 * Validates that the input is a valid HTTP or HTTPS URL.
 */
export function isValidHttpUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false
  try {
    const parsed = new URL(url.trim())
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

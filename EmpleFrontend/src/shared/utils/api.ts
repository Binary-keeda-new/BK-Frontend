import { getSessionToken } from '@descope/web-js-sdk'
import { getDeviceId } from './deviceId'

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export const parseJsonResponse = async <T>(res: Response): Promise<T> => {
  const contentType = res.headers.get('content-type') || ''

  if (!contentType.includes('application/json')) {
    const text = await res.text()

    const cleaned = text
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

    throw new Error(cleaned.slice(0, 140) || 'Server did not return JSON')
  }

  const data = await res.json()

  if (!res.ok) {
    if (data?.code === 'FORCE_LOGOUT') {
      localStorage.removeItem('token')
      localStorage.removeItem('role')
      localStorage.removeItem('sessionExpiry')
      window.location.replace('/auth/login?notice=force_logout')
    }

    // Extract exact message from backend validation or general error
    let errorMsg = data?.message || data?.error
    const fieldErrors: { path: string; msg: string }[] = Array.isArray(data?.errors)
      ? data.errors.map((e: { path?: string; param?: string; msg?: string; message?: string }) => ({
          path: e.path || e.param || '',
          msg: e.msg || e.message || 'Invalid value',
        }))
      : []
    if (!errorMsg && fieldErrors.length > 0) {
      errorMsg = fieldErrors.map((e) => (e.path ? `${e.path}: ${e.msg}` : e.msg)).join('; ')
    }

    const apiError = new Error(errorMsg || `Request failed with status ${res.status}`) as Error & {
      status?: number
      fieldErrors?: { path: string; msg: string }[]
    }
    apiError.status = res.status
    apiError.fieldErrors = fieldErrors
    throw apiError
  }

  return data
}

export function buildApiUrl(path: string) {
  return `${API_BASE_URL}${path}`
}

export function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (typeof window !== 'undefined') {
    let token: string | null = null

    try {
      token = getSessionToken()
    } catch {
      token = null
    }

    if (!token) {
      token = localStorage.getItem('token')
    }

    if (!token && typeof document !== 'undefined') {
      const match = document.cookie.match(/(?:^|;\s*)DS=([^;]+)/)
      if (match) {
        token = decodeURIComponent(match[1])
      }
    }

    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    headers['x-device-id'] = getDeviceId()
  }

  return headers
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(buildApiUrl(path), {
    ...init,
    headers: {
      ...getAuthHeaders(),
      ...(init?.headers || {}),
    },
    credentials: 'include',
    cache: 'no-store',
  })

  return parseJsonResponse<T>(res)
}
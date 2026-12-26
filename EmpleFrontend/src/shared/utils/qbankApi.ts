import { apiRequest } from '@/shared/utils/api'

export type ApiEnvelope<T, Extra = object> = {
  success: boolean
  message: string
  data: T
} & Extra

/** apiRequest with a clear message when the server lacks the Question Bank routes. */
export async function qbankRequest<T>(path: string, init?: RequestInit): Promise<T> {
  try {
    return await apiRequest<T>(path, init)
  } catch (error) {
    if (error instanceof Error && error.message === 'Route not found') {
      throw new Error('The Question Bank service is not available on this server yet.')
    }
    if (error instanceof TypeError) {
      throw new Error('Could not reach the server. Check your connection and try again.')
    }
    throw error
  }
}

export const jsonBody = (method: 'POST' | 'PUT' | 'PATCH', body: unknown): RequestInit => ({
  method,
  body: JSON.stringify(body),
})

export const queryString = (params: Record<string, string | number | boolean | null | undefined>) => {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '' && value !== false) {
      query.set(key, String(value))
    }
  }
  const text = query.toString()
  return text ? `?${text}` : ''
}

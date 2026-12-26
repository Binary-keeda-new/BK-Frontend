import { apiRequest } from '@/shared/utils/api'
import { CurrentUser } from '@/shared/types/auth.types'

type MeResponse = {
  success?: boolean
  message?: string
  user?: CurrentUser
  data?: any
}

export const getCurrentUser = async (token?: string | null): Promise<CurrentUser | null> => {
  try {
    const headers: Record<string, string> = {}
    const tokenToUse = token || (typeof window !== 'undefined' ? localStorage.getItem('token') : null)
    if (tokenToUse) {
      headers.Authorization = `Bearer ${tokenToUse}`
    }
    const data = await apiRequest<any>('/api/v1/users/me', { headers })
    const user = data?.user || data?.data?.user || data?.data
    if (user && (user.id || user._id || user.email || user.role)) {
      return {
        id: user.id || user._id || '',
        descopeId: user.descopeId || '',
        email: user.email || '',
        role: user.role || 'user',
      }
    }
    return user || null
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.warn('getCurrentUser skipped/failed:', message)
    return null
  }
}
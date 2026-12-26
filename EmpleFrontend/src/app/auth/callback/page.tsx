'use client'

import { useEffect, useRef, useState } from 'react'
import { useDescope } from '@descope/nextjs-sdk/client';
import { getSessionToken } from '@descope/web-js-sdk'
import { getDeviceId, getDeviceLabel } from '@/shared/utils/deviceId'

export default function CallbackPage() {
  const sdk = useDescope()
  const [statusMessage, setStatusMessage] = useState('Signing you in...')
  const handledRef = useRef(false)

  useEffect(() => {
    // Prevent double execution under React StrictMode or duplicate effect triggers
    if (handledRef.current) return
    handledRef.current = true

    const handleCallback = async () => {
      try {
        const params = new URLSearchParams(window.location.search)
        const code = params.get('code')

        if (!code) {
          window.location.replace('/auth/login?error=missing_code')
          return
        }

        const resp = await sdk.oauth.exchange(code)
        if (!resp?.ok) {
          window.location.replace('/auth/login?error=exchange_failed')
          return
        }

        const token = getSessionToken()
        if (!token) {
          window.location.replace('/auth/login?error=no_token')
          return
        }

        const storedIntent = sessionStorage.getItem('oauth_intent')
        const intent = storedIntent || 'login'
        const provider = sessionStorage.getItem('oauth_provider') || undefined

        if (!storedIntent) {
          console.warn('OAuth callback missing oauth_intent in sessionStorage; defaulting to login.')
        }

        const syncRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/users/sync`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            intent,
            provider,
            deviceId: getDeviceId(),
            deviceLabel: getDeviceLabel(),
          }),
        })

        if (syncRes.status === 404) {
          const body = await syncRes.json().catch(() => ({}))
          console.warn('OAuth /users/sync returned 404:', { code: body?.code || null, intent, provider: provider || null })
          if (body?.code === 'NO_ACCOUNT_FOUND') {
            // Requirement: tell the user, then send them to the signup page
            // to complete signup themselves — no auto-completion.
            setStatusMessage('No credential found. Redirecting you to sign up...')
            sessionStorage.setItem('auth_notice', 'No credential found. Please sign up to continue.')
            sessionStorage.removeItem('oauth_intent')
            sessionStorage.removeItem('oauth_provider')
            setTimeout(() => window.location.replace('/auth/signup'), 1200)
            return
          }
        }

        if (syncRes.status === 409) {
          const body = await syncRes.json().catch(() => ({}))
          console.warn('OAuth /users/sync returned 409:', { code: body?.code || null, existingProvider: body?.authProvider || null })
          if (body?.code === 'EMAIL_ALREADY_IN_USE') {
            await sdk.logout().catch(() => {})
            sessionStorage.removeItem('oauth_intent')
            sessionStorage.removeItem('oauth_provider')
            window.location.replace(`/auth/login?error=email_in_use&provider=${encodeURIComponent(body.authProvider || '')}`)
            return
          }
        }
        if (!syncRes.ok) {
          const errBody = await syncRes.json().catch(() => ({}))
          console.warn('OAuth /users/sync failed:', { status: syncRes.status, code: errBody?.code || null, message: errBody?.message || null })
          window.location.replace('/auth/login?error=sync_failed')
          return
        }

        const syncData = await syncRes.json().catch(() => ({}))
        const syncUser = syncData?.data?.user || syncData?.user || syncData?.data

        if (syncUser?.authProvider === 'password' && syncUser?.isEmailVerified === false) {
          await sdk.logout().catch(() => {})
          sessionStorage.removeItem('oauth_intent')
          sessionStorage.removeItem('oauth_provider')
          window.location.replace(`/auth/check-email?email=${encodeURIComponent(syncUser?.email || '')}`)
          return
        }

        if (syncData?.isNewUser) {
          localStorage.setItem('show_signup_bonus', 'true')
        }

        let detectedRole = syncUser?.role

        try {
          const meRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/users/me`, {
            method: 'GET',
            headers: { Authorization: `Bearer ${token}` },
            credentials: 'include',
          })

          if (meRes.ok) {
            const meData = await meRes.json().catch(() => ({}))
            const meUser = meData?.user || meData?.data?.user || meData?.data
            detectedRole = meUser?.role || meData?.role || detectedRole
          }
        } catch (err) {
          console.warn('Callback /me check failed:', err)
        }

        const finalRole = detectedRole === 'admin' ? 'admin' : 'user'

        const expiry = Date.now() + 3 * 24 * 60 * 60 * 1000
        localStorage.setItem('token', token)
        localStorage.setItem('role', finalRole)
        localStorage.setItem('sessionExpiry', expiry.toString())

        // Set app_role cookie so Next.js middleware can enforce admin route protection server-side
        document.cookie = `app_role=${finalRole}; path=/; max-age=${3 * 24 * 60 * 60}; SameSite=Lax${
          window.location.protocol === 'https:' ? '; Secure' : ''
        }`

        sessionStorage.removeItem('oauth_intent')
        sessionStorage.removeItem('oauth_provider')
        const authRedirect = sessionStorage.getItem('auth_redirect')
        sessionStorage.removeItem('auth_redirect')

        if (finalRole === 'admin') {
          if (authRedirect && (authRedirect.startsWith('/dashboard') || authRedirect.startsWith('/admin'))) {
            window.location.replace(authRedirect)
          } else {
            window.location.replace('/dashboard')
          }
        } else {
          if (authRedirect && authRedirect.startsWith('/') && !authRedirect.startsWith('//') && !authRedirect.startsWith('/dashboard') && !authRedirect.startsWith('/admin')) {
            window.location.replace(authRedirect)
          } else {
            window.location.replace('/user/dashboard')
          }
        }
      } catch (err) {
        console.error('Callback error:', err)
        window.location.replace('/auth/login?error=failed')
      }
    }

    handleCallback()
  }, [sdk])

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', textAlign: 'center', padding: '0 20px' }}>
      {statusMessage}
    </div>
  )
}
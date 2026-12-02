'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useDescope, useSession } from '@descope/nextjs-sdk/client'
import { useAppAuth } from '@/providers/AppAuthProvider'
import { checkAdminAccess, sessionSubject, type AdminAccess } from '@/shared/utils/adminAccess'

/**
 * Renders admin screens only after the backend has confirmed that the signed-in
 * user is an administrator. This protects what is shown; the backend still
 * authorizes every request on its own.
 */
export default function AdminGate({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const sdk = useDescope()
  const { sessionToken, isSessionLoading } = useSession()
  const { refreshUser } = useAppAuth()
  const [result, setResult] = useState<{ subject: string; access: AdminAccess } | null>(null)
  const [attempt, setAttempt] = useState(0)

  const subject = sessionToken ? sessionSubject(sessionToken) : ''

  useEffect(() => {
    if (isSessionLoading) return
    if (!sessionToken) {
      router.replace('/auth/login')
      return
    }

    let active = true

    const verify = async () => {
      let access = await checkAdminAccess(sessionToken)

      // The token may simply have expired: refresh the session once and ask again
      if (access === 'signed-out') {
        const refreshed = await sdk.refresh().catch(() => undefined)
        const token = refreshed?.ok ? refreshed.data?.sessionJwt : undefined
        if (token) access = await checkAdminAccess(token)
      }
      if (!active) return

      setResult((previous) =>
        // A passing network error must not close a screen that was already
        // confirmed for this user, or unsaved work would be lost
        access === 'unavailable' && previous?.subject === subject && previous.access === 'admin'
          ? previous
          : { subject, access }
      )
      if (access === 'signed-out') router.replace('/auth/login')
      if (access === 'not-admin') router.replace('/user/dashboard')
    }

    verify()
    return () => {
      active = false
    }
  }, [isSessionLoading, sessionToken, subject, attempt, router, sdk])

  // A session token changes at every refresh, so the screen stays open while the
  // same user is checked again, and closes as soon as the user changes
  if (sessionToken && result?.subject === subject && result.access === 'admin') {
    return <>{children}</>
  }

  const unavailable = result?.subject === subject && result.access === 'unavailable'

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      {unavailable ? (
        <>
          <p role="alert">We could not confirm your access. Check your connection and try again.</p>
          <button
            type="button"
            className="rounded-lg bg-[rgb(241,90,34)] px-4 py-2 text-sm font-semibold text-white"
            onClick={async () => {
              // The admin screens read the signed-in user from the same provider
              await refreshUser()
              setResult(null)
              setAttempt((n) => n + 1)
            }}
          >
            Try again
          </button>
        </>
      ) : (
        <p role="status">Checking your access…</p>
      )}
    </div>
  )
}

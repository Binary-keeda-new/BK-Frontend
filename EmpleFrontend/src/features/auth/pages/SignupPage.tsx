'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useDescope } from '@descope/nextjs-sdk/client'
import AuthLayout from '@/features/auth/layouts/AuthLayout'
import '@/features/auth/auth.css'
import { Eye, EyeOff } from 'lucide-react'
import { getDeviceId, getDeviceLabel } from '@/shared/utils/deviceId'

function getPasswordStrength(pwd: string): { level: number; label: string; color: string } {
  let score = 0
  if (pwd.length >= 8) score++
  if (/[A-Z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd)) score++
  if (/[^A-Za-z0-9]/.test(pwd)) score++

  if (score === 0 || pwd.length === 0) return { level: 0, label: '', color: '' }
  if (score === 1) return { level: 1, label: 'Weak', color: 'weak' }
  if (score === 2) return { level: 2, label: 'Fair', color: 'fair' }
  if (score === 3) return { level: 3, label: 'Good', color: 'good' }
  return { level: 4, label: 'Strong 💪', color: 'strong' }
}

function validateDescopePasswordPolicy(pwd: string): string | null {
  if (pwd.length < 8) return 'Password must be at least 8 characters.'
  if (!/[a-z]/.test(pwd)) return 'Password must contain at least one lowercase letter.'
  if (!/[A-Z]/.test(pwd)) return 'Password must contain at least one uppercase letter.'
  if (!/[0-9]/.test(pwd)) return 'Password must contain at least one number.'
  if (!/[^A-Za-z0-9]/.test(pwd)) return 'Password must contain at least one special character.'
  return null
}

function extractSafeDescopeError(resp: any) {
  const err = resp?.error
  const status =
    typeof resp?.code === 'number'
      ? resp.code
      : typeof resp?.response?.status === 'number'
      ? resp.response.status
      : null
  const errorCode = err?.errorCode || resp?.errorCode || null
  const errorDescription = err?.errorDescription || resp?.errorDescription || null
  const errorMessage =
    err?.errorMessage ||
    resp?.errorMessage ||
    err?.message ||
    errorDescription ||
    null
  const retryAfter = typeof err?.retryAfter === 'number' ? err.retryAfter : null

  return { status, errorCode, errorDescription, errorMessage, retryAfter }
}

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', college: '', password: '', confirm: '' })
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [universities, setUniversities] = useState<string[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [fetchingUni, setFetchingUni] = useState(false)
  const [autoSignupMessage, setAutoSignupMessage] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectParam = searchParams.get('redirect') || searchParams.get('returnUrl')
  const sdk = useDescope()
  const strength = getPasswordStrength(form.password)

  useEffect(() => {
    if (redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')) {
      sessionStorage.setItem('auth_redirect', redirectParam)
    }
  }, [redirectParam])

  const update = useCallback((field: string, value: string) => {
    setForm((f) => ({ ...f, [field]: value }))
  }, [])

  useEffect(() => {
    const notice = sessionStorage.getItem('auth_notice')
    if (notice) {
      setAutoSignupMessage(notice)
      sessionStorage.removeItem('auth_notice')
    }
  }, [])

  useEffect(() => {
    if (form.college.length < 2) {
      setUniversities([])
      setShowDropdown(false)
      return
    }
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setFetchingUni(true)
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/v1/universities/search?name=${encodeURIComponent(form.college)}`
        )
        const data = await res.json()
        setUniversities(data.universities || [])
        setShowDropdown((data.universities || []).length > 0)
      } catch {
        setUniversities([])
        setShowDropdown(false)
      } finally {
        setFetchingUni(false)
      }
    }, 400)
  }, [form.college])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelectUniversity = (name: string) => {
    setForm((f) => ({ ...f, college: name }))
    setShowDropdown(false)
    setUniversities([])
  }

  const handleSocialLogin = async (provider: 'google' | 'github' | 'microsoft') => {
    try {
      sessionStorage.setItem('oauth_intent', 'signup')
      sessionStorage.setItem('oauth_provider', provider)
      if (redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')) {
        sessionStorage.setItem('auth_redirect', redirectParam)
      }

      const origin = typeof window !== 'undefined' ? window.location.origin : ''
      const redirectUrl = `${origin}/auth/callback`
      const result = await sdk.oauth.start(provider, redirectUrl)

      if (result.ok && result.data?.url) {
        window.location.href = result.data.url
        return
      } else {
        setError(`Failed to start ${provider} login: ${result.error?.errorDescription || result.error?.errorMessage || 'Not configured in Descope'}`)
      }
    } catch (err) {
      console.error('Social signup error:', err)
      setError('Failed to start social login. Please try again.')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setPasswordError('')

    const normalizedEmail = form.email.trim().toLowerCase()

    if (!form.name || !normalizedEmail || !form.password || !form.confirm) {
      setError('Please fill in all required fields.')
      return
    }
    if (form.password !== form.confirm) {
      setError("Passwords don't match.")
      return
    }
    if (!agreed) {
      setError('Please accept the Terms of Service to continue.')
      return
    }
    const policyError = validateDescopePasswordPolicy(form.password)
    if (policyError) {
      setPasswordError(policyError)
      return
    }

    setLoading(true)

    try {
      // Pre-check existing account by email to avoid orphaned Descope identities
      // for cross-provider signups.
      try {
        const checkRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/v1/users/check-auth-provider?email=${encodeURIComponent(normalizedEmail)}`
        )
        if (checkRes.ok) {
          const checkData = await checkRes.json().catch(() => ({}))
          if (checkData?.exists) {
            if (checkData.authProvider && checkData.authProvider !== 'password') {
              const providerLabel =
                checkData.authProvider === 'github'
                  ? 'GitHub'
                  : checkData.authProvider.charAt(0).toUpperCase() + checkData.authProvider.slice(1)
              setError(`An account with this email already exists. Please sign in with ${providerLabel}.`)
              return
            }
            const loginTarget = redirectParam ? `/auth/login?redirect=${encodeURIComponent(redirectParam)}` : '/auth/login'
            setError('You already have an account! Redirecting to login...')
            setTimeout(() => router.replace(loginTarget), 2000)
            return
          }
        }
      } catch {
        // Proceed and let backend /sync enforce uniqueness authoritatively
      }

      const resp = await sdk.password.signUp(normalizedEmail, form.password, {
        name: form.name.trim(),
        email: normalizedEmail,
      })

      if (!resp?.ok) {
        const { status, errorCode, errorDescription, errorMessage, retryAfter } = extractSafeDescopeError(resp)
        console.warn('Descope signup failed:', {
          status,
          errorCode,
          errorDescription,
          errorMessage,
          ...(retryAfter ? { retryAfter } : {}),
        })

        const lowerMessage = (errorMessage || '').toLowerCase()
        const lowerDesc = (errorDescription || '').toLowerCase()

        if (
          errorCode === 'E062107' ||
          lowerMessage.includes('already exists') ||
          lowerDesc.includes('already exists')
        ) {
          // Do NOT blindly bounce to /auth/login (avoids signup <-> login loop when an email
          // exists in Descope without a corresponding MongoDB record).
          setError(
            'An account with this email already exists in our authentication provider. Please sign in with your existing method or use Forgot Password.'
          )
        } else if (
          errorCode === 'E062904' ||
          lowerMessage.includes('policy') ||
          lowerMessage.includes('password')
        ) {
          setPasswordError(errorMessage || 'Password does not meet requirements (8+ chars, upper, lower, number, special char).')
        } else if (status === 429) {
          setError(
            retryAfter
              ? `Too many signup attempts. Please wait ${retryAfter} seconds and try again.`
              : 'Too many signup attempts. Please wait a moment and try again.'
          )
        } else {
          const detail = errorCode || (status ? `HTTP ${status}` : '')
          setError(
            errorMessage
              ? `${errorMessage}${detail ? ` (${detail})` : ''}`
              : `Signup failed${detail ? ` (${detail})` : ''}. Please try again.`
          )
        }
        return
      }

      const token = resp.data?.sessionJwt
      if (!token) {
        setError('No session token received.')
        return
      }

      // Step 2: Sync user to MongoDB (canonical creation: user + wallet + 50-coin bonus)
      const syncRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/users/sync`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          isManualSignup: true,
          intent: 'signup',
          provider: 'password',
          deviceId: getDeviceId(),
          deviceLabel: getDeviceLabel(),
        }),
      })

      if (syncRes.status === 409) {
        const body = await syncRes.json().catch(() => ({}))
        await sdk.logout().catch(() => {})
        const rawProvider = body?.authProvider || ''
        const providerLabel =
          rawProvider === 'github'
            ? 'GitHub'
            : rawProvider === 'password'
            ? 'email and password'
            : rawProvider
            ? rawProvider.charAt(0).toUpperCase() + rawProvider.slice(1)
            : 'your original sign-in method'
        setError(`An account with this email already exists. Please sign in with ${providerLabel}.`)
        return
      }

      if (!syncRes.ok) {
        const syncText = await syncRes.text().catch(() => '')
        console.error('Sync failed:', syncRes.status, syncText)
        await sdk.logout().catch(() => {})
        setError('Account creation could not be completed. Please try again.')
        return
      }

      const syncData = await syncRes.json()
      if (syncData.isNewUser) {
        localStorage.setItem('show_signup_bonus', 'true')
      }

      // Step 3: Send verification email (normalized email)
      const verifyRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/users/send-verification`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: normalizedEmail }),
        }
      )

      if (!verifyRes.ok) {
        const verifyData = await verifyRes.json().catch(() => ({}))
        console.error('Verification email error:', verifyData)
      }

      // Clear Descope session so unverified Form users cannot access protected routes
      localStorage.removeItem('token')
      localStorage.removeItem('role')
      localStorage.removeItem('sessionExpiry')
      document.cookie = 'app_role=; path=/; max-age=0; SameSite=Lax'
      await sdk.logout().catch(() => {})

      router.replace(`/auth/check-email?email=${encodeURIComponent(normalizedEmail)}`)
    } catch (err: unknown) {
      const typedErr = err as { error?: { errorCode?: string; errorMessage?: string; errorDescription?: string }; message?: string; name?: string }
      const errCode = typedErr?.error?.errorCode || null
      const errDesc = typedErr?.error?.errorDescription || null
      const errMsg = typedErr?.error?.errorMessage || typedErr?.message || null
      console.warn('Signup error:', {
        name: typedErr?.name || 'Error',
        errorCode: errCode,
        errorDescription: errDesc,
        message: errMsg,
      })

      if (errCode === 'E062107') {
        setError(
          'An account with this email already exists in our authentication provider. Please sign in with your existing method or use Forgot Password.'
        )
      } else if (errCode === 'E062904') {
        setPasswordError(errMsg || 'Invalid password.')
      } else if (errMsg) {
        setError(errCode ? `${errMsg} (${errCode})` : errMsg)
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <div className="auth-card-wrap" style={{ maxWidth: 600 }}>
        <div className="auth-card">
          <div className="auth-header">
            <h1 className="auth-title">Join <em>Emple</em></h1>
            <p className="auth-subtitle">Your AI-powered placement journey starts here</p>
          </div>

          {autoSignupMessage && (
            <div className="auth-alert" style={{ marginBottom: 20 }}>
              <span>{autoSignupMessage}</span>
            </div>
          )}

          {error && (
            <div className="auth-alert error" style={{ marginBottom: 20 }}>
              <span>{error}</span>
            </div>
          )}

          <div className="auth-socials-row">
            <button className="auth-social-icon-btn google" onClick={() => handleSocialLogin('google')} title="Sign up with Google" type="button">
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            </button>
            <button className="auth-social-icon-btn github" onClick={() => handleSocialLogin('github')} title="Sign up with GitHub" type="button">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </button>
            <button className="auth-social-icon-btn microsoft" onClick={() => handleSocialLogin('microsoft')} title="Sign up with Microsoft" type="button">
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#f25022" d="M1 1h10v10H1z" />
                <path fill="#00a4ef" d="M13 1h10v10H13z" />
                <path fill="#7fba00" d="M1 13h10v10H1z" />
                <path fill="#ffb900" d="M13 13h10v10H13z" />
              </svg>
            </button>
          </div>

          <div className="auth-divider"><span>or create with email</span></div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label className="auth-label">Full Name <span style={{ color: 'var(--clr-accent)' }}>*</span></label>
              <div className="auth-input-wrap">
                <input className="auth-input" type="text" placeholder="" value={form.name} onChange={(e) => update('name', e.target.value)} autoComplete="name" />
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label">Email Address <span style={{ color: 'var(--clr-accent)' }}>*</span></label>
              <div className="auth-input-wrap">
                <input className="auth-input" type="email" placeholder="" value={form.email} onChange={(e) => update('email', e.target.value)} autoComplete="email" />
              </div>
            </div>

            <div className="auth-field" style={{ position: 'relative' }} ref={dropdownRef}>
              <label className="auth-label">College / University</label>
              <div className="auth-input-wrap" style={{ position: 'relative' }}>
                <input
                  className="auth-input"
                  type="text"
                  placeholder="Search your college..."
                  value={form.college}
                  onChange={(e) => update('college', e.target.value)}
                  onFocus={() => universities.length > 0 && setShowDropdown(true)}
                  autoComplete="off"
                />
                {fetchingUni && (
                  <div style={{
                    position: 'absolute', right: 12, top: '50%',
                    transform: 'translateY(-50%)',
                    width: 16, height: 16,
                    border: '2px solid #2a2a2a',
                    borderTop: '2px solid #6366f1',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                  }} />
                )}
              </div>
              {showDropdown && universities.length > 0 && (
                <div style={{
                  position: 'absolute', top: '100%', left: 0, right: 0,
                  zIndex: 100, background: '#1a1a1a',
                  border: '1px solid #2a2a2a', borderRadius: 8, marginTop: 4,
                  maxHeight: 220, overflowY: 'auto',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                }}>
                  {universities.map((uni, i) => (
                    <button
                      key={i} type="button"
                      onClick={() => handleSelectUniversity(uni)}
                      style={{
                        display: 'block', width: '100%', textAlign: 'left',
                        padding: '10px 14px', background: 'transparent',
                        border: 'none', color: '#e5e7eb', fontSize: 14, cursor: 'pointer',
                        borderBottom: i < universities.length - 1 ? '1px solid #2a2a2a' : 'none',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = '#2a2a2a')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      {uni}
                    </button>
                  ))}
                </div>
              )}
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>

            <div className="auth-field">
              <label className="auth-label">Password <span style={{ color: 'var(--clr-accent)' }}>*</span></label>
              <div className="auth-input-wrap">
                <input className="auth-input has-toggle" type={showPassword ? 'text' : 'password'} placeholder="Min. 8 characters" value={form.password} onChange={(e) => update('password', e.target.value)} autoComplete="new-password" />
                <button type="button" className="auth-input-toggle" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password">
                  {showPassword ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
                </button>
              </div>
              {passwordError && (
                <div style={{ fontSize: 'var(--text-xs)', color: '#ef4444', marginTop: 4 }}>
                  ✗ {passwordError}
                </div>
              )}
              {form.password && !passwordError && (
                <div className="auth-strength">
                  <div className="auth-strength-bars">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className={`auth-strength-bar${strength.level >= n ? ` ${strength.color}` : ''}`} />
                    ))}
                  </div>
                  <div className="auth-strength-label">
                    {strength.level > 0 && (
                      <span style={{ color: strength.color === 'weak' ? '#ef4444' : strength.color === 'fair' ? '#f59e0b' : '#22c55e' }}>
                        {strength.label}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="auth-field">
              <label className="auth-label">Confirm Password <span style={{ color: 'var(--clr-accent)' }}>*</span></label>
              <div className="auth-input-wrap">
                <input
                  className="auth-input has-toggle"
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Re-enter your password"
                  value={form.confirm}
                  onChange={(e) => update('confirm', e.target.value)}
                  autoComplete="new-password"
                  style={{
                    borderColor: form.confirm ? form.confirm === form.password ? 'rgba(34,197,94,0.5)' : 'rgba(239,68,68,0.5)' : undefined,
                  }}
                />
                <button type="button" className="auth-input-toggle" onClick={() => setShowConfirm(!showConfirm)} aria-label="Toggle confirm password">
                  {showConfirm ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
                </button>
              </div>
              {form.confirm && form.confirm !== form.password && (
                <div style={{ fontSize: 'var(--text-xs)', color: '#ef4444', marginTop: 4 }}>✗ Passwords do not match</div>
              )}
              {form.confirm && form.confirm === form.password && (
                <div style={{ fontSize: 'var(--text-xs)', color: '#22c55e', marginTop: 4 }}>✓ Passwords match</div>
              )}
            </div>

            <label className="auth-check-wrap">
              <input type="checkbox" className="auth-check" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span className="auth-check-label">
                I agree to the <Link href="/terms" className="auth-link">Terms of Service</Link> and{' '}
                <Link href="/privacy-policy" className="auth-link">Privacy Policy</Link>
              </span>
            </label>

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83">
                      <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
                    </path>
                  </svg>
                  Creating your account…
                </>
              ) : <>Create My Free Account</>}
            </button>
          </form>
          <p className="auth-terms">By signing up, you get access to our free plan - no credit card required.</p>
          <p className="auth-redirect">
            Already have an account?{' '}
            <Link
              href={
                redirectParam
                  ? `/auth/login?redirect=${encodeURIComponent(redirectParam)}`
                  : '/auth/login'
              }
              className="auth-link"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  )
}
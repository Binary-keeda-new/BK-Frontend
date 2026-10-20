'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft, Calendar, Gift, ExternalLink, Lock, Trophy, Stars, Rocket,
  Users, Github, Video, CheckCircle2, AlertCircle, ChevronDown,
  Share2, Check, MapPin, X, Copy, Link2
} from 'lucide-react'
import {
  fetchEventById, fetchRegistrationStatus, registerForEvent,
  fetchSubmissionStatus, submitSolution
} from '../api/events.api'
import { Event } from '../types'
import { useWallet } from "@/providers/WalletProvider";
import { useNotification } from "@/providers/NotificationProvider";
import { useSession } from "@descope/nextjs-sdk/client";
import LoginGate from "@/shared/components/access/LoginGate";
import { normalizeBannerUrl } from '@/shared/utils/eventBanner';

const TYPE_CONFIG = {
  hackathon: { label: 'Hackathon', color: 'text-[#f26522]', bg: 'bg-[#2a1a10]', Icon: Trophy },
  techfest: { label: 'Techfest', color: 'text-[#9575cd]', bg: 'bg-[#1a1030]', Icon: Stars },
  'our-hackathon': { label: 'By Emple', color: 'text-[#2ecc71]', bg: 'bg-[#0d2018]', Icon: Rocket },
  'research-conference': { label: 'Conference', color: 'text-[#38bdf8]', bg: 'bg-[#0c2438]', Icon: Calendar },
}

function fmt(d?: string) {
  if (!d) return 'TBA'
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function daysLeft(d?: string) {
  if (!d) return null
  return Math.ceil((new Date(d).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
}

export default function EventDetailPage({ id }: { id: string }) {
  const router = useRouter()
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [descExpanded, setDescExpanded] = useState(false)
  const { config: walletConfig, refreshWallet } = useWallet()
  const { notifyReward } = useNotification()
  const submissionReward = walletConfig?.HACKATHON?.SUBMISSION_REWARD || 50

  const [isRegistered, setIsRegistered] = useState(false)
  const [regLoading, setRegLoading] = useState(false)
  const [regForm, setRegForm] = useState({ name: '', email: '', phone: '' })
  const [showRegForm, setShowRegForm] = useState(false)
  const [regSuccess, setRegSuccess] = useState(false)
  const [regError, setRegError] = useState('')

  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [subForm, setSubForm] = useState({ githubLink: '', videoLink: '' })
  const [subLoading, setSubLoading] = useState(false)
  const [subError, setSubError] = useState('')

  const [requiresAuth, setRequiresAuth] = useState(false)
  const [activeSection, setActiveSection] = useState('details')

  const detailsRef = useRef<HTMLDivElement>(null)
  const datesRef = useRef<HTMLDivElement>(null)
  const problemRef = useRef<HTMLDivElement>(null)
  const submitRef = useRef<HTMLDivElement>(null)

  const { isAuthenticated } = useSession() as { isAuthenticated?: boolean };
  const isEmple = event?.type === 'our-hackathon'
  const config = event ? TYPE_CONFIG[event.type as keyof typeof TYPE_CONFIG] : null
  const isTeamEvent = Boolean(event?.teamSizeMax && event.teamSizeMax > 1)
  const [showShareModal, setShowShareModal] = useState(false)
  const [copied, setCopied] = useState(false)
  const [bannerError, setBannerError] = useState(false)

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/user/events/${id}` : `/user/events/${id}`
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const handleCopyLink = async () => {
    const url = typeof window !== 'undefined' ? `${window.location.origin}/user/events/${id}` : ''
    let copiedSuccess = false
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
        copiedSuccess = true
      }
    } catch {
      // fallback to document.execCommand
    }

    if (!copiedSuccess) {
      try {
        const textarea = document.createElement('textarea')
        textarea.value = url
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.focus()
        textarea.select()
        copiedSuccess = document.execCommand('copy')
        document.body.removeChild(textarea)
      } catch {
        // fallback
      }
    }

    if (copiedSuccess) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  const handleNativeShare = async () => {
    const url = typeof window !== 'undefined' ? `${window.location.origin}/user/events/${id}` : ''
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: event?.title ? `${event.title} | Emple Events` : 'Event on Emple',
          url,
        })
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return
      }
    }
  }

  useEffect(() => {
    if (!showShareModal) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowShareModal(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showShareModal])

  useEffect(() => {
    const load = async () => {
      try {
        const eventData = await fetchEventById(id)

        if (eventData?.type === 'our-hackathon') {
          const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
          const expiry = typeof window !== 'undefined' ? localStorage.getItem('sessionExpiry') : null;
          const hasValidToken = Boolean(token && (!expiry || Date.now() < parseInt(expiry)));
          if (!isAuthenticated && !hasValidToken) {
            setRequiresAuth(true);
            setEvent(eventData);
            return;
          }
        }

        setEvent(eventData)

        try {
          const regStatus = await fetchRegistrationStatus(id)
          setIsRegistered(regStatus.isRegistered)
        } catch {}

        try {
          const subStatus = await fetchSubmissionStatus(id)
          setHasSubmitted(subStatus.hasSubmitted)
          if (subStatus.submission) {
            setSubForm({
              githubLink: subStatus.submission.githubLink || '',
              videoLink: subStatus.submission.videoLink || '',
            })
          }
        } catch {}
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, isAuthenticated])

  useEffect(() => {
    const sections = [
      { id: 'details', ref: detailsRef },
      { id: 'dates', ref: datesRef },
      { id: 'problem', ref: problemRef },
      { id: 'submit', ref: submitRef },
    ]

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const match = sections.find(s => s.ref.current === entry.target)
            if (match) setActiveSection(match.id)
          }
        })
      },
      { rootMargin: '-120px 0px -60% 0px' }
    )

    sections.forEach(s => { if (s.ref.current) observer.observe(s.ref.current) })
    return () => observer.disconnect()
  }, [event, isRegistered])

  const scrollTo = (ref: React.RefObject<HTMLDivElement | null>, sectionId: string, locked: boolean) => {
    if (locked) return
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setActiveSection(sectionId)
  }

  const handleRegister = async () => {
    if (!regForm.name || !regForm.email) { setRegError('Name and email are required'); return }
    setRegLoading(true)
    setRegError('')
    try {
      await registerForEvent(id, regForm)
      setIsRegistered(true)
      setRegSuccess(true)
      setShowRegForm(false)
    } catch (err: unknown) {
      setRegError((err as { message?: string })?.message || 'Registration not available yet')
    } finally {
      setRegLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!subForm.githubLink || !subForm.videoLink) {
      setSubError('GitHub link and video link are required')
      return
    }
    setSubLoading(true)
    setSubError('')
    try {
      await submitSolution(id, subForm)
      setHasSubmitted(true)
      notifyReward("Hackathon Submission Reward", "Great work!", submissionReward)
      refreshWallet()
    } catch (err: unknown) {
      setSubError((err as { message?: string })?.message || 'Submission not available yet')
    } finally {
      setSubLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="h-32 rounded-2xl bg-[#1a1a1a] animate-pulse mb-6" />
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 h-64 bg-[#1a1a1a] rounded-xl animate-pulse" />
          <div className="h-64 bg-[#1a1a1a] rounded-xl animate-pulse" />
        </div>
      </div>
    )
  }

  if (requiresAuth) {
    return (
      <div className="min-h-screen px-6 py-8 max-w-4xl mx-auto">
        <button
          onClick={() => router.push('/user/events')}
          className="flex items-center gap-1.5 text-[#777] hover:text-white text-sm py-2 pr-4 transition mb-8 cursor-pointer"
        >
          <ArrowLeft size={16} /> Back to Events
        </button>
        <LoginGate
          title="Free Account Required"
          message="Create a free Emple account or login to access Emple Events and participate in hackathons."
          redirectUrl={`/user/events/${id}`}
        />
      </div>
    )
  }

  if (!event) return <div className="p-6 text-[#555] text-sm">Event not found.</div>

  const regDaysLeft = daysLeft(event.endDate)

  const NAV_ITEMS = [
    { id: 'details', label: 'Details', ref: detailsRef, locked: false },
    { id: 'dates', label: 'Dates & Deadlines', ref: datesRef, locked: false },
    ...(isEmple ? [{ id: 'problem', label: 'Problem Statement', ref: problemRef, locked: !isRegistered }] : []),
    ...(isEmple ? [{ id: 'submit', label: 'Submit', ref: submitRef, locked: !isRegistered }] : []),
  ]

  return (
    <div className="min-h-screen">
      {/* Sticky top nav — jumps to sections, doesn't swap content */}
      <div className="sticky top-0 z-20 bg-[#0d0d0d]/95 backdrop-blur border-b border-[#1f1f1f] px-6">
        <div className="flex items-center gap-1">
          <button onClick={() => router.push('/user/events')} className="flex items-center gap-1.5 text-[#777] hover:text-white text-sm py-3 pr-4 transition">
            <ArrowLeft size={14} /> Back
          </button>
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.ref, item.id, item.locked)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-all flex items-center gap-1.5 ${
                activeSection === item.id
                  ? 'border-[#f26522] text-[#f26522]'
                  : item.locked
                  ? 'border-transparent text-[#444] cursor-not-allowed'
                  : 'border-transparent text-[#777] hover:text-white'
              }`}
            >
              {item.locked && <Lock size={11} />}
              {item.id === 'submit' && isRegistered && hasSubmitted && <CheckCircle2 size={11} className="text-[#2ecc71]" />}
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left column — everything scrolls in one flow */}
          <div className="lg:col-span-2 flex flex-col gap-10">

            {/* Prominent Header / Banner Card */}
            <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl overflow-hidden flex flex-col shadow-lg">
              {/* Event banner/cover image */}
              <div className="relative w-full min-h-[220px] max-h-[440px] sm:min-h-[260px] sm:max-h-[460px] bg-[#0c0d12] overflow-hidden flex items-center justify-center p-2 sm:p-4">
                {normalizeBannerUrl(event.banner) && !bannerError ? (
                  <>
                    {/* Subtle ambient blurred backdrop derived from the same image */}
                    <img
                      src={normalizeBannerUrl(event.banner)}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-20 scale-110 pointer-events-none"
                    />
                    {/* Uncropped, complete foreground image */}
                    <img
                      src={normalizeBannerUrl(event.banner)}
                      alt={event.title || 'Event banner'}
                      onError={() => setBannerError(true)}
                      className="relative z-10 max-w-full max-h-[400px] w-auto h-auto object-contain block mx-auto rounded-lg shadow-md"
                    />
                  </>
                ) : (
                  <div className={`w-full h-full min-h-[220px] flex flex-col items-center justify-center gap-3 p-6 text-center bg-gradient-to-br from-[#1c1410] via-[#161616] to-[#0e0e0e] relative overflow-hidden`}>
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#f26522]/15 via-transparent to-transparent pointer-events-none" />
                    <div className="w-14 h-14 rounded-2xl bg-[#0d0d0d]/80 flex items-center justify-center border border-white/10 shadow-lg z-10">
                      {config ? (
                        <config.Icon size={30} className={config.color} />
                      ) : (
                        <Trophy size={30} className="text-[#f26522]" />
                      )}
                    </div>
                    <div className="z-10 max-w-md">
                      <p className="text-white font-bold text-lg leading-snug line-clamp-2">{event.title}</p>
                      <span className={`inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full ${config?.bg || 'bg-[#2a1a10]'} ${config?.color || 'text-[#f26522]'} border border-current/20`}>
                        {config?.label || 'Emple Event'}
                      </span>
                    </div>
                  </div>
                )}
                {/* Registration status badge overlay */}
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20">
                  <span className={`text-[11px] font-semibold px-3 py-1 rounded-full flex-shrink-0 whitespace-nowrap shadow-md backdrop-blur-md ${
                    event.registrationOpen
                      ? 'bg-[#0d2a14]/90 text-[#2ecc71] border border-[#1a4a24]'
                      : 'bg-[#2a1010]/90 text-[#e74c3c] border border-[#4a1a1a]'
                  }`}>
                    {event.registrationOpen ? '● Registration Open' : '● Closed'}
                  </span>
                </div>
              </div>

              {/* Event Title & Details Info */}
              <div className="p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-md ${config?.bg} ${config?.color} border border-current/20`}>
                      {config?.label}
                    </span>
                    <span className="text-xs text-[#777]">
                      Organized by <span className="text-[#bbb] font-medium">{event.organiser}</span>
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {event.title}
                  </h1>
                </div>

                {/* Date • Time • Location/Online Metadata */}
                <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs sm:text-sm text-[#888] pt-2 border-t border-[#252525]">
                  <span className="flex items-center gap-1.5 text-[#ccc]">
                    <Calendar size={15} className="text-[#f26522]" />
                    {fmt(event.startDate)} {event.endDate && event.endDate !== event.startDate ? `– ${fmt(event.endDate)}` : ''}
                  </span>
                  <span className="flex items-center gap-1.5 text-[#ccc]">
                    <MapPin size={15} className="text-[#f26522]" />
                    Online / Virtual
                  </span>
                  <span className="flex items-center gap-1.5 text-[#ccc]">
                    <Users size={15} className="text-[#f26522]" />
                    {isTeamEvent ? `${event.teamSizeMin} – ${event.teamSizeMax} members` : 'Individual Participation'}
                  </span>
                </div>

                {/* [Register / relevant action]    [Share Event] */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {isEmple ? (
                    isRegistered || regSuccess ? (
                      <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0d2018] border border-[#1a4a24] text-[#2ecc71] text-sm font-semibold">
                        <CheckCircle2 size={16} /> Registered
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          if (event.registrationOpen) {
                            setShowRegForm(true)
                            scrollTo(submitRef, 'submit', false)
                          }
                        }}
                        disabled={!event.registrationOpen}
                        className="px-6 py-2.5 bg-[#f26522] text-white text-sm font-semibold rounded-xl hover:bg-[#d4561e] transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-[0_2px_12px_rgba(242,101,34,0.3)]"
                      >
                        {event.registrationOpen ? 'Register Now' : 'Registration Closed'}
                      </button>
                    )
                  ) : event.registrationLink ? (
                    <a
                      href={event.registrationLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#f26522] text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:bg-[#d4561e] transition shadow-[0_2px_12px_rgba(242,101,34,0.3)]"
                    >
                      <ExternalLink size={15} /> Apply on {event.organiser || 'Official Site'}
                    </a>
                  ) : null}

                  {/* Share Event Button */}
                  <button
                    onClick={() => setShowShareModal(true)}
                    type="button"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#333] bg-[#222] text-white hover:bg-[#2a2a2a] hover:border-[#444] text-sm font-medium transition cursor-pointer select-none"
                    title="Share this event"
                  >
                    <Share2 size={16} className="text-[#f26522]" />
                    <span>Share Event</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Details section */}
            <div ref={detailsRef} id="details" className="scroll-mt-20 flex flex-col gap-6">

              {event.eligibility && (
                <div>
                  <h2 className="text-white font-semibold text-sm mb-2 border-l-2 border-[#f26522] pl-3">Eligibility</h2>
                  <p className="text-[#aaa] text-sm leading-relaxed pl-3">{event.eligibility}</p>
                </div>
              )}

              <div>
                <h2 className="text-white font-semibold text-sm mb-2 border-l-2 border-[#f26522] pl-3">
                  All that you need to know about {event.title}
                </h2>
                <div className="pl-3">
                  <p className={`text-[#aaa] text-sm leading-relaxed whitespace-pre-line ${!descExpanded ? 'line-clamp-6' : ''}`}>
                    {event.description}
                  </p>
                  {event.description?.length > 300 && (
                    <button onClick={() => setDescExpanded(!descExpanded)} className="flex items-center gap-1 text-xs text-[#f26522] mt-2 hover:underline">
                      {descExpanded ? 'Show less' : 'Read More'} <ChevronDown size={12} className={descExpanded ? 'rotate-180' : ''} />
                    </button>
                  )}
                </div>
              </div>

              {isEmple && event.rewards && (
                <div>
                  <h2 className="text-white font-semibold text-sm mb-2 border-l-2 border-[#f26522] pl-3">Prizes</h2>
                  <div className="ml-3 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4 flex items-center gap-3">
                    <Gift size={18} className="text-[#2ecc71]" />
                    <span className="text-[#2ecc71] font-medium text-sm">{event.rewards}</span>
                  </div>
                </div>
              )}

              {event.rulesAndGuidelines && (
                <div>
                  <h2 className="text-white font-semibold text-sm mb-2 border-l-2 border-[#f26522] pl-3">Rules & Guidelines</h2>
                  <p className="text-[#aaa] text-sm leading-relaxed whitespace-pre-line pl-3">{event.rulesAndGuidelines}</p>
                </div>
              )}

              {!isEmple && event.registrationLink && (
                <div className="pl-3">
                  <a href={event.registrationLink} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#f26522] text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-[#d4561e] transition">
                    <ExternalLink size={14} /> Apply on {event.organiser || 'official site'}
                  </a>
                </div>
              )}
            </div>

            {/* Dates section */}
            <div ref={datesRef} id="dates" className="scroll-mt-20">
              <h2 className="text-white font-semibold text-sm mb-4 border-l-2 border-[#f26522] pl-3">Important dates & deadlines</h2>
              <div className="flex flex-col gap-3 pl-3">
                <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-[#2a1a10] flex flex-col items-center justify-center flex-shrink-0">
                    <span className="text-[10px] text-[#f26522] uppercase">{event.endDate ? new Date(event.endDate).toLocaleDateString('en-IN', { month: 'short' }) : '—'}</span>
                    <span className="text-sm text-white font-bold">{event.endDate ? new Date(event.endDate).getDate() : '—'}</span>
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">Registration Deadline</p>
                    <p className="text-[#777] text-xs">{fmt(event.endDate)}</p>
                  </div>
                </div>
                <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-[#0d2018] flex flex-col items-center justify-center flex-shrink-0">
                    <span className="text-[10px] text-[#2ecc71] uppercase">{event.startDate ? new Date(event.startDate).toLocaleDateString('en-IN', { month: 'short' }) : '—'}</span>
                    <span className="text-sm text-white font-bold">{event.startDate ? new Date(event.startDate).getDate() : '—'}</span>
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">Event Start</p>
                    <p className="text-[#777] text-xs">{fmt(event.startDate)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Problem Statement section */}
            {isEmple && (
              <div ref={problemRef} id="problem" className="scroll-mt-20 flex flex-col gap-4">
                <h2 className="text-white font-semibold text-sm border-l-2 border-[#f26522] pl-3">Problem Statement</h2>
                {!isRegistered ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Lock size={40} className="text-[#333] mb-3" />
                    <p className="text-[#555] text-sm">Register to unlock the problem statement</p>
                  </div>
                ) : (
                  <>
                    <div className="ml-3 bg-[#0d2018] border border-[#1a4a24] rounded-xl px-4 py-3 text-xs text-[#2ecc71] flex items-center gap-2">
                      <CheckCircle2 size={12} /> You are registered — problem statement unlocked
                    </div>
                    {event.problemStatement ? (
                      <div className="ml-3 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-5">
                        <p className="text-[#aaa] text-sm leading-relaxed whitespace-pre-line">{event.problemStatement}</p>
                      </div>
                    ) : (
                      <p className="ml-3 text-[#555] text-sm italic">Problem statement not yet published by the organiser.</p>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Submit section */}
            {isEmple && (
              <div ref={submitRef} id="submit" className="scroll-mt-20 flex flex-col gap-4 pb-10">
                <div className="flex items-center justify-between">
                  <h2 className="text-white font-semibold text-sm border-l-2 border-[#f26522] pl-3">Submit Solution</h2>
                  {!hasSubmitted && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-500/10 border border-green-500/20 text-green-400 rounded-md text-xs font-medium">
                      <span>🪙</span> Earn {submissionReward} Coins on Submission
                    </div>
                  )}
                </div>
                {!isRegistered ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Lock size={40} className="text-[#333] mb-3" />
                    <p className="text-[#555] text-sm">Register to submit your solution</p>
                  </div>
                ) : (
                  <div className="ml-3 flex flex-col gap-4">
                    {hasSubmitted && (
  <div className="bg-[#0d2018] border border-[#1a4a24] rounded-xl px-4 py-3 text-xs text-[#2ecc71] flex items-center gap-2">
    <CheckCircle2 size={12} /> Solution submitted
  </div>
)}

{hasSubmitted && (event.solutionReveal || event.solutionRevealLink) && (
  <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-5 flex flex-col gap-3">
    <h3 className="text-white font-semibold text-sm">Official Solution</h3>
    {event.solutionReveal && (
      <p className="text-[#aaa] text-sm leading-relaxed whitespace-pre-line">{event.solutionReveal}</p>
    )}
    {event.solutionRevealLink && (
      <a href={event.solutionRevealLink} target="_blank" rel="noopener noreferrer"
        className="flex items-center gap-1.5 text-xs text-[#f26522] hover:underline w-fit">
        <ExternalLink size={12} /> {event.solutionRevealLink}
      </a>
    )}
  </div>
)}

                    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-5 flex flex-col gap-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-[#777] mb-1.5 flex items-center gap-1"><Github size={11} /> GitHub Link *</label>
                          <input value={subForm.githubLink} onChange={e => setSubForm(p => ({ ...p, githubLink: e.target.value }))}
                            placeholder="https://github.com/..."
                            className="w-full bg-[#111] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-[#f26522] transition placeholder:text-[#444]" />
                        </div>
                        <div>
                          <label className="block text-xs text-[#777] mb-1.5 flex items-center gap-1"><Video size={11} /> Video Link *</label>
                          <input value={subForm.videoLink} onChange={e => setSubForm(p => ({ ...p, videoLink: e.target.value }))}
                            placeholder="https://youtube.com/..."
                            className="w-full bg-[#111] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-[#f26522] transition placeholder:text-[#444]" />
                        </div>
                      </div>
                      {subError && <p className="text-xs text-red-400 flex items-center gap-1"><AlertCircle size={11} /> {subError}</p>}
                      <button onClick={handleSubmit} disabled={subLoading}
                        className="w-full py-2.5 bg-[#f26522] text-white text-sm font-medium rounded-xl hover:bg-[#d4561e] transition disabled:opacity-50">
                        {subLoading ? 'Submitting...' : hasSubmitted ? 'Update Submission' : 'Submit Solution'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right sticky card */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 flex flex-col gap-3">
              <div className="relative bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-5 overflow-hidden">
                {regDaysLeft !== null && regDaysLeft >= 0 && (
                  <div className="absolute top-0 left-0 bg-[#2a1a10] text-[#f26522] text-[11px] font-medium px-3 py-1.5 rounded-br-xl">
                    {regDaysLeft} {regDaysLeft === 1 ? 'Day' : 'Days'} Left
                  </div>
                )}
                <div className="pt-6 flex flex-col gap-3">
                  <p className="text-white text-sm font-medium">Hi! Ready to participate?</p>

                  {isEmple ? (
                    isRegistered || regSuccess ? (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0d2018] border border-[#1a4a24] text-[#2ecc71] text-sm font-medium">
                          <CheckCircle2 size={15} /> Registered
                        </div>
                        <button onClick={() => scrollTo(submitRef, 'submit', false)}
                          className="w-full py-2.5 border border-[#333] text-[#ccc] text-sm rounded-xl hover:border-[#555] transition">
                          {hasSubmitted ? 'Update Submission' : 'Submit Solution'}
                        </button>
                      </div>
                    ) : showRegForm ? (
                      <div className="flex flex-col gap-3">
                        <input placeholder="Full Name *" value={regForm.name} onChange={e => setRegForm(p => ({ ...p, name: e.target.value }))}
                          className="w-full bg-[#111] border border-[#2a2a2a] rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-[#f26522] transition" />
                        <input placeholder="Email *" type="email" value={regForm.email} onChange={e => setRegForm(p => ({ ...p, email: e.target.value }))}
                          className="w-full bg-[#111] border border-[#2a2a2a] rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-[#f26522] transition" />
                        <input placeholder="Phone (optional)" value={regForm.phone} onChange={e => setRegForm(p => ({ ...p, phone: e.target.value }))}
                          className="w-full bg-[#111] border border-[#2a2a2a] rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-[#f26522] transition" />
                        {regError && <p className="text-xs text-red-400 flex items-center gap-1"><AlertCircle size={11} /> {regError}</p>}
                        <button onClick={handleRegister} disabled={regLoading}
                          className="w-full py-2.5 bg-[#f26522] text-white text-sm font-medium rounded-xl hover:bg-[#d4561e] transition disabled:opacity-50">
                          {regLoading ? 'Registering...' : 'Confirm Registration'}
                        </button>
                        <button onClick={() => { setShowRegForm(false); setRegError('') }} className="w-full py-2 text-[#777] text-xs hover:text-white transition">Cancel</button>
                      </div>
                    ) : (
                      <button onClick={() => event.registrationOpen && setShowRegForm(true)} disabled={!event.registrationOpen}
                        className="w-full py-2.5 bg-[#f26522] text-white text-sm font-medium rounded-xl hover:bg-[#d4561e] transition disabled:opacity-50 disabled:cursor-not-allowed">
                        {event.registrationOpen ? 'Register' : 'Registration Closed'}
                      </button>
                    )
                  ) : (
                    <a href={event.registrationLink} target="_blank" rel="noopener noreferrer"
                      className={`w-full py-2.5 text-center text-sm font-medium rounded-xl transition flex items-center justify-center gap-2 ${
                        event.registrationOpen ? 'bg-[#f26522] text-white hover:bg-[#d4561e]' : 'bg-[#111] text-[#555] border border-[#2a2a2a] pointer-events-none'
                      }`}>
                      <ExternalLink size={13} /> {event.registrationOpen ? 'Apply Now' : 'Closed'}
                    </a>
                  )}

                  {/* Share Event Button */}
                  <button
                    onClick={() => setShowShareModal(true)}
                    type="button"
                    className="w-full py-2.5 px-4 rounded-xl border border-[#2e2e2e] bg-[#141414] text-[#ccc] hover:text-white hover:bg-[#222] text-sm font-medium transition flex items-center justify-center gap-2 cursor-pointer select-none"
                  >
                    <Share2 size={15} className="text-[#f26522]" />
                    <span>Share Event</span>
                  </button>
                </div>
              </div>

              <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4 flex flex-col gap-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#777]">Registration deadline</span>
                  <span className="text-white">{fmt(event.endDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#777]">Event start</span>
                  <span className="text-white">{fmt(event.startDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#777]">Team size</span>
                  <span className="text-white">{isTeamEvent ? `${event.teamSizeMin}–${event.teamSizeMax}` : 'Individual'}</span>
                </div>
                {isEmple && event.rewards && (
                  <div className="flex justify-between pt-2.5 border-t border-[#222]">
                    <span className="text-[#777]">Prize pool</span>
                    <span className="text-[#2ecc71] font-medium">{event.rewards}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Share Event Modal */}
      {showShareModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={() => setShowShareModal(false)}
        >
          <div
            className="relative w-full max-w-md bg-[#18181c] border border-[#2b2b36] rounded-2xl p-6 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.7)] flex flex-col gap-5 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header: Title, Description, Close */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#f26522]/15 border border-[#f26522]/30 flex items-center justify-center text-[#f26522] flex-shrink-0">
                  <Share2 size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white leading-tight">Share Event</h3>
                  <p className="text-xs sm:text-sm text-[#888] mt-0.5">
                    Share this event with your friends and community.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowShareModal(false)}
                className="w-8 h-8 rounded-lg bg-[#222228] hover:bg-[#2c2c34] text-[#888] hover:text-white flex items-center justify-center transition cursor-pointer flex-shrink-0"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            {/* URL Display Box */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-[#aaa] flex items-center gap-1.5 uppercase tracking-wider">
                <Link2 size={13} className="text-[#f26522]" /> Event Link
              </label>
              <div className="bg-[#101013] border border-[#262630] rounded-xl p-3.5 flex items-center gap-2 overflow-hidden focus-within:border-[#f26522] transition">
                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#38bdf8] hover:text-[#7dd3fc] underline font-mono text-xs sm:text-sm leading-relaxed break-all transition cursor-pointer select-all flex-1"
                  style={{ overflowWrap: 'anywhere' }}
                  title="Click to open this event link"
                >
                  {shareUrl}
                </a>
              </div>
            </div>

            {/* Copy Link & Share Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                onClick={handleCopyLink}
                type="button"
                className={`flex-1 py-2.5 px-5 rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer shadow-md select-none ${
                  copied
                    ? 'bg-[#0d2018] border border-[#1a4a24] text-[#2ecc71]'
                    : 'bg-[#f26522] hover:bg-[#d4561e] text-white shadow-[0_2px_12px_rgba(242,101,34,0.3)]'
                }`}
              >
                {copied ? (
                  <>
                    <Check size={16} className="text-[#2ecc71]" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    <span>Copy Link</span>
                  </>
                )}
              </button>

              {canNativeShare && (
                <button
                  onClick={handleNativeShare}
                  type="button"
                  className="py-2.5 px-4 rounded-xl border border-[#333] hover:border-[#444] bg-[#222228] hover:bg-[#2c2c34] text-[#ccc] hover:text-white text-sm font-medium transition flex items-center justify-center gap-2 cursor-pointer select-none"
                  title="Share using device options"
                >
                  <Share2 size={15} className="text-[#f26522]" />
                  <span>Share via...</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
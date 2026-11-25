'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from '@descope/nextjs-sdk/client'
import Navbar from '@/features/landing/components/Navbar'
import Hero from '@/features/landing/components/Hero'
import Marquee from '@/features/landing/components/Marquee'
import Features from '@/features/landing/components/Features'
import HowItWorks from '@/features/landing/components/HowItWorks'
import Pricing from '@/features/landing/components/Pricing'
/*import Testimonials from '@/features/landing/components/Testimonials'*/
import CTABand from '@/features/landing/components/CTABand'
import Footer from '@/features/landing/components/Footer'
import AboutUs from '@/features/landing/components/AboutUs'
import FAQ from '@/features/landing/components/FAQ'

export default function LandingPage() {
  const { session, isSessionLoading } = useSession() as any
  const router = useRouter()

  const isLoggedIn = Boolean(session?.token)

  useEffect(() => {
    if (!isSessionLoading && isLoggedIn) {
      const storedRole = typeof window !== 'undefined' ? localStorage.getItem('role') : null
      const descopeRole = (session?.user as any)?.role || (session?.token as any)?.role
      const role = storedRole || descopeRole
      if (role === 'admin') {
        router.replace('/dashboard')
      } else {
        router.replace('/user/dashboard')
      }
    }
  }, [isSessionLoading, isLoggedIn, session, router])

  if (isSessionLoading) return null
  if (isLoggedIn) return null

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <AboutUs />
        <Marquee />
        <Features />
        <HowItWorks />
        <Pricing />
        {/*<Testimonials />*/}
        <FAQ />
        <CTABand />
      </main>
      <Footer />
    </>
  )
}
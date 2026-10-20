'use client'

import { useEffect, useRef } from 'react'

import {
  Target,
  LineChart,
  Route,
  GraduationCap,
  Compass,
  Network,
} from "lucide-react";

import Link from 'next/link'


const features = [
  {
    icon: Target,
    title: 'ATS Resume Scanner',
    desc: "Upload your resume and get an instant ATS compatibility score. We highlight exactly what recruiters' systems flag and help you fix it.",
  },
  {
    icon: LineChart,
    title: 'Skill Analytics Dashboard',
    desc: 'Track streaks, monitor skill growth over time, and benchmark yourself against peers with our live leaderboard system.',
  },
  {
    icon: Route,
    title: 'Career Roadmaps',
    desc: 'Curated step-by-step learning paths for every tech role. From junior dev to staff engineer — know exactly what to learn next.',
  },
  {
    icon: GraduationCap,
    title: 'Quizzes & Tests',
    desc: 'Assess your knowledge with interactive quizzes and skill-based tests. Get instant feedback, identify gaps, and improve your strenghts.',
  },
  {
    icon: Compass, 
    title: 'Career Counselling',
    desc: 'Receive expert-backed career guidnce tailored to your goals. Discover opportunities, build a plan, and navigate your future with clarity.',
  },
  {
    icon: Network,
    title: 'DSA Visualizer',
    desc: 'Step through 80+ data structures and algorithms with interactive animations, line-by-line code tracing in 4 languages, and custom inputs.',
    href: '/user/visualizer',
  },
]

const delays = ['reveal-d1', 'reveal-d2', 'reveal-d3', 'reveal-d1', 'reveal-d2', 'reveal-d3']

export default function Features() {
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            observer.unobserve(e.target)
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    )
    const els = sectionRef.current?.querySelectorAll('.reveal')
    els?.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <section className="section" id="features" ref={sectionRef}>
      <div className="content-container">
        <div className="features-head reveal">
          <div className="section-tag">What We Offer</div>
          <h2 className="section-h2">Everything to <em>land the job</em></h2>
          <p className="section-lead">
            From your first application to your final offer - Emple has a tool for every step of your career journey.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feat, i) => {
            const cardContent = (
              <div className={`feat-card reveal ${delays[i]} h-full`}>
                <div className="feat-icon-box">
                  <feat.icon size={26} strokeWidth={2} />
                </div>
                <div className="feat-title flex items-center justify-between">
                  <span>{feat.title}</span>
                  {feat.href && <span className="text-xs text-[var(--orange)] font-semibold">Free &rarr;</span>}
                </div>
                <p className="feat-desc">{feat.desc}</p>
              </div>
            );

            if (feat.href) {
              return (
                <Link key={feat.title} href={feat.href} className="block no-underline">
                  {cardContent}
                </Link>
              );
            }

            return <div key={feat.title}>{cardContent}</div>;
          })}

           {/* <Link
              key={feat.title}
              href={feat.href}
              className={`feat-card reveal ${delays[i]}`}
              style={{ cursor: 'pointer', display: 'block' }}
            >
              <div className="feat-icon-box">{feat.icon}</div>
              <div className="feat-title">{feat.title}</div>
              <p className="feat-desc">{feat.desc}</p>
            </Link>*
          ))}*/}

        </div>
      </div>
    </section>
  )
}

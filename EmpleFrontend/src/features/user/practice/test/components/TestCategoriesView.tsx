'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Bug,
  Network,
  Code2,
  Building2,
  Clock,
  Sparkles,
  X,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

interface CategoryItem {
  id: string;
  title: string;
  description: string;
  detailedMessage: string;
  icon: React.ElementType;
  color: string;
  bgGlow: string;
  badge: string;
  features: string[];
}

const TEST_CATEGORIES: CategoryItem[] = [
  {
    id: 'debugging',
    title: 'Debugging',
    description: 'Practice identifying and fixing syntax, logic, and runtime issues across real codebases.',
    detailedMessage: "We're crafting challenging debugging scenarios with real-world stack traces, broken unit tests, and production bug simulations.",
    icon: Bug,
    color: '#f15a22',
    bgGlow: 'rgba(241, 90, 34, 0.15)',
    badge: 'Coming Soon',
    features: ['Real-world codebases', 'Timed error hunts', 'Automated test suite checks'],
  },
  {
    id: 'dsa',
    title: 'DSA',
    description: 'Practice data structures and algorithmic problem-solving techniques for technical rounds.',
    detailedMessage: "Comprehensive data structures and algorithms assessments curated to match the difficulty of tier-1 tech interviews.",
    icon: Network,
    color: '#6366f1',
    bgGlow: 'rgba(99, 102, 241, 0.15)',
    badge: 'Coming Soon',
    features: ['Arrays, Trees & Graphs', 'Dynamic Programming', 'Complexity Benchmarks'],
  },
  {
    id: 'language',
    title: 'Language',
    description: 'Practice language-specific programming concepts, frameworks, and modern idioms.',
    detailedMessage: "Language-focused assessments in Python, Java, C++, JavaScript, and Go designed to evaluate idiomatic mastery and core mechanics.",
    icon: Code2,
    color: '#06b6d4',
    bgGlow: 'rgba(6, 182, 212, 0.15)',
    badge: 'Coming Soon',
    features: ['Language-specific mechanics', 'Modern syntax & idioms', 'Framework fundamentals'],
  },
  {
    id: 'company-wise',
    title: 'Company Wise',
    description: 'Prepare with company-focused assessments structured around top hiring patterns.',
    detailedMessage: "Targeted assessments mimicking real screening tests from leading product and service tech companies.",
    icon: Building2,
    color: '#10b981',
    bgGlow: 'rgba(16, 185, 129, 0.15)',
    badge: 'Coming Soon',
    features: ['Company-specific formats', 'Curated question difficulty', 'Interview round simulation'],
  },
];

export default function TestCategoriesView() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryItem | null>(null);

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCategory(null);
      }
    };
    if (selectedCategory) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCategory]);

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 md:mb-10">
        <h1
          className="text-2xl sm:text-3xl font-extrabold text-[var(--text,#fff)] tracking-tight"
          style={{ fontFamily: 'var(--font-syne, "Plus Jakarta Sans", sans-serif)' }}
        >
          Tests
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--muted2,#8a8a9a)] max-w-2xl">
          Choose a category and get ready to test your skills.
        </p>
      </div>

      {/* 4 Category Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
        {TEST_CATEGORIES.map((cat) => {
          const IconComponent = cat.icon;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className="group relative flex flex-col justify-between rounded-2xl border border-[var(--border,#262936)] bg-[var(--surface,#13141c)] p-6 text-left transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-[#f15a22]/60 cursor-pointer overflow-hidden"
              style={{
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = `${cat.color}80`;
                e.currentTarget.style.boxShadow = `0 12px 32px ${cat.color}25, 0 4px 12px rgba(0,0,0,0.3)`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border, #262936)';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.25)';
              }}
            >
              {/* Subtle accent glow behind icon */}
              <div
                className="absolute -top-12 -right-12 w-28 h-28 rounded-full pointer-events-none opacity-40 transition-opacity duration-300 group-hover:opacity-75"
                style={{
                  background: `radial-gradient(circle, ${cat.color} 0%, transparent 70%)`,
                }}
              />

              <div>
                {/* Top: Icon box & Coming Soon badge */}
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div
                    className="w-13 h-13 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                    style={{
                      background: cat.bgGlow,
                      border: `1px solid ${cat.color}40`,
                      color: cat.color,
                    }}
                  >
                    <IconComponent size={26} strokeWidth={2.2} />
                  </div>

                  <span
                    className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border transition-colors"
                    style={{
                      background: 'rgba(255, 255, 255, 0.04)',
                      borderColor: 'rgba(255, 255, 255, 0.1)',
                      color: 'var(--muted2, #8a8a9a)',
                    }}
                  >
                    {cat.badge}
                  </span>
                </div>

                {/* Category Title */}
                <h2 className="text-xl font-bold text-[var(--text,#fff)] mb-2 group-hover:text-white transition-colors flex items-center gap-2">
                  <span>{cat.title}</span>
                </h2>

                {/* Description */}
                <p className="text-sm text-[var(--muted2,#8a8a9a)] leading-relaxed line-clamp-3 mb-6">
                  {cat.description}
                </p>
              </div>

              {/* Bottom action indicator */}
              <div
                className="pt-4 border-t border-[var(--border,#262936)]/70 flex items-center justify-between text-xs font-semibold"
                style={{ color: cat.color }}
              >
                <span className="flex items-center gap-1.5 opacity-90 group-hover:opacity-100">
                  <Clock size={13} />
                  <span>Stay tuned</span>
                </span>
                <span className="flex items-center gap-1 transition-transform group-hover:translate-x-1">
                  <span>Explore</span>
                  <ArrowRight size={13} />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Coming Soon Modal */}
      {selectedCategory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-category-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            background: 'rgba(0, 0, 0, 0.82)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
          }}
          onClick={() => setSelectedCategory(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border bg-[var(--surface,#13141c)] p-6 sm:p-8 shadow-2xl text-center overflow-hidden transition-all duration-300"
            style={{
              borderColor: `${selectedCategory.color}55`,
              boxShadow: `0 24px 60px rgba(0, 0, 0, 0.6), 0 0 35px ${selectedCategory.color}25`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ambient Background Aura */}
            <div
              className="absolute -top-24 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full pointer-events-none opacity-30"
              style={{
                background: `radial-gradient(circle, ${selectedCategory.color} 0%, transparent 70%)`,
              }}
            />

            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[var(--muted2,#8a8a9a)] hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-white/20"
              aria-label="Close dialog"
            >
              <X size={18} />
            </button>

            {/* Icon Header */}
            <div className="relative mx-auto mb-5 w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
              style={{
                background: selectedCategory.bgGlow,
                border: `1.5px solid ${selectedCategory.color}55`,
                color: selectedCategory.color,
              }}
            >
              {React.createElement(selectedCategory.icon, { size: 32, strokeWidth: 2.2 })}
            </div>

            {/* Status Pill Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3"
              style={{
                background: `${selectedCategory.color}15`,
                border: `1px solid ${selectedCategory.color}40`,
                color: selectedCategory.color,
              }}
            >
              <Sparkles size={12} />
              <span>Coming Soon</span>
            </div>

            {/* Title */}
            <h3
              id="modal-category-title"
              className="text-2xl font-extrabold text-[var(--text,#fff)] mb-3"
            >
              {selectedCategory.title} Assessments
            </h3>

            {/* Description */}
            <p className="text-sm text-[var(--muted2,#8a8a9a)] leading-relaxed mb-6">
              {selectedCategory.detailedMessage}
            </p>

            {/* Highlights */}
            <div className="rounded-xl border border-[var(--border,#262936)] bg-[var(--surface2,#1a1c28)]/60 p-4 mb-6 text-left space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted2,#8a8a9a)] block mb-1">
                What to expect:
              </span>
              {selectedCategory.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-[var(--text,#f0f0f4)]">
                  <CheckCircle2 size={14} style={{ color: selectedCategory.color, flexShrink: 0 }} />
                  <span>{feat}</span>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/user/practice/quiz"
                onClick={() => setSelectedCategory(null)}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold border border-[var(--border,#262936)] text-[var(--muted2,#8a8a9a)] hover:text-white hover:bg-white/5 transition-all text-center flex items-center justify-center gap-1.5"
              >
                <span>Try Quizzes Now</span>
              </Link>
              <button
                type="button"
                autoFocus
                onClick={() => setSelectedCategory(null)}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white transition-all hover:opacity-90 active:scale-95 shadow-md flex items-center justify-center"
                style={{
                  background: selectedCategory.color,
                }}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

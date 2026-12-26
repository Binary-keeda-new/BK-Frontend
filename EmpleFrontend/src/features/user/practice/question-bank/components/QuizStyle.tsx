'use client'

// Presentation copied from the Quiz screens so both modules look identical.
// The Quiz module itself is left untouched.
import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { ArrowRight, Layers } from 'lucide-react'
import { plural } from '@/shared/utils/qbank'
import type { BrowseNode } from '@/shared/types/qbank'
import { filterHref } from '../utils/filters'

export function PageTitle({ title, subtitle, compact }: { title: string; subtitle: string; compact?: boolean }) {
  return (
    <div className={`${compact ? 'mb-4' : 'mb-8'} min-w-0`}>
      <h1 className="m-0 break-words font-[family-name:var(--font-syne,sans-serif)] text-[clamp(20px,4vw,24px)] font-extrabold text-[var(--text)]">
        {title}
      </h1>
      <p className="mt-1 text-sm text-[var(--muted2)]">{subtitle}</p>
    </div>
  )
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm text-[var(--muted2)]">
      {children}
    </div>
  )
}

/**
 * The one landing card: choose a category (or all) and start practising. The categories and
 * counts are exactly what the server reports; "All Categories" counts them together.
 */
export function PracticeCard({ categories }: { categories: BrowseNode[] }) {
  const [categoryId, setCategoryId] = useState('')
  const total = categories.reduce((sum, node) => sum + node.problemCount, 0)
  const chosen = categories.find((node) => node._id === categoryId)
  const count = chosen ? chosen.problemCount : total
  return (
    <section
      aria-labelledby="practice-title"
      className="w-full max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-all duration-200 hover:border-[var(--orange)] hover:shadow-[0_8px_24px_rgba(241,90,34,0.15)] sm:p-6"
    >
      <div className="flex items-center gap-3">
        <Layers aria-hidden className="h-8 w-8 shrink-0 text-[var(--orange)]" />
        <h2 id="practice-title" className="m-0 text-[19px] font-bold text-[var(--text)]">Practice Questions</h2>
      </div>
      <label htmlFor="qbank-category" className="mb-1.5 mt-5 block text-xs font-semibold text-[var(--muted2)]">
        Select Category
      </label>
      <select
        id="qbank-category"
        className="w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--orange)]"
        value={categoryId}
        onChange={(event) => setCategoryId(event.target.value)}
      >
        <option value="">All Categories</option>
        {categories.map((node) => (
          <option key={node._id} value={node._id}>
            {node.name} ({node.problemCount})
          </option>
        ))}
      </select>
      {chosen ? <p className="mt-1.5 break-words text-sm leading-snug text-[var(--text)]">{chosen.name}</p> : null}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <span role="status" className="rounded-full border border-[var(--border)] bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold text-[var(--text)]">
          {plural(count, 'question')}
        </span>
        <Link
          href={filterHref(chosen ? { categoryId: chosen._id } : {})}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--orange)] px-5 py-2.5 text-sm font-semibold text-white no-underline transition hover:bg-[var(--orange-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)]"
        >
          Start Practice <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
      </div>
    </section>
  )
}

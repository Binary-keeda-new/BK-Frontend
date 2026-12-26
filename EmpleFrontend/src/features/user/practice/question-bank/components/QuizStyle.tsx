'use client'

// Presentation copied from the Quiz screens so both modules look identical.
// The Quiz module itself is left untouched.
import Link from 'next/link'
import type { ReactNode } from 'react'
import { BookOpen } from 'lucide-react'
import { plural } from '@/shared/utils/qbank'
import type { BrowseNode, Crumb } from '@/shared/types/qbank'
import { hierarchyHref } from '../utils/hierarchy'

export function PageTitle({ title, subtitle, compact }: { title: string; subtitle: string; compact?: boolean }) {
  return (
    <div className={`${compact ? 'mb-3' : 'mb-8'} min-w-0`}>
      <h1 className="m-0 break-words font-[family-name:var(--font-syne,sans-serif)] text-[clamp(20px,4vw,24px)] font-extrabold text-[var(--text)]">
        {title}
      </h1>
      <p className="mt-1 text-sm text-[var(--muted2)]">{subtitle}</p>
    </div>
  )
}

export function NodeGrid({ nodes, parentPath }: { nodes: BrowseNode[]; parentPath: Crumb[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] items-stretch gap-4">
      {nodes.map((node) => {
        return (
          <Link key={node._id} href={hierarchyHref([...parentPath, node])} className="flex no-underline">
            <div className="relative flex min-h-[170px] w-full cursor-pointer flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--orange)] hover:shadow-[0_8px_24px_rgba(241,90,34,0.2)]">
              <div className="mb-3">
                <BookOpen aria-hidden className="h-8 w-8 text-[var(--orange)]" />
              </div>
              <h2 className="mb-2 break-words text-[17px] font-bold text-[var(--text)]">{node.name}</h2>
              {node.description ? (
                <p className="mb-3.5 line-clamp-3 text-[13px] leading-normal text-[var(--muted2)]">{node.description}</p>
              ) : null}
              <div className="mt-auto inline-flex items-center gap-1.5 self-start rounded-full border border-[var(--border)] bg-[var(--surface2)] px-2.5 py-1.5 text-xs font-bold text-[var(--text)]">
                {plural(node.problemCount, 'question')}
              </div>
            </div>
          </Link>
        )
      })}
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


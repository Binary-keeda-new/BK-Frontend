'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { ErrorNotice } from '@/shared/components/qbank/ui'
import { useAsync } from '@/shared/hooks/useAsync'
import { browse } from '../services/qbank.service'
import FilterBar from '../components/FilterBar'
import { PracticeCard, Notice, PageTitle } from '../components/QuizStyle'
import QuestionList from './QuestionList'
import { filterHref, isLanding, readFilters } from '../utils/filters'
import { QBANK_ROOT } from '../utils/hierarchy'

const SHELL = 'px-6 sm:px-[clamp(8px,3vw,28px)] py-[clamp(16px,4vw,28px)]'
const SUBTITLE = 'Explore questions, practice concepts and improve your preparation.'

/** Category cards to start from, or, once a card or any filter is chosen, the unified question list. */
export default function QuestionBankHome() {
  const params = useSearchParams()
  const filters = readFilters(params)
  return isLanding(filters, params) ? <Landing /> : <Practice filters={filters} />
}

function Landing() {
  const { data, error, reload } = useAsync('qbank-root', () => browse())
  return (
    <div className={SHELL}>
      <PageTitle title="Question Bank" subtitle={SUBTITLE} />
      {error ? (
        <ErrorNotice message={error} onRetry={reload} />
      ) : !data ? (
        <Notice>Loading categories...</Notice>
      ) : data.children.length ? (
        <PracticeCard categories={data.children} />
      ) : (
        <Notice>No questions available yet.</Notice>
      )}
    </div>
  )
}

function Practice({ filters }: { filters: ReturnType<typeof readFilters> }) {
  const router = useRouter()
  return (
    <div className={SHELL}>
      <Link href={QBANK_ROOT} className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--orange)] no-underline hover:underline">
        <ArrowLeft aria-hidden className="h-4 w-4" /> Back to Question Bank
      </Link>
      <PageTitle title="Question Bank" subtitle={SUBTITLE} compact />
      <FilterBar filters={filters} onChange={(next) => router.push(filterHref(next))} onPrune={(next) => router.replace(filterHref(next))} />
      <QuestionList key={JSON.stringify(filters)} filters={filters} />
    </div>
  )
}

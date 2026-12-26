'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { ErrorNotice } from '@/shared/components/qbank/ui'
import { useAsync } from '@/shared/hooks/useAsync'
import { browse } from '../services/qbank.service'
import FilterBar from '../components/FilterBar'
import { NodeGrid, Notice, PageTitle } from '../components/QuizStyle'
import QuestionList from './QuestionList'
import { filterHref, readFilters } from '../utils/filters'

/** Categories to browse, or the questions matching the chosen filters. */
export default function QuestionBankHome() {
  const router = useRouter()
  const filters = readFilters(useSearchParams())
  const filtered = Object.keys(filters).length > 0
  const { data, error, reload } = useAsync('qbank-root', () => browse())

  return (
    <div className="p-6">
      <PageTitle title="Question Bank" subtitle={filtered ? 'Select an option to check your answer' : 'Select a category, or use the filters'} compact />
      <FilterBar filters={filters} onChange={(next) => router.push(filterHref(next))} onPrune={(next) => router.replace(filterHref(next))} />
      {filtered ? (
        <QuestionList key={JSON.stringify(filters)} filters={filters} />
      ) : error ? (
        <ErrorNotice message={error} onRetry={reload} />
      ) : !data ? (
        <Notice>Loading categories...</Notice>
      ) : data.children.length ? (
        <NodeGrid nodes={data.children} parentPath={[]} />
      ) : (
        <Notice>No questions available yet.</Notice>
      )}
    </div>
  )
}

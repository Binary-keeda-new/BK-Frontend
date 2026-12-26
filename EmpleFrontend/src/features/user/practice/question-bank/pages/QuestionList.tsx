'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ErrorNotice, Loading, styles } from '@/shared/components/qbank/ui'
import { listProblems } from '../services/qbank.service'
import QuestionCard from '../components/QuestionCard'
import { Notice } from '../components/QuizStyle'
import { cardKey, mergeProblems } from '../utils/list'
import type { Filters, Problem } from '@/shared/types/qbank'

const PAGE_SIZE = 20

/**
 * Every matching question in one scrollable list, in the document's order.
 * More are loaded as the end of the list comes into view (or with the button),
 * so a large collection never loads at once. Each card keeps its own state.
 */
export default function QuestionList({ filters }: { filters: Filters }) {
  const [items, setItems] = useState<Problem[]>([])
  const [total, setTotal] = useState<number | null>(null)
  const [loaded, setLoaded] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  // What the loader works from, kept in refs so a new set of filters never reads old values.
  const state = useRef({ items: [] as Problem[], loaded: 0, total: null as number | null })
  const busy = useRef(false)
  const end = useRef<HTMLDivElement>(null)
  const generation = useRef(0)

  /** Loads the next page, or reloads the pages already shown when `again` is set. */
  const load = useCallback(
    async (again = false) => {
      if (busy.current) return
      busy.current = true
      const mine = generation.current
      setLoading(true)
      setError('')
      try {
        const { loaded, items, total } = state.current
        const last = again ? Math.max(1, loaded) : loaded + 1
        let next: Problem[] = again ? [] : items
        let count = total
        for (let page = again ? 1 : last; page <= last; page += 1) {
          const result = await listProblems({ ...filters, page, limit: PAGE_SIZE })
          if (mine !== generation.current) return
          next = mergeProblems(next, result.problems)
          count = result.pagination.total
        }
        state.current = { items: next, loaded: last, total: count }
        setItems(next)
        setTotal(count)
        setLoaded(last)
      } catch (err) {
        if (mine === generation.current) setError(err instanceof Error ? err.message : 'Could not load questions')
      } finally {
        busy.current = false
        if (mine === generation.current) setLoading(false)
      }
    },
    [filters]
  )

  // A new set of filters starts a new list.
  useEffect(() => {
    generation.current += 1
    busy.current = false
    state.current = { items: [], loaded: 0, total: null }
    setItems([])
    setTotal(null)
    setLoaded(0)
    setError('')
    void load()
    return () => {
      generation.current += 1
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(filters)])

  const more = total !== null && items.length < total && loaded * PAGE_SIZE < total
  useEffect(() => {
    const target = end.current
    if (!target || !more || loading || error || typeof IntersectionObserver === 'undefined') return
    const watcher = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && void load(), { rootMargin: '600px' })
    watcher.observe(target)
    return () => watcher.disconnect()
  }, [more, loading, error, load])

  if (error && !items.length) return <ErrorNotice message={error} onRetry={() => void load()} />
  if (total === null) return <Loading label="Loading questions…" />
  if (!total) return <Notice>No questions match these filters.</Notice>

  return (
    <section aria-label="Questions" className="w-full">
      <p role="status" className="mb-2 text-xs text-[var(--muted2)]">
        Showing {items.length} of {total} questions
      </p>
      <ol className="flex list-none flex-col gap-4 p-0">
        {items.map((problem, index) => (
          <li key={cardKey(problem)}>
            <QuestionCard problem={problem} number={index + 1} onStale={() => void load(true)} />
          </li>
        ))}
      </ol>
      {error ? <div className="mt-3"><ErrorNotice message={error} onRetry={() => void load()} /></div> : null}
      <div ref={end} className="mt-4 flex justify-center py-2">
        {more ? (
          <button type="button" className={styles.secondary} disabled={loading} onClick={() => void load()}>
            {loading ? 'Loading…' : 'Load more questions'}
          </button>
        ) : (
          <p className="text-xs text-[var(--muted2)]">End of the list.</p>
        )}
      </div>
    </section>
  )
}

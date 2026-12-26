'use client'

import { useEffect, useState } from 'react'
import { ChevronDown, RotateCcw } from 'lucide-react'
import { ErrorNotice, styles } from '@/shared/components/qbank/ui'
import { useAsync } from '@/shared/hooks/useAsync'
import { getFilterOptions } from '../services/qbank.service'
import { FILTER_FIELDS, changeFilter, droppedFilters, isFilterDisabled } from '../utils/filters'
import type { Filters } from '@/shared/types/qbank'

type Props = {
  filters: Filters
  onChange: (filters: Filters) => void
  /** Removes choices that no longer match anything, without a history entry. */
  onPrune: (filters: Filters) => void
}

/** "All Categories", "All Subcategories", … */
const ALL: Record<string, string> = {
  Category: 'All Categories',
  Subcategory: 'All Subcategories',
  Topic: 'All Topics',
  Subtopic: 'All Subtopics',
  Exam: 'All Exams',
  Year: 'All Years',
}

/** A closed dropdown cuts long names short, so a chosen long name is also written out in full beneath it. */
const LONG_NAME = 34

export default function FilterBar({ filters, onChange, onPrune }: Props) {
  const [notice, setNotice] = useState('')
  // On a phone the six filters sit in a panel that opens on demand.
  const [open, setOpen] = useState(false)
  const { data, previous, error, reload } = useAsync(`filters:${JSON.stringify(filters)}`, () =>
    getFilterOptions(filters)
  )
  // Keep the earlier lists on screen while the next ones load.
  const options = data ?? previous
  const count = Object.keys(filters).length
  const active = count > 0

  const dropped = data ? droppedFilters(filters, data.selection) : []
  const message = dropped.length ? `Cleared because no question matches it with your other choices: ${dropped.join(', ')}.` : ''
  if (message && message !== notice) setNotice(message)

  useEffect(() => {
    if (data && droppedFilters(filters, data.selection).length) onPrune(data.selection)
  })

  const choose = (next: Filters) => {
    setNotice('')
    onChange(next)
  }

  return (
    <section aria-label="Filters" className="mb-5">
      <button
        type="button"
        className={`${styles.secondary} w-full justify-between sm:hidden`}
        aria-expanded={open}
        aria-controls="qbank-filter-panel"
        onClick={() => setOpen((value) => !value)}
      >
        <span>Filters{active ? ` (${count} selected)` : ''}</span>
        <ChevronDown aria-hidden className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <div id="qbank-filter-panel" className={`${open ? 'mt-3 block' : 'hidden'} sm:mt-0 sm:block`}>
        <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {FILTER_FIELDS.map(({ field, label }) => {
            const list = options?.[field] ?? []
            const value = filters[field] ?? ''
            const id = `qbank-filter-${field}`
            const chosen = list.find((o) => o.value === value)
            return (
              <div key={field} className="min-w-0">
                <label htmlFor={id} className={styles.label}>
                  {label}
                </label>
                <select
                  id={id}
                  className={`${styles.input} truncate`}
                  title={chosen?.label ?? undefined}
                  value={value}
                  disabled={isFilterDisabled(filters, field)}
                  onChange={(event) => choose(changeFilter(filters, field, event.target.value))}
                >
                  <option value="">{ALL[label]}</option>
                  {value && !list.some((o) => o.value === value) ? (
                    <option value={value}>{data ? 'No questions' : 'Loading…'}</option>
                  ) : null}
                  {list.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label} ({o.count})
                    </option>
                  ))}
                </select>
                {chosen && chosen.label.length > LONG_NAME ? (
                  <p className="mt-1 break-words text-xs leading-snug text-[var(--muted2)]">{chosen.label}</p>
                ) : null}
              </div>
            )
          })}
        </div>
        <div className="mt-4">
          <button type="button" className={styles.secondary} disabled={!active} onClick={() => choose({})}>
            <RotateCcw aria-hidden className="h-4 w-4" /> Reset Filters
          </button>
        </div>
      </div>
      {notice ? <p role="status" className="mt-2 text-xs text-amber-400">{notice}</p> : null}
      {error ? <div className="mt-2"><ErrorNotice message={error} onRetry={reload} /></div> : null}
    </section>
  )
}

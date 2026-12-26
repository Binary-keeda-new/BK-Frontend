'use client'

import { useEffect, useState } from 'react'
import { RotateCcw } from 'lucide-react'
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

export default function FilterBar({ filters, onChange, onPrune }: Props) {
  const [notice, setNotice] = useState('')
  const { data, previous, error, reload } = useAsync(`filters:${JSON.stringify(filters)}`, () =>
    getFilterOptions(filters)
  )
  // Keep the earlier lists on screen while the next ones load.
  const options = data ?? previous
  const active = Object.keys(filters).length > 0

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
    <section aria-label="Filters" className="mb-4">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-[repeat(6,minmax(0,1fr))_auto]">
        {FILTER_FIELDS.map(({ field, label }) => {
          const list = options?.[field] ?? []
          const value = filters[field] ?? ''
          return (
            <select
              key={field}
              aria-label={label}
              className={`${styles.input} min-w-0`}
              value={value}
              disabled={isFilterDisabled(filters, field)}
              onChange={(event) => choose(changeFilter(filters, field, event.target.value))}
            >
              <option value="">{label}: All</option>
              {value && !list.some((o) => o.value === value) ? (
                <option value={value}>{data ? `${label}: no questions` : 'Loading…'}</option>
              ) : null}
              {list.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label} ({o.count})
                </option>
              ))}
            </select>
          )
        })}
        <button type="button" className={`${styles.secondary} col-span-2 md:col-span-3 xl:col-span-1`} disabled={!active} onClick={() => choose({})}>
          <RotateCcw aria-hidden className="h-4 w-4" /> Reset Filters
        </button>
      </div>
      {notice ? <p role="status" className="mt-2 text-xs text-amber-400">{notice}</p> : null}
      {error ? <div className="mt-2"><ErrorNotice message={error} onRetry={reload} /></div> : null}
    </section>
  )
}

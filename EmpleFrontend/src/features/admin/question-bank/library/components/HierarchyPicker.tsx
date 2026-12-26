'use client'

import { styles } from '@/shared/components/qbank/ui'
import { useAsync } from '@/shared/hooks/useAsync'
import { LEVELS, LEVEL_LABELS } from '@/shared/utils/qbank'
import { listNodes } from '../services/adminQbank.service'

function LevelSelect({
  depth,
  value,
  onChange,
}: {
  depth: number
  value: string[]
  onChange: (value: string[]) => void
}) {
  const level = LEVELS[depth]
  const parentId = value[depth - 1]
  const ready = depth === 0 || Boolean(parentId)
  // Include archived items so an existing selection still displays.
  const { data, error, loading, reload } = useAsync(`picker:${level}:${parentId ?? ''}:${ready}`, () =>
    ready ? listNodes({ level, parentId, includeArchived: true }) : Promise.resolve([])
  )
  const label = LEVEL_LABELS[level].one

  return (
    <label className="block min-w-0">
      <span className={styles.label}>{label} *</span>
      <select
        className={styles.input}
        value={value[depth] ?? ''}
        disabled={!ready || loading}
        onChange={(event) => {
          const next = value.slice(0, depth)
          if (event.target.value) next.push(event.target.value)
          onChange(next)
        }}
      >
        <option value="">{loading && ready ? 'Loading…' : `Select ${label.toLowerCase()}`}</option>
        {data?.map((node) => (
          <option key={node._id} value={node._id} disabled={node.isArchived}>
            {node.name}
            {node.isArchived ? ' (archived)' : ''}
          </option>
        ))}
      </select>
      {error ? (
        <button type="button" onClick={reload} className="mt-1 text-xs text-red-400 underline">
          {error} Retry
        </button>
      ) : null}
    </label>
  )
}

export default function HierarchyPicker({
  value,
  onChange,
  depth = LEVELS.length,
}: {
  value: string[]
  onChange: (value: string[]) => void
  /** How many levels to choose, starting at category. */
  depth?: number
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {Array.from({ length: depth }, (_, index) => (
        <LevelSelect key={index} depth={index} value={value} onChange={onChange} />
      ))}
    </div>
  )
}

import type { FilterField, Filters } from '@/shared/types/qbank'
import { QBANK_ROOT } from './hierarchy'

/** In cascading order: each list reflects the choices before it. */
export const FILTER_FIELDS: { field: FilterField; label: string }[] = [
  { field: 'categoryId', label: 'Category' },
  { field: 'subcategoryId', label: 'Subcategory' },
  { field: 'topicId', label: 'Topic' },
  { field: 'subtopicId', label: 'Subtopic' },
  { field: 'exam', label: 'Exam' },
  { field: 'year', label: 'Year' },
]

export const readFilters = (params: { get: (name: string) => string | null | undefined }) => {
  const filters: Filters = {}
  for (const { field } of FILTER_FIELDS) {
    const value = params.get(field)
    if (value) filters[field] = value
  }
  return filters
}

const HIERARCHY_DEPTH = 4

/**
 * Applies one choice. Deeper levels of the hierarchy belong to the old parent,
 * so they are cleared. Every other choice is kept; the server then reports
 * which of them are still possible.
 */
export const changeFilter = (filters: Filters, field: FilterField, value: string) => {
  const next: Filters = { ...filters }
  const index = FILTER_FIELDS.findIndex((f) => f.field === field)
  if (index < HIERARCHY_DEPTH) {
    for (const item of FILTER_FIELDS.slice(index + 1, HIERARCHY_DEPTH)) delete next[item.field]
  }
  if (value) next[field] = value
  else delete next[field]
  return next
}

/** Names of the chosen filters that `kept` no longer contains. */
export const droppedFilters = (filters: Filters, kept: Filters) =>
  FILTER_FIELDS.filter((f) => filters[f.field] && kept[f.field] !== filters[f.field]).map((f) => f.label)

/** A level of the hierarchy can be chosen only once the level above it is. */
export const isFilterDisabled = (filters: Filters, field: FilterField) => {
  const index = FILTER_FIELDS.findIndex((f) => f.field === field)
  return index > 0 && index < HIERARCHY_DEPTH && !filters[FILTER_FIELDS[index - 1].field]
}

/** Query parameter that opens the list with no restriction (the bare address is the landing page). */
export const BROWSE_ALL = 'browse'

/** The question list for these filters. With none, `?browse=all` keeps it from returning to the landing page. */
export const filterHref = (filters: Filters) => {
  const query = new URLSearchParams(filters as Record<string, string>).toString()
  return `${QBANK_ROOT}?${query || `${BROWSE_ALL}=all`}`
}

/** The landing page shows only for the bare address; any filter, or an explicit browse, opens the list. */
export const isLanding = (filters: Filters, params: { get: (name: string) => string | null | undefined }) =>
  Object.keys(filters).length === 0 && params.get(BROWSE_ALL) !== 'all'

/**
 * Old hierarchy addresses (/question-bank/<category>/<subcategory>/…) now lead to the single
 * list: the levels in the path, and any filters in the query, become the selected filters.
 */
export const legacyHref = (
  params: Record<string, string | undefined>,
  query: Record<string, string | string[] | undefined> = {}
) => {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)
  const fromQuery = readFilters({ get: (name) => first(query[name]) })
  const fromPath = readFilters({ get: (name) => params[name] })
  return filterHref({ ...fromQuery, ...fromPath })
}

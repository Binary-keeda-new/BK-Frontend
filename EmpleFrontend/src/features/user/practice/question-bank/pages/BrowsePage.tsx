'use client'

import { useParams, useRouter } from 'next/navigation'
import { Breadcrumbs, ErrorNotice } from '@/shared/components/qbank/ui'
import { useAsync } from '@/shared/hooks/useAsync'
import { LEVEL_LABELS } from '@/shared/utils/qbank'
import { browse } from '../services/qbank.service'
import FilterBar from '../components/FilterBar'
import { NodeGrid, Notice, PageTitle } from '../components/QuizStyle'
import QuestionList from './QuestionList'
import { QBANK_ROOT, hierarchyHref } from '../utils/hierarchy'
import { filterHref, readFilters } from '../utils/filters'

/** One screen for every level; the deepest route parameter picks the node. */
export default function BrowsePage() {
  const router = useRouter()
  const params = useParams<Record<string, string>>()
  const nodeId = params.subtopicId ?? params.topicId ?? params.subcategoryId ?? params.categoryId
  // The levels in the address are the filters already chosen.
  const filters = readFilters({ get: (name) => params[name] })
  const { data, error, reload } = useAsync(`browse:${nodeId}`, () => browse(nodeId))

  if (error) {
    return (
      <div className="p-6">
        <Breadcrumbs items={[{ label: 'Question Bank', href: QBANK_ROOT }, { label: 'Unavailable' }]} />
        <ErrorNotice message={error} onRetry={reload} />
      </div>
    )
  }
  if (!data?.node) {
    return (
      <div className="p-6">
        <Notice>Loading...</Notice>
      </div>
    )
  }

  const { node, path, childLevel, children } = data
  const labels = childLevel ? LEVEL_LABELS[childLevel] : null

  return (
    <div className={`px-[clamp(8px,3vw,28px)] ${labels ? 'py-[clamp(16px,4vw,28px)]' : 'py-3'}`}>
      <Breadcrumbs
        items={[
          { label: 'Question Bank', href: QBANK_ROOT },
          ...path.map((crumb, index) => ({ label: crumb.name, href: hierarchyHref(path, index + 1) })),
        ]}
      />
      <PageTitle
        compact
        title={node.name}
        subtitle={node.description || (labels ? `Choose a ${labels.one.toLowerCase()}` : 'Select an option to check your answer')}
      />
      <FilterBar filters={filters} onChange={(next) => router.push(filterHref(next))} onPrune={(next) => router.replace(filterHref(next))} />

      {!labels ? (
        <QuestionList filters={filters} />
      ) : children.length ? (
        <NodeGrid nodes={children} parentPath={path} />
      ) : (
        <Notice>No {labels.many.toLowerCase()} available yet.</Notice>
      )}
    </div>
  )
}

'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import type { CSSProperties } from 'react'
import { ArrowLeft, ListChecks, Upload } from 'lucide-react'
import { Badge, Breadcrumbs, ErrorNotice, Loading, PageHeader, styles } from '@/shared/components/qbank/ui'
import { useAsync } from '@/shared/hooks/useAsync'
import { LEVELS } from '@/shared/utils/qbank'
import { getNode } from '../services/adminQbank.service'
import ImportWorkspace from '../components/ImportWorkspace'
import NodeManager from '../components/NodeManager'
import ProblemManager from '../components/ProblemManager'

type View = 'browse' | 'problems' | 'import'
type Target = { node?: string; view?: View; importId?: string }

// The shared Question Bank components use the user theme names; map them to the
// admin shell's tokens so the library matches the rest of the dashboard.
const adminTheme = {
  '--bg': 'var(--clr-bg, #0e0f13)',
  '--surface': 'var(--clr-surface, #161820)',
  '--surface2': 'var(--clr-surface2, #1e2028)',
  '--border': 'var(--clr-border2, rgba(255,255,255,0.12))',
  '--text': 'var(--clr-text, #f0f0f4)',
  '--muted2': 'var(--clr-text2, #8a8a9a)',
} as CSSProperties

export default function QuestionLibraryPage() {
  const router = useRouter()
  const params = useSearchParams()
  const nodeId = params.get('node') ?? undefined
  const importId = params.get('import') ?? undefined
  const view_ = params.get('view')
  const requested: View = view_ === 'problems' || view_ === 'import' ? view_ : 'browse'

  const current = useAsync(`library-node:${nodeId ?? 'root'}`, () =>
    nodeId ? getNode(nodeId) : Promise.resolve(null)
  )

  const go = (target: Target) => {
    const query = new URLSearchParams({ section: 'question-library' })
    if (target.node) query.set('node', target.node)
    if (target.view && target.view !== 'browse') query.set('view', target.view)
    if (target.importId) query.set('import', target.importId)
    router.push(`/dashboard?${query}`)
  }

  const path = current.data?.path ?? []
  const node = current.data?.node
  const ids = path.map((c) => c._id)
  const childLevel = LEVELS[path.length]
  // A subtopic has no children, so browsing it means listing its problems.
  const view: View = requested === 'browse' && node && !childLevel ? 'problems' : requested
  const viewLabel = { browse: '', problems: 'Questions', import: 'Import' }[view]
  const archived = Boolean(node?.isArchived)

  return (
    <div style={adminTheme} className="min-h-full w-full max-w-[1100px] px-4 py-6 text-[var(--text)] sm:px-6 lg:px-8">
      <PageHeader
        title="Practice Library"
        description="Upload a DOCX of questions and answers. Valid questions are published automatically."
        actions={
          <>
            {view !== 'problems' ? (
              <button type="button" className={styles.secondary} onClick={() => go({ node: nodeId, view: 'problems' })}>
                <ListChecks aria-hidden className="h-4 w-4" /> {nodeId ? 'Questions here' : 'All questions'}
              </button>
            ) : null}
            {view !== 'import' ? (
              <button type="button" className={styles.secondary} onClick={() => go({ node: nodeId, view: 'import' })}>
                <Upload aria-hidden className="h-4 w-4" /> Upload DOCX
              </button>
            ) : null}
          </>
        }
      />

      <Breadcrumbs
        items={[
          { label: 'Library', onClick: () => go({}) },
          ...path.map((crumb) => ({ label: crumb.name, onClick: () => go({ node: crumb._id }) })),
          ...(viewLabel ? [{ label: viewLabel }] : []),
        ]}
      />

      {current.error ? (
        <ErrorNotice message={current.error} onRetry={current.reload} />
      ) : current.data === undefined ? (
        <Loading />
      ) : (
        <>
          {nodeId ? (
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                className={styles.secondary}
                onClick={() => go(view === 'browse' || !childLevel ? { node: ids.at(-2) } : { node: nodeId })}
              >
                <ArrowLeft aria-hidden className="h-4 w-4" /> Back
              </button>
              <h2 className="break-words text-lg font-bold">{node?.name}</h2>
              {archived ? <Badge tone="amber">Archived</Badge> : null}
              {node?.description ? <p className="w-full text-sm text-[var(--muted2)]">{node.description}</p> : null}
            </div>
          ) : null}

          {view === 'browse' && childLevel ? (
            <NodeManager
              key={nodeId ?? 'root'}
              level={childLevel}
              parentPath={ids}
              parentArchived={archived}
              onOpen={(id) => go({ node: id })}
            />
          ) : null}

          {view === 'problems' ? <ProblemManager key={`${nodeId ?? 'root'}:${importId ?? ''}`} nodeId={nodeId} importId={importId} onClearImport={() => go({ node: nodeId, view: 'problems' })} /> : null}

          {view === 'import' ? <ImportWorkspace onViewQuestions={(id) => go({ view: 'problems', importId: id })} /> : null}
        </>
      )}
    </div>
  )
}

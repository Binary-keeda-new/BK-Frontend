'use client'

import { useState } from 'react'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import EmptyState from '@/shared/components/ui/EmptyState'
import ProblemView from '@/shared/components/qbank/ProblemView'
import { Badge, ConfirmDialog, ErrorNotice, Loading, Modal, Pager, styles } from '@/shared/components/qbank/ui'
import { useAsync } from '@/shared/hooks/useAsync'
import { blocksToText, toSolution } from '@/shared/utils/qbank'
import type { AdminProblem } from '@/shared/types/qbank'
import { deleteProblem, listProblems } from '../services/adminQbank.service'
import QuestionEditor from './QuestionEditor'

type Props = { nodeId?: string; importId?: string; onClearImport?: () => void }

const initialFilters = { search: '', type: '', exam: '', year: '' }

export default function ProblemManager({ nodeId, importId, onClearImport }: Props) {
  const [filters, setFilters] = useState(initialFilters)
  const [searchDraft, setSearchDraft] = useState('')
  const [page, setPage] = useState(1)
  const [preview, setPreview] = useState<AdminProblem | null>(null)
  const [editing, setEditing] = useState<AdminProblem | null>(null)
  const [removing, setRemoving] = useState<AdminProblem | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null)

  const { data, error, loading, reload } = useAsync(
    `admin-problems:${nodeId ?? ''}:${importId ?? ''}:${page}:${JSON.stringify(filters)}`,
    () => listProblems({ nodeId, importId, page, limit: 20, ...filters })
  )

  const filter = (changes: Partial<typeof initialFilters>) => {
    setFilters((f) => ({ ...f, ...changes }))
    setPage(1)
  }

  const run = async (action: () => Promise<string>) => {
    setBusy(true)
    setNotice(null)
    try {
      setNotice({ text: await action() })
    } catch (err) {
      setNotice({ text: err instanceof Error ? err.message : 'Action failed', error: true })
    } finally {
      reload()
      setBusy(false)
      setRemoving(null)
    }
  }

  const problems = data?.problems ?? []

  return (
    <section aria-label="Questions">
      {importId ? (
        <p className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-[var(--surface2)] p-3 text-sm">
          Showing the questions of one import, in document order.
          {onClearImport ? <button type="button" className={styles.secondary} onClick={onClearImport}>Show all questions</button> : null}
        </p>
      ) : null}
      <form
        className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-[minmax(0,1fr)_auto_8rem_6rem_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          filter({ search: searchDraft.trim() })
        }}
      >
        <input type="search" className={`${styles.input} col-span-2 lg:col-span-1`} aria-label="Search questions" placeholder="Search question text" value={searchDraft} onChange={(e) => setSearchDraft(e.target.value)} />
        <select className={styles.input} aria-label="Question type" value={filters.type} onChange={(e) => filter({ type: e.target.value })}>
          <option value="">All types</option>
          <option value="MCQ">MCQ</option>
          <option value="MSQ">MSQ</option>
          <option value="NAT">NAT</option>
        </select>
        <input className={styles.input} aria-label="Exam" placeholder="Exam" value={filters.exam} onChange={(e) => filter({ exam: e.target.value.trim() })} />
        <input className={styles.input} aria-label="Year" placeholder="Year" value={filters.year} onChange={(e) => filter({ year: e.target.value.trim() })} />
        <button type="submit" className={styles.secondary}>Search</button>
      </form>

      {notice ? (
        <p role={notice.error ? 'alert' : 'status'} className={`mb-3 rounded-xl border p-3 text-sm ${notice.error ? 'border-red-500/30 bg-red-500/10 text-red-400' : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'}`}>
          {notice.text}
        </p>
      ) : null}

      {error ? (
        <ErrorNotice message={error} onRetry={reload} />
      ) : !data ? (
        <Loading label="Loading questions…" />
      ) : problems.length ? (
        <>
          <ul className={`flex flex-col gap-2.5 ${loading ? 'opacity-60' : ''}`}>
            {problems.map((problem) => {
              const title = blocksToText(problem.content) || '[image]'
              return (
                <li key={problem._id} className={`${styles.card} flex flex-col gap-3 p-4 md:flex-row md:items-center`}>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 break-words text-sm font-semibold">{title}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {problem.sourceOrder ? <Badge>#{problem.sourceOrder}</Badge> : null}
                      {problem.status === 'draft' ? <Badge tone="amber">Not published (hidden from students)</Badge> : null}
                      {problem.editedAt ? <Badge tone="green">Edited</Badge> : null}
                      {[problem.exam, problem.year].filter(Boolean).map((value) => (
                        <Badge key={value}>{value}</Badge>
                      ))}
                      <Badge tone="orange">{problem.type}</Badge>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={styles.icon} aria-label="View question" title="View" onClick={() => setPreview(problem)}><Eye className="h-4 w-4" /></button>
                    <button type="button" className={styles.icon} aria-label="Edit question" title="Edit" onClick={() => setEditing(problem)}><Pencil className="h-4 w-4" /></button>
                    <button type="button" className={styles.icon} aria-label="Delete question" title="Delete" onClick={() => setRemoving(problem)}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      ) : (
        <EmptyState title="No questions found" description="Upload a document, or change the filters." />
      )}

      <Pager info={data?.pagination} disabled={loading} onChange={setPage} />

      {preview ? (
        <Modal title="Preview" wide onClose={() => setPreview(null)}>
          <ProblemView problem={preview} revealed={toSolution(preview.type, preview)} />
        </Modal>
      ) : null}

      {editing ? (
        <QuestionEditor
          problem={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            setNotice({ text: 'Question saved. Students see the new version now.' })
            reload()
          }}
        />
      ) : null}

      {removing ? (
        <ConfirmDialog
          title="Delete question?"
          message={
            <>
              <p className="line-clamp-3 text-[var(--text)]">{blocksToText(removing.content)}</p>
              <p className="mt-2">It will be removed from the Question Bank.</p>
            </>
          }
          confirmLabel="Delete"
          danger
          busy={busy}
          onClose={() => setRemoving(null)}
          onConfirm={() =>
            run(async () => {
              await deleteProblem(removing._id)
              // Step back when the last item on a later page disappears.
              if (problems.length === 1 && page > 1) setPage(page - 1)
              return 'Question deleted.'
            })
          }
        />
      ) : null}
    </section>
  )
}

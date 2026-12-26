'use client'

import { useState } from 'react'
import { Archive, ArchiveRestore, Pencil, Plus } from 'lucide-react'
import EmptyState from '@/shared/components/ui/EmptyState'
import { Badge, ConfirmDialog, ErrorNotice, Loading, Modal, styles } from '@/shared/components/qbank/ui'
import { useAsync } from '@/shared/hooks/useAsync'
import { LEVEL_LABELS, plural } from '@/shared/utils/qbank'
import type { AdminNode, Level } from '@/shared/types/qbank'
import { createNode, listNodes, setNodeArchived, updateNode } from '../services/adminQbank.service'
import HierarchyPicker from './HierarchyPicker'

type Props = {
  level: Level
  /** Ids of the current ancestors, category first. */
  parentPath: string[]
  parentArchived: boolean
  onOpen: (id: string) => void
}

function NodeForm({ level, parentPath, node, onClose, onSaved }: { level: Level; parentPath: string[]; node?: AdminNode; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(node?.name ?? '')
  const [description, setDescription] = useState(node?.description ?? '')
  const [parents, setParents] = useState(parentPath)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const label = LEVEL_LABELS[level].one.toLowerCase()
  const depth = parentPath.length

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return setError('Name is required')
    if (!node && depth > 0 && !parents[depth - 1]) return setError('Select the parent first')
    setSaving(true)
    setError('')
    try {
      if (node) await updateNode(node._id, { name, description })
      else await createNode({ level, parentId: parents[depth - 1], name, description })
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save')
      setSaving(false)
    }
  }

  return (
    <Modal title={node ? `Edit ${label}` : `New ${label}`} onClose={() => !saving && onClose()}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        {!node && depth > 0 ? <HierarchyPicker depth={depth} value={parents} onChange={setParents} /> : null}
        <label>
          <span className={styles.label}>Name *</span>
          <input className={styles.input} value={name} maxLength={120} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          <span className={styles.label}>Description</span>
          <textarea className={styles.input} rows={3} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        {error ? <p role="alert" className="text-sm text-red-400">{error}</p> : null}
        <div className="flex justify-end gap-2">
          <button type="button" className={styles.secondary} onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className={styles.primary} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  )
}

export default function NodeManager({ level, parentPath, parentArchived, onOpen }: Props) {
  const parentId = parentPath.at(-1)
  const [search, setSearch] = useState('')
  const [includeArchived, setIncludeArchived] = useState(false)
  const [editing, setEditing] = useState<AdminNode | 'new' | null>(null)
  const [archiving, setArchiving] = useState<AdminNode | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')

  const { data, error, reload } = useAsync(`nodes:${level}:${parentId ?? ''}:${includeArchived}`, () =>
    listNodes({ level, parentId, includeArchived })
  )
  const labels = LEVEL_LABELS[level]
  const query = search.trim().toLowerCase()
  const visible = data?.filter((n) => !query || n.name.toLowerCase().includes(query))

  const toggleArchive = async (node: AdminNode) => {
    setBusy(true)
    setActionError('')
    try {
      await setNodeArchived(node._id, !node.isArchived)
      reload()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update')
    } finally {
      setBusy(false)
      setArchiving(null)
    }
  }

  return (
    <section aria-label={labels.many}>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input type="search" className={`${styles.input} sm:max-w-xs`} aria-label={`Search ${labels.many.toLowerCase()}`} placeholder={`Search ${labels.many.toLowerCase()}`} value={search} onChange={(e) => setSearch(e.target.value)} />
        <label className="flex items-center gap-2 text-xs text-[var(--muted2)]">
          <input type="checkbox" className="accent-[var(--orange)]" checked={includeArchived} onChange={(e) => setIncludeArchived(e.target.checked)} />
          Show archived
        </label>
        <button type="button" className={`${styles.primary} sm:ml-auto`} disabled={parentArchived} onClick={() => setEditing('new')}>
          <Plus aria-hidden className="h-4 w-4" /> New {labels.one.toLowerCase()}
        </button>
      </div>

      {actionError ? <div className="mb-3"><ErrorNotice message={actionError} /></div> : null}

      {error ? (
        <ErrorNotice message={error} onRetry={reload} />
      ) : !visible ? (
        <Loading />
      ) : visible.length ? (
        <ul className="flex flex-col gap-2.5">
          {visible.map((node) => (
            <li key={node._id} className={`${styles.card} flex flex-col gap-3 p-4 sm:flex-row sm:items-center`}>
              <button type="button" onClick={() => onOpen(node._id)} className="min-w-0 flex-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--orange)]">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="break-words font-bold hover:text-[var(--orange)]">{node.name}</span>
                  {node.isArchived ? <Badge tone="amber">Archived</Badge> : null}
                </span>
                {node.description ? <span className="mt-1 line-clamp-2 block text-xs text-[var(--muted2)]">{node.description}</span> : null}
                <span className="mt-1 block text-xs text-[var(--muted2)]">
                  {level !== 'subtopic' ? `${node.childCount ?? 0} inside · ` : ''}
                  {plural(node.problemCount ?? 0, 'problem')} ({node.publishedCount ?? 0} published)
                </span>
              </button>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={styles.secondary} onClick={() => onOpen(node._id)}>Open</button>
                <button type="button" className={styles.icon} aria-label={`Edit ${node.name}`} title="Edit" onClick={() => setEditing(node)}>
                  <Pencil className="h-4 w-4" />
                </button>
                <button type="button" className={styles.icon} disabled={busy} aria-label={`${node.isArchived ? 'Restore' : 'Archive'} ${node.name}`} title={node.isArchived ? 'Restore' : 'Archive'} onClick={() => (node.isArchived ? toggleArchive(node) : setArchiving(node))}>
                  {node.isArchived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title={query ? 'No matches' : `No ${labels.many.toLowerCase()} yet`}
          description={query ? 'Try a different search term.' : `Create a ${labels.one.toLowerCase()} to organise problems.`}
        />
      )}

      {editing ? (
        <NodeForm
          level={level}
          parentPath={parentPath}
          node={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            reload()
          }}
        />
      ) : null}

      {archiving ? (
        <ConfirmDialog
          title={`Archive ${archiving.name}?`}
          message="It and everything inside it will be hidden from students. Nothing is deleted, and you can restore it later."
          confirmLabel="Archive"
          danger
          busy={busy}
          onClose={() => setArchiving(null)}
          onConfirm={() => toggleArchive(archiving)}
        />
      ) : null}
    </section>
  )
}

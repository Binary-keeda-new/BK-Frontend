'use client'

import { useEffect, useRef, useState } from 'react'
import RichQuestionRenderer from '@/shared/components/qbank/RichQuestionRenderer'
import { ErrorNotice, Modal, styles } from '@/shared/components/qbank/ui'
import { optionLetter } from '@/shared/utils/qbank'
import type { AdminProblem, ContentBlock } from '@/shared/types/qbank'
import { getImportLimits, updateProblem } from '../services/adminQbank.service'
import { buildEdit, checkReplacement, initialState, REPLACEMENT_TYPES, type EditorState } from '../utils/editPayload'
import HierarchyPicker from './HierarchyPicker'

const mono = 'w-full resize-y whitespace-pre-wrap break-words rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 font-mono text-[13px] leading-6 text-[var(--text)]'

type ReplaceControls = {
  pending: Record<string, File>
  maxBytes: number
  disabled: boolean
  onReplace: (blockId: string, file: File | null) => void
}

/**
 * One existing picture. "Replace Image" chooses a new file and shows it in the same
 * place as a preview; nothing is uploaded until the question is saved, and Cancel
 * brings the original back. The picture keeps its natural proportions.
 */
function ImageBlockEditor({ label, block, replace }: { label: string; block: Extract<ContentBlock, { type: 'image' }>; replace: ReplaceControls }) {
  const file = replace.pending[block.id]
  const [preview, setPreview] = useState('')
  const [problem, setProblem] = useState('')
  const picker = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!file) return setPreview('')
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const choose = (chosen: File | undefined) => {
    if (!chosen) return
    const message = checkReplacement(chosen, replace.maxBytes)
    setProblem(message ?? '')
    if (!message) replace.onReplace(block.id, chosen)
    if (picker.current) picker.current.value = ''
  }

  return (
    <div className="rounded-lg border border-dashed border-[var(--border)] p-2">
      {file && preview ? (
        <div className={`flex ${block.align === 'center' ? 'justify-center' : block.align === 'right' ? 'justify-end' : 'justify-start'}`}>
          {/* A local preview of the chosen file; the zoomable renderer only shows stored pictures. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt={`${label}: replacement preview`} className="h-auto max-w-full" style={{ objectFit: 'contain' }} />
        </div>
      ) : (
        <RichQuestionRenderer blocks={[block]} />
      )}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input
          ref={picker}
          type="file"
          accept={REPLACEMENT_TYPES.join(',')}
          className="sr-only"
          tabIndex={-1}
          aria-label={`${label}, choose replacement picture`}
          onChange={(event) => choose(event.target.files?.[0])}
        />
        <button type="button" className={styles.secondary} disabled={replace.disabled} onClick={() => picker.current?.click()}>
          Replace Image
        </button>
        {file ? (
          <button type="button" className={styles.secondary} disabled={replace.disabled} onClick={() => { setProblem(''); replace.onReplace(block.id, null) }}>
            Cancel replacement
          </button>
        ) : null}
        <span className="text-[11px] text-[var(--muted2)]" role="status">
          {file ? `New picture chosen (${file.name}). It replaces the original when you save changes.` : 'Same place, same question, same answer.'}
        </span>
      </div>
      {problem ? <p role="alert" className="mt-1 text-xs text-red-400">{problem}</p> : null}
    </div>
  )
}

/**
 * Edits the blocks of one section in place. Text and equations can be changed;
 * a picture can be replaced by another; tables and code are shown as they are and
 * sent back untouched, so nothing ever moves.
 */
function BlocksEditor({ label, blocks, onChange, replace }: { label: string; blocks: ContentBlock[]; onChange: (blocks: ContentBlock[]) => void; replace: ReplaceControls }) {
  const set = (index: number, block: ContentBlock) => onChange(blocks.map((b, i) => (i === index ? block : b)))
  if (!blocks.length) return <p className="text-xs text-[var(--muted2)]">{label}: nothing here.</p>
  return (
    <div className="flex flex-col gap-2">
      {blocks.map((block, index) => {
        if (block.type === 'text') {
          return (
            <textarea
              key={block.id}
              aria-label={`${label}, text ${index + 1}`}
              className={mono}
              rows={Math.min(12, Math.max(2, block.text.split('\n').length))}
              spellCheck={false}
              value={block.text}
              onChange={(event) => set(index, { ...block, text: event.target.value })}
            />
          )
        }
        if (block.type === 'equation') {
          return (
            <input
              key={block.id}
              aria-label={`${label}, equation ${index + 1}`}
              className={`${styles.input} font-mono`}
              value={block.latex}
              onChange={(event) => set(index, { ...block, latex: event.target.value })}
            />
          )
        }
        if (block.type === 'image') return <ImageBlockEditor key={block.id} label={label} block={block} replace={replace} />
        return (
          <div key={block.id} className="rounded-lg border border-dashed border-[var(--border)] p-2">
            <RichQuestionRenderer blocks={[block]} />
            <p className="mt-1 text-[11px] text-[var(--muted2)]">{`${block.type}: kept as it is.`}</p>
          </div>
        )
      })}
    </div>
  )
}

type Props = { problem: AdminProblem; onClose: () => void; onSaved: (problem: AdminProblem) => void }

export default function QuestionEditor({ problem, onClose, onSaved }: Props) {
  const [state, setState] = useState<EditorState>(() => initialState(problem))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const patch = (changes: Partial<EditorState>) => setState((current) => ({ ...current, ...changes }))
  const [maxBytes, setMaxBytes] = useState(5 * 1048576)
  const multiple = problem.type === 'MSQ'

  useEffect(() => {
    getImportLimits().then((limits) => setMaxBytes(limits.maxImageMb * 1048576)).catch(() => {})
  }, [])

  const replace: ReplaceControls = {
    pending: state.replacements,
    maxBytes,
    disabled: saving,
    onReplace: (blockId, file) =>
      setState((current) => {
        const { [blockId]: _gone, ...rest } = current.replacements
        return { ...current, replacements: file ? { ...rest, [blockId]: file } : rest }
      }),
  }

  const save = async () => {
    const { body, replacements, error: invalid } = buildEdit(problem, state)
    if (!body) return setError(invalid ?? 'Nothing to save')
    setSaving(true)
    setError('')
    try {
      onSaved(await updateProblem(problem._id, body, replacements))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the question')
    } finally {
      setSaving(false)
    }
  }

  const toggleCorrect = (id: string) =>
    patch({
      correctOptionIds: multiple
        ? state.correctOptionIds.includes(id) ? state.correctOptionIds.filter((c) => c !== id) : [...state.correctOptionIds, id]
        : [id],
    })

  const field = (name: keyof EditorState['nat'], label: string) => (
    <label className="block min-w-0">
      <span className={styles.label}>{label}</span>
      <input className={styles.input} inputMode="decimal" value={state.nat[name]} onChange={(e) => patch({ nat: { ...state.nat, [name]: e.target.value } })} />
    </label>
  )

  return (
    <Modal
      title={`Edit question${problem.sourceOrder ? ` (position ${problem.sourceOrder} in its document)` : ''}`}
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" className={styles.secondary} onClick={onClose} disabled={saving}>Cancel</button>
          <button type="button" className={styles.primary} onClick={save} disabled={saving}>{saving ? (Object.keys(state.replacements).length ? 'Uploading and saving…' : 'Saving…') : 'Save changes'}</button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <p className="rounded-xl bg-[var(--surface2)] p-3 text-xs text-[var(--muted2)]">
          The question stays visible to students while you edit. Spaces, tabs and blank lines are saved exactly as typed.
          Bold, italic and similar formatting stays on the words you do not change, and on words you correct inside a formatted phrase.
          Text you type right at the edge of a formatted phrase is not formatted.
          To change a picture, use Replace Image beside it: the new picture takes the old one’s place and nothing else moves.
        </p>
        {error ? <ErrorNotice message={error} /> : null}

        <section aria-label="Question text" className="flex flex-col gap-2">
          <h3 className="text-sm font-bold">Question</h3>
          <BlocksEditor label="Question" blocks={state.content} onChange={(content) => patch({ content })} replace={replace} />
        </section>

        {problem.type === 'NAT' ? (
          <section aria-label="Numeric answer" className="flex flex-col gap-2">
            <h3 className="text-sm font-bold">Correct answer</h3>
            <label className="block">
              <span className={styles.label}>Kind of answer</span>
              <select className={styles.input} value={state.nat.mode} onChange={(e) => patch({ nat: { ...state.nat, mode: e.target.value as EditorState['nat']['mode'] } })}>
                <option value="exact">Exact number</option>
                <option value="tolerance">Number with tolerance</option>
                <option value="range">Range</option>
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {state.nat.mode === 'range' ? <>{field('min', 'Minimum')}{field('max', 'Maximum')}</> : <>{field('value', 'Answer')}{state.nat.mode === 'tolerance' ? field('tolerance', 'Tolerance (±)') : null}</>}
            </div>
          </section>
        ) : (
          <section aria-label="Options" className="flex flex-col gap-3">
            <h3 className="text-sm font-bold">Options and correct answer</h3>
            {state.options.map((option, index) => (
              <div key={option.id} className="rounded-xl border border-[var(--border)] p-3">
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <input
                    type={multiple ? 'checkbox' : 'radio'}
                    name="correct"
                    checked={state.correctOptionIds.includes(option.id)}
                    onChange={() => toggleCorrect(option.id)}
                    className="accent-[var(--orange)]"
                  />
                  {optionLetter(index)}. {state.correctOptionIds.includes(option.id) ? '(correct answer)' : 'Mark as correct'}
                </label>
                <BlocksEditor
                  label={`Option ${optionLetter(index)}`}
                  blocks={option.content}
                  onChange={(content) => patch({ options: state.options.map((o) => (o.id === option.id ? { ...o, content } : o)) })}
                  replace={replace}
                />
              </div>
            ))}
          </section>
        )}

        <section aria-label="Solution" className="flex flex-col gap-2">
          <h3 className="text-sm font-bold">Solution</h3>
          <BlocksEditor label="Solution" blocks={state.solution} onChange={(solution) => patch({ solution })} replace={replace} />
        </section>

        <section aria-label="Details" className="flex flex-col gap-3">
          <h3 className="text-sm font-bold">Classification and marks</h3>
          <HierarchyPicker value={state.placement} onChange={(placement) => patch({ placement })} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {([['exam', 'Exam'], ['year', 'Year'], ['positive', 'Positive marks'], ['negative', 'Negative marks']] as const).map(([name, label]) => (
              <label key={name} className="block min-w-0">
                <span className={styles.label}>{label}</span>
                <input className={styles.input} value={state[name]} onChange={(e) => patch({ [name]: e.target.value })} />
              </label>
            ))}
          </div>
        </section>
      </div>
    </Modal>
  )
}

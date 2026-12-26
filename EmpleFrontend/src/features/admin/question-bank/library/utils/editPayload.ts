import { parseNumber } from '@/shared/utils/qbank'
import type { AdminProblem, ContentBlock, NatKey, Option } from '@/shared/types/qbank'
import type { ProblemEdit } from '../services/adminQbank.service'

export const REPLACEMENT_TYPES = ['image/png', 'image/jpeg', 'image/webp']

/** A quick check before upload; the server checks the real file again. */
export const checkReplacement = (file: { type: string; size: number }, maxBytes: number): string | null => {
  if (!REPLACEMENT_TYPES.includes(file.type)) return 'Choose a PNG, JPG or WebP picture.'
  if (!file.size) return 'The chosen file is empty.'
  if (file.size > maxBytes) return `The picture is larger than ${Math.round(maxBytes / 1048576)} MB.`
  return null
}

/** What the editor holds while an admin works. Ordered blocks stay ordered; nothing is flattened. */
export type EditorState = {
  content: ContentBlock[]
  options: Option[]
  solution: ContentBlock[]
  correctOptionIds: string[]
  nat: { mode: NatKey['mode']; value: string; tolerance: string; min: string; max: string }
  exam: string
  year: string
  positive: string
  negative: string
  /** Category, subcategory, topic, subtopic. */
  placement: string[]
  /** Chosen replacement pictures by picture block id; nothing is sent until the admin saves. */
  replacements: Record<string, File>
}

export const natToFields = (nat: NatKey | null | undefined): EditorState['nat'] => ({
  mode: nat?.mode ?? 'exact',
  value: nat && 'value' in nat ? String(nat.value) : '',
  tolerance: nat?.mode === 'tolerance' ? String(nat.tolerance) : '',
  min: nat?.mode === 'range' ? String(nat.min) : '',
  max: nat?.mode === 'range' ? String(nat.max) : '',
})

export const initialState = (problem: AdminProblem): EditorState => ({
  content: structuredClone(problem.content),
  options: structuredClone(problem.options),
  solution: structuredClone(problem.solution),
  correctOptionIds: [...problem.correctOptionIds],
  nat: natToFields(problem.nat),
  exam: problem.exam ?? '',
  year: problem.year ?? '',
  positive: problem.positive ?? '',
  negative: problem.negative ?? '',
  placement: [problem.categoryId, problem.subcategoryId, problem.topicId, problem.subtopicId],
  replacements: {},
})

export const toNat = (fields: EditorState['nat']): NatKey | null => {
  const value = parseNumber(fields.value)
  if (fields.mode === 'range') {
    const min = parseNumber(fields.min)
    const max = parseNumber(fields.max)
    return min === null || max === null ? null : { mode: 'range', min, max }
  }
  if (value === null) return null
  if (fields.mode === 'tolerance') {
    const tolerance = parseNumber(fields.tolerance)
    return tolerance === null ? null : { mode: 'tolerance', value, tolerance }
  }
  return { mode: 'exact', value }
}

/**
 * The block to send for one edited block. An untouched block is sent exactly as
 * received, so its formatting survives. A changed text block is sent without its
 * marks, and the server moves the stored marks onto the words that remain. A
 * picture is only referenced: it can be neither replaced nor moved by an edit.
 */
export const blockPayload = (before: ContentBlock, after: ContentBlock): ContentBlock => {
  if (after.type === 'image') return { id: after.id, type: 'image', url: before.type === 'image' ? before.url : '', alt: '' }
  if (after.type === 'text' && before.type === 'text' && after.text !== before.text) {
    const { marks: _marks, ...rest } = after
    return rest
  }
  return after
}

const sectionPayload = (before: ContentBlock[], after: ContentBlock[]) =>
  after.map((block, index) => blockPayload(before.find((b) => b.id === block.id) ?? before[index] ?? block, block))

/** The request body: only what is needed, with placement sent only when it was changed. */
export const buildEdit = (
  problem: AdminProblem,
  state: EditorState
): { body?: ProblemEdit; replacements?: Record<string, File>; error?: string } => {
  const body: ProblemEdit = {
    revision: problem.revision ?? 0,
    content: sectionPayload(problem.content, state.content),
    solution: sectionPayload(problem.solution, state.solution),
  }
  if (problem.type === 'NAT') {
    const nat = toNat(state.nat)
    if (!nat) return { error: 'Enter the numeric answer.' }
    body.nat = nat
  } else {
    body.options = state.options.map((option) => ({
      id: option.id,
      content: sectionPayload(problem.options.find((o) => o.id === option.id)?.content ?? [], option.content),
    }))
    if (!state.correctOptionIds.length) return { error: 'Choose the correct answer.' }
    if (problem.type === 'MCQ' && state.correctOptionIds.length !== 1) return { error: 'Choose exactly one correct answer.' }
    body.correctOptionIds = state.correctOptionIds
  }
  if (state.exam !== (problem.exam ?? '')) body.exam = state.exam
  if (state.year !== (problem.year ?? '')) body.year = state.year
  if (state.positive !== (problem.positive ?? '')) body.positive = state.positive
  if (state.negative !== (problem.negative ?? '')) body.negative = state.negative
  const before = [problem.categoryId, problem.subcategoryId, problem.topicId, problem.subtopicId]
  if (state.placement.some((id, i) => id !== before[i])) {
    if (state.placement.length < 4 || state.placement.some((id) => !id)) return { error: 'Choose all four levels of the classification.' }
    ;[body.categoryId, body.subcategoryId, body.topicId, body.subtopicId] = state.placement
  }
  return { body, replacements: state.replacements }
}

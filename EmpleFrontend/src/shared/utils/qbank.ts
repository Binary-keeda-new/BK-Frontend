import type { AnswerKey, ContentBlock, Level, NatKey, QuestionType, Solution } from '@/shared/types/qbank'

export const LEVELS: Level[] = ['category', 'subcategory', 'topic', 'subtopic']

export const LEVEL_LABELS: Record<Level, { one: string; many: string }> = {
  category: { one: 'Category', many: 'Categories' },
  subcategory: { one: 'Subcategory', many: 'Subcategories' },
  topic: { one: 'Topic', many: 'Topics' },
  subtopic: { one: 'Subtopic', many: 'Subtopics' },
}

export const optionLetter = (index: number) => String.fromCharCode(65 + index)

const NUMBER_PATTERN = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/

/** Returns a finite number for numeric text, otherwise null. */
export const parseNumber = (value: string): number | null => {
  const trimmed = value.trim()
  if (!NUMBER_PATTERN.test(trimmed)) return null
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

/**
 * Resolves a stored image reference. Returns null for anything that is not a
 * permanent asset (blob:, data:, javascript: and so on).
 */
export const resolveAssetUrl = (url: string, apiBase: string): string | null => {
  if (url.startsWith('/uploads/')) return `${apiBase}${url}`
  return /^https?:\/\//i.test(url) ? url : null
}

export const natKeyText = (nat: NatKey) => {
  if (nat.mode === 'range') return `${nat.min} to ${nat.max}`
  if (nat.mode === 'tolerance') return `${nat.value} ± ${nat.tolerance}`
  return String(nat.value)
}

/** The admin preview shows a stored key the same way students see it. */
export const toSolution = (type: QuestionType, key: AnswerKey): Solution => ({
  correctAnswer: type === 'NAT' && key.nat ? key.nat : key.correctOptionIds,
  solution: { blocks: key.solution },
})

export const blocksToText = (blocks: ContentBlock[]) =>
  blocks
    .map((block) => {
      if (block.type === 'text') return block.text
      if (block.type === 'code') return block.code
      if (block.type === 'equation') return block.latex
      if (block.type === 'table') return '[table]'
      return '[image]'
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

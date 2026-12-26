import { parseNumber } from '@/shared/utils/qbank'
import type { QuestionType, Submission } from '@/shared/types/qbank'

/** The request body for the chosen answer, or null while there is nothing to check. */
export const toSubmission = (type: QuestionType, selected: string[], numeric: string): Submission | null => {
  if (type !== 'NAT') return selected.length ? { selectedOptionIds: selected } : null
  const value = parseNumber(numeric)
  return value === null ? null : { numericAnswer: value }
}

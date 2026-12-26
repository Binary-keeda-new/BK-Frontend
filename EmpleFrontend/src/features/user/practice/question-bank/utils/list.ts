import type { Problem } from '@/shared/types/qbank'

/**
 * Adds a freshly loaded page to the questions already shown. Order is the
 * server's order; a question that moved between pages (because another was
 * added or removed meanwhile) is never shown twice.
 */
export const mergeProblems = (shown: Problem[], incoming: Problem[]) => {
  const seen = new Set(shown.map((p) => p._id))
  return [...shown, ...incoming.filter((p) => !seen.has(p._id))]
}

/** A question changes identity for the card when an admin edits it, so its old attempt is dropped. */
export const cardKey = (problem: Problem) => `${problem._id}:${problem.revision ?? 0}`

/** True once an HTTP 409 says the question was edited after it was displayed. */
export const isStale = (error: unknown) => (error as { status?: number } | null)?.status === 409

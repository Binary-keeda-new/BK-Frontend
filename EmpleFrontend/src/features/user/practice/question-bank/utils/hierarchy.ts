import type { Crumb } from '@/shared/types/qbank'

export const QBANK_ROOT = '/user/practice/question-bank'

/** Route for any point in the hierarchy, built from the server's path. */
export const hierarchyHref = (path: Pick<Crumb, '_id'>[], depth = path.length) =>
  [QBANK_ROOT, ...path.slice(0, depth).map((c) => c._id)].join('/')

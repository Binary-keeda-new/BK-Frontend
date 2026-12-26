// Student-facing Question Bank API. Never call /api/v1/admin from here.
import { jsonBody, qbankRequest, queryString, type ApiEnvelope } from '@/shared/utils/qbankApi'
import type {
  BrowseData, CheckResult, Crumb, FilterOptions, Filters, Pagination, Problem, Solution, Submission,
} from '@/shared/types/qbank'

const BASE = '/api/v1/qbank'

/** The non-empty categories (no nodeId) with their published question counts. */
export const browse = async (nodeId?: string) =>
  (await qbankRequest<ApiEnvelope<BrowseData>>(`${BASE}/browse${queryString({ nodeId })}`)).data

export const getFilterOptions = async (filters: Filters) =>
  (await qbankRequest<ApiEnvelope<FilterOptions>>(`${BASE}/filters${queryString(filters)}`)).data

export const listProblems = async (query: Filters & { page: number; limit: number }) => {
  const result = await qbankRequest<
    ApiEnvelope<Problem[], { pagination: Pagination; path: Crumb[] }>
  >(`${BASE}/problems${queryString(query)}`)
  return { problems: result.data, pagination: result.pagination }
}

export const checkAnswer = async (problemId: string, submission: Submission) =>
  (
    await qbankRequest<ApiEnvelope<CheckResult>>(
      `${BASE}/problems/${problemId}/check-answer`,
      jsonBody('POST', submission)
    )
  ).data

/** "Show Solution" before answering. Practice only; the question must be published. */
export const getSolution = async (problemId: string) =>
  (await qbankRequest<ApiEnvelope<Solution>>(`${BASE}/problems/${problemId}/solution`)).data

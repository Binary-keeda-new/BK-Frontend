import { buildApiUrl, getAuthHeaders, parseJsonResponse } from '@/shared/utils/api'
import { jsonBody, qbankRequest, queryString, type ApiEnvelope } from '@/shared/utils/qbankApi'
import type {
  AdminNode, AdminProblem, ContentBlock, Crumb, ImportJob, ImportLimits, Level, NatKey, Pagination,
} from '@/shared/types/qbank'

const BASE = '/api/v1/admin/qbank'

export const listNodes = async (query: {
  parentId?: string
  level?: Level
  search?: string
  includeArchived?: boolean
}) => (await qbankRequest<ApiEnvelope<AdminNode[]>>(`${BASE}/nodes${queryString(query)}`)).data

export const getNode = async (id: string) =>
  (await qbankRequest<ApiEnvelope<{ node: AdminNode; path: Crumb[] }>>(`${BASE}/nodes/${id}`)).data

export const createNode = async (body: {
  level: Level
  parentId?: string
  name: string
  description?: string
}) => (await qbankRequest<ApiEnvelope<AdminNode>>(`${BASE}/nodes`, jsonBody('POST', body))).data

export const updateNode = async (id: string, body: { name: string; description: string }) => {
  await qbankRequest(`${BASE}/nodes/${id}`, jsonBody('PUT', body))
}

export const setNodeArchived = async (id: string, archived: boolean) => {
  await qbankRequest(`${BASE}/nodes/${id}/archive`, jsonBody('PATCH', { archived }))
}

export const listProblems = async (query: {
  nodeId?: string
  importId?: string
  type?: string
  search?: string
  exam?: string
  year?: string
  page?: number
  limit?: number
}) => {
  const result = await qbankRequest<ApiEnvelope<AdminProblem[], { pagination: Pagination }>>(
    `${BASE}/problems${queryString(query)}`
  )
  return { problems: result.data, pagination: result.pagination }
}

/** The fields an admin may correct after publication. Anything left out is unchanged. */
export type ProblemEdit = {
  revision?: number
  content?: ContentBlock[]
  options?: { id: string; content: ContentBlock[] }[]
  correctOptionIds?: string[]
  nat?: NatKey
  solution?: ContentBlock[]
  exam?: string
  year?: string
  positive?: string
  negative?: string
  categoryId?: string
  subcategoryId?: string
  topicId?: string
  subtopicId?: string
}

/**
 * Saves a correction. With replacement pictures (block id -> file) the edit goes as one
 * multipart request, so text and pictures are saved together or not at all.
 */
export const updateProblem = async (id: string, body: ProblemEdit, replacements: Record<string, File> = {}) => {
  const files = Object.entries(replacements)
  if (!files.length) {
    return (await qbankRequest<ApiEnvelope<AdminProblem>>(`${BASE}/problems/${id}`, jsonBody('PUT', body))).data
  }
  const form = new FormData()
  form.append('data', JSON.stringify(body))
  for (const [blockId, file] of files) form.append(`image:${blockId}`, file, file.name)
  // The browser sets the multipart boundary itself, so no JSON content type is sent.
  const { 'Content-Type': _json, ...headers } = getAuthHeaders()
  let response: Response
  try {
    response = await fetch(buildApiUrl(`${BASE}/problems/${id}`), {
      method: 'PUT', body: form, headers, credentials: 'include', cache: 'no-store',
    })
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.')
  }
  return (await parseJsonResponse<ApiEnvelope<AdminProblem>>(response)).data
}

export const deleteProblem = async (id: string) => {
  await qbankRequest(`${BASE}/problems/${id}`, { method: 'DELETE' })
}

export const getImport = async (id: string) =>
  (await qbankRequest<ApiEnvelope<ImportJob>>(`${BASE}/imports/${id}`)).data

export const listImports = async () =>
  (await qbankRequest<ApiEnvelope<ImportJob[]>>(`${BASE}/imports`)).data

/** Recovery only, for an import an earlier version left unpublished. Normal imports publish themselves. */
export const publishImport = async (id: string) => {
  await qbankRequest(`${BASE}/imports/${id}/publish`, { method: 'POST' })
}
export const discardImport = async (id: string) => {
  await qbankRequest(`${BASE}/imports/${id}/discard`, { method: 'POST' })
}

export const getImportLimits = async () =>
  (await qbankRequest<ApiEnvelope<ImportLimits>>(`${BASE}/imports/limits`)).data

export const downloadTemplate = async () => {
  const res = await fetch(buildApiUrl(`${BASE}/imports/template`), {
    headers: getAuthHeaders(),
    credentials: 'include',
  })
  if (!res.ok) throw new Error('Could not download the template')
  const url = URL.createObjectURL(await res.blob())
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'question-bank-template.docx'
  anchor.click()
  // Some browsers start the download asynchronously.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** Multipart upload with progress; fetch cannot report upload progress. */
export const uploadDocument = (file: File, onProgress: (percent: number) => void) =>
  new Promise<ImportJob>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', buildApiUrl(`${BASE}/imports`))
    xhr.withCredentials = true
    for (const [name, value] of Object.entries(getAuthHeaders())) {
      // The browser must set the multipart boundary itself.
      if (name !== 'Content-Type') xhr.setRequestHeader(name, value)
    }
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100))
    }
    xhr.onerror = () => reject(new Error('Upload failed. Check your connection and try again.'))
    xhr.onload = () => {
      const response = new Response(xhr.responseText, {
        status: xhr.status,
        headers: { 'content-type': xhr.getResponseHeader('content-type') ?? '' },
      })
      parseJsonResponse<ApiEnvelope<ImportJob>>(response).then((r) => resolve(r.data), reject)
    }
    const form = new FormData()
    form.append('file', file)
    xhr.send(form)
  })

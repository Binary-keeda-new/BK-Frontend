'use client'

import { useEffect, useState } from 'react'
import { Download, UploadCloud } from 'lucide-react'
import { ErrorNotice, styles } from '@/shared/components/qbank/ui'
import { discardImport, downloadTemplate, getImport, getImportLimits, listImports, publishImport, uploadDocument } from '../services/adminQbank.service'
import ImportSummary from './ImportSummary'
import type { ImportJob, ImportLimits } from '@/shared/types/qbank'

const POLL_MS = 1500

const isRunning = (job: ImportJob | null) => job?.status === 'queued' || job?.status === 'processing'

export default function ImportWorkspace({ onViewQuestions }: { onViewQuestions: (importId: string) => void }) {
  const [job, setJob] = useState<ImportJob | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const busy = progress !== null || isRunning(job)
  // The server's limits. Until they arrive, the server alone enforces them.
  const [limits, setLimits] = useState<ImportLimits>()

  useEffect(() => {
    let active = true
    getImportLimits()
      .then((value) => active && setLimits(value))
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  // Show the most recent import, so progress survives leaving this screen.
  useEffect(() => {
    let active = true
    listImports()
      .then(([latest]) => latest && getImport(latest._id))
      .then((latest) => {
        if (active && latest) setJob((current) => current ?? latest)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const runningId = isRunning(job) ? job?._id : undefined
  useEffect(() => {
    if (!runningId) return
    let active = true
    const timer = setTimeout(async () => {
      try {
        const next = await getImport(runningId)
        if (!active) return
        setError('')
        setJob(next)
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Could not read the import status')
      }
      if (active) setAttempt((n) => n + 1)
    }, POLL_MS)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [runningId, attempt])

  useEffect(() => {
    if (progress === null) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [progress])

  const recover = async (action: (id: string) => Promise<void>) => {
    if (!job) return
    setError('')
    try {
      await action(job._id)
      setJob(await getImport(job._id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete this action')
    }
  }

  const upload = async (file: File | undefined) => {
    if (!file || busy) return
    setError('')
    if (!/\.docx$/i.test(file.name)) return setError('Only .docx files are supported.')
    if (!file.size) return setError('The file is empty.')
    if (limits && file.size > limits.maxFileMb * 1024 * 1024) {
      return setError(`The file must be ${limits.maxFileMb} MB or smaller.`)
    }
    setJob(null)
    setProgress(0)
    try {
      setJob(await uploadDocument(file, setProgress))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setProgress(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          void upload(event.dataTransfer.files[0])
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${dragging ? 'border-[var(--orange)] bg-[var(--orange-dim)]' : 'border-[var(--border)] bg-[var(--surface)]'}`}
      >
        <UploadCloud aria-hidden className="mx-auto mb-2 h-8 w-8 text-[var(--orange)]" />
        <p className="text-sm font-semibold">Drag a DOCX file here</p>
        <p className="mb-3 mt-1 text-xs text-[var(--muted2)]">
          {limits ? `Up to ${limits.maxFileMb} MB and ${limits.maxQuestions} questions. ` : ''}Valid questions are published automatically.
        </p>
        <label className={`${styles.primary} ${busy ? 'pointer-events-none opacity-50' : 'cursor-pointer'} focus-within:outline focus-within:outline-2 focus-within:outline-[var(--orange)]`}>
          Choose file
          <input
            type="file"
            accept=".docx"
            className="sr-only"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              void upload(file)
            }}
          />
        </label>
        {progress !== null ? (
          <p role="status" className="mt-3 text-xs text-[var(--muted2)]">
            {progress < 100 ? `Uploading… ${progress}%` : 'Starting the import…'}
          </p>
        ) : null}
        <div className="mt-3">
          <button
            type="button"
            className={styles.secondary}
            onClick={() => downloadTemplate().catch((err: Error) => setError(err.message))}
          >
            <Download aria-hidden className="h-4 w-4" /> DOCX template
          </button>
        </div>
        <details className="mx-auto mt-4 max-w-xl text-left text-xs text-[var(--muted2)]">
          <summary className="cursor-pointer text-center font-semibold">Document format</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Each question begins with CATEGORY:, SUBCATEGORY:, TOPIC:, SUBTOPIC:, EXAM:, YEAR: and TYPE: lines.</li>
            <li>QUESTION: is optional. Options are labelled in order as (a), (A), A. or A).</li>
            <li>Every MCQ needs ANSWER: B and a SOLUTION: (text or pictures). POSITIVE: and NEGATIVE: are optional.</li>
            <li>TYPE is MCQ, MSQ (ANSWER: A, C) or NAT (a number or a range such as 4..5).</li>
            <li>Pictures: PNG, JPG or WebP, “In Line with Text”, not cropped{limits ? `, up to ${limits.maxImageMb} MB each` : ''}.</li>
            <li>Word equations and Symbol-font characters are converted. Questions with text boxes, shapes, charts, cropped pictures, merged table cells or tracked changes are rejected.</li>
          </ul>
        </details>
      </div>

      {error ? <ErrorNotice message={error} /> : null}
      {job ? <ImportSummary job={job} /> : null}
      {job?.status === 'completed' ? (
        <div className="flex flex-wrap gap-2">
          {job.accepted > 0 || job.reviewStatus === 'review' ? (
            <button type="button" className={styles.secondary} onClick={() => onViewQuestions(job._id)}>
              View Imported Questions
            </button>
          ) : null}
          {/* Only for an import an earlier version left waiting; normal imports never need this. */}
          {job.reviewStatus === 'review' ? (
            <>
              <button type="button" className={styles.primary} onClick={() => recover(publishImport)}>Publish</button>
              <button type="button" className={styles.secondary} onClick={() => recover(discardImport)}>Discard</button>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

'use client'

import { useRef, useState } from 'react'
import { Eye, EyeOff, RotateCcw } from 'lucide-react'
import ProblemView from '@/shared/components/qbank/ProblemView'
import { ErrorNotice, styles } from '@/shared/components/qbank/ui'
import { toSubmission } from '../utils/submission'
import { isStale } from '../utils/list'
import { checkAnswer, getSolution } from '../services/qbank.service'
import type { CheckResult, Problem, Solution, Submission } from '@/shared/types/qbank'

type Props = {
  problem: Problem
  number: number
  /** Called when the question was edited after it was displayed; the list reloads it. */
  onStale?: () => void
}

/**
 * One question with its own, independent state. A single-choice question is
 * checked as soon as an option is clicked; the result and the solution open
 * under it. The attempt lives only in this component: nothing is stored.
 */
export default function QuestionCard({ problem, number, onStale }: Props) {
  const [selected, setSelected] = useState<string[]>([])
  const [numeric, setNumeric] = useState('')
  const [result, setResult] = useState<CheckResult>()
  // The solution opened with "Show Solution" before any answer was given.
  const [peeked, setPeeked] = useState<Solution>()
  const [busy, setBusy] = useState(false)
  const [solutionHidden, setSolutionHidden] = useState(false)
  const [error, setError] = useState('')
  const [stale, setStale] = useState(false)
  // Set before React re-renders, so a second quick click cannot start another request.
  const locked = useRef(false)

  const single = problem.type === 'MCQ'
  const revealed = result ?? peeked
  const closed = busy || stale || Boolean(revealed)

  const guarded = async (work: () => Promise<void>, onError?: () => void) => {
    if (locked.current) return
    locked.current = true
    setBusy(true)
    setError('')
    try {
      await work()
    } catch (err) {
      locked.current = false
      onError?.()
      if (isStale(err)) setStale(true)
      else setError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const check = (submission: Submission) =>
    guarded(
      async () => {
        setResult(await checkAnswer(problem._id, { ...submission, revision: problem.revision ?? 0 }))
      },
      // Nothing was revealed, so the question opens again for another try.
      () => single && setSelected([])
    )

  const select = (ids: string[]) => {
    if (locked.current) return
    setSelected(ids)
    if (single) void check({ selectedOptionIds: ids })
  }

  const showSolution = () =>
    guarded(async () => {
      setPeeked(await getSolution(problem._id))
      setSolutionHidden(false)
    })

  const reset = () => {
    locked.current = false
    setSelected([])
    setNumeric('')
    setResult(undefined)
    setPeeked(undefined)
    setSolutionHidden(false)
    setError('')
  }

  const submission = toSubmission(problem.type, selected, numeric)

  return (
    <article id={`question-${problem._id}`} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5 sm:p-4 md:px-6" aria-busy={busy}>
      <ProblemView
        problem={problem}
        heading={`Q${number}`}
        selected={selected}
        natAnswer={numeric}
        onSelect={closed ? undefined : select}
        onNatChange={closed ? undefined : setNumeric}
        revealed={revealed}
        solutionHidden={solutionHidden}
        actions={
          <div className="mt-3 flex flex-col items-start gap-2" aria-live="polite">
            {error ? <ErrorNotice message={error} /> : null}
            {stale ? (
              <div role="alert" className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-400">
                This question was updated after it was shown, so your answer was not checked.
                <button type="button" className={styles.secondary} onClick={() => onStale?.()}>
                  Reload question
                </button>
              </div>
            ) : revealed ? (
              <div className="flex flex-wrap gap-2">
                <button type="button" className={styles.secondary} aria-expanded={!solutionHidden} onClick={() => setSolutionHidden((hidden) => !hidden)}>
                  {solutionHidden ? <Eye aria-hidden className="h-4 w-4" /> : <EyeOff aria-hidden className="h-4 w-4" />}
                  {solutionHidden ? 'Show Solution' : 'Hide Solution'}
                </button>
                <button type="button" className={styles.secondary} onClick={reset}>
                  <RotateCcw aria-hidden className="h-4 w-4" /> Reset Attempt
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {!single ? (
                  // Several options or a typed number cannot be checked on one click.
                  <button type="button" className={styles.primary} onClick={() => submission && check(submission)} disabled={busy || !submission}>
                    {busy ? 'Checking…' : 'Check Answer'}
                  </button>
                ) : null}
                <button type="button" className={styles.secondary} onClick={showSolution} disabled={busy}>
                  <Eye aria-hidden className="h-4 w-4" /> Show Solution
                </button>
                {busy ? <span role="status" className="text-sm text-[var(--muted2)]">{single ? 'Checking…' : 'Loading…'}</span> : null}
              </div>
            )}
          </div>
        }
      />
    </article>
  )
}

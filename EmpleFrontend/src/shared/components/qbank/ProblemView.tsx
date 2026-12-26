'use client'

import { useId, type ReactNode } from 'react'
import { CircleCheck, CircleX } from 'lucide-react'
import RichQuestionRenderer from './RichQuestionRenderer'
import { styles } from './ui'
import { natKeyText, optionLetter, parseNumber } from '@/shared/utils/qbank'
import type { Problem, Solution } from '@/shared/types/qbank'

type Props = {
  problem: Problem
  heading?: string
  selected?: string[]
  natAnswer?: string
  /** Omit to render the answers read-only. */
  onSelect?: (optionIds: string[]) => void
  onNatChange?: (value: string) => void
  /** When present, the correct answer and solution are shown. */
  revealed?: Solution & { isCorrect?: boolean }
  /** Hides the solution text and pictures; the correct answer stays visible. */
  solutionHidden?: boolean
  headerExtra?: ReactNode
  /** Shown below the answers, above the feedback. */
  actions?: ReactNode
}

// Correct is #16a34a and wrong is #dc2626.
const correctTone = 'border-[#16a34a] bg-[#16a34a]/15'
const wrongTone = 'border-[#dc2626] bg-[#dc2626]/15'
const idleTone = 'border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface,#161820)]'
const chosenTone = 'border-[var(--orange,#f15a22)] bg-[rgba(241,90,34,0.08)]'
const pill = 'rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white'

export default function ProblemView({
  problem,
  heading,
  selected = [],
  natAnswer = '',
  onSelect,
  onNatChange,
  revealed,
  solutionHidden,
  headerExtra,
  actions,
}: Props) {
  const name = useId()
  const multiple = problem.type === 'MSQ'
  const natInvalid = natAnswer.trim() !== '' && parseNumber(natAnswer) === null

  const toggle = (id: string) => {
    if (!onSelect) return
    if (!multiple) onSelect([id])
    else onSelect(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id])
  }

  const correctIds = Array.isArray(revealed?.correctAnswer) ? revealed.correctAnswer : []
  const natKey = revealed && !Array.isArray(revealed.correctAnswer) ? revealed.correctAnswer : null

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {heading ? (
            <h2 className="rounded-lg border border-[var(--orange,#f15a22)] px-3 py-1 text-xs font-semibold text-[var(--orange,#f15a22)] md:text-sm">
              {heading}
            </h2>
          ) : null}
          {[problem.type, problem.exam, problem.year].filter(Boolean).map((label) => (
            <span key={label} className="rounded-lg border border-[var(--border,rgba(255,255,255,0.1))] px-3 py-1 text-xs font-semibold text-[var(--muted2,#8a8a9a)]">
              {label}
            </span>
          ))}
        </div>
        {headerExtra}
      </div>

      <RichQuestionRenderer blocks={problem.content} className="mt-3 text-[15px] font-medium md:text-base" />

      {problem.type === 'NAT' ? (
        <div className="mt-4">
          <label htmlFor={name} className="sr-only">
            Your numerical answer
          </label>
          <input
            id={name}
            type="text"
            inputMode="text"
            autoComplete="off"
            className={`${styles.input} !px-4 !py-3.5 !text-[15px] focus:shadow-[0_0_0_3px_rgba(241,90,34,0.12)] md:!text-base`}
            value={natAnswer}
            disabled={!onNatChange}
            aria-invalid={natInvalid}
            placeholder={onNatChange ? 'Enter your answer' : 'Not answered'}
            onChange={(event) => onNatChange?.(event.target.value.replace(/[^0-9eE+\-.]/g, ''))}
          />
          {natInvalid ? (
            <p role="alert" className="mt-1.5 text-[13px] text-[#f87171]">
              Enter a complete number.
            </p>
          ) : null}
        </div>
      ) : (
        <fieldset className="mt-4 flex flex-col gap-2">
          <legend className="sr-only">{multiple ? 'Select all correct options' : 'Select one option'}</legend>
          {problem.options.map((option, index) => {
            const chosen = selected.includes(option.id)
            const correct = correctIds.includes(option.id)
            const state = !revealed ? undefined : correct ? 'correct' : chosen ? 'wrong' : undefined
            const tone = state === 'correct' ? correctTone : state === 'wrong' ? wrongTone : chosen && !revealed ? chosenTone : idleTone
            const letter = optionLetter(index)
            const contentId = `${name}-${index}`
            const box = `flex w-full items-center gap-3.5 rounded-xl border px-4 py-2 text-left transition md:gap-4 md:px-5 ${tone} ${onSelect ? 'cursor-pointer hover:border-[var(--orange,#f15a22)]' : ''}`
            const body = (
              <>
                <div id={contentId} className="min-w-0 flex-1 text-[15px] md:text-base">
                  <RichQuestionRenderer blocks={option.content} />
                </div>
                {state ? (
                  <span className={`${pill} shrink-0 self-start ${state === 'correct' ? 'bg-[#16a34a]' : 'bg-[#dc2626]'}`}>
                    {state === 'correct' ? 'Correct' : 'Wrong'}
                  </span>
                ) : null}
              </>
            )

            if (multiple) {
              return (
                <label key={option.id} data-option={letter} data-state={state} className={box}>
                  <input
                    type="checkbox"
                    className="h-4 w-4 shrink-0 accent-[var(--orange)]"
                    checked={chosen}
                    disabled={!onSelect}
                    onChange={() => toggle(option.id)}
                  />
                  <span aria-hidden className="text-sm font-semibold text-[var(--muted2,#8a8a9a)]">{letter}.</span>
                  {body}
                </label>
              )
            }

            // Single choice: one click answers. The letter is the keyboard control,
            // and a click anywhere on the row (including a picture) reaches it.
            return (
              <div key={option.id} data-option={letter} data-state={state} className={box} onClick={() => toggle(option.id)}>
                <button
                  type="button"
                  aria-label={`Option ${letter}`}
                  aria-describedby={contentId}
                  aria-pressed={chosen}
                  disabled={!onSelect}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)] disabled:cursor-default ${
                    state === 'correct'
                      ? 'border-[#16a34a] bg-[#16a34a] text-white'
                      : state === 'wrong'
                        ? 'border-[#dc2626] bg-[#dc2626] text-white'
                        : chosen
                          ? 'border-[var(--orange,#f15a22)] bg-[var(--orange,#f15a22)] text-white'
                          : 'border-[var(--muted,#666)] text-[var(--muted2,#8a8a9a)]'
                  }`}
                >
                  {letter}
                </button>
                {body}
              </div>
            )
          })}
        </fieldset>
      )}

      {actions}

      {revealed?.isCorrect !== undefined ? (
        <p
          role="status"
          className={`mt-3 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-base font-bold text-white ${
            revealed.isCorrect ? 'border-[#16a34a] bg-[#16a34a]' : 'border-[#dc2626] bg-[#dc2626]'
          }`}
        >
          {revealed.isCorrect ? <CircleCheck aria-hidden className="h-5 w-5" /> : <CircleX aria-hidden className="h-5 w-5" />}
          {revealed.isCorrect ? 'Correct' : 'Wrong'}
        </p>
      ) : null}

      {revealed ? (
        <section aria-label="Answer and solution" className="mt-3 w-full rounded-2xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface,#161820)] p-2 sm:p-4">
          <p className="text-sm font-semibold text-[#16a34a]">
            Correct answer:{' '}
            {problem.type === 'NAT'
              ? natKey
                ? natKeyText(natKey)
                : '—'
              : problem.options
                  .map((o, i) => (correctIds.includes(o.id) ? optionLetter(i) : null))
                  .filter(Boolean)
                  .join(', ') || '—'}
          </p>
          {solutionHidden ? null : (
            <>
              <h3 className="mt-4 text-xs font-semibold tracking-[0.08em] text-[var(--orange,#f15a22)]">SOLUTION</h3>
              <div className="mt-3 rounded-xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface2,#1e2028)] p-1.5 sm:p-4">
                {revealed.solution.blocks.length ? (
                  <RichQuestionRenderer blocks={revealed.solution.blocks} className="text-[14.5px]" />
                ) : (
                  <p className="text-sm text-[var(--muted2,#8a8a9a)]">No explanation has been added for this question.</p>
                )}
              </div>
            </>
          )}
        </section>
      ) : null}
    </div>
  )
}

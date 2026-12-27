"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Check, CheckCircle2, MinusCircle, X, XCircle, type LucideIcon } from "lucide-react";
import QuestionImage from "@/shared/components/ui/QuestionImage";
import { QuestionCodeBlock } from "../QuestionCodeBlock";
import type { QuizAttemptResultAnswer } from "../../types/quizAttempt.types";
import { answerStatus, countAnswers, marksText, type AnswerStatus } from "../../utils/reportView";
import { Disclosure, focus, muted, strong, toneChip, type Tone } from "./parts";

type Filter = "all" | AnswerStatus;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All Questions" },
  { id: "correct", label: "Correct" },
  { id: "incorrect", label: "Incorrect" },
  { id: "unattempted", label: "Unattempted" },
];

const STATUS: Record<AnswerStatus, { label: string; tone: Tone; Icon: LucideIcon }> = {
  correct: { label: "Correct", tone: "ok", Icon: CheckCircle2 },
  incorrect: { label: "Incorrect", tone: "bad", Icon: XCircle },
  unattempted: { label: "Unattempted", tone: "neutral", Icon: MinusCircle },
};

const MODE: Record<string, string> = { MCQ: "Single correct", MSQ: "Multiple correct", NAT: "Numerical answer" };
// Explanations longer than this start collapsed.
const LONG_SOLUTION = 280;

function Solution({ answer, id }: { answer: QuizAttemptResultAnswer; id: string }) {
  const long = (answer.solution?.length ?? 0) > LONG_SOLUTION || Boolean(answer.solutionMedia);
  const [open, setOpen] = useState(!long);
  if (!answer.solution && !answer.solutionMedia) return null;
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold tracking-[0.08em] text-[var(--qr-accent)]">EXPLANATION</p>
        {long && (
          <Disclosure open={open} onToggle={() => setOpen((value) => !value)} controls={id}>
            {open ? "Hide explanation" : "Show explanation"}
          </Disclosure>
        )}
      </div>
      {open && (
        <div id={id} className="mt-2">
          {answer.solution && <div className={`whitespace-pre-wrap break-words text-[14.5px] leading-relaxed ${strong}`}>{answer.solution}</div>}
          {answer.solutionMedia && (
            <div className="mt-3">
              <QuestionImage src={answer.solutionMedia} alt="Solution explanation" className="max-h-[400px] w-auto max-w-full rounded-xl border border-[var(--border)] bg-black/20 object-contain" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Options({ answer }: { answer: QuizAttemptResultAnswer }) {
  if (answer.questionType === "NAT") {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
          <p className={`text-xs ${muted}`}>Your answer</p>
          <p className={`mt-1 break-words text-base font-semibold ${strong}`}>{answer.selectedOptions[0] || "Not answered"}</p>
        </div>
        <div className="rounded-xl border border-[var(--qr-ok-line)] bg-[var(--qr-ok-bg)] p-3">
          <p className={`text-xs ${muted}`}>Correct answer</p>
          <p className="mt-1 break-words text-base font-semibold text-[var(--qr-ok)]">{answer.correctOptions[0] || "-"}</p>
        </div>
      </div>
    );
  }
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {answer.options.map((option, index) => {
        const optionId = answer.optionIds?.[index];
        const selected = optionId && answer.selectedOptionIds?.length ? answer.selectedOptionIds.includes(optionId) : answer.selectedOptions.includes(option);
        const correct = optionId ? Boolean(answer.correctOptionIds?.includes(optionId)) : answer.correctOptions.includes(option);
        const tone: Tone | null = correct ? "ok" : selected ? "bad" : null;
        const box = tone ? toneChip(tone) : "border-[var(--border)] bg-[var(--surface)] text-[var(--qr-muted)]";
        return (
          <li key={optionId ?? `${index}-${option}`} className={`flex items-start justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm ${box}`}>
            <span className="flex min-w-0 items-start gap-2">
              {correct ? <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0" /> : selected ? <X aria-hidden className="mt-0.5 h-4 w-4 shrink-0" /> : <span className="w-4 shrink-0" aria-hidden />}
              <span className={`min-w-0 break-words ${tone ? "" : strong}`}>{option}</span>
            </span>
            {(selected || correct) && (
              <span className="flex shrink-0 flex-col items-end gap-1 text-[10px] font-bold uppercase tracking-wide sm:flex-row">
                {selected && <span className="rounded-full border border-current px-2 py-0.5">Your answer</span>}
                {correct && <span className="rounded-full border border-current px-2 py-0.5">Correct answer</span>}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function AnswerReview({ answers, openQuestion = null }: { answers: QuizAttemptResultAnswer[]; openQuestion?: number | null }) {
  const uid = useId();
  // The list starts unfiltered, so the requested question is always there.
  useEffect(() => {
    if (openQuestion === null) return;
    const item = document.getElementById(`${uid}-q-${openQuestion}`);
    item?.scrollIntoView({ block: "start" });
    item?.focus({ preventScroll: true });
  }, [openQuestion, uid]);
  const [filter, setFilter] = useState<Filter>("all");
  const counts = useMemo(() => countAnswers(answers), [answers]);
  const shown = useMemo(
    () => answers.map((answer, index) => ({ answer, number: index + 1 })).filter(({ answer }) => filter === "all" || answerStatus(answer) === filter),
    [answers, filter]
  );

  return (
    <section aria-labelledby={`${uid}-title`} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.08em] text-[var(--qr-accent)]">QUESTIONS</p>
          <h2 id={`${uid}-title`} className={`mt-1 text-xl font-bold ${strong}`}>Detailed review</h2>
        </div>
        <div role="group" aria-label="Filter questions" className="flex flex-wrap gap-2">
          {FILTERS.map(({ id, label }) => {
            const on = filter === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(id)}
                className={`min-h-[44px] rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${focus} ${
                  on ? "border-[var(--orange)] bg-[var(--orange)] text-white" : `border-[var(--border)] bg-[var(--surface2)] ${strong} hover:border-[var(--orange)]`
                }`}
              >
                {label} ({counts[id]})
              </button>
            );
          })}
        </div>
      </div>

      <p role="status" className={`mt-3 text-xs ${muted}`}>
        Showing {shown.length} of {counts.all} questions
      </p>

      <ol className="m-0 mt-3 flex list-none flex-col gap-4 p-0">
        {shown.map(({ answer, number }) => {
          const status = STATUS[answerStatus(answer)];
          return (
            <li key={answer.questionId} id={`${uid}-q-${number}`} tabIndex={-1} className={`scroll-mt-24 rounded-2xl ${focus}`}>
              <article className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface2)] p-3 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold tracking-[0.08em] text-[var(--qr-accent)]">QUESTION {number}</p>
                    <h3 className={`mt-1.5 whitespace-pre-wrap break-words text-base font-semibold leading-7 ${strong}`}>
                      {answer.question ?? "This question is no longer available."}
                    </h3>
                  </div>
                  <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${toneChip(status.tone)}`}>
                    <status.Icon aria-hidden className="h-3.5 w-3.5" /> {status.label} · {marksText(answer.marksAwarded)} {Math.abs(answer.marksAwarded) === 1 ? "mark" : "marks"}
                  </span>
                </div>

                {answer.hasCodeBlock && answer.codeBlock && <QuestionCodeBlock code={answer.codeBlock} />}

                <div className="flex flex-wrap gap-2 text-[11px] font-medium">
                  <span className={`rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 ${muted}`}>{(answer.questionType && MODE[answer.questionType]) || "Question"}</span>
                  <span className={`rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 ${muted}`}>
                    {answer.positiveMarks === null ? "Marking not recorded" : `+${answer.positiveMarks} / -${answer.negativeMarks}`}
                  </span>
                </div>

                {answer.imageUrl && <QuestionImage src={answer.imageUrl} alt="Question" className="max-w-full rounded-xl border border-[var(--border)]" />}

                <Options answer={answer} />
                <Solution answer={answer} id={`${uid}-sol-${number}`} />
              </article>
            </li>
          );
        })}
      </ol>

      {shown.length === 0 && (
        <p className={`mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-4 text-sm ${muted}`}>No questions in this filter.</p>
      )}
    </section>
  );
}

"use client";

import { useState } from "react";
import { Check, X, RotateCcw } from "lucide-react";
import type { Language } from "@/features/visualizer/lib/topics";
import type { QuizQuestion } from "@/features/visualizer/lib/content-types";
import { cn } from "@/features/visualizer/lib/utils";

export function QuizPanel({ questions, language }: { questions: QuizQuestion[]; language: Language }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = questions[index];
  const isLast = index === questions.length - 1;
  const answered = selected !== null;

  function choose(i: number) {
    if (answered) return;
    setSelected(i);
    if (i === q.answerIndex) setScore((s) => s + 1);
  }

  function next() {
    if (isLast) {
      setDone(true);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
  }

  function reset() {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setDone(false);
  }

  if (done) {
    return (
      <div className="plain-card mx-auto max-w-xl p-8 text-center">
        <p className="text-sm uppercase tracking-wide text-text-dim">Quiz complete</p>
        <p className="mt-2 text-4xl font-bold text-accent">
          {score} / {questions.length}
        </p>
        <p className="mt-2 text-text-muted">
          {score === questions.length
            ? "Perfect score, nicely done."
            : "Review the explanations and try again any time."}
        </p>
        <button
          onClick={reset}
          className="mx-auto mt-6 inline-flex items-center gap-2 rounded-lg bg-text px-4 py-2.5 text-sm font-semibold text-bg hover:bg-white"
        >
          <RotateCcw size={14} /> Retry quiz
        </button>
      </div>
    );
  }

  return (
    <div className="plain-card mx-auto max-w-2xl p-6" key={language}>
      <div className="mb-4 flex items-center justify-between text-xs text-text-dim">
        <span>
          Question {index + 1} / {questions.length}
        </span>
        <span>
          Score: <span className="text-text">{score}</span>
        </span>
      </div>

      <h3 className="mb-5 text-lg font-semibold leading-snug">{q.question}</h3>

      <div className="flex flex-col gap-2.5">
        {q.options.map((opt, i) => {
          const isCorrect = i === q.answerIndex;
          const isChosen = i === selected;
          return (
            <button
              key={i}
              onClick={() => choose(i)}
              disabled={answered}
              className={cn(
                "flex items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition-colors",
                !answered && "border-border hover:border-border-soft hover:bg-surface-2",
                answered && isCorrect && "border-success bg-success/10 text-success",
                answered && isChosen && !isCorrect && "border-danger bg-danger/10 text-danger",
                answered && !isChosen && !isCorrect && "border-border opacity-50"
              )}
            >
              {opt}
              {answered && isCorrect && <Check size={16} />}
              {answered && isChosen && !isCorrect && <X size={16} />}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="mt-4 rounded-lg bg-surface-2 p-4 text-sm leading-relaxed text-text-muted">
          {q.explanation}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          onClick={next}
          disabled={!answered}
          className="rounded-lg bg-text px-4 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-white disabled:opacity-30"
        >
          {isLast ? "Finish" : "Next question"}
        </button>
      </div>
    </div>
  );
}

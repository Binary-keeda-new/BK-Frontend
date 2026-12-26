"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getQuizAttemptResult } from "../services/quizAttempt.service";
import type { QuizAttemptResultData } from "../types/quizAttempt.types";
import { getAdminQuizAttemptReview } from '@/features/admin/quiz/components/report/adminQuizAttemptReview.service';
import AnswerReview from "../components/report/AnswerReview";
import { formatPercent } from "../utils/report";
import { countAnswers } from "../utils/reportView";

type QuizReviewPageProps = {
  adminAttemptId?: string;
  adminOnBack?: () => void;
};

export default function QuizReviewPage({
  adminAttemptId,
  adminOnBack,
}: QuizReviewPageProps) {

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const attemptId = adminAttemptId || searchParams.get("attemptId");

  const [result, setResult] = useState<QuizAttemptResultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadReview = async () => {
      if (!attemptId) {
        setError("Attempt ID is missing");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const res = adminAttemptId
  ? await getAdminQuizAttemptReview(attemptId)
  : await getQuizAttemptResult(attemptId);

setResult(res.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load review");
      } finally {
        setLoading(false);
      }
    };

    void loadReview();
  }, [attemptId]);

  const stats = useMemo(() => {
    const counts = countAnswers(result?.answers ?? []);
    return {
      correctCount: counts.correct,
      incorrectCount: counts.incorrect,
      unattemptedCount: counts.unattempted,
      accuracy: result?.report?.accuracy ?? null,
    };
  }, [result]);

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
        <div className="rounded-3xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface,#161820)] p-8">
          <p className="text-sm text-[var(--muted2,#8a8a9a)]">
            Loading review...
          </p>
        </div>
      </main>
    );
  }

  if (error || !result) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
        <div className="rounded-3xl border border-red-500/25 bg-red-500/10 p-8">
          <p className="text-sm text-red-400">
            {error || "Review could not be loaded."}
          </p>

          <button
            type="button"
            onClick={() => {
              if (adminOnBack) {
                adminOnBack();
                return;
              }

              router.push('/user/practice/quiz');
            }}
            className="mt-4 rounded-xl bg-[var(--orange,#f15a22)] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Back to Quiz Section
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="qr-scope mx-auto w-full max-w-7xl px-4 py-4 md:px-6">
      <section className="mb-5 rounded-3xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface,#161820)] p-5 md:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.08em] text-[var(--orange,#f15a22)]">
              ANSWER REVIEW
            </p>

            <h1 className="mt-2 text-[clamp(24px,4vw,34px)] font-bold leading-tight text-[var(--text,#f0f0f4)]">
              Review your answers
            </h1>

            <p className="mt-2 text-sm leading-6 text-[var(--muted2,#8a8a9a)]">
              See what you got right, what needs work, and compare your answers
              with the correct ones.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {!adminOnBack && (
              <button
                type="button"
                onClick={() => router.push(`${pathname.replace(/\/review\/?$/, "")}/result?attemptId=${result.attemptId}`)}
                className="rounded-xl border border-[var(--border,rgba(255,255,255,0.12))] px-4 py-2.5 text-sm font-semibold text-[var(--text,#f0f0f4)]"
              >
                Back to Report
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (adminOnBack) {
                  adminOnBack();
                  return;
                }

                router.push('/user/practice/quiz');
              }}
              className="rounded-xl bg-[var(--orange,#f15a22)] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Back to Quiz Section
            </button>
          </div>
        </div>

        {adminAttemptId && result.rank && (
          <p className="mt-4 text-sm font-semibold text-[var(--text,#f0f0f4)]">
            {!result.rank.available
              ? "Rank is not available for this older attempt."
              : !result.rank.eligible
              ? "Administrator test attempt: not ranked."
              : `Rank #${result.rank.rank} of ${result.rank.totalParticipants} on this version${
                  result.rank.percentile == null ? " (only participant)" : ` · percentile ${Math.round(result.rank.percentile * 10) / 10}`
                }`}
          </p>
        )}

        {result.contentSource === "current" && (
          <p className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-500">
            This is an older attempt: question text and correct answers below are the current versions. Marks are as recorded then.
          </p>
        )}

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-5">
          <div className="rounded-2xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface2,#1e2028)] p-4">
            <p className="text-xs text-[var(--muted2,#8a8a9a)]">Score</p>
            <p className="mt-2 text-2xl font-bold text-[var(--text,#f0f0f4)]">
              {result.totalMarksObtained}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface2,#1e2028)] p-4">
            <p className="text-xs text-[var(--muted2,#8a8a9a)]">Correct</p>
            <p className="mt-2 text-2xl font-bold text-[var(--qr-ok)]">
              {stats.correctCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface2,#1e2028)] p-4">
            <p className="text-xs text-[var(--muted2,#8a8a9a)]">Incorrect</p>
            <p className="mt-2 text-2xl font-bold text-[var(--qr-bad)]">
              {stats.incorrectCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface2,#1e2028)] p-4">
            <p className="text-xs text-[var(--muted2,#8a8a9a)]">Unattempted</p>
            <p className="mt-2 text-2xl font-bold text-[var(--qr-neutral)]">
              {stats.unattemptedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface2,#1e2028)] p-4">
            <p className="text-xs text-[var(--muted2,#8a8a9a)]">Accuracy</p>
            <p className="mt-2 text-2xl font-bold text-[var(--text,#f0f0f4)]">
              {formatPercent(stats.accuracy)}
            </p>
          </div>
        </div>
      </section>

      <AnswerReview answers={result.answers} />
    </main>
  );
}
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import QuizReport from "../components/report/QuizReport";
import { getQuizAttemptRank, getQuizAttemptResult } from "../services/quizAttempt.service";
import type { QuizAttemptResultData, QuizRankData } from "../types/quizAttempt.types";
import { reviewPath } from "../utils/report";

export default function QuizResultPage() {
  const pathname = usePathname();
  const attemptId = useSearchParams().get("attemptId");

  const [result, setResult] = useState<QuizAttemptResultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rank, setRank] = useState<QuizRankData | null>(null);
  const [rankLoading, setRankLoading] = useState(true);
  const [rankError, setRankError] = useState<string | null>(null);

  // The rank is read only once the result exists (an expired attempt is finished by that read).
  const loadRank = useCallback(async () => {
    if (!attemptId) return;
    setRankLoading(true);
    setRankError(null);
    try {
      setRank((await getQuizAttemptRank(attemptId)).data);
    } catch (err) {
      setRankError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setRankLoading(false);
    }
  }, [attemptId]);

  const loadResult = useCallback(async () => {
    if (!attemptId) {
      setError("Attempt ID is missing");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setResult((await getQuizAttemptResult(attemptId)).data);
      void loadRank();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load report");
    } finally {
      setLoading(false);
    }
  }, [attemptId, loadRank]);

  useEffect(() => {
    void loadResult();
  }, [loadResult]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <p className="text-center text-sm text-[var(--muted2,#8a8a9a)]" role="status">Loading your report...</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
          <p className="text-sm text-red-500" role="alert">{error || "Report could not be loaded."}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => void loadResult()} className="rounded-xl bg-[var(--orange,#f15a22)] px-4 py-2.5 text-sm font-semibold text-white">
              Try again
            </button>
            <Link href="/user/practice/quiz" className="rounded-xl border border-[var(--border,rgba(255,255,255,0.12))] px-4 py-2.5 text-sm font-semibold text-[var(--text,#f0f0f4)]">
              Back to Quizzes
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <QuizReport
      result={result}
      rank={rank}
      rankLoading={rankLoading}
      rankError={rankError}
      onRefreshRank={() => void loadRank()}
      reviewHref={reviewPath(pathname, result.attemptId)}
    />
  );
}

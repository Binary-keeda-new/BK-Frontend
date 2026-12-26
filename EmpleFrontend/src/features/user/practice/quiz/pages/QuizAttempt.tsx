"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  saveQuizAnswer,
  startQuizAttempt,
  submitQuizAttempt,
} from "../services/quizAttempt.service";
import { AnswerAutosaver, singleFlight, type SaveStatus } from "../utils/autosave";
import { isValidNumber } from "../utils/report";
import { toPayload, toValues } from "../utils/options";
import InsufficientCoinsDialog from "@/features/wallet/components/InsufficientCoinsDialog";
import { useWallet } from "@/providers/WalletProvider";
import { useNotification } from "@/providers/NotificationProvider";
import type { QuizAttemptData, AttemptAnswer } from "../types/quizAttempt.types";
import QuestionImage from "@/shared/components/ui/QuestionImage";
import { QuestionCodeBlock } from "../components/QuestionCodeBlock";

type Status = "not-visited" | "not-attempted" | "answered" | "flagged";

type QuestionTiming = {
  startedAt?: string;
  answeredAt?: string;
  timeTakenSeconds: number;
};

const SC: Record<Status, { bg: string; color: string; border: string }> = {
  "not-visited": {
    bg: "var(--surface2, #1e2028)",
    color: "var(--text, #f0f0f4)",
    border: "var(--border, rgba(255,255,255,0.07))",
  },
  "not-attempted": {
    bg: "#3b82f6",
    color: "#ffffff",
    border: "#3b82f6",
  },
  answered: {
    bg: "#22c55e",
    color: "#ffffff",
    border: "#22c55e",
  },
  flagged: {
    bg: "#ef4444",
    color: "#ffffff",
    border: "#ef4444",
  },
};

const LEGEND: { label: string; status: Status }[] = [
  { label: "Answered", status: "answered" },
  { label: "Not Attempted", status: "not-attempted" },
  { label: "Not Visited", status: "not-visited" },
  { label: "Flagged", status: "flagged" },
];

function getQuestionMode(questionType?: string): "mcq" | "multi" | "nat" {
  if (questionType === "MCQ") return "mcq";
  if (questionType === "MSQ") return "multi";
  return "nat";
}

function getAttemptResultPath(
  params: Record<string, string | string[] | undefined>,
  attemptId: string
) {
  const category = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const topic = Array.isArray(params.topic) ? params.topic[0] : params.topic;
  const quiz = Array.isArray(params.quiz) ? params.quiz[0] : params.quiz;

  if (category && topic && quiz) {
    return `/user/practice/quiz/${category}/${topic}/${quiz}/result?attemptId=${attemptId}`;
  }

  return `/user/practice/quiz/result?attemptId=${attemptId}`;
}

export default function QuizAttemptPage() {
  const router = useRouter();
  const params = useParams();

  const quizId = Array.isArray(params?.quiz)
    ? params.quiz[0]
    : (params?.quiz as string);

  const { config, refreshWallet } = useWallet();
  const { notifyDeduction, notifyReward } = useNotification();
  const requiredCoins = config?.QUIZ?.ATTEMPT_COST || 5;

  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [attempt, setAttempt] = useState<QuizAttemptData | null>(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [timings, setTimings] = useState<Record<string, QuestionTiming>>({});
  const lastEntryTime = useRef<number>(Date.now());
  const prevQuestionId = useRef<string | null>(null);
  const [visited, setVisited] = useState<Record<number, boolean>>({ 0: true });
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeLeftMs, setTimeLeftMs] = useState<number | null>(null);

  const autoSubmitTriggeredRef = useRef(false);
  const initStartedRef = useRef(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");

  const saverRef = useRef<AnswerAutosaver | null>(null);
  const clockOffsetRef = useRef(0); // server time minus this device's time
  const answersRef = useRef(answers);
  const timingsRef = useRef(timings);
  const submitRef = useRef<(() => Promise<void>) | null>(null);
  const storageKeyRef = useRef("");
  const currentRef = useRef(current);
  useEffect(() => {
    answersRef.current = answers;
    timingsRef.current = timings;
    currentRef.current = current;
  }, [answers, timings, current]);

  // Only the position and not-yet-confirmed answers are kept in the browser.
  const persist = useCallback(() => {
    if (!storageKeyRef.current || !saverRef.current) return;
    localStorage.setItem(
      storageKeyRef.current,
      JSON.stringify({ current: currentRef.current, pending: saverRef.current.pending() })
    );
  }, []);

  const questions = attempt?.questions ?? [];
  const totalQuestions = questions.length;
  const q = questions[current];

  const selected = useMemo(() => {
    if (!q) return [];
    return answers[q.questionId] ?? [];
  }, [answers, q]);

  const initAttempt = useCallback(async () => {
    if (!quizId) {
      setError("Quiz ID is missing");
      setLoading(false);
      return;
    }

    if (initStartedRef.current) return;
    initStartedRef.current = true;

    try {
      setLoading(true);
      setError(null);

      const startRes = await startQuizAttempt(quizId);
      const startedAttempt = startRes.data;

      if (startedAttempt.isAlreadySubmitted) {
        router.replace(getAttemptResultPath(params, startedAttempt._id));
        return;
      }
      const serverNow = startedAttempt.serverNow ? Date.parse(startedAttempt.serverNow) : Date.now();
      clockOffsetRef.current = serverNow - Date.now();

      setAttemptId(startedAttempt._id);

      // Only notify if we just started it (startedAt is recent) to prevent toast on refresh
      const isNew = serverNow - new Date(startedAttempt.startedAt).getTime() < 10000;
      if (isNew) {
        notifyDeduction("Quiz Attempt", "Good luck!", requiredCoins);
        refreshWallet();
      }
      setAttempt(startedAttempt);

      const id = startedAttempt._id;
      const questionById = new Map((startedAttempt.questions || []).map((item) => [item.questionId, item]));
      const saver = new AnswerAutosaver({
        save: (questionId, selectedOptions, seq) =>
          saveQuizAnswer(id, {
            questionId,
            ...toPayload(questionById.get(questionId), selectedOptions),
            seq,
            startedAt: timingsRef.current[questionId]?.startedAt,
            answeredAt: timingsRef.current[questionId]?.answeredAt,
            timeTakenSeconds: Math.round(timingsRef.current[questionId]?.timeTakenSeconds || 0),
          }),
        onStatus: setSaveStatus,
        onChange: persist,
        // Answered in another tab or device: show what the server has.
        onStale: (questionId, selectedOptions) => {
          const values = toValues(questionById.get(questionId), selectedOptions);
          if (values) setAnswers((prev) => ({ ...prev, [questionId]: values }));
        },
        onClosed: () => void submitRef.current?.(),
      });
      saverRef.current = saver;

      const answerMap: Record<string, string[]> = {};
      const timingMap: Record<string, QuestionTiming> = {};
      for (const answer of startedAttempt.answers || []) {
        const ans = answer as AttemptAnswer;
        const values = toValues(questionById.get(ans.questionId), ans.selectedOptions, ans.selectedOptionIds);
        // Unmappable selections are left to the server's copy rather than guessed.
        if (values) answerMap[ans.questionId] = values;
        saver.seed(ans.questionId, values ?? [], ans.seq ?? 0);
        timingMap[ans.questionId] = {
          startedAt: ans.startedAt,
          answeredAt: ans.answeredAt,
          timeTakenSeconds: ans.timeTakenSeconds || 0,
        };
      }

      storageKeyRef.current = `quiz_attempt_${quizId}_${id}`;
      let savedCurrent = 0;
      try {
        const parsed = JSON.parse(localStorage.getItem(storageKeyRef.current) || "{}");
        savedCurrent = parsed.current || 0;
        const pending: Record<string, { selected: string[]; seq: number }> = parsed.pending || {};
        for (const [questionId, entry] of Object.entries(pending)) {
          if (entry.seq <= (saver.seqOf(questionId) ?? 0)) continue;
          const values = toValues(questionById.get(questionId), entry.selected);
          if (!values) continue;
          answerMap[questionId] = values;
          saver.set(questionId, values, 0, entry.seq);
        }
        // Attempts that were running before autosave kept every answer only in the browser.
        for (const [questionId, selected] of Object.entries<string[]>(parsed.answers || {})) {
          if (saver.seqOf(questionId) !== undefined) continue;
          const values = toValues(questionById.get(questionId), selected);
          if (!values) continue;
          answerMap[questionId] = values;
          saver.set(questionId, values, 0);
        }
      } catch (e) {
        console.error("Failed to parse local storage data", e);
      }

      setAnswers(answerMap);
      setTimings(timingMap);
      setCurrent(Math.min(savedCurrent, Math.max(0, (startedAttempt.questions?.length || 1) - 1)));
    } catch (err) {
      initStartedRef.current = false;
      setError(
        err instanceof Error ? err.message : "Failed to load quiz attempt"
      );
    } finally {
      setLoading(false);
    }
  }, [quizId, router, params, persist]);

  useEffect(() => {
    persist();
  }, [current, persist]);

  // Send anything outstanding when the page is hidden or left.
  useEffect(() => {
    const flush = () => void saverRef.current?.flush();
    // Leaving with an unconfirmed answer (slow or lost connection) asks first.
    const warn = (event: BeforeUnloadEvent) => {
      if (Object.keys(saverRef.current?.pending() ?? {}).length) event.preventDefault();
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", warn);
    document.addEventListener("visibilitychange", flush);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", flush);
      flush();
    };
  }, []);

  useEffect(() => {
    void initAttempt();
  }, [initAttempt]);

  useEffect(() => {
    if (!attempt?.expiresAt) {
      setTimeLeftMs(null);
      return;
    }

    const tick = () => {
      const diff =
        new Date(attempt.expiresAt as string).getTime() - (Date.now() + clockOffsetRef.current);
      setTimeLeftMs(Math.max(diff, 0));
    };

    tick();
    const interval = setInterval(tick, 1000);

    return () => clearInterval(interval);
  }, [attempt?.expiresAt]);

  useEffect(() => {
    const now = Date.now();
    const prevQ = prevQuestionId.current;
    
    if (prevQ) {
      const timeSpent = (now - lastEntryTime.current) / 1000;
      setTimings(prev => {
        const currentTimings = prev[prevQ] || { timeTakenSeconds: 0 };
        return {
          ...prev,
          [prevQ]: {
            ...currentTimings,
            timeTakenSeconds: currentTimings.timeTakenSeconds + timeSpent
          }
        };
      });
    }

    if (q) {
      prevQuestionId.current = q.questionId;
      lastEntryTime.current = now;
      
      setTimings(prev => {
        if (!prev[q.questionId]?.startedAt) {
          return {
            ...prev,
            [q.questionId]: {
              ...(prev[q.questionId] || { timeTakenSeconds: 0 }),
              startedAt: new Date(now).toISOString()
            }
          };
        }
        return prev;
      });
    }
  }, [current, q]);

  // One submission for the whole page, whether it comes from the button or the timer.
  useEffect(() => {
    if (!attemptId) return;

    submitRef.current = singleFlight(async () => {
      setSubmitting(true);
      setError(null);

      const saver = saverRef.current;
      // Save first, but never let a slow connection hold the submission back.
      await Promise.race([saver?.flush(), new Promise((resolve) => setTimeout(resolve, 2000))]);

      const finalTimings = { ...timingsRef.current };
      const openQuestion = prevQuestionId.current;
      if (openQuestion) {
        const timing = finalTimings[openQuestion] || { timeTakenSeconds: 0 };
        finalTimings[openQuestion] = {
          ...timing,
          timeTakenSeconds: timing.timeTakenSeconds + (Date.now() - lastEntryTime.current) / 1000,
        };
      }

      const byId = new Map((attempt?.questions ?? []).map((item) => [item.questionId, item]));
      const numeric = new Set(
        (attempt?.questions ?? []).filter((item) => item.answerFormat === "number").map((item) => item.questionId)
      );
      const res = await submitQuizAttempt(attemptId, {
        answers: Object.entries(answersRef.current)
          // Text that is not a number is left out, so the last valid saved answer stands.
          .filter(([questionId, selected]) => !numeric.has(questionId) || selected.every(isValidNumber))
          .map(([questionId, values]) => ({
            questionId,
            ...toPayload(byId.get(questionId), values),
            seq: saver?.seqOf(questionId),
            startedAt: finalTimings[questionId]?.startedAt,
            answeredAt: finalTimings[questionId]?.answeredAt,
            timeTakenSeconds: Math.round(finalTimings[questionId]?.timeTakenSeconds || 0),
          })),
      });

      saver?.stop();
      localStorage.removeItem(storageKeyRef.current);
      storageKeyRef.current = "";

      const coins = res.data.reward?.coins ?? 0;
      if (coins > 0) notifyReward("Quiz Completed", "Great job!", coins);
      refreshWallet();
      router.replace(getAttemptResultPath(params, attemptId));
    });
  }, [attemptId, attempt, params, router, notifyReward, refreshWallet]);

  const handleSubmit = useCallback(async () => {
    try {
      await submitRef.current?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit quiz. Please try again.");
      setSubmitting(false);
      setShowSubmitConfirm(false);
    }
  }, []);

  const openSubmitConfirm = useCallback(() => {
    if (submitting || loading) return;
    setShowSubmitConfirm(true);
  }, [loading, submitting]);

  useEffect(() => {
    if (timeLeftMs === null || timeLeftMs > 0 || autoSubmitTriggeredRef.current)
      return;

    autoSubmitTriggeredRef.current = true;
    void handleSubmit();
  }, [handleSubmit, timeLeftMs]);

  

  const timeOver = timeLeftMs === 0;

  // A submission that failed after time ran out is retried until it gets through. The server
  // counts only what it had saved by the deadline, whenever this arrives.
  useEffect(() => {
    if (!timeOver || !error || submitting || !attempt) return;
    const timer = setTimeout(() => void handleSubmit(), 5000);
    return () => clearTimeout(timer);
  }, [timeOver, error, submitting, attempt, handleSubmit]);

  const changeAnswer = useCallback(
    (questionId: string, selectedOptions: string[], save: boolean, delayMs: number) => {
      const next = { ...answersRef.current, [questionId]: selectedOptions };
      answersRef.current = next;
      setAnswers(next);
      setTimings((prev) => ({
        ...prev,
        [questionId]: {
          ...(prev[questionId] || { timeTakenSeconds: 0 }),
          answeredAt: new Date().toISOString(),
        },
      }));
      // In the last few seconds there is no time to wait before saving.
      const closing = timeLeftMs !== null && timeLeftMs < 5000;
      if (save) saverRef.current?.set(questionId, selectedOptions, closing ? 0 : delayMs);
    },
    [timeLeftMs]
  );

  const handleOption = useCallback(
    (option: string) => {
      if (!q || timeOver) return;

      const mode = getQuestionMode(q.questionType);
      const chosen = answersRef.current[q.questionId] ?? [];
      const nextSelected =
        mode === "mcq"
          ? chosen[0] === option
            ? []
            : [option]
          : chosen.includes(option)
          ? chosen.filter((item) => item !== option)
          : [...chosen, option];

      changeAnswer(q.questionId, nextSelected, true, 250);
    },
    [q, timeOver, changeAnswer]
  );

  const natInvalid =
    q?.answerFormat === "number" && Boolean(selected[0]?.trim()) && !isValidNumber(selected[0]);

  const handleNatChange = useCallback(
    (value: string) => {
      if (!q || timeOver) return;
      const valid = q.answerFormat !== "number" || !value.trim() || isValidNumber(value);
      changeAnswer(q.questionId, value ? [value] : [], valid, 700);
    },
    [q, timeOver, changeAnswer]
  );

  const handleClearAnswer = useCallback(() => {
    if (!q || timeOver) return;
    changeAnswer(q.questionId, [], true, 0);
  }, [q, timeOver, changeAnswer]);

  const goTo = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= totalQuestions) return;

      setVisited((prev) => ({
        ...prev,
        [idx]: true,
      }));

      setCurrent(idx);
      setSidebarOpen(false);
    },
    [totalQuestions]
  );

  const toggleFlag = useCallback(() => {
    setFlagged((prev) => ({
      ...prev,
      [current]: !prev[current],
    }));
  }, [current]);

  const getStatus = useCallback(
    (idx: number): Status => {
      const question = questions[idx];
      if (!question) return "not-visited";

      const qid = question.questionId;
      const selectedOptions = answers[qid] ?? [];

      if (flagged[idx]) return "flagged";
      if (selectedOptions.some((item) => item.trim() !== "")) return "answered";
      if (visited[idx]) return "not-attempted";
      return "not-visited";
    },
    [answers, flagged, questions, visited]
  );

  const answeredCount = useMemo(() => {
    return questions.filter((question) => {
      const selectedOptions = answers[question.questionId] ?? [];
      return selectedOptions.some((item) => item.trim() !== "");
    }).length;
  }, [answers, questions]);

  const formattedTimeLeft = useMemo(() => {
    if (timeLeftMs === null) return null;

    const totalSeconds = Math.floor(timeLeftMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
        2,
        "0"
      )}:${String(seconds).padStart(2, "0")}`;
    }

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  }, [timeLeftMs]);

  const mode = q ? getQuestionMode(q.questionType) : "mcq";

  const Panel = () => (
    <aside className="flex w-full flex-col gap-6 rounded-2xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface2,#1e2028)] p-6 h-fit">
      <div>
        <p className="m-0 text-[13px] font-semibold tracking-[0.08em] text-[var(--muted2,#8a8a9a)]">
          QUESTIONS
        </p>
        <p className="mt-2 text-[15px] font-medium text-[var(--text,#f0f0f4)]">
          Answered:{" "}
          <strong className="font-bold">{answeredCount}</strong>{" "}
          / {totalQuestions}
        </p>
      </div>

      <div className="grid grid-cols-5 gap-2.5">
        {questions.map((_, idx) => {
          const status = getStatus(idx);
          const colors = SC[status];
          const active = idx === current;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`Go to question ${idx + 1}`}
              aria-current={active ? "true" : undefined}
              className="aspect-square rounded-[8px] text-[13px] font-semibold transition hover:scale-105"
              style={{
                background: active ? "var(--orange, #f15a22)" : colors.bg,
                color: active ? "#fff" : colors.color,
                border: `1px solid ${
                  active ? "var(--orange, #f15a22)" : colors.border
                }`,
              }}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 mt-2">
        {LEGEND.map(({ label, status }) => {
          const colors = SC[status];

          return (
            <div key={label} className="flex items-center gap-2.5">
              <div
                className="h-3.5 w-3.5 shrink-0 rounded-[4px]"
                style={{
                  background: colors.bg || "var(--surface2, #1e2028)",
                  border: `1px solid ${colors.border}`,
                }}
              />
              <span className="text-[13px] font-medium text-[var(--muted2,#8a8a9a)]">
                {label}
              </span>
            </div>
          );
        })}
      </div>

    </aside>
  );

  if (loading) {
    return <div className="p-8 text-[var(--text,#f0f0f4)]">Loading quiz...</div>;
  }

  if (error && !attempt) {
    const isInsufficientCoins = error.toLowerCase().includes("insufficient") || error.toLowerCase().includes("balance");
    
    if (isInsufficientCoins) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-[var(--surface,#161820)]">
          <InsufficientCoinsDialog 
            isOpen={true} 
            requiredCoins={requiredCoins} 
            onClose={() => router.back()} 
            onRetry={() => initAttempt()}
          />
        </div>
      );
    }
    
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[var(--surface,#161820)] p-6">
        <p className="text-[#f87171] mb-4 text-lg font-medium">{error}</p>
        <button
          onClick={() => router.back()}
          className="px-6 py-2 bg-[var(--surface2,#1e2028)] hover:bg-[var(--border,rgba(255,255,255,0.07))] text-white rounded-lg transition"
        >
          Go Back
        </button>
      </div>
    );
  }

  if (!attempt || !q) {
    return (
      <div className="p-8 text-[#f87171]">
        Quiz attempt could not be loaded.
      </div>
    );
  }

  return (
    <>
      <main className="mx-auto w-full max-w-[1400px] px-4 py-6 md:px-8 md:py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
          
          {/* Left Column: Header + Question Card */}
          <div className="flex flex-col gap-6 min-w-0">
            {/* Header Block */}
            <div className="rounded-2xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface,#161820)] px-6 py-5 md:px-8 md:py-6">
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-bold tracking-[0.08em] text-[var(--orange,#f15a22)]">
                    QUIZ ATTEMPT
                  </p>
                  <h1 className="mt-1.5 truncate text-2xl md:text-3xl font-bold text-[var(--text,#f0f0f4)]">
                    Question {current + 1} of {totalQuestions}
                  </h1>
                  <p className="mt-1.5 text-sm md:text-base text-[var(--muted2,#8a8a9a)]">
                    {answeredCount} answered · {totalQuestions - answeredCount}{" "}
                    remaining
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {submitting && (
                    <span className="rounded-full border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface2,#1e2028)] px-4 py-2 text-sm font-medium text-[var(--muted2,#8a8a9a)]">
                      Submitting...
                    </span>
                  )}

                  {formattedTimeLeft && (
                    <div
                      className="rounded-xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface2,#1e2028)] px-3 py-2 text-sm font-bold"
                      style={{
                        color:
                          timeLeftMs !== null && timeLeftMs < 60_000
                            ? "#f87171"
                            : "var(--text, #f0f0f4)",
                      }}
                    >
                      ⏱ {formattedTimeLeft}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setSidebarOpen(true)}
                    className="rounded-xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface2,#1e2028)] px-3 py-2 text-sm font-semibold text-[var(--text,#f0f0f4)] md:hidden"
                  >
                    Questions
                  </button>

                  <button
                    type="button"
                    onClick={openSubmitConfirm}
                    disabled={submitting || loading}
                    className="rounded-xl bg-[var(--orange,#f15a22)] px-6 py-2.5 text-base md:text-[17px] font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-70 shadow-lg shadow-orange-500/20"
                  >
                    {submitting ? "Submitting..." : "Submit"}
                  </button>
                </div>
              </div>

              {timeLeftMs === 0 && (
                <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
                  {error
                    ? "Time is over. Could not reach the server; retrying. Only answers saved before the deadline count."
                    : "Time is over. Submitting your quiz..."}
                </div>
              )}
            </div>

            {/* Question Section */}
            <section className="min-w-0">
            <div className="flex min-w-0 flex-col">
              <div className="rounded-2xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface,#161820)] p-5 md:p-6 lg:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-lg border border-[var(--orange,#f15a22)] bg-transparent px-3 py-1 text-xs md:text-sm font-semibold text-[var(--orange,#f15a22)]">
                      Q{current + 1}
                    </span>

                    <span className="rounded-lg border border-[var(--border,rgba(255,255,255,0.1))] bg-transparent px-3 py-1 text-xs md:text-sm font-semibold text-[var(--muted2,#8a8a9a)]">
                      {mode === "mcq" ? "MCQ" : mode === "multi" ? "MSQ" : "NAT"}
                    </span>

                    <span className="rounded-lg border border-[var(--border,rgba(255,255,255,0.1))] bg-transparent px-3 py-1 text-xs md:text-sm font-semibold text-[var(--muted2,#8a8a9a)]">
                      +{q.positiveMarks} / -{q.negativeMarks}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={toggleFlag}
                    className="rounded-lg px-3 py-1 text-xs md:text-sm font-semibold transition"
                    style={{
                      background: flagged[current]
                        ? "rgba(239,68,68,0.1)"
                        : "transparent",
                      border: `1px solid ${
                        flagged[current]
                          ? "#ef4444"
                          : "var(--border, rgba(255,255,255,0.1))"
                      }`,
                      color: flagged[current]
                        ? "#ef4444"
                        : "var(--muted2, #8a8a9a)",
                    }}
                  >
                    {flagged[current] ? "🚩 Flagged" : "🏳 Flag"}
                  </button>
                </div>

                <p className="mt-6 text-[15px] md:text-[17px] font-medium leading-[1.6] text-[var(--text,#f0f0f4)]">
                  {q.question}
                </p>

                {q.hasCodeBlock && q.codeBlock && (
                  <QuestionCodeBlock code={q.codeBlock} />
                )}

                {q.imageUrl && (
                  <QuestionImage
                    src={q.imageUrl}
                    alt="Question"
                    className="mt-5 max-w-full rounded-xl border border-[var(--border,rgba(255,255,255,0.07))]"
                  />
                )}

                <div className="mt-8">
                  {mode === "nat" ? (
                    <input
                      type="text"
                      inputMode="decimal"
                      value={selected[0] ?? ""}
                      onChange={(e) => handleNatChange(e.target.value)}
                      disabled={timeOver}
                      aria-invalid={natInvalid}
                      placeholder="Enter your answer"
                      className="w-full rounded-xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface2,#1e2028)] px-4 py-3.5 md:py-[14px] text-[15px] md:text-base text-[var(--text,#f0f0f4)] outline-none transition focus:border-[var(--orange,#f15a22)] focus:shadow-[0_0_0_3px_rgba(241,90,34,0.12)]"
                    />
                  ) : (
                    <div className="flex flex-col gap-4">
                      {q.options.map((opt, i) => {
                        const value = q.optionIds?.[i] ?? opt;
                        const sel = selected.includes(value);

                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => handleOption(value)}
                            className="flex w-full items-center gap-3.5 md:gap-4 rounded-xl border px-4 py-3.5 md:px-[20px] md:py-[16px] text-left transition hover:border-[var(--orange,#f15a22)] hover:bg-[rgba(241,90,34,0.07)]"
                            style={{
                              borderColor: sel
                                ? "var(--orange, #f15a22)"
                                : "var(--border, rgba(255,255,255,0.07))",
                              background: sel
                                ? "rgba(241,90,34,0.08)"
                                : "rgba(255,255,255,0.02)",
                            }}
                            aria-pressed={sel}
                          >
                            {mode === "mcq" ? (
                              <div
                                className="flex h-[18px] w-[18px] md:h-5 md:w-5 shrink-0 items-center justify-center rounded-full transition"
                                style={{
                                  border: `2px solid ${
                                    sel
                                      ? "var(--orange, #f15a22)"
                                      : "var(--muted, #666)"
                                  }`,
                                  background: sel
                                    ? "var(--orange, #f15a22)"
                                    : "transparent",
                                }}
                              >
                                {sel && (
                                  <div className="h-[6px] w-[6px] md:h-[8px] md:w-[8px] rounded-full bg-white" />
                                )}
                              </div>
                            ) : (
                              <div
                                className="flex h-[18px] w-[18px] md:h-5 md:w-5 shrink-0 items-center justify-center rounded-[4px] transition"
                                style={{
                                  border: `2px solid ${
                                    sel
                                      ? "var(--orange, #f15a22)"
                                      : "var(--muted, #666)"
                                  }`,
                                  background: sel
                                    ? "var(--orange, #f15a22)"
                                    : "transparent",
                                }}
                              >
                                {sel && (
                                  <svg
                                    width="11"
                                    height="11"
                                    viewBox="0 0 10 10"
                                    fill="none"
                                  >
                                    <path
                                      d="M1.5 5L4 7.5L8.5 2.5"
                                      stroke="#fff"
                                      strokeWidth="1.8"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                )}
                              </div>
                            )}

                            <span
                              className="text-[15px] md:text-base leading-[1.6]"
                              style={{
                                color: "var(--text, #f0f0f4)",
                              }}
                            >
                              {opt}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {natInvalid && (
                  <p className="mt-2 text-[13px] text-[#f87171]" role="alert">
                    Enter a valid number. This text is not saved.
                  </p>
                )}

                <p
                  className={`mt-4 text-[13px] ${saveStatus === "error" ? "font-semibold text-[#f87171]" : "text-[var(--muted2,#8a8a9a)]"}`}
                  role="status"
                >
                  {saveStatus === "saving"
                    ? "Saving your answer..."
                    : saveStatus === "error"
                    ? "Not saved yet. Check your connection; we will keep trying. Only answers saved before time runs out count."
                    : "All answers are saved."}
                </p>

                {error && (
                  <div className="mt-4 text-[13px] text-[#f87171]">{error}</div>
                )}
              </div>

              <div className="flex justify-between pt-5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => goTo(current - 1)}
                    disabled={current === 0}
                    className="rounded-xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[rgba(255,255,255,0.03)] px-6 py-2.5 text-sm md:text-[15px] font-semibold text-[var(--text,#f0f0f4)] transition disabled:cursor-not-allowed disabled:opacity-40 hover:bg-[rgba(255,255,255,0.08)]"
                  >
                    Previous
                  </button>

                  {selected.length > 0 && !selected.every((o) => o.trim() === "") && (
                    <button
                      type="button"
                      onClick={handleClearAnswer}
                      className="rounded-xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[rgba(255,255,255,0.03)] px-6 py-2.5 text-sm md:text-[15px] font-semibold text-[var(--text,#f0f0f4)] transition hover:bg-[rgba(255,255,255,0.08)]"
                    >
                      Clear Answer
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => goTo(current + 1)}
                  disabled={current === totalQuestions - 1}
                  className="rounded-xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[rgba(255,255,255,0.03)] px-8 py-2.5 text-sm md:text-[15px] font-semibold text-[var(--text,#f0f0f4)] transition disabled:cursor-not-allowed disabled:opacity-40 hover:bg-[rgba(255,255,255,0.08)]"
                >
                  Next
                </button>
              </div>
            </div>
          </section>
        </div>

          {/* Right Column: Sidebar */}
          <div className="hidden md:flex flex-col h-fit self-start">
            <Panel />
          </div>
        </div>
      </main>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-[200] bg-[rgba(0,0,0,0.75)] backdrop-blur-[4px] md:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="absolute right-0 top-0 h-full w-[88vw] max-w-[380px] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <Panel />
          </div>
        </div>
      )}

      {showSubmitConfirm && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
          onClick={() => setShowSubmitConfirm(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface,#161820)] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs font-semibold tracking-[0.08em] text-[var(--orange,#f15a22)]">
              CONFIRM SUBMISSION
            </p>

            <h2 className="mt-2 text-xl font-bold text-[var(--text,#f0f0f4)]">
              Submit your quiz?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[var(--muted2,#8a8a9a)]">
              You have answered {answeredCount} out of {totalQuestions} questions.
              Once submitted, you will not be able to change your answers.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface2,#1e2028)] p-3">
                <p className="text-xs text-[var(--muted2,#8a8a9a)]">Answered</p>
                <p className="mt-1 text-lg font-bold text-[var(--text,#f0f0f4)]">
                  {answeredCount}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface2,#1e2028)] p-3">
                <p className="text-xs text-[var(--muted2,#8a8a9a)]">Remaining</p>
                <p className="mt-1 text-lg font-bold text-[var(--text,#f0f0f4)]">
                  {totalQuestions - answeredCount}
                </p>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                className="flex-1 rounded-xl border border-[var(--border,rgba(255,255,255,0.07))] bg-transparent px-4 py-3 text-sm font-semibold text-[var(--muted2,#8a8a9a)]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={submitting}
                className="flex-1 rounded-xl bg-[var(--orange,#f15a22)] px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? "Submitting..." : "Yes, Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
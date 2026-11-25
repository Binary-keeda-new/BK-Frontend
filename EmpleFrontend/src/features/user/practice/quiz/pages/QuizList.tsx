"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Coins} from "lucide-react";
import { useSession } from "@descope/nextjs-sdk/client";
import { getSessionToken } from "@descope/web-js-sdk";

import { QUIZ_CATEGORIES } from "@/shared/constants/quizCategories";
import { useWallet } from "@/providers/WalletProvider";
import InsufficientCoinsDialog from "@/features/wallet/components/InsufficientCoinsDialog";
import ToastContainer from "@/features/admin/question-bank/components/ToastContainer";

type QuizItem = {
  _id: string;
  title: string;
  description?: string;
  instructions?: string;
  category: string;
  subcategory: string;
  totalMarks: number;
  duration?: number;
  numberOfQuestions?: number;
  passingMarks?: number;
};

type QuizListResponse = {
  success: boolean;
  message: string;
  data: QuizItem[];
};

type AttemptStatusItem = {
  attempted: boolean;
  status: "in_progress" | "submitted" | "auto_submitted";
  attemptId: string;
};

type AttemptStatusResponse = {
  success: boolean;
  message?: string;
  data: Record<string, AttemptStatusItem>;
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const RULES = [
  "Read each question carefully before answering.",
  "The quiz will auto-submit when the timer runs out.",
  "Do not refresh or close the tab during the quiz.",
  "You can navigate across questions before submission.",
  "Results will be shown immediately after submission.",
];

function slugify(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}

function formatDuration(minutes?: number) {
  if (!minutes || minutes <= 0) {
    return "No time limit";
  }

  return `${minutes} mins`;
}

function formatTitleFromSlug(slug: string) {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function mapRouteCategoryToDbCategory(categorySlug: string) {
  const mapping: Record<string, string> = {
    "core-cs": "Core CS",
    aptitude: "Aptitude",
    "it-skills": "IT Skills",
    "govt-exams": "Govt Exams",
  };

  return mapping[categorySlug] || formatTitleFromSlug(categorySlug);
}

function mapTopicSlugToDbSubcategory(
  categorySlug: string,
  topicSlug: string,
) {
  const dbCategory = mapRouteCategoryToDbCategory(categorySlug);

  const options = Object.keys(
    QUIZ_CATEGORIES[
      dbCategory as keyof typeof QUIZ_CATEGORIES
    ] || {},
  );

  return (
    options.find(
      (item) => slugify(item) === topicSlug.toLowerCase(),
    ) || formatTitleFromSlug(topicSlug)
  );
}

function getQuizAttemptState(
  quizId: string,
  attemptStatusMap: Record<string, AttemptStatusItem>,
) {
  return attemptStatusMap[quizId] || null;
}

function getQuizActionLabel(
  attemptState: AttemptStatusItem | null,
) {
  if (!attemptState) {
    return "Attempt";
  }

  if (attemptState.status === "in_progress") {
    return "Resume";
  }

  return "Review";
}

function getActionButtonClass(
  attemptState: AttemptStatusItem | null,
) {
  if (
    attemptState?.status === "submitted" ||
    attemptState?.status === "auto_submitted"
  ) {
    return [
      "border border-sky-500/30",
      "bg-sky-500/10",
      "text-sky-300",
      "hover:border-sky-500/50",
      "hover:bg-sky-500/15",
    ].join(" ");
  }

  if (attemptState?.status === "in_progress") {
    return [
      "border border-emerald-500/30",
      "bg-emerald-500/10",
      "text-emerald-300",
      "hover:border-emerald-500/50",
      "hover:bg-emerald-500/15",
    ].join(" ");
  }

  return [
    "border border-[var(--orange)]",
    "bg-[var(--orange)]",
    "text-white",
    "hover:brightness-110",
  ].join(" ");
}

export default function QuizList() {
  const router = useRouter();
  const params = useParams();

  const { isAuthenticated, isSessionLoading, sessionToken } = useSession() as any;
  const [toasts, setToasts] = useState<{ id: string; message: string; type: 'success' | 'error' }[]>([]);

  useEffect(() => {
    if (!isSessionLoading && !isAuthenticated) {
      setToasts([
        {
          id: Date.now().toString(),
          message: 'Please log in to access this shared quiz.',
          type: 'error',
        },
      ]);
      setTimeout(() => {
        router.replace('/auth/login');
      }, 2500);
    }
  }, [isAuthenticated, isSessionLoading, router]);

  const categorySlug =
    (params?.category as string) ?? "core-cs";

  const topicSlug =
    (params?.topic as string) ?? "topic";

  const dbCategory =
    mapRouteCategoryToDbCategory(categorySlug);

  const dbSubcategory =
    mapTopicSlugToDbSubcategory(
      categorySlug,
      topicSlug,
    );

  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedQuiz, setSelectedQuiz] =
    useState<QuizItem | null>(null);

  const [agreed, setAgreed] = useState(false);

  const [attemptStatusMap, setAttemptStatusMap] =
    useState<Record<string, AttemptStatusItem>>({});

  const [
    showInsufficientDialog,
    setShowInsufficientDialog,
  ] = useState(false);

  const { config, balance } = useWallet();

  const quizCost =
    config?.QUIZ?.ATTEMPT_COST || 5;

  const maxReward =
    config?.QUIZ?.MAX_REWARD || 10;

  useEffect(() => {
    if (isSessionLoading || !isAuthenticated) return;

    const fetchQuizzes = async () => {
      try {
        setLoading(true);
        setError("");

        const query = new URLSearchParams({
          category: dbCategory,
          subcategory: dbSubcategory,
        });

        const quizResponse = await fetch(
          `${API_BASE}/api/v1/quizzes?${query.toString()}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
            cache: "no-store",
          },
        );

        const quizResult: QuizListResponse =
          await quizResponse.json();

        if (!quizResponse.ok) {
          throw new Error(
            quizResult.message ||
              "Failed to fetch quizzes",
          );
        }

        const fetchedQuizzes =
          quizResult.data || [];

        setQuizzes(fetchedQuizzes);

        const quizIds = fetchedQuizzes.map(
          (quiz) => quiz._id,
        );

        if (quizIds.length === 0) {
          setAttemptStatusMap({});
          return;
        }

        const token = sessionToken || getSessionToken();

        const statusResponse = await fetch(
          `${API_BASE}/api/v1/quiz-attempts/status?quizIds=${quizIds.join(
            ",",
          )}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              ...(token
                ? {
                    Authorization: `Bearer ${token}`,
                  }
                : {}),
            },
            credentials: "include",
            cache: "no-store",
          },
        );

        if (!statusResponse.ok) {
          setAttemptStatusMap({});
          return;
        }

        const statusResult: AttemptStatusResponse =
          await statusResponse.json();

        setAttemptStatusMap(
          statusResult.data || {},
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load quizzes",
        );

        setQuizzes([]);
        setAttemptStatusMap({});
      } finally {
        setLoading(false);
      }
    };

    void fetchQuizzes();
  }, [dbCategory, dbSubcategory, isAuthenticated, isSessionLoading]);

  function openModal(quiz: QuizItem) {
    setSelectedQuiz(quiz);
    setAgreed(false);
  }

  function closeModal() {
    setSelectedQuiz(null);
    setAgreed(false);
  }

  function handleStartQuiz() {
    if (!selectedQuiz) {
      return;
    }

    router.push(
      `/user/practice/quiz/${categorySlug}/${topicSlug}/${selectedQuiz._id}/attempt`,
    );
  }

  function handleQuizAction(quiz: QuizItem) {
    const attemptState = getQuizAttemptState(
      quiz._id,
      attemptStatusMap,
    );

    if (!attemptState) {
      if (balance < quizCost) {
        setSelectedQuiz(quiz);
        setShowInsufficientDialog(true);
        return;
      }

      openModal(quiz);
      return;
    }

    if (attemptState.status === "in_progress") {
      router.push(
        `/user/practice/quiz/${categorySlug}/${topicSlug}/${quiz._id}/attempt`,
      );

      return;
    }

    router.push(
      `/user/practice/quiz/${categorySlug}/${topicSlug}/${quiz._id}/review?attemptId=${attemptState.attemptId}`,
    );
  }

  if (isSessionLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-[50vh] w-full items-center justify-center">
        <ToastContainer toasts={toasts} />
        <p className="text-sm text-[var(--clr-text2)]">Redirecting to login...</p>
      </div>
    );
  }

  return (
    <>
      <div className="p-[clamp(16px,4vw,28px)]">
        <div className="mb-8">
          <h1 className="m-0 font-[family-name:var(--font-syne,sans-serif)] text-[clamp(20px,4vw,24px)] font-extrabold text-[var(--text)]">
            {dbSubcategory}
          </h1>

          <p className="mt-1 text-sm text-[var(--muted2)]">
            Select a quiz to attempt
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13px] text-red-400">
            {error}
          </div>
        )}

        <div className="mb-3 hidden grid-cols-[minmax(300px,1fr)_160px_160px_140px] xl:gap-x-4 items-center border-b border-[var(--border)] px-6 pb-3 xl:grid">
          {[
            "TITLE",
            "DURATION",
            "ENTRY FEE",
            "STATUS",
          ].map((heading) => (
            <span
              key={heading}
              className="text-[11px] font-semibold tracking-[0.08em] text-[var(--muted)]"
            >
              {heading}
            </span>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          {loading ? (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm text-[var(--muted2)]">
              Loading quizzes...
            </div>
          ) : quizzes.length === 0 ? (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm text-[var(--muted2)]">
              No quizzes available for this topic yet.
            </div>
          ) : (
            quizzes.map((quiz) => {
              const attemptState =
                getQuizAttemptState(
                  quiz._id,
                  attemptStatusMap,
                );

              const actionLabel =
                getQuizActionLabel(attemptState);

              const actionButtonClass =
                getActionButtonClass(attemptState);

              return (
                <div
                  key={quiz._id}
                  className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4 transition duration-200 hover:border-[var(--orange)]/50 hover:shadow-[0_4px_16px_rgba(241,90,34,0.08)] xl:grid-cols-[minmax(300px,1fr)_160px_160px_140px] xl:items-center xl:px-6 xl:py-5"
                >
                  {/* Title */}
                  <div className="min-w-0 xl:col-start-1">
                    <p className="m-0 truncate text-[15px] font-semibold text-[var(--text)]">
                      {quiz.title}
                    </p>

                    {/* {quiz.description && (
                      <p className="mb-0 mt-1.5 line-clamp-1 text-xs text-[var(--muted2)]">
                        {quiz.description}
                      </p>
                    )}
                      */}
                  </div>

                  {/* Status button on mobile */}
                  <div className="col-start-2 row-start-1 flex items-center justify-end xl:hidden">
                    <button
                      type="button"
                      onClick={() => handleQuizAction(quiz)}
                      className={`min-w-[104px] cursor-pointer whitespace-nowrap rounded-lg px-4 py-2.5 text-[13px] font-semibold transition ${actionButtonClass}`}
                    >
                      {actionLabel}
                    </button>
                  </div>

                  {/* Mobile details */}
                  <div className="col-span-2 grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-4 xl:hidden">
                    <div>
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
                        Duration
                      </p>
                      <p className="m-0 text-[13px] text-[var(--muted2)]">
                        {formatDuration(quiz.duration)}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
                        Entry fee
                      </p>
                      <div className="flex items-center gap-1.5 text-[13px] font-semibold text-orange-400">
                        <Coins className="size-4" strokeWidth={1.8} />
                        <span>{quizCost} Coins</span>
                      </div>
                    </div>
                  </div>

                  {/* Desktop duration */}
                  <p className="m-0 hidden text-[13px] text-[var(--muted2)] xl:col-start-2 xl:block">
                    {formatDuration(quiz.duration)}
                  </p>

                  {/* Desktop entry fee */}
                  <div className="hidden items-center gap-1.5 text-[13px] font-semibold text-orange-400 xl:col-start-3 xl:flex">
                    <Coins className="size-4" strokeWidth={1.8} />
                    <span>{quizCost} Coins</span>
                  </div>

                  {/* Desktop status */}
                  <div className="hidden justify-start xl:col-start-4 xl:flex">
                    <button
                      type="button"
                      onClick={() => handleQuizAction(quiz)}
                      className={`min-w-[104px] cursor-pointer whitespace-nowrap rounded-lg px-4 py-2.5 text-[13px] font-semibold transition ${actionButtonClass}`}
                    >
                      {actionLabel}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {selectedQuiz && (
        <div
          onClick={closeModal}
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 p-4 backdrop-blur-[4px]"
        >
          <div
            onClick={(event) =>
              event.stopPropagation()
            }
            className="flex w-full max-w-[680px] flex-col gap-4 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl transition-all"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--orange)]">
                  Quiz Instructions
                </span>
                <h2 className="mt-1 text-lg sm:text-xl font-bold text-[var(--text)]">
                  {selectedQuiz.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close quiz details"
                className="shrink-0 cursor-pointer border-none bg-transparent px-1 py-0 text-2xl leading-none text-[var(--muted2)] transition hover:text-[var(--text)]"
              >
                ×
              </button>
            </div>

            {/* Quiz Info Stats Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface2,#1e2028)] p-2.5 text-center">
                <span className="block text-[11px] font-medium text-[var(--muted2)]">Duration</span>
                <span className="text-sm font-bold text-[var(--text)]">
                  {formatDuration(selectedQuiz.duration)}
                </span>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface2,#1e2028)] p-2.5 text-center">
                <span className="block text-[11px] font-medium text-[var(--muted2)]">Total Marks</span>
                <span className="text-sm font-bold text-[var(--text)]">
                  {selectedQuiz.totalMarks}
                </span>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface2,#1e2028)] p-2.5 text-center">
                <span className="block text-[11px] font-medium text-[var(--muted2)]">Questions</span>
                <span className="text-sm font-bold text-[var(--text)]">
                  {selectedQuiz.numberOfQuestions || "—"}
                </span>
              </div>

              <div className="rounded-xl border border-orange-500/20 bg-orange-500/10 p-2.5 text-center">
                <span className="block text-[11px] font-medium text-orange-400">Entry Fee</span>
                <div className="flex items-center justify-center gap-1 text-sm font-bold text-orange-400">
                  <Coins className="size-3.5" />
                  <span>{quizCost} Coins</span>
                </div>
              </div>
            </div>

            {/* Optional Instructions */}
            {selectedQuiz.instructions && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface2,#1e2028)] p-3 text-xs leading-relaxed text-[var(--muted2)]">
                {selectedQuiz.instructions}
              </div>
            )}

            {/* Rules */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface2,#1e2028)] p-4">
              <p className="mb-2 mt-0 text-xs font-bold tracking-[0.06em] text-[var(--orange)]">
                QUIZ RULES
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                {RULES.map((rule) => (
                  <div
                    key={rule}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[var(--muted2)]"
                  >
                    <span className="text-[var(--orange)] font-bold text-[12px] leading-tight">•</span>
                    <span>{rule}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Agreement Checkbox */}
            <label
              className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 transition ${
                agreed
                  ? "border-[var(--orange)] bg-[rgba(241,90,34,0.08)]"
                  : "border-[var(--border)] bg-transparent"
              }`}
            >
              <input
                type="checkbox"
                checked={agreed}
                onChange={(event) =>
                  setAgreed(
                    event.target.checked,
                  )
                }
                className="h-4 w-4 shrink-0 cursor-pointer accent-[var(--orange)]"
              />

              <span className="text-xs leading-normal text-[var(--text)]">
                I have read and understood all the rules. I am ready to start the quiz.
              </span>
            </label>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="flex-1 cursor-pointer rounded-xl border border-[var(--border)] bg-transparent py-2.5 text-xs sm:text-sm font-semibold text-[var(--muted2)] transition hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={!agreed}
                onClick={handleStartQuiz}
                className="flex-[2] rounded-xl border py-2.5 text-xs sm:text-sm font-bold transition"
                style={{
                  background: agreed
                    ? "var(--orange)"
                    : "transparent",
                  borderColor: agreed
                    ? "var(--orange)"
                    : "var(--border)",
                  color: agreed
                    ? "#ffffff"
                    : "var(--muted)",
                  cursor: agreed
                    ? "pointer"
                    : "not-allowed",
                  opacity: agreed ? 1 : 0.5,
                }}
              >
                Start Quiz
              </button>
            </div>
          </div>
        </div>
      )}

      <InsufficientCoinsDialog
        isOpen={showInsufficientDialog}
        onClose={() =>
          setShowInsufficientDialog(false)
        }
        requiredCoins={quizCost}
        onRetry={() => {
          setShowInsufficientDialog(false);

          if (selectedQuiz) {
            openModal(selectedQuiz);
          }
        }}
      />
    </>
  );
}
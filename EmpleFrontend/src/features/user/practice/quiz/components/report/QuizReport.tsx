"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock3, ExternalLink, History } from "lucide-react";
import type { QuizAttemptResultData, QuizRankData } from "../../types/quizAttempt.types";
import AnswerReview from "./AnswerReview";
import { Distribution, Hero, Insights, Metrics, RankStatus } from "./Overview";
import TopicAnalysis from "./TopicAnalysis";
import { Panel, Tabs, card, focus, linkButton, muted, strong, type TabDef } from "./parts";

export type ReportTab = "overview" | "topics" | "answers";

type Props = {
  result: QuizAttemptResultData;
  rank: QuizRankData | null;
  rankLoading: boolean;
  rankError: string | null;
  onRefreshRank?: () => void;
  reviewHref: string;
  /** Only for tests and links; the screen opens on the overview. */
  initialTab?: ReportTab;
};

const ID = "quiz-report";

export default function QuizReport({ result, rank, rankLoading, rankError, onRefreshRank, reviewHref, initialTab = "overview" }: Props) {
  const [tab, setTab] = useState<ReportTab>(initialTab);
  // Set when a question reference on the overview was chosen.
  const [openQuestion, setOpenQuestion] = useState<number | null>(null);
  const changeTab = (next: ReportTab) => {
    setOpenQuestion(null);
    setTab(next);
  };
  const reviewQuestion = (number: number) => {
    setOpenQuestion(number);
    setTab("answers");
  };
  const { report } = result;
  const auto = result.status === "auto_submitted";
  const tabs: TabDef<ReportTab>[] = [
    { id: "overview", label: "Overview" },
    { id: "topics", label: "Topic Analysis", badge: report.topics ? report.topics.length : undefined },
    { id: "answers", label: "Answer Review", badge: result.answers.length },
  ];

  return (
    <div className="qr-scope mx-auto flex w-full max-w-7xl flex-col gap-4 px-3 py-4 sm:gap-5 sm:px-6 sm:py-6">
      <header className={card}>
        <Link href="/user/practice/quiz" className={`mb-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg text-sm font-semibold text-[var(--qr-accent)] no-underline hover:underline ${focus}`}>
          <ArrowLeft aria-hidden className="h-4 w-4" /> Back to Quizzes
        </Link>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="m-0 text-xs font-bold tracking-[0.08em] text-[var(--qr-accent)]">PERFORMANCE REPORT</p>
            <h1 className={`m-0 mt-1.5 [overflow-wrap:anywhere] text-2xl font-extrabold leading-tight sm:text-3xl ${strong}`}>{result.quizTitle || "Quiz"}</h1>
            <p className={`m-0 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm ${muted}`}>
              <span className="inline-flex items-center gap-1.5">
                {auto ? <Clock3 aria-hidden className="h-4 w-4" /> : <CheckCircle2 aria-hidden className="h-4 w-4 text-[var(--qr-ok)]" />}
                {auto ? "Completed: submitted automatically when time ran out" : "Completed: submitted"}
              </span>
              {result.submittedAt && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays aria-hidden className="h-4 w-4" />
                  {new Date(result.submittedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </span>
              )}
            </p>
          </div>
          <nav aria-label="Report actions" className="flex flex-col gap-2 sm:flex-row">
            <Link href="/user/dashboard#submissions" className={`${linkButton} border border-[var(--border)] ${strong} hover:border-[var(--orange)]`}>
              <History aria-hidden className="h-4 w-4" /> Previous Reports
            </Link>
            <Link href={reviewHref} className={`${linkButton} bg-[var(--orange)] text-white hover:bg-[var(--orange-hover)]`}>
              Review Answers <ExternalLink aria-hidden className="h-4 w-4" />
            </Link>
          </nav>
        </div>
        {result.contentSource === "current" && (
          <p className="mt-3 rounded-xl border border-[var(--qr-warn-line)] bg-[var(--qr-warn-bg)] px-3 py-2 text-sm text-[var(--qr-warn)]">
            This attempt is older than saved reports. Your marks are as recorded then; question text shown in the review is the
            current version, and some figures are unavailable.
          </p>
        )}
      </header>

      <Tabs tabs={tabs} active={tab} onChange={changeTab} idPrefix={ID} />

      {tab === "overview" && (
        <Panel id="overview" tab="overview" idPrefix={ID}>
          <Hero result={result} />
          <Metrics result={result} rank={rank} rankLoading={rankLoading} rankError={rankError} />
          <RankStatus rank={rank} rankLoading={rankLoading} rankError={rankError} onRefreshRank={onRefreshRank} />
          <Distribution report={report} />
          <Insights answers={result.answers} onOpenQuestion={reviewQuestion} />
        </Panel>
      )}

      {tab === "topics" && (
        <Panel id="topics" tab="topics" idPrefix={ID}>
          <TopicAnalysis topics={report.topics} />
        </Panel>
      )}

      {tab === "answers" && (
        <Panel id="answers" tab="answers" idPrefix={ID}>
          {result.answers.length ? (
            <AnswerReview answers={result.answers} openQuestion={openQuestion} />
          ) : (
            <p className={`${card} text-sm ${muted}`}>No answers were recorded for this attempt.</p>
          )}
          <p className={`m-0 text-xs ${muted}`}>
            The same review is also available as a full page: <Link href={reviewHref} className="font-semibold text-[var(--qr-accent)]">open full-page review</Link>.
          </p>
        </Panel>
      )}
    </div>
  );
}

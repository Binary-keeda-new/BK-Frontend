// Display-only helpers for the report screen. Every figure comes from the server response;
// nothing here judges performance or invents a threshold.
import type {
  PerformanceReport,
  QuizAttemptResultAnswer,
  QuizAttemptResultData,
  QuizRankData,
  TopicStats,
  TopicStatus,
} from "../types/quizAttempt.types";
import { formatMarks, formatPercent } from "./report";

export type AnswerStatus = "correct" | "incorrect" | "unattempted";

/** Same rule the review page always used. */
export const isUnattempted = (answer: Pick<QuizAttemptResultAnswer, "selectedOptions">) =>
  !answer.selectedOptions || answer.selectedOptions.length === 0 || answer.selectedOptions.every((option) => option.trim() === "");

export const answerStatus = (answer: QuizAttemptResultAnswer): AnswerStatus =>
  answer.isCorrect ? "correct" : isUnattempted(answer) ? "unattempted" : "incorrect";

export const countAnswers = (answers: QuizAttemptResultAnswer[]) => {
  const counts = { all: answers.length, correct: 0, incorrect: 0, unattempted: 0 };
  for (const answer of answers) counts[answerStatus(answer)] += 1;
  return counts;
};

export type TopicGroup = { key: string; topic: string | null; path: string; numbers: number[] };

/**
 * The questions with one evaluated status, grouped by topic. Numbers match Answer Review.
 * A question without a topic is grouped under null; no topic is made up for it.
 */
export function groupByTopic(answers: QuizAttemptResultAnswer[], status: AnswerStatus): TopicGroup[] {
  const groups = new Map<string, TopicGroup>();
  answers.forEach((answer, index) => {
    if (answerStatus(answer) !== status) return;
    const name = answer.topic?.trim() ?? "";
    const known = name !== "" && name.toLowerCase() !== "uncategorized";
    const path = known ? [answer.category, answer.subcategory].map((part) => part?.trim()).filter(Boolean).join(" / ") : "";
    const key = known ? `${path}/${name}`.toLowerCase() : "";
    const group = groups.get(key) ?? { key, topic: known ? name : null, path, numbers: [] };
    group.numbers.push(index + 1);
    groups.set(key, group);
  });
  return [...groups.values()].sort((a, b) => Number(a.topic === null) - Number(b.topic === null) || a.numbers[0] - b.numbers[0]);
}

export const marksText = (marks: number) => (marks > 0 ? `+${marks}` : `${marks}`);

/** How much of the ring to fill. A negative score or a missing percentage never fills it. */
export function ringState(percentage: number | null | undefined) {
  if (percentage === null || percentage === undefined || Number.isNaN(percentage)) return { kind: "unavailable" as const, fraction: 0 };
  if (percentage < 0) return { kind: "negative" as const, fraction: 0 };
  return { kind: "ok" as const, fraction: Math.min(100, percentage) / 100 };
}

export const DISTRIBUTION = [
  { key: "correct", label: "Correct" },
  { key: "incorrect", label: "Incorrect" },
  { key: "unattempted", label: "Unattempted" },
] as const;

export function distribution(report: Pick<PerformanceReport, "correct" | "incorrect" | "unattempted">) {
  const total = report.correct + report.incorrect + report.unattempted;
  return {
    total,
    parts: DISTRIBUTION.map((part) => ({
      ...part,
      count: report[part.key],
      percent: total ? Math.round((report[part.key] * 1000) / total) / 10 : 0,
    })),
  };
}

export const STATUS_LABEL: Record<TopicStatus, string> = {
  strength: "Strength",
  weakness: "Area for improvement",
  practice: "Needs practice",
  limited: "Limited evidence",
  uncategorized: "No topic recorded",
};

export const topicsWithStatus = (topics: TopicStats[] | null, status: TopicStatus) =>
  (topics ?? []).filter((topic) => topic.status === status);

export const topicKey = (topic: TopicStats) => `${topic.category}/${topic.subcategory}/${topic.topic}`;

/** A short factual summary assembled only from the response. */
export function summarize(report: PerformanceReport): string {
  if (report.totalQuestions === 0) return "No questions were recorded for this attempt.";
  const parts: string[] = [];
  if (report.attempted === 0) {
    parts.push(`You did not attempt any of the ${report.totalQuestions} questions.`);
  } else {
    parts.push(
      `You attempted ${report.attempted} of ${report.totalQuestions} questions and answered ${report.correct} correctly` +
        (report.accuracy !== null ? ` (${formatPercent(report.accuracy)} accuracy).` : ".")
    );
  }
  parts.push(
    `Your score is ${formatMarks(report.score)}` + (report.maxMarks !== null ? ` out of ${formatMarks(report.maxMarks)}.` : ".")
  );
  if (report.score < 0) parts.push("Marks were deducted for incorrect answers, so the total is below zero.");
  return parts.join(" ");
}

export type CoinNote = { tone: "ok" | "warn" | "neutral"; title: string; text: string };

/** Only coins that reached the wallet are shown as earned. */
export function coinNote(reward: QuizAttemptResultData["reward"]): CoinNote {
  if (reward.status === "pending") {
    return { tone: "warn", title: "Coins pending", text: `${reward.amount} coin(s) not paid yet. Your result is saved.` };
  }
  if (reward.status === "not_recorded") {
    return { tone: "neutral", title: "Coins unavailable", text: "No payment was recorded for this older attempt." };
  }
  if (reward.status === "not_applicable") {
    return { tone: "neutral", title: `${reward.coins} coins earned`, text: "No reward applies to this score." };
  }
  return { tone: "ok", title: `${reward.coins} ${reward.coins === 1 ? "coin" : "coins"} earned`, text: "Added to your wallet." };
}

export type RankView =
  | { kind: "loading" }
  | { kind: "unavailable"; reason: string }
  | { kind: "not_ranked" }
  | { kind: "only"; rank: number; participants: number }
  | { kind: "ranked"; rank: number; participants: number; percentile: number };

export function rankView(rank: QuizRankData | null, loading: boolean, error: string | null): RankView {
  if (loading) return { kind: "loading" };
  if (error || !rank?.available) return { kind: "unavailable", reason: error ? "Could not be loaded" : "Not available for this attempt" };
  if (!rank.eligible || rank.rank == null) return { kind: "not_ranked" };
  if (rank.percentile == null || rank.onlyParticipant) return { kind: "only", rank: rank.rank, participants: rank.totalParticipants ?? 1 };
  return { kind: "ranked", rank: rank.rank, participants: rank.totalParticipants ?? 0, percentile: Math.round(rank.percentile * 10) / 10 };
}

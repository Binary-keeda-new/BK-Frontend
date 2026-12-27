"use client";

import type { TopicStats } from "../../types/quizAttempt.types";
import { formatMarks, formatPercent } from "../../utils/report";
import { topicKey } from "../../utils/reportView";
import { Meter, card, muted, strong, tile } from "./parts";

/** Why the topic list is empty, in plain words. */
export function topicEmptyReason(topics: TopicStats[] | null) {
  if (!topics) return "Topic analysis was not recorded for this attempt.";
  if (!topics.some((topic) => !topic.uncategorized)) return "These questions have no topic recorded, so there is no topic breakdown.";
  return null;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className={`text-[11px] font-semibold uppercase tracking-wide ${muted}`}>{label}</dt>
      <dd className={`m-0 mt-0.5 break-words text-base font-bold ${strong}`}>{value}</dd>
    </div>
  );
}

function TopicCard({ topic }: { topic: TopicStats }) {
  const known = !topic.uncategorized;
  const path = [topic.category, topic.subcategory].filter((part) => part && part.toLowerCase() !== "uncategorized").join(" / ");
  const share = topic.totalQuestions ? (topic.correct * 100) / topic.totalQuestions : 0;
  return (
    <li className={`${tile} transition-colors hover:border-[var(--orange)] motion-reduce:transition-none`}>
      <h3 className={`m-0 break-words text-base font-semibold ${strong}`}>{known ? topic.topic : "Topic not recorded"}</h3>
      {known && path && <p className={`m-0 mt-0.5 break-words text-xs ${muted}`}>{path}</p>}
      <dl className="m-0 mt-3 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        <Stat label="Total questions" value={String(topic.totalQuestions)} />
        <Stat label="Correct" value={String(topic.correct)} />
        <Stat label="Incorrect" value={String(topic.incorrect)} />
        <Stat label="Unattempted" value={String(topic.unattempted)} />
        <Stat label="Accuracy" value={formatPercent(topic.accuracy)} />
        <Stat label="Marks" value={`${formatMarks(topic.marksObtained)} / ${formatMarks(topic.maxMarks)}`} />
      </dl>
      <div className="mt-3">
        <Meter value={share} tone="accent" label={`Correct answers in ${known ? topic.topic : "questions without a topic"}`} />
      </div>
      <p className={`m-0 mt-1 text-xs ${muted}`}>{topic.correct} of {topic.totalQuestions} answered correctly</p>
    </li>
  );
}

export default function TopicAnalysis({ topics }: { topics: TopicStats[] | null }) {
  const reason = topicEmptyReason(topics);
  return (
    <section className={card} aria-labelledby="topic-analysis-title">
      <h2 id="topic-analysis-title" className={`m-0 text-lg font-bold ${strong}`}>Topic-wise performance</h2>
      {reason && <p className={`mt-3 text-sm ${muted}`}>{reason}</p>}
      {topics && topics.length > 0 && (
        <>
          <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-3 p-0 xl:grid-cols-2">
            {topics.map((topic) => <TopicCard key={topicKey(topic)} topic={topic} />)}
          </ul>
        </>
      )}
    </section>
  );
}

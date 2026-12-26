"use client";

import { useId, useState } from "react";
import type { TopicStats, TopicStatus } from "../../types/quizAttempt.types";
import { formatMarks, formatPercent } from "../../utils/report";
import { STATUS_LABEL, topicKey, topicsWithStatus } from "../../utils/reportView";
import { Disclosure, Meter, STATUS_VIEW, StatusBadge, card, muted, strong, tile, toneText } from "./parts";

const ORDER: TopicStatus[] = ["strength", "practice", "weakness", "limited", "uncategorized"];

/** Why the topic list is empty, in plain words. */
export function topicEmptyReason(topics: TopicStats[] | null) {
  if (!topics) return "Topic analysis was not recorded for this attempt.";
  if (!topics.some((topic) => !topic.uncategorized)) return "These questions have no topic recorded, so strengths and weaknesses cannot be judged.";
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
  const id = useId();
  const [open, setOpen] = useState(false);
  const path = [topic.category, topic.subcategory].filter(Boolean).join(" / ");
  const view = STATUS_VIEW[topic.status];
  const noun = topic.totalQuestions === 1 ? "question" : "questions";
  return (
    <li className={`${tile} transition-colors hover:border-[var(--orange)] motion-reduce:transition-none`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className={`m-0 break-words text-base font-semibold ${strong}`}>{topic.uncategorized ? "No topic recorded" : topic.topic}</h3>
          {path && <p className={`m-0 mt-0.5 break-words text-xs ${muted}`}>{path}</p>}
        </div>
        <StatusBadge status={topic.status} />
      </div>
      <dl className="m-0 mt-3 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
        <Stat label="Correct" value={`${topic.correct} / ${topic.totalQuestions}`} />
        <Stat label="Accuracy" value={formatPercent(topic.accuracy)} />
        <Stat label="Mastery" value={formatPercent(topic.mastery)} />
        <Stat label="Marks" value={`${formatMarks(topic.marksObtained)} / ${formatMarks(topic.maxMarks)}`} />
      </dl>
      <div className="mt-3">
        <Meter value={topic.mastery} tone={view.tone} label={`Mastery of ${topic.topic}`} />
      </div>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
        <p className={`m-0 text-xs ${muted}`}>{topic.totalQuestions} {noun} in this topic</p>
        <Disclosure open={open} onToggle={() => setOpen((value) => !value)} controls={id}>
          {open ? "Hide details" : "Details"}
        </Disclosure>
      </div>
      {open && (
        <dl id={id} className="m-0 mt-1 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[var(--border)] pt-3 sm:grid-cols-4">
          <Stat label="Attempted" value={String(topic.attempted)} />
          <Stat label="Correct" value={String(topic.correct)} />
          <Stat label="Incorrect" value={String(topic.incorrect)} />
          <Stat label="Unattempted" value={String(topic.unattempted)} />
        </dl>
      )}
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
          <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0" aria-label="Topics by classification">
            {ORDER.map((status) => {
              const count = topicsWithStatus(topics, status).length;
              return count ? (
                <li key={status} className={`rounded-full border border-[var(--border)] bg-[var(--surface2)] px-3 py-1 text-xs font-semibold ${strong}`}>
                  <span className={toneText(STATUS_VIEW[status].tone)}>{STATUS_LABEL[status]}</span>: {count}
                </li>
              ) : null;
            })}
          </ul>
          <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-3 p-0 xl:grid-cols-2">
            {topics.map((topic) => <TopicCard key={topicKey(topic)} topic={topic} />)}
          </ul>
        </>
      )}
    </section>
  );
}

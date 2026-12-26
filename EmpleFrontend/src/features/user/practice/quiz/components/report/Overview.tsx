import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Coins, Link2, ListChecks, Medal, MessageSquare, Network, Target, TrendingUp, Trophy, type LucideIcon } from "lucide-react";
import type { QuizAttemptResultData, QuizRankData, Recommendation, TopicStats } from "../../types/quizAttempt.types";
import { formatDuration, formatMarks, formatPercent } from "../../utils/report";
import { coinNote, rankView, summarize, topicsWithStatus, topicKey } from "../../utils/reportView";
import { topicEmptyReason } from "./TopicAnalysis";
import { AnswerDonut, ScoreRing, STATUS_VIEW, card, focus, muted, strong, tile, toneChip, toneText, type Tone } from "./parts";

function Metric({ Icon, label, value, note, tone }: { Icon: LucideIcon; label: string; value: string; note?: string; tone?: Tone }) {
  return (
    <div className={`${tile} transition-colors hover:border-[var(--orange)] motion-reduce:transition-none`}>
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--orange-dim)] text-[var(--qr-accent)]">
          <Icon aria-hidden className="h-4 w-4" />
        </span>
        <p className={`m-0 text-xs font-semibold ${muted}`}>{label}</p>
      </div>
      <p className={`m-0 mt-2 break-words font-extrabold leading-tight ${/^[A-Za-z]/.test(value) ? "text-base" : "text-xl sm:text-2xl"} ${tone ? toneText(tone) : strong}`}>{value}</p>
      {note && <p className={`m-0 mt-1 text-[11px] leading-4 ${muted}`}>{note}</p>}
    </div>
  );
}

export function Hero({ result }: { result: QuizAttemptResultData }) {
  const { report, reward } = result;
  const coins = coinNote(reward);
  const negative = report.score < 0;
  return (
    <section className={`${card} grid grid-cols-1 items-center gap-5 md:grid-cols-[auto_minmax(0,1fr)]`} aria-labelledby="hero-title">
      <ScoreRing
        percentage={report.percentage}
        text={report.percentage === null ? "N/A" : formatPercent(report.percentage)}
        caption={report.percentage === null ? "Percentage unavailable" : "Score"}
      />
      <div className="min-w-0">
        <h2 id="hero-title" className={`m-0 text-lg font-bold ${strong}`}>Overall performance</h2>
        <p className={`m-0 mt-1 break-words text-3xl font-extrabold sm:text-4xl ${negative ? toneText("bad") : strong}`}>
          {report.maxMarks === null ? formatMarks(report.score) : `${formatMarks(report.score)} / ${formatMarks(report.maxMarks)}`}
          <span className={`ml-2 text-sm font-semibold ${muted}`}>marks</span>
        </p>
        {negative && <p className={`m-0 mt-1 text-sm font-semibold ${toneText("bad")}`}>Negative score: marks were deducted for incorrect answers.</p>}
        {report.maxMarks === null && <p className={`m-0 mt-1 text-xs ${muted}`}>Maximum marks were not recorded for this attempt.</p>}
        <p className={`m-0 mt-3 text-sm leading-6 [overflow-wrap:anywhere] ${strong}`}>{summarize(report)}</p>
        <p className={`mt-3 inline-flex max-w-full items-start gap-2 rounded-xl border px-3 py-2 text-sm ${toneChip(coins.tone)}`}>
          <Coins aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="min-w-0 break-words"><strong>{coins.title}.</strong> {coins.text}</span>
        </p>
      </div>
    </section>
  );
}

export function Metrics({ result, rank, rankLoading, rankError }: { result: QuizAttemptResultData; rank: QuizRankData | null; rankLoading: boolean; rankError: string | null }) {
  const { report } = result;
  const view = rankView(rank, rankLoading, rankError);
  const rankValue = view.kind === "ranked" || view.kind === "only" ? `#${view.rank}` : view.kind === "loading" ? "Loading..." : view.kind === "not_ranked" ? "Not ranked" : "Unavailable";
  const rankNote =
    view.kind === "ranked" ? `of ${view.participants} participants · live rank, may change`
    : view.kind === "only" ? "Only participant" 
    : view.kind === "unavailable" ? view.reason
    : undefined;
  const percentileValue = view.kind === "ranked" ? String(view.percentile) : view.kind === "only" ? "Only participant" : view.kind === "loading" ? "Loading..." : view.kind === "not_ranked" ? "Not ranked" : "Unavailable";
  return (
    <section aria-label="Performance metrics" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      <Metric Icon={Trophy} label="Score" value={report.maxMarks === null ? formatMarks(report.score) : `${formatMarks(report.score)} / ${formatMarks(report.maxMarks)}`} tone={report.score < 0 ? "bad" : undefined} note={formatPercent(report.percentage) === "N/A" ? undefined : `${formatPercent(report.percentage)} of maximum marks`} />
      <Metric Icon={Medal} label="Rank" value={rankValue} note={rankNote} />
      <Metric Icon={Target} label="Accuracy" value={formatPercent(report.accuracy)} note={`${report.correct} of ${report.attempted} attempted`} />
      <Metric Icon={TrendingUp} label="Percentile" value={percentileValue} note={view.kind === "ranked" ? "Standing among participants, not your marks %" : undefined} />
      <Metric Icon={Clock} label="Time taken" value={formatDuration(report.durationSeconds)} />
      <Metric Icon={ListChecks} label="Attempted" value={`${report.attempted} / ${report.totalQuestions}`} note={`${report.unattempted} unattempted`} />
    </section>
  );
}

export function RankStatus({ rank, rankLoading, rankError, onRefreshRank }: { rank: QuizRankData | null; rankLoading: boolean; rankError: string | null; onRefreshRank?: () => void }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs ${muted}`} role="status">
      {rankError ? (
        <span className="text-[var(--qr-bad)]">Rank could not be loaded: {rankError}</span>
      ) : rank?.available === false ? (
        <span>Rank is not available for attempts made before this report existed.</span>
      ) : rank?.eligible === false ? (
        <span>Test attempts by administrators are not ranked.</span>
      ) : rank ? (
        <span>
          Live rank among students on this version of the quiz; it can change as others submit. As of{" "}
          {new Date(rank.calculatedAt).toLocaleTimeString("en-IN", { timeStyle: "short" })}.
        </span>
      ) : null}
      {onRefreshRank && (
        <button type="button" onClick={onRefreshRank} disabled={rankLoading} className={`min-h-[44px] rounded-lg px-2 font-semibold text-[var(--qr-accent)] disabled:opacity-60 ${focus}`}>
          Refresh rank
        </button>
      )}
    </div>
  );
}

export function Distribution({ report }: { report: QuizAttemptResultData["report"] }) {
  return (
    <section className={card} aria-labelledby="breakdown-title">
      <h2 id="breakdown-title" className={`m-0 mb-4 text-lg font-bold ${strong}`}>Question performance</h2>
      <AnswerDonut correct={report.correct} incorrect={report.incorrect} unattempted={report.unattempted} />
    </section>
  );
}

const GROUPS = [
  { status: "strength", title: "Strengths", empty: "No topic was classified as a strength in this attempt." },
  { status: "weakness", title: "Areas for improvement", empty: "No topic was classified as an area for improvement." },
  { status: "practice", title: "Needs practice", empty: "No topic was classified as needing practice." },
  { status: "limited", title: "Limited evidence", empty: "No topic has too few questions to judge." },
] as const;

export function Insights({ topics }: { topics: TopicStats[] | null }) {
  const reason = topicEmptyReason(topics);
  return (
    <section className={card} aria-labelledby="insights-title">
      <h2 id="insights-title" className={`m-0 text-lg font-bold ${strong}`}>Strengths and weaknesses</h2>
      {reason ? (
        <p className={`mt-3 text-sm ${muted}`}>{reason}</p>
      ) : (
        <>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {GROUPS.map(({ status, title, empty }) => {
              const { tone, Icon } = STATUS_VIEW[status];
              const items = topicsWithStatus(topics, status);
              return (
                <div key={status} className={`min-w-0 rounded-xl border p-3 sm:p-4 ${toneChip(tone)}`}>
                  <h3 className="m-0 flex min-w-0 items-center gap-2 text-sm font-bold">
                    <Icon aria-hidden className="h-4 w-4 shrink-0" /> {title} <span className="font-semibold">({items.length})</span>
                  </h3>
                  {items.length === 0 ? (
                    <p className={`m-0 mt-2 text-sm ${strong}`}>{empty}</p>
                  ) : (
                    <ul className={`m-0 mt-2 list-none space-y-1.5 p-0 text-sm ${strong}`}>
                      {items.map((topic) => (
                        <li key={topicKey(topic)} className="min-w-0 [overflow-wrap:anywhere]">
                          <span className="font-semibold">{topic.topic}</span>
                          <span className={muted}> · {topic.correct}/{topic.totalQuestions} correct</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
          {topicsWithStatus(topics, "limited").length > 0 && (
            <p className={`mt-3 text-xs ${muted}`}>Topics with fewer than three questions are marked &quot;Limited evidence&quot; and not judged.</p>
          )}
        </>
      )}
    </section>
  );
}

type Card = { item: Recommendation; resource: Recommendation["resources"][number] | null };
const RESOURCE_ICON: Record<string, LucideIcon> = { question_bank: BookOpen, visualizer: Network, interview_questions: MessageSquare };

export function Recommendations({ items, topics }: { items: Recommendation[]; topics: TopicStats[] | null }) {
  return (
    <section className={card} aria-labelledby="recommend-title">
      <h2 id="recommend-title" className={`m-0 text-lg font-bold ${strong}`}>Recommended learning content</h2>
      {items.length === 0 ? (
        <p className={`mt-3 text-sm ${muted}`}>
          {topics?.some((topic) => !topic.uncategorized)
            ? "No topic needs revision from this attempt."
            : "Recommendations need topic information, which this attempt does not have. Use the answer review."}
        </p>
      ) : (
        <ul className="m-0 mt-3 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2 xl:grid-cols-3">
          {items.flatMap((item): Card[] =>
            item.resources.length
              ? item.resources.map((resource) => ({ item, resource }))
              : [{ item, resource: null }]
          ).map(({ item, resource }) => {
            const Icon = (resource && RESOURCE_ICON[resource.type]) || Link2;
            const body = (
              <>
                <span className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--orange-dim)] text-[var(--qr-accent)]"><Icon aria-hidden className="h-5 w-5" /></span>
                  <span className="min-w-0">
                    <span className={`block break-words text-sm font-bold ${strong}`}>{resource ? resource.label : item.topic}</span>
                    <span className={`block break-words text-xs ${muted}`}>Topic: {item.topic}</span>
                  </span>
                </span>
                <span className={`mt-3 block break-words text-sm leading-5 ${strong}`}>{item.suggestion}</span>
                {resource && (
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[var(--qr-accent)]">
                    Open <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                  </span>
                )}
              </>
            );
            const key = `${item.category}/${item.subcategory}/${item.topic}/${resource?.href ?? "none"}`;
            return (
              <li key={key} className="flex">
                {resource ? (
                  <Link href={resource.href} className={`${tile} group flex w-full flex-col no-underline transition hover:-translate-y-0.5 hover:border-[var(--orange)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${focus}`}>{body}</Link>
                ) : (
                  <div className={`${tile} flex w-full flex-col`}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

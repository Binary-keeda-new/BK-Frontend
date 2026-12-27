import { AlertTriangle, CheckCircle2, Clock, Coins, ListChecks, Medal, Target, TrendingUp, Trophy, XCircle, type LucideIcon } from "lucide-react";
import type { QuizAttemptResultAnswer, QuizAttemptResultData, QuizRankData } from "../../types/quizAttempt.types";
import { formatDuration, formatMarks, formatPercent } from "../../utils/report";
import { coinNote, groupByTopic, rankView, summarize, type AnswerStatus } from "../../utils/reportView";
import { AnswerDonut, ScoreRing, card, focus, muted, strong, tile, toneChip, toneText, type Tone } from "./parts";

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

const GROUPS: { status: AnswerStatus; title: string; tone: Tone; Icon: LucideIcon; empty: string }[] = [
  { status: "correct", title: "Strengths", tone: "ok", Icon: CheckCircle2, empty: "No correctly answered questions." },
  { status: "incorrect", title: "Areas for Improvement", tone: "bad", Icon: XCircle, empty: "No incorrect answers." },
  { status: "unattempted", title: "Needs Practice", tone: "warn", Icon: AlertTriangle, empty: "All questions attempted." },
];

const questionCount = (count: number) => `${count} ${count === 1 ? "question" : "questions"}`;

/** Built only from each question's evaluated status: no minimum counts, percentages or thresholds. */
export function Insights({ answers, onOpenQuestion }: { answers: QuizAttemptResultAnswer[]; onOpenQuestion: (number: number) => void }) {
  return (
    <section className={card} aria-labelledby="insights-title">
      <h2 id="insights-title" className={`m-0 text-lg font-bold ${strong}`}>Strengths and weaknesses</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {GROUPS.map(({ status, title, tone, Icon, empty }) => {
          const groups = groupByTopic(answers, status);
          const total = groups.reduce((sum, group) => sum + group.numbers.length, 0);
          return (
            <div key={status} className={`min-w-0 rounded-xl border p-3 sm:p-4 ${toneChip(tone)}`}>
              <h3 className="m-0 flex min-w-0 items-center gap-2 text-sm font-bold">
                <Icon aria-hidden className="h-4 w-4 shrink-0" /> {title}
              </h3>
              <p className="m-0 mt-1 text-xs font-semibold">{questionCount(total)}</p>
              {total === 0 ? (
                <p className={`m-0 mt-2 text-sm ${strong}`}>{empty}</p>
              ) : (
                <ul className={`m-0 mt-2 list-none space-y-3 p-0 text-sm ${strong}`}>
                  {groups.map((group) => (
                    <li key={group.key} className="min-w-0 [overflow-wrap:anywhere]">
                      <p className="m-0">
                        <span className="font-semibold">{group.topic ?? "Topic not recorded"}</span>
                        <span className={muted}> · {questionCount(group.numbers.length)}</span>
                      </p>
                      {group.path && <p className={`m-0 text-xs ${muted}`}>{group.path}</p>}
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {group.numbers.map((number) => (
                          <button
                            key={number}
                            type="button"
                            onClick={() => onOpenQuestion(number)}
                            aria-label={`Review question ${number}`}
                            className={`min-h-[36px] min-w-[44px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-xs font-bold ${strong} hover:border-[var(--orange)] ${focus}`}
                          >
                            Q{number}
                          </button>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

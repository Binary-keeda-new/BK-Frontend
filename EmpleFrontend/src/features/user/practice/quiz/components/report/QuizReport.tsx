import Link from "next/link";
import type { QuizAttemptResultData, QuizRankData, TopicStats, TopicStatus } from "../../types/quizAttempt.types";
import { formatDuration, formatMarks, formatPercent } from "../../utils/report";

const card = "rounded-2xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface,#161820)] p-4 sm:p-6";
const tile = "min-w-0 rounded-xl border border-[var(--border,rgba(255,255,255,0.07))] bg-[var(--surface2,#1e2028)] p-3 sm:p-4";
const muted = "text-[var(--muted2,#8a8a9a)]";
const strong = "text-[var(--text,#f0f0f4)]";

const STATUS: Record<TopicStatus, { label: string; text: string; bar: string }> = {
  strength: { label: "Strength", text: "text-emerald-500", bar: "bg-emerald-500" },
  practice: { label: "Needs practice", text: "text-amber-500", bar: "bg-amber-500" },
  weakness: { label: "Weakness", text: "text-red-500", bar: "bg-red-500" },
  limited: { label: "Limited evidence", text: muted, bar: "bg-slate-400" },
  uncategorized: { label: "No topic recorded", text: muted, bar: "bg-slate-400" },
};

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className={tile}>
      <p className={`text-xs ${muted}`}>{label}</p>
      <p className={`mt-1 break-words font-bold ${/^[A-Za-z]/.test(value) ? "text-base" : "text-xl sm:text-2xl"} ${strong}`}>{value}</p>
      {note && <p className={`mt-1 text-[11px] leading-4 ${muted}`}>{note}</p>}
    </div>
  );
}

// Only coins that reached the wallet are shown as earned.
function CoinsStat({ reward }: { reward: QuizAttemptResultData["reward"] }) {
  if (reward.status === "pending") {
    return <Stat label="Coins earned" value="Pending" note={`${reward.amount} coin(s) not paid yet. Your result is saved.`} />;
  }
  if (reward.status === "not_recorded") {
    return <Stat label="Coins earned" value="Unavailable" note="No payment was recorded for this older attempt" />;
  }
  return (
    <Stat
      label="Coins earned"
      value={String(reward.coins)}
      note={reward.status === "not_applicable" ? "No reward applies to this score" : undefined}
    />
  );
}

function RankTiles({ rank, loading, error }: { rank: QuizRankData | null; loading: boolean; error: string | null }) {
  if (loading || error || !rank?.available) {
    const value = loading ? "Loading..." : "Unavailable";
    return (
      <>
        <Stat label="Rank" value={value} />
        <Stat label="Percentile" value={value} />
        <Stat label="Participants" value={value} />
      </>
    );
  }
  const ranked = rank.eligible && rank.rank != null;
  return (
    <>
      <Stat label="Rank" value={ranked ? `#${rank.rank}` : "Not ranked"} />
      <Stat
        label="Percentile"
        value={!ranked ? "Not ranked" : rank.percentile == null ? "Only participant" : String(Math.round(rank.percentile * 10) / 10)}
        note={ranked && rank.percentile != null ? "Standing among participants, not your marks %" : undefined}
      />
      <Stat label="Participants" value={String(rank.totalParticipants ?? 0)} />
    </>
  );
}

function Breakdown({ correct, incorrect, unattempted }: { correct: number; incorrect: number; unattempted: number }) {
  const total = correct + incorrect + unattempted;
  const parts = [
    { label: "Correct", count: correct, color: "bg-emerald-500" },
    { label: "Incorrect", count: incorrect, color: "bg-red-500" },
    { label: "Unattempted", count: unattempted, color: "bg-slate-400" },
  ];
  return (
    <section className={card} aria-labelledby="breakdown-title">
      <h2 id="breakdown-title" className={`text-lg font-bold ${strong}`}>Question performance</h2>
      <div
        className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-[var(--surface2,#1e2028)]"
        role="img"
        aria-label={`${correct} correct, ${incorrect} incorrect, ${unattempted} unattempted out of ${total} questions`}
      >
        {total > 0 && parts.map((part) => (
          <div key={part.label} className={part.color} style={{ width: `${(part.count * 100) / total}%` }} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        {parts.map((part) => (
          <li key={part.label} className={`flex items-center gap-2 text-sm ${strong}`}>
            <span className={`h-3 w-3 rounded-sm ${part.color}`} aria-hidden="true" />
            {part.label}: <strong>{part.count}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TopicRow({ topic }: { topic: TopicStats }) {
  const status = STATUS[topic.status];
  const path = [topic.category, topic.subcategory].filter(Boolean).join(" / ");
  return (
    <li className={tile}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className={`break-words font-semibold ${strong}`}>{topic.topic}</p>
          {path && <p className={`break-words text-xs ${muted}`}>{path}</p>}
        </div>
        <span className={`text-xs font-bold ${status.text}`}>{status.label}</span>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-black/20"
        role="progressbar"
        aria-label={`Mastery of ${topic.topic}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(topic.mastery ?? 0)}
      >
        <div className={`h-full ${status.bar}`} style={{ width: `${topic.mastery ?? 0}%` }} />
      </div>
      <p className={`mt-2 text-xs leading-5 ${muted}`}>
        Mastery {formatPercent(topic.mastery)} · Accuracy {formatPercent(topic.accuracy)} · {topic.totalQuestions}{" "}
        {topic.totalQuestions === 1 ? "question" : "questions"}: {topic.correct} correct, {topic.incorrect} incorrect,{" "}
        {topic.unattempted} unattempted · Marks {formatMarks(topic.marksObtained)} / {formatMarks(topic.maxMarks)}
      </p>
    </li>
  );
}

function Topics({ topics }: { topics: TopicStats[] | null }) {
  const named = (status: TopicStatus) => (topics ?? []).filter((topic) => topic.status === status);
  const hasTopics = (topics ?? []).some((topic) => !topic.uncategorized);

  return (
    <section className={card} aria-labelledby="topics-title">
      <h2 id="topics-title" className={`text-lg font-bold ${strong}`}>Topic-wise performance</h2>
      {!topics ? (
        <p className={`mt-3 text-sm ${muted}`}>Topic analysis was not recorded for this attempt.</p>
      ) : !hasTopics ? (
        <p className={`mt-3 text-sm ${muted}`}>
          These questions have no topic recorded, so strengths and weaknesses cannot be judged.
        </p>
      ) : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {(["strength", "practice", "weakness"] as const).map((status) => (
              <div key={status} className={tile}>
                <h3 className={`text-sm font-bold ${STATUS[status].text}`}>
                  {status === "strength" ? "Strengths" : status === "weakness" ? "Weaknesses" : "Needs practice"}
                </h3>
                <ul className={`mt-2 space-y-1 text-sm ${strong}`}>
                  {named(status).map((topic) => (
                    <li key={`${topic.category}/${topic.subcategory}/${topic.topic}`} className="break-words">{topic.topic}</li>
                  ))}
                  {named(status).length === 0 && <li className={muted}>None</li>}
                </ul>
              </div>
            ))}
          </div>
          {named("limited").length > 0 && (
            <p className={`mt-3 text-xs ${muted}`}>
              Topics with fewer than three questions are marked &quot;Limited evidence&quot; and not judged.
            </p>
          )}
        </>
      )}
      {topics && (
        <ul className="mt-4 space-y-3">
          {topics.map((topic) => (
            <TopicRow key={`${topic.category}/${topic.subcategory}/${topic.topic}`} topic={topic} />
          ))}
        </ul>
      )}
    </section>
  );
}

type Props = {
  result: QuizAttemptResultData;
  rank: QuizRankData | null;
  rankLoading: boolean;
  rankError: string | null;
  onRefreshRank?: () => void;
  reviewHref: string;
};

export default function QuizReport({ result, rank, rankLoading, rankError, onRefreshRank, reviewHref }: Props) {
  const { report, recommendations } = result;
  const button = "rounded-xl px-4 py-2.5 text-center text-sm font-semibold";
  const secondary = `${button} border border-[var(--border,rgba(255,255,255,0.12))] ${strong}`;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-3 py-4 sm:gap-5 sm:px-6 sm:py-6">
      <section className={card}>
        <p className="text-xs font-semibold tracking-[0.08em] text-[var(--orange,#f15a22)]">PERFORMANCE REPORT</p>
        <h1 className={`mt-2 break-words text-2xl font-bold sm:text-3xl ${strong}`}>{result.quizTitle || "Quiz"}</h1>
        <p className={`mt-1 text-sm ${muted}`}>
          {result.status === "auto_submitted" ? "Completed: submitted automatically when time ran out." : "Completed: submitted."}
          {result.submittedAt ? ` ${new Date(result.submittedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}` : ""}
        </p>
        {result.contentSource === "current" && (
          <p className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-500">
            This attempt is older than saved reports. Your marks are as recorded then; question text shown in the review is the
            current version, and some figures are unavailable.
          </p>
        )}

        <div className="mt-4 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 lg:grid-cols-4">
          <Stat
            label="Score"
            value={report.maxMarks === null ? formatMarks(report.score) : `${formatMarks(report.score)} / ${formatMarks(report.maxMarks)}`}
            note={report.maxMarks === null ? "Maximum marks were not recorded" : undefined}
          />
          <Stat label="Percentage" value={formatPercent(report.percentage)} note="Marks obtained of maximum" />
          <Stat label="Accuracy" value={formatPercent(report.accuracy)} note={`${report.correct} of ${report.attempted} attempted`} />
          <Stat label="Time taken" value={formatDuration(report.durationSeconds)} />
          <RankTiles rank={rank} loading={rankLoading} error={rankError} />
          <CoinsStat reward={result.reward} />
        </div>

        <div className={`mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs ${muted}`} role="status">
          {rankError ? (
            <span className="text-red-500">Rank could not be loaded: {rankError}</span>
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
            <button type="button" onClick={onRefreshRank} disabled={rankLoading} className="font-semibold text-[var(--orange,#f15a22)]">
              Refresh rank
            </button>
          )}
        </div>
      </section>

      <Breakdown correct={report.correct} incorrect={report.incorrect} unattempted={report.unattempted} />
      <Topics topics={report.topics} />

      <section className={card} aria-labelledby="recommend-title">
        <h2 id="recommend-title" className={`text-lg font-bold ${strong}`}>Recommended next steps</h2>
        {recommendations.length === 0 ? (
          <p className={`mt-3 text-sm ${muted}`}>
            {report.topics?.some((topic) => !topic.uncategorized)
              ? "No topic needs revision from this attempt."
              : "Recommendations need topic information, which this attempt does not have. Use the answer review."}
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {recommendations.map((item) => (
              <li key={`${item.category}/${item.subcategory}/${item.topic}`} className={tile}>
                <p className={`break-words text-sm font-semibold ${strong}`}>{item.suggestion}</p>
                {item.resources.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {item.resources.map((resource) => (
                      <Link key={resource.href} href={resource.href} className="rounded-lg border border-[var(--orange,#f15a22)] px-3 py-1.5 text-xs font-semibold text-[var(--orange,#f15a22)]">
                        {resource.label}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <nav className="flex flex-col gap-3 pb-4 sm:flex-row sm:flex-wrap" aria-label="Report actions">
        <Link href={reviewHref} className={`${button} bg-[var(--orange,#f15a22)] text-white`}>Review Answers</Link>
        <Link href="/user/dashboard#submissions" className={secondary}>Previous Reports</Link>
        <Link href="/user/practice/quiz" className={secondary}>Back to Quizzes</Link>
      </nav>
    </div>
  );
}

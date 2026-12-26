"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, ChevronDown, Info, MinusCircle, Target, XCircle, type LucideIcon } from "lucide-react";
import type { TopicStatus } from "../../types/quizAttempt.types";
import { STATUS_LABEL, distribution, ringState } from "../../utils/reportView";

export const card = "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5";
export const tile = "min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface2)] p-3 sm:p-4";
export const muted = "text-[var(--qr-muted)]";
export const strong = "text-[var(--text)]";
export const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)]";
export const linkButton = `inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-center text-sm font-semibold no-underline transition ${focus}`;

export type Tone = "ok" | "bad" | "warn" | "neutral";
// Complete class names, so Tailwind can see them.
const TEXT: Record<Tone, string> = { ok: "text-[var(--qr-ok)]", bad: "text-[var(--qr-bad)]", warn: "text-[var(--qr-warn)]", neutral: "text-[var(--qr-neutral)]" };
const CHIP: Record<Tone, string> = {
  ok: "border-[var(--qr-ok-line)] bg-[var(--qr-ok-bg)] text-[var(--qr-ok)]",
  bad: "border-[var(--qr-bad-line)] bg-[var(--qr-bad-bg)] text-[var(--qr-bad)]",
  warn: "border-[var(--qr-warn-line)] bg-[var(--qr-warn-bg)] text-[var(--qr-warn)]",
  neutral: "border-[var(--qr-neutral-line)] bg-[var(--qr-neutral-bg)] text-[var(--qr-neutral)]",
};
const FILL: Record<Tone | "accent", string> = { ok: "bg-[var(--qr-ok)]", bad: "bg-[var(--qr-bad)]", warn: "bg-[var(--qr-warn)]", neutral: "bg-[var(--qr-neutral)]", accent: "bg-[var(--orange)]" };
export const toneText = (tone: Tone) => TEXT[tone];
export const toneChip = (tone: Tone) => CHIP[tone];

/** Each status has its own icon and word, so it never depends on colour alone. */
export const STATUS_VIEW: Record<TopicStatus, { tone: Tone; Icon: LucideIcon }> = {
  strength: { tone: "ok", Icon: CheckCircle2 },
  weakness: { tone: "bad", Icon: XCircle },
  practice: { tone: "warn", Icon: AlertTriangle },
  limited: { tone: "neutral", Icon: Info },
  uncategorized: { tone: "neutral", Icon: MinusCircle },
};

export function StatusBadge({ status }: { status: TopicStatus }) {
  const { tone, Icon } = STATUS_VIEW[status];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold ${toneChip(tone)}`}>
      <Icon aria-hidden className="h-3.5 w-3.5" /> {STATUS_LABEL[status]}
    </span>
  );
}

/** Bar that grows into place once mounted; plain text equivalent sits beside it. */
export function Meter({ value, tone, label }: { value: number | null; tone: Tone | "accent"; label: string }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const clamped = value === null ? 0 : Math.max(0, Math.min(100, value));
  const fill = FILL[tone];
  return (
    <div
      className="h-2 overflow-hidden rounded-full bg-[var(--border)]"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
    >
      <div className={`h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none ${fill}`} style={{ width: shown ? `${clamped}%` : "0%" }} />
    </div>
  );
}

const RING_R = 52;
const RING_C = 2 * Math.PI * RING_R;

/** Circular score indicator. A negative or missing percentage leaves the ring empty. */
export function ScoreRing({ percentage, text, caption }: { percentage: number | null; text: string; caption: string }) {
  const state = ringState(percentage);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const stroke = state.kind === "negative" ? "var(--qr-bad)" : "var(--orange)";
  const offset = RING_C * (1 - (ready ? state.fraction : 0));
  return (
    <div className="relative mx-auto h-36 w-36 shrink-0 sm:h-40 sm:w-40" role="img" aria-label={`${caption}: ${text}`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r={RING_R} fill="none" stroke="var(--border)" strokeWidth="10" />
        <circle
          cx="60" cy="60" r={RING_R} fill="none" stroke={stroke} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={RING_C} strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
        <span className={`break-words text-2xl font-extrabold leading-none sm:text-[26px] ${state.kind === "negative" ? toneText("bad") : strong}`}>{text}</span>
        <span className={`mt-1 text-[11px] font-semibold uppercase tracking-wide ${muted}`}>{caption}</span>
      </div>
    </div>
  );
}

const DONUT_R = 54;
const DONUT_C = 2 * Math.PI * DONUT_R;
const SEGMENT: Record<string, { color: string; Icon: LucideIcon }> = {
  correct: { color: "var(--qr-ok)", Icon: CheckCircle2 },
  incorrect: { color: "var(--qr-bad)", Icon: XCircle },
  unattempted: { color: "var(--qr-neutral)", Icon: MinusCircle },
};

/** Doughnut of correct / incorrect / unattempted, with counts, percentages and a text equivalent. */
export function AnswerDonut({ correct, incorrect, unattempted }: { correct: number; incorrect: number; unattempted: number }) {
  const { total, parts } = distribution({ correct, incorrect, unattempted });
  const [active, setActive] = useState<string | null>(null);
  const current = parts.find((part) => part.key === active);
  let consumed = 0;
  const summary = `${correct} correct, ${incorrect} incorrect, ${unattempted} unattempted out of ${total} questions`;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative h-40 w-40 shrink-0" role="group" aria-label={summary}>
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle cx="70" cy="70" r={DONUT_R} fill="none" stroke="var(--border)" strokeWidth="20" />
          {total > 0 &&
            parts.map((part) => {
              if (!part.count) return null;
              const length = (part.count / total) * DONUT_C;
              const offset = -consumed;
              consumed += length;
              return (
                <circle
                  key={part.key}
                  cx="70" cy="70" r={DONUT_R} fill="none" stroke={SEGMENT[part.key].color}
                  strokeWidth={active === part.key ? 24 : 20}
                  strokeDasharray={`${Math.max(0, length - (parts.filter((p) => p.count).length > 1 ? 1.5 : 0))} ${DONUT_C}`}
                  strokeDashoffset={offset}
                  tabIndex={0}
                  aria-label={`${part.label}: ${part.count} (${part.percent}%)`}
                  className="cursor-pointer outline-none transition-[stroke-width] duration-150 focus-visible:[stroke-width:26] motion-reduce:transition-none"
                  onMouseEnter={() => setActive(part.key)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(part.key)}
                  onBlur={() => setActive(null)}
                >
                  <title>{`${part.label}: ${part.count} (${part.percent}%)`}</title>
                </circle>
              );
            })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`text-2xl font-extrabold ${strong}`}>{current ? current.count : total}</span>
          <span className={`text-[11px] font-semibold uppercase tracking-wide ${muted}`}>{current ? `${current.label} · ${current.percent}%` : total === 1 ? "Question" : "Questions"}</span>
        </div>
      </div>
      <ul className="grid w-full min-w-0 gap-2 sm:max-w-md">
        {parts.map((part) => {
          const { Icon, color } = SEGMENT[part.key];
          return (
            <li key={part.key} className={`flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-3 py-2 text-sm ${strong}`}>
              <span className="flex items-center gap-2">
                <Icon aria-hidden className="h-4 w-4" style={{ color }} /> {part.label}
              </span>
              <span className="font-bold">
                {part.count} <span className={`font-medium ${muted}`}>({part.percent}%)</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export type TabDef<T extends string> = { id: T; label: string; badge?: string | number };

/** Accessible tab list: arrow keys, Home and End move between tabs. */
export function Tabs<T extends string>({ tabs, active, onChange, idPrefix }: { tabs: TabDef<T>[]; active: T; onChange: (id: T) => void; idPrefix: string }) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const onKey = (event: KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next = event.key === "ArrowRight" ? (index === last ? 0 : index + 1) : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1) : event.key === "Home" ? 0 : event.key === "End" ? last : null;
    if (next === null) return;
    event.preventDefault();
    onChange(tabs[next].id);
    refs.current[tabs[next].id]?.focus();
  };
  return (
    <div role="tablist" aria-label="Report sections" className="flex gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1">
      {tabs.map((tab, index) => {
        const selected = tab.id === active;
        return (
          <button
            key={tab.id}
            ref={(node) => { refs.current[tab.id] = node; }}
            role="tab"
            type="button"
            id={`${idPrefix}-tab-${tab.id}`}
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => onKey(event, index)}
            className={`flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[13px] font-semibold leading-tight transition-colors sm:text-sm ${focus} ${
              selected ? "bg-[var(--orange)] text-white" : `${strong} hover:bg-[var(--surface2)]`
            }`}
          >
            <span className="break-words">{tab.label}</span>
            {tab.badge !== undefined && (
              <span className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${selected ? "bg-white/25 text-white" : "bg-[var(--surface2)] text-[var(--qr-muted)]"}`}>{tab.badge}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Panel({ id, tab, idPrefix, children }: { id: string; tab: string; idPrefix: string; children: ReactNode }) {
  return (
    <div role="tabpanel" id={`${idPrefix}-panel-${id}`} aria-labelledby={`${idPrefix}-tab-${tab}`} tabIndex={0} className={`qr-fade flex flex-col gap-4 outline-none ${focus} rounded-2xl`}>
      {children}
    </div>
  );
}

export function Disclosure({ open, onToggle, controls, children, className = "" }: { open: boolean; onToggle: () => void; controls: string; children: ReactNode; className?: string }) {
  return (
    <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={controls} className={`inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--qr-accent)] ${focus} rounded-lg ${className}`}>
      {children}
      <ChevronDown aria-hidden className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
    </button>
  );
}

export { Target };

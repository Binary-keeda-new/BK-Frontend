"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Trophy } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { PLAYBACK_SPEEDS, type PlaybackSpeed } from "@/lib/engine/useExecutionPlayer";

const MILESTONES: Record<number, string> = {
  1: "First operation complete! You're off and running.",
  5: "5 operations done — you're getting the hang of it!",
  10: "10 operations! Nice momentum.",
  25: "25 operations — certified algorithm explorer.",
  50: "50 operations. You clearly love this.",
  100: "100 operations. Absolute legend.",
};

function recordCompletion(): number {
  try {
    const key = "algoverse:completions";
    const current = parseInt(localStorage.getItem(key) ?? "0", 10) || 0;
    const next = current + 1;
    localStorage.setItem(key, String(next));
    return next;
  } catch {
    return 0;
  }
}

interface ExecutionControlsProps {
  isPlaying: boolean;
  stepIndex: number;
  totalSteps: number;
  speed: PlaybackSpeed;
  disabled?: boolean;
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onReset: () => void;
  onSpeedChange: (s: PlaybackSpeed) => void;
}

export function ExecutionControls({
  isPlaying,
  stepIndex,
  totalSteps,
  speed,
  disabled,
  onPlay,
  onPause,
  onNext,
  onPrevious,
  onReset,
  onSpeedChange,
}: ExecutionControlsProps) {
  const noTrace = totalSteps === 0;
  const atStart = stepIndex === 0;
  const atEnd = totalSteps > 0 && stepIndex >= totalSteps - 1;

  const wasAtEnd = useRef(false);
  const [badge, setBadge] = useState<string | null>(null);

  useEffect(() => {
    if (atEnd && !noTrace && !wasAtEnd.current) {
      const total = recordCompletion();
      const message = MILESTONES[total];
      if (message) {
        setBadge(message);
        const t = setTimeout(() => setBadge(null), 4000);
        return () => clearTimeout(t);
      }
    }
    wasAtEnd.current = atEnd && !noTrace;
  }, [atEnd, noTrace]);

  return (
    <div className="relative flex flex-col gap-3 rounded-xl border border-border-subtle bg-bg-panel p-3">
      <AnimatePresence>
        {badge && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className="glow-pulse absolute -top-4 right-3 z-10 flex items-center gap-2 rounded-full bg-gradient-to-r from-accent-yellow to-accent-orange px-3 py-1.5 text-xs font-bold text-bg-base shadow-lg"
            role="status"
          >
            <Trophy size={14} /> {badge}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <IconButton label="Reset" onClick={onReset} disabled={disabled || noTrace}>
            <RotateCcw size={16} />
          </IconButton>
          <IconButton label="Previous Step" onClick={onPrevious} disabled={disabled || noTrace || atStart}>
            <SkipBack size={16} />
          </IconButton>
          {isPlaying ? (
            <IconButton label="Pause" onClick={onPause} primary disabled={disabled || noTrace}>
              <Pause size={16} />
            </IconButton>
          ) : (
            <IconButton label="Play" onClick={onPlay} primary disabled={disabled || noTrace}>
              <Play size={16} />
            </IconButton>
          )}
          <IconButton label="Next Step" onClick={onNext} disabled={disabled || noTrace || atEnd}>
            <SkipForward size={16} />
          </IconButton>
        </div>
        <div className="flex items-center gap-1 text-xs text-text-secondary" role="status">
          Step{" "}
          <span className="font-semibold text-text-primary">{noTrace ? 0 : stepIndex + 1}</span>
          {" / "}
          <span className="font-semibold text-text-primary">{totalSteps}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-text-muted">Speed</span>
        <div className="flex gap-1">
          {PLAYBACK_SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSpeedChange(s)}
              className={clsx(
                "focus-ring rounded-md px-2 py-1 text-xs font-semibold transition-colors",
                speed === s
                  ? "bg-brand text-white"
                  : "bg-bg-surface text-text-secondary hover:bg-bg-surface-raised"
              )}
            >
              {s}×
            </button>
          ))}
        </div>
        {atEnd && !noTrace && (
          <span className="ml-auto rounded-full bg-accent-green/15 px-2.5 py-1 text-xs font-semibold text-accent-green">
            ✓ Complete
          </span>
        )}
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-surface">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand to-accent-red transition-all"
          style={{ width: noTrace ? "0%" : `${((stepIndex + 1) / totalSteps) * 100}%` }}
        />
      </div>
    </div>
  );
}

function IconButton({
  children,
  onClick,
  disabled,
  label,
  primary,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  label: string;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        "focus-ring flex h-9 w-9 items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        primary
          ? "bg-brand text-white hover:bg-brand/80"
          : "bg-bg-surface text-text-secondary hover:bg-bg-surface-raised hover:text-text-primary"
      )}
    >
      {children}
    </button>
  );
}

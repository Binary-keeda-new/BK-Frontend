"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { GroupAnagramsState } from "@/lib/topics/group-anagrams/types";

export function GroupAnagramsVisualizer({ state }: { state: GroupAnagramsState | null }) {
  if (!state || state.words.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a list of words to begin.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {state.words.map((w, i) => (
          <motion.div
            key={i}
            layout
            className={clsx(
              "rounded-lg border-2 px-3 py-2 font-mono text-sm font-bold",
              state.currentIndex === i
                ? "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]"
                : "border-border-subtle bg-bg-surface text-text-primary"
            )}
          >
            {w}
          </motion.div>
        ))}
      </div>
      {state.currentKey && (
        <div className="text-xs text-text-secondary">
          Signature: <strong className="font-mono text-brand">{state.currentKey}</strong>
        </div>
      )}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-text-muted">Groups</div>
        {state.groups.map((g) => (
          <div key={g.key} className="flex flex-wrap items-center gap-2 rounded-lg bg-bg-panel px-3 py-2">
            <span className="rounded-full bg-accent-green/20 px-2 py-0.5 font-mono text-[10px] font-bold text-accent-green">{g.key}</span>
            {g.words.map((w, i) => (
              <span key={i} className="rounded-full bg-bg-surface px-2.5 py-1 text-xs font-mono text-text-primary">
                {w}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

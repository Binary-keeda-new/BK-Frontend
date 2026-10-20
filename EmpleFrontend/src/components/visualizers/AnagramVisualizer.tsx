"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { AnagramState } from "@/lib/topics/check-anagram/types";

export function AnagramVisualizer({ state }: { state: AnagramState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter two words to compare.
      </div>
    );
  }

  function renderWord(word: string, source: "a" | "b") {
    return (
      <div className="flex flex-wrap gap-1.5">
        {word.split("").map((ch, i) => (
          <motion.div
            key={i}
            layout
            className={clsx(
              "flex h-10 w-10 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold uppercase",
              state!.activeChar === ch && state!.activeSource === source
                ? "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]"
                : "border-border-subtle bg-bg-surface text-text-primary"
            )}
          >
            {ch}
          </motion.div>
        ))}
      </div>
    );
  }

  const entries = Object.entries(state.counts).filter(([, c]) => c !== 0 || true);

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1 text-xs font-semibold text-text-muted">Word A</div>
        {renderWord(state.wordA, "a")}
      </div>
      <div>
        <div className="mb-1 text-xs font-semibold text-text-muted">Word B</div>
        {renderWord(state.wordB, "b")}
      </div>
      <div>
        <div className="mb-1 text-xs font-semibold text-text-muted">Letter counts</div>
        <div className="flex flex-wrap gap-2">
          {entries.map(([ch, c]) => (
            <span
              key={ch}
              className={clsx(
                "rounded-full px-2.5 py-1 text-xs font-mono font-bold",
                c === 0 ? "bg-bg-surface text-text-secondary" : c > 0 ? "bg-accent-green/20 text-accent-green" : "bg-accent-red/20 text-accent-red"
              )}
            >
              {ch}: {c}
            </span>
          ))}
        </div>
      </div>
      {state.isAnagram !== null && (
        <div className={clsx("rounded-lg px-3 py-2 text-sm font-semibold", state.isAnagram ? "bg-accent-green/15 text-accent-green" : "bg-accent-red/15 text-accent-red")}>
          {state.isAnagram ? "✓ Anagram" : "✗ Not an anagram"}
        </div>
      )}
    </div>
  );
}

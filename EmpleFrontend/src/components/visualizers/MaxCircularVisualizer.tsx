"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { MaxCircularState } from "@/lib/topics/max-circular-subarray/types";

export function MaxCircularVisualizer({ state }: { state: MaxCircularState | null }) {
  if (!state || state.array.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter an array to begin.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {state.array.map((v, i) => (
          <motion.div
            key={i}
            layout
            className={clsx(
              "flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-base font-bold",
              state.activeIndex === i
                ? "border-brand bg-brand/20 text-text-primary shadow-[0_0_12px_rgba(244,88,31,0.5)]"
                : "border-border-subtle bg-bg-surface text-text-primary"
            )}
          >
            {v}
          </motion.div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 text-xs text-text-secondary sm:grid-cols-4">
        <Stat label="Phase" value={state.phase} />
        <Stat label="Normal max" value={state.normalMax ?? "—"} />
        <Stat label="Min subarray" value={state.minSubarray ?? "—"} />
        <Stat label="Result" value={state.result ?? "—"} accent />
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div className="rounded-lg bg-bg-panel px-3 py-2">
      <div className="text-[10px] uppercase tracking-wide text-text-muted">{label}</div>
      <div className={clsx("font-mono text-sm font-bold", accent ? "text-brand" : "text-text-primary")}>{value}</div>
    </div>
  );
}

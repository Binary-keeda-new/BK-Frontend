"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { RottenOrangesState } from "@/lib/topics/rotten-oranges/types";

export function RottenOrangesVisualizer({ state }: { state: RottenOrangesState | null }) {
  if (!state || state.grid.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        No grid to show yet.
      </div>
    );
  }

  const isJustRotted = (r: number, c: number) => state.justRotted.some(([jr, jc]) => jr === r && jc === c);
  const isCurrent = (r: number, c: number) => state.currentCell?.[0] === r && state.currentCell?.[1] === c;
  const isChecking = (r: number, c: number) => state.checkingCell?.[0] === r && state.checkingCell?.[1] === c;

  return (
    <div className="space-y-4">
      <div className="inline-block rounded-xl border border-border-subtle bg-bg-panel p-3">
        {state.grid.map((row, r) => (
          <div key={r} className="flex gap-1.5">
            {row.map((cell, c) => {
              const justRotted = isJustRotted(r, c);
              const current = isCurrent(r, c);
              const checking = isChecking(r, c);
              return (
                <motion.div
                  key={c}
                  layout
                  className={clsx(
                    "relative my-0.5 flex h-10 w-10 items-center justify-center rounded-md border-2 text-base transition-shadow sm:h-11 sm:w-11",
                    cell === "empty" && "border-border-subtle/40 bg-transparent",
                    cell === "fresh" && "border-accent-green bg-accent-green/20",
                    cell === "rotten" && !justRotted && "border-accent-red bg-accent-red/20",
                    cell === "rotten" && justRotted && "border-accent-red bg-accent-red/40 shadow-[0_0_12px_rgba(239,68,68,0.6)]",
                    current && "ring-2 ring-brand ring-offset-2 ring-offset-bg-panel",
                    checking && state.checkPass === true && "!border-dashed !border-4 !border-accent-green",
                    checking && state.checkPass === false && "!border-dashed !border-4 !border-accent-red/70 opacity-70"
                  )}
                >
                  {cell === "fresh" && "🟢"}
                  {cell === "rotten" && "🔴"}
                  {current && (
                    <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-brand px-1 text-[8px] font-bold text-white">
                      dequeued
                    </span>
                  )}
                  {checking && (
                    <span
                      className={clsx(
                        "absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded px-1 text-[8px] font-bold text-white",
                        state.checkPass ? "bg-accent-green" : "bg-accent-red/80"
                      )}
                    >
                      {state.checkPass ? "rot!" : "skip"}
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          Minute: <strong className="text-text-primary">{state.minute}</strong>
        </span>
        <span>
          Fresh remaining: <strong className="text-text-primary">{state.freshRemaining}</strong>
        </span>
        {state.result !== null && (
          <span className={state.result === -1 ? "font-semibold text-accent-red" : "font-semibold text-accent-green"}>
            {state.result === -1 ? "Unreachable fresh oranges remain" : `Done in ${state.result} minute(s)`}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-3 text-[11px] text-text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-accent-green bg-accent-green/20" /> Fresh
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-accent-red bg-accent-red/20" /> Rotten
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-border-subtle/40" /> Empty
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded ring-2 ring-brand" /> Dequeued this iteration
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-4 border-dashed border-accent-green" /> Neighbor check passes
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-4 border-dashed border-accent-red/70" /> Neighbor check fails
        </span>
      </div>
    </div>
  );
}

"use client";

import clsx from "clsx";
import type { AllocatePagesState } from "@/lib/topics/allocate-min-pages/types";

export function AllocatePagesVisualizer({ state }: { state: AllocatePagesState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter book page counts and a student count to begin.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1 text-xs font-semibold text-text-muted">Books (pages)</div>
        <div className="flex flex-wrap gap-2">
          {state.pages.map((p, i) => (
            <div
              key={i}
              className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-border-subtle bg-bg-surface font-mono text-sm font-bold text-text-primary"
            >
              {p}
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-1 text-xs font-semibold text-text-muted">Binary search on the answer (max pages per student)</div>
        <div className="relative h-10 rounded-lg border border-border-subtle bg-bg-panel">
          <div className="flex h-full items-center justify-between px-3 text-xs font-mono text-text-secondary">
            <span>low = {state.low}</span>
            {state.mid !== null && <span className="font-bold text-brand">mid = {state.mid}</span>}
            <span>high = {state.high}</span>
          </div>
        </div>
      </div>

      {state.feasible !== null && (
        <div
          className={clsx(
            "rounded-lg px-3 py-2 text-sm font-semibold",
            state.feasible ? "bg-accent-green/15 text-accent-green" : "bg-accent-red/15 text-accent-red"
          )}
        >
          {state.feasible ? "Feasible with this cap" : "Not feasible with this cap"}
        </div>
      )}

      {state.answer !== null && (
        <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
          Minimum possible maximum = <strong className="font-mono text-accent-green">{state.answer}</strong> pages
        </div>
      )}
    </div>
  );
}

"use client";

import clsx from "clsx";
import { BitRow } from "./BitRow";
import type { SubsetsBitwiseState } from "@/lib/topics/subsets-bitwise/types";

export function SubsetsBitwiseVisualizer({ state }: { state: SubsetsBitwiseState | null }) {
  if (!state || state.array.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a small array (1-5 elements) to begin.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {state.array.map((v, i) => (
          <div
            key={i}
            className={clsx(
              "flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold text-text-primary",
              state.selectedIndices.includes(i)
                ? "border-accent-green bg-accent-green/25 shadow-[0_0_10px_rgba(34,197,94,0.5)]"
                : "border-border-subtle bg-bg-surface"
            )}
          >
            {v}
          </div>
        ))}
      </div>

      {state.mask !== null && (
        <div>
          <div className="mb-1.5 text-xs font-semibold text-text-muted">Mask = {state.mask}</div>
          <BitRow value={state.mask} bits={state.array.length} highlight={state.selectedIndices} highlightKind="new" />
        </div>
      )}

      <div>
        <div className="mb-1.5 text-xs font-semibold text-text-muted">Subsets found so far ({state.subsets.length})</div>
        <div className="flex flex-wrap gap-2">
          {state.subsets.map((s, i) => (
            <span key={i} className="rounded-full bg-bg-panel px-3 py-1 font-mono text-xs text-text-secondary">
              {"{"}
              {s.join(", ")}
              {"}"}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

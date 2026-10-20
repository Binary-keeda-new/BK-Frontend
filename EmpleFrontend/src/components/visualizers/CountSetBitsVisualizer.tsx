"use client";

import { BitRow } from "./BitRow";
import type { CountSetBitsState } from "@/lib/topics/count-set-bits/types";

export function CountSetBitsVisualizer({ state }: { state: CountSetBitsState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a number (0-255) to begin.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-xs text-text-secondary">
        {state.mode === "naive" ? "Original value" : `Current n (started at ${state.original})`}:{" "}
        <strong className="font-mono text-text-primary">{state.displayValue}</strong>
      </div>
      <BitRow value={state.displayValue} bits={state.bits} highlight={state.highlightPositions} highlightKind="active" />
      <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
        Set bits counted so far: <strong className="font-mono text-brand">{state.count}</strong>
      </div>
    </div>
  );
}

"use client";

import { BitRow } from "./BitRow";
import type { KthBitState } from "@/lib/topics/kth-bit-check/types";

export function KthBitVisualizer({ state }: { state: KthBitState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a number and a bit position to begin.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="mb-1.5 text-xs font-semibold text-text-muted">n = {state.value}, checking bit {state.k}</div>
      <BitRow value={state.value} bits={state.bits} highlight={[state.k]} highlightKind={state.isSet === true ? "new" : state.isSet === false ? "removed" : "active"} />
      {state.isSet !== null && (
        <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
          Bit {state.k} is{" "}
          <strong className={state.isSet ? "text-accent-green" : "text-accent-red"}>{state.isSet ? "SET (1)" : "NOT SET (0)"}</strong>
        </div>
      )}
    </div>
  );
}

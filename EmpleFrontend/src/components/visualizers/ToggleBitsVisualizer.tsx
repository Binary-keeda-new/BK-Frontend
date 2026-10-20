"use client";

import { BitRow } from "./BitRow";
import type { ToggleBitsState } from "@/lib/topics/toggle-bits-range/types";

function rangePositions(l: number, r: number): number[] {
  const out: number[] = [];
  for (let i = l; i <= r; i++) out.push(i);
  return out;
}

export function ToggleBitsVisualizer({ state }: { state: ToggleBitsState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a number and a bit range to begin.
      </div>
    );
  }

  const range = rangePositions(state.l, state.r);

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1.5 text-xs font-semibold text-text-muted">Original n = {state.original}</div>
        <BitRow value={state.original} bits={state.bits} highlight={range} highlightKind="compare" />
      </div>

      {state.mask !== null && (
        <div>
          <div className="mb-1.5 text-xs font-semibold text-text-muted">Mask = {state.mask}</div>
          <BitRow value={state.mask} bits={state.bits} highlight={range} highlightKind="active" />
        </div>
      )}

      {state.result !== null && (
        <div>
          <div className="mb-1.5 text-xs font-semibold text-text-muted">Result = {state.result}</div>
          <BitRow value={state.result} bits={state.bits} highlight={range} highlightKind="new" />
        </div>
      )}
    </div>
  );
}

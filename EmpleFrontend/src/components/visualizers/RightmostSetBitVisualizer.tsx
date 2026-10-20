"use client";

import { BitRow } from "./BitRow";
import type { RightmostSetBitState } from "@/lib/topics/rightmost-set-bit/types";

function resultBitPosition(result: number): number[] {
  if (result === 0) return [];
  return [Math.round(Math.log2(result))];
}

export function RightmostSetBitVisualizer({ state }: { state: RightmostSetBitState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a number (0-255) to begin.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1.5 text-xs font-semibold text-text-muted">n = {state.value}</div>
        <BitRow value={state.value} bits={state.bits} highlight={resultBitPosition(state.result)} highlightKind="compare" />
      </div>

      {state.stage !== "original" && (
        <div>
          <div className="mb-1.5 text-xs font-semibold text-text-muted">-n (8-bit two&apos;s complement) = {state.negated}</div>
          <BitRow value={state.negated} bits={state.bits} highlight={resultBitPosition(state.result)} highlightKind="compare" />
        </div>
      )}

      {state.stage === "result" && (
        <div>
          <div className="mb-1.5 text-xs font-semibold text-text-muted">n &amp; (-n) = {state.result}</div>
          <BitRow value={state.result} bits={state.bits} highlight={resultBitPosition(state.result)} highlightKind="new" />
        </div>
      )}
    </div>
  );
}

"use client";

import clsx from "clsx";
import type { ConversionState } from "@/lib/topics/decimal-binary-conversion/types";

export function NumberBaseVisualizer({ state }: { state: ConversionState | null }) {
  if (!state) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a value to convert.
      </div>
    );
  }

  const binaryChars = state.binaryValue.split("");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-6">
        <div>
          <div className="mb-1 text-xs font-semibold text-text-muted">Decimal</div>
          <div className="font-mono text-3xl font-bold text-text-primary">{state.decimalValue}</div>
        </div>
        <div>
          <div className="mb-1 text-xs font-semibold text-text-muted">Binary</div>
          <div className="flex gap-1.5">
            {binaryChars.length === 0 && <span className="text-text-muted">{"—"}</span>}
            {binaryChars.map((c, i) => {
              const position = binaryChars.length - 1 - i;
              const highlighted = state.highlightPosition === position;
              return (
                <div
                  key={i}
                  className={clsx(
                    "flex h-10 w-10 items-center justify-center rounded-lg border-2 font-mono text-base font-bold text-text-primary",
                    highlighted
                      ? "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                      : "border-border-subtle bg-bg-surface"
                  )}
                >
                  {c}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {state.detail && (
        <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
          {state.detail.quotient !== undefined && (
            <span>
              Quotient: <strong className="font-mono text-brand">{state.detail.quotient}</strong>, Remainder:{" "}
              <strong className="font-mono text-brand">{state.detail.remainder}</strong>
            </span>
          )}
          {state.detail.term !== undefined && (
            <span>
              Position {state.detail.position}: {state.detail.bitValue} {"×"} 2^{state.detail.position} ={" "}
              <strong className="font-mono text-brand">{state.detail.term}</strong>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import clsx from "clsx";

const STYLES: Record<string, string> = {
  active: "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_10px_rgba(34,211,238,0.5)]",
  new: "border-accent-green bg-accent-green/25 shadow-[0_0_10px_rgba(34,197,94,0.5)]",
  removed: "border-accent-red bg-accent-red/20",
  compare: "border-accent-purple bg-accent-purple/20",
  none: "border-border-subtle bg-bg-surface",
};

interface BitRowProps {
  value: number;
  bits?: number;
  /** bit positions (0 = LSB) to highlight */
  highlight?: number[];
  highlightKind?: keyof typeof STYLES;
}

/** Renders a number as a row of individual bit boxes, MSB first, each
 * labeled with its bit position (0 = LSB) underneath. Shared by every
 * Bit Manipulation topic so the visual language stays consistent. */
export function BitRow({ value, bits = 8, highlight = [], highlightKind = "active" }: BitRowProps) {
  const positions = Array.from({ length: bits }, (_, i) => bits - 1 - i);
  return (
    <div className="flex flex-wrap gap-1.5">
      {positions.map((pos) => {
        const bit = (value >> pos) & 1;
        const hl = highlight.includes(pos);
        return (
          <div key={pos} className="flex flex-col items-center gap-1">
            <div
              className={clsx(
                "flex h-9 w-9 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold text-text-primary",
                hl ? STYLES[highlightKind] : STYLES.none
              )}
            >
              {bit}
            </div>
            <span className="text-[9px] text-text-muted">{pos}</span>
          </div>
        );
      })}
    </div>
  );
}

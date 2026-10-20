"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import clsx from "clsx";

export interface MemoryCell {
  id: string;
  label: string;
  address?: string;
  value: string | number;
  highlightKind: "none" | "active" | "modified" | "linked" | "dereference-read" | "dereference-write";
}

const KIND_STYLES: Record<MemoryCell["highlightKind"], string> = {
  none: "border-border-subtle bg-bg-surface",
  active: "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]",
  modified: "border-accent-orange bg-accent-orange/20 shadow-[0_0_12px_rgba(249,115,22,0.5)]",
  linked: "border-accent-purple bg-accent-purple/20 shadow-[0_0_12px_rgba(168,85,247,0.5)]",
  "dereference-read": "border-accent-green bg-accent-green/20 shadow-[0_0_12px_rgba(34,197,94,0.5)]",
  "dereference-write": "border-accent-orange bg-accent-orange/20 shadow-[0_0_12px_rgba(249,115,22,0.5)]",
};

interface MemoryVisualizerProps {
  cells: MemoryCell[];
  /** index i true means draw an active connector arrow from cells[i] to cells[i+1] */
  arrows?: boolean[];
}

/** A row of "memory cell" boxes (name, address, value) connected by arrows —
 * shared by the Call-by-Value/Reference and Pointers Basics topics. */
export function MemoryVisualizer({ cells, arrows = [] }: MemoryVisualizerProps) {
  if (cells.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Run an operation to see memory.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border-subtle bg-bg-panel p-4">
      {cells.map((cell, i) => (
        <div key={cell.id} className="flex items-center gap-3">
          <motion.div
            layout
            className={clsx(
              "flex min-w-[6rem] flex-col items-center gap-1 rounded-lg border-2 px-4 py-3",
              KIND_STYLES[cell.highlightKind]
            )}
          >
            <span className="text-[10px] font-bold uppercase tracking-wide text-text-muted">{cell.label}</span>
            <span className="font-mono text-lg font-bold text-text-primary">{cell.value}</span>
            {cell.address && <span className="text-[10px] font-mono text-text-muted">{cell.address}</span>}
          </motion.div>
          {i < cells.length - 1 && (
            <ArrowRight
              size={20}
              className={arrows[i] ? "text-accent-purple" : "text-border-subtle"}
              strokeWidth={arrows[i] ? 2.5 : 1.5}
            />
          )}
        </div>
      ))}
    </div>
  );
}

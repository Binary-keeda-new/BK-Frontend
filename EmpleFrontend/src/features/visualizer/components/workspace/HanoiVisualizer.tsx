"use client";

import { motion } from "framer-motion";
import { CircleDot } from "lucide-react";
import type { PegsState } from "@/features/visualizer/lib/content-types";
import { cn } from "@/features/visualizer/lib/utils";

const DISK_COLORS = [
  "", // unused, disks are 1-indexed
  "bg-accent border-accent-strong",
  "bg-sky-500 border-sky-400",
  "bg-emerald-500 border-emerald-400",
  "bg-fuchsia-500 border-fuchsia-400",
  "bg-amber-500 border-amber-400",
];

const PEG_ORDER = ["A", "B", "C"];
const DISK_H = 18;
const DISK_GAP = 3;
const BASE_W = 160;
const MAX_DISK_W = 128;

function Peg({ label, disks, maxDisk, isActive, liftedDisk }: { label: string; disks: number[]; maxDisk: number; isActive: boolean; liftedDisk?: number }) {
  const towerHeight = maxDisk * (DISK_H + DISK_GAP) + 10;
  return (
    <div className="flex flex-col items-center">
      <div
        className={cn(
          "relative flex flex-col-reverse items-center justify-start rounded-b-md border-x border-b bg-surface-2/40",
          isActive ? "border-accent/60" : "border-border-soft"
        )}
        style={{ width: BASE_W, height: towerHeight }}
      >
        {/* the rod */}
        <div className={cn("absolute bottom-0 left-1/2 w-1.5 -translate-x-1/2 rounded-t", isActive ? "bg-accent/70" : "bg-border-soft")} style={{ height: towerHeight - 6 }} />
        {disks.map((size, i) => (
          <motion.div
            key={size}
            layout
            layoutId={`disk-${size}`}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className={cn("z-10 rounded border-2 font-mono text-[10px] font-bold text-[#1a0a05] shadow-sm", DISK_COLORS[size] ?? "bg-text border-border")}
            style={{
              width: 24 + (size / maxDisk) * (MAX_DISK_W - 24),
              height: DISK_H,
              marginBottom: i === 0 ? 0 : DISK_GAP,
            }}
          >
            <span className="flex h-full w-full items-center justify-center">{size}</span>
          </motion.div>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-1.5">
        <span className={cn("rounded-md border px-2.5 py-1 font-mono text-xs font-bold", isActive ? "border-accent bg-accent-soft text-accent" : "border-border-soft bg-surface-2 text-text-muted")}>
          {label}
        </span>
        {liftedDisk !== undefined && (
          <span className="flex items-center gap-1 rounded bg-accent px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#1a0a05]">
            <CircleDot size={10} />
            disk {liftedDisk}
          </span>
        )}
      </div>
    </div>
  );
}

export function HanoiVisualizer({ state }: { state?: PegsState | null }) {
  if (!state) {
    return (
      <div className="flex min-h-[200px] items-center justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
        <p className="text-xs text-text-dim">no active puzzle state</p>
      </div>
    );
  }

  const allDisks = Object.values(state.pegs).flat();
  const maxDisk = Math.max(3, ...allDisks, state.movingDisk ?? 0);
  const activePegs = state.activePegs ?? [];
  const fromPeg = activePegs[0];

  return (
    <div className="mb-3 text-sm font-semibold text-text">
      <div className="mb-3 flex items-center gap-2">
        <CircleDot size={15} className="text-accent" />
        Tower of Hanoi
      </div>
      <div className="flex min-h-[200px] items-end justify-center gap-10 overflow-x-auto rounded-lg border border-dashed border-border-soft bg-bg p-6">
        {PEG_ORDER.map((label) => (
          <Peg
            key={label}
            label={label}
            disks={state.pegs[label] ?? []}
            maxDisk={maxDisk}
            isActive={activePegs.includes(label)}
            liftedDisk={label === fromPeg ? state.movingDisk : undefined}
          />
        ))}
      </div>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { JobSequencingState } from "@/lib/topics/job-sequencing/types";

export function JobSequencingVisualizer({ state }: { state: JobSequencingState | null }) {
  if (!state || state.sortedJobs.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter jobs and run the scheduler.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1.5 text-xs font-semibold text-text-muted">Jobs, sorted by profit (highest first)</div>
        <div className="flex flex-wrap gap-2">
          {state.sortedJobs.map((job, i) => {
            const isCurrent = state.currentJobIndex === i;
            const isScheduled = state.scheduled.includes(job.id);
            return (
              <motion.div
                key={job.id}
                layout
                className={clsx(
                  "rounded-lg border-2 px-3 py-2 font-mono text-xs font-bold",
                  isCurrent
                    ? "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]"
                    : isScheduled
                    ? "border-accent-green bg-accent-green/20 text-text-primary"
                    : "border-border-subtle bg-bg-surface text-text-secondary"
                )}
              >
                {job.id}: profit {job.profit}, deadline {job.deadline}
              </motion.div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-1.5 text-xs font-semibold text-text-muted">Time slots</div>
        <div className="flex flex-wrap gap-2">
          {state.slots.map((occupant, i) => {
            const isScanning = state.scanSlot === i;
            return (
              <div key={i} className="flex flex-col items-center gap-1">
                <div
                  className={clsx(
                    "flex h-12 w-12 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold",
                    occupant
                      ? "border-accent-green bg-accent-green/20 text-text-primary"
                      : isScanning
                      ? "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]"
                      : "border-dashed border-border-subtle/60 text-text-muted"
                  )}
                >
                  {occupant ?? ""}
                </div>
                <span className="text-[10px] font-semibold text-text-muted">{i + 1}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="text-xs text-text-secondary">
        Total profit: <strong className="font-mono text-brand">{state.totalProfit}</strong>
      </div>
    </div>
  );
}

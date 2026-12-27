"use client";

import { motion } from "framer-motion";
import { Rows3 } from "lucide-react";
import type { ArrayState } from "@/features/visualizer/lib/content-types";
import { cn } from "@/features/visualizer/lib/utils";

export function ArrayVisualizer({
  array,
  label = "Array",
  orientation = "horizontal",
}: {
  array?: ArrayState | null;
  label?: string;
  orientation?: "horizontal" | "vertical";
}) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-text">
        <Rows3 size={15} className="text-accent" />
        {label}
        {array?.counter && (
          <span className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-surface-2 px-2.5 py-0.5 text-xs font-normal text-text-muted">
            {array.counter.label}
            <motion.span
              key={String(array.counter.value)}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="font-mono text-sm font-bold text-accent"
            >
              {array.counter.value}
            </motion.span>
          </span>
        )}
        {array?.counters?.map((c) => (
          <span key={c.label} className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-surface-2 px-2.5 py-0.5 text-xs font-normal text-text-muted">
            {c.label}
            <motion.span
              key={String(c.value)}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="font-mono text-sm font-bold text-accent"
            >
              {c.value}
            </motion.span>
          </span>
        ))}
      </div>

      <div className={cn("flex min-h-[112px] overflow-x-auto rounded-lg border border-dashed border-border-soft bg-bg p-4", orientation === "vertical" ? "items-start justify-center" : "items-center justify-center")}>
        {array && orientation === "vertical" ? (
          <div className="flex flex-col gap-2">
            {array.secondary && (
              <div className="flex items-center gap-3 px-1 text-[11px] uppercase tracking-wide text-text-dim">
                <span className="w-6 text-right">#</span>
                <span className="w-16">Key</span>
                <span className="w-16">Value</span>
              </div>
            )}
            {(/stack/i.test(label) ? array.values.map((_, i) => i).reverse() : array.values.map((_, i) => i)).map((i) => {
              const value = array.values[i];
              const isActive = array.active?.includes(i);
              const isDone = array.done?.includes(i);
              const isMarked = array.marked?.includes(i);
              const pointersHere = array.pointers?.filter((p) => p.index === i) ?? [];
              const rowClasses = cn(
                "flex h-9 items-center rounded-lg border-2 px-3 font-mono text-sm font-semibold",
                isActive
                  ? "border-accent bg-accent-soft text-text"
                  : isDone
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : "border-border-soft bg-surface-2 text-text-muted",
                isMarked && "ring-2 ring-fuchsia-400 ring-offset-2 ring-offset-bg"
              );
              return (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-6 text-right font-mono text-[11px] text-text-dim">{i}</span>
                  {array.secondary ? (
                    <motion.div layout initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} className={cn(rowClasses, "w-36 justify-between gap-2")}>
                      <span className="w-14 text-left">{value}</span>
                      <span className="w-14 text-left text-[11px] opacity-80">{array.secondary[i] === null || array.secondary[i] === undefined ? "·" : array.secondary[i]}</span>
                    </motion.div>
                  ) : (
                    <motion.div layout initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} className={cn(rowClasses, "w-20 justify-center")}>
                      {value}
                    </motion.div>
                  )}
                  {pointersHere.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1">
                      {pointersHere.map((p) => (
                        <span key={p.label} className="rounded bg-accent px-1 font-mono text-[10px] font-bold leading-tight text-[#1a0a05]">
                          {p.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : array ? (
          <div className="flex gap-1">
            {array.values.map((value, i) => {
              const isActive = array.active?.includes(i);
              const isDone = array.done?.includes(i);
              const isMarked = array.marked?.includes(i);
              const pointersHere = array.pointers?.filter((p) => p.index === i) ?? [];

              return (
                <div key={i} className="flex shrink-0 flex-col items-center gap-1">
                  <span className="font-mono text-[10px] text-text-dim">{i}</span>
                  {array.secondary ? (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                      className={cn(
                        "flex w-14 flex-col overflow-hidden rounded-lg border-2 font-mono text-[11px] font-semibold",
                        isActive
                          ? "border-accent bg-accent-soft text-text"
                          : isDone
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                            : "border-border-soft bg-surface-2 text-text-muted",
                        isMarked && "ring-2 ring-fuchsia-400 ring-offset-2 ring-offset-bg"
                      )}
                    >
                      <div className="flex h-5 items-center justify-center border-b border-current/20">{value}</div>
                      <div className="flex h-5 items-center justify-center text-[10px] opacity-80">
                        {array.secondary[i] === null || array.secondary[i] === undefined ? "·" : array.secondary[i]}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-lg border-2 font-mono text-xs font-semibold",
                        isActive
                          ? "border-accent bg-accent-soft text-text"
                          : isDone
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                            : "border-border-soft bg-surface-2 text-text-muted",
                        isMarked && "ring-2 ring-fuchsia-400 ring-offset-2 ring-offset-bg"
                      )}
                    >
                      {value}
                    </motion.div>
                  )}
                  <div className="flex h-4 flex-wrap items-center justify-center gap-1">
                    {pointersHere.map((p) => (
                      <span
                        key={p.label}
                        className="rounded bg-accent px-1 font-mono text-[10px] font-bold leading-tight text-[#1a0a05]"
                      >
                        {p.label}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-text-dim">no active {label.toLowerCase()}</p>
        )}
      </div>
    </div>
  );
}

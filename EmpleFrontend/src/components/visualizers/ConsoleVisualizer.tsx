"use client";

import { motion, AnimatePresence } from "framer-motion";

interface ConsoleVisualizerProps {
  lines: string[];
  title?: string;
}

/** A terminal-style output panel shared by the "Basics" topics that produce
 * console output (Hello World, Program Flow, Loops, Branching, ...). */
export function ConsoleVisualizer({ lines, title = "Output" }: ConsoleVisualizerProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border-subtle">
      <div className="flex items-center gap-1.5 border-b border-border-subtle bg-bg-surface px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-accent-red" />
        <span className="h-2.5 w-2.5 rounded-full bg-accent-yellow" />
        <span className="h-2.5 w-2.5 rounded-full bg-accent-green" />
        <span className="ml-2 text-[11px] font-semibold text-text-muted">{title}</span>
      </div>
      <div className="min-h-[7rem] bg-black p-3 font-mono text-sm text-accent-green">
        {lines.length === 0 && <span className="text-text-muted">$ waiting to run…</span>}
        <AnimatePresence initial={false}>
          {lines.map((line, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.18 }}
            >
              {line || " "}
            </motion.div>
          ))}
        </AnimatePresence>
        {lines.length > 0 && (
          <motion.span
            className="inline-block h-4 w-2 bg-accent-green align-middle"
            animate={{ opacity: [1, 1, 0, 0] }}
            transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
          />
        )}
      </div>
    </div>
  );
}

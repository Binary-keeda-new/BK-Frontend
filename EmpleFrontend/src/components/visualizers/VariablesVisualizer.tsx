"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

interface VariablesVisualizerProps {
  variables: { name: string; value: number | string }[];
  activeName?: string | null;
}

/** A row of "variable boxes" (name + current value) shared by Basics topics
 * that need to show program state (Program Flow, Loops, Branching, ...). */
export function VariablesVisualizer({ variables, activeName }: VariablesVisualizerProps) {
  if (variables.length === 0) {
    return <div className="text-xs text-text-muted">No variables declared yet.</div>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      <AnimatePresence initial={false}>
        {variables.map((v) => {
          const active = v.name === activeName;
          return (
            <motion.div
              key={v.name}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className={clsx(
                "flex items-center gap-2 rounded-lg border-2 px-3 py-2 font-mono text-sm",
                active
                  ? "border-accent-cyan bg-accent-cyan/20 shadow-[0_0_12px_rgba(34,211,238,0.5)]"
                  : "border-border-subtle bg-bg-surface"
              )}
            >
              <span className="font-bold text-accent-pink">{v.name}</span>
              <span className="text-text-muted">=</span>
              <span className="font-bold text-text-primary">{v.value}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb, PartyPopper } from "lucide-react";

interface StepExplanationProps {
  explanation: string | null;
  isFinal?: boolean;
  metrics?: Record<string, number>;
}

export function StepExplanation({ explanation, isFinal, metrics }: StepExplanationProps) {
  if (!explanation) {
    return (
      <div className="rounded-xl border border-border-subtle bg-bg-panel p-4 text-sm text-text-muted">
        Choose an operation and press Execute to begin.
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={explanation}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2 }}
        className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
          isFinal
            ? "border-accent-green/40 bg-accent-green/10 text-text-primary"
            : "border-border-subtle bg-bg-panel text-text-primary"
        }`}
      >
        {isFinal ? (
          <PartyPopper size={18} className="mt-0.5 shrink-0 text-accent-green" />
        ) : (
          <Lightbulb size={18} className="mt-0.5 shrink-0 text-accent-yellow" />
        )}
        <div className="flex-1">
          <p>{explanation}</p>
          {metrics && Object.keys(metrics).length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {Object.entries(metrics).map(([k, v]) => (
                <span
                  key={k}
                  className="rounded-full bg-bg-surface px-3 py-1.5 text-sm font-semibold text-accent-cyan"
                >
                  {k}: {v}
                </span>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

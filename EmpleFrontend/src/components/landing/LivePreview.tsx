"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import clsx from "clsx";
import { runBinarySearch } from "@/lib/topics/binary-search/engine";
import type { ExecutionTrace } from "@/lib/engine/types";
import type { BinarySearchState } from "@/lib/topics/binary-search/types";

function randomSortedArray(): number[] {
  const len = 7;
  const arr = Array.from({ length: len }, () => Math.floor(Math.random() * 90) + 1);
  return [...new Set(arr)].sort((a, b) => a - b);
}

function buildTrace(array: number[], target: number): ExecutionTrace<BinarySearchState> {
  return runBinarySearch({ array, target });
}

function buildRandomTrace(): ExecutionTrace<BinarySearchState> {
  const array = randomSortedArray();
  const target = array[Math.floor(Math.random() * array.length)];
  return buildTrace(array, target);
}

const SEED_ARRAY = [3, 9, 14, 22, 35, 48, 60];

/** A real, locally-computed Binary Search animation — not a decorative loop.
 * Generates a genuine execution trace and autoplays through it, then
 * restarts with a new random sorted array and target. The very first trace
 * uses a fixed seed array and target (not Math.random()) so this component's
 * initial render is deterministic and safe to prerender on the server. */
export function LivePreview() {
  const [trace, setTrace] = useState(() => buildTrace(SEED_ARRAY, 35));
  const [stepIndex, setStepIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      if (stepIndex >= trace.steps.length - 1) {
        setTrace(buildRandomTrace());
        setStepIndex(0);
      } else {
        setStepIndex((i) => i + 1);
      }
    }, 650);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [stepIndex, trace]);

  const state = trace.steps[stepIndex].state;

  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-surface/80 p-5 shadow-[0_0_40px_rgba(244,88,31,0.15)]">
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="font-semibold text-brand">Live: Binary Search</span>
        <span className="text-text-muted">
          Step {stepIndex + 1}/{trace.steps.length}
        </span>
      </div>
      <div className="flex min-h-[6rem] flex-wrap items-end gap-2">
        {state.array.map((v, i) => {
          const inRange = i >= state.left && i <= state.right;
          const isMid = state.mid === i;
          const isFound = state.foundIndex === i;
          return (
            <motion.div key={i} layout className="flex flex-col items-center gap-1">
              <div
                className={clsx(
                  "flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold",
                  isFound
                    ? "border-accent-green bg-accent-green/25 text-text-primary shadow-[0_0_12px_rgba(34,197,94,0.6)]"
                    : isMid
                    ? "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]"
                    : inRange
                    ? "border-border-subtle bg-bg-surface text-text-primary"
                    : "border-border-subtle/40 bg-transparent text-text-muted opacity-40"
                )}
              >
                {v}
              </div>
              <span className="text-[9px] text-text-muted">{isMid ? "mid" : " "}</span>
            </motion.div>
          );
        })}
      </div>
      <p className="mt-3 truncate text-[11px] text-text-muted">{trace.steps[stepIndex].explanation}</p>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import clsx from "clsx";

interface DPTableVisualizerProps {
  /** Always 2D: a 1D table is passed as a single-row table (length-1 outer array). */
  table: (number | string | null)[][];
  /** [row, col] pairs currently highlighted as "being computed". */
  activeCells?: [number, number][];
  /** [row, col] pairs highlighted as the final answer. */
  finalCells?: [number, number][];
  rowLabels?: string[];
  colLabels?: string[];
}

export function DPTableVisualizer({ table, activeCells = [], finalCells = [], rowLabels, colLabels }: DPTableVisualizerProps) {
  if (table.length === 0 || table[0].length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter values and run the algorithm.
      </div>
    );
  }

  const isActive = (r: number, c: number) => activeCells.some(([ar, ac]) => ar === r && ac === c);
  const isFinalCell = (r: number, c: number) => finalCells.some(([ar, ac]) => ar === r && ac === c);

  return (
    <div className="overflow-x-auto">
      <table className="border-separate" style={{ borderSpacing: "6px" }}>
        {colLabels && (
          <thead>
            <tr>
              {rowLabels && <th />}
              {colLabels.map((label, c) => (
                <th key={c} className="px-1 pb-1 text-center font-mono text-xs font-bold text-text-muted">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {table.map((row, r) => (
            <tr key={r}>
              {rowLabels && (
                <th className="pr-2 text-right font-mono text-xs font-bold text-text-muted">{rowLabels[r]}</th>
              )}
              {row.map((cell, c) => {
                const active = isActive(r, c);
                const final = isFinalCell(r, c);
                const empty = cell === null;
                return (
                  <td key={c}>
                    <motion.div
                      layout
                      className={clsx(
                        "flex h-10 w-10 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold sm:h-11 sm:w-11",
                        empty
                          ? "border-dashed border-border-subtle/60 text-text-muted"
                          : final
                          ? "border-accent-green bg-accent-green/25 text-text-primary shadow-[0_0_12px_rgba(34,197,94,0.6)]"
                          : active
                          ? "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]"
                          : "border-border-subtle bg-bg-surface text-text-primary"
                      )}
                    >
                      {empty ? "" : cell}
                    </motion.div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

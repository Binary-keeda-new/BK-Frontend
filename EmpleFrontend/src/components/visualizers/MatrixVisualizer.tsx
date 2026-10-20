"use client";

import { motion } from "framer-motion";
import clsx from "clsx";

interface MatrixVisualizerProps {
  rowLabels: (string | number)[];
  colLabels: (string | number)[];
  cells: (number | string)[][]; // display value per cell (use "∞" for Infinity already formatted by caller)
  highlightCell?: (r: number, c: number) => "none" | "active" | "updated" | "source";
}

/** A generic bordered-cell matrix/grid, reused by Floyd-Warshall's distance
 * matrix, Matrix Operations, Rotate Matrix, and Rotten Oranges' grid. */
export function MatrixVisualizer({ rowLabels, colLabels, cells, highlightCell }: MatrixVisualizerProps) {
  if (cells.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        No matrix to show yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="border-collapse">
        <thead>
          <tr>
            <th className="w-10" />
            {colLabels.map((c, i) => (
              <th key={i} className="px-1 pb-1 text-center text-[10px] font-semibold text-text-muted">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cells.map((row, r) => (
            <tr key={r}>
              <td className="pr-1 text-right text-[10px] font-semibold text-text-muted">{rowLabels[r]}</td>
              {row.map((value, c) => {
                const kind = highlightCell ? highlightCell(r, c) : "none";
                return (
                  <td key={c} className="p-0.5">
                    <motion.div
                      layout
                      className={clsx(
                        "flex h-10 w-10 items-center justify-center rounded-md border-2 font-mono text-xs font-bold sm:h-11 sm:w-11",
                        kind === "updated"
                          ? "border-accent-green bg-accent-green/25 text-text-primary shadow-[0_0_10px_rgba(34,197,94,0.5)]"
                          : kind === "active"
                          ? "border-brand bg-brand/20 text-text-primary shadow-[0_0_10px_rgba(244,88,31,0.5)]"
                          : kind === "source"
                          ? "border-accent-purple bg-accent-purple/20 text-text-primary"
                          : "border-border-subtle bg-bg-surface text-text-primary"
                      )}
                    >
                      {value}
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

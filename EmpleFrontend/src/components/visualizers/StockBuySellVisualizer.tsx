"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import type { StockBuySellState } from "@/lib/topics/stock-buy-sell/types";

export function StockBuySellVisualizer({ state }: { state: StockBuySellState | null }) {
  if (!state || state.prices.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Enter a list of daily prices.
      </div>
    );
  }

  const max = Math.max(...state.prices, 1);

  return (
    <div className="space-y-4">
      <div className="flex h-72 items-end gap-2 rounded-xl border border-border-subtle bg-bg-panel p-4">
        {state.prices.map((p, i) => {
          const isCurrent = state.currentIndex === i;
          const isMin = state.minIndex === i;
          const isBuy = state.bestBuyIndex === i;
          const isSell = state.bestSellIndex === i;
          let color = "bg-bg-surface border border-border-subtle";
          if (isMin) color = "bg-accent-purple/40 border border-accent-purple";
          if (isCurrent) color = "bg-brand/40 border border-brand";
          if (isBuy) color = "bg-accent-green/50 border border-accent-green";
          if (isSell) color = "bg-accent-cyan/50 border border-accent-cyan";
          return (
            <motion.div key={i} layout className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[10px] font-bold text-text-primary">{p}</span>
              <motion.div layout className={clsx("w-full rounded-t-md", color)} style={{ height: `${(p / max) * 100}%`, minHeight: 6 }} />
              <span className="text-[9px] text-text-muted">{i}</span>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-text-secondary">
        <span>
          Running min: <strong className="font-mono text-accent-purple">{state.minPrice}</strong> (day {state.minIndex})
        </span>
        <span>
          Best profit: <strong className="font-mono text-accent-green">{state.bestProfit}</strong>
        </span>
      </div>
    </div>
  );
}

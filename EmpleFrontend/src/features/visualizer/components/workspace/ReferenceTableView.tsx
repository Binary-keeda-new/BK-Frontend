import { Table2 } from "lucide-react";
import type { ReferenceTable } from "@/features/visualizer/lib/content-types";

export function ReferenceTableView({ table }: { table: ReferenceTable }) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-text-dim">
        <Table2 size={12} />
        {table.title}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {table.rows.map((row, i) => (
          <div key={i} className="rounded-lg border border-border bg-surface-2 p-4">
            {row.map((cell, j) => (
              <div key={j} className={j > 0 ? "mt-2" : undefined}>
                <span className="text-[11px] uppercase tracking-wide text-text-dim">
                  {table.columns[j]}
                </span>
                <p
                  className={
                    j === 0
                      ? "font-mono text-sm font-bold text-accent"
                      : "text-justify text-sm leading-relaxed text-text-muted"
                  }
                >
                  {cell}
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

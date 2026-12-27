"use client";

import { useState } from "react";
import { FileText, X } from "lucide-react";

export function ProblemStatementBox({ statement }: { statement?: string }) {
  const [open, setOpen] = useState(false);
  if (!statement) return null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2.5 rounded-lg border border-orange-500/30 bg-orange-500/10 px-4 py-3 text-left transition-colors hover:bg-orange-500/15"
      >
        <FileText size={16} className="shrink-0 text-orange-400" />
        <span className="text-sm font-semibold text-orange-300">Problem Statement</span>
        <span className="ml-auto text-xs text-orange-300/70">Click to view details</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[80vh] w-full max-w-xl overflow-y-auto rounded-xl border border-orange-500/30 bg-surface p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <FileText size={18} className="text-orange-400" />
                <h3 className="text-lg font-bold text-text">Problem Statement</h3>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-md p-1.5 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-muted">{statement}</p>
          </div>
        </div>
      )}
    </>
  );
}

"use client";

import { useState } from "react";
import { BrainCircuit, Clock, Database, FileText, Sigma, Shuffle } from "lucide-react";
import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { LANGUAGES, type Language } from "@/features/visualizer/lib/topics";
import { ReferenceTableView } from "@/features/visualizer/components/workspace/ReferenceTableView";
import { ProofBlock } from "@/features/visualizer/components/workspace/ProofBlock";
import { CollisionDiagrams } from "@/features/visualizer/components/workspace/CollisionDiagrams";
import { cn } from "@/features/visualizer/lib/utils";

export function LearnComplexity({
  content,
  language,
}: {
  content: TopicContent;
  language: Language;
}) {
  const { complexity } = content;
  const [tableLanguage, setTableLanguage] = useState(language);
  const referenceTable = content.referenceTable?.[tableLanguage];

  return (
    <div className="glow-card mx-auto max-w-[57.6rem]">
      <div className="glow-card-inner p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-fuchsia-500/10 text-fuchsia-400">
              <BrainCircuit size={18} />
            </div>
            <h2 className="text-base font-bold">Learn &amp; Complexity</h2>
          </div>

          {content.referenceTable && (
            <div className="flex gap-2">
              {LANGUAGES.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setTableLanguage(l.id)}
                  className={cn("pill cursor-pointer", l.id === tableLanguage && "pill-active")}
                >
                  {l.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {referenceTable && (
          <div className="mb-6">
            <ReferenceTableView table={referenceTable} />
          </div>
        )}

        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-2 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
              <Clock size={16} />
            </div>
            <div>
              <span className="text-xs text-text-dim">Time Complexity</span>
              <p className="font-mono text-xl font-bold text-accent">{complexity.time}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-2 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400">
              <Database size={16} />
            </div>
            <div>
              <span className="text-xs text-text-dim">Space Complexity</span>
              <p className="font-mono text-xl font-bold text-sky-400">{complexity.space}</p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-text-dim">
            <FileText size={12} />
            Explanation
          </div>
          <p className="text-justify text-sm leading-relaxed text-text-muted">{complexity.explanation}</p>
        </div>

        <div className={content.collisionTechniques ? "mb-6" : undefined}>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-text-dim">
            <Sigma size={12} />
            Mathematical Proof
          </div>
          <ProofBlock proof={complexity.proof} />
        </div>

        {content.collisionTechniques && (
          <div>
            <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-text-dim">
              <Shuffle size={12} />
              Collision Avoidance Techniques
            </div>
            <CollisionDiagrams techniques={content.collisionTechniques} />
          </div>
        )}
      </div>
    </div>
  );
}

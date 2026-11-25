"use client";

import { useState } from "react";
import { ChevronDown, Gauge } from "lucide-react";
import clsx from "clsx";
import type { ComplexityInfo, LearnInfo } from "@/lib/engine/types";

interface ComplexityPanelProps {
  learn: LearnInfo;
  complexity?: ComplexityInfo;
}

export function ComplexityPanel({ learn, complexity }: ComplexityPanelProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-border-subtle bg-bg-panel">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="focus-ring flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold text-text-primary"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2">
          <Gauge size={16} className="text-accent-purple" /> Learn &amp; Complexity
        </span>
        <ChevronDown size={16} className={clsx("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="space-y-4 border-t border-border-subtle px-4 py-4 text-sm text-text-secondary">
          {learn.problemStatement && (
            <div>
              <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-accent-red">Problem Statement</h4>
              <p>{learn.problemStatement.description}</p>
              {learn.problemStatement.constraints.length > 0 && (
                <>
                  <p className="mt-2 text-xs font-semibold text-text-primary">Constraints</p>
                  <ul className="ml-4 list-disc space-y-1">
                    {learn.problemStatement.constraints.map((c, i) => (
                      <li key={i} className="font-mono text-xs">
                        {c}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {learn.problemStatement.example && (
                <div className="mt-2 space-y-0.5 rounded-lg bg-bg-surface p-3 font-mono text-xs">
                  <p>
                    <span className="text-text-primary">Input:</span> {learn.problemStatement.example.input}
                  </p>
                  <p>
                    <span className="text-text-primary">Output:</span> {learn.problemStatement.example.output}
                  </p>
                  {learn.problemStatement.example.explanation && (
                    <p className="text-text-muted">{learn.problemStatement.example.explanation}</p>
                  )}
                </div>
              )}
            </div>
          )}
          <div>
            <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-accent-cyan">What it is</h4>
            <p>{learn.whatIsIt}</p>
          </div>
          {learn.diagram && (
            <div>
              <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-accent-blue">Diagram</h4>
              <div
                className="overflow-x-auto rounded-lg border border-border-subtle bg-bg-surface p-2"
                dangerouslySetInnerHTML={{ __html: learn.diagram }}
              />
            </div>
          )}
          <div>
            <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-accent-pink">Approach</h4>
            <ol className="ml-4 list-decimal space-y-1">
              {learn.howItWorks.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ol>
          </div>
          <div>
            <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-accent-green">Why it&apos;s useful</h4>
            <p>{learn.whyUseful}</p>
          </div>
          {learn.limitations && learn.limitations.length > 0 && (
            <div>
              <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-accent-orange">
                Limitations &amp; prerequisites
              </h4>
              <ul className="ml-4 list-disc space-y-1">
                {learn.limitations.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          )}
          {complexity && (
            <div>
              <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-accent-yellow">Complexity</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <tbody>
                    {complexity.time.single ? (
                      <tr>
                        <td className="py-1 pr-3 font-semibold text-text-primary">Time</td>
                        <td className="py-1 font-mono text-accent-cyan">{complexity.time.single}</td>
                      </tr>
                    ) : (
                      <>
                        <tr>
                          <td className="py-1 pr-3 font-semibold text-text-primary">Best</td>
                          <td className="py-1 font-mono text-accent-green">{complexity.time.best}</td>
                        </tr>
                        <tr>
                          <td className="py-1 pr-3 font-semibold text-text-primary">Average</td>
                          <td className="py-1 font-mono text-accent-yellow">{complexity.time.average}</td>
                        </tr>
                        <tr>
                          <td className="py-1 pr-3 font-semibold text-text-primary">Worst</td>
                          <td className="py-1 font-mono text-accent-red">{complexity.time.worst}</td>
                        </tr>
                      </>
                    )}
                    <tr>
                      <td className="py-1 pr-3 font-semibold text-text-primary">Space</td>
                      <td className="py-1 font-mono text-accent-purple">{complexity.space}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              {complexity.notes?.map((n, i) => (
                <p key={i} className="mt-1 text-xs text-text-muted">
                  {n}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

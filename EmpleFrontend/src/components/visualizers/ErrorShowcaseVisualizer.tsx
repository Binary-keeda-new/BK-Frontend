"use client";

import { AlertTriangle, Bug, SearchX } from "lucide-react";
import clsx from "clsx";
import { ConsoleVisualizer } from "./ConsoleVisualizer";
import type { ErrorKind } from "@/lib/topics/error-types/types";

const KIND_META: Record<ErrorKind, { label: string; desc: string; icon: typeof AlertTriangle; color: string }> = {
  syntax: { label: "Syntax", desc: "Caught before running", icon: SearchX, color: "accent-yellow" },
  runtime: { label: "Runtime", desc: "Crashes mid-execution", icon: AlertTriangle, color: "accent-red" },
  logical: { label: "Logical", desc: "Runs fine, wrong answer", icon: Bug, color: "accent-purple" },
};

interface ErrorShowcaseVisualizerProps {
  errorKind: ErrorKind | null;
  outputLines: string[];
}

export function ErrorShowcaseVisualizer({ errorKind, outputLines }: ErrorShowcaseVisualizerProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {(Object.keys(KIND_META) as ErrorKind[]).map((kind) => {
          const meta = KIND_META[kind];
          const Icon = meta.icon;
          const active = errorKind === kind;
          return (
            <div
              key={kind}
              className={clsx(
                "rounded-lg border-2 px-3 py-2 text-xs transition-colors",
                active ? "bg-bg-surface" : "border-border-subtle/50 bg-bg-panel opacity-60"
              )}
              style={active ? { borderColor: `var(--${meta.color})` } : undefined}
            >
              <div className="flex items-center gap-1.5 font-bold" style={{ color: active ? `var(--${meta.color})` : undefined }}>
                <Icon size={13} /> {meta.label}
              </div>
              <div className="mt-0.5 text-text-muted">{meta.desc}</div>
            </div>
          );
        })}
      </div>

      {!errorKind ? (
        <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
          Pick an error category and run it.
        </div>
      ) : (
        <ConsoleVisualizer lines={outputLines} title={`${KIND_META[errorKind].label} example`} />
      )}
    </div>
  );
}

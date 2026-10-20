"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { MergeIntervalsVisualizer } from "@/components/visualizers/MergeIntervalsVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { mergeIntervalsOperation } from "@/lib/topics/merge-intervals/engine";
import { mergeIntervalsLearnInfo } from "@/lib/topics/merge-intervals/meta";
import type { MergeIntervalsState, Interval } from "@/lib/topics/merge-intervals/types";

const topic = findTopic("merge-intervals")!;

function parseIntervals(text: string): Interval[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const result: Interval[] = [];
  for (const p of parts) {
    const m = p.match(/^(-?\d+)\s*-\s*(-?\d+)$/);
    if (!m) return null;
    const s = Number(m[1]);
    const e = Number(m[2]);
    if (Number.isNaN(s) || Number.isNaN(e) || s > e) return null;
    result.push([s, e]);
  }
  return result;
}

export default function MergeIntervalsPage() {
  const [text, setText] = useState("1-3, 2-6, 8-10, 15-18");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<MergeIntervalsState>();
  const originalCode = mergeIntervalsOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return mergeIntervalsOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const intervals = parseIntervals(text);
    if (!intervals) {
      setError('Enter intervals like "1-3, 2-6, 8-10" (start must be ≤ end).');
      return;
    }
    setError(null);
    player.loadTrace(mergeIntervalsOperation.run({ intervals }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsed = parseIntervals(text) ?? [];
  const displayState: MergeIntervalsState = player.currentStep?.state ?? {
    sorted: [...parsed].sort((a, b) => a[0] - b[0]),
    merged: [],
    currentIndex: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Merge Overlapping Intervals</h2>
          <p className="text-xs text-text-secondary">{mergeIntervalsOperation.description}</p>

          <Field label="Intervals" hint='Format: "start-end, start-end, ..."'>
            <TextInput value={text} onChange={(e) => setText(e.target.value)} aria-label="Intervals" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Run
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={mergeIntervalsLearnInfo} complexity={mergeIntervalsOperation.complexity} />
        </div>
      }
      code={
        <CodeEditorPanel
          language={language}
          onLanguageChange={setLanguage}
          code={editedCode}
          originalCode={originalCode}
          onCodeChange={setEditedCode}
          activeLine={activeLine}
          loadToken={language}
        />
      }
      visualization={
        <div className="space-y-4">
          <ExecutionControls
            isPlaying={player.isPlaying}
            stepIndex={player.stepIndex}
            totalSteps={player.totalSteps}
            speed={player.speed}
            onPlay={player.play}
            onPause={player.pause}
            onNext={player.next}
            onPrevious={player.previous}
            onReset={player.reset}
            onSpeedChange={player.setSpeed}
          />
          <MergeIntervalsVisualizer state={displayState} />
          <StepExplanation
            explanation={player.currentStep?.explanation ?? null}
            isFinal={player.currentStep?.isFinal}
            metrics={player.currentStep?.metrics}
          />
        </div>
      }
    />
  );
}

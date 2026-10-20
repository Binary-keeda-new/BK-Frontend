"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { MergeKSortedVisualizer } from "@/components/visualizers/MergeKSortedVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { mergeKSortedOperation } from "@/lib/topics/merge-k-sorted-arrays/engine";
import { mergeKSortedLearnInfo } from "@/lib/topics/merge-k-sorted-arrays/meta";
import type { MergeKSortedState } from "@/lib/topics/merge-k-sorted-arrays/types";

const topic = findTopic("merge-k-sorted-arrays")!;
const MAX_ARRAYS = 4;

function parseArrays(text: string): number[][] | null {
  const groups = text.split(";").map((s) => s.trim()).filter(Boolean);
  if (groups.length === 0) return null;
  const arrays: number[][] = [];
  for (const g of groups) {
    const parts = g.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length === 0) return null;
    const nums = parts.map(Number);
    if (nums.some(Number.isNaN)) return null;
    for (let i = 1; i < nums.length; i++) {
      if (nums[i] < nums[i - 1]) return null;
    }
    arrays.push(nums);
  }
  return arrays;
}

export default function MergeKSortedArraysPage() {
  const [arraysText, setArraysText] = useState("1, 4, 7; 2, 5, 8; 3, 6, 9");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<MergeKSortedState>();
  const originalCode = mergeKSortedOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return mergeKSortedOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const arrays = parseArrays(arraysText);
    if (!arrays) {
      setError("Enter each sorted array as comma-separated numbers, arrays separated by semicolons, e.g. 1, 4, 7; 2, 5, 8.");
      return;
    }
    if (arrays.length > MAX_ARRAYS) {
      setError(`Use at most ${MAX_ARRAYS} arrays so the visualization stays readable.`);
      return;
    }
    setError(null);
    player.loadTrace(mergeKSortedOperation.run({ arrays }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: MergeKSortedState = player.currentStep?.state ?? {
    arrays: parseArrays(arraysText) ?? [],
    heap: [],
    merged: [],
    highlightHeapIndices: [],
    highlightKind: "none",
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Merge K Sorted Arrays</h2>
          <p className="text-xs text-text-secondary">{mergeKSortedOperation.description}</p>

          <Field label="Sorted arrays (comma within, semicolon between)">
            <TextInput value={arraysText} onChange={(e) => setArraysText(e.target.value)} aria-label="Sorted arrays" />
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

          <ComplexityPanel learn={mergeKSortedLearnInfo} complexity={mergeKSortedOperation.complexity} />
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
          <MergeKSortedVisualizer state={displayState} />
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

"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { MergeSortedInplaceVisualizer } from "@/components/visualizers/MergeSortedInplaceVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { mergeSortedInplaceOperation } from "@/lib/topics/merge-sorted-arrays-inplace/engine";
import { mergeSortedInplaceLearnInfo } from "@/lib/topics/merge-sorted-arrays-inplace/meta";
import type { MergeSortedInplaceState } from "@/lib/topics/merge-sorted-arrays-inplace/types";

const topic = findTopic("merge-sorted-arrays-inplace")!;

function parseSortedArray(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  if (nums.some(Number.isNaN)) return null;
  for (let i = 1; i < nums.length; i++) if (nums[i] < nums[i - 1]) return null;
  return nums;
}

export default function MergeSortedInplacePage() {
  const [text1, setText1] = useState("1, 5, 9, 10, 15, 20");
  const [text2, setText2] = useState("2, 3, 8, 13");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<MergeSortedInplaceState>();
  const originalCode = mergeSortedInplaceOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return mergeSortedInplaceOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const arr1 = parseSortedArray(text1);
    const arr2 = parseSortedArray(text2);
    if (!arr1 || !arr2) {
      setError("Both arrays must be comma-separated numbers in sorted (ascending) order.");
      return;
    }
    setError(null);
    player.loadTrace(mergeSortedInplaceOperation.run({ arr1, arr2 }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: MergeSortedInplaceState = player.currentStep?.state ?? {
    arr1: parseSortedArray(text1) ?? [],
    arr2: parseSortedArray(text2) ?? [],
    gap: null,
    i: null,
    j: null,
    swapped: false,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Merge Two Sorted Arrays (In Place)</h2>
          <p className="text-xs text-text-secondary">{mergeSortedInplaceOperation.description}</p>

          <Field label="Array 1 (sorted)">
            <TextInput value={text1} onChange={(e) => setText1(e.target.value)} aria-label="Array 1" />
          </Field>
          <Field label="Array 2 (sorted)">
            <TextInput value={text2} onChange={(e) => setText2(e.target.value)} aria-label="Array 2" />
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

          <ComplexityPanel learn={mergeSortedInplaceLearnInfo} complexity={mergeSortedInplaceOperation.complexity} />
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
          <MergeSortedInplaceVisualizer state={displayState} />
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

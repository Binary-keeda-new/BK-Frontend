"use client";

import { useMemo, useState, useEffect } from "react";
import { Dices, RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { RemoveDuplicatesVisualizer } from "@/components/visualizers/RemoveDuplicatesVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { removeDuplicatesOperation } from "@/lib/topics/remove-duplicates-sorted-array/engine";
import { removeDuplicatesLearnInfo } from "@/lib/topics/remove-duplicates-sorted-array/meta";
import type { RemoveDuplicatesState } from "@/lib/topics/remove-duplicates-sorted-array/types";

const topic = findTopic("remove-duplicates-sorted-array")!;

function parseArray(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  return nums.some(Number.isNaN) ? null : nums;
}

function randomSortedArray(): number[] {
  const len = 8 + Math.floor(Math.random() * 4);
  const arr: number[] = [];
  let v = Math.floor(Math.random() * 5);
  for (let i = 0; i < len; i++) {
    arr.push(v);
    if (Math.random() > 0.5) v += 1 + Math.floor(Math.random() * 2);
  }
  return arr;
}

export default function RemoveDuplicatesPage() {
  const [arrayText, setArrayText] = useState("1, 1, 2, 2, 2, 3, 4, 4, 5");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<RemoveDuplicatesState>();
  const originalCode = removeDuplicatesOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return removeDuplicatesOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const array = parseArray(arrayText);
    if (!array) {
      setError("Enter a comma-separated list of numbers.");
      return;
    }
    setError(null);
    const trace = removeDuplicatesOperation.run({ array });
    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") setError(last.explanation);
    player.loadTrace(trace);
  }

  function randomize() {
    setArrayText(randomSortedArray().join(", "));
    setError(null);
    player.loadTrace(null);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsed = parseArray(arrayText) ?? [];
  const displayState: RemoveDuplicatesState = player.currentStep?.state ?? { array: parsed, slow: 0, fast: null, newLength: null };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Remove Duplicates (Sorted Array)</h2>
          <p className="text-xs text-text-secondary">{removeDuplicatesOperation.description}</p>

          <Field label="Sorted array (comma-separated)">
            <TextInput value={arrayText} onChange={(e) => setArrayText(e.target.value)} aria-label="Array values" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Remove
            </PrimaryButton>
            <SecondaryButton onClick={randomize}>
              <Dices size={14} className="mr-1 inline" /> Randomize
            </SecondaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={removeDuplicatesLearnInfo} complexity={removeDuplicatesOperation.complexity} />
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
          <RemoveDuplicatesVisualizer state={displayState} />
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

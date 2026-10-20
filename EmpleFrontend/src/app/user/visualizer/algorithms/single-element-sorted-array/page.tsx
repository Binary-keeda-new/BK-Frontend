"use client";

import { useMemo, useState, useEffect } from "react";
import { Dices, RefreshCcw, Search } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { SingleElementVisualizer } from "@/components/visualizers/SingleElementVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { singleElementOperation } from "@/lib/topics/single-element-sorted-array/engine";
import { singleElementLearnInfo } from "@/lib/topics/single-element-sorted-array/meta";
import type { SingleElementState } from "@/lib/topics/single-element-sorted-array/types";

const topic = findTopic("single-element-sorted-array")!;

function parseArray(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  return nums.some(Number.isNaN) ? null : nums;
}

function randomInput(): number[] {
  const count = 3 + Math.floor(Math.random() * 3);
  const vals = new Set<number>();
  while (vals.size < count) vals.add(Math.floor(Math.random() * 40) + 1);
  const pairs = [...vals].sort((a, b) => a - b).flatMap((v) => [v, v]);
  const singleValue = Math.floor(Math.random() * 40) + 41;
  const insertAt = Math.floor(Math.random() * (count + 1)) * 2;
  pairs.splice(insertAt, 0, singleValue);
  return pairs;
}

export default function SingleElementPage() {
  const [arrayText, setArrayText] = useState("1, 1, 2, 3, 3, 4, 4, 8, 8");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<SingleElementState>();
  const originalCode = singleElementOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return singleElementOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const array = parseArray(arrayText);
    if (!array) {
      setError("Enter a comma-separated, sorted list of numbers.");
      return;
    }
    setError(null);
    const trace = singleElementOperation.run({ array });
    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") setError(last.explanation);
    player.loadTrace(trace);
  }

  function randomize() {
    setArrayText(randomInput().join(", "));
    setError(null);
    player.loadTrace(null);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsed = parseArray(arrayText) ?? [];
  const displayState: SingleElementState = player.currentStep?.state ?? {
    array: parsed,
    left: 0,
    right: Math.max(parsed.length - 2, 0),
    mid: null,
    foundIndex: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Single Element in a Sorted Array</h2>
          <p className="text-xs text-text-secondary">{singleElementOperation.description}</p>

          <Field label="Sorted array (comma-separated, odd length)">
            <TextInput value={arrayText} onChange={(e) => setArrayText(e.target.value)} aria-label="Array values" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Search size={14} className="mr-1 inline" /> Find
            </PrimaryButton>
            <SecondaryButton onClick={randomize}>
              <Dices size={14} className="mr-1 inline" /> Randomize
            </SecondaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={singleElementLearnInfo} complexity={singleElementOperation.complexity} />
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
          <SingleElementVisualizer state={displayState} />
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

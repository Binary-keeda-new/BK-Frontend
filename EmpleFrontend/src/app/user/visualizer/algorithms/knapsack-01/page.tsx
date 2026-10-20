"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { DPTableVisualizer } from "@/components/visualizers/DPTableVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { knapsackOperation } from "@/lib/topics/knapsack-01/engine";
import { knapsackLearnInfo } from "@/lib/topics/knapsack-01/meta";
import type { KnapsackState } from "@/lib/topics/knapsack-01/types";

const topic = findTopic("knapsack-01")!;
const MAX_ITEMS = 6;
const MAX_CAPACITY = 20;

function parseNumbers(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  return nums.some((n) => Number.isNaN(n) || n <= 0) ? null : nums;
}

export default function KnapsackPage() {
  const [weightsText, setWeightsText] = useState("2, 3, 4, 5");
  const [valuesText, setValuesText] = useState("3, 4, 5, 6");
  const [capacityText, setCapacityText] = useState("7");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<KnapsackState>();
  const originalCode = knapsackOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return knapsackOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const weights = parseNumbers(weightsText);
    const values = parseNumbers(valuesText);
    const capacity = parseInt(capacityText, 10);
    if (!weights || !values) {
      setError("Enter comma-separated positive numbers for weights and values.");
      return;
    }
    if (weights.length !== values.length) {
      setError("Weights and values must have the same count.");
      return;
    }
    if (weights.length > MAX_ITEMS) {
      setError(`Use at most ${MAX_ITEMS} items so the table stays readable.`);
      return;
    }
    if (Number.isNaN(capacity) || capacity <= 0 || capacity > MAX_CAPACITY) {
      setError(`Enter a capacity between 1 and ${MAX_CAPACITY}.`);
      return;
    }
    setError(null);
    player.loadTrace(knapsackOperation.run({ weights, values, capacity }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsedWeights = parseNumbers(weightsText) ?? [];
  const parsedCapacity = parseInt(capacityText, 10) || 0;
  const displayState: KnapsackState = player.currentStep?.state ?? {
    weights: parsedWeights,
    values: parseNumbers(valuesText) ?? [],
    capacity: parsedCapacity,
    dp: Array.from({ length: parsedWeights.length + 1 }, () => new Array(parsedCapacity + 1).fill(null)),
    activeCell: null,
    included: null,
  };

  const isFinal = player.currentStep?.isFinal && player.currentStep.tag === "done";

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">0/1 Knapsack</h2>
          <p className="text-xs text-text-secondary">{knapsackOperation.description}</p>

          <Field label="Weights (comma-separated)">
            <TextInput value={weightsText} onChange={(e) => setWeightsText(e.target.value)} aria-label="Weights" />
          </Field>
          <Field label="Values (comma-separated)">
            <TextInput value={valuesText} onChange={(e) => setValuesText(e.target.value)} aria-label="Values" />
          </Field>
          <Field label="Capacity" hint={`1 to ${MAX_CAPACITY}`}>
            <TextInput type="number" value={capacityText} onChange={(e) => setCapacityText(e.target.value)} aria-label="Capacity" />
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

          <ComplexityPanel learn={knapsackLearnInfo} complexity={knapsackOperation.complexity} />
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
          <DPTableVisualizer
            table={displayState.dp}
            rowLabels={["", ...displayState.weights.map((w, i) => `item ${i + 1} (w=${w})`)]}
            colLabels={Array.from({ length: displayState.capacity + 1 }, (_, i) => String(i))}
            activeCells={displayState.activeCell ? [displayState.activeCell] : []}
            finalCells={isFinal && displayState.activeCell ? [displayState.activeCell] : []}
          />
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

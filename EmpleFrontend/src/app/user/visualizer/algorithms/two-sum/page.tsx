"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw, Play, Dices } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { TwoSumVisualizer } from "@/components/visualizers/TwoSumVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { twoSumOperation } from "@/lib/topics/two-sum/engine";
import { twoSumLearnInfo } from "@/lib/topics/two-sum/meta";
import type { TwoSumState } from "@/lib/topics/two-sum/types";

const topic = findTopic("two-sum")!;

function parseArray(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  return nums.some(Number.isNaN) ? null : nums;
}

function randomArray(): number[] {
  return Array.from({ length: 6 + Math.floor(Math.random() * 4) }, () => Math.floor(Math.random() * 30) + 1);
}

export default function TwoSumPage() {
  const [arrayText, setArrayText] = useState("2, 7, 11, 15");
  const [targetText, setTargetText] = useState("9");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<TwoSumState>();
  const originalCode = twoSumOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return twoSumOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const array = parseArray(arrayText);
    const target = Number(targetText);
    if (!array) {
      setError("Enter a comma-separated list of numbers.");
      return;
    }
    if (Number.isNaN(target)) {
      setError("Enter a valid numeric target.");
      return;
    }
    setError(null);
    player.loadTrace(twoSumOperation.run({ array, target }));
  }

  function randomize() {
    const arr = randomArray();
    setArrayText(arr.join(", "));
    const i = Math.floor(Math.random() * arr.length);
    let j = Math.floor(Math.random() * arr.length);
    while (j === i) j = Math.floor(Math.random() * arr.length);
    setTargetText(String(arr[i] + arr[j]));
    setError(null);
    player.loadTrace(null);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsed = parseArray(arrayText) ?? [];
  const displayState: TwoSumState = player.currentStep?.state ?? {
    array: parsed,
    target: Number(targetText) || 0,
    currentIndex: null,
    complement: null,
    seenValues: [],
    foundIndices: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Two Sum</h2>
          <p className="text-xs text-text-secondary">{twoSumOperation.description}</p>

          <Field label="Array (comma-separated)">
            <TextInput value={arrayText} onChange={(e) => setArrayText(e.target.value)} aria-label="Array values" />
          </Field>
          <Field label="Target">
            <TextInput value={targetText} onChange={(e) => setTargetText(e.target.value)} aria-label="Target" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Run
            </PrimaryButton>
            <SecondaryButton onClick={randomize}>
              <Dices size={14} className="mr-1 inline" /> Randomize
            </SecondaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={twoSumLearnInfo} complexity={twoSumOperation.complexity} />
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
          <TwoSumVisualizer state={displayState} />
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

"use client";

import { useMemo, useState, useEffect } from "react";
import { Dices, RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { KadaneVisualizer } from "@/components/visualizers/KadaneVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { kadaneOperation } from "@/lib/topics/kadane/engine";
import { kadaneLearnInfo } from "@/lib/topics/kadane/meta";
import type { KadaneState } from "@/lib/topics/kadane/types";

const topic = findTopic("kadane")!;

function parseArray(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  return nums.some(Number.isNaN) ? null : nums;
}

function randomArray(): number[] {
  return Array.from({ length: 7 + Math.floor(Math.random() * 4) }, () => Math.floor(Math.random() * 21) - 10);
}

export default function KadanePage() {
  const [arrayText, setArrayText] = useState("-2, 1, -3, 4, -1, 2, 1, -5, 4");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<KadaneState>();
  const originalCode = kadaneOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return kadaneOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const array = parseArray(arrayText);
    if (!array) {
      setError("Enter a comma-separated list of numbers (negatives allowed).");
      return;
    }
    setError(null);
    const trace = kadaneOperation.run({ array });
    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") setError(last.explanation);
    player.loadTrace(trace);
  }

  function randomize() {
    const arr = randomArray();
    setArrayText(arr.join(", "));
    setError(null);
    player.loadTrace(null);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsed = parseArray(arrayText) ?? [];
  const displayState: KadaneState = player.currentStep?.state ?? {
    array: parsed,
    currentStart: 0,
    currentEnd: 0,
    currentSum: parsed[0] ?? 0,
    bestStart: 0,
    bestEnd: 0,
    bestSum: parsed[0] ?? 0,
    activeIndex: null,
    decision: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Kadane&apos;s Algorithm</h2>
          <p className="text-xs text-text-secondary">{kadaneOperation.description}</p>

          <Field label="Array (comma-separated, negatives allowed)">
            <TextInput value={arrayText} onChange={(e) => setArrayText(e.target.value)} aria-label="Array values" />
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

          <ComplexityPanel learn={kadaneLearnInfo} complexity={kadaneOperation.complexity} />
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
          <KadaneVisualizer state={displayState} />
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

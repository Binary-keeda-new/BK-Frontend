"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { OddNumbersVisualizer } from "@/components/visualizers/OddNumbersVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { oddNumbersOperation } from "@/lib/topics/odd-numbers-range/engine";
import { oddNumbersLearnInfo } from "@/lib/topics/odd-numbers-range/meta";
import type { OddNumbersState } from "@/lib/topics/odd-numbers-range/types";

const topic = findTopic("odd-numbers-range")!;
const MAX_RANGE_SIZE = 20;

export default function OddNumbersRangePage() {
  const [startText, setStartText] = useState("1");
  const [endText, setEndText] = useState("12");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<OddNumbersState>();
  const originalCode = oddNumbersOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return oddNumbersOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const start = parseInt(startText, 10);
    const end = parseInt(endText, 10);
    if (Number.isNaN(start) || Number.isNaN(end)) {
      setError("Enter valid numeric start and end values.");
      return;
    }
    if (start > end) {
      setError(`Start (${start}) must be less than or equal to end (${end}).`);
      return;
    }
    if (end - start + 1 > MAX_RANGE_SIZE) {
      setError(`Please keep the range to ${MAX_RANGE_SIZE} numbers or fewer, so every box stays visible.`);
      return;
    }
    setError(null);
    player.loadTrace(oddNumbersOperation.run({ start, end }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsedStart = parseInt(startText, 10);
  const parsedEnd = parseInt(endText, 10);
  const displayState: OddNumbersState = player.currentStep?.state ?? {
    start: Number.isNaN(parsedStart) ? 0 : parsedStart,
    end: Number.isNaN(parsedEnd) ? 0 : parsedEnd,
    current: null,
    isOdd: null,
    printed: [],
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Odd Numbers in a Range</h2>
          <p className="text-xs text-text-secondary">{oddNumbersOperation.description}</p>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Start">
              <TextInput type="number" value={startText} onChange={(e) => setStartText(e.target.value)} aria-label="Start" />
            </Field>
            <Field label="End" hint={`Range ≤ ${MAX_RANGE_SIZE}`}>
              <TextInput type="number" value={endText} onChange={(e) => setEndText(e.target.value)} aria-label="End" />
            </Field>
          </div>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Run
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={oddNumbersLearnInfo} complexity={oddNumbersOperation.complexity} />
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
          <OddNumbersVisualizer state={displayState} />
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

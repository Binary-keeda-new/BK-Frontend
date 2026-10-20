"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { ToggleBitsVisualizer } from "@/components/visualizers/ToggleBitsVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { toggleBitsOperation } from "@/lib/topics/toggle-bits-range/engine";
import { toggleBitsLearnInfo } from "@/lib/topics/toggle-bits-range/meta";
import type { ToggleBitsState } from "@/lib/topics/toggle-bits-range/types";

const topic = findTopic("toggle-bits-range")!;

export default function ToggleBitsRangePage() {
  const [valueText, setValueText] = useState("170");
  const [lText, setLText] = useState("2");
  const [rText, setRText] = useState("4");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<ToggleBitsState>();
  const originalCode = toggleBitsOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return toggleBitsOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const value = parseInt(valueText, 10);
    const l = parseInt(lText, 10);
    const r = parseInt(rText, 10);
    if (Number.isNaN(value) || value < 0 || value > 255 || Number.isNaN(l) || Number.isNaN(r) || l < 0 || r > 7 || l > r) {
      setError("Enter a number between 0 and 255, and a range 0 ≤ l ≤ r ≤ 7.");
      return;
    }
    setError(null);
    player.loadTrace(toggleBitsOperation.run({ value, l, r }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsedValue = parseInt(valueText, 10);
  const parsedL = parseInt(lText, 10);
  const parsedR = parseInt(rText, 10);
  const displayState: ToggleBitsState = player.currentStep?.state ?? {
    original: Number.isNaN(parsedValue) ? 0 : parsedValue,
    bits: 8,
    l: Number.isNaN(parsedL) ? 0 : parsedL,
    r: Number.isNaN(parsedR) ? 0 : parsedR,
    mask: null,
    result: null,
    stage: "before",
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Toggle Bits in a Range</h2>
          <p className="text-xs text-text-secondary">{toggleBitsOperation.description}</p>

          <Field label="Number (0-255)">
            <TextInput type="number" value={valueText} onChange={(e) => setValueText(e.target.value)} aria-label="Number" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="l (low bit)">
              <TextInput type="number" value={lText} onChange={(e) => setLText(e.target.value)} aria-label="Low bit position" />
            </Field>
            <Field label="r (high bit)">
              <TextInput type="number" value={rText} onChange={(e) => setRText(e.target.value)} aria-label="High bit position" />
            </Field>
          </div>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Toggle
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={toggleBitsLearnInfo} complexity={toggleBitsOperation.complexity} />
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
          <ToggleBitsVisualizer state={displayState} />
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

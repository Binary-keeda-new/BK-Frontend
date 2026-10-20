"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { KthBitVisualizer } from "@/components/visualizers/KthBitVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { kthBitCheckOperation } from "@/lib/topics/kth-bit-check/engine";
import { kthBitCheckLearnInfo } from "@/lib/topics/kth-bit-check/meta";
import type { KthBitState } from "@/lib/topics/kth-bit-check/types";

const topic = findTopic("kth-bit-check")!;

export default function KthBitCheckPage() {
  const [valueText, setValueText] = useState("10");
  const [kText, setKText] = useState("1");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<KthBitState>();
  const originalCode = kthBitCheckOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return kthBitCheckOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const value = parseInt(valueText, 10);
    const k = parseInt(kText, 10);
    if (Number.isNaN(value) || value < 0 || value > 255 || Number.isNaN(k) || k < 0 || k > 7) {
      setError("Enter a number between 0 and 255, and a bit position k between 0 and 7.");
      return;
    }
    setError(null);
    player.loadTrace(kthBitCheckOperation.run({ value, k }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsedValue = parseInt(valueText, 10);
  const parsedK = parseInt(kText, 10);
  const displayState: KthBitState = player.currentStep?.state ?? {
    value: Number.isNaN(parsedValue) ? 0 : parsedValue,
    bits: 8,
    k: Number.isNaN(parsedK) ? 0 : parsedK,
    shifted: null,
    isSet: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Kth Bit Check</h2>
          <p className="text-xs text-text-secondary">{kthBitCheckOperation.description}</p>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Number (0-255)">
              <TextInput type="number" value={valueText} onChange={(e) => setValueText(e.target.value)} aria-label="Number" />
            </Field>
            <Field label="Bit position k (0-7)">
              <TextInput type="number" value={kText} onChange={(e) => setKText(e.target.value)} aria-label="Bit position" />
            </Field>
          </div>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Check
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={kthBitCheckLearnInfo} complexity={kthBitCheckOperation.complexity} />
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
          <KthBitVisualizer state={displayState} />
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

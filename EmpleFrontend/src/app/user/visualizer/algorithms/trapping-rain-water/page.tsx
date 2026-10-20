"use client";

import { useMemo, useState, useEffect } from "react";
import { Dices, RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { TrappingRainWaterVisualizer } from "@/components/visualizers/TrappingRainWaterVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { trappingRainWaterOperation } from "@/lib/topics/trapping-rain-water/engine";
import { trappingRainWaterLearnInfo } from "@/lib/topics/trapping-rain-water/meta";
import type { TrappingRainWaterState } from "@/lib/topics/trapping-rain-water/types";

const topic = findTopic("trapping-rain-water")!;

function parseArray(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  return nums.some((n) => Number.isNaN(n) || n < 0) ? null : nums;
}

function randomHeights(): number[] {
  return Array.from({ length: 10 + Math.floor(Math.random() * 3) }, () => Math.floor(Math.random() * 6));
}

export default function TrappingRainWaterPage() {
  const [heightsText, setHeightsText] = useState("0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<TrappingRainWaterState>();
  const originalCode = trappingRainWaterOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return trappingRainWaterOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const heights = parseArray(heightsText);
    if (!heights) {
      setError("Enter a comma-separated list of non-negative heights.");
      return;
    }
    setError(null);
    const trace = trappingRainWaterOperation.run({ heights });
    player.loadTrace(trace);
  }

  function randomize() {
    setHeightsText(randomHeights().join(", "));
    setError(null);
    player.loadTrace(null);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsed = parseArray(heightsText) ?? [];
  const displayState: TrappingRainWaterState = player.currentStep?.state ?? {
    heights: parsed, left: 0, right: Math.max(parsed.length - 1, 0), leftMax: 0, rightMax: 0, trappedAt: new Array(parsed.length).fill(0), totalTrapped: 0,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Trapping Rain Water</h2>
          <p className="text-xs text-text-secondary">{trappingRainWaterOperation.description}</p>

          <Field label="Bar heights (comma-separated)">
            <TextInput value={heightsText} onChange={(e) => setHeightsText(e.target.value)} aria-label="Heights" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Compute
            </PrimaryButton>
            <SecondaryButton onClick={randomize}>
              <Dices size={14} className="mr-1 inline" /> Randomize
            </SecondaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={trappingRainWaterLearnInfo} complexity={trappingRainWaterOperation.complexity} />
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
          <TrappingRainWaterVisualizer state={displayState} />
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

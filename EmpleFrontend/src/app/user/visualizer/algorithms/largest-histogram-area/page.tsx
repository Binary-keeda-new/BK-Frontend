"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, Dices, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { HistogramVisualizer } from "@/components/visualizers/HistogramVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { largestHistogramAreaOperation } from "@/lib/topics/largest-histogram-area/engine";
import { largestHistogramAreaLearnInfo } from "@/lib/topics/largest-histogram-area/meta";
import type { HistogramState } from "@/lib/topics/largest-histogram-area/types";

const topic = findTopic("largest-histogram-area")!;

function parseHeights(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  return nums.some((n) => Number.isNaN(n) || n < 0) ? null : nums;
}

function randomHeights(): number[] {
  return Array.from({ length: 7 }, () => Math.floor(Math.random() * 9) + 1);
}

export default function LargestHistogramAreaPage() {
  const [heightsText, setHeightsText] = useState("2, 1, 5, 6, 2, 3");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<HistogramState>();
  const originalCode = largestHistogramAreaOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return largestHistogramAreaOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const heights = parseHeights(heightsText);
    if (!heights) {
      setError("Enter a comma-separated list of non-negative bar heights.");
      return;
    }
    if (heights.length > 10) {
      setError("Please use 10 or fewer bars so the chart stays readable.");
      return;
    }
    setError(null);
    player.loadTrace(largestHistogramAreaOperation.run({ heights }));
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

  const parsed = parseHeights(heightsText) ?? [];
  const displayState: HistogramState = player.currentStep?.state ?? {
    heights: parsed,
    index: null,
    stack: [],
    maxArea: 0,
    bestRange: null,
    bestHeight: null,
    highlightId: null,
    kind: "none",
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Largest Rectangle in a Histogram</h2>
          <p className="text-xs text-text-secondary">{largestHistogramAreaOperation.description}</p>

          <Field label="Bar heights (comma-separated)" hint="Up to 10 values">
            <TextInput value={heightsText} onChange={(e) => setHeightsText(e.target.value)} aria-label="Bar heights" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Find
            </PrimaryButton>
            <SecondaryButton onClick={randomize}>
              <Dices size={14} className="mr-1 inline" /> Randomize
            </SecondaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={largestHistogramAreaLearnInfo} complexity={largestHistogramAreaOperation.complexity} />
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
          <HistogramVisualizer state={displayState} />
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

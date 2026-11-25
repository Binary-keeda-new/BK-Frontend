"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { RottenOrangesVisualizer } from "@/components/visualizers/RottenOrangesVisualizer";
import { PrimaryButton, SecondaryButton } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { rottenOrangesOperation } from "@/lib/topics/rotten-oranges/engine";
import { rottenOrangesLearnInfo } from "@/lib/topics/rotten-oranges/meta";
import type { RottenOrangesState, Cell } from "@/lib/topics/rotten-oranges/types";

const topic = findTopic("rotten-oranges")!;

// A 5x5 grid chosen to show off the full algorithm: a multi-minute spread
// through a connected region, cells skipped for being out of bounds / empty /
// already rotten, AND a fresh orange at (1, 4) that's walled off by "empty"
// cells on every side — it can never rot, so the run ends in the -1 case.
const SEED_GRID: Cell[][] = [
  ["rotten", "fresh", "fresh", "empty", "empty"],
  ["fresh", "fresh", "empty", "empty", "fresh"],
  ["fresh", "empty", "empty", "empty", "empty"],
  ["fresh", "fresh", "fresh", "empty", "empty"],
  ["empty", "empty", "empty", "empty", "empty"],
];

export default function RottenOrangesPage() {
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<RottenOrangesState>();
  const originalCode = rottenOrangesOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return rottenOrangesOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    player.loadTrace(rottenOrangesOperation.run({ grid: SEED_GRID }));
  }

  function reset() {
    player.loadTrace(null);
  }

  const freshCount = SEED_GRID.flat().filter((c) => c === "fresh").length;

  const displayState: RottenOrangesState = player.currentStep?.state ?? {
    grid: SEED_GRID,
    minute: 0,
    freshRemaining: freshCount,
    justRotted: [],
    result: null,
    currentCell: null,
    checkingCell: null,
    checkPass: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Rotten Oranges</h2>
          <p className="text-xs text-text-secondary">{rottenOrangesOperation.description}</p>
          <p className="text-[11px] text-text-muted">
            Seed grid: 5×5, fixed for this demo. One fresh orange is sealed off by empty cells — expected answer: -1.
          </p>

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Run
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={rottenOrangesLearnInfo} complexity={rottenOrangesOperation.complexity} />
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
          <RottenOrangesVisualizer state={displayState} />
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

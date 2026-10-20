"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { MatrixVisualizer } from "@/components/visualizers/MatrixVisualizer";
import { PrimaryButton, SecondaryButton } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { floydWarshallOperation } from "@/lib/topics/floyd-warshall/engine";
import { floydWarshallLearnInfo } from "@/lib/topics/floyd-warshall/meta";
import type { FloydWarshallState } from "@/lib/topics/floyd-warshall/types";

const topic = findTopic("floyd-warshall")!;

const VERTICES = [1, 2, 3, 4];
const EDGES = [
  { from: 1, to: 2, weight: 3 },
  { from: 1, to: 4, weight: 7 },
  { from: 2, to: 1, weight: 8 },
  { from: 2, to: 3, weight: 2 },
  { from: 3, to: 1, weight: 5 },
  { from: 3, to: 4, weight: 1 },
  { from: 4, to: 1, weight: 2 },
];

export default function FloydWarshallPage() {
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<FloydWarshallState>();
  const originalCode = floydWarshallOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return floydWarshallOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    player.loadTrace(floydWarshallOperation.run({ vertices: VERTICES, edges: EDGES }));
  }

  function reset() {
    player.loadTrace(null);
  }

  const initialMatrix = VERTICES.map((vi) =>
    VERTICES.map((vj) => {
      if (vi === vj) return 0;
      const e = EDGES.find((e) => e.from === vi && e.to === vj);
      return e ? e.weight : Infinity;
    })
  );

  const displayState: FloydWarshallState = player.currentStep?.state ?? {
    vertices: VERTICES,
    matrix: initialMatrix,
    k: null,
    i: null,
    j: null,
    improved: false,
  };

  const cells = displayState.matrix.map((row) => row.map((v) => (v === Infinity ? "∞" : v)));

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Floyd-Warshall</h2>
          <p className="text-xs text-text-secondary">{floydWarshallOperation.description}</p>
          <p className="text-[11px] text-text-muted">Seed graph: 4 vertices, directed, weighted — fixed for this demo.</p>

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Run
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={floydWarshallLearnInfo} complexity={floydWarshallOperation.complexity} />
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
          {displayState.k !== null && (
            <p className="text-xs text-text-secondary">
              Intermediate vertex k = <strong className="text-brand">{displayState.k}</strong>
            </p>
          )}
          <MatrixVisualizer
            rowLabels={VERTICES}
            colLabels={VERTICES}
            cells={cells}
            highlightCell={(r, c) => {
              const vi = VERTICES[r];
              const vj = VERTICES[c];
              if (vi === displayState.i && vj === displayState.j) {
                return displayState.improved ? "updated" : "active";
              }
              return "none";
            }}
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

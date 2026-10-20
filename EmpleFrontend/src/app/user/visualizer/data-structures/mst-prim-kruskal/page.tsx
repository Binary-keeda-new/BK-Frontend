"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { WeightedGraphVisualizer } from "@/components/visualizers/WeightedGraphVisualizer";
import { PrimaryButton, SecondaryButton, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { mstOperations } from "@/lib/topics/mst-prim-kruskal/operations";
import { mstLearnInfo } from "@/lib/topics/mst-prim-kruskal/meta";
import type { MSTState } from "@/lib/topics/mst-prim-kruskal/types";
import type { WeightedEdge } from "@/lib/topics/_shared/weightedGraph";

const topic = findTopic("mst-prim-kruskal")!;

const VERTICES = [1, 2, 3, 4, 5];
const EDGES: WeightedEdge[] = [
  { from: 1, to: 2, weight: 2 },
  { from: 1, to: 3, weight: 3 },
  { from: 2, to: 3, weight: 1 },
  { from: 2, to: 4, weight: 4 },
  { from: 3, to: 4, weight: 5 },
  { from: 3, to: 5, weight: 6 },
  { from: 4, to: 5, weight: 7 },
];

type OpId = "prims" | "kruskals";

export default function MstPage() {
  const [opId, setOpId] = useState<OpId>("prims");
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<MSTState>();
  const operation = mstOperations.find((o) => o.id === opId)!;
  const originalCode = operation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return operation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, operation, language]);

  function run() {
    player.loadTrace(operation.run({ vertices: VERTICES, edges: EDGES }));
  }

  function reset() {
    player.loadTrace(null);
  }

  const displayState: MSTState = player.currentStep?.state ?? {
    vertices: VERTICES,
    edges: EDGES,
    directed: false,
    distances: {},
    visited: [],
    activeVertex: null,
    highlightEdge: null,
    frontier: [],
    mstEdges: [],
    totalWeight: 0,
    rejected: false,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Minimum Spanning Tree</h2>
          <OperationTabs
            options={mstOperations.map((o) => ({ id: o.id as OpId, label: o.label }))}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Run
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={mstLearnInfo} complexity={operation.complexity} />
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
          loadToken={`${language}:${opId}`}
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
          <WeightedGraphVisualizer state={displayState} confirmedEdges={displayState.mstEdges} />
          <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
            MST weight so far: <strong className="font-mono text-brand">{displayState.totalWeight}</strong>
          </div>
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

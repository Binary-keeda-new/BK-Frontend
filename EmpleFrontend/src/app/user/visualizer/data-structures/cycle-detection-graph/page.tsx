"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { GraphVisualizer } from "@/components/visualizers/GraphVisualizer";
import { PrimaryButton, SecondaryButton, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { cycleDetectionOperation } from "@/lib/topics/cycle-detection-graph/engine";
import { cycleDetectionLearnInfo } from "@/lib/topics/cycle-detection-graph/meta";
import type { CycleDetectionState } from "@/lib/topics/cycle-detection-graph/types";

const topic = findTopic("cycle-detection-graph")!;

const UNDIRECTED_VERTICES = [1, 2, 3, 4, 5];
const UNDIRECTED_EDGES: [number, number][] = [
  [1, 2],
  [2, 3],
  [3, 1],
  [3, 4],
  [4, 5],
];
const DIRECTED_VERTICES = [1, 2, 3, 4];
const DIRECTED_EDGES: [number, number][] = [
  [1, 2],
  [2, 3],
  [3, 1],
  [3, 4],
];

type DirectedOpt = "undirected" | "directed";

export default function CycleDetectionPage() {
  const [directed, setDirected] = useState<DirectedOpt>("undirected");
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<CycleDetectionState>();
  const originalCode = cycleDetectionOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return cycleDetectionOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const isDirected = directed === "directed";
    const trace = cycleDetectionOperation.run({
      vertices: isDirected ? DIRECTED_VERTICES : UNDIRECTED_VERTICES,
      edges: isDirected ? DIRECTED_EDGES : UNDIRECTED_EDGES,
      directed: isDirected,
    });
    player.loadTrace(trace);
  }

  function reset() {
    player.loadTrace(null);
  }

  const isDirected = directed === "directed";
  const baseVertices = isDirected ? DIRECTED_VERTICES : UNDIRECTED_VERTICES;
  const baseEdges = isDirected ? DIRECTED_EDGES : UNDIRECTED_EDGES;

  const displayState: CycleDetectionState = player.currentStep?.state ?? {
    vertices: baseVertices,
    edges: baseEdges,
    directed: isDirected,
    visited: [],
    activeVertex: null,
    frontier: [],
    order: [],
    highlightEdge: null,
    cycleFound: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Cycle Detection</h2>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-text-secondary">Graph type</span>
            <OperationTabs<DirectedOpt>
              options={[
                { id: "undirected", label: "Undirected" },
                { id: "directed", label: "Directed" },
              ]}
              value={directed}
              onChange={(v) => {
                setDirected(v);
                player.loadTrace(null);
              }}
            />
          </div>

          <p className="text-xs text-text-secondary">{cycleDetectionOperation.description}</p>
          <p className="text-[11px] text-text-muted">
            Seed graph: {baseVertices.join(", ")} with edges{" "}
            {baseEdges.map(([a, b]) => `${a}${isDirected ? "→" : "-"}${b}`).join(", ")}.{" "}
            {isDirected ? "Contains the cycle 1→2→3→1." : "Contains the cycle 1-2-3-1."}
          </p>

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Run
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={cycleDetectionLearnInfo} complexity={cycleDetectionOperation.complexity} />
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
          <GraphVisualizer state={displayState} />
          {displayState.cycleFound !== null && (
            <div
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                displayState.cycleFound ? "bg-accent-red/15 text-accent-red" : "bg-accent-green/15 text-accent-green"
              }`}
            >
              {displayState.cycleFound ? "Cycle found!" : "No cycle — the graph is acyclic."}
            </div>
          )}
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

"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { WeightedGraphVisualizer } from "@/components/visualizers/WeightedGraphVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { bellmanFordOperation } from "@/lib/topics/bellman-ford/engine";
import { bellmanFordLearnInfo } from "@/lib/topics/bellman-ford/meta";
import type { BellmanFordState } from "@/lib/topics/bellman-ford/types";
import type { WeightedEdge } from "@/lib/topics/_shared/weightedGraph";

const topic = findTopic("bellman-ford")!;

// Classic CLRS example: has a negative edge (2->5 weight -4) but no negative cycle.
const VERTICES = [1, 2, 3, 4, 5];
const EDGES: WeightedEdge[] = [
  { from: 1, to: 2, weight: 6 },
  { from: 1, to: 3, weight: 7 },
  { from: 2, to: 3, weight: 8 },
  { from: 2, to: 4, weight: 5 },
  { from: 2, to: 5, weight: -4 },
  { from: 3, to: 4, weight: -3 },
  { from: 3, to: 5, weight: 9 },
  { from: 4, to: 2, weight: -2 },
  { from: 5, to: 4, weight: 7 },
];

export default function BellmanFordPage() {
  const [sourceInput, setSourceInput] = useState("1");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<BellmanFordState>();
  const originalCode = bellmanFordOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return bellmanFordOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    setError(null);
    const source = parseInt(sourceInput, 10);
    if (Number.isNaN(source) || !VERTICES.includes(source)) {
      setError(`Enter a vertex from ${VERTICES.join(", ")}.`);
      return;
    }
    const trace = bellmanFordOperation.run({ vertices: VERTICES, edges: EDGES, directed: true, source });
    player.loadTrace(trace);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: BellmanFordState = player.currentStep?.state ?? {
    vertices: VERTICES,
    edges: EDGES,
    directed: true,
    distances: Object.fromEntries(VERTICES.map((v) => [v, v === 1 ? 0 : Infinity])),
    visited: [],
    activeVertex: null,
    highlightEdge: null,
    frontier: [],
    negativeCycle: null,
    pass: 0,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Bellman-Ford</h2>
          <p className="text-xs text-text-secondary">{bellmanFordOperation.description}</p>
          <p className="text-[11px] text-text-muted">This seed graph includes a negative edge (2 → 5, weight -4) but no negative cycle.</p>

          <Field label="Source vertex">
            <TextInput type="number" value={sourceInput} onChange={(e) => setSourceInput(e.target.value)} aria-label="Source vertex" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Run
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={bellmanFordLearnInfo} complexity={bellmanFordOperation.complexity} />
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
          <WeightedGraphVisualizer state={displayState} />
          {displayState.negativeCycle !== null && (
            <div
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                displayState.negativeCycle ? "bg-accent-red/15 text-accent-red" : "bg-accent-green/15 text-accent-green"
              }`}
            >
              {displayState.negativeCycle ? "Negative cycle detected!" : "No negative cycle."}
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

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
import { dijkstraOperation } from "@/lib/topics/dijkstra/engine";
import { dijkstraLearnInfo } from "@/lib/topics/dijkstra/meta";
import type { DijkstraState } from "@/lib/topics/dijkstra/types";
import type { WeightedEdge } from "@/lib/topics/_shared/weightedGraph";

const topic = findTopic("dijkstra")!;

const VERTICES = [1, 2, 3, 4, 5, 6];
const EDGES: WeightedEdge[] = [
  { from: 1, to: 2, weight: 7 },
  { from: 1, to: 3, weight: 9 },
  { from: 1, to: 6, weight: 14 },
  { from: 2, to: 3, weight: 10 },
  { from: 2, to: 4, weight: 15 },
  { from: 3, to: 4, weight: 11 },
  { from: 3, to: 6, weight: 2 },
  { from: 4, to: 5, weight: 6 },
  { from: 5, to: 6, weight: 9 },
];

export default function DijkstraPage() {
  const [sourceInput, setSourceInput] = useState("1");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<DijkstraState>();
  const originalCode = dijkstraOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return dijkstraOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    setError(null);
    const source = parseInt(sourceInput, 10);
    if (Number.isNaN(source) || !VERTICES.includes(source)) {
      setError(`Enter a vertex from ${VERTICES.join(", ")}.`);
      return;
    }
    const trace = dijkstraOperation.run({ vertices: VERTICES, edges: EDGES, directed: false, source });
    player.loadTrace(trace);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: DijkstraState = player.currentStep?.state ?? {
    vertices: VERTICES,
    edges: EDGES,
    directed: false,
    distances: Object.fromEntries(VERTICES.map((v) => [v, v === 1 ? 0 : Infinity])),
    visited: [],
    activeVertex: null,
    highlightEdge: null,
    frontier: [],
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Dijkstra&apos;s Algorithm</h2>
          <p className="text-xs text-text-secondary">{dijkstraOperation.description}</p>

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

          <ComplexityPanel learn={dijkstraLearnInfo} complexity={dijkstraOperation.complexity} />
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

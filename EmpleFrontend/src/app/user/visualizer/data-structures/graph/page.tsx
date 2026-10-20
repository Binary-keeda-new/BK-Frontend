"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { GraphVisualizer } from "@/components/visualizers/GraphVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { graphOperations } from "@/lib/topics/graph/operations";
import { graphLearnInfo } from "@/lib/topics/graph/meta";
import type { GraphState } from "@/lib/topics/graph/types";

const topic = findTopic("graph")!;

// Seed graph: vertex 6 is intentionally disconnected, so BFS/DFS from vertex 1
// only reach {1,2,3,4,5} and 6 is left unvisited — demonstrating that traversal
// only covers the connected component of the start vertex.
const INITIAL_VERTICES = [1, 2, 3, 4, 5, 6];
const INITIAL_EDGES: [number, number][] = [
  [1, 2],
  [1, 3],
  [2, 4],
  [3, 4],
  [4, 5],
];

type OpId = "add-vertex" | "add-edge" | "remove-edge" | "bfs" | "dfs";
type DirectedOpt = "undirected" | "directed";

export default function GraphPage() {
  const [opId, setOpId] = useState<OpId>("bfs");
  const [vertices, setVertices] = useState<number[]>(INITIAL_VERTICES);
  const [edges, setEdges] = useState<[number, number][]>(INITIAL_EDGES);
  const [directed, setDirected] = useState(false);

  const [newVertexInput, setNewVertexInput] = useState("7");
  const [fromInput, setFromInput] = useState("1");
  const [toInput, setToInput] = useState("5");
  const [startInput, setStartInput] = useState("1");

  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<GraphState>();
  const operation = graphOperations.find((o) => o.id === opId)!;
  const originalCode = operation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return operation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, operation, language]);

  function execute() {
    setError(null);
    let trace;

    if (opId === "add-vertex") {
      const newVertex = parseInt(newVertexInput, 10);
      if (Number.isNaN(newVertex)) {
        setError("Enter a valid numeric vertex label.");
        return;
      }
      trace = operation.run({ vertices, edges, directed, newVertex });
    } else if (opId === "add-edge" || opId === "remove-edge") {
      const from = parseInt(fromInput, 10);
      const to = parseInt(toInput, 10);
      if (Number.isNaN(from) || Number.isNaN(to)) {
        setError("Enter valid numeric endpoints.");
        return;
      }
      trace = operation.run({ vertices, edges, directed, from, to });
    } else {
      const start = parseInt(startInput, 10);
      if (Number.isNaN(start)) {
        setError("Enter a valid numeric start vertex.");
        return;
      }
      trace = operation.run({ vertices, edges, directed, start });
    }

    const lastStep = trace.steps[trace.steps.length - 1];
    if (lastStep.tag === "error") {
      setError(lastStep.explanation);
    } else if (opId === "add-vertex" || opId === "add-edge" || opId === "remove-edge") {
      setVertices(lastStep.state.vertices);
      setEdges(lastStep.state.edges);
    }
    player.loadTrace(trace);
  }

  function reset() {
    setVertices(INITIAL_VERTICES);
    setEdges(INITIAL_EDGES);
    setDirected(false);
    setError(null);
    player.loadTrace(null);
  }

  const displayState: GraphState =
    player.currentStep?.state ?? {
      vertices,
      edges,
      directed,
      visited: [],
      activeVertex: null,
      frontier: [],
      order: [],
      highlightEdge: null,
    };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Graph Operations</h2>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-text-secondary">Edge type</span>
            <OperationTabs<DirectedOpt>
              options={[
                { id: "undirected", label: "Undirected" },
                { id: "directed", label: "Directed" },
              ]}
              value={directed ? "directed" : "undirected"}
              onChange={(v) => {
                setDirected(v === "directed");
                setError(null);
                player.loadTrace(null);
              }}
            />
          </div>

          <OperationTabs
            options={graphOperations.map((o) => ({ id: o.id as OpId, label: o.label }))}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          {opId === "add-vertex" && (
            <Field label="New vertex label">
              <TextInput
                type="number"
                value={newVertexInput}
                onChange={(e) => setNewVertexInput(e.target.value)}
                aria-label="New vertex label"
              />
            </Field>
          )}

          {(opId === "add-edge" || opId === "remove-edge") && (
            <div className="grid grid-cols-2 gap-2">
              <Field label="From">
                <TextInput type="number" value={fromInput} onChange={(e) => setFromInput(e.target.value)} aria-label="From vertex" />
              </Field>
              <Field label="To">
                <TextInput type="number" value={toInput} onChange={(e) => setToInput(e.target.value)} aria-label="To vertex" />
              </Field>
            </div>
          )}

          {(opId === "bfs" || opId === "dfs") && (
            <Field label="Start vertex">
              <TextInput type="number" value={startInput} onChange={(e) => setStartInput(e.target.value)} aria-label="Start vertex" />
            </Field>
          )}

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={execute}>Execute</PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={graphLearnInfo} complexity={operation.complexity} />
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
          <GraphVisualizer state={displayState} />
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

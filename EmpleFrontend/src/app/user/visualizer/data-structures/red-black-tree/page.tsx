"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import { RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { RedBlackTreeVisualizer } from "@/components/visualizers/RedBlackTreeVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { redBlackTreeOperations } from "@/lib/topics/red-black-tree/operations";
import { redBlackTreeLearnInfo } from "@/lib/topics/red-black-tree/meta";
import { runInsert } from "@/lib/topics/red-black-tree/engine";
import type { RedBlackTreeState, RBNode } from "@/lib/topics/red-black-tree/types";

const topic = findTopic("red-black-tree")!;
// Run through the real insert algorithm (fixup included) rather than hand-
// constructing colors/structure, so the seed tree is guaranteed valid.
const SEED_VALUES = [10, 18, 7, 15, 16, 30, 25, 40, 60, 2];

type OpId = "insert" | "search" | "delete";

function makeInitialTree(): { nodesById: Record<number, RBNode>; rootId: number | null; nextId: number } {
  let nodesById: Record<number, RBNode> = {};
  let rootId: number | null = null;
  let nextId = 1;
  for (const value of SEED_VALUES) {
    const trace = runInsert({ nodesById, rootId, value, newId: nextId });
    const last = trace.steps[trace.steps.length - 1];
    nodesById = last.state.nodesById;
    rootId = last.state.rootId;
    nextId++;
  }
  return { nodesById, rootId, nextId };
}

export default function RedBlackTreePage() {
  const [opId, setOpId] = useState<OpId>("insert");
  const initial = useRef(makeInitialTree()).current;
  const [nodesById, setNodesById] = useState<Record<number, RBNode>>(initial.nodesById);
  const [rootId, setRootId] = useState<number | null>(initial.rootId);
  const nextIdRef = useRef(initial.nextId);
  const [valueInput, setValueInput] = useState("45");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<RedBlackTreeState>();
  const operation = redBlackTreeOperations.find((o) => o.id === opId)!;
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
    const val = parseInt(valueInput, 10);
    if (Number.isNaN(val)) {
      setError("Enter a valid numeric value.");
      return;
    }

    let trace;
    if (opId === "insert") {
      const newId = nextIdRef.current;
      trace = operation.run({ nodesById, rootId, value: val, newId });
      nextIdRef.current += 1;
    } else if (opId === "search") {
      trace = operation.run({ nodesById, rootId, target: val });
    } else {
      trace = operation.run({ nodesById, rootId, value: val });
    }

    const lastStep = trace.steps[trace.steps.length - 1];
    if (opId === "insert" || opId === "delete") {
      setNodesById(lastStep.state.nodesById);
      setRootId(lastStep.state.rootId);
    }
    player.loadTrace(trace);
  }

  function reset() {
    const fresh = makeInitialTree();
    setNodesById(fresh.nodesById);
    setRootId(fresh.rootId);
    nextIdRef.current = fresh.nextId;
    setError(null);
    player.loadTrace(null);
  }

  const displayState: RedBlackTreeState = player.currentStep?.state ?? {
    nodesById,
    rootId,
    highlightIds: [],
    highlightKind: "none",
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Red-Black Tree Operations</h2>
          <OperationTabs
            options={redBlackTreeOperations.map((o) => ({ id: o.id as OpId, label: o.label }))}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          <Field label={opId === "search" ? "Target value" : "Value"}>
            <TextInput type="number" value={valueInput} onChange={(e) => setValueInput(e.target.value)} aria-label="Value" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={execute}>Execute</PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={redBlackTreeLearnInfo} complexity={operation.complexity} />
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
          <RedBlackTreeVisualizer state={displayState} />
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

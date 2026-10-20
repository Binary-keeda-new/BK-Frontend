"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import { RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { LinkedListVisualizer } from "@/components/visualizers/LinkedListVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { getOperationsForVariant } from "@/lib/topics/linked-list/operations";
import { linkedListLearnInfo, doublyLinkedListLearnInfo, circularLinkedListLearnInfo } from "@/lib/topics/linked-list/meta";
import type { LinkedListState, LinkedListNode, LinkedListVariant } from "@/lib/topics/linked-list/types";

const topic = findTopic("linked-list")!;
const INITIAL_VALUES = [10, 20, 30];

type OpId = "insert" | "delete" | "search" | "traverse";

const VARIANT_OPTIONS: { id: LinkedListVariant; label: string }[] = [
  { id: "singly", label: "Singly" },
  { id: "doubly", label: "Doubly" },
  { id: "circular", label: "Circular" },
];

const LEARN_BY_VARIANT: Record<LinkedListVariant, typeof linkedListLearnInfo> = {
  singly: linkedListLearnInfo,
  doubly: doublyLinkedListLearnInfo,
  circular: circularLinkedListLearnInfo,
};

function makeInitialNodes(): LinkedListNode[] {
  return INITIAL_VALUES.map((v, i) => ({ id: i + 1, value: v }));
}

export default function LinkedListPage() {
  const [variant, setVariant] = useState<LinkedListVariant>("singly");
  const [opId, setOpId] = useState<OpId>("insert");
  const [nodes, setNodes] = useState<LinkedListNode[]>(makeInitialNodes);
  const nextIdRef = useRef(INITIAL_VALUES.length + 1);
  const [indexInput, setIndexInput] = useState("0");
  const [valueInput, setValueInput] = useState("5");
  const [targetInput, setTargetInput] = useState("20");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<LinkedListState>();
  const operations = useMemo(() => getOperationsForVariant(variant), [variant]);
  const operation = operations.find((o) => o.id === opId)!;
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
    if (opId === "insert") {
      const idx = parseInt(indexInput, 10);
      const val = parseInt(valueInput, 10);
      if (Number.isNaN(idx) || Number.isNaN(val)) {
        setError("Enter valid numeric position and value.");
        return;
      }
      const newId = nextIdRef.current;
      trace = operation.run({ nodes, index: idx, value: val, newId });
      if (trace.steps[trace.steps.length - 1].tag !== "error") {
        nextIdRef.current += 1;
      }
    } else if (opId === "delete") {
      const idx = parseInt(indexInput, 10);
      if (Number.isNaN(idx)) {
        setError("Enter a valid numeric position.");
        return;
      }
      trace = operation.run({ nodes, index: idx });
    } else if (opId === "search") {
      const target = parseInt(targetInput, 10);
      if (Number.isNaN(target)) {
        setError("Enter a valid numeric target.");
        return;
      }
      trace = operation.run({ nodes, target });
    } else {
      trace = operation.run({ nodes });
    }

    const lastStep = trace.steps[trace.steps.length - 1];
    if (lastStep.tag === "error") {
      setError(lastStep.explanation);
    } else if (opId === "insert" || opId === "delete") {
      setNodes(lastStep.state.nodes);
    }
    player.loadTrace(trace);
  }

  function reset() {
    setNodes(makeInitialNodes());
    nextIdRef.current = INITIAL_VALUES.length + 1;
    setError(null);
    player.loadTrace(null);
  }

  const displayState: LinkedListState = player.currentStep?.state ?? { nodes, highlightIds: [], highlightKind: "none" };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Linked List Operations</h2>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-text-secondary">List type</span>
            <OperationTabs
              options={VARIANT_OPTIONS}
              value={variant}
              onChange={(v) => {
                setVariant(v);
                setError(null);
                player.loadTrace(null);
              }}
            />
          </div>

          <OperationTabs
            options={operations.map((o) => ({ id: o.id as OpId, label: o.label }))}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          {(opId === "insert" || opId === "delete") && (
            <Field label="Position" hint={`0 to ${opId === "insert" ? nodes.length : Math.max(nodes.length - 1, 0)}`}>
              <TextInput type="number" value={indexInput} onChange={(e) => setIndexInput(e.target.value)} aria-label="Position" />
            </Field>
          )}
          {opId === "insert" && (
            <Field label="Value">
              <TextInput type="number" value={valueInput} onChange={(e) => setValueInput(e.target.value)} aria-label="Value" />
            </Field>
          )}
          {opId === "search" && (
            <Field label="Target value">
              <TextInput type="number" value={targetInput} onChange={(e) => setTargetInput(e.target.value)} aria-label="Target value" />
            </Field>
          )}

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={execute}>Execute</PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={LEARN_BY_VARIANT[variant]} complexity={operation.complexity} />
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
          loadToken={`${variant}:${language}:${opId}`}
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
          <LinkedListVisualizer state={displayState} variant={variant} />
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

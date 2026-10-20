"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { SegmentTreeVisualizer } from "@/components/visualizers/SegmentTreeVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { segmentTreeOperations } from "@/lib/topics/segment-tree/operations";
import { segmentTreeLearnInfo } from "@/lib/topics/segment-tree/meta";
import { runBuild } from "@/lib/topics/segment-tree/engine";
import type { SegmentTreeState, SegTreeNode } from "@/lib/topics/segment-tree/types";

const topic = findTopic("segment-tree")!;
const INITIAL_ARRAY = [3, 1, 4, 1, 5, 9, 2, 6];

type OpId = "build" | "query" | "update";

function parseArray(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  return nums.some(Number.isNaN) ? null : nums;
}

function buildInitialTree(array: number[]) {
  const trace = runBuild({ array });
  const last = trace.steps[trace.steps.length - 1];
  return { nodesById: last.state.nodesById, rootId: last.state.rootId };
}

export default function SegmentTreePage() {
  const [opId, setOpId] = useState<OpId>("query");
  const [baseArray, setBaseArray] = useState<number[]>(INITIAL_ARRAY);
  const [tree, setTree] = useState<{ nodesById: Record<number, SegTreeNode>; rootId: number | null }>(() => buildInitialTree(INITIAL_ARRAY));
  const [arrayText, setArrayText] = useState(INITIAL_ARRAY.join(", "));
  const [lInput, setLInput] = useState("1");
  const [rInput, setRInput] = useState("4");
  const [indexInput, setIndexInput] = useState("2");
  const [valueInput, setValueInput] = useState("10");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<SegmentTreeState>();
  const operation = segmentTreeOperations.find((o) => o.id === opId)!;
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
    if (opId === "build") {
      const arr = parseArray(arrayText);
      if (!arr) {
        setError("Enter a comma-separated list of numbers.");
        return;
      }
      trace = operation.run({ array: arr });
    } else if (opId === "query") {
      const l = parseInt(lInput, 10);
      const r = parseInt(rInput, 10);
      if (Number.isNaN(l) || Number.isNaN(r)) {
        setError("Enter valid numeric l and r.");
        return;
      }
      trace = operation.run({ array: baseArray, nodesById: tree.nodesById, rootId: tree.rootId, l, r });
    } else {
      const idx = parseInt(indexInput, 10);
      const val = parseInt(valueInput, 10);
      if (Number.isNaN(idx) || Number.isNaN(val)) {
        setError("Enter valid numeric index and value.");
        return;
      }
      trace = operation.run({ array: baseArray, nodesById: tree.nodesById, rootId: tree.rootId, index: idx, value: val });
    }

    const lastStep = trace.steps[trace.steps.length - 1];
    if (lastStep.tag === "error") {
      setError(lastStep.explanation);
    } else if (opId === "build" || opId === "update") {
      setBaseArray(lastStep.state.array);
      setTree({ nodesById: lastStep.state.nodesById, rootId: lastStep.state.rootId });
    }
    player.loadTrace(trace);
  }

  function reset() {
    setBaseArray(INITIAL_ARRAY);
    setTree(buildInitialTree(INITIAL_ARRAY));
    setArrayText(INITIAL_ARRAY.join(", "));
    setError(null);
    player.loadTrace(null);
  }

  const displayState: SegmentTreeState = player.currentStep?.state ?? {
    array: baseArray,
    nodesById: tree.nodesById,
    rootId: tree.rootId,
    highlightIds: [],
    highlightKind: "none",
    queryRange: null,
    queryResult: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Segment Tree Operations</h2>
          <OperationTabs
            options={segmentTreeOperations.map((o) => ({ id: o.id as OpId, label: o.label }))}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          {opId === "build" && (
            <Field label="Array (comma-separated)">
              <TextInput value={arrayText} onChange={(e) => setArrayText(e.target.value)} aria-label="Array values" />
            </Field>
          )}
          {opId === "query" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="l" hint={`0 to ${Math.max(baseArray.length - 1, 0)}`}>
                <TextInput type="number" value={lInput} onChange={(e) => setLInput(e.target.value)} aria-label="Range start l" />
              </Field>
              <Field label="r" hint={`0 to ${Math.max(baseArray.length - 1, 0)}`}>
                <TextInput type="number" value={rInput} onChange={(e) => setRInput(e.target.value)} aria-label="Range end r" />
              </Field>
            </div>
          )}
          {opId === "update" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Index" hint={`0 to ${Math.max(baseArray.length - 1, 0)}`}>
                <TextInput type="number" value={indexInput} onChange={(e) => setIndexInput(e.target.value)} aria-label="Index" />
              </Field>
              <Field label="Value">
                <TextInput type="number" value={valueInput} onChange={(e) => setValueInput(e.target.value)} aria-label="Value" />
              </Field>
            </div>
          )}

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={execute}>Execute</PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={segmentTreeLearnInfo} complexity={operation.complexity} />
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
          <SegmentTreeVisualizer state={displayState} />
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

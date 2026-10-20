"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { TreeVisualizer, TreeLegend } from "@/components/visualizers/TreeVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { kthSmallestOperation } from "@/lib/topics/kth-smallest-bst/engine";
import { kthSmallestLearnInfo } from "@/lib/topics/kth-smallest-bst/meta";
import { seedTree, type NodesById } from "@/lib/topics/tree-shared";
import { runInsert } from "@/lib/topics/bst/engine";
import type { KthSmallestState } from "@/lib/topics/kth-smallest-bst/types";

const topic = findTopic("kth-smallest-bst")!;

export default function KthSmallestBstPage() {
  const seed = seedTree();
  const [nodesById, setNodesById] = useState<NodesById>(seed.nodesById);
  const [rootId, setRootId] = useState<number | null>(seed.rootId);
  const nextIdRef = useRef(seed.nextId);
  const [insertValue, setInsertValue] = useState("35");
  const [kInput, setKInput] = useState("4");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<KthSmallestState>();
  const originalCode = kthSmallestOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return kthSmallestOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function insert() {
    const val = parseInt(insertValue, 10);
    if (Number.isNaN(val)) {
      setError("Enter a valid numeric value.");
      return;
    }
    setError(null);
    const trace = runInsert({ nodesById, rootId, value: val, newId: nextIdRef.current });
    const last = trace.steps[trace.steps.length - 1];
    setNodesById(last.state.nodesById);
    setRootId(last.state.rootId);
    nextIdRef.current += 1;
    player.loadTrace(null);
  }

  function findKth() {
    const k = parseInt(kInput, 10);
    if (Number.isNaN(k)) {
      setError("Enter a valid numeric k.");
      return;
    }
    setError(null);
    const trace = kthSmallestOperation.run({ nodesById, rootId, k });
    if (trace.steps[trace.steps.length - 1].tag === "error") {
      setError(trace.steps[trace.steps.length - 1].explanation);
    }
    player.loadTrace(trace);
  }

  function reset() {
    const s = seedTree();
    setNodesById(s.nodesById);
    setRootId(s.rootId);
    nextIdRef.current = s.nextId;
    setError(null);
    player.loadTrace(null);
  }

  const displayState: KthSmallestState = player.currentStep?.state ?? {
    nodesById,
    rootId,
    highlightIds: [],
    visitedCount: 0,
    resultValue: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Kth Smallest Element in a BST</h2>
          <p className="text-xs text-text-secondary">{kthSmallestOperation.description}</p>

          <Field label="Insert value">
            <TextInput type="number" value={insertValue} onChange={(e) => setInsertValue(e.target.value)} aria-label="Insert value" />
          </Field>
          <Field label="k">
            <TextInput type="number" value={kInput} onChange={(e) => setKInput(e.target.value)} aria-label="k" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <SecondaryButton onClick={insert}>Insert</SecondaryButton>
            <PrimaryButton onClick={findKth}>
              <Play size={14} className="mr-1 inline" /> Find
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={kthSmallestLearnInfo} complexity={kthSmallestOperation.complexity} />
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
          <TreeVisualizer
            nodesById={displayState.nodesById}
            rootId={displayState.rootId}
            highlightIds={displayState.highlightIds}
            highlightKind={displayState.resultValue !== null ? "found" : "active"}
          />
          <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
            Visited: <strong className="font-mono text-text-primary">{displayState.visitedCount}</strong>
            {displayState.resultValue !== null && (
              <>
                {" · "}Result: <strong className="font-mono text-brand">{displayState.resultValue}</strong>
              </>
            )}
          </div>
          <TreeLegend
            items={[
              { colorClass: "border-accent-cyan bg-accent-cyan/20", label: "Visiting" },
              { colorClass: "border-accent-green bg-accent-green/30", label: "Found" },
            ]}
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

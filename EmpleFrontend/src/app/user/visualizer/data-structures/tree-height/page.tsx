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
import { heightOperation } from "@/lib/topics/tree-height/engine";
import { treeHeightLearnInfo } from "@/lib/topics/tree-height/meta";
import { seedTree, type NodesById } from "@/lib/topics/tree-shared";
import { runInsert } from "@/lib/topics/bst/engine";
import type { HeightState } from "@/lib/topics/tree-height/types";

const topic = findTopic("tree-height")!;

export default function TreeHeightPage() {
  const seed = seedTree();
  const [nodesById, setNodesById] = useState<NodesById>(seed.nodesById);
  const [rootId, setRootId] = useState<number | null>(seed.rootId);
  const nextIdRef = useRef(seed.nextId);
  const [insertValue, setInsertValue] = useState("35");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<HeightState>();
  const originalCode = heightOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return heightOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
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

  function computeHeight() {
    setError(null);
    player.loadTrace(heightOperation.run({ nodesById, rootId }));
  }

  function reset() {
    const s = seedTree();
    setNodesById(s.nodesById);
    setRootId(s.rootId);
    nextIdRef.current = s.nextId;
    setError(null);
    player.loadTrace(null);
  }

  const displayState: HeightState = player.currentStep?.state ?? {
    nodesById,
    rootId,
    highlightIds: [],
    computedHeights: {},
    resultHeight: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Height of a Tree</h2>
          <p className="text-xs text-text-secondary">{heightOperation.description}</p>

          <Field label="Insert value">
            <TextInput type="number" value={insertValue} onChange={(e) => setInsertValue(e.target.value)} aria-label="Insert value" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <SecondaryButton onClick={insert}>Insert</SecondaryButton>
            <PrimaryButton onClick={computeHeight}>
              <Play size={14} className="mr-1 inline" /> Compute Height
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={treeHeightLearnInfo} complexity={heightOperation.complexity} />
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
            highlightKind="active"
            labels={displayState.computedHeights}
          />
          {displayState.resultHeight !== null && (
            <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
              Tree height: <strong className="font-mono text-brand">{displayState.resultHeight}</strong>
            </div>
          )}
          <TreeLegend
            items={[
              { colorClass: "border-accent-cyan bg-accent-cyan/20", label: "Currently visiting" },
              { colorClass: "border-border-subtle bg-bg-surface", label: "Height label shown once computed" },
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

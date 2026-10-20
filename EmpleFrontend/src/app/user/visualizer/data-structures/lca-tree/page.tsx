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
import { lcaOperation } from "@/lib/topics/lca-tree/engine";
import { lcaLearnInfo } from "@/lib/topics/lca-tree/meta";
import { seedTree, type NodesById } from "@/lib/topics/tree-shared";
import { runInsert } from "@/lib/topics/bst/engine";
import type { LcaState } from "@/lib/topics/lca-tree/types";

const topic = findTopic("lca-tree")!;

export default function LcaTreePage() {
  const seed = seedTree();
  const [nodesById, setNodesById] = useState<NodesById>(seed.nodesById);
  const [rootId, setRootId] = useState<number | null>(seed.rootId);
  const nextIdRef = useRef(seed.nextId);
  const [insertValue, setInsertValue] = useState("35");
  const [v1, setV1] = useState("10");
  const [v2, setV2] = useState("25");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<LcaState>();
  const originalCode = lcaOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return lcaOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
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

  function findLca() {
    const a = parseInt(v1, 10);
    const b = parseInt(v2, 10);
    if (Number.isNaN(a) || Number.isNaN(b)) {
      setError("Enter two valid numeric values.");
      return;
    }
    setError(null);
    player.loadTrace(lcaOperation.run({ nodesById, rootId, v1: a, v2: b }));
  }

  function reset() {
    const s = seedTree();
    setNodesById(s.nodesById);
    setRootId(s.rootId);
    nextIdRef.current = s.nextId;
    setError(null);
    player.loadTrace(null);
  }

  const displayState: LcaState = player.currentStep?.state ?? { nodesById, rootId, highlightIds: [], lcaId: null };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Lowest Common Ancestor</h2>
          <p className="text-xs text-text-secondary">{lcaOperation.description}</p>

          <Field label="Insert value">
            <TextInput type="number" value={insertValue} onChange={(e) => setInsertValue(e.target.value)} aria-label="Insert value" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Value 1">
              <TextInput type="number" value={v1} onChange={(e) => setV1(e.target.value)} aria-label="Value 1" />
            </Field>
            <Field label="Value 2">
              <TextInput type="number" value={v2} onChange={(e) => setV2(e.target.value)} aria-label="Value 2" />
            </Field>
          </div>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <SecondaryButton onClick={insert}>Insert</SecondaryButton>
            <PrimaryButton onClick={findLca}>
              <Play size={14} className="mr-1 inline" /> Find LCA
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={lcaLearnInfo} complexity={lcaOperation.complexity} />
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
            highlightKind={displayState.lcaId !== null ? "found" : "active"}
          />
          <TreeLegend
            items={[
              { colorClass: "border-accent-cyan bg-accent-cyan/20", label: "Currently visiting" },
              { colorClass: "border-accent-green bg-accent-green/30", label: "LCA found" },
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

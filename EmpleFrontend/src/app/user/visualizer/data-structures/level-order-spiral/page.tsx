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
import { spiralOperation } from "@/lib/topics/level-order-spiral/engine";
import { spiralLearnInfo } from "@/lib/topics/level-order-spiral/meta";
import { seedTree, type NodesById } from "@/lib/topics/tree-shared";
import { runInsert } from "@/lib/topics/bst/engine";
import type { SpiralState } from "@/lib/topics/level-order-spiral/types";

const topic = findTopic("level-order-spiral")!;

function StackRow({ label, ids, nodesById }: { label: string; ids: number[]; nodesById: NodesById | null }) {
  return (
    <div>
      <div className="mb-1 text-[11px] font-semibold text-text-muted">{label}</div>
      <div className="flex min-h-[2.5rem] flex-wrap gap-1.5">
        {ids.length === 0 && <span className="text-xs text-text-muted">empty</span>}
        {nodesById &&
          ids.map((id, i) => (
            <span key={i} className="flex h-8 w-8 items-center justify-center rounded-md border-2 border-border-subtle bg-bg-surface font-mono text-xs font-bold text-text-primary">
              {nodesById[id]?.value}
            </span>
          ))}
      </div>
    </div>
  );
}

export default function LevelOrderSpiralPage() {
  const seed = seedTree();
  const [nodesById, setNodesById] = useState<NodesById>(seed.nodesById);
  const [rootId, setRootId] = useState<number | null>(seed.rootId);
  const nextIdRef = useRef(seed.nextId);
  const [insertValue, setInsertValue] = useState("35");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<SpiralState>();
  const originalCode = spiralOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return spiralOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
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

  function run() {
    setError(null);
    player.loadTrace(spiralOperation.run({ nodesById, rootId }));
  }

  function reset() {
    const s = seedTree();
    setNodesById(s.nodesById);
    setRootId(s.rootId);
    nextIdRef.current = s.nextId;
    setError(null);
    player.loadTrace(null);
  }

  const displayState: SpiralState = player.currentStep?.state ?? {
    nodesById,
    rootId,
    highlightIds: [],
    output: [],
    stack1: [],
    stack2: [],
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Spiral Level Order Traversal</h2>
          <p className="text-xs text-text-secondary">{spiralOperation.description}</p>

          <Field label="Insert value">
            <TextInput type="number" value={insertValue} onChange={(e) => setInsertValue(e.target.value)} aria-label="Insert value" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <SecondaryButton onClick={insert}>Insert</SecondaryButton>
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Traverse
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={spiralLearnInfo} complexity={spiralOperation.complexity} />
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
          />
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-border-subtle bg-bg-panel p-3">
            <StackRow label="Stack 1" ids={displayState.stack1} nodesById={displayState.nodesById} />
            <StackRow label="Stack 2" ids={displayState.stack2} nodesById={displayState.nodesById} />
          </div>
          {displayState.output.length > 0 && (
            <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
              Output: <strong className="font-mono text-brand">[{displayState.output.join(", ")}]</strong>
            </div>
          )}
          <TreeLegend items={[{ colorClass: "border-accent-cyan bg-accent-cyan/20", label: "Current node" }]} />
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

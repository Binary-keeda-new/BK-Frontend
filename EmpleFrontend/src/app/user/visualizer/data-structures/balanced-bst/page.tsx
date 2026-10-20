"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { TreeVisualizer, TreeLegend } from "@/components/visualizers/TreeVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { checkBalancedOperation, buildBalancedOperation } from "@/lib/topics/balanced-bst/engine";
import { balancedBstLearnInfo } from "@/lib/topics/balanced-bst/meta";
import { skewedSeedTree, type NodesById } from "@/lib/topics/tree-shared";
import { runInsert } from "@/lib/topics/bst/engine";
import type { BalancedState } from "@/lib/topics/balanced-bst/types";

const topic = findTopic("balanced-bst")!;
type OpId = "check-balanced" | "build-balanced";

export default function BalancedBstPage() {
  const seed = skewedSeedTree();
  const [opId, setOpId] = useState<OpId>("check-balanced");
  const [nodesById, setNodesById] = useState<NodesById>(seed.nodesById);
  const [rootId, setRootId] = useState<number | null>(seed.rootId);
  const nextIdRef = useRef(seed.nextId);
  const [insertValue, setInsertValue] = useState("6");
  const [arrayText, setArrayText] = useState("10, 20, 30, 40, 50, 60, 70");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<BalancedState>();
  const operation = opId === "check-balanced" ? checkBalancedOperation : buildBalancedOperation;
  const originalCode = operation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return operation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, operation, language]);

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

  function execute() {
    setError(null);
    if (opId === "check-balanced") {
      player.loadTrace(checkBalancedOperation.run({ nodesById, rootId }));
    } else {
      const parts = arrayText.split(",").map((s) => s.trim()).filter(Boolean);
      const nums = parts.map(Number);
      if (parts.length === 0 || nums.some(Number.isNaN)) {
        setError("Enter a comma-separated list of numbers.");
        return;
      }
      player.loadTrace(buildBalancedOperation.run({ array: nums }));
    }
  }

  function reset() {
    const s = skewedSeedTree();
    setNodesById(s.nodesById);
    setRootId(s.rootId);
    nextIdRef.current = s.nextId;
    setError(null);
    player.loadTrace(null);
  }

  const displayState: BalancedState = player.currentStep?.state ?? {
    nodesById: opId === "check-balanced" ? nodesById : null,
    rootId: opId === "check-balanced" ? rootId : null,
    highlightIds: [],
    balanceFactors: {},
    isBalanced: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Balanced BST</h2>
          <OperationTabs
            options={[
              { id: "check-balanced" as OpId, label: "Check Balanced" },
              { id: "build-balanced" as OpId, label: "Build Balanced" },
            ]}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          {opId === "check-balanced" ? (
            <Field label="Insert value" hint="Seed tree is a skewed chain (1→2→3→4→5) — deliberately unbalanced.">
              <TextInput type="number" value={insertValue} onChange={(e) => setInsertValue(e.target.value)} aria-label="Insert value" />
            </Field>
          ) : (
            <Field label="Array (comma-separated)">
              <TextInput value={arrayText} onChange={(e) => setArrayText(e.target.value)} aria-label="Array values" />
            </Field>
          )}

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            {opId === "check-balanced" && <SecondaryButton onClick={insert}>Insert</SecondaryButton>}
            <PrimaryButton onClick={execute}>
              <Play size={14} className="mr-1 inline" /> Run
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={balancedBstLearnInfo} complexity={operation.complexity} />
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
          <TreeVisualizer
            nodesById={displayState.nodesById}
            rootId={displayState.rootId}
            highlightIds={displayState.highlightIds}
            highlightKind={displayState.isBalanced === false ? "removed" : "active"}
          />
          {displayState.isBalanced !== null && (
            <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
              Result:{" "}
              <strong className={displayState.isBalanced ? "text-accent-green" : "text-accent-red"}>
                {displayState.isBalanced ? "Balanced" : "Not balanced"}
              </strong>
            </div>
          )}
          <TreeLegend
            items={[
              { colorClass: "border-accent-cyan bg-accent-cyan/20", label: "Checking / placing" },
              { colorClass: "border-accent-red bg-accent-red/20", label: "Violation found" },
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

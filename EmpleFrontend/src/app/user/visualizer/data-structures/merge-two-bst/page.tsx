"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { TreeVisualizer } from "@/components/visualizers/TreeVisualizer";
import { PrimaryButton, SecondaryButton } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { mergeTwoBstOperation } from "@/lib/topics/merge-two-bst/engine";
import { mergeTwoBstLearnInfo } from "@/lib/topics/merge-two-bst/meta";
import type { NodesById } from "@/lib/topics/tree-shared";
import type { MergeBstState } from "@/lib/topics/merge-two-bst/types";

const topic = findTopic("merge-two-bst")!;

const TREE_A: NodesById = {
  1: { id: 1, value: 20, left: 2, right: 3 },
  2: { id: 2, value: 10, left: null, right: null },
  3: { id: 3, value: 30, left: null, right: null },
};
const ROOT_A = 1;

const TREE_B: NodesById = {
  1: { id: 1, value: 25, left: 2, right: 3 },
  2: { id: 2, value: 15, left: null, right: null },
  3: { id: 3, value: 35, left: null, right: null },
};
const ROOT_B = 1;

export default function MergeTwoBstPage() {
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<MergeBstState>();
  const originalCode = mergeTwoBstOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return mergeTwoBstOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    player.loadTrace(mergeTwoBstOperation.run({ nodesByIdA: TREE_A, rootIdA: ROOT_A, nodesByIdB: TREE_B, rootIdB: ROOT_B }));
  }

  function reset() {
    player.loadTrace(null);
  }

  const displayState: MergeBstState = player.currentStep?.state ?? {
    nodesByIdA: TREE_A,
    rootIdA: ROOT_A,
    nodesByIdB: TREE_B,
    rootIdB: ROOT_B,
    arrayA: [],
    arrayB: [],
    merged: [],
    highlightA: [],
    highlightB: [],
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Merge Two BSTs</h2>
          <p className="text-xs text-text-secondary">{mergeTwoBstOperation.description}</p>

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Merge
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={mergeTwoBstLearnInfo} complexity={mergeTwoBstOperation.complexity} />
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 text-xs font-semibold text-text-muted">Tree A</div>
              <TreeVisualizer nodesById={displayState.nodesByIdA} rootId={displayState.rootIdA} highlightIds={displayState.highlightA} highlightKind="active" rootLabel="" />
              {displayState.arrayA.length > 0 && (
                <p className="mt-1 text-[11px] text-text-muted">In-order: [{displayState.arrayA.join(", ")}]</p>
              )}
            </div>
            <div>
              <div className="mb-1 text-xs font-semibold text-text-muted">Tree B</div>
              <TreeVisualizer nodesById={displayState.nodesByIdB} rootId={displayState.rootIdB} highlightIds={displayState.highlightB} highlightKind="active" rootLabel="" />
              {displayState.arrayB.length > 0 && (
                <p className="mt-1 text-[11px] text-text-muted">In-order: [{displayState.arrayB.join(", ")}]</p>
              )}
            </div>
          </div>
          {displayState.merged.length > 0 && (
            <div className="rounded-lg bg-bg-panel px-3 py-2 text-sm text-text-secondary">
              Merged: <strong className="font-mono text-brand">[{displayState.merged.join(", ")}]</strong>
            </div>
          )}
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

"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { DPTableVisualizer } from "@/components/visualizers/DPTableVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { editDistanceOperation } from "@/lib/topics/edit-distance/engine";
import { editDistanceLearnInfo } from "@/lib/topics/edit-distance/meta";
import type { EditDistanceState } from "@/lib/topics/edit-distance/types";

const topic = findTopic("edit-distance")!;
const MAX_LEN = 8;

export default function EditDistancePage() {
  const [s1, setS1] = useState("horse");
  const [s2, setS2] = useState("ros");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<EditDistanceState>();
  const originalCode = editDistanceOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return editDistanceOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    if (s1.length === 0 || s2.length === 0) {
      setError("Both strings must be non-empty.");
      return;
    }
    if (s1.length > MAX_LEN || s2.length > MAX_LEN) {
      setError(`Keep each string to ${MAX_LEN} characters or fewer so the table stays readable.`);
      return;
    }
    setError(null);
    player.loadTrace(editDistanceOperation.run({ s1, s2 }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: EditDistanceState = player.currentStep?.state ?? {
    s1,
    s2,
    dp: Array.from({ length: s1.length + 1 }, () => new Array(s2.length + 1).fill(null)),
    activeCell: null,
    operation: null,
  };

  const isFinal = player.currentStep?.isFinal && player.currentStep.tag === "done";

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Edit Distance</h2>
          <p className="text-xs text-text-secondary">{editDistanceOperation.description}</p>

          <Field label="String 1" hint={`Up to ${MAX_LEN} characters`}>
            <TextInput value={s1} onChange={(e) => setS1(e.target.value)} aria-label="String 1" maxLength={MAX_LEN} />
          </Field>
          <Field label="String 2" hint={`Up to ${MAX_LEN} characters`}>
            <TextInput value={s2} onChange={(e) => setS2(e.target.value)} aria-label="String 2" maxLength={MAX_LEN} />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Run
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={editDistanceLearnInfo} complexity={editDistanceOperation.complexity} />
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
          <DPTableVisualizer
            table={displayState.dp}
            rowLabels={["", ...displayState.s1.split("")]}
            colLabels={["", ...displayState.s2.split("")]}
            activeCells={displayState.activeCell ? [displayState.activeCell] : []}
            finalCells={isFinal && displayState.activeCell ? [displayState.activeCell] : []}
          />
          {displayState.operation && (
            <div className="text-xs text-text-secondary">
              Operation: <strong className="font-mono text-brand">{displayState.operation}</strong>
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

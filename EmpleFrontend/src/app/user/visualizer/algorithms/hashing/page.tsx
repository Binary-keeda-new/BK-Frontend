"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { HashingVisualizer } from "@/components/visualizers/HashingVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { hashOperations, type HashOpId } from "@/lib/topics/hashing/engine";
import { hashingLearnInfo } from "@/lib/topics/hashing/meta";
import type { HashState, HashEntry } from "@/lib/topics/hashing/types";

const topic = findTopic("hashing")!;
const TABLE_SIZE = 5;

function makeInitialBuckets(): HashEntry[][] {
  const buckets: HashEntry[][] = Array.from({ length: TABLE_SIZE }, () => []);
  [12, 7, 17].forEach((k, i) => buckets[k % TABLE_SIZE].push({ key: k, value: (i + 1) * 10 }));
  return buckets;
}

export default function HashingPage() {
  const [opId, setOpId] = useState<HashOpId>("insert");
  const [buckets, setBuckets] = useState<HashEntry[][]>(makeInitialBuckets);
  const [keyText, setKeyText] = useState("22");
  const [valueText, setValueText] = useState("99");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<HashState>();
  const operation = hashOperations[opId];
  const originalCode = operation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    const lineMap = operation.sourceByLanguage[language]?.lineMap as Record<string, number> | undefined;
    return lineMap?.[tag] ?? null;
  }, [player.currentStep, operation, language]);

  function execute() {
    setError(null);
    const key = parseInt(keyText, 10);
    if (Number.isNaN(key)) {
      setError("Enter a valid numeric key.");
      return;
    }
    let trace;
    if (opId === "insert") {
      const value = parseInt(valueText, 10);
      if (Number.isNaN(value)) {
        setError("Enter a valid numeric value.");
        return;
      }
      trace = hashOperations.insert.run({ buckets, tableSize: TABLE_SIZE, key, value });
    } else if (opId === "search") {
      trace = hashOperations.search.run({ buckets, tableSize: TABLE_SIZE, key });
    } else {
      trace = hashOperations.delete.run({ buckets, tableSize: TABLE_SIZE, key });
    }
    const last = trace.steps[trace.steps.length - 1];
    setBuckets(last.state.buckets);
    player.loadTrace(trace);
  }

  function reset() {
    setBuckets(makeInitialBuckets());
    setError(null);
    player.loadTrace(null);
  }

  const displayState: HashState = player.currentStep?.state ?? {
    tableSize: TABLE_SIZE,
    buckets,
    activeBucket: null,
    activeChainIndex: null,
    kind: "none",
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Hashing</h2>
          <OperationTabs
            options={[
              { id: "insert" as HashOpId, label: "Insert" },
              { id: "search" as HashOpId, label: "Search" },
              { id: "delete" as HashOpId, label: "Delete" },
            ]}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          <Field label="Key">
            <TextInput type="number" value={keyText} onChange={(e) => setKeyText(e.target.value)} aria-label="Key" />
          </Field>
          {opId === "insert" && (
            <Field label="Value">
              <TextInput type="number" value={valueText} onChange={(e) => setValueText(e.target.value)} aria-label="Value" />
            </Field>
          )}

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={execute}>Execute</PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={hashingLearnInfo} complexity={operation.complexity} />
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
          <HashingVisualizer state={displayState} />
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

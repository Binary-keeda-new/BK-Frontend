"use client";

import { useMemo, useState, useEffect } from "react";
import { Dices, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { PrefixSumVisualizer } from "@/components/visualizers/PrefixSumVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { buildOperation, queryOperation } from "@/lib/topics/prefix-sum/operations";
import { prefixSumLearnInfo } from "@/lib/topics/prefix-sum/meta";
import type { PrefixSumState } from "@/lib/topics/prefix-sum/types";

const topic = findTopic("prefix-sum")!;

type OpId = "build" | "query";

function parseArray(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  return nums.some(Number.isNaN) ? null : nums;
}

function randomArray(): number[] {
  return Array.from({ length: 6 + Math.floor(Math.random() * 4) }, () => Math.floor(Math.random() * 20) - 5);
}

export default function PrefixSumPage() {
  const [opId, setOpId] = useState<OpId>("build");
  const [arrayText, setArrayText] = useState("3, 1, 4, 1, 5, 9, 2, 6");
  const [prefix, setPrefix] = useState<number[]>([]);
  const [leftText, setLeftText] = useState("1");
  const [rightText, setRightText] = useState("4");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<PrefixSumState>();
  const operation = opId === "build" ? buildOperation : queryOperation;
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
    const array = parseArray(arrayText);
    if (!array) {
      setError("Enter a comma-separated list of numbers.");
      return;
    }

    let trace;
    if (opId === "build") {
      trace = buildOperation.run({ array });
      const last = trace.steps[trace.steps.length - 1];
      if (last.tag !== "error") setPrefix(last.state.prefix);
    } else {
      const left = parseInt(leftText, 10);
      const right = parseInt(rightText, 10);
      if (Number.isNaN(left) || Number.isNaN(right)) {
        setError("Enter valid numeric range bounds.");
        return;
      }
      trace = queryOperation.run({ array, prefix, left, right });
    }

    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") setError(last.explanation);
    player.loadTrace(trace);
  }

  function randomize() {
    const arr = randomArray();
    setArrayText(arr.join(", "));
    setPrefix([]);
    setError(null);
    player.loadTrace(null);
  }

  function reset() {
    setPrefix([]);
    setError(null);
    player.loadTrace(null);
  }

  const parsed = parseArray(arrayText) ?? [];
  const displayState: PrefixSumState = player.currentStep?.state ?? {
    array: parsed,
    prefix,
    activeIndex: null,
    queryRange: null,
    queryResult: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Prefix Sum</h2>
          <OperationTabs
            options={[
              { id: "build" as OpId, label: "Build" },
              { id: "query" as OpId, label: "Range Query" },
            ]}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          <Field label="Array (comma-separated)">
            <TextInput value={arrayText} onChange={(e) => setArrayText(e.target.value)} aria-label="Array values" />
          </Field>

          {opId === "query" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Left index">
                <TextInput type="number" value={leftText} onChange={(e) => setLeftText(e.target.value)} aria-label="Left index" />
              </Field>
              <Field label="Right index">
                <TextInput type="number" value={rightText} onChange={(e) => setRightText(e.target.value)} aria-label="Right index" />
              </Field>
            </div>
          )}

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={execute}>Execute</PrimaryButton>
            <SecondaryButton onClick={randomize}>
              <Dices size={14} className="mr-1 inline" /> Randomize
            </SecondaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={prefixSumLearnInfo} complexity={operation.complexity} />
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
          <PrefixSumVisualizer state={displayState} />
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

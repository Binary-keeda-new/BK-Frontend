"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { NumberBaseVisualizer } from "@/components/visualizers/NumberBaseVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner, OperationTabs } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { conversionOperations } from "@/lib/topics/decimal-binary-conversion/operations";
import { decimalBinaryLearnInfo } from "@/lib/topics/decimal-binary-conversion/meta";
import type { ConversionState } from "@/lib/topics/decimal-binary-conversion/types";

const topic = findTopic("decimal-binary-conversion")!;

type OpId = "decimal-to-binary" | "binary-to-decimal";

export default function DecimalBinaryConversionPage() {
  const [opId, setOpId] = useState<OpId>("decimal-to-binary");
  const [decimalText, setDecimalText] = useState("13");
  const [binaryText, setBinaryText] = useState("1101");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<ConversionState>();
  const operation = conversionOperations.find((o) => o.id === opId)!;
  const originalCode = operation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return operation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, operation, language]);

  function run() {
    setError(null);
    let trace;
    if (opId === "decimal-to-binary") {
      const value = parseInt(decimalText, 10);
      if (Number.isNaN(value)) {
        setError("Enter a valid whole number.");
        return;
      }
      trace = operation.run({ value });
    } else {
      trace = operation.run({ binary: binaryText.trim() });
    }
    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") setError(last.explanation);
    player.loadTrace(trace);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: ConversionState = player.currentStep?.state ?? {
    mode: opId,
    decimalValue: opId === "decimal-to-binary" ? parseInt(decimalText, 10) || 0 : 0,
    binaryValue: opId === "binary-to-decimal" ? binaryText : "",
    highlightPosition: null,
    detail: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Decimal {"↔"} Binary</h2>
          <OperationTabs
            options={conversionOperations.map((o) => ({ id: o.id as OpId, label: o.label }))}
            value={opId}
            onChange={(v) => {
              setOpId(v);
              setError(null);
              player.loadTrace(null);
            }}
          />
          <p className="text-xs text-text-secondary">{operation.description}</p>

          {opId === "decimal-to-binary" ? (
            <Field label="Decimal number (0-255)">
              <TextInput type="number" value={decimalText} onChange={(e) => setDecimalText(e.target.value)} aria-label="Decimal number" />
            </Field>
          ) : (
            <Field label="Binary digits (up to 8)">
              <TextInput value={binaryText} onChange={(e) => setBinaryText(e.target.value)} aria-label="Binary digits" />
            </Field>
          )}

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Convert
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={decimalBinaryLearnInfo} complexity={operation.complexity} />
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
          <NumberBaseVisualizer state={displayState} />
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

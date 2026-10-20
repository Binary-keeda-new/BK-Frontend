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
import { palindromicPartitioningOperation } from "@/lib/topics/palindromic-partitioning/engine";
import { palindromicPartitioningLearnInfo } from "@/lib/topics/palindromic-partitioning/meta";
import type { PalindromicPartitioningState } from "@/lib/topics/palindromic-partitioning/types";

const topic = findTopic("palindromic-partitioning")!;
const MAX_LEN = 8;

export default function PalindromicPartitioningPage() {
  const [text, setText] = useState("aab");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<PalindromicPartitioningState>();
  const originalCode = palindromicPartitioningOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return palindromicPartitioningOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    if (text.length === 0) {
      setError("Enter a non-empty string.");
      return;
    }
    if (text.length > MAX_LEN) {
      setError(`Keep the string to ${MAX_LEN} characters or fewer so the table stays readable.`);
      return;
    }
    setError(null);
    player.loadTrace(palindromicPartitioningOperation.run({ s: text }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: PalindromicPartitioningState = player.currentStep?.state ?? {
    s: text,
    isPalin: Array.from({ length: text.length }, () => new Array(text.length).fill(null)),
    cuts: new Array(text.length).fill(null),
    phase: "palindrome-check",
    activeCell: null,
    activeIndex: null,
  };

  const isFinal = player.currentStep?.isFinal && player.currentStep.tag === "done";

  const palinTable = displayState.isPalin.map((row) => row.map((v) => (v === null ? null : v ? "✓" : "·")));
  const cutsTable = [displayState.cuts.map((v) => (v === null ? null : v))];

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Palindromic Partitioning</h2>
          <p className="text-xs text-text-secondary">{palindromicPartitioningOperation.description}</p>

          <Field label="String" hint={`Up to ${MAX_LEN} characters`}>
            <TextInput value={text} onChange={(e) => setText(e.target.value)} aria-label="Input string" maxLength={MAX_LEN} />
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

          <ComplexityPanel learn={palindromicPartitioningLearnInfo} complexity={palindromicPartitioningOperation.complexity} />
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
          <div>
            <div className="mb-1.5 text-xs font-semibold text-text-muted">Is substring [i, j] a palindrome?</div>
            <DPTableVisualizer
              table={palinTable}
              rowLabels={displayState.s.split("").map((c, i) => `${i}:${c}`)}
              colLabels={displayState.s.split("").map((c, j) => `${j}:${c}`)}
              activeCells={displayState.activeCell ? [displayState.activeCell] : []}
            />
          </div>
          <div>
            <div className="mb-1.5 text-xs font-semibold text-text-muted">Minimum cuts for prefix ending at j</div>
            <DPTableVisualizer
              table={cutsTable}
              rowLabels={["cuts"]}
              colLabels={displayState.s.split("").map((_, j) => String(j))}
              activeCells={displayState.phase === "cuts" && displayState.activeIndex !== null ? [[0, displayState.activeIndex]] : []}
              finalCells={isFinal && displayState.activeIndex !== null ? [[0, displayState.activeIndex]] : []}
            />
          </div>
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

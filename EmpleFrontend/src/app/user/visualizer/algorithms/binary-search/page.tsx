"use client";

import { useMemo, useState, useEffect } from "react";
import { Dices, RefreshCcw, Search, ArrowUpDown } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { BinarySearchVisualizer } from "@/components/visualizers/BinarySearchVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { binarySearchOperation, isSorted } from "@/lib/topics/binary-search/engine";
import { binarySearchLearnInfo } from "@/lib/topics/binary-search/meta";
import type { BinarySearchState } from "@/lib/topics/binary-search/types";

const topic = findTopic("binary-search")!;

function parseArray(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  return nums.some(Number.isNaN) ? null : nums;
}

function randomSortedArray(): number[] {
  const len = 6 + Math.floor(Math.random() * 5);
  const arr = Array.from({ length: len }, () => Math.floor(Math.random() * 90) + 1);
  return [...new Set(arr)].sort((a, b) => a - b);
}

export default function BinarySearchPage() {
  const [arrayText, setArrayText] = useState("3, 9, 14, 22, 35, 48, 60, 71");
  const [targetText, setTargetText] = useState("48");
  const [error, setError] = useState<string | null>(null);
  const [unsortedWarning, setUnsortedWarning] = useState(false);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<BinarySearchState>();
  const originalCode = binarySearchOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return binarySearchOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function search() {
    const array = parseArray(arrayText);
    const target = Number(targetText);
    if (!array) {
      setError("Enter a comma-separated list of numbers.");
      return;
    }
    if (Number.isNaN(target)) {
      setError("Enter a valid numeric target.");
      return;
    }
    if (!isSorted(array)) {
      setUnsortedWarning(true);
      setError("This array isn't sorted. Binary search requires a sorted array — sort it first, or edit the values.");
      return;
    }
    setUnsortedWarning(false);
    setError(null);
    const trace = binarySearchOperation.run({ array, target });
    player.loadTrace(trace);
  }

  function sortFirst() {
    const array = parseArray(arrayText);
    if (!array) return;
    const sorted = [...array].sort((a, b) => a - b);
    setArrayText(sorted.join(", "));
    setUnsortedWarning(false);
    setError(null);
  }

  function randomize() {
    const arr = randomSortedArray();
    setArrayText(arr.join(", "));
    setTargetText(String(arr[Math.floor(Math.random() * arr.length)]));
    setError(null);
    setUnsortedWarning(false);
    player.loadTrace(null);
  }

  function reset() {
    setError(null);
    setUnsortedWarning(false);
    player.loadTrace(null);
  }

  const parsed = parseArray(arrayText) ?? [];
  const displayState: BinarySearchState = player.currentStep?.state ?? {
    array: parsed,
    left: 0,
    right: parsed.length - 1,
    mid: null,
    target: Number(targetText) || 0,
    found: null,
    foundIndex: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Binary Search</h2>
          <p className="text-xs text-text-secondary">{binarySearchOperation.description}</p>

          <Field label="Sorted array (comma-separated)">
            <TextInput value={arrayText} onChange={(e) => setArrayText(e.target.value)} aria-label="Array values" />
          </Field>
          <Field label="Target value">
            <TextInput value={targetText} onChange={(e) => setTargetText(e.target.value)} aria-label="Target value" />
          </Field>

          <ErrorBanner message={error} />
          {unsortedWarning && (
            <SecondaryButton onClick={sortFirst} className="w-full">
              <ArrowUpDown size={14} className="mr-1 inline" /> Sort array first
            </SecondaryButton>
          )}

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={search}>
              <Search size={14} className="mr-1 inline" /> Search
            </PrimaryButton>
            <SecondaryButton onClick={randomize}>
              <Dices size={14} className="mr-1 inline" /> Randomize
            </SecondaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={binarySearchLearnInfo} complexity={binarySearchOperation.complexity} />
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
          <BinarySearchVisualizer state={displayState} />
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

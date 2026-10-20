"use client";

import { useMemo, useState, useEffect } from "react";
import { Dices, RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { SortingVisualizer } from "@/components/visualizers/SortingVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language, type OperationDef } from "@/lib/engine/types";
import type { TopicNavEntry } from "@/lib/topics/registry";
import type { SortInput, SortState } from "@/lib/topics/sorting/types";
import type { LearnInfo } from "@/lib/engine/types";

function parseArray(text: string): number[] | null {
  const parts = text
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  if (nums.some((n) => Number.isNaN(n))) return null;
  return nums;
}

function randomArray(): number[] {
  const len = 5 + Math.floor(Math.random() * 5);
  return Array.from({ length: len }, () => Math.floor(Math.random() * 90) + 1);
}

interface SortingPageTemplateProps {
  topic: TopicNavEntry;
  operation: OperationDef<SortInput, SortState>;
  learn: LearnInfo;
}

export function SortingPageTemplate({ topic, operation, learn }: SortingPageTemplateProps) {
  const [arrayText, setArrayText] = useState("38, 27, 43, 3, 9, 82, 10");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<SortState>();
  const originalCode = operation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return operation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function runSort(arr?: number[]) {
    const array = arr ?? parseArray(arrayText);
    if (!array) {
      setError("Enter a comma-separated list of numbers, e.g. 5, 3, 8, 1.");
      return;
    }
    if (array.length > 14) {
      setError("Please use 14 or fewer values so the bars stay readable.");
      return;
    }
    setError(null);
    const trace = operation.run({ array });
    player.loadTrace(trace);
  }

  function randomize() {
    const arr = randomArray();
    setArrayText(arr.join(", "));
    runSort(arr);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: SortState = player.currentStep?.state ?? {
    array: parseArray(arrayText) ?? [],
    comparing: [],
    swapping: [],
    sortedIndices: [],
    activeIndex: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">{operation.label}</h2>
          <p className="text-xs text-text-secondary">{operation.description}</p>

          <Field label="Array (comma-separated)" hint="Up to 14 values">
            <TextInput value={arrayText} onChange={(e) => setArrayText(e.target.value)} aria-label="Array values" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={() => runSort()}>
              <Play size={14} className="mr-1 inline" /> Sort
            </PrimaryButton>
            <SecondaryButton onClick={randomize}>
              <Dices size={14} className="mr-1 inline" /> Randomize
            </SecondaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={learn} complexity={operation.complexity} />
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
          <SortingVisualizer state={displayState} />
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

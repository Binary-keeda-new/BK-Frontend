"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { SortLL012Visualizer } from "@/components/visualizers/SortLL012Visualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { sortLL012Operation } from "@/lib/topics/sort-linked-list-012/engine";
import { sortLL012LearnInfo } from "@/lib/topics/sort-linked-list-012/meta";
import type { SortLL012State } from "@/lib/topics/sort-linked-list-012/types";
import type { LinkedListNode } from "@/lib/topics/linked-list/types";

const topic = findTopic("sort-linked-list-012")!;

function parseList(text: string): LinkedListNode[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  if (nums.some((n) => ![0, 1, 2].includes(n))) return null;
  return nums.map((value, i) => ({ id: i + 1, value }));
}

export default function SortLL012Page() {
  const [listText, setListText] = useState("1, 0, 2, 1, 0, 2, 0");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<SortLL012State>();
  const originalCode = sortLL012Operation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return sortLL012Operation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const nodes = parseList(listText);
    if (!nodes) {
      setError("Enter a comma-separated list containing only 0, 1, and 2.");
      return;
    }
    setError(null);
    const trace = sortLL012Operation.run({ nodes });
    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") setError(last.explanation);
    player.loadTrace(trace);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsed = parseList(listText) ?? [];
  const displayState: SortLL012State = player.currentStep?.state ?? {
    originalNodes: parsed,
    currentIndex: null,
    zeros: [],
    ones: [],
    twos: [],
    resultNodes: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Sort a Linked List of 0s, 1s, 2s</h2>
          <p className="text-xs text-text-secondary">{sortLL012Operation.description}</p>

          <Field label="List values (comma-separated, only 0/1/2)">
            <TextInput value={listText} onChange={(e) => setListText(e.target.value)} aria-label="List values" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Sort
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={sortLL012LearnInfo} complexity={sortLL012Operation.complexity} />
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
          <SortLL012Visualizer state={displayState} />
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

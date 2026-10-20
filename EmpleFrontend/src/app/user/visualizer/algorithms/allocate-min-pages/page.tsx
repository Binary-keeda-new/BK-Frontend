"use client";

import { useMemo, useState, useEffect } from "react";
import { Dices, RefreshCcw, Calculator } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { AllocatePagesVisualizer } from "@/components/visualizers/AllocatePagesVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { allocatePagesOperation } from "@/lib/topics/allocate-min-pages/engine";
import { allocatePagesLearnInfo } from "@/lib/topics/allocate-min-pages/meta";
import type { AllocatePagesState } from "@/lib/topics/allocate-min-pages/types";

const topic = findTopic("allocate-min-pages")!;

function parseArray(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  return nums.some((n) => Number.isNaN(n) || n <= 0) ? null : nums;
}

function randomInput(): { pages: number[]; students: number } {
  const count = 4 + Math.floor(Math.random() * 3);
  const pages = Array.from({ length: count }, () => Math.floor(Math.random() * 80) + 10);
  const students = 2 + Math.floor(Math.random() * 2);
  return { pages, students };
}

export default function AllocatePagesPage() {
  const [pagesText, setPagesText] = useState("12, 34, 67, 90");
  const [studentsText, setStudentsText] = useState("2");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<AllocatePagesState>();
  const originalCode = allocatePagesOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return allocatePagesOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const pages = parseArray(pagesText);
    const students = parseInt(studentsText, 10);
    if (!pages) {
      setError("Enter positive page counts, comma-separated.");
      return;
    }
    if (Number.isNaN(students) || students <= 0) {
      setError("Enter a positive number of students.");
      return;
    }
    setError(null);
    const trace = allocatePagesOperation.run({ pages, students });
    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") setError(last.explanation);
    player.loadTrace(trace);
  }

  function randomize() {
    const { pages, students } = randomInput();
    setPagesText(pages.join(", "));
    setStudentsText(String(students));
    setError(null);
    player.loadTrace(null);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsedPages = parseArray(pagesText) ?? [];
  const displayState: AllocatePagesState = player.currentStep?.state ?? {
    pages: parsedPages,
    students: parseInt(studentsText, 10) || 0,
    low: parsedPages.length ? Math.max(...parsedPages) : 0,
    high: parsedPages.reduce((a, b) => a + b, 0),
    mid: null,
    feasible: null,
    answer: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Allocate Minimum Number of Pages</h2>
          <p className="text-xs text-text-secondary">{allocatePagesOperation.description}</p>

          <Field label="Book pages (comma-separated)">
            <TextInput value={pagesText} onChange={(e) => setPagesText(e.target.value)} aria-label="Book pages" />
          </Field>
          <Field label="Number of students">
            <TextInput type="number" value={studentsText} onChange={(e) => setStudentsText(e.target.value)} aria-label="Number of students" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Calculator size={14} className="mr-1 inline" /> Allocate
            </PrimaryButton>
            <SecondaryButton onClick={randomize}>
              <Dices size={14} className="mr-1 inline" /> Randomize
            </SecondaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={allocatePagesLearnInfo} complexity={allocatePagesOperation.complexity} />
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
          <AllocatePagesVisualizer state={displayState} />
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

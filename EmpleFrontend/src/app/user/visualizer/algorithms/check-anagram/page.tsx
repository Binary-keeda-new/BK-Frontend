"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { AnagramVisualizer } from "@/components/visualizers/AnagramVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { checkAnagramOperation } from "@/lib/topics/check-anagram/engine";
import { checkAnagramLearnInfo } from "@/lib/topics/check-anagram/meta";
import type { AnagramState } from "@/lib/topics/check-anagram/types";

const topic = findTopic("check-anagram")!;

export default function CheckAnagramPage() {
  const [wordA, setWordA] = useState("listen");
  const [wordB, setWordB] = useState("silent");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<AnagramState>();
  const originalCode = checkAnagramOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return checkAnagramOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    if (!wordA.trim() || !wordB.trim()) {
      setError("Enter two words (letters only).");
      return;
    }
    setError(null);
    player.loadTrace(checkAnagramOperation.run({ wordA, wordB }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: AnagramState = player.currentStep?.state ?? {
    wordA: wordA.toLowerCase(),
    wordB: wordB.toLowerCase(),
    counts: {},
    activeChar: null,
    activeSource: null,
    isAnagram: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Check for Anagram</h2>
          <p className="text-xs text-text-secondary">{checkAnagramOperation.description}</p>

          <Field label="Word A">
            <TextInput value={wordA} onChange={(e) => setWordA(e.target.value)} aria-label="Word A" />
          </Field>
          <Field label="Word B">
            <TextInput value={wordB} onChange={(e) => setWordB(e.target.value)} aria-label="Word B" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Check
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={checkAnagramLearnInfo} complexity={checkAnagramOperation.complexity} />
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
          <AnagramVisualizer state={displayState} />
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

"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { VowelsVisualizer } from "@/components/visualizers/VowelsVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { vowelsOperation } from "@/lib/topics/vowels-in-string/engine";
import { vowelsLearnInfo } from "@/lib/topics/vowels-in-string/meta";
import type { VowelsState } from "@/lib/topics/vowels-in-string/types";

const topic = findTopic("vowels-in-string")!;
const MAX_LENGTH = 20;

export default function VowelsInStringPage() {
  const [text, setText] = useState("Hello World");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<VowelsState>();
  const originalCode = vowelsOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return vowelsOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    if (text.length > MAX_LENGTH) {
      setError(`Please keep the string to ${MAX_LENGTH} characters or fewer, so every box stays visible.`);
      return;
    }
    setError(null);
    player.loadTrace(vowelsOperation.run({ text }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: VowelsState = player.currentStep?.state ?? {
    chars: text.split(""),
    currentIndex: null,
    isVowel: null,
    foundVowels: [],
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Vowels in a String</h2>
          <p className="text-xs text-text-secondary">{vowelsOperation.description}</p>

          <Field label="Text" hint={`Up to ${MAX_LENGTH} characters`}>
            <TextInput maxLength={MAX_LENGTH} value={text} onChange={(e) => setText(e.target.value)} aria-label="Text" />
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

          <ComplexityPanel learn={vowelsLearnInfo} complexity={vowelsOperation.complexity} />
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
          <VowelsVisualizer state={displayState} />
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

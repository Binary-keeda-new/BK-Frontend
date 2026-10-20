"use client";

import { useMemo, useState, useEffect } from "react";
import { Check, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { ValidParenthesesVisualizer } from "@/components/visualizers/ValidParenthesesVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { validParenthesesOperation } from "@/lib/topics/valid-parentheses/engine";
import { validParenthesesLearnInfo } from "@/lib/topics/valid-parentheses/meta";
import type { ValidParenState } from "@/lib/topics/valid-parentheses/types";

const topic = findTopic("valid-parentheses")!;

export default function ValidParenthesesPage() {
  const [text, setText] = useState("{[()]}");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<ValidParenState>();
  const originalCode = validParenthesesOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return validParenthesesOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function validate() {
    if (text.length === 0) {
      setError("Enter at least one character.");
      return;
    }
    if (text.length > 20) {
      setError("Please use 20 characters or fewer so the stack stays readable.");
      return;
    }
    setError(null);
    player.loadTrace(validParenthesesOperation.run({ text }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: ValidParenState = player.currentStep?.state ?? {
    input: text,
    index: null,
    stack: [],
    highlightId: null,
    kind: "none",
    isValid: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Valid Parentheses</h2>
          <p className="text-xs text-text-secondary">{validParenthesesOperation.description}</p>

          <Field label="String of brackets" hint="Up to 20 characters">
            <TextInput value={text} onChange={(e) => setText(e.target.value)} aria-label="Bracket string" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={validate}>
              <Check size={14} className="mr-1 inline" /> Validate
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={validParenthesesLearnInfo} complexity={validParenthesesOperation.complexity} />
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
          <ValidParenthesesVisualizer state={displayState} />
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

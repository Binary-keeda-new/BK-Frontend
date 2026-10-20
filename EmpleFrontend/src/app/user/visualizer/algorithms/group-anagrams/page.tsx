"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { GroupAnagramsVisualizer } from "@/components/visualizers/GroupAnagramsVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { groupAnagramsOperation } from "@/lib/topics/group-anagrams/engine";
import { groupAnagramsLearnInfo } from "@/lib/topics/group-anagrams/meta";
import type { GroupAnagramsState } from "@/lib/topics/group-anagrams/types";

const topic = findTopic("group-anagrams")!;

function parseWords(text: string): string[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  if (parts.some((w) => !/^[a-zA-Z]+$/.test(w))) return null;
  return parts;
}

export default function GroupAnagramsPage() {
  const [text, setText] = useState("eat, tea, tan, ate, nat, bat");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<GroupAnagramsState>();
  const originalCode = groupAnagramsOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return groupAnagramsOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const words = parseWords(text);
    if (!words) {
      setError("Enter comma-separated words (letters only).");
      return;
    }
    setError(null);
    player.loadTrace(groupAnagramsOperation.run({ words }));
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: GroupAnagramsState = player.currentStep?.state ?? {
    words: parseWords(text) ?? [],
    currentIndex: null,
    currentKey: null,
    groups: [],
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Group Anagrams</h2>
          <p className="text-xs text-text-secondary">{groupAnagramsOperation.description}</p>

          <Field label="Words (comma-separated)">
            <TextInput value={text} onChange={(e) => setText(e.target.value)} aria-label="Words" />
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

          <ComplexityPanel learn={groupAnagramsLearnInfo} complexity={groupAnagramsOperation.complexity} />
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
          <GroupAnagramsVisualizer state={displayState} />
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

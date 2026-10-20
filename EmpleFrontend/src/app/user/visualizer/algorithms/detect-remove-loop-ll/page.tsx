"use client";

import { useMemo, useState, useEffect } from "react";
import { RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { LoopDetectionVisualizer } from "@/components/visualizers/LoopDetectionVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { detectRemoveLoopOperation } from "@/lib/topics/detect-remove-loop-ll/engine";
import { detectRemoveLoopLearnInfo } from "@/lib/topics/detect-remove-loop-ll/meta";
import type { LoopState } from "@/lib/topics/detect-remove-loop-ll/types";
import type { LinkedListNode } from "@/lib/topics/linked-list/types";

const topic = findTopic("detect-remove-loop-ll")!;

function parseList(text: string): LinkedListNode[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  if (nums.some(Number.isNaN)) return null;
  return nums.map((value, i) => ({ id: i + 1, value }));
}

export default function DetectRemoveLoopPage() {
  const [listText, setListText] = useState("1, 2, 3, 4, 5");
  const [loopToText, setLoopToText] = useState("2");
  const [hasLoop, setHasLoop] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<LoopState>();
  const originalCode = detectRemoveLoopOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return detectRemoveLoopOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const nodes = parseList(listText);
    if (!nodes) {
      setError("Enter a comma-separated list of numbers.");
      return;
    }
    let loopToIndex: number | null = null;
    if (hasLoop) {
      const idx = parseInt(loopToText, 10);
      if (Number.isNaN(idx) || idx < 0 || idx >= nodes.length) {
        setError(`Loop-back position must be a valid index between 0 and ${nodes.length - 1}.`);
        return;
      }
      loopToIndex = idx;
    }
    setError(null);
    const trace = detectRemoveLoopOperation.run({ nodes, loopToIndex });
    player.loadTrace(trace);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsed = parseList(listText) ?? [];
  const displayState: LoopState = player.currentStep?.state ?? {
    nodes: parsed,
    loopToIndex: null,
    slowIndex: null,
    fastIndex: null,
    loopStartIndex: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Detect &amp; Remove a Loop in a Linked List</h2>
          <p className="text-xs text-text-secondary">{detectRemoveLoopOperation.description}</p>

          <Field label="List values (comma-separated)">
            <TextInput value={listText} onChange={(e) => setListText(e.target.value)} aria-label="List values" />
          </Field>

          <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary">
            <input type="checkbox" checked={hasLoop} onChange={(e) => setHasLoop(e.target.checked)} />
            Introduce a loop
          </label>
          {hasLoop && (
            <Field label="Last node's next points back to index" hint={`0 to ${Math.max(parsed.length - 1, 0)}`}>
              <TextInput type="number" value={loopToText} onChange={(e) => setLoopToText(e.target.value)} aria-label="Loop back index" />
            </Field>
          )}

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Detect &amp; Remove
            </PrimaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={detectRemoveLoopLearnInfo} complexity={detectRemoveLoopOperation.complexity} />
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
          <LoopDetectionVisualizer state={displayState} />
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

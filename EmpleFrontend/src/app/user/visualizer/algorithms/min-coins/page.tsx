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
import { minCoinsOperation } from "@/lib/topics/min-coins/engine";
import { minCoinsLearnInfo } from "@/lib/topics/min-coins/meta";
import type { MinCoinsState } from "@/lib/topics/min-coins/types";

const topic = findTopic("min-coins")!;

function parseCoins(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  return nums.some((n) => Number.isNaN(n) || n <= 0) ? null : nums;
}

export default function MinCoinsPage() {
  const [coinsText, setCoinsText] = useState("1, 3, 4");
  const [targetText, setTargetText] = useState("6");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<MinCoinsState>();
  const originalCode = minCoinsOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return minCoinsOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const coins = parseCoins(coinsText);
    const target = parseInt(targetText, 10);
    if (!coins) {
      setError("Enter comma-separated positive coin values, e.g. 1, 3, 4.");
      return;
    }
    if (Number.isNaN(target) || target < 0 || target > 30) {
      setError("Enter a target amount between 0 and 30.");
      return;
    }
    setError(null);
    const trace = minCoinsOperation.run({ coins, target });
    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") setError(last.explanation);
    player.loadTrace(trace);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsedCoins = parseCoins(coinsText) ?? [];
  const parsedTarget = parseInt(targetText, 10) || 0;
  const displayState: MinCoinsState = player.currentStep?.state ?? {
    coins: parsedCoins,
    target: parsedTarget,
    dp: new Array(parsedTarget + 1).fill(null),
    activeIndex: null,
    consideredCoin: null,
  };

  const isFinal = player.currentStep?.isFinal && player.currentStep.tag === "done";

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Minimum Coins</h2>
          <p className="text-xs text-text-secondary">{minCoinsOperation.description}</p>

          <Field label="Coin denominations (comma-separated)">
            <TextInput value={coinsText} onChange={(e) => setCoinsText(e.target.value)} aria-label="Coin denominations" />
          </Field>
          <Field label="Target amount" hint="0 to 30">
            <TextInput type="number" value={targetText} onChange={(e) => setTargetText(e.target.value)} aria-label="Target amount" />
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

          <ComplexityPanel learn={minCoinsLearnInfo} complexity={minCoinsOperation.complexity} />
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
          <DPTableVisualizer
            table={[displayState.dp.map((v) => (v === null ? null : v))]}
            rowLabels={["dp"]}
            colLabels={displayState.dp.map((_, i) => String(i))}
            activeCells={displayState.activeIndex !== null ? [[0, displayState.activeIndex]] : []}
            finalCells={isFinal && displayState.activeIndex !== null ? [[0, displayState.activeIndex]] : []}
          />
          {displayState.consideredCoin !== null && (
            <div className="text-xs text-text-secondary">
              Considering coin: <strong className="font-mono text-brand">{displayState.consideredCoin}</strong>
            </div>
          )}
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

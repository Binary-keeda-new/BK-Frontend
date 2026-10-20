"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, Dices, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { StockSpanVisualizer } from "@/components/visualizers/StockSpanVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { stockSpanOperation } from "@/lib/topics/stock-span/engine";
import { stockSpanLearnInfo } from "@/lib/topics/stock-span/meta";
import type { StockSpanState } from "@/lib/topics/stock-span/types";

const topic = findTopic("stock-span")!;

function parsePrices(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  return nums.some((n) => Number.isNaN(n) || n < 0) ? null : nums;
}

function randomPrices(): number[] {
  return Array.from({ length: 7 }, () => Math.floor(Math.random() * 90) + 10);
}

export default function StockSpanPage() {
  const [pricesText, setPricesText] = useState("100, 80, 60, 70, 60, 75, 85");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<StockSpanState>();
  const originalCode = stockSpanOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return stockSpanOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const prices = parsePrices(pricesText);
    if (!prices) {
      setError("Enter a comma-separated list of non-negative prices.");
      return;
    }
    if (prices.length > 10) {
      setError("Please use 10 or fewer prices so the stack stays readable.");
      return;
    }
    setError(null);
    player.loadTrace(stockSpanOperation.run({ prices }));
  }

  function randomize() {
    setPricesText(randomPrices().join(", "));
    setError(null);
    player.loadTrace(null);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const parsed = parsePrices(pricesText) ?? [];
  const displayState: StockSpanState = player.currentStep?.state ?? {
    prices: parsed,
    index: null,
    stack: [],
    spans: parsed.map(() => null),
    highlightId: null,
    kind: "none",
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Stock Span Problem</h2>
          <p className="text-xs text-text-secondary">{stockSpanOperation.description}</p>

          <Field label="Daily prices (comma-separated)" hint="Up to 10 values">
            <TextInput value={pricesText} onChange={(e) => setPricesText(e.target.value)} aria-label="Prices" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Compute
            </PrimaryButton>
            <SecondaryButton onClick={randomize}>
              <Dices size={14} className="mr-1 inline" /> Randomize
            </SecondaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={stockSpanLearnInfo} complexity={stockSpanOperation.complexity} />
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
          <StockSpanVisualizer state={displayState} />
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

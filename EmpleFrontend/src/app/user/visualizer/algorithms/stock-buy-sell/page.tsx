"use client";

import { useMemo, useState, useEffect } from "react";
import { Dices, RefreshCcw, Play } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { StockBuySellVisualizer } from "@/components/visualizers/StockBuySellVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { stockBuySellOperation } from "@/lib/topics/stock-buy-sell/engine";
import { stockBuySellLearnInfo } from "@/lib/topics/stock-buy-sell/meta";
import type { StockBuySellState } from "@/lib/topics/stock-buy-sell/types";

const topic = findTopic("stock-buy-sell")!;

function parsePrices(text: string): number[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  return nums.some(Number.isNaN) ? null : nums;
}

function randomPrices(): number[] {
  return Array.from({ length: 7 + Math.floor(Math.random() * 4) }, () => Math.floor(Math.random() * 90) + 10);
}

export default function StockBuySellPage() {
  const [pricesText, setPricesText] = useState("7, 1, 5, 3, 6, 4");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<StockBuySellState>();
  const originalCode = stockBuySellOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return stockBuySellOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const prices = parsePrices(pricesText);
    if (!prices) {
      setError("Enter a comma-separated list of prices.");
      return;
    }
    setError(null);
    const trace = stockBuySellOperation.run({ prices });
    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") setError(last.explanation);
    player.loadTrace(trace);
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
  const displayState: StockBuySellState = player.currentStep?.state ?? {
    prices: parsed, currentIndex: null, minPrice: parsed[0] ?? 0, minIndex: null, bestProfit: 0, bestBuyIndex: null, bestSellIndex: null,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Best Time to Buy &amp; Sell Stock</h2>
          <p className="text-xs text-text-secondary">{stockBuySellOperation.description}</p>

          <Field label="Daily prices (comma-separated)">
            <TextInput value={pricesText} onChange={(e) => setPricesText(e.target.value)} aria-label="Prices" />
          </Field>

          <ErrorBanner message={error} />

          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={run}>
              <Play size={14} className="mr-1 inline" /> Find
            </PrimaryButton>
            <SecondaryButton onClick={randomize}>
              <Dices size={14} className="mr-1 inline" /> Randomize
            </SecondaryButton>
            <SecondaryButton onClick={reset}>
              <RefreshCcw size={14} className="mr-1 inline" /> Reset
            </SecondaryButton>
          </div>

          <ComplexityPanel learn={stockBuySellLearnInfo} complexity={stockBuySellOperation.complexity} />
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
          <StockBuySellVisualizer state={displayState} />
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

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Lightbulb } from "lucide-react";
import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage, TopicContent, VariantInputValue } from "@/features/visualizer/lib/content-types";
import { CodeBlock } from "@/features/visualizer/components/workspace/CodeBlock";
import { TreeVisualizer } from "@/features/visualizer/components/workspace/TreeVisualizer";
import { MemoryBoxes } from "@/features/visualizer/components/workspace/MemoryBoxes";
import { ArrayVisualizer } from "@/features/visualizer/components/workspace/ArrayVisualizer";
import { LinkedListVisualizer } from "@/features/visualizer/components/workspace/LinkedListVisualizer";
import { HanoiVisualizer } from "@/features/visualizer/components/workspace/HanoiVisualizer";
import { GraphVisualizer } from "@/features/visualizer/components/workspace/GraphVisualizer";
import { ProblemStatementBox } from "@/features/visualizer/components/workspace/ProblemStatementBox";
import { LanguageSelect } from "@/features/visualizer/components/ui/LanguageSelect";
import { cn } from "@/features/visualizer/lib/utils";

const SPEEDS = [0.5, 1, 2, 4];

export function PipelineVisualizer({
  content,
  language,
  onLanguageChange,
}: {
  content: TopicContent;
  language: Language;
  onLanguageChange: (language: Language) => void;
}) {
  const [variantId, setVariantId] = useState(content.variants?.[0]?.id);
  const activeVariant = content.variants?.find((v) => v.id === variantId);
  const activeInputs = activeVariant?.inputs ?? content.inputs;
  const activeRebuild = activeVariant?.rebuild ?? content.rebuild;

  const [inputValues, setInputValues] = useState<Record<string, VariantInputValue>>(
    () => Object.fromEntries(activeInputs?.map((i) => [i.key, i.defaultValue]) ?? [])
  );
  const [override, setOverride] = useState<{ code: string; pipeline: PipelineStage[] } | null>(null);

  const fileName = activeVariant ? activeVariant.fileName[language] : content.fileName[language];
  const code = override?.code ?? (activeVariant ? activeVariant.code[language] : content.code[language]);
  const stages = override?.pipeline ?? (activeVariant ? activeVariant.pipeline[language] : content.pipeline[language]);

  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const splitRef = useRef<HTMLDivElement>(null);
  const [leftPct, setLeftPct] = useState(50);
  const [dragging, setDragging] = useState(false);
  const codeScrollRef = useRef<HTMLDivElement>(null);
  const [visualMode, setVisualMode] = useState<"pegs" | "tree">("pegs");

  function selectVariant(id: string) {
    setVariantId(id);
    const nextVariant = content.variants?.find((v) => v.id === id);
    setInputValues(Object.fromEntries(nextVariant?.inputs?.map((i) => [i.key, i.defaultValue]) ?? []));
    setOverride(null);
    setStep(0);
    setPlaying(false);
  }

  function runVisualize() {
    if (!activeRebuild) return;
    setOverride(activeRebuild(language, inputValues));
    setStep(0);
    setPlaying(false);
  }

  useEffect(() => {
    if (!dragging) return;
    function handleMove(e: PointerEvent) {
      const el = splitRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftPct(Math.min(75, Math.max(25, pct)));
    }
    function handleUp() {
      setDragging(false);
    }
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [dragging]);

  useEffect(() => {
    if (!playing || step >= stages.length - 1) return;
    const id = setTimeout(() => {
      setStep((s) => {
        const nextStep = Math.min(s + 1, stages.length - 1);
        if (nextStep >= stages.length - 1) setPlaying(false);
        return nextStep;
      });
    }, 1400 / speed);
    return () => clearTimeout(id);
  }, [playing, step, speed, stages.length]);

  useEffect(() => {
    codeScrollRef.current?.querySelector("[data-active-line]")?.scrollIntoView({ block: "nearest" });
  }, [step, code]);

  const activeProblemStatement = activeVariant?.problemStatement ?? content.problemStatement;

  const atStart = step === 0;
  const atEnd = step === stages.length - 1;
  const currentOutput = stages[step].output;

  return (
    <div className="flex flex-col gap-5">
      <ProblemStatementBox statement={activeProblemStatement} />

      {content.variants && (
        <div className="flex flex-wrap items-center gap-2">
          {content.variants.map((v) => (
            <button
              key={v.id}
              onClick={() => selectVariant(v.id)}
              className={cn("pill cursor-pointer", v.id === variantId && "pill-active")}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}

      {activeInputs && (
        <div className="plain-card flex flex-wrap items-end gap-4 p-4">
          {activeInputs.map((input) =>
            input.type === "select" ? (
              <label key={input.key} className="flex flex-col gap-1.5">
                <span className="text-xs text-text-dim">{input.label}</span>
                <select
                  value={(inputValues[input.key] as string) ?? input.defaultValue}
                  onChange={(e) => setInputValues((v) => ({ ...v, [input.key]: e.target.value }))}
                  className="w-52 rounded-md border border-border-soft bg-surface-2 px-3 py-1.5 text-sm text-text outline-none focus:border-accent"
                >
                  {input.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <label key={input.key} className="flex flex-col gap-1.5">
                <span className="text-xs text-text-dim">{input.label}</span>
                <input
                  type="number"
                  min={input.min}
                  max={input.max}
                  value={(inputValues[input.key] as number) ?? input.defaultValue}
                  onChange={(e) =>
                    setInputValues((v) => ({ ...v, [input.key]: e.target.valueAsNumber || 0 }))
                  }
                  className="w-28 rounded-md border border-border-soft bg-surface-2 px-3 py-1.5 text-sm text-text outline-none focus:border-accent"
                />
              </label>
            )
          )}
          <button
            onClick={runVisualize}
            className="rounded-md bg-accent px-4 py-1.5 text-sm font-semibold text-[#1a0a05] transition-colors hover:bg-accent-strong"
          >
            Visualize
          </button>
        </div>
      )}

      <div
        ref={splitRef}
        className={cn("flex flex-col gap-5 md:flex-row md:items-start md:gap-0", dragging && "select-none")}
        style={{ "--left-w": `${leftPct}%`, "--right-w": `${100 - leftPct}%` } as CSSProperties}
      >
        <div className="plain-card w-full p-5 md:w-[calc(var(--left-w)-10px)] md:shrink-0">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-sm text-text-muted">{fileName}</span>
            <LanguageSelect value={language} onChange={onLanguageChange} />
          </div>
          <div ref={codeScrollRef} className="max-h-[420px] overflow-y-auto overscroll-contain rounded-lg">
            <CodeBlock code={code} language={language} highlightLine={stages[step].line} />
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-4">
            <Lightbulb size={16} className="mt-0.5 shrink-0 text-yellow-400" />
            <div>
              <p className="text-sm font-semibold text-text">
                Step {step + 1}: {stages[step].stageLabel}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-text-muted">{stages[step].detail}</p>
            </div>
          </div>
        </div>

        <div
          className="group hidden shrink-0 cursor-col-resize select-none items-stretch justify-center self-stretch md:flex md:w-5"
          onPointerDown={() => setDragging(true)}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize panels"
        >
          <div className={cn("min-h-full w-[3px] rounded-full bg-accent/70 transition-colors group-hover:bg-accent", dragging && "bg-accent")} />
        </div>

        <div className="plain-card flex w-full flex-col p-5 md:w-[calc(var(--right-w)-10px)] md:shrink-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              className="rounded-md p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text disabled:opacity-30"
              onClick={() => {
                setStep(0);
                setPlaying(false);
              }}
              disabled={atStart}
              aria-label="Restart"
            >
              <RotateCcw size={16} />
            </button>
            <button
              className="rounded-md p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text disabled:opacity-30"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={atStart}
              aria-label="Previous step"
            >
              <SkipBack size={16} />
            </button>
            <button
              className="rounded-md bg-accent p-2.5 text-[#1a0a05] transition-colors hover:bg-accent-strong"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button
              className="rounded-md p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text disabled:opacity-30"
              onClick={() => setStep((s) => Math.min(stages.length - 1, s + 1))}
              disabled={atEnd}
              aria-label="Next step"
            >
              <SkipForward size={16} />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex gap-1">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={cn(
                    "rounded-md px-2 py-1 text-xs",
                    speed === s ? "bg-accent text-[#1a0a05] font-semibold" : "text-text-muted hover:bg-surface-2"
                  )}
                >
                  {s}x
                </button>
              ))}
            </div>
            <span className="text-xs text-text-dim">
              Step <span className="text-text">{step + 1}</span> / {stages.length}
            </span>
          </div>
        </div>

        <div className="mb-4 h-1.5 w-full rounded-full bg-surface-2">
          <div
            className="h-1.5 rounded-full bg-accent transition-all duration-300"
            style={{ width: `${((step + 1) / stages.length) * 100}%` }}
          />
        </div>

        <div className="overflow-hidden rounded-lg border border-border-soft">
          <div className="flex items-center gap-2 border-b border-border-soft bg-surface-2 px-3 py-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
            <span className="ml-1 text-xs text-text-dim">Output</span>
          </div>
          <div className="h-[88px] min-h-[44px] max-h-[70vh] resize-y overflow-auto whitespace-pre-wrap bg-bg p-4 font-mono text-sm">
            {currentOutput ? (
              <span className="text-emerald-400">{currentOutput}</span>
            ) : (
              <span className="text-text-dim">waiting for output…</span>
            )}
          </div>
        </div>

        {stages[step].tree !== undefined && stages[step].pegs !== undefined ? (
          <div className="mt-4 rounded-lg border border-border-soft bg-surface-2/40 p-4">
            <div className="mb-3 flex justify-end gap-1">
              <button
                onClick={() => setVisualMode("pegs")}
                className={cn("rounded px-2.5 py-1 text-xs font-semibold", visualMode === "pegs" ? "bg-accent-soft text-accent" : "text-text-dim hover:text-text")}
              >
                Tower of Hanoi
              </button>
              <button
                onClick={() => setVisualMode("tree")}
                className={cn("rounded px-2.5 py-1 text-xs font-semibold", visualMode === "tree" ? "bg-accent-soft text-accent" : "text-text-dim hover:text-text")}
              >
                Recursion Tree
              </button>
            </div>
            {visualMode === "pegs" ? <HanoiVisualizer state={stages[step].pegs} /> : <TreeVisualizer root={stages[step].tree} />}
          </div>
        ) : (
          <>
            {stages[step].tree !== undefined && (
              <div className="mt-4 rounded-lg border border-border-soft bg-surface-2/40 p-4">
                <TreeVisualizer root={stages[step].tree} />
              </div>
            )}
            {stages[step].pegs !== undefined && (
              <div className="mt-4 rounded-lg border border-border-soft bg-surface-2/40 p-4">
                <HanoiVisualizer state={stages[step].pegs} />
              </div>
            )}
          </>
        )}

        {stages[step].array !== undefined && (
          <div className="mt-4 rounded-lg border border-border-soft bg-surface-2/40 p-4">
            <ArrayVisualizer array={stages[step].array} label={content.arrayLabel} orientation={content.arrayOrientation} />
          </div>
        )}

        {stages[step].linkedList !== undefined && (
          <div className="mt-4 rounded-lg border border-border-soft bg-surface-2/40 p-4">
            <LinkedListVisualizer state={stages[step].linkedList} label={content.arrayLabel} />
          </div>
        )}

        {stages[step].graph !== undefined && (
          <div className="mt-4 rounded-lg border border-border-soft bg-surface-2/40 p-4">
            <GraphVisualizer state={stages[step].graph} label={content.arrayLabel} />
          </div>
        )}

        {stages[step].boxes && (
          <div className="mt-4 rounded-lg border border-border-soft bg-surface-2/40 p-4">
            <MemoryBoxes boxes={stages[step].boxes!} />
          </div>
        )}
      </div>
      </div>
    </div>
  );
}

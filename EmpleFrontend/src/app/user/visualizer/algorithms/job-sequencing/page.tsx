"use client";

import { useMemo, useState, useEffect } from "react";
import { Play, RefreshCcw } from "lucide-react";
import { VisualizerWorkspace } from "@/components/workspace/VisualizerWorkspace";
import { ExecutionControls } from "@/components/workspace/ExecutionControls";
import { CodeEditorPanel } from "@/components/workspace/CodeEditorPanel";
import { StepExplanation } from "@/components/workspace/StepExplanation";
import { ComplexityPanel } from "@/components/workspace/ComplexityPanel";
import { JobSequencingVisualizer } from "@/components/visualizers/JobSequencingVisualizer";
import { Field, TextInput, PrimaryButton, SecondaryButton, ErrorBanner } from "@/components/workspace/controls";
import { useExecutionPlayer } from "@/lib/engine/useExecutionPlayer";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/engine/types";
import { findTopic } from "@/lib/topics/registry";
import { jobSequencingOperation } from "@/lib/topics/job-sequencing/engine";
import { jobSequencingLearnInfo } from "@/lib/topics/job-sequencing/meta";
import type { JobSequencingState, Job } from "@/lib/topics/job-sequencing/types";

const topic = findTopic("job-sequencing")!;
const MAX_JOBS = 10;

function parseJobs(text: string): Job[] | null {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const jobs: Job[] = [];
  for (const part of parts) {
    const pieces = part.split(":").map((p) => p.trim());
    if (pieces.length !== 3) return null;
    const [id, deadlineStr, profitStr] = pieces;
    const deadline = Number(deadlineStr);
    const profit = Number(profitStr);
    if (!id || Number.isNaN(deadline) || Number.isNaN(profit) || deadline <= 0 || profit <= 0) return null;
    jobs.push({ id, deadline, profit });
  }
  return jobs;
}

export default function JobSequencingPage() {
  const [jobsText, setJobsText] = useState("a:4:20, b:1:10, c:1:40, d:1:30");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [editedCode, setEditedCode] = useState("");

  const player = useExecutionPlayer<JobSequencingState>();
  const originalCode = jobSequencingOperation.sourceByLanguage[language]?.code ?? "";

  useEffect(() => {
    setEditedCode(originalCode);
  }, [originalCode]);

  const activeLine = useMemo(() => {
    const tag = player.currentStep?.tag;
    if (!tag) return null;
    return jobSequencingOperation.sourceByLanguage[language]?.lineMap[tag] ?? null;
  }, [player.currentStep, language]);

  function run() {
    const jobs = parseJobs(jobsText);
    if (!jobs) {
      setError("Enter jobs as id:deadline:profit, comma-separated, e.g. a:4:20, b:1:10.");
      return;
    }
    if (jobs.length > MAX_JOBS) {
      setError(`Use at most ${MAX_JOBS} jobs so the visualization stays readable.`);
      return;
    }
    setError(null);
    const trace = jobSequencingOperation.run({ jobs });
    const last = trace.steps[trace.steps.length - 1];
    if (last.tag === "error") setError(last.explanation);
    player.loadTrace(trace);
  }

  function reset() {
    setError(null);
    player.loadTrace(null);
  }

  const displayState: JobSequencingState = player.currentStep?.state ?? {
    sortedJobs: [],
    slots: [],
    currentJobIndex: null,
    scanSlot: null,
    scheduled: [],
    totalProfit: 0,
  };

  return (
    <VisualizerWorkspace
      topic={topic}
      controls={
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">Job Sequencing</h2>
          <p className="text-xs text-text-secondary">{jobSequencingOperation.description}</p>

          <Field label="Jobs (id:deadline:profit, comma-separated)">
            <TextInput value={jobsText} onChange={(e) => setJobsText(e.target.value)} aria-label="Jobs" />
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

          <ComplexityPanel learn={jobSequencingLearnInfo} complexity={jobSequencingOperation.complexity} />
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
          <JobSequencingVisualizer state={displayState} />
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

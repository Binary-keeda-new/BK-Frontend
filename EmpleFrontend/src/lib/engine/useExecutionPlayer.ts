"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ExecutionTrace } from "./types";

export type PlaybackSpeed = 0.5 | 1 | 2 | 4;

export const PLAYBACK_SPEEDS: PlaybackSpeed[] = [0.5, 1, 2, 4];

const BASE_STEP_MS = 900;

export interface ExecutionPlayer<TState> {
  trace: ExecutionTrace<TState> | null;
  stepIndex: number;
  currentStep: ExecutionTrace<TState>["steps"][number] | null;
  totalSteps: number;
  isPlaying: boolean;
  isComplete: boolean;
  speed: PlaybackSpeed;
  setSpeed: (s: PlaybackSpeed) => void;
  play: () => void;
  pause: () => void;
  next: () => void;
  previous: () => void;
  reset: () => void;
  loadTrace: (trace: ExecutionTrace<TState> | null) => void;
}

/** Drives play/pause/step/speed over a deterministic ExecutionTrace.
 * Shared by every visualizer so playback semantics stay identical
 * across every topic. Loading a new trace cancels any in-flight
 * playback so stale timers can never mutate a newer visualization. */
export function useExecutionPlayer<TState>(): ExecutionPlayer<TState> {
  const [trace, setTrace] = useState<ExecutionTrace<TState> | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [playRequested, setPlayRequested] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const traceRef = useRef(trace);
  useEffect(() => {
    traceRef.current = trace;
  }, [trace]);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const loadTrace = useCallback(
    (nextTrace: ExecutionTrace<TState> | null) => {
      clearTimer();
      setPlayRequested(false);
      setTrace(nextTrace);
      setStepIndex(0);
      // Every topic's "run" action funnels through here, so this is the one
      // place that can tell the workspace to jump to the Code view on run,
      // without every page having to wire that up itself.
      if (nextTrace && typeof window !== "undefined") {
        window.dispatchEvent(new Event("visualizer:focus-code"));
      }
    },
    [clearTimer]
  );

  const totalSteps = trace?.steps.length ?? 0;
  const isComplete = totalSteps > 0 && stepIndex >= totalSteps - 1;
  // Playback auto-stops once the last step is reached, without needing a
  // setState call inside the timer effect: the public flag is simply
  // derived from "the user asked to play" AND "there's more to play".
  const isPlaying = playRequested && !isComplete;

  const pause = useCallback(() => {
    clearTimer();
    setPlayRequested(false);
  }, [clearTimer]);

  const next = useCallback(() => {
    setStepIndex((i) => {
      const t = traceRef.current;
      if (!t) return i;
      return Math.min(i + 1, t.steps.length - 1);
    });
  }, []);

  const previous = useCallback(() => {
    clearTimer();
    setPlayRequested(false);
    setStepIndex((i) => Math.max(i - 1, 0));
  }, [clearTimer]);

  const reset = useCallback(() => {
    clearTimer();
    setPlayRequested(false);
    setStepIndex(0);
  }, [clearTimer]);

  const play = useCallback(() => {
    if (!traceRef.current || traceRef.current.steps.length === 0) return;
    if (stepIndex >= traceRef.current.steps.length - 1) {
      setStepIndex(0);
    }
    setPlayRequested(true);
  }, [stepIndex]);

  // Playback timer: re-armed whenever playing state, speed, or step changes.
  // Naturally stops scheduling once the trace is exhausted; isPlaying above
  // reflects that on its own, so no setState is needed here for that case.
  useEffect(() => {
    if (!isPlaying || !trace) return;
    const delay = BASE_STEP_MS / speed;
    timerRef.current = setTimeout(() => {
      setStepIndex((i) => Math.min(i + 1, trace.steps.length - 1));
    }, delay);
    return clearTimer;
  }, [isPlaying, speed, stepIndex, trace, clearTimer]);

  useEffect(() => clearTimer, [clearTimer]);

  const currentStep = trace && trace.steps.length > 0 ? trace.steps[stepIndex] : null;

  return {
    trace,
    stepIndex,
    currentStep,
    totalSteps,
    isPlaying,
    isComplete,
    speed,
    setSpeed,
    play,
    pause,
    next,
    previous,
    reset,
    loadTrace,
  };
}

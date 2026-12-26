"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight, ArrowLeft, ArrowRight, SlidersHorizontal, Code2, Eye } from "lucide-react";
import clsx from "clsx";
import type { TopicNavEntry } from "@/lib/topics/registry";
import { ALL_TOPICS, topicBasePath, VISUALIZER_BASE } from "@/lib/topics/registry";

interface VisualizerWorkspaceProps {
  topic: TopicNavEntry;
  controls: React.ReactNode;
  code: React.ReactNode;
  visualization: React.ReactNode;
}

type MobileTab = "controls" | "code" | "visual";
type LeftTab = "controls" | "code";

const MIN_LEFT_PCT = 25;
const MAX_LEFT_PCT = 75;
const DEFAULT_LEFT_PCT = 55;

export function VisualizerWorkspace({ topic, controls, code, visualization }: VisualizerWorkspaceProps) {
  const [mobileTab, setMobileTab] = useState<MobileTab>("controls");
  const [leftTab, setLeftTab] = useState<LeftTab>("controls");
  const [leftPct, setLeftPct] = useState(DEFAULT_LEFT_PCT);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const basePath = topicBasePath(topic);
  const idx = ALL_TOPICS.findIndex((t) => t.slug === topic.slug);
  const prev = idx > 0 ? ALL_TOPICS[idx - 1] : null;
  const next = idx < ALL_TOPICS.length - 1 ? ALL_TOPICS[idx + 1] : null;

  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (!draggingRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setLeftPct(Math.min(MAX_LEFT_PCT, Math.max(MIN_LEFT_PCT, pct)));
  }, []);

  const stopDragging = useCallback(() => {
    draggingRef.current = false;
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, []);

  useEffect(() => {
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", stopDragging);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopDragging);
    };
  }, [handlePointerMove, stopDragging]);

  useEffect(() => {
    function focusCode() {
      setLeftTab("code");
      setMobileTab("code");
    }
    window.addEventListener("visualizer:focus-code", focusCode);
    return () => window.removeEventListener("visualizer:focus-code", focusCode);
  }, []);

  function startDragging() {
    draggingRef.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* breadcrumbs + prev/next */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-bg-panel px-4 py-2.5 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-text-muted">
          <Link href="/user/visualizer" className="focus-ring hover:text-text-primary">
            Home
          </Link>
          <ChevronRight size={12} />
          <Link href={basePath} className="focus-ring hover:text-text-primary">
            {basePath === `${VISUALIZER_BASE}/data-structures`
              ? "Data Structures"
              : basePath === `${VISUALIZER_BASE}/basics`
                ? "Programming Basics"
                : "Algorithms"}
          </Link>
          <ChevronRight size={12} />
          <span className="font-semibold text-text-primary">{topic.name}</span>
        </nav>
        <div className="flex items-center gap-2">
          {prev && (
            <Link
              href={`${topicBasePath(prev)}/${prev.slug}`}
              className="focus-ring flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-text-secondary hover:bg-bg-surface"
            >
              <ArrowLeft size={12} /> {prev.name}
            </Link>
          )}
          <Link
            href={basePath}
            className="focus-ring rounded-lg border border-border-subtle px-2 py-1 text-xs text-text-secondary hover:bg-bg-surface"
          >
            All topics
          </Link>
          {next && (
            <Link
              href={`${topicBasePath(next)}/${next.slug}`}
              className="focus-ring flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-text-secondary hover:bg-bg-surface"
            >
              {next.name} <ArrowRight size={12} />
            </Link>
          )}
        </div>
      </div>

      {/* mobile tabs */}
      <div className="flex border-b border-border-subtle lg:hidden" role="tablist">
        {(
          [
            { id: "controls", label: "Operations", icon: SlidersHorizontal },
            { id: "code", label: "Code", icon: Code2 },
            { id: "visual", label: "Visualize", icon: Eye },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={mobileTab === t.id}
            onClick={() => setMobileTab(t.id)}
            className={clsx(
              "focus-ring flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-semibold",
              mobileTab === t.id
                ? "border-b-2 border-accent-cyan text-accent-cyan"
                : "text-text-secondary"
            )}
          >
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {/* desktop 2-column resizable / mobile tabbed */}
      <div ref={containerRef} className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section
          className={clsx(
            "flex min-h-0 flex-col overflow-hidden border-b border-border-subtle lg:w-[var(--left-pct)] lg:shrink-0 lg:border-b-0 lg:border-r",
            mobileTab === "visual" ? "hidden lg:flex" : "flex"
          )}
          style={{ "--left-pct": `${leftPct}%` } as React.CSSProperties}
        >
          {/* left-column internal tab bar (desktop only) */}
          <div className="hidden shrink-0 border-b border-border-subtle lg:flex" role="tablist">
            {(
              [
                { id: "controls", label: "Operations", icon: SlidersHorizontal },
                { id: "code", label: "Code", icon: Code2 },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={leftTab === t.id}
                onClick={() => setLeftTab(t.id)}
                className={clsx(
                  "focus-ring flex flex-1 items-center justify-center gap-1.5 py-2 text-xs font-semibold",
                  leftTab === t.id
                    ? "border-b-2 border-accent-cyan text-accent-cyan"
                    : "text-text-secondary"
                )}
              >
                <t.icon size={14} /> {t.label}
              </button>
            ))}
          </div>

          <div
            className={clsx(
              "min-h-0 flex-1 overflow-y-auto p-4",
              mobileTab === "controls" ? "block" : "hidden",
              leftTab === "controls" ? "lg:block" : "lg:hidden"
            )}
          >
            {controls}
          </div>
          <div
            className={clsx(
              "min-h-0 flex-1 overflow-y-auto p-4",
              mobileTab === "code" ? "block" : "hidden",
              leftTab === "code" ? "lg:block" : "lg:hidden"
            )}
          >
            {code}
          </div>
        </section>

        {/* drag handle (desktop only) */}
        <div
          onPointerDown={startDragging}
          className="hidden w-1.5 shrink-0 cursor-col-resize items-stretch bg-border-subtle transition-colors hover:bg-accent-cyan lg:flex"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize columns"
        />

        <section
          className={clsx(
            "min-h-0 overflow-y-auto p-4 lg:min-w-0 lg:flex-1",
            mobileTab === "visual" ? "block" : "hidden lg:block"
          )}
        >
          {visualization}
        </section>
      </div>
    </div>
  );
}

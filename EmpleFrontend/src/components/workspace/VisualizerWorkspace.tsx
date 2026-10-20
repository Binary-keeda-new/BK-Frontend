"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, ArrowLeft, ArrowRight, SlidersHorizontal, Code2, Eye } from "lucide-react";
import clsx from "clsx";
import type { TopicNavEntry } from "@/lib/topics/registry";
import { ALL_TOPICS, topicBasePath } from "@/lib/topics/registry";

interface VisualizerWorkspaceProps {
  topic: TopicNavEntry;
  controls: React.ReactNode;
  code: React.ReactNode;
  visualization: React.ReactNode;
}

type MobileTab = "controls" | "code" | "visual";

export function VisualizerWorkspace({ topic, controls, code, visualization }: VisualizerWorkspaceProps) {
  const [mobileTab, setMobileTab] = useState<MobileTab>("controls");
  const basePath = topicBasePath(topic);
  const idx = ALL_TOPICS.findIndex((t) => t.slug === topic.slug);
  const prev = idx > 0 ? ALL_TOPICS[idx - 1] : null;
  const next = idx < ALL_TOPICS.length - 1 ? ALL_TOPICS[idx + 1] : null;

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-1 flex-col overflow-hidden">
      {/* breadcrumbs + prev/next */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-bg-panel px-4 py-2.5 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-text-muted">
          <Link href="/user/visualizer" className="focus-ring hover:text-text-primary">
            Visualizer
          </Link>
          <ChevronRight size={12} />
          <Link href={basePath} className="focus-ring hover:text-text-primary">
            {topic.category === "basics" ? "Programming Basics" : basePath.includes("data-structures") ? "Data Structures" : "Algorithms"}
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

      {/* desktop 3-column / mobile tabbed */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[25%_35%_40%]">
        <section
          className={clsx(
            "min-h-0 overflow-y-auto border-b border-border-subtle p-4 lg:border-b-0 lg:border-r",
            mobileTab !== "controls" && "hidden lg:block"
          )}
        >
          {controls}
        </section>
        <section
          className={clsx(
            "min-h-0 overflow-y-auto border-b border-border-subtle p-4 lg:border-b-0 lg:border-r",
            mobileTab !== "code" && "hidden lg:block"
          )}
        >
          {code}
        </section>
        <section className={clsx("min-h-0 overflow-y-auto p-4", mobileTab !== "visual" && "hidden lg:block")}>
          {visualization}
        </section>
      </div>
    </div>
  );
}

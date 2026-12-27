"use client";

import { useMemo, useState } from "react";
import { Code2, Sparkles, HelpCircle, Shuffle, Clock, Database, BrainCircuit } from "lucide-react";
import type { Topic, Language } from "@/features/visualizer/lib/topics";
import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { WorkspaceHeader } from "@/features/visualizer/components/workspace/Breadcrumb";
import { PipelineVisualizer } from "@/features/visualizer/components/workspace/PipelineVisualizer";
import { QuizPanel } from "@/features/visualizer/components/workspace/QuizPanel";
import { MatchPanel } from "@/features/visualizer/components/workspace/MatchPanel";
import { LearnComplexity } from "@/features/visualizer/components/workspace/LearnComplexity";
import { ComparisonCardsView } from "@/features/visualizer/components/workspace/ComparisonCards";

type Section = "visualizer" | "quiz" | "match" | "complexity";

const sections: { id: Section; label: string; icon: typeof Code2 }[] = [
  { id: "visualizer", label: "Visualizer", icon: Sparkles },
  { id: "quiz", label: "Quiz", icon: HelpCircle },
  { id: "match", label: "Match the Following", icon: Shuffle },
  { id: "complexity", label: "Learn & Complexity", icon: BrainCircuit },
];

export function TopicWorkspace({
  topic,
  content,
  prev,
  next,
  sectionLabel,
  basePath,
  hideMatch = false,
}: {
  topic: Topic;
  content: TopicContent;
  prev?: Topic;
  next?: Topic;
  sectionLabel?: string;
  basePath?: string;
  /** Hide the "Match the Following" tab, used for sections that don't have match content, e.g. Data Structures and OOP. */
  hideMatch?: boolean;
}) {
  const [language, setLanguage] = useState<Language>("c");
  const [section, setSection] = useState<Section>("visualizer");
  const visibleSections = useMemo(() => sections.filter((s) => s.id !== "match" || !hideMatch), [hideMatch]);

  return (
    <div className="flex-1">
      <WorkspaceHeader topic={topic} prev={prev} next={next} sectionLabel={sectionLabel} basePath={basePath} />

      <div className="px-6 py-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight">{topic.title}</h1>
          </div>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex gap-2">
              {visibleSections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSection(s.id)}
                  className={
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors " +
                    (section === s.id
                      ? "bg-accent-soft text-accent"
                      : "text-text-muted hover:text-text")
                  }
                >
                  <s.icon size={15} />
                  {s.label}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <span className="pill gap-1.5">
                <Clock size={13} />
                Time
                <span className="font-mono font-semibold text-accent">{content.complexity.time}</span>
              </span>
              <span className="pill gap-1.5">
                <Database size={13} />
                Space
                <span className="font-mono font-semibold text-accent">{content.complexity.space}</span>
              </span>
            </div>
          </div>

          {section === "visualizer" && (
            <>
              <PipelineVisualizer
                key={language}
                content={content}
                language={language}
                onLanguageChange={setLanguage}
              />
              <ComparisonCardsView content={content} language={language} />
            </>
          )}
          {section === "quiz" && <QuizPanel questions={content.quiz[language]} language={language} />}
          {section === "match" && <MatchPanel pairs={content.match[language]} language={language} />}
          {section === "complexity" && <LearnComplexity content={content} language={language} />}
        </div>
      </div>
    </div>
  );
}

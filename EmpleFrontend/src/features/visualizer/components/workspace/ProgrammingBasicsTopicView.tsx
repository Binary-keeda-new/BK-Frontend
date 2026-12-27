"use client";

import type { Topic } from "@/features/visualizer/lib/topics";
import { contentRegistry } from "@/features/visualizer/content/programming-basics";
import { TopicWorkspace } from "@/features/visualizer/components/workspace/TopicWorkspace";
import { ComingSoon } from "@/features/visualizer/components/workspace/ComingSoon";

/**
 * Looks up Programming Basics content client-side, since some topics carry `rebuild`
 * functions that can't cross the server/client component boundary as props.
 */
export function ProgrammingBasicsTopicView({
  slug,
  topic,
  prev,
  next,
}: {
  slug: string;
  topic: Topic;
  prev?: Topic;
  next?: Topic;
}) {
  const content = contentRegistry[slug];

  if (!content) {
    return <ComingSoon topic={topic} prev={prev} next={next} />;
  }

  return <TopicWorkspace topic={topic} content={content} prev={prev} next={next} />;
}

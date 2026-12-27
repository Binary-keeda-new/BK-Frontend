"use client";

import type { Topic } from "@/features/visualizer/lib/topics";
import { dsContentRegistry } from "@/features/visualizer/content/data-structures";
import { TopicWorkspace } from "@/features/visualizer/components/workspace/TopicWorkspace";
import { ComingSoon } from "@/features/visualizer/components/workspace/ComingSoon";
import { HashingBlog } from "@/features/visualizer/components/workspace/HashingBlog";
import { ArrayMemoryBlog } from "@/features/visualizer/components/workspace/ArrayMemoryBlog";
import { StackBasicConceptsBlog } from "@/features/visualizer/components/workspace/StackBasicConceptsBlog";
import { QueueBasicConceptsBlog } from "@/features/visualizer/components/workspace/QueueBasicConceptsBlog";
import { TreeBasicConceptsBlog } from "@/features/visualizer/components/workspace/TreeBasicConceptsBlog";
import { SinglyLinkedListBlog } from "@/features/visualizer/components/workspace/linked-list/SinglyLinkedListBlog";
import { DoublyLinkedListBlog } from "@/features/visualizer/components/workspace/linked-list/DoublyLinkedListBlog";
import { CircularLinkedListBlog } from "@/features/visualizer/components/workspace/linked-list/CircularLinkedListBlog";
import { HeaderLinkedListBlog } from "@/features/visualizer/components/workspace/linked-list/HeaderLinkedListBlog";
import { SentinelNodeBlog } from "@/features/visualizer/components/workspace/linked-list/SentinelNodeBlog";
import { SkipListBlog } from "@/features/visualizer/components/workspace/linked-list/SkipListBlog";
import { GeneralizedLinkedListBlog } from "@/features/visualizer/components/workspace/linked-list/GeneralizedLinkedListBlog";
import { GraphBasicConceptsBlog } from "@/features/visualizer/components/workspace/GraphBasicConceptsBlog";
import { AdjacencyMatrixBlog } from "@/features/visualizer/components/workspace/AdjacencyMatrixBlog";
import { AdjacencyListBlog } from "@/features/visualizer/components/workspace/AdjacencyListBlog";
import { BfsBlog } from "@/features/visualizer/components/workspace/BfsBlog";
import { DfsBlog } from "@/features/visualizer/components/workspace/DfsBlog";
import { TopologicalSortBlog } from "@/features/visualizer/components/workspace/TopologicalSortBlog";
import { WorkspaceHeader } from "@/features/visualizer/components/workspace/Breadcrumb";

const linkedListBlogs: Record<string, React.ComponentType> = {
  "singly-linked-list": SinglyLinkedListBlog,
  "doubly-linked-list": DoublyLinkedListBlog,
  "circular-linked-list": CircularLinkedListBlog,
  "header-linked-list": HeaderLinkedListBlog,
  "sentinel-node": SentinelNodeBlog,
  "skip-list": SkipListBlog,
  "generalized-linked-list": GeneralizedLinkedListBlog,
};

const graphBlogs: Record<string, React.ComponentType> = {
  concepts: GraphBasicConceptsBlog,
  "adjacency-matrix": AdjacencyMatrixBlog,
  "adjacency-list": AdjacencyListBlog,
  bfs: BfsBlog,
  dfs: DfsBlog,
  "topological-sort": TopologicalSortBlog,
};

/**
 * Looks up Data Structures content client-side, since some topics' variants carry
 * `rebuild` functions that can't cross the server/client component boundary as props.
 */
export function DsConceptView({
  dsSlug,
  conceptSlug,
  topic,
  sectionLabel,
  prev,
  next,
}: {
  dsSlug: string;
  conceptSlug: string;
  topic: Topic;
  sectionLabel: string;
  prev?: Topic;
  next?: Topic;
}) {
  const content = dsContentRegistry[dsSlug]?.[conceptSlug];
  const basePath = `/user/visualizer/data-structures/${dsSlug}`;

  if (dsSlug === "hashing" && conceptSlug === "concepts") {
    return (
      <div className="flex-1">
        <WorkspaceHeader topic={topic} prev={prev} next={next} sectionLabel={sectionLabel} basePath={basePath} />
        <div className="px-6 py-6">
          <div className="mx-auto max-w-6xl">
            <HashingBlog />
          </div>
        </div>
      </div>
    );
  }

  if (dsSlug === "stack" && conceptSlug === "concepts") {
    return (
      <div className="flex-1">
        <WorkspaceHeader topic={topic} prev={prev} next={next} sectionLabel={sectionLabel} basePath={basePath} />
        <div className="px-6 py-6">
          <div className="mx-auto max-w-6xl">
            <StackBasicConceptsBlog />
          </div>
        </div>
      </div>
    );
  }

  if (dsSlug === "queue" && conceptSlug === "concepts") {
    return (
      <div className="flex-1">
        <WorkspaceHeader topic={topic} prev={prev} next={next} sectionLabel={sectionLabel} basePath={basePath} />
        <div className="px-6 py-6">
          <div className="mx-auto max-w-6xl">
            <QueueBasicConceptsBlog />
          </div>
        </div>
      </div>
    );
  }

  if (dsSlug === "tree" && conceptSlug === "concepts") {
    return (
      <div className="flex-1">
        <WorkspaceHeader topic={topic} prev={prev} next={next} sectionLabel={sectionLabel} basePath={basePath} />
        <div className="px-6 py-6">
          <div className="mx-auto max-w-6xl">
            <TreeBasicConceptsBlog />
          </div>
        </div>
      </div>
    );
  }

  if (dsSlug === "arrays" && conceptSlug === "memory-representation") {
    return (
      <div className="flex-1">
        <WorkspaceHeader topic={topic} prev={prev} next={next} sectionLabel={sectionLabel} basePath={basePath} />
        <div className="px-6 py-6">
          <div className="mx-auto max-w-6xl">
            <ArrayMemoryBlog />
          </div>
        </div>
      </div>
    );
  }

  if (dsSlug === "linked-list" && linkedListBlogs[conceptSlug]) {
    const LinkedListBlog = linkedListBlogs[conceptSlug];
    return (
      <div className="flex-1">
        <WorkspaceHeader topic={topic} prev={prev} next={next} sectionLabel={sectionLabel} basePath={basePath} />
        <div className="px-6 py-6">
          <div className="mx-auto max-w-6xl">
            <LinkedListBlog />
          </div>
        </div>
      </div>
    );
  }

  if (dsSlug === "graph" && graphBlogs[conceptSlug]) {
    const GraphBlog = graphBlogs[conceptSlug];
    return (
      <div className="flex-1">
        <WorkspaceHeader topic={topic} prev={prev} next={next} sectionLabel={sectionLabel} basePath={basePath} />
        <div className="px-6 py-6">
          <div className="mx-auto max-w-6xl">
            <GraphBlog />
          </div>
        </div>
      </div>
    );
  }

  if (!content) {
    return <ComingSoon topic={topic} prev={prev} next={next} sectionLabel={sectionLabel} basePath={basePath} />;
  }

  return (
    <TopicWorkspace
      topic={topic}
      content={content}
      prev={prev}
      next={next}
      sectionLabel={sectionLabel}
      basePath={basePath}
      hideMatch
    />
  );
}

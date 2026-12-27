import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Topic } from "@/features/visualizer/lib/topics";

export function WorkspaceHeader({
  topic,
  prev,
  next,
  sectionLabel = "Programming Basics",
  basePath = "/user/visualizer/programming-basics",
}: {
  topic: Topic;
  prev?: Topic;
  next?: Topic;
  /** Label for the section crumb, e.g. "Arrays". Defaults to Programming Basics. */
  sectionLabel?: string;
  /** Base route the section (and prev/next topics) live under, e.g. "/user/visualizer/data-structures/arrays". */
  basePath?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
      <div className="flex items-center gap-1.5 text-sm text-text-dim">
        <Link href="/user/visualizer" className="hover:text-text-muted">
          Visualizer
        </Link>
        <span>/</span>
        <Link href={basePath} className="hover:text-text-muted">
          {sectionLabel}
        </Link>
        <span>/</span>
        <span className="font-medium text-text">{topic.title}</span>
      </div>

      <div className="flex items-center gap-2">
        {prev && (
          <Link href={`${basePath}/${prev.slug}`} className="pill gap-1">
            <ChevronLeft size={14} /> {prev.title}
          </Link>
        )}
        <Link href={basePath} className="pill">
          All topics
        </Link>
        {next && (
          <Link href={`${basePath}/${next.slug}`} className="pill gap-1">
            {next.title} <ChevronRight size={14} />
          </Link>
        )}
      </div>
    </div>
  );
}

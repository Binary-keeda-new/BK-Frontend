import { Wrench } from "lucide-react";
import type { Topic } from "@/features/visualizer/lib/topics";
import { WorkspaceHeader } from "@/features/visualizer/components/workspace/Breadcrumb";

export function ComingSoon({
  topic,
  prev,
  next,
  sectionLabel,
  basePath,
}: {
  topic: Topic;
  prev?: Topic;
  next?: Topic;
  sectionLabel?: string;
  basePath?: string;
}) {
  return (
    <div className="flex-1">
      <WorkspaceHeader topic={topic} prev={prev} next={next} sectionLabel={sectionLabel} basePath={basePath} />
      <div className="flex flex-col items-center justify-center px-6 py-24 text-center">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <Wrench size={22} />
        </div>
        <h1 className="text-2xl font-bold">{topic.title}</h1>
        <p className="mt-2 max-w-md text-text-muted">
          This visualizer, quiz, and match-the-following set are coming soon for C, C++, Java, and
          Python.
        </p>
      </div>
    </div>
  );
}

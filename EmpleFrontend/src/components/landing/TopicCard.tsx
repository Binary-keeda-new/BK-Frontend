import Link from "next/link";
import { ArrowRight, Hourglass } from "lucide-react";
import clsx from "clsx";
import type { TopicNavEntry } from "@/lib/topics/registry";
import { topicBasePath } from "@/lib/topics/registry";

export function TopicCard({ topic }: { topic: TopicNavEntry }) {
  const ready = topic.status === "ready";
  const href = `${topicBasePath(topic)}/${topic.slug}`;

  const card = (
    <div
      className={clsx(
        "group relative flex h-full flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-bg-surface p-5 transition-all",
        ready ? "hover:-translate-y-1 hover:border-brand/60 hover:shadow-[0_8px_30px_rgba(244,88,31,0.18)]" : "opacity-60"
      )}
    >
      <div>
        <div className="mb-3 flex items-center justify-between">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: `var(--${topic.color})` }} />
          {!ready && (
            <span className="flex items-center gap-1 rounded-full bg-bg-panel px-2 py-0.5 text-[10px] font-semibold text-text-muted">
              <Hourglass size={10} /> Coming soon
            </span>
          )}
        </div>
        <h3 className="font-bold text-text-primary">{topic.name}</h3>
        <p className="mt-1 text-xs text-text-secondary">{topic.short}</p>
      </div>
      {ready && (
        <span className="flex items-center gap-1 text-xs font-semibold text-brand">
          Open visualizer <ArrowRight size={12} className="transition-transform group-hover:translate-x-1" />
        </span>
      )}
    </div>
  );

  if (!ready) return card;
  return (
    <Link href={href} className="focus-ring block h-full rounded-2xl">
      {card}
    </Link>
  );
}

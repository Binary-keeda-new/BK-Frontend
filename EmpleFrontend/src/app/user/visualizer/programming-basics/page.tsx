import Link from "next/link";
import { programmingBasicsTopics } from "@/features/visualizer/lib/topics";
import { LinkButton } from "@/features/visualizer/components/ui/Button";

export default function ProgrammingBasicsPage() {
  return (
    <main className="flex-1 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Programming Basics</h1>
            <p className="mt-2 max-w-2xl text-text-muted">
              Learn the fundamentals every program is built on. Pick a topic to open its
              interactive workspace, visualizer, quiz, and match-the-following, in C, C++, Java,
              and Python.
            </p>
          </div>
          <LinkButton href="/user/visualizer" variant="ghost">
            Back
          </LinkButton>
        </div>

        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-text-dim">
          Core Topics
        </h2>

        <div className="grid gap-4 md:grid-cols-3">
          {programmingBasicsTopics.map((topic) => (
            <Link
              key={topic.slug}
              href={`/user/visualizer/programming-basics/${topic.slug}`}
              className="plain-card group flex flex-col p-6 transition-colors hover:border-border-soft"
            >
              <span
                className="mb-3 h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: topic.dotColor }}
              />
              <h3 className="font-bold">{topic.title}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-text-muted">
                {topic.description}
              </p>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm font-medium text-accent">Open visualizer</span>
                {!topic.implemented && (
                  <span className="pill !py-1 !text-[11px]">Coming soon</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

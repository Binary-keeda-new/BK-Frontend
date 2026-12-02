import Link from "next/link";
import { Boxes, Workflow, GraduationCap } from "lucide-react";

export default function VisualizerHomePage() {
  return (
    <div className="flex flex-1 flex-col">
      {/* Module cards */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <ModuleCard
            icon={GraduationCap}
            color="brand"
            title="Programming Basics"
            description="Learn the fundamentals every program is built on, before diving into data structures and algorithms."
            examples={["Hello World", "Program Flow", "Pointers", "Recursion", "Loops", "Branching", "Error Types"]}
            href="/user/visualizer/basics"
            cta="Learn the Basics"
          />
          <ModuleCard
            icon={Boxes}
            color="brand-dark"
            title="Data Structure Visualizer"
            description="Explore how data is stored, connected, inserted, deleted, updated, and organized."
            examples={["Arrays", "Strings", "Linked Lists", "Stacks", "Queues", "Trees", "Heaps", "Graphs"]}
            href="/user/visualizer/data-structures"
            cta="Explore Data Structures"
          />
          <ModuleCard
            icon={Workflow}
            color="accent-red"
            title="Algorithm Visualizer"
            description="Watch searching, sorting, and algorithmic techniques execute step by step."
            examples={["Binary Search", "Sorting Algorithms", "Sliding Window", "Prefix Sums", "Kadane's Algorithm"]}
            href="/user/visualizer/algorithms"
            cta="Explore Algorithms"
          />
        </div>
      </section>
    </div>
  );
}

function ModuleCard({
  icon: Icon,
  color,
  title,
  description,
  examples,
  href,
  cta,
}: {
  icon: React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>;
  color: string;
  title: string;
  description: string;
  examples: string[];
  href: string;
  cta: string;
}) {
  return (
    <div className="animated-border flex flex-col">
      <div className="animated-border-inner flex flex-1 flex-col justify-between p-7">
      <div>
        <div
          className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl"
          style={{ backgroundColor: `color-mix(in srgb, var(--${color}) 20%, transparent)` }}
        >
          <Icon size={22} className="text-text-primary" style={{ color: `var(--${color})` }} />
        </div>
        <h3 className="text-xl font-bold text-text-primary">{title}</h3>
        <p className="mt-2 text-text-secondary">{description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {examples.map((e) => (
            <span key={e} className="rounded-full bg-bg-panel px-3 py-1 text-xs text-text-secondary">
              {e}
            </span>
          ))}
        </div>
      </div>
      <Link
        href={href}
        className="focus-ring mt-6 inline-flex w-fit items-center gap-1.5 rounded-xl bg-bg-panel px-4 py-2.5 text-sm font-bold text-text-primary transition-colors hover:bg-bg-surface-raised hover:text-brand"
      >
        {cta}
      </Link>
      </div>
    </div>
  );
}

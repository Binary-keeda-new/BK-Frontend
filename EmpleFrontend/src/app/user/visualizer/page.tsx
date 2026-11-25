import Link from "next/link";
import { Boxes, Workflow, GraduationCap, Sparkles, MousePointerClick, Code2, PlayCircle, Info } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { LivePreview } from "@/components/landing/LivePreview";

export default function VisualizerHomePage() {
  return (
    <div className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border-subtle">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(244,88,31,0.2),transparent_45%),radial-gradient(circle_at_80%_0%,rgba(239,68,68,0.15),transparent_40%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-16">
          <div>
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-bg-surface px-3 py-1 text-xs font-semibold text-brand">
              <Sparkles size={14} /> 100% free � no login required
            </span>
            <h1 className="text-3xl font-bold leading-tight text-text-primary sm:text-5xl">
              See Data Structures. Understand Algorithms. Master the Logic.
            </h1>
            <p className="mt-4 max-w-xl text-text-secondary text-sm sm:text-base">
              Explore how data structures store information and how algorithms transform it. Write code, change
              inputs, and watch every operation come to life.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/user/visualizer/basics"
                className="focus-ring rounded-xl bg-gradient-to-r from-brand to-accent-red px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
              >
                Learn the Basics
              </Link>
              <Link
                href="/user/visualizer/data-structures"
                className="focus-ring rounded-xl bg-gradient-to-r from-brand-dark to-brand px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
              >
                Explore Data Structures
              </Link>
              <Link
                href="/user/visualizer/algorithms"
                className="focus-ring rounded-xl bg-gradient-to-r from-accent-red to-brand px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
              >
                Explore Algorithms
              </Link>
            </div>
          </div>
          <LivePreview />
        </div>
      </section>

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

      {/* How it works */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-14 sm:px-6">
        <h2 className="text-2xl font-bold text-text-primary">How the visualizer works</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <Step
            icon={MousePointerClick}
            color="brand"
            step={1}
            title="Choose a topic"
            description="Pick a data structure or algorithm from the overview � no account needed."
          />
          <Step
            icon={Code2}
            color="accent-red"
            step={2}
            title="Change inputs or code"
            description="Set values, indices, and targets, and inspect the matching Python, C++, Java, or C source."
          />
          <Step
            icon={PlayCircle}
            color="brand-dark"
            step={3}
            title="Watch the execution"
            description="Play, pause, step, and rewind through a synchronized, line-by-line animation."
          />
        </div>
      </section>

      {/* Disclaimer */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6">
        <div className="flex items-start gap-3 rounded-2xl border border-border-subtle bg-bg-surface p-5 text-sm text-text-secondary">
          <Info size={18} className="mt-0.5 shrink-0 text-accent-yellow" />
          <p>
            Visualizer is an educational visualization tool. Animations are simplified teaching models of real
            algorithms and data structures � useful for building intuition, not a substitute for a textbook,
            formal course, or production-grade implementation.
          </p>
        </div>
      </section>

      <Footer />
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
    <div className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-bg-surface p-7">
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
  );
}

function Step({
  icon: Icon,
  color,
  step,
  title,
  description,
}: {
  icon: React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>;
  color: string;
  step: number;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-surface p-6">
      <div className="mb-3 flex items-center gap-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-full font-bold"
          style={{ backgroundColor: `color-mix(in srgb, var(--${color}) 20%, transparent)`, color: `var(--${color})` }}
        >
          {step}
        </div>
        <Icon size={20} style={{ color: `var(--${color})` }} />
      </div>
      <h3 className="font-bold text-text-primary">{title}</h3>
      <p className="mt-1 text-sm text-text-secondary">{description}</p>
    </div>
  );
}

import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-bg-panel">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-text-muted">
            Visualizers is a free educational tool for learning data structures &amp; algorithms. Visualizations are
            simplified teaching models, not production implementations.
          </p>
          <div className="flex gap-4 text-sm">
            <Link href="/user/visualizer" className="focus-ring text-text-secondary hover:text-brand">
              Overview
            </Link>
            <Link href="/user/visualizer/basics" className="focus-ring text-text-secondary hover:text-brand">
              Basics
            </Link>
            <Link href="/user/visualizer/data-structures" className="focus-ring text-text-secondary hover:text-brand">
              Data Structures
            </Link>
            <Link href="/user/visualizer/algorithms" className="focus-ring text-text-secondary hover:text-brand">
              Algorithms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

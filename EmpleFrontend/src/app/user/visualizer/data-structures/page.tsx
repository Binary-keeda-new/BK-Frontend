import { Footer } from "@/components/layout/Footer";
import { BackButton } from "@/components/layout/BackButton";
import { TopicCard } from "@/components/landing/TopicCard";
import { DATA_STRUCTURE_TOPICS } from "@/lib/topics/registry";

const CATEGORY_LABELS: Record<string, string> = {
  "data-structure": "Core Data Structures",
  "tree-algorithms": "Tree Algorithms",
  "heap-algorithms": "Heap Algorithms",
  "graph-algorithms": "Graph Algorithms",
};

const GROUP_ORDER = ["data-structure", "tree-algorithms", "heap-algorithms", "graph-algorithms"] as const;

export default function DataStructuresPage() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="w-full flex-1 px-4 py-10 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-3xl font-bold text-text-primary">Data Structure Visualizer</h1>
          <BackButton />
        </div>
        <p className="mt-2 text-text-secondary">
          Explore how data is stored, connected, inserted, deleted, updated, and organized. Pick a structure to open
          its interactive workspace.
        </p>
        {GROUP_ORDER.map((g) => {
          const topics = DATA_STRUCTURE_TOPICS.filter((t) => t.category === g);
          if (topics.length === 0) return null;
          return (
            <section key={g} className="mt-8">
              <h2 className="mb-3 text-lg font-bold text-text-primary">{CATEGORY_LABELS[g]}</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {topics.map((t) => (
                  <TopicCard key={t.slug} topic={t} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <Footer />
    </div>
  );
}

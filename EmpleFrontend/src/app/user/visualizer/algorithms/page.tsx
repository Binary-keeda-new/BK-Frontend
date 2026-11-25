import { Footer } from "@/components/layout/Footer";
import { BackButton } from "@/components/layout/BackButton";
import { TopicCard } from "@/components/landing/TopicCard";
import { ALGORITHM_TOPICS } from "@/lib/topics/registry";

const CATEGORY_LABELS: Record<string, string> = {
  "algorithm-technique": "Algorithmic Techniques",
  searching: "Searching",
  sorting: "Sorting Algorithms",
  hashing: "Hashing",
  "bit-manipulation": "Bit Manipulation",
  matrix: "Matrix",
  "array-problems": "Array Problems",
  "linked-list-algo": "Linked List Problems",
  "stack-queue-algo": "Stack & Queue Problems",
  "dynamic-programming": "Dynamic Programming",
  "greedy-algorithms": "Greedy Algorithms",
};

const GROUP_ORDER = [
  "algorithm-technique",
  "searching",
  "sorting",
  "hashing",
  "bit-manipulation",
  "matrix",
  "array-problems",
  "linked-list-algo",
  "stack-queue-algo",
  "dynamic-programming",
  "greedy-algorithms",
] as const;

export default function AlgorithmsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="w-full flex-1 px-4 py-10 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-3xl font-bold text-text-primary">Algorithm Visualizer</h1>
          <BackButton />
        </div>
        <p className="mt-2 text-text-secondary">
          Watch searching, sorting, and algorithmic techniques execute step by step, with synchronized code in four
          languages.
        </p>
        {GROUP_ORDER.map((g) => {
          const topics = ALGORITHM_TOPICS.filter((t) => t.category === g);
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

import { Footer } from "@/components/layout/Footer";
import { BackButton } from "@/components/layout/BackButton";
import { TopicCard } from "@/components/landing/TopicCard";
import { BASICS_TOPICS } from "@/lib/topics/registry";

export default function BasicsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="w-full flex-1 px-4 py-10 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-3xl font-bold text-text-primary">Programming Basics</h1>
          <BackButton />
        </div>
        <p className="mt-2 text-text-secondary">
          Before data structures and algorithms, every program rests on the same handful of ideas: how code runs,
          how values move around, and what happens when things go wrong. Start here if you're new to programming.
        </p>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BASICS_TOPICS.map((t) => (
            <TopicCard key={t.slug} topic={t} />
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}

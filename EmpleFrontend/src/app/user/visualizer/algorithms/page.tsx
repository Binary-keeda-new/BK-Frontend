import { Share2 } from "lucide-react";
import { LinkButton } from "@/features/visualizer/components/ui/Button";

export default function AlgorithmsPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
        <Share2 size={22} />
      </div>
      <h1 className="text-2xl font-bold">Algorithm Visualizer</h1>
      <p className="mt-2 max-w-md text-text-muted">
        Binary Search, Sorting Algorithms, Sliding Window, Prefix Sums, and Kadane&apos;s
        Algorithm are coming soon.
      </p>
      <LinkButton href="/user/visualizer" variant="secondary" className="mt-6">
        Back to Visualizer
      </LinkButton>
    </main>
  );
}

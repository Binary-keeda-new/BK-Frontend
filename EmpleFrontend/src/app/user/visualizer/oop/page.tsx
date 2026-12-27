import { Component } from "lucide-react";
import { LinkButton } from "@/features/visualizer/components/ui/Button";

export default function OopPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
        <Component size={22} />
      </div>
      <h1 className="text-2xl font-bold">OOP Visualizer</h1>
      <p className="mt-2 max-w-md text-text-muted">
        Classes, objects, inheritance, polymorphism, and encapsulation are coming soon.
      </p>
      <LinkButton href="/user/visualizer" variant="secondary" className="mt-6">
        Back to Visualizer
      </LinkButton>
    </main>
  );
}

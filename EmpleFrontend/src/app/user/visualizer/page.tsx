import Link from "next/link";
import { GraduationCap, Network } from "lucide-react";
import { GlowCard } from "@/features/visualizer/components/ui/GlowCard";

const sections = [
  {
    href: "/user/visualizer/programming-basics",
    icon: GraduationCap,
    title: "Programming Basics",
    description:
      "Learn the fundamentals every program is built on, before diving into data structures and algorithms.",
    cta: "Learn the Basics",
  },
  {
    href: "/user/visualizer/data-structures",
    icon: Network,
    title: "Data Structure Visualizer",
    description:
      "Explore how data is stored, connected, inserted, deleted, updated, and organized.",
    cta: "Explore Data Structures",
  },
];

export default function Home() {
  return (
    <main className="flex-1 px-6 py-16 md:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="grid gap-6 md:grid-cols-2">
          {sections.map((s) => (
            <GlowCard key={s.href} className="h-full">
              <div className="flex h-full flex-col">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <s.icon size={24} strokeWidth={2} />
                </div>
                <h2 className="text-xl font-bold">{s.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-text-muted">{s.description}</p>

                <div className="flex-1" />

                <Link
                  href={s.href}
                  className="mt-7 inline-flex items-center justify-center rounded-lg bg-text px-4 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-white"
                >
                  {s.cta}
                </Link>
              </div>
            </GlowCard>
          ))}
        </div>
      </div>
    </main>
  );
}

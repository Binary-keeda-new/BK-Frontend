import Link from "next/link";
import { dataStructureSections } from "@/features/visualizer/lib/ds-topics";
import { LinkButton } from "@/features/visualizer/components/ui/Button";

export default function DataStructuresPage() {
  return (
    <main className="flex-1 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Data Structure Visualizer</h1>
          </div>
          <LinkButton href="/user/visualizer" variant="ghost">
            Back
          </LinkButton>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {dataStructureSections.map((ds) => {
            const implementedCount = ds.concepts.filter((c) => c.implemented).length;
            return (
              <Link
                key={ds.slug}
                href={`/user/visualizer/data-structures/${ds.slug}`}
                className="plain-card group flex flex-col p-6 transition-colors hover:border-border-soft"
              >
                <span className="mb-3 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: ds.dotColor }} />
                <h3 className="font-bold">{ds.title}</h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-text-muted">{ds.description}</p>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-medium text-accent">
                    {ds.concepts.length} topic{ds.concepts.length === 1 ? "" : "s"}
                  </span>
                  {implementedCount === 0 && <span className="pill !py-1 !text-[11px]">Coming soon</span>}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}

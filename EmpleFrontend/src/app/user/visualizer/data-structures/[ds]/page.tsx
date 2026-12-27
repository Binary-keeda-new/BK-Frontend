import Link from "next/link";
import { notFound } from "next/navigation";
import { dataStructureSections, getDataStructure } from "@/features/visualizer/lib/ds-topics";
import { LinkButton } from "@/features/visualizer/components/ui/Button";

export function generateStaticParams() {
  return dataStructureSections.map((d) => ({ ds: d.slug }));
}

export default async function DataStructurePage({ params }: { params: Promise<{ ds: string }> }) {
  const { ds: dsSlug } = await params;
  const ds = getDataStructure(dsSlug);
  if (!ds) notFound();

  return (
    <main className="flex-1 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-sm text-text-dim">
              <Link href="/user/visualizer/data-structures" className="hover:text-text-muted">
                Data Structures
              </Link>
              <span>/</span>
              <span className="font-medium text-text">{ds.title}</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">{ds.title}</h1>
          </div>
          <LinkButton href="/user/visualizer/data-structures" variant="ghost">
            Back
          </LinkButton>
        </div>

        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-text-dim">Topics</h2>

        <div className="grid gap-4 md:grid-cols-3">
          {ds.concepts.map((concept) => (
            <Link
              key={concept.slug}
              href={`/user/visualizer/data-structures/${ds.slug}/${concept.slug}`}
              className="plain-card group flex flex-col p-6 transition-colors hover:border-border-soft"
            >
              <span className="mb-3 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: concept.dotColor }} />
              <h3 className="font-bold">{concept.title}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-text-muted">{concept.description}</p>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm font-medium text-accent">Open visualizer</span>
                {!concept.implemented && <span className="pill !py-1 !text-[11px]">Coming soon</span>}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

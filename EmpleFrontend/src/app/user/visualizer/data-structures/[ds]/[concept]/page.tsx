import { notFound } from "next/navigation";
import { dataStructureSections, getDataStructure, getDsConcept, getAdjacentDsConcepts } from "@/features/visualizer/lib/ds-topics";
import { DsConceptView } from "@/features/visualizer/components/workspace/DsConceptView";

export function generateStaticParams() {
  return dataStructureSections.flatMap((ds) =>
    ds.concepts.map((c) => ({ ds: ds.slug, concept: c.slug }))
  );
}

export default async function DsConceptPage({
  params,
}: {
  params: Promise<{ ds: string; concept: string }>;
}) {
  const { ds: dsSlug, concept: conceptSlug } = await params;
  const ds = getDataStructure(dsSlug);
  const topic = getDsConcept(dsSlug, conceptSlug);
  if (!ds || !topic) notFound();

  const { prev, next } = getAdjacentDsConcepts(dsSlug, conceptSlug);

  return (
    <DsConceptView
      dsSlug={dsSlug}
      conceptSlug={conceptSlug}
      topic={topic}
      sectionLabel={ds.title}
      prev={prev}
      next={next}
    />
  );
}

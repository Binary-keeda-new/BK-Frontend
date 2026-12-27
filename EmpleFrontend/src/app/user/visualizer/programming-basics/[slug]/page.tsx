import { notFound } from "next/navigation";
import { programmingBasicsTopics, getTopic, getAdjacentTopics } from "@/features/visualizer/lib/topics";
import { ProgrammingBasicsTopicView } from "@/features/visualizer/components/workspace/ProgrammingBasicsTopicView";

export function generateStaticParams() {
  return programmingBasicsTopics.map((t) => ({ slug: t.slug }));
}

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  const { prev, next } = getAdjacentTopics(slug);

  return <ProgrammingBasicsTopicView slug={slug} topic={topic} prev={prev} next={next} />;
}

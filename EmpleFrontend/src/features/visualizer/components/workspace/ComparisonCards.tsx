import { CircleSlash, Bomb, Copy, Link2 } from "lucide-react";
import type { ComparisonCardSide, ComparisonExample, ComparisonIcon, TopicContent } from "@/features/visualizer/lib/content-types";
import type { Language } from "@/features/visualizer/lib/topics";

const ICONS: Record<ComparisonIcon, { icon: React.ReactNode; accentText: string; accentBg: string }> = {
  compile: { icon: <CircleSlash size={16} />, accentText: "text-sky-400", accentBg: "bg-sky-500/10" },
  runtime: { icon: <Bomb size={16} />, accentText: "text-red-400", accentBg: "bg-red-500/10" },
  value: { icon: <Copy size={16} />, accentText: "text-sky-400", accentBg: "bg-sky-500/10" },
  reference: { icon: <Link2 size={16} />, accentText: "text-fuchsia-400", accentBg: "bg-fuchsia-500/10" },
};

function ExampleCard({ side }: { side: ComparisonCardSide }) {
  const { icon, accentText, accentBg } = ICONS[side.icon];

  return (
    <div className="plain-card flex-1 p-5">
      <div className="mb-4 flex items-center gap-2.5">
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${accentBg} ${accentText}`}>
          {icon}
        </div>
        <h3 className="font-semibold">{side.title}</h3>
      </div>

      <div className="flex flex-col gap-3">
        {side.examples.map((ex: ComparisonExample) => (
          <div key={ex.title} className="rounded-lg border border-border bg-surface-2 p-3">
            <p className="mb-1.5 text-sm font-semibold">{ex.title}</p>
            <pre className="mb-1.5 overflow-x-auto rounded bg-bg p-2 font-mono text-[12px] leading-relaxed text-text-muted">
              {ex.code}
            </pre>
            <p className="text-xs leading-relaxed text-text-dim">{ex.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ComparisonCardsView({
  content,
  language,
}: {
  content: TopicContent;
  language: Language;
}) {
  const cards = content.comparisonCards?.[language];
  if (!cards) return null;

  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-2">
      <ExampleCard side={cards.left} />
      <ExampleCard side={cards.right} />
    </div>
  );
}

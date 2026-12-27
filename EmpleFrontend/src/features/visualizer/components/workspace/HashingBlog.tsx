"use client";

import { Hash, Zap, Shuffle, Rocket, HelpCircle, Gauge, BookOpen, Code2 } from "lucide-react";
import { LinkButton } from "@/features/visualizer/components/ui/Button";
import { CollisionDiagrams } from "@/features/visualizer/components/workspace/CollisionDiagrams";
import { QuizPanel } from "@/features/visualizer/components/workspace/QuizPanel";
import { hashingAllOperationsContent } from "@/features/visualizer/content/data-structures/hashing/all-operations";
import { hashingBlogQuiz } from "@/features/visualizer/content/data-structures/hashing/blog";

function SectionHeading({
  icon: Icon,
  color,
  children,
}: {
  icon: typeof Hash;
  color: "accent" | "sky" | "fuchsia" | "emerald" | "amber" | "violet";
  children: React.ReactNode;
}) {
  const colorClasses: Record<typeof color, string> = {
    accent: "bg-accent-soft text-accent",
    sky: "bg-sky-500/10 text-sky-400",
    fuchsia: "bg-fuchsia-500/10 text-fuchsia-400",
    emerald: "bg-emerald-500/10 text-emerald-400",
    amber: "bg-amber-500/10 text-amber-400",
    violet: "bg-violet-500/10 text-violet-400",
  };
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorClasses[color]}`}>
        <Icon size={19} />
      </div>
      <h2 className="text-xl font-bold text-text">{children}</h2>
    </div>
  );
}

function HashFlowDiagram() {
  return (
    <svg viewBox="0 0 420 110" className="w-full" style={{ maxWidth: 480 }}>
      <rect x={0} y={35} width={90} height={40} rx={8} className="fill-surface-2 stroke-border-soft" strokeWidth={1.5} />
      <text x={45} y={59} textAnchor="middle" className="fill-text text-[13px] font-mono font-semibold">
        "apple"
      </text>
      <line x1={90} y1={55} x2={140} y2={55} className="stroke-text-dim" strokeWidth={1.5} markerEnd="url(#hfarrow)" />
      <rect x={140} y={25} width={140} height={60} rx={8} className="fill-accent-soft stroke-accent" strokeWidth={1.5} />
      <text x={210} y={50} textAnchor="middle" className="fill-accent text-[12px] font-mono font-bold">
        hash(key)
      </text>
      <text x={210} y={68} textAnchor="middle" className="fill-text-muted text-[10px] font-mono">
        = key % size
      </text>
      <line x1={280} y1={55} x2={330} y2={55} className="stroke-text-dim" strokeWidth={1.5} markerEnd="url(#hfarrow)" />
      <rect x={330} y={35} width={90} height={40} rx={8} className="fill-emerald-500/10 stroke-emerald-500/50" strokeWidth={1.5} />
      <text x={375} y={59} textAnchor="middle" className="fill-emerald-300 text-[13px] font-mono font-semibold">
        index 3
      </text>
      <defs>
        <marker id="hfarrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-text-dim" />
        </marker>
      </defs>
    </svg>
  );
}

function SpeedComparisonDiagram() {
  return (
    <svg viewBox="0 0 420 110" className="w-full" style={{ maxWidth: 480 }}>
      <text x={0} y={16} className="fill-text-muted text-[11px] font-semibold">
        Linear search (array/list), O(n)
      </text>
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={i * 30} y={24} width={24} height={24} rx={4} className={i === 6 ? "fill-accent-soft stroke-accent" : "fill-surface-2 stroke-border-soft"} strokeWidth={1.5} />
      ))}
      <text x={8 * 30 + 10} y={41} className="fill-text-dim text-[10px]">
        ← checks every slot
      </text>

      <text x={0} y={76} className="fill-text-muted text-[11px] font-semibold">
        Hash table, O(1) average
      </text>
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={i * 30} y={84} width={24} height={24} rx={4} className={i === 3 ? "fill-emerald-500/10 stroke-emerald-500/60" : "fill-surface-2 stroke-border-soft"} strokeWidth={1.5} />
      ))}
      <text x={8 * 30 + 10} y={101} className="fill-text-dim text-[10px]">
        ← jumps straight there
      </text>
    </svg>
  );
}

function LoadFactorDiagram({ filled, total }: { filled: number; total: number }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={
            "flex h-8 w-8 items-center justify-center rounded-md border-2 text-[10px] font-mono font-semibold " +
            (i < filled ? "border-accent bg-accent-soft text-text" : "border-dashed border-border-soft/60 bg-transparent text-text-dim")
          }
        >
          {i < filled ? "●" : "·"}
        </div>
      ))}
    </div>
  );
}

export function HashingBlog() {
  return (
    <div className="mb-12 overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="border-b border-border bg-gradient-to-br from-accent-soft/40 via-transparent to-transparent px-6 py-8 sm:px-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">Hashing, explained</p>
        <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
          Why a hash table turns "find this" into "go directly there"
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-text-muted">
          A quick, visual tour of hashing, what it is, why it's one of the most useful ideas in computer
          science, and how real hash tables deal with the one problem that comes with it: collisions.
        </p>
      </div>

      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-2">
        <section>
          <SectionHeading icon={Hash} color="accent">
            What is Hashing?
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted">
            A <strong className="text-text">hash function</strong> takes a key, a number, a string, anything,
            and converts it into a small integer: an index into an array. Insert, lookup, update, and delete
            all start the same way: compute the index, then go straight to that slot.
          </p>
          <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <HashFlowDiagram />
          </div>
          <div className="mt-3 rounded-lg border border-accent/20 bg-accent-soft/10 p-4 text-sm leading-relaxed text-text-muted">
            <p className="mb-1 font-semibold text-text">Worked example</p>
            <p>
              Say the table has <strong className="text-text">10 slots</strong> (indices 0–9) and the hash
              function is <span className="font-mono text-accent">key % 10</span>. Inserting the key{" "}
              <span className="font-mono text-text">23</span>: 23 % 10 = <strong className="text-text">3</strong>,
              so it's stored at index 3. Insert <span className="font-mono text-text">47</span> next: 47 % 10 ={" "}
              <strong className="text-text">7</strong> → index 7. Looking up 23 later means computing 23 % 10 = 3
              and reading that one slot directly, no scanning needed.
            </p>
          </div>
        </section>

        <section>
          <SectionHeading icon={Zap} color="sky">
            Why Do We Need It?
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted">
            Without hashing, finding a value means checking elements one by one, an array or list scan costs
            O(n). A hash table skips the search entirely: computing an index is O(1), so lookup, insertion, and
            deletion are all O(1) <em>on average</em>, regardless of how many keys are stored.
          </p>
          <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <SpeedComparisonDiagram />
          </div>
          <div className="mt-3 rounded-lg border border-sky-500/20 bg-sky-500/5 p-4 text-sm leading-relaxed text-text-muted">
            <p className="mb-1 font-semibold text-text">Worked example</p>
            <p>
              A phone book app stores <strong className="text-text">1,000,000 contacts</strong>. To find
              "Ananya", a plain array scan checks contacts one by one, up to 1,000,000 comparisons in the worst
              case. A hash table instead computes{" "}
              <span className="font-mono text-accent">hash("Ananya") % tableSize</span> once, jumps straight to
              that slot, and finds her in roughly <strong className="text-text">one step</strong>, regardless of
              whether the phone book has 100 contacts or 100 million.
            </p>
          </div>
        </section>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={Shuffle} color="fuchsia">
          How Do We Avoid Collisions?
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted">
          Since there are usually far more possible keys than table slots, two different keys landing on the
          same index, a <strong className="text-text">collision</strong>, is inevitable eventually. Every
          real hash table picks one of these strategies to handle it:
        </p>
        <CollisionDiagrams techniques={hashingAllOperationsContent.collisionTechniques!} />
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={Gauge} color="amber">
          Load Factor
        </SectionHeading>
        <p className="mb-3 text-sm leading-relaxed text-text-muted">
          The <strong className="text-text">load factor</strong>, written <span className="font-mono text-accent">α = n / m</span>,
          measures how "full" a hash table is. A low load factor means most slots are empty and collisions are
          rare; a high load factor means slots are crowded, so more keys land on the same index and chains/probe
          sequences get longer, degrading lookup from O(1) toward O(n) in the worst case.
        </p>
        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border-soft bg-surface-2/40 p-3">
            <p className="font-mono text-sm font-bold text-text">
              n <span className="font-sans font-normal text-text-muted">= number of keys currently stored</span>
            </p>
            <p className="mt-1 text-xs leading-relaxed text-text-muted">
              Example: if you've inserted the keys 23, 47, 12, 5, 89, 31, and 60 into the table, n = 7, there are 7
              keys in it right now.
            </p>
          </div>
          <div className="rounded-lg border border-border-soft bg-surface-2/40 p-3">
            <p className="font-mono text-sm font-bold text-text">
              m <span className="font-sans font-normal text-text-muted">= number of slots (the table's capacity)</span>
            </p>
            <p className="mt-1 text-xs leading-relaxed text-text-muted">
              Example: if the table was created as an array of 10 buckets (indices 0–9), m = 10, regardless of how
              many of those slots are actually occupied.
            </p>
          </div>
        </div>
        <p className="mb-5 text-sm leading-relaxed text-text-muted">
          Putting the two together: with n = 7 keys stored in a table of m = 10 slots, the load factor is{" "}
          α = 7 / 10 = <strong className="text-text">0.7</strong>, meaning the table is 70% full on average (some
          slots may hold more than one key via chaining, others may be empty, but 0.7 is the overall density).
        </p>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
            <p className="mb-2 text-sm font-semibold text-text">Before resizing: m = 10, n = 7</p>
            <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
              <LoadFactorDiagram filled={7} total={10} />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-text-muted">
              α = 7 / 10 = <strong className="text-text">0.7</strong>. Most hash table implementations trigger a
              resize once α crosses a threshold like 0.7–0.75, because beyond that point collisions become
              frequent enough to noticeably slow things down.
            </p>
          </div>
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
            <p className="mb-2 text-sm font-semibold text-text">After resizing: m = 20, same n = 7</p>
            <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
              <LoadFactorDiagram filled={7} total={20} />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-text-muted">
              Doubling the table to 20 slots (and rehashing every existing key into its new slot, since{" "}
              <span className="font-mono text-accent">key % m</span> changes when m changes) drops the load factor
              to α = 7 / 20 = <strong className="text-text">0.35</strong>, spreading keys back out and restoring
              fast, mostly-collision-free O(1) access.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-violet-500/5 px-6 py-10 sm:px-10">
        <SectionHeading icon={BookOpen} color="violet">
          Applications of Hashing
        </SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-violet-500/20 bg-bg p-4">
            <div className="mb-2 flex items-center gap-2">
              <BookOpen size={16} className="text-violet-400" />
              <p className="text-sm font-semibold text-violet-300">Dictionary</p>
            </div>
            <p className="text-xs leading-relaxed text-text-muted">
              A dictionary (word → definition) is a textbook hash map: hashing the word gives an index straight to
              its definition in roughly O(1), instead of scanning every entry alphabetically. This is exactly how
              "dictionary"/"map" types in most programming languages (Python's dict, Java's HashMap, JS objects)
              are implemented under the hood.
            </p>
          </div>
          <div className="rounded-lg border border-violet-500/20 bg-bg p-4">
            <div className="mb-2 flex items-center gap-2">
              <Code2 size={16} className="text-violet-400" />
              <p className="text-sm font-semibold text-violet-300">Symbol Table in a Compiler</p>
            </div>
            <p className="text-xs leading-relaxed text-text-muted">
              While compiling source code, the compiler must track every variable, function, and type name it has
              seen, along with its scope, type, and memory location. It stores these in a{" "}
              <strong className="text-text">symbol table</strong> keyed by identifier name and backed by a hash
              table, so looking up whether "x" was already declared, or resolving a function call to its
              definition, is O(1) instead of a linear scan through every symbol seen so far.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-emerald-500/5 px-6 py-8 sm:px-10">
        <SectionHeading icon={Rocket} color="emerald">
          Try It Yourself
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted">
          Step through a real hash table being built, probed, and searched, then see hashing solve a classic
          interview problem in a single pass.
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/user/visualizer/data-structures/hashing/all-operations" variant="primary">
            Visualize Basic Operations
          </LinkButton>
          <LinkButton href="/user/visualizer/data-structures/hashing/two-sum" variant="secondary">
            Visualize the 2 Sum Problem
          </LinkButton>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={HelpCircle} color="accent">
          Test Your Understanding
        </SectionHeading>
        <p className="mb-6 text-sm leading-relaxed text-text-muted">
          10 questions, including a few quick calculations, covering everything above.
        </p>
        <QuizPanel questions={hashingBlogQuiz} language="c" />
      </div>
    </div>
  );
}

"use client";

import { Layers, Workflow, GitBranch, Puzzle, Scale, HelpCircle } from "lucide-react";
import { LinkButton } from "@/features/visualizer/components/ui/Button";
import { QuizPanel } from "@/features/visualizer/components/workspace/QuizPanel";
import { ChainDiagram } from "@/features/visualizer/components/workspace/linked-list/shared";
import { stackConceptsQuiz } from "@/features/visualizer/content/data-structures/stack/blog";

type Color = "accent" | "sky" | "fuchsia" | "emerald";

const colorClasses: Record<Color, string> = {
  accent: "bg-accent-soft text-accent",
  sky: "bg-sky-500/10 text-sky-400",
  fuchsia: "bg-fuchsia-500/10 text-fuchsia-400",
  emerald: "bg-emerald-500/10 text-emerald-400",
};

function SectionHeading({
  icon: Icon,
  color,
  children,
}: {
  icon: typeof Layers;
  color: Color;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorClasses[color]}`}>
        <Icon size={19} />
      </div>
      <h2 className="text-xl font-bold text-text">{children}</h2>
    </div>
  );
}

function ArrayStackDiagram() {
  const values = ["10", "20", "30"];
  const boxW = 70;
  const boxH = 44;
  return (
    <svg viewBox={`0 0 220 ${boxH * values.length + 50}`} className="w-full" style={{ maxWidth: 260 }}>
      <defs>
        <marker id="stackarrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-accent" />
        </marker>
      </defs>
      {values
        .slice()
        .reverse()
        .map((v, i) => {
          const isTop = i === 0;
          const y = 10 + i * boxH;
          return (
            <g key={i} transform={`translate(30, ${y})`}>
              <rect width={boxW} height={boxH - 4} rx={8} className={isTop ? "fill-accent-soft stroke-accent" : "fill-surface-2 stroke-border-soft"} strokeWidth={1.5} />
              <text x={boxW / 2} y={(boxH - 4) / 2 + 5} textAnchor="middle" className="fill-text text-[14px] font-mono font-semibold">
                {v}
              </text>
              <text x={-6} y={(boxH - 4) / 2 + 4} textAnchor="end" className="fill-text-dim text-[10px] font-mono">
                [{values.length - 1 - i}]
              </text>
            </g>
          );
        })}
      <line x1={115} y1={10 + boxH * 0.1} x2={105} y2={10 + boxH * 0.1} className="stroke-accent" strokeWidth={1.5} markerEnd="url(#stackarrow)" />
      <text x={120} y={10 + boxH * 0.1 + 4} className="fill-accent text-[11px] font-mono font-semibold">
        top
      </text>
    </svg>
  );
}

export function StackBasicConceptsBlog() {
  return (
    <div className="mb-12 overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="border-b border-border bg-gradient-to-br from-accent-soft/40 via-transparent to-transparent px-6 py-8 sm:px-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">Stack, explained</p>
        <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
          Last In, First Out, the simplest restricted-access structure
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-text-muted text-justify">
          A visual tour of what a stack is, how it's implemented on top of both an array and a linked list, and
          where it shows up in real systems, including how it powers depth-first search.
        </p>
      </div>

      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-2">
        <section>
          <SectionHeading icon={Layers} color="accent">
            What is a Stack?
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
            A <strong className="text-text">stack</strong> is a linear data structure that only allows access at
            one end, the <strong className="text-text">top</strong>. Elements are added (<em>pushed</em>) and
            removed (<em>popped</em>) from that same end, giving{" "}
            <strong className="text-text">LIFO</strong> (Last In, First Out) behavior: whatever was pushed most
            recently is the first thing popped. There is no way to reach an element in the middle without first
            removing everything above it.
          </p>
          <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
            The classic analogy is a <strong className="text-text">stack of plates</strong>: you can only add a
            new plate to the top, and you can only take the top plate off, never one from the middle without
            unstacking everything above it first.
          </p>
          <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <div className="flex justify-center">
              <ArrayStackDiagram />
            </div>
          </div>
        </section>

        <section>
          <SectionHeading icon={Workflow} color="sky">
            The Four Core Operations
          </SectionHeading>
          <div className="grid gap-3">
            {[
              { name: "push(x)", body: "Add x to the top of the stack. O(1)." },
              { name: "pop()", body: "Remove and return the top element. O(1)." },
              { name: "peek() / top()", body: "Read the top element without removing it. O(1)." },
              { name: "isEmpty()", body: "Check whether the stack currently holds any elements." },
            ].map((op) => (
              <div key={op.name} className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3">
                <p className="font-mono text-sm font-semibold text-sky-300">{op.name}</p>
                <p className="mt-1 text-xs leading-relaxed text-text-muted">{op.body}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={GitBranch} color="fuchsia">
          Two Ways to Implement a Stack
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted text-justify">
          A stack is an <em>interface</em> (push/pop/peek/isEmpty), not a single concrete structure. It's commonly
          built on top of either a plain array or a singly linked list, each with its own trade-offs.
        </p>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-border-soft bg-surface-2/40 p-5">
            <p className="mb-2 text-sm font-semibold text-text">Array-based Stack</p>
            <p className="mb-3 text-xs leading-relaxed text-text-muted text-justify">
              Elements live in a fixed (or dynamically resized) array, with a <span className="font-mono text-text">top</span>{" "}
              index tracking the current top. push writes to{" "}
              <span className="font-mono text-text">arr[top]</span> and increments top; pop decrements top and
              reads <span className="font-mono text-text">arr[top]</span>. Excellent cache locality (contiguous
              memory), but a fixed-size array can overflow once full.
            </p>
            <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
              <ArrayStackDiagram />
            </div>
            <p className="mt-2 text-center text-[11px] text-text-dim">arr[top] = 30, the array index "top" points at (30 was pushed most recently)</p>
          </div>
          <div className="rounded-lg border border-border-soft bg-surface-2/40 p-5">
            <p className="mb-2 text-sm font-semibold text-text">Linked-List-based Stack</p>
            <p className="mb-3 text-xs leading-relaxed text-text-muted text-justify">
              The <span className="font-mono text-text">head</span> of a singly linked list plays the role of
              top. push inserts a new node at the head; pop removes the head node. Both are O(1), and the stack
              can grow to any size (bounded only by available memory), at the cost of one extra pointer per node
              and worse cache locality.
            </p>
            <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
              <ChainDiagram variant="singly" values={["30", "20", "10"]} color="emerald" />
            </div>
            <p className="mt-2 text-center text-[11px] text-text-dim">HEAD = top of the stack (30 was pushed most recently)</p>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-emerald-500/5 px-6 py-10 sm:px-10">
        <SectionHeading icon={Puzzle} color="emerald">
          Applications of a Stack
        </SectionHeading>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-emerald-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">Function Call Stack</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">
              Every function call pushes a new frame (its local variables and return address); returning pops it.
              This is exactly why unbounded recursion causes a "stack overflow".
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">Depth-First Search (DFS)</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">
              DFS always explores the most recently discovered node next, pure LIFO order. It's implemented either
              with the implicit call stack (recursive DFS) or an explicit stack (iterative DFS).
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">Undo / Redo</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">
              Editors push each action onto an undo stack; undoing pops the most recent one and pushes it onto a
              redo stack, a textbook LIFO workflow.
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">Balanced Parentheses</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">
              Push every opening bracket, pop and match on every closing one, a mismatch or a non-empty stack at
              the end means the expression is unbalanced.
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">Expression Parsing</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">
              Converting infix to postfix/prefix, and evaluating postfix expressions, both rely on a stack to hold
              pending operators or operands. See the dedicated cards for this.
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">Browser Back Button</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">
              Visited pages are pushed onto a history stack; going "back" pops the most recently visited page.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={Scale} color="accent">
          Array vs Linked List: Which to Use?
        </SectionHeading>
        <div className="overflow-x-auto rounded-lg border border-border-soft">
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-soft bg-surface-2/60">
                <th className="px-4 py-2.5 font-semibold text-text">Aspect</th>
                <th className="px-4 py-2.5 font-semibold text-text">Array-based</th>
                <th className="px-4 py-2.5 font-semibold text-text">Linked-list-based</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["push / pop", "O(1) amortized (O(1) worst case if pre-sized)", "O(1), always"],
                ["Memory overhead", "None beyond the data", "One extra pointer per node"],
                ["Cache locality", "Excellent, contiguous memory", "Poor, nodes can be scattered"],
                ["Growth limit", "Fixed capacity, or resized in chunks", "Grows one node at a time, no hard ceiling"],
                ["Typical use", "Performance-critical, bounded-size stacks", "Unbounded or unpredictable-size stacks"],
              ].map((row) => (
                <tr key={row[0]} className="border-b border-border-soft last:border-0">
                  <td className="px-4 py-2.5 font-semibold text-text">{row[0]}</td>
                  <td className="px-4 py-2.5 text-text-muted">{row[1]}</td>
                  <td className="px-4 py-2.5 text-text-muted">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="border-t border-border bg-sky-500/5 px-6 py-8 sm:px-10">
        <SectionHeading icon={Workflow} color="sky">
          Try It Yourself
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted text-justify">
          Step through push, pop, peek, and isEmpty on a real stack, then see a stack solve classic expression
          problems.
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/user/visualizer/data-structures/stack/all-operations" variant="primary">
            Visualize Basic Operations
          </LinkButton>
          <LinkButton href="/user/visualizer/data-structures/stack/infix-to-postfix" variant="secondary">
            Visualize Infix to Postfix
          </LinkButton>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={HelpCircle} color="accent">
          Test Your Understanding
        </SectionHeading>
        <p className="mb-6 text-sm leading-relaxed text-text-muted text-justify">
          8 questions covering everything above.
        </p>
        <QuizPanel questions={stackConceptsQuiz} language="c" />
      </div>
    </div>
  );
}

"use client";

import { Rows3, Workflow, GitBranch, Puzzle, Scale, HelpCircle, RotateCw, ArrowLeftRight, ListOrdered } from "lucide-react";
import { LinkButton } from "@/features/visualizer/components/ui/Button";
import { QuizPanel } from "@/features/visualizer/components/workspace/QuizPanel";
import { queueConceptsQuiz } from "@/features/visualizer/content/data-structures/queue/blog";

type Color = "accent" | "sky" | "fuchsia" | "emerald" | "amber";

const colorClasses: Record<Color, string> = {
  accent: "bg-accent-soft text-accent",
  sky: "bg-sky-500/10 text-sky-400",
  fuchsia: "bg-fuchsia-500/10 text-fuchsia-400",
  emerald: "bg-emerald-500/10 text-emerald-400",
  amber: "bg-amber-500/10 text-amber-400",
};

function SectionHeading({
  icon: Icon,
  color,
  children,
}: {
  icon: typeof Rows3;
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

function Box({ v, highlight }: { v: string; highlight?: "front" | "rear" }) {
  return (
    <div
      className={
        "flex h-11 w-16 shrink-0 items-center justify-center rounded-lg border-2 font-mono text-sm font-semibold " +
        (highlight ? "border-accent bg-accent-soft text-text" : "border-border-soft bg-surface-2 text-text-muted")
      }
    >
      {v}
    </div>
  );
}

function ArrayQueueDiagram() {
  const values = ["10", "20", "30", "40"];
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-end gap-2">
        {values.map((v, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            {i === 0 && <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold text-[#1a0a05]">FRONT</span>}
            {i !== 0 && <span className="h-[18px]" />}
            <Box v={v} highlight={i === 0 ? "front" : i === values.length - 1 ? "rear" : undefined} />
            <span className="font-mono text-[10px] text-text-dim">[{i}]</span>
          </div>
        ))}
      </div>
      <span className="rounded bg-emerald-500/80 px-1.5 py-0.5 text-[10px] font-bold text-[#06150d]">REAR (last filled slot)</span>
    </div>
  );
}

function LinkedQueueDiagram() {
  const values = ["10", "20", "30"];
  const Label = ({ children, visible, className }: { children: React.ReactNode; visible?: boolean; className?: string }) => (
    <span className={"rounded px-1.5 py-0.5 text-[10px] font-bold " + (visible ? className ?? "" : "invisible")}>{children}</span>
  );
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2">
        {values.map((v, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="flex flex-col items-center gap-1">
              {i === 0 ? (
                <Label visible className="bg-accent text-[#1a0a05]">
                  FRONT (head)
                </Label>
              ) : i === values.length - 1 ? (
                <Label visible className="bg-emerald-500/80 text-[#06150d]">
                  REAR (tail)
                </Label>
              ) : (
                <Label>x</Label>
              )}
              <Box v={v} />
            </div>
            <div className="flex flex-col items-center gap-1">
              <Label>x</Label>
              <span className="flex h-11 items-center font-mono text-lg text-text-dim">&rarr;</span>
            </div>
          </div>
        ))}
        <div className="flex flex-col items-center gap-1">
          <Label>x</Label>
          <span className="flex h-11 items-center font-mono text-xs text-text-dim">NULL</span>
        </div>
      </div>
    </div>
  );
}

function CircularQueueDiagram() {
  const slots = ["10", "20", "30", "", "", ""];
  const front: number = 0;
  const rear: number = 2;
  const n = slots.length;
  const size = 280;
  const topPad = 40;
  const cx = size / 2;
  const cy = size / 2 + topPad;
  const radius = 96;
  const boxSize = 54;

  const pos = (i: number) => {
    const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
    return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <svg viewBox={`0 0 ${size} ${size + topPad}`} className="w-full" style={{ maxWidth: 300 }}>
        <defs>
          <marker id="cqarrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="fill-text-dim" />
          </marker>
          <marker id="cqarrow-wrap" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="fill-accent" />
          </marker>
        </defs>

        <circle cx={cx} cy={cy} r={radius} fill="none" className="stroke-border-soft" strokeWidth={1} strokeDasharray="4 4" />

        {slots.map((_, i) => {
          const a = pos(i);
          const b = pos((i + 1) % n);
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const len = Math.sqrt(dx * dx + dy * dy);
          const ux = dx / len;
          const uy = dy / len;
          const pad = boxSize / 2 + 6;
          const x1 = a.x + ux * pad;
          const y1 = a.y + uy * pad;
          const x2 = b.x - ux * pad;
          const y2 = b.y - uy * pad;
          const isWrap = i === n - 1;
          return (
            <line
              key={`arrow-${i}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className={isWrap ? "stroke-accent" : "stroke-text-dim"}
              strokeWidth={isWrap ? 2 : 1.5}
              markerEnd={isWrap ? "url(#cqarrow-wrap)" : "url(#cqarrow)"}
            />
          );
        })}

        {slots.map((v, i) => {
          const { x, y } = pos(i);
          const filled = !!v;
          return (
            <g key={i} transform={`translate(${x}, ${y})`}>
              {i === front && (
                <g transform={`translate(0, ${-boxSize / 2 - 20})`}>
                  <rect x={-12} y={-10} width={24} height={18} rx={5} className="fill-accent" />
                  <text x={0} y={3} textAnchor="middle" className="text-[10px] font-bold" fill="#1a0a05">
                    F
                  </text>
                </g>
              )}
              {i === rear && (
                <g transform={`translate(${i === front ? 26 : 0}, ${-boxSize / 2 - 20})`}>
                  <rect x={-12} y={-10} width={24} height={18} rx={5} className="fill-emerald-500" />
                  <text x={0} y={3} textAnchor="middle" className="text-[10px] font-bold" fill="#06150d">
                    R
                  </text>
                </g>
              )}
              <rect
                x={-boxSize / 2}
                y={-boxSize / 2}
                width={boxSize}
                height={boxSize}
                rx={9}
                strokeWidth={2}
                className={filled ? "fill-surface-2 stroke-accent" : "fill-transparent stroke-border-soft/60"}
                strokeDasharray={filled ? undefined : "4 3"}
              />
              <text x={0} y={-2} textAnchor="middle" className="fill-text font-mono text-[13px] font-semibold">
                {v || "·"}
              </text>
              <text x={0} y={boxSize / 2 + 14} textAnchor="middle" className="fill-text-dim font-mono text-[10px]">
                {i}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="text-center text-[11px] text-text-dim">
        rear = (rear + 1) % capacity wraps back to index 0 (orange arrow), reusing freed slots 3, 4, 5...
      </p>
    </div>
  );
}

function DequeDiagram() {
  const values = ["10", "20", "30"];
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-3">
        <div className="flex flex-col items-center gap-1 text-accent">
          <span className="font-mono text-lg">&harr;</span>
          <span className="text-[10px] font-bold">push/pop front</span>
        </div>
        <div className="flex gap-2">
          {values.map((v, i) => (
            <Box key={i} v={v} />
          ))}
        </div>
        <div className="flex flex-col items-center gap-1 text-emerald-400">
          <span className="font-mono text-lg">&harr;</span>
          <span className="text-[10px] font-bold">push/pop back</span>
        </div>
      </div>
    </div>
  );
}

export function QueueBasicConceptsBlog() {
  return (
    <div className="mb-12 overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="border-b border-border bg-gradient-to-br from-accent-soft/40 via-transparent to-transparent px-6 py-8 sm:px-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">Queue, explained</p>
        <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">First In, First Out, the line everyone waits their turn in</h1>
        <p className="mt-3 text-sm leading-relaxed text-text-muted text-justify">
          A visual tour of what a queue is, how it's implemented on top of both an array and a linked list, the
          circular queue trick, deques, priority queues, and where queues show up in real systems, including
          Breadth-First Search.
        </p>
      </div>

      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-2">
        <section>
          <SectionHeading icon={Rows3} color="accent">
            What is a Queue?
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
            A <strong className="text-text">queue</strong> is a linear data structure that restricts access to two
            ends: new elements are added (<em>enqueued</em>) at the <strong className="text-text">rear</strong>,
            and elements are removed (<em>dequeued</em>) from the <strong className="text-text">front</strong>.
            This gives <strong className="text-text">FIFO</strong> (First In, First Out) behavior: whichever
            element has been waiting longest is the next one out.
          </p>
          <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
            The classic analogy is a <strong className="text-text">line at a ticket counter</strong>: new people
            join at the back, and whoever reached the front first is served first, no cutting in line.
          </p>
        </section>

        <section>
          <SectionHeading icon={Workflow} color="sky">
            The Four Core Operations
          </SectionHeading>
          <div className="grid gap-3">
            {[
              { name: "enqueue(x)", body: "Add x to the rear of the queue. O(1)." },
              { name: "dequeue()", body: "Remove and return the element at the front. O(1) with a circular buffer or linked list." },
              { name: "peek() / front()", body: "Read the front element without removing it. O(1)." },
              { name: "isEmpty()", body: "Check whether the queue currently holds any elements." },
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
          Two Ways to Implement a Queue
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted text-justify">
          Like a stack, a queue is an <em>interface</em>, not a single concrete structure. It's commonly built on
          top of either an array or a singly linked list, with one key difference from a stack: a queue touches
          BOTH ends, so an array version needs a trick to stay efficient, and a linked-list version needs a second
          pointer.
        </p>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-border-soft bg-surface-2/40 p-5">
            <p className="mb-2 text-sm font-semibold text-text">Array-based Queue</p>
            <p className="mb-3 text-xs leading-relaxed text-text-muted text-justify">
              Elements live in an array, with <span className="font-mono text-text">front</span> and{" "}
              <span className="font-mono text-text">rear</span> indices tracking the two active ends. enqueue
              writes to <span className="font-mono text-text">arr[rear]</span> and advances rear; naive dequeue
              reads <span className="font-mono text-text">arr[front]</span> and then has to shift every remaining
              element left, O(n), unless a circular buffer is used instead.
            </p>
            <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
              <ArrayQueueDiagram />
            </div>
          </div>
          <div className="rounded-lg border border-border-soft bg-surface-2/40 p-5">
            <p className="mb-2 text-sm font-semibold text-text">Linked-List-based Queue</p>
            <p className="mb-3 text-xs leading-relaxed text-text-muted text-justify">
              The <span className="font-mono text-text">head</span> plays the role of front, and a separate{" "}
              <span className="font-mono text-text">tail</span> pointer plays the role of rear. enqueue appends a
              new node after tail (O(1), no walk needed); dequeue removes the head node (O(1)). Keeping a tail
              pointer is the one addition a queue needs over a stack, which only ever touches the head.
            </p>
            <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
              <LinkedQueueDiagram />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={RotateCw} color="amber">
          Circular Queue
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted text-justify">
          A plain array-based queue has a problem: once front advances past the early slots, those slots are gone
          forever, even though the elements there have already been removed. A{" "}
          <strong className="text-text">circular queue</strong> fixes this by treating the array as a ring: the
          next index after the last slot wraps back to 0, computed as{" "}
          <span className="font-mono text-text">(index + 1) % capacity</span>. This reclaims freed slots, making
          both enqueue and dequeue O(1) with no shifting ever required.
        </p>
        <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
          <CircularQueueDiagram />
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={ArrowLeftRight} color="sky">
          Deque (Double-Ended Queue)
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted text-justify">
          A <strong className="text-text">deque</strong> generalizes a queue by allowing insertion AND removal at
          both ends, not just enqueue-at-rear / dequeue-at-front. It can simulate both a stack and a queue
          depending on which operations you use.
        </p>
        <div className="mb-5 flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
          <DequeDiagram />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3">
            <p className="mb-1 text-sm font-semibold text-sky-300">Input-restricted Deque</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">Insertion allowed at only ONE end, but removal allowed at both ends.</p>
          </div>
          <div className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3">
            <p className="mb-1 text-sm font-semibold text-sky-300">Output-restricted Deque</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">Removal allowed at only ONE end, but insertion allowed at both ends.</p>
          </div>
          <div className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3">
            <p className="mb-1 text-sm font-semibold text-sky-300">General (unrestricted) Deque</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">Both insertion and removal allowed at both ends, the fully flexible version.</p>
          </div>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={ListOrdered} color="fuchsia">
          Priority Queue
        </SectionHeading>
        <p className="text-sm leading-relaxed text-text-muted text-justify">
          A <strong className="text-text">priority queue</strong> breaks strict FIFO order on purpose: each element
          carries a priority, and the next one dequeued is always whichever has the best priority right now (lowest
          or highest, depending on convention), regardless of arrival order. It's typically implemented with a{" "}
          <strong className="text-text">heap</strong> for O(log n) insert and extract-min/max, rather than a plain
          array or linked list. Operating systems use priority queues to decide which process runs next, and
          Dijkstra's shortest-path algorithm uses one to always expand the closest unvisited node first.
        </p>
      </div>

      <div className="border-t border-border bg-emerald-500/5 px-6 py-10 sm:px-10">
        <SectionHeading icon={Puzzle} color="emerald">
          Applications of a Queue
        </SectionHeading>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-emerald-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">Breadth-First Search (BFS)</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">
              BFS enqueues each discovered neighbor and dequeues from the front, guaranteeing every node at the
              current depth is visited before any node at the next depth.
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">CPU / Job Scheduling</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">
              Round Robin scheduling keeps a ready queue of jobs, giving each a fixed time slice and re-enqueuing it
              at the back if it isn't finished. See the dedicated card for a full simulation.
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">Print / Task Spoolers</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">
              Print jobs are queued and printed in the order they were submitted, first requested, first printed.
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">I/O and Data Buffers</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">
              Keyboard input, network packets, and streaming data are buffered in a queue so producers and consumers
              can run at different speeds without losing order.
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">Call Center / Customer Service</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">
              Callers are served in the order they called, a textbook real-world FIFO queue.
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-bg p-4">
            <p className="mb-1 text-sm font-semibold text-emerald-300">Priority Scheduling</p>
            <p className="text-xs leading-relaxed text-text-muted text-justify">
              A priority queue variant lets urgent tasks (e.g. emergency processes) jump ahead of lower-priority
              ones, while otherwise behaving like a queue.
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
                ["Enqueue / Dequeue", "O(1) with a circular buffer, O(n) if naively shifted", "O(1), always, with a tail pointer"],
                ["Memory overhead", "None beyond the data", "One extra pointer per node, plus a tail reference"],
                ["Cache locality", "Excellent, contiguous memory", "Poor, nodes can be scattered"],
                ["Growth limit", "Fixed capacity, or resized in chunks", "Grows one node at a time, no hard ceiling"],
                ["Typical use", "Performance-critical, bounded-size queues (ring buffers)", "Unbounded or unpredictable-size queues"],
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
          Step through enqueue, dequeue, and peek on a real queue, then see a queue power a classic CPU scheduling
          simulation.
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/user/visualizer/data-structures/queue/all-operations" variant="primary">
            Visualize Basic Operations
          </LinkButton>
          <LinkButton href="/user/visualizer/data-structures/queue/job-scheduling" variant="secondary">
            Visualize Job Scheduling
          </LinkButton>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={HelpCircle} color="accent">
          Test Your Understanding
        </SectionHeading>
        <p className="mb-6 text-sm leading-relaxed text-text-muted text-justify">8 questions covering everything above.</p>
        <QuizPanel questions={queueConceptsQuiz} language="c" />
      </div>
    </div>
  );
}

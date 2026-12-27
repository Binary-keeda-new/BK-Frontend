"use client";

import {
  Box,
  Rows3,
  Columns3,
  LayoutGrid,
  Sparkles,
  HelpCircle,
  Puzzle,
} from "lucide-react";
import { LinkButton } from "@/features/visualizer/components/ui/Button";
import { QuizPanel } from "@/features/visualizer/components/workspace/QuizPanel";
import { arrayMemoryBlogQuiz } from "@/features/visualizer/content/data-structures/arrays/blog";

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
  icon: typeof Box;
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

function WorkedExample({
  color,
  children,
}: {
  color: Color;
  children: React.ReactNode;
}) {
  const borders: Record<Color, string> = {
    accent: "border-accent/20 bg-accent-soft/10",
    sky: "border-sky-500/20 bg-sky-500/5",
    fuchsia: "border-fuchsia-500/20 bg-fuchsia-500/5",
    emerald: "border-emerald-500/20 bg-emerald-500/5",
    amber: "border-amber-500/20 bg-amber-500/5",
  };
  return (
    <div className={`mt-3 rounded-lg border p-4 text-sm leading-relaxed text-text-muted ${borders[color]}`}>
      <p className="mb-3 font-semibold text-text">Worked example</p>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

/** A[0]..A[4], contiguous boxes each labeled with its own memory address. */
function OneDArrayDiagram() {
  const base = 2000;
  const size = 4;
  const values = [12, 45, 7, 23, 56];
  const boxW = 64;
  return (
    <svg viewBox={`0 0 ${values.length * boxW + 10} 112`} className="w-full" style={{ maxWidth: 420 }}>
      {values.map((v, i) => (
        <g key={i} transform={`translate(${i * boxW + 5}, 10)`}>
          <rect
            width={boxW - 6}
            height={48}
            rx={8}
            className={i === 2 ? "fill-accent-soft stroke-accent" : "fill-surface-2 stroke-border-soft"}
            strokeWidth={1.5}
          />
          <text x={(boxW - 6) / 2} y={23} textAnchor="middle" className="fill-text-dim text-[9px] font-mono">
            A[{i}]
          </text>
          <text x={(boxW - 6) / 2} y={41} textAnchor="middle" className="fill-text text-[13px] font-mono font-semibold">
            {v}
          </text>
          <text x={(boxW - 6) / 2} y={70} textAnchor="middle" className="fill-text-dim text-[9px] font-mono">
            {base + i * size}
          </text>
        </g>
      ))}
      <text x={5} y={100} className="fill-text text-[10px] font-mono font-semibold">
        base = {base}, size = {size} bytes each, address = base + i × size
      </text>
    </svg>
  );
}

const ROWS = 3;
const COLS = 4;
const palette = ["#e8603c", "#38bdf8", "#4ade80"]; // one color per row
const colPalette = ["#e8603c", "#38bdf8", "#4ade80", "#a78bfa"]; // one color per column

const CELL = 54;
const GAP = 7;
const STRIP_CELL = 44;
const STRIP_GAP = 4;
const STRIP_CELL_H = 34;

const GRID_H = (ROWS - 1) * (CELL + GAP) + CELL; // bottom edge of the grid
const LABEL_Y = GRID_H + 24; // "finish row..." caption baseline
const STRIP_Y = LABEL_Y + 14; // top of the flattened strip
const NOTE_Y = STRIP_Y + STRIP_CELL_H + 24; // "linear memory, index = ..." baseline
const DIAGRAM_H = NOTE_Y + 8;

/** 3x4 grid colored by row, flattened row-by-row into a linear strip below it. */
function RowMajorDiagram() {
  const order: { r: number; c: number }[] = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) order.push({ r, c });
  const gridW = COLS * (CELL + GAP) - GAP;
  const stripW = order.length * (STRIP_CELL + STRIP_GAP) - STRIP_GAP;
  const w = Math.max(gridW, stripW);

  return (
    <svg viewBox={`0 0 ${w} ${DIAGRAM_H}`} className="w-full" style={{ maxWidth: 520 }}>
      {Array.from({ length: ROWS }).map((_, r) =>
        Array.from({ length: COLS }).map((_, c) => (
          <g key={`${r}-${c}`} transform={`translate(${c * (CELL + GAP)}, ${r * (CELL + GAP)})`}>
            <rect width={CELL} height={CELL} rx={8} fill={`${palette[r]}22`} stroke={palette[r]} strokeWidth={1.5} />
            <text x={CELL / 2} y={CELL / 2 + 5} textAnchor="middle" className="fill-text text-[13px] font-mono font-semibold">
              {r},{c}
            </text>
          </g>
        ))
      )}

      <text x={0} y={LABEL_Y} className="fill-text-dim text-[11px]">
        finish row 0, then row 1, then row 2
      </text>

      {order.map((pos, i) => (
        <g key={i} transform={`translate(${i * (STRIP_CELL + STRIP_GAP)}, ${STRIP_Y})`}>
          <rect width={STRIP_CELL} height={STRIP_CELL_H} rx={6} fill={`${palette[pos.r]}22`} stroke={palette[pos.r]} strokeWidth={1.5} />
          <text x={STRIP_CELL / 2} y={22} textAnchor="middle" className="fill-text text-[12px] font-mono">
            {pos.r},{pos.c}
          </text>
        </g>
      ))}
      <text x={0} y={NOTE_Y} className="fill-text-dim text-[11px]">
        linear memory, index = i × {COLS} (cols) + j
      </text>
    </svg>
  );
}

/** Same 3x4 grid colored by column, flattened column-by-column into a linear strip below it. */
function ColumnMajorDiagram() {
  const order: { r: number; c: number }[] = [];
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) order.push({ r, c });
  const gridW = COLS * (CELL + GAP) - GAP;
  const stripW = order.length * (STRIP_CELL + STRIP_GAP) - STRIP_GAP;
  const w = Math.max(gridW, stripW);

  return (
    <svg viewBox={`0 0 ${w} ${DIAGRAM_H}`} className="w-full" style={{ maxWidth: 520 }}>
      {Array.from({ length: ROWS }).map((_, r) =>
        Array.from({ length: COLS }).map((_, c) => (
          <g key={`${r}-${c}`} transform={`translate(${c * (CELL + GAP)}, ${r * (CELL + GAP)})`}>
            <rect width={CELL} height={CELL} rx={8} fill={`${colPalette[c]}22`} stroke={colPalette[c]} strokeWidth={1.5} />
            <text x={CELL / 2} y={CELL / 2 + 5} textAnchor="middle" className="fill-text text-[13px] font-mono font-semibold">
              {r},{c}
            </text>
          </g>
        ))
      )}

      <text x={0} y={LABEL_Y} className="fill-text-dim text-[11px]">
        finish column 0, then column 1, column 2, column 3
      </text>

      {order.map((pos, i) => (
        <g key={i} transform={`translate(${i * (STRIP_CELL + STRIP_GAP)}, ${STRIP_Y})`}>
          <rect width={STRIP_CELL} height={STRIP_CELL_H} rx={6} fill={`${colPalette[pos.c]}22`} stroke={colPalette[pos.c]} strokeWidth={1.5} />
          <text x={STRIP_CELL / 2} y={22} textAnchor="middle" className="fill-text text-[12px] font-mono">
            {pos.r},{pos.c}
          </text>
        </g>
      ))}
      <text x={0} y={NOTE_Y} className="fill-text-dim text-[11px]">
        linear memory, index = j × {ROWS} (rows) + i
      </text>
    </svg>
  );
}

const LOGICAL_ROWS = 2;
const LOGICAL_COLS = 4;
const L_CELL = 46;
const L_GAP = 6;
const L_STRIP_CELL = 38;
const L_STRIP_GAP = 4;
const L_STRIP_H = 30;

const L_GRID_W = LOGICAL_COLS * (L_CELL + L_GAP) - L_GAP;
const L_GRID_H = (LOGICAL_ROWS - 1) * (L_CELL + L_GAP) + L_CELL;
const L_TITLE_Y = 14;
const L_GRID_Y = 26;
const L_ARROW_Y = L_GRID_Y + L_GRID_H + 20;
const L_STRIP_Y = L_ARROW_Y + 16;
const L_CAPTION_Y = L_STRIP_Y + L_STRIP_H + 24;
const L_HEIGHT = L_CAPTION_Y + 8;
const L_STRIP_W = LOGICAL_ROWS * LOGICAL_COLS * (L_STRIP_CELL + L_STRIP_GAP) - L_STRIP_GAP;
const L_WIDTH = Math.max(L_GRID_W, L_STRIP_W);

/** A small 2x4 matrix (logical view) collapsing into one flat strip of memory (physical view). */
function LogicalToLinearDiagram() {
  const flat: { r: number; c: number }[] = [];
  for (let r = 0; r < LOGICAL_ROWS; r++) for (let c = 0; c < LOGICAL_COLS; c++) flat.push({ r, c });

  return (
    <svg viewBox={`0 0 ${L_WIDTH} ${L_HEIGHT}`} className="w-full" style={{ maxWidth: 420 }}>
      <text x={0} y={L_TITLE_Y} className="fill-text-muted text-[11px] font-semibold">
        Logical view, a 2-D grid
      </text>
      {Array.from({ length: LOGICAL_ROWS }).map((_, r) =>
        Array.from({ length: LOGICAL_COLS }).map((_, c) => (
          <g key={`${r}-${c}`} transform={`translate(${c * (L_CELL + L_GAP)}, ${L_GRID_Y + r * (L_CELL + L_GAP)})`}>
            <rect width={L_CELL} height={L_CELL} rx={8} fill={`${palette[r]}22`} stroke={palette[r]} strokeWidth={1.5} />
            <text x={L_CELL / 2} y={L_CELL / 2 + 5} textAnchor="middle" className="fill-text text-[12px] font-mono font-semibold">
              {r},{c}
            </text>
          </g>
        ))
      )}

      <text x={0} y={L_ARROW_Y} className="fill-text-dim text-[11px]">
        flattened into one linear sequence of addresses
      </text>

      {flat.map((pos, i) => (
        <g key={i} transform={`translate(${i * (L_STRIP_CELL + L_STRIP_GAP)}, ${L_STRIP_Y})`}>
          <rect width={L_STRIP_CELL} height={L_STRIP_H} rx={6} fill={`${palette[pos.r]}22`} stroke={palette[pos.r]} strokeWidth={1.5} />
          <text x={L_STRIP_CELL / 2} y={20} textAnchor="middle" className="fill-text text-[11px] font-mono">
            {pos.r},{pos.c}
          </text>
        </g>
      ))}

      <text x={0} y={L_CAPTION_Y} className="fill-text-dim text-[11px]">
        Physical view, memory is just one flat row of bytes
      </text>
    </svg>
  );
}

const arrayPatterns: { name: string; blurb: string }[] = [
  { name: "Two Pointers", blurb: "Walk two indices toward/away from each other, e.g. to reverse an array or find a pair sum in a sorted array." },
  { name: "Sliding Window", blurb: "Grow/shrink a contiguous window to track a running sum, max, or count over a subarray in O(n)." },
  { name: "Prefix Sum", blurb: "Precompute cumulative sums so any range sum is answered in O(1) instead of re-scanning." },
  { name: "Kadane's Algorithm", blurb: "Track the best running subarray sum to find the maximum subarray sum in a single pass." },
  { name: "Binary Search", blurb: "Halve the search space each step to find a target (or an insertion point) in a sorted array in O(log n)." },
  { name: "Fast & Slow Pointers", blurb: "Two pointers moving at different speeds, used to detect cycles or find the middle of a sequence." },
  { name: "Dutch National Flag", blurb: "Partition an array into three groups (e.g. 0s, 1s, 2s) in a single linear pass." },
  { name: "Merge Intervals", blurb: "Sort by start time, then merge overlapping ranges in one sweep." },
  { name: "Matrix Traversal", blurb: "Spiral, diagonal, row/column, or in-place rotation walks over a 2-D array." },
  { name: "Monotonic Stack/Queue", blurb: "Keep elements in increasing/decreasing order to answer 'next greater/smaller element' queries fast." },
  { name: "Frequency Counting", blurb: "Use an array (or hash map) as a tally of how often each value appears, the basis of counting sort, anagrams, etc." },
  { name: "Dynamic Programming Tables", blurb: "1-D or 2-D arrays used to cache subproblem results, e.g. knapsack, LCS, edit distance." },
];

export function ArrayMemoryBlog() {
  return (
    <div className="mb-12 overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="border-b border-border bg-gradient-to-br from-accent-soft/40 via-transparent to-transparent px-6 py-8 sm:px-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">Memory Representation, explained</p>
        <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
          How arrays actually sit in memory, 1-D, 2-D, and the order that connects them
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-text-muted text-justify">
          Memory is one long linear strip of addressable bytes. A visual tour of how a 1-D array maps directly
          onto it, and how a 2-D array gets flattened using row-major or column-major order, with worked address
          calculations for each.
        </p>
      </div>

      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-2">
        <section>
          <SectionHeading icon={Box} color="accent">
            1-D Array in Memory
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
            A 1-D array is stored in <strong className="text-text">contiguous</strong> memory cells, one right
            after another. Since every element is the same size, the address of any element can be computed
            directly, no searching required, that's what makes array indexing O(1).
          </p>
          <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <OneDArrayDiagram />
          </div>
          <WorkedExample color="accent">
            <p className="font-mono text-accent">Address(A[i]) = Base + i × size</p>
            <p>
              <span className="font-mono text-text">int A[10]</span>, base address{" "}
              <span className="font-mono text-text">2000</span>, sizeof(int) ={" "}
              <span className="font-mono text-text">4</span> bytes.
            </p>
            <p className="font-mono text-text">
              Address of A[6] = 2000 + 6 × 4 = <strong className="text-accent">2024</strong>
            </p>
          </WorkedExample>
        </section>

        <section>
          <SectionHeading icon={LayoutGrid} color="sky">
            Why a 2-D Array Needs an Order
          </SectionHeading>
          <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
            A matrix <span className="font-mono text-text">A[rows][cols]</span> is a logical grid, rows and
            columns, but RAM has no concept of rows or columns, it's one linear sequence of addresses. So the
            compiler must decide: do we lay the grid out row by row, or column by column? That decision is
            exactly what <strong className="text-text">row-major</strong> and{" "}
            <strong className="text-text">column-major</strong> order are.
          </p>
          <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <LogicalToLinearDiagram />
          </div>
        </section>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={Rows3} color="emerald">
          Row-Major Order
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted text-justify">
          Used by <strong className="text-text">C, C++, Java, and Python (NumPy default)</strong>. Every element
          of row 0 is stored first, then every element of row 1, and so on. The formula needs the number of{" "}
          <strong className="text-text">columns</strong> to know how far one full row spans.
        </p>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <RowMajorDiagram />
          </div>
          <WorkedExample color="emerald">
            <p className="font-mono text-emerald-300">Address(A[i][j]) = Base + (i × cols + j) × size</p>
            <p>
              For <span className="font-mono text-text">A[4][5]</span> of datatype{" "}
              <span className="font-mono text-text">int</span>, and base is{" "}
              <span className="font-mono text-text">1000</span>.
              <br />
              Now, as per row-major:
            </p>
            <p className="font-mono text-text">
              Address of A[2][3] = 1000 + (2 × 5 + 3) × 4 = 1000 + 13 × 4 = <strong className="text-emerald-300">1052</strong>
            </p>
          </WorkedExample>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={Columns3} color="fuchsia">
          Column-Major Order
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted text-justify">
          Used by <strong className="text-text">Fortran, MATLAB, and R</strong>. Every element of column 0 is
          stored first, then every element of column 1, and so on. This time the formula needs the number of{" "}
          <strong className="text-text">rows</strong> to know how far one full column spans.
        </p>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-dashed border-border-soft bg-bg p-4">
            <ColumnMajorDiagram />
          </div>
          <WorkedExample color="fuchsia">
            <p className="font-mono text-fuchsia-300">Address(A[i][j]) = Base + (j × rows + i) × size</p>
            <p>
              Same <span className="font-mono text-text">A[4][5]</span> of datatype{" "}
              <span className="font-mono text-text">int</span>, and base is{" "}
              <span className="font-mono text-text">1000</span>.
              <br />
              Now, as per column-major:
            </p>
            <p className="font-mono text-text">
              Address of A[2][3] = 1000 + (3 × 4 + 2) × 4 = 1000 + 14 × 4 = <strong className="text-fuchsia-300">1056</strong>
            </p>
            <p>Same matrix, same cell, different address, the storage order genuinely changes where things live.</p>
          </WorkedExample>
        </div>
      </div>

      <div className="border-t border-border bg-amber-500/5 px-6 py-10 sm:px-10">
        <SectionHeading icon={Puzzle} color="amber">
          Applications of Arrays
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted text-justify">
          Contiguous, O(1)-indexable storage is the reason arrays show up everywhere, as the final data
          structure, and as the building block underneath others:
        </p>
        <div className="mb-8 grid gap-3 sm:grid-cols-2">
          {[
            { title: "Implementing other data structures", body: "Stacks, queues, heaps, and hash tables are all commonly built on top of a plain array." },
            { title: "Matrices & images", body: "2-D arrays model grids directly, pixel buffers, game boards, spreadsheets, grayscale images." },
            { title: "Lookup / frequency tables", body: "An index acts as a key, counting characters, bucketing values, counting sort." },
            { title: "Buffers & fixed-size records", body: "Ring buffers, I/O buffers, and database pages rely on predictable, contiguous layout." },
            { title: "Graph representations", body: "Adjacency matrices store an entire graph's edges as a 2-D array of 0s/1s or weights." },
            { title: "Dynamic programming tables", body: "1-D or 2-D arrays cache subproblem answers for problems like knapsack, LCS, and edit distance." },
          ].map((item) => (
            <div key={item.title} className="rounded-lg border border-border-soft bg-surface-2/60 p-4">
              <p className="mb-1 text-sm font-semibold text-text">{item.title}</p>
              <p className="text-xs leading-relaxed text-text-muted">{item.body}</p>
            </div>
          ))}
        </div>

        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          Most array interview problems are really one of a handful of recurring{" "}
          <strong className="text-text">patterns</strong>, recognizing which one applies is often the whole
          battle:
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {arrayPatterns.map((p) => (
            <div key={p.name} className="rounded-lg border border-amber-500/20 bg-bg p-4">
              <p className="mb-1 text-sm font-semibold text-amber-300">{p.name}</p>
              <p className="text-xs leading-relaxed text-text-muted">{p.blurb}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border bg-sky-500/5 px-6 py-8 sm:px-10">
        <SectionHeading icon={Sparkles} color="sky">
          Try It Yourself
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted text-justify">
          Step through traversal, search, insert, and delete on a real array, then put these patterns to work.
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/user/visualizer/data-structures/arrays/all-operations" variant="primary">
            Visualize Basic Operations
          </LinkButton>
          <LinkButton href="/user/visualizer/data-structures/arrays/reverse-array" variant="secondary">
            Visualize Reverse (Two Pointers)
          </LinkButton>
        </div>
      </div>

      <div className="border-t border-border px-6 py-10 sm:px-10">
        <SectionHeading icon={HelpCircle} color="accent">
          Test Your Understanding
        </SectionHeading>
        <p className="mb-6 text-sm leading-relaxed text-text-muted text-justify">
          10 questions, including address calculations for 1-D and 2-D arrays, covering everything above.
        </p>
        <QuizPanel questions={arrayMemoryBlogQuiz} language="c" />
      </div>
    </div>
  );
}

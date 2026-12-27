import type { Language } from "@/features/visualizer/lib/topics";

/** One node of a recursion tree, built up as calls happen (children appear only once actually called). */
export interface TreeNode {
  id: string;
  label: string;
  status: "active" | "visiting" | "done";
  value?: number;
  children: TreeNode[];
  /** Marks this node as an explicit "NULL" placeholder slot (a missing left/right child), rendered distinctly and muted. */
  isNull?: boolean;
  /** For a binary-tree child: which side of its parent it's attached to. Used to render left/right in the correct slot (with a NULL placeholder for whichever side is missing), rather than relying on array order alone. */
  side?: "left" | "right";
}

/** A labeled pointer/index marker rendered under a specific array slot (e.g. "i", "min", "left"). */
export interface ArrayPointer {
  label: string;
  index: number;
}

/** One snapshot of an array's contents for visualizing array/string algorithms step by step. */
export interface ArrayState {
  values: (number | string)[];
  /** Indices currently being compared/touched by the active operation. */
  active?: number[];
  /** Indices already finalized (e.g. the answer found so far, or a sorted/visited prefix). */
  done?: number[];
  /** Named index markers shown below the array, e.g. { label: "i", index: 2 }. */
  pointers?: ArrayPointer[];
  /** Indices to ring in a distinct accent color, independent of active/done (e.g. vowels found so far). */
  marked?: number[];
  /** A live running value shown next to the panel title, e.g. { label: "count", value: 3 }. */
  counter?: { label: string; value: number | string };
  /** Multiple live variable values shown next to the panel title, e.g. a, b, and result while evaluating an expression. */
  counters?: { label: string; value: number | string }[];
  /**
   * A parallel row shown below `values` in each slot (e.g. a stored value under its key), splitting
   * each box into two stacked rows. Use `null` for a slot with no secondary entry (an empty bucket).
   */
  secondary?: (number | string | null)[];
}

/** One labeled memory box (a variable) for visualizing call-by-value vs call-by-reference. */
export interface MemoryBox {
  id: string;
  name: string;
  /** The function/frame this variable lives in, e.g. "main()" or "modify()". */
  scope: string;
  value: string;
  /** "value" = independent copy; "pointer" = holds an address; "alias" = shares the same storage/object as another box. */
  kind: "value" | "pointer" | "alias";
  /** Short annotation shown under the box, e.g. "points to num" or "same memory as num". */
  note?: string;
}

export interface PipelineStage {
  stageLabel: string;
  detail: string;
  /** 1-indexed line number in the corresponding code snippet that this stage is executing. */
  line: number;
  /**
   * Terminal output accumulated by this point in execution (e.g. after N loop
   * iterations). Omit/empty for stages that haven't produced output yet.
   */
  output?: string;
  /**
   * Recursion tree built so far for the current top-level call. `null` between top-level calls
   * (still shows an empty-state card); omit entirely for topics with no recursion to visualize.
   */
  tree?: TreeNode | null;
  /** Live variable boxes at this point. Omit for topics with no value/reference visualization. */
  boxes?: MemoryBox[];
  /** Array/string snapshot at this point. Omit for topics with no array visualization. */
  array?: ArrayState | null;
  /** Linked-list node/pointer snapshot at this point. Omit for topics with no linked-list visualization. */
  linkedList?: LinkedListState | null;
  /** Peg/disk snapshot at this point (Tower of Hanoi). Omit for topics with no peg visualization. */
  pegs?: PegsState | null;
  /** Weighted-graph snapshot at this point (MST, BFS/DFS, ...). Omit for topics with no graph visualization. */
  graph?: GraphState | null;
}

/** One vertex of a weighted graph, with a fixed display position. */
export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

/** One (undirected) weighted edge of a graph, identified by its endpoint ids. */
export interface GraphEdge {
  from: string;
  to: string;
  weight: number;
}

/** A graph snapshot: the fixed vertex/edge set plus which edges/nodes are highlighted right now. */
export interface GraphState {
  nodes: GraphNode[];
  edges: GraphEdge[];
  /** Edge keys ("A-B", endpoint order matching the edge list) already accepted into the result (e.g. the MST so far). */
  resultEdges?: string[];
  /** The edge currently being examined/compared. */
  activeEdge?: string;
  /** Edges considered and rejected (e.g. would close a cycle). */
  rejectedEdges?: string[];
  /** Node ids already included in the growing tree / visited set. */
  visitedNodes?: string[];
}

/** A 3-peg puzzle snapshot: each peg's disks, bottom to top, by size (1 = smallest). */
export interface PegsState {
  pegs: Record<string, number[]>;
  /** Peg(s) involved in the move this stage describes, highlighted in the diagram. */
  activePegs?: string[];
  /** The disk size currently in transit (shown lifted above its source peg), if mid-move. */
  movingDisk?: number;
}

/** One node in a linked-list visualization, with a real-looking memory address. */
export interface LLNode {
  /** A stable, display-only "memory address" for this node, e.g. 1000. */
  addr: number;
  value: number | string;
  /** The address this node's `next` pointer holds, or "NULL". */
  next: number | "NULL";
  /** The address this node's `prev` pointer holds, or "NULL". Doubly linked lists only. */
  prev?: number | "NULL";
}

export interface LinkedListPointerTag {
  label: string;
  addr: number;
}

export interface LinkedListState {
  variant: "singly" | "doubly";
  /** Nodes reachable from head, in list order. */
  nodes: LLNode[];
  /** The address HEAD currently references, or null if the list is empty. */
  headAddr?: number | null;
  /** Node addresses currently being touched/compared. */
  active?: number[];
  /** Node addresses already finalized/settled. */
  done?: number[];
  /** Named pointers (curr, pred, new, slow, fast, ...) rendered under the matching node. */
  pointers?: LinkedListPointerTag[];
  /** A node that has been created but not yet linked into the main chain, shown separately. */
  freeNode?: LLNode | null;
  /** Label shown above the main `nodes` list when secondary lists are also present, e.g. "Result". */
  label?: string;
  /** Extra lists rendered above the main one, each in its own labeled row (e.g. the two input lists while merging). */
  secondaryLists?: {
    label: string;
    nodes: LLNode[];
    headAddr?: number | null;
    headLabel?: string;
    active?: number[];
    done?: number[];
    pointers?: LinkedListPointerTag[];
  }[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface MatchPair {
  id: string;
  term: string;
  definition: string;
}

export interface ComplexityInfo {
  time: string;
  space: string;
  explanation: string;
  proof: string;
}

export interface ComparisonExample {
  title: string;
  code: string;
  description: string;
}

export type ComparisonIcon = "compile" | "runtime" | "value" | "reference";

export interface ComparisonCardSide {
  title: string;
  icon: ComparisonIcon;
  examples: ComparisonExample[];
}

export interface ComparisonCards {
  left: ComparisonCardSide;
  right: ComparisonCardSide;
}

/** One collision-resolution technique shown with a diagram in the Learn & Complexity tab (e.g. for Hashing). */
export interface CollisionTechnique {
  name: string;
  diagram: "chaining" | "linear-probing" | "quadratic-probing" | "double-hashing";
  description: string;
  tradeoff: string;
}

/** A small reference table shown in the Learn & Complexity tab (e.g. operator precedence, or type sizes/ranges). */
export interface ReferenceTable {
  title: string;
  columns: string[];
  /** Each row's cells, in the same order as `columns`. */
  rows: string[][];
}

/** A numeric input the user fills in before a variant's visualization runs, e.g. an insert index. */
export interface NumberVariantInput {
  type: "number";
  key: string;
  label: string;
  defaultValue: number;
  min: number;
  max: number;
}

/** A dropdown input letting the user pick from preset values, e.g. a sample palindromic/non-palindromic string. */
export interface SelectVariantInput {
  type: "select";
  key: string;
  label: string;
  defaultValue: string;
  options: { label: string; value: string }[];
}

export type VariantInput = NumberVariantInput | SelectVariantInput;
/** The live value for one input: a number for "number" inputs, a string for "select" inputs. */
export type VariantInputValue = number | string;

/**
 * An alternate implementation of a topic's demo (e.g. a `for` loop vs a `while` loop)
 * with its own code and execution trace per language, selectable in the Visualizer tab.
 */
export interface TopicVariant {
  id: string;
  label: string;
  fileName: Record<Language, string>;
  /** Default code, built with each input's defaultValue (or with no inputs). */
  code: Record<Language, string>;
  /** Default pipeline, built with each input's defaultValue (or with no inputs). */
  pipeline: Record<Language, PipelineStage[]>;
  /** Inputs (numbers or dropdowns) the user can set before visualizing, shown above the code/controls panels. */
  inputs?: VariantInput[];
  /** Regenerates this variant's code + pipeline for the given language and current input values. Required when `inputs` is set. */
  rebuild?: (lang: Language, values: Record<string, VariantInputValue>) => { code: string; pipeline: PipelineStage[] };
  /** Detailed statement of the problem this variant's code solves, shown in a popup from the "Problem Statement" box. */
  problemStatement?: string;
}

export interface TopicContent {
  fileName: Record<Language, string>;
  code: Record<Language, string>;
  pipeline: Record<Language, PipelineStage[]>;
  quiz: Record<Language, QuizQuestion[]>;
  match: Record<Language, MatchPair[]>;
  complexity: ComplexityInfo;
  /** Optional per-language reference table rendered in the Learn & Complexity tab. */
  referenceTable?: Record<Language, ReferenceTable>;
  /** Optional collision-resolution techniques (with diagrams) rendered in the Learn & Complexity tab, used by Hashing. */
  collisionTechniques?: CollisionTechnique[];
  /** Optional two-card comparison (e.g. compile-time vs runtime errors, call-by-value vs call-by-reference) rendered in the Visualizer tab. */
  comparisonCards?: Record<Language, ComparisonCards>;
  /**
   * Optional alternate implementations of the demo (e.g. for/while/do-while/foreach),
   * selectable in the Visualizer tab. When present, the Visualizer uses the selected
   * variant's fileName/code/pipeline instead of the top-level ones.
   */
  variants?: TopicVariant[];
  /** Label for the array-style visualizer panel, e.g. "String" for character-sequence topics. Defaults to "Array". */
  arrayLabel?: string;
  /** Layout direction for the array-style visualizer panel. Defaults to "horizontal". */
  arrayOrientation?: "horizontal" | "vertical";
  /** Inputs (numbers or dropdowns) for topics with no variants but a single interactive sample, e.g. picking a sample string. */
  inputs?: VariantInput[];
  /** Regenerates code + pipeline for the given language and current input values. Used only when `variants` is absent. */
  rebuild?: (lang: Language, values: Record<string, VariantInputValue>) => { code: string; pipeline: PipelineStage[] };
  /** Detailed statement of the problem this topic's code solves, shown in a popup from the "Problem Statement" box. Used only when `variants` is absent (each variant carries its own). */
  problemStatement?: string;
}

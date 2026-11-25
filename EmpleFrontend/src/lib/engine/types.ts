// Shared, language-independent execution engine types.
// Every data structure / algorithm topic produces a deterministic
// ExecutionTrace<TState> that the visualization layer renders, and whose
// steps map to a line in each language's source code via `tag`.

export type Language = "cpp" | "python" | "java" | "c";

export const LANGUAGES: { id: Language; label: string }[] = [
  { id: "cpp", label: "C++" },
  { id: "python", label: "Python" },
  { id: "java", label: "Java" },
  { id: "c", label: "C" },
];

export const DEFAULT_LANGUAGE: Language = "cpp";

/** A single moment in an algorithm's execution. `TState` is the full,
 * immutable snapshot of the data structure at this moment. `tag` is a
 * logical step identifier (not a line number) that every language's
 * line map translates into that language's actual source line. */
export interface ExecutionStep<TState> {
  state: TState;
  tag: string;
  explanation: string;
  /** Optional numeric counters surfaced in the UI (comparisons, swaps, etc). */
  metrics?: Record<string, number>;
  /** Marks a step as the final/terminal step of the trace. */
  isFinal?: boolean;
}

export interface ExecutionTrace<TState> {
  operationLabel: string;
  steps: ExecutionStep<TState>[];
}

/** Maps logical step tags to 1-indexed source line numbers for one
 * language + operation combination. Not every tag needs an entry. */
export type LineMap = Record<string, number>;

export interface SourceImplementation {
  code: string;
  lineMap: LineMap;
}

export type SourceByLanguage = Partial<Record<Language, SourceImplementation>>;

export interface ComplexityInfo {
  time: {
    best?: string;
    average?: string;
    worst?: string;
    /** used when best/average/worst don't meaningfully differ */
    single?: string;
  };
  space: string;
  notes?: string[];
}

export interface OperationDef<TInput, TState> {
  id: string;
  label: string;
  description: string;
  /** Build the full execution trace deterministically from an input. */
  run: (input: TInput) => ExecutionTrace<TState>;
  sourceByLanguage: SourceByLanguage;
  complexity: ComplexityInfo;
}

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface ProblemStatement {
  description: string;
  constraints: string[];
  example?: ProblemExample;
}

export interface LearnInfo {
  /** Formal problem statement with constraints, shown above the approach.
   * Optional — conceptual "basics" topics (loops, pointers, etc.) skip it. */
  problemStatement?: ProblemStatement;
  whatIsIt: string;
  whyUseful: string;
  howItWorks: string[];
  limitations?: string[];
  /** Inline SVG markup (a plain `<svg>...</svg>` string) illustrating the
   * approach. Authored per topic, rendered via dangerouslySetInnerHTML
   * since it's developer-authored content, not user input. */
  diagram?: string;
}

export type TopicCategory =
  | "data-structure"
  | "algorithm-technique"
  | "searching"
  | "sorting"
  | "basics"
  | "bit-manipulation"
  | "array-problems"
  | "matrix"
  | "linked-list-algo"
  | "stack-queue-algo"
  | "hashing"
  | "tree-algorithms"
  | "heap-algorithms"
  | "graph-algorithms"
  | "dynamic-programming"
  | "greedy-algorithms";

export interface TopicMeta {
  slug: string;
  name: string;
  category: TopicCategory;
  tagline: string;
  color: string; // tailwind accent token name, e.g. "accent-cyan"
  learn: LearnInfo;
}

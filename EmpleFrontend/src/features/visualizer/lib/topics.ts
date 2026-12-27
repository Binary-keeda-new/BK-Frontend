export type Language = "c" | "cpp" | "java" | "python";

export const LANGUAGES: { id: Language; label: string }[] = [
  { id: "c", label: "C" },
  { id: "cpp", label: "C++" },
  { id: "java", label: "Java" },
  { id: "python", label: "Python" },
];

export interface Topic {
  slug: string;
  title: string;
  description: string;
  dotColor: string;
  implemented: boolean;
}

export const programmingBasicsTopics: Topic[] = [
  {
    slug: "hello-world",
    title: "Hello World",
    description: "Your first program in every language, and what happens behind the scenes.",
    dotColor: "#22d3ee",
    implemented: true,
  },
  {
    slug: "loops",
    title: "Loops",
    description: "for, while, do-while, and foreach, iterate with confidence.",
    dotColor: "#f472b6",
    implemented: true,
  },
  {
    slug: "branching",
    title: "Branching",
    description: "if / else if / else, switch statements, and conditional flow.",
    dotColor: "#a78bfa",
    implemented: true,
  },
  {
    slug: "switch-case",
    title: "Switch / Case",
    description: "Multi-way branching with switch, case, and break, cleaner than long if-else chains.",
    dotColor: "#e879f9",
    implemented: true,
  },
  {
    slug: "compile-time-errors",
    title: "Compile-time Errors",
    description: "Syntax and type mistakes the compiler catches before your program ever runs.",
    dotColor: "#38bdf8",
    implemented: true,
  },
  {
    slug: "runtime-errors",
    title: "Runtime Errors",
    description: "Crashes and exceptions that only appear once the program is actually executing.",
    dotColor: "#f87171",
    implemented: true,
  },
  {
    slug: "operators",
    title: "Operators",
    description: "Arithmetic, relational, logical, bitwise, and assignment operators.",
    dotColor: "#fb923c",
    implemented: true,
  },
  {
    slug: "data-types",
    title: "Data Types",
    description: "Primitives, sizes, ranges, and how each language represents data.",
    dotColor: "#4ade80",
    implemented: true,
  },
  {
    slug: "operator-precedence",
    title: "Operator Precedence",
    description: "Which operator runs first? Build the evaluation order intuition.",
    dotColor: "#38bdf8",
    implemented: true,
  },
  {
    slug: "fibonacci",
    title: "Fibonacci Sequence",
    description: "Classic recursive and iterative approaches, visualized step by step.",
    dotColor: "#facc15",
    implemented: true,
  },
  {
    slug: "prime-numbers",
    title: "Prime Numbers",
    description: "Trial division and how to check primality efficiently.",
    dotColor: "#c084fc",
    implemented: true,
  },
  {
    slug: "even-odd",
    title: "Even / Odd",
    description: "The modulo trick that powers one of the first branching programs you write.",
    dotColor: "#34d399",
    implemented: true,
  },
  {
    slug: "call-by-value",
    title: "Call by Value",
    description: "A function gets its own copy, changes inside never reach the caller's variable.",
    dotColor: "#60a5fa",
    implemented: true,
  },
  {
    slug: "call-by-reference",
    title: "Call by Reference",
    description: "Pointers, references, and shared objects, when a function can reach back and change the caller's data.",
    dotColor: "#2dd4bf",
    implemented: true,
  },
  {
    slug: "tower-of-hanoi",
    title: "Tower of Hanoi",
    description: "Move a stack of disks between pegs recursively, in the minimum 2^n - 1 moves.",
    dotColor: "#fb923c",
    implemented: true,
  },
];

export function getTopic(slug: string): Topic | undefined {
  return programmingBasicsTopics.find((t) => t.slug === slug);
}

export function getAdjacentTopics(slug: string) {
  const idx = programmingBasicsTopics.findIndex((t) => t.slug === slug);
  return {
    prev: idx > 0 ? programmingBasicsTopics[idx - 1] : undefined,
    next: idx < programmingBasicsTopics.length - 1 ? programmingBasicsTopics[idx + 1] : undefined,
  };
}

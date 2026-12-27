import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage, TreeNode } from "@/features/visualizer/lib/content-types";

interface FibLines {
  enterMain?: number;
  loopCall: number;
  baseCheck: number;
  baseReturn: number;
  recurse: number;
}

const LINES: Record<Language, FibLines> = {
  c: { enterMain: 10, loopCall: 12, baseCheck: 4, baseReturn: 5, recurse: 7 },
  cpp: { enterMain: 11, loopCall: 13, baseCheck: 5, baseReturn: 6, recurse: 8 },
  java: { enterMain: 9, loopCall: 11, baseCheck: 3, baseReturn: 4, recurse: 6 },
  python: { loopCall: 7, baseCheck: 2, baseReturn: 3, recurse: 4 },
};

const WRITE_SOURCE: Record<Language, string> = {
  c: "fibonacci.c is written using <stdio.h>, the C standard library header for input/output.",
  cpp: "fibonacci.cpp is written using <iostream>, which provides cout for console output.",
  java: "Main.java is written. The public class name (Main) must match the file name exactly.",
  python: "fibonacci.py is written. There's no required main() function or build step to get started.",
};

const PRINT_VERB: Record<Language, string> = {
  c: "printf prints",
  cpp: "cout streams",
  java: "System.out.println prints",
  python: "print outputs",
};

const TAIL: Record<Language, { label: string; detail: string; line: number }[]> = {
  c: [
    { label: "Return 0 (Success)", detail: "return 0; hands control back to the OS, reporting a successful exit code.", line: 14 },
    { label: "End of Program", detail: "The closing } marks the end of main(), there's no more code left to run.", line: 15 },
  ],
  cpp: [
    { label: "Return 0 (Success)", detail: "return 0; hands control back to the OS, reporting a successful exit code.", line: 15 },
    { label: "End of Program", detail: "The closing } marks the end of main(), there's no more code left to run.", line: 16 },
  ],
  java: [
    { label: "End of main()", detail: "The closing } here ends the main method, void methods like main() don't use a return statement to finish.", line: 13 },
    { label: "End of Program", detail: "The final } closes the Main class itself, the whole file ends here.", line: 14 },
  ],
  python: [],
};

interface Ctx {
  lines: FibLines;
  tree: TreeNode | undefined;
  stages: PipelineStage[];
  printed: string[];
  nodeSeq: number;
}

function cloneTree(node: TreeNode): TreeNode {
  return { ...node, children: node.children.map(cloneTree) };
}

function push(ctx: Ctx, stageLabel: string, detail: string, line: number) {
  ctx.stages.push({
    stageLabel,
    detail,
    line,
    output: ctx.printed.length ? ctx.printed.join(" ") : undefined,
    tree: ctx.tree ? cloneTree(ctx.tree) : null,
  });
}

/** Simulates one call to fib(n), pushing one PipelineStage per decision point onto ctx.stages,
 *  while growing a recursion tree (ctx.tree) rooted at the top-level call. */
function simulate(n: number, ctx: Ctx, topLevel: boolean, parentNode?: TreeNode): number {
  const node: TreeNode = { id: `n${ctx.nodeSeq++}`, label: `fib(${n})`, status: "active", children: [] };
  if (parentNode) parentNode.children.push(node);
  if (topLevel) ctx.tree = node;

  if (n <= 1) {
    node.status = "done";
    node.value = n;
    push(
      ctx,
      `fib(${n}): base case hit`,
      `Inside fib(${n}): is ${n} <= 1? Yes, return n immediately, which is ${n}. No further recursion needed.`,
      ctx.lines.baseReturn
    );
    return n;
  }

  push(
    ctx,
    `fib(${n}): not a base case`,
    `Inside fib(${n}): is ${n} <= 1? No. So it can't return immediately, it has to recurse.` +
      (topLevel && n >= 3
        ? " Watch fib(1) and fib(0) get recomputed from scratch at multiple points below, that duplicated work is exactly why naive recursion is exponential."
        : ""),
    ctx.lines.baseCheck
  );

  push(
    ctx,
    `fib(${n}) calls fib(${n - 1}) first`,
    `return fib(n-1) + fib(n-2) needs both halves before it can add them. fib(${n - 1}) is evaluated first.`,
    ctx.lines.recurse
  );
  const left = simulate(n - 1, ctx, false, node);

  push(
    ctx,
    `fib(${n}) calls fib(${n - 2}) next`,
    `Now that fib(${n - 1}) = ${left} is known, fib(${n}) evaluates its other half, fib(${n - 2}).`,
    ctx.lines.recurse
  );
  const right = simulate(n - 2, ctx, false, node);

  const result = left + right;
  node.status = "done";
  node.value = result;
  push(
    ctx,
    `fib(${n}) returns ${result}`,
    `fib(${n}) = fib(${n - 1}) + fib(${n - 2}) = ${left} + ${right} = ${result}. This call is now fully resolved.`,
    ctx.lines.recurse
  );
  return result;
}

/** Builds a full step-by-step trace of fibonacci.{c,cpp,java,py}'s loop (i = 0..4), including the
 * recursion tree at every step and output that grows one printed number at a time. */
export function buildFibonacciPipeline(lang: Language): PipelineStage[] {
  const lines = LINES[lang];
  const ctx: Ctx = { lines, tree: undefined, stages: [], printed: [], nodeSeq: 0 };

  push(ctx, "Write Source Code", WRITE_SOURCE[lang], 1);

  if (lines.enterMain !== undefined) {
    push(
      ctx,
      "Enter main()",
      "Execution begins inside main(), everything the program does happens between these braces.",
      lines.enterMain
    );
  }

  for (let i = 0; i <= 4; i++) {
    ctx.tree = undefined;
    push(
      ctx,
      `${lang === "python" ? "Loop" : "main"} calls fib(${i})`,
      `The loop's i = ${i} iteration calls fib(${i}).`,
      lines.loopCall
    );
    const result = simulate(i, ctx, true);
    ctx.printed.push(String(result));
    push(ctx, `Print fib(${i})`, `${PRINT_VERB[lang]} ${result}.`, lines.loopCall);
  }

  for (const t of TAIL[lang]) {
    push(ctx, t.label, t.detail, t.line);
  }

  return ctx.stages;
}

import type { PipelineStage, LLNode, LinkedListState, LinkedListPointerTag } from "@/features/visualizer/lib/content-types";

/**
 * Builds a linked-list trace one SOURCE LINE at a time: every call to `.line()` appends one line
 * of code and one stage, so the highlighted line always advances in strict top-to-bottom order,
 * from line 1 to the program's final closing brace, with no gaps.
 */
export class LLTraceBuilder {
  lines: string[] = [];
  stages: PipelineStage[] = [];
  nodes: LLNode[] = [];
  headAddr: number | null = null;
  freeNode: LLNode | null = null;
  pointers: LinkedListPointerTag[] = [];
  variant: "singly" | "doubly";
  private addrCounter = 1000;

  constructor(variant: "singly" | "doubly") {
    this.variant = variant;
  }

  /** Allocates the next sequential "memory address" for a new node. */
  nextAddr(): number {
    const a = this.addrCounter;
    this.addrCounter += 8;
    return a;
  }

  setPointer(label: string, addr: number | null) {
    this.pointers = this.pointers.filter((p) => p.label !== label);
    if (addr !== null) this.pointers.push({ label, addr });
  }

  clearPointer(label: string) {
    this.pointers = this.pointers.filter((p) => p.label !== label);
  }

  private snapshot(opts: { active?: number[]; done?: number[] } = {}): LinkedListState {
    return {
      variant: this.variant,
      nodes: this.nodes.map((n) => ({ ...n })),
      headAddr: this.headAddr,
      active: opts.active,
      done: opts.done,
      pointers: [...this.pointers],
      freeNode: this.freeNode ? { ...this.freeNode } : null,
    };
  }

  /** Appends one source line and one stage paused on it. */
  line(
    text: string,
    stageLabel: string,
    detail: string,
    opts: { active?: number[]; done?: number[]; output?: string } = {}
  ) {
    this.lines.push(text);
    this.stages.push({
      stageLabel,
      detail,
      line: this.lines.length,
      linkedList: this.snapshot(opts),
      output: opts.output,
    });
  }

  code(): string {
    return this.lines.join("\n");
  }
}

export function buildAddrLinks(nodes: { addr: number; value: number | string }[], circular: boolean): { next: number | "NULL" }[] {
  return nodes.map((_, i) => ({
    next: i < nodes.length - 1 ? nodes[i + 1].addr : circular ? nodes[0].addr : "NULL",
  }));
}

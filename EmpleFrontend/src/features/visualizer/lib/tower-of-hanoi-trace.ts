import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage, TreeNode } from "@/features/visualizer/lib/content-types";

interface HanoiLines {
  enterMain: number;
  baseCheck: number;
  baseMove: number;
  recurse1: number;
  moveMiddle: number;
  recurse2: number;
}

const LINES: Record<Language, HanoiLines> = {
  c: { enterMain: 11, baseCheck: 3, baseMove: 4, recurse1: 7, moveMiddle: 8, recurse2: 9 },
  cpp: { enterMain: 12, baseCheck: 4, baseMove: 5, recurse1: 8, moveMiddle: 9, recurse2: 10 },
  java: { enterMain: 11, baseCheck: 3, baseMove: 4, recurse1: 7, moveMiddle: 8, recurse2: 9 },
  python: { enterMain: 9, baseCheck: 2, baseMove: 3, recurse1: 5, moveMiddle: 6, recurse2: 7 },
};

export const towerOfHanoiCode: Record<Language, string> = {
  c: `#include <stdio.h>
void hanoi(int n, char from, char to, char via) {
    if (n == 1) {
        printf("Move disk 1 from %c to %c\\n", from, to);
        return;
    }
    hanoi(n - 1, from, via, to);
    printf("Move disk %d from %c to %c\\n", n, from, to);
    hanoi(n - 1, via, to, from);
}
int main() {
    hanoi(3, 'A', 'C', 'B');
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
void hanoi(int n, char from, char to, char via) {
    if (n == 1) {
        cout << "Move disk 1 from " << from << " to " << to << endl;
        return;
    }
    hanoi(n - 1, from, via, to);
    cout << "Move disk " << n << " from " << from << " to " << to << endl;
    hanoi(n - 1, via, to, from);
}
int main() {
    hanoi(3, 'A', 'C', 'B');
    return 0;
}`,
  java: `public class Main {
    static void hanoi(int n, char from, char to, char via) {
        if (n == 1) {
            System.out.println("Move disk 1 from " + from + " to " + to);
            return;
        }
        hanoi(n - 1, from, via, to);
        System.out.println("Move disk " + n + " from " + from + " to " + to);
        hanoi(n - 1, via, to, from);
    }
    public static void main(String[] args) {
        hanoi(3, 'A', 'C', 'B');
    }
}`,
  python: `def hanoi(n, frm, to, via):
    if n == 1:
        print(f"Move disk 1 from {frm} to {to}")
        return
    hanoi(n - 1, frm, via, to)
    print(f"Move disk {n} from {frm} to {to}")
    hanoi(n - 1, via, to, frm)

hanoi(3, 'A', 'C', 'B')`,
};

interface Ctx {
  lines: HanoiLines;
  tree: TreeNode | undefined;
  stages: PipelineStage[];
  moves: string[];
  nodeSeq: number;
  pegs: Record<string, number[]>;
}

function cloneTree(node: TreeNode): TreeNode {
  return { ...node, children: node.children.map(cloneTree) };
}

function clonePegs(pegs: Record<string, number[]>): Record<string, number[]> {
  return { A: [...pegs.A], B: [...pegs.B], C: [...pegs.C] };
}

function push(ctx: Ctx, stageLabel: string, detail: string, line: number, pegOpts?: { activePegs?: string[]; movingDisk?: number }) {
  ctx.stages.push({
    stageLabel,
    detail,
    line,
    output: ctx.moves.length ? ctx.moves.join("\n") : undefined,
    tree: ctx.tree ? cloneTree(ctx.tree) : null,
    pegs: { pegs: clonePegs(ctx.pegs), activePegs: pegOpts?.activePegs, movingDisk: pegOpts?.movingDisk },
  });
}

/** Simulates hanoi(n, from, to, via), pushing one PipelineStage per decision point, while growing
 *  a recursion tree and the live peg/disk state. Moves accumulate into ctx.moves as they happen. */
function simulate(n: number, from: string, to: string, via: string, ctx: Ctx, topLevel: boolean, parentNode?: TreeNode) {
  const node: TreeNode = { id: `n${ctx.nodeSeq++}`, label: `hanoi(${n}, ${from}→${to})`, status: "active", children: [] };
  if (parentNode) parentNode.children.push(node);
  if (topLevel) ctx.tree = node;

  if (n === 1) {
    push(ctx, `hanoi(1, ${from}→${to}): base case`, `Only one disk left: move it directly from ${from} to ${to}, no further recursion needed.`, ctx.lines.baseCheck, {
      activePegs: [from, to],
      movingDisk: ctx.pegs[from][ctx.pegs[from].length - 1],
    });
    const disk = ctx.pegs[from].pop()!;
    ctx.pegs[to].push(disk);
    ctx.moves.push(`Move disk 1 from ${from} to ${to}`);
    node.status = "done";
    node.value = 1;
    push(ctx, `Move disk 1: ${from} → ${to}`, `Disk 1 is placed on peg ${to}.`, ctx.lines.baseMove, { activePegs: [from, to] });
    return;
  }

  push(
    ctx,
    `hanoi(${n}, ${from}→${to}): not a base case`,
    `${n} disks to move. Strategy: first move the top ${n - 1} disks out of the way (onto ${via}), then move disk ${n}, then move those ${n - 1} disks onto ${to}.`,
    ctx.lines.baseCheck,
    { activePegs: [from, to, via] }
  );

  push(ctx, `Step 1: clear ${n - 1} disks onto the spare peg`, `hanoi(${n - 1}, ${from}→${via}) moves the top ${n - 1} disks from ${from} to ${via}, using ${to} as the spare.`, ctx.lines.recurse1, {
    activePegs: [from, via],
  });
  simulate(n - 1, from, via, to, ctx, false, node);

  push(ctx, `Step 2: move the largest disk here`, `With ${from} now holding only disk ${n}, it moves directly from ${from} to ${to}.`, ctx.lines.moveMiddle, {
    activePegs: [from, to],
    movingDisk: ctx.pegs[from][ctx.pegs[from].length - 1],
  });
  const diskN = ctx.pegs[from].pop()!;
  ctx.pegs[to].push(diskN);
  ctx.moves.push(`Move disk ${n} from ${from} to ${to}`);
  push(ctx, `Disk ${n} placed on ${to}`, `Disk ${n} now sits at the bottom of peg ${to}'s stack so far.`, ctx.lines.moveMiddle, { activePegs: [from, to] });

  push(ctx, `Step 3: bring the ${n - 1} disks back onto the target peg`, `hanoi(${n - 1}, ${via}→${to}) moves the ${n - 1} disks waiting on ${via} onto ${to}, on top of disk ${n}.`, ctx.lines.recurse2, {
    activePegs: [via, to],
  });
  simulate(n - 1, via, to, from, ctx, false, node);

  node.status = "done";
  node.value = n;
  push(ctx, `hanoi(${n}, ${from}→${to}) complete`, `All ${n} disks now sit on peg ${to}, in order. This call is fully resolved.`, ctx.lines.recurse2, { activePegs: [to] });
}

export function buildTowerOfHanoiTrace(lang: Language): PipelineStage[] {
  const lines = LINES[lang];
  const ctx: Ctx = { lines, tree: undefined, stages: [], moves: [], nodeSeq: 0, pegs: { A: [3, 2, 1], B: [], C: [] } };

  push(ctx, "Write Source Code", "The source file defines hanoi(), a recursive function that solves the classic 3-peg puzzle.", 1);
  push(ctx, "Call hanoi(3, A, C, B)", "Move all 3 disks from peg A to peg C, using peg B as the spare. This single call kicks off the whole recursion tree below.", lines.enterMain, {
    activePegs: ["A", "C"],
  });

  simulate(3, "A", "C", "B", ctx, true);

  push(ctx, "All disks moved", `The puzzle is solved in ${ctx.moves.length} moves, 2^3 - 1, the minimum possible for 3 disks.`, lines.enterMain, { activePegs: ["C"] });

  return ctx.stages;
}

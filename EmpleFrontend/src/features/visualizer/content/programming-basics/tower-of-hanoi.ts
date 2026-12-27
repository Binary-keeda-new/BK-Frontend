import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { towerOfHanoiCode, buildTowerOfHanoiTrace } from "@/features/visualizer/lib/tower-of-hanoi-trace";

function quiz() {
  return [
    {
      question: "What is the minimum number of moves needed to solve the Tower of Hanoi with n disks?",
      options: ["2^n - 1", "n!", "n^2", "2n - 1"],
      answerIndex: 0,
      explanation: "The recurrence T(n) = 2T(n-1) + 1 with T(1) = 1 solves to T(n) = 2^n - 1, provably optimal.",
    },
    {
      question: "For 3 disks, how many total moves does the solution take?",
      options: ["7", "3", "9", "15"],
      answerIndex: 0,
      explanation: "2^3 - 1 = 7 moves, as the full trace shows: disk1, disk2, disk1, disk3, disk1, disk2, disk1.",
    },
    {
      question: "What are the three recursive steps that solve hanoi(n, from, to, via)?",
      options: [
        "Move the top n-1 disks from 'from' to 'via', move disk n from 'from' to 'to', then move the n-1 disks from 'via' to 'to'",
        "Move all n disks directly from 'from' to 'to' in one step",
        "Move disk n first, then recurse on the rest",
        "Split the disks evenly between all three pegs",
      ],
      answerIndex: 0,
      explanation: "The largest disk can only move once everything above it is out of the way, and once it's placed, those smaller disks must be stacked back on top of it, in the same relative order.",
    },
    {
      question: "Why must disk n (the largest) always move directly from 'from' to 'to', never to the spare peg?",
      options: [
        "Because it's the largest disk and no smaller disk can ever be placed under it anyway, so moving it to 'via' first would require moving it again later, wasting moves",
        "It's an arbitrary rule with no real reason",
        "The largest disk can never move more than once by definition",
        "It could move to 'via' just as well, both are equally efficient",
      ],
      answerIndex: 0,
      explanation: "Since no disk can ever sit on a smaller one, the largest disk, once clear to move, should go straight to its final peg to avoid an unnecessary second move.",
    },
    {
      question: "What is the recursion depth (maximum simultaneous stack frames) for solving n disks?",
      options: ["n", "2^n", "n^2", "log n"],
      answerIndex: 0,
      explanation: "Each recursive call reduces n by 1 before calling itself again, so the deepest chain of nested calls is exactly n frames, giving O(n) space despite O(2^n) total work.",
    },
  ];
}

function match() {
  return [
    { id: "from", term: "from", definition: "The peg a group of disks currently sits on" },
    { id: "to", term: "to", definition: "The peg a group of disks is being moved to" },
    { id: "via", term: "via (spare)", definition: "The third peg, used as temporary storage while shuffling smaller disks out of the way" },
    { id: "basecase", term: "Base case: n == 1", definition: "A single disk moves directly, no further recursion needed" },
    { id: "recurrence", term: "T(n) = 2T(n-1) + 1", definition: "The move-count recurrence: solve n-1 disks twice, plus one move for the largest disk" },
    { id: "optimal", term: "2^n - 1", definition: "The minimum (and exact) number of moves this algorithm takes, provably optimal" },
  ];
}

export const towerOfHanoiContent: TopicContent = {
  fileName: { c: "hanoi.c", cpp: "hanoi.cpp", java: "Main.java", python: "hanoi.py" },
  code: towerOfHanoiCode,
  pipeline: {
    c: buildTowerOfHanoiTrace("c"),
    cpp: buildTowerOfHanoiTrace("cpp"),
    java: buildTowerOfHanoiTrace("java"),
    python: buildTowerOfHanoiTrace("python"),
  },

  problemStatement:
    "Given 3 pegs (A, B, C) and n disks of distinct sizes stacked in decreasing size on peg A, move the entire stack to peg C, one disk at a time, never placing a larger disk on top of a smaller one, using peg B as a spare. Solve it for n = 3 disks.",

  quiz: { c: quiz(), cpp: quiz(), java: quiz(), python: quiz() },
  match: { c: match(), cpp: match(), java: match(), python: match() },

  complexity: {
    time: "O(2^n)",
    space: "O(n)",
    explanation:
      "hanoi(n, from, to, via) solves the puzzle with exactly three steps: recursively move the top n-1 disks out of the way (from -> via), move the single largest disk directly (from -> to), then recursively move those n-1 disks onto their final peg (via -> to). Each level of recursion makes two further recursive calls on a problem one size smaller, so the total number of moves roughly doubles with every additional disk, giving exponential time, O(2^n). Despite that exponential move count, the function never needs more than n stack frames alive at once (the deepest chain is hanoi(n) -> hanoi(n-1) -> ... -> hanoi(1)), so space stays linear, O(n).",
    proof:
      `Move-count recurrence
----------------------
Let T(n) be the number of moves hanoi() makes for n disks.
  T(1) = 1                     (base case: one direct move)
  T(n) = 2*T(n-1) + 1   for n >= 2   (clear n-1 disks, move disk n, restack n-1 disks)

Solving: T(n) = 2*T(n-1) + 1
              = 2*(2*T(n-2)+1) + 1 = 4*T(n-2) + 3
              = ... = 2^(n-1)*T(1) + (2^(n-1) - 1)
              = 2^(n-1) + 2^(n-1) - 1
              = 2^n - 1
So T(n) = 2^n - 1 = O(2^n). This is also provably the MINIMUM possible number of
moves, no algorithm can solve it in fewer, since each of the n disks must move
at least once, and the largest disk's single move requires every disk above it
to already be fully relocated off its peg (and then relocated again afterward,
except on the final move).

Space: the recursion depth equals n (hanoi(n) directly calls hanoi(n-1), which
calls hanoi(n-2), ..., down to hanoi(1)), so at most n stack frames exist at
once, giving O(n) space even though O(2^n) total calls are made across the
whole run (most of those calls finish and pop off the stack long before the
deepest point is reached again on a different branch).

Full walkthrough for n = 3 disks (A = start, B = spare, C = target)
--------------------------------------------------------------------
Start:  A = [3, 2, 1]  B = []  C = []      (bottom to top; disk 1 is smallest)

hanoi(3, A, C, B) breaks into:
  1. hanoi(2, A, B, C)  -- clear disks 1 and 2 onto the spare, B
  2. move disk 3: A -> C
  3. hanoi(2, B, C, A)  -- bring disks 1 and 2 from B onto C

Step 1 expands further: hanoi(2, A, B, C) = hanoi(1,A,C,B), move disk2 A->B, hanoi(1,C,B,A)

Move 1: disk 1,  A -> C      A=[3,2]    B=[]       C=[1]
Move 2: disk 2,  A -> B      A=[3]      B=[2]      C=[1]
Move 3: disk 1,  C -> B      A=[3]      B=[2,1]    C=[]
Move 4: disk 3,  A -> C      A=[]       B=[2,1]    C=[3]
Move 5: disk 1,  B -> A      A=[1]      B=[2]      C=[3]
Move 6: disk 2,  B -> C      A=[1]      B=[]       C=[3,2]
Move 7: disk 1,  A -> C      A=[]       B=[]       C=[3,2,1]

Done: all 3 disks now sit on C, in the original decreasing-size order, in
exactly 2^3 - 1 = 7 moves, matching the formula above.`,
  },
};

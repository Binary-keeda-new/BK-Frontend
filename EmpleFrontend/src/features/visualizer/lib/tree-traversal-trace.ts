import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage, TreeNode } from "@/features/visualizer/lib/content-types";
import { WRITE_SOURCE, ENTER_MAIN, PROGRAM_END, PRINT_VERB } from "@/features/visualizer/lib/trace-helpers";

export type Order = "pre" | "in" | "post";

const FUNC_NAME: Record<Order, string> = { pre: "preorder", in: "inorder", post: "postorder" };

/* ================================================================
   CODE GENERATORS
   Each generator keeps every line's POSITION identical across pre/in/post,
   only the 3 statement lines inside the traversal function are reordered.
   This guarantees the LINES tables below stay correct for all three orders.
   ================================================================ */

function orderedBody(order: Order, stmts: [string, string, string]): string {
  const [visit, left, right] = stmts;
  if (order === "pre") return [visit, left, right].join("\n");
  if (order === "in") return [left, visit, right].join("\n");
  return [left, right, visit].join("\n");
}

function cCode(order: Order): string {
  const fn = FUNC_NAME[order];
  const body = orderedBody(order, [`    printf("%d ", root->data);`, `    ${fn}(root->left);`, `    ${fn}(root->right);`]);
  return `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node* left;
    struct Node* right;
} Node;

Node* createNode(int val) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->data = val;
    n->left = NULL;
    n->right = NULL;
    return n;
}

void ${fn}(Node* root) {
    if (root == NULL) {
        return;
    }
${body}
}

int main() {
    Node* root = createNode(1);
    root->left = createNode(2);
    root->right = createNode(3);
    root->left->left = createNode(4);
    root->left->right = createNode(5);
    root->right->left = createNode(6);
    root->right->right = createNode(7);
    ${fn}(root);
    printf("\\n");
    return 0;
}`;
}

function cppCode(order: Order): string {
  const fn = FUNC_NAME[order];
  const body = orderedBody(order, [`    cout << root->data << " ";`, `    ${fn}(root->left);`, `    ${fn}(root->right);`]);
  return `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    Node(int v) : data(v), left(nullptr), right(nullptr) {}
};

void ${fn}(Node* root) {
    if (root == nullptr) {
        return;
    }
${body}
}

int main() {
    Node* root = new Node(1);
    root->left = new Node(2);
    root->right = new Node(3);
    root->left->left = new Node(4);
    root->left->right = new Node(5);
    root->right->left = new Node(6);
    root->right->right = new Node(7);
    ${fn}(root);
    cout << endl;
    return 0;
}`;
}

function javaCode(order: Order): string {
  const fn = FUNC_NAME[order];
  const body = orderedBody(order, [`        System.out.print(root.data + " ");`, `        ${fn}(root.left);`, `        ${fn}(root.right);`]);
  return `public class Main {
    static class Node {
        int data;
        Node left, right;
        Node(int v) { data = v; }
    }

    static void ${fn}(Node root) {
        if (root == null) {
            return;
        }
${body}
    }

    public static void main(String[] args) {
        Node root = new Node(1);
        root.left = new Node(2);
        root.right = new Node(3);
        root.left.left = new Node(4);
        root.left.right = new Node(5);
        root.right.left = new Node(6);
        root.right.right = new Node(7);
        ${fn}(root);
        System.out.println();
    }
}`;
}

function pythonCode(order: Order): string {
  const fn = FUNC_NAME[order];
  const body = orderedBody(order, [`    print(root.data, end=" ")`, `    ${fn}(root.left)`, `    ${fn}(root.right)`]);
  return `class Node:
    def __init__(self, data):
        self.data = data
        self.left = None
        self.right = None

def ${fn}(root):
    if root is None:
        return
${body}

def main():
    root = Node(1)
    root.left = Node(2)
    root.right = Node(3)
    root.left.left = Node(4)
    root.left.right = Node(5)
    root.right.left = Node(6)
    root.right.right = Node(7)
    ${fn}(root)
    print()

main()`;
}

export function traversalCode(lang: Language, order: Order): string {
  if (lang === "c") return cCode(order);
  if (lang === "cpp") return cppCode(order);
  if (lang === "java") return javaCode(order);
  return pythonCode(order);
}

export const preorderCode: Record<Language, string> = { c: cCode("pre"), cpp: cppCode("pre"), java: javaCode("pre"), python: pythonCode("pre") };
export const inorderCode: Record<Language, string> = { c: cCode("in"), cpp: cppCode("in"), java: javaCode("in"), python: pythonCode("in") };
export const postorderCode: Record<Language, string> = { c: cCode("post"), cpp: cppCode("post"), java: javaCode("post"), python: pythonCode("post") };

/* ================================================================
   LINE MAPS (identical node positions regardless of order, verified
   by hand against the exact generator output above)
   ================================================================ */

interface LangLines {
  enterMain: number;
  build: number[]; // 7 entries: lines creating/linking node values 1..7
  call: number;
  printNewline: number;
  returnLine?: number;
  methodEnd?: number;
  end?: number;
  ifCheck: number;
  baseReturn: number;
  funcEnd?: number;
  /** The 3 statement lines in SOURCE (top-to-bottom) order: [stmt0, stmt1, stmt2]. */
  stmtLines: [number, number, number];
}

const BASE_LINES: Record<Language, LangLines> = {
  c: { enterMain: 27, build: [28, 29, 30, 31, 32, 33, 34], call: 35, printNewline: 36, returnLine: 37, end: 38, ifCheck: 19, baseReturn: 20, funcEnd: 25, stmtLines: [22, 23, 24] },
  cpp: { enterMain: 20, build: [21, 22, 23, 24, 25, 26, 27], call: 28, printNewline: 29, returnLine: 30, end: 31, ifCheck: 12, baseReturn: 13, funcEnd: 18, stmtLines: [15, 16, 17] },
  java: { enterMain: 17, build: [18, 19, 20, 21, 22, 23, 24], call: 25, printNewline: 26, methodEnd: 27, end: 28, ifCheck: 9, baseReturn: 10, funcEnd: 15, stmtLines: [12, 13, 14] },
  python: { enterMain: 25, build: [15, 16, 17, 18, 19, 20, 21], call: 22, printNewline: 23, end: 23, ifCheck: 8, baseReturn: 9, stmtLines: [10, 11, 12] },
};

function orderedStmtLines(order: Order, [a, b, c]: [number, number, number]) {
  if (order === "pre") return { visit: a, left: b, right: c };
  if (order === "in") return { left: a, visit: b, right: c };
  return { left: a, right: b, visit: c };
}

/* ================================================================
   SIMULATION
   The fixed 7-node example tree: 1 is root, 2/3 its children, 4/5 under 2, 6/7 under 3.
   ================================================================ */

interface BNode {
  id: string;
  value: number;
  left?: BNode;
  right?: BNode;
}

const DATA_TREE: BNode = {
  id: "n1",
  value: 1,
  left: { id: "n2", value: 2, left: { id: "n4", value: 4 }, right: { id: "n5", value: 5 } },
  right: { id: "n3", value: 3, left: { id: "n6", value: 6 }, right: { id: "n7", value: 7 } },
};

/** Flat creation order matching the 7 `createNode`/linking lines in every language's code, top to bottom. */
interface NodeSpec {
  id: string;
  value: number;
  parentId: string | null;
  side: "left" | "right" | null;
}

const CREATION_ORDER: NodeSpec[] = [
  { id: "n1", value: 1, parentId: null, side: null },
  { id: "n2", value: 2, parentId: "n1", side: "left" },
  { id: "n3", value: 3, parentId: "n1", side: "right" },
  { id: "n4", value: 4, parentId: "n2", side: "left" },
  { id: "n5", value: 5, parentId: "n2", side: "right" },
  { id: "n6", value: 6, parentId: "n3", side: "left" },
  { id: "n7", value: 7, parentId: "n3", side: "right" },
];

interface Ctx {
  stages: PipelineStage[];
  tree: TreeNode | null;
  output: string[];
}

function cloneTree(n: TreeNode | null): TreeNode | null {
  return n ? { ...n, children: n.children.map((c) => cloneTree(c)!) } : null;
}

function nullNode(id: string): TreeNode {
  return { id, label: "NULL", status: "done", children: [], isNull: true };
}

function push(ctx: Ctx, stageLabel: string, detail: string, line: number) {
  ctx.stages.push({
    stageLabel,
    detail,
    line,
    output: ctx.output.length ? ctx.output.join(" ") : undefined,
    tree: cloneTree(ctx.tree),
  });
}

function simulate(node: BNode | undefined, order: Order, L: LangLines, fn: string, ctx: Ctx, nodeMap: Record<string, TreeNode>) {
  if (!node) {
    push(ctx, `Enter ${fn}(NULL)`, "root is NULL here, there's no node to process, so the base case fires immediately.", L.ifCheck);
    push(ctx, "Base case: return", "Nothing to visit and nothing to recurse into, this call returns right away.", L.baseReturn);
    return;
  }

  push(ctx, `Enter ${fn}(${node.value})`, `root points at node ${node.value}, which is not NULL, so execution continues past the base-case check into the body.`, L.ifCheck);

  const { visit, left, right } = orderedStmtLines(order, L.stmtLines);
  const steps = (
    order === "pre" ? ["visit", "left", "right"] : order === "in" ? ["left", "visit", "right"] : ["left", "right", "visit"]
  ) as ("visit" | "left" | "right")[];

  for (const step of steps) {
    if (step === "visit") {
      nodeMap[node.id].status = "visiting";
      ctx.output.push(String(node.value));
      push(
        ctx,
        `Visit node ${node.value}`,
        `${node.value} is printed right now. This is the one line whose POSITION (before both recursive calls, between them, or after both) is the only difference between preorder, inorder, and postorder.`,
        visit
      );
      nodeMap[node.id].status = "active";
    } else if (step === "left") {
      push(ctx, `Recurse into the left subtree of ${node.value}`, `${fn}(root->left) is called on node ${node.value}'s left child.`, left);
      simulate(node.left, order, L, fn, ctx, nodeMap);
    } else {
      push(ctx, `Recurse into the right subtree of ${node.value}`, `${fn}(root->right) is called on node ${node.value}'s right child.`, right);
      simulate(node.right, order, L, fn, ctx, nodeMap);
    }
  }

  nodeMap[node.id].status = "done";
  if (L.funcEnd) {
    push(ctx, `${fn}(${node.value}) call complete`, `Both subtrees are fully processed and node ${node.value} has been visited, this call returns.`, L.funcEnd);
  }
}

function buildTrace(lang: Language, order: Order): PipelineStage[] {
  const L = BASE_LINES[lang];
  const fn = FUNC_NAME[order];
  const ctx: Ctx = { stages: [], tree: null, output: [] };

  push(ctx, "Write Source Code", WRITE_SOURCE[lang], 1);
  push(ctx, "Enter main()", ENTER_MAIN[lang], L.enterMain);

  const buildDetails = [
    "The root node is allocated, holding value 1.",
    "Node 2 is allocated and linked as node 1's LEFT child.",
    "Node 3 is allocated and linked as node 1's RIGHT child.",
    "Node 4 is allocated and linked as node 2's LEFT child.",
    "Node 5 is allocated and linked as node 2's RIGHT child.",
    "Node 6 is allocated and linked as node 3's LEFT child.",
    "Node 7 is allocated and linked as node 3's RIGHT child.",
  ];

  const nodeMap: Record<string, TreeNode> = {};
  for (let i = 0; i < 7; i++) {
    const spec = CREATION_ORDER[i];
    const display: TreeNode = {
      id: spec.id,
      label: String(spec.value),
      status: "active",
      value: spec.value,
      children: [nullNode(`${spec.id}-L`), nullNode(`${spec.id}-R`)],
    };
    nodeMap[spec.id] = display;
    if (spec.parentId) {
      const parent = nodeMap[spec.parentId];
      parent.children[spec.side === "left" ? 0 : 1] = display;
    } else {
      ctx.tree = display;
    }
    push(ctx, `Create node ${i + 1}`, buildDetails[i], L.build[i]);
  }

  push(ctx, `Call ${fn}(root)`, `This single call kicks off the whole ${fn} traversal of the 7-node tree built above.`, L.call);
  simulate(DATA_TREE, order, L, fn, ctx, nodeMap);

  push(ctx, "Print a trailing newline", `${PRINT_VERB[lang]} a newline after the full visited sequence: ${ctx.output.join(" ")}.`, L.printNewline);
  if (L.returnLine) {
    push(ctx, "Return 0", "Signals that the program finished successfully.", L.returnLine);
  }
  if (L.methodEnd) {
    push(ctx, "End of main()", "The method body is complete.", L.methodEnd);
  }
  if (PROGRAM_END[lang] && L.end) {
    push(ctx, "End of Program", PROGRAM_END[lang]!, L.end);
  }

  return ctx.stages;
}

export function buildPreorderTrace(lang: Language): PipelineStage[] {
  return buildTrace(lang, "pre");
}
export function buildInorderTrace(lang: Language): PipelineStage[] {
  return buildTrace(lang, "in");
}
export function buildPostorderTrace(lang: Language): PipelineStage[] {
  return buildTrace(lang, "post");
}

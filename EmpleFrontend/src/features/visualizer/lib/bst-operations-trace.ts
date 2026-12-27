import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage, TreeNode } from "@/features/visualizer/lib/content-types";
import { WRITE_SOURCE, ENTER_MAIN, PROGRAM_END, PRINT_VERB } from "@/features/visualizer/lib/trace-helpers";

/* ================================================================
   SHARED EXAMPLE TREE
   Base BST: 8 (root), left 3 (left 1, right 6), right 10 (right 14).
   Built via inserting 8, 3, 10, 1, 6, 14 in that order.
   ================================================================ */

interface NodeSpec {
  id: string;
  value: number;
  parentId: string | null;
  side: "left" | "right" | null;
}

const CREATION_ORDER: NodeSpec[] = [
  { id: "n8", value: 8, parentId: null, side: null },
  { id: "n3", value: 3, parentId: "n8", side: "left" },
  { id: "n10", value: 10, parentId: "n8", side: "right" },
  { id: "n1", value: 1, parentId: "n3", side: "left" },
  { id: "n6", value: 6, parentId: "n3", side: "right" },
  { id: "n14", value: 14, parentId: "n10", side: "right" },
];

interface Ctx {
  stages: PipelineStage[];
  tree: TreeNode | null;
  output: string[];
}

function cloneTree(n: TreeNode | null): TreeNode | null {
  return n ? { ...n, children: n.children.map((c) => cloneTree(c)!) } : null;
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

/** Builds the shared base-tree `nodeMap` and sets ctx.tree, pushing one "Create node" stage per node. */
function buildBaseTree(ctx: Ctx, buildLines: number[]) {
  const buildDetails = [
    "The root node is allocated, holding value 8.",
    "Node 3 is allocated and linked as node 8's LEFT child.",
    "Node 10 is allocated and linked as node 8's RIGHT child.",
    "Node 1 is allocated and linked as node 3's LEFT child.",
    "Node 6 is allocated and linked as node 3's RIGHT child.",
    "Node 14 is allocated and linked as node 10's RIGHT child.",
  ];
  const nodeMap: Record<string, TreeNode> = {};
  for (let i = 0; i < CREATION_ORDER.length; i++) {
    const spec = CREATION_ORDER[i];
    const display: TreeNode = { id: spec.id, label: String(spec.value), status: "active", value: spec.value, children: [] };
    nodeMap[spec.id] = display;
    if (spec.parentId) {
      if (spec.side) display.side = spec.side;
      nodeMap[spec.parentId].children.push(display);
    } else {
      ctx.tree = display;
    }
    push(ctx, `Create node ${spec.value}`, buildDetails[i], buildLines[i]);
  }
  return nodeMap;
}

/* ================================================================
   INSERT
   ================================================================ */

interface InsertLines {
  enterMain: number;
  build: number[];
  call: number;
  print: number;
  returnLine?: number;
  methodEnd?: number;
  end: number;
  declareNewNode: number;
  declareCurr: number;
  loopHeader: number;
  ifLess: number;
  ifLeftNull: number;
  setLeft: number;
  returnStmt: number;
  moveLeft: number;
  ifRightNull: number;
  setRight: number;
  returnStmt2: number;
  moveRight: number;
}

const INSERT_LINES: Record<Language, InsertLines> = {
  c: {
    enterMain: 38,
    build: [39, 40, 41, 42, 43, 44],
    call: 45,
    print: 46,
    returnLine: 47,
    end: 48,
    declareNewNode: 19,
    declareCurr: 20,
    loopHeader: 21,
    ifLess: 22,
    ifLeftNull: 23,
    setLeft: 24,
    returnStmt: 25,
    moveLeft: 27,
    ifRightNull: 29,
    setRight: 30,
    returnStmt2: 31,
    moveRight: 33,
  },
  cpp: {
    enterMain: 31,
    build: [32, 33, 34, 35, 36, 37],
    call: 38,
    print: 39,
    returnLine: 40,
    end: 41,
    declareNewNode: 12,
    declareCurr: 13,
    loopHeader: 14,
    ifLess: 15,
    ifLeftNull: 16,
    setLeft: 17,
    returnStmt: 18,
    moveLeft: 20,
    ifRightNull: 22,
    setRight: 23,
    returnStmt2: 24,
    moveRight: 26,
  },
  java: {
    enterMain: 28,
    build: [29, 30, 31, 32, 33, 34],
    call: 35,
    print: 36,
    methodEnd: 37,
    end: 38,
    declareNewNode: 9,
    declareCurr: 10,
    loopHeader: 11,
    ifLess: 12,
    ifLeftNull: 13,
    setLeft: 14,
    returnStmt: 15,
    moveLeft: 17,
    ifRightNull: 19,
    setRight: 20,
    returnStmt2: 21,
    moveRight: 23,
  },
  python: {
    enterMain: 32,
    build: [23, 24, 25, 26, 27, 28],
    call: 29,
    print: 30,
    end: 30,
    declareNewNode: 8,
    declareCurr: 9,
    loopHeader: 10,
    ifLess: 11,
    ifLeftNull: 12,
    setLeft: 13,
    returnStmt: 14,
    moveLeft: 15,
    ifRightNull: 17,
    setRight: 18,
    returnStmt2: 19,
    moveRight: 20,
  },
};

export const bstInsertCode: Record<Language, string> = {
  c: `#include <stdio.h>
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

void insert(Node* root, int val) {
    Node* newNode = createNode(val);
    Node* curr = root;
    while (1) {
        if (val < curr->data) {
            if (curr->left == NULL) {
                curr->left = newNode;
                return;
            }
            curr = curr->left;
        } else {
            if (curr->right == NULL) {
                curr->right = newNode;
                return;
            }
            curr = curr->right;
        }
    }
}

int main() {
    Node* root = createNode(8);
    root->left = createNode(3);
    root->right = createNode(10);
    root->left->left = createNode(1);
    root->left->right = createNode(6);
    root->right->right = createNode(14);
    insert(root, 4);
    printf("%d\\n", root->left->right->left->data);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    Node(int v) : data(v), left(nullptr), right(nullptr) {}
};

void insert(Node* root, int val) {
    Node* newNode = new Node(val);
    Node* curr = root;
    while (true) {
        if (val < curr->data) {
            if (curr->left == nullptr) {
                curr->left = newNode;
                return;
            }
            curr = curr->left;
        } else {
            if (curr->right == nullptr) {
                curr->right = newNode;
                return;
            }
            curr = curr->right;
        }
    }
}

int main() {
    Node* root = new Node(8);
    root->left = new Node(3);
    root->right = new Node(10);
    root->left->left = new Node(1);
    root->left->right = new Node(6);
    root->right->right = new Node(14);
    insert(root, 4);
    cout << root->left->right->left->data << endl;
    return 0;
}`,
  java: `public class Main {
    static class Node {
        int data;
        Node left, right;
        Node(int v) { data = v; }
    }

    static void insert(Node root, int val) {
        Node newNode = new Node(val);
        Node curr = root;
        while (true) {
            if (val < curr.data) {
                if (curr.left == null) {
                    curr.left = newNode;
                    return;
                }
                curr = curr.left;
            } else {
                if (curr.right == null) {
                    curr.right = newNode;
                    return;
                }
                curr = curr.right;
            }
        }
    }

    public static void main(String[] args) {
        Node root = new Node(8);
        root.left = new Node(3);
        root.right = new Node(10);
        root.left.left = new Node(1);
        root.left.right = new Node(6);
        root.right.right = new Node(14);
        insert(root, 4);
        System.out.println(root.left.right.left.data);
    }
}`,
  python: `class Node:
    def __init__(self, data):
        self.data = data
        self.left = None
        self.right = None

def insert(root, val):
    new_node = Node(val)
    curr = root
    while True:
        if val < curr.data:
            if curr.left is None:
                curr.left = new_node
                return
            curr = curr.left
        else:
            if curr.right is None:
                curr.right = new_node
                return
            curr = curr.right

def main():
    root = Node(8)
    root.left = Node(3)
    root.right = Node(10)
    root.left.left = Node(1)
    root.left.right = Node(6)
    root.right.right = Node(14)
    insert(root, 4)
    print(root.left.right.left.data)

main()`,
};

export function buildBstInsertTrace(lang: Language): PipelineStage[] {
  const L = INSERT_LINES[lang];
  const ctx: Ctx = { stages: [], tree: null, output: [] };

  push(ctx, "Write Source Code", WRITE_SOURCE[lang], 1);
  push(ctx, "Enter main()", ENTER_MAIN[lang], L.enterMain);

  const nodeMap = buildBaseTree(ctx, L.build);

  push(ctx, "Call insert(root, 4)", "Inserting 4 into the BST begins at the root.", L.call);
  push(ctx, "newNode = createNode(4)", "A fresh node holding 4 is allocated, not yet linked into the tree.", L.declareNewNode);
  push(ctx, "curr = root", "curr starts at the root (8) and will walk down the tree comparing as it goes.", L.declareCurr);

  const insertVal = 4;
  let currId = "n8";
  let guard = 0;
  while (guard++ < 10) {
    const curr = nodeMap[currId];
    nodeMap[currId].status = "visiting";
    push(ctx, `Loop: curr = ${curr.label}`, `Still inside the walk, curr is at node ${curr.label}.`, L.loopHeader);
    const currVal = curr.value!;
    const goesLeft = insertVal < currVal;
    push(
      ctx,
      `if (${insertVal} < ${currVal})`,
      `${insertVal} ${goesLeft ? "<" : ">="} ${currVal}, so the new value belongs in ${curr.label}'s ${goesLeft ? "LEFT" : "RIGHT"} subtree.`,
      L.ifLess
    );
    nodeMap[currId].status = "active";

    if (goesLeft) {
      const leftChild = CREATION_ORDER.find((s) => s.parentId === currId && s.side === "left");
      const leftExists = !!leftChild;
      push(ctx, `if (curr.left == NULL)`, leftExists ? `${curr.label}'s left child already exists, so we must step into it rather than inserting here.` : `${curr.label} has no left child, this is where 4 belongs.`, L.ifLeftNull);
      if (!leftExists) {
        const newNode: TreeNode = { id: "nNew4", label: "4", status: "visiting", value: insertVal, children: [], side: "left" };
        nodeMap[currId].children.unshift(newNode);
        nodeMap["nNew4"] = newNode;
        push(ctx, "curr.left = newNode", `Node 4 is linked in as ${curr.label}'s new left child.`, L.setLeft);
        newNode.status = "done";
        push(ctx, "return", "The new node is linked in, insert() is done.", L.returnStmt);
        break;
      }
      currId = leftChild.id;
      push(ctx, "curr = curr.left", `curr steps down to node ${nodeMap[currId].label}.`, L.moveLeft);
    } else {
      const rightChild = CREATION_ORDER.find((s) => s.parentId === currId && s.side === "right");
      const rightExists = !!rightChild;
      push(ctx, `if (curr.right == NULL)`, rightExists ? `${curr.label}'s right child already exists, so we must step into it rather than inserting here.` : `${curr.label} has no right child, this is where 4 belongs.`, L.ifRightNull);
      if (!rightExists) {
        const newNode: TreeNode = { id: "nNew4", label: "4", status: "visiting", value: insertVal, children: [], side: "right" };
        nodeMap[currId].children.push(newNode);
        nodeMap["nNew4"] = newNode;
        push(ctx, "curr.right = newNode", `Node 4 is linked in as ${curr.label}'s new right child.`, L.setRight);
        newNode.status = "done";
        push(ctx, "return", "The new node is linked in, insert() is done.", L.returnStmt2);
        break;
      }
      currId = rightChild.id;
      push(ctx, "curr = curr.right", `curr steps down to node ${nodeMap[currId].label}.`, L.moveRight);
    }
  }

  push(ctx, "Print the newly inserted value", `${PRINT_VERB[lang]} the value at its new location: 4.`, L.print);
  ctx.stages[ctx.stages.length - 1].output = "4";
  if (L.returnLine) {
    push(ctx, "Return 0", "Signals that the program finished successfully.", L.returnLine);
  }
  if (L.methodEnd) {
    push(ctx, "End of main()", "The method body is complete.", L.methodEnd);
  }
  if (PROGRAM_END[lang]) {
    push(ctx, "End of Program", PROGRAM_END[lang]!, L.end);
  }

  return ctx.stages;
}

/* ================================================================
   SEARCH (dropdown: found value 6, or not-found value 7)
   ================================================================ */

interface SearchLines {
  enterMain: number;
  build: number[];
  call: number;
  print: number;
  returnLine?: number;
  methodEnd?: number;
  end: number;
  declareCurr: number;
  loopHeader: number;
  ifEqual: number;
  returnFound: number;
  ifLess: number;
  moveLeft: number;
  moveRight: number;
  returnNotFound: number;
}

const SEARCH_LINES: Record<Language, SearchLines> = {
  c: { enterMain: 33, build: [34, 35, 36, 37, 38, 39], call: 40, print: 41, returnLine: 42, end: 43, declareCurr: 19, loopHeader: 20, ifEqual: 21, returnFound: 22, ifLess: 24, moveLeft: 25, moveRight: 27, returnNotFound: 30 },
  cpp: { enterMain: 26, build: [27, 28, 29, 30, 31, 32], call: 33, print: 34, returnLine: 35, end: 36, declareCurr: 12, loopHeader: 13, ifEqual: 14, returnFound: 15, ifLess: 17, moveLeft: 18, moveRight: 20, returnNotFound: 23 },
  java: { enterMain: 23, build: [24, 25, 26, 27, 28, 29], call: 30, print: 31, methodEnd: 32, end: 33, declareCurr: 9, loopHeader: 10, ifEqual: 11, returnFound: 12, ifLess: 14, moveLeft: 15, moveRight: 17, returnNotFound: 20 },
  python: { enterMain: 28, build: [19, 20, 21, 22, 23, 24], call: 25, print: 26, end: 26, declareCurr: 8, loopHeader: 9, ifEqual: 10, returnFound: 11, ifLess: 12, moveLeft: 13, moveRight: 15, returnNotFound: 16 },
};

function searchCodeFor(lang: Language, target: number): string {
  if (lang === "c")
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

int search(Node* root, int target) {
    Node* curr = root;
    while (curr != NULL) {
        if (target == curr->data) {
            return 1;
        }
        if (target < curr->data) {
            curr = curr->left;
        } else {
            curr = curr->right;
        }
    }
    return 0;
}

int main() {
    Node* root = createNode(8);
    root->left = createNode(3);
    root->right = createNode(10);
    root->left->left = createNode(1);
    root->left->right = createNode(6);
    root->right->right = createNode(14);
    int found = search(root, ${target});
    printf("%d\\n", found);
    return 0;
}`;
  if (lang === "cpp")
    return `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    Node(int v) : data(v), left(nullptr), right(nullptr) {}
};

bool search(Node* root, int target) {
    Node* curr = root;
    while (curr != nullptr) {
        if (target == curr->data) {
            return true;
        }
        if (target < curr->data) {
            curr = curr->left;
        } else {
            curr = curr->right;
        }
    }
    return false;
}

int main() {
    Node* root = new Node(8);
    root->left = new Node(3);
    root->right = new Node(10);
    root->left->left = new Node(1);
    root->left->right = new Node(6);
    root->right->right = new Node(14);
    bool found = search(root, ${target});
    cout << found << endl;
    return 0;
}`;
  if (lang === "java")
    return `public class Main {
    static class Node {
        int data;
        Node left, right;
        Node(int v) { data = v; }
    }

    static boolean search(Node root, int target) {
        Node curr = root;
        while (curr != null) {
            if (target == curr.data) {
                return true;
            }
            if (target < curr.data) {
                curr = curr.left;
            } else {
                curr = curr.right;
            }
        }
        return false;
    }

    public static void main(String[] args) {
        Node root = new Node(8);
        root.left = new Node(3);
        root.right = new Node(10);
        root.left.left = new Node(1);
        root.left.right = new Node(6);
        root.right.right = new Node(14);
        boolean found = search(root, ${target});
        System.out.println(found);
    }
}`;
  return `class Node:
    def __init__(self, data):
        self.data = data
        self.left = None
        self.right = None

def search(root, target):
    curr = root
    while curr is not None:
        if target == curr.data:
            return True
        if target < curr.data:
            curr = curr.left
        else:
            curr = curr.right
    return False

def main():
    root = Node(8)
    root.left = Node(3)
    root.right = Node(10)
    root.left.left = Node(1)
    root.left.right = Node(6)
    root.right.right = Node(14)
    found = search(root, ${target})
    print(found)

main()`;
}

export function bstSearchCode(lang: Language, target: number): string {
  return searchCodeFor(lang, target);
}

export function buildBstSearchTrace(lang: Language, target: number): PipelineStage[] {
  const L = SEARCH_LINES[lang];
  const ctx: Ctx = { stages: [], tree: null, output: [] };

  push(ctx, "Write Source Code", WRITE_SOURCE[lang], 1);
  push(ctx, "Enter main()", ENTER_MAIN[lang], L.enterMain);

  const nodeMap = buildBaseTree(ctx, L.build);

  push(ctx, `Call search(root, ${target})`, `Searching for ${target} begins at the root.`, L.call);
  push(ctx, "curr = root", "curr starts at the root (8).", L.declareCurr);

  let currId: string = "n8";
  let found = false;
  let exhausted = false;
  let guard = 0;
  while (!exhausted && guard++ < 10) {
    const curr: TreeNode = nodeMap[currId];
    curr.status = "visiting";
    push(ctx, `Loop: curr = ${curr.label}`, `curr is at node ${curr.label}, not NULL, so the search continues.`, L.loopHeader);
    const currVal: number = curr.value!;
    const isEqual: boolean = target === currVal;
    push(ctx, `if (${target} == ${currVal})`, isEqual ? `${target} == ${currVal}, found it!` : `${target} != ${currVal}, keep looking.`, L.ifEqual);
    if (isEqual) {
      found = true;
      push(ctx, "return true", `Node ${curr.label} matches, the search succeeds.`, L.returnFound);
      curr.status = "done";
      break;
    }
    const goesLeft: boolean = target < currVal;
    push(ctx, `if (${target} < ${currVal})`, `${target} ${goesLeft ? "<" : ">"} ${currVal}, so continue into the ${goesLeft ? "LEFT" : "RIGHT"} subtree.`, L.ifLess);
    curr.status = "active";
    const child: NodeSpec | undefined = CREATION_ORDER.find((s) => s.parentId === currId && s.side === (goesLeft ? "left" : "right"));
    if (child) {
      const nextId: string = child.id;
      currId = nextId;
      push(ctx, goesLeft ? "curr = curr.left" : "curr = curr.right", `curr steps to node ${nodeMap[nextId].label}.`, goesLeft ? L.moveLeft : L.moveRight);
    } else {
      exhausted = true;
      push(ctx, goesLeft ? "curr = curr.left" : "curr = curr.right", `There is no ${goesLeft ? "left" : "right"} child here, curr becomes NULL.`, goesLeft ? L.moveLeft : L.moveRight);
    }
  }

  if (!found) {
    push(ctx, "return false", `curr fell off the tree (became NULL) without ever matching ${target}, the search fails.`, L.returnNotFound);
  }

  push(ctx, "Print the result", `${PRINT_VERB[lang]} whether ${target} was found: ${found}.`, L.print);
  ctx.stages[ctx.stages.length - 1].output = String(found);
  if (L.returnLine) {
    push(ctx, "Return 0", "Signals that the program finished successfully.", L.returnLine);
  }
  if (L.methodEnd) {
    push(ctx, "End of main()", "The method body is complete.", L.methodEnd);
  }
  if (PROGRAM_END[lang]) {
    push(ctx, "End of Program", PROGRAM_END[lang]!, L.end);
  }

  return ctx.stages;
}

/* ================================================================
   DELETE (two-children case: delete 3, successor is 6)
   ================================================================ */

interface DeleteLines {
  enterMain: number;
  build: number[];
  call: number;
  print: number;
  returnLine?: number;
  methodEnd?: number;
  end: number;
  fmLoopHeader: number;
  fmMoveLeft: number;
  fmReturn: number;
  entryCheckNull: number;
  ifLess: number;
  recurseLeft: number;
  elseIfGreater: number;
  recurseRight: number;
  ifLeftNull: number;
  tempRight?: number;
  freeRoot?: number;
  returnTemp: number;
  ifRightNull: number;
  tempLeft?: number;
  freeRoot2?: number;
  returnTemp2: number;
  findSuccessor: number;
  copyData: number;
  recurseRightDelete: number;
  returnRoot: number;
}

const DELETE_LINES: Record<Language, DeleteLines> = {
  c: {
    enterMain: 51,
    build: [52, 53, 54, 55, 56, 57],
    call: 58,
    print: 59,
    returnLine: 60,
    end: 61,
    fmLoopHeader: 19,
    fmMoveLeft: 20,
    fmReturn: 22,
    entryCheckNull: 26,
    ifLess: 29,
    recurseLeft: 30,
    elseIfGreater: 31,
    recurseRight: 32,
    ifLeftNull: 34,
    tempRight: 35,
    freeRoot: 36,
    returnTemp: 37,
    ifRightNull: 39,
    tempLeft: 40,
    freeRoot2: 41,
    returnTemp2: 42,
    findSuccessor: 44,
    copyData: 45,
    recurseRightDelete: 46,
    returnRoot: 48,
  },
  cpp: {
    enterMain: 44,
    build: [45, 46, 47, 48, 49, 50],
    call: 51,
    print: 52,
    returnLine: 53,
    end: 54,
    fmLoopHeader: 12,
    fmMoveLeft: 13,
    fmReturn: 15,
    entryCheckNull: 19,
    ifLess: 22,
    recurseLeft: 23,
    elseIfGreater: 24,
    recurseRight: 25,
    ifLeftNull: 27,
    tempRight: 28,
    freeRoot: 29,
    returnTemp: 30,
    ifRightNull: 32,
    tempLeft: 33,
    freeRoot2: 34,
    returnTemp2: 35,
    findSuccessor: 37,
    copyData: 38,
    recurseRightDelete: 39,
    returnRoot: 41,
  },
  java: {
    enterMain: 37,
    build: [38, 39, 40, 41, 42, 43],
    call: 44,
    print: 45,
    methodEnd: 46,
    end: 47,
    fmLoopHeader: 9,
    fmMoveLeft: 10,
    fmReturn: 12,
    entryCheckNull: 16,
    ifLess: 19,
    recurseLeft: 20,
    elseIfGreater: 21,
    recurseRight: 22,
    ifLeftNull: 24,
    returnTemp: 25,
    ifRightNull: 27,
    returnTemp2: 28,
    findSuccessor: 30,
    copyData: 31,
    recurseRightDelete: 32,
    returnRoot: 34,
  },
  python: {
    enterMain: 39,
    build: [30, 31, 32, 33, 34, 35],
    call: 36,
    print: 37,
    end: 37,
    fmLoopHeader: 8,
    fmMoveLeft: 9,
    fmReturn: 10,
    entryCheckNull: 13,
    ifLess: 15,
    recurseLeft: 16,
    elseIfGreater: 17,
    recurseRight: 18,
    ifLeftNull: 20,
    returnTemp: 21,
    ifRightNull: 22,
    returnTemp2: 23,
    findSuccessor: 24,
    copyData: 25,
    recurseRightDelete: 26,
    returnRoot: 27,
  },
};

export const bstDeleteCode: Record<Language, string> = {
  c: `#include <stdio.h>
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

Node* findMin(Node* node) {
    while (node->left != NULL) {
        node = node->left;
    }
    return node;
}

Node* deleteNode(Node* root, int val) {
    if (root == NULL) {
        return NULL;
    }
    if (val < root->data) {
        root->left = deleteNode(root->left, val);
    } else if (val > root->data) {
        root->right = deleteNode(root->right, val);
    } else {
        if (root->left == NULL) {
            Node* temp = root->right;
            free(root);
            return temp;
        }
        if (root->right == NULL) {
            Node* temp = root->left;
            free(root);
            return temp;
        }
        Node* successor = findMin(root->right);
        root->data = successor->data;
        root->right = deleteNode(root->right, successor->data);
    }
    return root;
}

int main() {
    Node* root = createNode(8);
    root->left = createNode(3);
    root->right = createNode(10);
    root->left->left = createNode(1);
    root->left->right = createNode(6);
    root->right->right = createNode(14);
    root = deleteNode(root, 3);
    printf("%d\\n", root->left->data);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    Node(int v) : data(v), left(nullptr), right(nullptr) {}
};

Node* findMin(Node* node) {
    while (node->left != nullptr) {
        node = node->left;
    }
    return node;
}

Node* deleteNode(Node* root, int val) {
    if (root == nullptr) {
        return nullptr;
    }
    if (val < root->data) {
        root->left = deleteNode(root->left, val);
    } else if (val > root->data) {
        root->right = deleteNode(root->right, val);
    } else {
        if (root->left == nullptr) {
            Node* temp = root->right;
            delete root;
            return temp;
        }
        if (root->right == nullptr) {
            Node* temp = root->left;
            delete root;
            return temp;
        }
        Node* successor = findMin(root->right);
        root->data = successor->data;
        root->right = deleteNode(root->right, successor->data);
    }
    return root;
}

int main() {
    Node* root = new Node(8);
    root->left = new Node(3);
    root->right = new Node(10);
    root->left->left = new Node(1);
    root->left->right = new Node(6);
    root->right->right = new Node(14);
    root = deleteNode(root, 3);
    cout << root->left->data << endl;
    return 0;
}`,
  java: `public class Main {
    static class Node {
        int data;
        Node left, right;
        Node(int v) { data = v; }
    }

    static Node findMin(Node node) {
        while (node.left != null) {
            node = node.left;
        }
        return node;
    }

    static Node deleteNode(Node root, int val) {
        if (root == null) {
            return null;
        }
        if (val < root.data) {
            root.left = deleteNode(root.left, val);
        } else if (val > root.data) {
            root.right = deleteNode(root.right, val);
        } else {
            if (root.left == null) {
                return root.right;
            }
            if (root.right == null) {
                return root.left;
            }
            Node successor = findMin(root.right);
            root.data = successor.data;
            root.right = deleteNode(root.right, successor.data);
        }
        return root;
    }

    public static void main(String[] args) {
        Node root = new Node(8);
        root.left = new Node(3);
        root.right = new Node(10);
        root.left.left = new Node(1);
        root.left.right = new Node(6);
        root.right.right = new Node(14);
        root = deleteNode(root, 3);
        System.out.println(root.left.data);
    }
}`,
  python: `class Node:
    def __init__(self, data):
        self.data = data
        self.left = None
        self.right = None

def find_min(node):
    while node.left is not None:
        node = node.left
    return node

def delete_node(root, val):
    if root is None:
        return None
    if val < root.data:
        root.left = delete_node(root.left, val)
    elif val > root.data:
        root.right = delete_node(root.right, val)
    else:
        if root.left is None:
            return root.right
        if root.right is None:
            return root.left
        successor = find_min(root.right)
        root.data = successor.data
        root.right = delete_node(root.right, successor.data)
    return root

def main():
    root = Node(8)
    root.left = Node(3)
    root.right = Node(10)
    root.left.left = Node(1)
    root.left.right = Node(6)
    root.right.right = Node(14)
    root = delete_node(root, 3)
    print(root.left.data)

main()`,
};

/** Simulates findMin(startId), returns the id of the minimum node, pushing one stage per line visited. */
function simulateFindMin(ctx: Ctx, nodeMap: Record<string, TreeNode>, startId: string, L: DeleteLines): string {
  let nodeId = startId;
  let guard = 0;
  while (guard++ < 10) {
    const node = nodeMap[nodeId];
    node.status = "visiting";
    const child = CREATION_ORDER.find((s) => s.parentId === nodeId && s.side === "left");
    push(ctx, `findMin: node = ${node.label}`, child ? `node.left exists (${nodeMap[child.id].label}), keep walking left.` : `node.left is NULL, ${node.label} is the minimum of this subtree.`, L.fmLoopHeader);
    if (!child) {
      node.status = "active";
      push(ctx, `return ${node.label}`, `findMin returns node ${node.label}.`, L.fmReturn);
      return nodeId;
    }
    node.status = "active";
    push(ctx, "node = node.left", `Step to node ${nodeMap[child.id].label}.`, L.fmMoveLeft);
    nodeId = child.id;
  }
  return nodeId;
}

/** Rebuilds nodeMap[id].children from childOf[id].left/.right so the display tree matches current linkage. */
function syncChildren(nodeMap: Record<string, TreeNode>, childOf: Record<string, { left: string | null; right: string | null }>, id: string) {
  const { left, right } = childOf[id];
  const children: TreeNode[] = [];
  if (left) {
    nodeMap[left].side = "left";
    children.push(nodeMap[left]);
  }
  if (right) {
    nodeMap[right].side = "right";
    children.push(nodeMap[right]);
  }
  nodeMap[id].children = children;
}

/**
 * Simulates deleteNode(rootId, val), mutating `nodeMap`/`parentOf`/`rightOf` in place to reflect
 * the real tree restructuring, and pushing one stage per executed line (recursion mirrors the
 * real call stack exactly: at most 3 calls deep for this fixed example).
 */
function simulateDelete(
  ctx: Ctx,
  nodeMap: Record<string, TreeNode>,
  childOf: Record<string, { left: string | null; right: string | null }>,
  rootId: string | null,
  val: number,
  L: DeleteLines
): string | null {
  if (rootId === null) {
    push(ctx, "if (root == NULL)", "root is NULL here, nothing to delete.", L.entryCheckNull);
    push(ctx, "return NULL", "An empty (sub)tree deletes to nothing.", L.fmReturn);
    return null;
  }

  const root = nodeMap[rootId];
  root.status = "visiting";
  push(ctx, `Enter deleteNode(${root.label}, ${val})`, `root points at node ${root.label}, which is not NULL.`, L.entryCheckNull);
  root.status = "active";

  const rootVal = root.value!;
  if (val < rootVal) {
    push(ctx, `if (${val} < ${rootVal})`, `${val} < ${rootVal}, the target must be in the LEFT subtree.`, L.ifLess);
    const newLeft = simulateDelete(ctx, nodeMap, childOf, childOf[rootId].left, val, L);
    childOf[rootId].left = newLeft;
    syncChildren(nodeMap, childOf, rootId);
    push(ctx, "root.left = deleteNode(root.left, val)", `${root.label}'s left subtree is updated with the result.`, L.recurseLeft);
  } else if (val > rootVal) {
    push(ctx, `if (${val} < ${rootVal})`, `${val} is not less than ${rootVal}.`, L.ifLess);
    push(ctx, `else if (${val} > ${rootVal})`, `${val} > ${rootVal}, the target must be in the RIGHT subtree.`, L.elseIfGreater);
    const newRight = simulateDelete(ctx, nodeMap, childOf, childOf[rootId].right, val, L);
    childOf[rootId].right = newRight;
    syncChildren(nodeMap, childOf, rootId);
    push(ctx, "root.right = deleteNode(root.right, val)", `${root.label}'s right subtree is updated with the result.`, L.recurseRight);
  } else {
    push(ctx, `if (${val} < ${rootVal})`, `${val} is not less than ${rootVal}.`, L.ifLess);
    push(ctx, `else if (${val} > ${rootVal})`, `${val} is not greater than ${rootVal} either, so ${val} == ${rootVal}: this IS the node to delete.`, L.elseIfGreater);

    const leftId = childOf[rootId].left;
    const rightId = childOf[rootId].right;
    const leftIsNull = leftId === null;
    push(ctx, "if (root.left == NULL)", leftIsNull ? `${root.label} has no left child.` : `${root.label} has a left child, this branch doesn't apply.`, L.ifLeftNull);
    if (leftIsNull) {
      if (L.tempRight) push(ctx, "temp = root.right", `Save the right child (${rightId ? nodeMap[rightId].label : "NULL"}) before this node is removed.`, L.tempRight);
      if (L.freeRoot) push(ctx, "free(root)", `Node ${root.label}'s memory is released.`, L.freeRoot);
      root.status = "done";
      push(ctx, "return temp", `The node is gone, its (possibly NULL) right child takes its place.`, L.returnTemp);
      return rightId;
    }

    const rightIsNull = rightId === null;
    push(ctx, "if (root.right == NULL)", rightIsNull ? `${root.label} has no right child.` : `${root.label} has a right child, this branch doesn't apply.`, L.ifRightNull);
    if (rightIsNull) {
      if (L.tempLeft) push(ctx, "temp = root.left", `Save the left child (${nodeMap[leftId!].label}) before this node is removed.`, L.tempLeft);
      if (L.freeRoot2) push(ctx, "free(root)", `Node ${root.label}'s memory is released.`, L.freeRoot2);
      root.status = "done";
      push(ctx, "return temp", `The node is gone, its left child takes its place.`, L.returnTemp2);
      return leftId;
    }

    push(ctx, "successor = findMin(root.right)", `Two children, so we need the in-order successor: the smallest value in ${root.label}'s right subtree.`, L.findSuccessor);
    const successorId = simulateFindMin(ctx, nodeMap, rightId!, L);
    const successor = nodeMap[successorId];

    root.value = successor.value;
    root.label = successor.label;
    push(ctx, `root.data = successor.data`, `${root.label === successor.label ? root.label : "The node"}'s value is overwritten with the successor's value (${successor.label}). The node object is reused, only its stored value changes.`, L.copyData);

    const newRight = simulateDelete(ctx, nodeMap, childOf, rightId, successor.value!, L);
    childOf[rootId].right = newRight;
    syncChildren(nodeMap, childOf, rootId);
    push(ctx, "root.right = deleteNode(root.right, successor.data)", `The duplicate successor value is now removed from the right subtree.`, L.recurseRightDelete);
  }

  push(ctx, "return root", `Node ${root.label} is unchanged otherwise, it's returned as-is.`, L.returnRoot);
  return rootId;
}

export function buildBstDeleteTrace(lang: Language): PipelineStage[] {
  const L = DELETE_LINES[lang];
  const ctx: Ctx = { stages: [], tree: null, output: [] };

  push(ctx, "Write Source Code", WRITE_SOURCE[lang], 1);
  push(ctx, "Enter main()", ENTER_MAIN[lang], L.enterMain);

  const nodeMap = buildBaseTree(ctx, L.build);
  const childOf: Record<string, { left: string | null; right: string | null }> = {};
  for (const spec of CREATION_ORDER) childOf[spec.id] = { left: null, right: null };
  for (const spec of CREATION_ORDER) {
    if (spec.parentId) childOf[spec.parentId][spec.side!] = spec.id;
  }

  push(ctx, "Call deleteNode(root, 3)", "Deleting the value 3 begins at the root.", L.call);

  simulateDelete(ctx, nodeMap, childOf, "n8", 3, L);

  const leftOfRootLabel = nodeMap[childOf["n8"].left!]?.label ?? "?";
  push(ctx, "Print the left child of the root", `${PRINT_VERB[lang]} the root's left child's value, which is now: ${leftOfRootLabel}.`, L.print);
  ctx.stages[ctx.stages.length - 1].output = leftOfRootLabel;
  if (L.returnLine) {
    push(ctx, "Return 0", "Signals that the program finished successfully.", L.returnLine);
  }
  if (L.methodEnd) {
    push(ctx, "End of main()", "The method body is complete.", L.methodEnd);
  }
  if (PROGRAM_END[lang]) {
    push(ctx, "End of Program", PROGRAM_END[lang]!, L.end);
  }

  return ctx.stages;
}

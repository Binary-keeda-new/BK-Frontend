import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage, TreeNode } from "@/features/visualizer/lib/content-types";
import { WRITE_SOURCE, ENTER_MAIN, PROGRAM_END, PRINT_VERB, snapshot } from "@/features/visualizer/lib/trace-helpers";

/* ================================================================
   CODE
   ================================================================ */

export const levelOrderCode: Record<Language, string> = {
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

void levelOrder(Node* root) {
    Node* queue[100];
    int front = 0, rear = 0;
    queue[rear++] = root;
    while (front < rear) {
        Node* curr = queue[front++];
        printf("%d ", curr->data);
        if (curr->left != NULL) {
            queue[rear++] = curr->left;
        }
        if (curr->right != NULL) {
            queue[rear++] = curr->right;
        }
    }
}

int main() {
    Node* root = createNode(1);
    root->left = createNode(2);
    root->right = createNode(3);
    root->left->left = createNode(4);
    root->left->right = createNode(5);
    root->right->left = createNode(6);
    root->right->right = createNode(7);
    levelOrder(root);
    printf("\\n");
    return 0;
}`,
  cpp: `#include <iostream>
#include <queue>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    Node(int v) : data(v), left(nullptr), right(nullptr) {}
};

void levelOrder(Node* root) {
    queue<Node*> q;
    q.push(root);
    while (!q.empty()) {
        Node* curr = q.front();
        q.pop();
        cout << curr->data << " ";
        if (curr->left != nullptr) {
            q.push(curr->left);
        }
        if (curr->right != nullptr) {
            q.push(curr->right);
        }
    }
}

int main() {
    Node* root = new Node(1);
    root->left = new Node(2);
    root->right = new Node(3);
    root->left->left = new Node(4);
    root->left->right = new Node(5);
    root->right->left = new Node(6);
    root->right->right = new Node(7);
    levelOrder(root);
    cout << endl;
    return 0;
}`,
  java: `import java.util.LinkedList;
import java.util.Queue;

public class Main {
    static class Node {
        int data;
        Node left, right;
        Node(int v) { data = v; }
    }

    static void levelOrder(Node root) {
        Queue<Node> q = new LinkedList<>();
        q.offer(root);
        while (!q.isEmpty()) {
            Node curr = q.poll();
            System.out.print(curr.data + " ");
            if (curr.left != null) {
                q.offer(curr.left);
            }
            if (curr.right != null) {
                q.offer(curr.right);
            }
        }
    }

    public static void main(String[] args) {
        Node root = new Node(1);
        root.left = new Node(2);
        root.right = new Node(3);
        root.left.left = new Node(4);
        root.left.right = new Node(5);
        root.right.left = new Node(6);
        root.right.right = new Node(7);
        levelOrder(root);
        System.out.println();
    }
}`,
  python: `from collections import deque

class Node:
    def __init__(self, data):
        self.data = data
        self.left = None
        self.right = None

def level_order(root):
    q = deque()
    q.append(root)
    while q:
        curr = q.popleft()
        print(curr.data, end=" ")
        if curr.left is not None:
            q.append(curr.left)
        if curr.right is not None:
            q.append(curr.right)

def main():
    root = Node(1)
    root.left = Node(2)
    root.right = Node(3)
    root.left.left = Node(4)
    root.left.right = Node(5)
    root.right.left = Node(6)
    root.right.right = Node(7)
    level_order(root)
    print()

main()`,
};

/* ================================================================
   LINE MAPS (hand-counted against the exact strings above)
   ================================================================ */

interface LangLines {
  enterMain: number;
  build: number[]; // 7 entries: lines creating/linking node values 1..7
  call: number;
  printNewline: number;
  returnLine?: number;
  methodEnd?: number;
  end?: number;
  declareQueue: number;
  declareFrontRear?: number; // C only (separate front/rear decl line)
  enqueueRoot: number;
  loopHeader: number;
  dequeue: number;
  dequeuePop?: number; // C++ only (separate q.pop() line)
  visit: number;
  checkLeft: number;
  enqueueLeft: number;
  checkRight: number;
  enqueueRight: number;
  funcEnd?: number;
}

const BASE_LINES: Record<Language, LangLines> = {
  c: {
    enterMain: 34,
    build: [35, 36, 37, 38, 39, 40, 41],
    call: 42,
    printNewline: 43,
    returnLine: 44,
    end: 45,
    declareQueue: 19,
    declareFrontRear: 20,
    enqueueRoot: 21,
    loopHeader: 22,
    dequeue: 23,
    visit: 24,
    checkLeft: 25,
    enqueueLeft: 26,
    checkRight: 28,
    enqueueRight: 29,
    funcEnd: 32,
  },
  cpp: {
    enterMain: 28,
    build: [29, 30, 31, 32, 33, 34, 35],
    call: 36,
    printNewline: 37,
    returnLine: 38,
    end: 39,
    declareQueue: 13,
    enqueueRoot: 14,
    loopHeader: 15,
    dequeue: 16,
    dequeuePop: 17,
    visit: 18,
    checkLeft: 19,
    enqueueLeft: 20,
    checkRight: 22,
    enqueueRight: 23,
    funcEnd: 26,
  },
  java: {
    enterMain: 26,
    build: [27, 28, 29, 30, 31, 32, 33],
    call: 34,
    printNewline: 35,
    methodEnd: 36,
    end: 37,
    declareQueue: 12,
    enqueueRoot: 13,
    loopHeader: 14,
    dequeue: 15,
    visit: 16,
    checkLeft: 17,
    enqueueLeft: 18,
    checkRight: 20,
    enqueueRight: 21,
    funcEnd: 24,
  },
  python: {
    enterMain: 31,
    build: [21, 22, 23, 24, 25, 26, 27],
    call: 28,
    printNewline: 29,
    end: 29,
    declareQueue: 10,
    enqueueRoot: 11,
    loopHeader: 12,
    dequeue: 13,
    visit: 14,
    checkLeft: 15,
    enqueueLeft: 16,
    checkRight: 17,
    enqueueRight: 18,
  },
};

/* ================================================================
   SIMULATION
   Same fixed 7-node example tree used by the other tree-traversal topics:
   1 is root, 2/3 its children, 4/5 under 2, 6/7 under 3.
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

function push(ctx: Ctx, stageLabel: string, detail: string, line: number, queueValues: string[], output?: string) {
  ctx.stages.push({
    stageLabel,
    detail,
    line,
    output: output ?? (ctx.output.length ? ctx.output.join(" ") : undefined),
    tree: cloneTree(ctx.tree),
    array: snapshot(queueValues),
  });
}

function buildTrace(lang: Language): PipelineStage[] {
  const L = BASE_LINES[lang];
  const ctx: Ctx = { stages: [], tree: null, output: [] };

  push(ctx, "Write Source Code", WRITE_SOURCE[lang], 1, []);
  push(ctx, "Enter main()", ENTER_MAIN[lang], L.enterMain, []);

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
    push(ctx, `Create node ${i + 1}`, buildDetails[i], L.build[i], []);
  }

  push(ctx, "Call levelOrder(root)", "This single call kicks off the breadth-first, level-by-level traversal of the 7-node tree built above.", L.call, []);

  push(ctx, "Declare an empty queue", "An empty FIFO queue q is created. Level order needs a queue specifically: whatever is enqueued first (closer to the root) is always dequeued first, which is exactly what visits a tree level by level.", L.declareQueue, []);
  if (L.declareFrontRear) {
    push(ctx, "Declare front/rear indices", "front and rear track the next slot to dequeue from and the next free slot to enqueue into, both start at 0 (an empty queue).", L.declareFrontRear, []);
  }

  const queue: BNode[] = [];
  const queueLabels = () => queue.map((n) => String(n.value));

  queue.push(DATA_TREE);
  push(ctx, "Enqueue the root", `The root (node 1) is pushed in first: queue = [${queueLabels().join(", ")}].`, L.enqueueRoot, queueLabels());

  while (queue.length > 0) {
    push(ctx, "Check the loop condition", `The queue holds [${queueLabels().join(", ")}], not empty, so the loop body runs again.`, L.loopHeader, queueLabels());

    const curr = queue.shift()!;
    nodeMap[curr.id].status = "active";
    push(ctx, `Dequeue the front: node ${curr.value}`, `Node ${curr.value} leaves the front of the queue. Remaining queue = [${queueLabels().join(", ")}].`, L.dequeue, queueLabels());
    if (L.dequeuePop) {
      push(ctx, "q.pop()", "The front element is removed from the queue (front() only read it, pop() is what actually removes it).", L.dequeuePop, queueLabels());
    }

    nodeMap[curr.id].status = "visiting";
    ctx.output.push(String(curr.value));
    push(ctx, `Visit node ${curr.value}`, `${curr.value} is printed right now, the moment a node is dequeued is exactly when it's "visited" in level order.`, L.visit, queueLabels());
    nodeMap[curr.id].status = "active";

    const hasLeft = curr.left !== undefined;
    push(
      ctx,
      `Check node ${curr.value}'s left child`,
      hasLeft ? `Node ${curr.value} has a left child (node ${curr.left!.value}), so it gets enqueued next.` : `Node ${curr.value} has no left child (NULL), nothing to enqueue here.`,
      L.checkLeft,
      queueLabels()
    );
    if (hasLeft) {
      queue.push(curr.left!);
      push(ctx, `Enqueue node ${curr.left!.value}`, `Node ${curr.left!.value} joins the back of the queue: [${queueLabels().join(", ")}]. It will be visited one full level after its parent.`, L.enqueueLeft, queueLabels());
    }

    const hasRight = curr.right !== undefined;
    push(
      ctx,
      `Check node ${curr.value}'s right child`,
      hasRight ? `Node ${curr.value} has a right child (node ${curr.right!.value}), so it gets enqueued next.` : `Node ${curr.value} has no right child (NULL), nothing to enqueue here.`,
      L.checkRight,
      queueLabels()
    );
    if (hasRight) {
      queue.push(curr.right!);
      push(ctx, `Enqueue node ${curr.right!.value}`, `Node ${curr.right!.value} joins the back of the queue: [${queueLabels().join(", ")}].`, L.enqueueRight, queueLabels());
    }

    nodeMap[curr.id].status = "done";
  }

  push(ctx, "Check the loop condition", "The queue is now empty, so the loop ends, every node has been visited exactly once.", L.loopHeader, []);
  if (L.funcEnd) {
    push(ctx, "End of levelOrder()", "The function returns, the whole tree has been printed level by level.", L.funcEnd, []);
  }

  push(ctx, "Print a trailing newline", `${PRINT_VERB[lang]} a newline after the full visited sequence: ${ctx.output.join(" ")}.`, L.printNewline, [], ctx.output.join(" "));
  if (L.returnLine) {
    push(ctx, "Return 0", "Signals that the program finished successfully.", L.returnLine, [], ctx.output.join(" "));
  }
  if (L.methodEnd) {
    push(ctx, "End of main()", "The method body is complete.", L.methodEnd, [], ctx.output.join(" "));
  }
  if (PROGRAM_END[lang] && L.end) {
    push(ctx, "End of Program", PROGRAM_END[lang]!, L.end, [], ctx.output.join(" "));
  }

  return ctx.stages;
}

export function buildLevelOrderTrace(lang: Language): PipelineStage[] {
  return buildTrace(lang);
}

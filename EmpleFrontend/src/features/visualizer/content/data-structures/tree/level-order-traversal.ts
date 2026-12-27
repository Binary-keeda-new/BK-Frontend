import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { levelOrderCode, buildLevelOrderTrace } from "@/features/visualizer/lib/level-order-trace";

const FILE_NAME = { c: "level_order.c", cpp: "level_order.cpp", java: "Main.java", python: "level_order.py" };

function quiz() {
  return [
    {
      question: "Why does Level Order Traversal need a QUEUE specifically, not a stack?",
      options: [
        "A queue is FIFO: whatever is enqueued first (closer to the root, an earlier level) is dequeued first, which is exactly what visits the tree level by level. A stack (LIFO) would visit the most recently discovered node next, turning it into a depth-first traversal instead",
        "A stack cannot hold tree nodes",
        "A queue is simply faster than a stack",
        "It doesn't matter, either would produce the same order",
      ],
      answerIndex: 0,
      explanation: "FIFO order is the entire mechanism behind breadth-first traversal: nodes are processed in the exact order they were discovered, guaranteeing every node at depth d is visited before any node at depth d+1.",
    },
    {
      question: "For the example tree (1 at root; 2/3 as its children; 4/5 under 2; 6/7 under 3), what order does Level Order visit the nodes in?",
      options: ["1, 2, 3, 4, 5, 6, 7", "1, 2, 4, 5, 3, 6, 7", "4, 2, 5, 1, 6, 3, 7", "4, 5, 6, 7, 2, 3, 1"],
      answerIndex: 0,
      explanation: "Level order visits every node at depth 0 (just 1), then every node at depth 1 (2, 3), then every node at depth 2 (4, 5, 6, 7): 1, 2, 3, 4, 5, 6, 7.",
    },
    {
      question: "This happens to be the SAME sequence Preorder produces on this particular tree (1, 2, 3, 4, 5, 6, 7 read loosely). Does that mean Level Order and Preorder are the same algorithm?",
      options: [
        "No, it's a coincidence of this specific perfectly-shaped, symmetric tree. Preorder is recursive and depth-first (root, then the WHOLE left subtree, then the WHOLE right subtree); Level Order is iterative and breadth-first (one queue, no recursion at all). On an asymmetric tree they diverge immediately",
        "Yes, they are always identical on every tree",
        "No, because Level Order never visits the root",
        "No, because Preorder always uses a queue internally too",
      ],
      answerIndex: 0,
      explanation: "Compare them on a tree where node 2 additionally has a deep left-only chain: preorder would plunge all the way down that chain before ever reaching node 3, while level order would still visit node 3 immediately after node 2, before any of node 2's grandchildren.",
    },
    {
      question: "Why is a node enqueued the moment it's DISCOVERED (as a child of the node currently being dequeued), rather than only once it's about to be processed?",
      options: [
        "Because the queue IS the waiting line: a node sits in the queue representing 'known about but not yet visited', and FIFO order guarantees it waits exactly as long as everything discovered before it",
        "It's an arbitrary implementation choice with no consequence",
        "Nodes are never enqueued when discovered, only when dequeued",
        "Enqueuing early makes the algorithm depth-first instead",
      ],
      answerIndex: 0,
      explanation: "This discover-then-enqueue pattern is the standard shape of every breadth-first search, on trees or general graphs alike.",
    },
    {
      question: "What happens when the node currently being processed has no left child (it's NULL)?",
      options: [
        "The `if` check for the left child is simply false, nothing is enqueued for that side, and the algorithm moves on to checking the right child",
        "The algorithm crashes trying to enqueue NULL",
        "The whole traversal stops early",
        "A placeholder value is enqueued instead",
      ],
      answerIndex: 0,
      explanation: "The NULL check before enqueuing is exactly what keeps the queue free of nonexistent children, every enqueue corresponds to a real node.",
    },
    {
      question: "What is the maximum number of nodes the queue can hold at any one time during this traversal?",
      options: [
        "The width of the tree's WIDEST level (at most 4, for this tree's bottom level of leaves 4, 5, 6, 7)",
        "Always exactly 1",
        "The total number of nodes in the tree, n",
        "The height of the tree",
      ],
      answerIndex: 0,
      explanation: "At the instant the queue is fullest, it holds roughly one full level's worth of nodes (the level about to be dequeued, plus the level being discovered), bounded by the tree's maximum width.",
    },
  ];
}

function match() {
  return [
    { id: "bfs", term: "Breadth-First Search (BFS)", definition: "Visiting level by level outward from the root, the general technique level order is an instance of" },
    { id: "queue", term: "Queue (FIFO)", definition: "First In, First Out, the structure that makes level-by-level order possible" },
    { id: "enqueue", term: "Enqueue on discovery", definition: "A child is pushed onto the queue the moment its parent is processed, not when it's later visited" },
    { id: "width", term: "Tree width", definition: "The largest number of nodes at any single level, an upper bound on how full the queue ever gets" },
    { id: "vspreorder", term: "vs. Preorder", definition: "Both can print '1 2 3...' on a symmetric tree, but level order is iterative/breadth-first, preorder is recursive/depth-first" },
  ];
}

export const levelOrderContent: TopicContent = {
  fileName: FILE_NAME,
  code: levelOrderCode,
  pipeline: {
    c: buildLevelOrderTrace("c"),
    cpp: buildLevelOrderTrace("cpp"),
    java: buildLevelOrderTrace("java"),
    python: buildLevelOrderTrace("python"),
  },

  problemStatement:
    "Given a binary tree, visit every node breadth-first: all nodes at depth 0, then all nodes at depth 1, then depth 2, and so on, using an explicit FIFO queue rather than recursion. For the example 7-node tree (1 at the root, 2/3 as its children, 4/5 under 2, 6/7 under 3), level order visits 1, 2, 3, 4, 5, 6, 7.",

  quiz: { c: quiz(), cpp: quiz(), java: quiz(), python: quiz() },
  match: { c: match(), cpp: match(), java: match(), python: match() },

  complexity: {
    time: "O(n)",
    space: "O(w)",
    explanation:
      "Every node is enqueued exactly once and dequeued exactly once, doing O(1) work each time (one print, up to two enqueues), so total time is O(n) for n nodes, same as any other traversal. Space is different from the recursive traversals though: there's no call stack to bound by height, instead the queue itself is the data structure holding 'work not yet done', and its size is bounded by w, the tree's maximum WIDTH (the largest number of nodes at any single level), not by its height h. For a wide, shallow tree w can be much larger than h; for a tall, narrow tree w can be much smaller than h.",
    proof:
      "Let n be the number of nodes. Each node is enqueued exactly once (when discovered as a child, or once for the root at the start) and dequeued exactly once (when it's its turn to be visited), so the total number of queue operations is 2n, each O(1), giving O(n) total time, the same bound as the recursive traversals, just reached by iteration instead of recursion.\n\n" +
      "Space: at the moment node k (0-indexed) is dequeued, the queue holds some suffix of one level plus a prefix of the next level, since children are enqueued in the same left-to-right order their parents were dequeued in. The queue's size never exceeds the number of nodes in whichever single level is currently being transitioned through, so its peak size is bounded by w = max level width across the whole tree.\n\n" +
      "For this 7-node perfect binary tree, the levels have 1, 2, and 4 nodes respectively, so w = 4 (the bottom level), and indeed the queue peaks at 4 entries ([4, 5, 6, 7]) right after node 3 is processed. A perfectly balanced tree of height h has its widest level at the bottom with up to 2^h nodes, so space there is O(2^h) = O(n); a completely skewed tree (every node with only one child) has w = 1 at every level, giving O(1) space, the opposite worst/best case from the recursive traversals' height-bounded O(h) space.",
  },

  referenceTable: {
    c: {
      title: "Level Order vs. the Recursive Traversals",
      columns: ["Aspect", "Level Order (BFS)", "Preorder / Inorder / Postorder (DFS)"],
      rows: [
        ["Mechanism", "Iterative, explicit queue", "Recursive, implicit call stack"],
        ["Order", "Breadth-first, level by level", "Depth-first, one whole subtree at a time"],
        ["Space bound", "O(w), tree's max width", "O(h), tree's height"],
        ["Result on this tree", "1 2 3 4 5 6 7", "varies by traversal (see Tree Traversals card)"],
      ],
    },
    cpp: {
      title: "Level Order vs. the Recursive Traversals",
      columns: ["Aspect", "Level Order (BFS)", "Preorder / Inorder / Postorder (DFS)"],
      rows: [
        ["Mechanism", "Iterative, explicit queue", "Recursive, implicit call stack"],
        ["Order", "Breadth-first, level by level", "Depth-first, one whole subtree at a time"],
        ["Space bound", "O(w), tree's max width", "O(h), tree's height"],
        ["Result on this tree", "1 2 3 4 5 6 7", "varies by traversal (see Tree Traversals card)"],
      ],
    },
    java: {
      title: "Level Order vs. the Recursive Traversals",
      columns: ["Aspect", "Level Order (BFS)", "Preorder / Inorder / Postorder (DFS)"],
      rows: [
        ["Mechanism", "Iterative, explicit queue", "Recursive, implicit call stack"],
        ["Order", "Breadth-first, level by level", "Depth-first, one whole subtree at a time"],
        ["Space bound", "O(w), tree's max width", "O(h), tree's height"],
        ["Result on this tree", "1 2 3 4 5 6 7", "varies by traversal (see Tree Traversals card)"],
      ],
    },
    python: {
      title: "Level Order vs. the Recursive Traversals",
      columns: ["Aspect", "Level Order (BFS)", "Preorder / Inorder / Postorder (DFS)"],
      rows: [
        ["Mechanism", "Iterative, explicit queue", "Recursive, implicit call stack"],
        ["Order", "Breadth-first, level by level", "Depth-first, one whole subtree at a time"],
        ["Space bound", "O(w), tree's max width", "O(h), tree's height"],
        ["Result on this tree", "1 2 3 4 5 6 7", "varies by traversal (see Tree Traversals card)"],
      ],
    },
  },

  arrayLabel: "Queue",
};

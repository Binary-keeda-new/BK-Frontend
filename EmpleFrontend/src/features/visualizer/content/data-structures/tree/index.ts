import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { minimumSpanningTreeContent } from "./minimum-spanning-tree";
import { treeTraversalsContent } from "./tree-traversals";
import { levelOrderContent } from "./level-order-traversal";
import { heapOperationsContent } from "./heap-operations";
import { bstOperationsContent } from "./bst-operations";

export const treeContent: Partial<Record<string, TopicContent>> = {
  "minimum-spanning-tree": minimumSpanningTreeContent,
  "tree-traversals": treeTraversalsContent,
  "level-order-traversal": levelOrderContent,
  "heap-operations": heapOperationsContent,
  "bst-operations": bstOperationsContent,
};

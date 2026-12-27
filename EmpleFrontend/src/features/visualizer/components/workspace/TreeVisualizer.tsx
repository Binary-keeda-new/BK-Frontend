"use client";

import { motion } from "framer-motion";
import { GitBranch } from "lucide-react";
import type { TreeNode } from "@/features/visualizer/lib/content-types";
import { cn } from "@/features/visualizer/lib/utils";

let nullSlotCounter = 0;
function nullSlot(parentId: string, side: "left" | "right"): TreeNode {
  nullSlotCounter++;
  return { id: `${parentId}-null-${side}-${nullSlotCounter}`, label: "NULL", status: "done", children: [], isNull: true, side };
}

/**
 * A binary-tree node (any node with <= 2 children) shows a NULL placeholder for a missing side
 * ONLY when its sibling side is real, e.g. a node with just a right child shows "NULL" on the
 * left so the real child's side is unambiguous. A true leaf (both sides empty) renders with no
 * children at all, matching how leaves have always looked, no clutter. Uses each child's
 * stamped `.side` when present; falls back to positional left-then-right. Nodes with more than
 * 2 children (general, non-binary recursion trees) render as-is, unpadded.
 */
function normalizeChildren(node: TreeNode): TreeNode[] {
  if (node.children.length > 2) return node.children;

  let left: TreeNode | undefined;
  let right: TreeNode | undefined;
  if (node.children.length === 2 && !node.children.some((c) => c.side)) {
    [left, right] = node.children;
  } else {
    left = node.children.find((c) => c.side === "left") ?? (node.children.length === 1 && !node.children[0].side ? node.children[0] : undefined);
    right = node.children.find((c) => c.side === "right");
  }

  const leftIsNull = !left || left.isNull;
  const rightIsNull = !right || right.isNull;
  if (leftIsNull && rightIsNull) return [];
  return [left ?? nullSlot(node.id, "left"), right ?? nullSlot(node.id, "right")];
}

function Node({ node }: { node: TreeNode }) {
  const renderChildren = node.isNull ? [] : normalizeChildren(node);
  return (
    <div className="flex flex-col items-center">
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.22 }}
        className={cn(
          "whitespace-nowrap rounded-md border-2 px-2.5 py-1 font-mono text-xs",
          node.isNull
            ? "border-dashed border-border-soft/60 bg-transparent text-text-dim"
            : node.status === "done"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : node.status === "visiting"
                ? "border-amber-400 bg-amber-500/10 text-amber-200"
                : "border-accent/50 bg-accent-soft text-text"
        )}
      >
        {node.label}
        {!node.isNull && node.status === "done" && node.value !== undefined && (
          <span className="ml-1.5 font-semibold">= {node.value}</span>
        )}
      </motion.div>

      {renderChildren.length > 0 && (
        <div className="flex flex-col items-center">
          {/* stem from this node down to the trunk line */}
          <div className="h-3 w-px bg-border-soft/80" />

          <div className="flex items-start gap-6">
            {renderChildren.map((child, i) => (
              <div key={child.id} className="relative flex flex-col items-center">
                {/* trunk line from this child's own center, reaching into the gap to meet its neighbor halfway */}
                {i !== 0 && (
                  <div className="absolute right-1/2 top-0 h-px w-[calc(50%+0.75rem)] bg-border-soft/80" />
                )}
                {i !== renderChildren.length - 1 && (
                  <div className="absolute left-1/2 top-0 h-px w-[calc(50%+0.75rem)] bg-border-soft/80" />
                )}
                {/* stem from the trunk line down to this child */}
                <div className="h-3 w-px bg-border-soft/80" />
                <Node node={child} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function TreeVisualizer({ root }: { root?: TreeNode | null }) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-text">
        <GitBranch size={15} className="text-accent" />
        Recursion Tree
      </div>

      <div className="flex min-h-[220px] items-start justify-center overflow-x-auto rounded-lg border border-dashed border-border-soft bg-bg p-6">
        {root ? <Node node={root} /> : <p className="self-center text-xs text-text-dim">no active call</p>}
      </div>
    </div>
  );
}

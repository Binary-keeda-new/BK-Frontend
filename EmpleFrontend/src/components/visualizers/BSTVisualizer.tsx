"use client";

import { TreeVisualizer, TreeLegend } from "./TreeVisualizer";
import type { BSTState } from "@/lib/topics/bst/types";

/** Thin adapter over the shared TreeVisualizer — BST's node shape and
 * highlightKind union are identical, so this just forwards state instead of
 * duplicating the tree-layout/edge-arrow rendering logic. */
export function BSTVisualizer({ state }: { state: BSTState | null }) {
  if (!state || state.rootId === null) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border-subtle text-sm text-text-muted">
        Insert a value to build the tree.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <TreeVisualizer
        nodesById={state.nodesById}
        rootId={state.rootId}
        highlightIds={state.highlightIds}
        highlightKind={state.highlightKind}
      />
      <TreeLegend
        items={[
          { colorClass: "border-accent-purple bg-accent-purple/20", label: "Comparing" },
          { colorClass: "border-accent-green bg-accent-green/25", label: "Inserted / visiting" },
          { colorClass: "border-accent-green bg-accent-green/30", label: "Found" },
          { colorClass: "border-accent-red bg-accent-red/20", label: "Removed" },
        ]}
      />
    </div>
  );
}

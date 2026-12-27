"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link2 } from "lucide-react";
import type { LinkedListState, LLNode } from "@/features/visualizer/lib/content-types";
import { cn } from "@/features/visualizer/lib/utils";

const BOX_HEIGHT = "h-9";
const PTR_W = "w-10";

function NodeCard({
  node,
  variant,
  isHead,
  headLabel,
  isActive,
  isDone,
  pointerLabels,
  dashed,
}: {
  node: LLNode;
  variant: "singly" | "doubly";
  isHead: boolean;
  headLabel: string;
  isActive: boolean;
  isDone: boolean;
  pointerLabels: string[];
  dashed?: boolean;
}) {
  return (
    <motion.div layout className="flex shrink-0 flex-col items-center">
      <div className="relative flex flex-col items-center">
        {isHead && (
          <div className="absolute bottom-full left-1/2 mb-1 flex -translate-x-1/2 flex-col items-center">
            <span className="whitespace-nowrap rounded-md border border-border-soft bg-surface-2 px-2 py-0.5 font-mono text-[10px] font-semibold text-text">
              {headLabel}
            </span>
            <span className="h-2.5 w-px bg-text-dim" />
          </div>
        )}
        <span className="mb-1 font-mono text-[10px] font-semibold text-text">@{node.addr}</span>
        <motion.div
          layout
          data-node-box={node.addr}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={cn(
            BOX_HEIGHT,
            "flex overflow-hidden rounded-lg border-2 font-mono text-xs font-semibold",
            isActive
              ? "border-accent bg-accent-soft text-text"
              : isDone
                ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                : "border-emerald-500/60 bg-bg text-text",
            dashed && "border-dashed"
          )}
        >
          {variant === "doubly" && (
            <div className={cn(PTR_W, "flex items-center justify-center border-r border-current/30 bg-black/20 px-1 text-[9px] font-normal text-text-muted")}>
              {node.prev === "NULL" ? "NULL" : node.prev}
            </div>
          )}
          <div className="flex min-w-[36px] items-center justify-center px-2 text-sm">{node.value}</div>
          <div className={cn(PTR_W, "flex items-center justify-center border-l border-current/30 bg-black/20 px-1 text-[9px] font-normal text-text-muted")}>
            {node.next === "NULL" ? "NULL" : node.next}
          </div>
        </motion.div>
      </div>
      <div className="mt-1 flex h-4 flex-wrap items-center justify-center gap-1">
        {pointerLabels.map((label) => (
          <span key={label} className="rounded bg-accent px-1 py-0.5 font-mono text-[9px] font-bold leading-tight text-[#1a0a05]">
            {label}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

function Arrow({ both = false }: { both?: boolean }) {
  return (
    <motion.div layout className="flex shrink-0 flex-col items-center">
      <span className="mb-1 font-mono text-[10px] invisible">@0</span>
      <div className={cn(BOX_HEIGHT, "flex flex-col items-center justify-center leading-none text-text-dim")}>
        {both ? (
          <>
            <span className="text-sm">→</span>
            <span className="text-sm">←</span>
          </>
        ) : (
          <span className="text-base">→</span>
        )}
      </div>
      <div className="mt-1 h-4" />
    </motion.div>
  );
}

/** A bracket connecting the tail box back to whichever node it actually points at, positioned using the boxes' real measured centers. */
function WrapArrow({ rowRef, targetAddr, tailAddr, label }: { rowRef: React.RefObject<HTMLDivElement | null>; targetAddr: number; tailAddr: number; label: string }) {
  const [geom, setGeom] = useState<{ targetX: number; tailX: number } | null>(null);

  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    function measure() {
      const container = rowRef.current;
      if (!container) return;
      const targetEl = container.querySelector<HTMLElement>(`[data-node-box="${targetAddr}"]`);
      const tailEl = container.querySelector<HTMLElement>(`[data-node-box="${tailAddr}"]`);
      if (!targetEl || !tailEl) return;
      const containerRect = container.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      const tailRect = tailEl.getBoundingClientRect();
      setGeom({
        targetX: targetRect.left + targetRect.width / 2 - containerRect.left,
        tailX: tailRect.left + tailRect.width / 2 - containerRect.left,
      });
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  }, [rowRef, targetAddr, tailAddr]);

  if (!geom) return <div className="h-9 w-full" />;

  const left = Math.min(geom.targetX, geom.tailX);
  const width = Math.max(1, Math.abs(geom.tailX - geom.targetX));
  const dropH = 18;

  return (
    <div className="relative h-9 w-full" aria-hidden>
      <div className="absolute bg-accent" style={{ left: geom.tailX, top: 0, width: 1, height: dropH }} />
      <div className="absolute bg-accent" style={{ left, top: dropH, width, height: 1 }} />
      <div className="absolute bg-accent" style={{ left: geom.targetX, top: 0, width: 1, height: dropH }} />
      <div
        className="absolute border-x-[5px] border-b-[7px] border-x-transparent border-b-accent"
        style={{ left: geom.targetX - 5, top: -1 }}
      />
      <span
        className="absolute top-[22px] -translate-x-1/2 whitespace-nowrap rounded bg-bg px-1.5 font-mono text-[10px] text-accent"
        style={{ left: (geom.targetX + geom.tailX) / 2 }}
      >
        {label}
      </span>
    </div>
  );
}

function ListRow({
  nodes,
  headAddr,
  headLabel,
  active,
  done,
  pointers,
  variant,
}: {
  nodes: LLNode[];
  headAddr?: number | null;
  headLabel: string;
  active: number[];
  done: number[];
  pointers: { label: string; addr: number }[];
  variant: "singly" | "doubly";
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const pointersFor = (addr: number) => pointers.filter((p) => p.addr === addr).map((p) => p.label);

  if (nodes.length === 0) {
    return <p className="text-xs text-text-dim">list is empty</p>;
  }

  // Detect a REAL cycle by actually walking next-pointers from head, not just inspecting the last displayed
  // node, intermediate states (e.g. mid-reversal) can have a node point backward without the list looping.
  const loop = (() => {
    if (headAddr === null || headAddr === undefined) return null;
    const byAddr = new Map(nodes.map((n) => [n.addr, n]));
    const visited = new Set<number>();
    let curr: number | "NULL" = headAddr;
    let fromAddr: number | null = null;
    while (curr !== "NULL") {
      if (visited.has(curr)) return { fromAddr: fromAddr!, toAddr: curr };
      visited.add(curr);
      const n = byAddr.get(curr);
      if (!n) return null;
      fromAddr = curr;
      curr = n.next;
    }
    return null;
  })();
  const isCircular = loop !== null && loop.toAddr === headAddr;
  const isCycleBug = loop !== null && loop.toAddr !== headAddr;

  return (
    <div>
      <div ref={rowRef} className="flex items-end gap-1 pt-9">
        <AnimatePresence initial={false}>
          {nodes.map((node, i) => (
            <motion.div key={node.addr} layout className="flex items-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
              <NodeCard
                node={node}
                variant={variant}
                isHead={headAddr === node.addr}
                headLabel={headLabel}
                isActive={active.includes(node.addr)}
                isDone={done.includes(node.addr)}
                pointerLabels={pointersFor(node.addr)}
              />
              {i < nodes.length - 1 && <Arrow both={variant === "doubly"} />}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {isCircular && (
        <WrapArrow rowRef={rowRef} targetAddr={loop!.toAddr} tailAddr={loop!.fromAddr} label="tail wraps back to head" />
      )}
      {isCycleBug && (
        <WrapArrow
          rowRef={rowRef}
          targetAddr={loop!.toAddr}
          tailAddr={loop!.fromAddr}
          label={`cycle: loops back to node ${nodes.find((n) => n.addr === loop!.toAddr)?.value}`}
        />
      )}
    </div>
  );
}

export function LinkedListVisualizer({ state, label = "Linked List" }: { state?: LinkedListState | null; label?: string }) {
  if (!state) {
    return (
      <div>
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-text">
          <Link2 size={15} className="text-accent" />
          {label}
        </div>
        <div className="flex min-h-[112px] items-center justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
          <p className="text-xs text-text-dim">no active list</p>
        </div>
      </div>
    );
  }

  const { nodes, headAddr, active = [], done = [], pointers = [], freeNode, variant, secondaryLists } = state;

  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-text">
        <Link2 size={15} className="text-accent" />
        {label}
      </div>

      <div className="min-h-[140px] overflow-x-auto rounded-lg border border-dashed border-border-soft bg-bg p-4">
        {nodes.length === 0 && !freeNode && !secondaryLists?.length ? (
          <p className="text-xs text-text-dim">list is empty</p>
        ) : (
          <div className="flex flex-col gap-5">
            {secondaryLists?.map((sl) => (
              <div key={sl.label}>
                <p className="mb-2 text-[11px] uppercase tracking-wide text-text-dim">{sl.label}</p>
                <ListRow nodes={sl.nodes} headAddr={sl.headAddr} headLabel={sl.headLabel ?? "HEAD"} active={sl.active ?? []} done={sl.done ?? []} pointers={sl.pointers ?? []} variant={variant} />
              </div>
            ))}

            {nodes.length > 0 && (
              <div>
                {secondaryLists?.length ? <p className="mb-2 text-[11px] uppercase tracking-wide text-text-dim">{state.label ?? "Result"}</p> : null}
                <ListRow nodes={nodes} headAddr={headAddr} headLabel="HEAD" active={active} done={done} pointers={pointers} variant={variant} />
              </div>
            )}

            {freeNode && (
              <div className={cn(nodes.length > 0 || secondaryLists?.length ? "border-t border-dashed border-border-soft pt-4" : "")}>
                <p className="mb-2 text-[11px] uppercase tracking-wide text-text-dim">Newly created, not yet linked</p>
                <NodeCard
                  node={freeNode}
                  variant={variant}
                  isHead={false}
                  headLabel="HEAD"
                  isActive={true}
                  isDone={false}
                  pointerLabels={pointers.filter((p) => p.addr === freeNode.addr).map((p) => p.label)}
                  dashed
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

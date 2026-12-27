"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  useDraggable,
  useDroppable,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Check, X, Shuffle } from "lucide-react";
import type { Language } from "@/features/visualizer/lib/topics";
import type { MatchPair } from "@/features/visualizer/lib/content-types";
import { cn } from "@/features/visualizer/lib/utils";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function TermChip({ id, label, correctness }: { id: string; label: string; correctness?: "correct" | "wrong" }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={cn(
        "cursor-grab select-none rounded-lg border px-3 py-2 text-sm font-medium font-mono active:cursor-grabbing",
        isDragging && "opacity-40",
        correctness === "correct" && "border-success bg-success/10 text-success",
        correctness === "wrong" && "border-danger bg-danger/10 text-danger",
        !correctness && "border-border-soft bg-surface-2 text-text"
      )}
    >
      {label}
    </div>
  );
}

function Slot({
  id,
  definition,
  children,
}: {
  id: string;
  definition: string;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex items-center justify-between gap-3 rounded-lg border border-border p-3",
        isOver && "border-accent bg-accent-soft"
      )}
    >
      <p className="flex-1 text-sm text-text-muted">{definition}</p>
      <div className="w-44 shrink-0">
        {children ?? <div className="rounded-lg border border-dashed border-border-soft py-2 text-center text-xs text-text-dim">Drop here</div>}
      </div>
    </div>
  );
}

export function MatchPanel({ pairs, language }: { pairs: MatchPair[]; language: Language }) {
  const [order, setOrder] = useState(() => shuffle(pairs.map((p) => p.id)));
  const [assignments, setAssignments] = useState<Record<string, string | null>>({});
  const [checked, setChecked] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const byId = useMemo(() => Object.fromEntries(pairs.map((p) => [p.id, p])), [pairs]);
  const placedIds = new Set(Object.values(assignments).filter(Boolean) as string[]);
  const pool = order.filter((id) => !placedIds.has(id));

  function reset() {
    setOrder(shuffle(pairs.map((p) => p.id)));
    setAssignments({});
    setChecked(false);
  }

  function handleDragEnd(e: DragEndEvent) {
    const termId = e.active.id as string;
    const slotId = e.over?.id as string | undefined;
    if (!slotId) return;
    setChecked(false);
    setAssignments((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(next)) {
        if (next[key] === termId) next[key] = null;
      }
      next[slotId] = termId;
      return next;
    });
  }

  const allPlaced = pairs.every((p) => assignments[p.id]);
  const correctCount = pairs.filter((p) => assignments[p.id] === p.id).length;

  return (
    <div className="mx-auto max-w-3xl" key={language}>
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="plain-card mb-4 p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-dim">
            Drag a term onto its matching definition
          </p>
          <div className="flex flex-wrap gap-2">
            {pool.length === 0 && <span className="text-sm text-text-dim">All terms placed.</span>}
            {pool.map((id) => (
              <TermChip key={id} id={id} label={byId[id].term} />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          {pairs.map((p) => {
            const assignedId = assignments[p.id];
            const correctness = checked
              ? assignedId
                ? assignedId === p.id
                  ? ("correct" as const)
                  : ("wrong" as const)
                : undefined
              : undefined;
            return (
              <Slot key={p.id} id={p.id} definition={p.definition}>
                {assignedId && <TermChip id={assignedId} label={byId[assignedId].term} correctness={correctness} />}
              </Slot>
            );
          })}
        </div>
      </DndContext>

      <div className="mt-5 flex items-center justify-between">
        <button
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm text-text-muted transition-colors hover:border-border-soft hover:text-text"
        >
          <Shuffle size={14} /> Reset &amp; reshuffle
        </button>

        <div className="flex items-center gap-3">
          {checked && (
            <span className="flex items-center gap-1.5 text-sm">
              {correctCount === pairs.length ? (
                <span className="flex items-center gap-1 text-success">
                  <Check size={15} /> All {pairs.length} matched correctly
                </span>
              ) : (
                <span className="flex items-center gap-1 text-danger">
                  <X size={15} /> {correctCount} / {pairs.length} correct
                </span>
              )}
            </span>
          )}
          <button
            onClick={() => setChecked(true)}
            disabled={!allPlaced}
            className="rounded-lg bg-text px-4 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-white disabled:opacity-30"
          >
            Check answers
          </button>
        </div>
      </div>
    </div>
  );
}

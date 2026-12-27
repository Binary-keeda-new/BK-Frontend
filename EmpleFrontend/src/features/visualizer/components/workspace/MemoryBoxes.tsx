"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Link2, Box as BoxIcon } from "lucide-react";
import type { MemoryBox } from "@/features/visualizer/lib/content-types";
import { cn } from "@/features/visualizer/lib/utils";

function Box({ box }: { box: MemoryBox }) {
  const prevValue = useRef(box.value);
  const [flashing, setFlashing] = useState(false);

  useEffect(() => {
    if (prevValue.current !== box.value) {
      prevValue.current = box.value;
      setFlashing(true);
      const id = setTimeout(() => setFlashing(false), 700);
      return () => clearTimeout(id);
    }
  }, [box.value]);

  const kindIcon =
    box.kind === "pointer" ? <ArrowRight size={11} /> : box.kind === "alias" ? <Link2 size={11} /> : <BoxIcon size={11} />;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="font-mono text-xs text-text-muted">{box.name}</span>
      <motion.div
        layout
        animate={{
          backgroundColor: flashing ? "color-mix(in srgb, var(--color-accent) 25%, var(--color-surface-2))" : "var(--color-surface-2)",
          borderColor: flashing ? "var(--color-accent)" : "var(--color-border-soft)",
        }}
        transition={{ duration: 0.7 }}
        className="flex h-14 w-20 items-center justify-center rounded-lg border-2 font-mono text-lg font-semibold text-text"
      >
        {box.value}
      </motion.div>
      {box.note && (
        <span className="flex items-center gap-1 text-center text-[11px] leading-tight text-text-dim">
          {kindIcon}
          {box.note}
        </span>
      )}
    </div>
  );
}

export function MemoryBoxes({ boxes }: { boxes: MemoryBox[] }) {
  const scopes = Array.from(new Set(boxes.map((b) => b.scope)));

  return (
    <div>
      <div className="mb-3 text-sm font-semibold text-text">Memory</div>
      {boxes.length === 0 ? (
        <p className="text-xs text-text-dim">no variables in scope yet</p>
      ) : (
        <div className="flex flex-wrap gap-4">
          {scopes.map((scope) => (
            <div
              key={scope}
              className="rounded-lg border border-dashed border-border-soft bg-bg px-4 py-3"
            >
              <div className={cn("mb-3 text-center font-mono text-[11px] text-text-dim")}>{scope}</div>
              <div className="flex gap-4">
                {boxes
                  .filter((b) => b.scope === scope)
                  .map((b) => (
                    <Box key={b.id} box={b} />
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

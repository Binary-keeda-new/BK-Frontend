"use client";

import { useEffect, useState } from "react";
import { Boxes } from "lucide-react";

/** Shown by Next.js as the Suspense fallback while a route segment's JS
 * chunk is being fetched and prepared (src/app/loading.tsx). The percentage
 * is a simulated approach-to-100 curve, not real byte progress — there is
 * no API call here to track — but it reads as genuine load feedback instead
 * of a static spinner, and never claims to finish before the page actually
 * swaps in (React unmounts this as soon as the real content is ready). */
export function LoadingScreen() {
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    const id = setInterval(() => {
      setProgress((p) => {
        if (p >= 92) return p;
        const step = Math.max(0.5, (92 - p) * 0.08);
        return Math.min(92, p + step);
      });
    }, 120);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex min-h-[60vh] flex-1 flex-col items-center justify-center gap-5 px-4">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-accent-red">
        <Boxes size={24} className="animate-pulse text-white" />
      </span>
      <div className="text-center">
        <p className="text-sm font-semibold text-text-primary">Setting up environment…</p>
        <p className="mt-1 text-xs text-text-muted">Loading the visualizer workspace</p>
      </div>
      <div className="h-1.5 w-56 overflow-hidden rounded-full bg-bg-surface">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand to-accent-red transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

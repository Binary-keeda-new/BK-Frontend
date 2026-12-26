"use client";

import { useEffect } from "react";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { NavigationProgress } from "@/components/layout/NavigationProgress";
import { ensureMonacoConfigured } from "@/lib/monacoSetup";

export default function VisualizerShell({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    ensureMonacoConfigured();
  }, []);

  return (
    <div className="viz-scope flex min-h-full flex-1 flex-col bg-bg-base text-text-primary">
      <NavigationProgress />
      <MotionProvider>
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </MotionProvider>
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { NavigationProgress } from "@/components/layout/NavigationProgress";
import { ensureMonacoConfigured } from "@/lib/monacoSetup";

export default function VisualizerLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    ensureMonacoConfigured();
  }, []);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-bg-base text-text-primary">
      <NavigationProgress />
      <MotionProvider>
        <Navbar />
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </MotionProvider>
    </div>
  );
}

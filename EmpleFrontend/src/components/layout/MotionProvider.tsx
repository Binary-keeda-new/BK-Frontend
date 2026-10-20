"use client";

import { MotionConfig } from "framer-motion";

/** Honors the user's OS-level "reduce motion" preference across every
 * framer-motion animation in the app (the CSS prefers-reduced-motion rule
 * in globals.css only covers plain CSS transitions/animations, not
 * framer-motion's JS-driven ones). */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

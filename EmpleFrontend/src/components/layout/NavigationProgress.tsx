"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/** A thin top-of-page progress bar that appears the instant any internal
 * link is clicked, regardless of whether Next.js's Suspense-based
 * loading.tsx fires (it often won't for already-prefetched routes, which
 * is most of this app's nav). Completion is detected by watching the
 * route's pathname actually change, not a timer — so it never lies about
 * whether the destination page is ready. */
export function NavigationProgress() {
  const pathname = usePathname();
  const prevPathname = useRef(pathname);
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const growTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement)?.closest?.("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;

      if (growTimer.current) clearInterval(growTimer.current);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      setVisible(true);
      setProgress(15);
      growTimer.current = setInterval(() => {
        setProgress((p) => (p >= 88 ? p : p + Math.max(0.5, (88 - p) * 0.1)));
      }, 150);
    }

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  useEffect(() => {
    if (prevPathname.current === pathname) return;
    prevPathname.current = pathname;
    if (growTimer.current) clearInterval(growTimer.current);
    setProgress(100);
    hideTimer.current = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 200);
  }, [pathname]);

  useEffect(
    () => () => {
      if (growTimer.current) clearInterval(growTimer.current);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    },
    []
  );

  if (!visible) return null;

  return (
    <div className="fixed left-0 top-0 z-[100] h-[3px] w-full bg-transparent" role="status" aria-label="Loading page">
      <div
        className="h-full bg-gradient-to-r from-brand to-accent-red shadow-[0_0_8px_rgba(244,88,31,0.6)] transition-[width] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

"use client";

import Link from "next/link";

export function BackButton({ href = "/user/visualizer" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="focus-ring shrink-0 rounded-lg border border-accent-orange px-3 py-1.5 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-surface hover:text-text-primary"
    >
      Back
    </Link>
  );
}

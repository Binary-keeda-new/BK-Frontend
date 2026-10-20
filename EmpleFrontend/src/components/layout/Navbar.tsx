"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const NAV_LINKS = [
  { href: "/user/visualizer", label: "Overview" },
  { href: "/user/visualizer/basics", label: "Basics" },
  { href: "/user/visualizer/data-structures", label: "Data Structures" },
  { href: "/user/visualizer/algorithms", label: "Algorithms" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-bg-base/95 backdrop-blur px-4 py-2 sm:px-6">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Link
          href="/user/visualizer"
          className="focus-ring flex items-center gap-2 font-bold text-sm text-text-primary hover:text-brand transition-colors"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand/20 text-brand">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3"/>
              <circle cx="6" cy="12" r="3"/>
              <circle cx="18" cy="19" r="3"/>
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
            </svg>
          </span>
          <span className="font-semibold tracking-wide">DSA Visualizer</span>
        </Link>

        <div className="ml-auto flex flex-wrap items-center gap-1 sm:gap-2">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={clsx(
                  "focus-ring whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-bg-surface-raised text-brand"
                    : "text-text-secondary hover:bg-bg-surface hover:text-text-primary"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}

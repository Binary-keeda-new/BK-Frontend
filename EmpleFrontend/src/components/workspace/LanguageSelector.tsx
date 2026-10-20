"use client";

import clsx from "clsx";
import { LANGUAGES, type Language } from "@/lib/engine/types";

interface LanguageSelectorProps {
  value: Language;
  onChange: (lang: Language) => void;
}

export function LanguageSelector({ value, onChange }: LanguageSelectorProps) {
  return (
    <div
      role="tablist"
      aria-label="Programming language"
      className="flex gap-1 rounded-lg border border-border-subtle bg-bg-panel p-1"
    >
      {LANGUAGES.map((lang) => (
        <button
          key={lang.id}
          role="tab"
          aria-selected={value === lang.id}
          type="button"
          onClick={() => onChange(lang.id)}
          className={clsx(
            "focus-ring rounded-md px-3 py-1.5 text-sm font-semibold transition-colors",
            value === lang.id
              ? "bg-gradient-to-r from-brand to-accent-red text-white"
              : "text-text-secondary hover:bg-bg-surface-raised hover:text-text-primary"
          )}
        >
          {lang.label}
        </button>
      ))}
    </div>
  );
}

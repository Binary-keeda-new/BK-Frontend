"use client";

import { ChevronDown } from "lucide-react";
import { LANGUAGES, type Language } from "@/features/visualizer/lib/topics";

export function LanguageSelect({
  value,
  onChange,
}: {
  value: Language;
  onChange: (value: Language) => void;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Language)}
        className="appearance-none rounded-lg border border-border bg-surface-2 py-2 pl-3 pr-9 text-sm font-medium text-text outline-none transition-colors hover:border-border-soft focus:border-accent"
      >
        {LANGUAGES.map((l) => (
          <option key={l.id} value={l.id} className="bg-surface-2 text-text">
            {l.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-dim"
      />
    </div>
  );
}

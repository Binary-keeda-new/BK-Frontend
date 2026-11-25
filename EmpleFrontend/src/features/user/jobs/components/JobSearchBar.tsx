import React from 'react';
import { HiOutlineMagnifyingGlass } from 'react-icons/hi2';

interface JobSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export default function JobSearchBar({
  value,
  onChange,
  placeholder = 'Search jobs...',
  className = '',
}: JobSearchBarProps) {
  return (
    <div className={`relative w-full ${className}`}>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="
          w-full
          bg-[var(--surface,#161820)]
          border
          border-[var(--border,rgba(255,255,255,0.08))]
          rounded-xl
          px-4
          py-2.5
          pr-11
          text-sm
          text-[var(--text,#f0f0f4)]
          placeholder:text-[var(--muted2,#6e7180)]
          outline-none
          focus:border-blue-500
          transition-colors
        "
      />

      <HiOutlineMagnifyingGlass
        className="
          absolute
          right-3.5
          top-1/2
          -translate-y-1/2
          text-[var(--muted2,#6e7180)]
          text-lg
          pointer-events-none
        "
      />
    </div>
  );
}

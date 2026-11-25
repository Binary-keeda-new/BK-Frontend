"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { AlertTriangle, X } from "lucide-react";

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-text-secondary">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-text-muted">{hint}</span>}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={clsx(
        "focus-ring w-full rounded-lg border border-border-subtle bg-bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted",
        props.className
      )}
    />
  );
}

export function PrimaryButton({
  children,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      type={rest.type ?? "button"}
      className={clsx(
        "focus-ring rounded-lg bg-gradient-to-r from-brand to-accent-red px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40",
        className
      )}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      type={rest.type ?? "button"}
      className={clsx(
        "focus-ring rounded-lg border border-border-subtle bg-bg-surface px-4 py-2 text-sm font-semibold text-text-secondary transition-colors hover:bg-bg-surface-raised hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40",
        className
      )}
    >
      {children}
    </button>
  );
}

const ERROR_POPUP_AUTO_DISMISS_MS = 6000;

/** Renders every topic's validation/runtime error as a dismissible popup
 * fixed to the viewport (via a portal) instead of an inline banner, so it's
 * visible even when the controls panel isn't the active tab/column. */
export function ErrorBanner({ message }: { message: string | null }) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!message) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), ERROR_POPUP_AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [message]);

  if (!mounted || !message || !visible) return null;

  return createPortal(
    <div
      role="alert"
      className="toast-in fixed top-4 right-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] items-start gap-2 rounded-xl border border-accent-red/40 bg-bg-surface-raised px-4 py-3 text-sm text-text-primary shadow-2xl"
    >
      <AlertTriangle size={16} className="mt-0.5 shrink-0 text-accent-red" />
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss"
        className="focus-ring shrink-0 rounded text-text-muted transition-colors hover:text-text-primary"
      >
        <X size={14} />
      </button>
    </div>,
    document.body
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-sm font-bold text-text-primary">{children}</h3>;
}

export function OperationTabs<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="tablist">
      {options.map((opt) => (
        <button
          key={opt.id}
          role="tab"
          aria-selected={value === opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={clsx(
            "focus-ring rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
            value === opt.id
              ? "bg-brand text-white"
              : "bg-bg-surface text-text-secondary hover:bg-bg-surface-raised"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

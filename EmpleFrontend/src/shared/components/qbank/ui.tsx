'use client'

import Link from 'next/link'
import { useEffect, useRef, type ReactNode } from 'react'
import { ChevronRight, X } from 'lucide-react'
import type { Pagination as PageInfo } from '@/shared/types/qbank'

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)]'
const buttonBase = `inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`

export const styles = {
  primary: `${buttonBase} bg-[var(--orange)] text-white hover:bg-[var(--orange-hover)]`,
  secondary: `${buttonBase} border border-[var(--border)] bg-[var(--surface2)] text-[var(--text)] hover:border-[var(--orange)]`,
  danger: `${buttonBase} border border-red-500/40 text-red-400 hover:bg-red-500/10`,
  icon: `inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted2)] transition hover:border-[var(--orange)] hover:text-[var(--orange)] disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`,
  input: `w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-2.5 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted2)] focus:border-[var(--orange)] disabled:opacity-60`,
  card: 'rounded-2xl border border-[var(--border)] bg-[var(--surface)]',
  label: 'mb-1.5 block text-xs font-semibold text-[var(--muted2)]',
  link: `text-sm font-semibold text-[var(--orange)] hover:underline ${focusRing}`,
}

export const headingFont = { fontFamily: 'var(--font-syne, sans-serif)' }

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="break-words text-2xl font-extrabold text-[var(--text)]" style={headingFont}>
          {title}
        </h1>
        {description ? <p className="mt-1 text-sm text-[var(--muted2)]">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  )
}

export type BreadcrumbItem = { label: string; href?: string; onClick?: () => void }

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted2)]">
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li key={`${index}-${item.label}`} className="flex min-w-0 items-center gap-1.5">
              {last || (!item.href && !item.onClick) ? (
                <span aria-current={last ? 'page' : undefined} className="break-words font-semibold text-[var(--text)]">
                  {item.label}
                </span>
              ) : item.href ? (
                <Link href={item.href} className={`break-words hover:text-[var(--orange)] ${focusRing}`}>
                  {item.label}
                </Link>
              ) : (
                <button type="button" onClick={item.onClick} className={`hover:text-[var(--orange)] ${focusRing}`}>
                  {item.label}
                </button>
              )}
              {!last ? <ChevronRight aria-hidden className="h-3.5 w-3.5 shrink-0" /> : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-16">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-[var(--orange)] border-t-transparent" />
      <span className="text-sm text-[var(--muted2)]">{label}</span>
    </div>
  )
}

export function ErrorNotice({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-red-400">{message}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className={styles.secondary}>
          Try again
        </button>
      ) : null}
    </div>
  )
}

type Tone = 'neutral' | 'orange' | 'green' | 'red' | 'blue' | 'amber'
const tones: Record<Tone, string> = {
  neutral: 'border-[var(--border)] text-[var(--muted2)]',
  orange: 'border-[var(--orange)]/40 bg-[var(--orange-dim)] text-[var(--orange)]',
  green: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
  red: 'border-red-500/40 bg-red-500/10 text-red-400',
  blue: 'border-blue-500/40 bg-blue-500/10 text-blue-400',
  amber: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
}

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold first-letter:uppercase ${tones[tone]}`}>
      {children}
    </span>
  )
}

export function Pager({ info, onChange, disabled }: { info: PageInfo | undefined; onChange: (page: number) => void; disabled?: boolean }) {
  if (!info || info.totalPages <= 1) return null
  return (
    <nav aria-label="Pagination" className="mt-5 flex flex-wrap items-center justify-between gap-3">
      <span className="text-xs text-[var(--muted2)]">
        Page {info.page} of {info.totalPages} · {info.total} total
      </span>
      <div className="flex gap-2">
        <button type="button" className={styles.secondary} disabled={disabled || info.page <= 1} onClick={() => onChange(info.page - 1)}>
          Previous
        </button>
        <button type="button" className={styles.secondary} disabled={disabled || info.page >= info.totalPages} onClick={() => onChange(info.page + 1)}>
          Next
        </button>
      </div>
    </nav>
  )
}

/** Modal built on the native dialog element: focus trapping and Escape included. */
export function Modal({ title, onClose, children, footer, wide }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className={`m-auto max-h-[88vh] w-[calc(100%-2rem)] flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-0 text-[var(--text)] shadow-2xl backdrop:bg-black/70 open:flex ${wide ? 'max-w-3xl' : 'max-w-md'}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
        <h2 className="text-lg font-bold">{title}</h2>
        <button type="button" onClick={onClose} className={styles.icon} aria-label="Close">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
      {footer ? <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--border)] px-5 py-4">{footer}</div> : null}
    </dialog>
  )
}

export function ConfirmDialog({ title, message, confirmLabel, danger, busy, onConfirm, onClose }: { title: string; message: ReactNode; confirmLabel: string; danger?: boolean; busy?: boolean; onConfirm: () => void; onClose: () => void }) {
  return (
    <Modal
      title={title}
      onClose={() => !busy && onClose()}
      footer={
        <>
          <button type="button" className={styles.secondary} onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className={danger ? styles.danger : styles.primary} onClick={onConfirm} disabled={busy}>
            {busy ? 'Working…' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="text-sm leading-6 text-[var(--muted2)]">{message}</div>
    </Modal>
  )
}

import { Badge, styles } from '@/shared/components/qbank/ui'
import type { ImportJob, ImportReportItem } from '@/shared/types/qbank'

function Report({ title, items, total, open }: { title: string; items?: ImportReportItem[]; total: number; open?: boolean }) {
  if (!items?.length) return null
  return (
    <details open={open} className="mt-3">
      <summary className="cursor-pointer text-sm font-bold">
        {title} ({total})
      </summary>
      <ul className="mt-2 flex max-h-96 flex-col gap-2 overflow-y-auto">
        {items.map((item) => (
          <li key={item.number} className="rounded-xl bg-[var(--surface2)] p-3 text-xs">
            <p className="break-words font-semibold">
              Question {item.number} (paragraph {item.paragraph}): {item.excerpt}
            </p>
            {item.source ? (
              <p className="mt-1 break-words text-[var(--muted2)]">
                {[item.source.metadata?.category, item.source.metadata?.topic, item.source.metadata?.exam, item.source.metadata?.year].filter(Boolean).join(' / ')}
                {item.source.answer ? ` · Answer: ${item.source.answer}` : ''}
              </p>
            ) : null}
            <ul className="mt-1 list-disc pl-5 text-[var(--muted2)]">
              {item.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      {total > items.length ? <p className="mt-1 text-xs text-[var(--muted2)]">Showing the first {items.length}.</p> : null}
    </details>
  )
}

const STATUS = {
  queued: ['Waiting', 'amber'],
  processing: ['Importing', 'amber'],
  completed: ['Completed', 'green'],
  failed: ['Failed', 'red'],
} as const

/** Progress while an import runs, and its summary afterwards. */
export default function ImportSummary({ job }: { job: ImportJob }) {
  const [label, tone] = STATUS[job.status]
  const running = job.status === 'queued' || job.status === 'processing'
  const percent = job.total ? Math.round((job.processed / job.total) * 100) : 0
  // Valid questions are published as soon as the import finishes, so accepted means published.
  const counts = [
    ['Questions found', job.total],
    ['Published', job.accepted],
    ['Duplicates skipped', job.duplicates],
    ['Rejected', job.rejected],
  ] as const

  return (
    <section className={`${styles.card} p-4`} aria-label="Import summary">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <p className="break-all text-sm font-bold">{job.fileName}</p>
        <Badge tone={tone}>{label}</Badge>
      </div>

      {running ? (
        <div className="mb-3" role="status">
          <div className="h-2 overflow-hidden rounded-full bg-[var(--surface2)]">
            <div className="h-full bg-[var(--orange)] transition-all" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-[var(--muted2)]">
            {job.total ? `${job.processed} of ${job.total} questions processed` : 'Reading the document…'}
          </p>
        </div>
      ) : null}

      {job.error ? (
        <p role="alert" className="mb-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {job.error}
        </p>
      ) : null}

      {job.status === 'completed' ? (
        <p role="status" className="mb-3 text-sm text-[var(--muted2)]">
          {job.reviewStatus === 'review'
            ? 'This import was left unpublished by an earlier version. Use Publish or Discard below.'
            : `${job.accepted} question${job.accepted === 1 ? ' is' : 's are'} published and visible to students.${job.rejected ? ' Rejected questions were not saved; correct them in the document and upload it again.' : ''}`}
        </p>
      ) : null}

      <dl className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
        {counts.map(([name, value]) => (
          <div key={name} className="rounded-xl bg-[var(--surface2)] p-3">
            <dt className="text-[11px] text-[var(--muted2)]">{name}</dt>
            <dd className="text-xl font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>

      {job.status === 'completed' && job.images ? (
        <p className="mt-2 text-xs text-[var(--muted2)]">{job.images} picture{job.images === 1 ? '' : 's'} stored.</p>
      ) : null}

      {job.fileWarnings.length ? (
        <ul className="mt-3 list-disc pl-5 text-xs text-amber-400">
          {job.fileWarnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      ) : null}

      <Report title="Rejected" items={job.rejectedItems} total={job.rejected} open />
      <Report title="Duplicates skipped" items={job.duplicateItems} total={job.duplicates} />
      <Report title="Accepted with notes" items={job.warningItems} total={job.warningItems?.length ?? 0} />
    </section>
  )
}

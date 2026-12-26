// Pure save/unsave decision logic, kept free of React so it can be unit tested.
// The saved set only changes AFTER the server confirms, so a failed request can never leave the UI wrong.

export type ToggleOutcome =
  | { kind: 'login-required' }
  | { kind: 'ignored' }                       // a request for this job is already in flight (or no id)
  | { kind: 'done'; ids: string[]; saved: boolean };

export async function toggleSavedJob(args: {
  jobId: string;
  ids: string[];
  pending: ReadonlySet<string>;
  isAuthenticated: boolean;
  save: (id: string) => Promise<void>;
  unsave: (id: string) => Promise<void>;
}): Promise<ToggleOutcome> {
  const { jobId, ids, pending, isAuthenticated, save, unsave } = args;
  if (!jobId) return { kind: 'ignored' };
  if (!isAuthenticated) return { kind: 'login-required' };
  if (pending.has(jobId)) return { kind: 'ignored' };
  if (ids.includes(jobId)) {
    await unsave(jobId);
    return { kind: 'done', ids: ids.filter((i) => i !== jobId), saved: false };
  }
  await save(jobId);
  return { kind: 'done', ids: ids.includes(jobId) ? ids : [...ids, jobId], saved: true };
}

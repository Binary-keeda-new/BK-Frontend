// Before saved jobs were stored on the server, hearts were kept per BROWSER in localStorage. That data carries no
// account information, so it must never be attributed to whichever account happens to log in. It is only imported
// when the signed-in user explicitly confirms, and anything that fails to import is kept, not discarded.

export const LEGACY_SAVED_KEY = 'emple_saved_job_ids';

const OBJECT_ID = /^[a-f0-9]{24}$/i;

export function parseLegacyIds(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed.filter((v): v is string => typeof v === 'string' && OBJECT_ID.test(v))));
  } catch {
    return [];
  }
}

export type LegacyImportResult = {
  imported: string[];   // now saved on the account
  rejected: string[];   // job deleted/closed (404/409): nothing to import, safe to drop
  failed: string[];     // network/auth/server errors: must be kept for a retry
};

export async function importLegacyIds(ids: string[], save: (id: string) => Promise<void>): Promise<LegacyImportResult> {
  const result: LegacyImportResult = { imported: [], rejected: [], failed: [] };
  for (const id of Array.from(new Set(ids))) {   // sequential + deduplicated; the server upsert is idempotent anyway
    try {
      await save(id);
      result.imported.push(id);
    } catch (e) {
      const status = (e as { status?: number })?.status;
      if (status === 404 || status === 409) result.rejected.push(id);
      else result.failed.push(id);
    }
  }
  return result;
}

// What to keep in localStorage after an import attempt.
export function remainingLegacyIds(result: LegacyImportResult): string[] {
  return result.failed;
}

// Guards against a slow response for a previous account/session overwriting the current account's state.
export function createRequestGuard() {
  let generation = 0;
  return {
    next: () => ++generation,
    invalidate: () => { generation++; },
    isCurrent: (g: number) => g === generation,
  };
}

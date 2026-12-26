'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchSavedJobs, saveJobRequest, unsaveJobRequest } from '../services/savedJobs.service';
import { toggleSavedJob } from '../utils/savedJobsToggle';
import { LEGACY_SAVED_KEY, createRequestGuard, importLegacyIds, parseLegacyIds, remainingLegacyIds } from '../utils/legacySavedJobs';

// Server-backed saved jobs, scoped to the signed-in account. `accountKey` identifies the account (null when signed out);
// when it changes, the previous account's state is cleared immediately and any in-flight response for it is ignored.
export function useSavedJobs(isAuthenticated: boolean, accountKey: string | null, onLoginRequired: () => void) {
  const [ids, setIds] = useState<string[]>([]);
  const [pending, setPending] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [legacyIds, setLegacyIds] = useState<string[]>([]);
  const [legacyMessage, setLegacyMessage] = useState<string | null>(null);
  const pendingRef = useRef<Set<string>>(new Set());
  const guard = useRef(createRequestGuard()).current;
  const scope = isAuthenticated ? accountKey : null;

  const reload = useCallback(async () => {
    if (!scope) { guard.invalidate(); setIds([]); return; }
    const g = guard.next();
    try {
      const { ids: serverIds } = await fetchSavedJobs();
      if (guard.isCurrent(g)) setIds(serverIds);
    } catch (e) {
      console.error('Failed to load saved jobs', e);
    }
  }, [scope, guard]);

  // Account switch / login / logout: drop the previous account's state first, then load the new account's.
  useEffect(() => {
    guard.invalidate();
    setIds([]);
    setPending(new Set());
    pendingRef.current = new Set();
    setError(null);
    setLegacyMessage(null);
    if (!scope) { setLegacyIds([]); return; }
    setLegacyIds(parseLegacyIds(typeof window !== 'undefined' ? localStorage.getItem(LEGACY_SAVED_KEY) : null));
    reload();
  }, [scope, reload, guard]);

  const toggle = useCallback(async (jobId: string) => {
    setError(null);
    const mine = guard.next(); // supersedes any in-flight list load that could overwrite this result
    try {
      const outcome = await toggleSavedJob({
        jobId, ids, pending: pendingRef.current, isAuthenticated: !!scope,
        save: async (id) => { pendingRef.current.add(id); setPending(new Set(pendingRef.current)); await saveJobRequest(id); },
        unsave: async (id) => { pendingRef.current.add(id); setPending(new Set(pendingRef.current)); await unsaveJobRequest(id); },
      });
      if (outcome.kind === 'login-required') onLoginRequired();
      else if (outcome.kind === 'done' && guard.isCurrent(mine)) setIds(outcome.ids);
      else if (outcome.kind === 'done') reload();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Could not update saved jobs. Please try again.');
      reload(); // resync with the server so the UI never shows a wrong saved state
    } finally {
      pendingRef.current.delete(jobId);
      setPending(new Set(pendingRef.current));
    }
  }, [ids, scope, onLoginRequired, reload, guard]);

  // Explicit, user-confirmed import of this browser's pre-account hearts. Failed items stay in localStorage.
  const importLegacy = useCallback(async () => {
    if (!scope || !legacyIds.length) return;
    const result = await importLegacyIds(legacyIds, saveJobRequest);
    const remaining = remainingLegacyIds(result);
    try {
      if (remaining.length) localStorage.setItem(LEGACY_SAVED_KEY, JSON.stringify(remaining));
      else localStorage.removeItem(LEGACY_SAVED_KEY);
    } catch { /* storage unavailable */ }
    setLegacyIds(remaining);
    setLegacyMessage(
      remaining.length
        ? `Added ${result.imported.length} job(s). ${remaining.length} could not be added right now and were kept so you can try again.`
        : result.imported.length
          ? `Added ${result.imported.length} job(s) to your saved jobs.${result.rejected.length ? ` ${result.rejected.length} no longer available.` : ''}`
          : 'None of those jobs are available any more.'
    );
    await reload();
  }, [scope, legacyIds, reload]);

  const dismissLegacy = useCallback(() => {
    try { localStorage.removeItem(LEGACY_SAVED_KEY); } catch { /* ignore */ }
    setLegacyIds([]);
  }, []);

  return useMemo(() => ({
    ids, pending, error, clearError: () => setError(null), toggle, reload,
    legacyCount: legacyIds.length, legacyMessage, clearLegacyMessage: () => setLegacyMessage(null), importLegacy, dismissLegacy,
  }), [ids, pending, error, toggle, reload, legacyIds, legacyMessage, importLegacy, dismissLegacy]);
}

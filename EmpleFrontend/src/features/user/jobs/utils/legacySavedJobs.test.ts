import { describe, it, expect, vi } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { parseLegacyIds, importLegacyIds, remainingLegacyIds, createRequestGuard, LEGACY_SAVED_KEY } from './legacySavedJobs'

const id = (n: number) => n.toString(16).padStart(24, '0')

describe('parseLegacyIds', () => {
  it('keeps only valid, de-duplicated ids and survives garbage', () => {
    expect(parseLegacyIds(JSON.stringify([id(1), id(1), 'nope', 5, null, id(2)]))).toEqual([id(1), id(2)])
    expect(parseLegacyIds('not json')).toEqual([])
    expect(parseLegacyIds('{"a":1}')).toEqual([])
    expect(parseLegacyIds(null)).toEqual([])
  })
})

describe('importLegacyIds', () => {
  it('imports each id once, sequentially, even if the list has duplicates', async () => {
    const save = vi.fn(async () => {})
    const r = await importLegacyIds([id(1), id(1), id(2)], save)
    expect(save).toHaveBeenCalledTimes(2); expect(r.imported).toEqual([id(1), id(2)])
    expect(remainingLegacyIds(r)).toEqual([])
  })
  it('deleted/closed jobs (404/409) are dropped, but transient failures are KEPT for retry', async () => {
    const err = (status: number) => Object.assign(new Error('x'), { status })
    const save = vi.fn(async (i: string) => {
      if (i === id(1)) throw err(404)
      if (i === id(2)) throw err(409)
      if (i === id(3)) throw err(500)
      if (i === id(4)) throw new Error('network down')
      if (i === id(5)) throw err(401)
    })
    const r = await importLegacyIds([id(1), id(2), id(3), id(4), id(5), id(6)], save)
    expect(r.rejected).toEqual([id(1), id(2)]); expect(r.imported).toEqual([id(6)])
    expect(remainingLegacyIds(r)).toEqual([id(3), id(4), id(5)]) // nothing silently discarded
  })
})

describe('createRequestGuard (account switching)', () => {
  it('a response started for the previous account is stale after the account changes', () => {
    const g = createRequestGuard()
    const accountA = g.next()
    g.invalidate() // account switched / logged out
    const accountB = g.next()
    expect(g.isCurrent(accountA)).toBe(false); expect(g.isCurrent(accountB)).toBe(true)
  })
})

describe('wiring guards (source level; no React rendering library installed)', () => {
  const read = (...p: string[]) => fs.readFileSync(path.join(__dirname, ...p), 'utf8')
  it('legacy data is never auto-imported: the hook only reads it for the banner and imports on explicit request', () => {
    const hook = read('../hooks/useSavedJobs.ts')
    const effect = hook.slice(hook.indexOf('// Account switch'), hook.indexOf('const toggle'))
    expect(effect).not.toMatch(/saveJobRequest|importLegacyIds/)
    expect(hook).toMatch(/const importLegacy = useCallback/)
  })
  it('account change resets saved state before loading', () => {
    const hook = read('../hooks/useSavedJobs.ts')
    expect(hook).toMatch(/guard\.invalidate\(\);\s*setIds\(\[\]\);/)
    expect(hook).toMatch(/\[scope, reload, guard\]/)
  })
  it('the board shows the consent prompt and keys saved state by account', () => {
    const board = read('../components/JobBoard.tsx')
    expect(board).toMatch(/useSavedJobs\(isAuthenticated, accountKey,/)
    expect(board).toMatch(/Add to my account/)
  })
  it('Apply is disabled for closed jobs in the card, details page and government table; links/new tab unchanged', () => {
    const board = read('../components/JobBoard.tsx'), det = read('../components/JobDetails.tsx'), gov = read('../components/GovernmentJobTable.tsx')
    expect(board).toMatch(/disabled=\{isExpired\}/); expect(det).toMatch(/disabled=\{isExpired\}/)
    expect(gov).toMatch(/disabled=\{getDeadlineStatus\(deadlineRaw\)\.isExpired\}/)
    expect(board).toMatch(/window\.open\(link, '_blank'\)/)
    expect(board).not.toMatch(/Apply Now\s*→/); expect(det).not.toMatch(/Apply Now[^\n]*(→|ExternalLink)/)
  })
  it('legacy key is the same one the old board used', () => { expect(LEGACY_SAVED_KEY).toBe('emple_saved_job_ids') })
})

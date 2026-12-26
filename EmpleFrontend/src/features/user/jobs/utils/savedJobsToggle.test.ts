import { describe, it, expect, vi, afterEach } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { toggleSavedJob } from './savedJobsToggle'

const base = () => ({ ids: [] as string[], pending: new Set<string>(), isAuthenticated: true, save: vi.fn(async () => {}), unsave: vi.fn(async () => {}) })

describe('toggleSavedJob', () => {
  it('saves an unsaved job after the server confirms', async () => {
    const a = base()
    const r = await toggleSavedJob({ jobId: 'j1', ...a })
    expect(a.save).toHaveBeenCalledWith('j1'); expect(r).toEqual({ kind: 'done', ids: ['j1'], saved: true })
  })
  it('unsaves a saved job', async () => {
    const a = { ...base(), ids: ['j1', 'j2'] }
    const r = await toggleSavedJob({ jobId: 'j1', ...a })
    expect(a.unsave).toHaveBeenCalledWith('j1'); expect(r).toEqual({ kind: 'done', ids: ['j2'], saved: false })
  })
  it('never duplicates an id', async () => {
    const a = { ...base(), ids: ['j1'] }
    const r = await toggleSavedJob({ jobId: 'j2', ...a })
    expect(r.kind === 'done' && r.ids).toEqual(['j1', 'j2'])
  })
  it('logged-out users get the login gate and no request is made', async () => {
    const a = { ...base(), isAuthenticated: false }
    expect(await toggleSavedJob({ jobId: 'j1', ...a })).toEqual({ kind: 'login-required' })
    expect(a.save).not.toHaveBeenCalled()
  })
  it('a second click while a request is in flight is ignored (no duplicate requests)', async () => {
    const a = { ...base(), pending: new Set(['j1']) }
    expect(await toggleSavedJob({ jobId: 'j1', ...a })).toEqual({ kind: 'ignored' })
    expect(a.save).not.toHaveBeenCalled()
  })
  it('a failed request throws and returns no new state, so the saved set is left unchanged', async () => {
    const a = { ...base(), save: vi.fn(async () => { throw new Error('This job has closed and can no longer be saved.') }) }
    await expect(toggleSavedJob({ jobId: 'j1', ...a })).rejects.toThrow(/closed/)
  })
  it('ignores a missing id', async () => {
    expect(await toggleSavedJob({ jobId: '', ...base() })).toEqual({ kind: 'ignored' })
  })
})

describe('saved jobs service', () => {
  afterEach(() => vi.restoreAllMocks())
  it('uses the authenticated saved-jobs endpoints', async () => {
    const calls: { url: string; method?: string }[] = []
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url: String(url), method: init?.method })
      return new Response(JSON.stringify({ success: true, data: [{ _id: 'j1' }], ids: ['j1'] }), { status: 200, headers: { 'content-type': 'application/json' } })
    }))
    const svc = await import('../services/savedJobs.service')
    expect((await svc.fetchSavedJobs()).ids).toEqual(['j1'])
    await svc.saveJobRequest('j1'); await svc.unsaveJobRequest('j1')
    expect(calls.map((c) => `${c.method ?? 'GET'} ${c.url.replace(/^https?:\/\/[^/]+/, '')}`)).toEqual([
      'GET /api/v1/saved-jobs', 'PUT /api/v1/saved-jobs/j1', 'DELETE /api/v1/saved-jobs/j1',
    ])
    vi.unstubAllGlobals()
  })
})

describe('Jobs UI regressions (source guards; no React rendering library is installed)', () => {
  const read = (f: string) => fs.readFileSync(path.join(__dirname, '../components', f), 'utf8')
  it('Apply Now has no arrow and Apply keeps its handler, new tab and login gate', () => {
    const board = read('JobBoard.tsx')
    expect(board).not.toMatch(/Apply Now\s*→/)
    expect(board).toMatch(/if \(!isExpired\) onApply\(job\.applyLink\)/)
    expect(board).toMatch(/window\.open\(link, '_blank'\)/)
    expect(board).toMatch(/if \(!isAuthenticated\) \{\s*setShowLoginModal\(true\)/)
    const gov = read('GovernmentJobTable.tsx')
    expect(gov).toMatch(/<span>Apply<\/span>\s*\n?\s*\)?\}?/)
    expect(gov).not.toMatch(/<span>Apply<\/span>\s*<ExternalLink/)
    expect(gov).toMatch(/isExpired\) onApply\(job\.applyLink\)/)
  })
  it('saved jobs are no longer stored in localStorage by the board', () => {
    expect(read('JobBoard.tsx')).not.toMatch(/localStorage\.setItem\('emple_saved_job_ids'/)
  })
})

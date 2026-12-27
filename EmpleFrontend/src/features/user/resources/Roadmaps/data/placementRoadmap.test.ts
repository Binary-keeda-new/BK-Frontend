import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { placementRoadmap } from './PlacementRoadmap'

type Day = { day: number; dayOfWeek: string; targets: { category: string; topic?: string }[]; resources: unknown[] }
const days = placementRoadmap.days as Day[]
const ui = readFileSync(join(process.cwd(), 'src/features/user/resources/Roadmaps/Components/RoadmapDetail.tsx'), 'utf8')

describe('Placement Roadmap data', () => {
  it('keeps all 293 days, numbered 1..293, with their resources', () => {
    expect(days).toHaveLength(293)
    expect(days.map((d) => d.day)).toEqual(Array.from({ length: 293 }, (_, i) => i + 1))
    expect(days.reduce((n, d) => n + d.resources.length, 0)).toBe(353)
  })
  it('has no Rest/Revision anywhere, and every day has a category', () => {
    expect(JSON.stringify(days)).not.toMatch(/rest/i)
    for (const d of days) {
      expect(d.targets.length).toBeGreaterThan(0)
      for (const t of d.targets) expect(t.category.trim()).not.toBe('')
    }
  })
  it('continues the preceding category through former rest days', () => {
    const cat = (n: number) => days[n - 1].targets.map((t) => t.category).join('+')
    expect(cat(1)).toBe('Aptitude')
    for (const n of [2, 14, 27]) expect(cat(n)).toBe('Aptitude')
    expect(cat(28)).toBe('Core Subjects')
    expect(cat(29)).toBe('Core Subjects')
    expect(cat(58)).toBe('Tools')
    expect(cat(71)).toBe('Programming Language')
  })
  it('uses one spelling per category', () => {
    const names = new Set(days.flatMap((d) => d.targets.map((t) => t.category)))
    expect([...names].sort()).toEqual(['Aptitude', 'Core Subjects', 'DSA', 'Full Stack', 'Programming Language', 'Revision', 'Tools'])
  })
  it('keeps the real learning text', () => {
    expect(days[27].targets[0].topic).toBe('DBMS for placements')
    expect(days[0].targets[0].topic).toBe('Complete playlist of Career Ride YouTube channel and make notes')
  })
})

describe('Placement Roadmap table', () => {
  it('has no Target or Topic column and no Rest/Revision label', () => {
    expect(ui).not.toMatch(/Target \/ Topic|Rest\/Revision/)
    expect(ui).toContain('Learning Content')
    expect(ui).not.toMatch(/<th[^>]*>\s*(Target|Topic)/)
  })
  it('offers every category used by the data in the category filter', () => {
    // The filter options are the keys of categoryColors.
    const colours = ui.slice(ui.indexOf('const categoryColors'), ui.indexOf('};', ui.indexOf('const categoryColors')))
    for (const name of new Set(days.flatMap((d) => d.targets.map((t) => t.category)))) {
      expect(colours).toContain(`"${name}":`)
    }
  })
})

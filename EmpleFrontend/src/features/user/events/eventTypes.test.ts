import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

// The backend only supports hackathon / techfest / our-hackathon. Accessories is a separate category.
const SRC = path.join(__dirname, '../../..')
const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(d, e.name)
  return e.isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(e.name) && !/\.test\.ts$/.test(e.name) ? [p] : []
})
const files = [...walk(path.join(SRC, 'features/admin/Events')), ...walk(path.join(SRC, 'features/user/events')), ...walk(path.join(SRC, 'app/(admin)/events')), ...walk(path.join(SRC, 'app/user/events'))]

describe('event types', () => {
  it('no unsupported research-conference event type remains in event code or routes', () => {
    const hits = files.filter((f) => /research-conference/i.test(fs.readFileSync(f, 'utf8')))
    expect(hits).toEqual([])
  })
  it('accessories is never an event type', () => {
    for (const f of files.filter((f) => /types[\\/]index\.ts$/.test(f))) {
      const m = fs.readFileSync(f, 'utf8').match(/export type EventType = ([^\n]+)/)
      expect(m?.[1].trim()).toBe("'hackathon' | 'techfest' | 'our-hackathon'")
    }
  })
  it('user API sends event type as ?type= and never as ?category=', () => {
    const api = fs.readFileSync(path.join(SRC, 'features/user/events/api/events.api.ts'), 'utf8')
    expect(api).toMatch(/events\?type=/)
    expect(api).not.toMatch(/events\?category=\$\{type\}/)
  })
})

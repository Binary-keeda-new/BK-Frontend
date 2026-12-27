import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import redirects from '../../../visualizer-redirects.json'
import { dataStructureSections } from './lib/ds-topics'
import { programmingBasicsTopics } from './lib/topics'

const pages = join(__dirname, '../../app/user/visualizer')

/** Every address the new Visualizer serves, relative to /user/visualizer. */
const served = new Set([
  '', 'algorithms', 'oop', 'programming-basics', 'data-structures',
  ...programmingBasicsTopics.map((topic) => `programming-basics/${topic.slug}`),
  ...dataStructureSections.flatMap((ds) => [
    `data-structures/${ds.slug}`,
    ...ds.concepts.map((concept) => `data-structures/${ds.slug}/${concept.slug}`),
  ]),
])

describe('old Visualizer addresses', () => {
  it('each one lands on a page of the new Visualizer', () => {
    expect(Object.entries(redirects).filter(([, to]) => !served.has(to))).toEqual([])
  })
  it('none of them is also a new page, so no redirect hides mentor content or loops', () => {
    expect(Object.keys(redirects).filter((from) => served.has(from))).toEqual([])
  })
  it('every section has its page file', () => {
    for (const page of ['', 'algorithms', 'oop', 'programming-basics', 'programming-basics/[slug]', 'data-structures', 'data-structures/[ds]', 'data-structures/[ds]/[concept]']) {
      expect(existsSync(join(pages, page, 'page.tsx')), page).toBe(true)
    }
  })
})

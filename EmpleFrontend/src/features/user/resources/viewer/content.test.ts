import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CN_QUESTIONS } from '../data/CnQuestions'
import { CYBER_QUESTIONS } from '../data/CyberQuestions'
import { DBMS_QUESTIONS } from '../data/DbmsQuestions'
import { DEVOPS_QUESTIONS } from '../data/DevopsQuestions'
import { ML_QUESTIONS } from '../data/MlQuestions'
import { OOP_QUESTIONS } from '../data/oopQuestions'
import { OS_QUESTIONS } from '../data/OsQuestions'
import { SYSTEM_DESIGN_QUESTIONS } from '../data/systemDesignQuestions'
import { buildUnits, paginate, parseAnswer, searchQuestions, type Block, type Inline } from './content'
import imageSizes from './image-sizes.json'

const SUBJECTS = [CN_QUESTIONS, CYBER_QUESTIONS, DBMS_QUESTIONS, DEVOPS_QUESTIONS, ML_QUESTIONS, OOP_QUESTIONS, OS_QUESTIONS, SYSTEM_DESIGN_QUESTIONS]
const ALL = SUBJECTS.flat()

const inline = (parts: Inline[]): string => parts.map((p) => ('text' in p ? p.text : inline(p.children))).join('')
const shown = (b: Block): string => {
  switch (b.kind) {
    case 'code': return `${b.lang}${b.lines.join('')}`
    case 'table': return [b.header, ...b.rows].map((row) => row.map(inline).join('')).join('')
    case 'image': return `${b.src}${b.caption}`
    case 'item': return `${b.marker === '•' ? '' : b.marker}${inline(b.inline)}`
    case 'space': return ''
    default: return inline(b.inline)
  }
}
// Characters that are markup in the source. Everything else must survive, in order.
const bare = (text: string) => text.replace(/[\s*`|#-]|IMAGE:|\[\[|\]\]|\\/g, '')

describe('interview content in the document viewer', () => {
  it('covers all eight subjects, 50 questions each', () => {
    expect(SUBJECTS.map((s) => s.length)).toEqual(Array(8).fill(50))
  })

  it('loses, adds and reorders nothing in any answer', () => {
    const different = ALL.filter((q) => {
      const source = q.answer.split('\n').filter((l) => !/^\s*\|[\s:|-]+$/.test(l)).join('\n')
      return bare(parseAnswer(q.answer).map(shown).join('')) !== bare(source)
    }).map((q) => q.question)
    expect(different).toEqual([])
  })

  it('keeps every code line with its indentation', () => {
    for (const q of ALL) {
      const source = q.answer.split('\n').map((l) => l.trimStart())
      let at = 0
      for (const block of parseAnswer(q.answer)) {
        if (block.kind !== 'code') continue
        for (const line of block.lines) {
          at = source.indexOf(line.trimStart(), at)
          expect(at, `${q.question}: ${line}`).toBeGreaterThanOrEqual(0)
          expect(q.answer.split('\n')[at].endsWith(line)).toBe(true)
        }
      }
    }
  })

  it('leaves no markup visible outside code', () => {
    const leftovers = ALL.flatMap((q) =>
      parseAnswer(q.answer)
        .filter((b) => b.kind !== 'code' && b.kind !== 'image')
        .map((b) => shown(b))
        .filter((t) => /\*\*|```/.test(t)))
    expect(leftovers).toEqual([])
  })

  it('gives every table row as many cells as its header', () => {
    const uneven = ALL.flatMap((q) => parseAnswer(q.answer).flatMap((b) =>
      b.kind === 'table' ? b.rows.filter((r) => r.length !== b.header.length).map(() => q.question) : []))
    expect(uneven).toEqual([])
  })

  it('carries every image through', () => {
    for (const subject of SUBJECTS) {
      const want = subject.flatMap((q) => q.imageUrls ?? (q.imageUrl ? [q.imageUrl] : []))
      const got = buildUnits(subject, '').flatMap((u) => (u.kind === 'images' ? u.images.map((i) => i.src) : []))
      expect(got).toEqual(expect.arrayContaining(want))
      expect(got.length).toBeGreaterThanOrEqual(want.length)
    }
  })

  it('records the true size of every image it shows', () => {
    const sizes = imageSizes as unknown as Record<string, [number, number]>
    for (const { src } of SUBJECTS.flatMap((s) => buildUnits(s, '')).flatMap((u) => (u.kind === 'images' ? u.images : []))) {
      const file = join(__dirname, '../../../../../public', src)
      if (!existsSync(file)) continue
      const header = readFileSync(file)
      expect(sizes[src], src).toEqual([header.readUInt32BE(16), header.readUInt32BE(20)])
    }
  })

  it('refers only to image files that exist, apart from the one already missing on the live site', () => {
    const missing = SUBJECTS.flatMap((s) => buildUnits(s, ''))
      .flatMap((u) => (u.kind === 'images' ? u.images : []))
      .filter((i) => !existsSync(join(__dirname, '../../../../../public', i.src)))
      .map((i) => i.src)
    expect(missing).toEqual(['/images/interview-questions/oop/Q28.png'])
  })
})

describe('question index search', () => {
  const numbers = (query: string) => searchQuestions(DBMS_QUESTIONS, query).map((e) => e.number)
  it('lists all 50 with their titles when the search is empty', () => {
    for (const subject of SUBJECTS) {
      expect(searchQuestions(subject, '  ').map((e) => e.title)).toEqual(subject.map((q) => q.question))
    }
  })
  it('finds by number', () => {
    expect(numbers('27')).toEqual([27])
    expect(numbers('Q27.')).toEqual([27])
    expect(numbers('5')).toEqual([5, 50])
    expect(numbers('99')).toEqual([])
  })
  it('finds by title, ignoring case', () => {
    expect(numbers('WHAT IS A DBMS')).toContain(1)
    expect(numbers('zzzz')).toEqual([])
  })
})

describe('pagination', () => {
  it('places every unit once, in order, without overfilling a page', () => {
    const heights = [50, 900, 30, 40, 500, 600, 20]
    const pages = paginate(heights, heights.map(() => false), 1000)
    expect(pages.flat()).toEqual([0, 1, 2, 3, 4, 5, 6])
    for (const page of pages) expect(page.reduce((n, i) => n + heights[i], 0)).toBeLessThanOrEqual(1000)
  })
  it('moves a heading to the next page together with what follows it', () => {
    expect(paginate([900, 50, 100], [false, true, false], 1000)).toEqual([[0], [1, 2]])
  })
  it('does not loop on a unit taller than a page', () => {
    expect(paginate([10, 2000, 10], [true, false, false], 1000)).toEqual([[0], [1], [2]])
  })
})

import { describe, expect, it } from 'vitest'
import { hasAmbiguousOptions } from './ambiguousOptions'

const mcq = (...texts: string[]) => ({ type: 'MCQ', options: texts.map((text) => ({ text })) })

describe('ambiguous answer options', () => {
  it('treats options that read the same as repeated', () => {
    expect(hasAmbiguousOptions(mcq('A', 'A', 'B'))).toBe(true)
    expect(hasAmbiguousOptions(mcq('a  b', ' a b '))).toBe(true)
    expect(hasAmbiguousOptions(mcq('caf\u00e9', 'cafe\u0301'))).toBe(true)
  })

  it('leaves different, empty and numerical ones alone', () => {
    expect(hasAmbiguousOptions(mcq('A', 'a', 'B', '', ''))).toBe(false)
    expect(hasAmbiguousOptions({ type: 'NAT', options: [{ text: '1' }, { text: '1' }] })).toBe(false)
  })
})

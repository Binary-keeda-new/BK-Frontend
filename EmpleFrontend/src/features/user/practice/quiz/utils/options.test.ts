import { describe, expect, it } from 'vitest'
import { toPayload, toValues } from './options'

const question = { options: ['Same', 'Other', 'Same'], optionIds: ['a1', 'b2', 'c3'] }

describe('option selections', () => {
  it('keeps identical options apart by id', () => {
    expect(toValues(question, ['Same'], ['c3'])).toEqual(['c3'])
    expect(toValues(question, ['c3', 'b2'])).toEqual(['c3', 'b2'])
    expect(toPayload(question, ['c3'])).toEqual({ selectedOptionIds: ['c3'] })
  })

  it('maps remembered text only when it can mean one option', () => {
    expect(toValues(question, [' Other '])).toEqual(['b2'])
    expect(toValues(question, ['Same'])).toBeNull()
    expect(toValues(question, ['Gone'])).toBeNull()
  })

  it('stays with text for attempts without ids and for numbers', () => {
    expect(toValues({ options: ['x'] }, ['x'])).toEqual(['x'])
    expect(toValues(undefined, ['5'])).toEqual(['5'])
    expect(toPayload({ options: [] }, ['5'])).toEqual({ selectedOptions: ['5'] })
  })
})

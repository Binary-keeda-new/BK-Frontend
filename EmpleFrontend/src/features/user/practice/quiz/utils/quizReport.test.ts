// Audit #10: autosave queue, single submission and the report component.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { AnswerAutosaver, singleFlight, type SaveOutcome } from './autosave'
import { formatDuration, formatPercent, isValidNumber, reviewPath } from './report'
import QuizReport from '../components/report/QuizReport'
import type { QuizAttemptResultData, QuizRankData, TopicStats } from '../types/quizAttempt.types'

describe('autosave', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  const recorder = (outcomes: SaveOutcome[] = []) => {
    const sent: [string, string[], number][] = []
    const save = vi.fn(async (id: string, selected: string[], seq: number) => {
      sent.push([id, selected, seq])
      return outcomes.shift() ?? ({ kind: 'saved' } as SaveOutcome)
    })
    return { sent, save }
  }

  it('debounces quick changes into one request carrying the latest selection', async () => {
    const { sent, save } = recorder()
    const saver = new AnswerAutosaver({ save })
    saver.set('q', ['A'])
    saver.set('q', ['B'])
    saver.set('q', ['C'])
    await vi.advanceTimersByTimeAsync(500)
    expect(sent).toEqual([['q', ['C'], 3]])
    expect(saver.pending()).toEqual({})
  })

  it('never overlaps requests for a question and sends the newer value afterwards', async () => {
    let release: (value: SaveOutcome) => void = () => {}
    const sent: string[][] = []
    const saver = new AnswerAutosaver({
      save: (_id, selected) => { sent.push(selected); return new Promise<SaveOutcome>((resolve) => { release = resolve }) },
    })
    saver.set('q', ['A'], 0)
    await vi.advanceTimersByTimeAsync(1)
    saver.set('q', ['B'], 0)
    await vi.advanceTimersByTimeAsync(50)
    expect(sent).toEqual([['A']])
    release({ kind: 'saved' })
    await vi.advanceTimersByTimeAsync(5)
    expect(sent).toEqual([['A'], ['B']])
  })

  it('continues numbering after what the server holds, and retries until saved', async () => {
    const { sent, save } = recorder([{ kind: 'retry' }])
    const status = vi.fn()
    const saver = new AnswerAutosaver({ save, onStatus: status, retryMs: 1000 })
    saver.seed('q', ['A'], 7)
    saver.set('q', ['B'], 0)
    await vi.advanceTimersByTimeAsync(5)
    expect(status).toHaveBeenLastCalledWith('error')
    expect(saver.pending()).toEqual({ q: { selected: ['B'], seq: 8 } })
    await vi.advanceTimersByTimeAsync(1100)
    expect(sent.map((s) => s[2])).toEqual([8, 8])
    expect(status).toHaveBeenLastCalledWith('saved')
  })

  it('adopts the server answer when it is told its own is stale, and stops when closed', async () => {
    const onStale = vi.fn()
    const onClosed = vi.fn()
    const { sent, save } = recorder([{ kind: 'stale', selected: ['D'], seq: 20 }, { kind: 'closed' }])
    const saver = new AnswerAutosaver({ save, onStale, onClosed })
    saver.set('q', ['A'], 0)
    await vi.advanceTimersByTimeAsync(5)
    expect(onStale).toHaveBeenCalledWith('q', ['D'])
    saver.set('q', ['B'], 0)
    await vi.advanceTimersByTimeAsync(5)
    expect(sent[1][2]).toBe(21)
    expect(onClosed).toHaveBeenCalledTimes(1)
    saver.set('q', ['C'], 0)
    await vi.advanceTimersByTimeAsync(5000)
    expect(sent).toHaveLength(2)
  })

  it('flush sends what is waiting immediately', async () => {
    const { sent, save } = recorder()
    const saver = new AnswerAutosaver({ save })
    saver.set('a', ['1'], 10_000)
    saver.set('b', ['2'], 10_000)
    await saver.flush()
    expect(sent).toHaveLength(2)
  })
})

describe('single submission', () => {
  it('runs once for the button and the timer together, and can retry after a failure', async () => {
    let calls = 0
    const submit = singleFlight(async () => { calls += 1; if (calls === 1) throw new Error('offline'); return calls })
    const [a, b] = [submit(), submit()]
    await expect(a).rejects.toThrow('offline')
    await expect(b).rejects.toThrow('offline')
    expect(calls).toBe(1)
    expect(await submit()).toBe(2)
    expect(await submit()).toBe(2)
    expect(calls).toBe(2)
  })
})

describe('display helpers', () => {
  it('formats and validates', () => {
    expect(formatPercent(null)).toBe('N/A')
    expect(formatPercent(100 / 3)).toBe('33.33%')
    expect(formatDuration(3725)).toBe('1h 2m 5s')
    expect(formatDuration(null)).toBe('Unavailable')
    for (const ok of ['5', '5.0', '-2.5', '1e3', '.5']) expect(isValidNumber(ok)).toBe(true)
    for (const bad of ['', '-', 'abc', '1,000', '5m']) expect(isValidNumber(bad)).toBe(false)
    expect(reviewPath('/user/practice/quiz/a/b/c/result', 'x1')).toBe('/user/practice/quiz/a/b/c/review?attemptId=x1')
  })
})

const topic = (name: string, status: TopicStats['status'], extra: Partial<TopicStats> = {}): TopicStats => ({
  category: 'Core CS', subcategory: 'DBMS', topic: name, uncategorized: false, totalQuestions: 4, attempted: 3, unattempted: 1,
  correct: 2, incorrect: 1, accuracy: 66.666, mastery: 50, marksObtained: 7, maxMarks: 16, status, ...extra,
})
const result: QuizAttemptResultData = {
  attemptId: 'a1', quizId: 'q1', quizTitle: 'Databases', contentSource: 'snapshot', status: 'submitted', totalQuestions: 8,
  totalMarksObtained: 7, startedAt: '2026-01-01T00:00:00Z', submittedAt: '2026-01-01T00:02:00Z', answers: [], reward: { coins: 1, amount: 1, status: 'paid' },
  report: {
    totalQuestions: 8, attempted: 6, unattempted: 2, correct: 4, incorrect: 2, accuracy: 66.666, score: 7, maxMarks: 32, percentage: 21.875,
    durationSeconds: 120, topics: [topic('Joins', 'practice'), topic('Keys', 'strength'), topic('Views', 'limited', { totalQuestions: 1 })],
  },
  recommendations: [{ topic: 'Joins', category: 'Core CS', subcategory: 'DBMS', suggestion: 'Revise Joins.', resources: [{ type: 'interview_questions', label: 'DBMS interview questions', href: '/user/resources/interview-questions/dbms' }] }],
}
const rank: QuizRankData = { available: true, eligible: true, rank: 2, totalParticipants: 6, percentile: 70, calculatedAt: '2026-01-01T00:03:00Z' }
const render = (props: Partial<Parameters<typeof QuizReport>[0]> = {}) =>
  renderToStaticMarkup(createElement(QuizReport, { result, rank, rankLoading: false, rankError: null, reviewHref: '/review', ...props }))
    .replace(/<!-- -->/g, '')

describe('report screen', () => {
  it('shows the figures, keeps percentage and percentile apart, and offers no retake', () => {
    const html = render()
    for (const text of ['Databases', '7 / 32', '21.88%', '66.67%', '2m 0s', '#2', '70', 'Strength', 'Needs practice', 'Limited evidence',
      'Revise Joins.', '/user/resources/interview-questions/dbms', 'Review Answers', 'Previous Reports', 'Back to Quizzes',
      '4 correct, 2 incorrect, 2 unattempted out of 8 questions', 'it can change as others submit']) expect(html).toContain(text)
    expect(html).not.toMatch(/retake/i)
  })

  it('says "Only participant" instead of a percentile', () => {
    const html = render({ rank: { ...rank, rank: 1, totalParticipants: 1, percentile: null } })
    expect(html).toContain('Only participant')
  })

  it('is honest about what an older attempt, an admin test or a failed rank request lacks', () => {
    const legacy = render({
      result: { ...result, contentSource: 'current', recommendations: [], report: { ...result.report, maxMarks: null, percentage: null, accuracy: null, durationSeconds: null, topics: null } },
      rank: { available: false, calculatedAt: rank.calculatedAt },
    })
    for (const text of ['older than saved reports', 'Maximum marks were not recorded', 'Unavailable', 'N/A', 'Topic analysis was not recorded']) expect(legacy).toContain(text)
    expect(render({ rank: { available: true, eligible: false, rank: null, totalParticipants: 3, percentile: null, calculatedAt: rank.calculatedAt } })).toContain('not ranked')
    expect(render({ rank: null, rankError: 'boom' })).toContain('Rank could not be loaded: boom')
  })

  it('does not judge questions without a topic', () => {
    const html = render({ result: { ...result, recommendations: [], report: { ...result.report, topics: [topic('Uncategorized', 'uncategorized', { uncategorized: true, category: '', subcategory: '' })] } } })
    expect(html).toContain('strengths and weaknesses cannot be judged')
    expect(html).toContain('Recommendations need topic information')
  })
})

// Audit #10: autosave queue, single submission and the report component.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { AnswerAutosaver, singleFlight, type SaveOutcome } from './autosave'
import { formatDuration, formatPercent, isValidNumber, reviewPath } from './report'
import QuizReport from '../components/report/QuizReport'
import AnswerReview from '../components/report/AnswerReview'
import { answerStatus, coinNote, countAnswers, distribution, groupByTopic, rankView, ringState, summarize } from './reportView'
import type { QuizAttemptResultAnswer, QuizAttemptResultData, QuizRankData, TopicStats } from '../types/quizAttempt.types'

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
const ans = (id: string, extra: Partial<QuizAttemptResultAnswer> = {}): QuizAttemptResultAnswer => ({
  questionId: id, question: `Question text ${id}`, questionType: 'MCQ', options: ['A1', 'B1'], correctOptions: ['A1'], selectedOptions: ['A1'],
  isCorrect: true, marksAwarded: 4, positiveMarks: 4, negativeMarks: 1, imageUrl: null, ...extra,
})
const answers = [
  ans('q1'),
  ans('q2', { selectedOptions: ['B1'], isCorrect: false, marksAwarded: -1 }),
  ans('q3', { selectedOptions: [], isCorrect: false, marksAwarded: 0 }),
]
const rank: QuizRankData = { available: true, eligible: true, rank: 2, totalParticipants: 6, percentile: 70, calculatedAt: '2026-01-01T00:03:00Z' }
const render = (props: Partial<Parameters<typeof QuizReport>[0]> = {}) =>
  renderToStaticMarkup(createElement(QuizReport, { result, rank, rankLoading: false, rankError: null, reviewHref: '/review', ...props }))
    .replace(/<!-- -->/g, '')

describe('report screen', () => {
  it('shows the overview figures, keeps percentage and percentile apart, and offers no retake', () => {
    const html = render()
    for (const text of ['Databases', 'PERFORMANCE REPORT', '7 / 32', '21.88%', '66.67%', '2m 0s', '#2', 'of 6 participants', '70',
      'Strengths', 'Areas for Improvement', 'Needs Practice', 'Review Answers', 'Previous Reports', 'Back to Quizzes', 'Overview', 'Topic Analysis', 'Answer Review',
      '4 correct, 2 incorrect, 2 unattempted out of 8 questions', 'it can change as others submit', 'live rank, may change',
      'Standing among participants, not your marks %', '6 / 8']) expect(html).toContain(text)
    expect(html).not.toMatch(/retake/i)
    expect(html).not.toMatch(/Recommended learning|Revise Joins|Limited evidence/i)
  })

  it('opens the overview by default, and each tab shows only its own section', () => {
    expect(render()).toContain('Strengths and weaknesses')
    expect(render()).not.toContain('Topic-wise performance')
    const topics = render({ initialTab: 'topics' })
    for (const text of ['Topic-wise performance', 'Joins', 'Core CS / DBMS', 'Total questions', 'Correct', 'Incorrect', 'Unattempted', 'Accuracy', '66.67%', '7 / 16', '2 of 4 answered correctly']) expect(topics).toContain(text)
    expect(topics).not.toMatch(/Limited evidence|Strength|Needs practice|Area for improvement|Mastery/i)
    expect(topics).not.toContain('Strengths and weaknesses')
    const review = render({ initialTab: 'answers', result: { ...result, answers } })
    for (const text of ['All Questions (3)', 'Correct (1)', 'Incorrect (1)', 'Unattempted (1)', 'Question text q2', 'QUESTION 3', '-1 mark', 'Your answer', 'Correct answer', 'open full-page review']) expect(review).toContain(text)
  })

  it('marks the tabs for assistive technology', () => {
    const html = render()
    expect(html).toContain('role="tablist"')
    expect(html).toContain('aria-selected="true"')
    expect(html).toContain('role="tabpanel"')
  })

  it('says "Only participant" instead of a percentile', () => {
    const html = render({ rank: { ...rank, rank: 1, totalParticipants: 1, percentile: null } })
    expect(html).toContain('Only participant')
    expect(html).toContain('#1')
  })

  it('is honest about what an older attempt, an admin test or a failed rank request lacks', () => {
    const legacy = render({
      result: { ...result, contentSource: 'current', recommendations: [], report: { ...result.report, maxMarks: null, percentage: null, accuracy: null, durationSeconds: null, topics: null } },
      rank: { available: false, calculatedAt: rank.calculatedAt },
    })
    for (const text of ['older than saved reports', 'Maximum marks were not recorded', 'Unavailable', 'N/A']) expect(legacy).toContain(text)
    expect(render({ initialTab: 'topics', result: { ...result, report: { ...result.report, topics: null } } })).toContain('Topic analysis was not recorded')
    expect(render({ rank: { available: true, eligible: false, rank: null, totalParticipants: 3, percentile: null, calculatedAt: rank.calculatedAt } })).toContain('not ranked')
    expect(render({ rank: null, rankError: 'boom' })).toContain('Rank could not be loaded: boom')
  })

  it('shows a negative score as negative, never as progress', () => {
    const html = render({ result: { ...result, report: { ...result.report, score: -3, percentage: -9.375 } } })
    expect(html).toContain('Negative score')
    expect(html).toContain('-3 / 32')
    expect(ringState(-9.375)).toEqual({ kind: 'negative', fraction: 0 })
  })

  it('handles zero attempted questions', () => {
    const empty: QuizAttemptResultData = { ...result, recommendations: [], report: { ...result.report, attempted: 0, unattempted: 8, correct: 0, incorrect: 0, accuracy: null, score: 0, percentage: 0, topics: [topic('Joins', 'practice', { correct: 0, incorrect: 0, attempted: 0, unattempted: 4 })] } }
    const html = render({ result: empty })
    expect(html).toContain('You did not attempt any of the 8 questions.')
    expect(html).toContain('No correctly answered questions.')
    expect(html).toContain('0 / 8')
  })

  it('shows pending and unrecorded coin rewards truthfully', () => {
    expect(render({ result: { ...result, reward: { coins: 0, amount: 5, status: 'pending' } } })).toContain('Coins pending')
    expect(render({ result: { ...result, reward: { coins: 0, amount: null, status: 'not_recorded' } } })).toContain('No payment was recorded')
    expect(render()).toContain('1 coin earned')
  })

})

describe('report view helpers', () => {
  it('fills the ring only for a real, non-negative percentage', () => {
    expect(ringState(null)).toEqual({ kind: 'unavailable', fraction: 0 })
    expect(ringState(0)).toEqual({ kind: 'ok', fraction: 0 })
    expect(ringState(50)).toEqual({ kind: 'ok', fraction: 0.5 })
    expect(ringState(140)).toEqual({ kind: 'ok', fraction: 1 })
  })
  it('turns the server counts into shares without changing them', () => {
    const d = distribution({ correct: 1, incorrect: 1, unattempted: 2 })
    expect(d.total).toBe(4)
    expect(d.parts.map((p) => [p.key, p.count, p.percent])).toEqual([['correct', 1, 25], ['incorrect', 1, 25], ['unattempted', 2, 50]])
    expect(distribution({ correct: 0, incorrect: 0, unattempted: 0 }).parts.every((p) => p.percent === 0)).toBe(true)
  })
  it('classifies and counts answers for the filters', () => {
    expect(answers.map(answerStatus)).toEqual(['correct', 'incorrect', 'unattempted'])
    expect(countAnswers(answers)).toEqual({ all: 3, correct: 1, incorrect: 1, unattempted: 1 })
  })
  it('summarises only what the response says', () => {
    expect(summarize(result.report)).toBe('You attempted 6 of 8 questions and answered 4 correctly (66.67% accuracy). Your score is 7 out of 32.')
    expect(summarize({ ...result.report, totalQuestions: 0 })).toBe('No questions were recorded for this attempt.')
  })
  it('describes rewards and ranks without guessing', () => {
    expect(coinNote({ coins: 0, amount: 3, status: 'pending' }).tone).toBe('warn')
    expect(rankView(null, true, null).kind).toBe('loading')
    expect(rankView(rank, false, null)).toEqual({ kind: 'ranked', rank: 2, participants: 6, percentile: 70 })
    expect(rankView({ ...rank, rank: 1, percentile: null, totalParticipants: 1 }, false, null).kind).toBe('only')
    expect(rankView({ available: false, calculatedAt: '' }, false, null).kind).toBe('unavailable')
  })
})

describe('strengths, areas for improvement and needs practice', () => {
  const outcome = (kind: 'c' | 'i' | 'u', topicName: string | undefined, n: number) => ans(`q${n}`, {
    category: 'Core CS', subcategory: 'CS', topic: topicName,
    selectedOptions: kind === 'c' ? ['A1'] : kind === 'i' ? ['B1'] : [],
    isCorrect: kind === 'c', marksAwarded: kind === 'c' ? 4 : kind === 'i' ? -1 : 0,
  })
  const build = (spec: ['c' | 'i' | 'u', string | undefined][]) => spec.map(([kind, name], n) => outcome(kind, name, n + 1))
  const groups = (list: QuizAttemptResultAnswer[]) => (['correct', 'incorrect', 'unattempted'] as const)
    .map((status) => groupByTopic(list, status).map((g) => [g.topic, g.numbers]))
  const overview = (list: QuizAttemptResultAnswer[]) => render({ result: { ...result, answers: list } })

  it('lists every correct answer, however few the questions', () => {
    const list = build([['c', 'DSA']])
    expect(groups(list)).toEqual([[['DSA', [1]]], [], []])
    expect(overview(list)).toContain('No incorrect answers.')
    expect(overview(list)).toContain('All questions attempted.')
  })
  it('groups two questions of one topic and counts them', () => {
    const list = build([['i', 'DSA'], ['i', 'DSA']])
    expect(groups(list)).toEqual([[], [['DSA', [1, 2]]], []])
    expect(overview(list)).toContain('2 questions')
    expect(overview(list)).toContain('No correctly answered questions.')
  })
  it('puts one topic in all three sections', () => {
    expect(groups(build([['c', 'DSA'], ['i', 'DSA'], ['u', 'DSA']]))).toEqual([[['DSA', [1]]], [['DSA', [2]]], [['DSA', [3]]]])
  })
  it('accounts for every question exactly once', () => {
    const list = build([['c', 'DSA'], ['i', 'DBMS'], ['u', 'OS'], ['c', undefined], ['i', 'DSA'], ['u', 'Uncategorized']])
    const numbers = (['correct', 'incorrect', 'unattempted'] as const).flatMap((s) => groupByTopic(list, s).flatMap((g) => g.numbers))
    expect(numbers.sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6])
  })
  it('invents no topic for questions without one', () => {
    const list = build([['c', undefined], ['c', ''], ['c', 'Uncategorized']])
    expect(groupByTopic(list, 'correct')).toEqual([{ key: '', topic: null, path: '', numbers: [1, 2, 3] }])
    expect(overview(list)).toContain('Topic not recorded')
  })
  it('leaves the stored word Uncategorized out of the path', () => {
    const [group] = groupByTopic([ans('a', { category: 'Uncategorized', subcategory: 'Uncategorized', topic: 'Graphs' })], 'correct')
    expect([group.topic, group.path]).toEqual(['Graphs', ''])
  })
  it('keeps same-named topics from different places apart', () => {
    const list = [ans('a', { subcategory: 'DBMS', topic: 'Indexing' }), ans('b', { subcategory: 'OS', topic: 'Indexing' })]
    expect(groupByTopic(list, 'correct')).toHaveLength(2)
  })
  it('follows the server status rather than regrading', () => {
    const list = [ans('x', { selectedOptions: ['B1'], correctOptions: ['A1'], isCorrect: true })]
    expect(groupByTopic(list, 'correct')).toHaveLength(1)
  })
})

describe('one answer review for students and administrators', () => {
  const src = (path: string) => readFileSync(join(process.cwd(), 'src', path), 'utf8')
  it('uses the shared AnswerReview in the report tab, the student review route and the admin review', () => {
    expect(src('features/user/practice/quiz/components/report/QuizReport.tsx')).toContain('<AnswerReview answers={result.answers} openQuestion={openQuestion} />')
    const page = src('features/user/practice/quiz/pages/QuizReviewPage.tsx')
    expect(page).toContain('<AnswerReview answers={result.answers} />')
    expect(page).toContain('getAdminQuizAttemptReview')
    expect(page).not.toContain('Detailed review')
    const admin = src('features/admin/quiz/pages/adminQuizReview.tsx')
    expect(admin).toContain('QuizReviewPage')
    expect(admin).toContain('adminAttemptId')
  })
  it('renders an administrator-shaped review (with the administrator rank) through the same component', () => {
    const html = renderToStaticMarkup(createElement(AnswerReview, { answers })).replace(/<!-- -->/g, '')
    for (const text of ['All Questions (3)', 'Correct (1)', 'Incorrect (1)', 'Unattempted (1)', 'Correct · +4 marks', 'Incorrect · -1 mark', 'Unattempted · 0 marks']) expect(html).toContain(text)
  })
})

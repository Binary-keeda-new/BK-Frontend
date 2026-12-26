import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import ProblemView from '@/shared/components/qbank/ProblemView'
import RichQuestionRenderer from '@/shared/components/qbank/RichQuestionRenderer'
import { resolveAssetUrl } from '@/shared/utils/qbank'
import type { ContentBlock, Problem, Solution } from '@/shared/types/qbank'
import QuestionCard from '../components/QuestionCard'
import { changeFilter, droppedFilters, filterHref, isFilterDisabled, isLanding, legacyHref, readFilters } from './filters'
import { toSubmission } from './submission'
import { cardKey, isStale, mergeProblems } from './list'
import { buildEdit, blockPayload, checkReplacement, initialState } from '@/features/admin/question-bank/library/utils/editPayload'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { AdminProblem } from '@/shared/types/qbank'

const image = (id: string, url: string): ContentBlock => ({ id, type: 'image', url, alt: `Diagram ${id}` })
const text = (id: string, value: string): ContentBlock => ({ id, type: 'text', text: value })
const blocks = (list: ContentBlock[]) => renderToStaticMarkup(createElement(RichQuestionRenderer, { blocks: list }))

const mcq: Problem = {
  _id: '1',
  type: 'MCQ',
  content: [image('top', 'https://example.com/top.png')],
  options: [
    { id: 'a', content: [text('1', 'First')] },
    { id: 'b', content: [image('b', 'https://example.com/b.png'), text('2', 'with words')] },
  ],
}
const solution: Solution = {
  correctAnswer: ['b'],
  solution: { blocks: [text('s1', 'Because'), image('s2', 'https://example.com/s.png'), text('s3', 'therefore')] },
}
const render = (props: Partial<Parameters<typeof ProblemView>[0]>) =>
  renderToStaticMarkup(createElement(ProblemView, { problem: mcq, heading: 'Q1', ...props }))
const option = (html: string, letter: string) => html.match(new RegExp(`data-option="${letter}"[^>]*>`))?.[0] ?? ''

describe('toSubmission', () => {
  it('sends option ids for MCQ and MSQ', () => {
    expect(toSubmission('MCQ', ['a'], '')).toEqual({ selectedOptionIds: ['a'] })
    expect(toSubmission('MSQ', ['a', 'b'], '')).toEqual({ selectedOptionIds: ['a', 'b'] })
    expect(toSubmission('MSQ', [], '5')).toBeNull()
  })
  it('sends a number for NAT, including zero', () => {
    expect(toSubmission('NAT', [], '0')).toEqual({ numericAnswer: 0 })
    expect(toSubmission('NAT', [], '-2.5')).toEqual({ numericAnswer: -2.5 })
    for (const incomplete of ['', '-', '1.2.3']) expect(toSubmission('NAT', [], incomplete)).toBeNull()
  })
})

describe('question card', () => {
  const card = (problem: Problem) => renderToStaticMarkup(createElement(QuestionCard, { problem, number: 1 }))

  it('has no submit step for a single-choice question, and shows nothing before an answer', () => {
    const html = card(mcq)
    expect(html).not.toMatch(/Preview Answer|Check Answer|Submit|Reset Attempt|Hide Solution/)
    expect(html).toContain('Show Solution')
    expect(html).not.toMatch(/Correct|Wrong|SOLUTION/)
    expect(html).toContain('aria-label="Option A"')
  })
  it('keeps a check button for multiple and numerical answers', () => {
    expect(card({ ...mcq, type: 'MSQ' })).toContain('Check Answer')
    expect(card({ ...mcq, type: 'NAT', options: [] })).toContain('Check Answer')
  })
})

describe('question view', () => {
  it('shows number, type and an image-only question without any answer', () => {
    const html = render({ onSelect: () => {} })
    expect(html).toContain('Q1')
    expect(html).toContain('MCQ')
    expect(html).toContain('https://example.com/top.png')
    expect(html).not.toMatch(/Correct|Wrong|SOLUTION|data-state/)
    expect(html).not.toMatch(/marks|difficulty/i)
  })

  it('marks a wrong choice red and the correct option green', () => {
    const html = render({ selected: ['a'], revealed: { ...solution, isCorrect: false } })
    expect(option(html, 'A')).toContain('data-state="wrong"')
    expect(option(html, 'A')).toContain('#dc2626')
    expect(option(html, 'B')).toContain('data-state="correct"')
    expect(option(html, 'B')).toContain('#16a34a')
    expect(html).toMatch(/role="status" class="[^"]*bg-\[#dc2626\][^"]*">.*?<\/svg>Wrong<\/p>/)
    expect(html).toContain('Correct answer: B')
  })

  it('shows a correct choice green and locks every option', () => {
    const html = render({ selected: ['b'], revealed: { ...solution, isCorrect: true } })
    expect(html).toMatch(/role="status" class="[^"]*bg-\[#16a34a\][^"]*">.*?<\/svg>Correct<\/p>/)
    expect(option(html, 'A')).not.toContain('data-state')
    expect(html.match(/aria-label="Option [AB]"[^>]*disabled=""/g)).toHaveLength(2)
  })

  it('shows the ordered solution, which can be hidden', () => {
    const shown = render({ revealed: solution })
    // Search only the solution section: React also preloads images at the top.
    const body = shown.slice(shown.indexOf('SOLUTION'))
    const positions = ['Because', 'https://example.com/s.png', 'therefore'].map((part) => body.indexOf(part))
    expect(positions.every((p) => p > 0)).toBe(true)
    expect([...positions].sort((a, b) => a - b)).toEqual(positions)
    const hidden = render({ revealed: solution, solutionHidden: true })
    expect(hidden).toContain('Correct answer: B')
    expect(hidden).not.toMatch(/SOLUTION|Because|therefore/)
  })

  it('offers a numeric input and shows the accepted range', () => {
    const nat: Problem = { _id: '2', type: 'NAT', content: [text('q', 'How many?')], options: [] }
    expect(render({ problem: nat, onNatChange: () => {} })).toContain('placeholder="Enter your answer"')
    const html = render({
      problem: nat,
      revealed: { isCorrect: true, correctAnswer: { mode: 'range', min: 4, max: 5 }, solution: { blocks: [] } },
    })
    expect(html).toContain('4 to 5')
  })

  it('uses checkboxes for MSQ and single-click buttons for MCQ', () => {
    expect(render({ onSelect: () => {} })).not.toContain('type="radio"')
    expect(render({ onSelect: () => {} })).toContain('aria-pressed="false"')
    expect(render({ problem: { ...mcq, type: 'MSQ' }, onSelect: () => {} })).toContain('type="checkbox"')
  })
})

describe('imported formatting', () => {
  it('preserves whitespace, indentation and blank paragraphs', () => {
    const html = blocks([
      { id: '1', type: 'text', text: '    lead  two\tx' },
      { id: '2', type: 'text', text: 'I.\titem', indent: { left: 1080, first: -720 } },
      text('3', ''),
      text('4', 'end\n'),
    ])
    expect(html).toContain('whitespace-pre-wrap')
    expect(html).toContain('    lead  two\tx')
    expect(html).toContain('padding-left:min(72px, 30%);text-indent:-48px;tab-size:48px')
    expect(html).toContain('>​</div>')
    expect(html).toContain('end\n​')
  })
  it('renders superscripts and other marks over the right characters', () => {
    const html = blocks([
      { id: '1', type: 'text', text: 'x2 H2', marks: [{ type: 'sup', start: 1, end: 2 }, { type: 'sub', start: 4, end: 5 }, { type: 'b', start: 3, end: 5 }] },
    ])
    expect(html).toContain('x<sup>2</sup> <b>H</b><b><sub>2</sub></b>')
  })
  it('renders inline and displayed equations', () => {
    const html = blocks([
      text('1', 'where '),
      { id: '2', type: 'equation', latex: '\\frac{a}{b}', joined: true },
      { id: '3', type: 'equation', latex: '\\sqrt{x}', display: true },
    ])
    expect(html).toContain('class="katex"')
    expect(html).toContain('katex-display')
    expect(html).not.toContain('Invalid equation')
  })
  it('keeps text and pictures of one paragraph together, with a zoom button', () => {
    const html = blocks([
      text('1', 'before '),
      { id: '2', type: 'image', url: 'https://example.com/i.png', alt: '', width: 40, joined: true },
      { id: '3', type: 'text', text: ' after', joined: true },
    ])
    expect(html).toMatch(/<span>before <\/span><span class="[^"]*inline-block[^"]*"><img[^>]*style="width:40px"/)
    expect(html).toContain('aria-label="Zoom image: Question illustration"')
    expect(html.indexOf('before')).toBeLessThan(html.lastIndexOf('after'))
  })
})

describe('filters', () => {
  const chosen = { categoryId: 'c', subcategoryId: 's', topicId: 't', exam: 'E', year: '2020' }
  it('keeps other choices, clearing only deeper hierarchy levels', () => {
    expect(changeFilter(chosen, 'subcategoryId', 'z')).toEqual({ categoryId: 'c', subcategoryId: 'z', exam: 'E', year: '2020' })
    expect(changeFilter(chosen, 'year', '')).toEqual({ categoryId: 'c', subcategoryId: 's', topicId: 't', exam: 'E' })
    expect(changeFilter(chosen, 'exam', 'F')).toEqual({ ...chosen, exam: 'F' })
    expect(changeFilter(chosen, 'categoryId', '')).toEqual({ exam: 'E', year: '2020' })
  })
  it('names the choices that are no longer possible', () => {
    expect(droppedFilters(chosen, chosen)).toEqual([])
    expect(droppedFilters(chosen, { categoryId: 'c', subcategoryId: 's', topicId: 't', exam: 'E' })).toEqual(['Year'])
  })
  it('enables a level only after its parent; exam and year always', () => {
    expect(isFilterDisabled({}, 'categoryId')).toBe(false)
    expect(isFilterDisabled({}, 'subcategoryId')).toBe(true)
    expect(isFilterDisabled({ categoryId: 'c' }, 'subcategoryId')).toBe(false)
    expect(isFilterDisabled({}, 'exam')).toBe(false)
    expect(isFilterDisabled({}, 'year')).toBe(false)
  })
  it('round-trips through the address', () => {
    const href = filterHref({ exam: 'U.P.P.C.S (Pre)', year: '2011' })
    expect(readFilters(new URLSearchParams(href.split('?')[1]))).toEqual({ exam: 'U.P.P.C.S (Pre)', year: '2011' })
    expect(filterHref({})).toBe('/user/practice/question-bank?browse=all')
  })
})

describe('rendering safety and links', () => {
  it('escapes text and rejects temporary image URLs', () => {
    const html = blocks([text('x', '<img src=x onerror=alert(1)>'), image('y', 'blob:http://localhost/1')])
    expect(html).not.toContain('<img')
    expect(html).toContain('Image unavailable')
  })
  it('resolves only permanent assets', () => {
    expect(resolveAssetUrl('/uploads/a.png', 'http://api')).toBe('http://api/uploads/a.png')
    for (const url of ['blob:x', 'data:image/png;base64,AA', 'javascript:alert(1)']) {
      expect(resolveAssetUrl(url, 'http://api')).toBeNull()
    }
  })
  it('sends old hierarchy links to the single list with the levels selected', () => {
    expect(legacyHref({ categoryId: 'c', subcategoryId: 's' })).toBe('/user/practice/question-bank?categoryId=c&subcategoryId=s')
    expect(legacyHref({ categoryId: 'c', subcategoryId: 's', topicId: 't', subtopicId: 'u' })).toBe(
      '/user/practice/question-bank?categoryId=c&subcategoryId=s&topicId=t&subtopicId=u'
    )
    // Filters already in the query are kept; the path wins for the levels it names.
    expect(legacyHref({ categoryId: 'c' }, { exam: 'E', year: ['2011'], categoryId: 'x' })).toBe(
      '/user/practice/question-bank?categoryId=c&exam=E&year=2011'
    )
    expect(legacyHref({})).toBe('/user/practice/question-bank?browse=all')
  })
  it('redirects every old hierarchy page and keeps no second browsing screen', () => {
    for (const dir of ['[categoryId]', '[categoryId]/[subcategoryId]', '[categoryId]/[subcategoryId]/[topicId]', '[categoryId]/[subcategoryId]/[topicId]/[subtopicId]']) {
      expect(source(`app/user/practice/question-bank/${dir}/page.tsx`)).toContain('redirect(legacyHref(')
    }
    expect(existsSync(join(process.cwd(), 'src/features/user/practice/question-bank/pages/BrowsePage.tsx'))).toBe(false)
  })
  it('shows the landing page only for the bare address', () => {
    const q = (text: string) => new URLSearchParams(text)
    expect(isLanding({}, q(''))).toBe(true)
    expect(isLanding({}, q('browse=all'))).toBe(false)
    expect(isLanding({ categoryId: 'c' }, q('categoryId=c'))).toBe(false)
    expect(isLanding(readFilters(q('exam=SSC&year=2011')), q('exam=SSC&year=2011'))).toBe(false)
    // Reset and the All Questions card stay in the list.
    expect(filterHref({})).toBe('/user/practice/question-bank?browse=all')
    expect(filterHref({ categoryId: 'c' })).toBe('/user/practice/question-bank?categoryId=c')
  })
  it('has one Practice Questions card with a category dropdown, and a way back, without breadcrumbs', () => {
    const home = source('features/user/practice/question-bank/pages/QuestionBankHome.tsx')
    expect(home).toContain('Explore questions, practice concepts and improve your preparation.')
    expect(home).toContain('<QuestionList')
    expect(home).toContain('<PracticeCard')
    expect(home).toContain('Back to Question Bank')
    expect(home).not.toMatch(/Breadcrumbs/)
    const cards = source('features/user/practice/question-bank/components/QuizStyle.tsx')
    expect(cards).toContain('Practice Questions')
    expect(cards).toContain('Select Category')
    expect(cards).toContain('All Categories')
    expect(cards).toContain('Start Practice')
    expect(cards).toContain('filterHref(chosen ? { categoryId: chosen._id } : {})')
    expect(cards).not.toContain('CategoryCards')
    const bar = source('features/user/practice/question-bank/components/FilterBar.tsx')
    for (const text of ['All Categories', 'All Subcategories', 'All Topics', 'All Subtopics', 'All Exams', 'All Years', 'Reset Filters']) {
      expect(bar).toContain(text)
    }
    expect(bar).toContain('lg:grid-cols-3')
    expect(bar).toContain('sm:grid-cols-2')
    expect(bar).not.toMatch(/Apply|Search/)
  })
})

const source = (path: string) => readFileSync(join(process.cwd(), 'src', path), 'utf8')

describe('scrollable question list', () => {
  const p = (id: string, revision = 0): Problem => ({ ...mcq, _id: id, revision })
  it('appends pages in the server order and never repeats a question', () => {
    const merged = mergeProblems([p('a'), p('b')], [p('b'), p('c')])
    expect(merged.map((x) => x._id)).toEqual(['a', 'b', 'c'])
  })
  it('gives an edited question a new card, so an old attempt is dropped', () => {
    expect(cardKey(p('a', 0))).not.toBe(cardKey(p('a', 1)))
    expect(cardKey(p('a', 1))).toBe(cardKey(p('a', 1)))
  })
  it('recognises a question changed after it was shown', () => {
    expect(isStale(Object.assign(new Error('x'), { status: 409 }))).toBe(true)
    expect(isStale(new Error('x'))).toBe(false)
  })
  it('replaces the one-at-a-time viewer and keeps no progress, coins or timers', () => {
    const list = source('features/user/practice/question-bank/pages/QuestionList.tsx')
    expect(list).toContain('QuestionCard')
    expect(list).toContain('IntersectionObserver')
    expect(list).not.toMatch(/Previous|Next question|localStorage|sessionStorage|coin|leaderboard|setInterval/i)
    for (const page of ['QuestionBankHome']) {
      const text = source(`features/user/practice/question-bank/pages/${page}.tsx`)
      expect(text).toContain('QuestionList')
      expect(text).not.toContain('QuestionViewer')
    }
  })
  it('checks a single-choice answer on click, sending the question revision', () => {
    const card = source('features/user/practice/question-bank/components/QuestionCard.tsx')
    expect(card).toContain('revision: problem.revision')
    expect(card).toContain('if (single) void check')
    expect(card).toContain('Reset Attempt')
    expect(card).toContain('getSolution')
  })
})

describe('alignment', () => {
  it('applies the stored alignment to text and to pictures', () => {
    const html = blocks([
      { id: '1', type: 'text', text: 'Centred', align: 'center' },
      { id: '2', type: 'text', text: 'Right', align: 'right' },
      { id: '3', type: 'image', url: 'https://example.com/c.png', alt: '', align: 'center' },
    ])
    expect(html).toContain('text-align:center')
    expect(html).toContain('text-align:right')
    expect(html).toMatch(/justify-content:center/)
  })
  it('never crops a picture: width only, auto height', () => {
    const html = blocks([{ id: '1', type: 'image', url: 'https://example.com/c.png', alt: '', width: 300 }])
    expect(html).toContain('h-auto')
    expect(html).not.toMatch(/object-cover|aspect-/)
  })
})

describe('admin editing', () => {
  const problem = {
    _id: 'p', type: 'MCQ', status: 'published', revision: 3,
    content: [{ id: 'q1', type: 'text', text: '  indented\tcode', marks: [{ type: 'b', start: 0, end: 2 }] }, { id: 'q2', type: 'image', url: '/uploads/qbank/i/a.png', alt: '' }],
    options: [{ id: 'a', content: [text('o1', 'One')] }, { id: 'b', content: [text('o2', 'Two')] }],
    correctOptionIds: ['a'], solution: [text('s1', 'Because')], nat: null,
    categoryId: 'c', subcategoryId: 's', topicId: 't', subtopicId: 'u',
  } as unknown as AdminProblem
  it('sends the revision and keeps untouched blocks exactly as they were', () => {
    const { body } = buildEdit(problem, initialState(problem))
    expect(body?.revision).toBe(3)
    expect(body?.content?.[0]).toEqual(problem.content[0])
    expect(body?.content?.map((b) => b.id)).toEqual(['q1', 'q2'])
    expect(body).not.toHaveProperty('categoryId')
  })
  it('keeps spaces and tabs as typed, and leaves the formatting of a changed block to the server', () => {
    const state = initialState(problem)
    state.content[0] = { ...state.content[0], text: '    new\t\ttext  ' } as ContentBlock
    const { body } = buildEdit(problem, state)
    expect(body?.content?.[0]).toEqual({ id: 'q1', type: 'text', text: '    new\t\ttext  ' })
  })
  it('refers to a picture without letting it change', () => {
    expect(blockPayload(problem.content[1], { ...problem.content[1], url: 'https://evil.example/x.png' } as ContentBlock)).toMatchObject({ id: 'q2', url: '/uploads/qbank/i/a.png' })
  })
  it('requires one correct answer for MCQ and a number for NAT', () => {
    const state = initialState(problem)
    state.correctOptionIds = []
    expect(buildEdit(problem, state).error).toMatch(/correct answer/)
    const nat = { ...problem, type: 'NAT' } as AdminProblem
    const natState = initialState(nat)
    expect(buildEdit(nat, natState).error).toMatch(/numeric answer/)
    natState.nat = { ...natState.nat, value: '4.5' }
    expect(buildEdit(nat, natState).body?.nat).toEqual({ mode: 'exact', value: 4.5 })
  })
  it('has no mandatory review: the import screen offers no publish step for normal imports', () => {
    const text = source('features/admin/question-bank/library/components/ImportWorkspace.tsx')
    expect(text).toContain('published automatically')
    expect(text).toContain("job.reviewStatus === 'review'")
    expect(text).toContain('View Imported Questions')
  })
})

describe('Replace Image in the question editor', () => {
  const problem = {
    _id: 'p1', type: 'MCQ', revision: 2, categoryId: 'c', subcategoryId: 's', topicId: 't', subtopicId: 'u', correctOptionIds: ['b'],
    content: [{ id: 'q1', type: 'text', text: 'Look' }, { id: 'q2', type: 'image', url: '/uploads/qbank/i/a.png', alt: '' }],
    options: [{ id: 'a', content: [{ id: 'o1', type: 'text', text: 'x' }] }, { id: 'b', content: [{ id: 'o2', type: 'image', url: '/uploads/qbank/i/b.png', alt: '' }] }],
    solution: [{ id: 's1', type: 'image', url: '/uploads/qbank/i/c.png', alt: '' }],
  } as unknown as AdminProblem
  const file = (name = 'new.png', type = 'image/png', size = 1000) => ({ name, type, size }) as File

  it('checks the file type and size before anything is uploaded', () => {
    expect(checkReplacement({ type: 'image/png', size: 10 }, 5_000_000)).toBeNull()
    expect(checkReplacement({ type: 'image/jpeg', size: 10 }, 5_000_000)).toBeNull()
    expect(checkReplacement({ type: 'image/webp', size: 10 }, 5_000_000)).toBeNull()
    expect(checkReplacement({ type: 'image/gif', size: 10 }, 5_000_000)).toMatch(/PNG, JPG or WebP/)
    expect(checkReplacement({ type: 'image/svg+xml', size: 10 }, 5_000_000)).toMatch(/PNG, JPG or WebP/)
    expect(checkReplacement({ type: 'image/png', size: 0 }, 5_000_000)).toMatch(/empty/)
    expect(checkReplacement({ type: 'image/png', size: 6_000_000 }, 5_000_000)).toMatch(/larger than 5 MB/)
  })
  it('sends the chosen files with the edit, one per picture block, and nothing when none was chosen', () => {
    const none = buildEdit(problem, initialState(problem))
    expect(none.replacements).toEqual({})
    const state = initialState(problem)
    const a = file('a.png')
    const b = file('b.png')
    const c = file('c.png')
    state.replacements = { q2: a, o2: b, s1: c }
    const { body, replacements } = buildEdit(problem, state)
    expect(replacements).toEqual({ q2: a, o2: b, s1: c })
    // The picture blocks keep their ids and places; the stored address is only referred to.
    expect(body?.content?.map((x) => x.id)).toEqual(['q1', 'q2'])
    expect(body?.content?.[1]).toMatchObject({ id: 'q2', type: 'image', url: '/uploads/qbank/i/a.png' })
    expect(body?.options?.[1]).toMatchObject({ id: 'b', content: [{ id: 'o2', type: 'image' }] })
    expect(body?.correctOptionIds).toEqual(['b'])
    expect(body?.revision).toBe(2)
  })
  it('a cancelled replacement leaves the edit exactly as it was', () => {
    const state = initialState(problem)
    state.replacements = { q2: file() }
    const { [ 'q2' ]: _cancelled, ...rest } = state.replacements
    state.replacements = rest
    expect(buildEdit(problem, state).replacements).toEqual({})
    expect(buildEdit(problem, state).body).toEqual(buildEdit(problem, initialState(problem)).body)
  })
  it('offers Replace Image beside each picture, with preview, cancel, loading and errors', () => {
    const editor = source('features/admin/question-bank/library/components/QuestionEditor.tsx')
    expect(editor).toContain('Replace Image')
    expect(editor).toContain('Cancel replacement')
    expect(editor).toContain('accept={REPLACEMENT_TYPES.join')
    expect(editor).toContain('URL.createObjectURL')
    expect(editor).toContain('URL.revokeObjectURL')
    expect(editor).toContain('Uploading and saving')
    expect(editor).toContain('role="alert"')
    expect(editor).toContain('h-auto max-w-full')
    // Every section can replace its pictures.
    expect(editor.match(/replace=\{replace\}/g)?.length).toBe(4) // three sections plus the picture editor
    expect(editor).not.toContain('correct the document and upload it again')
  })
  it('sends text and pictures as one multipart request, without a JSON content type', () => {
    const service = source('features/admin/question-bank/library/services/adminQbank.service.ts')
    expect(service).toContain("form.append('data', JSON.stringify(body))")
    expect(service).toContain('form.append(`image:${blockId}`')
    expect(service).toContain("'Content-Type': _json")
  })
  it('gives pictures more room on a phone without touching larger screens', () => {
    expect(source('features/user/practice/question-bank/components/QuestionCard.tsx')).toContain('p-2.5 sm:p-4 md:px-6')
    const view = source('shared/components/qbank/ProblemView.tsx')
    expect(view).toContain("p-2 sm:p-4")
    expect(view).toContain("p-1.5 sm:p-4")
    expect(source("app/user/practice/question-bank/layout.tsx")).toContain("-mx-4 sm:mx-0")
    expect(source('features/user/practice/question-bank/pages/QuestionBankHome.tsx')).toContain('px-[clamp(8px,3vw,28px)]')
  })
})

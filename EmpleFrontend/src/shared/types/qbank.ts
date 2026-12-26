// Mirrors the backend contract in BK-Backend/src/modules/qbankLibrary.

export type Level = 'category' | 'subcategory' | 'topic' | 'subtopic'
export type QuestionType = 'MCQ' | 'MSQ' | 'NAT'
export type ProblemStatus = 'draft' | 'published'

export type MarkType = 'sup' | 'sub' | 'b' | 'i' | 'u' | 's'
export type TextMark = { type: MarkType; start: number; end: number }

/** Layout kept from the imported document. Indents are in twips (1/20 point). */
export type BlockLayout = {
  indent?: { left: number; first: number }
  /** Continues the same paragraph as the block before it. */
  joined?: boolean
  /** Horizontal alignment from the document; left is the default and is not stored. */
  align?: 'center' | 'right' | 'justify'
}

export type ContentBlock =
  | ({ id: string; type: 'text'; text: string; marks?: TextMark[] } & BlockLayout)
  | ({ id: string; type: 'image'; url: string; alt: string; width?: number } & BlockLayout)
  | ({ id: string; type: 'equation'; latex: string; display?: boolean } & BlockLayout)
  | { id: string; type: 'table'; rows: string[][]; header: boolean }
  | { id: string; type: 'code'; code: string; language: string }

export type Option = { id: string; content: ContentBlock[] }

export type NatKey =
  | { mode: 'exact'; value: number }
  | { mode: 'tolerance'; value: number; tolerance: number }
  | { mode: 'range'; min: number; max: number }

/** A question as students receive it: no correct answer and no solution. */
export type Problem = {
  _id: string
  type: QuestionType
  content: ContentBlock[]
  options: Option[]
  exam?: string
  year?: string
  /** Changes when an admin edits the question; sent back with the answer. */
  revision?: number
}

export type AnswerKey = {
  correctOptionIds: string[]
  nat: NatKey | null
  solution: ContentBlock[]
}

export type AdminProblem = Problem &
  AnswerKey & {
    status: ProblemStatus
    categoryId: string
    subcategoryId: string
    topicId: string
    subtopicId: string
    importId?: string
    sourceOrder?: number | null
    sourceParagraph?: number | null
    positive?: string
    negative?: string
    editedAt?: string | null
  }

export type Crumb = { _id: string; name: string; level: Level }

export type Pagination = { page: number; limit: number; total: number; totalPages: number }

export type BrowseNode = {
  _id: string
  level: Level
  name: string
  description: string
  problemCount: number
}

export type BrowseData = {
  node: Omit<BrowseNode, 'problemCount'> | null
  path: Crumb[]
  childLevel: Level | null
  children: BrowseNode[]
}

export type AdminNode = {
  _id: string
  level: Level
  parentId: string | null
  name: string
  description: string
  isArchived: boolean
  childCount?: number
  problemCount?: number
  publishedCount?: number
}

/** What a student sends to be checked. */
export type Submission = ({ selectedOptionIds: string[] } | { numericAnswer: number }) & { revision?: number }

/** The correct answer and solution: option ids for MCQ/MSQ, the key for NAT. */
export type Solution = {
  correctAnswer: string[] | NatKey
  solution: { blocks: ContentBlock[] }
}

/** The result of checking one answer. Never stored. */
export type CheckResult = Solution & { isCorrect: boolean }

/** The six student filters, in cascading order. */
export type FilterField = 'categoryId' | 'subcategoryId' | 'topicId' | 'subtopicId' | 'exam' | 'year'
export type Filters = Partial<Record<FilterField, string>>
export type FilterOptions = Record<FilterField, { value: string; label: string; count: number }[]> & {
  /** The chosen filters that are still possible together. */
  selection: Filters
}

export type ImportLimits = { maxFileMb: number; maxImageMb: number; maxQuestions: number }

/** The text of a rejected question as it was read, so it can be found and corrected in the document. */
export type RejectedSource = {
  metadata: Record<string, string>
  question: string
  options: string[]
  answer: string
  solution: string
}

export type ImportReportItem = {
  number: number
  paragraph: number
  excerpt: string
  reasons: string[]
  source?: RejectedSource
}

export type ImportJob = {
  _id: string
  fileName: string
  status: 'queued' | 'processing' | 'completed' | 'failed'
  total: number
  processed: number
  accepted: number
  rejected: number
  duplicates: number
  /** Pictures stored, and questions accepted with notes. */
  images?: number
  warnings?: number
  /** Live questions of this import by state. Valid questions are published automatically. */
  published?: number
  drafts?: number
  /** Only 'review' (left over from an earlier design) needs an admin. */
  reviewStatus?: 'review' | 'publishing' | 'published' | 'discarded'
  /** Absent in the list of recent imports. */
  rejectedItems?: ImportReportItem[]
  duplicateItems?: ImportReportItem[]
  warningItems?: ImportReportItem[]
  fileWarnings: string[]
  error: string
  createdAt: string
}

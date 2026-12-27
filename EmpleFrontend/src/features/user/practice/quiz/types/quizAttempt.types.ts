export type QuizQuestionType = "MCQ" | "MSQ" | "NAT";

export interface AttemptQuestion {
  questionId: string;
  question: string;
  questionType: QuizQuestionType;
  hasCodeBlock?: boolean;
  codeBlock?: string | null;
  options: string[];
  /** Same order as `options`; absent for attempts started before option ids. */
  optionIds?: string[];
  imageUrl: string | null;
  positiveMarks: number;
  negativeMarks: number;
  /** For numerical questions: whether only a number is accepted. */
  answerFormat?: "number" | "text";
}

export interface AttemptAnswer {
  questionId: string;
  selectedOptions: string[];
  selectedOptionIds?: string[];
  isCorrect?: boolean;
  marksAwarded?: number;
  startedAt?: string;
  answeredAt?: string;
  timeTakenSeconds?: number;
  seq?: number;
}

export interface QuizAttemptData {
  _id: string;
  quizId: string;
  userId: string;
  status: "in_progress" | "submitted" | "auto_submitted";
  totalQuestions: number;
  totalMarksObtained: number;
  startedAt: string;
  submittedAt: string | null;
  expiresAt: string | null;
  serverNow?: string;
  answers: AttemptAnswer[];
  questions: AttemptQuestion[];
  isAlreadySubmitted?: boolean;
  result?: QuizAttemptResultData;
}

export interface QuizAttemptResponse {
  success: boolean;
  message: string;
  data: QuizAttemptData;
}

export interface QuizAttemptResultAnswer {
  questionId: string;
  question: string | null;
  questionType: QuizQuestionType | null;
  hasCodeBlock?: boolean;
  codeBlock?: string | null;
  options: string[];
  correctOptions: string[];
  selectedOptions: string[];
  optionIds?: string[];
  correctOptionIds?: string[];
  selectedOptionIds?: string[];
  isCorrect: boolean;
  marksAwarded: number;
  /** null when the question no longer exists on an older attempt. */
  positiveMarks: number | null;
  negativeMarks: number | null;
  imageUrl: string | null;
  solution?: string | null;
  solutionMedia?: string | null;
  /** Topic labels of the question; absent when the server did not record them. */
  category?: string;
  subcategory?: string;
  topic?: string;
}

export type TopicStatus = "strength" | "practice" | "weakness" | "limited" | "uncategorized";

export interface TopicStats {
  category: string;
  subcategory: string;
  topic: string;
  uncategorized: boolean;
  totalQuestions: number;
  attempted: number;
  unattempted: number;
  correct: number;
  incorrect: number;
  accuracy: number | null;
  mastery: number | null;
  marksObtained: number;
  maxMarks: number;
  status: TopicStatus;
}

export interface PerformanceReport {
  totalQuestions: number;
  attempted: number;
  unattempted: number;
  correct: number;
  incorrect: number;
  accuracy: number | null;
  score: number;
  maxMarks: number | null;
  percentage: number | null;
  durationSeconds: number | null;
  topics: TopicStats[] | null;
}

export interface Recommendation {
  topic: string;
  category: string;
  subcategory: string;
  suggestion: string;
  resources: { type: string; label: string; href: string }[];
}

export interface QuizRankData {
  available: boolean;
  eligible?: boolean;
  rank?: number | null;
  totalParticipants?: number;
  percentile?: number | null;
  onlyParticipant?: boolean;
  calculatedAt: string;
}

export interface QuizAttemptResultData {
  quizTitle: string | null;
  contentSource: "snapshot" | "current";
  report: PerformanceReport;
  recommendations: Recommendation[];
  reward: { coins: number; amount: number | null; status: "paid" | "pending" | "not_applicable" | "not_recorded" };
  /** Sent with the administrator's review only. */
  rank?: QuizRankData;
  attemptId: string;
  quizId: string;
  status: "submitted" | "auto_submitted";
  totalQuestions: number;
  totalMarksObtained: number;
  startedAt: string;
  submittedAt: string;
  answers: QuizAttemptResultAnswer[];
}

export interface QuizAttemptResultResponse {
  success: boolean;
  message: string;
  data: QuizAttemptResultData;
}

export interface SaveAnswerPayload {
  questionId: string;
  selectedOptions?: string[];
  selectedOptionIds?: string[];
  startedAt?: string;
  answeredAt?: string;
  timeTakenSeconds?: number;
  seq?: number;
}
export interface SubmitAttemptPayload {
  answers: SaveAnswerPayload[];
}
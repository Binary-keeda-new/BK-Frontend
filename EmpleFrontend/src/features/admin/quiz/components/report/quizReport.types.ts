export type RewardState = {
  status: 'paid' | 'pending' | 'not_applicable' | 'not_recorded';
  coins: number;
  amount: number | null;
};

export type QuizReport = {
  quizId: string;
  /** The ranking group shown; null when there are no completed attempts. */
  version: string | null;
  versions: { version: string; label: string; attempts: number; lastSubmittedAt: string }[];
  summary: {
    totalAttempts: number;
    rankedParticipants: number;
    adminTestAttempts: number;
    totalQuestions: number;
    maxMarks: number | null;
    averageScore: number | null;
    averageTimeTakenSeconds: number | null;
  };
  questionAccuracy: {
    questionId: string;
    q: string;
    question: string;
    questionType: string;
    accuracy: number | null;
    attempted: number;
    correct: number;
    incorrect: number;
    skipped: number;
    positiveMarks: number;
    negativeMarks: number;
    correctOptions: string[];
    topic: string | null;
    options: { text: string; count: number; isCorrect: boolean }[];
    averageTimeTakenSeconds: number | null;
  }[];
  leaderboard: {
    rank: number | null;
    percentile: number | null;
    userId: string;
    email: string;
    adminTest: boolean;
    status: string;
    score: number;
    maxMarks: number | null;
    percentage: number | null;
    accuracy: number | null;
    totalQuestions: number;
    submittedAt: string | null;
    attemptId: string;
    totalTimeTakenSeconds: number | null;
    reward: RewardState;
  }[];
};

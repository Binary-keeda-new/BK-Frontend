import type { QuizReport } from './quizReport.types';

export function exportLeaderboardCsv(report: QuizReport) {
  const header = ['Rank', 'Email', 'Score', 'Max marks', 'Accuracy %', 'Percentile', 'Time (s)', 'Admin test', 'Reward'];
  const cell = (value: number | null) => (value === null ? '' : String(Math.round(value * 100) / 100));

  const rows = report.leaderboard.map((student) => [
    cell(student.rank),
    student.email,
    cell(student.score),
    cell(student.maxMarks),
    cell(student.accuracy),
    cell(student.percentile),
    cell(student.totalTimeTakenSeconds),
    student.adminTest ? 'yes' : 'no',
    student.reward.status,
  ]);

  const escapeCell = (cell: string) => {
    if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
      return `"${cell.replace(/"/g, '""')}"`;
    }
    return cell;
  };

  const csvContent = [header, ...rows]
    .map((row) => row.map(escapeCell).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `quiz-${report.quizId}-leaderboard.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
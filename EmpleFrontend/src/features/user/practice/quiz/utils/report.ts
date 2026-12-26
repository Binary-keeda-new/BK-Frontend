// Display helpers for the quiz report. All calculations come from the server.

const NUMBER = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d{1,3})?$/;

/** Same rule as the server: a plain decimal number. */
export const isValidNumber = (value: string) => NUMBER.test(value.trim());

const round = (value: number) => Math.round(value * 100) / 100;

export const formatMarks = (value: number | null | undefined) =>
  value === null || value === undefined ? "Unavailable" : String(round(value));

export const formatPercent = (value: number | null | undefined, missing = "N/A") =>
  value === null || value === undefined ? missing : `${round(value)}%`;

export function formatDuration(seconds: number | null | undefined) {
  if (seconds === null || seconds === undefined) return "Unavailable";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h) return `${h}h ${m}m ${s}s`;
  return m ? `${m}m ${s}s` : `${s}s`;
}

export const reviewPath = (pathname: string, attemptId: string) =>
  `${pathname.replace(/\/(result|review)\/?$/, "")}/review?attemptId=${encodeURIComponent(attemptId)}`;

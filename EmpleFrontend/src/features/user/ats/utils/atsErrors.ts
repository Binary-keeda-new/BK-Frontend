// Turns an ATS API failure into what the UI should say and do. Pure, so it can be unit tested.
// The backend reports whether the user was charged and whether the charge was returned; the UI must only
// promise a refund when the server says it happened (it used to claim "coins restored" for every error).

export class ATSRequestError extends Error {
  status: number;
  code?: string;
  coinsCharged: boolean;
  coinsRefunded: boolean;

  constructor(
    message: string,
    opts: { status?: number; code?: string; coinsCharged?: boolean; coinsRefunded?: boolean } = {}
  ) {
    super(message);
    this.name = 'ATSRequestError';
    this.status = opts.status ?? 0;
    this.code = opts.code;
    this.coinsCharged = Boolean(opts.coinsCharged);
    this.coinsRefunded = Boolean(opts.coinsRefunded);
  }
}

export type ATSFailureOutcome =
  | { kind: 'insufficient-coins'; message: string }
  | { kind: 'refunded'; message: string }
  | { kind: 'charged-not-refunded'; message: string }
  | { kind: 'not-charged'; message: string };

export function classifyATSFailure(err: unknown, fallback: string): ATSFailureOutcome {
  if (!(err instanceof ATSRequestError)) {
    // network failure before a response: the server never answered, so the user cannot know; do not promise anything
    const message = err instanceof Error && err.message && err.message !== 'Failed to fetch'
      ? err.message
      : 'Could not reach the server. Check your connection and try again. Your wallet balance has been refreshed.';
    return { kind: 'not-charged', message };
  }
  if (err.code === 'INSUFFICIENT_COINS' || err.status === 402) {
    return { kind: 'insufficient-coins', message: err.message };
  }
  const message = err.message || fallback;
  if (err.coinsCharged && err.coinsRefunded) return { kind: 'refunded', message };
  if (err.coinsCharged) {
    return {
      kind: 'charged-not-refunded',
      message: `${message} Your coins could not be returned automatically. Please contact support with the time of this attempt.`,
    };
  }
  return { kind: 'not-charged', message };
}

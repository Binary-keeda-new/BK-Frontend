import { describe, it, expect } from 'vitest';
import { ATSRequestError, classifyATSFailure } from './atsErrors';

describe('classifyATSFailure', () => {
  it('insufficient coins is recognised by code or HTTP 402 and never claims a refund', () => {
    expect(classifyATSFailure(new ATSRequestError('Not enough coins', { status: 402, code: 'INSUFFICIENT_COINS' }), 'x').kind).toBe('insufficient-coins');
    expect(classifyATSFailure(new ATSRequestError('Not enough', { status: 402 }), 'x').kind).toBe('insufficient-coins');
  });
  it('refund is promised only when the server confirms charge AND refund', () => {
    expect(classifyATSFailure(new ATSRequestError('down', { status: 503, coinsCharged: true, coinsRefunded: true }), 'x').kind).toBe('refunded');
  });
  it('charged but not refunded is surfaced honestly', () => {
    const o = classifyATSFailure(new ATSRequestError('down', { status: 500, coinsCharged: true, coinsRefunded: false }), 'x');
    expect(o.kind).toBe('charged-not-refunded');
    expect(o.message).toMatch(/contact support/i);
  });
  it('validation/extraction errors (never charged) do not mention refunds', () => {
    const o = classifyATSFailure(new ATSRequestError('Could not extract any text', { status: 422 }), 'x');
    expect(o.kind).toBe('not-charged');
    expect(o.message).not.toMatch(/restored|refund/i);
  });
  it('a network failure is not treated as a refund', () => {
    expect(classifyATSFailure(new TypeError('Failed to fetch'), 'x').kind).toBe('not-charged');
  });
});

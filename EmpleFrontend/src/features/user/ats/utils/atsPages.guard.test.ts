import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Source-level guards (no React testing library in this project): both ATS pages must route failures through
// classifyATSFailure and must not announce a refund unconditionally.
const dir = join(process.cwd(), 'src/features/user/ats/pages');
for (const f of ['StandardATSPage.tsx', 'AIATSPage.tsx']) {
  describe(f, () => {
    const src = readFileSync(join(dir, f), 'utf8');
    it('classifies failures before talking about coins', () => {
      expect(src).toContain('classifyATSFailure(');
      const refunds = src.split('notifyRefund(').length - 1;
      expect(refunds).toBe(1);
      expect(src.indexOf("outcome.kind === 'refunded'")).toBeLessThan(src.indexOf('notifyRefund('));
    });
    it('blocks double submission with a synchronous in-flight lock', () => {
      expect(src).toContain('inFlight.current');
    });
    it('announces a deduction only after a successful analysis', () => {
      expect(src.indexOf('notifyDeduction(')).toBeGreaterThan(src.indexOf('await analyze'));
    });
  });
}

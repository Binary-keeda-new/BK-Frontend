import { describe, expect, it } from 'vitest';
import { validateProfile } from './validation';

const base = {
  template: 'emple-classic',
  personalInfo: { fullName: 'A B', email: 'a@b.com' },
  about: { bio: 'hi' },
  education: [{ degree: 'BTech' }],
  socialLinks: { github: 'https://github.com/a', linkedin: 'https://linkedin.com/in/a' },
} as any;

describe('validateProfile', () => {
  it('is 100% for a valid profile', () => {
    const r = validateProfile(base);
    expect(r.isValid).toBe(true);
    expect(r.completionPercentage).toBe(100);
  });
  it('is not complete when a social link is not a valid URL', () => {
    const r = validateProfile({ ...base, socialLinks: { ...base.socialLinks, kaggle: 'abc' } });
    expect(r.isValid).toBe(false);
    expect(r.completionPercentage).toBeLessThan(100);
    expect(r.missingFieldsMap.social).toContain('kaggle');
  });
  it('flags an invalid email', () => {
    const r = validateProfile({ ...base, personalInfo: { fullName: 'A', email: 'nope' } });
    expect(r.missingFieldsMap.personal).toContain('email');
  });
});

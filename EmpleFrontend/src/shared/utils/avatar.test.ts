import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { getInitials, photoFromProfileEvent } from './avatar';
import { resolveImageUrl } from './imageUrl';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/features/user/profile/services/profile.service', () => ({ getMyProfile: vi.fn() }));

describe('avatar helpers', () => {
  it('builds initials from a name, an email, or falls back', () => {
    expect(getInitials('Shreya Gangwar')).toBe('SG');
    expect(getInitials('  priya  ')).toBe('P');
    expect(getInitials('Anil Kumar Rao')).toBe('AK');
    expect(getInitials('', 'abc@x.com')).toBe('AB');
    expect(getInitials(undefined, undefined)).toBe('U');
  });
  it('reads the photo from a profile-updated event; removal gives empty', () => {
    expect(photoFromProfileEvent({ profilePhoto: 'https://x/a.png' })).toBe('https://x/a.png');
    expect(photoFromProfileEvent({ profilePhoto: '' })).toBe('');
    expect(photoFromProfileEvent({})).toBe('');
    expect(photoFromProfileEvent(null)).toBe('');
  });
  it('resolves local and production S3 photo URLs', () => {
    expect(resolveImageUrl('/uploads/a.png')).toMatch(/\/uploads\/a\.png$/);
    expect(resolveImageUrl('https://b.s3.ap-south-1.amazonaws.com/p/a.png')).toBe('https://b.s3.ap-south-1.amazonaws.com/p/a.png');
  });
});

describe('Avatar rendering', () => {
  it('shows initials under a circular cover image, and initials alone with no photo', async () => {
    const { Avatar } = await import('../components/navigation/UserMenu');
    const withPhoto = renderToStaticMarkup(createElement(Avatar, { src: 'https://x/a.png', initials: 'SG' }));
    expect(withPhoto).toContain('rounded-full');
    expect(withPhoto).toContain('object-cover');
    expect(withPhoto).toContain('SG');
    const none = renderToStaticMarkup(createElement(Avatar, { src: '', initials: 'SG' }));
    expect(none).not.toContain('<img');
    expect(none).toContain('SG');
  });
});

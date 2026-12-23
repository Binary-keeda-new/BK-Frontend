import { describe, expect, it } from 'vitest';
import { getResumeDownloadHref } from './resume';

const owner = { username: 'alice', isPublished: true, resumePublic: true, resumeUrl: 'https://b/documents/x.pdf' };

describe('getResumeDownloadHref', () => {
  it('shows the button only for published + opted-in profiles with a resume', () => {
    expect(getResumeDownloadHref(owner)).toMatch(/\/api\/v1\/profile\/u\/alice\/resume$/);
    expect(getResumeDownloadHref({ ...owner, resumePublic: false })).toBeNull();
    expect(getResumeDownloadHref({ ...owner, resumePublic: undefined })).toBeNull(); // legacy records stay private
    expect(getResumeDownloadHref({ ...owner, isPublished: false })).toBeNull();
    expect(getResumeDownloadHref({ ...owner, resumeUrl: '' })).toBeNull();
    expect(getResumeDownloadHref({ ...owner, username: undefined })).toBeNull();
  });
  it('trusts the public API flag and never links the storage URL', () => {
    const pub = { username: 'bob', resumeAvailable: true };
    const href = getResumeDownloadHref(pub)!;
    expect(href).toContain('/profile/u/bob/resume');
    expect(href).not.toContain('documents/');
    expect(getResumeDownloadHref({ username: 'bob', resumeAvailable: false, resumePublic: true, isPublished: true, resumeUrl: 'x' })).toBeNull();
  });
  it('encodes the username', () => {
    expect(getResumeDownloadHref({ username: 'a/b', resumeAvailable: true })).toContain('a%2Fb');
  });
});

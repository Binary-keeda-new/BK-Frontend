import { describe, expect, it } from 'vitest';
import { isLocalhostUrl, isTemporaryBlobUrl, resolveImageUrl } from './imageUrl';

describe('imageUrl helpers', () => {
  it('detects localhost URLs but not production URLs', () => {
    expect(isLocalhostUrl('http://localhost:5000/uploads/a.png')).toBe(true);
    expect(isLocalhostUrl('http://127.0.0.1:5000/uploads/a.png')).toBe(true);
    expect(isLocalhostUrl('https://emple-uploads.s3.ap-south-1.amazonaws.com/profiles/a.png')).toBe(false);
    expect(isLocalhostUrl('https://api.emple.in/uploads/a.png')).toBe(false);
  });
  it('passes absolute https S3 URLs through untouched', () => {
    const u = 'https://emple-uploads.s3.ap-south-1.amazonaws.com/profiles/a.png';
    expect(resolveImageUrl(u)).toBe(u);
  });
  it('flags blob URLs as temporary', () => {
    expect(isTemporaryBlobUrl('blob:http://x/1')).toBe(true);
    expect(isTemporaryBlobUrl('https://x/1.png')).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { getSaveBlockReason } from './saveGuard';

describe('getSaveBlockReason (upload/save ordering)', () => {
  it('blocks while an upload is in flight', () => {
    expect(getSaveBlockReason({ uploadsInFlight: 1, profilePhoto: 'https://b.s3.ap-south-1.amazonaws.com/profiles/1.png' })).toMatch(/in progress/);
  });
  it('allows saving once the upload finished and a permanent URL is set', () => {
    expect(getSaveBlockReason({ uploadsInFlight: 0, profilePhoto: 'https://b.s3.ap-south-1.amazonaws.com/profiles/1.png' })).toBeNull();
  });
  it('never allows a blob: preview to be persisted', () => {
    expect(getSaveBlockReason({ uploadsInFlight: 0, profilePhoto: 'blob:http://localhost:3000/abc' })).toMatch(/temporary preview/);
  });
  it('allows saving with no photo, and keeps the previous photo valid after a failed upload', () => {
    expect(getSaveBlockReason({ uploadsInFlight: 0, profilePhoto: undefined })).toBeNull();
    expect(getSaveBlockReason({ uploadsInFlight: 0, profilePhoto: '/uploads/old.png' })).toBeNull();
  });
});

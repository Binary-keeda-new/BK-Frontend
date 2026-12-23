import { isTemporaryBlobUrl } from '@/shared/utils/imageUrl';

/**
 * Returns why a Save Draft / Publish request must not be sent right now, or null when it is safe.
 * An in-flight upload means the permanent URL does not exist yet; a blob: URL is only a preview.
 */
export function getSaveBlockReason(state: { uploadsInFlight: number; profilePhoto?: string | null }): string | null {
  if (state.uploadsInFlight > 0) {
    return 'An upload is still in progress. Please wait for it to finish, then save.';
  }
  if (isTemporaryBlobUrl(state.profilePhoto)) {
    return 'Profile photo is still a temporary preview. Please re-upload the photo.';
  }
  return null;
}

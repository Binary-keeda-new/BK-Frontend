import { API_BASE_URL } from '@/shared/utils/api';
import { UserProfile } from '../types';

/**
 * Where a visitor downloads the resume from, or null when no Download Resume button should show.
 * The stored resumeUrl is never linked directly: the backend issues a short-lived signed
 * redirect and only for a published portfolio whose owner enabled resume downloads.
 * The public API sets `resumeAvailable`; for the owner's own profile it is derived.
 */
export function getResumeDownloadHref(profile: Partial<UserProfile> | null | undefined): string | null {
  if (!profile?.username) return null;
  const available =
    typeof profile.resumeAvailable === 'boolean'
      ? profile.resumeAvailable
      : !!(profile.isPublished && profile.resumePublic === true && profile.resumeUrl);
  if (!available) return null;
  return `${API_BASE_URL}/api/v1/profile/u/${encodeURIComponent(profile.username)}/resume`;
}

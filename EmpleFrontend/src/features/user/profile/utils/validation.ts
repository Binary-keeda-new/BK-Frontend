import { UserProfile } from '../types';

export interface ValidationResult {
  isValid: boolean;
  missingSections: string[];
  missingFieldsMap: Record<string, string[]>;
  completionPercentage: number;
}

// Mirrors the backend's express-validator isURL / isEmail checks so the UI
// never reports a profile as ready when the API would reject it.
const URL_RE = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?([/?#]\S*)?$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isValidUrl = (v?: string | null) => !v || !v.trim() || URL_RE.test(v.trim());
export const isValidEmail = (v?: string | null) => !v || !v.trim() || EMAIL_RE.test(v.trim());

export const SOCIAL_KEYS = ['github', 'linkedin', 'leetcode', 'codeforces', 'hackerrank', 'kaggle', 'twitter', 'youtube'] as const;

export function validateProfile(profile: Partial<UserProfile>): ValidationResult {
  const missingSections: string[] = [];
  const missingFieldsMap: Record<string, string[]> = {};

  let score = 0;

  // 1. Personal Info: Full Name, Email are required. Username auto-fallback if needed.
  const personalMissing = [];
  if (!profile.personalInfo?.fullName?.trim()) personalMissing.push('fullName');
  if (!profile.personalInfo?.email?.trim() || !isValidEmail(profile.personalInfo.email)) personalMissing.push('email');
  if (!isValidUrl(profile.personalInfo?.website)) personalMissing.push('website');

  if (personalMissing.length > 0) {
    missingSections.push('personal');
    missingFieldsMap['personal'] = personalMissing;
  } else {
    score += 25;
  }

  // 2. About: Bio is required (simple non-empty check)
  const aboutMissing = [];
  if (!profile.about?.bio?.trim()) {
    aboutMissing.push('bio');
  }
  if (aboutMissing.length > 0) {
    missingSections.push('about');
    missingFieldsMap['about'] = aboutMissing;
  } else {
    score += 20;
  }

  // 3. Education: Text / at least degree or institution or branch is present
  const hasEducation = profile.education?.some(
    (e) => (e.degree?.trim() || e.institution?.trim() || e.branch?.trim())
  );
  if (!hasEducation) {
    missingSections.push('education');
    missingFieldsMap['education'] = ['education_list'];
  } else {
    score += 20;
  }

  // 4. Experience (Optional)
  if (profile.experience && profile.experience.length > 0) {
    score += 10;
  }

  // 5. Projects (Optional)
  if (profile.projects && profile.projects.length > 0) {
    score += 10;
  }

  // 6. Skills: OPTIONAL - No required skills, 0 skills is fully valid
  const hasAnySkill = profile.skills && Object.values(profile.skills).some(
    (arr) => Array.isArray(arr) && arr.length > 0
  );
  if (hasAnySkill) {
    score += 10;
  }

  // 7. Certifications (Optional)
  if (profile.certifications && profile.certifications.length > 0) {
    score += 5;
  }

  // 8. Social Links: GitHub and LinkedIn required
  const socialMissing: string[] = [];
  for (const key of SOCIAL_KEYS) {
    const v = (profile.socialLinks as Record<string, string | undefined> | undefined)?.[key];
    const required = key === 'github' || key === 'linkedin';
    if ((required && !v?.trim()) || !isValidUrl(v)) socialMissing.push(key);
  }

  if (socialMissing.length > 0) {
    missingSections.push('social');
    missingFieldsMap['social'] = socialMissing;
  } else {
    score += 20;
  }

  // 9. Resume & Media (Optional)
  if (profile.resumeUrl || profile.profilePhoto) {
    score += 5;
  }

  // 10. Template
  if (profile.template) {
    score += 5;
  }

  // If all required essential sections are filled, show 100% complete
  const isAllEssentialComplete = missingSections.length === 0;
  const completionPercentage = isAllEssentialComplete ? 100 : Math.min(95, score);

  return {
    isValid: isAllEssentialComplete,
    missingSections,
    missingFieldsMap,
    completionPercentage,
  };
}

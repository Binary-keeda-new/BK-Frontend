/**
 * Helper utilities for Job dates and application deadlines.
 * Avoids timezone off-by-one errors by extracting calendar date parts.
 */

export function parseDateToYMD(dateVal?: string | Date | null): string {
  if (!dateVal) return '';
  const str = typeof dateVal === 'string' ? dateVal : dateVal.toISOString();
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[1]}-${match[2]}-${match[3]}`;
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function formatDeadline(dateVal?: string | Date | null): string {
  if (!dateVal) return '';
  const ymd = parseDateToYMD(dateVal);
  if (!ymd) return String(dateVal);

  const [yStr, mStr, dStr] = ymd.split('-');
  const year = parseInt(yStr, 10);
  const monthIndex = parseInt(mStr, 10) - 1;
  const day = parseInt(dStr, 10);

  if (monthIndex >= 0 && monthIndex < 12 && !isNaN(day) && !isNaN(year)) {
    return `${day} ${MONTH_NAMES[monthIndex]} ${year}`;
  }

  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function getDeadlineStatus(dateVal?: string | Date | null): {
  isExpired: boolean;
  isClosingSoon: boolean;
  daysRemaining: number | null;
} {
  if (!dateVal) {
    return { isExpired: false, isClosingSoon: false, daysRemaining: null };
  }

  const ymd = parseDateToYMD(dateVal);
  if (!ymd) {
    return { isExpired: false, isClosingSoon: false, daysRemaining: null };
  }

  const [yStr, mStr, dStr] = ymd.split('-');
  const deadlineDate = new Date(parseInt(yStr, 10), parseInt(mStr, 10) - 1, parseInt(dStr, 10));

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const diffMs = deadlineDate.getTime() - today.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  return {
    isExpired: diffDays < 0,
    isClosingSoon: diffDays >= 0 && diffDays <= 5,
    daysRemaining: diffDays,
  };
}

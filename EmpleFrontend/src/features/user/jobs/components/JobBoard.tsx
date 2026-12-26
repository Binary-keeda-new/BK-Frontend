'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import React, { useState, useEffect, useMemo } from 'react';
import { Job } from '../types/jobs.types';
import { fetchJobs } from '../services/jobs.service';
import JobDetails from './JobDetails';
import InterviewExperience from './InterviewExperience';
import GovernmentJobTable from './GovernmentJobTable';
import JobSearchBar from './JobSearchBar';
import { useSession, useUser } from '@descope/nextjs-sdk/client';
import LoginGate from '@/shared/components/access/LoginGate';
import { formatDeadline, getDeadlineStatus } from '@/shared/utils/jobDate';
import { useSavedJobs } from '../hooks/useSavedJobs';
import { Briefcase, Landmark, Building2, GraduationCap, Users, ArrowLeft, Bookmark, ExternalLink, Calendar, MapPin, Building } from 'lucide-react';

// ── Helpers ───────────────────────────────────────────────────────────────────
function postedAtToMs(postedAt: string): number {
  if (!postedAt) return 0;
  const direct = Date.parse(postedAt);
  if (!isNaN(direct)) return direct;

  const now = Date.now();
  const s = postedAt.toLowerCase();
  const n = parseInt(s) || 1;
  if (s.includes('min')) return now - n * 60 * 1000;
  if (s.includes('hour')) return now - n * 60 * 60 * 1000;
  if (s.includes('day') || s.includes('d ago')) return now - n * 24 * 60 * 60 * 1000;
  if (s.includes('week')) return now - n * 7 * 24 * 60 * 60 * 1000;
  if (s.includes('month')) return now - n * 30 * 24 * 60 * 60 * 1000;
  return 0;
}

// ── Job Card for Private, Internship & Saved Jobs ──────────────────────────────
function JobCard({
  job,
  onView,
  onApply,
  isLiked,
  likePending = false,
  onToggleLike,
  showTypeBadge = false,
}: {
  job: Job;
  onView: (job: Job) => void;
  onApply: (link: string) => void;
  isLiked?: boolean;
  likePending?: boolean;
  onToggleLike?: (job: Job) => void;
  showTypeBadge?: boolean;
}) {
  const isGov = job.type === 'government';
  const isInternship = job.type === 'internship';

  const deadlineRaw = job.lastDateToApply || job.lastDate;
  const { isExpired, isClosingSoon } = getDeadlineStatus(deadlineRaw);

  let statusLabel = isInternship ? 'Internship' : isGov ? 'Government' : 'Open';
  let statusColor = isInternship ? '#c084fc' : isGov ? '#60a5fa' : '#22c55e';
  let statusBg = isInternship ? 'rgba(168,85,247,0.12)' : isGov ? 'rgba(59,130,246,0.12)' : 'rgba(34,197,94,0.1)';

  if (deadlineRaw) {
    if (isExpired) {
      statusLabel = 'Closed';
      statusColor = '#ef4444';
      statusBg = 'rgba(239,68,68,0.1)';
    } else if (isClosingSoon) {
      statusLabel = 'Closing Soon';
      statusColor = '#f59e0b';
      statusBg = 'rgba(245,158,11,0.1)';
    }
  }

  // Company initials avatar
  const initials = (job.company || 'JB').split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase();

  return (
    <article
      style={{
        background: 'var(--surface,#161820)',
        border: '1px solid var(--border,rgba(255,255,255,0.07))',
        borderRadius: 16,
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        transition: 'transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)';
        (e.currentTarget as HTMLElement).style.borderColor = 'rgba(241,90,34,0.4)';
        (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.35)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border,rgba(255,255,255,0.07))';
        (e.currentTarget as HTMLElement).style.boxShadow = 'none';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'var(--surface2,#1e2028)',
              border: '1px solid var(--border,rgba(255,255,255,0.07))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: 15,
              color: 'var(--orange,#f15a22)',
              flexShrink: 0,
            }}
          >
            {initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <h3
              style={{
                margin: 0,
                fontSize: 15,
                fontWeight: 700,
                color: 'var(--text,#f0f0f4)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={job.title}
            >
              {job.title}
            </h3>
            <p
              style={{
                margin: 0,
                fontSize: 13,
                color: 'var(--muted,#8a8a9a)',
                fontWeight: 500,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={job.company}
            >
              {job.company}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          {showTypeBadge && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '3px 9px',
                borderRadius: 20,
                background: isGov ? 'rgba(59,130,246,0.12)' : 'rgba(241,90,34,0.12)',
                color: isGov ? '#60a5fa' : '#f15a22',
                border: `1px solid ${isGov ? 'rgba(59,130,246,0.3)' : 'rgba(241,90,34,0.3)'}`,
              }}
            >
              {isGov ? 'Gov' : isInternship ? 'Internship' : 'Private'}
            </span>
          )}

          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: '3px 9px',
              borderRadius: 20,
              background: statusBg,
              color: statusColor,
            }}
          >
            {statusLabel}
          </span>

          {onToggleLike && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike(job);
              }}
              aria-label={isLiked ? 'Remove from Saved Jobs' : 'Save Job'}
              title={isLiked ? 'Remove from Saved Jobs' : 'Save Job'}
              aria-pressed={!!isLiked}
              disabled={likePending}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: likePending ? 'wait' : 'pointer',
                opacity: likePending ? 0.5 : 1,
                padding: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isLiked ? 'var(--orange,#f15a22)' : 'var(--muted,#8a8a9a)',
                borderRadius: 8,
                transition: 'background 0.15s ease, color 0.15s ease',
              }}
              onMouseEnter={(e) => { if (!likePending) { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.08)'; if (!isLiked) (e.currentTarget as HTMLElement).style.color = 'var(--text,#f0f0f4)'; } }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = isLiked ? 'var(--orange,#f15a22)' : 'var(--muted,#8a8a9a)'; }}
            >
              <Bookmark size={20} strokeWidth={2} fill={isLiked ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
        {job.location && (
          <span style={{ fontSize: 12, color: 'var(--muted,#8a8a9a)', display: 'flex', alignItems: 'center', gap: 4 }}>
            📍 {job.location}
          </span>
        )}
        {job.salary && (
          <span style={{ fontSize: 12, color: '#22c55e', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
            💰 {job.salary}
          </span>
        )}
        {deadlineRaw && (
          <span style={{ fontSize: 12, color: '#f59e0b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
            📅 Last Date: {formatDeadline(deadlineRaw)}
          </span>
        )}
      </div>

      <p
        style={{
          margin: '0 0 14px',
          fontSize: 13,
          color: 'var(--muted2,#6e7180)',
          lineHeight: 1.5,
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {job.description}
      </p>

      {job.tags && job.tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 14 }}>
          {job.tags.slice(0, 3).map((tag: string) => (
            <span
              key={tag}
              style={{
                fontSize: 11,
                padding: '3px 9px',
                borderRadius: 20,
                background: 'var(--surface2,#1e2028)',
                color: 'var(--muted,#8a8a9a)',
                border: '1px solid var(--border,rgba(255,255,255,0.07))',
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div style={{ flex: 1 }} />

      <div style={{ marginTop: 'auto', paddingTop: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 12, color: 'var(--muted,#8a8a9a)' }}>{job.postedAt}</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {job.applyLink && (
            <button
              onClick={() => { if (!isExpired) onApply(job.applyLink); }}
              disabled={isExpired}
              title={isExpired ? 'Applications for this job have closed' : undefined}
              style={{
                flex: 1,
                padding: '9px 0',
                borderRadius: 9,
                background: 'var(--orange,#f15a22)',
                color: '#fff',
                fontSize: 13,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
                border: 'none',
                cursor: isExpired ? 'not-allowed' : 'pointer',
                opacity: isExpired ? 0.45 : 1,
              }}
            >
              Apply Now
            </button>
          )}
          <button
            onClick={() => onView(job)}
            style={{
              padding: '9px 14px',
              borderRadius: 9,
              background: 'var(--surface2,#1e2028)',
              border: '1px solid var(--border,rgba(255,255,255,0.07))',
              color: 'var(--text,#f0f0f4)',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              flex: job.applyLink ? undefined : 1,
            }}
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}

// ── Main JobBoard Component ───────────────────────────────────────────────────
export default function JobBoard({ initialJobId }: { initialJobId?: string }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const { isAuthenticated } = useSession() as { isAuthenticated: boolean };
  const { user } = useUser() as { user?: { userId?: string; email?: string; loginIds?: string[] } };
  // Identifies the signed-in account so saved-job state is reset when the account changes.
  const accountKey = isAuthenticated ? (user?.userId || user?.email || user?.loginIds?.[0] || 'session') : null;
  const [showLoginModal, setShowLoginModal] = useState(false);

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Active Category: null (landing), 'private_group', or 'government'
  const [activeCategory, setActiveCategory] = useState<'private_group' | 'government' | null>(() => {
    const p = searchParams?.get('cat');
    if (p === 'government') return 'government';
    if (p === 'private_group') return 'private_group';
    return null;
  });

  // Sub-selection under private_group: 'private' | 'internship' | 'interview' | 'saved'
  const [privateSubCategory, setPrivateSubCategory] = useState<'private' | 'internship' | 'interview' | 'saved'>(() => {
    const sub = searchParams?.get('sub');
    if (sub === 'internship' || sub === 'interview' || sub === 'saved') return sub;
    const f = searchParams?.get('filter');
    if (f === 'internship') return 'internship';
    if (f === 'saved') return 'saved';
    return 'private';
  });

  // Filter under government: 'all' | 'saved'
  const [govSubTab, setGovSubTab] = useState<'all' | 'saved'>('all');

  // Search query states
  const [privateSearchQuery, setPrivateSearchQuery] = useState('');
  const [govSearchQuery, setGovSearchQuery] = useState('');

  // Saved jobs live on the server (per account), so they persist across refresh, logout/login and devices.
  const {
    ids: savedJobIds,
    pending: savedPending,
    error: saveError,
    clearError: clearSaveError,
    toggle: toggleSaved,
    reload: reloadSaved,
    legacyCount,
    legacyMessage,
    clearLegacyMessage,
    importLegacy,
    dismissLegacy,
  } = useSavedJobs(isAuthenticated, accountKey, () => setShowLoginModal(true));

  const toggleSaveJob = (job: Job) => {
    const id = job.id || job._id || '';
    if (!id) return;
    toggleSaved(id);
  };
  const isSavePending = (job: Job) => savedPending.has(job.id || job._id || '');

  // Re-sync when a Saved Jobs tab is opened so jobs removed by an admin or the expiry job disappear immediately.
  useEffect(() => {
    if (privateSubCategory === 'saved' || govSubTab === 'saved') reloadSaved();
  }, [privateSubCategory, govSubTab, reloadSaved]);

  const handleApply = (link: string) => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
    } else {
      window.open(link, '_blank');
    }
  };

  // URL Sync
  useEffect(() => {
    if (!pathname || pathname !== '/jobs') return;
    const params = new URLSearchParams();
    if (activeCategory) {
      params.set('cat', activeCategory);
      if (activeCategory === 'private_group') {
        params.set('sub', privateSubCategory);
      }
    }
    const query = params.toString();
    const currentQuery = searchParams?.toString() || '';
    if (query !== currentQuery) {
      const targetUrl = query ? `${pathname}?${query}` : pathname;
      router.replace(targetUrl, { scroll: false });
    }
  }, [activeCategory, privateSubCategory, pathname, router, searchParams]);

  useEffect(() => {
    fetchJobs()
      .then((res: unknown) => {
        let fetchedJobs: Job[] = [];
        const resObj = res as { data?: Job[]; jobs?: Job[] } | Job[];
        if (Array.isArray(resObj)) {
          fetchedJobs = resObj;
        } else if (Array.isArray(resObj?.data)) {
          fetchedJobs = resObj.data;
        } else if (Array.isArray(resObj?.jobs)) {
          fetchedJobs = resObj.jobs;
        }

        fetchedJobs = fetchedJobs.map((j) => {
          const item = j as Job & { _id?: string; createdAt?: string; lastActivityAt?: string; lastUpdated?: string };
          return {
            ...item,
            id: item.id || item._id || '',
            location: item.location || '',
            salary: item.salary || '',
            lastDateToApply: item.lastDateToApply || item.lastDate || '',
            lastDate: item.lastDate || item.lastDateToApply || '',
            lastActivityAt: item.lastActivityAt || item.lastUpdated || item.createdAt || '',
            postedAt: item.postedAt || (item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Recently'),
          };
        });

        setJobs(fetchedJobs);

        if (initialJobId) {
          const found = fetchedJobs.find(
            (j) => j.id === initialJobId || (j._id && j._id === initialJobId) || j.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === initialJobId
          );
          if (found) setSelectedJob(found);
        }
      })
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, [initialJobId]);

  // Sorting Government Jobs by latest activity (lastActivityAt DESC)
  const sortedGovJobs = useMemo(() => {
    const gov = jobs.filter((j) => j.type === 'government');
    return gov.sort((a, b) => {
      const timeA = a.lastActivityAt ? new Date(a.lastActivityAt).getTime() : postedAtToMs(a.postedAt);
      const timeB = b.lastActivityAt ? new Date(b.lastActivityAt).getTime() : postedAtToMs(b.postedAt);
      return timeB - timeA;
    });
  }, [jobs]);

  // Private & Internship jobs sorted newest first by createdAt / postedAt with search filtering
  const privateJobs = useMemo(() => {
    let list = jobs.filter((j) => j.type === 'private');
    if (privateSearchQuery.trim()) {
      const q = privateSearchQuery.toLowerCase().trim();
      list = list.filter((j) => {
        return (
          j.title?.toLowerCase().includes(q) ||
          j.company?.toLowerCase().includes(q) ||
          j.location?.toLowerCase().includes(q) ||
          j.tags?.some((t) => t.toLowerCase().includes(q)) ||
          j.description?.toLowerCase().includes(q)
        );
      });
    }
    return list.sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : postedAtToMs(a.postedAt);
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : postedAtToMs(b.postedAt);
      return timeB - timeA;
    });
  }, [jobs, privateSearchQuery]);

  const internshipJobs = useMemo(() => {
    let list = jobs.filter((j) => j.type === 'internship');
    if (privateSearchQuery.trim()) {
      const q = privateSearchQuery.toLowerCase().trim();
      list = list.filter((j) => {
        return (
          j.title?.toLowerCase().includes(q) ||
          j.company?.toLowerCase().includes(q) ||
          j.location?.toLowerCase().includes(q) ||
          j.tags?.some((t) => t.toLowerCase().includes(q)) ||
          j.description?.toLowerCase().includes(q)
        );
      });
    }
    return list.sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : postedAtToMs(a.postedAt);
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : postedAtToMs(b.postedAt);
      return timeB - timeA;
    });
  }, [jobs, privateSearchQuery]);

  // Saved / Liked Private & Internship Jobs
  const savedPrivateJobs = useMemo(() => {
    let list = jobs.filter((j) => (j.type === 'private' || j.type === 'internship') && savedJobIds.includes(j.id || j._id || ''));
    if (privateSearchQuery.trim()) {
      const q = privateSearchQuery.toLowerCase().trim();
      list = list.filter((j) => {
        return (
          j.title?.toLowerCase().includes(q) ||
          j.company?.toLowerCase().includes(q) ||
          j.location?.toLowerCase().includes(q) ||
          j.tags?.some((t) => t.toLowerCase().includes(q)) ||
          j.description?.toLowerCase().includes(q)
        );
      });
    }
    return list.sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : postedAtToMs(a.postedAt);
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : postedAtToMs(b.postedAt);
      return timeB - timeA;
    });
  }, [jobs, savedJobIds, privateSearchQuery]);

  // Count of saved private & internship jobs
  const savedPrivateJobsCount = useMemo(() => {
    return jobs.filter((j) => (j.type === 'private' || j.type === 'internship') && savedJobIds.includes(j.id || j._id || '')).length;
  }, [jobs, savedJobIds]);

  // Count of saved government jobs
  const savedGovJobsCount = useMemo(() => {
    return jobs.filter((j) => j.type === 'government' && savedJobIds.includes(j.id || j._id || '')).length;
  }, [jobs, savedJobIds]);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '28px 24px' }}>
      {saveError && (
        <div
          role="alert"
          style={{
            position: 'fixed', top: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 99998,
            maxWidth: 'min(520px, calc(100vw - 32px))', padding: '10px 14px', borderRadius: 10,
            background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.35)', color: '#fca5a5',
            fontSize: 13, display: 'flex', alignItems: 'center', gap: 10,
          }}
        >
          <span>{saveError}</span>
          <button onClick={clearSaveError} aria-label="Dismiss" style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 16 }}>&times;</button>
        </div>
      )}
      {isAuthenticated && (legacyCount > 0 || legacyMessage) && (
        <div
          role="status"
          style={{
            maxWidth: 720, margin: '0 auto 16px', padding: '12px 14px', borderRadius: 12,
            background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)', color: '#bfdbfe',
            fontSize: 13, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
          }}
        >
          {legacyCount > 0 ? (
            <>
              <span style={{ flex: 1, minWidth: 200 }}>
                {legacyCount} job(s) were saved in this browser before accounts existed. They are not tied to any account.
                Add them to your saved jobs?
              </span>
              <button onClick={importLegacy} style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: 'var(--orange,#f15a22)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Add to my account</button>
              <button onClick={dismissLegacy} style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: 'inherit', cursor: 'pointer' }}>Discard</button>
            </>
          ) : (
            <>
              <span style={{ flex: 1 }}>{legacyMessage}</span>
              <button onClick={clearLegacyMessage} aria-label="Dismiss" style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 16 }}>&times;</button>
            </>
          )}
        </div>
      )}
      {selectedJob && (
        <JobDetails
          job={selectedJob}
          onApply={handleApply}
          isSaved={savedJobIds.includes(selectedJob.id || selectedJob._id || '')}
          savePending={isSavePending(selectedJob)}
          onToggleSave={() => toggleSaveJob(selectedJob)}
          onBack={() => {
            setSelectedJob(null);
            if (initialJobId) {
              window.history.pushState({}, '', '/jobs');
            }
          }}
        />
      )}

      {/* ── VIEW 1: LANDING OVERVIEW (Category Cards) ── */}
      {activeCategory === null && (
        <div>
          {/* Header */}
          <div style={{ marginBottom: 28 }}>
            <h1
              style={{
                fontFamily: 'var(--font-syne, sans-serif)',
                fontSize: 26,
                fontWeight: 800,
                color: 'var(--text,#f0f0f4)',
                letterSpacing: '-0.02em',
                margin: 0,
              }}
            >
              Job Board
            </h1>
            <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted2,#6e7180)' }}>
              Explore private careers, internships, interview experiences, and government notifications
            </p>
          </div>

          {/* Category Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '22px' }}>
            {/* Card 1: Private / Internship / Interview Experience */}
            <div
              onClick={() => setActiveCategory('private_group')}
              style={{
                background: 'var(--surface,#161820)',
                border: '1px solid var(--border,rgba(255,255,255,0.07))',
                borderRadius: '16px',
                padding: '26px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.border = '1px solid #f15a22';
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(241,90,34,0.25)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.border = '1px solid var(--border,rgba(255,255,255,0.07))';
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                (e.currentTarget as HTMLElement).style.boxShadow = 'none';
              }}
            >
              {/* Icon */}
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '14px',
                  background: 'rgba(241,90,34,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#f15a22',
                  marginBottom: '18px',
                }}
              >
                <Briefcase size={26} strokeWidth={2.2} />
              </div>

              {/* Title */}
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text,#f0f0f4)', marginBottom: '8px' }}>
                Private / Internship / Interview Experience
              </h2>

              {/* Description */}
              <p style={{ fontSize: '13.5px', color: 'var(--muted2,#6e7180)', marginBottom: '20px', lineHeight: 1.55, flexGrow: 1 }}>
                Explore corporate jobs across tech, startup internships, and verified interview questions & experiences shared by candidates.
              </p>

              {/* Badges / Topics */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '4px 11px',
                    borderRadius: '999px',
                    background: 'rgba(241,90,34,0.12)',
                    color: '#f15a22',
                    border: '1px solid rgba(241,90,34,0.3)',
                  }}
                >
                  Private Jobs ({jobs.filter((j) => j.type === 'private').length})
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '4px 11px',
                    borderRadius: '999px',
                    background: 'rgba(168,85,247,0.12)',
                    color: '#a855f7',
                    border: '1px solid rgba(168,85,247,0.3)',
                  }}
                >
                  Internships ({jobs.filter((j) => j.type === 'internship').length})
                </span>
                {savedPrivateJobsCount > 0 && (
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      padding: '4px 11px',
                      borderRadius: '999px',
                      background: 'rgba(241,90,34,0.12)',
                      color: '#fb7a3c',
                      border: '1px solid rgba(241,90,34,0.3)',
                    }}
                  >
                    Saved ({savedPrivateJobsCount})
                  </span>
                )}
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '4px 11px',
                    borderRadius: '999px',
                    background: 'rgba(59,130,246,0.12)',
                    color: '#3b82f6',
                    border: '1px solid rgba(59,130,246,0.3)',
                  }}
                >
                  Interview Experiences
                </span>
              </div>
            </div>

            {/* Card 2: Government */}
            <div
              onClick={() => setActiveCategory('government')}
              style={{
                background: 'var(--surface,#161820)',
                border: '1px solid var(--border,rgba(255,255,255,0.07))',
                borderRadius: '16px',
                padding: '26px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.border = '1px solid #3b82f6';
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(59,130,246,0.25)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.border = '1px solid var(--border,rgba(255,255,255,0.07))';
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                (e.currentTarget as HTMLElement).style.boxShadow = 'none';
              }}
            >
              {/* Icon */}
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '14px',
                  background: 'rgba(59,130,246,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#3b82f6',
                  marginBottom: '18px',
                }}
              >
                <Landmark size={26} strokeWidth={2.2} />
              </div>

              {/* Title */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text,#f0f0f4)', margin: 0 }}>
                  Government
                </h2>
                {sortedGovJobs.length > 0 && (
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: '999px',
                      background: 'rgba(59,130,246,0.15)',
                      color: '#60a5fa',
                      border: '1px solid rgba(59,130,246,0.3)',
                    }}
                  >
                    {sortedGovJobs.length} Active
                  </span>
                )}
              </div>

              {/* Description */}
              <p style={{ fontSize: '13.5px', color: 'var(--muted2,#6e7180)', marginBottom: '20px', lineHeight: 1.55, flexGrow: 1 }}>
                Live PSU, Central and State government notifications organized by Results, Admit Cards, and Latest Notifications.
              </p>

              {/* Badges / Topics */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '4px 11px',
                    borderRadius: '999px',
                    background: 'rgba(16,185,129,0.12)',
                    color: '#34d399',
                    border: '1px solid rgba(16,185,129,0.3)',
                  }}
                >
                  Results
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '4px 11px',
                    borderRadius: '999px',
                    background: 'rgba(245,158,11,0.12)',
                    color: '#fbbf24',
                    border: '1px solid rgba(245,158,11,0.3)',
                  }}
                >
                  Admit Cards
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '4px 11px',
                    borderRadius: '999px',
                    background: 'rgba(59,130,246,0.12)',
                    color: '#60a5fa',
                    border: '1px solid rgba(59,130,246,0.3)',
                  }}
                >
                  Latest Jobs
                </span>
                {savedGovJobsCount > 0 && (
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      padding: '4px 11px',
                      borderRadius: '999px',
                      background: 'rgba(241,90,34,0.12)',
                      color: '#fb7a3c',
                      border: '1px solid rgba(241,90,34,0.3)',
                    }}
                  >
                    Saved ({savedGovJobsCount})
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── VIEW 2: DEDICATED SEPARATE WINDOW FOR PRIVATE / INTERNSHIP / INTERVIEW ── */}
      {activeCategory === 'private_group' && (
        <div>
          {/* Header with single Back arrow and sub-category tabs */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-white/5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveCategory(null)}
                aria-label="Back to all job categories"
                title="Back to all job categories"
                className="w-10 h-10 rounded-xl bg-[var(--surface2,#1e2028)] border border-[var(--border,rgba(255,255,255,0.08))] flex items-center justify-center text-gray-300 hover:text-white hover:border-[var(--orange,#f15a22)] hover:bg-white/5 transition-all cursor-pointer shadow-sm"
              >
                <ArrowLeft size={18} />
              </button>

              <div>
                <h1 className="text-xl font-bold text-white tracking-tight m-0">
                  Private / Internship / Interview Experience
                </h1>
                <p className="text-xs text-[var(--muted,#8a8a9a)] m-0 mt-0.5">
                  Browse corporate jobs, internships, and interview guides
                </p>
              </div>
            </div>

            {/* Sub-options: Private, Internship, Saved Jobs, Interview Experience */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setPrivateSubCategory('private')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  privateSubCategory === 'private'
                    ? 'bg-[var(--orange,#f15a22)] text-white border-[var(--orange,#f15a22)] shadow-md'
                    : 'bg-[var(--surface2,#1e2028)] text-gray-300 border-[var(--border,rgba(255,255,255,0.07))] hover:text-white'
                }`}
              >
                <Building2 size={14} />
                <span>Private ({jobs.filter((j) => j.type === 'private').length})</span>
              </button>

              <button
                type="button"
                onClick={() => setPrivateSubCategory('internship')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  privateSubCategory === 'internship'
                    ? 'bg-purple-600 text-white border-purple-500 shadow-md'
                    : 'bg-[var(--surface2,#1e2028)] text-gray-300 border-[var(--border,rgba(255,255,255,0.07))] hover:text-white'
                }`}
              >
                <GraduationCap size={14} />
                <span>Internship ({jobs.filter((j) => j.type === 'internship').length})</span>
              </button>

              <button
                type="button"
                onClick={() => setPrivateSubCategory('saved')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  privateSubCategory === 'saved'
                    ? 'bg-[var(--orange,#f15a22)] text-white border-[var(--orange,#f15a22)] shadow-md'
                    : 'bg-[var(--surface2,#1e2028)] text-gray-300 border-[var(--border,rgba(255,255,255,0.07))] hover:text-white'
                }`}
              >
                <Bookmark size={14} fill={privateSubCategory === 'saved' ? 'currentColor' : 'none'} className={privateSubCategory === 'saved' ? 'text-white' : 'text-[var(--orange,#f15a22)]'} aria-hidden="true" />
                <span>Saved Jobs ({savedPrivateJobsCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setPrivateSubCategory('interview')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  privateSubCategory === 'interview'
                    ? 'bg-blue-600 text-white border-blue-500 shadow-md'
                    : 'bg-[var(--surface2,#1e2028)] text-gray-300 border-[var(--border,rgba(255,255,255,0.07))] hover:text-white'
                }`}
              >
                <Users size={14} />
                <span>Interview Experience</span>
              </button>
            </div>
          </div>

          {/* Search Bar for Private / Internship / Saved Jobs — Styled identically to Tech Shop Search */}
          {privateSubCategory !== 'interview' && (
            <div className="mb-6 max-w-md">
              <JobSearchBar
                value={privateSearchQuery}
                onChange={setPrivateSearchQuery}
                placeholder={`Search ${privateSubCategory === 'internship' ? 'internships' : privateSubCategory === 'saved' ? 'saved jobs' : 'private jobs'}...`}
              />
            </div>
          )}

          {/* Content Area */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  border: '3px solid var(--border)',
                  borderTopColor: 'var(--orange)',
                  borderRadius: '50%',
                  animation: 'spin 0.7s linear infinite',
                  margin: '0 auto 12px',
                }}
              />
              <p style={{ margin: 0, fontSize: 14 }}>Loading opportunities…</p>
            </div>
          ) : (
            <>
              {/* Private Jobs List */}
              {privateSubCategory === 'private' && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
                  {privateJobs.length === 0 ? (
                    <div className="col-span-full py-16 text-center text-sm text-[var(--muted,#8a8a9a)] border border-dashed border-white/10 rounded-2xl">
                      No private job postings available at this moment.
                    </div>
                  ) : (
                    privateJobs.map((job, index) => (
                      <JobCard
                        key={job.id ?? `${job.title}-${index}`}
                        job={job}
                        onView={setSelectedJob}
                        onApply={handleApply}
                        isLiked={savedJobIds.includes(job.id || job._id || '')}
                        likePending={isSavePending(job)}
                        onToggleLike={toggleSaveJob}
                      />
                    ))
                  )}
                </div>
              )}

              {/* Internships List */}
              {privateSubCategory === 'internship' && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
                  {internshipJobs.length === 0 ? (
                    <div className="col-span-full py-16 text-center text-sm text-[var(--muted,#8a8a9a)] border border-dashed border-white/10 rounded-2xl">
                      No internship opportunities available at this moment.
                    </div>
                  ) : (
                    internshipJobs.map((job, index) => (
                      <JobCard
                        key={job.id ?? `${job.title}-${index}`}
                        job={job}
                        onView={setSelectedJob}
                        onApply={handleApply}
                        isLiked={savedJobIds.includes(job.id || job._id || '')}
                        likePending={isSavePending(job)}
                        onToggleLike={toggleSaveJob}
                      />
                    ))
                  )}
                </div>
              )}

              {/* Liked / Saved Private Jobs List */}
              {privateSubCategory === 'saved' && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
                  {savedPrivateJobs.length === 0 ? (
                    <div className="col-span-full py-16 text-center text-sm text-[var(--muted,#8a8a9a)] border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-[var(--orange,#f15a22)]/10 border border-[var(--orange,#f15a22)]/20 flex items-center justify-center text-[var(--orange,#f15a22)]">
                        <Bookmark size={24} aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-base font-bold text-white m-0">No Saved Jobs</p>
                        <p className="text-xs text-gray-500 mt-1 m-0">Click the bookmark icon on any private job or internship to save it here. Saved jobs are removed automatically when they are taken down.</p>
                      </div>
                    </div>
                  ) : (
                    savedPrivateJobs.map((job, index) => (
                      <JobCard
                        key={job.id ?? `${job.title}-${index}`}
                        job={job}
                        onView={setSelectedJob}
                        onApply={handleApply}
                        isLiked={true}
                        likePending={isSavePending(job)}
                        onToggleLike={toggleSaveJob}
                      />
                    ))
                  )}
                </div>
              )}

              {/* Interview Experiences */}
              {privateSubCategory === 'interview' && (
                <InterviewExperience onBack={() => setPrivateSubCategory('private')} />
              )}
            </>
          )}
        </div>
      )}

      {/* ── VIEW 3: DEDICATED SEPARATE WINDOW FOR GOVERNMENT (Table with Results | Admit Card | Latest Job) ── */}
      {activeCategory === 'government' && (
        <div>
          {/* Header with single Back arrow and filter tabs + search in one clean row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pb-4 border-b border-white/5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveCategory(null)}
                aria-label="Back to all job categories"
                title="Back to all job categories"
                className="w-10 h-10 rounded-xl bg-[var(--surface2,#1e2028)] border border-[var(--border,rgba(255,255,255,0.08))] flex items-center justify-center text-gray-300 hover:text-white hover:border-blue-500 hover:bg-white/5 transition-all cursor-pointer shadow-sm flex-shrink-0"
              >
                <ArrowLeft size={18} />
              </button>

              <div>
                <h1 className="text-xl font-bold text-white tracking-tight m-0 flex items-center gap-2.5">
                  <Landmark size={20} className="text-blue-400" />
                  <span>Government Jobs & Notifications</span>
                </h1>
                <p className="text-xs text-[var(--muted,#8a8a9a)] m-0 mt-0.5">
                  Track official examination results, admit cards, and latest job postings
                </p>
              </div>
            </div>

            {/* Controls in one clean matching row: [All (N)] [Saved Jobs (N)] [Search Bar] */}
            <div className="flex items-center gap-3 w-full lg:w-auto">
              <div className="flex items-center p-1 bg-[var(--surface,#161820)] border border-[var(--border,rgba(255,255,255,0.08))] rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={() => setGovSubTab('all')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    govSubTab === 'all'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-[var(--muted,#8a8a9a)] hover:text-white'
                  }`}
                >
                  <Landmark size={14} />
                  <span>All ({sortedGovJobs.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setGovSubTab('saved')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    govSubTab === 'saved'
                      ? 'bg-[var(--orange,#f15a22)] text-white shadow-sm'
                      : 'text-[var(--muted,#8a8a9a)] hover:text-white'
                  }`}
                >
                  <Bookmark size={14} fill={govSubTab === 'saved' ? 'currentColor' : 'none'} className={govSubTab === 'saved' ? 'text-white' : 'text-[var(--orange,#f15a22)]'} aria-hidden="true" />
                  <span>Saved Jobs ({savedGovJobsCount})</span>
                </button>
              </div>

              {/* Search Bar matching website UI & theme */}
              <div className="flex-1 lg:w-72 min-w-[200px]">
                <JobSearchBar
                  value={govSearchQuery}
                  onChange={setGovSearchQuery}
                  placeholder="Search notifications, exams, PSU..."
                />
              </div>
            </div>
          </div>

          {/* Content Area: Modern Table Layout */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  border: '3px solid var(--border)',
                  borderTopColor: '#3b82f6',
                  borderRadius: '50%',
                  animation: 'spin 0.7s linear infinite',
                  margin: '0 auto 12px',
                }}
              />
              <p style={{ margin: 0, fontSize: 14 }}>Loading government notifications…</p>
            </div>
          ) : (
            <GovernmentJobTable
              jobs={sortedGovJobs}
              searchQuery={govSearchQuery}
              onViewJob={setSelectedJob}
              onApply={handleApply}
              savedJobIds={savedJobIds}
              pendingSaveIds={savedPending}
              onToggleSave={toggleSaveJob}
              showOnlyLiked={govSubTab === 'saved'}
            />
          )}
        </div>
      )}

      {showLoginModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '20px',
          }}
        >
          <div style={{ position: 'relative', width: '100%', maxWidth: '500px' }}>
            <button
              onClick={() => setShowLoginModal(false)}
              style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                background: 'transparent',
                border: 'none',
                color: 'var(--muted2)',
                fontSize: '24px',
                cursor: 'pointer',
                zIndex: 10,
              }}
            >
              &times;
            </button>
            <LoginGate
              title="Free Account Required"
              message="Create a free Emple account to access this feature and unlock full opportunities."
            />
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';

import React, { useState, useEffect, useMemo } from 'react';
import { Job, FilterType } from '../types/jobs.types';
import { fetchJobs} from '../services/jobs.service';
import JobDetails from './JobDetails';
import InterviewExperience from './InterviewExperience';
import { useSession } from '@descope/nextjs-sdk/client';
import LoginGate from '@/shared/components/access/LoginGate';
import { formatDeadline, getDeadlineStatus } from '@/shared/utils/jobDate';

// ── Helpers ───────────────────────────────────────────────────────────────────
// Convert "2d ago", "1 week ago", "3 months ago" → sortable number (ms from epoch, estimated)
function postedAtToMs(postedAt: string): number {
  if (!postedAt) return 0;
  // If it looks like a real date string, parse directly
  const direct = Date.parse(postedAt);
  if (!isNaN(direct)) return direct;

  const now = Date.now();
  const s = postedAt.toLowerCase();
  const n = parseInt(s) || 1;
  if (s.includes('min'))   return now - n * 60 * 1000;
  if (s.includes('hour'))  return now - n * 60 * 60 * 1000;
  if (s.includes('day') || s.includes('d ago')) return now - n * 24 * 60 * 60 * 1000;
  if (s.includes('week'))  return now - n * 7 * 24 * 60 * 60 * 1000;
  if (s.includes('month')) return now - n * 30 * 24 * 60 * 60 * 1000;
  return 0;
}

// Dropdown style reused across all 3 selects
const dropdownStyle: React.CSSProperties = {
  padding: '7px 28px 7px 12px',
  borderRadius: 8,
  border: '1px solid var(--border)',
  background: 'var(--surface2)',
  color: 'var(--muted)',
  fontSize: 13,
  fontWeight: 500,
  cursor: 'pointer',
  appearance: 'none',
  WebkitAppearance: 'none',
  backgroundImage: `url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%23666' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 10px center',
  outline: 'none',
  minWidth: 110,
};

// ── Job Card ──────────────────────────────────────────────────────────────────
function JobCard({ job, onView, onApply }: { job: Job; onView: (job: Job) => void; onApply: (link: string) => void }) {
  const isGov = job.type === 'government';
  const releasedCount = job.stages?.filter(s => s.status === 'released').length ?? 0;
  const totalCount = job.stages?.length ?? 0;

  const deadlineRaw = job.lastDateToApply || job.lastDate;
  const { isExpired, isClosingSoon } = getDeadlineStatus(deadlineRaw);

  let statusLabel = 'Open';
  let statusColor = '#22c55e';
  let statusBg = 'rgba(34,197,94,0.1)';

  if (isGov && deadlineRaw) {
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
  const initials = job.company.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();

  return (
    <article
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 280,
        transition: 'border-color 0.2s, box-shadow 0.2s',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'rgba(241,90,34,0.35)';
        (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 24px rgba(241,90,34,0.08)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
        (e.currentTarget as HTMLElement).style.boxShadow = 'none';
      }}
    >
      {/* ── TOP: avatar + title + status ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
        {/* Avatar */}
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 11,
            background: isGov ? 'rgba(59,130,246,0.1)' : 'var(--orange-dim)',
            border: `1px solid ${isGov ? 'rgba(59,130,246,0.2)' : 'rgba(241,90,34,0.2)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 14,
            fontWeight: 800,
            color: isGov ? '#60a5fa' : 'var(--orange)',
            flexShrink: 0,
            letterSpacing: '-0.01em',
          }}
        >
          {initials}
        </div>

        {/* Title + company */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3
            style={{
              margin: '0 0 3px',
              fontSize: 15,
              fontWeight: 700,
              color: 'var(--text)',
              lineHeight: 1.3,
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
              color: 'var(--muted)',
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

        {/* Status badge */}
        <span
          style={{
            flexShrink: 0,
            fontSize: 11,
            fontWeight: 700,
            padding: '4px 9px',
            borderRadius: 20,
            background: statusBg,
            color: statusColor,
            border: `1px solid ${statusColor}33`,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: statusColor, display: 'inline-block' }} />
          {statusLabel}
        </span>
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ height: 1, background: 'var(--border)', marginBottom: 14 }} />

      {/* ── MIDDLE: info rows ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
        {/* Location */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, color: 'var(--muted)', width: 16, textAlign: 'center' }}>📍</span>
          <span
            style={{ fontSize: 13, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            title={job.location || 'Location not specified'}
          >
            {job.location || 'Location not specified'}
          </span>
        </div>
        {/* Salary */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, color: 'var(--muted)', width: 16, textAlign: 'center' }}>💰</span>
          <span
            style={{ fontSize: 13, color: job.salary ? 'var(--orange)' : 'var(--muted)', fontWeight: job.salary ? 600 : 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            title={job.salary || 'Not disclosed'}
          >
            {job.salary || 'Not disclosed'}
          </span>
        </div>
        {/* Type + experience */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, color: 'var(--muted)', width: 16, textAlign: 'center' }}>💼</span>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>
            {isGov ? 'Govt / PSU' : 'Full-time'}{' '}
            <span style={{ color: 'var(--border)', margin: '0 4px' }}>·</span>
            {isGov ? 'As notified' : '2–5 years exp'}
          </span>
        </div>

        {/* Government Job: Last Date to Apply */}
        {isGov && deadlineRaw && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
            <span style={{ fontSize: 13, color: isExpired ? '#ef4444' : '#f59e0b', width: 16, textAlign: 'center' }}>📅</span>
            <span style={{ fontSize: 12, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Last Date to Apply:{' '}
              <strong style={{ color: isExpired ? '#ef4444' : 'var(--text)', fontWeight: 600 }}>
                {formatDeadline(deadlineRaw)}
              </strong>
            </span>
          </div>
        )}
      </div>

      {/* ── SKILLS / TAGS ── */}
      {job.tags && job.tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 12 }}>
          {job.tags.map(tag => (
            <span
              key={tag}
              style={{
                fontSize: 11,
                fontWeight: 600,
                padding: '3px 9px',
                borderRadius: 20,
                background: 'var(--surface2)',
                color: 'var(--muted)',
                border: '1px solid var(--border)',
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* ── GOVT: stage progress ── (logic untouched, spacing adjusted) */}
      {isGov && job.stages && job.stages.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>
              {releasedCount}/{totalCount} stages released
            </span>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {job.stages.map((s, i) => (
              <div
                key={s.name || s.label || i}
                title={s.name || s.label}
                style={{
                  flex: 1,
                  height: 4,
                  borderRadius: 2,
                  background: s.status === 'released' ? '#22c55e' : 'var(--border)',
                  transition: 'background 0.2s',
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Spacer pushes footer to bottom */}
      <div style={{ flex: 1 }} />

      {/* ── BOTTOM: posted time + buttons ── */}
      <div style={{ marginTop: 'auto', paddingTop: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>{job.postedAt}</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {/* Apply — primary */}
          <button
            onClick={() => onApply(job.applyLink)}
            style={{
              flex: 1,
              padding: '9px 0',
              borderRadius: 9,
              background: 'var(--orange)',
              color: '#fff',
              fontSize: 13,
              fontWeight: 700,
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'opacity 0.15s',
              border: 'none',
              cursor: 'pointer',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.88'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
          >
            Apply
          </button>
          {/* View — secondary */}
          <button
            onClick={() => onView(job)}
            style={{
              flex: 1,
              padding: '9px 0',
              borderRadius: 9,
              background: 'var(--surface2)',
              border: '1px solid var(--border)',
              color: 'var(--text)',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'border-color 0.15s, color 0.15s',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--orange)';
              (e.currentTarget as HTMLButtonElement).style.color = 'var(--orange)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)';
              (e.currentTarget as HTMLButtonElement).style.color = 'var(--text)';
            }}
          >
            View
          </button>
        </div>
      </div>
    </article>
  );
}

// ── Section Header ────────────────────────────────────────────────────────────
function SectionHeader({ icon, title, count }: { icon: React.ReactNode; title: string; count: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
      <span
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: 'var(--orange-dim)',
          border: '1px solid rgba(241,90,34,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--orange)',
        }}
      >
        {icon}
      </span>
      <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>{title}</h2>
      <span
        style={{
          fontSize: 12,
          fontWeight: 600,
          padding: '2px 9px',
          borderRadius: 20,
          background: 'var(--surface2)',
          color: 'var(--muted)',
          border: '1px solid var(--border)',
          marginLeft: 2,
        }}
      >
        {count}
      </span>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div
      style={{
        padding: '40px 20px',
        textAlign: 'center',
        border: '1px dashed var(--border)',
        borderRadius: 16,
        color: 'var(--muted)',
        fontSize: 14,
      }}
    >
      {message}
    </div>
  );
}

// ── JobBoard ──────────────────────────────────────────────────────────────────
export default function JobBoard({ initialJobId }: { initialJobId?: string }) {
  const [jobs, setJobs]             = useState<Job[]>([]);
  const [loading, setLoading]       = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  
  const { isAuthenticated } = useSession() as { isAuthenticated: boolean };
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleApply = (link: string) => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
    } else {
      window.open(link, '_blank');
    }
  };

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Existing type filter
  const [filter, setFilter]         = useState<FilterType>(() => (searchParams?.get('filter') as FilterType) || 'all');
  // New dropdown filters
  const [locFilter, setLocFilter]   = useState(() => searchParams?.get('loc') || 'all');
  const [typeFilter, setTypeFilter] = useState(() => searchParams?.get('type') || 'all');
  const [sort, setSort]             = useState<'newest' | 'oldest'>(() => (searchParams?.get('sort') as 'newest' | 'oldest') || 'newest');
  
  // Government updates filter
  const [govFilters, setGovFilters] = useState<string[]>(() => {
    const gov = searchParams?.get('gov');
    return gov ? gov.split(',') : [];
  });

  // URL Synchronization
  useEffect(() => {
    if (!pathname || pathname !== '/jobs') return;
    const params = new URLSearchParams();
    if (filter !== 'all') params.set('filter', filter);
    if (locFilter !== 'all') params.set('loc', locFilter);
    if (typeFilter !== 'all') params.set('type', typeFilter);
    if (sort !== 'newest') params.set('sort', sort);
    if (govFilters.length > 0) params.set('gov', govFilters.join(','));
    
    const query = params.toString();
    const currentQuery = searchParams?.toString() || '';
    
    // Prevent history clutter and infinite loops by only replacing if query actually changed
    if (query !== currentQuery) {
      const newUrl = query ? `${pathname}?${query}` : pathname;
      router.replace(newUrl, { scroll: false });
    }
  }, [filter, locFilter, typeFilter, sort, govFilters, pathname, router, searchParams]);

  // Filters panel toggle
  const [filtersOpen, setFiltersOpen] = useState(false);
  // View mode: jobs board or interview experiences
  const [viewMode, setViewMode] = useState<'jobs' | 'interviews'>('jobs');

  const handleFilterChange = (f: FilterType) => {
    setFilter(f);
    if (f !== 'government') {
      setGovFilters([]);
    }
  };

  
    useEffect(() => {
  fetchJobs()
    .then((res: unknown) => {
      // HANDLE DIFFERENT API SHAPES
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
        const item = j as Job & { _id?: string; createdAt?: string };
        return {
          ...item,
          id: item.id || item._id || '',
          location: item.location || '',
          salary: item.salary || '',
          lastDateToApply: item.lastDateToApply || item.lastDate || '',
          lastDate: item.lastDate || item.lastDateToApply || '',
          postedAt: item.postedAt || (item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Recently'),
        };
      });
      setJobs(fetchedJobs);

      if (initialJobId) {
        const found = fetchedJobs.find(j => j.id === initialJobId || (j._id && j._id === initialJobId) || j.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === initialJobId);
        if (found) setSelectedJob(found);
      }
    })
    .catch(() => setJobs([]))
    .finally(() => setLoading(false));
}, [initialJobId]);

  // Unique locations for dropdown
  const locationOptions = useMemo(() => {
    const locs = jobs.map(j => j.location).filter(Boolean) as string[];
    return Array.from(new Set(locs));
  }, [jobs]);

  // Unique typeLabels — fallback to standard set if none on data
  const typeOptions = useMemo(() => {
    const fromData = jobs.map(j => (j as Job & { typeLabel?: string }).typeLabel).filter(Boolean) as string[];
    const unique = Array.from(new Set(fromData));
    return unique.length > 0 ? unique : ['Full-time', 'Part-time', 'Contract'];
  }, [jobs]);

  // Apply all filters + sort
  const filtered = useMemo(() => {
    let list = [...jobs];
    if (filter !== 'all')     list = list.filter(j => j.type === filter);
    if (locFilter !== 'all')  list = list.filter(j => j.location === locFilter);
    if (typeFilter !== 'all') list = list.filter(j =>
      ((j as Job & { typeLabel?: string }).typeLabel ?? (j.type === 'government' ? 'Govt / PSU' : 'Full-time')) === typeFilter
    );
    
    if (filter === 'government' && govFilters.length > 0) {
      list = list.filter(j => {
        if (j.type !== 'government') return false;
        
        return govFilters.some(gFilter => {
          const links = j.links || [];
          if (gFilter === 'notification') return links.some(l => l.label.toLowerCase().includes('notification'));
          if (gFilter === 'apply') return Boolean(j.applyLink) || links.some(l => l.label.toLowerCase().includes('apply'));
          if (gFilter === 'admit_card') return links.some(l => l.label.toLowerCase().includes('admit card'));
          if (gFilter === 'answer_key') return links.some(l => l.label.toLowerCase().includes('answer key'));
          if (gFilter === 'result') return links.some(l => l.label.toLowerCase().includes('result'));
          if (gFilter === 'merit_list') return links.some(l => l.label.toLowerCase().includes('merit list'));
          return false;
        });
      });
    }

    list.sort((a, b) => {
      const diff = postedAtToMs(b.postedAt) - postedAtToMs(a.postedAt);
      return sort === 'newest' ? diff : -diff;
    });
    return list;
  }, [jobs, filter, locFilter, typeFilter, sort, govFilters]);

  const privateJobs = useMemo(() => filtered.filter(j => j.type === 'private'), [filtered]);
  const govJobs     = useMemo(() => filtered.filter(j => j.type === 'government'), [filtered]);

  const showPrivate = filter === 'all' || filter === 'private';
  const showGov     = filter === 'all' || filter === 'government';

  // ── Interview Experience view (after all hooks) ──
  if (viewMode === 'interviews') {
    return <InterviewExperience onBack={() => setViewMode('jobs')} />;
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '28px 24px' }}>
      {/* Right panel overlay */}
      {selectedJob && (
        <JobDetails job={selectedJob} onApply={handleApply} onBack={() => {
          setSelectedJob(null);
          if (initialJobId) {
             window.history.pushState({}, '', '/jobs');
          }
        }} />
      )}

      {/* Page header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.02em' }}>
          Job Board
        </h1>
        <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' }}>
          Explore private &amp; government opportunities
        </p>
      </div>

      {/* ── Top bar ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: filtersOpen ? 0 : 28,
          padding: '10px 12px',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: filtersOpen ? '14px 14px 0 0' : 14,
          flexWrap: 'wrap',
        }}
      >
        {/* LEFT: type pills + Interview Experience */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(['all', 'private', 'government'] as FilterType[]).map(f => (
            <button
              key={f}
              onClick={() => handleFilterChange(f)}
              style={{
                padding: '7px 14px',
                borderRadius: 8,
                border: filter === f ? '1.5px solid var(--orange)' : '1px solid var(--border)',
                background: filter === f ? 'var(--orange-dim)' : 'var(--surface2)',
                color: filter === f ? 'var(--orange)' : 'var(--muted)',
                fontWeight: filter === f ? 700 : 500,
                fontSize: 13,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {f === 'all' ? 'All' : f === 'private' ? 'Private' : 'Govt'}
            </button>
          ))}
          <button
            onClick={() => setViewMode('interviews')}
            style={{
              padding: '7px 14px',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--surface2)',
              color: 'var(--muted)',
              fontWeight: 500,
              fontSize: 13,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            Interview Experience
          </button>
        </div>

        {/* RIGHT: Filters toggle button */}
        <button
          onClick={() => setFiltersOpen(o => !o)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            borderRadius: 8,
            border: filtersOpen ? '1.5px solid var(--orange)' : '1px solid var(--border)',
            background: filtersOpen ? 'var(--orange-dim)' : 'var(--surface2)',
            color: filtersOpen ? 'var(--orange)' : 'var(--muted)',
            fontWeight: 600,
            fontSize: 13,
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M1 3h12M3 7h8M5 11h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
          </svg>
          Filters
          {(locFilter !== 'all' || typeFilter !== 'all' || sort !== 'newest') && (
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: 'var(--orange)',
                display: 'inline-block',
              }}
            />
          )}
        </button>
      </div>

      {/* ── Collapsible filter dropdowns ── */}
      {filtersOpen && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            padding: '16px',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderTop: 'none',
            borderRadius: '0 0 14px 14px',
            marginBottom: 28,
          }}
        >
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <select value={locFilter} onChange={e => setLocFilter(e.target.value)} style={dropdownStyle}>
              <option value="all">📍 Location</option>
              {locationOptions.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} style={dropdownStyle}>
              <option value="all">💼 Type</option>
              {typeOptions.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select value={sort} onChange={e => setSort(e.target.value as 'newest' | 'oldest')} style={dropdownStyle}>
              <option value="newest">🕐 Newest</option>
              <option value="oldest">🕐 Oldest</option>
            </select>
            
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, alignItems: 'center' }}>
              {(locFilter !== 'all' || typeFilter !== 'all' || sort !== 'newest' || filter !== 'all' || govFilters.length > 0) && (
                <button 
                  onClick={() => {
                    setFilter('all');
                    setLocFilter('all');
                    setTypeFilter('all');
                    setSort('newest');
                    setGovFilters([]);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--orange)',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: 0
                  }}
                >
                  Clear Filters
                </button>
              )}
              <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 500 }}>
                {filtered.length} listings
              </span>
            </div>
          </div>

          {(filter === 'government') && (
            <div style={{ 
              marginTop: 4, 
              paddingTop: 16, 
              borderTop: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12
            }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: 'var(--text)', letterSpacing: '0.02em', textTransform: 'uppercase' }}>
                Government Updates
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {[
                  { id: 'notification', label: 'Notification Released' },
                  { id: 'apply', label: 'Apply Online' },
                  { id: 'admit_card', label: 'Admit Card Released' },
                  { id: 'answer_key', label: 'Answer Key Released' },
                  { id: 'result', label: 'Result Declared' },
                  { id: 'merit_list', label: 'Merit List Released' },
                ].map(opt => {
                  const active = govFilters.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setGovFilters(prev => active ? prev.filter(f => f !== opt.id) : [...prev, opt.id])}
                      style={{
                        padding: '8px 14px',
                        borderRadius: 20,
                        border: `1px solid ${active ? 'var(--orange)' : 'var(--border)'}`,
                        background: active ? 'var(--orange-dim)' : 'var(--surface2)',
                        color: active ? 'var(--orange)' : 'var(--muted)',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6
                      }}
                      onMouseEnter={e => {
                        if (!active) {
                          (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(241,90,34,0.4)';
                          (e.currentTarget as HTMLButtonElement).style.color = 'var(--text)';
                        }
                      }}
                      onMouseLeave={e => {
                        if (!active) {
                          (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)';
                          (e.currentTarget as HTMLButtonElement).style.color = 'var(--muted)';
                        }
                      }}
                    >
                      {active && (
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                          <path d="M2 5l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Loading */}
      {loading && (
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
          <p style={{ margin: 0, fontSize: 14 }}>Loading jobs…</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
      )}

      {/* Content grid — 4 cards per row on desktop, 2 on tablet, 1 on mobile */}
      {!loading && (
        <div
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
        >
          {filtered.length === 0 ? (
            <EmptyState message="No jobs match your filters." />
          ) : (
            filtered.map((job, index) => (
              <JobCard key={job.id ?? `${job.title}-${index}`} job={job} onView={setSelectedJob} onApply={handleApply} />
            ))
          )}
        </div>
      )}

      {showLoginModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 99999, padding: '20px'
        }}>
          <div style={{ position: 'relative', width: '100%', maxWidth: '500px' }}>
            <button 
              onClick={() => setShowLoginModal(false)}
              style={{
                position: 'absolute', top: '10px', right: '10px',
                background: 'transparent', border: 'none', color: 'var(--muted2)',
                fontSize: '24px', cursor: 'pointer', zIndex: 10
              }}
            >
              &times;
            </button>
            <LoginGate title="Free Account Required" message="Create a free Emple account to apply for jobs and track your applications." />
          </div>
        </div>
      )}
    </div>
  );
}
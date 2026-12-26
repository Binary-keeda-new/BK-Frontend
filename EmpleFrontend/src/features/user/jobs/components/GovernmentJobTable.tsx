'use client';

import React, { useMemo } from 'react';
import { Job } from '../types/jobs.types';
import { formatDeadline, getDeadlineStatus } from '@/shared/utils/jobDate';
import { Bookmark, ExternalLink, Calendar, Building, MapPin, FileText, CheckCircle2, Award } from 'lucide-react';

interface GovernmentJobTableProps {
  jobs: Job[];
  onViewJob: (job: Job) => void;
  onApply: (link: string) => void;
  searchQuery?: string;
  savedJobIds?: string[];
  pendingSaveIds?: ReadonlySet<string>;
  onToggleSave?: (job: Job) => void;
  showOnlyLiked?: boolean;
}

// Each column's card list scrolls on its own, so the column headers stay in place
const CARD_LIST_CLASS =
  'flex flex-col gap-3 overflow-y-auto pr-1.5 max-h-[70vh] lg:max-h-[max(360px,calc(100vh-260px))]';

export default function GovernmentJobTable({
  jobs,
  onViewJob,
  onApply,
  searchQuery = '',
  savedJobIds = [],
  pendingSaveIds,
  onToggleSave,
  showOnlyLiked = false,
}: GovernmentJobTableProps) {
  // Filter jobs by search query and liked status
  const filteredJobs = useMemo(() => {
    let list = jobs;
    if (showOnlyLiked) {
      list = list.filter((j) => savedJobIds.includes(j.id || j._id || ''));
    }
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase().trim();
    return list.filter((j) => {
      const matchTitle = j.title?.toLowerCase().includes(q);
      const matchCompany = j.company?.toLowerCase().includes(q);
      const matchLocation = j.location?.toLowerCase().includes(q);
      const matchDepartment = j.department?.toLowerCase().includes(q);
      const matchTags = j.tags?.some((t) => t.toLowerCase().includes(q));
      return matchTitle || matchCompany || matchLocation || matchDepartment || matchTags;
    });
  }, [jobs, searchQuery, showOnlyLiked, savedJobIds]);

  // Helpers to extract links
  const getResultLink = (job: Job): string | undefined => {
    return (
      job.resultUrl ||
      job.links?.find((l) => l.label.toLowerCase().includes('result'))?.url ||
      job.stages?.find(
        (s) =>
          (s.name?.toLowerCase().includes('result') || s.label?.toLowerCase().includes('result')) &&
          s.status === 'released'
      )?.link
    );
  };

  const getAdmitLink = (job: Job): string | undefined => {
    return (
      job.admitCardUrl ||
      job.links?.find((l) => l.label.toLowerCase().includes('admit'))?.url ||
      job.stages?.find(
        (s) =>
          (s.name?.toLowerCase().includes('admit') || s.label?.toLowerCase().includes('admit')) &&
          s.status === 'released'
      )?.link
    );
  };

  const isJobLiked = (job: Job) => {
    const id = job.id || job._id || '';
    return savedJobIds.includes(id);
  };

  // 1. Results Column Data
  const resultJobs = useMemo(() => {
    return filteredJobs
      .filter((j) => Boolean(getResultLink(j)))
      .sort((a, b) => {
        const timeA = a.resultReleasedAt
          ? new Date(a.resultReleasedAt).getTime()
          : a.createdAt
          ? new Date(a.createdAt).getTime()
          : 0;
        const timeB = b.resultReleasedAt
          ? new Date(b.resultReleasedAt).getTime()
          : b.createdAt
          ? new Date(b.createdAt).getTime()
          : 0;
        return timeB - timeA;
      });
  }, [filteredJobs]);

  // 2. Admit Cards Column Data
  const admitCardJobs = useMemo(() => {
    return filteredJobs
      .filter((j) => Boolean(getAdmitLink(j)))
      .sort((a, b) => {
        const timeA = a.admitCardReleasedAt
          ? new Date(a.admitCardReleasedAt).getTime()
          : a.createdAt
          ? new Date(a.createdAt).getTime()
          : 0;
        const timeB = b.admitCardReleasedAt
          ? new Date(b.admitCardReleasedAt).getTime()
          : b.createdAt
          ? new Date(b.createdAt).getTime()
          : 0;
        return timeB - timeA;
      });
  }, [filteredJobs]);

  // 3. Latest Jobs Column Data
  const latestJobs = useMemo(() => {
    return [...filteredJobs].sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });
  }, [filteredJobs]);

  return (
    <div className="w-full">
      {/* 3 Columns Display — Clean and Frameless */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* ======================================================== */}
        {/* COLUMN 1: RESULTS */}
        {/* ======================================================== */}
        <div className="flex flex-col gap-3">
          {/* Column Header */}
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Award size={16} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-emerald-400 tracking-wide uppercase m-0">Results</h2>
                <p className="text-[11px] text-[var(--muted,#8a8a9a)] m-0">Released exam results</p>
              </div>
            </div>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
              {resultJobs.length}
            </span>
          </div>

          {/* Cards List */}
          <div className={CARD_LIST_CLASS}>
            {resultJobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center p-6 rounded-2xl border border-white/5 bg-[var(--surface,#161820)]/50 backdrop-blur-sm text-gray-400">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-2.5">
                  <Award size={18} />
                </div>
                <p className="text-xs font-semibold text-white/90 m-0">Awaiting Results</p>
                <p className="text-[11px] text-[var(--muted,#8a8a9a)] mt-1 max-w-[220px] m-0">
                  Official exam results and scorecards will be published here once released.
                </p>
              </div>
            ) : (
              resultJobs.map((job) => {
                const link = getResultLink(job);
                const isLiked = isJobLiked(job);
                return (
                  <div
                    key={`res-${job.id || job._id}`}
                    className="group relative p-4 rounded-2xl bg-[var(--surface,#161820)] hover:bg-[var(--surface2,#1e2028)] border border-emerald-500/20 hover:border-emerald-500/50 shadow-sm transition-all flex flex-col gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1 pr-6">
                        <h3
                          onClick={() => onViewJob(job)}
                          className="text-sm font-bold text-white hover:text-emerald-400 transition-colors cursor-pointer line-clamp-2 m-0"
                          title={job.title}
                        >
                          {job.title}
                        </h3>
                        <p className="text-xs text-gray-400 flex items-center gap-1.5 mt-1.5 truncate m-0">
                          <Building size={12} className="text-gray-500 flex-shrink-0" />
                          <span>{job.company}</span>
                        </p>
                      </div>

                      {/* Save Button */}
                      {onToggleSave && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleSave(job);
                          }}
                          aria-label={isLiked ? 'Remove from Saved Jobs' : 'Save Job'}
                          title={isLiked ? 'Remove from Saved Jobs' : 'Save Job'}
                          aria-pressed={isLiked}
                          disabled={pendingSaveIds?.has(job.id || job._id || '')}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-wait transition-colors flex-shrink-0"
                        >
                          {isLiked ? (
                            <Bookmark size={20} fill="currentColor" className="text-[var(--orange,#f15a22)]" aria-hidden="true" />
                          ) : (
                            <Bookmark size={20} aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-white/5 mt-1">
                      <span className="text-[11px] text-gray-500">
                        {job.resultReleasedAt
                          ? `Declared ${new Date(job.resultReleasedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
                          : 'Result Announced'}
                      </span>
                      {link ? (
                        <a
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-black text-xs font-bold transition-colors"
                        >
                          <span>View Result</span>
                          <ExternalLink size={11} />
                        </a>
                      ) : (
                        <span className="text-xs text-gray-500">—</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ======================================================== */}
        {/* COLUMN 2: ADMIT CARDS */}
        {/* ======================================================== */}
        <div className="flex flex-col gap-3">
          {/* Column Header */}
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <FileText size={16} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-amber-400 tracking-wide uppercase m-0">Admit Card</h2>
                <p className="text-[11px] text-[var(--muted,#8a8a9a)] m-0">Hall tickets & exam cards</p>
              </div>
            </div>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400">
              {admitCardJobs.length}
            </span>
          </div>

          {/* Cards List */}
          <div className={CARD_LIST_CLASS}>
            {admitCardJobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center p-6 rounded-2xl border border-white/5 bg-[var(--surface,#161820)]/50 backdrop-blur-sm text-gray-400">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-2.5">
                  <FileText size={18} />
                </div>
                <p className="text-xs font-semibold text-white/90 m-0">No Active Admit Cards</p>
                <p className="text-[11px] text-[var(--muted,#8a8a9a)] mt-1 max-w-[220px] m-0">
                  Hall tickets and examination call letters will appear here as soon as released.
                </p>
              </div>
            ) : (
              admitCardJobs.map((job) => {
                const link = getAdmitLink(job);
                const isLiked = isJobLiked(job);
                return (
                  <div
                    key={`admit-${job.id || job._id}`}
                    className="group relative p-4 rounded-2xl bg-[var(--surface,#161820)] hover:bg-[var(--surface2,#1e2028)] border border-amber-500/20 hover:border-amber-500/50 shadow-sm transition-all flex flex-col gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1 pr-6">
                        <h3
                          onClick={() => onViewJob(job)}
                          className="text-sm font-bold text-white hover:text-amber-400 transition-colors cursor-pointer line-clamp-2 m-0"
                          title={job.title}
                        >
                          {job.title}
                        </h3>
                        <p className="text-xs text-gray-400 flex items-center gap-1.5 mt-1.5 truncate m-0">
                          <Building size={12} className="text-gray-500 flex-shrink-0" />
                          <span>{job.company}</span>
                        </p>
                      </div>

                      {/* Save Button */}
                      {onToggleSave && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleSave(job);
                          }}
                          aria-label={isLiked ? 'Remove from Saved Jobs' : 'Save Job'}
                          title={isLiked ? 'Remove from Saved Jobs' : 'Save Job'}
                          aria-pressed={isLiked}
                          disabled={pendingSaveIds?.has(job.id || job._id || '')}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-wait transition-colors flex-shrink-0"
                        >
                          {isLiked ? (
                            <Bookmark size={20} fill="currentColor" className="text-[var(--orange,#f15a22)]" aria-hidden="true" />
                          ) : (
                            <Bookmark size={20} aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-white/5 mt-1">
                      <span className="text-[11px] text-gray-500">
                        {job.admitCardReleasedAt
                          ? `Available ${new Date(job.admitCardReleasedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
                          : 'Admit Card Out'}
                      </span>
                      {link ? (
                        <a
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500 hover:text-black text-xs font-bold transition-colors"
                        >
                          <span>Download Admit Card</span>
                          <ExternalLink size={11} />
                        </a>
                      ) : (
                        <span className="text-xs text-gray-500">—</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ======================================================== */}
        {/* COLUMN 3: LATEST JOBS */}
        {/* ======================================================== */}
        <div className="flex flex-col gap-3">
          {/* Column Header */}
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <CheckCircle2 size={16} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-blue-400 tracking-wide uppercase m-0">Latest Jobs</h2>
                <p className="text-[11px] text-[var(--muted,#8a8a9a)] m-0">Recent official notifications</p>
              </div>
            </div>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400">
              {latestJobs.length}
            </span>
          </div>

          {/* Cards List */}
          <div className={CARD_LIST_CLASS}>
            {latestJobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center p-6 rounded-2xl border border-white/5 bg-[var(--surface,#161820)]/50 backdrop-blur-sm text-gray-400">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-2.5">
                  <CheckCircle2 size={18} />
                </div>
                <p className="text-xs font-semibold text-white/90 m-0">No Open Notifications</p>
                <p className="text-[11px] text-[var(--muted,#8a8a9a)] mt-1 max-w-[220px] m-0">
                  New central and state government recruitment postings will be shown here.
                </p>
              </div>
            ) : (
              latestJobs.map((job) => {
                const deadlineRaw = job.lastDateToApply || job.lastDate;
                const isLiked = isJobLiked(job);
                return (
                  <div
                    key={`latest-${job.id || job._id}`}
                    className="group relative p-4 rounded-2xl bg-[var(--surface,#161820)] hover:bg-[var(--surface2,#1e2028)] border border-blue-500/20 hover:border-blue-500/50 shadow-sm transition-all flex flex-col gap-2.5"
                  >
                    <div className="min-w-0 pr-8">
                      <h3
                        onClick={() => onViewJob(job)}
                        className="text-sm font-bold text-white hover:text-blue-400 transition-colors cursor-pointer line-clamp-2 m-0"
                        title={job.title}
                      >
                        {job.title}
                      </h3>

                      <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap mt-2">
                        <span className="flex items-center gap-1 text-gray-300">
                          <Building size={12} className="text-gray-500" />
                          {job.company}
                        </span>

                        {job.location && (
                          <span className="flex items-center gap-1">
                            <MapPin size={12} className="text-gray-500" />
                            {job.location}
                          </span>
                        )}

                        {deadlineRaw && (
                          <span className="flex items-center gap-1 text-amber-400 font-medium">
                            <Calendar size={12} />
                            Last Date: {formatDeadline(deadlineRaw)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Save Button */}
                    {onToggleSave && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSave(job);
                        }}
                        aria-label={isLiked ? 'Remove from Saved Jobs' : 'Save Job'}
                          title={isLiked ? 'Remove from Saved Jobs' : 'Save Job'}
                          aria-pressed={isLiked}
                          disabled={pendingSaveIds?.has(job.id || job._id || '')}
                        className="absolute right-3.5 top-3.5 w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-wait transition-colors"
                      >
                        {isLiked ? (
                          <Bookmark size={20} fill="currentColor" className="text-[var(--orange,#f15a22)]" aria-hidden="true" />
                        ) : (
                          <Bookmark size={20} aria-hidden="true" />
                        )}
                      </button>
                    )}

                    <div className="flex items-center justify-between pt-2.5 border-t border-white/5 mt-1">
                      <span className="text-[11px] text-gray-500">
                        {job.postedAt || (job.createdAt ? new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Active')}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onViewJob(job)}
                          className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-medium text-gray-200 transition-colors cursor-pointer"
                        >
                          Details
                        </button>
                        {job.applyLink && (
                          <button
                            type="button"
                            onClick={() => { if (!getDeadlineStatus(deadlineRaw).isExpired) onApply(job.applyLink); }}
                            disabled={getDeadlineStatus(deadlineRaw).isExpired}
                            title={getDeadlineStatus(deadlineRaw).isExpired ? 'Applications for this job have closed' : undefined}
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[var(--orange,#f15a22)] text-white text-xs font-bold hover:bg-[var(--orange,#f15a22)]/90 transition-all cursor-pointer shadow-sm disabled:opacity-45 disabled:cursor-not-allowed"
                          >
                            <span>Apply</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Navbar from '@/features/landing/components/Navbar';
import { Loader2, AlertCircle, RefreshCw, ArrowLeft, Search, X } from 'lucide-react';
import { fetchPublicTeam } from '@/features/admin/team/services/team.service';
import { TeamMember } from '@/features/admin/team/types/team.types';
import { API_BASE_URL } from '@/shared/utils/api';

// ─── Dynamic Dept Colour Map & Generator ─────────────────────────────────────

const DEPT_COLORS: Record<string, { bg: string; border: string; text: string; badge: string }> = {
  Leadership:            { bg: "#1a0d00", border: "#FF6B35", text: "#FF8C42", badge: "#FF6B35" },
  Mentorship:            { bg: "#0d001a", border: "#A855F7", text: "#C084FC", badge: "#A855F7" },
  Android:               { bg: "#1a1200", border: "#FF6B35", text: "#FF8C42", badge: "#FF6B35" },
  "Cyber Security":      { bg: "#120010", border: "#FF4466", text: "#FF6680", badge: "#FF4466" },
  "Full Stack":          { bg: "#001218", border: "#35BBFF", text: "#55CCFF", badge: "#35BBFF" },
  "Full Stack Developer":{ bg: "#001218", border: "#35BBFF", text: "#55CCFF", badge: "#35BBFF" },
  Content:               { bg: "#001208", border: "#35FF8C", text: "#55FFAA", badge: "#35FF8C" },
  DevOps:                { bg: "#001218", border: "#35BBFF", text: "#55CCFF", badge: "#35BBFF" },
  "DevOps Engineer":     { bg: "#001218", border: "#35BBFF", text: "#55CCFF", badge: "#35BBFF" },
  "Devops Lead":         { bg: "#001218", border: "#35BBFF", text: "#55CCFF", badge: "#35BBFF" },
};

export function getDeptColor(deptName: string = '', roleName: string = '') {
  const dLower = (deptName || '').toLowerCase().trim();
  const rLower = (roleName || '').toLowerCase().trim();

  // DevOps is styled with the exact cyan/blue color of the Interns & Spines heading (#35BBFF)
  if (dLower.includes('devops') || rLower.includes('devops')) {
    return { bg: "#001218", border: "#35BBFF", text: "#55CCFF", badge: "#35BBFF" };
  }

  if (DEPT_COLORS[deptName]) return DEPT_COLORS[deptName];
  if (DEPT_COLORS[roleName]) return DEPT_COLORS[roleName];

  if (dLower.includes('full stack') || dLower.includes('frontend') || dLower.includes('backend') || dLower.includes('web')) {
    return { bg: "#001218", border: "#35BBFF", text: "#55CCFF", badge: "#35BBFF" };
  }
  if (dLower.includes('cyber') || dLower.includes('security')) {
    return { bg: "#120010", border: "#FF4466", text: "#FF6680", badge: "#FF4466" };
  }
  if (dLower.includes('content') || dLower.includes('writer')) {
    return { bg: "#001208", border: "#35FF8C", text: "#55FFAA", badge: "#35FF8C" };
  }
  if (dLower.includes('android') || dLower.includes('mobile') || dLower.includes('app')) {
    return { bg: "#1a1200", border: "#FF6B35", text: "#FF8C42", badge: "#FF6B35" };
  }

  const palette = [
    { bg: "#001218", border: "#35BBFF", text: "#55CCFF", badge: "#35BBFF" },
    { bg: "#1a0d00", border: "#FF6B35", text: "#FF8C42", badge: "#FF6B35" },
    { bg: "#0d001a", border: "#A855F7", text: "#C084FC", badge: "#A855F7" },
    { bg: "#120010", border: "#FF4466", text: "#FF6680", badge: "#FF4466" },
    { bg: "#001208", border: "#35FF8C", text: "#55FFAA", badge: "#35FF8C" },
    { bg: "#141000", border: "#EAB308", text: "#FACC15", badge: "#EAB308" },
    { bg: "#000d1a", border: "#3B82F6", text: "#60A5FA", badge: "#3B82F6" },
  ];
  let hash = 0;
  for (let i = 0; i < deptName.length; i++) {
    hash = deptName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % palette.length;
  return palette[index];
}

// ─── Resolve Image URL ────────────────────────────────────────────────────────

export function resolveAvatarUrl(avatar: string): string {
  if (!avatar) return '';
  if (avatar.startsWith('http') || avatar.startsWith('/')) {
    return avatar;
  }
  if (avatar.startsWith('uploads/')) {
    return `${API_BASE_URL}/${avatar}`;
  }
  return avatar;
}

// ─── SVGs ─────────────────────────────────────────────────────────────────────

function LinkedInIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
    </svg>
  );
}

// ─── Member Card ──────────────────────────────────────────────────────────────

function MemberCard({
  member,
  onClick,
}: {
  member: TeamMember;
  onClick: () => void;
}) {
  const col = getDeptColor(member.dept, member.role);
  const avatarUrl = resolveAvatarUrl(member.avatar);
  const isImageAvatar = avatarUrl.startsWith('/') || avatarUrl.startsWith('http');

  return (
    <div
      className="flex flex-col items-center gap-3 p-5 rounded-2xl transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer w-full text-center"
      style={{ background: `linear-gradient(145deg, ${col.bg} 0%, #111 100%)`, border: `1px solid ${col.border}44` }}
      onClick={onClick}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.boxShadow = `0 0 24px ${col.border}33`;
        (e.currentTarget as HTMLElement).style.borderColor = `${col.border}99`;
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.boxShadow = "none";
        (e.currentTarget as HTMLElement).style.borderColor = `${col.border}44`;
      }}
    >
      <div
        className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0"
        style={{ border: `2px solid ${col.badge}` }}
      >
        {isImageAvatar ? (
          <img
            src={avatarUrl}
            alt={member.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/icon.png';
            }}
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center text-xl font-black text-white"
            style={{ background: `linear-gradient(135deg, ${col.badge}, ${col.badge}88)` }}
          >
            {member.avatar || member.name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>

      <div>
        <p className="font-bold text-white text-sm leading-tight">{member.name}</p>
        {member.role && (
          <p className="text-xs mt-1" style={{ color: col.text }}>{member.role}</p>
        )}
      </div>

      {member.dept && (
        <span
          className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full"
          style={{ background: `${col.badge}18`, color: col.text, border: `1px solid ${col.badge}44` }}
        >
          {member.dept}
        </span>
      )}

      <div className="flex gap-2 mt-1">
        {member.linkedin ? (
          <a
            href={member.linkedin.startsWith('http') ? member.linkedin : `https://${member.linkedin}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            className="flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-150 hover:scale-110"
            style={{ background: `${col.badge}18`, color: col.text, border: `1px solid ${col.badge}33` }}
            title="LinkedIn"
          >
            <LinkedInIcon />
          </a>
        ) : null}
        {member.github ? (
          <a
            href={member.github.startsWith('http') ? member.github : member.github.includes('@') ? `mailto:${member.github}` : `https://github.com/${member.github}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            className="flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-150 hover:scale-110"
            style={{ background: `${col.badge}18`, color: col.text, border: `1px solid ${col.badge}33` }}
            title="GitHub"
          >
            <GitHubIcon />
          </a>
        ) : null}
      </div>
    </div>
  );
}

// ─── Details Modal with Prominent Cross Button ────────────────────────────────

export function MemberDetailModal({
  member,
  onClose,
}: {
  member: TeamMember;
  onClose: () => void;
}) {
  const col = getDeptColor(member.dept, member.role);
  const avatarUrl = resolveAvatarUrl(member.avatar);
  const isImageAvatar = avatarUrl.startsWith('/') || avatarUrl.startsWith('http');
  const skills = Array.isArray(member.skills) ? member.skills.filter(Boolean) : [];

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
        style={{
          background: "#111",
          border: `1px solid ${col.border}77`,
          boxShadow: `0 0 60px ${col.border}33`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cover Graphic */}
        <div
          className="h-36 w-full relative flex items-end px-6 pb-0"
          style={{
            background: `linear-gradient(135deg, ${col.bg} 0%, #0d0d0d 100%)`,
            borderBottom: `1px solid ${col.border}22`,
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />

          {/* Large Avatar */}
          <div
            className="relative z-10 w-24 h-24 rounded-full overflow-hidden translate-y-12"
            style={{
              border: `3px solid ${col.badge}`,
              outline: `4px solid #111`,
              boxShadow: `0 0 32px ${col.badge}66`,
            }}
          >
            {isImageAvatar ? (
              <img
                src={avatarUrl}
                alt={member.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/icon.png';
                }}
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center text-3xl font-black text-white"
                style={{ background: `linear-gradient(135deg, ${col.badge}, ${col.badge}88)` }}
              >
                {member.avatar || member.name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
        </div>

        {/* PROMINENT CROSS (CLOSE) BUTTON */}
        <button
          onClick={onClose}
          type="button"
          aria-label="Close details"
          title="Close (Esc)"
          className="absolute top-3.5 right-3.5 z-30 flex items-center justify-center w-9 h-9 rounded-full bg-black/70 hover:bg-black/95 text-white/80 hover:text-white border border-white/20 hover:border-white/40 shadow-lg transition-all duration-200 hover:scale-105 active:scale-95"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Content */}
        <div className="px-6 pt-16 pb-6">
          <div className="mb-4">
            <h2 className="text-white text-xl font-black">{member.name}</h2>
            {member.role && (
              <p className="text-sm mt-0.5" style={{ color: col.text }}>{member.role}</p>
            )}
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              {member.dept && (
                <span
                  className="text-[11px] font-semibold px-3 py-1 rounded-full"
                  style={{ background: `${col.badge}18`, color: col.text, border: `1px solid ${col.badge}44` }}
                >
                  {member.dept}
                </span>
              )}
              <span
                className="text-[11px] font-semibold px-3 py-1 rounded-full"
                style={{ background: "rgba(255,255,255,0.06)", color: "#aaa", border: "1px solid rgba(255,255,255,0.12)" }}
              >
                {member.category}
              </span>
            </div>
          </div>

          {member.bio ? (
            <p className="text-sm leading-relaxed mb-5" style={{ color: "#aaa" }}>
              {member.bio}
            </p>
          ) : null}

          <div className="flex items-center gap-2 mb-5 flex-wrap">
            {member.joined && (
              <span
                className="text-[11px] font-semibold px-3 py-1 rounded-full"
                style={{ background: `${col.badge}18`, color: col.text, border: `1px solid ${col.badge}44` }}
              >
                Joined {member.joined}
              </span>
            )}
            {member.linkedin && (
              <a
                href={member.linkedin.startsWith('http') ? member.linkedin : `https://${member.linkedin}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1 rounded-full transition-all hover:scale-105"
                style={{ background: "#0A66C218", color: "#0A66C2", border: "1px solid #0A66C244" }}
              >
                <LinkedInIcon /> LinkedIn
              </a>
            )}
            {member.github && (
              <a
                href={member.github.startsWith('http') ? member.github : member.github.includes('@') ? `mailto:${member.github}` : `https://github.com/${member.github}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1 rounded-full transition-all hover:scale-105"
                style={{ background: "#ffffff12", color: "#ccc", border: "1px solid #ffffff22" }}
              >
                <GitHubIcon /> GitHub
              </a>
            )}
          </div>

          {skills.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "#555" }}>
                Skills &amp; Technologies
              </p>
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span
                    key={s}
                    className="text-xs px-3 py-1 rounded-full"
                    style={{ background: "#1a1a1a", color: col.text, border: `1px solid ${col.border}33` }}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Close Button for mobile ease */}
          <button
            onClick={onClose}
            className="w-full mt-4 py-2.5 rounded-xl font-medium text-xs text-white/70 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Forever Page Component ──────────────────────────────────────────────

export default function ForeverPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<TeamMember | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('all');

  const loadTeamData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchPublicTeam();
      const pastMembers = data.filter((m) => m.category === 'Forever With Emple');
      setMembers(pastMembers);
    } catch (err) {
      console.error('Failed to fetch Forever With Emple members:', err);
      setError('Unable to load past team members at this time.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeamData();
  }, []);

  // Distinct departments among past members
  const departments = useMemo(() => {
    const set = new Set<string>();
    members.forEach((m) => {
      if (m.dept) set.add(m.dept);
    });
    return Array.from(set).sort();
  }, [members]);

  // Filtered members by search & department
  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const matchesDept = selectedDept === 'all' || m.dept === selectedDept;
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesDept;

      const matchesSearch =
        m.name.toLowerCase().includes(q) ||
        (m.role && m.role.toLowerCase().includes(q)) ||
        (m.dept && m.dept.toLowerCase().includes(q)) ||
        (Array.isArray(m.skills) && m.skills.some((s) => s.toLowerCase().includes(q)));

      return matchesDept && matchesSearch;
    });
  }, [members, selectedDept, searchQuery]);

  return (
    <>
      <Navbar />
      <main
        className="min-h-screen w-full"
        style={{
          background: "#0d0d0d",
          fontFamily: "'Inter', sans-serif",
          paddingTop: "var(--nav-h, 68px)",
        }}
      >
        {/* Background Grid Accent */}
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,140,66,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,140,66,0.03) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div
          className="fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[450px] pointer-events-none"
          style={{ background: "radial-gradient(ellipse, rgba(255,140,66,0.07) 0%, transparent 70%)" }}
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 py-12">
          {/* Breadcrumb Back Link */}
          <div className="mb-6">
            <Link
              href="/team"
              className="inline-flex items-center gap-2 text-xs font-semibold text-white/60 hover:text-[#FF8C42] transition-colors px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-[#FF8C42]/40"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Main Team
            </Link>
          </div>

          {/* Hero Header */}
          <div className="text-center mb-10">
            <span
              className="inline-block text-xs font-semibold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4"
              style={{
                background: "rgba(255,140,66,0.12)",
                color: "#FF8C42",
                border: "1px solid rgba(255,140,66,0.3)",
              }}
            >
              ● Hall of Fame · Past Contributors
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
              Forever With <span style={{ color: "#FF8C42" }}>Emple</span>
            </h1>
            <p className="text-sm mt-3 max-w-xl mx-auto leading-relaxed text-white/60">
              Honouring the remarkable contributors, interns, and builders who poured their passion into Emple and shaped the foundation of who we are today.
            </p>
          </div>

          {/* Search and Filter Controls */}
          {!loading && !error && members.length > 0 && (
            <div className="mb-8 space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search past members by name, role, department..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-[#14151a] border border-white/10 text-white placeholder-white/30 focus:border-[#FF8C42] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="text-xs font-medium text-white/40 shrink-0">
                  Showing {filteredMembers.length} of {members.length} members
                </div>
              </div>

              {/* Department Pills */}
              {departments.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                  <button
                    onClick={() => setSelectedDept('all')}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all shrink-0 ${
                      selectedDept === 'all'
                        ? 'bg-[#FF8C42] text-white shadow-md shadow-[#FF8C42]/20'
                        : 'bg-white/5 text-white/60 hover:text-white border border-white/10'
                    }`}
                  >
                    All ({members.length})
                  </button>
                  {departments.map((d) => {
                    const count = members.filter((m) => m.dept === d).length;
                    return (
                      <button
                        key={d}
                        onClick={() => setSelectedDept(d)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all shrink-0 ${
                          selectedDept === d
                            ? 'bg-[#FF8C42] text-white shadow-md shadow-[#FF8C42]/20'
                            : 'bg-white/5 text-white/60 hover:text-white border border-white/10'
                        }`}
                      >
                        {d} ({count})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-24 space-y-4">
              <Loader2 className="w-10 h-10 animate-spin text-[#FF8C42]" />
              <p className="text-sm text-white/50 tracking-wide font-medium">Loading past team members...</p>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="max-w-md mx-auto my-16 p-8 rounded-3xl bg-[#14151a] border border-red-500/20 text-center space-y-4 shadow-2xl">
              <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto text-red-400">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-white">Failed to Load</h2>
              <p className="text-xs text-white/60 leading-relaxed">{error}</p>
              <button
                onClick={loadTeamData}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs bg-[#FF8C42] hover:bg-[#e67a32] text-white transition-all shadow-lg shadow-[#FF8C42]/20"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          )}

          {/* Members Grid */}
          {!loading && !error && (
            <>
              {filteredMembers.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {filteredMembers.map((m) => (
                    <MemberCard
                      key={m._id || m.name + m.role}
                      member={m}
                      onClick={() => setSelected(m)}
                    />
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center">
                  <p className="text-white/40 text-sm">No members found matching &quot;{searchQuery}&quot;</p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedDept('all');
                    }}
                    className="mt-3 text-xs text-[#FF8C42] hover:underline font-medium"
                  >
                    Clear search and filters
                  </button>
                </div>
              )}
            </>
          )}

          <p className="text-center mt-16 text-xs text-white/20">
            © 2026 Emple · Forever With Emple
          </p>
        </div>

        {/* Member Details Modal */}
        {selected && (
          <MemberDetailModal member={selected} onClose={() => setSelected(null)} />
        )}
      </main>
    </>
  );
}

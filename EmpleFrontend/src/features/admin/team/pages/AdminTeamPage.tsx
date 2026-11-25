'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Plus,
  Search,
  RefreshCw,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  ArrowUpDown,
  ExternalLink,
  Layers,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { TeamMember, TeamMemberPayload, TeamCategory } from '../types/team.types';
import {
  fetchAdminTeam,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} from '../services/team.service';
import TeamMemberModal from '../components/TeamMemberModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';

const CATEGORY_TABS: { label: string; value: TeamCategory | 'ALL'; icon: React.ReactNode }[] = [
  { label: 'All Members', value: 'ALL', icon: <Users className="w-4 h-4" /> },
  { label: 'Interns & Spines', value: 'Interns', icon: <GraduationCap className="w-4 h-4" /> },
  { label: 'Forever With Emple', value: 'Forever With Emple', icon: <Sparkles className="w-4 h-4" /> },
  { label: 'Leadership', value: 'Leadership', icon: <ShieldCheck className="w-4 h-4" /> },
  { label: 'Mentorship', value: 'Mentorship', icon: <Layers className="w-4 h-4" /> },
];

export default function AdminTeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TeamCategory | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deletingMember, setDeletingMember] = useState<TeamMember | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load team members
  const loadTeam = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchAdminTeam();
      setMembers(data);
    } catch (err) {
      console.error('Failed to load team members:', err);
      setError(err instanceof Error ? err.message : 'Failed to load team members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, []);

  // Filtered members
  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const matchesTab = activeTab === 'ALL' || m.category === activeTab;
      const matchesSearch =
        !searchQuery.trim() ||
        m.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.role?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.dept?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.skills?.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesTab && matchesSearch;
    });
  }, [members, activeTab, searchQuery]);

  // Stats
  const stats = useMemo(() => {
    return {
      total: members.length,
      interns: members.filter((m) => m.category === 'Interns').length,
      forever: members.filter((m) => m.category === 'Forever With Emple').length,
      leadership: members.filter((m) => m.category === 'Leadership').length,
      mentorship: members.filter((m) => m.category === 'Mentorship').length,
      active: members.filter((m) => m.isActive !== false).length,
    };
  }, [members]);

  // Save handler (Add or Edit)
  const handleSave = async (payload: TeamMemberPayload) => {
    setIsSaving(true);
    try {
      if (editingMember) {
        const updated = await updateTeamMember(editingMember._id, payload);
        setMembers((prev) =>
          prev.map((m) => (m._id === editingMember._id ? updated : m))
        );
      } else {
        const created = await createTeamMember(payload);
        setMembers((prev) => [...prev, created]);
      }
      setIsModalOpen(false);
      setEditingMember(null);
    } finally {
      setIsSaving(false);
    }
  };

  // Toggle Active/Inactive
  const handleToggleActive = async (member: TeamMember) => {
    const updatedStatus = !member.isActive;
    try {
      const updated = await updateTeamMember(member._id, { isActive: updatedStatus });
      setMembers((prev) =>
        prev.map((m) => (m._id === member._id ? { ...m, isActive: updated.isActive } : m))
      );
    } catch (err) {
      console.error('Failed to toggle status:', err);
      alert('Failed to update status');
    }
  };

  // Quick Change Category
  const handleQuickChangeCategory = async (member: TeamMember, newCat: TeamCategory) => {
    if (member.category === newCat) return;
    try {
      const updated = await updateTeamMember(member._id, { category: newCat });
      setMembers((prev) =>
        prev.map((m) => (m._id === member._id ? { ...m, category: updated.category } : m))
      );
    } catch (err) {
      console.error('Failed to change category:', err);
      alert('Failed to update category');
    }
  };

  // Delete Member
  const handleDeleteConfirm = async () => {
    if (!deletingMember) return;
    setIsDeleting(true);
    try {
      await deleteTeamMember(deletingMember._id);
      setMembers((prev) => prev.filter((m) => m._id !== deletingMember._id));
      setDeletingMember(null);
    } catch (err) {
      console.error('Failed to delete member:', err);
      alert('Failed to delete member');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 text-white">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[#FF6B35]/10 text-[#FF6B35] border border-[#FF6B35]/20">
              Emple Ecosystem
            </span>
          </div>
          <h1 className="text-3xl font-black text-white mt-1.5 flex items-center gap-3">
            <Users className="w-8 h-8 text-[#FF6B35]" /> Team Management
          </h1>
          <p className="text-sm text-white/50 mt-1">
            Manage public team categories, intern onboarding, profile updates, and visibility.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadTeam}
            disabled={loading}
            className="p-2.5 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] text-white/70 hover:text-white transition-all disabled:opacity-50"
            title="Refresh team members"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              setEditingMember(null);
              setIsModalOpen(true);
            }}
            className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-[#FF6B35] hover:bg-[#e65a26] text-white shadow-lg shadow-[#FF6B35]/25 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" /> Add Member
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider">Total Members</p>
          <p className="text-2xl font-black text-white mt-1">{stats.total}</p>
          <span className="text-[11px] text-emerald-400 font-medium">
            {stats.active} Active
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
          <p className="text-xs text-sky-400/80 font-semibold uppercase tracking-wider">Interns & Spines</p>
          <p className="text-2xl font-black text-white mt-1">{stats.interns}</p>
          <span className="text-[11px] text-white/40">Current batch</span>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
          <p className="text-xs text-amber-400/80 font-semibold uppercase tracking-wider">Forever With Emple</p>
          <p className="text-2xl font-black text-white mt-1">{stats.forever}</p>
          <span className="text-[11px] text-white/40">Past Contributors</span>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
          <p className="text-xs text-[#FF6B35]/80 font-semibold uppercase tracking-wider">Leadership</p>
          <p className="text-2xl font-black text-white mt-1">{stats.leadership}</p>
          <span className="text-[11px] text-white/40">Founders & C-Suite</span>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
          <p className="text-xs text-purple-400/80 font-semibold uppercase tracking-wider">Mentorship</p>
          <p className="text-2xl font-black text-white mt-1">{stats.mentorship}</p>
          <span className="text-[11px] text-white/40">Advisors & Leads</span>
        </div>
      </div>

      {/* Controls: Category Tabs & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-2 rounded-2xl bg-[#14151a] border border-white/10">
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#FF6B35] text-white shadow-md shadow-[#FF6B35]/20'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, role, skills..."
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl bg-black/40 border border-white/10 text-white placeholder-white/30 focus:border-[#FF6B35] focus:outline-none"
          />
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={loadTeam}
            className="px-3 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-xs font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* Table / List View */}
      <div className="rounded-2xl border border-white/10 bg-[#121317] overflow-hidden shadow-xl">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-16 text-white/50 space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#FF6B35]" />
            <p className="text-sm">Loading team members...</p>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="text-center p-16 text-white/40 space-y-3">
            <Users className="w-12 h-12 mx-auto stroke-1" />
            <p className="text-base font-semibold text-white/60">No team members found</p>
            <p className="text-xs">
              {searchQuery
                ? 'Try adjusting your search criteria'
                : 'Click "Add Member" to add the first member.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.02] text-white/40 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Member</th>
                  <th className="py-3.5 px-4">Role & Dept</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Social</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredMembers.map((member) => {
                  const isAvatarImg =
                    member.avatar?.startsWith('/') || member.avatar?.startsWith('http');
                  return (
                    <tr
                      key={member._id}
                      className="hover:bg-white/[0.02] transition-colors group"
                    >
                      {/* Member Info */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border border-white/20 bg-white/5 flex items-center justify-center">
                            {isAvatarImg ? (
                              <img
                                src={member.avatar}
                                alt={member.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).src = '/icon.png';
                                }}
                              />
                            ) : (
                              <span className="font-bold text-white text-xs">
                                {member.avatar || member.name.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-white text-sm leading-snug">
                              {member.name}
                            </p>
                            <span className="text-[11px] text-white/40">
                              Joined {member.joined || 'June 2026'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Role & Dept */}
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-white/90">{member.role}</p>
                        <span className="text-[11px] text-white/50">{member.dept}</span>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <select
                          value={member.category}
                          onChange={(e) =>
                            handleQuickChangeCategory(
                              member,
                              e.target.value as TeamCategory
                            )
                          }
                          className="px-2.5 py-1 text-xs rounded-lg font-semibold bg-white/5 border border-white/10 text-white focus:outline-none focus:border-[#FF6B35] cursor-pointer"
                        >
                          <option value="Interns" className="bg-[#111]">
                            Interns & Spines
                          </option>
                          <option value="Forever With Emple" className="bg-[#111]">
                            Forever With Emple
                          </option>
                          <option value="Leadership" className="bg-[#111]">
                            Leadership
                          </option>
                          <option value="Mentorship" className="bg-[#111]">
                            Mentorship
                          </option>
                        </select>
                      </td>

                      {/* Order */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-white/60 px-2 py-0.5 rounded bg-white/5 border border-white/5">
                          #{member.order ?? 0}
                        </span>
                      </td>

                      {/* Active Status */}
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleActive(member)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                            member.isActive !== false
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                              : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'
                          }`}
                        >
                          {member.isActive !== false ? (
                            <>
                              <CheckCircle className="w-3 h-3" /> Active
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3" /> Inactive
                            </>
                          )}
                        </button>
                      </td>

                      {/* Social */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2 text-white/50">
                          {member.linkedin ? (
                            <a
                              href={member.linkedin}
                              target="_blank"
                              rel="noreferrer"
                              className="hover:text-blue-400"
                              title="LinkedIn"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          ) : (
                            <span className="text-white/20">-</span>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setEditingMember(member);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                            title="Edit Member"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingMember(member)}
                            className="p-1.5 rounded-lg text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title="Delete Member"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Member Modal */}
      <TeamMemberModal
        isOpen={isModalOpen}
        member={editingMember}
        isSaving={isSaving}
        onSave={handleSave}
        onClose={() => {
          setIsModalOpen(false);
          setEditingMember(null);
        }}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingMember)}
        memberName={deletingMember?.name || ''}
        isDeleting={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingMember(null)}
      />
    </div>
  );
}

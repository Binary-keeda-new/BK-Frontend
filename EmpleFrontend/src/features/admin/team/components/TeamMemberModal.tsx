'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, Loader2, Image as ImageIcon, Link as LinkIcon, AlertCircle } from 'lucide-react';
import { TeamMember, TeamMemberPayload, TeamCategory } from '../types/team.types';
import { uploadTeamPhoto } from '../services/team.service';

const CATEGORIES: TeamCategory[] = [
  'Interns',
  'Forever With Emple',
  'Leadership',
  'Mentorship',
];

interface TeamMemberModalProps {
  isOpen: boolean;
  member: TeamMember | null; // null means adding a new member
  isSaving: boolean;
  onSave: (payload: TeamMemberPayload) => Promise<void>;
  onClose: () => void;
}

export default function TeamMemberModal({
  isOpen,
  member,
  isSaving,
  onSave,
  onClose,
}: TeamMemberModalProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [category, setCategory] = useState<TeamCategory>('Interns');
  const [dept, setDept] = useState('');
  const [avatar, setAvatar] = useState('');
  const [bio, setBio] = useState('');
  const [skillsStr, setSkillsStr] = useState('');
  const [joined, setJoined] = useState('June 2026');
  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [order, setOrder] = useState<number>(0);
  const [isActive, setIsActive] = useState<boolean>(true);

  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (member) {
      setName(member.name || '');
      setRole(member.role || '');
      setCategory(member.category || 'Interns');
      setDept(member.dept || '');
      setAvatar(member.avatar || '');
      setBio(member.bio || '');
      setSkillsStr(Array.isArray(member.skills) ? member.skills.filter(Boolean).join(', ') : '');
      setJoined(member.joined || 'June 2026');
      setLinkedin(member.linkedin || '');
      setGithub(member.github || '');
      setOrder(typeof member.order === 'number' ? member.order : 0);
      setIsActive(member.isActive !== false);
    } else {
      setName('');
      setRole('');
      setCategory('Interns');
      setDept('');
      setAvatar('');
      setBio('');
      setSkillsStr('');
      setJoined('June 2026');
      setLinkedin('');
      setGithub('');
      setOrder(0);
      setIsActive(true);
    }
    setError(null);
  }, [member, isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPEG, PNG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image file size must be less than 5MB.');
      return;
    }

    try {
      setIsUploading(true);
      setError(null);
      const uploadedUrl = await uploadTeamPhoto(file);
      setAvatar(uploadedUrl);
    } catch (err) {
      console.error('Upload failed:', err);
      setError(err instanceof Error ? err.message : 'Failed to upload photo');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Full Name is required.');
      return;
    }
    if (!role.trim()) {
      setError('Role / Designation is required.');
      return;
    }
    if (!dept.trim()) {
      setError('Department name is required.');
      return;
    }

    const skills = skillsStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: TeamMemberPayload = {
      name: name.trim(),
      role: role.trim(),
      category,
      dept: dept.trim(),
      avatar: avatar.trim(),
      bio: bio.trim(),
      skills,
      joined: joined.trim() || 'June 2026',
      linkedin: linkedin.trim(),
      github: github.trim(),
      order: Number(order) || 0,
      isActive,
    };

    try {
      setError(null);
      await onSave(payload);
    } catch (err) {
      console.error('Save error:', err);
      setError(err instanceof Error ? err.message : 'Failed to save team member');
    }
  };

  // Determine avatar preview
  const renderAvatarPreview = () => {
    if (avatar.startsWith('/') || avatar.startsWith('http')) {
      return (
        <img
          src={avatar}
          alt="Preview"
          className="w-16 h-16 rounded-full object-cover border-2 border-[#FF6B35]"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/icon.png';
          }}
        />
      );
    }
    if (avatar.trim()) {
      return (
        <div className="w-16 h-16 rounded-full flex items-center justify-center font-bold text-white bg-gradient-to-tr from-[#FF6B35] to-orange-400 border-2 border-[#FF6B35]">
          {avatar.slice(0, 3)}
        </div>
      );
    }
    return (
      <div className="w-16 h-16 rounded-full flex items-center justify-center bg-white/5 border border-dashed border-white/20 text-white/40">
        <ImageIcon className="w-6 h-6" />
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto">
      <div
        className="w-full max-w-2xl my-8 rounded-3xl border border-white/10 bg-[#111216] text-white shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 bg-white/[0.02]">
          <div>
            <h2 className="text-xl font-bold text-white">
              {member ? 'Edit Team Member' : 'Add New Team Member'}
            </h2>
            <p className="text-xs text-white/50 mt-0.5">
              {member
                ? 'Update member profile, role, category, and display settings'
                : 'New members appear in the Interns section by default'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {error && (
            <div className="flex items-center gap-2 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Profile Photo Section */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-shrink-0">{renderAvatarPreview()}</div>
            <div className="flex-1 w-full space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/60">
                Profile Photo
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/10 flex items-center gap-2 transition-all disabled:opacity-50"
                >
                  {isUploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  {isUploading ? 'Uploading...' : 'Upload Image'}
                </button>
                <span className="text-xs text-white/40">or enter path/URL/initials:</span>
              </div>
              <input
                type="text"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="/team/filename.jpeg, https://... or initials"
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#0a0b0e] border border-white/10 text-white placeholder-white/30 focus:border-[#FF6B35] focus:outline-none"
              />
            </div>
          </div>

          {/* Name & Role */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/60 mb-1.5">
                Full Name <span className="text-[#FF6B35]">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Shreya Gangwar"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0a0b0e] border border-white/10 text-white placeholder-white/30 focus:border-[#FF6B35] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/60 mb-1.5">
                Designation / Role <span className="text-[#FF6B35]">*</span>
              </label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Application Developer, Lead"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0a0b0e] border border-white/10 text-white placeholder-white/30 focus:border-[#FF6B35] focus:outline-none"
              />
            </div>
          </div>

          {/* Category & Department */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/60 mb-1.5">
                Category <span className="text-[#FF6B35]">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TeamCategory)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0a0b0e] border border-white/10 text-white focus:border-[#FF6B35] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'Interns' ? 'Interns & Spines' : cat}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-white/40 mt-1">
                Default for new additions is &quot;Interns &amp; Spines&quot;
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/60 mb-1.5">
                Department Name <span className="text-[#FF6B35]">*</span>
              </label>
              <input
                type="text"
                required
                value={dept}
                onChange={(e) => setDept(e.target.value)}
                placeholder="Type department (e.g. Android, AI/ML, Full Stack, UI/UX)"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0a0b0e] border border-white/10 text-white placeholder-white/30 focus:border-[#FF6B35] focus:outline-none"
              />
              <p className="text-[11px] text-white/40 mt-1">
                Type any department name of your choice
              </p>
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-white/60 mb-1.5">
              Short Description / Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A brief intro about their passion, interests, and contributions..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0a0b0e] border border-white/10 text-white placeholder-white/30 focus:border-[#FF6B35] focus:outline-none resize-none"
            />
          </div>

          {/* Skills & Joined Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/60 mb-1.5">
                Skills (comma separated)
              </label>
              <input
                type="text"
                value={skillsStr}
                onChange={(e) => setSkillsStr(e.target.value)}
                placeholder="React.js, Next.js, Node.js, Python"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0a0b0e] border border-white/10 text-white placeholder-white/30 focus:border-[#FF6B35] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/60 mb-1.5">
                Joined Date
              </label>
              <input
                type="text"
                value={joined}
                onChange={(e) => setJoined(e.target.value)}
                placeholder="e.g. June 2026"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0a0b0e] border border-white/10 text-white placeholder-white/30 focus:border-[#FF6B35] focus:outline-none"
              />
            </div>
          </div>

          {/* Social Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/60 mb-1.5">
                LinkedIn URL (optional)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="https://www.linkedin.com/in/username"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0a0b0e] border border-white/10 text-white placeholder-white/30 focus:border-[#FF6B35] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/60 mb-1.5">
                GitHub URL / Email (optional)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0a0b0e] border border-white/10 text-white placeholder-white/30 focus:border-[#FF6B35] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Display Order & Active Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/60 mb-1.5">
                Display Order
              </label>
              <input
                type="number"
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                placeholder="0"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0a0b0e] border border-white/10 text-white placeholder-white/30 focus:border-[#FF6B35] focus:outline-none"
              />
              <p className="text-[11px] text-white/40 mt-1">
                Lower numbers appear first within their category.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/60 mb-1.5">
                Active Status
              </label>
              <button
                type="button"
                onClick={() => setIsActive(!isActive)}
                className={`w-full px-4 py-2.5 rounded-xl text-sm font-semibold border flex items-center justify-between transition-all ${
                  isActive
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-white/5 border-white/10 text-white/50'
                }`}
              >
                <span>{isActive ? '● Active (Visible)' : '○ Inactive (Hidden)'}</span>
                <span className="text-xs uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/10">
                  {isActive ? 'Enabled' : 'Disabled'}
                </span>
              </button>
              <p className="text-[11px] text-white/40 mt-1">
                Inactive members are hidden from the public Teams page.
              </p>
            </div>
          </div>

          {/* Footer Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white/70 hover:text-white hover:bg-white/5 border border-white/10 transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || isUploading}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-[#FF6B35] hover:bg-[#e65a26] text-white transition-all shadow-lg shadow-[#FF6B35]/25 flex items-center gap-2 disabled:opacity-50"
            >
              {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSaving ? 'Saving...' : member ? 'Update Member' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

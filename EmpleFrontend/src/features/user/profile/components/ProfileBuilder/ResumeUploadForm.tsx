'use client';

import React, { useState, useEffect, useRef } from 'react';
import { UserProfile } from '../../types';
import { UploadCloud, FileText, Image as ImageIcon, CheckCircle2, Trash2, Eye, RefreshCw, Loader2, AlertCircle } from 'lucide-react';
import { uploadUserImage, uploadUserDocument } from '@/shared/services/upload.service';
import { UploadLoadingButton } from '@/shared/components/ui/UploadLoadingButton';
import { resolveImageUrl, isLocalhostUrl } from '@/shared/utils/imageUrl';
import { apiRequest } from '@/shared/utils/api';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export function ResumeUploadForm({
  profile,
  onChange,
  errors = [],
  autoFocusField,
  onUploadingChange
}: {
  profile: Partial<UserProfile>,
  onChange: (v: Partial<UserProfile>) => void,
  errors?: string[],
  autoFocusField?: string,
  onUploadingChange?: (busy: boolean) => void
}) {
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [error, setError] = useState('');
  const [photoSuccess, setPhotoSuccess] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [photoLoadError, setPhotoLoadError] = useState(false);
  const [localFile, setLocalFile] = useState<File | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPhotoLoadError(false);
  }, [profile.profilePhoto, previewUrl]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (autoFocusField === 'resumeUrl' && containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [autoFocusField]);

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    setUploadingResume(true);
    onUploadingChange?.(true);
    setError('');

    try {
      const url = await uploadUserDocument(file, 'resume');

      setLocalFile(file);
      // A newly uploaded resume is private until the owner opts in.
      onChange({ resumeUrl: url, resumePublic: false });
    } catch (err: any) {
      setError(err.message || 'Failed to upload resume');
    } finally {
      setUploadingResume(false);
      onUploadingChange?.(false);
      input.value = '';
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    setError('');
    setPhotoSuccess('');

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError('Invalid image format. Please select a JPG, PNG, or WebP image.');
      input.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setError('Image size exceeds the 5MB limit.');
      input.value = '';
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objectUrl;
    });
    setPhotoLoadError(false);
    setUploadingPhoto(true);
    onUploadingChange?.(true);

    try {
      const url = await uploadUserImage(file, 'profile');
      onChange({ profilePhoto: url });
      setPhotoSuccess('Photo uploaded. Click Save Draft or Publish Portfolio to persist.');
    } catch (err: any) {
      setError(err.message || 'Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
      onUploadingChange?.(false);
      setPreviewUrl((prev) => {
        if (prev === objectUrl) {
          URL.revokeObjectURL(objectUrl);
          return null;
        }
        return prev;
      });
      input.value = '';
    }
  };

  const getImageUrl = (path?: string) => resolveImageUrl(path);
  const displayedPhotoUrl = previewUrl || getImageUrl(profile.profilePhoto);

  // Owner-only: ask the backend for a short-lived link; the stored resume location is never opened directly.
  const openOwnResume = async (inline: boolean) => {
    setError('');
    const win = window.open('', '_blank'); // opened synchronously so pop-up blockers allow it
    try {
      const res = await apiRequest<{ success: boolean; data: { url: string } }>(`/api/v1/profile/resume${inline ? '?inline=true' : ''}`);
      const target = resolveImageUrl(res.data.url);
      if (win) { win.opener = null; win.location.href = target; } else { window.location.href = target; }
    } catch (err: any) {
      win?.close();
      setError(err.message || 'Could not open your resume');
    }
  };

  // A resume saved while developing locally points at the developer's machine and cannot be retrieved in production.
  const resumeUnavailable =
    !!profile.resumeUrl && isLocalhostUrl(profile.resumeUrl) &&
    typeof window !== 'undefined' && !/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);

  const removeResume = () => {
    onChange({ resumeUrl: '', resumePublic: false });
    setLocalFile(null);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const hasResumeError = errors.includes('resumeUrl');

  return (
    <div ref={containerRef} className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="border-b pb-4" style={{ borderColor: 'var(--border)' }}>
        <h2 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Resume & Media</h2>

      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm font-medium">
          {error}
        </div>
      )}

      {photoSuccess && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 text-sm font-medium">
          {photoSuccess}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile Photo */}
        <div className="p-6 border rounded-2xl flex flex-col items-center justify-center transition-all shadow-sm hover:shadow-md" style={{ borderColor: 'var(--border)', background: 'var(--surface2)' }}>
          {displayedPhotoUrl && !photoLoadError ? (
            <div className="relative mb-6 group shrink-0">
              <div className="w-32 h-32 aspect-square rounded-full overflow-hidden border-4 shadow-lg shrink-0" style={{ borderColor: 'var(--surface)' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={displayedPhotoUrl}
                  alt="Profile"
                  onError={() => setPhotoLoadError(true)}
                  className="w-full h-full aspect-square object-cover object-center transition-transform group-hover:scale-105"
                />
              </div>
              <button
                type="button"
                aria-label="Remove profile photo"
                onClick={() => {
                  onChange({ profilePhoto: '' });
                  setPhotoSuccess('');
                  setPhotoLoadError(false);
                }}
                className="absolute bottom-0 right-0 rounded-full p-2.5 shadow-lg transition-colors bg-red-500 text-white hover:bg-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="w-32 h-32 aspect-square rounded-full flex items-center justify-center mb-6 shadow-inner shrink-0" style={{ background: 'var(--orange-dim)', color: 'var(--orange)' }}>
              <ImageIcon className="w-10 h-10" />
            </div>
          )}
          <h3 className="font-semibold text-lg mb-1" style={{ color: 'var(--text)' }}>Profile Photo</h3>
          <p className="text-sm mb-6 text-center" style={{ color: 'var(--muted)' }}>JPG, PNG, WebP (max 5MB)</p>
          <UploadLoadingButton
            isLoading={uploadingPhoto}
            label="Browse Image"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoUpload}
          />
        </div>

        {/* Resume */}
        <div className={`p-6 border rounded-2xl flex flex-col items-center justify-center transition-all shadow-sm hover:shadow-md ${hasResumeError ? 'border-red-500 bg-red-500/5' : ''}`} style={{ borderColor: hasResumeError ? 'red' : 'var(--border)', background: hasResumeError ? undefined : 'var(--surface2)' }}>
          {profile.resumeUrl ? (
            <div className="w-full flex flex-col animate-in zoom-in-95 duration-300">
              <div className="flex flex-col items-center mb-6">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-emerald-500 mb-1">Resume Uploaded Successfully</h3>
              </div>

              {resumeUnavailable && (
                <div role="alert" className="w-full mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm" style={{ color: 'var(--text)' }}>
                  We can't retrieve your saved resume. Please upload it again using Replace.
                </div>
              )}

              <div className="w-full p-4 rounded-xl border mb-6 space-y-3" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>File Name</span>
                  <span className="text-sm font-medium truncate max-w-[150px]" style={{ color: 'var(--text)' }}>
                    {localFile?.name || profile.resumeUrl.split('/').pop()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>Size</span>
                  <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                    {localFile ? formatFileSize(localFile.size) : 'Unknown'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>Date</span>
                  <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                    {localFile ? new Date().toLocaleDateString() : 'Previously Uploaded'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 w-full">
                <button type="button" onClick={() => openOwnResume(true)} className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold border transition-colors hover:bg-opacity-50" style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'var(--surface)' }}>
                  <Eye className="w-4 h-4" /> Preview
                </button>
                <UploadLoadingButton
                  isLoading={uploadingResume}
                  label="Replace"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword"
                  onChange={handleResumeUpload}
                  icon={<RefreshCw className="w-4 h-4" />}
                  className="border transition-colors hover:bg-opacity-50"
                  style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'var(--surface)' }}
                />
              </div>
              <button type="button" onClick={() => openOwnResume(false)} className="mt-3 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold border transition-colors w-full" style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'var(--surface)' }}>
                <FileText className="w-4 h-4" /> Download my resume
              </button>
              <label className="mt-4 flex items-start gap-3 text-sm cursor-pointer w-full text-left" style={{ color: 'var(--text)' }}>
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 shrink-0"
                  checked={profile.resumePublic === true}
                  onChange={(e) => onChange({ resumePublic: e.target.checked })}
                />
                <span>
                  Allow visitors to download my resume
                  <span className="block text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                    Off by default. When on, a Download Resume button appears on your published portfolio. Save Draft or Publish Portfolio to apply.
                  </span>
                </span>
              </label>
              <button type="button" onClick={removeResume} className="mt-3 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-500/10 transition-colors w-full">
                <Trash2 className="w-4 h-4" /> Remove Resume
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center w-full">
              <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-inner" style={{ background: 'var(--orange-dim)', color: 'var(--orange)' }}>
                <FileText className="w-10 h-10" />
              </div>
              <h3 className="font-semibold text-lg mb-1" style={{ color: 'var(--text)' }}>Upload Resume <span style={{ color: 'var(--orange)' }}>*</span></h3>
              <p className="text-sm mb-6 text-center" style={{ color: 'var(--muted)' }}>PDF, DOCX (max 10MB)</p>

              <UploadLoadingButton
                isLoading={uploadingResume}
                label="Browse File"
                accept=".pdf,.doc,.docx,application/pdf,application/msword"
                onChange={handleResumeUpload}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { TemplateType } from '../../types';
import { upsertProfile } from '../../services/profile.service';
import { ExternalLink, Eye, CheckCircle2, Loader2, Sparkles, AlertCircle } from 'lucide-react';

interface TemplateSelectorProps {
  selected: TemplateType;
  onChange: (t: TemplateType) => void;
  username?: string;
  isPublished?: boolean;
}

export function TemplateSelector({ selected, onChange, username, isPublished }: TemplateSelectorProps) {
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const [activeSuccessMsg, setActiveSuccessMsg] = useState<string | null>(null);
  const [activeErrorMsg, setActiveErrorMsg] = useState<string | null>(null);

  const templates: {
    id: TemplateType;
    name: string;
    tagline: string;
    desc: string;
    badge: string;
    badgeColor: string;
    themeGradient: string;
    accentColor: string;
    previewPattern: string;
  }[] = [
    {
      id: 'emple-classic',
      name: 'Emple Classic',
      tagline: 'Signature Dark & Orange Brand Theme',
      desc: 'Clean corporate minimalism with vibrant orange energy, spinning avatar rings, interactive progress metrics, and organized timeline cards.',
      badge: 'DEFAULT',
      badgeColor: '#f15a22',
      themeGradient: 'linear-gradient(135deg, #161820 0%, #1e2028 100%)',
      accentColor: '#f15a22',
      previewPattern: 'radial-gradient(circle, #f15a22 1.5px, transparent 1.5px)',
    },
    {
      id: 'space',
      name: 'Space',
      tagline: 'Cosmic Starfield & Orbital Mechanics',
      desc: 'Futuristic sci-fi aesthetic with interactive HTML5 canvas starfield, shooting stars, orbital hero planets, and rocket scroll tracking.',
      badge: 'INTERACTIVE SKY',
      badgeColor: '#5b8cff',
      themeGradient: 'linear-gradient(135deg, #070913 0%, #0e1224 100%)',
      accentColor: '#5b8cff',
      previewPattern: 'radial-gradient(circle, #5b8cff 1px, transparent 1px)',
    },
    {
      id: 'gaming',
      name: 'Gaming',
      tagline: 'Retro 8-Bit Arcade & Quests',
      desc: 'Arcade experience with real-time robot walker companion, gem pickups, level HUD, pixel buttons, score counters, and trophy modal.',
      badge: 'PLAYABLE HUD',
      badgeColor: '#ffd23f',
      themeGradient: 'linear-gradient(135deg, #14183a 0%, #1a2044 100%)',
      accentColor: '#ffd23f',
      previewPattern: 'repeating-linear-gradient(45deg, #2e386b 25%, transparent 25%, transparent 75%, #2e386b 75%, #2e386b)',
    },
    {
      id: 'girlies',
      name: 'Girlies',
      tagline: 'Pastel Aesthetic & Polaroid Vibes',
      desc: 'Dreamy soft aesthetic with interactive polaroid hero frame, cute floating stickers, chat bubble career timeline, and sparkle celebrations.',
      badge: 'PASTEL GLOW',
      badgeColor: '#ff6fae',
      themeGradient: 'linear-gradient(135deg, #fff0f5 0%, #ffe4e1 100%)',
      accentColor: '#ff6fae',
      previewPattern: 'radial-gradient(circle, #ff6fae 1.5px, transparent 1.5px)',
    },
    {
      id: 'business',
      name: 'Business',
      tagline: 'Executive Leadership & Key Metrics',
      desc: 'Polished navy & gold design for engineering directors, startup founders, and executives. Highlights impact counters and leadership track record.',
      badge: 'EXECUTIVE',
      badgeColor: '#b4832f',
      themeGradient: 'linear-gradient(135deg, #0f2a47 0%, #1a3a5f 100%)',
      accentColor: '#b4832f',
      previewPattern: 'linear-gradient(135deg, transparent 40%, rgba(180,131,47,0.1) 40%, rgba(180,131,47,0.1) 60%, transparent 60%)',
    },
    {
      id: 'technical',
      name: 'Technical',
      tagline: 'Developer Terminal & Git Commit Log',
      desc: 'Terminal IDE aesthetic with code constant definitions, git log timeline with real hashes, repo card layouts, and system command prompt.',
      badge: 'TERMINAL IDE',
      badgeColor: '#27c93f',
      themeGradient: 'linear-gradient(135deg, #0d1117 0%, #161b22 100%)',
      accentColor: '#27c93f',
      previewPattern: 'linear-gradient(to bottom, transparent 50%, rgba(39, 201, 63, 0.08) 50%)',
    },
  ];

  const handleActivate = async (templateId: TemplateType) => {
    setActivatingId(templateId);
    setActiveSuccessMsg(null);
    setActiveErrorMsg(null);
    try {
      const res = await upsertProfile({ template: templateId });
      if (res.success) {
        onChange(templateId);
        setActiveSuccessMsg(`Template switched to ${templateId.toUpperCase()}! Saved to your profile.`);
        setTimeout(() => setActiveSuccessMsg(null), 4000);
      }
    } catch (err: any) {
      const message = err.message || 'Failed to save profile';
      setActiveErrorMsg(`Failed to activate template: ${message}`);
      setTimeout(() => setActiveErrorMsg(null), 5000);
    } finally {
      setActivatingId(null);
    }
  };

  const previewBase = username ? `/u/${username}` : '/u/preview';

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 gap-4" style={{ borderColor: 'var(--border)' }}>
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--text)' }}>
            <Sparkles className="w-6 h-6 text-[var(--orange)]" />
            <span>Portfolio Templates</span>
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
            Choose from 6 completely custom portfolio themes. Click <b>Activate</b> to immediately save your active design.
          </p>
        </div>

        {username && (
          <a
            href={`/u/${username}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:opacity-90 shadow-sm"
            style={{ background: 'var(--orange)', color: '#fff' }}
          >
            <span>View Active Live</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>

      {activeSuccessMsg && (
        <div className="p-3.5 rounded-xl border flex items-center gap-2.5 text-sm font-semibold text-emerald-400 bg-emerald-500/10 border-emerald-500/20">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{activeSuccessMsg}</span>
        </div>
      )}

      {activeErrorMsg && (
        <div className="p-3.5 rounded-xl border flex items-center gap-2.5 text-sm font-semibold text-red-400 bg-red-500/10 border-red-500/20">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{activeErrorMsg}</span>
        </div>
      )}

      {/* 6 Template Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
        {templates.map((tpl) => {
          const isActive = selected === tpl.id;
          const isActivating = activatingId === tpl.id;

          return (
            <div
              key={tpl.id}
              className={`group relative overflow-hidden rounded-2xl border-2 transition-all duration-300 flex flex-col ${
                isActive ? 'shadow-xl ring-2 ring-[var(--orange-dim)]' : 'hover:border-gray-500'
              }`}
              style={{
                borderColor: isActive ? 'var(--orange)' : 'var(--border)',
                background: 'var(--surface2)',
              }}
            >
              {/* Thumbnail / Header Area */}
              <div
                className="h-44 w-full relative overflow-hidden border-b flex flex-col justify-between p-4"
                style={{
                  background: tpl.themeGradient,
                  borderColor: 'var(--border)',
                }}
              >
                {/* Background Pattern */}
                <div
                  className="absolute inset-0 opacity-25"
                  style={{
                    backgroundImage: tpl.previewPattern,
                    backgroundSize: '24px 24px',
                  }}
                />

                <div className="relative z-10 flex items-start justify-between">
                  <span
                    className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border shadow-sm"
                    style={{
                      background: 'rgba(0,0,0,0.4)',
                      borderColor: tpl.badgeColor,
                      color: tpl.badgeColor,
                    }}
                  >
                    {tpl.badge}
                  </span>

                  {isActive && (
                    <div className="bg-[var(--orange)] text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-lg">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Active
                    </div>
                  )}
                </div>

                <div className="relative z-10">
                  <h3 className="text-xl font-black text-white tracking-wide drop-shadow-md">
                    {tpl.name}
                  </h3>
                  <p className="text-xs text-white/80 font-medium line-clamp-1 drop-shadow-sm mt-0.5">
                    {tpl.tagline}
                  </p>
                </div>
              </div>

              {/* Description & Action Buttons */}
              <div className="p-5 flex flex-col flex-1" style={{ background: 'var(--surface2)' }}>
                <p className="text-xs leading-relaxed mb-5 flex-1" style={{ color: 'var(--muted)' }}>
                  {tpl.desc}
                </p>

                <div className="flex items-center gap-2 mt-auto pt-2">
                  {/* Immediate 1-Click Activate Button */}
                  <button
                    type="button"
                    onClick={() => handleActivate(tpl.id)}
                    disabled={isActive || isActivating}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:cursor-default"
                    style={{
                      background: isActive ? 'var(--orange)' : 'var(--surface)',
                      color: isActive ? '#fff' : 'var(--text)',
                      border: isActive ? 'none' : '1px solid var(--border)',
                    }}
                  >
                    {isActivating ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Activating...</span>
                      </>
                    ) : isActive ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Active Template</span>
                      </>
                    ) : (
                      <span>Activate</span>
                    )}
                  </button>

                  {/* Preview Button (opens template preview with current user data) */}
                  <a
                    href={`${previewBase}?preview=${tpl.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all flex items-center gap-1.5 hover:bg-white/5 cursor-pointer"
                    style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                    title={`Live preview ${tpl.name}`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TemplateSelector;

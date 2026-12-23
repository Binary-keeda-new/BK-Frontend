'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { resolveImageUrl } from '@/shared/utils/imageUrl';
import { UserProfile } from '../../types';
import { getResumeDownloadHref } from '../../utils/resume';

interface BusinessTemplateProps {
  profile: UserProfile;
}

export function BusinessTemplate({ profile }: BusinessTemplateProps) {
  const resumeHref = getResumeDownloadHref(profile);
  const {
    personalInfo,
    about,
    education = [],
    experience = [],
    projects = [],
    skills,
    achievements = [],
    socialLinks,
  } = profile;

  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [navOpen, setNavOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const resolvedPhotoUrl = resolveImageUrl(profile.profilePhoto);
  useEffect(() => {
    setPhotoError(false);
  }, [profile.profilePhoto]);

  useEffect(() => {
    let t: string | null = null;
    try {
      t = localStorage.getItem('portfolio-theme-business');
    } catch {}
    if (t === 'light' || t === 'dark') {
      setTheme(t);
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('portfolio-theme-business', next);
    } catch {}
  };

  const fullName = personalInfo?.fullName || profile.username || 'Executive Leader';
  const nameParts = fullName.split(' ');
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(' ');
  const initials = (firstName[0] || 'B') + (lastName[0] || '');

  const allSkills = useMemo(() => {
    if (!skills) return [];
    const list: string[] = [];
    Object.values(skills).forEach((items) => {
      if (Array.isArray(items)) {
        items.forEach((s) => {
          if (s && typeof s === 'string' && s.trim()) list.push(s.trim());
        });
      }
    });
    return Array.from(new Set(list));
  }, [skills]);

  return (
    <div id="tpl-business" data-theme={theme}>
      <style>{`

  #tpl-business *, #tpl-business *::before, #tpl-business *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html[data-theme="light"] { color-scheme: light; --bg: #ffffff; --alt: #f4f6f9; --card: #ffffff; --line: #dde3ea; --navy: #0f2a47; --ink: #1b2430; --soft: #46525f; --muted: #6b7785; --gold: #b4832f; --gold-bg: #f8efdc; --hero: #0f2a47; --on-hero: #ffffff; --nav: rgba(255,255,255,.94); --shadow: 0 6px 24px rgba(15,42,71,.08); }
  html[data-theme="dark"]  { color-scheme: dark; --bg: #0c1522; --alt: #101c2d; --card: #142238; --line: #26384f; --navy: #e8eef6; --ink: #e8eef6; --soft: #b6c3d3; --muted: #8a9bb0; --gold: #e0b062; --gold-bg: #2a2416; --hero: #0a1220; --on-hero: #ffffff; --nav: rgba(12,21,34,.94); --shadow: 0 6px 24px rgba(0,0,0,.35); }

  #tpl-business { scroll-behavior: smooth; scroll-padding-top: 72px; }
  #tpl-business { font-family: Arial, Helvetica, sans-serif; color: var(--ink); background: var(--bg); line-height: 1.65; transition: background-color .3s, color .3s; }
  h1, h2, h3, .serif { font-family: Georgia, 'Times New Roman', serif; font-weight: 700; color: var(--navy); }
  .wrap { max-width: 1120px; margin: 0 auto; padding: 0 28px; }

  /* nav */
  header { position: fixed; top: 0; left: 0; right: 0; z-index: 50; background: var(--nav); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
  .bar { height: 68px; display: flex; align-items: center; justify-content: space-between; gap: 20px; }
  .brand { font-family: Georgia, serif; font-size: 20px; font-weight: 700; color: var(--navy); text-decoration: none; letter-spacing: .2px; }
  .brand small { display: block; font-family: Arial, sans-serif; font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: var(--gold); font-weight: 700; margin-top: -3px; }
  nav ul { display: flex; gap: 26px; list-style: none; }
  nav a { font-size: 13px; font-weight: 700; color: var(--soft); text-decoration: none; padding: 6px 0; border-bottom: 2px solid transparent; transition: color .2s, border-color .2s; }
  nav a:hover, nav a.on { color: var(--navy); border-color: var(--gold); }
  .actions { display: flex; align-items: center; gap: 10px; }
  .btn { display: inline-flex; align-items: center; gap: 8px; font: 700 13px Arial, sans-serif; padding: 11px 22px; border-radius: 4px; cursor: pointer; text-decoration: none; border: 1.5px solid var(--navy); transition: background .2s, color .2s, transform .15s, box-shadow .2s; }
  .btn:hover { transform: translateY(-1px); box-shadow: var(--shadow); }
  .btn.solid { background: var(--navy); color: var(--bg); }
  .btn.ghost { background: transparent; color: var(--navy); }
  .btn.gold { background: var(--gold); border-color: var(--gold); color: #fff; }
  .icon { width: 38px; height: 38px; display: grid; place-items: center; background: transparent; color: var(--navy); border: 1.5px solid var(--line); border-radius: 4px; cursor: pointer; font-size: 15px; }
  .icon:hover { border-color: var(--gold); }
  .menu { display: none; }
  .btn:focus-visible, .icon:focus-visible, nav a:focus-visible, .brand:focus-visible, .mi:focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }

  /* hero */
  .hero { background: var(--hero); color: var(--on-hero); padding: 140px 0 0; position: relative; overflow: hidden; }
  .hero::before { content: ''; position: absolute; right: -120px; top: -120px; width: 520px; height: 520px; border-radius: 50%; border: 80px solid rgba(180,131,47,.12); animation: slow 30s linear infinite; }
  @keyframes slow { to { transform: rotate(360deg); } }
  .hero-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 60px; align-items: center; position: relative; padding-bottom: 110px; }
  .eyebrow { font-size: 12px; font-weight: 700; letter-spacing: 3px; text-transform: uppercase; color: #e0b062; margin-bottom: 18px; }
  .hero h1 { color: #fff; font-size: clamp(38px, 5.2vw, 62px); line-height: 1.08; margin-bottom: 20px; }
  .hero h1 em { font-style: normal; color: #e0b062; }
  .lead { font-size: 18px; color: #c9d4e2; max-width: 560px; margin-bottom: 32px; }
  .hero .btn.ghost { color: #fff; border-color: rgba(255,255,255,.5); }
  .hero .btn.ghost:hover { border-color: #fff; background: rgba(255,255,255,.08); }
  .hero .btn.solid { background: #fff; color: #0f2a47; border-color: #fff; }
  .portrait { position: relative; justify-self: center; width: min(320px, 100%); margin: 14px; }
  .portrait::before { content: ''; position: absolute; inset: -14px; border: 2px solid #e0b062; border-radius: 50%; }
  .portrait img { position: relative; width: 100%; aspect-ratio: 1; object-fit: cover; display: block; border-radius: 50%; box-shadow: 0 24px 60px rgba(0,0,0,.4); }
  .metrics { background: var(--card); border: 1px solid var(--line); border-radius: 8px; box-shadow: var(--shadow); display: grid; grid-template-columns: repeat(4, 1fr); position: relative; z-index: 2; margin-top: -52px; }
  .metric { padding: 26px 20px; text-align: center; border-right: 1px solid var(--line); }
  .metric:last-child { border-right: 0; }
  .metric b { display: block; font-family: Georgia, serif; font-size: 34px; color: var(--navy); line-height: 1.1; }
  .metric span { display: block; margin-top: 6px; font-size: 12px; letter-spacing: .6px; text-transform: uppercase; color: var(--muted); font-weight: 700; }
  .after-hero { height: 20px; }

  /* sections */
  section { padding: 84px 0; }
  .alt { background: var(--alt); }
  .kicker { font-size: 12px; font-weight: 700; letter-spacing: 3px; text-transform: uppercase; color: var(--gold); margin-bottom: 10px; }
  h2 { font-size: clamp(28px, 3.4vw, 40px); line-height: 1.2; margin-bottom: 14px; }
  .rule { width: 60px; height: 3px; background: var(--gold); margin-bottom: 36px; }
  .intro { max-width: 760px; font-size: 17px; color: var(--soft); margin-bottom: 40px; }

  /* summary */
  .two { display: grid; grid-template-columns: 1.3fr 1fr; gap: 56px; align-items: start; }
  .two p { font-size: 17px; color: var(--soft); margin-bottom: 16px; }
  .facts { background: var(--card); border: 1px solid var(--line); border-top: 3px solid var(--gold); border-radius: 6px; padding: 26px; box-shadow: var(--shadow); }
  .facts h3 { font-size: 17px; margin-bottom: 14px; }
  .facts li { list-style: none; padding: 10px 0; border-bottom: 1px solid var(--line); font-size: 14px; color: var(--soft); display: flex; gap: 10px; }
  .facts li:last-child { border-bottom: 0; }
  .facts li::before { content: '✓'; color: var(--gold); font-weight: 700; }

  /* impact grid */
  .impact { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
  .tile { background: var(--card); border: 1px solid var(--line); border-radius: 6px; padding: 28px 24px; transition: transform .25s, box-shadow .25s, border-color .25s; }
  .tile:hover { transform: translateY(-4px); box-shadow: var(--shadow); border-color: var(--gold); }
  .tile .num { font-family: Georgia, serif; font-size: 40px; font-weight: 700; color: var(--gold); line-height: 1; }
  .tile h3 { font-size: 17px; margin: 12px 0 6px; }
  .tile p { font-size: 14px; color: var(--soft); }

  /* experience */
  .roles { display: flex; flex-direction: column; }
  .role { display: grid; grid-template-columns: 220px 1fr; gap: 40px; padding: 34px 0; border-top: 1px solid var(--line); }
  .role:last-child { border-bottom: 1px solid var(--line); }
  .when { font-size: 13px; font-weight: 700; color: var(--navy); }
  .when small { display: block; font-weight: 400; color: var(--muted); margin-top: 4px; font-size: 13px; }
  .pill { display: inline-block; margin-top: 10px; font-size: 11px; font-weight: 700; letter-spacing: .8px; text-transform: uppercase; padding: 3px 10px; border-radius: 99px; background: var(--gold-bg); color: var(--gold); }
  .role h3 { font-size: 22px; margin-bottom: 2px; }
  .co { color: var(--gold); font-weight: 700; font-size: 14px; margin-bottom: 14px; }
  .role ul { list-style: none; display: flex; flex-direction: column; gap: 9px; }
  .role li { position: relative; padding-left: 20px; font-size: 15px; color: var(--soft); }
  .role li::before { content: ''; position: absolute; left: 0; top: 10px; width: 8px; height: 2px; background: var(--gold); }

  /* venture */
  .venture { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
  .vcard { background: var(--card); border: 1px solid var(--line); border-radius: 6px; padding: 28px 26px; transition: box-shadow .25s, transform .25s; }
  .vcard:hover { box-shadow: var(--shadow); transform: translateY(-3px); }
  .vcard .tag { font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: var(--gold); }
  .vcard h3 { font-size: 19px; margin: 8px 0 8px; line-height: 1.3; }
  .vcard p { font-size: 14px; color: var(--soft); }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
  .chip { font-size: 12px; font-weight: 700; padding: 4px 11px; border-radius: 3px; background: var(--alt); border: 1px solid var(--line); color: var(--soft); }
  .alt .chip { background: var(--card); }

  /* competencies */
  .comp { display: grid; grid-template-columns: repeat(2, 1fr); gap: 22px; }
  .cbox { background: var(--card); border: 1px solid var(--line); border-radius: 6px; padding: 26px; }
  .cbox h3 { font-size: 18px; margin-bottom: 12px; padding-bottom: 10px; border-bottom: 2px solid var(--gold-bg); }

  /* education + recognition */
  .edu { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
  .ecard { background: var(--card); border: 1px solid var(--line); border-left: 4px solid var(--gold); border-radius: 6px; padding: 26px; }
  .ecard h3 { font-size: 18px; line-height: 1.3; margin-bottom: 6px; }
  .ecard .s { color: var(--gold); font-weight: 700; font-size: 14px; }
  .ecard .p { font-size: 13px; color: var(--muted); margin: 4px 0 12px; }
  .score { display: inline-block; font-weight: 700; font-size: 13px; padding: 4px 12px; background: var(--navy); color: var(--bg); border-radius: 3px; }
  .recs { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
  .rec { display: flex; gap: 16px; background: var(--card); border: 1px solid var(--line); border-radius: 6px; padding: 22px; }
  .rec .n { font-family: Georgia, serif; font-size: 26px; font-weight: 700; color: var(--gold); line-height: 1; min-width: 34px; }
  .rec p { font-size: 14.5px; color: var(--soft); }
  .rec strong { color: var(--navy); }

  /* cta */
  .cta { background: var(--hero); color: #fff; text-align: center; padding: 84px 0; }
  .cta h2 { color: #fff; margin-bottom: 12px; }
  .cta p { color: #c9d4e2; max-width: 560px; margin: 0 auto 30px; font-size: 17px; }
  .cta .btn.solid { background: #fff; color: #0f2a47; border-color: #fff; }
  footer { background: var(--hero); color: #8fa1b8; font-size: 13px; text-align: center; padding: 22px; border-top: 1px solid rgba(255,255,255,.1); }

  /* modal */
  .overlay { display: none; position: fixed; inset: 0; z-index: 200; background: rgba(8,16,28,.65); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); align-items: center; justify-content: center; padding: 20px; }
  .overlay.open { display: flex; }
  .modal { position: relative; width: 100%; max-width: 440px; background: var(--card); border-top: 4px solid var(--gold); border-radius: 6px; padding: 34px 30px; box-shadow: 0 24px 60px rgba(0,0,0,.35); animation: up .25s ease; }
  @keyframes up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
  .modal h3 { font-size: 24px; margin-bottom: 4px; }
  .modal .sub { color: var(--muted); font-size: 14px; margin-bottom: 22px; }
  .x { position: absolute; top: 12px; right: 16px; background: none; border: 0; font-size: 20px; color: var(--muted); cursor: pointer; }
  .mi { display: flex; align-items: center; gap: 14px; padding: 13px 15px; margin-bottom: 10px; text-decoration: none; color: var(--ink); font-size: 14px; font-weight: 700; border: 1px solid var(--line); border-radius: 4px; transition: border-color .2s, background .2s; }
  .mi:hover { border-color: var(--gold); background: var(--alt); }

  .js .rv { opacity: 0; transform: translateY(22px); transition: opacity .6s ease var(--d, 0ms), transform .6s ease var(--d, 0ms); }
  .js .rv.in { opacity: 1; transform: none; }

  @media (max-width: 900px) {
    nav { display: none; position: absolute; top: 68px; left: 0; right: 0; background: var(--nav); border-bottom: 1px solid var(--line); padding: 10px 28px 18px; }
    nav.open { display: block; }
    nav ul { flex-direction: column; gap: 4px; }
    nav a { display: block; padding: 10px 0; }
    .menu { display: grid; }
    .actions .btn { display: none; }
    .hero { padding-top: 110px; }
    .hero-grid, .two { grid-template-columns: 1fr; gap: 44px; }
    .portrait { width: 260px; order: -1; }
    .metrics { grid-template-columns: repeat(2, 1fr); }
    .metric:nth-child(2) { border-right: 0; }
    .metric:nth-child(-n+2) { border-bottom: 1px solid var(--line); }
    .impact, .venture, .comp, .edu, .recs { grid-template-columns: 1fr; }
    .role { grid-template-columns: 1fr; gap: 12px; }
    .after-hero { height: 20px; }
    section { padding: 64px 0; }
  }
  @media (prefers-reduced-motion: reduce) { #tpl-business { scroll-behavior: auto; } #tpl-business *, #tpl-business *::before, #tpl-business *::after { animation: none !important; transition: none !important; } .js .rv { opacity: 1; transform: none; } }

        #tpl-business {
          min-height: 100vh;
          position: relative;
        }
        #tpl-business .bus-header {
          position: sticky;
          top: 0;
          z-index: 50;
          background: var(--bg-soft);
          border-bottom: 1px solid var(--border);
          padding: 16px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        #tpl-business .bus-logo {
          font-size: 1.25rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          color: var(--ink);
        }
        #tpl-business .bus-logo span {
          color: #b4832f;
        }
        #tpl-business .bus-nav-links {
          display: flex;
          gap: 28px;
          font-size: 0.9rem;
          font-weight: 600;
        }
        #tpl-business .bus-hero {
          padding: 80px 32px;
          max-width: 1100px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 60px;
          align-items: center;
        }
        @media (max-width: 860px) {
          #tpl-business .bus-hero {
            grid-template-columns: 1fr;
            text-align: center;
          }
        }
        #tpl-business .bus-lead {
          font-size: 0.85rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: #b4832f;
          margin-bottom: 12px;
        }
        #tpl-business .bus-name {
          font-size: 3rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          line-height: 1.15;
          margin-bottom: 20px;
          color: var(--ink);
        }
        #tpl-business .bus-summary {
          font-size: 1.1rem;
          color: var(--muted);
          line-height: 1.7;
          margin-bottom: 32px;
        }
        #tpl-business .bus-metrics {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 60px;
        }
        #tpl-business .metric-box {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 24px;
        }
        #tpl-business .metric-value {
          font-size: 2rem;
          font-weight: 800;
          color: #b4832f;
          margin-bottom: 6px;
        }
        #tpl-business .metric-title {
          font-size: 0.85rem;
          color: var(--muted);
          font-weight: 600;
          text-transform: uppercase;
        }
        #tpl-business .bus-section {
          padding: 60px 32px;
          max-width: 1100px;
          margin: 0 auto;
        }
        #tpl-business .bus-exp-item {
          display: grid;
          grid-template-columns: 260px 1fr;
          gap: 32px;
          padding: 28px 0;
          border-bottom: 1px solid var(--border);
        }
        @media (max-width: 768px) {
          #tpl-business .bus-exp-item {
            grid-template-columns: 1fr;
            gap: 12px;
          }
        }
        #tpl-business .bus-proj-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 28px;
        }
        #tpl-business .bus-proj-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 28px;
        }
      `}</style>

      {/* TOP HEADER */}
      <header className="bus-header">
        <div className="bus-logo">
          {firstName} <span>{lastName}</span>
        </div>
        <div className="bus-nav-links">
          {experience.length > 0 && <a href="#experience">Experience</a>}
          {projects.length > 0 && <a href="#ventures">Ventures &amp; Work</a>}
          {allSkills.length > 0 && <a href="#strengths">Core Strengths</a>}
          {education.length > 0 && <a href="#education">Education</a>}
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button
            onClick={toggleTheme}
            style={{
              background: 'none',
              border: '1px solid var(--border)',
              borderRadius: 20,
              padding: '6px 14px',
              fontSize: 13,
              cursor: 'pointer',
              color: 'var(--ink)',
            }}
          >
            {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
          <button
            onClick={() => setContactOpen(true)}
            style={{
              background: '#b4832f',
              color: '#fff',
              border: 'none',
              borderRadius: 20,
              padding: '8px 20px',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            Connect
          </button>
        </div>
      </header>

      {/* HERO SECTION */}
      <div className="bus-hero" id="summary">
        <div>
          <div className="bus-lead">{personalInfo?.headline || 'Executive Portfolio'}</div>
          <h1 className="bus-name">
            Leading Strategy, Tech &amp; Scalable Impact
          </h1>
          <p className="bus-summary">
            {personalInfo?.tagline ||
              about?.bio ||
              about?.professionalSummary ||
              'Experienced leader driving technical innovation, operational excellence, and organizational growth.'}
          </p>
          <div style={{ display: 'flex', gap: 16 }}>
            <button
              onClick={() => setContactOpen(true)}
              style={{
                background: '#b4832f',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                padding: '12px 28px',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              Get in Touch
            </button>
            {resumeHref && (
              <a
                href={resumeHref}
                target="_blank"
                rel="noreferrer"
                style={{
                  background: 'var(--card)',
                  color: 'var(--ink)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  padding: '12px 24px',
                  fontWeight: 600,
                  fontSize: 14,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                Executive Resume ↗
              </a>
            )}
          </div>
        </div>

        {/* HERO PHOTO / EMBLEM */}
        <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
          {resolvedPhotoUrl && !photoError ? (
            <img
              src={resolvedPhotoUrl}
              alt={fullName}
              onError={() => setPhotoError(true)}
              style={{
                width: 'min(280px, 100%)',
                height: 'auto',
                aspectRatio: '1 / 1',
                flexShrink: 0,
                borderRadius: '50%',
                objectFit: 'cover',
                objectPosition: 'center',
                border: '4px solid #b4832f',
                boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
              }}
            />
          ) : (
            <div
              style={{
                width: 'min(260px, 100%)',
                height: 'auto',
                aspectRatio: '1 / 1',
                flexShrink: 0,
                borderRadius: '50%',
                background: 'var(--card)',
                border: '3px solid #b4832f',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 64,
                fontWeight: 800,
                color: '#b4832f',
              }}
            >
              {initials}
            </div>
          )}
        </div>
      </div>

      {/* METRICS & IMPACT BANNER */}
      <div className="bus-section" style={{ paddingTop: 0 }}>
        <div className="bus-metrics">
          {experience.length > 0 && (
            <div className="metric-box">
              <div className="metric-value">{experience.length}+</div>
              <div className="metric-title">Leadership &amp; Roles</div>
            </div>
          )}
          {projects.length > 0 && (
            <div className="metric-box">
              <div className="metric-value">{projects.length}+</div>
              <div className="metric-title">Key Initiatives</div>
            </div>
          )}
          {allSkills.length > 0 && (
            <div className="metric-box">
              <div className="metric-value">{allSkills.length}+</div>
              <div className="metric-title">Core Competencies</div>
            </div>
          )}
          {achievements.length > 0 && (
            <div className="metric-box">
              <div className="metric-value">{achievements.length}+</div>
              <div className="metric-title">Industry Honors</div>
            </div>
          )}
        </div>
      </div>

      {/* PROFESSIONAL EXPERIENCE */}
      {experience.length > 0 && (
        <section id="experience" className="bus-section">
          <div className="bus-lead">Track Record</div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 30, color: 'var(--ink)' }}>
            Professional Experience
          </h2>
          <div>
            {experience.map((exp, idx) => {
              const sDate = exp.startDate
                ? new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                : '';
              const eDate = exp.currentRole
                ? 'Present'
                : exp.endDate
                ? new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                : '';
              return (
                <div key={idx} className="bus-exp-item">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--ink)' }}>
                      {exp.company}
                    </div>
                    <div style={{ color: '#b4832f', fontSize: '0.9rem', marginTop: 4 }}>
                      {sDate} – {eDate}
                    </div>
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 10px 0', color: 'var(--ink)' }}>
                      {exp.role}
                    </h3>
                    {exp.description && (
                      <p style={{ color: 'var(--muted)', lineHeight: 1.6, whiteSpace: 'pre-line', margin: 0 }}>
                        {exp.description}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* VENTURES & PROJECTS */}
      {projects.length > 0 && (
        <section id="ventures" className="bus-section">
          <div className="bus-lead">Portfolio</div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 30, color: 'var(--ink)' }}>
            Strategic Initiatives &amp; Projects
          </h2>
          <div className="bus-proj-grid">
            {projects.map((proj, idx) => (
              <div key={idx} className="bus-proj-card">
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 12, color: 'var(--ink)' }}>
                  {proj.name}
                </h3>
                <p style={{ color: 'var(--muted)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 16 }}>
                  {proj.description}
                </p>
                {proj.technologies && proj.technologies.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                    {proj.technologies.map((t, tidx) => (
                      <span
                        key={tidx}
                        style={{
                          background: 'rgba(180,131,47,0.1)',
                          color: '#b4832f',
                          padding: '3px 10px',
                          borderRadius: 4,
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 12 }}>
                  {proj.liveUrl && (
                    <a
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: '#b4832f', fontWeight: 700, fontSize: 13 }}
                    >
                      View Live ↗
                    </a>
                  )}
                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'var(--muted)', fontWeight: 600, fontSize: 13 }}
                    >
                      Repository ↗
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CORE STRENGTHS & SKILLS */}
      {allSkills.length > 0 && (
        <section id="strengths" className="bus-section">
          <div className="bus-lead">Capabilities</div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 24, color: 'var(--ink)' }}>
            Core Strengths &amp; Competencies
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {allSkills.map((s, idx) => (
              <span
                key={idx}
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  padding: '8px 18px',
                  borderRadius: 6,
                  fontWeight: 600,
                  fontSize: 14,
                  color: 'var(--ink)',
                }}
              >
                {s}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* EDUCATION */}
      {education.length > 0 && (
        <section id="education" className="bus-section">
          <div className="bus-lead">Credentials</div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 24, color: 'var(--ink)' }}>
            Education &amp; Background
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            {education.map((edu, idx) => (
              <div
                key={idx}
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  padding: 24,
                  borderRadius: 12,
                }}
              >
                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--ink)' }}>
                  {edu.degree} {edu.branch ? `— ${edu.branch}` : ''}
                </div>
                <div style={{ color: '#b4832f', fontWeight: 600, margin: '6px 0' }}>
                  {edu.institution}
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  {edu.startYear} – {edu.endYear || 'Present'} {edu.cgpa ? `| Score: ${edu.cgpa}` : ''}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '40px 32px', textAlign: 'center' }}>
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
          © {new Date().getFullYear()} {fullName}. Executive Leadership.
        </p>
      </footer>

      {/* CONTACT MODAL */}
      {contactOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: 20,
          }}
          onClick={() => setContactOpen(false)}
        >
          <div
            style={{
              background: 'var(--bg-soft)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              maxWidth: 440,
              width: '100%',
              padding: 32,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: '1.3rem', color: 'var(--ink)' }}>Get In Touch</h3>
              <button
                onClick={() => setContactOpen(false)}
                style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: 'var(--muted)' }}
              >
                ✕
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {personalInfo?.email && (
                <a href={`mailto:${personalInfo.email}`} style={{ color: '#b4832f', fontWeight: 600 }}>
                  ✉️ {personalInfo.email}
                </a>
              )}
              {personalInfo?.phone && (
                <a href={`tel:${personalInfo.phone}`} style={{ color: 'var(--ink)' }}>
                  📞 {personalInfo.phone}
                </a>
              )}
              {socialLinks?.linkedin && (
                <a href={socialLinks.linkedin} target="_blank" rel="noreferrer" style={{ color: 'var(--ink)' }}>
                  🔗 LinkedIn Profile
                </a>
              )}
              {personalInfo?.website && (
                <a href={personalInfo.website} target="_blank" rel="noreferrer" style={{ color: 'var(--ink)' }}>
                  🌐 Official Website
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BusinessTemplate;

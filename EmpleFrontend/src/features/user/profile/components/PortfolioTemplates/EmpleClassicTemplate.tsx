'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { resolveImageUrl } from '@/shared/utils/imageUrl';
import { UserProfile } from '../../types';
import { getResumeDownloadHref } from '../../utils/resume';

interface EmpleClassicTemplateProps {
  profile: UserProfile;
}

export function EmpleClassicTemplate({ profile }: EmpleClassicTemplateProps) {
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

  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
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
      t = localStorage.getItem('theme');
    } catch {}
    if (t === 'light' || t === 'dark') {
      setTheme(t);
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch {}
  };

  const fullName = personalInfo?.fullName || profile.username || 'Creator';
  const nameParts = fullName.split(' ');
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(' ');
  const initials = (firstName[0] || 'E') + (lastName[0] || '');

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
    <div id="tpl-emple-classic" data-theme={theme}>
      <style>{`

  #tpl-emple-classic *, #tpl-emple-classic *::before, #tpl-emple-classic *::after { box-sizing: border-box; margin: 0; padding: 0; }

  html[data-theme="dark"] {
    color-scheme: dark;
    --bg: #0a0a0a; --surface: #121212; --card: #1a1a1a; --border: #2c2c2c;
    --a1: #ff6b00; --a2: #ff9a3c; --a3: #ffc46b; --text: #f5f5f5; --muted: #9a9a9a; --body: #cfcfcf;
    --tag: #222; --nav: rgba(10,10,10,.85); --glow: rgba(255,107,0,.32); --line: rgba(255,107,0,.07); --onacc: #0a0a0a;
  }
  html[data-theme="light"] {
    color-scheme: light;
    --bg: #fffaf4; --surface: #fff1e2; --card: #ffffff; --border: #f0d6bd;
    --a1: #e25a00; --a2: #f07a1a; --a3: #b45309; --text: #141414; --muted: #6b6258; --body: #3a342e;
    --tag: #fff1e2; --nav: rgba(255,250,244,.88); --glow: rgba(255,107,0,.22); --line: rgba(226,90,0,.08); --onacc: #ffffff;
  }

  #tpl-emple-classic { scroll-behavior: smooth; scroll-padding-top: 60px; }
  #tpl-emple-classic { font-family: Arial, Helvetica, sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; overflow-x: hidden; transition: background-color .3s, color .3s; }

  /* ── MOVING BACKGROUND ── */
  .bg { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
  .bg::before { content: ''; position: absolute; inset: -60px;
    background-image: linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px);
    background-size: 60px 60px; animation: grid 14s linear infinite; }
  @keyframes grid { to { transform: translate(60px, 60px); } }
  .orb { position: absolute; border-radius: 50%; filter: blur(70px); background: var(--a1); opacity: .16; animation: float 18s ease-in-out infinite alternate; }
  .o1 { width: 420px; height: 420px; top: -120px; left: -100px; }
  .o2 { width: 360px; height: 360px; bottom: -100px; right: -80px; background: var(--a2); animation-delay: -7s; }
  .o3 { width: 260px; height: 260px; top: 45%; left: 55%; opacity: .10; animation-delay: -12s; }
  @keyframes float { 0% { transform: translate(0, 0) scale(1); } 100% { transform: translate(90px, 60px) scale(1.15); } }
  .page { position: relative; z-index: 1; }

  /* progress */
  .progress { position: fixed; top: 0; left: 0; height: 3px; width: 0; z-index: 200; background: linear-gradient(90deg, var(--a1), var(--a3)); box-shadow: 0 0 10px var(--a1); }

  /* ── NAV ── */
  nav { position: fixed; top: 3px; left: 0; right: 0; z-index: 100; display: flex; align-items: center; justify-content: space-between; padding: 0 48px; height: 60px;
    background: var(--nav); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); border-bottom: 1px solid var(--border); }
  .nav-logo { font-size: 18px; font-weight: 700; letter-spacing: 1px; color: var(--text); text-decoration: none; }
  .nav-logo b { color: var(--a1); }
  .nav-right { display: flex; align-items: center; gap: 24px; }
  .nav-links { display: flex; gap: 26px; list-style: none; }
  .nav-links a { position: relative; font-size: 13px; font-weight: 700; letter-spacing: .5px; color: var(--muted); text-decoration: none; text-transform: uppercase; padding: 4px 0; transition: color .2s; }
  .nav-links a::after { content: ''; position: absolute; left: 0; bottom: -2px; height: 2px; width: 100%; background: var(--a1); transform: scaleX(0); transform-origin: left; transition: transform .25s; }
  .nav-links a:hover, .nav-links a.active { color: var(--a1); }
  .nav-links a:hover::after, .nav-links a.active::after { transform: scaleX(1); }
  .icon-btn { width: 36px; height: 36px; border-radius: 6px; cursor: pointer; display: grid; place-items: center; font-size: 16px; background: transparent; color: var(--text); border: 1px solid var(--border); transition: border-color .2s, transform .2s; }
  .icon-btn:hover { border-color: var(--a1); transform: rotate(15deg); }
  .menu { display: none; }
  .icon-btn:focus-visible, .btn:focus-visible, .nav-links a:focus-visible, .nav-logo:focus-visible { outline: 2px solid var(--a1); outline-offset: 3px; }

  /* ── HERO ── */
  .hero { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 100px 48px 60px; position: relative; overflow: hidden; }
  .hero-inner { max-width: 1100px; width: 100%; display: flex; align-items: center; gap: 72px; flex-wrap: wrap; }
  .photo-wrap { position: relative; flex-shrink: 0; width: 230px; height: 230px; border-radius: 50%; padding: 5px;
    background: conic-gradient(from 0deg, var(--a1), var(--a3), #000, var(--a1)); animation: spin 6s linear infinite; box-shadow: 0 0 56px var(--glow); }
  .photo-wrap::after { content: ''; position: absolute; inset: -14px; border-radius: 50%; border: 2px dashed var(--a1); opacity: .45; animation: spin 24s linear infinite reverse; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .photo-in { width: 100%; height: 100%; border-radius: 50%; overflow: hidden; animation: spin 6s linear infinite reverse; background: var(--bg); }
  .photo-in img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .hero-text { flex: 1; min-width: 280px; }
  .eyebrow { font-size: 11px; font-weight: 700; letter-spacing: 2.5px; color: var(--a1); text-transform: uppercase; margin-bottom: 12px; }
  .eyebrow::before { content: ''; display: inline-block; width: 28px; height: 2px; background: var(--a1); vertical-align: middle; margin-right: 10px; animation: dash 2s ease-in-out infinite alternate; }
  @keyframes dash { to { width: 54px; } }
  .hero-name { font-size: clamp(32px, 4.8vw, 58px); font-weight: 700; line-height: 1.05; letter-spacing: -1px; white-space: nowrap; }
  .hero-name span { background: linear-gradient(90deg, var(--a1), var(--a3), var(--a1)); background-size: 200% 100%; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; animation: shine 4s linear infinite; }
  @keyframes shine { to { background-position: -200% 0; } }
  .tagline { margin-top: 14px; font-size: 16px; color: var(--muted); max-width: 480px; }
  .hero-btns { margin-top: 28px; display: flex; gap: 12px; flex-wrap: wrap; }
  .btn { display: inline-flex; align-items: center; gap: 7px; padding: 11px 24px; border-radius: 6px; font-family: Arial, Helvetica, sans-serif; font-size: 13px; font-weight: 700; letter-spacing: .4px; text-decoration: none; cursor: pointer; border: none; transition: transform .15s, box-shadow .2s, background .2s, color .2s; }
  .btn:hover { transform: translateY(-2px); }
  .btn-primary { background: var(--a1); color: var(--onacc); box-shadow: 0 0 0 0 var(--glow); animation: pulse 2.4s ease-out infinite; }
  .btn-primary:hover { box-shadow: 0 6px 22px var(--glow); }
  @keyframes pulse { 0% { box-shadow: 0 0 0 0 var(--glow); } 70%, 100% { box-shadow: 0 0 0 14px rgba(255,107,0,0); } }
  .btn-outline { background: transparent; border: 1.5px solid var(--border); color: var(--text); }
  .btn-outline:hover { border-color: var(--a1); color: var(--a1); }
  .stats { margin-top: 36px; display: flex; gap: 14px; flex-wrap: wrap; }
  .stat { display: flex; flex-direction: column; padding: 14px 20px; background: var(--card); border: 1px solid var(--border); border-left: 3px solid var(--a1); border-radius: 6px; transition: transform .2s, border-color .2s; }
  .stat:hover { transform: translateY(-3px); border-color: var(--a1); }
  .stat-num { font-size: 26px; font-weight: 700; color: var(--a1); }
  .stat-label { font-size: 11px; color: var(--muted); letter-spacing: .5px; text-transform: uppercase; }
  .scroll-hint { position: absolute; bottom: 24px; left: 50%; margin-left: -9px; width: 18px; height: 18px; border-right: 2px solid var(--a1); border-bottom: 2px solid var(--a1); transform: rotate(45deg); animation: bounce 1.6s ease-in-out infinite; }
  @keyframes bounce { 50% { transform: translateY(8px) rotate(45deg); } }

  /* ── SECTIONS ── */
  section { padding: 80px 48px; }
  .inner { max-width: 1100px; margin: 0 auto; }
  .label { font-size: 11px; font-weight: 700; letter-spacing: 2.5px; color: var(--a1); text-transform: uppercase; margin-bottom: 10px; }
  .title { font-size: clamp(24px, 3vw, 34px); font-weight: 700; margin-bottom: 40px; position: relative; padding-bottom: 14px; }
  .title::after { content: ''; position: absolute; left: 0; bottom: 0; width: 56px; height: 4px; border-radius: 2px; background: var(--a1); }
  .alt { background: color-mix(in srgb, var(--surface) 88%, transparent); }

  /* skills */
  .skills { display: flex; flex-wrap: wrap; gap: 10px; }
  .skill { background: var(--tag); border: 1px solid var(--border); border-radius: 4px; padding: 8px 16px; font-size: 13px; font-weight: 700; transition: transform .2s, background .2s, color .2s, border-color .2s; cursor: default; }
  .skill:hover { background: var(--a1); color: var(--onacc); border-color: var(--a1); transform: translateY(-4px); }

  /* timeline */
  .timeline { position: relative; padding-left: 28px; }
  .timeline::before { content: ''; position: absolute; left: 5px; top: 8px; bottom: 8px; width: 2px; background: linear-gradient(var(--a1), var(--border)); }
  .tl-item { display: grid; grid-template-columns: 190px 1fr; gap: 0 36px; padding: 30px 0; border-bottom: 1px solid var(--border); position: relative; }
  .tl-item:last-child { border-bottom: none; }
  .tl-item::before { content: ''; position: absolute; left: -29px; top: 38px; width: 12px; height: 12px; border-radius: 50%; background: var(--bg); border: 2px solid var(--a1); }
  .tl-item.now::before { background: var(--a1); animation: ping 1.8s ease-out infinite; }
  @keyframes ping { 0% { box-shadow: 0 0 0 0 var(--glow); } 100% { box-shadow: 0 0 0 12px rgba(255,107,0,0); } }
  .tl-period { font-size: 12px; font-weight: 700; letter-spacing: .5px; color: var(--a1); text-transform: uppercase; padding-top: 4px; }
  .tl-org { font-size: 12px; color: var(--muted); margin-top: 4px; }
  .tl-role { font-size: 18px; font-weight: 700; margin-bottom: 12px; }
  .bul { list-style: none; display: flex; flex-direction: column; gap: 7px; }
  .bul li { font-size: 14px; color: var(--body); padding-left: 18px; position: relative; }
  .bul li::before { content: '▸'; position: absolute; left: 0; top: 3px; color: var(--a1); font-size: 11px; transition: transform .2s; }
  .bul li:hover::before { transform: translateX(4px); }

  /* projects */
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
  .pcard { position: relative; overflow: hidden; background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 28px 24px; display: flex; flex-direction: column; gap: 12px; transition: border-color .2s, transform .25s, box-shadow .25s; }
  .pcard::before { content: ''; position: absolute; left: 0; top: 0; height: 3px; width: 100%; background: linear-gradient(90deg, var(--a1), var(--a3)); transform: scaleX(0); transform-origin: left; transition: transform .35s; }
  .pcard:hover { border-color: var(--a1); transform: translateY(-5px); box-shadow: 0 12px 30px var(--glow); }
  .pcard:hover::before { transform: scaleX(1); }
  .picon { font-size: 26px; transition: transform .3s; display: inline-block; }
  .pcard:hover .picon { transform: scale(1.2) rotate(-8deg); }
  .pname { font-size: 15px; font-weight: 700; }
  .pdesc { font-size: 13px; color: var(--muted); flex: 1; }
  .ptags { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 4px; }
  .ptag { font-size: 11px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; padding: 3px 9px; border-radius: 3px; background: rgba(255,107,0,.14); color: var(--a1); }

  /* education */
  .edu { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .ecard { background: var(--card); border: 1px solid var(--border); border-top: 3px solid var(--a1); border-radius: 8px; padding: 28px 24px; transition: transform .25s, box-shadow .25s; }
  .ecard:hover { transform: translateY(-4px); box-shadow: 0 10px 26px var(--glow); }
  .edeg { font-size: 15px; font-weight: 700; margin-bottom: 6px; }
  .eschool { font-size: 13px; color: var(--a1); font-weight: 700; margin-bottom: 4px; }
  .eper { font-size: 12px; color: var(--muted); margin-bottom: 12px; }
  .ecgpa { display: inline-block; font-size: 13px; font-weight: 700; padding: 4px 12px; border-radius: 4px; background: var(--a1); color: var(--onacc); }

  /* achievements */
  .ach-list { display: flex; flex-direction: column; gap: 16px; }
  .ach { display: flex; align-items: flex-start; gap: 16px; background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 20px 22px; transition: border-color .2s, transform .25s; }
  .ach:hover { border-color: var(--a1); transform: translateX(8px); }
  .ach-icon { font-size: 22px; flex-shrink: 0; margin-top: 2px; }
  .ach-text { font-size: 14px; color: var(--body); }
  .ach-text strong { color: var(--a1); }

  footer { position: relative; z-index: 1; text-align: center; padding: 28px; border-top: 1px solid var(--border); font-size: 12px; color: var(--muted); display: flex; align-items: center; justify-content: center; gap: 20px; flex-wrap: wrap; background: var(--bg); }

  /* modal */
  .overlay { display: none; position: fixed; inset: 0; z-index: 999; background: rgba(0,0,0,.7); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); align-items: center; justify-content: center; padding: 20px; }
  .overlay.open { display: flex; }
  .modal { position: relative; background: var(--card); border: 1px solid var(--border); border-top: 3px solid var(--a1); border-radius: 12px; padding: 36px 32px; width: 100%; max-width: 420px; animation: up .25s ease; }
  @keyframes up { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
  .modal h3 { font-size: 20px; margin-bottom: 4px; }
  .modal .sub { font-size: 13px; color: var(--muted); margin-bottom: 22px; }
  .x { position: absolute; top: 14px; right: 16px; background: none; border: 0; color: var(--muted); font-size: 18px; cursor: pointer; }
  .x:hover { color: var(--a1); }
  .mi { display: flex; align-items: center; gap: 14px; padding: 12px 14px; margin-bottom: 10px; text-decoration: none; color: var(--text); font-size: 14px; font-weight: 700; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; transition: border-color .2s, transform .2s; }
  .mi:hover { border-color: var(--a1); transform: translateX(5px); }

  /* reveal */
  .js .rv { opacity: 0; transform: translateY(28px); transition: opacity .6s ease var(--d, 0ms), transform .6s ease var(--d, 0ms); }
  .js .rv.in { opacity: 1; transform: none; }

  @media (max-width: 800px) {
    nav { padding: 0 20px; }
    .menu { display: grid; }
    .nav-links { display: none; position: absolute; top: 60px; left: 0; right: 0; flex-direction: column; gap: 0; background: var(--nav); border-bottom: 1px solid var(--border); padding: 8px 20px 16px; }
    .nav-links.open { display: flex; }
    .nav-links a { display: inline-block; padding: 12px 0; }
    section { padding: 60px 20px; }
    .hero { padding: 100px 20px 70px; }
    .hero-inner { gap: 44px; justify-content: center; text-align: center; }
    .hero-name { white-space: normal; }
    .hero-btns, .stats { justify-content: center; }
    .tagline { margin-left: auto; margin-right: auto; }
    .eyebrow::before { display: none; }
    .tl-item { grid-template-columns: 1fr; gap: 8px; }
    .edu { grid-template-columns: 1fr; }
  }
  @media (prefers-reduced-motion: reduce) {
    #tpl-emple-classic { scroll-behavior: auto; }
    #tpl-emple-classic *, #tpl-emple-classic *::before, #tpl-emple-classic *::after { animation: none !important; transition: none !important; }
    .js .rv { opacity: 1; transform: none; }
  }

        #tpl-emple-classic {
          min-height: 100vh;
          position: relative;
          background: var(--bg);
          color: var(--text);
        }
        #tpl-emple-classic header {
          position: sticky;
          top: 0;
          z-index: 50;
          background: var(--nav-bg, rgba(13,15,22,0.85));
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border);
          padding: 16px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        #tpl-emple-classic .classic-brand {
          font-weight: 800;
          font-size: 1.25rem;
          color: var(--orange, #f15a22);
          text-decoration: none;
          letter-spacing: -0.01em;
        }
        #tpl-emple-classic .classic-nav {
          display: flex;
          gap: 24px;
          font-size: 0.9rem;
          font-weight: 600;
        }
        #tpl-emple-classic .hero {
          padding: 80px 24px;
          max-width: 1100px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 60px;
          align-items: center;
        }
        @media (max-width: 860px) {
          #tpl-emple-classic .hero {
            grid-template-columns: 1fr;
            text-align: center;
          }
        }
        #tpl-emple-classic .hero-badge {
          display: inline-block;
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--orange, #f15a22);
          background: rgba(241, 90, 34, 0.1);
          border: 1px solid rgba(241, 90, 34, 0.25);
          padding: 6px 14px;
          border-radius: 20px;
          margin-bottom: 16px;
        }
        #tpl-emple-classic .hero-name {
          font-size: 3.2rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          line-height: 1.1;
          margin-bottom: 20px;
        }
        #tpl-emple-classic .hero-name span {
          color: var(--orange, #f15a22);
        }
        #tpl-emple-classic .hero-bio {
          font-size: 1.1rem;
          color: var(--muted);
          line-height: 1.7;
          margin-bottom: 32px;
        }
        #tpl-emple-classic .hero-avatar {
          position: relative;
          width: min(260px, 100%);
          aspect-ratio: 1 / 1;
          flex-shrink: 0;
          overflow: hidden;
          margin: 0 auto;
          border-radius: 50%;
          border: 3px solid var(--orange, #f15a22);
          padding: 6px;
          background: var(--surface);
          box-shadow: 0 0 40px rgba(241, 90, 34, 0.25);
        }
        #tpl-emple-classic .hero-avatar img {
          width: 100%;
          height: 100%;
          aspect-ratio: 1 / 1;
          object-fit: cover;
          object-position: center;
          border-radius: 50%;
          display: block;
        }
        #tpl-emple-classic .section {
          padding: 70px 24px;
          max-width: 1100px;
          margin: 0 auto;
        }
        #tpl-emple-classic .section-heading {
          font-size: 2rem;
          font-weight: 800;
          margin-bottom: 32px;
          letter-spacing: -0.02em;
        }
        #tpl-emple-classic .section-heading span {
          color: var(--orange, #f15a22);
        }
        #tpl-emple-classic .skill-pill {
          background: var(--surface);
          border: 1px solid var(--border);
          padding: 8px 18px;
          border-radius: 20px;
          font-weight: 600;
          font-size: 13.5px;
          display: inline-block;
          margin: 4px;
          transition: transform 0.2s, border-color 0.2s;
        }
        #tpl-emple-classic .skill-pill:hover {
          transform: translateY(-2px);
          border-color: var(--orange, #f15a22);
        }
        #tpl-emple-classic .exp-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 24px 28px;
          margin-bottom: 20px;
        }
        #tpl-emple-classic .proj-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 24px;
        }
        #tpl-emple-classic .proj-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 26px;
          display: flex;
          flex-direction: column;
        }
      `}</style>

      {/* HEADER */}
      <header>
        <a href="#home" className="classic-brand">
          {initials || 'EMPLE'}
        </a>
        <div className="classic-nav">
          {allSkills.length > 0 && <a href="#skills">Skills</a>}
          {experience.length > 0 && <a href="#experience">Experience</a>}
          {projects.length > 0 && <a href="#projects">Projects</a>}
          {education.length > 0 && <a href="#education">Education</a>}
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button
            onClick={toggleTheme}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 20,
              padding: '6px 14px',
              color: 'var(--text)',
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button
            onClick={() => setContactOpen(true)}
            style={{
              background: 'var(--orange, #f15a22)',
              color: '#fff',
              border: 'none',
              borderRadius: 20,
              padding: '8px 20px',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            Contact
          </button>
        </div>
      </header>

      {/* HERO */}
      <div className="hero" id="home">
        <div>
          {personalInfo?.headline && <div className="hero-badge">{personalInfo.headline}</div>}
          <h1 className="hero-name">
            {firstName} <span>{lastName}</span>
          </h1>
          <p className="hero-bio">
            {personalInfo?.tagline ||
              about?.bio ||
              about?.professionalSummary ||
              'Crafting modern applications, robust system architecture, and meaningful digital experiences.'}
          </p>
          <div style={{ display: 'flex', gap: 16 }}>
            <button
              onClick={() => setContactOpen(true)}
              style={{
                background: 'var(--orange, #f15a22)',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                padding: '12px 28px',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              Get In Touch
            </button>
            {resumeHref && (
              <a
                href={resumeHref}
                target="_blank"
                rel="noreferrer"
                style={{
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  padding: '12px 24px',
                  fontWeight: 600,
                  fontSize: 14,
                  textDecoration: 'none',
                }}
              >
                View Resume ↗
              </a>
            )}
          </div>
        </div>

        <div>
          <div className="hero-avatar">
            {resolvedPhotoUrl && !photoError ? (
              <img src={resolvedPhotoUrl} alt={fullName} onError={() => setPhotoError(true)} />
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 64,
                  fontWeight: 800,
                  color: 'var(--orange, #f15a22)',
                }}
              >
                {initials}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SKILLS */}
      {allSkills.length > 0 && (
        <section id="skills" className="section">
          <h2 className="section-heading">
            Technical <span>Arsenal</span>
          </h2>
          <div>
            {allSkills.map((s, idx) => (
              <span key={idx} className="skill-pill">
                {s}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* EXPERIENCE */}
      {experience.length > 0 && (
        <section id="experience" className="section">
          <h2 className="section-heading">
            Work <span>Experience</span>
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
                <div key={idx} className="exp-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: 8 }}>
                    <div style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text)' }}>
                      {exp.role} <span style={{ color: 'var(--orange, #f15a22)' }}>@ {exp.company}</span>
                    </div>
                    <div style={{ color: 'var(--muted)', fontSize: 13, fontWeight: 600 }}>
                      {sDate} – {eDate}
                    </div>
                  </div>
                  {exp.description && (
                    <p style={{ color: 'var(--muted)', lineHeight: 1.6, margin: 0, whiteSpace: 'pre-line' }}>
                      {exp.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* PROJECTS */}
      {projects.length > 0 && (
        <section id="projects" className="section">
          <h2 className="section-heading">
            Featured <span>Projects</span>
          </h2>
          <div className="proj-grid">
            {projects.map((proj, idx) => (
              <div key={idx} className="proj-card">
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 10, color: 'var(--text)' }}>
                  {proj.name}
                </h3>
                <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6, flexGrow: 1, marginBottom: 16 }}>
                  {proj.description}
                </p>
                {proj.technologies && proj.technologies.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                    {proj.technologies.map((t, tidx) => (
                      <span
                        key={tidx}
                        style={{
                          background: 'rgba(241, 90, 34, 0.1)',
                          color: 'var(--orange, #f15a22)',
                          padding: '3px 9px',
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
                      style={{ color: 'var(--orange, #f15a22)', fontWeight: 700, fontSize: 13 }}
                    >
                      Live Demo ↗
                    </a>
                  )}
                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'var(--muted)', fontWeight: 600, fontSize: 13 }}
                    >
                      GitHub ↗
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* EDUCATION */}
      {education.length > 0 && (
        <section id="education" className="section">
          <h2 className="section-heading">
            Educational <span>Background</span>
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            {education.map((edu, idx) => (
              <div key={idx} className="exp-card">
                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text)' }}>
                  {edu.degree} {edu.branch ? `(${edu.branch})` : ''}
                </div>
                <div style={{ color: 'var(--orange, #f15a22)', fontWeight: 600, margin: '6px 0' }}>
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
      <footer style={{ borderTop: '1px solid var(--border)', padding: '40px 24px', textAlign: 'center' }}>
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
          © {new Date().getFullYear()} {fullName}. Built with EMPLE.
        </p>
      </footer>

      {/* CONTACT MODAL */}
      {contactOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(6px)',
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
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 16,
              maxWidth: 440,
              width: '100%',
              padding: 32,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: '1.3rem', color: 'var(--text)' }}>Get In Touch</h3>
              <button
                onClick={() => setContactOpen(false)}
                style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: 'var(--muted)' }}
              >
                ✕
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {personalInfo?.email && (
                <a href={`mailto:${personalInfo.email}`} style={{ color: 'var(--orange, #f15a22)', fontWeight: 600 }}>
                  ✉️ {personalInfo.email}
                </a>
              )}
              {personalInfo?.phone && (
                <a href={`tel:${personalInfo.phone}`} style={{ color: 'var(--text)' }}>
                  📞 {personalInfo.phone}
                </a>
              )}
              {socialLinks?.linkedin && (
                <a href={socialLinks.linkedin} target="_blank" rel="noreferrer" style={{ color: 'var(--text)' }}>
                  🔗 LinkedIn
                </a>
              )}
              {socialLinks?.github && (
                <a href={socialLinks.github} target="_blank" rel="noreferrer" style={{ color: 'var(--text)' }}>
                  💻 GitHub
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmpleClassicTemplate;

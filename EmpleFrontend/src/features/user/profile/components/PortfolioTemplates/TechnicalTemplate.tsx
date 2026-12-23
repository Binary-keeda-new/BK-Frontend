'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { UserProfile } from '../../types';
import { getResumeDownloadHref } from '../../utils/resume';

interface TechnicalTemplateProps {
  profile: UserProfile;
}

export function TechnicalTemplate({ profile }: TechnicalTemplateProps) {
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

  useEffect(() => {
    let t: string | null = null;
    try {
      t = localStorage.getItem('portfolio-theme-tech');
    } catch {}
    if (t === 'light' || t === 'dark') {
      setTheme(t);
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('portfolio-theme-tech', next);
    } catch {}
  };

  const fullName = personalInfo?.fullName || profile.username || 'developer';
  const nameSlug = fullName.toLowerCase().replace(/\s+/g, '-');

  const skillGroups = useMemo(() => {
    if (!skills) return [];
    return Object.entries(skills).filter(([_, items]) => Array.isArray(items) && items.length > 0);
  }, [skills]);

  return (
    <div id="tpl-technical" data-theme={theme}>
      <style>{`

  #tpl-technical *, #tpl-technical *::before, #tpl-technical *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html[data-theme="dark"]  { color-scheme: dark;  --bg: #0d1117; --panel: #161b22; --line: #30363d; --text: #e6edf3; --soft: #b1bac4; --muted: #7d8590; --g: #3fb950; --c: #58a6ff; --o: #f0883e; --p: #d2a8ff; --y: #e3b341; --nav: rgba(13,17,23,.9); --grid: rgba(88,166,255,.05); }
  html[data-theme="light"] { color-scheme: light; --bg: #ffffff; --panel: #f6f8fa; --line: #d0d7de; --text: #1f2328; --soft: #424a53; --muted: #656d76; --g: #1a7f37; --c: #0969da; --o: #bc4c00; --p: #8250df; --y: #9a6700; --nav: rgba(255,255,255,.92); --grid: rgba(9,105,218,.05); }

  #tpl-technical { scroll-behavior: smooth; scroll-padding-top: 64px; }
  #tpl-technical { font-family: 'SF Mono', 'Cascadia Code', Consolas, Menlo, 'Courier New', monospace; font-size: 14px; background: var(--bg); color: var(--text); line-height: 1.7; transition: background-color .3s, color .3s; }
  body::before { content: ''; position: fixed; inset: 0; z-index: 0; pointer-events: none; background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px); background-size: 40px 40px; animation: grid 20s linear infinite; }
  @keyframes grid { to { background-position: 40px 40px; } }
  main, footer, header { position: relative; z-index: 1; }
  .wrap { max-width: 1060px; margin: 0 auto; padding: 0 24px; }
  a { color: var(--c); }

  header { position: fixed; top: 0; left: 0; right: 0; z-index: 50; background: var(--nav); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
  .bar { height: 56px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
  .logo { color: var(--g); font-weight: 700; text-decoration: none; font-size: 15px; white-space: nowrap; }
  .logo span { color: var(--muted); }
  nav ul { display: flex; gap: 4px; list-style: none; }
  nav a { display: block; font-size: 13px; color: var(--soft); text-decoration: none; padding: 6px 12px; border-radius: 6px; transition: background .2s, color .2s; }
  nav a::before { content: './'; color: var(--muted); }
  nav a:hover, nav a.on { background: var(--panel); color: var(--g); }
  .actions { display: flex; gap: 8px; align-items: center; }
  .btn { display: inline-flex; align-items: center; gap: 8px; font: 600 13px inherit; font-family: inherit; padding: 9px 16px; border-radius: 6px; cursor: pointer; text-decoration: none; border: 1px solid var(--line); background: var(--panel); color: var(--text); transition: border-color .2s, transform .15s, background .2s; }
  .btn:hover { border-color: var(--g); transform: translateY(-1px); }
  .btn.pri { background: var(--g); border-color: var(--g); color: #04120a; }
  html[data-theme="light"] .btn.pri { color: #fff; }
  .icon { width: 36px; height: 36px; display: grid; place-items: center; background: var(--panel); border: 1px solid var(--line); border-radius: 6px; color: var(--text); cursor: pointer; font-family: inherit; }
  .icon:hover { border-color: var(--g); }
  .menu { display: none; }
  .btn:focus-visible, .icon:focus-visible, nav a:focus-visible, .logo:focus-visible, .mi:focus-visible { outline: 2px solid var(--c); outline-offset: 2px; }

  /* hero terminal */
  .hero { padding: 110px 0 70px; }
  .hero-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 40px; align-items: start; }
  .term { background: var(--panel); border: 1px solid var(--line); border-radius: 10px; overflow: hidden; box-shadow: 0 16px 40px rgba(0,0,0,.25); }
  .tbar { display: flex; align-items: center; gap: 7px; padding: 10px 14px; border-bottom: 1px solid var(--line); background: color-mix(in srgb, var(--panel) 70%, var(--bg)); }
  .dot { width: 11px; height: 11px; border-radius: 50%; }
  .dot:nth-child(1) { background: #ff5f56; } .dot:nth-child(2) { background: #ffbd2e; } .dot:nth-child(3) { background: #27c93f; }
  .tbar span { margin-left: 10px; color: var(--muted); font-size: 12px; }
  .t#tpl-technical { padding: 22px 24px 26px; min-height: 360px; }
  .ln { margin-bottom: 4px; white-space: pre-wrap; word-break: break-word; }
  .pr { color: var(--g); } .cm { color: var(--muted); } .k { color: var(--c); } .s { color: var(--o); } .n { color: var(--p); } .b { color: var(--y); }
  .h1 { font-size: clamp(26px, 4.4vw, 44px); font-weight: 700; line-height: 1.15; margin: 8px 0 10px; font-family: inherit; }
  .h1 em { font-style: normal; color: var(--g); }
  .caret { display: inline-block; width: 9px; height: 1.05em; background: var(--g); vertical-align: text-bottom; animation: blink 1s steps(2) infinite; }
  @keyframes blink { 50% { opacity: 0; } }
  .typed { color: var(--c); }
  .side { display: flex; flex-direction: column; gap: 16px; }
  .photo { background: var(--panel); border: 1px solid var(--line); border-radius: 10px; padding: 10px; position: relative; }
  .photo img { width: 100%; aspect-ratio: 1; object-fit: cover; display: block; border-radius: 6px; filter: saturate(1.05); }
  .photo::after { content: '● online'; position: absolute; left: 22px; bottom: 22px; font-size: 12px; color: #04120a; background: var(--g); padding: 2px 10px; border-radius: 99px; font-weight: 700; }
  .stats { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
  .stat { background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 12px 8px; text-align: center; transition: border-color .2s, transform .2s; }
  .stat:hover { border-color: var(--g); transform: translateY(-2px); }
  .stat b { display: block; color: var(--g); font-size: 18px; }
  .stat span { font-size: 10px; text-transform: uppercase; letter-spacing: .6px; color: var(--muted); }

  /* sections */
  section { padding: 70px 0; border-top: 1px solid var(--line); }
  .sh { display: flex; align-items: baseline; gap: 12px; margin-bottom: 30px; flex-wrap: wrap; }
  .sh h2 { font-size: clamp(22px, 3vw, 30px); font-family: inherit; }
  .sh h2::before { content: '## '; color: var(--g); }
  .sh .cm { font-size: 13px; }

  /* skills */
  .skills { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
  .sk { background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 18px 20px; transition: border-color .2s, transform .2s; }
  .sk:hover { border-color: var(--c); transform: translateY(-3px); }
  .sk h3 { font-size: 13px; color: var(--c); margin-bottom: 12px; font-family: inherit; }
  .sk h3::before { content: 'const '; color: var(--p); }
  .sk h3::after { content: ' = ['; color: var(--muted); }
  .tags { display: flex; flex-wrap: wrap; gap: 8px; }
  .tag { font-size: 12.5px; padding: 3px 10px; border: 1px solid var(--line); border-radius: 6px; color: var(--soft); background: var(--bg); transition: color .2s, border-color .2s; }
  .tag:hover { color: var(--g); border-color: var(--g); }
  .end { margin-top: 10px; color: var(--muted); }

  /* git log experience */
  .log { position: relative; padding-left: 26px; }
  .log::before { content: ''; position: absolute; left: 6px; top: 6px; bottom: 6px; width: 2px; background: var(--line); }
  .commit { position: relative; margin-bottom: 26px; background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 20px 22px; transition: border-color .2s; }
  .commit:hover { border-color: var(--g); }
  .commit::before { content: ''; position: absolute; left: -26px; top: 26px; width: 14px; height: 14px; border-radius: 50%; background: var(--bg); border: 2px solid var(--g); }
  .commit.head::before { background: var(--g); animation: ping 1.8s ease-out infinite; }
  @keyframes ping { 0% { box-shadow: 0 0 0 0 rgba(63,185,80,.6); } 100% { box-shadow: 0 0 0 12px rgba(63,185,80,0); } }
  .meta { font-size: 12px; color: var(--muted); display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 8px; }
  .hash { color: var(--y); }
  .ref { color: var(--g); font-weight: 700; }
  .commit h3 { font-size: 17px; font-family: inherit; }
  .commit .org { color: var(--o); font-size: 13px; margin-bottom: 10px; }
  .commit ul { list-style: none; display: flex; flex-direction: column; gap: 6px; }
  .commit li { position: relative; padding-left: 22px; color: var(--soft); font-size: 13.5px; }
  .commit li::before { content: '+'; position: absolute; left: 0; color: var(--g); font-weight: 700; }

  /* repos */
  .repos { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 18px; }
  .repo { background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 22px; display: flex; flex-direction: column; gap: 10px; transition: border-color .2s, transform .25s, box-shadow .25s; }
  .repo:hover { border-color: var(--c); transform: translateY(-4px); box-shadow: 0 10px 28px rgba(88,166,255,.12); }
  .repo .top { display: flex; align-items: center; gap: 8px; color: var(--c); font-weight: 700; font-size: 14px; line-height: 1.4; }
  .repo .top i { font-style: normal; color: var(--muted); }
  .repo p { color: var(--soft); font-size: 13px; flex: 1; }
  .stack { display: flex; flex-wrap: wrap; gap: 6px; }
  .stack span { font-size: 11.5px; padding: 2px 9px; border-radius: 99px; background: color-mix(in srgb, var(--c) 14%, transparent); color: var(--c); }
  .repo:nth-child(2) .stack span { background: color-mix(in srgb, var(--p) 14%, transparent); color: var(--p); }
  .repo:nth-child(3) .stack span { background: color-mix(in srgb, var(--o) 14%, transparent); color: var(--o); }
  .repo:nth-child(4) .stack span { background: color-mix(in srgb, var(--g) 14%, transparent); color: var(--g); }

  /* edu + achievements */
  .edu { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 18px; }
  .ed { background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 22px; }
  .ed .cm { font-size: 12px; }
  .ed h3 { font-size: 15px; margin: 4px 0; font-family: inherit; }
  .ed .sc { color: var(--o); font-size: 13px; }
  .ed .gp { display: inline-block; margin-top: 10px; color: var(--g); border: 1px solid var(--g); border-radius: 6px; padding: 2px 10px; font-size: 12.5px; font-weight: 700; }
  .ach { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
  .a { background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 20px 22px; color: var(--soft); font-size: 13.5px; transition: border-color .2s, transform .2s; }
  .a:hover { border-color: var(--y); transform: translateY(-2px); }
  .a::before { content: '✔ '; color: var(--g); font-weight: 700; }
  .a strong { color: var(--y); }

  .contact { text-align: center; }
  .contact h2 { font-size: clamp(24px, 4vw, 36px); margin-bottom: 10px; font-family: inherit; }
  .contact p { color: var(--soft); margin-bottom: 24px; }
  footer { text-align: center; padding: 22px; color: var(--muted); font-size: 12px; border-top: 1px solid var(--line); }

  .overlay { display: none; position: fixed; inset: 0; z-index: 200; background: rgba(1,4,9,.72); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); align-items: center; justify-content: center; padding: 20px; }
  .overlay.open { display: flex; }
  .modal { position: relative; width: 100%; max-width: 440px; background: var(--panel); border: 1px solid var(--line); border-radius: 10px; overflow: hidden; animation: up .22s ease; }
  @keyframes up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
  .mh { padding: 10px 16px; border-bottom: 1px solid var(--line); color: var(--muted); font-size: 12px; display: flex; justify-content: space-between; align-items: center; }
  .x { background: none; border: 0; color: var(--muted); cursor: pointer; font-size: 16px; font-family: inherit; }
  .x:hover { color: var(--text); }
  .mb { padding: 24px; }
  .mb h3 { font-size: 20px; margin-bottom: 4px; font-family: inherit; }
  .mb .cm { margin-bottom: 18px; font-size: 13px; }
  .mi { display: flex; align-items: center; gap: 12px; padding: 12px 14px; margin-bottom: 10px; text-decoration: none; color: var(--text); font-size: 13.5px; border: 1px solid var(--line); border-radius: 6px; transition: border-color .2s, transform .2s; }
  .mi:hover { border-color: var(--g); transform: translateX(4px); }

  .js .rv { opacity: 0; transform: translateY(20px); transition: opacity .5s ease var(--d, 0ms), transform .5s ease var(--d, 0ms); }
  .js .rv.in { opacity: 1; transform: none; }

  @media (max-width: 900px) {
    nav { display: none; position: absolute; top: 56px; left: 0; right: 0; background: var(--nav); border-bottom: 1px solid var(--line); padding: 8px 20px 14px; }
    nav.open { display: block; }
    nav ul { flex-direction: column; }
    .menu { display: grid; }
    .actions .btn { display: none; }
    .hero-grid, .edu, .ach { grid-template-columns: 1fr; }
    .side { order: -1; max-width: 360px; }
    .t#tpl-technical { min-height: 0; }
  }
  @media (prefers-reduced-motion: reduce) { #tpl-technical { scroll-behavior: auto; } #tpl-technical *, #tpl-technical *::before, #tpl-technical *::after { animation: none !important; transition: none !important; } .js .rv { opacity: 1; transform: none; } }

        #tpl-technical {
          min-height: 100vh;
          position: relative;
        }
        #tpl-technical .terminal-header {
          background: var(--bg-soft);
          border-bottom: 1px solid var(--border);
          padding: 8px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-family: monospace;
          font-size: 13px;
        }
        #tpl-technical .term-dots {
          display: flex;
          gap: 6px;
        }
        #tpl-technical .term-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }
        #tpl-technical .term-dot.r { background: #ff5f56; }
        #tpl-technical .term-dot.y { background: #ffbd2e; }
        #tpl-technical .term-dot.g { background: #27c93f; }
        #tpl-technical .tech-hero {
          padding: 60px 24px;
          max-width: 1000px;
          margin: 0 auto;
        }
        #tpl-technical .cmd-line {
          font-family: monospace;
          color: var(--accent);
          margin-bottom: 16px;
        }
        #tpl-technical .cmd-line span { color: var(--text-muted); }
        #tpl-technical .tech-title {
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 12px;
          font-family: monospace;
        }
        #tpl-technical .tech-bio {
          color: var(--text-muted);
          font-size: 1rem;
          line-height: 1.6;
          margin-bottom: 30px;
          max-width: 750px;
        }
        #tpl-technical .git-log-container {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 24px;
          margin-bottom: 40px;
          font-family: monospace;
        }
        #tpl-technical .git-commit {
          display: flex;
          gap: 16px;
          margin-bottom: 20px;
          border-bottom: 1px dashed var(--border);
          padding-bottom: 16px;
        }
        #tpl-technical .git-commit:last-child {
          margin-bottom: 0;
          border-bottom: none;
          padding-bottom: 0;
        }
        #tpl-technical .git-hash {
          color: var(--accent);
          font-weight: 700;
          flex-shrink: 0;
        }
        #tpl-technical .git-desc h4 {
          margin: 0 0 6px 0;
          color: var(--text);
          font-size: 1rem;
        }
        #tpl-technical .git-desc p {
          margin: 0;
          color: var(--text-muted);
          font-size: 0.85rem;
        }
        #tpl-technical .repo-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
        }
        #tpl-technical .repo-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 20px;
          display: flex;
          flex-direction: column;
        }
        #tpl-technical .repo-name {
          font-family: monospace;
          color: var(--accent);
          font-weight: 700;
          font-size: 1.1rem;
          margin-bottom: 8px;
        }
        #tpl-technical .repo-desc {
          color: var(--text-muted);
          font-size: 0.85rem;
          margin-bottom: 16px;
          flex-grow: 1;
        }
        #tpl-technical .repo-meta {
          display: flex;
          gap: 12px;
          font-size: 0.75rem;
          font-family: monospace;
          color: var(--text-muted);
        }
        #tpl-technical .repo-links {
          margin-top: 14px;
          display: flex;
          gap: 12px;
        }
        #tpl-technical .repo-links a {
          font-size: 0.8rem;
          font-family: monospace;
          color: var(--accent);
          text-decoration: underline;
        }
        #tpl-technical .tech-nav-bar {
          border-bottom: 1px solid var(--border);
          background: var(--bg-soft);
          padding: 12px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 50;
        }
        #tpl-technical .tech-nav-links {
          display: flex;
          gap: 20px;
          font-family: monospace;
          font-size: 0.9rem;
        }
        #tpl-technical .tech-theme-btn {
          background: none;
          border: 1px solid var(--border);
          padding: 4px 10px;
          border-radius: 4px;
          color: var(--text);
          cursor: pointer;
          font-family: monospace;
        }
      `}</style>

      {/* TOP TERMINAL HEADER */}
      <div className="terminal-header">
        <div className="term-dots">
          <span className="term-dot r" />
          <span className="term-dot y" />
          <span className="term-dot g" />
        </div>
        <div>user@{nameSlug}: ~ (zsh)</div>
        <button onClick={toggleTheme} className="tech-theme-btn" type="button">
          {theme === 'dark' ? '☀️ light' : '🌙 dark'}
        </button>
      </div>

      {/* STICKY NAV */}
      <nav className="tech-nav-bar">
        <div style={{ fontWeight: 800, fontFamily: 'monospace' }}>
          <span>~/</span>{nameSlug}
        </div>
        <div className="tech-nav-links">
          {skills && <a href="#skills">./skills</a>}
          {experience.length > 0 && <a href="#experience">./experience</a>}
          {projects.length > 0 && <a href="#projects">./projects</a>}
          {education.length > 0 && <a href="#education">./education</a>}
        </div>
        <button
          onClick={() => setContactOpen(true)}
          className="tech-theme-btn"
          style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
          type="button"
        >
          $ contact
        </button>
      </nav>

      {/* HERO HERO CONTAINER */}
      <div className="tech-hero">
        <div className="cmd-line">
          <span>const author = </span>"{fullName}";
        </div>
        <h1 className="tech-title">&gt; {personalInfo?.headline || 'Full Stack Engineer'}</h1>
        <p className="tech-bio">
          {personalInfo?.tagline ||
            about?.bio ||
            about?.professionalSummary ||
            'Specializing in robust system architecture, algorithms, and performant web development.'}
        </p>

        {/* SKILLS AS CODE CONSTANTS */}
        {skillGroups.length > 0 && (
          <div id="skills" style={{ marginBottom: 40 }}>
            <div className="cmd-line"><span>// tech stack definitions</span></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              {skillGroups.map(([cat, list], idx) => (
                <div key={idx} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6, padding: 16 }}>
                  <div style={{ color: 'var(--accent)', fontWeight: 700, fontFamily: 'monospace', marginBottom: 8 }}>
                    const {cat} = [
                  </div>
                  <div style={{ paddingLeft: 16, fontFamily: 'monospace', fontSize: 13, color: 'var(--text-muted)' }}>
                    {(list as string[]).map((s, sidx) => (
                      <span key={sidx} style={{ display: 'inline-block', marginRight: 8 }}>
                        "{s}",
                      </span>
                    ))}
                  </div>
                  <div style={{ color: 'var(--accent)', fontWeight: 700, fontFamily: 'monospace', marginTop: 8 }}>
                    ];
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EXPERIENCE AS GIT LOG */}
        {experience.length > 0 && (
          <div id="experience" style={{ marginBottom: 40 }}>
            <div className="cmd-line"><span>$ git log --oneline --graph experience</span></div>
            <div className="git-log-container">
              {experience.map((exp, idx) => {
                const sDate = exp.startDate
                  ? new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                  : '';
                const eDate = exp.currentRole
                  ? 'HEAD (Present)'
                  : exp.endDate
                  ? new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                  : '';
                const hash = 'commit ' + Math.random().toString(16).substring(2, 9);

                return (
                  <div key={idx} className="git-commit">
                    <div className="git-hash">* {hash.slice(0, 14)}</div>
                    <div className="git-desc">
                      <h4>
                        {exp.role} @ <span style={{ color: 'var(--accent)' }}>{exp.company}</span>
                      </h4>
                      <p style={{ marginBottom: 6, fontSize: 12 }}>
                        Date: {sDate} – {eDate}
                      </p>
                      {exp.description && (
                        <p style={{ whiteSpace: 'pre-line', lineHeight: 1.5 }}>{exp.description}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PROJECTS AS REPOSITORIES */}
        {projects.length > 0 && (
          <div id="projects" style={{ marginBottom: 40 }}>
            <div className="cmd-line"><span>$ ls -la ./projects</span></div>
            <div className="repo-grid">
              {projects.map((proj, idx) => (
                <div key={idx} className="repo-card">
                  <div className="repo-name">📁 {proj.name}</div>
                  <div className="repo-desc">{proj.description || 'No description provided.'}</div>
                  {proj.technologies && proj.technologies.length > 0 && (
                    <div className="repo-meta">
                      <span>Stack: {proj.technologies.join(', ')}</span>
                    </div>
                  )}
                  <div className="repo-links">
                    {proj.githubUrl && (
                      <a href={proj.githubUrl} target="_blank" rel="noopener noreferrer">
                        [source_code]
                      </a>
                    )}
                    {proj.liveUrl && (
                      <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer">
                        [live_deployment]
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EDUCATION */}
        {education.length > 0 && (
          <div id="education" style={{ marginBottom: 40 }}>
            <div className="cmd-line"><span>$ cat /etc/education.json</span></div>
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: 20 }}>
              {education.map((edu, idx) => (
                <div key={idx} style={{ marginBottom: 16, borderBottom: '1px dashed var(--border)', paddingBottom: 12 }}>
                  <div style={{ fontWeight: 700, fontFamily: 'monospace', color: 'var(--accent)' }}>
                    {edu.degree} {edu.branch ? `(${edu.branch})` : ''}
                  </div>
                  <div style={{ fontSize: 14, margin: '4px 0' }}>{edu.institution}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {edu.startYear} – {edu.endYear || 'Present'} {edu.cgpa ? `| Score: ${edu.cgpa}` : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ACHIEVEMENTS */}
        {achievements.length > 0 && (
          <div id="achievements" style={{ marginBottom: 40 }}>
            <div className="cmd-line"><span>$ echo $ACHIEVEMENTS</span></div>
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: 20 }}>
              {achievements.map((ach, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 12, marginBottom: 10, alignItems: 'center' }}>
                  <span style={{ color: 'var(--accent)' }}>&gt;</span>
                  <span style={{ fontSize: 14 }}>
                    <strong>{ach.title}</strong> {ach.description ? `— ${ach.description}` : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <footer style={{ borderTop: '1px solid var(--border)', paddingTop: 30, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, fontFamily: 'monospace' }}>
          <div>© {new Date().getFullYear()} {fullName}. All systems operational.</div>
        </footer>
      </div>

      {/* CONTACT MODAL */}
      {contactOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.7)',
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
              borderRadius: 8,
              maxWidth: 440,
              width: '100%',
              padding: 24,
              fontFamily: 'monospace',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ fontWeight: 700, color: 'var(--accent)' }}>$ ./connect.sh</div>
              <button
                onClick={() => setContactOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                [x]
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
              {personalInfo?.email && (
                <a href={`mailto:${personalInfo.email}`} style={{ color: 'var(--text)' }}>
                  &gt; email: {personalInfo.email}
                </a>
              )}
              {personalInfo?.phone && (
                <a href={`tel:${personalInfo.phone}`} style={{ color: 'var(--text)' }}>
                  &gt; phone: {personalInfo.phone}
                </a>
              )}
              {socialLinks?.linkedin && (
                <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text)' }}>
                  &gt; linkedin: /in/{personalInfo?.fullName || 'profile'}
                </a>
              )}
              {socialLinks?.github && (
                <a href={socialLinks.github} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text)' }}>
                  &gt; github: @{socialLinks.github.split('/').pop() || 'profile'}
                </a>
              )}
              {resumeHref && (
                <a href={resumeHref} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>
                  &gt; resume: download_pdf
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TechnicalTemplate;

'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { resolveImageUrl } from '@/shared/utils/imageUrl';
import { UserProfile } from '../../types';
import { getResumeDownloadHref } from '../../utils/resume';

interface SpaceTemplateProps {
  profile: UserProfile;
}

export function SpaceTemplate({ profile }: SpaceTemplateProps) {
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const resolvedPhotoUrl = resolveImageUrl(profile.profilePhoto);
  useEffect(() => {
    setPhotoError(false);
  }, [profile.profilePhoto]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Flattened skills
  const allSkills = useMemo(() => {
    if (!skills) return [];
    const set = new Set<string>();
    Object.values(skills).forEach((group) => {
      if (Array.isArray(group)) {
        group.forEach((s) => {
          if (s && typeof s === 'string' && s.trim()) set.add(s.trim());
        });
      }
    });
    return Array.from(set);
  }, [skills]);

  // Init theme
  useEffect(() => {
    let t: string | null = null;
    try {
      t = localStorage.getItem('theme');
    } catch {}
    if (t === 'light' || t === 'dark') {
      setTheme(t);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      setTheme('light');
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch {}
  };

  // Starfield & Rocket Scroll & Interactive Spotlights
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let stars: Array<{ x: number; y: number; r: number; a: number; da: number; baseA: number }> = [];
    let shooters: Array<{ x: number; y: number; vx: number; vy: number; len: number; life: number; maxLife: number }> = [];

    const initSky = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.scale(dpr, dpr);

      const n = Math.floor((window.innerWidth * window.innerHeight) / 3600);
      stars = [];
      for (let i = 0; i < n; i++) {
        const baseA = 0.2 + Math.random() * 0.75;
        stars.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          r: 0.6 + Math.random() * 1.4,
          a: baseA,
          da: (Math.random() * 0.02 + 0.005) * (Math.random() < 0.5 ? 1 : -1),
          baseA,
        });
      }
    };

    const maybeSpawnShooter = () => {
      if (shooters.length < 2 && Math.random() < 0.015) {
        shooters.push({
          x: Math.random() * window.innerWidth * 0.8,
          y: Math.random() * window.innerHeight * 0.4,
          vx: 4 + Math.random() * 6,
          vy: 2 + Math.random() * 3,
          len: 80 + Math.random() * 120,
          life: 0,
          maxLife: 30 + Math.random() * 30,
        });
      }
    };

    const drawSky = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const isDark = theme === 'dark';
      const col = isDark ? '255,255,255' : '15,23,42';

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.a += s.da;
        if (s.a > 1 || s.a < 0.15) s.da = -s.da;
        ctx.fillStyle = `rgba(${col},${s.a * (isDark ? 1 : 0.6)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      maybeSpawnShooter();
      for (let j = shooters.length - 1; j >= 0; j--) {
        const sh = shooters[j];
        sh.x += sh.vx;
        sh.y += sh.vy;
        sh.life++;
        const prog = sh.life / sh.maxLife;
        const alpha = (1 - prog) * (isDark ? 0.9 : 0.4);

        const grad = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 12, sh.y - sh.vy * 12);
        grad.addColorStop(0, `rgba(${col},${alpha})`);
        grad.addColorStop(1, `rgba(${col},0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x - sh.vx * 12, sh.y - sh.vy * 12);
        ctx.stroke();

        if (sh.life >= sh.maxLife) shooters.splice(j, 1);
      }
    };

    const loop = () => {
      drawSky();
      animId = requestAnimationFrame(loop);
    };

    initSky();
    loop();

    const handleResize = () => {
      initSky();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, [theme]);

  // Rocket progress & Reveal observer & Mouse spotlights
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(Math.max(window.scrollY / h, 0), 1) : 0;
      const bar = document.getElementById('rocketProgress');
      const ship = document.getElementById('rocketShip');
      if (bar) bar.style.width = `${p * 100}%`;
      if (ship) ship.style.left = `${p * 100}%`;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Intersection observer for reveal
    const reveals = document.querySelectorAll('#tpl-space .reveal, #tpl-space .stagger');
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    reveals.forEach((r) => obs.observe(r));

    // Spotlights pointer tracking
    const spots = document.querySelectorAll<HTMLElement>('#tpl-space .spot');
    const moveHandlers: Array<{ el: HTMLElement; fn: (e: PointerEvent) => void }> = [];
    spots.forEach((el) => {
      const fn = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        el.style.setProperty('--my', `${e.clientY - rect.top}px`);
      };
      el.addEventListener('pointermove', fn);
      moveHandlers.push({ el, fn });
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      obs.disconnect();
      moveHandlers.forEach(({ el, fn }) => el.removeEventListener('pointermove', fn));
    };
  }, [projects, experience, education, allSkills, achievements]);

  const fullName = personalInfo?.fullName || profile.username || 'Explorer';
  const nameParts = fullName.split(' ');
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(' ');
  const initials = (firstName[0] || 'E') + (lastName[0] || '');

  return (
    <div id="tpl-space" data-theme={theme}>
      {/* SCOPED STYLES FOR SPACE TEMPLATE */}
      <style>{`
        #tpl-space {
          --font-body: 'Inter', system-ui, -apple-system, sans-serif;
          --font-display: 'Orbitron', system-ui, sans-serif;
          --bg: #070913;
          --bg-soft: #0e1224;
          --card: rgba(18, 24, 48, 0.65);
          --card-border: rgba(99, 132, 255, 0.18);
          --card-hover: rgba(99, 132, 255, 0.32);
          --text: #e6ebff;
          --text-muted: #8c9cc7;
          --accent: #5b8cff;
          --accent-glow: rgba(91, 140, 255, 0.45);
          --accent-alt: #00e5ff;
          --orbit: rgba(91, 140, 255, 0.22);
          --nav-bg: rgba(7, 9, 19, 0.75);
          --glass-highlight: rgba(255, 255, 255, 0.08);
          --shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.5);
          background: var(--bg);
          color: var(--text);
          font-family: var(--font-body);
          min-height: 100vh;
          overflow-x: hidden;
          position: relative;
          line-height: 1.6;
        }
        #tpl-space[data-theme="light"] {
          --bg: #f3f6fc;
          --bg-soft: #e5ebf8;
          --card: rgba(255, 255, 255, 0.82);
          --card-border: rgba(60, 95, 190, 0.18);
          --card-hover: rgba(60, 95, 190, 0.38);
          --text: #0f1629;
          --text-muted: #536287;
          --accent: #2e62ea;
          --accent-glow: rgba(46, 98, 234, 0.32);
          --accent-alt: #00a4b8;
          --orbit: rgba(46, 98, 234, 0.22);
          --nav-bg: rgba(243, 246, 252, 0.85);
          --glass-highlight: rgba(255, 255, 255, 0.7);
          --shadow: 0 10px 30px -10px rgba(30, 50, 100, 0.15);
        }
        #tpl-space * { box-sizing: border-box; margin: 0; padding: 0; }
        #tpl-space a { color: inherit; text-decoration: none; }
        #tpl-space ul { list-style: none; }

        #tpl-space .starfield {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 1;
        }
        #tpl-space .rocket-track {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: transparent;
          z-index: 100;
        }
        #tpl-space .rocket-bar {
          height: 100%;
          width: 0%;
          background: linear-gradient(90deg, var(--accent), var(--accent-alt));
          box-shadow: 0 0 12px var(--accent-glow);
          position: relative;
        }
        #tpl-space .rocket-ship {
          position: absolute;
          top: 50%;
          left: 0%;
          transform: translate(-50%, -50%) rotate(90deg);
          font-size: 16px;
          filter: drop-shadow(0 0 8px var(--accent-glow));
          pointer-events: none;
          transition: transform 0.1s;
        }
        #tpl-space header {
          position: fixed;
          top: 3px;
          left: 0;
          right: 0;
          z-index: 90;
          background: var(--nav-bg);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border-bottom: 1px solid var(--card-border);
        }
        #tpl-space nav {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 24px;
        }
        #tpl-space .nav-logo {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 1.3rem;
          letter-spacing: 0.15em;
          background: linear-gradient(135deg, var(--text), var(--accent));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        #tpl-space .nav-right {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        #tpl-space .nav-links {
          display: flex;
          gap: 28px;
        }
        #tpl-space .nav-link {
          font-size: 0.85rem;
          font-weight: 500;
          color: var(--text-muted);
          transition: color 0.2s, text-shadow 0.2s;
          letter-spacing: 0.05em;
        }
        #tpl-space .nav-link:hover {
          color: var(--text);
          text-shadow: 0 0 10px var(--accent-glow);
        }
        #tpl-space .icon-btn {
          background: var(--card);
          border: 1px solid var(--card-border);
          color: var(--text);
          width: 38px;
          height: 38px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 1.05rem;
          transition: transform 0.2s, border-color 0.2s;
        }
        #tpl-space .icon-btn:hover {
          transform: scale(1.08);
          border-color: var(--accent);
        }
        #tpl-space .menu-btn { display: none; }

        @media (max-width: 820px) {
          #tpl-space .menu-btn { display: flex; }
          #tpl-space .nav-links {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: var(--nav-bg);
            border-bottom: 1px solid var(--card-border);
            padding: 20px;
            flex-direction: column;
            gap: 16px;
            display: none;
          }
          #tpl-space .nav-links.open { display: flex; }
        }

        #tpl-space .page {
          position: relative;
          z-index: 2;
          padding-top: 80px;
        }
        #tpl-space section {
          padding: 80px 24px;
          position: relative;
        }
        #tpl-space .section-inner {
          max-width: 1100px;
          margin: 0 auto;
        }
        #tpl-space .section-label {
          font-family: var(--font-display);
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.3em;
          color: var(--accent);
          margin-bottom: 8px;
        }
        #tpl-space .section-title {
          font-family: var(--font-display);
          font-size: 2.2rem;
          font-weight: 700;
          letter-spacing: 0.02em;
          margin-bottom: 40px;
          color: var(--text);
        }

        /* HERO */
        #tpl-space .hero {
          min-height: 85vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding-top: 40px;
        }
        #tpl-space .hero-inner {
          max-width: 1100px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 360px 1fr;
          gap: 60px;
          align-items: center;
          width: 100%;
        }
        @media (max-width: 900px) {
          #tpl-space .hero-inner {
            grid-template-columns: 1fr;
            text-align: center;
            gap: 40px;
          }
        }
        #tpl-space .hero-stage {
          position: relative;
          width: min(320px, 100%);
          aspect-ratio: 1 / 1;
          flex-shrink: 0;
          margin: 0 auto;
        }
        #tpl-space .orbit {
          position: absolute;
          inset: 0;
          border: 1px dashed var(--orbit);
          border-radius: 50%;
        }
        #tpl-space .orbit.o1 {
          animation: tplSpaceSpin 22s linear infinite;
        }
        #tpl-space .orbit.o2 {
          inset: -30px;
          animation: tplSpaceSpin 38s linear infinite reverse;
        }
        @keyframes tplSpaceSpin {
          to { transform: rotate(360deg); }
        }
        #tpl-space .planet {
          position: absolute;
          top: -6px;
          left: 50%;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: var(--accent-alt);
          box-shadow: 0 0 10px var(--accent-alt);
        }
        #tpl-space .planet.b {
          top: auto;
          bottom: -7px;
          background: var(--accent);
          box-shadow: 0 0 10px var(--accent);
        }
        #tpl-space .hero-photo {
          position: absolute;
          inset: 20px;
          border-radius: 50%;
          overflow: hidden;
          background: var(--bg-soft);
          border: 2px solid var(--accent);
          box-shadow: 0 0 35px var(--accent-glow);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        #tpl-space .hero-photo img {
          width: 100%;
          height: 100%;
          aspect-ratio: 1 / 1;
          object-fit: cover;
          object-position: center;
          display: block;
        }
        #tpl-space .hero-avatar-fallback {
          font-family: var(--font-display);
          font-size: 3.5rem;
          font-weight: 800;
          color: var(--accent);
        }
        #tpl-space .hero-eyebrow {
          font-family: var(--font-display);
          font-size: 0.85rem;
          color: var(--accent-alt);
          letter-spacing: 0.25em;
          text-transform: uppercase;
          margin-bottom: 12px;
        }
        #tpl-space .hero-name {
          font-family: var(--font-display);
          font-size: 3.2rem;
          font-weight: 800;
          line-height: 1.1;
          margin-bottom: 18px;
        }
        #tpl-space .hero-name span {
          background: linear-gradient(135deg, var(--accent), var(--accent-alt));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        #tpl-space .hero-tagline {
          font-size: 1.1rem;
          color: var(--text-muted);
          max-width: 600px;
          margin-bottom: 28px;
          line-height: 1.7;
        }
        #tpl-space .hero-stats {
          display: flex;
          gap: 32px;
          flex-wrap: wrap;
        }
        @media (max-width: 900px) {
          #tpl-space .hero-stats { justify-content: center; }
        }
        #tpl-space .stat {
          display: flex;
          flex-direction: column;
        }
        #tpl-space .stat-num {
          font-family: var(--font-display);
          font-size: 1.8rem;
          font-weight: 700;
          color: var(--text);
        }
        #tpl-space .stat-label {
          font-size: 0.8rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }

        /* GLASS & SPOTLIGHT */
        #tpl-space .glass {
          background: var(--card);
          border: 1px solid var(--card-border);
          border-radius: 16px;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow: var(--shadow);
          transition: transform 0.25s, border-color 0.25s;
        }
        #tpl-space .spot {
          position: relative;
          overflow: hidden;
        }
        #tpl-space .spot::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(400px circle at var(--mx, -200px) var(--my, -200px), var(--accent-glow), transparent 60%);
          opacity: 0;
          transition: opacity 0.3s;
          pointer-events: none;
        }
        #tpl-space .spot:hover::before { opacity: 0.45; }
        #tpl-space .spot:hover {
          transform: translateY(-4px);
          border-color: var(--card-hover);
        }

        /* SKILLS */
        #tpl-space .skills-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }
        #tpl-space .skill-tag {
          font-family: var(--font-display);
          font-size: 0.85rem;
          letter-spacing: 0.05em;
          padding: 8px 18px;
          border-radius: 30px;
          background: var(--card);
          border: 1px solid var(--card-border);
          color: var(--text);
          transition: transform 0.2s, border-color 0.2s, color 0.2s;
        }
        #tpl-space .skill-tag:hover {
          transform: translateY(-2px);
          border-color: var(--accent);
          color: var(--accent-alt);
        }

        /* TIMELINE */
        #tpl-space .timeline {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        #tpl-space .timeline-item {
          display: grid;
          grid-template-columns: 240px 1fr;
          gap: 32px;
          padding: 24px 28px;
          border-radius: 16px;
          background: var(--card);
          border: 1px solid var(--card-border);
          box-shadow: var(--shadow);
        }
        @media (max-width: 768px) {
          #tpl-space .timeline-item {
            grid-template-columns: 1fr;
            gap: 12px;
          }
        }
        #tpl-space .tl-period {
          font-family: var(--font-display);
          font-size: 0.8rem;
          color: var(--accent-alt);
          letter-spacing: 0.05em;
          margin-bottom: 4px;
        }
        #tpl-space .tl-org {
          font-weight: 600;
          color: var(--text);
          font-size: 1rem;
        }
        #tpl-space .tl-role {
          font-family: var(--font-display);
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--accent);
          margin-bottom: 10px;
        }
        #tpl-space .tl-bullets {
          list-style: disc;
          padding-left: 20px;
          color: var(--text-muted);
          font-size: 0.95rem;
        }
        #tpl-space .tl-bullets li { margin-bottom: 6px; }

        /* PROJECTS */
        #tpl-space .projects-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 24px;
        }
        #tpl-space .project-card {
          padding: 28px;
          display: flex;
          flex-direction: column;
        }
        #tpl-space .project-icon {
          font-size: 2rem;
          margin-bottom: 16px;
        }
        #tpl-space .project-name {
          font-family: var(--font-display);
          font-size: 1.15rem;
          font-weight: 700;
          margin-bottom: 10px;
          color: var(--text);
        }
        #tpl-space .project-desc {
          font-size: 0.9rem;
          color: var(--text-muted);
          margin-bottom: 20px;
          flex-grow: 1;
          line-height: 1.6;
        }
        #tpl-space .project-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 16px;
        }
        #tpl-space .ptag {
          font-size: 0.75rem;
          padding: 4px 10px;
          border-radius: 6px;
          background: rgba(91, 140, 255, 0.12);
          color: var(--accent);
          font-weight: 600;
        }
        #tpl-space .project-links {
          display: flex;
          gap: 12px;
          margin-top: auto;
        }
        #tpl-space .project-link-btn {
          font-size: 0.8rem;
          font-weight: 600;
          padding: 6px 14px;
          border-radius: 8px;
          background: var(--card-border);
          color: var(--text);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: background 0.2s, color 0.2s;
        }
        #tpl-space .project-link-btn:hover {
          background: var(--accent);
          color: #fff;
        }

        /* EDUCATION & ACHIEVEMENTS */
        #tpl-space .edu-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 24px;
        }
        #tpl-space .edu-card {
          padding: 26px;
        }
        #tpl-space .edu-degree {
          font-family: var(--font-display);
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--accent);
          margin-bottom: 6px;
        }
        #tpl-space .edu-school {
          font-weight: 600;
          color: var(--text);
          margin-bottom: 8px;
        }
        #tpl-space .edu-period {
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-bottom: 4px;
        }
        #tpl-space .edu-cgpa {
          font-size: 0.85rem;
          color: var(--accent-alt);
          font-weight: 600;
        }

        #tpl-space .ach-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        #tpl-space .ach-item {
          padding: 20px 24px;
          display: flex;
          align-items: center;
          gap: 20px;
        }
        #tpl-space .ach-icon {
          font-size: 1.8rem;
          flex-shrink: 0;
        }
        #tpl-space .ach-text {
          font-size: 0.95rem;
          color: var(--text);
        }

        /* FOOTER & MODAL */
        #tpl-space footer {
          border-top: 1px solid var(--card-border);
          padding: 40px 24px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }
        #tpl-space .btn {
          font-family: var(--font-display);
          font-size: 0.85rem;
          letter-spacing: 0.1em;
          padding: 12px 30px;
          border-radius: 30px;
          background: linear-gradient(135deg, var(--accent), var(--accent-alt));
          color: #fff;
          border: none;
          cursor: pointer;
          font-weight: 700;
          box-shadow: 0 0 20px var(--accent-glow);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        #tpl-space .btn:hover {
          transform: scale(1.05);
          box-shadow: 0 0 30px var(--accent-glow);
        }
        #tpl-space .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.75);
          backdrop-filter: blur(8px);
          z-index: 200;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        #tpl-space .modal {
          background: var(--bg-soft);
          border: 1px solid var(--accent);
          box-shadow: 0 0 40px var(--accent-glow);
          border-radius: 20px;
          padding: 32px;
          width: 100%;
          max-width: 460px;
          position: relative;
        }
        #tpl-space .modal-close {
          position: absolute;
          top: 18px;
          right: 20px;
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: 1.3rem;
          cursor: pointer;
        }
        #tpl-space .modal-title {
          font-family: var(--font-display);
          font-size: 1.4rem;
          font-weight: 700;
          margin-bottom: 6px;
        }
        #tpl-space .modal-sub {
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-bottom: 24px;
        }
        #tpl-space .modal-items {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        #tpl-space .modal-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px 18px;
          border-radius: 12px;
          background: var(--card);
          border: 1px solid var(--card-border);
          color: var(--text);
          font-size: 0.9rem;
          transition: border-color 0.2s, transform 0.2s;
        }
        #tpl-space .modal-item:hover {
          border-color: var(--accent);
          transform: translateX(4px);
        }

        /* REVEAL UTILITIES */
        #tpl-space .reveal {
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        #tpl-space .reveal.visible {
          opacity: 1;
          transform: translateY(0);
        }
      `}</style>

      {/* CANVAS STARFIELD */}
      <canvas ref={canvasRef} className="starfield" />

      {/* ROCKET SCROLL PROGRESS TRACK */}
      <div className="rocket-track" aria-hidden="true">
        <div className="rocket-bar" id="rocketProgress">
          <span className="rocket-ship" id="rocketShip">
            🚀
          </span>
        </div>
      </div>

      {/* HEADER & NAV */}
      <header>
        <nav>
          <a href="#home" className="nav-logo" aria-label="Home">
            {initials || 'EMPLE'}
          </a>
          <div className="nav-right">
            <ul className={`nav-links ${mobileMenuOpen ? 'open' : ''}`} id="navLinks">
              {allSkills.length > 0 && (
                <li>
                  <a href="#skills" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
                    Skills
                  </a>
                </li>
              )}
              {experience.length > 0 && (
                <li>
                  <a href="#experience" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
                    Experience
                  </a>
                </li>
              )}
              {projects.length > 0 && (
                <li>
                  <a href="#projects" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
                    Projects
                  </a>
                </li>
              )}
              {education.length > 0 && (
                <li>
                  <a href="#education" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
                    Education
                  </a>
                </li>
              )}
              {achievements.length > 0 && (
                <li>
                  <a href="#achievements" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
                    Achievements
                  </a>
                </li>
              )}
            </ul>
            <button className="icon-btn" onClick={toggleTheme} type="button" aria-label="Switch theme">
              <span className="ti">{theme === 'dark' ? '☀️' : '🌙'}</span>
            </button>
            <button
              className="icon-btn menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              type="button"
              aria-label="Menu"
              aria-expanded={mobileMenuOpen}
            >
              ☰
            </button>
          </div>
        </nav>
      </header>

      {/* MAIN CONTENT */}
      <div className="page">
        {/* HERO SECTION */}
        <section className="hero" id="home">
          <div className="hero-inner">
            <div className="hero-stage">
              <div className="orbit o1" aria-hidden="true">
                <span className="planet" />
              </div>
              <div className="orbit o2" aria-hidden="true">
                <span className="planet" />
                <span className="planet b" />
              </div>
              <div className="hero-photo">
                {resolvedPhotoUrl && !photoError ? (
                  <img src={resolvedPhotoUrl} alt={fullName} onError={() => setPhotoError(true)} />
                ) : (
                  <span className="hero-avatar-fallback">{initials}</span>
                )}
              </div>
            </div>

            <div className="hero-text">
              {personalInfo?.headline && <div className="hero-eyebrow">{personalInfo.headline}</div>}
              <h1 className="hero-name">
                {firstName} <span>{lastName}</span>
              </h1>
              <p className="hero-tagline">
                {personalInfo?.tagline ||
                  about?.bio ||
                  about?.professionalSummary ||
                  'Building the future with technology and engineering.'}
              </p>

              <div className="hero-stats">
                {projects.length > 0 && (
                  <div className="stat">
                    <span className="stat-num">{projects.length}+</span>
                    <span className="stat-label">Projects Built</span>
                  </div>
                )}
                {experience.length > 0 && (
                  <div className="stat">
                    <span className="stat-num">{experience.length}+</span>
                    <span className="stat-label">Roles Held</span>
                  </div>
                )}
                {allSkills.length > 0 && (
                  <div className="stat">
                    <span className="stat-num">{allSkills.length}+</span>
                    <span className="stat-label">Tech Skills</span>
                  </div>
                )}
                {personalInfo?.location && (
                  <div className="stat">
                    <span className="stat-num" style={{ fontSize: '1.2rem', marginTop: 4 }}>
                      📍 {personalInfo.location}
                    </span>
                    <span className="stat-label">Based In</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SKILLS SECTION */}
        {allSkills.length > 0 && (
          <section id="skills">
            <div className="section-inner">
              <div className="section-label reveal">Tech Arsenal</div>
              <h2 className="section-title reveal">Technical Skills</h2>
              <div className="skills-grid">
                {allSkills.map((skill, idx) => (
                  <span key={idx} className="skill-tag">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* EXPERIENCE SECTION */}
        {experience.length > 0 && (
          <section id="experience">
            <div className="section-inner">
              <div className="section-label reveal">Mission Log</div>
              <h2 className="section-title reveal">Work Experience</h2>
              <div className="timeline">
                {experience.map((exp, idx) => {
                  const sDate = exp.startDate
                    ? new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                    : '';
                  const eDate = exp.currentRole
                    ? 'Present'
                    : exp.endDate
                    ? new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                    : '';
                  const period = sDate && eDate ? `${sDate} – ${eDate}` : sDate || eDate || 'Past';

                  return (
                    <div key={idx} className={`timeline-item ${exp.currentRole ? 'current' : ''} reveal`}>
                      <div className="tl-left">
                        <div className="tl-period">{period}</div>
                        <div className="tl-org">{exp.company || 'Organization'}</div>
                      </div>
                      <div className="tl-right">
                        <div className="tl-role">{exp.role || 'Contributor'}</div>
                        {exp.description && (
                          <ul className="tl-bullets">
                            {exp.description
                              .split('\n')
                              .filter((line) => line.trim())
                              .map((line, lidx) => (
                                <li key={lidx}>{line.replace(/^[•\-\*]\s*/, '')}</li>
                              ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* PROJECTS SECTION */}
        {projects.length > 0 && (
          <section id="projects">
            <div className="section-inner">
              <div className="section-label reveal">Launched Projects</div>
              <h2 className="section-title reveal">Projects &amp; Creations</h2>
              <div className="projects-grid">
                {projects.map((proj, idx) => (
                  <div key={idx} className="project-card glass spot">
                    <div className="project-icon">🚀</div>
                    <div className="project-name">{proj.name}</div>
                    {proj.description && <div className="project-desc">{proj.description}</div>}
                    {proj.technologies && proj.technologies.length > 0 && (
                      <div className="project-tags">
                        {proj.technologies.map((t, tidx) => (
                          <span key={tidx} className="ptag">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="project-links">
                      {proj.liveUrl && (
                        <a href={proj.liveUrl} target="_blank" rel="noreferrer" className="project-link-btn">
                          Live Demo ↗
                        </a>
                      )}
                      {proj.githubUrl && (
                        <a href={proj.githubUrl} target="_blank" rel="noreferrer" className="project-link-btn">
                          Source ↗
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* EDUCATION SECTION */}
        {education.length > 0 && (
          <section id="education">
            <div className="section-inner">
              <div className="section-label reveal">Academy</div>
              <h2 className="section-title reveal">Education</h2>
              <div className="edu-grid">
                {education.map((edu, idx) => (
                  <div key={idx} className="edu-card glass spot">
                    <div className="edu-degree">
                      {edu.degree}
                      {edu.branch ? ` — ${edu.branch}` : ''}
                    </div>
                    <div className="edu-school">{edu.institution}</div>
                    {(edu.startYear || edu.endYear) && (
                      <div className="edu-period">
                        {edu.startYear} – {edu.endYear || 'Present'}
                      </div>
                    )}
                    {edu.cgpa && <div className="edu-cgpa">CGPA / Score: {edu.cgpa}</div>}
                    {edu.description && (
                      <p style={{ marginTop: 8, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{edu.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ACHIEVEMENTS SECTION */}
        {achievements.length > 0 && (
          <section id="achievements">
            <div className="section-inner">
              <div className="section-label reveal">Milestones</div>
              <h2 className="section-title reveal">Achievements &amp; Honors</h2>
              <div className="ach-list">
                {achievements.map((ach, idx) => (
                  <div key={idx} className="ach-item glass spot">
                    <div className="ach-icon">🏆</div>
                    <div className="ach-text">
                      <strong>{ach.title}</strong>
                      {ach.description ? ` — ${ach.description}` : ''}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* FOOTER */}
        <footer>
          <p>© {new Date().getFullYear()} {fullName} — Built with purpose.</p>
          <button className="btn" onClick={() => setContactOpen(true)} type="button">
            Get In Touch
          </button>
        </footer>
      </div>

      {/* CONTACT MODAL */}
      {contactOpen && (
        <div className="modal-overlay" onClick={() => setContactOpen(false)} role="dialog" aria-modal="true">
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setContactOpen(false)} type="button" aria-label="Close">
              ✕
            </button>
            <div className="modal-title">Get In Touch</div>
            <div className="modal-sub">Reach out directly through any of these channels</div>
            <div className="modal-items">
              {personalInfo?.email && (
                <a href={`mailto:${personalInfo.email}`} className="modal-item">
                  <span>✉️</span>
                  <span>{personalInfo.email}</span>
                </a>
              )}
              {personalInfo?.phone && (
                <a href={`tel:${personalInfo.phone}`} className="modal-item">
                  <span>📞</span>
                  <span>{personalInfo.phone}</span>
                </a>
              )}
              {socialLinks?.linkedin && (
                <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="modal-item">
                  <span>🔗</span>
                  <span>LinkedIn Profile</span>
                </a>
              )}
              {socialLinks?.github && (
                <a href={socialLinks.github} target="_blank" rel="noopener noreferrer" className="modal-item">
                  <span>💻</span>
                  <span>GitHub Profile</span>
                </a>
              )}
              {personalInfo?.website && (
                <a href={personalInfo.website} target="_blank" rel="noopener noreferrer" className="modal-item">
                  <span>🌐</span>
                  <span>Website</span>
                </a>
              )}
              {resumeHref && (
                <a href={resumeHref} target="_blank" rel="noopener noreferrer" className="modal-item">
                  <span>📄</span>
                  <span>Download Resume</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SpaceTemplate;

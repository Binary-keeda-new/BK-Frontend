'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { resolveImageUrl } from '@/shared/utils/imageUrl';
import { UserProfile } from '../../types';
import { getResumeDownloadHref } from '../../utils/resume';

interface GamingTemplateProps {
  profile: UserProfile;
}

export function GamingTemplate({ profile }: GamingTemplateProps) {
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
  const [gems, setGems] = useState(0);
  const [score, setScore] = useState(0);
  const [photoError, setPhotoError] = useState(false);
  const resolvedPhotoUrl = resolveImageUrl(profile.profilePhoto);
  useEffect(() => {
    setPhotoError(false);
  }, [profile.profilePhoto]);
  const [trophyOpen, setTrophyOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [isJumping, setIsJumping] = useState(false);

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

  const handleJump = () => {
    if (isJumping) return;
    setIsJumping(true);
    setScore((s) => s + 50);
    setTimeout(() => setIsJumping(false), 500);
  };

  const collectGem = () => {
    setGems((g) => g + 1);
    setScore((s) => s + 100);
  };

  const fullName = personalInfo?.fullName || profile.username || 'PLAYER 1';
  const nameParts = fullName.split(' ');
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(' ');
  const initials = (firstName[0] || 'P') + (lastName[0] || '1');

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
    <div id="tpl-gaming" data-theme={theme}>
      <style>{`

  #tpl-gaming *, #tpl-gaming *::before, #tpl-gaming *::after { box-sizing: border-box; margin: 0; padding: 0; }

  #tpl-gaming {
    --px: 'Press Start 2P', 'Courier New', monospace;
    --body: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
    --f1: #ffd23f; --f2: #47dcff; --f3: #ff6fae; --f4: #7dff8a; --ink: #14183a;
    --hud-h: 64px; --track-h: 72px;
  }
  html[data-theme="dark"] {
    color-scheme: dark;
    --bg: #0a0e29; --band: rgba(255,255,255,.035); --card: #141a4a; --line: #3b47b5; --shadow: #04061a;
    --text: #f2f4ff; --soft: #b8bfeb; --muted: #8089c4;
    --hl: #ffd23f; --cy: #47dcff; --pk: #ff6fae; --gr: #7dff8a;
    --grid: rgba(120,140,255,.10); --hud: rgba(10,14,41,.9); --barbg: rgba(0,0,0,.35); --tsh: #3b47b5;
  }
  html[data-theme="light"] {
    color-scheme: light;
    --bg: #dff1ff; --band: rgba(255,255,255,.55); --card: #ffffff; --line: #14183a; --shadow: #14183a;
    --text: #14183a; --soft: #363b6e; --muted: #555b8c;
    --hl: #d9480f; --cy: #0b6fd1; --pk: #c2255c; --gr: #17803a;
    --grid: rgba(20,24,58,.07); --hud: rgba(255,255,255,.93); --barbg: rgba(20,24,58,.12); --tsh: #47dcff;
  }

  #tpl-gaming { scroll-behavior: smooth; }
  html.locked { overflow: hidden; }
  #tpl-gaming {
    font-family: var(--body); background: var(--bg); color: var(--text); line-height: 1.6;
    overflow-x: hidden; transition: background-color .35s, color .35s;
  }
  .gridbg {
    position: fixed; inset: -44px; z-index: 0; pointer-events: none;
    background-image: linear-gradient(var(--grid) 2px, transparent 2px), linear-gradient(90deg, var(--grid) 2px, transparent 2px);
    background-size: 44px 44px; animation: gridmove 5s linear infinite;
  }
  @keyframes gridmove { to { transform: translate(44px, 44px); } }
  .page { position: relative; z-index: 1; }

  /* ── shared bits ── */
  .card {
    background: var(--card); border: 3px solid var(--line); border-radius: 12px; box-shadow: 5px 5px 0 var(--shadow);
    transition: transform .15s, box-shadow .15s, background-color .35s;
  }
  .card:hover { transform: translate(-2px, -2px); box-shadow: 7px 7px 0 var(--shadow); }
  .btn {
    font-family: var(--px); font-size: 11px; line-height: 1.4; padding: 14px 18px; cursor: pointer;
    background: var(--f1); color: var(--ink); border: 3px solid var(--line); border-radius: 10px; box-shadow: 0 5px 0 var(--shadow);
    transition: transform .1s, box-shadow .1s; display: inline-flex; align-items: center; gap: 8px; text-decoration: none;
  }
  .btn:hover { transform: translateY(-2px); box-shadow: 0 7px 0 var(--shadow); }
  .btn:active { transform: translateY(4px); box-shadow: 0 1px 0 var(--shadow); }
  .btn.alt { background: var(--f2); }
  .btn:focus-visible, .icon-btn:focus-visible, .node:focus-visible, .dpad button:focus-visible, .modal-item:focus-visible,
  .gem:focus-visible, .bug:focus-visible, .walker:focus-visible, .char:focus-visible, .next-lvl:focus-visible {
    outline: 3px solid var(--cy); outline-offset: 3px;
  }
  kbd, .dpad button {
    display: inline-flex; width: 36px; height: 36px; align-items: center; justify-content: center;
    font-family: var(--px); font-size: 12px; color: var(--text); background: var(--card);
    border: 3px solid var(--line); border-radius: 8px; box-shadow: 0 4px 0 var(--shadow); cursor: default;
    transition: transform .08s, box-shadow .08s, background-color .08s;
  }
  kbd.on, .dpad button.on, .dpad button:active { transform: translateY(4px); box-shadow: 0 0 0 var(--shadow); background: var(--f1); color: var(--ink); }

  /* ── START SCREEN ── */
  .start { display: none; position: fixed; inset: 0; z-index: 1000; align-items: center; justify-content: center; padding: 20px;
    background: var(--bg); transition: opacity .4s, transform .4s; }
  .locked .start { display: flex; }
  .start.hide { opacity: 0; transform: scale(1.06); pointer-events: none; }
  .start-card { text-align: center; max-width: 520px; width: 100%; padding: 34px 26px; }
  .start-title { font-family: var(--px); font-size: clamp(24px, 6vw, 42px); line-height: 1.3; color: var(--text); text-shadow: 4px 4px 0 var(--tsh); }
  .start-title span { color: var(--hl); }
  .start-sub { font-family: var(--px); font-size: 11px; letter-spacing: 2px; color: var(--cy); margin: 14px 0 6px; }
  .start-byte { width: 104px; margin: 8px auto 6px; animation: bob 2.4s ease-in-out infinite; }
  .how { list-style: none; text-align: left; display: inline-flex; flex-direction: column; gap: 10px; margin: 14px 0 24px; font-size: 14px; color: var(--soft); }
  .how b { color: var(--text); }
  .blink { animation: blinkbtn 1s steps(2) infinite; }
  @keyframes blinkbtn { 50% { box-shadow: 0 5px 0 var(--shadow), 0 0 0 5px rgba(255,210,63,.4); } }

  /* ── HUD ── */
  .hud {
    position: fixed; top: 0; left: 0; right: 0; height: var(--hud-h); z-index: 100; display: flex; align-items: center; gap: 14px;
    padding: 0 20px; background: var(--hud); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); border-bottom: 3px solid var(--line);
  }
  .brand { display: flex; align-items: center; gap: 8px; font-family: var(--px); font-size: 14px; color: var(--text); text-decoration: none; flex-shrink: 0; }
  .brand .face { width: 36px; }
  .xp { flex: 1; min-width: 0; max-width: 540px; margin: 0 auto; }
  .xp-top { display: flex; justify-content: space-between; gap: 8px; font-family: var(--px); font-size: 9px; color: var(--soft); margin-bottom: 5px; white-space: nowrap; overflow: hidden; }
  .xp-bar { height: 14px; border: 3px solid var(--line); border-radius: 8px; background: var(--barbg); overflow: hidden; }
  .xp-bar i { display: block; height: 100%; width: 0; transition: width .15s;
    background: repeating-linear-gradient(45deg, var(--f4) 0 8px, #4fe068 8px 16px); background-size: 22.6px 22.6px; animation: stripes 1s linear infinite; }
  @keyframes stripes { to { background-position: 22.6px 0; } }
  .hud-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
  .stat-pill { font-family: var(--px); font-size: 11px; display: flex; align-items: center; gap: 6px; padding: 7px 10px; border: 3px solid var(--line); border-radius: 8px; background: var(--card); color: var(--text); }
  .icon-btn {
    min-width: 40px; height: 40px; padding: 0 8px; border-radius: 10px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    background: var(--card); border: 3px solid var(--line); color: var(--text); font-size: 17px; line-height: 1; font-family: var(--px);
    box-shadow: 0 3px 0 var(--shadow); transition: transform .1s, box-shadow .1s;
  }
  .icon-btn small { font-family: var(--px); font-size: 9px; }
  .icon-btn:hover { transform: translateY(-1px); }
  .icon-btn:active { transform: translateY(3px); box-shadow: 0 0 0 var(--shadow); }
  .pulse-once { animation: pulseBtn .8s ease 2; }
  @keyframes pulseBtn { 50% { transform: scale(1.2) rotate(-6deg); } }

  /* ── MINIMAP ── */
  .minimap { position: fixed; right: 18px; top: 50%; transform: translateY(-50%); z-index: 60; display: flex; flex-direction: column; align-items: center; }
  .node {
    position: relative; width: 34px; height: 34px; border-radius: 50%; cursor: pointer; font-family: var(--px); font-size: 10px; color: var(--text);
    background: var(--card); border: 3px solid var(--line); box-shadow: 0 3px 0 var(--shadow); transition: transform .15s, background-color .2s;
  }
  .node:hover { transform: scale(1.12); }
  .node.done { background: var(--f4); color: var(--ink); }
  .node.cur { background: var(--f1); color: var(--ink); transform: scale(1.18); animation: nodePulse 1.4s ease-out infinite; }
  @keyframes nodePulse { 0% { box-shadow: 0 3px 0 var(--shadow), 0 0 0 0 rgba(255,210,63,.7); } 100% { box-shadow: 0 3px 0 var(--shadow), 0 0 0 14px rgba(255,210,63,0); } }
  .node .lab {
    position: absolute; right: calc(100% + 14px); top: 50%; translate: 8px -50%; opacity: 0; pointer-events: none; white-space: nowrap;
    font-size: 9px; padding: 7px 9px; border-radius: 6px; background: var(--card); border: 3px solid var(--line); color: var(--text); transition: opacity .15s, translate .15s;
  }
  .node:hover .lab, .node:focus-visible .lab { opacity: 1; translate: 0 -50%; }
  .node .ptr {
    position: absolute; right: calc(100% + 6px); top: 50%; margin-top: -9px; font-size: 14px; line-height: 18px; color: var(--hl); display: none; animation: ptrBob .7s ease-in-out infinite alternate;
  }
  .node.cur .ptr { display: block; }
  @keyframes ptrBob { to { transform: translateX(6px); } }
  .seg { width: 4px; height: 24px; background: repeating-linear-gradient(to bottom, var(--line) 0 6px, transparent 6px 12px); background-size: 100% 12px; animation: dashdown 1s linear infinite; }
  @keyframes dashdown { to { background-position: 0 12px; } }

  /* ── D-PAD ── */
  .dpad {
    position: fixed; right: 14px; bottom: calc(var(--track-h) + 14px); z-index: 60; display: grid; gap: 4px;
    grid-template-columns: repeat(3, 34px); grid-template-areas: ". up ." "left jump right" ". down .";
  }
  .dpad button { width: 34px; height: 34px; cursor: pointer; font-size: 11px; }
  .dpad [data-dir="up"] { grid-area: up; } .dpad [data-dir="left"] { grid-area: left; } .dpad [data-dir="right"] { grid-area: right; }
  .dpad [data-dir="down"] { grid-area: down; } .dpad [data-dir="jump"] { grid-area: jump; background: var(--f3); color: var(--ink); }

  /* ── TRACK + WALKER ── */
  .track {
    position: fixed; left: 0; right: 0; bottom: 0; height: var(--track-h); z-index: 50; pointer-events: none;
    background: var(--hud); border-top: 3px solid var(--line);
  }
  .track::before {
    content: ''; position: absolute; left: 0; right: 0; bottom: 12px; height: 4px;
    background: repeating-linear-gradient(90deg, var(--line) 0 14px, transparent 14px 28px);
  }
  .flag { position: absolute; bottom: 0; width: 0; height: 34px; border-left: 3px solid var(--line); }
  .flag b { position: absolute; left: 0; top: 0; font-family: var(--px); font-size: 8px; font-weight: 400; padding: 3px 5px; background: var(--card); color: var(--text); border: 3px solid var(--line); border-left: 0; border-radius: 0 6px 6px 0; }
  .flag.reached b { background: var(--f4); color: var(--ink); }
  .walker {
    position: absolute; left: 0; bottom: 8px; width: 56px; height: 62px; pointer-events: auto; cursor: pointer; background: none; border: 0; will-change: transform;
  }
  .hop, .dir { display: block; width: 100%; height: 100%; }
  .hop.jump { animation: hop .55s cubic-bezier(.3,.8,.4,1); }
  @keyframes hop { 0%, 100% { transform: translateY(0); } 45% { transform: translateY(-62px) rotate(-8deg); } }
  .dir.left { transform: scaleX(-1); }
  .dir svg { width: 100%; height: 100%; overflow: visible; }
  .byte .tip { animation: tipBlink 1.2s steps(2) infinite; }
  @keyframes tipBlink { 50% { fill: #ffd23f; } }
  .byte .eyes, .owl .eyes, .cat .eyes { transform-box: fill-box; transform-origin: center; animation: blinkEyes 4.5s infinite; }
  @keyframes blinkEyes { 0%, 92%, 100% { transform: scaleY(1); } 96% { transform: scaleY(.1); } }
  .walker .inner { animation: idle 1.6s ease-in-out infinite; }
  @keyframes idle { 50% { transform: translateY(-2px); } }
  .byte .leg { transform-box: fill-box; transform-origin: 50% 0; }
  .walker.walking .leg.l { animation: stepL .26s ease-in-out infinite alternate; }
  .walker.walking .leg.r { animation: stepR .26s ease-in-out infinite alternate; }
  @keyframes stepL { from { transform: rotate(-28deg); } to { transform: rotate(28deg); } }
  @keyframes stepR { from { transform: rotate(28deg); } to { transform: rotate(-28deg); } }
  .byte .arm.r { transform-box: fill-box; transform-origin: 0 50%; }
  .waving .arm.r { animation: waveArm .5s ease-in-out infinite alternate; }
  @keyframes waveArm { from { transform: rotate(-70deg); } to { transform: rotate(-15deg); } }

  .bubble {
    position: absolute; bottom: calc(100% + 8px); left: 50%; translate: -50% 0; scale: .8; opacity: 0; white-space: nowrap; pointer-events: none; z-index: 2;
    font-family: var(--px); font-size: 9px; line-height: 1.4; padding: 8px 10px; background: var(--card); color: var(--text);
    border: 3px solid var(--line); border-radius: 8px; box-shadow: 3px 3px 0 var(--shadow); transition: opacity .2s, scale .2s;
  }
  .bubble.show { opacity: 1; scale: 1; }
  .walker.edge-l .bubble { left: 0; translate: 0 0; }
  .walker.edge-r .bubble { left: auto; right: 0; translate: 0 0; }

  /* ── FX / BUGS / TOASTS ── */
  #fx { position: fixed; inset: 0; z-index: 200; pointer-events: none; overflow: hidden; }
  .pop { position: fixed; font-family: var(--px); font-size: 13px; color: var(--hl); text-shadow: 2px 2px 0 var(--shadow); animation: popUp .9s ease-out forwards; transform: translate(-50%, 0); }
  .pop.pk { color: var(--pk); }
  @keyframes popUp { to { transform: translate(-50%, -50px); opacity: 0; } }
  .spark { position: fixed; width: 8px; height: 8px; border: 2px solid var(--ink); animation: spark .7s ease-out forwards; }
  @keyframes spark { to { transform: translate(var(--dx), var(--dy)) rotate(180deg); opacity: 0; } }
  .conf { position: fixed; top: -14px; width: 10px; height: 14px; border: 2px solid var(--ink); animation: fall var(--t) linear forwards; }
  @keyframes fall { to { transform: translate(var(--dx), 110vh) rotate(720deg); } }
  #bugLayer { position: fixed; inset: 0; z-index: 150; pointer-events: none; overflow: hidden; }
  .bug { position: fixed; left: 0; width: 54px; height: 40px; background: none; border: 0; cursor: crosshair; pointer-events: auto;
    animation: crawl var(--dur) linear forwards; }
  @keyframes crawl { from { transform: translateX(var(--from)); } to { transform: translateX(var(--to)); } }
  .bug svg { width: 100%; height: 100%; overflow: visible; }
  .bug.flip svg { transform: scaleX(-1); }
  .bug .legs { animation: wig .22s steps(2) infinite; }
  @keyframes wig { 50% { transform: translateY(1.5px); } }
  .bug.dead svg { animation: squish .5s forwards; }
  @keyframes squish { to { transform: scale(1.5, .12); opacity: 0; } }
  .toasts { position: fixed; top: calc(var(--hud-h) + 12px); left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; gap: 8px; align-items: center; z-index: 300; pointer-events: none; width: max-content; max-width: 92vw; }
  .toast { font-family: var(--px); font-size: 10px; line-height: 1.5; padding: 11px 14px; background: var(--card); color: var(--text); border: 3px solid var(--line); border-radius: 10px; box-shadow: 4px 4px 0 var(--shadow); animation: toast 3.4s forwards; }
  .toast.gold { background: var(--f1); color: var(--ink); }
  .toast b { color: var(--hl); } .toast.gold b { color: var(--ink); }
  @keyframes toast { 0% { opacity: 0; transform: translateY(-14px) scale(.9); } 8% { opacity: 1; transform: none; } 86% { opacity: 1; } 100% { opacity: 0; transform: translateY(-8px); } }

  .gem { position: absolute; z-index: 5; width: 30px; height: 30px; background: none; border: 0; cursor: pointer; animation: gemFloat 2.6s ease-in-out infinite; }
  .gem svg { width: 100%; height: 100%; filter: drop-shadow(0 3px 0 rgba(0,0,0,.35)); }
  .gem:hover { scale: 1.25; }
  @keyframes gemFloat { 50% { transform: translateY(-10px) rotate(6deg); } }

  /* ── HERO ── */
  section { position: relative; padding: 100px 48px 90px; }
  .hero { min-height: 100vh; padding: 110px 48px 140px; display: flex; align-items: center; }
  .hero-inner { max-width: 1100px; margin: 0 auto; width: 100%; display: flex; align-items: center; gap: 64px; flex-wrap: wrap; }
  .hero-card { position: relative; flex-shrink: 0; width: 290px; margin: 36px; }
  .photo-frame { border: 4px solid var(--line); border-radius: 18px; background: var(--card); padding: 10px; box-shadow: 8px 8px 0 var(--shadow); transform: rotate(-2deg); animation: bob 4.2s ease-in-out infinite; }
  .photo-frame img { width: 100%; aspect-ratio: 1; object-fit: cover; display: block; border-radius: 10px; }
  @keyframes bob { 50% { transform: translateY(-10px) rotate(2deg); } }
  .p1-badge { position: absolute; top: -18px; left: -16px; z-index: 2; font-family: var(--px); font-size: 10px; padding: 8px 10px; background: var(--f3); color: var(--ink); border: 3px solid var(--line); border-radius: 8px; transform: rotate(-7deg); box-shadow: 3px 3px 0 var(--shadow); }
  .pt { position: absolute; z-index: 2; font-family: var(--px); font-size: 22px; color: var(--hl); animation: ptMove 1s ease-in-out infinite; }
  .pt.tl { top: -34px; left: -34px; --dx: 9px; --dy: 9px; }
  .pt.tr { top: -34px; right: -34px; --dx: -9px; --dy: 9px; }
  .pt.bl { bottom: -34px; left: -34px; --dx: 9px; --dy: -9px; }
  .pt.br { bottom: -34px; right: -34px; --dx: -9px; --dy: -9px; }
  @keyframes ptMove { 50% { transform: translate(var(--dx), var(--dy)); } }
  .hero-byte { position: absolute; right: -44px; bottom: -42px; width: 88px; z-index: 3; animation: bob 3s ease-in-out infinite; }

  .hero-text { flex: 1; min-width: 280px; }
  .eyebrow { font-family: var(--px); font-size: 10px; letter-spacing: 1px; color: var(--cy); margin-bottom: 18px; line-height: 1.8; }
  .hero-name { font-family: var(--px); font-size: clamp(24px, 4.4vw, 46px); line-height: 1.3; text-shadow: 4px 4px 0 var(--tsh); }
  .hero-name span { color: var(--hl); }
  .tagline { margin-top: 20px; font-size: 16px; color: var(--soft); max-width: 520px; }
  .stats { margin-top: 28px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; max-width: 540px; }
  .stat { padding: 14px 10px; text-align: center; }
  .stat-num { display: block; font-family: var(--px); font-size: 17px; color: var(--hl); }
  .stat-label { display: block; margin-top: 8px; font-size: 10px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; color: var(--muted); }
  .hero-cta { margin-top: 30px; display: flex; flex-wrap: wrap; align-items: center; gap: 18px; }
  .keys { display: inline-flex; align-items: flex-start; gap: 5px; }
  .keys .col { display: flex; flex-direction: column; gap: 5px; }
  .keys-hint { font-family: var(--px); font-size: 8px; line-height: 1.8; color: var(--muted); max-width: 150px; }

  /* ── section heads ── */
  .lvl-tag { display: inline-block; font-family: var(--px); font-size: 10px; padding: 7px 11px; margin-bottom: 16px; background: var(--f2); color: var(--ink); border: 3px solid var(--line); border-radius: 6px; box-shadow: 3px 3px 0 var(--shadow); }
  .title { font-family: var(--px); font-size: clamp(18px, 2.8vw, 28px); line-height: 1.4; margin-bottom: 38px; text-shadow: 3px 3px 0 var(--tsh); }
  .inner { max-width: 1100px; margin: 0 auto; position: relative; }
  .band { background: var(--band); }

  /* belts (moving arrows) */
  .belt { overflow: hidden; white-space: nowrap; background: var(--card); border-block: 3px solid var(--line); padding: 7px 0; color: var(--hl); position: relative; z-index: 1; }
  .belt span { display: inline-block; font-size: 14px; letter-spacing: .7em; animation: belt 16s linear infinite; }
  .belt.rev span { animation-direction: reverse; }
  .belt.cy { color: var(--cy); } .belt.pk { color: var(--pk); }
  @keyframes belt { to { transform: translateX(-50%); } }

  /* next-level chevrons */
  .next-lvl { display: flex; flex-direction: column; align-items: center; gap: 2px; margin: 44px auto 0; background: none; border: 0; cursor: pointer; color: var(--text); font-family: var(--px); font-size: 10px; }
  .next-lvl .chevs { display: flex; flex-direction: column; align-items: center; height: 40px; margin-top: 8px; }
  .next-lvl .chevs i { display: block; width: 16px; height: 16px; border-right: 5px solid var(--hl); border-bottom: 5px solid var(--hl); transform: rotate(45deg); margin-top: -8px; opacity: 0; animation: chev 1.4s ease-in-out infinite; }
  .next-lvl .chevs i:nth-child(2) { animation-delay: .2s; } .next-lvl .chevs i:nth-child(3) { animation-delay: .4s; }
  @keyframes chev { 0% { opacity: 0; translate: 0 -8px; } 50% { opacity: 1; } 100% { opacity: 0; translate: 0 10px; } }
  .hero .next-lvl { position: absolute; bottom: 90px; left: 50%; translate: -50% 0; margin: 0; }

  /* ── SKILLS ── */
  .chips { display: flex; flex-wrap: wrap; gap: 12px; }
  .chip { font-weight: 700; font-size: 13px; padding: 9px 15px; border: 3px solid var(--line); border-radius: 999px; background: var(--card); color: var(--text); box-shadow: 3px 3px 0 var(--shadow); transition: transform .15s, background-color .15s, color .15s; cursor: default; }
  .chip:hover { transform: translateY(-4px) rotate(-2deg); color: var(--ink); }
  .chip:nth-child(4n+1):hover { background: var(--f1); } .chip:nth-child(4n+2):hover { background: var(--f2); }
  .chip:nth-child(4n+3):hover { background: var(--f3); } .chip:nth-child(4n):hover { background: var(--f4); }

  /* ── QUESTS ── */
  .quests { display: flex; flex-direction: column; gap: 22px; max-width: 880px; }
  .quest { padding: 24px 26px; }
  .q-head { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 12px; }
  .q-badge { font-family: var(--px); font-size: 9px; padding: 6px 9px; border: 3px solid var(--line); border-radius: 6px; background: var(--card); color: var(--text); }
  .q-badge.active { background: var(--f4); color: var(--ink); animation: badgePulse 1.6s ease-in-out infinite; }
  @keyframes badgePulse { 50% { transform: scale(1.06); } }
  .q-period { font-size: 12px; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; color: var(--cy); }
  .q-role { font-family: var(--px); font-size: 14px; line-height: 1.6; margin-bottom: 4px; }
  .q-org { font-size: 13px; color: var(--muted); margin-bottom: 14px; }
  .bul { list-style: none; display: flex; flex-direction: column; gap: 9px; }
  .bul li { position: relative; padding-left: 24px; font-size: 14px; color: var(--soft); }
  .bul li::before { content: '▶'; position: absolute; left: 0; top: 2px; font-size: 10px; color: var(--hl); animation: bulMove 1.2s ease-in-out infinite; }
  @keyframes bulMove { 50% { transform: translateX(4px); } }

  /* ── PROJECTS ── */
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 22px; }
  .loot { padding: 24px; display: flex; flex-direction: column; gap: 12px; }
  .ico { width: 54px; height: 54px; display: flex; align-items: center; justify-content: center; font-size: 26px; border: 3px solid var(--line); border-radius: 10px; box-shadow: 3px 3px 0 var(--shadow); transition: transform .3s; }
  .loot:nth-child(4n+1) .ico { background: var(--f1); } .loot:nth-child(4n+2) .ico { background: var(--f2); }
  .loot:nth-child(4n+3) .ico { background: var(--f3); } .loot:nth-child(4n) .ico { background: var(--f4); }
  .loot:hover .ico { transform: rotate(-10deg) scale(1.12); }
  .loot h3 { font-size: 15px; line-height: 1.45; }
  .loot p { font-size: 13px; color: var(--soft); flex: 1; }
  .tags { display: flex; flex-wrap: wrap; gap: 7px; }
  .tag { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .4px; padding: 3px 9px; border: 2px solid var(--line); border-radius: 6px; color: var(--cy); background: var(--band); }

  /* ── EDUCATION ── */
  .edu { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; max-width: 880px; }
  .edu .card { padding: 26px 24px; }
  .edu h3 { font-size: 15px; line-height: 1.45; margin-bottom: 6px; }
  .school { font-size: 13px; font-weight: 700; color: var(--cy); }
  .period { font-size: 12px; color: var(--muted); margin: 4px 0 14px; }
  .score-badge { display: inline-block; font-family: var(--px); font-size: 10px; padding: 8px 11px; background: var(--f3); color: var(--ink); border: 3px solid var(--line); border-radius: 8px; box-shadow: 3px 3px 0 var(--shadow); }

  /* ── TROPHIES ── */
  .trophies { display: flex; flex-direction: column; gap: 18px; max-width: 880px; }
  .ach { display: flex; gap: 16px; align-items: flex-start; padding: 20px 22px; }
  .ach .ico { flex-shrink: 0; width: 50px; height: 50px; background: var(--f1); }
  .ach p { font-size: 14px; color: var(--soft); }
  .ach strong { color: var(--text); }

  /* characters */
  .char { position: absolute; z-index: 4; background: none; border: 0; cursor: pointer; }
  .char svg { width: 100%; height: auto; overflow: visible; display: block; }
  .char .bubble { bottom: calc(100% + 4px); }
  .owl-c { right: 4%; top: 64px; width: 112px; animation: bob 4s ease-in-out infinite; }
  .cat-c { right: 5%; top: 60px; width: 124px; animation: bob 3.6s ease-in-out infinite reverse; }
  .owl .wing { transform-box: fill-box; }
  .owl .wing.l { transform-origin: 100% 0; animation: flapL 1.8s ease-in-out infinite; }
  .owl .wing.r { transform-origin: 0 0; animation: flapR 1.8s ease-in-out infinite; }
  @keyframes flapL { 50% { transform: rotate(14deg); } }
  @keyframes flapR { 50% { transform: rotate(-14deg); } }
  .owl .head { transform-box: fill-box; transform-origin: 50% 100%; animation: tilt 5s ease-in-out infinite; }
  @keyframes tilt { 0%, 100% { transform: rotate(0); } 30% { transform: rotate(-6deg); } 65% { transform: rotate(6deg); } }
  .cat .tail { transform-box: fill-box; transform-origin: 0 100%; animation: wag 1.1s ease-in-out infinite alternate; }
  @keyframes wag { from { transform: rotate(-14deg); } to { transform: rotate(16deg); } }

  /* footer */
  .foot { position: relative; z-index: 1; text-align: center; padding: 56px 24px calc(var(--track-h) + 50px); border-top: 3px solid var(--line); background: var(--band); }
  .foot h2 { font-family: var(--px); font-size: 15px; line-height: 1.6; margin-bottom: 8px; }
  .foot p { font-size: 12px; color: var(--muted); margin-bottom: 24px; }
  .foot .row { display: flex; justify-content: center; gap: 14px; flex-wrap: wrap; }

  /* modals */
  .overlay { display: none; position: fixed; inset: 0; z-index: 500; align-items: center; justify-content: center; padding: 20px; background: rgba(2,3,16,.66); -webkit-backdrop-filter: blur(5px); backdrop-filter: blur(5px); }
  .overlay.open { display: flex; }
  .modal { position: relative; width: 100%; max-width: 440px; max-height: 88vh; overflow: auto; padding: 32px 28px; animation: fadeUp .22s ease; }
  .modal:hover { transform: none; box-shadow: 5px 5px 0 var(--shadow); }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
  .x { position: absolute; top: 12px; right: 14px; background: none; border: 0; color: var(--muted); font-size: 20px; cursor: pointer; }
  .x:hover { color: var(--text); }
  .m-title { font-family: var(--px); font-size: 14px; margin-bottom: 8px; line-height: 1.5; }
  .m-sub { font-size: 13px; color: var(--muted); margin-bottom: 22px; }
  .modal-items { display: flex; flex-direction: column; gap: 12px; }
  .modal-item { display: flex; align-items: center; gap: 14px; padding: 13px 15px; text-decoration: none; color: var(--text); font-size: 14px; font-weight: 600; background: var(--band); border: 3px solid var(--line); border-radius: 10px; transition: transform .15s, background-color .15s; }
  .modal-item:hover { transform: translateX(5px); background: var(--f2); color: var(--ink); }
  .tlist { display: flex; flex-direction: column; gap: 12px; }
  .t-item { display: flex; gap: 14px; align-items: center; padding: 12px 14px; border: 3px solid var(--line); border-radius: 10px; background: var(--band); opacity: .6; }
  .t-item.got { opacity: 1; background: var(--f1); color: var(--ink); }
  .t-item .ti { font-size: 24px; filter: grayscale(1); } .t-item.got .ti { filter: none; }
  .t-item b { display: block; font-family: var(--px); font-size: 10px; line-height: 1.5; }
  .t-item span { font-size: 12px; }
  .t-item em { margin-left: auto; font-style: normal; font-family: var(--px); font-size: 9px; white-space: nowrap; }

  /* reveal */
  .js .rv { opacity: 0; transform: translateY(26px) scale(.96); transition: opacity .5s ease var(--d, 0ms), transform .6s cubic-bezier(.34,1.56,.64,1) var(--d, 0ms); }
  .js .rv.in { opacity: 1; transform: none; }

  /* responsive */
  @media (max-width: 899px) { .minimap { display: none; } }
  @media (max-height: 620px) { .dpad { display: none; } }
  @media (max-width: 1000px) { .owl-c, .cat-c { width: 84px; } }
  @media (max-width: 768px) {
    section { padding: 80px 20px 70px; }
    .hero { padding: 96px 20px 130px; }
    .hero-inner { gap: 30px; justify-content: center; text-align: center; }
    .stats, .hero-cta { margin-left: auto; margin-right: auto; justify-content: center; }
    .tagline { margin-left: auto; margin-right: auto; }
    .edu { grid-template-columns: 1fr; }
    .hud { padding: 0 12px; gap: 10px; }
    .brand span, .stat-pill.star { display: none; }
    .hud-right { gap: 6px; }
    .keys-hint { display: none; }
    .hero .next-lvl { bottom: 84px; }
    .dpad { grid-template-columns: 32px; grid-template-areas: "up" "jump" "down"; right: 8px; opacity: .88; }
    .dpad button { width: 32px; height: 32px; }
    .dpad [data-dir="left"], .dpad [data-dir="right"] { display: none; }
  }
  @media (max-width: 480px) { .hero-card { width: 230px; margin: 40px; } .stat-num { font-size: 13px; } }

  @media (prefers-reduced-motion: reduce) {
    #tpl-gaming { scroll-behavior: auto; }
    #tpl-gaming *, #tpl-gaming *::before, #tpl-gaming *::after { animation: none !important; transition: none !important; }
    .js .rv { opacity: 1; transform: none; }
  }

        #tpl-gaming {
          min-height: 100vh;
          position: relative;
          background: var(--bg);
          color: var(--text);
          font-family: var(--body, system-ui, sans-serif);
        }
        #tpl-gaming .hud {
          position: sticky;
          top: 0;
          z-index: 80;
          background: var(--hud-bg, rgba(20, 24, 58, 0.95));
          border-bottom: 3px solid var(--hud-border, #47dcff);
          padding: 12px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-family: var(--px, monospace);
        }
        #tpl-gaming .game-brand {
          font-size: 1.1rem;
          color: #ffd23f;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
        }
        #tpl-gaming .hud-stats {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        #tpl-gaming .hud-pill {
          background: rgba(255, 255, 255, 0.08);
          border: 2px solid #47dcff;
          padding: 6px 14px;
          border-radius: 6px;
          font-size: 0.8rem;
          color: #fff;
        }
        #tpl-gaming .hud-pill b {
          color: #ffd23f;
          margin-left: 6px;
        }
        #tpl-gaming .walker-track {
          position: fixed;
          bottom: 20px;
          right: 20px;
          z-index: 99;
          cursor: pointer;
        }
        #tpl-gaming .robot-walker {
          width: 60px;
          height: 60px;
          background: #ffd23f;
          border: 3px solid #14183a;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          box-shadow: 0 8px 0 #14183a;
          transition: transform 0.2s;
        }
        #tpl-gaming .robot-walker.jumping {
          transform: translateY(-30px);
        }
        #tpl-gaming .gaming-hero {
          padding: 80px 24px;
          max-width: 1100px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 320px 1fr;
          gap: 60px;
          align-items: center;
        }
        @media (max-width: 860px) {
          #tpl-gaming .gaming-hero {
            grid-template-columns: 1fr;
            text-align: center;
          }
        }
        #tpl-gaming .p1-card {
          background: var(--card, #1a2044);
          border: 4px solid #ffd23f;
          box-shadow: 8px 8px 0 #14183a;
          padding: 24px;
          border-radius: 8px;
          text-align: center;
        }
        #tpl-gaming .p1-tag {
          font-family: var(--px, monospace);
          font-size: 0.8rem;
          color: #ffd23f;
          margin-bottom: 12px;
        }
        #tpl-gaming .p1-img {
          width: 200px;
          height: 200px;
          margin: 0 auto;
          border: 3px solid #47dcff;
          border-radius: 8px;
          overflow: hidden;
          background: #14183a;
        }
        #tpl-gaming .p1-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
        }
        #tpl-gaming .game-title {
          font-family: var(--px, monospace);
          font-size: 2.2rem;
          color: #fff;
          margin-bottom: 20px;
          line-height: 1.4;
        }
        #tpl-gaming .game-title span {
          color: #47dcff;
        }
        #tpl-gaming .game-desc {
          font-size: 1.05rem;
          line-height: 1.7;
          color: var(--muted, #a0aec0);
          margin-bottom: 30px;
        }
        #tpl-gaming .pixel-btn {
          font-family: var(--px, monospace);
          font-size: 0.85rem;
          background: #ffd23f;
          color: #14183a;
          border: 3px solid #14183a;
          padding: 14px 28px;
          border-radius: 4px;
          box-shadow: 4px 4px 0 #14183a;
          cursor: pointer;
          font-weight: 700;
          transition: transform 0.1s, box-shadow 0.1s;
        }
        #tpl-gaming .pixel-btn:hover {
          transform: translate(-2px, -2px);
          box-shadow: 6px 6px 0 #14183a;
        }
        #tpl-gaming .pixel-btn:active {
          transform: translate(2px, 2px);
          box-shadow: 2px 2px 0 #14183a;
        }
        #tpl-gaming .gaming-section {
          padding: 70px 24px;
          max-width: 1100px;
          margin: 0 auto;
        }
        #tpl-gaming .level-header {
          font-family: var(--px, monospace);
          font-size: 1.4rem;
          color: #ffd23f;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        #tpl-gaming .game-card {
          background: var(--card, #1a2044);
          border: 3px solid var(--border, #2e386b);
          box-shadow: 6px 6px 0 #14183a;
          padding: 24px;
          border-radius: 6px;
          margin-bottom: 20px;
        }
        #tpl-gaming .game-card:hover {
          border-color: #47dcff;
        }
        #tpl-gaming .skill-gem {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #14183a;
          border: 2px solid #47dcff;
          color: #fff;
          font-family: var(--px, monospace);
          font-size: 0.75rem;
          padding: 8px 14px;
          border-radius: 4px;
          margin: 6px;
          cursor: pointer;
          transition: transform 0.1s;
        }
        #tpl-gaming .skill-gem:hover {
          transform: scale(1.08);
          border-color: #ffd23f;
        }
      `}</style>

      {/* RETRO HUD */}
      <header className="hud">
        <a href="#home" className="game-brand">
          👾 {firstName}
        </a>
        <div className="hud-stats">
          <span className="hud-pill">
            LVL <b>1</b>
          </span>
          <span className="hud-pill" onClick={collectGem} style={{ cursor: 'pointer' }} title="Click to collect!">
            💎 <b>{gems}</b>
          </span>
          <span className="hud-pill">
            SCORE <b>{score}</b>
          </span>
          <button
            onClick={() => setTrophyOpen(true)}
            style={{
              background: '#ffd23f',
              border: '2px solid #14183a',
              borderRadius: 4,
              padding: '4px 10px',
              fontFamily: 'monospace',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            🏆
          </button>
          <button
            onClick={toggleTheme}
            style={{
              background: 'none',
              border: '2px solid #47dcff',
              borderRadius: 4,
              padding: '4px 8px',
              color: '#fff',
              cursor: 'pointer',
            }}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {/* ROBOT HOPPER COMPANION */}
      <div className="walker-track" onClick={handleJump} title="Click robot to JUMP!">
        <div className={`robot-walker ${isJumping ? 'jumping' : ''}`}>🤖</div>
      </div>

      {/* HERO SECTION */}
      <div className="gaming-hero" id="home">
        <div>
          <div className="p1-card">
            <div className="p1-tag">PLAYER 1: ACTIVE</div>
            <div className="p1-img">
              {resolvedPhotoUrl && !photoError ? (
                <img src={resolvedPhotoUrl} alt={fullName} onError={() => setPhotoError(true)} />
              ) : (
                <div
                  style={{
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 48,
                    fontWeight: 800,
                    color: '#ffd23f',
                  }}
                >
                  {initials}
                </div>
              )}
            </div>
          </div>
        </div>

        <div>
          <div style={{ color: '#ff6fae', fontFamily: 'monospace', fontWeight: 700, marginBottom: 12 }}>
            ▶ LEVEL 1: INTRO
          </div>
          <h1 className="game-title">
            I AM <span>{fullName.toUpperCase()}</span>
          </h1>
          <p className="game-desc">
            {personalInfo?.tagline ||
              about?.bio ||
              about?.professionalSummary ||
              'Software adventurer conquering codebases, leveling up architectures, and building pixel-perfect worlds.'}
          </p>
          <div style={{ display: 'flex', gap: 16 }}>
            <button onClick={() => setContactOpen(true)} className="pixel-btn">
              START QUEST
            </button>
            {resumeHref && (
              <a
                href={resumeHref}
                target="_blank"
                rel="noreferrer"
                className="pixel-btn"
                style={{ background: '#47dcff', textDecoration: 'none' }}
              >
                VIEW RESUME ↗
              </a>
            )}
          </div>
        </div>
      </div>

      {/* SKILLS AS POWERUPS */}
      {allSkills.length > 0 && (
        <section id="skills" className="gaming-section">
          <div className="level-header">⚔️ INVENTORY &amp; SKILLS</div>
          <div>
            {allSkills.map((s, idx) => (
              <span key={idx} className="skill-gem" onClick={collectGem}>
                💎 {s}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* EXPERIENCE AS BOSS BATTLES */}
      {experience.length > 0 && (
        <section id="experience" className="gaming-section">
          <div className="level-header">🛡️ CAMPAIGN LOG</div>
          <div>
            {experience.map((exp, idx) => {
              const sDate = exp.startDate
                ? new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                : '';
              const eDate = exp.currentRole
                ? 'Ongoing'
                : exp.endDate
                ? new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                : '';
              return (
                <div key={idx} className="game-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap' }}>
                    <div style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '1.1rem', color: '#47dcff' }}>
                      {exp.role} @ {exp.company}
                    </div>
                    <div style={{ color: '#ffd23f', fontFamily: 'monospace', fontSize: 13 }}>
                      {sDate} – {eDate}
                    </div>
                  </div>
                  {exp.description && (
                    <p style={{ color: 'var(--text)', lineHeight: 1.6, margin: 0, whiteSpace: 'pre-line' }}>
                      {exp.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* PROJECTS AS QUEST OBJECTIVES */}
      {projects.length > 0 && (
        <section id="projects" className="gaming-section">
          <div className="level-header">🎯 QUESTS COMPLETED</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
            {projects.map((proj, idx) => (
              <div key={idx} className="game-card">
                <h3 style={{ fontFamily: 'monospace', fontSize: '1.15rem', color: '#ffd23f', marginBottom: 10 }}>
                  {proj.name}
                </h3>
                <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>
                  {proj.description}
                </p>
                {proj.technologies && proj.technologies.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                    {proj.technologies.map((t, tidx) => (
                      <span
                        key={tidx}
                        style={{
                          background: 'rgba(71, 220, 255, 0.15)',
                          color: '#47dcff',
                          padding: '3px 8px',
                          borderRadius: 4,
                          fontSize: 12,
                          fontFamily: 'monospace',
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
                      style={{ color: '#ffd23f', fontFamily: 'monospace', fontWeight: 800, fontSize: 12 }}
                    >
                      [PLAY DEMO]
                    </a>
                  )}
                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: '#47dcff', fontFamily: 'monospace', fontWeight: 800, fontSize: 12 }}
                    >
                      [REPO]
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
        <section id="education" className="gaming-section">
          <div className="level-header">📜 GUILD TRAINING</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            {education.map((edu, idx) => (
              <div key={idx} className="game-card">
                <div style={{ fontFamily: 'monospace', fontWeight: 800, color: '#47dcff', fontSize: '1rem' }}>
                  {edu.degree} {edu.branch ? `(${edu.branch})` : ''}
                </div>
                <div style={{ color: '#ffd23f', margin: '6px 0', fontSize: 14, fontWeight: 700 }}>
                  {edu.institution}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'monospace' }}>
                  {edu.startYear} – {edu.endYear || 'Present'} {edu.cgpa ? `| Score: ${edu.cgpa}` : ''}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer style={{ borderTop: '3px solid #47dcff', padding: '40px 24px', textAlign: 'center' }}>
        <p style={{ margin: 0, fontFamily: 'monospace', color: '#ffd23f', fontSize: 13 }}>
          © {new Date().getFullYear()} {fullName.toUpperCase()} — GAME SAVED.
        </p>
      </footer>

      {/* TROPHIES MODAL */}
      {trophyOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: 20,
          }}
          onClick={() => setTrophyOpen(false)}
        >
          <div
            style={{
              background: '#1a2044',
              border: '4px solid #ffd23f',
              borderRadius: 8,
              maxWidth: 440,
              width: '100%',
              padding: 28,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <div style={{ fontFamily: 'monospace', color: '#ffd23f', fontWeight: 800, fontSize: '1.2rem' }}>
                🏆 TROPHIES
              </div>
              <button
                onClick={() => setTrophyOpen(false)}
                style={{ background: 'none', border: 'none', color: '#fff', fontSize: 18, cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {achievements.length > 0 ? (
                achievements.map((a, idx) => (
                  <div key={idx} style={{ background: '#14183a', border: '2px solid #47dcff', padding: 12, borderRadius: 6 }}>
                    <div style={{ color: '#ffd23f', fontWeight: 700, fontSize: 14 }}>{a.title}</div>
                    {a.description && <div style={{ color: '#fff', fontSize: 12, marginTop: 4 }}>{a.description}</div>}
                  </div>
                ))
              ) : (
                <div style={{ color: '#a0aec0', fontFamily: 'monospace', fontSize: 13 }}>
                  No trophies unlocked yet. Keep questing!
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CONTACT MODAL */}
      {contactOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.8)',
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
              background: '#1a2044',
              border: '4px solid #47dcff',
              borderRadius: 8,
              maxWidth: 440,
              width: '100%',
              padding: 28,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <div style={{ fontFamily: 'monospace', color: '#47dcff', fontWeight: 800, fontSize: '1.2rem' }}>
                📡 TRANSMISSION
              </div>
              <button
                onClick={() => setContactOpen(false)}
                style={{ background: 'none', border: 'none', color: '#fff', fontSize: 18, cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontFamily: 'monospace', fontSize: 14 }}>
              {personalInfo?.email && (
                <a href={`mailto:${personalInfo.email}`} style={{ color: '#ffd23f' }}>
                  ✉️ {personalInfo.email}
                </a>
              )}
              {personalInfo?.phone && (
                <a href={`tel:${personalInfo.phone}`} style={{ color: '#fff' }}>
                  📞 {personalInfo.phone}
                </a>
              )}
              {socialLinks?.linkedin && (
                <a href={socialLinks.linkedin} target="_blank" rel="noreferrer" style={{ color: '#47dcff' }}>
                  🔗 LINKEDIN
                </a>
              )}
              {socialLinks?.github && (
                <a href={socialLinks.github} target="_blank" rel="noreferrer" style={{ color: '#fff' }}>
                  💻 GITHUB
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GamingTemplate;

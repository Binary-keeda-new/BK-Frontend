'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { resolveImageUrl } from '@/shared/utils/imageUrl';
import { UserProfile } from '../../types';
import { getResumeDownloadHref } from '../../utils/resume';

interface GirliesTemplateProps {
  profile: UserProfile;
}

export function GirliesTemplate({ profile }: GirliesTemplateProps) {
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

  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [contactOpen, setContactOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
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
    showToast(next === 'dark' ? 'night mode, bestie 🌙' : 'sunshine mode ☀️');
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2400);
  };

  const fullName = personalInfo?.fullName || profile.username || 'Girl Boss';
  const nameParts = fullName.split(' ');
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(' ');
  const initials = (firstName[0] || 'G') + (lastName[0] || '');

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
    <div id="tpl-girlies" data-theme={theme}>
      <style>{`

  #tpl-girlies *, #tpl-girlies *::before, #tpl-girlies *::after { box-sizing: border-box; margin: 0; padding: 0; }
  #tpl-girlies { --head: 'Fredoka', 'Trebuchet MS', sans-serif; --body: 'DM Sans', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif; --hand: 'Caveat', 'Comic Sans MS', cursive; }

  html[data-theme="light"] {
    color-scheme: light;
    --bg1: #ffe3f1; --bg2: #efe3ff; --bg3: #e0f4ff;
    --card: #ffffff; --card2: #fff6fb; --text: #3a2147; --soft: #6b5278; --muted: #8e7a9a; --line: #3a2147;
    --pink: #ff7ab8; --hot: #e4318a; --lav: #b79cff; --sky: #7fd4ff; --butter: #ffe27a; --mint: #8ef0c8;
    --chip-ink: #3a2147; --blob: .55; --nav: rgba(255,255,255,.78);
  }
  html[data-theme="dark"] {
    color-scheme: dark;
    --bg1: #1d1030; --bg2: #2a1346; --bg3: #14183a;
    --card: #2b1a46; --card2: #35205a; --text: #fff0fa; --soft: #dac3ea; --muted: #a98fc0; --line: #ff9fd2;
    --pink: #ff7ab8; --hot: #ff8fcb; --lav: #b79cff; --sky: #7fd4ff; --butter: #ffe27a; --mint: #8ef0c8;
    --chip-ink: #2a1346; --blob: .32; --nav: rgba(35,18,60,.8);
  }

  #tpl-girlies { scroll-behavior: smooth; scroll-padding-top: 90px; }
  #tpl-girlies { font-family: var(--body); color: var(--text); line-height: 1.6; overflow-x: hidden; min-height: 100vh;
    background: linear-gradient(160deg, var(--bg1), var(--bg2) 50%, var(--bg3)); background-attachment: fixed; transition: color .3s; }
  .blobs { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
  .blob { position: absolute; border-radius: 50%; filter: blur(60px); opacity: var(--blob); animation: drift 16s ease-in-out infinite alternate; }
  .b1 { width: 380px; height: 380px; background: var(--pink); top: -80px; left: -80px; }
  .b2 { width: 420px; height: 420px; background: var(--lav); top: 35%; right: -140px; animation-delay: -5s; }
  .b3 { width: 340px; height: 340px; background: var(--sky); bottom: -100px; left: 25%; animation-delay: -9s; }
  @keyframes drift { to { transform: translate(60px, 40px) scale(1.12); } }
  .sparkles { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
  .sp { position: absolute; color: var(--butter); animation: twinkle var(--t, 3s) ease-in-out infinite; animation-delay: var(--dl, 0s); text-shadow: 0 0 10px currentColor; }
  @keyframes twinkle { 0%, 100% { opacity: .15; transform: scale(.6) rotate(0); } 50% { opacity: 1; transform: scale(1.1) rotate(25deg); } }
  main, footer { position: relative; z-index: 1; }

  /* nav */
  .nav { position: fixed; top: 14px; left: 50%; transform: translateX(-50%); z-index: 100; display: flex; align-items: center; gap: 6px;
    padding: 8px 10px; max-width: calc(100vw - 20px); background: var(--nav); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px);
    border: 2px solid var(--line); border-radius: 999px; box-shadow: 0 5px 0 var(--line); }
  .logo { font-family: var(--head); font-weight: 700; font-size: 17px; padding: 4px 12px; color: var(--text); text-decoration: none; white-space: nowrap; }
  .logo b { color: var(--hot); }
  .links { display: flex; gap: 2px; overflow-x: auto; scrollbar-width: none; }
  .links::-webkit-scrollbar { display: none; }
  .links a { font-family: var(--head); font-weight: 500; font-size: 14px; padding: 6px 13px; border-radius: 999px; color: var(--soft); text-decoration: none; white-space: nowrap; transition: background .2s, color .2s, transform .2s; }
  .links a:hover { background: var(--card2); color: var(--text); transform: translateY(-2px) rotate(-2deg); }
  .links a.on { background: var(--pink); color: #3a2147; }
  .round { width: 38px; height: 38px; flex-shrink: 0; display: grid; place-items: center; font-size: 17px; cursor: pointer; background: var(--butter); color: #3a2147; border: 2px solid var(--line); border-radius: 50%; transition: transform .2s; }
  .round:hover { transform: rotate(20deg) scale(1.1); }
  .round:focus-visible, .btn:focus-visible, .links a:focus-visible, .sticker:focus-visible, .heart:focus-visible, .mi:focus-visible { outline: 3px solid var(--sky); outline-offset: 2px; }

  /* shared */
  .wrap { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
  section { padding: 90px 0; position: relative; }
  .kicker { font-family: var(--hand); font-size: 26px; color: var(--hot); display: block; transform: rotate(-3deg); margin-bottom: 2px; }
  h2.title { font-family: var(--head); font-weight: 700; font-size: clamp(32px, 5.5vw, 52px); line-height: 1.1; margin-bottom: 38px; }
  h2.title span { background: linear-gradient(transparent 60%, var(--butter) 60%); padding: 0 4px; color: var(--text); }
  html[data-theme="dark"] h2.title span { background: linear-gradient(transparent 60%, rgba(255,143,203,.5) 60%); }
  .card { background: var(--card); border: 2px solid var(--line); border-radius: 26px; box-shadow: 6px 6px 0 var(--line); transition: transform .25s cubic-bezier(.34,1.56,.64,1), box-shadow .25s; }
  .card:hover { transform: translate(-2px, -4px) rotate(-.6deg); box-shadow: 9px 10px 0 var(--line); }
  .btn { font-family: var(--head); font-weight: 600; font-size: 16px; padding: 12px 24px; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 8px;
    background: var(--pink); color: #3a2147; border: 2px solid var(--line); border-radius: 999px; box-shadow: 0 5px 0 var(--line); transition: transform .12s, box-shadow .12s; }
  .btn:hover { transform: translateY(-3px); box-shadow: 0 8px 0 var(--line); }
  .btn:active { transform: translateY(4px); box-shadow: 0 1px 0 var(--line); }
  .btn.alt { background: var(--card); color: var(--text); }

  /* marquee */
  .ticker { overflow: hidden; white-space: nowrap; background: var(--pink); border-block: 2px solid var(--line); color: #3a2147; font-family: var(--head); font-weight: 600; font-size: 18px; padding: 9px 0; transform: rotate(-1.2deg); margin: 10px -10px; position: relative; z-index: 2; }
  .ticker.rev { background: var(--lav); transform: rotate(1.2deg); }
  .ticker span { display: inline-block; animation: tick 28s linear infinite; }
  .ticker.rev span { animation-direction: reverse; }
  @keyframes tick { to { transform: translateX(-50%); } }

  /* hero */
  .hero { min-height: 100vh; display: flex; align-items: center; padding: 120px 0 70px; }
  .hero .wrap { display: flex; align-items: center; gap: 60px; flex-wrap: wrap; justify-content: center; }
  .polaroid { position: relative; flex-shrink: 0; width: 300px; padding: 14px 14px 56px; background: #fff; border: 2px solid var(--line); border-radius: 12px; box-shadow: 8px 8px 0 var(--line); transform: rotate(-4deg); animation: sway 6s ease-in-out infinite; }
  @keyframes sway { 50% { transform: rotate(2deg) translateY(-8px); } }
  .polaroid img { width: 100%; aspect-ratio: 1; object-fit: cover; display: block; border-radius: 6px; border: 2px solid #3a2147; }
  .polaroid .cap { position: absolute; left: 0; right: 0; bottom: 12px; text-align: center; font-family: var(--hand); font-size: 28px; color: #3a2147; }
  .tape { position: absolute; top: -16px; left: 50%; width: 110px; height: 32px; margin-left: -55px; transform: rotate(3deg); background: repeating-linear-gradient(45deg, rgba(255,226,122,.9) 0 8px, rgba(255,255,255,.55) 8px 16px); border: 1.5px dashed rgba(58,33,71,.35); }
  .sticker { position: absolute; display: grid; place-items: center; background: none; border: 0; cursor: pointer; font-size: 38px; filter: drop-shadow(2px 3px 0 rgba(58,33,71,.5)); animation: floaty 3.4s ease-in-out infinite; }
  .sticker:hover { scale: 1.25; }
  @keyframes floaty { 50% { transform: translateY(-12px) rotate(10deg); } }
  .s1 { top: -26px; right: -26px; } .s2 { bottom: 40px; left: -34px; animation-delay: -1.2s; font-size: 32px; } .s3 { bottom: -22px; right: -14px; animation-delay: -2.1s; font-size: 34px; }
  .badge { position: absolute; top: 18px; left: -30px; transform: rotate(-10deg); font-family: var(--head); font-weight: 700; font-size: 13px; padding: 5px 12px; background: var(--mint); color: #3a2147; border: 2px solid #3a2147; border-radius: 999px; z-index: 2; box-shadow: 2px 2px 0 #3a2147; }

  .hero-text { flex: 1; min-width: 290px; max-width: 560px; }
  .hi { font-family: var(--hand); font-size: 30px; color: var(--hot); transform: rotate(-2deg); display: inline-block; }
  .hi .wave { display: inline-block; transform-origin: 70% 70%; animation: wave 1.8s ease-in-out infinite; }
  @keyframes wave { 0%, 60%, 100% { transform: rotate(0); } 10%, 30% { transform: rotate(16deg); } 20%, 40% { transform: rotate(-10deg); } 50% { transform: rotate(8deg); } }
  .name { font-family: var(--head); font-weight: 700; font-size: clamp(46px, 9vw, 86px); line-height: 1; margin: 4px 0 16px; }
  .name em { font-style: normal; background: linear-gradient(90deg, var(--hot), var(--lav), var(--sky)); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .tag { font-size: 17px; color: var(--soft); margin-bottom: 20px; }
  .roles { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 26px; }
  .role { font-family: var(--head); font-weight: 600; font-size: 14px; padding: 5px 14px; border: 2px solid var(--line); border-radius: 999px; color: #3a2147; }
  .role:nth-child(1) { background: var(--butter); } .role:nth-child(2) { background: var(--sky); } .role:nth-child(3) { background: var(--pink); }
  .vibes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 28px; }
  .vibe { padding: 14px 8px; text-align: center; border-radius: 20px; box-shadow: 4px 4px 0 var(--line); }
  .vibe:nth-child(1) { transform: rotate(-2deg); } .vibe:nth-child(3) { transform: rotate(2deg); }
  .vibe b { display: block; font-family: var(--head); font-size: 26px; color: var(--hot); line-height: 1.1; }
  .vibe span { font-size: 11px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; color: var(--muted); }
  .cta { display: flex; gap: 14px; flex-wrap: wrap; }

  /* skills */
  .pills { display: flex; flex-wrap: wrap; gap: 12px; }
  .pill { font-family: var(--head); font-weight: 500; font-size: 15px; padding: 8px 18px; color: #3a2147; border: 2px solid var(--line); border-radius: 999px; box-shadow: 3px 3px 0 var(--line); cursor: default; transition: transform .2s cubic-bezier(.34,1.56,.64,1); }
  .pill:nth-child(5n+1) { background: var(--pink); } .pill:nth-child(5n+2) { background: var(--butter); } .pill:nth-child(5n+3) { background: var(--sky); }
  .pill:nth-child(5n+4) { background: var(--mint); } .pill:nth-child(5n) { background: var(--lav); }
  .pill:nth-child(odd) { transform: rotate(-1.5deg); } .pill:nth-child(even) { transform: rotate(1.5deg); }
  .pill:hover { transform: translateY(-6px) rotate(-4deg) scale(1.08); }

  /* experience as chat */
  .chat { max-width: 820px; display: flex; flex-direction: column; gap: 26px; }
  .msg { display: flex; flex-direction: column; gap: 6px; max-width: 92%; }
  .msg:nth-child(even) { align-self: flex-end; align-items: flex-end; }
  .who { font-family: var(--hand); font-size: 22px; color: var(--hot); }
  .bubble { padding: 20px 24px; position: relative; }
  .msg:nth-child(odd) .bubble { border-bottom-left-radius: 6px; }
  .msg:nth-child(even) .bubble { border-bottom-right-radius: 6px; background: var(--card2); }
  .when { display: inline-block; font-size: 12px; font-weight: 700; padding: 3px 12px; border-radius: 999px; background: var(--lav); color: #3a2147; margin-bottom: 8px; }
  .when.now { background: var(--mint); }
  .bubble h3 { font-family: var(--head); font-size: 21px; line-height: 1.25; }
  .org { font-size: 14px; color: var(--muted); margin-bottom: 10px; }
  .bubble ul { list-style: none; display: flex; flex-direction: column; gap: 7px; }
  .bubble li { position: relative; padding-left: 26px; font-size: 14.5px; color: var(--soft); }
  .bubble li::before { content: '✦'; position: absolute; left: 0; color: var(--hot); animation: twinkle 2.5s ease-in-out infinite; }
  .typing { display: inline-flex; gap: 4px; padding: 8px 14px; background: var(--card); border: 2px solid var(--line); border-radius: 999px; align-self: flex-start; }
  .typing i { width: 8px; height: 8px; border-radius: 50%; background: var(--hot); animation: dot 1.2s infinite; }
  .typing i:nth-child(2) { animation-delay: .2s; } .typing i:nth-child(3) { animation-delay: .4s; }
  @keyframes dot { 30% { transform: translateY(-6px); } }

  /* projects */
  .boards { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 26px; }
  .board { padding: 26px 24px; display: flex; flex-direction: column; gap: 10px; position: relative; }
  .board:nth-child(odd) { transform: rotate(-1deg); } .board:nth-child(even) { transform: rotate(1deg); }
  .board:hover { transform: translate(-2px, -6px) rotate(0); }
  .emo { width: 60px; height: 60px; display: grid; place-items: center; font-size: 30px; border: 2px solid var(--line); border-radius: 20px; box-shadow: 3px 3px 0 var(--line); }
  .board:nth-child(4n+1) .emo { background: var(--pink); } .board:nth-child(4n+2) .emo { background: var(--butter); }
  .board:nth-child(4n+3) .emo { background: var(--sky); } .board:nth-child(4n) .emo { background: var(--mint); }
  .board h3 { font-family: var(--head); font-size: 19px; line-height: 1.3; }
  .board p { font-size: 14px; color: var(--soft); flex: 1; }
  .hashes { display: flex; flex-wrap: wrap; gap: 6px 10px; font-family: var(--hand); font-size: 20px; color: var(--hot); }

  /* education */
  .edu { display: grid; grid-template-columns: 1fr 1fr; gap: 26px; max-width: 880px; }
  .edu .card { padding: 28px 26px; position: relative; }
  .edu .card:first-child { transform: rotate(-1deg); } .edu .card:last-child { transform: rotate(1deg); }
  .edu .card:hover { transform: translate(-2px, -5px) rotate(0); }
  .edu h3 { font-family: var(--head); font-size: 20px; line-height: 1.3; margin-bottom: 6px; }
  .school { font-weight: 700; color: var(--hot); font-size: 14px; }
  .per { font-size: 13px; color: var(--muted); margin: 3px 0 16px; }
  .gpa { display: inline-flex; align-items: center; gap: 8px; font-family: var(--head); font-weight: 600; padding: 7px 16px; background: var(--butter); color: #3a2147; border: 2px solid var(--line); border-radius: 999px; box-shadow: 3px 3px 0 var(--line); }

  /* wins */
  .wins { display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 24px; }
  .win { padding: 22px 24px; display: flex; gap: 16px; align-items: flex-start; cursor: pointer; }
  .win .ico { flex-shrink: 0; width: 54px; height: 54px; display: grid; place-items: center; font-size: 28px; border: 2px solid var(--line); border-radius: 50%; background: var(--butter); box-shadow: 3px 3px 0 var(--line); }
  .win:nth-child(2) .ico { background: var(--pink); } .win:nth-child(3) .ico { background: var(--sky); } .win:nth-child(4) .ico { background: var(--mint); }
  .win p { font-size: 14.5px; color: var(--soft); }
  .win strong { color: var(--text); }
  .win .tip { display: block; font-family: var(--hand); font-size: 18px; color: var(--hot); margin-top: 4px; opacity: .85; }

  /* footer */
  .foot { text-align: center; padding: 70px 24px 60px; }
  .foot h2 { font-family: var(--head); font-size: clamp(28px, 5vw, 44px); line-height: 1.15; margin-bottom: 8px; }
  .foot h2 span { color: var(--hot); }
  .foot p { color: var(--muted); font-size: 14px; margin-bottom: 26px; }
  .heart { background: none; border: 0; font-size: 22px; cursor: pointer; display: inline-block; animation: beat 1.3s ease-in-out infinite; }
  @keyframes beat { 0%, 100% { transform: scale(1); } 15% { transform: scale(1.3); } 30% { transform: scale(1); } 45% { transform: scale(1.2); } }

  /* modal */
  .overlay { display: none; position: fixed; inset: 0; z-index: 300; align-items: center; justify-content: center; padding: 20px; background: rgba(58,33,71,.5); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
  .overlay.open { display: flex; }
  .modal { position: relative; width: 100%; max-width: 440px; padding: 34px 28px; animation: pop .35s cubic-bezier(.34,1.56,.64,1); }
  .modal:hover { transform: none; box-shadow: 6px 6px 0 var(--line); }
  @keyframes pop { from { opacity: 0; transform: scale(.85) rotate(-3deg); } to { opacity: 1; transform: none; } }
  .modal h3 { font-family: var(--head); font-size: 26px; margin-bottom: 4px; }
  .modal .sub { font-family: var(--hand); font-size: 22px; color: var(--hot); margin-bottom: 20px; }
  .x { position: absolute; top: 14px; right: 16px; background: none; border: 0; font-size: 20px; color: var(--muted); cursor: pointer; }
  .mi { display: flex; align-items: center; gap: 14px; padding: 13px 16px; margin-bottom: 12px; text-decoration: none; color: var(--text); font-weight: 700; font-size: 14.5px; background: var(--card2); border: 2px solid var(--line); border-radius: 18px; transition: transform .2s, background .2s; }
  .mi:hover { transform: translateX(6px) rotate(-1deg); background: var(--pink); color: #3a2147; }

  /* fx */
  #fx { position: fixed; inset: 0; z-index: 400; pointer-events: none; overflow: hidden; }
  .fl { position: fixed; font-size: 22px; animation: rise var(--t, 1.6s) ease-out forwards; }
  @keyframes rise { to { transform: translate(var(--dx, 0), -150px) rotate(var(--r, 20deg)); opacity: 0; } }
  .trail { position: fixed; font-size: 14px; color: var(--hot); animation: fade .8s ease-out forwards; }
  @keyframes fade { to { transform: translateY(14px) scale(.2) rotate(90deg); opacity: 0; } }
  .toast { position: fixed; bottom: 26px; left: 50%; transform: translate(-50%, 30px); opacity: 0; z-index: 450; font-family: var(--head); font-weight: 600; padding: 11px 22px; background: var(--butter); color: #3a2147; border: 2px solid var(--line); border-radius: 999px; box-shadow: 0 5px 0 var(--line); transition: all .35s cubic-bezier(.34,1.56,.64,1); pointer-events: none; white-space: nowrap; }
  .toast.show { opacity: 1; transform: translate(-50%, 0); }

  .js .rv { opacity: 0; transform: translateY(30px) scale(.96); transition: opacity .55s ease var(--d, 0ms), transform .65s cubic-bezier(.34,1.56,.64,1) var(--d, 0ms); }
  .js .rv.in { opacity: 1; transform: none; }

  @media (max-width: 768px) {
    section { padding: 70px 0; }
    .hero { padding-top: 110px; }
    .wrap { padding: 0 18px; }
    .edu { grid-template-columns: 1fr; }
    .wins { grid-template-columns: 1fr; }
    .hero .wrap { text-align: center; gap: 44px; }
    .roles, .cta { justify-content: center; }
    .msg { max-width: 100%; }
    .logo { display: none; }
    .polaroid { width: 250px; }
  }
  @media (max-width: 420px) { .name { font-size: 44px; } .vibe b { font-size: 20px; } }
  @media (prefers-reduced-motion: reduce) {
    #tpl-girlies { scroll-behavior: auto; }
    #tpl-girlies *, #tpl-girlies *::before, #tpl-girlies *::after { animation: none !important; transition: none !important; }
    .js .rv { opacity: 1; transform: none; }
  }

        #tpl-girlies {
          min-height: 100vh;
          position: relative;
        }
        #tpl-girlies header {
          position: sticky;
          top: 0;
          z-index: 50;
          background: var(--nav-bg, rgba(255, 240, 245, 0.85));
          backdrop-filter: blur(14px);
          border-bottom: 2px dashed var(--pink-border, #ffb6c1);
          padding: 14px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        #tpl-girlies .g-brand {
          font-family: 'Fredoka', 'Caveat', cursive, sans-serif;
          font-weight: 700;
          font-size: 1.5rem;
          color: #ff4d88;
          text-decoration: none;
        }
        #tpl-girlies .g-nav {
          display: flex;
          gap: 20px;
          font-weight: 700;
          font-size: 0.95rem;
        }
        #tpl-girlies .g-nav a {
          color: var(--text);
          text-decoration: none;
          transition: color 0.2s;
        }
        #tpl-girlies .g-nav a:hover {
          color: #ff4d88;
        }
        #tpl-girlies .g-hero {
          padding: 80px 24px;
          max-width: 1100px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 340px 1fr;
          gap: 60px;
          align-items: center;
        }
        @media (max-width: 860px) {
          #tpl-girlies .g-hero {
            grid-template-columns: 1fr;
            text-align: center;
          }
        }
        #tpl-girlies .polaroid {
          background: #fff;
          padding: 14px 14px 44px 14px;
          border-radius: 8px;
          box-shadow: 0 16px 36px rgba(255, 105, 180, 0.25);
          transform: rotate(-3deg);
          transition: transform 0.3s;
          position: relative;
          max-width: 300px;
          margin: 0 auto;
        }
        #tpl-girlies .polaroid:hover {
          transform: rotate(0deg) scale(1.03);
        }
        #tpl-girlies .polaroid img {
          width: 100%;
          height: 280px;
          object-fit: cover;
          object-position: center;
          border-radius: 4px;
          display: block;
        }
        #tpl-girlies .polaroid-caption {
          position: absolute;
          bottom: 12px;
          left: 0;
          right: 0;
          text-align: center;
          font-family: 'Caveat', cursive;
          font-size: 1.4rem;
          color: #ff4d88;
          font-weight: 700;
        }
        #tpl-girlies .g-title {
          font-size: 3.2rem;
          font-weight: 800;
          line-height: 1.15;
          margin-bottom: 16px;
          color: #ff4d88;
        }
        #tpl-girlies .g-tagline {
          font-size: 1.15rem;
          line-height: 1.7;
          color: var(--muted);
          margin-bottom: 28px;
        }
        #tpl-girlies .g-btn {
          background: linear-gradient(135deg, #ff6fae, #ff8dc7);
          color: #fff;
          border: none;
          padding: 12px 30px;
          border-radius: 30px;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          box-shadow: 0 8px 24px rgba(255, 111, 174, 0.4);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        #tpl-girlies .g-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 30px rgba(255, 111, 174, 0.6);
        }
        #tpl-girlies .g-section {
          padding: 70px 24px;
          max-width: 1100px;
          margin: 0 auto;
        }
        #tpl-girlies .g-heading {
          font-size: 2.2rem;
          font-weight: 800;
          color: #ff4d88;
          margin-bottom: 30px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        #tpl-girlies .chat-bubble {
          background: var(--card, #fff);
          border: 2px solid var(--border, #ffd1dc);
          border-radius: 20px;
          padding: 22px 28px;
          margin-bottom: 20px;
          box-shadow: 0 8px 20px rgba(255, 182, 193, 0.15);
          position: relative;
        }
        #tpl-girlies .proj-pink-card {
          background: var(--card, #fff);
          border: 2px solid var(--border, #ffd1dc);
          border-radius: 20px;
          padding: 26px;
          box-shadow: 0 10px 24px rgba(255, 182, 193, 0.2);
          display: flex;
          flex-direction: column;
        }
      `}</style>

      {/* HEADER */}
      <header>
        <a href="#home" className="g-brand">
          ✨ {firstName} {lastName}
        </a>
        <div className="g-nav">
          {allSkills.length > 0 && <a href="#skills">skills</a>}
          {experience.length > 0 && <a href="#experience">journey</a>}
          {projects.length > 0 && <a href="#projects">creations</a>}
          {education.length > 0 && <a href="#education">education</a>}
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button
            onClick={toggleTheme}
            style={{
              background: 'none',
              border: '2px solid #ffb6c1',
              borderRadius: 20,
              padding: '6px 14px',
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            {theme === 'dark' ? '🌙 night' : '☀️ sun'}
          </button>
          <button onClick={() => setContactOpen(true)} className="g-btn" style={{ padding: '8px 20px', fontSize: 13 }}>
            say hi ♡
          </button>
        </div>
      </header>

      {/* HERO */}
      <div className="g-hero" id="home">
        <div>
          <div className="polaroid">
            {resolvedPhotoUrl && !photoError ? (
              <img src={resolvedPhotoUrl} alt={fullName} onError={() => setPhotoError(true)} />
            ) : (
              <div
                style={{
                  height: 280,
                  background: '#ffe4e1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 54,
                  fontWeight: 800,
                  color: '#ff6fae',
                }}
              >
                {initials}
              </div>
            )}
            <div className="polaroid-caption">{firstName} ✨</div>
          </div>
        </div>

        <div>
          <div style={{ color: '#ff6fae', fontWeight: 800, fontSize: 14, textTransform: 'uppercase', marginBottom: 12 }}>
            🌸 {personalInfo?.headline || 'Portfolio & Creative Space'}
          </div>
          <h1 className="g-title">
            hello angel! I&apos;m {firstName}.
          </h1>
          <p className="g-tagline">
            {personalInfo?.tagline ||
              about?.bio ||
              about?.professionalSummary ||
              'Coding with creativity, empathy, and pastel vibes. Welcome to my dream world!'}
          </p>
          <div style={{ display: 'flex', gap: 14 }}>
            <button onClick={() => setContactOpen(true)} className="g-btn">
              let&apos;s talk 💌
            </button>
            {resumeHref && (
              <a
                href={resumeHref}
                target="_blank"
                rel="noreferrer"
                style={{
                  background: '#fff',
                  color: '#ff4d88',
                  border: '2px solid #ffb6c1',
                  borderRadius: 30,
                  padding: '12px 24px',
                  fontWeight: 700,
                  fontSize: 14,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                view resume 📄
              </a>
            )}
          </div>
        </div>
      </div>

      {/* SKILLS */}
      {allSkills.length > 0 && (
        <section id="skills" className="g-section">
          <h2 className="g-heading">🎀 skill set &amp; tools</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {allSkills.map((s, idx) => (
              <span
                key={idx}
                style={{
                  background: '#fff',
                  border: '2px solid #ffd1dc',
                  color: '#ff4d88',
                  padding: '8px 18px',
                  borderRadius: 24,
                  fontWeight: 700,
                  fontSize: 14,
                  boxShadow: '0 4px 12px rgba(255, 182, 193, 0.2)',
                }}
              >
                {s} ✨
              </span>
            ))}
          </div>
        </section>
      )}

      {/* EXPERIENCE AS CHAT TIMELINE */}
      {experience.length > 0 && (
        <section id="experience" className="g-section">
          <h2 className="g-heading">💬 career diary &amp; adventures</h2>
          <div>
            {experience.map((exp, idx) => {
              const sDate = exp.startDate
                ? new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                : '';
              const eDate = exp.currentRole
                ? 'now'
                : exp.endDate
                ? new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                : '';
              return (
                <div key={idx} className="chat-bubble">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap' }}>
                    <div style={{ fontWeight: 800, fontSize: '1.2rem', color: '#ff4d88' }}>
                      {exp.role} @ {exp.company}
                    </div>
                    <div style={{ color: 'var(--muted)', fontSize: 13, fontWeight: 700 }}>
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

      {/* PROJECTS */}
      {projects.length > 0 && (
        <section id="projects" className="g-section">
          <h2 className="g-heading">💖 cool things I built</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
            {projects.map((proj, idx) => (
              <div key={idx} className="proj-pink-card">
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ff4d88', marginBottom: 10 }}>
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
                          background: 'rgba(255, 111, 174, 0.12)',
                          color: '#ff4d88',
                          padding: '3px 10px',
                          borderRadius: 12,
                          fontSize: 12,
                          fontWeight: 700,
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
                      style={{ color: '#ff4d88', fontWeight: 800, fontSize: 13 }}
                    >
                      live preview ↗
                    </a>
                  )}
                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'var(--muted)', fontWeight: 700, fontSize: 13 }}
                    >
                      source code ↗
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
        <section id="education" className="g-section">
          <h2 className="g-heading">🎓 academic path</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            {education.map((edu, idx) => (
              <div key={idx} className="chat-bubble">
                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#ff4d88' }}>
                  {edu.degree} {edu.branch ? `— ${edu.branch}` : ''}
                </div>
                <div style={{ color: 'var(--text)', fontWeight: 700, margin: '6px 0' }}>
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
      <footer style={{ borderTop: '2px dashed #ffb6c1', padding: '40px 24px', textAlign: 'center' }}>
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
          crafted with love &amp; glitter ♡ {fullName}
        </p>
      </footer>

      {/* CONTACT MODAL */}
      {contactOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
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
              background: '#fff',
              border: '2px solid #ffb6c1',
              borderRadius: 24,
              maxWidth: 440,
              width: '100%',
              padding: 32,
              boxShadow: '0 20px 50px rgba(255, 105, 180, 0.3)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: '1.4rem', color: '#ff4d88', fontWeight: 800 }}>
                get in touch ♡
              </h3>
              <button
                onClick={() => setContactOpen(false)}
                style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: '#ff4d88' }}
              >
                ✕
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {personalInfo?.email && (
                <a href={`mailto:${personalInfo.email}`} style={{ color: '#ff4d88', fontWeight: 700 }}>
                  ✉️ {personalInfo.email}
                </a>
              )}
              {personalInfo?.phone && (
                <a href={`tel:${personalInfo.phone}`} style={{ color: '#333', fontWeight: 600 }}>
                  📞 {personalInfo.phone}
                </a>
              )}
              {socialLinks?.linkedin && (
                <a href={socialLinks.linkedin} target="_blank" rel="noreferrer" style={{ color: '#ff4d88', fontWeight: 700 }}>
                  🔗 LinkedIn Profile
                </a>
              )}
              {socialLinks?.github && (
                <a href={socialLinks.github} target="_blank" rel="noreferrer" style={{ color: '#333', fontWeight: 600 }}>
                  💻 GitHub Profile
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TOAST MESSAGE */}
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: 30,
            right: 30,
            background: '#ff6fae',
            color: '#fff',
            padding: '12px 24px',
            borderRadius: 30,
            fontWeight: 800,
            boxShadow: '0 8px 24px rgba(255, 111, 174, 0.4)',
            zIndex: 200,
          }}
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default GirliesTemplate;

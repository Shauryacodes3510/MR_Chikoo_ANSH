import React, { useState, useEffect, useCallback } from 'react';
import { REWARDS_ENABLED } from '../../lib/features';

interface DesktopLandingPageProps {
  onStartAdventure: () => void;
  onSignIn: () => void;
  onContinueToApp?: () => void;
  isAuthenticated?: boolean;
  username?: string;
  onNavigateSeo?: (path: string) => void;
}

const GIFTS = [
  { n: 'MacBook Neo', c: 'Grand Prize', img: '/gifts/macbook-neo.webp', fit: 'object-contain p-2 bg-[#f5f5f7]', big: true },
  { n: 'iPad', c: 'Spotlight Gift', img: '/gifts/ipad.webp', fit: 'object-contain p-2 bg-white', big: false },
  { n: 'boAt Headphones', c: 'Spotlight Gift', img: '/gifts/boat-headphones.jpg', fit: 'object-cover bg-slate-900', big: false },
  { n: 'Claude Pro', c: 'AI Tool · 1 Month', img: '/gifts/claude-pro.jpg', fit: 'object-contain p-2 bg-[#d97757]', big: false },
  { n: 'ChatGPT Plus', c: 'AI Tool · 1 Month', img: '/gifts/chatgpt-plus.png', fit: 'object-contain p-2 bg-white', big: false },
  { n: 'Gamma Pro', c: 'AI Tool · 1 Month', img: '/gifts/gamma-pro.png', fit: 'object-contain p-2 bg-gradient-to-b from-[#0f1c4d] to-[#28449c]', big: false },
];

const ZONES = [
  { title: 'AI BASICS', icon: '🤖', color: '#4285F4', xp: '100 XP', desc: 'Rules vs patterns, narrow vs general AI, how computers actually learn.' },
  { title: 'DATA', icon: '📊', color: '#EA4335', xp: '120 XP', desc: 'Datasets, garbage in/garbage out, vector embeddings, and semantic meaning.' },
  { title: 'AI MODELS', icon: '🧠', color: '#F5B400', xp: '140 XP', desc: 'Neural networks, hidden layers, weights, biases, and computer vision.' },
  { title: 'TRAINING', icon: '⚡', color: '#34A853', xp: '150 XP', desc: 'Overfitting, fine-tuning, training splits, and human feedback (RLHF).' },
  { title: 'PREDICTIONS', icon: '🔮', color: '#8B5CF6', xp: '130 XP', desc: 'Classification vs regression, probabilities, confidence scores.' },
  { title: 'GENERATIVE AI', icon: '✨', color: '#F97316', xp: '160 XP', desc: 'LLMs, tokens, prompt engineering, RAG, and spotting hallucinations.' },
];

const FAQ_DATA = [
  { q: "Is the test free?", a: "Yes, the test is completely free. If you clear it, you can get your personalized certificate (with your photo and name) for just ₹9 to flex on social media. No subscriptions." },
  { q: "What score do I need to get the certificate?", a: "80% or more (at least 12 out of 15 questions correct). If you score 80%+, you unlock the verified Chikoo AI Certificate instantly." },
  { q: "What happens if I score less than 80%?", a: "No stress at all! We never say 'failed'. You will see an encouraging breakdown of where you can improve, plus a 1-hour snackable prep path with Chikoo. You can retake the test as many times as you like." },
  { q: "Do I get a downloadable certificate?", a: "Yes! You can download your high-resolution certificate or print it directly. Each certificate comes with a unique public verification ID and QR link." },
  { q: "Can I share my certificate on LinkedIn and WhatsApp?", a: "100% yes! We even give you pre-formatted challenge copy so you can dare your classmates and friends to beat your score." },
  { q: "Is this a government university degree?", a: "No, this is an independent student competency certificate issued by Chikoo AI Learning Labs to recognize foundational AI literacy, model understanding, and prompt engineering. It is not a government college degree, but a verified proof-of-knowledge credential." },
];

export function DesktopLandingPage({
  onStartAdventure,
  onSignIn,
  onContinueToApp,
  isAuthenticated = false,
  username = 'Explorer',
}: DesktopLandingPageProps) {
  const [previewName, setPreviewName] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Ensure landing page has active scrolling and light theme
  useEffect(() => {
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const rootEl = document.getElementById('root');
    const hadDark = htmlEl.classList.contains('dark');
    if (hadDark) {
      htmlEl.classList.remove('dark');
      bodyEl.classList.remove('dark');
    }

    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;
    const prevHtmlOverflowY = htmlEl.style.overflowY;
    const prevBodyOverflowY = bodyEl.style.overflowY;
    const prevHtmlHeight = htmlEl.style.height;
    const prevBodyHeight = bodyEl.style.height;
    const prevRootHeight = rootEl ? rootEl.style.height : '';

    htmlEl.style.overflow = 'auto';
    htmlEl.style.overflowY = 'auto';
    htmlEl.style.overflowX = 'hidden';
    htmlEl.style.height = 'auto';

    bodyEl.style.overflow = 'auto';
    bodyEl.style.overflowY = 'auto';
    bodyEl.style.overflowX = 'hidden';
    bodyEl.style.height = 'auto';
    bodyEl.classList.remove('overflow-hidden');

    if (rootEl) {
      rootEl.style.overflow = 'visible';
      rootEl.style.height = 'auto';
      rootEl.style.minHeight = '100vh';
    }

    return () => {
      if (hadDark) {
        htmlEl.classList.add('dark');
        bodyEl.classList.add('dark');
      }
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
      htmlEl.style.overflowY = prevHtmlOverflowY;
      bodyEl.style.overflowY = prevBodyOverflowY;
      htmlEl.style.height = prevHtmlHeight;
      bodyEl.style.height = prevBodyHeight;
      if (rootEl) {
        rootEl.style.overflow = '';
        rootEl.style.height = prevRootHeight;
      }
    };
  }, []);

  const handleStartFlow = useCallback((nameParam?: string) => {
    const finalName = (nameParam || previewName || '').trim();
    if (finalName) {
      localStorage.setItem('chikoo_student_name', finalName);
    }
    if (isAuthenticated && onContinueToApp) {
      onContinueToApp(); // Existing user already logged in -> Direct into App!
    } else {
      onStartAdventure(); // New user -> Go to Signup flow
    }
  }, [previewName, isAuthenticated, onContinueToApp, onStartAdventure]);

  // Repeated gifts list for ticker
  const marqueeGifts = [...GIFTS, ...GIFTS, ...GIFTS];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-slate-800 font-sans selection:bg-blue-600/20 overflow-x-hidden">
      {/* SVG Icon Sprites */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <symbol id="i-arrow-right" viewBox="0 0 24 24"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></symbol>
        <symbol id="i-download" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></symbol>
        <symbol id="i-star" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></symbol>
        <symbol id="i-cpu" viewBox="0 0 24 24"><rect width="16" height="16" x="4" y="4" rx="2" /><rect width="6" height="6" x="9" y="9" /><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2" /></symbol>
        <symbol id="i-grad" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></symbol>
        <symbol id="i-chart" viewBox="0 0 24 24"><path d="M3 3v18h18" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" /></symbol>
        <symbol id="i-trophy" viewBox="0 0 24 24"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-1.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98 1.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></symbol>
        <symbol id="i-users" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></symbol>
        <symbol id="i-book" viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></symbol>
        <symbol id="i-heart" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></symbol>
        <symbol id="i-apple" viewBox="0 0 24 24"><path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z" /><path d="M10 2c1 .5 2 2 2 5" /></symbol>
        <symbol id="i-award" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" /></symbol>
        <symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5" /></symbol>
        <symbol id="i-camera" viewBox="0 0 24 24"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3" /></symbol>
        <symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></symbol>
        <symbol id="i-lock" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></symbol>
      </svg>

      {/* 1. NAVBAR */}
      <header className="a-nav fixed top-0 left-0 right-0 z-50 py-4 px-6 md:px-12 bg-white/85 backdrop-blur-md border-b border-slate-100 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="#home" className="flex items-center gap-2.5 group">
            <img src="/logo.webp" alt="Chikoo Logo" className="w-10 h-10 rounded-[10px] object-cover shadow-sm transition-transform group-hover:scale-105" />
            <span className="text-2xl font-black tracking-tight text-slate-900">
              Chikoo<span className="text-blue-600">.ai</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8">
            <a href="#home" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors">Home</a>
            {REWARDS_ENABLED && (
            <a href="#gifts" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors flex items-center gap-1.5">
              Prizes
              <span className="bg-amber-100 text-amber-700 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-300">
                MacBook Neo
              </span>
            </a>
            )}
            <a href="#how" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors">How It Works</a>
            <a href="#faq" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handleStartFlow()}
              className="cursor-pointer bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm px-4 md:px-5 py-2.5 rounded-2xl shadow-lg shadow-blue-500/25 transition-all active:scale-95 flex items-center gap-2"
            >
              <svg className="ico w-4 h-4 text-amber-300"><use href="#i-award" /></svg>
              <span>Free Test</span>
            </button>

            <button
              onClick={() => handleStartFlow()}
              className="cursor-pointer bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm px-4 md:px-5 py-2.5 rounded-2xl shadow-md transition-all active:scale-95 hidden sm:inline-flex"
            >
              Get App
            </button>
          </div>
        </div>
      </header>

      {/* 2. HERO */}
      <section id="home" className="relative pt-32 pb-32 lg:pt-48 lg:pb-48 overflow-hidden bg-[#9FE1FF]">
        {/* Sky background clouds & skyline */}
        <div className="absolute top-0 left-0 w-full h-full z-0 overflow-hidden pointer-events-none">
          <svg className="absolute top-[10%] left-[-5%] w-[300px] h-[150px] opacity-25" viewBox="0 0 24 24" fill="#ffffff"><path d="M17.5 19C19.9853 19 22 16.9853 22 14.5C22 12.1465 20.1989 10.2144 17.8967 10.0219C17.3888 6.62103 14.4751 4 11 4C7.13401 4 4 7.13401 4 11C4 11.2335 4.01138 11.464 4.03362 11.6907C2.28588 12.3396 1 14.0205 1 16C1 18.2091 2.79086 20 5 20H17.5V19Z" /></svg>
          <svg className="absolute top-[5%] right-[5%] w-[400px] h-[200px] opacity-25" viewBox="0 0 24 24" fill="#ffffff"><path d="M17.5 19C19.9853 19 22 16.9853 22 14.5C22 12.1465 20.1989 10.2144 17.8967 10.0219C17.3888 6.62103 14.4751 4 11 4C7.13401 4 4 7.13401 4 11C4 11.2335 4.01138 11.464 4.03362 11.6907C2.28588 12.3396 1 14.0205 1 16C1 18.2091 2.79086 20 5 20H17.5V19Z" /></svg>
          <div className="absolute bottom-0 left-0 w-full h-[30%] opacity-15 bg-repeat-x flex items-end">
            <div className="w-32 h-[80%] bg-white mx-2 rounded-t-lg"></div>
            <div className="w-48 h-[60%] bg-white mx-2 rounded-t-lg"></div>
            <div className="w-24 h-[90%] bg-white mx-2 rounded-t-lg"></div>
            <div className="w-56 h-[70%] bg-white mx-2 rounded-t-lg"></div>
            <div className="w-40 h-[100%] bg-white mx-2 rounded-t-lg"></div>
            <div className="w-32 h-[60%] bg-white mx-2 rounded-t-lg"></div>
            <div className="w-64 h-[80%] bg-white mx-2 rounded-t-lg"></div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-[-1px] left-0 w-full z-20 overflow-hidden leading-none pointer-events-none">
          <svg className="relative block w-full h-[50px] lg:h-[120px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C59.71,118.08,130.83,126.68,198.71,121.7,243.68,118.3,284.22,96.34,321.39,56.44Z" fill="#E2F0E5" />
          </svg>
        </div>

        {/* Chikoo Character in bag */}
        <div className="a-bag absolute bottom-[-70px] lg:bottom-[-120px] left-[0%] lg:left-[7%] w-[180px] lg:w-[260px] z-30 origin-bottom pointer-events-none">
          <img src="/assets/hero-chikoo-cert.webp" alt="Chikoo Character" className="w-full h-auto object-bottom drop-shadow-md" />
        </div>

        <div className="max-w-7xl mx-auto px-6 md:px-12 grid lg:grid-cols-2 gap-12 lg:gap-8 items-center relative z-10">
          <div className="a-heroL flex flex-col items-start">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50/90 backdrop-blur-sm border border-blue-100 mb-8 shadow-sm">
              <span className="text-xs font-bold tracking-wide text-blue-700 uppercase">
                {REWARDS_ENABLED ? 'Free AI Test · Certificate · Win Gifts' : 'Free AI Test · Certificate'}
              </span>
            </div>

            <h1 className="text-5xl lg:text-6xl font-extrabold text-slate-900 leading-[1.1] mb-6">
              Clear the AI Test. <br />
              Get Your <span className="text-[#1D4ED8]">Certificate</span>
            </h1>

            <p className="text-lg lg:text-xl text-slate-700 mb-8 max-w-lg leading-relaxed font-medium">
              Take the free 15-question AI test, score 80%+ and unlock a certificate with <b>your photo &amp; name</b>. Then get pre-access to Mr Chikoo{REWARDS_ENABLED ? ' and a chance to win gifts' : ''}.
            </p>

            <div className="w-full max-w-md bg-white rounded-3xl p-2 pl-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-lg mb-4">
              <input
                id="h-name"
                type="text"
                maxLength={40}
                value={previewName}
                onChange={(e) => setPreviewName(e.target.value)}
                placeholder="Type your name to preview"
                className="flex-1 min-w-0 py-3 bg-transparent outline-none font-semibold text-slate-900 placeholder:text-slate-400"
              />
              <button
                onClick={() => handleStartFlow(previewName)}
                className="px-6 py-3.5 rounded-full bg-[#3B82F6] text-white font-bold hover:bg-[#1D4ED8] transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 group whitespace-nowrap shadow-md"
              >
                Make My Certificate{' '}
                <svg className="ico w-5 h-5 group-hover:translate-x-1 transition-transform"><use href="#i-arrow-right" /></svg>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold text-slate-800 mb-8">
              <span className="inline-flex items-center gap-1.5"><span className="w-6 h-6 rounded-full bg-white shadow flex items-center justify-center text-xs">1</span>Take free test</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-6 h-6 rounded-full bg-white shadow flex items-center justify-center text-xs">2</span>Score 80%+</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-6 h-6 rounded-full bg-white shadow flex items-center justify-center text-xs">3</span>Get certificate</span>
            </div>

            {REWARDS_ENABLED && (
            <a href="#gifts" className="inline-flex items-center gap-2 text-sm font-bold text-slate-800 underline decoration-2 underline-offset-4 hover:text-blue-700">
              See the gifts you can win <svg className="ico w-4 h-4"><use href="#i-arrow-right" /></svg>
            </a>
            )}
          </div>

          {/* Certificate Live Preview */}
          <div className="a-heroR relative flex items-center justify-center py-8 lg:py-0">
            <div className="a-cert relative w-full max-w-[540px]">
              <div className="cert-border shine relative overflow-hidden rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/40 text-center" id="cert-demo">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <img src="/assets/chikoo-logo.svg" alt="" className="w-7 h-7" />
                  <span className="text-lg font-black tracking-tight text-[#1E3A8A]">Chikoo</span>
                </div>
                <div className="text-[10px] sm:text-xs font-bold tracking-[0.3em] text-amber-600 uppercase">Certificate of Achievement</div>
                <div className="mx-auto my-3 h-px w-24 bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
                <div className="mx-auto w-16 h-16 rounded-full ring-4 ring-amber-200 overflow-hidden bg-amber-50 flex items-center justify-center text-amber-400 mb-2">
                  <svg className="ico w-7 h-7 c-ph"><use href="#i-camera" /></svg>
                </div>
                <p className="text-xs text-slate-500 mb-1">This is proudly presented to</p>
                <div className="c-name font-script text-4xl sm:text-5xl font-bold text-[#1E3A8A] leading-tight mb-1">
                  {previewName.trim() || 'Your Name'}
                </div>
                <div className="mx-auto mb-3 h-px w-48 bg-slate-300"></div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xs mx-auto">
                  for successfully clearing the <b className="text-slate-800">Chikoo AI Mastery Test</b> and proving real AI skills.
                </p>
                <div className="flex items-end justify-between mt-6 px-1 sm:px-4">
                  <div className="text-left">
                    <div className="font-script text-xl text-slate-700 leading-none">Chikoo</div>
                    <div className="h-px w-24 bg-slate-300 my-1"></div>
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wide">Chikoo AI Team</div>
                  </div>
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 shadow-lg flex items-center justify-center ring-4 ring-amber-100">
                    <div className="w-[78%] h-[78%] rounded-full border-2 border-dashed border-white/80 flex items-center justify-center text-white">
                      <svg className="ico w-7 h-7 sm:w-8 sm:h-8" style={{ strokeWidth: 2.5 }}><use href="#i-check" /></svg>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide c-date">Verified ID</div>
                    <div className="text-xs font-bold text-slate-700 c-id">CHK-2026-0001</div>
                  </div>
                </div>
              </div>

              <div className="absolute -top-4 -right-3 bg-amber-400 text-amber-950 text-xs font-black uppercase tracking-wide px-4 py-1.5 rounded-full shadow-lg rotate-6">
                Your Photo &amp; Name
              </div>
            </div>

            <img src="/assets/mascot-floating.webp" alt="Mr Chikoo" className="a-floatM absolute -bottom-12 -right-2 sm:right-[-3%] w-28 sm:w-40 z-20 drop-shadow-2xl pointer-events-none" />

            {REWARDS_ENABLED && (
            <div className="a-chipA hidden md:flex absolute -top-2 left-0 lg:left-[-4%] z-20 items-center gap-3 bg-white rounded-2xl px-4 py-3 shadow-xl border border-emerald-100">
              <img src="/assets/mascot-mini.webp" alt="" className="w-9 h-9 object-contain" />
              <div>
                <div className="text-sm font-extrabold text-slate-900">Chance to Win</div>
                <div className="text-[11px] font-semibold text-emerald-600">MacBook, iPad &amp; more</div>
              </div>
            </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. GIFTS SECTION (Tilted Strip & Ticker) */}
      {REWARDS_ENABLED && (
      <section id="gifts" className="bg-[#E2F0E5] pt-28 pb-24 lg:pb-32 overflow-hidden">
        <div className="max-w-3xl mx-auto px-6 text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-amber-300 text-slate-900 font-black text-xs sm:text-sm px-4 py-1.5 rounded-full mb-5 shadow">
            FREE TEST · CHANCE TO WIN
          </div>
          <h2 className="text-4xl sm:text-5xl font-black leading-[1.1] text-slate-900">
            Clear the test. <span className="text-blue-600">Win these</span> 🎁
          </h2>
          <p className="text-lg text-slate-600 mt-4">
            Every certified learner also gets <b className="text-slate-900">pre-access to Mr Chikoo</b>.
          </p>
        </div>

        <div className="gift-band relative -mx-[5%] w-[110%] -rotate-2 bg-[#1A3673] py-10 shadow-2xl">
          <div className="marquee">
            <div className="marquee-track">
              {marqueeGifts.map((x, idx) => (
                <div
                  key={idx}
                  className={`marquee-item relative bg-white rounded-3xl p-3 shadow-xl text-center ${x.big ? 'w-72 ring-4 ring-amber-300' : 'w-56'}`}
                >
                  {x.big && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-300 text-slate-900 text-xs font-black px-4 py-1 rounded-full shadow whitespace-nowrap z-10">
                      GRAND PRIZE
                    </span>
                  )}
                  <div className={`${x.big ? 'h-44' : 'h-32'} rounded-2xl overflow-hidden flex items-center justify-center border border-slate-100`}>
                    <img
                      src={x.img}
                      alt={x.n}
                      loading="lazy"
                      className={`w-full h-full ${x.fit}`}
                    />
                  </div>
                  <h3 className={`font-extrabold text-slate-900 mt-3 ${x.big ? 'text-2xl' : 'text-lg'}`}>{x.n}</h3>
                  <div className="text-xs font-semibold text-slate-500 mb-2">{x.c}</div>
                  <span className="inline-block bg-emerald-500 text-white text-[10px] font-black tracking-wide px-3 py-1 rounded-full">
                    CHANCE TO WIN
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative -mx-[5%] w-[110%] rotate-1 bg-amber-300 py-3 mt-10 shadow-lg overflow-hidden">
          <div className="ticker-track font-black text-slate-900 tracking-wide">
            {marqueeGifts.map((x, idx) => (
              <span key={idx} className="flex items-center">
                <span className="mx-6">🎁 WIN {x.n.toUpperCase()}</span>
                <span>✦</span>
              </span>
            ))}
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-6 text-center mt-14">
          <button
            onClick={() => handleStartFlow()}
            className="px-9 py-4 rounded-full bg-[#1A3673] hover:bg-[#1E3A8A] text-white font-extrabold text-lg shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            Start the Free Test
          </button>
          <p className="text-[11px] text-slate-500 mt-6 leading-relaxed">
            *T&amp;C apply. Rewards are given only after you learn with Mr Chikoo and clear the AI test as per score criteria, subject to eligibility and availability. Images are indicative. Chikoo reserves the right to modify or withdraw offers.
          </p>
        </div>
      </section>
      )}

      {/* 4. HOW IT WORKS */}
      <section id="how" className="bg-white py-20 lg:py-28">
        <div className="max-w-6xl mx-auto px-6 md:px-12">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold tracking-widest text-blue-600 uppercase">The 3-step loop</span>
            <h2 className="text-4xl lg:text-5xl font-extrabold text-slate-900 mt-3 mb-4">Okay… so what do I get? 👀</h2>
            <p className="text-lg text-slate-600">No endless lectures. No boring essays. Just test your AI instincts and grab your proof.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-10">
            <div className="rounded-3xl border-2 border-blue-100 bg-blue-50/50 p-7">
              <div className="text-xs font-black text-blue-600 tracking-widest mb-3">STEP 01</div>
              <h3 className="text-xl font-extrabold text-slate-900 mb-2">Take the test 🎯</h3>
              <p className="text-slate-600 mb-4">15 real AI questions. Bite-sized, multiple choice, and designed for builders.</p>
              <div className="flex flex-wrap gap-2 text-xs font-bold">
                <span className="bg-white border border-blue-100 rounded-full px-3 py-1">~7 minutes</span>
                <span className="bg-white border border-blue-100 rounded-full px-3 py-1">15 questions</span>
              </div>
            </div>

            <div className="rounded-3xl border-2 border-amber-100 bg-amber-50/60 p-7">
              <div className="text-xs font-black text-amber-600 tracking-widest mb-3">STEP 02</div>
              <h3 className="text-xl font-extrabold text-slate-900 mb-2">Score 80%+ 🏆</h3>
              <p className="text-slate-600 mb-4">Unlock your official certificate. If you don't hit 80%, level up with Chikoo and retry anytime!</p>
              <div className="flex flex-wrap gap-2 text-xs font-bold">
                <span className="bg-white border border-amber-100 rounded-full px-3 py-1">Target: 12 / 15</span>
                <span className="bg-white border border-amber-100 rounded-full px-3 py-1">Unlimited retries</span>
              </div>
            </div>

            <div className="rounded-3xl border-2 border-emerald-100 bg-emerald-50/60 p-7">
              <div className="text-xs font-black text-emerald-600 tracking-widest mb-3">STEP 03</div>
              <h3 className="text-xl font-extrabold text-slate-900 mb-2">Get certified 🎓</h3>
              <p className="text-slate-600 mb-4">Download your high-res certificate, get a permanent verification link, and flex it on LinkedIn or WhatsApp.</p>
              <div className="flex flex-wrap gap-2 text-xs font-bold">
                <span className="bg-white border border-emerald-100 rounded-full px-3 py-1">Public verification ID</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-[#1A3673] text-white p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div>
              <div className="text-xs font-bold tracking-widest text-emerald-300 uppercase mb-2">The 80% reward</div>
              <h3 className="text-3xl font-black mb-2">80% = Certificate 🎓</h3>
              <p className="text-blue-100 max-w-xl">
                The test is free. Clear it and get your personalized certificate with your photo and name for just ₹9, then flex it on social media.
              </p>
            </div>
            <button
              onClick={() => handleStartFlow()}
              className="shrink-0 px-8 py-4 rounded-full bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-extrabold text-lg shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap"
            >
              Ready? Let's Cook 👨‍🍳
            </button>
          </div>
        </div>
      </section>

      {/* 5. 6 GAME ZONES */}
      <section id="zones" className="bg-slate-50 py-20 lg:py-28 border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-6 md:px-12">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold tracking-widest text-blue-600 uppercase">6 game-level zones</span>
            <h2 className="text-4xl lg:text-5xl font-extrabold text-slate-900 mt-3 mb-4">What's in the test? 🧠</h2>
            <p className="text-lg text-slate-600">Think you know AI? Prove it across 6 core game zones designed for student builders.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
            {ZONES.map((z, i) => (
              <div
                key={i}
                className="bg-white rounded-3xl p-6 shadow-sm border-2 transition-transform hover:-translate-y-1"
                style={{ borderColor: `${z.color}55` }}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style={{ background: `${z.color}22` }}>
                    {z.icon}
                  </span>
                  <span className="text-[11px] font-black tracking-widest px-3 py-1 rounded-full text-white" style={{ background: z.color }}>
                    ZONE {i + 1}
                  </span>
                </div>
                <h3 className="font-extrabold text-slate-900 text-lg mb-1">{z.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">{z.desc}</p>
                <div className="text-xs font-black" style={{ color: z.color }}>{z.xp}</div>
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 text-center shadow-sm">
            <h3 className="text-xl font-extrabold text-slate-900 mb-1">Didn't hit 80%? No stress. Learn &amp; retry! 🚀</h3>
            <p className="text-slate-600">Hop into Chikoo's 1-hour interactive snackable prep hub and take the test again, as many times as you like.</p>
          </div>
        </div>
      </section>

      {/* 6. FEATURES & 4 FLOATING APP SCREENS */}
      <section id="features" className="py-20 lg:py-32 bg-[#E2F0E5] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid lg:grid-cols-2 gap-16 lg:gap-8 items-center">
          <div className="flex flex-col">
            <span className="text-xs font-bold tracking-widest text-blue-600 uppercase mb-4">Smart Learning, Anytime</span>
            <h2 className="text-4xl lg:text-5xl font-extrabold text-slate-900 mb-6 leading-tight">
              Everything You Need to <br /><span className="text-blue-600">Learn Smarter</span>
            </h2>
            <p className="text-slate-600 mb-12 max-w-lg text-lg">Chikoo brings AI, interactive lessons, and real-time insights together - all in one powerful app.</p>

            <div className="grid grid-cols-2 gap-x-8 gap-y-10 mb-12">
              <div className="flex flex-col items-start text-left">
                <div className="w-14 h-14 rounded-2xl border-2 border-blue-50 bg-white flex items-center justify-center shadow-sm shadow-blue-100/50 mb-4">
                  <svg className="ico w-6 h-6 text-blue-600"><use href="#i-cpu" /></svg>
                </div>
                <h3 className="font-bold text-slate-900 mb-2 w-full">AI-Powered Lessons</h3>
                <p className="text-sm text-slate-600 leading-relaxed">Personalized learning with AI that adapts to your curiosity and pace.</p>
              </div>

              <div className="flex flex-col items-start text-left">
                <div className="w-14 h-14 rounded-2xl border-2 border-blue-50 bg-white flex items-center justify-center shadow-sm shadow-blue-100/50 mb-4">
                  <svg className="ico w-6 h-6 text-blue-600"><use href="#i-grad" /></svg>
                </div>
                <h3 className="font-bold text-slate-900 mb-2 w-full">Interactive &amp; Fun</h3>
                <p className="text-sm text-slate-600 leading-relaxed">Engaging real-world quests, challenges, and instant gamified rewards.</p>
              </div>

              <div className="flex flex-col items-start text-left">
                <div className="w-14 h-14 rounded-2xl border-2 border-blue-50 bg-white flex items-center justify-center shadow-sm shadow-blue-100/50 mb-4">
                  <svg className="ico w-6 h-6 text-blue-600"><use href="#i-chart" /></svg>
                </div>
                <h3 className="font-bold text-slate-900 mb-2 w-full">Track Progress</h3>
                <p className="text-sm text-slate-600 leading-relaxed">Real-time analytics and skill trees to help you grow every single day.</p>
              </div>

              <div className="flex flex-col items-start text-left">
                <div className="w-14 h-14 rounded-2xl border-2 border-blue-50 bg-white flex items-center justify-center shadow-sm shadow-blue-100/50 mb-4">
                  <svg className="ico w-6 h-6 text-blue-600"><use href="#i-trophy" /></svg>
                </div>
                <h3 className="font-bold text-slate-900 mb-2 w-full">Stay Motivated</h3>
                <p className="text-sm text-slate-600 leading-relaxed">Earn points, climb student leaderboards and unlock rare achievements.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => handleStartFlow()}
                className="flex items-center gap-3 bg-black text-white px-6 py-3 rounded-xl hover:bg-gray-800 transition-all hover:scale-105 active:scale-95 shadow-md cursor-pointer"
              >
                <svg className="ico w-7 h-7 fill-white"><use href="#i-apple" /></svg>
                <div className="flex flex-col items-start">
                  <span className="text-[10px] text-slate-300 leading-none mb-1">Download on the</span>
                  <span className="text-base font-bold leading-none">App Store</span>
                </div>
              </button>
              <button
                onClick={() => handleStartFlow()}
                className="flex items-center gap-3 bg-black text-white px-6 py-3 rounded-xl hover:bg-gray-800 transition-all hover:scale-105 active:scale-95 shadow-md cursor-pointer"
              >
                <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor"><path d="M4 2.5v19l15-9.5-15-9.5z" /></svg>
                <div className="flex flex-col items-start">
                  <span className="text-[10px] text-slate-300 leading-none mb-1">GET IT ON</span>
                  <span className="text-base font-bold leading-none">Google Play</span>
                </div>
              </button>
            </div>
          </div>

          {/* 4 Cascading App Mockup Screens */}
          <div className="relative h-[480px] sm:h-[580px] flex items-center justify-center lg:justify-end">
            <div className="relative w-full max-w-[580px] h-[480px]">
              <div className="a-b10a absolute left-[2%] top-[15%] w-[35%] aspect-[1/2] rounded-[2rem] overflow-hidden shadow-xl z-10">
                <img src="/assets/app-screen-1.webp" alt="App Screen 1" className="w-full h-full object-cover" />
              </div>
              <div className="a-b15 absolute left-[22%] top-[5%] w-[38%] aspect-[1/2] rounded-[2.5rem] overflow-hidden shadow-2xl z-20 ring-4 ring-white">
                <img src="/assets/app-screen-2.webp" alt="App Screen 2" className="w-full h-full object-cover" />
              </div>
              <div className="a-b20 absolute left-[47%] top-[0%] w-[38%] aspect-[1/2] rounded-[2.5rem] overflow-hidden shadow-2xl shadow-blue-900/20 z-30 ring-4 ring-white">
                <img src="/assets/app-screen-3.webp" alt="App Screen 3" className="w-full h-full object-cover" />
              </div>
              <div className="a-b10b absolute left-[70%] top-[15%] w-[35%] aspect-[1/2] rounded-[2rem] overflow-hidden shadow-xl z-10">
                <img src="/assets/app-screen-4.webp" alt="App Screen 4" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. SOCIAL PROOF */}
      <section id="social-proof" className="py-12 lg:py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="relative bg-gradient-to-r from-slate-50 to-blue-50 rounded-3xl p-8 lg:p-12 overflow-hidden flex flex-col lg:flex-row items-center justify-between border border-blue-100/70 shadow-sm">
            <div className="flex-1 w-full lg:w-auto z-10 mb-10 lg:mb-0">
              <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-900 mb-10 text-center lg:text-left">
                Why Students <span className="text-blue-600">Love Chikoo</span>
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
                <div className="flex flex-col items-center lg:items-start">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-blue-100 flex items-center justify-center shadow-sm mb-3">
                    <svg className="ico w-5 h-5 text-blue-600"><use href="#i-users" /></svg>
                  </div>
                  <div className="text-2xl font-black text-slate-900 mb-1">10K+</div>
                  <div className="text-xs text-slate-600 font-semibold text-center lg:text-left">Active Learners</div>
                </div>

                <div className="flex flex-col items-center lg:items-start">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-blue-100 flex items-center justify-center shadow-sm mb-3">
                    <svg className="ico w-5 h-5 text-blue-600"><use href="#i-book" /></svg>
                  </div>
                  <div className="text-2xl font-black text-slate-900 mb-1">500+</div>
                  <div className="text-xs text-slate-600 font-semibold text-center lg:text-left">Interactive Lessons</div>
                </div>

                <div className="flex flex-col items-center lg:items-start">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-blue-100 flex items-center justify-center shadow-sm mb-3">
                    <svg className="ico w-5 h-5 text-blue-600"><use href="#i-heart" /></svg>
                  </div>
                  <div className="text-2xl font-black text-slate-900 mb-1">95%</div>
                  <div className="text-xs text-slate-600 font-semibold text-center lg:text-left">Satisfaction Rate</div>
                </div>

                <div className="flex flex-col items-center lg:items-start">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-blue-100 flex items-center justify-center shadow-sm mb-3">
                    <svg className="ico w-5 h-5 text-blue-600"><use href="#i-star" /></svg>
                  </div>
                  <div className="text-2xl font-black text-slate-900 mb-1">24/7</div>
                  <div className="text-xs text-slate-600 font-semibold text-center lg:text-left">AI Tutor Support</div>
                </div>
              </div>
            </div>

            <div className="relative w-full lg:w-[450px] h-[300px] flex items-center justify-center lg:justify-end z-10">
              <div className="a-floatS absolute bottom-0 left-0 lg:left-[-20px] w-[240px] aspect-[4/5] z-20 rounded-[2rem] overflow-hidden shadow-2xl ring-8 ring-white/60">
                <img src="/assets/feature-interface.webp" alt="Chikoo Interface" className="w-full h-full object-cover" />
              </div>
              <div className="relative z-30 ml-auto lg:mr-8 text-center lg:text-right">
                <h3 className="text-3xl lg:text-4xl font-black text-slate-900 leading-tight">
                  Learn <br /><span className="text-blue-600">anytime, <br /> anywhere!</span>
                </h3>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION */}
      <section id="faq" className="bg-white py-20 lg:py-28">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-10">
            <span className="text-xs font-bold tracking-widest text-blue-600 uppercase">FAQ</span>
            <h2 className="text-4xl font-extrabold text-slate-900 mt-3">Things you should know 👀</h2>
          </div>

          <div className="space-y-3">
            {FAQ_DATA.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx} className="bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 transition-all">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full cursor-pointer list-none flex items-center justify-between gap-4 font-bold text-slate-900 text-left"
                  >
                    <span>{item.q}</span>
                    <span className={`text-blue-600 text-2xl font-bold transition-transform ${isOpen ? 'rotate-45' : ''}`}>+</span>
                  </button>
                  {isOpen && <p className="text-slate-600 mt-3 leading-relaxed text-sm">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. BOTTOM CTA */}
      <section id="get-chikoo" className="relative bg-[#1A3673] overflow-hidden pt-20">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid lg:grid-cols-2 gap-12 relative z-10">
          <div className="pb-20 lg:pb-32 flex flex-col justify-center">
            <h2 className="text-4xl lg:text-5xl font-extrabold text-white mb-6 leading-tight">
              Start Your AI Learning <br /> Journey Today!
            </h2>
            <p className="text-blue-100 mb-8 max-w-md text-lg leading-relaxed">
              Join thousands of students learning smarter with Chikoo - your AI study buddy.
            </p>
            <div className="flex flex-wrap items-center gap-4 mb-8">
              <button
                onClick={() => handleStartFlow()}
                className="px-8 py-3.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-base flex items-center gap-2 shadow-lg hover:shadow-blue-500/40 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                Start Web App <svg className="ico w-5 h-5"><use href="#i-arrow-right" /></svg>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => handleStartFlow()}
                className="flex items-center gap-3 bg-black text-white px-6 py-3 rounded-xl hover:bg-gray-900 transition-all hover:scale-105 active:scale-95 border border-white/10 shadow-xl cursor-pointer"
              >
                <svg className="ico w-7 h-7 fill-white"><use href="#i-apple" /></svg>
                <div className="flex flex-col items-start">
                  <span className="text-[10px] text-gray-300 leading-none mb-1">Download on the</span>
                  <span className="text-base font-bold leading-none">App Store</span>
                </div>
              </button>
              <button
                onClick={() => handleStartFlow()}
                className="flex items-center gap-3 bg-black text-white px-6 py-3 rounded-xl hover:bg-gray-900 transition-all hover:scale-105 active:scale-95 border border-white/10 shadow-xl cursor-pointer"
              >
                <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor"><path d="M4 2.5v19l15-9.5-15-9.5z" /></svg>
                <div className="flex flex-col items-start">
                  <span className="text-[10px] text-gray-300 leading-none mb-1">GET IT ON</span>
                  <span className="text-base font-bold leading-none">Google Play</span>
                </div>
              </button>
            </div>
          </div>

          <div className="relative h-full min-h-[380px] flex items-center justify-center lg:justify-end pb-10 lg:pb-0">
            <div className="relative w-[90%] max-w-sm aspect-[4/5] rounded-[2rem] overflow-hidden shadow-2xl ring-8 ring-white/10">
              <img src="/assets/download-banner.webp" alt="Download Chikoo" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* 10. FOOTER */}
      <footer className="bg-slate-50 pt-20 pb-10 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
            <div className="flex flex-col items-start lg:col-span-1">
              <a href="#home" className="flex items-center gap-2 mb-6">
                <span className="text-2xl font-black text-[#1E3A8A] tracking-tight">Chikoo</span>
              </a>
              <p className="text-sm text-slate-600 mb-8 leading-relaxed">
                Chikoo is dedicated to making AI education easy and accessible for all students. Trusted by users in schools and institutions across India and globally.
              </p>
              <div className="flex items-center gap-4">
                <a
                  href="https://www.instagram.com/shauryahelps"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-pink-500 hover:border-pink-500 transition-colors shadow-sm"
                >
                  <span className="sr-only">Instagram</span>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" /></svg>
                </a>
              </div>
            </div>

            <div className="flex flex-col">
              <h4 className="font-bold text-slate-900 mb-6">Quick Links</h4>
              <ul className="space-y-4">
                <li><a href="#home" className="text-sm text-slate-600 hover:text-blue-600 transition-colors">Home</a></li>
                <li><a href="#features" className="text-sm text-slate-600 hover:text-blue-600 transition-colors">Features</a></li>
                {REWARDS_ENABLED && (
                <li><a href="#gifts" className="text-sm text-slate-600 hover:text-blue-600 transition-colors">Gifts</a></li>
                )}
                <li><a href="#faq" className="text-sm text-slate-600 hover:text-blue-600 transition-colors">FAQ</a></li>
                <li><a href="#social-proof" className="text-sm text-slate-600 hover:text-blue-600 transition-colors">Why Chikoo</a></li>
                <li><a href="#get-chikoo" className="text-sm text-slate-600 hover:text-blue-600 transition-colors">Download</a></li>
              </ul>
            </div>

            <div className="flex flex-col">
              <h4 className="font-bold text-slate-900 mb-6">Support &amp; Legal</h4>
              <ul className="space-y-4 text-sm text-slate-600">
                <li><a href="/about-us" className="hover:text-blue-600 transition-colors">About Us</a></li>
                <li><a href="/contact" className="hover:text-blue-600 transition-colors">Contact Us</a></li>
                <li><a href="/terms" className="hover:text-blue-600 transition-colors">Terms &amp; Conditions</a></li>
                <li><a href="/privacy-policy" className="hover:text-blue-600 transition-colors">Privacy Policy</a></li>
                <li><a href="/refund-policy" className="hover:text-blue-600 transition-colors">Refund Policy</a></li>
                <li><a href="/delete-account" className="text-red-500 hover:text-red-600 transition-colors">Account Deletion</a></li>
              </ul>
            </div>

            <div className="flex flex-col items-start lg:items-end text-left lg:text-right">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative w-8 h-8 rounded-md overflow-hidden shadow-sm border border-slate-200">
                  <img src="/assets/leap-logo.jpg" alt="LEAP Startup Logo" className="w-full h-full object-cover" />
                </div>
                <span className="text-xl font-black text-slate-800 tracking-tight">LEAP STARTUP</span>
              </div>
              <p className="text-sm text-slate-600 max-w-[200px]">Building the future of education with AI.</p>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-200 text-center">
            <p className="text-xs text-slate-500 font-medium">© 2026 Chikoo AI Learning Labs. Crafted for curious minds.</p>
          </div>
        </div>
      </footer>

          </div>
  );
}

export default DesktopLandingPage;

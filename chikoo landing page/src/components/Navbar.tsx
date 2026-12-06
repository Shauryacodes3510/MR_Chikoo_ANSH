"use client";

import Image from "next/image";

interface NavbarProps {
  onOpenTest: () => void;
  onGetApp?: () => void;
}

export default function Navbar({ onOpenTest, onGetApp }: NavbarProps) {
  const handleGetApp = () => {
    if (onGetApp) {
      onGetApp();
    } else {
      const el = document.getElementById("get-chikoo");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="a-nav fixed top-0 left-0 right-0 z-50 py-4 px-6 md:px-12 bg-white/85 backdrop-blur-md border-b border-slate-100 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <a href="#home" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 relative">
            <Image
              src="/assets/chikoo-logo.svg"
              alt="Chikoo Logo"
              width={40}
              height={40}
              className="w-10 h-10 object-contain transition-transform group-hover:scale-105"
            />
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900">
            Chikoo<span className="text-blue-600">.ai</span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-8">
          <a
            href="#home"
            className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors"
          >
            Home
          </a>
          <a
            href="#gifts"
            className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors flex items-center gap-1.5"
          >
            Prizes
            <span className="bg-amber-100 text-amber-700 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-300">
              MacBook Neo
            </span>
          </a>
          <a
            href="#how"
            className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors"
          >
            How It Works
          </a>
          <a
            href="#faq"
            className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors"
          >
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenTest}
            className="cursor-pointer bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm px-4 md:px-5 py-2.5 rounded-2xl shadow-lg shadow-blue-500/25 transition-all active:scale-95 flex items-center gap-2"
          >
            <svg className="ico w-4 h-4 text-amber-300">
              <use href="#i-award" />
            </svg>
            <span>Free Test</span>
          </button>

          <button
            onClick={handleGetApp}
            className="cursor-pointer bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm px-4 md:px-5 py-2.5 rounded-2xl shadow-md transition-all active:scale-95 hidden sm:inline-flex"
          >
            Get App
          </button>
        </div>
      </div>
    </header>
  );
}

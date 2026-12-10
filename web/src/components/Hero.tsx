"use client";

import Image from "next/image";
import { useLoggedIn } from "@/components/useLoggedIn";
import { APP_HOME_URL } from "@/lib/session";

interface HeroProps {
  previewName: string;
  setPreviewName: (name: string) => void;
  onOpenTest: (initialName?: string) => void;
}

export default function Hero({
  previewName,
  setPreviewName,
  onOpenTest,
}: HeroProps) {
  // Already logged in to the app (shared cookie) -> show "Open the app"
  // instead of the free test. Guests and search engines see the form.
  const loggedIn = useLoggedIn();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOpenTest(previewName);
  };

  return (
    <section
      id="home"
      className="relative pt-32 pb-32 lg:pt-48 lg:pb-48 overflow-hidden bg-[#9FE1FF]"
    >
      {/* Background clouds & skyline */}
      <div className="absolute top-0 left-0 w-full h-full z-0 overflow-hidden pointer-events-none">
        <svg
          className="absolute top-[10%] left-[-5%] w-[300px] h-[150px] opacity-25"
          viewBox="0 0 24 24"
          fill="#ffffff"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M17.5 19C19.9853 19 22 16.9853 22 14.5C22 12.1465 20.1989 10.2144 17.8967 10.0219C17.3888 6.62103 14.4751 4 11 4C7.13401 4 4 7.13401 4 11C4 11.2335 4.01138 11.464 4.03362 11.6907C2.28588 12.3396 1 14.0205 1 16C1 18.2091 2.79086 20 5 20H17.5V19Z" />
        </svg>
        <svg
          className="absolute top-[5%] right-[5%] w-[400px] h-[200px] opacity-25"
          viewBox="0 0 24 24"
          fill="#ffffff"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M17.5 19C19.9853 19 22 16.9853 22 14.5C22 12.1465 20.1989 10.2144 17.8967 10.0219C17.3888 6.62103 14.4751 4 11 4C7.13401 4 4 7.13401 4 11C4 11.2335 4.01138 11.464 4.03362 11.6907C2.28588 12.3396 1 14.0205 1 16C1 18.2091 2.79086 20 5 20H17.5V19Z" />
        </svg>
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
        <svg
          className="relative block w-full h-[50px] lg:h-[120px]"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path
            d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C59.71,118.08,130.83,126.68,198.71,121.7,243.68,118.3,284.22,96.34,321.39,56.44Z"
            fill="#E2F0E5"
          />
        </svg>
      </div>

      {/* Chikoo Character bag */}
      <div className="a-bag absolute bottom-[-70px] lg:bottom-[-120px] left-[0%] lg:left-[7%] w-[180px] lg:w-[260px] z-30 origin-bottom pointer-events-none">
        <Image
          src="/assets/hero-chikoo-cert.webp"
          alt="Chikoo Character"
          width={260}
          height={320}
          priority
          className="w-full h-auto object-bottom drop-shadow-md"
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 grid lg:grid-cols-2 gap-12 lg:gap-8 items-center relative z-10">
        <div className="a-heroL flex flex-col items-start">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50/90 backdrop-blur-sm border border-blue-100 mb-8 shadow-sm">
            <span className="text-xs font-bold tracking-wide text-blue-700 uppercase">
              Free AI Test · Certificate · Win Gifts
            </span>
          </div>

          <h1 className="text-5xl lg:text-6xl font-extrabold text-slate-900 leading-[1.1] mb-6">
            Take the AI Test. <br />
            Get Your <span className="text-[#1D4ED8]">Certificate</span>
          </h1>

          <p className="text-lg lg:text-xl text-slate-700 mb-8 max-w-lg leading-relaxed font-medium">
            Take the free 15-question AI test, see your AI level and get a
            certificate with <b>your photo &amp; name</b>. Then get pre-access
            to Mr Chikoo and a chance to win gifts.
          </p>

          {loggedIn ? (
            <div className="w-full max-w-md mb-4">
              <p className="text-base font-bold text-slate-800 mb-3">
                Welcome back! 👋 Continue learning where you left off.
              </p>
              <a
                href={APP_HOME_URL}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-[#3B82F6] text-white font-bold text-lg hover:bg-[#1D4ED8] transition-all active:scale-95 shadow-lg group"
              >
                Open Mr Chikoo app{" "}
                <svg className="ico w-5 h-5 group-hover:translate-x-1 transition-transform">
                  <use href="#i-arrow-right" />
                </svg>
              </a>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="w-full max-w-md bg-white rounded-3xl p-2 pl-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-lg mb-4"
            >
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
                type="submit"
                className="px-6 py-3.5 rounded-full bg-[#3B82F6] text-white font-bold hover:bg-[#1D4ED8] transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 group whitespace-nowrap shadow-md"
              >
                Make My Certificate{" "}
                <svg className="ico w-5 h-5 group-hover:translate-x-1 transition-transform">
                  <use href="#i-arrow-right" />
                </svg>
              </button>
            </form>
          )}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold text-slate-800 mb-8">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-6 h-6 rounded-full bg-white shadow flex items-center justify-center text-xs">
                1
              </span>
              Take free test
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-6 h-6 rounded-full bg-white shadow flex items-center justify-center text-xs">
                2
              </span>
              See your AI level
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-6 h-6 rounded-full bg-white shadow flex items-center justify-center text-xs">
                3
              </span>
              Get certificate
            </span>
          </div>

          <a
            href="#gifts"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-800 underline decoration-2 underline-offset-4 hover:text-blue-700"
          >
            See the gifts you can win{" "}
            <svg className="ico w-4 h-4">
              <use href="#i-arrow-right" />
            </svg>
          </a>
        </div>

        {/* Certificate preview */}
        <div className="a-heroR relative flex items-center justify-center py-8 lg:py-0">
          <div className="a-cert relative w-full max-w-[540px]">
            <div
              className="cert-border shine relative overflow-hidden rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/40 text-center"
              id="cert-demo"
            >
              <div className="flex items-center justify-center gap-2 mb-2">
                <Image
                  src="/assets/chikoo-logo.webp"
                  alt=""
                  width={28}
                  height={28}
                  className="w-7 h-7 rounded-full"
                />
                <span className="text-lg font-black tracking-tight text-[#1E3A8A]">
                  Chikoo
                </span>
              </div>
              <div className="text-[10px] sm:text-xs font-bold tracking-[0.3em] text-amber-600 uppercase">
                Certificate of Achievement
              </div>
              <div className="mx-auto my-3 h-px w-24 bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
              <div className="mx-auto w-16 h-16 rounded-full ring-4 ring-amber-200 overflow-hidden bg-amber-50 flex items-center justify-center text-amber-400 mb-2">
                <svg className="ico w-7 h-7 c-ph">
                  <use href="#i-camera" />
                </svg>
              </div>
              <p className="text-xs text-slate-500 mb-1">
                This is proudly presented to
              </p>
              <div className="c-name font-script text-4xl sm:text-5xl font-bold text-[#1E3A8A] leading-tight mb-1">
                {previewName.trim() || "Your Name"}
              </div>
              <div className="mx-auto mb-3 h-px w-48 bg-slate-300"></div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xs mx-auto">
                for completing the{" "}
                <b className="text-slate-800">Chikoo AI Test</b> at the level of{" "}
                <b className="text-amber-700">AI Master</b>.
              </p>
              <div className="flex items-end justify-between mt-6 px-1 sm:px-4">
                <div className="text-left">
                  <div className="font-script text-xl text-slate-700 leading-none">
                    Chikoo
                  </div>
                  <div className="h-px w-24 bg-slate-300 my-1"></div>
                  <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wide">
                    Chikoo AI Team
                  </div>
                </div>
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 shadow-lg flex items-center justify-center ring-4 ring-amber-100">
                  <div className="w-[78%] h-[78%] rounded-full border-2 border-dashed border-white/80 flex items-center justify-center text-white">
                    <svg
                      className="ico w-7 h-7 sm:w-8 sm:h-8"
                      style={{ strokeWidth: 2.5 }}
                    >
                      <use href="#i-check" />
                    </svg>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide c-date">
                    Verified ID
                  </div>
                  <div className="text-xs font-bold text-slate-700 c-id">
                    Issued in app
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -top-4 -right-3 bg-amber-400 text-amber-950 text-xs font-black uppercase tracking-wide px-4 py-1.5 rounded-full shadow-lg rotate-6">
              Your Photo &amp; Name
            </div>
          </div>

          <div className="a-floatM absolute -bottom-12 -right-2 sm:right-[-3%] w-28 sm:w-40 z-20 drop-shadow-2xl pointer-events-none">
            <Image
              src="/assets/mascot-floating.webp"
              alt="Mr Chikoo"
              width={160}
              height={160}
              className="w-full h-auto"
            />
          </div>

          <div className="a-chipA hidden md:flex absolute -top-2 left-0 lg:left-[-4%] z-20 items-center gap-3 bg-white rounded-2xl px-4 py-3 shadow-xl border border-emerald-100">
            <Image
              src="/assets/mascot-mini.webp"
              alt=""
              width={36}
              height={36}
              className="w-9 h-9 object-contain"
            />
            <div>
              <div className="text-sm font-extrabold text-slate-900">
                Chance to Win
              </div>
              <div className="text-[11px] font-semibold text-emerald-600">
                MacBook, iPad &amp; more
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

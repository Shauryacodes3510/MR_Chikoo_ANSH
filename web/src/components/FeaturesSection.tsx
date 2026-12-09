"use client";

import Image from "next/image";

interface FeaturesSectionProps {
  onGetApp?: () => void;
}

export default function FeaturesSection({ onGetApp }: FeaturesSectionProps) {
  const handleGetApp = () => {
    if (onGetApp) {
      onGetApp();
    } else {
      const PLAY_STORE =
        "https://play.google.com/store/apps/details?id=com.learn.chikoo&referrer=utm_source%3Dmrchikoo";
      if (typeof window !== "undefined") {
        if (/Android/i.test(navigator.userAgent)) {
          window.location.href = PLAY_STORE;
        } else {
          window.open(PLAY_STORE, "_blank", "noopener");
        }
      }
    }
  };

  return (
    <section id="features" className="py-20 lg:py-32 bg-[#E2F0E5] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12 grid lg:grid-cols-2 gap-16 lg:gap-8 items-center">
        <div className="flex flex-col">
          <span className="text-xs font-bold tracking-widest text-blue-600 uppercase mb-4">
            Smart Learning, Anytime
          </span>
          <h2 className="text-4xl lg:text-5xl font-extrabold text-slate-900 mb-6 leading-tight">
            Everything You Need to <br />
            <span className="text-blue-600">Learn Smarter</span>
          </h2>
          <p className="text-slate-600 mb-12 max-w-lg text-lg">
            Chikoo brings AI, interactive lessons, and real-time insights
            together - all in one powerful app.
          </p>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 mb-12">
            <div className="flex flex-col items-start text-left">
              <div className="w-14 h-14 rounded-2xl border-2 border-blue-50 bg-white flex items-center justify-center shadow-sm shadow-blue-100/50 mb-4">
                <svg className="ico w-6 h-6 text-blue-600">
                  <use href="#i-cpu" />
                </svg>
              </div>
              <h3 className="font-bold text-slate-900 mb-2 w-full">
                AI-Powered Lessons
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Personalized learning with AI that adapts to your curiosity and pace.
              </p>
            </div>

            <div className="flex flex-col items-start text-left">
              <div className="w-14 h-14 rounded-2xl border-2 border-blue-50 bg-white flex items-center justify-center shadow-sm shadow-blue-100/50 mb-4">
                <svg className="ico w-6 h-6 text-blue-600">
                  <use href="#i-grad" />
                </svg>
              </div>
              <h3 className="font-bold text-slate-900 mb-2 w-full">
                Interactive &amp; Fun
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Engaging real-world quests, challenges, and instant gamified rewards.
              </p>
            </div>

            <div className="flex flex-col items-start text-left">
              <div className="w-14 h-14 rounded-2xl border-2 border-blue-50 bg-white flex items-center justify-center shadow-sm shadow-blue-100/50 mb-4">
                <svg className="ico w-6 h-6 text-blue-600">
                  <use href="#i-chart" />
                </svg>
              </div>
              <h3 className="font-bold text-slate-900 mb-2 w-full">
                Track Progress
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Real-time analytics and skill trees to help you grow every single day.
              </p>
            </div>

            <div className="flex flex-col items-start text-left">
              <div className="w-14 h-14 rounded-2xl border-2 border-blue-50 bg-white flex items-center justify-center shadow-sm shadow-blue-100/50 mb-4">
                <svg className="ico w-6 h-6 text-blue-600">
                  <use href="#i-trophy" />
                </svg>
              </div>
              <h3 className="font-bold text-slate-900 mb-2 w-full">
                Stay Motivated
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Earn points, climb student leaderboards and unlock rare achievements.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={handleGetApp}
              className="flex items-center gap-3 bg-black text-white px-6 py-3 rounded-xl hover:bg-gray-800 transition-all hover:scale-105 active:scale-95 shadow-md cursor-pointer"
            >
              <svg className="ico ico-fill w-7 h-7 fill-white">
                <use href="#i-apple" />
              </svg>
              <div className="flex flex-col items-start">
                <span className="text-[10px] text-slate-300 leading-none mb-1">
                  Download on the
                </span>
                <span className="text-base font-bold leading-none">
                  App Store
                </span>
              </div>
            </button>
            <button
              onClick={handleGetApp}
              className="flex items-center gap-3 bg-black text-white px-6 py-3 rounded-xl hover:bg-gray-800 transition-all hover:scale-105 active:scale-95 shadow-md cursor-pointer"
            >
              <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
                <path d="M4 2.5v19l15-9.5-15-9.5z" />
              </svg>
              <div className="flex flex-col items-start">
                <span className="text-[10px] text-slate-300 leading-none mb-1">
                  GET IT ON
                </span>
                <span className="text-base font-bold leading-none">
                  Google Play
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* 4 Cascading App Screen Mockups */}
        <div className="relative h-[480px] sm:h-[580px] flex items-center justify-center lg:justify-end">
          <div className="relative w-full max-w-[580px] h-[480px]">
            <div className="a-b10a absolute left-[2%] top-[15%] w-[35%] aspect-[1/2] rounded-[2rem] overflow-hidden shadow-xl z-10">
              <Image
                src="/assets/app-screen-1.webp"
                alt="App Screen 1"
                fill
                sizes="(max-width: 768px) 35vw, 200px"
                className="object-cover"
              />
            </div>
            <div className="a-b15 absolute left-[22%] top-[5%] w-[38%] aspect-[1/2] rounded-[2.5rem] overflow-hidden shadow-2xl z-20 ring-4 ring-white">
              <Image
                src="/assets/app-screen-2.webp"
                alt="App Screen 2"
                fill
                sizes="(max-width: 768px) 38vw, 220px"
                className="object-cover"
              />
            </div>
            <div className="a-b20 absolute left-[47%] top-[0%] w-[38%] aspect-[1/2] rounded-[2.5rem] overflow-hidden shadow-2xl shadow-blue-900/20 z-30 ring-4 ring-white">
              <Image
                src="/assets/app-screen-3.webp"
                alt="App Screen 3"
                fill
                sizes="(max-width: 768px) 38vw, 220px"
                className="object-cover"
              />
            </div>
            <div className="a-b10b absolute left-[70%] top-[15%] w-[35%] aspect-[1/2] rounded-[2rem] overflow-hidden shadow-xl z-10">
              <Image
                src="/assets/app-screen-4.webp"
                alt="App Screen 4"
                fill
                sizes="(max-width: 768px) 35vw, 200px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

interface HowItWorksProps {
  onOpenTest: () => void;
}

export default function HowItWorks({ onOpenTest }: HowItWorksProps) {
  return (
    <section id="how" className="bg-white py-20 lg:py-28">
      <div className="max-w-6xl mx-auto px-6 md:px-12">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold tracking-widest text-blue-600 uppercase">
            The 3-step loop
          </span>
          <h2 className="text-4xl lg:text-5xl font-extrabold text-slate-900 mt-3 mb-4">
            Okay… so what do I get? 👀
          </h2>
          <p className="text-lg text-slate-600">
            No endless lectures. No boring essays. Just test your AI instincts and grab your proof.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-10">
          <div className="rounded-3xl border-2 border-blue-100 bg-blue-50/50 p-7">
            <div className="text-xs font-black text-blue-600 tracking-widest mb-3">
              STEP 01
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mb-2">
              Take the test 🎯
            </h3>
            <p className="text-slate-600 mb-4">
              15 real AI questions. Bite-sized, multiple choice, and designed for builders.
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="bg-white border border-blue-100 rounded-full px-3 py-1">
                ~7 minutes
              </span>
              <span className="bg-white border border-blue-100 rounded-full px-3 py-1">
                15 questions
              </span>
            </div>
          </div>

          <div className="rounded-3xl border-2 border-amber-100 bg-amber-50/60 p-7">
            <div className="text-xs font-black text-amber-600 tracking-widest mb-3">
              STEP 02
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mb-2">
              Score 80%+ 🏆
            </h3>
            <p className="text-slate-600 mb-4">
              Unlock your official certificate. If you don&apos;t hit 80%, level up with Chikoo and retry anytime!
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="bg-white border border-amber-100 rounded-full px-3 py-1">
                Target: 12 / 15
              </span>
              <span className="bg-white border border-amber-100 rounded-full px-3 py-1">
                Unlimited retries
              </span>
            </div>
          </div>

          <div className="rounded-3xl border-2 border-emerald-100 bg-emerald-50/60 p-7">
            <div className="text-xs font-black text-emerald-600 tracking-widest mb-3">
              STEP 03
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mb-2">
              Get certified 🎓
            </h3>
            <p className="text-slate-600 mb-4">
              Download your high-res certificate, get a permanent verification link, and flex it on LinkedIn or WhatsApp.
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="bg-white border border-emerald-100 rounded-full px-3 py-1">
                Public verification ID
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-[#1A3673] text-white p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div>
            <div className="text-xs font-bold tracking-widest text-emerald-300 uppercase mb-2">
              The 80% reward
            </div>
            <h3 className="text-3xl font-black mb-2">80% = Certificate 🎓</h3>
            <p className="text-blue-100 max-w-xl">
              The test is free. Clear it and get your personalized certificate with your photo and name for just ₹9, then flex it on social media.
            </p>
          </div>
          <button
            onClick={onOpenTest}
            className="shrink-0 px-8 py-4 rounded-full bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-extrabold text-lg shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap"
          >
            Ready? Let&apos;s Cook 👨‍🍳
          </button>
        </div>
      </div>
    </section>
  );
}

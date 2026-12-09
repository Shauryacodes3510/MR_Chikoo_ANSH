import Image from "next/image";

export default function SocialProof() {
  return (
    <section id="social-proof" className="py-12 lg:py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="relative bg-gradient-to-r from-slate-50 to-blue-50 rounded-3xl p-8 lg:p-12 overflow-hidden flex flex-col lg:flex-row items-center justify-between border border-blue-100/70 shadow-sm">
          <div className="flex-1 w-full lg:w-auto z-10 mb-10 lg:mb-0">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-900 mb-10 text-center lg:text-left">
              Why Students <span className="text-blue-600">Love Chikoo</span>
            </h2>
            {/* TODO(ansh): replace with real numbers or remove — honesty rule */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
              <div className="flex flex-col items-center lg:items-start">
                <div className="w-12 h-12 rounded-2xl bg-white border border-blue-100 flex items-center justify-center shadow-sm mb-3">
                  <svg className="ico w-5 h-5 text-blue-600">
                    <use href="#i-users" />
                  </svg>
                </div>
                <div className="text-2xl font-black text-slate-900 mb-1">
                  10K+
                </div>
                <div className="text-xs text-slate-600 font-semibold text-center lg:text-left">
                  Active Learners
                </div>
              </div>

              <div className="flex flex-col items-center lg:items-start">
                <div className="w-12 h-12 rounded-2xl bg-white border border-blue-100 flex items-center justify-center shadow-sm mb-3">
                  <svg className="ico w-5 h-5 text-blue-600">
                    <use href="#i-book" />
                  </svg>
                </div>
                <div className="text-2xl font-black text-slate-900 mb-1">
                  500+
                </div>
                <div className="text-xs text-slate-600 font-semibold text-center lg:text-left">
                  Interactive Lessons
                </div>
              </div>

              <div className="flex flex-col items-center lg:items-start">
                <div className="w-12 h-12 rounded-2xl bg-white border border-blue-100 flex items-center justify-center shadow-sm mb-3">
                  <svg className="ico w-5 h-5 text-blue-600">
                    <use href="#i-heart" />
                  </svg>
                </div>
                <div className="text-2xl font-black text-slate-900 mb-1">
                  95%
                </div>
                <div className="text-xs text-slate-600 font-semibold text-center lg:text-left">
                  Satisfaction Rate
                </div>
              </div>

              <div className="flex flex-col items-center lg:items-start">
                <div className="w-12 h-12 rounded-2xl bg-white border border-blue-100 flex items-center justify-center shadow-sm mb-3">
                  <svg className="ico w-5 h-5 text-blue-600">
                    <use href="#i-star" />
                  </svg>
                </div>
                <div className="text-2xl font-black text-slate-900 mb-1">
                  24/7
                </div>
                <div className="text-xs text-slate-600 font-semibold text-center lg:text-left">
                  AI Tutor Support
                </div>
              </div>
            </div>
          </div>

          <div className="relative w-full lg:w-[450px] h-[300px] flex items-center justify-center lg:justify-end z-10">
            <div className="absolute top-10 right-10 w-4 h-4 bg-white rounded-full opacity-60 animate-pulse"></div>
            <div
              className="absolute bottom-20 left-10 w-6 h-6 bg-white rounded-full opacity-50 animate-pulse"
              style={{ animationDelay: "1s" }}
            ></div>
            <div className="a-floatS absolute bottom-0 left-0 lg:left-[-20px] w-[240px] aspect-[4/5] z-20 rounded-[2rem] overflow-hidden shadow-2xl ring-8 ring-white/60">
              <Image
                src="/assets/feature-interface.webp"
                alt="Chikoo Interface"
                fill
                sizes="240px"
                className="object-cover"
              />
            </div>
            <div className="relative z-30 ml-auto lg:mr-8 text-center lg:text-right">
              <h3 className="text-3xl lg:text-4xl font-black text-slate-900 leading-tight">
                Learn <br />
                <span className="text-blue-600">
                  anytime, <br /> anywhere!
                </span>
              </h3>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

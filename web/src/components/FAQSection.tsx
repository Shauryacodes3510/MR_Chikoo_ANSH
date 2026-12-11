"use client";

import { useState } from "react";
import { HOME_FAQS } from "@/data/faqs";

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="bg-white py-20 lg:py-28">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-10">
          <span className="text-xs font-bold tracking-widest text-blue-600 uppercase">
            FAQ
          </span>
          <h2 className="text-4xl font-extrabold text-slate-900 mt-3">
            Things you should know 👀
          </h2>
        </div>

        <div className="space-y-3">
          {HOME_FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 transition-all"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full cursor-pointer list-none flex items-center justify-between gap-4 font-bold text-slate-900 text-left"
                >
                  <span>{item.q}</span>
                  <span
                    className={`text-blue-600 text-2xl font-bold transition-transform ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  >
                    +
                  </span>
                </button>
                {/* Always in the HTML (for crawlers); just hidden when closed. */}
                <p
                  hidden={!isOpen}
                  className="text-slate-600 mt-3 leading-relaxed text-sm"
                >
                  {item.a}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

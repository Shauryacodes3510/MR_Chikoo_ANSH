"use client";

import { useState } from "react";

const FAQ_DATA = [
  {
    q: "Is the test free?",
    a: "Yes, the test is completely free. If you clear it, you can get your personalized certificate (with your photo and name) for just ₹9 to flex on social media. No subscriptions.",
  },
  {
    q: "What score do I need to get the certificate?",
    a: "80% or more (at least 12 out of 15 questions correct). If you score 80%+, you unlock the verified Chikoo AI Certificate instantly.",
  },
  {
    q: "What happens if I score less than 80%?",
    a: "No stress at all! We never say 'failed'. You will see an encouraging breakdown of where you can improve, plus a 1-hour snackable prep path with Chikoo. You can retake the test as many times as you like.",
  },
  {
    q: "Do I get a downloadable certificate?",
    a: "Yes! You can download your high-resolution certificate or print it directly. Each certificate comes with a unique public verification ID and QR link.",
  },
  {
    q: "Can I share my certificate on LinkedIn and WhatsApp?",
    a: "100% yes! We even give you pre-formatted challenge copy so you can dare your classmates and friends to beat your score.",
  },
  {
    q: "Is this a government university degree?",
    a: "No, this is an independent student competency certificate issued by Chikoo AI Learning Labs to recognize foundational AI literacy, model understanding, and prompt engineering. It is not a government college degree, but a verified proof-of-knowledge credential.",
  },
];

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
          {FAQ_DATA.map((item, idx) => {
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

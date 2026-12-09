/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { signupUrl } from "@/lib/cta";

interface TestModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialName?: string;
}

interface Question {
  q: string;
  o: string[];
  a: number;
}

interface ShuffledOption {
  text: string;
  origIdx: number;
}

interface WindowWithHtml2Canvas extends Window {
  html2canvas?: (
    element: HTMLElement,
    options?: Record<string, unknown>
  ) => Promise<HTMLCanvasElement>;
}

const QUESTIONS: Question[] = [
  {
    q: "How does Artificial Intelligence actually learn compared to traditional computer software?",
    o: [
      "It follows strict, hardcoded if/else rules written by humans for every single case.",
      "It finds statistical patterns in examples and learns to make predictions on new data.",
      "It stores every webpage on the internet in memory and searches text like Ctrl+F.",
      "It develops human feelings and consciousness after running for 100 hours.",
    ],
    a: 1,
  },
  {
    q: "If you train an AI model on low-quality, biased, or messy data, what usually happens?",
    o: [
      "The AI automatically fixes the data errors through magic neural filters.",
      "The AI will produce inaccurate, biased, and unreliable predictions (\"Garbage In, Garbage Out\").",
      "The model converts into a superintelligence because hard data makes it smarter.",
      "Nothing happens; modern AI ignores all data quality issues completely.",
    ],
    a: 1,
  },
  {
    q: "What is a \"Neural Network\" in modern AI?",
    o: [
      "A literal biological brain transplanted into a server computer.",
      "A network of interconnected mathematical layers that process and transform input signals.",
      "A Wi-Fi router specifically designed for robots.",
      "A software virus that connects social media accounts.",
    ],
    a: 1,
  },
  {
    q: "How do Large Language Models (like ChatGPT or Gemini) generate text?",
    o: [
      "By copying and pasting pre-written paragraphs directly from Google search results.",
      "By predicting the most probable next \"token\" (word or sub-word piece) based on context.",
      "By translating English into Morse code and back again.",
      "By asking humans in a call center to type the answer in real time.",
    ],
    a: 1,
  },
  {
    q: "What is a \"Token\" in the context of Large Language Models?",
    o: [
      "A cryptocurrency coin you must pay per query.",
      "A chunk of characters or sub-word (typically ~4 characters in English) used as the basic unit of text.",
      "A physical keycard needed to access an AI server room.",
      "An achievement badge awarded by gaming websites.",
    ],
    a: 1,
  },
  {
    q: "When an AI model generates false information with absolute confidence, this is called:",
    o: [
      "A buffer overflow glitch.",
      "An AI Hallucination.",
      "A quantum entanglement slip.",
      "An intentional robot prank.",
    ],
    a: 1,
  },
  {
    q: "What is \"Overfitting\" in machine learning?",
    o: [
      "When an AI model runs so fast that the computer physically overheats.",
      "When a model memorizes the training data too specifically and fails to generalize to new, unseen examples.",
      "When an AI model gets too big to fit onto a USB flash drive.",
      "When you give an AI model more than 100 questions in a single day.",
    ],
    a: 1,
  },
  {
    q: "Which of the following is an example of a \"Classification\" task in AI?",
    o: [
      "Predicting whether an incoming email is \"Spam\" or \"Not Spam\".",
      "Generating a 4K digital painting of a sunset on Mars.",
      "Calculating 25 + 47 using a basic calculator chip.",
      "Playing audio through your headphones.",
    ],
    a: 0,
  },
  {
    q: "What is \"Prompt Engineering\"?",
    o: [
      "Writing Python assembly drivers for graphics cards.",
      "Crafting clear, structured instructions and context to guide an AI to produce better outputs.",
      "Fixing the physical power cord of an AI data center.",
      "Repairing the prompt button on a microwave.",
    ],
    a: 1,
  },
  {
    q: "What is \"Computer Vision\" used for?",
    o: [
      "Allowing computers to analyze, interpret, and understand visual information from digital images or video.",
      "Making computer monitors 50% brighter for gaming.",
      "Cleaning dust off of camera lenses using software.",
      "Allowing robots to read human minds through eye contact.",
    ],
    a: 0,
  },
  {
    q: "What is \"Fine-Tuning\" an AI model?",
    o: [
      "Cleaning the cooling fans on the server rack.",
      "Taking a pre-trained base model and training it further on a specific dataset for a specialized task.",
      "Turning up the volume of the text-to-speech speaker.",
      "Deleting the model and writing the code again from scratch.",
    ],
    a: 1,
  },
  {
    q: "What does \"RAG\" (Retrieval-Augmented Generation) do for an AI model?",
    o: [
      "It pulls relevant, up-to-date facts from custom documents or databases to ground the AI’s answer in truth.",
      "It slows down the model so users don’t get overwhelmed.",
      "It turns all AI answers into rhyming poems.",
      "It deletes the user prompt after 30 seconds.",
    ],
    a: 0,
  },
  {
    q: "What are \"Vector Embeddings\" in AI?",
    o: [
      "Physical stickers placed on AI servers.",
      "Numerical lists of coordinates that represent the semantic meaning and similarity of words or concepts.",
      "A font style used exclusively for math formulas.",
      "A battery pack that powers drones.",
    ],
    a: 1,
  },
  {
    q: "What is \"RLHF\" (Reinforcement Learning from Human Feedback)?",
    o: [
      "Using human ratings and preferences to align AI behavior so it is helpful, honest, and harmless.",
      "Having humans manually write all code for the AI every weekend.",
      "A method to punish computers with electric shocks.",
      "An online gaming tournament for robots.",
    ],
    a: 0,
  },
  {
    q: "What is the golden rule for using AI as a student or professional builder?",
    o: [
      "Blindly trust everything the AI writes without checking.",
      "Use AI as a superpowered thinking partner, but always verify facts, think critically, and add your own judgment.",
      "Never use AI because computers will never be useful.",
      "Let AI take all your exams while you sleep.",
    ],
    a: 1,
  },
];

type ModalView = "form" | "quiz" | "fail" | "pass";

const HTML2CANVAS_SRC =
  "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";

// html2canvas is only needed when someone downloads a certificate, so it is
// loaded on that click instead of on every page view.
function loadHtml2Canvas(): Promise<WindowWithHtml2Canvas["html2canvas"]> {
  const win = window as WindowWithHtml2Canvas;
  if (win.html2canvas) return Promise.resolve(win.html2canvas);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = HTML2CANVAS_SRC;
    script.async = true;
    script.onload = () => resolve(win.html2canvas);
    script.onerror = () => resolve(undefined);
    document.head.appendChild(script);
  });
}

function generateCertId(): string {
  const year = new Date().getFullYear();
  const randNum = Math.floor(1000 + Math.random() * 9000);
  return `CHK-${year}-${randNum}`;
}

function getFormattedDate(): string {
  return new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function shuffleQuestionOptions(q: Question): ShuffledOption[] {
  const opts = q.o.map((text, origIdx) => ({ text, origIdx }));
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  return opts;
}

export default function TestModal({
  isOpen,
  onClose,
  initialName = "",
}: TestModalProps) {
  const [view, setView] = useState<ModalView>("form");
  const [name, setName] = useState(initialName || "");
  const [photo, setPhoto] = useState<string>("");
  const [err, setErr] = useState("");

  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [shuffledOptions, setShuffledOptions] = useState<ShuffledOption[]>([]);

  const [certId, setCertId] = useState("");
  const [certDate, setCertDate] = useState("");
  const [isPaid, setIsPaid] = useState(false);

  const certRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync body class
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("modal-open");
    } else {
      document.body.classList.remove("modal-open");
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Handle image upload
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const setupQuestion = useCallback((idx: number) => {
    const q = QUESTIONS[idx];
    setShuffledOptions(shuffleQuestionOptions(q));
  }, []);

  // Start test
  const handleStartTest = () => {
    const trimmed = (name || initialName || "").trim();
    if (trimmed.length < 2) {
      setErr("Please enter your name.");
      return;
    }
    setErr("");
    setName(trimmed);
    setCurrentIdx(0);
    setScore(0);
    setupQuestion(0);
    setView("quiz");
  };

  // Option selected
  const handleSelectOption = (origIdx: number) => {
    const q = QUESTIONS[currentIdx];
    const newScore = origIdx === q.a ? score + 1 : score;
    setScore(newScore);

    const nextIdx = currentIdx + 1;
    if (nextIdx < QUESTIONS.length) {
      setCurrentIdx(nextIdx);
      setupQuestion(nextIdx);
    } else {
      finishQuiz(newScore);
    }
  };

  const finishQuiz = (finalScore: number) => {
    if (finalScore < 12) {
      setView("fail");
    } else {
      setCertId(generateCertId());
      setCertDate(getFormattedDate());
      setIsPaid(false);
      setView("pass");
    }
  };

  const handleRetry = () => {
    setCurrentIdx(0);
    setScore(0);
    setupQuestion(0);
    setView("quiz");
  };

  // Unlock ₹9 certificate
  const handleUnlockCertificate = () => {
    setIsPaid(true);
  };

  // Download PNG with html2canvas
  const handleDownloadPNG = async () => {
    if (!certRef.current) return;
    try {
      const h2c = await loadHtml2Canvas();
      if (!h2c) {
        alert("Download tool load nahi hua. Page refresh karo ya screenshot le lo.");
        return;
      }
      const canvas = await h2c(certRef.current, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
      });
      const link = document.createElement("a");
      link.download = `Chikoo-Certificate-${(name || "Student").replace(/\s+/g, "-")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (e) {
      console.error(e);
      alert("Certificate generate nahi ho paya. Please try again.");
    }
  };

  const getShareText = () =>
    `I just cleared the Chikoo AI Mastery Test! 🎓🔥 Learn AI with Mr Chikoo and win gifts: ${
      typeof window !== "undefined" ? window.location.href.split("#")[0] : ""
    }`;

  const handleShare = async (platform: "wa" | "li" | "native") => {
    const text = getShareText();
    const url = typeof window !== "undefined" ? window.location.href.split("#")[0] : "";

    if (platform === "wa") {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    } else if (platform === "li") {
      window.open(
        `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
        "_blank",
        "noopener"
      );
    } else {
      if (navigator.share) {
        try {
          await navigator.share({
            title: "Chikoo Certificate",
            text: text,
            url: url,
          });
        } catch {
          // user cancelled
        }
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        alert("Caption copy ho gaya!");
      }
    }
  };

  if (!isOpen) return null;

  const displayName = name || initialName || "Your Name";

  return (
    <div
      id="test-modal"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto bg-white rounded-3xl shadow-2xl p-6 sm:p-8 z-10">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer transition-colors"
          aria-label="Close"
        >
          <svg className="ico w-5 h-5">
            <use href="#i-x" />
          </svg>
        </button>

        {/* 1. REGISTRATION FORM */}
        {view === "form" && (
          <div id="v-form">
            <div className="text-xs font-bold tracking-widest text-blue-600 uppercase mb-2">
              Free AI Mastery Test
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900 mb-1">
              Let&apos;s make your certificate
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              Add your name and photo, then clear the 15-question AI test (~7 min).
            </p>

            <label className="flex items-center gap-4 mb-5 cursor-pointer">
              <div className="w-20 h-20 rounded-full bg-slate-100 border-2 border-dashed border-slate-300 overflow-hidden flex items-center justify-center text-slate-400 shrink-0">
                {photo ? (
                  <img
                    src={photo}
                    alt="Upload Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <svg className="ico w-8 h-8">
                    <use href="#i-camera" />
                  </svg>
                )}
              </div>
              <div>
                <div className="font-bold text-slate-900 text-sm">
                  {photo ? "Change your photo" : "Upload your photo"}
                </div>
                <div className="text-xs text-slate-500">
                  Shown on your certificate
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>

            <input
              type="text"
              maxLength={40}
              value={name || initialName}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-4 py-3.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-slate-900 font-semibold mb-2"
            />
            <p className="text-xs text-red-500 h-4 mb-3">{err}</p>

            <button
              onClick={handleStartTest}
              className="w-full py-4 rounded-full bg-[#3B82F6] hover:bg-[#1D4ED8] text-white font-bold text-lg transition-all active:scale-95 cursor-pointer shadow-md"
            >
              Start the Test
            </button>
          </div>
        )}

        {/* 2. QUIZ VIEW */}
        {view === "quiz" && (
          <div id="v-quiz">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold tracking-widest text-blue-600 uppercase">
                Question {currentIdx + 1} of {QUESTIONS.length}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Need 12 of 15 (80%) to pass
              </span>
            </div>

            <div className="h-2 rounded-full bg-slate-100 mb-6 overflow-hidden">
              <div
                className="h-full bg-emerald-400 rounded-full transition-all duration-300"
                style={{
                  width: `${(currentIdx / QUESTIONS.length) * 100}%`,
                }}
              />
            </div>

            <h3 className="text-xl font-extrabold text-slate-900 mb-5 leading-snug">
              {QUESTIONS[currentIdx].q}
            </h3>

            <div className="space-y-3">
              {shuffledOptions.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleSelectOption(opt.origIdx)}
                  className="w-full text-left px-4 py-3.5 rounded-xl border-2 border-slate-200 hover:border-blue-400 hover:bg-blue-50 font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  {opt.text}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 3. FAIL / RETRY VIEW (< 80%) */}
        {view === "fail" && (
          <div id="v-fail" className="text-center py-4">
            <div className="text-5xl mb-3">😅</div>
            <h3 className="text-2xl font-extrabold text-slate-900 mb-2">
              So close!
            </h3>
            <p className="text-slate-600 mb-6">
              You got <b>{score}</b>/15. You need 12 (80%) to unlock your
              certificate. No stress, learn with Chikoo and retry anytime!
            </p>
            <button
              onClick={handleRetry}
              className="px-8 py-3.5 rounded-full bg-[#3B82F6] hover:bg-[#1D4ED8] text-white font-bold cursor-pointer shadow-md"
            >
              Retry the Test
            </button>
          </div>
        )}

        {/* 4. PASS VIEW (>= 80%) */}
        {view === "pass" && (
          <div id="v-pass">
            <div className="text-center mb-5">
              <div className="text-4xl mb-1">🎉</div>
              <h3 className="text-2xl font-extrabold text-slate-900">
                You cleared the test!
              </h3>
              <p className="text-sm text-slate-600">
                Here&apos;s your personalized certificate.
              </p>
            </div>

            {/* Final Rendered Certificate */}
            <div className="relative mb-5" ref={certRef}>
              <div className="cert-border relative overflow-hidden rounded-2xl p-6 sm:p-8 shadow-2xl text-center bg-[#FFFDF5]">
                {!isPaid && (
                  <div className="cert-wm">
                    PREVIEW
                  </div>
                )}

                <div className="flex items-center justify-center gap-2 mb-2">
                  <Image
                    src="/assets/chikoo-logo.svg"
                    alt=""
                    width={28}
                    height={28}
                    className="w-7 h-7"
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
                  {photo ? (
                    <img
                      src={photo}
                      alt="Certificate Recipient"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <svg className="ico w-7 h-7 c-ph">
                      <use href="#i-camera" />
                    </svg>
                  )}
                </div>

                <p className="text-xs text-slate-500 mb-1">
                  This is proudly presented to
                </p>

                <div className="c-name font-script text-4xl sm:text-5xl font-bold text-[#1E3A8A] leading-tight mb-1">
                  {displayName}
                </div>

                <div className="mx-auto mb-3 h-px w-48 bg-slate-300"></div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xs mx-auto">
                  for successfully clearing the{" "}
                  <b className="text-slate-800">Chikoo AI Mastery Test</b> and
                  proving real AI skills.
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
                      {certDate}
                    </div>
                    <div className="text-xs font-bold text-slate-700 c-id">
                      {certId}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ₹9 Unlock Button (shown if unpaid) */}
            {!isPaid ? (
              <button
                onClick={handleUnlockCertificate}
                className="w-full py-4 rounded-full bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-extrabold text-lg flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-lg"
              >
                <svg className="ico w-5 h-5">
                  <use href="#i-lock" />
                </svg>
                Download Certificate · ₹9
              </button>
            ) : (
              /* Download and Share (revealed after unlock) */
              <div>
                <button
                  onClick={handleDownloadPNG}
                  className="w-full py-3.5 rounded-full bg-[#3B82F6] hover:bg-[#1D4ED8] text-white font-bold mb-3 cursor-pointer flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
                >
                  <svg className="ico w-5 h-5">
                    <use href="#i-download" />
                  </svg>
                  Download PNG
                </button>

                <div className="grid grid-cols-3 gap-2 mb-1">
                  <button
                    onClick={() => handleShare("wa")}
                    className="py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm cursor-pointer shadow-sm transition-all"
                  >
                    WhatsApp
                  </button>
                  <button
                    onClick={() => handleShare("li")}
                    className="py-3 rounded-xl bg-[#0A66C2] hover:bg-[#095196] text-white font-bold text-sm cursor-pointer shadow-sm transition-all"
                  >
                    LinkedIn
                  </button>
                  <button
                    onClick={() => handleShare("native")}
                    className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm cursor-pointer flex items-center justify-center gap-1.5 shadow-sm transition-all"
                  >
                    <svg className="ico w-4 h-4">
                      <use href="#i-arrow-right" />
                    </svg>
                    More
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 text-center mt-2">
                  Tip: download the PNG and post it on Instagram with the caption copied for you.
                </p>
              </div>
            )}

            {/* App hand-off pre-access card */}
            <div className="mt-5 rounded-2xl bg-[#E2F0E5] p-4 text-center border border-emerald-200">
              <div className="font-extrabold text-slate-900 mb-1">
                Your pre-access to Mr Chikoo is ready 🎁
              </div>
              {/* TODO(ansh): rewards must say "coming soon" until the reward rules are final (honesty rule 2). */}
              <p className="text-xs text-slate-600 mb-3">
                Jump in early and get your chance to win gifts like MacBook, iPad, headphones &amp; AI tools.
              </p>
              <a
                href={signupUrl({
                  medium: "home-test",
                  campaign: "home",
                  name: name || initialName,
                })}
                className="inline-block px-7 py-3 rounded-full bg-[#1A3673] hover:bg-[#1E3A8A] text-white font-bold text-sm cursor-pointer shadow-md transition-all active:scale-95"
              >
                Continue to Mr Chikoo
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

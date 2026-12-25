import React from 'react';
import { Shield, ArrowLeft, Mail, Lock, CheckCircle2, FileText, Database, UserX, Eye } from 'lucide-react';

interface PrivacyPolicyPageProps {
  onLaunchApp?: () => void;
}

export default function PrivacyPolicyPage({ onLaunchApp }: PrivacyPolicyPageProps) {
  const handleGoHome = () => {
    if (onLaunchApp) {
      onLaunchApp();
    } else {
      window.location.href = '/';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-sky-500 selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={handleGoHome}>
            <img src="/avatar.webp" alt="Chikoo" className="w-9 h-9 rounded-full border border-sky-400/40" />
            <div>
              <span className="font-black text-lg text-white tracking-wide">Chikoo</span>
              <span className="block text-[10px] text-sky-400 uppercase tracking-widest font-semibold">Legal & Privacy Center</span>
            </div>
          </div>
          <button
            onClick={handleGoHome}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all cursor-pointer border border-slate-700"
          >
            <ArrowLeft size={16} />
            <span>Back to Chikoo</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Hero Header */}
        <div className="mb-12 text-center sm:text-left border-b border-slate-800 pb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 text-xs font-bold mb-4">
            <Shield size={14} />
            <span>Official Privacy Policy</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
            Privacy Policy
          </h1>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-2xl">
            At Chikoo, we are committed to providing a safe, transparent, and educational environment for students and learners. This Privacy Policy details how we collect, store, protect, and handle your data.
          </p>
          <div className="mt-4 text-xs text-slate-500 font-mono">
            Last updated: December 26, 2026 • Version 1.4
          </div>
        </div>

        {/* Policy Sections */}
        <div className="space-y-10 text-slate-300 text-sm leading-relaxed">
          
          {/* Section 1 */}
          <section className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4 text-sky-400 font-bold text-lg">
              <Eye size={22} className="shrink-0" />
              <h2>1. Information We Collect</h2>
            </div>
            <p className="mb-4">This is the information Chikoo actually stores or processes:</p>
            <ul className="list-disc pl-6 space-y-2 text-slate-300">
              <li><strong className="text-white">Account:</strong> email address, password (stored only as a hash by Supabase Auth), username / display name and avatar choice. On the website you can also sign in with Google; then we receive your Google name, email and profile photo.</li>
              <li><strong className="text-white">Onboarding answers:</strong> the answers you give when you start (for example why you want to learn, how much time you have, interests and learning style).</li>
              <li><strong className="text-white">Learning progress:</strong> lessons and units completed, quiz and test scores, XP, streaks, energy, badges and weekly leaderboard position. Your username and XP are visible to other learners on the leaderboard.</li>
              <li><strong className="text-white">AI Skills Certificate:</strong> the name and photo you choose for the certificate, your test score and certificate code. The photo is stored in a file that can be opened by anyone who has its link. A paid certificate can be checked by anyone who has its certificate code on our verify page, which shows the name, score and date.</li>
              <li><strong className="text-white">Purchases:</strong> for the paid certificate we store an order record (amount, status, date and the payment reference). In the Android app the payment is handled by Google Play; on the website by Razorpay. We never see or store your card, UPI or bank details.</li>
              <li><strong className="text-white">AI tutor chat:</strong> the questions you type to Chikoo's AI tutor and the answers. These messages are sent to Google's Gemini API to create the answer. We do not save the chat on our servers.</li>
              <li><strong className="text-white">AI voice tutor (/chikoo):</strong> when you use the optional voice tutor (<code className="text-sky-300">/chikoo</code>), microphone audio is transmitted securely to Google Gemini for real-time speech understanding and spoken response generation. Raw audio is processed ephemerally and discarded immediately after each turn (not stored on MR Chikoo servers), and voice transcripts are not persisted by default.</li>
              <li><strong className="text-white">Planner:</strong> if you use the planner, we store your goals, your answers about them (level, minutes a day, days and what you have tried), your roadmap and tasks, and any goal photo you add. Goal photos are private. To adjust the plan and choose weekly tasks, the goal and these answers are sent to Google's Gemini API, without your name, email, photo or user ID. An AI-made plan can be wrong, so check it with an adult when needed.</li>
              <li><strong className="text-white">Planner group (only if you join):</strong> other members can see your display name, profile picture, goals and main step, board, streak, this week's tasks planned and done, rank and finished steps. They never see your email, phone, school, class, age or answers. Goals marked "Only me" stay hidden, and leaving the group hides your profile. If someone reports a profile, we store the report and our team reviews it.</li>
              <li><strong className="text-white">AI reports:</strong> if you report an AI answer, we store the answer, the question you asked, the reason you picked and any note you add, linked to your account.</li>
              <li><strong className="text-white">School and free test (run by our team):</strong> when our team runs a Chikoo test at a school, we store the student's name, class, school name, a parent's WhatsApp number, the score and whether the parent agreed.</li>
              <li><strong className="text-white">School accounts:</strong> if a school adds you, your school and class are linked to your profile.</li>
              <li><strong className="text-white">Deletion requests:</strong> the email (and optional phone number and reason) you submit on the account deletion form.</li>
              <li><strong className="text-white">Technical data:</strong> basic usage events (for example which screens and lessons are opened), error logs, and a one-way hash of your IP address used only to stop abuse (rate limits).</li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4 text-sky-400 font-bold text-lg">
              <Shield size={22} className="shrink-0" />
              <h2>2. Children and Students</h2>
            </div>
            <p className="mb-4">Chikoo is made for students aged 10-18. Because of that:</p>
            <ul className="list-disc pl-6 space-y-2 text-slate-300">
              <li><strong className="text-white">No ads:</strong> we do not show third-party advertisements and do not use advertising or tracking pixels.</li>
              <li><strong className="text-white">No selling of data:</strong> we never sell or rent personal data.</li>
              <li><strong className="text-white">Please don't share personal details with the AI tutor:</strong> do not type your phone number, address or other private details into the chat. You can report any AI answer that feels wrong or unsafe with the Report button.</li>
              <li><strong className="text-white">School accounts:</strong> learning data of school students can be seen by that school's administrators and teachers.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4 text-sky-400 font-bold text-lg">
              <FileText size={22} className="shrink-0" />
              <h2>3. How We Use Your Data</h2>
            </div>
            <ul className="list-disc pl-6 space-y-2 text-slate-300">
              <li>To run your account and lessons, and save your progress across devices.</li>
              <li>To show leaderboards, streaks and rewards.</li>
              <li>To create and verify your AI Skills Certificate and process its payment.</li>
              <li>To answer your questions with the AI tutor and review reported AI answers.</li>
              <li>To fix bugs, prevent abuse and keep the service secure.</li>
              <li>To handle account deletion requests.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4 text-sky-400 font-bold text-lg">
              <Database size={22} className="shrink-0" />
              <h2>4. Who Receives Data</h2>
            </div>
            <p className="mb-4">We share data only with the service providers we need to run Chikoo:</p>
            <ul className="list-disc pl-6 space-y-2 text-slate-300">
              <li><strong className="text-white">Supabase:</strong> stores the database, photos and login accounts.</li>
              <li><strong className="text-white">Google (Gemini API):</strong> receives the messages you type in the AI tutor chat, with the lesson title, to generate answers. For the planner it receives your goal and your answers about it. When you use the optional <code className="text-sky-300">/chikoo</code> voice tutor, microphone audio is also transmitted securely to Google Gemini for real-time speech understanding and spoken response generation; raw audio is processed ephemerally and discarded immediately after the turn (not stored on MR Chikoo servers), and voice transcripts are not persisted by default. We do not add your name or email to these requests, but anything you type or say yourself is sent.</li>
              <li><strong className="text-white">Google (sign-in, website only):</strong> if you choose "Continue with Google" on the website.</li>
              <li><strong className="text-white">Google Play:</strong> processes certificate purchases in the Android app.</li>
              <li><strong className="text-white">Razorpay:</strong> processes certificate payments on the website and receives your email for the payment receipt.</li>
              <li><strong className="text-white">Hosting providers:</strong> our servers and website are hosted by cloud providers that process requests and logs.</li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4 text-sky-400 font-bold text-lg">
              <Lock size={22} className="shrink-0" />
              <h2>5. Data Storage, Security & Retention</h2>
            </div>
            <p className="mb-3">
              Data sent between your device and Chikoo is encrypted in transit (HTTPS).
            </p>
            <p className="mb-3">
              We keep your account data and learning records while your account is active. When you delete your account, we delete your profile, progress, certificate, photo, planner, purchase records stored by us and AI reports. Google Play and Razorpay keep their own payment records under their own policies.
            </p>
          </section>

          {/* Section 6 */}
          <section className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4 text-sky-400 font-bold text-lg">
              <UserX size={22} className="shrink-0" />
              <h2>6. Your Data Rights & Deletion</h2>
            </div>
            <p className="mb-4">
              You maintain full control over your personal data. You can permanently delete your Chikoo account and its data at any time from your profile, or ask us to do it with the form on our Account Deletion page.
            </p>
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="font-bold text-white">Need to delete your account?</p>
                <p className="text-xs text-slate-400">Logged in: delete it right away. No access: send a request and we will process it within 30 days.</p>
              </div>
              <a
                href="/delete-account"
                className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-bold text-xs transition-all"
              >
                Go to Account Deletion →
              </a>
            </div>
          </section>

          {/* Section 7 */}
          <section className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4 text-sky-400 font-bold text-lg">
              <Mail size={22} className="shrink-0" />
              <h2>7. Contact Us & Support</h2>
            </div>
            <p className="mb-4">
              If you have any questions, concerns, or data inquiries regarding this Privacy Policy, please contact our privacy support team:
            </p>
            <div className="space-y-2 text-xs font-mono bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div><strong className="text-slate-400">Email Contact:</strong> shauryatalks25@gmail.com</div>
              <div><strong className="text-slate-400">Support Desk:</strong> support@chikoo.ai</div>
              <div><strong className="text-slate-400">Platform:</strong> Chikoo AI Learning Platform</div>
            </div>
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/40 py-8 px-6 text-center text-xs text-slate-500">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>© {new Date().getFullYear()} Chikoo. All rights reserved.</span>
          <div className="flex items-center justify-center flex-wrap gap-x-4 gap-y-2 text-slate-400 font-medium">
            <a href="/about-us" className="hover:text-sky-400 transition-colors">About Us</a>
            <span>•</span>
            <a href="/contact" className="hover:text-sky-400 transition-colors">Contact Us</a>
            <span>•</span>
            <a href="/terms" className="hover:text-sky-400 transition-colors">Terms & Conditions</a>
            <span>•</span>
            <a href="/privacy-policy" className="hover:text-sky-400 transition-colors">Privacy Policy</a>
            <span>•</span>
            <a href="/refund-policy" className="hover:text-sky-400 transition-colors">Refund Policy</a>
            <span>•</span>
            <a href="/delete-account" className="hover:text-sky-400 transition-colors">Account Deletion</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

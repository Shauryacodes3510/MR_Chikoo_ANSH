export default function ZonesSection() {
  const zones = [
    {
      title: "AI BASICS",
      icon: "🤖",
      color: "#4285F4",
      xp: "100 XP",
      desc: "Rules vs patterns, narrow vs general AI, how computers actually learn.",
    },
    {
      title: "DATA",
      icon: "📊",
      color: "#EA4335",
      xp: "120 XP",
      desc: "Datasets, garbage in/garbage out, vector embeddings, and semantic meaning.",
    },
    {
      title: "AI MODELS",
      icon: "🧠",
      color: "#F5B400",
      xp: "140 XP",
      desc: "Neural networks, hidden layers, weights, biases, and computer vision.",
    },
    {
      title: "TRAINING",
      icon: "⚡",
      color: "#34A853",
      xp: "150 XP",
      desc: "Overfitting, fine-tuning, training splits, and human feedback (RLHF).",
    },
    {
      title: "PREDICTIONS",
      icon: "🔮",
      color: "#8B5CF6",
      xp: "130 XP",
      desc: "Classification vs regression, probabilities, confidence scores.",
    },
    {
      title: "GENERATIVE AI",
      icon: "✨",
      color: "#F97316",
      xp: "160 XP",
      desc: "LLMs, tokens, prompt engineering, RAG, and spotting hallucinations.",
    },
  ];

  return (
    <section id="zones" className="bg-slate-50 py-20 lg:py-28 border-y border-slate-200">
      <div className="max-w-6xl mx-auto px-6 md:px-12">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold tracking-widest text-blue-600 uppercase">
            6 game-level zones
          </span>
          <h2 className="text-4xl lg:text-5xl font-extrabold text-slate-900 mt-3 mb-4">
            What&apos;s in the test? 🧠
          </h2>
          <p className="text-lg text-slate-600">
            Think you know AI? Prove it across 6 core game zones designed for student builders.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          {zones.map((z, i) => (
            <div
              key={i}
              className="bg-white rounded-3xl p-6 shadow-sm border-2 transition-transform hover:-translate-y-1"
              style={{ borderColor: `${z.color}55` }}
            >
              <div className="flex items-center justify-between mb-4">
                <span
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                  style={{ background: `${z.color}22` }}
                >
                  {z.icon}
                </span>
                <span
                  className="text-[11px] font-black tracking-widest px-3 py-1 rounded-full text-white"
                  style={{ background: z.color }}
                >
                  ZONE {i + 1}
                </span>
              </div>
              <h3 className="font-extrabold text-slate-900 text-lg mb-1">
                {z.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                {z.desc}
              </p>
              <div className="text-xs font-black" style={{ color: z.color }}>
                {z.xp}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 text-center shadow-sm">
          <h3 className="text-xl font-extrabold text-slate-900 mb-1">
            AI Explorer for now? No stress. Learn &amp; level up! 🚀
          </h3>
          <p className="text-slate-600">
            Hop into Chikoo&apos;s 1-hour interactive snackable prep hub and retake the test as many times as you like to reach AI Maker or AI Master.
          </p>
        </div>
      </div>
    </section>
  );
}

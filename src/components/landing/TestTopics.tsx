import React from 'react';
import { Bot, Database, Cpu, Zap, Sparkles, Brain, ArrowRight } from 'lucide-react';
import { playPopSound } from '../../utils/soundFx';

interface TestTopicsProps {
  onStartTest: () => void;
  onOpenTopicPrep: (topicId?: string) => void;
}

export const TestTopics: React.FC<TestTopicsProps> = ({ onStartTest, onOpenTopicPrep }) => {
  const topics = [
    {
      id: 'ai-basics',
      name: 'AI BASICS',
      emoji: '🤖',
      icon: Bot,
      color: '#4285F4',
      bg: 'bg-[#4285F4]/10',
      border: 'border-[#4285F4]',
      badge: 'Zone 1',
      desc: 'Rules vs patterns, narrow vs general AI, how computers actually learn.',
      xp: '100 XP'
    },
    {
      id: 'data-inputs',
      name: 'DATA',
      emoji: '📊',
      icon: Database,
      color: '#EA4335',
      bg: 'bg-[#EA4335]/10',
      border: 'border-[#EA4335]',
      badge: 'Zone 2',
      desc: 'Datasets, garbage in/garbage out, vector embeddings, and semantic meaning.',
      xp: '120 XP'
    },
    {
      id: 'ai-models',
      name: 'AI MODELS',
      emoji: '🧠',
      icon: Brain,
      color: '#FBBC05',
      bg: 'bg-[#FBBC05]/20',
      border: 'border-[#FBBC05]',
      badge: 'Zone 3',
      desc: 'Neural networks, hidden layers, weights, biases, and computer vision.',
      xp: '140 XP'
    },
    {
      id: 'training-eval',
      name: 'TRAINING',
      emoji: '⚡',
      icon: Zap,
      color: '#34A853',
      bg: 'bg-[#34A853]/10',
      border: 'border-[#34A853]',
      badge: 'Zone 4',
      desc: 'Overfitting, fine-tuning, training splits, and human feedback (RLHF).',
      xp: '150 XP'
    },
    {
      id: 'predictions-prob',
      name: 'PREDICTIONS',
      emoji: '🔮',
      icon: Cpu,
      color: '#8B5CF6',
      bg: 'bg-[#8B5CF6]/10',
      border: 'border-[#8B5CF6]',
      badge: 'Zone 5',
      desc: 'Classification vs regression, probabilities, confidence scores.',
      xp: '130 XP'
    },
    {
      id: 'genai-llms',
      name: 'GENERATIVE AI',
      emoji: '✨',
      icon: Sparkles,
      color: '#2563EB',
      bg: 'bg-[#2563EB]/10',
      border: 'border-[#2563EB]',
      badge: 'Zone 6',
      desc: 'LLMs, tokens, prompt engineering, RAG, and spotting hallucinations.',
      xp: '160 XP'
    },
  ];

  return (
    <section id="topics" className="py-14 md:py-20 bg-[#FFFDF5] relative select-none">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="text-center max-w-xl mx-auto space-y-2.5 mb-12">
          <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EA4335]/10 text-xs font-black text-[#EA4335] uppercase tracking-wide">
            <span>6 GAME-LEVEL ZONES</span>
          </div>
          <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-[#172033]">
            WHAT'S IN THE TEST? 🧠
          </h2>
          <p className="text-sm sm:text-base text-[#172033]/70 font-medium">
            Think you know AI? Prove it across 6 core game zones designed for student builders.
          </p>
        </div>

        {/* Game Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {topics.map((t) => {
            const IconComponent = t.icon;
            return (
              <div
                key={t.id}
                onClick={() => {
                  playPopSound();
                  onOpenTopicPrep(t.id);
                }}
                className="group bg-white rounded-3xl border-3 border-[#172033] p-6 hover:-translate-y-1.5 transition-all duration-200 cursor-pointer shadow-[4px_4px_0px_#172033] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <div className={`w-12 h-12 rounded-2xl ${t.bg} border-2 ${t.border} flex items-center justify-center text-xl group-hover:rotate-6 transition-transform`}>
                      <IconComponent className="w-6 h-6" style={{ color: t.color }} />
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-black text-[#172033]/70 bg-[#FFFDF5] px-2.5 py-1 rounded-lg border border-[#172033]/20">
                      <span>{t.badge}</span>
                      <span>·</span>
                      <span className="text-[#B45309]">{t.xp}</span>
                    </div>
                  </div>

                  <h3 className="font-heading font-black text-xl text-[#172033] mb-1.5 flex items-center gap-2">
                    <span>{t.name}</span>
                    <span>{t.emoji}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#172033]/70 font-medium leading-relaxed">
                    {t.desc}
                  </p>
                </div>

                <div className="pt-3.5 mt-4 border-t border-[#172033]/10 flex items-center justify-between text-xs font-bold text-[#2563EB] group-hover:text-[#1D4ED8]">
                  <span>Quick 2-min Prep →</span>
                  <span className="text-[#172033]/40 font-normal">Free Flash Cards</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action button */}
        <div className="mt-10 text-center">
          <button
            onClick={() => {
              playPopSound();
              onStartTest();
            }}
            className="btn-game-blue px-7 py-3.5 rounded-xl font-heading font-black text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer"
          >
            <span>START THE TEST 🚀</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};

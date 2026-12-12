import { useEffect, useState, useCallback, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Download, Eye, Pin, Lightbulb, CircleCheckBig, NotebookPen,
  Bot, Brain, Database, ListOrdered, Dumbbell, ScanSearch, GitBranch, Workflow,
  Radio, Shapes, Satellite, HardDrive, MessageSquareText, Gauge, TrendingUp, RefreshCw,
  CalendarX, CircleHelp, Footprints, Scale, Users, ClipboardCheck, TriangleAlert, RotateCcw,
  Tag, ListChecks, SlidersHorizontal, Weight, Layers, Zap, Network, TrendingDown,
  type LucideIcon,
} from 'lucide-react';
import type { UnitNotes } from '../data/unitNotes';
import { getQuickNotes, type QuickNotes, type QuickIcon } from '../data/unitQuickNotes';
import { soundManager } from '../lib/sounds';

interface UnitNotesSheetProps {
  notes: UnitNotes;
  open: boolean;
  onClose: () => void;
  /** Optional image shown in the hero (e.g. the unit's Chikoo image). */
  heroImage?: string;
}

const PORTAL_ID = 'unit-notes-portal';

const ICONS: Record<QuickIcon, LucideIcon> = {
  bot: Bot, brain: Brain, database: Database, list: ListOrdered, dumbbell: Dumbbell, scan: ScanSearch,
  branch: GitBranch, workflow: Workflow, radio: Radio, shapes: Shapes, satellite: Satellite, memory: HardDrive,
  message: MessageSquareText, gauge: Gauge, 'trend-up': TrendingUp, refresh: RefreshCw, 'calendar-x': CalendarX,
  help: CircleHelp, footprints: Footprints, scale: Scale, users: Users, check: ClipboardCheck, alert: TriangleAlert,
  rotate: RotateCcw, tag: Tag, 'list-check': ListChecks, sliders: SlidersHorizontal, weight: Weight, layers: Layers,
  zap: Zap, network: Network, 'trend-down': TrendingDown,
};

/** Soft colour per card, cycled so the list doesn't look like one block. */
const TINTS = [
  { bg: '#f3e8ff', fg: '#7c3aed' },
  { bg: '#e0f2fe', fg: '#0284c7' },
  { bg: '#dcfce7', fg: '#16a34a' },
  { bg: '#ffedd5', fg: '#ea580c' },
];

/** Print rules: while the sheet is open, printing shows ONLY the `.un-print` cheat sheet. */
const PRINT_CSS = `
.un-print { display: none; }
@media print {
  @page { size: A4; margin: 12mm 13mm 14mm; }
  html, body { background: #fff !important; height: auto !important; overflow: visible !important; }
  body > *:not(#${PORTAL_ID}) { display: none !important; }
  #${PORTAL_ID} .un-screen { display: none !important; }
  #${PORTAL_ID} .un-print { display: block !important; }
  #${PORTAL_ID} * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .un-avoid-break { break-inside: avoid; page-break-inside: avoid; }
}
`;

function play(sound: string) {
  try {
    soundManager.play(sound as any);
  } catch {
    /* ignore */
  }
}

function firstSentence(text: string | undefined, max = 70): string {
  if (!text) return '';
  const clean = text.replace(/\s+/g, ' ').trim();
  const m = clean.match(/^(.+?[.!?])(\s|$)/);
  let s = m ? m[1] : clean;
  if (s.length > max) s = s.slice(0, s.lastIndexOf(' ', max)) + '…';
  return s;
}

/** Fallback for units that don't have hand-written quick notes yet. */
function deriveQuick(notes: UnitNotes): QuickNotes {
  return {
    hook: notes.tagline,
    ideas: notes.concepts.slice(0, 8).map((c, i) => ({
      term: c.term,
      line: firstSentence(c.explanation),
      eg: firstSentence(c.storyExample, 50),
      icon: (['bot', 'brain', 'database', 'list', 'dumbbell', 'scan', 'branch', 'workflow'] as QuickIcon[])[i % 8],
    })),
    remember: notes.remember.slice(0, 3).map(r => r.title),
    quiz: notes.selfCheck.slice(0, 3).map(q => ({ q: q.question, a: firstSentence(q.answer, 50) })),
  };
}

function QuizCard({ index, q, a }: { index: number; q: string; a: string }) {
  const [shown, setShown] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        play('click');
        setShown(s => !s);
      }}
      className={`w-full text-left rounded-2xl border-2 px-4 py-3.5 transition-colors ${
        shown ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200 active:bg-slate-50'
      }`}
      aria-expanded={shown}
    >
      <p className="font-display font-extrabold text-slate-800 text-[15px] leading-snug">
        <span className="text-violet-500 mr-1.5">{index + 1}.</span>
        {q}
      </p>
      <AnimatePresence initial={false} mode="wait">
        {shown ? (
          <motion.p
            key="a"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-2 flex items-center gap-1.5 text-[14px] font-bold text-emerald-700"
          >
            <CircleCheckBig size={16} className="shrink-0" /> {a}
          </motion.p>
        ) : (
          <motion.p
            key="h"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-2 flex items-center gap-1.5 text-[12px] font-black uppercase tracking-wider text-sky-600"
          >
            <Eye size={14} /> Tap to see answer
          </motion.p>
        )}
      </AnimatePresence>
    </button>
  );
}

/** Printable "Download PDF" version: one clean, spacious page. */
function PrintDocument({ notes, quick }: { notes: UnitNotes; quick: QuickNotes }) {
  const h2: CSSProperties = { fontSize: 12, fontWeight: 900, color: '#6d28d9', textTransform: 'uppercase', letterSpacing: '0.12em', margin: '22px 0 10px' };
  return (
    <div className="un-print bg-white" style={{ fontFamily: 'Nunito, Inter, system-ui, sans-serif', color: '#334155' }}>
      <div className="un-avoid-break" style={{ background: 'linear-gradient(135deg,#7c3aed,#0ea5e9)', color: '#fff', borderRadius: 16, padding: '16px 20px' }}>
        <p style={{ fontSize: 10, fontWeight: 900, letterSpacing: '0.16em', textTransform: 'uppercase', margin: 0, opacity: 0.9 }}>
          Chikoo · Unit {notes.unitNumber} Notes
        </p>
        <h1 style={{ fontSize: 28, fontWeight: 900, margin: '4px 0 2px' }}>{notes.title}</h1>
        <p style={{ fontSize: 14, fontWeight: 700, margin: 0, opacity: 0.95 }}>{quick.hook}</p>
      </div>

      <h2 style={h2}>{quick.ideas.length} big ideas</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {quick.ideas.map((idea, i) => {
          const tint = TINTS[i % TINTS.length];
          return (
            <div key={`${i}-${idea.term}`} className="un-avoid-break" style={{ background: tint.bg, borderRadius: 12, padding: '10px 14px' }}>
              <p style={{ fontSize: 14.5, fontWeight: 900, margin: 0, color: tint.fg }}>
                {i + 1}. {idea.term}
              </p>
              <p style={{ fontSize: 12.5, fontWeight: 700, margin: '4px 0 0', color: '#1e293b', lineHeight: 1.4 }}>{idea.line}</p>
              <p style={{ fontSize: 11.5, margin: '4px 0 0', color: '#64748b', lineHeight: 1.4 }}>e.g. {idea.eg}</p>
            </div>
          );
        })}
      </div>

      <h2 style={h2}>Remember</h2>
      <div className="un-avoid-break" style={{ background: '#fef9c3', borderRadius: 12, padding: '10px 16px' }}>
        {quick.remember.map((r, i) => (
          <p key={i} style={{ fontSize: 13, fontWeight: 800, margin: i ? '6px 0 0' : 0, color: '#713f12' }}>
            ★ {r}
          </p>
        ))}
      </div>

      <h2 style={h2}>Quick quiz</h2>
      <div className="un-avoid-break">
        {quick.quiz.map((item, i) => (
          <p key={i} style={{ fontSize: 13, margin: i ? '8px 0 0' : 0, lineHeight: 1.45 }}>
            <b style={{ color: '#1e1b4b' }}>
              {i + 1}. {item.q}
            </b>
            <br />
            <span style={{ color: '#047857', fontWeight: 700 }}>→ {item.a}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

export default function UnitNotesSheet({ notes, open, onClose, heroImage }: UnitNotesSheetProps) {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const quick = getQuickNotes(notes.key) ?? deriveQuick(notes);

  useEffect(() => {
    let el = document.getElementById(PORTAL_ID);
    let created = false;
    if (!el) {
      el = document.createElement('div');
      el.id = PORTAL_ID;
      document.body.appendChild(el);
      created = true;
    }
    setContainer(el);
    return () => {
      if (created && el && el.parentNode) el.parentNode.removeChild(el);
      setContainer(null);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleDownload = useCallback(() => {
    play('click');
    const prevTitle = document.title;
    // Browsers use the document title as the default PDF file name.
    document.title = `Chikoo - Unit ${notes.unitNumber} Notes - ${notes.title.replace(/[’']/g, '')}`;
    const restore = () => {
      document.title = prevTitle;
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    setTimeout(() => {
      window.print();
      // Some mobile browsers never fire afterprint.
      setTimeout(restore, 1500);
    }, 50);
  }, [notes]);

  if (!container) return null;

  return createPortal(
    <>
      {open && <style>{PRINT_CSS}</style>}
      <AnimatePresence>
        {open && (
          <motion.div
            key="unit-notes-sheet"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="un-screen fixed inset-0 z-[900] bg-[#f8f7ff] flex flex-col font-sans text-slate-800"
            role="dialog"
            aria-modal="true"
            aria-label={`Unit ${notes.unitNumber} notes: ${notes.title}`}
          >
            {/* Top bar */}
            <div
              className="shrink-0 bg-white/95 backdrop-blur border-b border-slate-200/70 px-3 py-2.5 flex items-center gap-2.5"
              style={{ paddingTop: 'max(0.625rem, env(safe-area-inset-top))' }}
            >
              <button
                type="button"
                onClick={() => {
                  play('click');
                  onClose();
                }}
                className="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center active:scale-95 transition-transform shrink-0"
                aria-label="Close notes"
              >
                <ArrowLeft size={17} className="stroke-[2.5px]" />
              </button>
              <p className="flex-1 min-w-0 font-display font-black text-[15px] truncate">Unit {notes.unitNumber} Notes</p>
              <button
                type="button"
                onClick={handleDownload}
                className="shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-violet-600 text-white font-display font-black text-[12px] shadow-[0_3px_0_#5b21b6] active:translate-y-[2px] active:shadow-none transition-all"
              >
                <Download size={14} strokeWidth={2.75} /> PDF
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain">
              <div className="max-w-md mx-auto px-5 pt-5 pb-10 space-y-8">
                {/* Hero: title + one line, nothing else */}
                <section className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-violet-600 via-violet-500 to-sky-500 text-white px-5 py-5 shadow-[0_10px_28px_rgba(124,58,237,0.28)]">
                  <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10" />
                  <div className="relative flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest">
                        <NotebookPen size={11} /> Unit {notes.unitNumber}
                      </span>
                      <h1 className="font-display font-black text-[26px] leading-[1.05] mt-2.5 tracking-tight">{notes.title}</h1>
                      <p className="mt-2 text-[15px] font-bold text-white/90 leading-snug">{quick.hook}</p>
                    </div>
                    {heroImage ? (
                      <img
                        src={heroImage}
                        alt=""
                        className="w-[72px] h-[72px] object-contain shrink-0 drop-shadow-lg"
                        onError={e => ((e.currentTarget as HTMLImageElement).style.display = 'none')}
                      />
                    ) : null}
                  </div>
                </section>

                {/* Big ideas: one line + tiny example each */}
                <section>
                  <h2 className="flex items-center gap-2 font-display font-black text-[18px] text-slate-800 mb-4 px-1">
                    <Lightbulb size={20} className="text-violet-600" /> {quick.ideas.length} big ideas
                  </h2>
                  <div className="space-y-3">
                    {quick.ideas.map((idea, i) => {
                      const Icon = ICONS[idea.icon] ?? Lightbulb;
                      const tint = TINTS[i % TINTS.length];
                      return (
                        <motion.div
                          key={`${i}-${idea.term}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.04 * i, duration: 0.25 }}
                          className="flex items-start gap-3.5 rounded-[20px] bg-white px-4 py-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)]"
                        >
                          <span className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style={{ background: tint.bg, color: tint.fg }}>
                            <Icon size={22} strokeWidth={2.4} />
                          </span>
                          <div className="flex-1 min-w-0 pt-0.5">
                            <p className="font-display font-black text-[16px] leading-tight" style={{ color: tint.fg }}>
                              {idea.term}
                            </p>
                            <p className="mt-1 text-[15px] font-semibold text-slate-700 leading-snug">{idea.line}</p>
                            <p className="mt-1.5 text-[13px] text-slate-500 leading-snug">e.g. {idea.eg}</p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </section>

                {/* Remember: 3 lines */}
                <section>
                  <h2 className="flex items-center gap-2 font-display font-black text-[18px] text-slate-800 mb-4 px-1">
                    <Pin size={20} className="text-amber-500" /> Remember
                  </h2>
                  <div className="rounded-[20px] bg-amber-50 border-2 border-amber-100 px-4 py-4 space-y-3">
                    {quick.remember.map((r, i) => (
                      <p key={i} className="flex items-start gap-2.5 text-[15px] font-bold text-amber-950 leading-snug">
                        <span className="text-amber-500 shrink-0">★</span> {r}
                      </p>
                    ))}
                  </div>
                </section>

                {/* Quick quiz: 3 tap-to-reveal */}
                <section>
                  <h2 className="flex items-center gap-2 font-display font-black text-[18px] text-slate-800 mb-4 px-1">
                    <CircleCheckBig size={20} className="text-emerald-600" /> Quick quiz
                  </h2>
                  <div className="space-y-3">
                    {quick.quiz.map((item, i) => (
                      <QuizCard key={`${notes.key}-${i}`} index={i} q={item.q} a={item.a} />
                    ))}
                  </div>
                </section>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full h-13 py-3.5 rounded-2xl bg-violet-600 text-white font-display font-black text-[15px] tracking-wide shadow-[0_4px_0_#5b21b6] active:translate-y-[3px] active:shadow-none transition-all flex items-center justify-center gap-2"
                >
                  <Download size={18} strokeWidth={2.75} /> Download PDF
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {open && <PrintDocument notes={notes} quick={quick} />}
    </>,
    container
  );
}

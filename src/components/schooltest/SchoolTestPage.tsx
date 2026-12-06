import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Loader2, RefreshCw, School, Pencil } from 'lucide-react';
import type { UserTestResult } from '../../typesLandingTest';
import { FREE_TEST_TOTAL, type FreeTestProfile } from '../../lib/freeCertificate';
import {
  clearPending, clearSchool, cleanSchoolName, loadPending, loadSchool, savePending, saveSchool,
  submitSchoolTest, validateSchoolName, SCHOOL_NAME_MAX, type PendingSchoolResult,
} from '../../lib/schoolTest';
import FreeTestOnboarding from '../freetest/FreeTestOnboarding';
import NotFoundPage from '../NotFoundPage';

const AITestView = lazy(() => import('../AITestView'));

type Stage = 'school' | 'student' | 'test' | 'saving' | 'saved' | 'error';

const BTN_PRIMARY =
  'w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#172033] bg-[#2563EB] px-5 text-base font-black text-white shadow-[3px_3px_0px_#172033] active:translate-y-0.5 cursor-pointer';
const BTN_SECONDARY =
  'w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#172033] bg-white px-5 text-base font-black text-[#172033] hover:bg-[#FFE9B8] cursor-pointer';

interface Props {
  onExit: () => void;
}

/**
 * Team-only flow: school name -> student info -> 15 questions -> "Score saved".
 * No certificate is shown. School name is remembered between students.
 */
export default function SchoolTestPage({ onExit }: Props) {
  const [school, setSchool] = useState<string>(() => loadSchool());
  const [stage, setStage] = useState<Stage>(() => (loadSchool() ? 'student' : 'school'));
  const [student, setStudent] = useState<FreeTestProfile | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [unsaved, setUnsaved] = useState<PendingSchoolResult | null>(null);
  const [pendingFromBefore, setPendingFromBefore] = useState<PendingSchoolResult | null>(() => loadPending());
  const [error, setError] = useState<{ message: string; retryable: boolean; notTeam: boolean } | null>(null);
  const [savedFor, setSavedFor] = useState<{ name: string; school: string } | null>(null);

  const savingRef = useRef(false);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const save = useCallback(async (p: PendingSchoolResult) => {
    if (savingRef.current) return; // no double submit
    savingRef.current = true;
    setUnsaved(p);
    setError(null);
    setStage('saving');
    try {
      const res = await submitSchoolTest(p);
      if (!mountedRef.current) return;
      if ('code' in res) {
        if (!res.retryable) { clearPending(); setPendingFromBefore(null); }
        setError({ message: res.message, retryable: res.retryable, notTeam: res.code === 'not_team_member' });
        setStage('error');
      } else {
        clearPending();
        setPendingFromBefore(null);
        setUnsaved(null);
        setSavedFor({ name: p.name, school: p.school });
        setStage('saved');
      }
    } finally {
      savingRef.current = false;
    }
  }, []);

  const handleSchool = (name: string) => {
    const clean = cleanSchoolName(name);
    saveSchool(clean);
    setSchool(clean);
    setStage('student');
  };

  const changeSchool = () => {
    clearSchool();
    setSchool('');
    setStudent(null);
    setStage('school');
  };

  const handleStudent = (p: FreeTestProfile) => {
    setStudent(p);
    setAttempt((n) => n + 1); // fresh 15 questions for every student
    setStage('test');
  };

  const handleFinish = (result: UserTestResult) => {
    if (!student) return;
    const pending: PendingSchoolResult = {
      ...student,
      school,
      correct: result.correctCount,
      total: FREE_TEST_TOTAL,
      savedAt: Date.now(),
    };
    savePending(pending); // keep the score safe first, then try the DB
    void save(pending);
  };

  const nextStudent = () => {
    setStudent(null);
    setSavedFor(null);
    setUnsaved(null);
    setError(null);
    setStage('student'); // school name is kept
  };

  if (stage === 'school') {
    return <SchoolStep initial={school} onSubmit={handleSchool} onBack={onExit} />;
  }

  if (stage === 'student') {
    return (
      <div className="fixed inset-0 z-[999] overflow-y-auto bg-[#FFFDF5] text-[#172033]">
        <FreeTestOnboarding
          title="School Test"
          subtitle="15 questions. Score save hoga, certificate class group mein milega."
          submitLabel="Start test"
          onSubmit={handleStudent}
          onBack={onExit}
          topSlot={
            <div className="space-y-3">
              <SchoolBadge school={school} onChange={changeSchool} />
              {pendingFromBefore && (
                <section aria-label="Unsaved score" className="space-y-3 rounded-3xl border-2 border-[#172033] bg-[#FFE9B8] p-4">
                  <p className="text-sm font-bold">
                    Pichla score save nahi hua: {pendingFromBefore.name} ({pendingFromBefore.correct}/{pendingFromBefore.total}) · {pendingFromBefore.school}
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button type="button" onClick={() => void save(pendingFromBefore)} className={BTN_PRIMARY}>
                      <RefreshCw className="h-5 w-5" aria-hidden="true" /> Save karo
                    </button>
                    <button type="button" onClick={() => { clearPending(); setPendingFromBefore(null); }} className={BTN_SECONDARY}>
                      Discard
                    </button>
                  </div>
                </section>
              )}
            </div>
          }
        />
      </div>
    );
  }

  if (stage === 'test' && student) {
    return (
      <div className="fixed inset-0 z-[999] overflow-y-auto bg-[#FFFDF5] text-[#172033]">
        <Suspense fallback={<Message busy title="Test ready ho raha hai…" />}>
          <AITestView
            key={attempt}
            user={{ name: student.name, email: '' }}
            onFinishTest={handleFinish}
            onExit={() => setStage('student')}
          />
        </Suspense>
      </div>
    );
  }

  if (stage === 'saving') return <Message busy title="Score save ho raha hai…" />;

  if (stage === 'error') {
    if (error?.notTeam) return <NotFoundPage onGoHome={onExit} />;
    return (
      <Message title="Score save nahi hua">
        <p role="alert" className="text-base font-semibold">{error?.message}</p>
        {error?.retryable && unsaved && (
          <p className="text-sm font-semibold opacity-75">
            {unsaved.name} ka score ({unsaved.correct}/{unsaved.total}) is phone par safe hai.
          </p>
        )}
        <div className="flex flex-col gap-3 pt-2">
          {error?.retryable && unsaved && (
            <button type="button" onClick={() => void save(unsaved)} className={BTN_PRIMARY}>
              <RefreshCw className="h-5 w-5" aria-hidden="true" /> Retry
            </button>
          )}
          <button type="button" onClick={nextStudent} className={BTN_SECONDARY}>Wapas student info par</button>
        </div>
      </Message>
    );
  }

  if (stage === 'saved') {
    return (
      <Message title="Score saved">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
          <Check className="h-8 w-8 text-emerald-600" aria-hidden="true" />
        </div>
        <p className="text-base font-bold">Certificate class group mein issue hoga.</p>
        {savedFor && (
          <p className="text-sm font-semibold opacity-75">{savedFor.name} · {savedFor.school}</p>
        )}
        <div className="flex flex-col gap-3 pt-2">
          <button type="button" onClick={nextStudent} className={BTN_PRIMARY}>
            Next student <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={changeSchool} className={BTN_SECONDARY}>Change school</button>
          <button type="button" onClick={onExit} className="min-h-[44px] text-sm font-bold opacity-70 hover:opacity-100">
            Back to app
          </button>
        </div>
      </Message>
    );
  }

  return <Message busy title="Loading…" />;
}

/* ------------------------------------------------------------------ pieces */

function SchoolBadge({ school, onChange }: { school: string; onChange: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#172033] bg-white px-4 py-3">
      <div className="flex min-w-0 items-center gap-2">
        <School className="h-5 w-5 shrink-0 text-[#2563EB]" aria-hidden="true" />
        <span className="truncate text-sm font-extrabold">{school}</span>
      </div>
      <button type="button" onClick={onChange}
        className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-black text-[#2563EB] underline underline-offset-2">
        <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Change school
      </button>
    </div>
  );
}

function SchoolStep({ initial, onSubmit, onBack }: { initial: string; onSubmit: (n: string) => void; onBack: () => void }) {
  const [name, setName] = useState(initial);
  const [touched, setTouched] = useState(false);
  const err = validateSchoolName(name);
  return (
    <div className="fixed inset-0 z-[999] overflow-y-auto bg-[#FFFDF5] text-[#172033]">
      <main className="flex min-h-full w-full justify-center px-4 py-6">
        <div className="w-full max-w-md space-y-5">
          <button type="button" onClick={onBack} className="min-h-[44px] text-sm font-bold opacity-80 hover:opacity-100">← Back</button>
          <header>
            <h1 className="text-2xl font-black leading-tight">School Test</h1>
            <p className="text-sm font-semibold opacity-75">Pehle school ka naam daalo. Har student ke saath save hoga.</p>
          </header>
          <form
            noValidate
            onSubmit={(e) => { e.preventDefault(); setTouched(true); if (!err) onSubmit(name); }}
            className="space-y-4 rounded-3xl border-2 border-[#172033] bg-white p-5 shadow-[4px_4px_0px_#172033]"
          >
            <label htmlFor="school-name" className="block text-sm font-extrabold">School ka naam</label>
            <input
              id="school-name"
              type="text"
              value={name}
              maxLength={SCHOOL_NAME_MAX}
              autoFocus
              placeholder="e.g. Delhi Public School, Gurugram"
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched(true)}
              aria-invalid={touched && !!err}
              className={`min-h-[48px] w-full rounded-2xl border-2 bg-white px-4 text-base font-semibold focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/40 ${touched && err ? 'border-[#B3261E]' : 'border-[#172033]'}`}
            />
            {touched && err && <p role="alert" className="text-sm font-bold text-[#B3261E]">{err}</p>}
            <button type="submit" disabled={!!err}
              className={`${BTN_PRIMARY} ${err ? '!cursor-not-allowed !border-[#172033] !bg-[#E5E7EB] !text-[#4B5563] !shadow-none' : ''}`}>
              Aage badho <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

function Message({ title, busy, children }: { title: string; busy?: boolean; children?: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[999] overflow-y-auto bg-[#FFFDF5] text-[#172033]">
      <main className="flex min-h-full w-full items-center justify-center px-4 py-8">
        <div className="w-full max-w-md space-y-4 rounded-3xl border-2 border-[#172033] bg-white p-6 text-center shadow-[4px_4px_0px_#172033]"
          role={busy ? 'status' : undefined} aria-live="polite">
          {busy && <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#2563EB]" aria-hidden="true" />}
          <h1 className="text-xl font-black">{title}</h1>
          {children}
        </div>
      </main>
    </div>
  );
}

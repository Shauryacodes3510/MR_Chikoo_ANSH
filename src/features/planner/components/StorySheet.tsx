import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronLeft, Copy, FileText, Lock, Share2, Smartphone, Video } from 'lucide-react';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { ProfileFullScreenSheet } from '../../../components/profile/ProfileOverlay';
import { isAndroidApp } from '../../../lib/appPlatform';
import { copyText, downloadBlob, shareFile } from '../../../lib/certificateShare';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import type { BoardGoal, BoardLabels } from '../board/boardTypes';
import { boardWords } from '../board/boardWords';
import { a4PdfBlob, canMakeVideo, storyBlob, videoBlob, wallpaperBlob, type BoardExportInput } from '../board/exports';
import { WINTER_ROOT } from '../winter/Winter';
import { CONTEST, buildStoryCaption, contestOpen, istToday } from '../contest';

export interface StorySheetProps {
  open: boolean;
  onClose: () => void;
  goals: BoardGoal[];
  styleId: string;
  firstName: string;
  word: string;
  tasksDone: number;
  todayDone: number;
  todayTotal: number;
  paid: boolean;
  onNeedAccess: () => void;
}

type Extra = 'wallpaper' | 'a4' | 'video';
const STORY_FILE = 'my-2027-story.png';
const PRIMARY =
  'flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#8B35E8] px-4 py-3 font-display text-[16px] font-black text-white shadow-[0_4px_0_#6420AE] transition active:translate-y-1 active:shadow-none disabled:cursor-default disabled:opacity-60';

export default function StorySheet({ open, onClose, ...rest }: StorySheetProps) {
  const { t } = useTranslation();
  return (
    <ProfileFullScreenSheet
      open={open}
      onClose={onClose}
      title={t('Your story')}
      titleId="planner-story-title"
      closeLabel={t('Close')}
      backIcon={<ChevronLeft size={24} />}
      className={WINTER_ROOT}
    >
      <StoryBody onClose={onClose} {...rest} />
    </ProfileFullScreenSheet>
  );
}

/** Mounted only while the sheet is open, so nothing is drawn before that. */
function StoryBody({ onClose, goals, styleId, firstName, word, tasksDone, todayDone, todayTotal, paid, onNeedAccess }: Omit<StorySheetProps, 'open'>) {
  const { t } = useTranslation();
  const [story, setStory] = useState<{ blob: Blob; url: string } | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState<Extra | null>(null);
  const [filmed, setFilmed] = useState(0);
  const alive = useRef(true);
  const filming = useRef<AbortController | null>(null);

  const input = useMemo<BoardExportInput>(() => {
    const labels: BoardLabels = {
      progress: tasksDone > 1 ? t('{count} tasks done', { count: tasksDone }) : tasksDone === 1 ? t('First task done') : t('My plan is ready'),
      ...boardWords(t, firstName, word, { done: todayDone, total: todayTotal }),
    };
    return { goals, styleId, firstName, tasksDone, labels };
  }, [goals, styleId, firstName, word, tasksDone, todayDone, todayTotal, t]);
  // Parents often pass a new array with the same goals: don't draw the story again for that.
  const inputKey = JSON.stringify(input);
  const caption = buildStoryCaption({ tasksDone }, t);
  const contest = contestOpen(istToday());

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      filming.current?.abort();
    };
  }, []);

  // Ready before the tap: the share sheet only opens straight from a tap.
  useEffect(() => {
    let live = true;
    let url = '';
    setStory(null);
    setFailed(false);
    storyBlob(input).then(
      (blob) => {
        if (!live) return;
        url = URL.createObjectURL(blob);
        setStory({ blob, url });
      },
      () => live && setFailed(true)
    );
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputKey, attempt]);

  const save = (blob: Blob, filename: string) => {
    if (isAndroidApp()) {
      // The Android app can't save files from the page yet.
      setMessage(t('Saving is not available in the app yet. Take a screenshot, or open mrchikoo.com in Chrome.'));
      return;
    }
    downloadBlob(blob, filename);
    setMessage(t('Saved. Look in your downloads or photos.'));
  };

  const share = async () => {
    if (!story || sharing) return;
    setSharing(true);
    setMessage('');
    try {
      const outcome = await shareFile({ blob: story.blob, filename: STORY_FILE, title: t('My 2027 vision board'), text: caption });
      if (outcome === 'text-only' || outcome === 'unsupported') save(story.blob, STORY_FILE);
    } catch {
      save(story.blob, STORY_FILE);
    } finally {
      if (alive.current) setSharing(false);
    }
  };

  const copy = async () => {
    const ok = await copyText(caption);
    if (!alive.current) return;
    setCopied(ok);
    if (!ok) setMessage(t('Could not copy. Press and hold the caption to copy it.'));
  };

  const runExtra = async (kind: Extra) => {
    if (!paid) {
      onNeedAccess();
      return;
    }
    if (busy) return;
    setBusy(kind);
    setMessage('');
    try {
      if (kind === 'wallpaper') {
        const blob = await wallpaperBlob(input);
        if (alive.current) save(blob, 'my-2027-wallpaper.png');
      } else if (kind === 'a4') {
        const blob = await a4PdfBlob(input);
        if (alive.current) save(blob, 'my-2027-board-a4.pdf');
      } else {
        const control = new AbortController();
        filming.current = control;
        setFilmed(0);
        const blob = await videoBlob(input, {
          signal: control.signal,
          onProgress: (share01) => alive.current && setFilmed(Math.floor(share01 * 10) * 10),
        });
        if (!alive.current) return;
        if (blob) save(blob, `my-2027-board.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`);
        else setMessage(t('The video could not be made. Keep this screen open and try again.'));
      }
    } catch {
      if (alive.current) setMessage(t('That did not work. Please try again.'));
    } finally {
      if (alive.current) setBusy(null);
    }
  };

  const extras: { kind: Extra; label: string; icon: typeof Lock }[] = [
    { kind: 'wallpaper', label: t('Phone wallpaper'), icon: Smartphone },
    { kind: 'a4', label: t('A4 page to print'), icon: FileText },
    ...(canMakeVideo() ? [{ kind: 'video' as const, label: t('Live video'), icon: Video }] : []),
  ];

  return (
    <div className="mx-auto w-full max-w-md space-y-4 px-4 pt-4 font-sans">
      <div className="mx-auto aspect-[9/16] w-[62%] max-w-[250px] overflow-hidden rounded-2xl bg-[#8B35E8]/15 shadow-lg">
        {story ? (
          <img src={story.url} alt={t('Your story picture')} className="h-full w-full object-cover" />
        ) : (
          <div className={`flex h-full flex-col items-center justify-center gap-3 p-4 text-center text-[14px] font-semibold ${MUTED}`} role="status">
            {failed ? (
              <>
                {t('Your picture could not be made.')}
                <button type="button" onClick={() => setAttempt((n) => n + 1)} className="min-h-11 cursor-pointer rounded-xl px-4 font-black text-[#8B35E8] dark:text-purple-300">
                  {t('Try again')}
                </button>
              </>
            ) : (
              t('Making your story...')
            )}
          </div>
        )}
      </div>

      {contest && (
        <section className={`${CARD} space-y-1.5 p-4`}>
          <h4 className="font-display text-[16px] font-black leading-snug">{t(CONTEST.title)}</h4>
          <p className={`text-[13px] leading-relaxed ${MUTED}`}>{t(CONTEST.rules)} {t(CONTEST.ends)}</p>
        </section>
      )}

      <div className="space-y-3">
        <button type="button" onClick={share} disabled={!story || sharing} className={PRIMARY}>
          <Share2 size={19} /> {t('Share')}
        </button>
        <section className={`${CARD} p-4`}>
          <p className="select-text whitespace-pre-line break-words text-[13px] leading-relaxed">{caption}</p>
          <button
            type="button"
            onClick={copy}
            className="mt-3 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E8ECF3] text-[14px] font-black text-[#8B35E8] transition active:scale-[0.98] dark:border-slate-700 dark:text-purple-300"
          >
            {copied ? <Check size={17} className="text-[#10b981]" /> : <Copy size={17} />} {copied ? t('Copied') : t('Copy caption')}
          </button>
          <p className={`mt-3 text-[13px] leading-relaxed ${MUTED}`}>
            {t('Our app cannot tag anyone on Instagram. Add the tag {handle} yourself before you post.', { handle: CONTEST.handle })}
          </p>
        </section>
        <p className={`px-1 text-[13px] leading-relaxed ${MUTED}`}>{t(contest ? CONTEST.under18 : 'Under 18? Ask a parent before you post.')}</p>
        <p role="status" aria-live="polite" className="px-1 text-[13px] font-semibold empty:hidden">{message}</p>
      </div>

      <section className={`${CARD} divide-y divide-[#E8ECF3] overflow-hidden dark:divide-slate-800`}>
        {extras.map(({ kind, label, icon: Icon }) => (
          <button
            key={kind}
            type="button"
            onClick={() => runExtra(kind)}
            disabled={busy !== null}
            aria-label={paid ? label : t('{item}, locked', { item: label })}
            className="flex min-h-[52px] w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-[15px] font-bold transition active:bg-slate-50 disabled:cursor-default dark:active:bg-white/5"
          >
            <Icon size={20} className="shrink-0 text-[#8B35E8] dark:text-purple-300" />
            <span className="min-w-0 flex-1">{label}</span>
            {!paid && <Lock size={15} className={MUTED} />}
            {busy === kind && (
              <span className={`text-[13px] font-semibold ${MUTED}`}>{kind === 'video' ? t('Filming {percent}%', { percent: filmed }) : t('Making it...')}</span>
            )}
          </button>
        ))}
      </section>

      <button type="button" onClick={onClose} className={`min-h-11 w-full cursor-pointer text-[15px] font-bold ${MUTED}`}>
        {t('Not now')}
      </button>
    </div>
  );
}

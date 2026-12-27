import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Instagram, MessageCircle, QrCode, Send } from 'lucide-react';
import { useApp } from '../state';
import { errorText, type ShareQr } from '../backend/types';
import { celebrate } from '../lib/feel';
import { dayLabel, inr, timeOf } from '../lib/format';
import { drawStory, readQr, type QrSource } from '../lib/qrCard';
import { saveFile, sharePicture, sharesDirectly, type ShareTarget } from '../lib/share';
import { Art, Button, ErrorLine, Money, Page, Problem, Skeleton, Sparkles, TopBar } from '../ui';

const CHECK_MS = 30_000;

/** The volunteer's permanent QR: any amount, any number of people. */
export default function MyQr() {
  const { backend, data, onLive, toast } = useApp();
  const [mine, setMine] = useState<ShareQr | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [picture, setPicture] = useState<{ file: File; preview: string } | null>(null);
  const [cardError, setCardError] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(0);
  const count = useRef<number | null>(null);

  const load = useCallback(async () => {
    try {
      const next = await backend.rpc<ShareQr>('volunteer_share_qr');
      if (count.current !== null && next.count > count.current) { celebrate(); toast(`${inr(next.recent[0].amount_paise)} received!`); }
      count.current = next.count;
      setMine(next);
      setError(null);
    } catch (err) { setError(err); }
  }, [backend, toast]);

  const made = !!mine?.qr;
  useEffect(() => {
    void load();
    return onLive((e) => { if (e.type === 'notification' || e.type === 'connected') void load(); });
  }, [load, onLive]);
  useEffect(() => {
    if (!made) return;
    // Payments arrive by webhook. This asks Razorpay as well, in case one is late.
    const check = async () => {
      if (document.visibilityState !== 'visible') return;
      await backend.api('/share-qr/check').catch(() => {});
      void load();
    };
    void check();
    const t = window.setInterval(check, CHECK_MS);
    document.addEventListener('visibilitychange', check);
    return () => { window.clearInterval(t); document.removeEventListener('visibilitychange', check); };
  }, [made, backend, load]);

  // Drawn before anyone taps: a phone opens its share list only right after a tap, not after a wait.
  const text = mine?.qr?.upi_text ?? null;
  const name = data?.me.name;
  const code = data?.me.code;
  useEffect(() => {
    if (!made || !code) return;
    let gone = false;
    let preview = '';
    setCardError(null);
    void (async () => {
      try {
        // Written out each time, so that a live build drops the demo text.
        const qr: QrSource = import.meta.env.VITE_VOLUNTEER_MODE === 'demo' ? { text: 'DEMO ONLY. This is not a payment code. Mr Chikoo Volunteers.' }
          : text ? { text } : await readQr((await backend.api<{ image: string }>('/share-qr/image')).image);
        const file = new File([await drawStory(qr, import.meta.env.VITE_VOLUNTEER_MODE === 'demo')], `mr-chikoo-qr-${code}.png`, { type: 'image/png' });
        if (gone) return;
        preview = URL.createObjectURL(file);
        setPicture({ file, preview });
      } catch (err) { if (!gone) setCardError(err); }
    })();
    return () => { gone = true; if (preview) URL.revokeObjectURL(preview); };
  }, [made, text, code, backend, attempt]);

  const generate = async () => {
    setBusy(true);
    setError(null);
    try { await backend.api('/share-qr'); await load(); } catch (err) { setError(err); } finally { setBusy(false); }
  };
  const share = async (file: File, target: ShareTarget, savedText: string) => {
    try {
      const result = await sharePicture(file, target);
      if (result === 'saved') toast(savedText);
      if (result === 'missing') toast(`${target === 'whatsapp' ? 'WhatsApp' : 'Instagram'} is not on this phone.`);
    } catch { toast('That did not work. Please try again.'); }
  };
  const download = async (file: File) => {
    const ok = await saveFile(file).catch(() => false);
    toast(ok ? 'QR code saved' : 'That did not work. Please try again.');
  };

  if (!mine) return <Page><TopBar title="My QR code" back="/" />{error ? <Problem error={error} onRetry={load} /> : <Skeleton className="mt-6 h-96" />}</Page>;

  if (!mine.qr) {
    return (
      <Page>
        <TopBar title="My QR code" back="/" />
        <section className="mt-6 rounded-[22px] bg-lav px-6 py-8 text-center">
          <div className="relative mx-auto w-[150px]"><Art name="gift" className="w-full" /><Sparkles at={[[92, 4, 18], [-6, 30, 14, 'purple']]} /></div>
          <h2 className="mt-4 text-[26px] leading-tight font-extrabold tracking-tight">One QR code, always yours</h2>
          <p className="mx-auto mt-2 max-w-[290px] text-[17px] font-medium text-soft">Share it with anyone. Many people can pay, each with any amount, and every payment counts for you.</p>
        </section>
        <div className="mt-auto flex flex-col gap-3 pt-6">
          {error ? <ErrorLine>{errorText(error)}</ErrorLine> : null}
          <Button icon={QrCode} busy={busy} onClick={generate}>Generate my QR code</Button>
        </div>
      </Page>
    );
  }

  return (
    <Page className="gap-4">
      <TopBar title="My QR code" back="/" />
      {cardError ? <Problem error={cardError} onRetry={() => setAttempt((n) => n + 1)} /> : picture ? (
        <img src={picture.preview} alt={`Permanent UPI QR code of ${name}. Scan with any UPI app.`} className="mx-auto w-full max-w-[270px] rounded-[22px] border-[1.5px] border-line" />
      ) : <Skeleton className="mx-auto aspect-[9/16] w-full max-w-[270px]" />}

      <div className="grid grid-cols-3 gap-2.5">
        {([['WhatsApp story', MessageCircle, () => share(picture!.file, 'whatsapp', 'Saved. Add it to your WhatsApp status.')],
          ['Instagram story', Instagram, () => share(picture!.file, 'instagram_story', 'Saved. Add it to your Instagram story.')],
          ['Download PNG', Download, () => download(picture!.file)]] as const).map(([label, Icon, run]) => (
          <button key={label} type="button" disabled={!picture} onClick={run}
            className="flex min-h-[88px] flex-col items-center justify-center gap-1.5 rounded-[18px] bg-lav px-1 text-center text-[14.5px] leading-tight font-bold text-brand-dark transition duration-150 active:scale-[0.97] disabled:opacity-55">
            <Icon className="size-7" strokeWidth={2} aria-hidden />{label}
          </button>
        ))}
      </div>
      <p className="-mt-1 text-center text-[14px] font-medium text-soft">{sharesDirectly() ? 'In WhatsApp, choose “My status” and send.' : 'In the list that opens, choose WhatsApp and “My status”, or Instagram and “Story”.'}</p>
      <Button kind="outline" icon={Send} disabled={!picture} onClick={() => share(picture!.file, 'any', 'QR code saved. You can send it to anyone.')}>Send to someone</Button>

      <section aria-label="Raised with this QR code" className="grid grid-cols-2 gap-3">
        <div className="rounded-[18px] bg-peach px-5 py-3"><p className="text-[16px] font-medium">Raised with this</p>
          <p className="text-[26px] leading-tight font-extrabold tracking-tight"><Money paise={mine.raised_paise} /></p></div>
        <div className="rounded-[18px] bg-lav px-5 py-3"><p className="text-[16px] font-medium">Payments</p>
          <p className="text-[26px] leading-tight font-extrabold tracking-tight">{mine.count}</p></div>
      </section>
      <section>
        <h2 className="text-[19px] font-bold">Latest payments</h2>
        {mine.recent.length === 0 ? <p className="py-5 text-center font-medium text-soft">Payments to this QR code will appear here.</p> : (
          <ul className="mt-2 rounded-[18px] border-[1.5px] border-line bg-white px-4">
            {mine.recent.map((d) => (
              <li key={d.id} className="flex items-center justify-between border-b border-[#d9cfe6] py-3 last:border-0">
                <span className="font-medium text-soft">{dayLabel(d.received_at)}, {timeOf(d.received_at)}{d.refunded_paise > 0 && ' (refunded)'}</span>
                <span className="text-[18px] font-extrabold">{inr(d.amount_paise - d.refunded_paise)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      {import.meta.env.VITE_VOLUNTEER_MODE === 'demo' && backend.demo && (
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-dashed border-[#b9a6d4] p-2 text-[13px] font-semibold text-soft">
          Demo:{[10100, 50000].map((p) => <button key={p} type="button" className="min-h-9 rounded-full bg-lav px-3 text-brand" onClick={() => backend.demo!.payShare(p)}>Someone pays {inr(p)}</button>)}
        </div>
      )}
    </Page>
  );
}

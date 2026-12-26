import { useEffect, useState } from 'react';
import { Delete } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useApp } from '../state';
import { errorText } from '../backend/types';
import { rupees } from '../lib/format';
import { buzz } from '../lib/feel';
import { Art, Button, Chips, ErrorLine, Page, Sparkles, TopBar } from '../ui';

const MAX = 1_00_00_000;

export default function DailyTarget() {
  const { data, backend, refresh, toast } = useApp();
  const navigate = useNavigate();
  const [amount, setAmount] = useState<number | null>(null);
  const [fresh, setFresh] = useState(true);               // the first digit replaces the old amount
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const value = amount ?? (data?.today.target_paise ?? 0) / 100;

  const press = (key: string) => {
    buzz(8);
    setError(null);
    if (key === 'del') setAmount(Math.floor(value / 10));
    else {
      const next = fresh ? Number(key) : value * 10 + Number(key);
      if (next <= MAX) setAmount(next);
    }
    setFresh(false);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const save = async () => {
    setBusy(true);
    try {
      await backend.rpc('volunteer_set_daily_target', { p_amount_paise: value * 100 });
      await refresh();
      toast('Target saved');
      navigate(-1);
    } catch (err) { setError(err); setBusy(false); }
  };

  return (
    <Page>
      <TopBar title="Daily target" back={() => navigate(-1)} />
      <div className="relative mx-auto w-[196px]">
        <Art name="target" className="mx-auto h-[clamp(96px,19dvh,152px)]" />
        <Sparkles at={[[-2, 22, 25], [-5, 45, 13], [94, 58, 19]]} />
      </div>
      <h2 className="mt-3 text-center text-[clamp(25px,7.6vw,30px)] leading-tight font-extrabold tracking-tight">Set your daily target</h2>
      <p className="mt-1 text-center text-[17px] font-medium text-soft">How much do you want to raise today?</p>

      <output aria-live="polite" className="mt-4 flex h-[62px] items-center justify-center rounded-[18px] border-[2.5px] border-brand bg-white/60 text-[36px] font-extrabold tracking-tight">
        {rupees(value)}<span aria-hidden className="caret ml-1 h-9 w-[2.5px] rounded bg-brand" />
      </output>
      <div className="mt-4"><Chips amounts={[500, 1000, 2000]} value={value} onPick={(a) => { setAmount(a); setFresh(true); setError(null); }} /></div>

      <div className="mt-4 mb-4 grid min-h-[208px] flex-1 max-h-[250px] grid-cols-3 grid-rows-4 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((k) => k === '' ? <span key="empty" aria-hidden className="rounded-2xl bg-[#f6f1ec]" /> : (
          <button key={k} type="button" onClick={() => press(k)} aria-label={k === 'del' ? 'Delete' : k}
            className="grid place-items-center rounded-2xl border-[1.5px] border-line bg-white/60 text-[25px] font-bold transition duration-100 active:scale-[0.97] active:bg-lav">
            {k === 'del' ? <Delete className="size-8" strokeWidth={2} /> : k}
          </button>
        ))}
      </div>
      <div className="mt-auto space-y-3">
        {error ? <ErrorLine>{errorText(error)}</ErrorLine> : null}
        <Button onClick={save} busy={busy} disabled={value < 1}>Save target</Button>
      </div>
    </Page>
  );
}

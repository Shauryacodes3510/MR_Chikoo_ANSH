import { useRef, useState } from 'react';
import { Banknote, Phone, QrCode, UserRound } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { useApp } from '../state';
import { AppError, codeOf, errorText, type Donation, type Method, type Session } from '../backend/types';
import { rupees } from '../lib/format';
import { Art, Button, Chips, ErrorLine, Field, Page, Sheet, Sparkles, Tabs, TopBar } from '../ui';

const MAX = 100_000;

export default function Collect() {
  const { backend, data, refresh } = useApp();
  const navigate = useNavigate();
  const start = (useLocation().state || {}) as { method?: Method; mode?: 'open' | 'fixed' };
  const [method, setMethod] = useState<Method>(start.method ?? 'upi');
  const [mode, setMode] = useState<'open' | 'fixed'>(start.mode ?? 'open');
  const [amount, setAmount] = useState(500);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<unknown>(null);
  // One key per collection: a retry after a lost answer finds the same donation instead of making a second one.
  const key = useRef(crypto.randomUUID());

  const needsAmount = method === 'cash' || mode === 'fixed';
  const digits = phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  const invalid = (needsAmount && (amount < 1 || amount > MAX)) ? 'bad_amount' : (digits && !/^[6-9]\d{9}$/.test(digits)) ? 'bad_phone' : null;
  const change = <T,>(set: (v: T) => void) => (v: T) => { set(v); setError(null); key.current = crypto.randomUUID(); };
  const check = () => { if (invalid) setError(new AppError(invalid)); return !invalid; };

  const makeQr = async () => {
    if (!check()) return;
    setBusy(true);
    try {
      const s = await backend.api<Session>('/sessions', {
        mode, amount_paise: mode === 'fixed' ? amount * 100 : undefined, donor_name: name, donor_phone: digits, client_key: key.current,
      });
      navigate(`/qr/${s.id}`, { replace: true, state: { session: s } });
    } catch (err) {
      if (codeOf(err) !== 'offline') key.current = crypto.randomUUID();
      if (codeOf(err) === 'open_unavailable') setMode('fixed');
      setError(err);
      setBusy(false);
    }
  };
  const recordCash = async () => {
    setBusy(true);
    try {
      const d = await backend.rpc<Donation>('volunteer_record_cash', {
        p_amount_paise: amount * 100, p_donor_name: name || null, p_donor_phone: digits || null, p_client_key: key.current,
      });
      void refresh();
      navigate('/cash-recorded', { replace: true, state: { donation: d } });
    } catch (err) { setError(err); setBusy(false); setConfirm(false); }
  };

  return (
    <Page className="gap-[18px]">
      <TopBar title="Collect donation" back="/" />
      <Tabs<Method> id="method" value={method} onChange={change(setMethod)} options={[{ value: 'upi', label: 'UPI', icon: QrCode }, { value: 'cash', label: 'Cash', icon: Banknote }]} />

      {method === 'upi' && (
        <div role="radiogroup" aria-label="Amount" className="-mt-1 flex justify-center gap-2">
          {([['open', 'Donor chooses', ' amount'], ['fixed', 'Enter amount', '']] as const).map(([v, label, rest]) => (
            <button key={v} type="button" role="radio" aria-checked={mode === v} onClick={() => change(setMode)(v)}
              className={`flex min-h-10 items-center shrink-0 gap-2 rounded-full border-[1.5px] px-3 text-[14.5px] whitespace-nowrap font-semibold transition-colors ${mode === v ? 'border-brand bg-lav text-brand-dark' : 'border-line text-soft'}`}>
              <span className={`size-3.5 rounded-full border-2 ${mode === v ? 'border-brand bg-brand shadow-[inset_0_0_0_2px_#f0e4ff]' : 'border-[#a99fbd]'}`} /><span>{label}<span className="max-[374px]:hidden">{rest}</span></span>
            </button>
          ))}
        </div>
      )}

      {needsAmount ? (
        <section className="flex flex-col gap-5">
          <div>
            <h2 className="text-[19px] font-bold">Donation amount</h2>
            <label className="mx-auto mt-2 flex w-fit min-w-[204px] cursor-text items-center justify-center border-b-4 border-[#c3a2f0] px-3 text-[clamp(44px,14vw,56px)] leading-[1.25] font-extrabold tracking-tight focus-within:border-brand">
              <span aria-hidden>₹</span>
              <input aria-label="Donation amount in rupees" inputMode="numeric" autoComplete="off" value={amount ? rupees(amount).slice(1) : ''} placeholder="0"
                onChange={(e) => { const n = Number(e.target.value.replace(/\D/g, '').slice(0, 6)); change(setAmount)(n); }} onFocus={(e) => e.target.select()}
                className="field-sizing-content min-w-[1ch] max-w-[7ch] bg-transparent outline-none placeholder:text-[#c9bfd8]" />
            </label>
          </div>
          <Chips amounts={[100, 200, 500, 1000]} value={amount} onPick={change(setAmount)} />
        </section>
      ) : (
        <section className="rounded-[22px] bg-lav/60 px-5 py-7 text-center">
          <h2 className="text-[25px] font-extrabold tracking-tight">Let the donor choose</h2>
          <p className="mx-auto mt-1.5 max-w-[270px] text-[17px] font-medium text-soft">The donor can enter any amount after scanning.</p>
        </section>
      )}

      <div className="flex flex-col gap-4">
        <Field icon={UserRound} label="Donor name (optional)" value={name} maxLength={60} autoComplete="off" onChange={(e) => change(setName)(e.target.value)} />
        <Field icon={Phone} label="Mobile number (optional)" value={phone} maxLength={16} inputMode="tel" autoComplete="off" onChange={(e) => change(setPhone)(e.target.value)} />
        {(name || phone) && <p className="-mt-1.5 text-center text-[14px] font-medium text-soft">Please add details only with the donor’s permission.</p>}
      </div>

      <div className="mt-auto flex flex-col gap-4">
        <div className="flex items-center gap-4 rounded-[18px] bg-lav px-3.5 py-3">
          <div className="relative shrink-0"><Art name="books" className="w-[88px]" /><Sparkles at={[[88, -14, 18]]} /></div>
          <div className="self-stretch border-l-2 border-[#d3b8f5]" />
          <div className="min-w-0"><p className="font-serif text-[clamp(20px,6vw,24px)] leading-tight font-bold text-brand-dark italic">{data?.campaign.name}</p>
            <p className="mt-0.5 text-[16px] font-medium text-[#3d2f5c]">Mr Chikoo Volunteers</p></div>
        </div>
        {error ? <ErrorLine>{errorText(error)}</ErrorLine> : null}
        {method === 'upi'
          ? <Button icon={QrCode} busy={busy} onClick={makeQr}>Generate QR code</Button>
          : <Button icon={Banknote} onClick={() => { if (check()) setConfirm(true); }}>Record cash donation</Button>}
      </div>

      <Sheet open={confirm} onClose={() => { if (!busy) setConfirm(false); }} title={`Record ${rupees(amount)} cash donation?`}>
        <p className="mt-2 font-medium text-soft">From {name.trim() || 'Anonymous'}. Please count the money before you confirm.</p>
        <div className="mt-5 flex flex-col gap-1">
          <Button busy={busy} onClick={recordCash}>Yes, record it</Button>
          <Button kind="text" disabled={busy} onClick={() => setConfirm(false)}>Go back</Button>
        </div>
      </Sheet>
    </Page>
  );
}

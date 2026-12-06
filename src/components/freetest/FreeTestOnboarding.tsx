import React, { useId, useMemo, useState } from 'react';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import {
  FREE_TEST_CLASSES,
  FREE_TEST_NAME_MAX,
  validateFreeTestProfile,
  type FreeTestProfile,
} from '../../lib/freeCertificate';

interface FreeTestOnboardingProps {
  onSubmit: (profile: FreeTestProfile) => void;
  onBack?: () => void;
  /** Optional block shown above the form (e.g. "your last score was not saved"). */
  topSlot?: React.ReactNode;
  /** Optional text overrides (used by the team School Test). Defaults keep the free test unchanged. */
  title?: string;
  subtitle?: string;
  submitLabel?: string;
}

type FieldKey = 'name' | 'phone' | 'classLevel' | 'consent';

const ERROR_TEXT = 'text-[#B3261E]'; // 6.5:1 on white / cream
const FIELD_BASE =
  'w-full min-h-[48px] rounded-2xl border-2 bg-white px-4 text-base font-semibold text-[#172033] placeholder:text-[#172033]/50 ' +
  'transition-colors duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/40';

export const FreeTestOnboarding: React.FC<FreeTestOnboardingProps> = ({
  onSubmit,
  onBack,
  topSlot,
  title = 'Free AI Test',
  subtitle = '15 questions. Get your free certificate at the end.',
  submitLabel = 'Start free test',
}) => {
  const uid = useId();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [classLevel, setClassLevel] = useState<number | null>(null);
  const [consent, setConsent] = useState(false);
  const [touched, setTouched] = useState<Record<FieldKey, boolean>>({
    name: false,
    phone: false,
    classLevel: false,
    consent: false,
  });

  const errors = useMemo(
    () => validateFreeTestProfile({ name, classLevel, phone, consent }),
    [name, classLevel, phone, consent],
  );
  const isValid = Object.keys(errors).length === 0;
  const touch = (key: FieldKey) => setTouched((t) => (t[key] ? t : { ...t, [key]: true }));
  const show = (key: FieldKey) => (touched[key] ? errors[key] : undefined);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || classLevel === null) {
      setTouched({ name: true, phone: true, classLevel: true, consent: true });
      return;
    }
    onSubmit({ name, classLevel, phone, consent: true });
  };

  const nameErr = show('name');
  const phoneErr = show('phone');
  const classErr = show('classLevel');
  const consentErr = show('consent');

  return (
    <main className="min-h-full w-full px-4 py-6 sm:px-6 flex justify-center">
      <div className="w-full max-w-md space-y-5">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[44px] min-w-[44px] -ml-2 px-2 rounded-xl text-sm font-bold text-[#172033]/80 hover:text-[#172033] transition-colors duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/40 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            Back
          </button>
        )}

        <header className="flex items-center gap-4">
          <img
            src="/auth_mascot.webp"
            alt=""
            width={80}
            height={80}
            className="w-20 h-20 rounded-2xl border-2 border-[#172033] object-cover bg-[#FFE9B8] shrink-0"
          />
          <div>
            <h1 className="text-2xl font-black leading-tight text-[#172033]">{title}</h1>
            <p className="text-sm font-semibold text-[#172033]/75">{subtitle}</p>
          </div>
        </header>

        {topSlot}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 bg-white rounded-3xl border-2 border-[#172033] p-5 shadow-[4px_4px_0px_#172033]"
        >
          {/* Name */}
          <div className="space-y-2">
            <label htmlFor={`${uid}-name`} className="block text-sm font-extrabold text-[#172033]">
              Child's name
            </label>
            <input
              id={`${uid}-name`}
              type="text"
              value={name}
              maxLength={FREE_TEST_NAME_MAX}
              autoComplete="given-name"
              placeholder="Name on the certificate"
              onChange={(e) => setName(e.target.value)}
              onBlur={() => touch('name')}
              aria-invalid={!!nameErr}
              aria-describedby={nameErr ? `${uid}-name-err` : undefined}
              className={`${FIELD_BASE} ${nameErr ? 'border-[#B3261E]' : 'border-[#172033]'}`}
            />
            {nameErr && (
              <p id={`${uid}-name-err`} role="alert" className={`text-sm font-bold ${ERROR_TEXT}`}>
                {nameErr}
              </p>
            )}
          </div>

          {/* WhatsApp number */}
          <div className="space-y-2">
            <label htmlFor={`${uid}-phone`} className="block text-sm font-extrabold text-[#172033]">
              WhatsApp number
            </label>
            <div className="flex items-stretch gap-2">
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center min-h-[48px] px-3 rounded-2xl border-2 border-[#172033] bg-[#FFE9B8] text-base font-black text-[#172033]"
              >
                +91
              </span>
              <input
                id={`${uid}-phone`}
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                value={phone}
                maxLength={16}
                placeholder="10-digit number"
                onChange={(e) => setPhone(e.target.value)}
                onBlur={() => touch('phone')}
                aria-invalid={!!phoneErr}
                aria-describedby={phoneErr ? `${uid}-phone-err` : `${uid}-phone-hint`}
                className={`${FIELD_BASE} ${phoneErr ? 'border-[#B3261E]' : 'border-[#172033]'}`}
              />
            </div>
            {phoneErr ? (
              <p id={`${uid}-phone-err`} role="alert" className={`text-sm font-bold ${ERROR_TEXT}`}>
                {phoneErr}
              </p>
            ) : (
              <p id={`${uid}-phone-hint`} className="text-sm font-semibold text-[#172033]/70">
                We send the certificate details on WhatsApp.
              </p>
            )}
          </div>

          {/* Class */}
          <fieldset className="space-y-2" aria-describedby={classErr ? `${uid}-class-err` : undefined}>
            <legend className="text-sm font-extrabold text-[#172033]">Class</legend>
            <div className="grid grid-cols-4 gap-2">
              {FREE_TEST_CLASSES.map((c) => {
                const selected = classLevel === c;
                return (
                  <label key={c} className="relative block">
                    <input
                      type="radio"
                      name={`${uid}-class`}
                      value={c}
                      checked={selected}
                      onChange={() => {
                        setClassLevel(c);
                        touch('classLevel');
                      }}
                      className="peer sr-only"
                    />
                    <span
                      className={
                        'flex items-center justify-center min-h-[48px] rounded-2xl border-2 text-base font-black cursor-pointer select-none ' +
                        'transition-colors duration-200 peer-focus-visible:ring-4 peer-focus-visible:ring-[#2563EB]/40 ' +
                        (selected
                          ? 'bg-[#2563EB] border-[#172033] text-white'
                          : 'bg-white border-[#172033] text-[#172033] hover:bg-[#FFE9B8]')
                      }
                    >
                      {c}
                    </span>
                  </label>
                );
              })}
            </div>
            {classErr && (
              <p id={`${uid}-class-err`} role="alert" className={`text-sm font-bold ${ERROR_TEXT}`}>
                {classErr}
              </p>
            )}
          </fieldset>

          {/* Parent permission */}
          <div className="space-y-2">
            <div className="flex items-start gap-3">
              <input
                id={`${uid}-consent`}
                type="checkbox"
                checked={consent}
                onChange={(e) => {
                  setConsent(e.target.checked);
                  touch('consent');
                }}
                aria-invalid={!!consentErr}
                aria-describedby={consentErr ? `${uid}-consent-err` : undefined}
                className="mt-1 w-6 h-6 shrink-0 rounded-md border-2 border-[#172033] accent-[#2563EB] cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/40"
              />
              <label
                htmlFor={`${uid}-consent`}
                className="text-sm font-semibold leading-snug text-[#172033] cursor-pointer min-h-[44px] flex items-center"
              >
                <span>
                  I am the parent/guardian, or I have my parent's permission. Read the{' '}
                  <a
                    href="/privacy-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="font-extrabold text-[#2563EB] underline underline-offset-2 rounded focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/40"
                  >
                    Privacy Policy
                  </a>
                  .
                </span>
              </label>
            </div>
            {consentErr && (
              <p id={`${uid}-consent-err`} role="alert" className={`text-sm font-bold ${ERROR_TEXT}`}>
                {consentErr}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!isValid}
            className={
              'w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#172033] px-5 text-base font-black ' +
              'transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/40 ' +
              (isValid
                ? 'bg-[#2563EB] text-white shadow-[3px_3px_0px_#172033] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer'
                : 'bg-[#E5E7EB] text-[#4B5563] cursor-not-allowed')
            }
          >
            {submitLabel}
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </main>
  );
};

export default FreeTestOnboarding;

import React, { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
// Fonts are bundled (not fetched from Google) so the certificate looks identical everywhere
// and the PNG export in the download step never waits on / fails from a cross-origin font.
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/nunito/latin-900.css';
import '@fontsource/dancing-script/latin-700.css';
import { ChikooBffTag } from '../ChikooBffTag';
import { CERTIFICATE_VERIFY_BASE, formatIssueDate, roleInfoForScore } from '../../lib/certificate';

/** Design canvas. Everything inside is positioned in these pixels, then scaled to fit. */
export const CERT_W = 1224;
export const CERT_H = 1284;

export interface CertificateCardData {
  name: string;
  photoUrl: string | null;
  scorePercent: number;
  certCode: string;
  issuedAtIso: string;
}

const INK = '#12122B';
const PURPLE_DEEP = '#4C1FA8';
const FONT = "'Nunito', 'Inter', system-ui, -apple-system, sans-serif";

/* ── decorative pieces ─────────────────────────────────────────────────────── */

function waveBundle(
  count: number,
  build: (k: number) => string,
  stroke: string,
  opacity: number
) {
  return Array.from({ length: count }, (_, k) => (
    <path key={k} d={build(k)} fill="none" stroke={stroke} strokeWidth="1.2" opacity={opacity} />
  ));
}

const Waves: React.FC = () => (
  <svg
    width={CERT_W}
    height={CERT_H}
    viewBox={`0 0 ${CERT_W} ${CERT_H}`}
    style={{ position: 'absolute', inset: 0 }}
    aria-hidden="true"
  >
    {/* top-left orange */}
    {waveBundle(22, (k) => `M -20 ${250 + k * 4} C 140 ${170 + k * 3}, 220 ${60 + k * 2}, 420 ${-20 + k * 2}`, '#F6B23C', 0.35)}
    {/* top-right orange */}
    {waveBundle(22, (k) => `M 900 ${-20 + k * 2} C 1040 ${40 + k * 3}, 1130 ${160 + k * 3}, 1244 ${300 + k * 4}`, '#F6B23C', 0.2)}
    {/* mid-left purple */}
    {waveBundle(24, (k) => `M -20 ${540 + k * 4} C 140 ${470 + k * 3}, 260 ${620 + k * 3}, 440 ${560 + k * 4}`, '#8B6CF0', 0.28)}
    {/* mid-right purple */}
    {waveBundle(24, (k) => `M 760 ${470 + k * 4} C 900 ${400 + k * 3}, 1040 ${560 + k * 3}, 1244 ${440 + k * 4}`, '#8B6CF0', 0.24)}
    {/* bottom-right purple */}
    {waveBundle(24, (k) => `M 640 ${1304 - k * 2} C 820 ${1170 - k * 3}, 1010 ${1100 - k * 3}, 1244 ${930 - k * 4}`, '#8B6CF0', 0.28)}
    {/* bottom-left orange */}
    {waveBundle(18, (k) => `M -20 ${820 + k * 4} C 120 ${860 + k * 3}, 240 ${960 + k * 3}, 330 ${1010 + k * 4}`, '#F6B23C', 0.28)}
  </svg>
);

const Laurel: React.FC<{ flip?: boolean }> = ({ flip }) => (
  <svg
    width="52"
    height="104"
    viewBox="0 0 52 104"
    style={{ transform: flip ? 'scaleX(-1)' : undefined }}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id={flip ? 'lg2' : 'lg1'} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFC94D" />
        <stop offset="1" stopColor="#E08A00" />
      </linearGradient>
    </defs>
    <path d="M40 100 C 8 82, 2 40, 24 4" fill="none" stroke="#E7A21B" strokeWidth="2.4" strokeLinecap="round" />
    {[
      [30, 92, -50], [18, 80, -62], [12, 66, -72], [10, 52, -82], [12, 38, -92], [18, 24, -102], [26, 12, -112],
    ].map(([x, y, r], i) => (
      <ellipse key={`o${i}`} cx={x} cy={y} rx="5.5" ry="12" transform={`rotate(${r} ${x} ${y})`} fill={`url(#${flip ? 'lg2' : 'lg1'})`} />
    ))}
    {[
      [38, 84, 40], [30, 70, 30], [26, 56, 20], [26, 42, 8], [30, 28, -6],
    ].map(([x, y, r], i) => (
      <ellipse key={`i${i}`} cx={x} cy={y} rx="4.5" ry="10" transform={`rotate(${r} ${x} ${y})`} fill={`url(#${flip ? 'lg2' : 'lg1'})`} />
    ))}
  </svg>
);

const Sparkle: React.FC<{ size: number; style: React.CSSProperties }> = ({ size, style }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', ...style }} aria-hidden="true">
    <path d="M20 0 C22 12 28 18 40 20 C28 22 22 28 20 40 C18 28 12 22 0 20 C12 18 18 12 20 0Z" fill="#FFC83D" />
  </svg>
);

const BoltLogo: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.96} viewBox="0 0 48 46" aria-hidden="true">
    <defs>
      <linearGradient id="boltG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#A66BFF" />
        <stop offset="1" stopColor="#5B2BE0" />
      </linearGradient>
    </defs>
    <path
      fill="url(#boltG)"
      d="M25.946 44.938c-.664.845-2.021.375-2.021-.698V33.937a2.26 2.26 0 0 0-2.262-2.262H10.287c-.92 0-1.456-1.04-.92-1.788l7.48-10.471c1.07-1.497 0-3.578-1.842-3.578H1.237c-.92 0-1.456-1.04-.92-1.788L10.013.474c.214-.297.556-.474.92-.474h28.894c.92 0 1.456 1.04.92 1.788l-7.48 10.471c-1.07 1.498 0 3.579 1.842 3.579h11.377c.943 0 1.473 1.088.89 1.83L25.947 44.94z"
    />
  </svg>
);

/* ── the certificate ────────────────────────────────────────────────────────── */

export const CertificateCard = forwardRef<HTMLDivElement, { data: CertificateCardData }>(({ data }, ref) => {
  const role = roleInfoForScore(data.scorePercent);
  const [qr, setQr] = useState<string>('');
  const [photoBroken, setPhotoBroken] = useState(false);

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(`${CERTIFICATE_VERIFY_BASE}/verify/${encodeURIComponent(data.certCode)}`, {
      margin: 0,
      width: 320,
      errorCorrectionLevel: 'H', // high, so the centre logo can sit on top
      color: { dark: '#1B1340', light: '#FFFFFF' },
    })
      .then((u) => alive && setQr(u))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [data.certCode]);

  const nameFont = useMemo(() => {
    const len = data.name.length;
    return Math.max(40, Math.min(78, 78 - Math.max(0, len - 13) * 2.4));
  }, [data.name]);

  const showPhoto = !!data.photoUrl && !photoBroken;
  const initial = (data.name.trim()[0] || 'A').toUpperCase();

  return (
    <div
      ref={ref}
      style={{
        position: 'relative',
        width: CERT_W,
        height: CERT_H,
        overflow: 'hidden',
        fontFamily: FONT,
        color: INK,
        background: 'linear-gradient(160deg, #FFFFFF 0%, #FBF9FF 55%, #F6F1FF 100%)',
        boxSizing: 'border-box',
      }}
    >
      <Waves />

      {/* gold frame */}
      <div
        style={{
          position: 'absolute',
          inset: 12,
          borderRadius: 40,
          border: '6px solid #F7B538',
          boxShadow: 'inset 0 0 0 2px #FFE7A6',
          pointerEvents: 'none',
        }}
      />

      {/* logo */}
      <div style={{ position: 'absolute', left: 66, top: 56, display: 'flex', alignItems: 'center', gap: 22 }}>
        <BoltLogo size={70} />
        <span style={{ fontSize: 56, fontWeight: 800, letterSpacing: -1.5, lineHeight: 1 }}>Chikoo</span>
      </div>

      {/* tagline */}
      <div
        style={{
          position: 'absolute',
          right: 214,
          top: 52,
          fontSize: 29,
          fontStyle: 'italic',
          fontWeight: 600,
          textAlign: 'right',
          whiteSpace: 'nowrap',
        }}
      >
        Learn. Build. Grow with <b style={{ fontWeight: 800 }}>AI.</b>
        <div style={{ height: 3, marginTop: 6, marginLeft: 150, borderRadius: 3, background: 'linear-gradient(90deg,#6D4BE8,#3B2A9E)' }} />
      </div>

      {/* BFF tag — top-right corner */}
      <ChikooBffTag size={148} style={{ position: 'absolute', right: 30, top: 24, transform: 'rotate(8deg)' }} />

      {/* title with laurels */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 142, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
        <Laurel />
        <h1 style={{ margin: 0, fontSize: 78, fontWeight: 900, letterSpacing: -1.5, lineHeight: 1.05, whiteSpace: 'nowrap' }}>
          AI Skills Certificate
        </h1>
        <Laurel flip />
      </div>

      {/* proudly presented */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 254, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
        <div style={{ width: 200, height: 2, background: 'linear-gradient(90deg, rgba(109,75,232,0), #6D4BE8)' }} />
        <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: 8, whiteSpace: 'nowrap' }}>PROUDLY PRESENTED TO</span>
        <div style={{ width: 200, height: 2, background: 'linear-gradient(90deg, #6D4BE8, rgba(109,75,232,0))' }} />
      </div>

      {/* photo */}
      <Sparkle size={40} style={{ left: 342, top: 342 }} />
      <Sparkle size={24} style={{ left: 342, top: 388 }} />
      <div
        style={{
          position: 'absolute',
          left: 394,
          top: 308,
          width: 250,
          height: 250,
          borderRadius: '50%',
          padding: 6,
          background: 'linear-gradient(135deg,#8B5CF6,#C4B5FD 60%,#8B5CF6)',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: '#fff', padding: 5, boxSizing: 'border-box' }}>
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              overflow: 'hidden',
              background: 'linear-gradient(135deg,#EDE9FE,#DDD6FE)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {showPhoto ? (
              <img
                src={data.photoUrl!}
                alt=""
                crossOrigin="anonymous"
                referrerPolicy="no-referrer"
                onError={() => setPhotoBroken(true)}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <span style={{ fontSize: 120, fontWeight: 800, color: '#8B5CF6' }}>{initial}</span>
            )}
          </div>
        </div>
      </div>

      {/* mascot */}
      <img
        src="/auth_mascot.webp"
        alt=""
        style={{ position: 'absolute', left: 626, top: 296, height: 282, width: 'auto', objectFit: 'contain' }}
      />
      <svg width="64" height="64" viewBox="0 0 64 64" style={{ position: 'absolute', left: 868, top: 322 }} aria-hidden="true">
        <path d="M8 40 L24 26" stroke="#FFC83D" strokeWidth="7" strokeLinecap="round" />
        <path d="M30 18 L40 6" stroke="#FFC83D" strokeWidth="7" strokeLinecap="round" />
      </svg>

      {/* name */}
      <div
        style={{
          position: 'absolute',
          left: 112,
          right: 112,
          top: 566,
          height: 96,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span style={{ fontSize: nameFont, fontWeight: 900, letterSpacing: -1.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
          {data.name}
        </span>
      </div>

      {/* role pill */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 662,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            minWidth: 520,
            height: 64,
            padding: '0 40px',
            borderRadius: 32,
            background: 'linear-gradient(180deg,#E6DFFF,#D8CEFB)',
            border: '2px solid #C3B3F7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 22,
            fontSize: 35,
            fontWeight: 700,
            color: '#2B1B7A',
            whiteSpace: 'nowrap',
          }}
        >
          <span>{role.title}</span>
          <span style={{ width: 11, height: 11, borderRadius: '50%', background: INK }} />
          <span>{role.level}</span>
        </div>
      </div>

      {/* score */}
      <div
        style={{
          position: 'absolute',
          left: 245,
          top: 742,
          width: 734,
          height: 110,
          borderRadius: 30,
          border: '3px solid #8B6CF0',
          background: 'linear-gradient(180deg,#F4EFFF,#E9E0FF)',
          boxShadow: '0 4px 0 rgba(139,108,240,.25)',
          display: 'flex',
          alignItems: 'center',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ flex: 1, textAlign: 'center', fontSize: 40, fontWeight: 600, color: PURPLE_DEEP }}>Your Score</div>
        <div style={{ width: 2, height: 54, background: INK }} />
        <div style={{ flex: 1.15, textAlign: 'center', fontSize: 88, fontWeight: 900, lineHeight: 1, letterSpacing: -2 }}>
          {data.scorePercent}%
        </div>
      </div>

      {/* praise */}
      <div
        style={{
          position: 'absolute',
          left: 168,
          top: 876,
          width: 888,
          height: 96,
          borderRadius: 48,
          background: 'linear-gradient(180deg,#FFF3D1,#FFF7E3)',
          border: '2px solid #FBE3A2',
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          padding: '0 38px 0 32px',
          boxSizing: 'border-box',
        }}
      >
        <span style={{ fontSize: 56, lineHeight: 1 }}>🏆</span>
        <p style={{ margin: 0, fontSize: 27, lineHeight: 1.2, fontStyle: 'italic', fontWeight: 600, textAlign: 'left' }}>
          <b style={{ fontWeight: 800 }}>{role.praiseHead}</b> {role.praiseBody}
        </p>
      </div>

      {/* footer rule */}
      <div style={{ position: 'absolute', left: 62, right: 66, top: 1003, height: 2, background: 'linear-gradient(90deg,#6D4BE8,#A78BFA 60%,#6D4BE8)' }} />

      {/* QR */}
      <div style={{ position: 'absolute', left: 68, top: 1030, width: 172, height: 172, background: '#fff', borderRadius: 10, padding: 8, boxSizing: 'border-box' }}>
        {qr && <img src={qr} alt="" style={{ width: '100%', height: '100%', display: 'block' }} />}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 46,
            height: 46,
            marginLeft: -23,
            marginTop: -23,
            borderRadius: 12,
            background: '#fff',
            boxShadow: '0 0 0 4px #fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <BoltLogo size={30} />
        </div>
      </div>

      <div style={{ position: 'absolute', left: 276, top: 1034, width: 2, height: 184, background: INK, opacity: 0.85 }} />

      {/* CTA copy */}
      <div style={{ position: 'absolute', left: 318, top: 1030, width: 560 }}>
        <div style={{ fontSize: 33, fontWeight: 800, letterSpacing: -0.5 }}>Want your own AI Certificate?</div>
        <div style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.25, marginTop: 6 }}>
          Learn with <b style={{ fontWeight: 800 }}>Mr. Chikoo.</b> Take the AI Challenge and create your personalized certificate!
        </div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            marginTop: 14,
            height: 50,
            padding: '0 28px',
            borderRadius: 25,
            background: 'linear-gradient(180deg,#3A1B86,#24104F)',
            color: '#fff',
            fontSize: 24,
            fontWeight: 700,
          }}
        >
          Scan to Get Certified <span style={{ fontSize: 28, lineHeight: 1 }}>→</span>
        </div>
        <div style={{ fontSize: 24, fontWeight: 800, marginTop: 8 }}>mrchikoo.com</div>
      </div>

      {/* signature */}
      <div style={{ position: 'absolute', right: 62, top: 1056, width: 250, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <div style={{ fontFamily: "'Dancing Script', 'Brush Script MT', cursive", fontWeight: 700, fontSize: 70, lineHeight: 1.05, transform: 'rotate(-5deg)' }}>
          Mr Chikoo
        </div>
        <svg width="210" height="14" viewBox="0 0 210 14" style={{ display: 'block', margin: '4px auto 0' }} aria-hidden="true">
          <path d="M4 10 C 50 2, 130 2, 206 8" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        </svg>
        <div style={{ fontSize: 22, fontWeight: 700, marginTop: 8 }}>Issued by Mr Chikoo</div>
        <div style={{ fontSize: 16, fontWeight: 600, color: '#6B6B8A', marginTop: 4, letterSpacing: 0.3 }}>
          {data.certCode} · {formatIssueDate(data.issuedAtIso)}
        </div>
      </div>
    </div>
  );
});
CertificateCard.displayName = 'CertificateCard';

/* ── responsive wrapper: scales the fixed canvas to the available width ─────── */

export const ScaledCertificate: React.FC<{
  data: CertificateCardData;
  blurred?: boolean;
  cardRef?: React.Ref<HTMLDivElement>;
  children?: React.ReactNode; // overlay content (lock etc.)
}> = ({ data, blurred, cardRef, children }) => {
  const holder = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);

  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / CERT_W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={holder}
      style={{
        position: 'relative',
        width: '100%',
        height: CERT_H * scale,
        borderRadius: 28 * scale,
        overflow: 'hidden',
        boxShadow: '0 18px 50px rgba(76,31,168,.22)',
      }}
    >
      <div
        style={{
          width: CERT_W,
          height: CERT_H,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          filter: blurred ? 'blur(14px) saturate(.9)' : undefined,
          transition: 'filter .6s ease',
          userSelect: blurred ? 'none' : undefined,
          pointerEvents: blurred ? 'none' : undefined,
        }}
      >
        <CertificateCard ref={cardRef} data={data} />
      </div>
      {children}
    </div>
  );
};

export default CertificateCard;

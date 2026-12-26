import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

/** Demo build only. Scanning it shows a sentence, never a payment. */
export default function DemoQr() {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    void QRCode.toString('DEMO ONLY. This is not a payment code. Mr Chikoo Volunteers.', { type: 'svg', margin: 0, errorCorrectionLevel: 'H', color: { dark: '#190b3d' } }).then(setSvg);
  }, []);
  return (
    <div className="relative size-full p-[4%]">
      <div className="size-full" role="img" aria-label="Demo QR code" dangerouslySetInnerHTML={{ __html: svg }} />
      <span className="absolute top-1/2 left-1/2 -translate-1/2 rounded-xl bg-white px-3 py-1.5 text-[19px] font-extrabold">DEMO</span>
    </div>
  );
}

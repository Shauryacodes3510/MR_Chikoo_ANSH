import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Check, Loader2, Pencil } from 'lucide-react';
import {
  CertificateIdentity,
  NAME_MAX,
  cleanPlayerName,
  getIdentitySuggestion,
  saveCertificateIdentity,
  uploadCertificatePhoto,
  validatePlayerName,
} from '../lib/certificateIdentity';

interface CertificateIdentityStepProps {
  email: string;
  fallbackName?: string;
  scorePercent: number;
  /** Called after the identity is saved to the profile. */
  onConfirmed: (identity: CertificateIdentity) => void;
}

/**
 * Shown right after the quiz:
 *   "Is this how you want your name & photo on your certificate?"
 * Pre-filled from Google. The confirmed name becomes the player's name everywhere.
 */
export const CertificateIdentityStep: React.FC<CertificateIdentityStepProps> = ({
  email,
  fallbackName,
  scorePercent,
  onConfirmed,
}) => {
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoBroken, setPhotoBroken] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    getIdentitySuggestion(email, fallbackName)
      .then((s) => {
        if (!alive) return;
        setName(s.name);
        setPhotoUrl(s.photoUrl);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [email, fallbackName]);

  const initial = (cleanPlayerName(name)[0] || 'A').toUpperCase();
  const showPhoto = !!photoUrl && !photoBroken;
  const nameError = name ? validatePlayerName(name) : null;

  const handlePickFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const url = await uploadCertificatePhoto(file);
      setPhotoUrl(url);
      setPhotoBroken(false);
    } catch (err: any) {
      setError(err?.message || 'Could not upload photo. Try another one.');
    } finally {
      setUploading(false);
    }
  };

  const handleConfirm = async () => {
    const v = validatePlayerName(name);
    if (v) {
      setError(v);
      return;
    }
    setError(null);
    setSaving(true);
    const identity: CertificateIdentity = {
      name: cleanPlayerName(name),
      photoUrl: showPhoto ? photoUrl : null,
    };
    try {
      await saveCertificateIdentity(email, identity);
    } catch (err: any) {
      // Never block the user from their certificate because of a save hiccup;
      // the identity is cached locally and gets re-synced on next profile update.
      console.warn('[CertificateIdentity] save failed, continuing with local copy:', err);
    }
    setSaving(false);
    onConfirmed(identity);
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center px-4 py-8 font-sans">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[2rem] border-2 border-slate-100 shadow-xl p-6 sm:p-8 text-center space-y-5"
      >
        <div className="flex items-center justify-center gap-2">
          <img src="/auth_mascot.webp" alt="Mr. Chikoo" className="w-14 h-14 object-contain" />
          <div className="text-left">
            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500">You scored {scorePercent}%</p>
            <h2 className="font-display font-black text-xl text-[#172033] leading-tight">Your certificate is ready!</h2>
          </div>
        </div>

        <p className="text-sm text-slate-500 font-medium leading-relaxed">
          Is this how you want your <b>name</b> and <b>photo</b> on your certificate? This will also be your
          player name in Chikoo.
        </p>

        {loading ? (
          <div className="py-10 flex justify-center">
            <Loader2 className="animate-spin text-indigo-500" />
          </div>
        ) : (
          <>
            {/* Photo */}
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading || saving}
                className="relative w-32 h-32 rounded-full ring-4 ring-indigo-300 ring-offset-4 ring-offset-white overflow-hidden bg-indigo-50 flex items-center justify-center group cursor-pointer"
                aria-label="Change photo"
              >
                {showPhoto ? (
                  <img
                    src={photoUrl!}
                    alt="Your photo"
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoBroken(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-display font-black text-5xl text-indigo-400">{initial}</span>
                )}
                <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity flex items-center justify-center text-white">
                  {uploading ? <Loader2 className="animate-spin" /> : <Camera size={26} />}
                </span>
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading || saving}
                className="text-xs font-black text-indigo-600 uppercase tracking-wider flex items-center gap-1 cursor-pointer"
              >
                <Camera size={12} /> {showPhoto ? 'Change photo' : 'Add photo'}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handlePickFile}
              />
            </div>

            {/* Name */}
            <div className="text-left space-y-1.5">
              <label htmlFor="cert-name" className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                <Pencil size={10} /> Name on certificate
              </label>
              <input
                id="cert-name"
                value={name}
                maxLength={NAME_MAX}
                onChange={(e) => {
                  setName(e.target.value);
                  setError(null);
                }}
                placeholder="Your full name"
                autoComplete="name"
                className="w-full text-lg font-black text-[#172033] px-4 py-3 rounded-2xl bg-slate-50 border-2 border-slate-100 focus:border-indigo-400 outline-none text-center"
              />
              {(error || nameError) && (
                <p className="text-xs font-bold text-rose-500 text-center">{error || nameError}</p>
              )}
            </div>

            <button
              type="button"
              onClick={handleConfirm}
              disabled={saving || uploading || !!nameError}
              className="w-full btn-3d btn-3d-blue py-4 text-sm font-black uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
              Yes, this is me!
            </button>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default CertificateIdentityStep;

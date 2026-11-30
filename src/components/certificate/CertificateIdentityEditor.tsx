import React, { useRef, useState } from 'react';
import { Camera, Loader2, Pencil } from 'lucide-react';
import { NAME_MAX, cleanPlayerName, uploadCertificatePhoto, validatePlayerName } from '../../lib/certificateIdentity';

interface Props {
  name: string;
  photoUrl: string | null;
  disabled?: boolean;
  onNameChange: (name: string) => void;
  onPhotoChange: (url: string) => void;
  /** Called when the user leaves the name box (used to cache the choice locally). */
  onCommit: () => void;
}

/** Name + photo for the certificate, edited right on the ₹9 page (no separate screen). */
export const CertificateIdentityEditor: React.FC<Props> = ({
  name,
  photoUrl,
  disabled,
  onNameChange,
  onPhotoChange,
  onCommit,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [photoBroken, setPhotoBroken] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const nameError = name ? validatePlayerName(name) : null;
  const showPhoto = !!photoUrl && !photoBroken;
  const initial = (cleanPlayerName(name)[0] || 'A').toUpperCase();

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const url = await uploadCertificatePhoto(file);
      setPhotoBroken(false);
      onPhotoChange(url);
      onCommit();
    } catch (err: any) {
      setUploadError(err?.message || 'Could not upload photo. Try another one.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border-2 border-slate-100 shadow-sm p-4 space-y-2">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
        <Pencil size={10} /> Name &amp; photo on your certificate
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={disabled || uploading}
          aria-label={showPhoto ? 'Change photo' : 'Add photo'}
          className="relative w-16 h-16 shrink-0 rounded-full ring-2 ring-indigo-300 ring-offset-2 ring-offset-white overflow-hidden bg-indigo-50 flex items-center justify-center cursor-pointer"
        >
          {showPhoto ? (
            <img
              src={photoUrl!}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setPhotoBroken(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-display font-black text-2xl text-indigo-400">{initial}</span>
          )}
          <span className="absolute inset-x-0 bottom-0 bg-black/50 text-white py-0.5 flex items-center justify-center">
            {uploading ? <Loader2 size={12} className="animate-spin" /> : <Camera size={12} />}
          </span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFile}
        />
        <div className="flex-1 min-w-0">
          <label htmlFor="cert-name" className="sr-only">
            Name on certificate
          </label>
          <input
            id="cert-name"
            value={name}
            maxLength={NAME_MAX}
            disabled={disabled}
            onChange={(e) => onNameChange(e.target.value)}
            onBlur={onCommit}
            placeholder="Your full name"
            autoComplete="name"
            className="w-full text-base font-black text-[#172033] px-3 py-2.5 rounded-2xl bg-slate-50 border-2 border-slate-100 focus:border-indigo-400 outline-none"
          />
        </div>
      </div>
      {(nameError || uploadError) && <p className="text-xs font-bold text-rose-500">{nameError || uploadError}</p>}
    </div>
  );
};

export default CertificateIdentityEditor;

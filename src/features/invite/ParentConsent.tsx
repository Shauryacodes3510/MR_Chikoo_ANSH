import React from 'react';

interface ParentConsentProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}

/**
 * Parent/guardian consent for students joining a class (India DPDP Act: children's data).
 * The database refuses a student join without it (`parent_consent_required`) and stores the time.
 */
export default function ParentConsent({ checked, onChange, className = '' }: ParentConsentProps) {
  return (
    <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs text-slate-600 ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[#172033]"
      />
      <span>
        My parent or guardian agrees that my school and teacher can see my name, Student ID and learning progress on Mr Chikoo.
      </span>
    </label>
  );
}

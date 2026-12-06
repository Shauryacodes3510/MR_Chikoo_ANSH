import React from 'react';
import { School, ChevronRight } from 'lucide-react';
import { useIsTeamMember } from '../../hooks/useIsTeamMember';

/** "School Test" card on the profile page. Renders nothing unless profiles.is_team_member = true. */
export default function SchoolTestEntryCard() {
  const isTeam = useIsTeamMember();
  if (isTeam !== true) return null;

  const open = () => {
    // App.tsx has its own path state; popstate makes it re-read the URL (no full reload).
    window.history.pushState(null, '', '/school-test');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <button
      type="button"
      onClick={open}
      className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-[#172033] bg-[#FFE9B8] px-4 py-3 text-left shadow-[3px_3px_0px_#172033] active:translate-y-0.5 cursor-pointer"
    >
      <span className="flex items-center gap-3">
        <School className="h-6 w-6 text-[#172033]" aria-hidden="true" />
        <span>
          <span className="block text-sm font-black text-[#172033]">School Test</span>
          <span className="block text-xs font-semibold text-[#172033]/70">Team only · bachchon ka test lo</span>
        </span>
      </span>
      <ChevronRight className="h-5 w-5 text-[#172033]" aria-hidden="true" />
    </button>
  );
}

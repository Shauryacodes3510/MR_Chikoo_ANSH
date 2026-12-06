import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

/**
 * Reads profiles.is_team_member for the logged-in Supabase user.
 * Returns: 'loading' | true | false.
 * UI-only check. The real lock is in the DB (submit_team_school_test + the
 * protect_profile_privileged_fields trigger), so a wrong value here cannot leak data.
 */
export type TeamMemberState = 'loading' | boolean;

export function useIsTeamMember(enabled: boolean = true): TeamMemberState {
  const [state, setState] = useState<TeamMemberState>('loading');

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    (async () => {
      try {
        if (!supabase) { if (alive) setState(false); return; }
        const { data: sess } = await supabase.auth.getSession();
        const uid = sess?.session?.user?.id;
        if (!uid) { if (alive) setState(false); return; }
        const { data, error } = await supabase
          .from('profiles')
          .select('is_team_member')
          .eq('id', uid)
          .maybeSingle();
        if (!alive) return;
        setState(!error && data?.is_team_member === true);
      } catch {
        if (alive) setState(false);
      }
    })();
    return () => { alive = false; };
  }, [enabled]);

  return state;
}

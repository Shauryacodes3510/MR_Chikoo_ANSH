import React from 'react';
import NotFoundPage from '../NotFoundPage';
import { useIsTeamMember } from '../../hooks/useIsTeamMember';

interface TeamOnlyRouteProps {
  /** true while the app is still restoring the login session */
  isRestoringSession: boolean;
  onGoHome: () => void;
  children: React.ReactNode;
}

/**
 * Only profiles.is_team_member = true can see children.
 * Everyone else (logged out, normal user, error) sees the 404 page. URL does not change.
 * While loading we show a blank screen so neither the page nor the 404 flashes.
 */
export default function TeamOnlyRoute({ isRestoringSession, onGoHome, children }: TeamOnlyRouteProps) {
  const isTeam = useIsTeamMember(!isRestoringSession);

  if (isRestoringSession || isTeam === 'loading') {
    return <div className="fixed inset-0 z-[999] bg-[#FFFDF5]" />;
  }
  if (!isTeam) return <NotFoundPage onGoHome={onGoHome} />;
  return <>{children}</>;
}

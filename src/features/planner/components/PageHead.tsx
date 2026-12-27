import type { ReactNode } from 'react';
import { ChevronLeft, MoreHorizontal } from 'lucide-react';
import { FriendAvatar } from '../../../components/profile/FriendsPage';
import { CARD } from '../../../components/profile/ProfileUi';
import { useProfileProgress } from '../../../hooks/useProfileProgress';
import { soundManager } from '../../../lib/sounds';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { Ornament } from '../winter/Winter';
import { usePlanner } from '../lib/PlannerContext';
import { FOCUS } from './Roadmap';

/** Back button and name on top of a page inside Me. */
export default function PageHead({ title, onBack, right }: { title: string; onBack: () => void; right?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <header className="flex items-center gap-3.5">
      <button type="button" onClick={() => { soundManager.play('click'); onBack(); }} aria-label={t('Back')} className={`w-12 h-12 shrink-0 flex items-center justify-center cursor-pointer active:scale-95 transition ${CARD} ${FOCUS}`}>
        <ChevronLeft size={24} strokeWidth={2.5} aria-hidden />
      </button>
      <h1 className="flex-1 min-w-0 font-display font-black text-[21px] leading-tight break-words">{title}</h1>
      <Ornament name="garland" width={88} className="-mt-6 max-[359px]:hidden" />
      {right}
    </header>
  );
}

export function MoreButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={() => { soundManager.play('click'); onClick(); }} aria-label={label} className={`w-11 h-11 -mr-1.5 shrink-0 rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition ${FOCUS}`}>
      <MoreHorizontal size={26} strokeWidth={2.75} aria-hidden />
    </button>
  );
}

/** A round profile picture. */
export function RoundAvatar({ name, avatarId, avatarUrl, size, className = '' }: { name: string; avatarId: string | null; avatarUrl: string | null; size: number; className?: string }) {
  return (
    <span aria-hidden className={`block shrink-0 rounded-full overflow-hidden ${className}`}>
      <FriendAvatar size={size} card={{ avatar_url: avatarUrl, avatar_id: avatarId, display_name: name }} />
    </span>
  );
}

/** The person's own picture. */
export function MyAvatar({ size, className }: { size: number; className?: string }) {
  const { home } = usePlanner();
  const { profile } = useProfileProgress();
  return <RoundAvatar name={home.firstName} avatarId={profile?.avatar_id ?? ''} avatarUrl={/^https:/i.test(profile?.avatar_url ?? '') ? profile!.avatar_url! : null} size={size} className={className} />;
}

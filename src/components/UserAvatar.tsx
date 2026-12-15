import { useState } from 'react';
import { AVATARS } from '../constants';

const AVATAR_GRADIENTS: Record<string, string> = {
  user: 'from-sky-500 to-blue-600',
  cat: 'from-pink-500 to-rose-500',
  dog: 'from-amber-500 to-orange-600',
  ghost: 'from-violet-500 to-purple-700',
  bird: 'from-orange-500 to-red-500',
  rabbit: 'from-fuchsia-500 to-pink-600',
  gamer: 'from-indigo-500 to-blue-700',
  rocket: 'from-cyan-500 to-sky-600',
  brain: 'from-emerald-500 to-teal-600',
  shield: 'from-blue-600 to-indigo-700',
};

export function isAvatarImageUrl(avatar?: string | null): boolean {
  if (!avatar) return false;
  const trimmed = avatar.trim();
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:')
  );
}

interface UserAvatarProps {
  avatar?: string | null;
  name?: string;
  className?: string;
  iconClassName?: string;
}

export function UserAvatar({
  avatar,
  name = 'Player',
  className = 'w-10 h-10 rounded-full',
  iconClassName = 'w-5 h-5 text-white',
}: UserAvatarProps) {
  const [imgBroken, setImgBroken] = useState(false);
  const trimmed = (avatar || '').trim();

  if (isAvatarImageUrl(trimmed) && !imgBroken) {
    return (
      <div className={`overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 ${className}`}>
        <img
          src={trimmed}
          alt={name}
          onError={() => setImgBroken(true)}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const matched = AVATARS.find((a) => a.id === trimmed) || AVATARS[0];
  const Icon = matched.icon;
  const gradient = AVATAR_GRADIENTS[matched.id] || AVATAR_GRADIENTS.user;

  return (
    <div
      className={`bg-gradient-to-br ${gradient} flex items-center justify-center shrink-0 ${className}`}
      aria-label={name}
    >
      <Icon className={iconClassName} strokeWidth={2.3} />
    </div>
  );
}

import React, { useState } from 'react';
import { RivalProfile } from '../types/arena.types';
import { useProfileProgress } from '../../../hooks/useProfileProgress';
import { leaderboardAvatar } from '../../../lib/leaderboardAvatar';

/**
 * The player's own picture for battles: their profile photo when they set one,
 * otherwise the same cartoon avatar the leaderboard shows for their name.
 */
export function useMyBattleAvatar(playerName?: string | null): string {
  const { profile } = useProfileProgress();
  const photo = profile?.avatar_url && /^https?:\/\//i.test(profile.avatar_url) ? profile.avatar_url : null;
  return photo || leaderboardAvatar(playerName || profile?.username || 'Player');
}

/** Round picture of an AI rival (character art, emoji fallback). */
export function RivalAvatar({ rival, size, ring = true }: { rival: RivalProfile; size: number; ring?: boolean }) {
  const [broken, setBroken] = useState(false);
  return (
    <div
      className="relative shrink-0 rounded-full overflow-hidden flex items-center justify-center"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 50% 35%, ${rival.colorTheme}88, ${rival.colorTheme}33 60%, rgba(8,18,45,0.95))`,
        border: ring ? `${Math.max(2, Math.round(size / 28))}px solid ${rival.colorTheme}` : undefined,
        boxShadow: ring ? `0 0 ${Math.round(size / 4)}px ${rival.colorTheme}66` : undefined
      }}
    >
      {rival.image && !broken ? (
        <img
          src={rival.image}
          alt={rival.name}
          draggable={false}
          className="w-full h-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        <span style={{ fontSize: size * 0.5, lineHeight: 1 }} role="img" aria-label={rival.name}>
          {rival.avatar}
        </span>
      )}
    </div>
  );
}

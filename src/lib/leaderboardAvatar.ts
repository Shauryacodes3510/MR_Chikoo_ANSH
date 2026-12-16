/**
 * Cartoon avatar for a leaderboard player, stable per name.
 * Uses DiceBear's "adventurer" style on a soft pastel circle (replaces the old pixel-art icons).
 */
const BG = 'b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf,c7f2d4';

export function leaderboardAvatar(name: string | null | undefined): string {
  const seed = encodeURIComponent((name || 'Player').trim() || 'Player');
  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${seed}&backgroundColor=${BG}&backgroundType=solid&radius=50`;
}

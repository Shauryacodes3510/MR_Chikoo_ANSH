import { describe, expect, it, vi } from 'vitest';

vi.mock('./supabase', () => ({ supabase: null, getLightCurriculum: vi.fn() }));
vi.mock('./practiceStoreNew', () => ({
  getChallengePacks: vi.fn(), mapChallengePackToLesson: vi.fn(), getPuzzlePacks: vi.fn(),
  ensureUuid: (id: string) => id,
}));
vi.mock('./premiumChallengesGenerator', () => ({ getFifteenPremiumChallenges: vi.fn() }));
vi.mock('./content', () => ({ AI_CURRICULUM: [] as any[], PRACTICE_CURRICULUM: [] as any[] }));

import { AI_CURRICULUM } from './content';
import { preserveHydratedChallenges } from './curriculumLoader';

const mod = (lessons: any[]) => ({ id: 'm1', title: 'M', lessons }) as any;

describe('preserveHydratedChallenges', () => {
  it('keeps screens of already hydrated lessons when a light reload arrives', () => {
    AI_CURRICULUM.splice(0, AI_CURRICULUM.length, mod([
      { id: 'les_1', isLight: false, challenges: [{ id: 'c1' }, { id: 'c2' }] },
    ]));
    const next = [mod([
      { id: 'LES_1', isLight: true, challenges: [] },
      { id: 'les_2', isLight: true, challenges: [] },
    ])];

    preserveHydratedChallenges(next);

    expect(next[0].lessons[0]).toMatchObject({ isLight: false, challenges: [{ id: 'c1' }, { id: 'c2' }] });
    expect(next[0].lessons[1]).toMatchObject({ isLight: true, challenges: [] });
  });

  it('does nothing when memory only has light lessons', () => {
    AI_CURRICULUM.splice(0, AI_CURRICULUM.length, mod([{ id: 'les_1', isLight: true, challenges: [] }]));
    const next = [mod([{ id: 'les_1', isLight: true, challenges: [] }])];
    preserveHydratedChallenges(next);
    expect(next[0].lessons[0]).toMatchObject({ isLight: true, challenges: [] });
  });
});

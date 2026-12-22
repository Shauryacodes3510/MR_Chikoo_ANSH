/** Unit divider themes for the adventure map, one per unit of each world. A new unit only needs an entry here. */
export type UnitStatus = 'available' | 'completed' | 'locked' | 'coming_soon';

export interface UnitDividerTheme {
  icon: string;
  background: string;
  /** Capsule border and divider lines. */
  border: string;
  label: string;
  diamond: string;
}

export const COMING_SOON_ICON = '/unit_icons/coming_soon_clock.svg';

const theme = (icon: string, background: string, border: string, label: string, diamond: string): UnitDividerTheme =>
  ({ icon: `/unit_icons/${icon}.svg`, background, border, label, diamond });

const AI_EXPLORER_THEMES = [
  theme('jungle_leaves', '#073B32', '#32E6B0', '#5DFFD0', '#72FFCF'),
  theme('cave_crystals', '#21133F', '#C084FC', '#D8B4FE', '#E9D5FF'),
  theme('forest_bus', '#343416', '#FFC928', '#FFE066', '#FFEB99'),
  theme('galaxy_planet', '#211653', '#A78BFA', '#C4B5FD', '#DDD6FE'),
];

const ROBOT_THEMES = [
  theme('robot_face', '#071D46', '#22D3EE', '#67E8F9', '#A5F3FC'),
  theme('robot_brain', '#101943', '#818CF8', '#A5B4FC', '#C7D2FE'),
  theme('robot_eye', '#063C40', '#2DD4BF', '#5EEAD4', '#99F6E4'),
  theme('robot_alive', '#40200C', '#FB923C', '#FDBA74', '#FED7AA'),
];

/** Worlds not listed here use World 1's themes, which match the map art they show. */
const WORLD_THEMES: Record<string, UnitDividerTheme[]> = {
  world_2: ROBOT_THEMES,
  'e58dae0a-90e2-4e57-be26-234593fc00be': ROBOT_THEMES,
};

export function getUnitDividerTheme(worldId: string | null | undefined, unitIdx: number): UnitDividerTheme {
  const themes = (worldId && WORLD_THEMES[worldId]) || AI_EXPLORER_THEMES;
  return themes[unitIdx % themes.length];
}

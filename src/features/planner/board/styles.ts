/** The looks of the board. Fonts are loaded in fonts.ts, only when a look needs them. */
export interface BoardStyle {
  bg: string;
  /** Small text. */
  ink: string;
  /** The big "2027". */
  word: string;
  /** Caption strip colours, used in turn. */
  caps: string[];
  capInk: string;
  frame: string;
  font: string;
  weight: number;
  /** Corner radius as a share of the tile's short side. */
  radius: number;
  arch?: boolean;
  /** Tilted photo prints with tape. */
  tilt?: boolean;
  /** Dark page, words on the left, captions below the pictures, Chikoo in the corner. */
  clean?: boolean;
}

const NUNITO = 'Nunito';
const ROZHA = '"Rozha One"';
const YATRA = '"Yatra One"';
const BALOO = '"Baloo 2"';
const KALAM = 'Kalam';
/** Devanagari and the rupee sign come from the phone when the look's font has no such letters. */
const FALLBACK = 'Nunito,"Noto Sans Devanagari","Nirmala UI","Kohinoor Devanagari",sans-serif';

const STYLES: Record<string, BoardStyle> = {
  chikoo: { bg: '#0E0E13', ink: '#ffffff', word: '#b07cff', caps: ['#ffffff'], capInk: '#ffffff', frame: '#ffffff', font: NUNITO, weight: 900, radius: 0.09, clean: true },
  poster: { bg: '#f2125f', ink: '#fff6cf', word: '#ffd21f', caps: ['#ffd21f', '#19e0cc', '#fff6cf'], capInk: '#2b0620', frame: '#fff6cf', font: ROZHA, weight: 400, radius: 0.04 },
  mela: { bg: '#ff6a0d', ink: '#fff8dc', word: '#fff8dc', caps: ['#5a1fd1', '#e4005c', '#007f79'], capInk: '#ffffff', frame: '#ffd21f', font: YATRA, weight: 400, radius: 0.12 },
  monsoon: { bg: '#00756f', ink: '#eaffef', word: '#ffe14a', caps: ['#ff8152', '#c9f24b', '#ffe14a'], capInk: '#04302e', frame: '#eaffef', font: YATRA, weight: 400, radius: 0.5, arch: true },
  galaxy: { bg: '#131a78', ink: '#ffffff', word: '#4dffe0', caps: ['#4dffe0', '#ff7ac6', '#ffe14a'], capInk: '#131250', frame: '#ffffff', font: BALOO, weight: 800, radius: 0.14 },
  candy: { bg: '#ff9cc7', ink: '#5c0a4e', word: '#d4005f', caps: ['#d4005f', '#5a2bea', '#00796f'], capInk: '#ffffff', frame: '#ffffff', font: BALOO, weight: 800, radius: 0.16 },
  scrap: { bg: '#8fd3ff', ink: '#14246e', word: '#14246e', caps: ['#ffffff'], capInk: '#14246e', frame: '#ffffff', font: KALAM, weight: 700, radius: 0, tilt: true },
};

export const resolveStyleId = (id: string): string => (Object.hasOwn(STYLES, id) ? id : 'chikoo');
export const getStyle = (id: string): BoardStyle => STYLES[resolveStyleId(id)];
export const styleFont = (s: BoardStyle, size: number): string => `${s.weight} ${size}px ${s.font},${FALLBACK}`;
export const plainFont = (weight: number, size: number): string => `${weight} ${size}px ${FALLBACK}`;

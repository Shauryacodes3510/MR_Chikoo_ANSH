export type Sfx = { name: string; at: number; volume?: number };

export type Graphic =
  | { type: 'emoji'; items: string[] }
  | { type: 'title'; text: string; sub?: string; size?: number }
  | { type: 'flow'; items: string[] }
  | { type: 'chips'; items: string[] };

export type Scene = {
  kind: 'image' | 'talk' | 'end' | 'coded';
  /** For kind "coded": which hand-animated scene component to use (see scenes/r1). */
  code?: string;
  line?: string;
  direction?: string;
  image?: string;
  move?: 'zoomIn' | 'zoomOut' | 'pushFace' | 'panDown' | 'panUp' | 'panLeft';
  fx?: Array<'rain' | 'lightning' | 'fireflies' | 'sparkle' | 'glow' | 'scan'>;
  tag?: string;
  pose?: string;
  graphic?: Graphic;
  headline?: string;
  /** End card: show this still image (under assets/) instead of the animated puppet. */
  heroImage?: string;
  cta?: string;
  sfx?: Sfx[];
};

export type ReelDef = {
  id: string;
  title: string;
  lesson: string;
  bed?: Array<{ sfx: string; volume: number; loop?: boolean }>;
  scenes: Scene[];
};

export type Timing = { audio: string | null; seconds: number; loudness: number[] };
export type Word = { text: string; startMs: number; endMs: number };

export type ReelData = { reel: ReelDef; timing: Timing[]; captions: Word[][] };

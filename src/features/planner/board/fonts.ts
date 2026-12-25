import '@fontsource/nunito/latin-800.css';
import '@fontsource/nunito/latin-900.css';
import '@fontsource/rozha-one/latin-400.css';
import '@fontsource/rozha-one/devanagari-400.css';
import '@fontsource/yatra-one/latin-400.css';
import '@fontsource/yatra-one/devanagari-400.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/baloo-2/devanagari-800.css';
import '@fontsource/kalam/latin-700.css';
import '@fontsource/kalam/devanagari-700.css';
import { getStyle } from './styles';

const ready = new Map<string, Promise<void>>();

/**
 * A canvas doesn't wait for fonts, so ask for them first. The CSS above only names the files: each one is
 * downloaded when its look is shown. Never rejects: the fallback font still works.
 */
export function loadBoardFonts(styleId: string): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts?.load) return Promise.resolve();
  const s = getStyle(styleId);
  const own = `${s.weight} 40px ${s.font}`;
  let job = ready.get(own);
  if (!job) {
    const loaded = Promise.all(['800 40px Nunito', '900 40px Nunito', own].map((f) => document.fonts.load(f, 'Aa1अ').catch(() => []))).then(() => undefined);
    // A slow network must not hold back the board or the story.
    job = Promise.race([loaded, new Promise<void>((r) => setTimeout(r, 4000))]);
    ready.set(own, job);
  }
  return job;
}

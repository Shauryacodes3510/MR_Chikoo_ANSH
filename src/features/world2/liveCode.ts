/**
 * Real, tiny live code for World 2 "read / fix / edit the code" screens.
 * The kid sees 2-4 real lines; a hidden base (HTML skeleton + base CSS/JS) completes the page.
 * Typos really break the page (e.g. `background: whiet;` is ignored by the browser),
 * so Red -> Green fixes are real, not faked.
 */
import type { W2CodeKind } from './pageKit';
import { fillMyQuiz } from './myQuiz';

export interface LiveLine {
  kind: W2CodeKind;
  code: string;
  /** Plain-English meaning shown under the line, e.g. "the heading's colour". */
  note?: string;
}

export interface LiveBase {
  /** Body HTML. `%LINES%` is replaced by the visible HTML lines (else they go at the end). */
  html: string;
  css?: string;
  js?: string;
}

export function liveDoc(base: LiveBase, lines: LiveLine[]): string {
  const html = lines.filter(l => l.kind === 'html').map(l => l.code).join('\n');
  const css = lines.filter(l => l.kind === 'css').map(l => l.code).join('\n');
  const js = lines.filter(l => l.kind === 'js').map(l => l.code).join('\n');
  const shell = fillMyQuiz(base.html);
  const body = shell.includes('%LINES%') ? shell.replace('%LINES%', html) : `${shell}\n${html}`;
  // Each JS part runs on its own, so one broken line can't stop the base script.
  const run = (code: string) => (code.trim() ? `<script>try{\n${code}\n}catch(e){}</script>` : '');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0;font-family:system-ui,sans-serif}${base.css || ''}
${css}</style></head><body>
${body}
${run(base.js || '')}${run(js)}
</body></html>`;
}

/** Replace the first `token` in a line of code. */
export function swapToken(code: string, token: string, value: string): string {
  const i = code.indexOf(token);
  return i < 0 ? code : code.slice(0, i) + value + code.slice(i + token.length);
}

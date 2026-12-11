// The app is noindex everywhere except mrchikoo.com/signup (learn.mrchikoo.com is never indexed).
// An inline script in index.html creates <meta id="robots-meta" name="robots"> before anything else;
// the server (Express on Cloud Run; vercel.json on Vercel) adds X-Robots-Tag: noindex for every path except /signup. /verify/* always stays noindex
// (VerifyCertificatePage also adds its own noindex tag).

const INDEXABLE_PATH = '/signup';
const CANONICAL_ID = 'signup-canonical';

export function syncRobotsMeta(pathname: string = typeof window !== 'undefined' ? window.location.pathname : ''): void {
  if (typeof document === 'undefined') return;
  try {
    const path = (pathname || '').split('?')[0].split('#')[0];
    // Only mrchikoo.com/signup is for search engines; learn.mrchikoo.com is never indexed.
    const indexable = path === INDEXABLE_PATH && window.location.hostname === 'mrchikoo.com';

    let meta = document.getElementById('robots-meta');
    if (!meta) {
      meta = document.createElement('meta');
      meta.id = 'robots-meta';
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', indexable ? 'index,follow' : 'noindex');

    // /signup is reached with utm_* params; point the canonical at the clean URL on this host
    let link = document.getElementById(CANONICAL_ID) as HTMLLinkElement | null;
    if (indexable) {
      if (!link) {
        link = document.createElement('link');
        link.id = CANONICAL_ID;
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = `${window.location.origin}${INDEXABLE_PATH}`;
    } else if (link) {
      link.remove();
    }
  } catch (_) {
    /* never break the app over a meta tag */
  }
}

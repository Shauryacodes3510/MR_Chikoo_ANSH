import { describe, expect, it } from 'vitest';
import { isLearnHost, isMarketingHost, showLandingAtRoot } from '../hostRouting';

describe('hostRouting', () => {
  it('learn host never shows the landing at "/"', () => {
    expect(isLearnHost('learn.mrchikoo.com')).toBe(true);
    expect(showLandingAtRoot(false, 'learn.mrchikoo.com')).toBe(false);
    expect(showLandingAtRoot(true, 'learn.mrchikoo.com')).toBe(false);
  });
  it('marketing hosts show landing only without a local user cache (unchanged)', () => {
    expect(isMarketingHost('mrchikoo.com')).toBe(true);
    expect(isMarketingHost('www.mrchikoo.com')).toBe(true);
    expect(showLandingAtRoot(false, 'mrchikoo.com')).toBe(true);
    expect(showLandingAtRoot(true, 'www.mrchikoo.com')).toBe(false);
  });
  it('other hosts behave as before', () => {
    expect(showLandingAtRoot(false, 'localhost')).toBe(true);
    expect(showLandingAtRoot(true, 'my-service-abc.run.app')).toBe(false);
  });
});

// Who's on the site, and where they came from (Bruce, 2026-11-29).
//
// 1. Tagged addresses. Cloudflare Web Analytics (the cookieless counter loaded in index.html) lumps every visit with no
//    referrer into "direct": a text, an email, a printed code, a typed address. Each place Bruce hands out the site gets
//    its own short address here. It shows the same page as `shows`, and Cloudflare's Paths list counts it under its own
//    name. They're noindex and off the sitemap (seo/routes.json), so search only ever sees the real pages.
//
// 2. The don't-count-me switch. bruceworks.net/?count=off on a phone or computer keeps that browser out of the counts
//    from then on (index.html reads it before the counter loads); ?count=on puts it back. Automated browsers are never
//    counted. The footer says so on a browser that's switched off.
//
// 3. Ad pixels (Meta and Google), OFF until an id is filled in below. They set advertising cookies, so switching them
//    on is a release of its own: fill in the ids, add the "Advertising cookies" section to the privacy policy
//    (docs/ADS-PIXELS.md has the wording), and the footer line with its off switch shows by itself. A browser that sends
//    the Global Privacy Control signal, or that used the off switch or ?count=off, never loads them.

export const TAGGED_LINKS = [
  { path: '/ig', where: 'Instagram bio', shows: 'links' },
  { path: '/g', where: 'Google Business Profile website link', shows: 'home' },
  { path: '/card', where: 'Business cards, flyers and printed codes', shows: 'home' },
  { path: '/mail', where: 'Email signature', shows: 'home' },
  { path: '/fb', where: 'Facebook page', shows: 'home' },
  { path: '/yt', where: 'YouTube channel links and video descriptions', shows: 'home' },
  { path: '/in', where: 'LinkedIn profile', shows: 'home' },
  { path: '/gh', where: 'GitHub profile', shows: 'home' },
  { path: '/x', where: 'X profile', shows: 'home' },
] as const;

/** Meta Events Manager → the pixel's number (digits only), e.g. '123456789012345'. Empty = off. */
export const META_PIXEL_ID = '';
/** Google Ads → Tools → Audience manager → Google tag, e.g. 'AW-1234567890'. Empty = off. */
export const GOOGLE_TAG_ID = '';

export const ADS_ON = META_PIXEL_ID !== '' || GOOGLE_TAG_ID !== '';

export const NO_COUNT_KEY = 'bw.nocount';   // set by ?count=off (index.html)
export const NO_ADS_KEY = 'bw.noads';       // set by the footer's "Turn off"

const flag = (key: string) => {
  try { return localStorage.getItem(key) === '1'; } catch { return false; }
};

/** This browser asked not to be counted. */
export const notCounted = () => flag(NO_COUNT_KEY);

/** This browser gets no ad pixels: it said so here, it sends Global Privacy Control, or it isn't counted at all. */
export const adsRefused = () =>
  flag(NO_ADS_KEY) || flag(NO_COUNT_KEY)
  || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  || navigator.webdriver === true;

export const setFlag = (key: string, on: boolean) => {
  try { if (on) localStorage.setItem(key, '1'); else localStorage.removeItem(key); } catch { /* storage blocked: fine */ }
};

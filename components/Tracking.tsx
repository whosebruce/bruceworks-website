import React from 'react';
import { useLocation } from 'react-router-dom';
import { ADS_ON, GOOGLE_TAG_ID, META_PIXEL_ID, NO_ADS_KEY, NO_COUNT_KEY, adsRefused, notCounted, setFlag } from '../content/tracking';

// The ad pixels and the footer lines about tracking (content/tracking.ts has the rules). With no pixel id set, the
// pixels never load and the ad line never shows.

type Win = Window & { fbq?: (...a: unknown[]) => void; _fbq?: unknown; dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void };

const addScript = (src: string) => {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
};

let loaded = false;
function loadPixels() {
  if (loaded) return;
  loaded = true;
  const w = window as Win;
  if (META_PIXEL_ID) {
    // Meta's own stub: calls queue up until fbevents.js arrives.
    const fbq = function (...a: unknown[]) {
      const f = fbq as unknown as { callMethod?: (...x: unknown[]) => void; queue: unknown[] };
      if (f.callMethod) f.callMethod(...a); else f.queue.push(a);
    } as unknown as ((...a: unknown[]) => void) & { queue: unknown[]; loaded: boolean; version: string; push: unknown };
    fbq.queue = []; fbq.loaded = true; fbq.version = '2.0'; fbq.push = fbq;
    w.fbq = fbq; w._fbq = fbq;
    addScript('https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', META_PIXEL_ID);
  }
  if (GOOGLE_TAG_ID) {
    w.dataLayer = w.dataLayer || [];
    // gtag reads `arguments` objects off the queue, so this one stays a plain function.
    w.gtag = function () { w.dataLayer!.push(arguments); };   // eslint-disable-line prefer-rest-params
    w.gtag('js', new Date());
    w.gtag('config', GOOGLE_TAG_ID, { send_page_view: false });
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GOOGLE_TAG_ID)}`);
  }
}

/** Loads the ad pixels (when on and not refused) and tells them about each page opened. Renders nothing. */
export const AdPixels: React.FC = () => {
  const { pathname } = useLocation();
  React.useEffect(() => {
    if (!ADS_ON || adsRefused()) return;
    loadPixels();
    const w = window as Win;
    w.fbq?.('track', 'PageView');
    w.gtag?.('event', 'page_view', { page_path: pathname, page_location: window.location.href, page_title: document.title });
  }, [pathname]);
  return null;
};

const link = 'underline underline-offset-2 hover:text-ink';

/** Small print for the footer: the ad-cookie line with its off switch (only when pixels are on), and a line telling
 * a browser that it isn't counted (only on a browser that used ?count=off). */
export const TrackingNotice: React.FC = () => {
  const [, redraw] = React.useReducer((n: number) => n + 1, 0);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  const quiet = notCounted();
  const refused = adsRefused();
  if (!quiet && !ADS_ON) return null;
  // Pixels already loaded can't be unloaded, so turning them off reloads the page without them.
  const adsOff = () => { setFlag(NO_ADS_KEY, true); window.location.reload(); };
  const adsBackOn = () => { setFlag(NO_ADS_KEY, false); redraw(); };
  const countAgain = () => { setFlag(NO_COUNT_KEY, false); window.location.reload(); };
  return (
    <div className="border-t border-line-2" data-tracking-notice>
      <div className="container-x space-y-1 py-4 text-xs leading-relaxed text-ink-3">
        {ADS_ON && !quiet && (refused
          ? <p>Ad cookies are off in this browser. {localStorageHas(NO_ADS_KEY) && <button type="button" onClick={adsBackOn} className={link}>Turn them back on</button>}</p>
          : <p>This site uses cookies from Meta and Google to show Bruce Works ads to people who visited. <button type="button" onClick={adsOff} className={link}>Turn off ad cookies</button> · <a href="/privacy-policy/#advertising-cookies" className={link}>Privacy policy</a></p>)}
        {quiet && <p>This browser isn’t counted in site visits{ADS_ON ? ' and gets no ad cookies' : ''}. <button type="button" onClick={countAgain} className={link}>Count it again</button></p>}
      </div>
    </div>
  );
};

const localStorageHas = (key: string) => {
  try { return localStorage.getItem(key) === '1'; } catch { return false; }
};

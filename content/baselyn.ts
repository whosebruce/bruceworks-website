// Baselyn (said "base line"): the product Bruce Works sets up. Bruce, 2026-12-25: the site stops calling it "Command
// Center" and "Bruce Works OS". Two parts: Baselyn OS (the computer) and the Baselyn app (iPhone, iPad, Android).
//
// Its own website, baselynos.app, went up 2026-12-25. The address lives here and nowhere else, behind one switch:
//   live: false  every "See Baselyn" button stays on this site, at /baselyn/, and no page links to the new address
//   live: true   "See Baselyn" goes to the new site, and /baselyn/ gets a button to it too
// Flip it only once https://baselynos.app/ opens. scripts/verify-routes.mjs reads the switch and checks whichever is on.
export const BASELYN_SITE = { url: 'https://baselynos.app/', live: true as boolean };

/** This site's own page: what it is, and how Bruce sets it up. */
export const BASELYN_PAGE = '/baselyn/';

/** The "See Baselyn" button, wherever it shows. */
export const SEE_BASELYN: { label: string; href: string; external?: boolean } = BASELYN_SITE.live
  ? { label: 'See Baselyn', href: BASELYN_SITE.url, external: true }
  : { label: 'See Baselyn', href: BASELYN_PAGE };

type Shot = { src: string; alt: string; w: number; h: number };

/** Baselyn OS on a computer. Real screens, made-up data. */
export const OS_SHOT: Shot = { src: '/media/art/baselyn-os-projects-1440.webp', w: 1440, h: 900,
  alt: 'Baselyn OS on a computer: the Projects screen, with two made-up clients and two made-up ventures' };

/** The Baselyn app on a phone, for /baselyn/. Always the Liquid Glass look, never Field Manual (Bruce, 2026-12-25). Real
 *  screens, made-up data. Add one here and it shows; with none, the page closes up and shows no empty boxes. */
export const APP_SHOTS: (Shot & { label: string })[] = [
  { src: '/media/art/baselyn-app-today-780.webp', w: 780, h: 1696, label: 'See what needs you',
    alt: 'The Baselyn app, Today: two events coming up and an agent asking to run a backup again, with made-up data' },
  { src: '/media/art/baselyn-app-mira-780.webp', w: 780, h: 1696, label: 'Talk to your agents',
    alt: 'The Baselyn app, a chat with the agent Mira about what is left before a menu page goes live, with made-up data' },
  { src: '/media/art/baselyn-app-approve-780.webp', w: 780, h: 1696, label: 'Answer what they ask',
    alt: 'The Baselyn app: Mira asks before sending a quote, with the buttons Not yet and Send it, with made-up data' },
];

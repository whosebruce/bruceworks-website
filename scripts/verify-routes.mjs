#!/usr/bin/env node
/**
 * Deterministic verification of the built dist/ artifact. Runs as part of
 * `npm run build` and fails the build on any error. Checks:
 *   1. Direct HTTP 200 + full app shell for every clean route
 *   2. Route-specific metadata (title/description/robots/canonical/OG)
 *   3. Root-relative assets resolve, JSON-LD parses, sitemap is consistent
 *   4. No `#/` navigation links in shells or rendered pages
 *   5. Legacy `/#/...` URLs redirect exactly once in a real browser
 *      (headless Chrome over the DevTools protocol), with no loops
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStaticServer } from './lib/static-server.mjs';
import { launchChrome, visit } from './lib/cdp.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const seo = JSON.parse(readFileSync(join(root, 'seo', 'routes.json'), 'utf8'));
const gov = JSON.parse(readFileSync(join(root, 'content', 'government.json'), 'utf8'));

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail && !pass ? ` — ${detail}` : ''}`);
};

const decodeEntities = (value) =>
  value
    .replaceAll('&quot;', '"')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&');

const attrContent = (html, pattern) => {
  const match = html.match(pattern);
  return match ? decodeEntities(match[1]) : null;
};

// Pages that moved, and the markdown copy that moved with /command-center/.
const movedFrom = seo.redirects.flatMap((r) => [r.from, r.from.replace(/\/$/, '.md')]);
// Baselyn's own site and its on/off switch, read from content/baselyn.ts so the checks follow whichever way it's set.
const baselynSource = readFileSync(join(root, 'content', 'baselyn.ts'), 'utf8');
const [, baselynUrl, baselynSwitch] = baselynSource.match(/BASELYN_SITE = \{ url: '([^']+)', live: (true|false)/);
const baselynHost = new URL(baselynUrl).host;
const baselynLive = baselynSwitch === 'true';

let server = null;
let chrome = null;

async function main() {
  if (!existsSync(join(dist, 'index.html'))) {
    console.error('verify-routes: dist/index.html missing — run the build first');
    process.exit(1);
  }

  server = await createStaticServer(dist);
  const origin = server.origin;
  const siteOrigin = seo.site.origin;

  // ---------- 1+2+3: direct requests, metadata, JSON-LD, assets ----------
  const assetPaths = new Set();
  for (const route of seo.routes) {
    const response = await fetch(`${origin}${route.path}`, { redirect: 'manual' });
    const html = await response.text();
    check(`GET ${route.path} → 200`, response.status === 200, `got ${response.status}`);
    check(`${route.path} serves app shell`, html.includes('<div id="root">'));
    check(
      `${route.path} has route-specific static body`,
      html.includes(`data-static-route-shell="${route.path}"`) && html.includes('<h1>') && html.includes('<noscript>')
    );
    const bodyText = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[^;]+;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const bodyWords = bodyText ? bodyText.split(' ').length : 0;
    check(`${route.path} static body has at least 100 words`, bodyWords >= 100, `got ${bodyWords}`);
    check(
      `${route.path} static body has crawlable navigation`,
      html.includes('<a href="/services/">Services</a>') &&
        html.includes('<a href="/our-work/">Systems in Use</a>') &&
        html.includes('<a href="/contact/">Contact</a>')
    );

    const title = attrContent(html, /<title>([^<]*)<\/title>/);
    check(`${route.path} title`, title === route.title, `got ${JSON.stringify(title)}`);
    const description = attrContent(html, /<meta name="description" content="([^"]*)">/);
    check(`${route.path} description`, description === route.description, `got ${JSON.stringify(description)}`);
    const robots = attrContent(html, /<meta name="robots" content="([^"]*)">/);
    check(`${route.path} robots`, robots === route.robots, `got ${JSON.stringify(robots)}`);
    const canonical = attrContent(html, /<link rel="canonical" href="([^"]*)">/);
    check(`${route.path} canonical`, canonical === `${siteOrigin}${route.path}`, `got ${JSON.stringify(canonical)}`);
    const ogUrl = attrContent(html, /<meta property="og:url" content="([^"]*)">/);
    check(`${route.path} og:url`, ogUrl === `${siteOrigin}${route.path}`, `got ${JSON.stringify(ogUrl)}`);
    const ogTitle = attrContent(html, /<meta property="og:title" content="([^"]*)">/);
    check(`${route.path} og:title`, ogTitle === route.title, `got ${JSON.stringify(ogTitle)}`);
    const expectedOgDescription = route.ogDescription ?? route.description;
    const ogDescription = attrContent(html, /<meta property="og:description" content="([^"]*)">/);
    check(`${route.path} og:description`, ogDescription === expectedOgDescription, `got ${JSON.stringify(ogDescription)}`);

    const jsonldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    let jsonldOk = jsonldBlocks.length > 0;
    let jsonldDetail = jsonldBlocks.length === 0 ? 'no JSON-LD blocks' : '';
    for (const [, block] of jsonldBlocks) {
      try {
        JSON.parse(block);
      } catch (error) {
        jsonldOk = false;
        jsonldDetail = String(error);
      }
    }
    check(`${route.path} JSON-LD parses`, jsonldOk, jsonldDetail);
    if (route.jsonld) {
      check(
        `${route.path} route JSON-LD present`,
        jsonldBlocks.some(([, block]) => block.includes(`${route.path}#webpage`))
      );
    }

    check(`${route.path} has no #/ links in shell`, !html.includes('href="#/') && !html.includes('href="/#/'));

    for (const match of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
      const path = match[1];
      if (!path.startsWith('//')) assetPaths.add(path.split('#')[0]);
    }

    // GitHub Pages 301s directory paths without a trailing slash.
    if (route.path !== '/') {
      const bare = route.path.slice(0, -1);
      const redirect = await fetch(`${origin}${bare}`, { redirect: 'manual' });
      check(
        `GET ${bare} → 301 ${route.path}`,
        redirect.status === 301 && redirect.headers.get('location') === route.path,
        `got ${redirect.status} → ${redirect.headers.get('location')}`
      );
    }
  }

  // Moved pages: the old address answers, says where the page went, and stays out of the sitemap and the route list.
  for (const { from, to } of seo.redirects) {
    const bare = await fetch(`${origin}${from.slice(0, -1)}`, { redirect: 'manual' });
    check(`GET ${from.slice(0, -1)} → 301 ${from}`, bare.status === 301 && bare.headers.get('location') === from);
    const response = await fetch(`${origin}${from}`, { redirect: 'manual' });
    const html = await response.text();
    check(`GET ${from} → 200, a redirect page`, response.status === 200 && !html.includes('<div id="root">'), `got ${response.status}`);
    check(`${from} canonical is ${to}`, html.includes(`<link rel="canonical" href="${siteOrigin}${to}">`));
    check(`${from} moves without JavaScript too`, html.includes(`<noscript><meta http-equiv="refresh" content="0; url=${to}"></noscript>`));
    check(`${from} has a plain link to ${to}`, html.includes(`<a href="${to}">`));
    check(`${from} isn't noindex, so search follows the move`, !/noindex/i.test(html));
    check(`${to} is a route and ${from} isn't`, seo.routes.some((r) => r.path === to) && !seo.routes.some((r) => r.path === from));
    const md = await fetch(`${origin}${from.replace(/\/$/, '.md')}`).then((r) => r.text());
    const newMd = await fetch(`${origin}${to.replace(/\/$/, '.md')}`).then((r) => r.text());
    check(`${from.replace(/\/$/, '.md')} still serves the text and names its new address`, md.startsWith(`> This file moved to ${siteOrigin}${to.replace(/\/$/, '.md')}.`) && md.endsWith(newMd));
  }

  // The product is Baselyn: its old names are gone from everything the build ships, the demo included. (Skin files are
  // left out: the old name is only in their comments.)
  {
    const stale = [];
    const scan = (dir) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) scan(full);
        else if (/\.(html|js|json|md|txt|xml|svg|webmanifest)$/.test(entry.name) && /command center|bruce works os\b/i.test(readFileSync(full, 'utf8'))) stale.push(full.replace(dist, ''));
      }
    };
    scan(dist);
    // the demo's title bar puts this tag after the company name, so "OS" there reads as the old name
    check('the demo title bar says Baselyn', readFileSync(join(dist, 'demo', 'index.html'), 'utf8').includes('"short":"Baselyn"'));
    check('no old product name in the built site', stale.length === 0, stale.join(', '));
  }

  for (const page of seo.staticPages) {
    const response = await fetch(`${origin}${page.path}`, { redirect: 'manual' });
    const html = await response.text();
    check(`GET ${page.path} (static) → 200`, response.status === 200, `got ${response.status}`);
    check(`${page.path} canonical intact`, html.includes(`<link rel="canonical" href="${siteOrigin}${page.path}"`));

    // Explicit home navigation: one link near the top (inside <header>) and one
    // after the main content, both labelled and targeting canonical `/` with no
    // hash routing and no JavaScript/history dependency.
    const homeLinks = [...html.matchAll(/<a\b[^>]*class="home-link"[^>]*>/g)].filter(([tag]) =>
      tag.includes('href="/"')
    );
    check(`${page.path} has exactly two explicit home links to /`, homeLinks.length === 2, `found ${homeLinks.length}`);
    check(
      `${page.path} home links are labelled "Back to Bruce Works home"`,
      (html.match(/Back to Bruce Works home/g) ?? []).length === 2
    );
    if (homeLinks.length === 2) {
      check(`${page.path} top home link sits inside the header`, homeLinks[0].index < html.indexOf('</header>'));
      const contentEnd = Math.max(html.lastIndexOf('</section>'), html.lastIndexOf('</article>'));
      check(
        `${page.path} bottom home link follows the main content`,
        homeLinks[1].index > contentEnd && homeLinks[1].index < html.indexOf('</main>')
      );
    }
    check(
      `${page.path} references self-hosted field-manual fonts`,
      html.includes("url('/fonts/Barlow-Regular.ttf')") && html.includes("url('/fonts/BigShouldersDisplay-800.ttf')")
    );

    // Compliance surfaces stay intact around the navigation addition.
    if (page.path === '/sms-consent/') {
      check(
        `${page.path} form still posts to FormSubmit`,
        html.includes('action="https://formsubmit.co/info@bruceworks.net"')
      );
      check(
        `${page.path} keeps both explicit SMS preference options`,
        html.includes('value="yes_informational_sms"') && html.includes('value="no_sms_calls_only"')
      );
      check(
        `${page.path} keeps no SMS option preselected`,
        !/name="sms_preference"[^>]*\bchecked\b/.test(html)
      );
      check(
        `${page.path} keeps hidden disclosure/source fields`,
        html.includes('name="sms_disclosure_version" value="2026-07-17"') &&
          html.includes('name="sms_source_page" value="https://bruceworks.net/sms-consent/"')
      );
    }
    if (page.path === '/privacy-policy/') {
      check(
        `${page.path} keeps mobile opt-in non-sharing commitment`,
        html.includes('Mobile opt-in information and consent are never shared')
      );
    }
  }

  for (const path of [...assetPaths].sort()) {
    const response = await fetch(`${origin}${path}`, { redirect: 'manual' });
    check(`asset ${path} → 200`, response.status === 200, `got ${response.status}`);
  }

  // The site for AI agents (content/agent-docs.ts): every markdown copy listed in llms.txt is served and names its page,
  // that page's shell points back to it, /pricing.md and /pricing/'s offers carry every price in content/pricing.ts,
  // and robots.txt says what AI may do with the content.
  {
    const llms = await fetch(`${origin}/llms.txt`).then((r) => r.text());
    const docs = [...llms.matchAll(new RegExp(`\\]\\(${siteOrigin.replaceAll('.', '\\.')}(/[\\w-]+\\.md)\\)`, 'g'))].map((m) => m[1]);
    check('/llms.txt lists /pricing.md and the other markdown pages', docs.includes('/pricing.md') && docs.length >= 5, `found ${docs.join(', ')}`);
    for (const path of docs) {
      const response = await fetch(`${origin}${path}`);
      const md = await response.text();
      const page = md.match(new RegExp(`^> For AI agents and assistants: ${siteOrigin.replaceAll('.', '\\.')}(/[\\w/-]*)`, 'm'))?.[1];
      check(`GET ${path} → 200 markdown naming its page`, response.status === 200 && md.startsWith('# ') && !!page && seo.routes.some((r) => r.path === page), `got ${response.status}, page ${page}`);
      if (!page) continue;
      const shell = readFileSync(join(dist, page === '/' ? '' : page, 'index.html'), 'utf8');
      check(`${page} shell names ${path} as its markdown alternate`, shell.includes(`<link rel="alternate" type="text/markdown" href="${path}"`));
    }

    const source = readFileSync(join(root, 'content', 'pricing.ts'), 'utf8');
    const prices = [...source.matchAll(/price: '([^']+)'/g)].map((m) => m[1]);
    const pricingMd = await fetch(`${origin}/pricing.md`).then((r) => r.text());
    const missing = prices.filter((p) => !pricingMd.includes(p));
    check(`/pricing.md has all ${prices.length} prices from content/pricing.ts`, prices.length > 0 && missing.length === 0, `missing ${missing.join(', ')}`);

    const pricingShell = readFileSync(join(dist, 'pricing', 'index.html'), 'utf8');
    const catalog = [...pricingShell.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map(([, block]) => { try { return JSON.parse(block); } catch { return null; } })
      .find((j) => j?.hasOfferCatalog)?.hasOfferCatalog;
    const offered = new Set((catalog?.itemListElement ?? []).map((o) => o.price));
    const amounts = [...new Set([...source.matchAll(/(?:price: '|per: '[^']*?)(?:from )?\$([\d,]+)/g)].map((m) => m[1].replaceAll(',', '')))];
    const unpriced = amounts.filter((a) => !offered.has(a));
    check(`/pricing/ offers JSON-LD has all ${amounts.length} dollar amounts from content/pricing.ts`, !!catalog && unpriced.length === 0, catalog ? `missing ${unpriced.join(', ')}` : 'no OfferCatalog');

    const robots = await fetch(`${origin}/robots.txt`).then((r) => r.text());
    check('robots.txt declares content signals', /^Content-Signal: search=(yes|no), ai-input=(yes|no), ai-train=(yes|no)$/m.test(robots));
  }

  for (const pdf of [
    '/documents/Bruce-Works-LLC-Capability-Statement.pdf',
    '/documents/Bruce-Works-LLC-Certification-Verification-Summary.pdf',
  ]) {
    const response = await fetch(`${origin}${pdf}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    check(
      `pdf ${pdf} → 200 and is a PDF`,
      response.status === 200 && String.fromCharCode(...bytes.slice(0, 5)) === '%PDF-',
      `got ${response.status}`
    );
  }

  // ---------- sitemap + robots ----------
  const sitemapResponse = await fetch(`${origin}/sitemap.xml`);
  const sitemap = await sitemapResponse.text();
  check('GET /sitemap.xml → 200', sitemapResponse.status === 200);
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc);
  check('sitemap has no hash URLs', locs.every((loc) => !loc.includes('#')));
  const expectedLocs = new Set([
    ...seo.routes.filter((route) => route.sitemap).map((route) => `${siteOrigin}${route.path}`),
    ...seo.staticPages.map((page) => `${siteOrigin}${page.path}`),
    ...seo.standalonePages.map((page) => `${siteOrigin}${page.path}`),
  ]);
  check(
    'sitemap matches indexable routes exactly',
    locs.length === expectedLocs.size &&
      new Set(locs).size === locs.length &&
      locs.every((loc) => expectedLocs.has(loc)),
    `sitemap: ${locs.join(', ')} | expected: ${[...expectedLocs].join(', ')}`
  );
  for (const loc of locs) {
    const localUrl = loc.replace(siteOrigin, origin);
    const response = await fetch(localUrl, { redirect: 'manual' });
    check(`sitemap URL ${loc.replace(siteOrigin, '')} → 200`, response.status === 200, `got ${response.status}`);
  }
  const robotsResponse = await fetch(`${origin}/robots.txt`);
  const robotsText = await robotsResponse.text();
  check('robots.txt → 200 and references sitemap', robotsResponse.status === 200 && robotsText.includes('sitemap.xml'));

  // Bruce's digital business card (/bruce/, content/card.json): the contact file "Save my contact" opens is a real
  // vCard with his name, both numbers, the email, the card's address, the channels and a photo, folded the way phones
  // expect; the scan code is served. scripts/make-card-files.py writes both from card.json.
  const card = JSON.parse(readFileSync(join(root, 'content', 'card.json'), 'utf8'));
  const vcfResponse = await fetch(`${origin}${card.vcf}`);
  const vcf = await vcfResponse.text();
  check(`GET ${card.vcf} → 200`, vcfResponse.status === 200, `got ${vcfResponse.status}`);
  const vcfLines = vcf.replace(/\r\n[ \t]/g, '').split('\r\n');
  const digits = (e164) => e164.replace(/\D/g, '');
  check('contact file is a vCard 3.0 with CRLF line ends', vcf.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n') && vcf.endsWith('END:VCARD\r\n') && !/[^\r]\n/.test(vcf));
  check('contact file lines fold at 75 octets', vcf.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
  check('contact file names Jonathan Bruce of Bruce Works LLC',
    vcfLines.includes(`FN:${card.first} ${card.last}`) && vcfLines.includes(`ORG:${card.org}`) && vcfLines.includes(`NICKNAME:${card.goesBy}`));
  check('contact file has the call and text numbers', [card.call.tel, card.text.tel].every((t) =>
    vcfLines.some((l) => /^(item\d+\.)?TEL[;:]/.test(l) && digits(l.split(':').pop()) === digits(t))));
  check('contact file has the email', vcfLines.some((l) => l.startsWith('EMAIL') && l.endsWith(`:${card.email}`)));
  check('contact file links the website, the free call and the card',
    [card.website, card.book, card.url].every((u) => vcfLines.some((l) => /^(item\d+\.)?URL:/.test(l) && l.endsWith(u))));
  check('contact file lists the four channels', card.social.length === 4 && card.social.every((x) => vcfLines.includes(`X-SOCIALPROFILE;TYPE=${x.type}:${x.url}`)));
  check('contact file carries a photo', vcfLines.some((l) => l.startsWith('PHOTO;ENCODING=b;TYPE=JPEG:/9j/')));
  check('contact file has no street address', vcfLines.some((l) => l === `ADR;TYPE=WORK:;;;${card.city};${card.region};;USA`));
  const qrResponse = await fetch(`${origin}${card.qr}`);
  check(`GET ${card.qr} → 200, an SVG`, qrResponse.status === 200 && (await qrResponse.text()).startsWith('<svg'));

  // Case studies: every slug in content/case-studies.ts has a route (and so a shell and a sitemap entry), and every
  // /case-studies/<slug>/ route has a case study behind it. An unknown slug is a real 404.
  const caseSlugs = [
    ...readFileSync(join(root, 'content', 'case-studies.ts'), 'utf8').matchAll(/^\s+slug: '([a-z0-9-]+)',$/gm),
  ].map(([, slug]) => slug);
  const caseRoutes = seo.routes
    .map((route) => route.path.match(/^\/case-studies\/([^/]+)\/$/)?.[1])
    .filter(Boolean);
  check('case studies found in content/case-studies.ts', caseSlugs.length > 0, 'no slugs matched');
  check(
    'every case study has a route in seo/routes.json and vice versa',
    caseSlugs.length === caseRoutes.length && caseSlugs.every((slug) => caseRoutes.includes(slug)),
    `content: ${caseSlugs.join(', ')} | routes: ${caseRoutes.join(', ')}`
  );
  check('case study index route present', seo.routes.some((route) => route.path === '/case-studies/'));
  const missingCase = await fetch(`${origin}/case-studies/no-such-case/`, { redirect: 'manual' });
  check('unknown case study → 404 status', missingCase.status === 404, `got ${missingCase.status}`);

  // Unknown paths must be a real 404 (no soft-200, no redirect loop).
  const missing = await fetch(`${origin}/this-route-does-not-exist/`, { redirect: 'manual' });
  check('unknown route → 404 status', missing.status === 404, `got ${missing.status}`);

  // Raw scan of every built HTML file for hash navigation links.
  const scanShells = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) scanShells(full);
      else if (entry.name.endsWith('.html')) {
        const html = readFileSync(full, 'utf8');
        check(
          `no #/ hrefs in ${full.replace(dist, 'dist')}`,
          !html.includes('href="#/') && !html.includes('href="/#/')
        );
      }
    }
  };
  scanShells(dist);

  // ---------- 4+5: real-browser checks ----------
  chrome = await launchChrome();

  const urlTail = (url) => {
    const parsed = new URL(url);
    return parsed.pathname + parsed.search + parsed.hash;
  };

  // BBB seal expressions (see the BBB checks below). The seal image loads from BBB's server, so the checks read its
  // attributes rather than wait on BBB.
  const bbbFacts = gov.bbbAccreditation;
  const bbbHref = `${bbbFacts.profileUrl}/#sealclick`;
  const bbbSinceLine = `${bbbFacts.name} since ${bbbFacts.accreditedSinceLong}`;
  const bbbSealsOk = (scope) => `(() => {
    const seals = [...document.querySelectorAll(${JSON.stringify(`${scope} [data-bbb-seal]`)})];
    if (!seals.length) return 'no BBB seal in ${scope}';
    for (const s of seals) {
      const img = s.querySelector('img');
      if (!img || img.getAttribute('src') !== ${JSON.stringify(bbbFacts.seal.url)}) return 'seal is not the dynamic seal: ' + (img && img.getAttribute('src'));
      if (img.getAttribute('width') !== '${bbbFacts.seal.width}' || img.getAttribute('height') !== '${bbbFacts.seal.height}') return 'seal size changed';
      const link = img.closest('a');
      if (!link || link.getAttribute('href') !== ${JSON.stringify(bbbHref)} || link.target !== '_blank' || !/\\bnofollow\\b/.test(link.rel)) return 'seal not linked to the BBB profile';
      const review = [...s.querySelectorAll('a')].find((a) => /^Click for Review\\b/.test(a.innerText.trim()));
      if (!review || review.getAttribute('href') !== ${JSON.stringify(bbbHref)} || review.target !== '_blank' || !/\\bnofollow\\b/.test(review.rel)) return 'no Click for Review link';
      const ri = img.getBoundingClientRect(), rr = review.getBoundingClientRect();
      if (rr.left < ri.right - 1 && rr.top < ri.bottom - 1) return 'Click for Review is not next to or below the seal';
      if (rr.left - ri.right > 80) return 'Click for Review is too far from the seal';
    }
    return true;
  })()`;
  // every mention of BBB sits in a [data-bbb] block (its words) or the seal itself
  const bbbOnlyInBlocks = (scope) => `(() => { const m = document.querySelector(${JSON.stringify(scope)}).cloneNode(true); m.querySelectorAll('[data-bbb], [data-bbb-seal]').forEach((e) => e.remove()); return !/\\bBBB\\b|accredit|better business/i.test(m.textContent) || 'BBB outside its block'; })()`;
  const noBbbRating = "!/\\bBBB\\s+rat(?:ing|ed)\\b|\\brat(?:ing|ed)\\s*(?:of\\s+|:\\s*)?[A-F][+-](?![\\w+-])|(?<![\\w/+])A\\+(?![\\w+])/i.test(document.body.innerText)";

  const browserTest = async (name, startPath, expectations) => {
    const page = await visit(chrome.connection, `${origin}${startPath}`, { viewport: expectations.viewport });
    try {
      const finalHref = await page.evaluate('location.href');
      const final = urlTail(finalHref);
      const hops = page.navigations.length;
      if (expectations.final !== undefined) {
        check(`${name}: lands on ${expectations.final}`, final === expectations.final, `got ${final}`);
      }
      check(
        `${name}: at most ${(expectations.maxNavigations ?? 2) === 2 ? 'one redirect hop' : `${expectations.maxNavigations - 1} redirect hops`} (no loops)`,
        hops <= (expectations.maxNavigations ?? 2),
        `navigations: ${page.navigations.map(urlTail).join(' → ')}`
      );
      if (expectations.exactNavigations !== undefined) {
        check(
          `${name}: navigation count is ${expectations.exactNavigations}`,
          hops === expectations.exactNavigations,
          `navigations: ${page.navigations.map(urlTail).join(' → ')}`
        );
      }
      if (expectations.hop !== undefined) {
        check(
          `${name}: redirect hop preserves data (${expectations.hop})`,
          page.navigations.length === 2 && urlTail(page.navigations[1]) === expectations.hop,
          `navigations: ${page.navigations.map(urlTail).join(' → ')}`
        );
      }
      if (expectations.mounted) {
        const mounted = await page.evaluate(
          "!!document.getElementById('root') && document.getElementById('root').children.length > 0"
        );
        check(`${name}: React app shell mounted`, mounted === true);
        const staticFallbackRemoved = await page.evaluate("document.querySelector('[data-static-route-shell]') === null");
        check(`${name}: React replaces the static fallback`, staticFallbackRemoved === true);
        const hashAnchors = await page.evaluate('document.querySelectorAll(\'a[href*="#/"]\').length');
        check(`${name}: rendered page emits no #/ links`, hashAnchors === 0, `found ${hashAnchors}`);
        const staleLinks = await page.evaluate(`[...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')).filter((h) => ${JSON.stringify(movedFrom)}.some((m) => h.startsWith(m))).join(', ')`);
        check(`${name}: links go straight to the new address, never through a redirect`, staleLinks === '', `found ${staleLinks}`);
        // baselynos.app shows up only when its switch is on (content/baselyn.ts)
        if (!baselynLive) {
          const early = await page.evaluate(`document.querySelectorAll('a[href*="${baselynHost}"]').length`);
          check(`${name}: no link to ${baselynHost} while its switch is off`, early === 0, `found ${early}`);
        }
      }
      if (expectations.title !== undefined) {
        const title = await page.evaluate('document.title');
        check(`${name}: title "${expectations.title}"`, title === expectations.title, `got ${JSON.stringify(title)}`);
      }
      if (expectations.bodyIncludes) {
        for (const text of expectations.bodyIncludes) {
          const found = await page.evaluate(`document.body.innerText.includes(${JSON.stringify(text)})`);
          check(`${name}: page shows ${JSON.stringify(text)}`, found === true);
        }
      }
      if (expectations.evaluate) {
        for (const [label, expression] of Object.entries(expectations.evaluate)) {
          const value = await page.evaluate(expression);
          check(`${name}: ${label}`, value === true, `got ${JSON.stringify(value)}`);
        }
      }
    } finally {
      await page.close();
    }
  };

  // Every clean route loads directly with zero redirects and no hash links.
  for (const route of seo.routes) {
    await browserTest(`direct ${route.path}`, route.path, {
      final: route.path,
      exactNavigations: 1,
      mounted: true,
      title: route.title,
    });
  }

  // Moved pages, in a real browser: one hop, with the query and the #section kept, and the section is there.
  for (const { from, to } of seo.redirects) {
    const title = seo.routes.find((route) => route.path === to).title;
    await browserTest(`moved ${from}`, from, { final: to, mounted: true, title });
    await browserTest(`moved ${from} without the slash`, from.slice(0, -1), { final: to, mounted: true, title });
    await browserTest(`moved ${from} keeps ?query`, `${from}?utm_source=flyer`, { final: `${to}?utm_source=flyer`, mounted: true });
    // two moves, years apart: #/ to the clean address, then to the new one
    await browserTest(`moved ${from} as an old hash route`, `/#${from}`, { final: to, exactNavigations: 3, maxNavigations: 3, mounted: true, title });
  }
  for (const id of ['pitch', 'modules', 'agents', 'look', 'privacy', 'stack', 'math']) {
    await browserTest(`moved /command-center/#${id}`, `/command-center/?a=1#${id}`, {
      final: `/baselyn/?a=1#${id}`,
      mounted: true,
      evaluate: { 'the section is there': `!!document.getElementById('${id}')` },
    });
  }
  // Sections that were renamed on pages that didn't move: the old # still lands on the same section.
  for (const [path, old, id] of [
    ['/services/', 'command-center-foundation', 'baselyn-setup'],
    ['/services/', 'command-center-operator', 'baselyn-operator'],
    ['/faq/', 'command-center', 'baselyn'],
  ]) {
    await browserTest(`old section ${path}#${old}`, `${path}#${old}`, {
      mounted: true,
      evaluate: { [`lands on #${id}`]: `(async () => { await new Promise((r) => setTimeout(r, 1200)); const e = document.getElementById('${id}'); if (!e) return 'no #${id}'; const t = Math.round(e.getBoundingClientRect().top); return Math.abs(t) < 250 || 'top at ' + t; })()` },
    });
  }
  // The product page names it, says how to say it and that it's a private beta, and never promises the App Store.
  await browserTest('/baselyn/ on a phone', '/baselyn/', {
    viewport: { width: 390, height: 844, mobile: true },
    mounted: true,
    evaluate: {
      'the name is the headline': "/^baselyn/i.test(document.querySelector('h1').innerText)",
      'says how to say it, in the first screen': "(() => { const p = [...document.querySelectorAll('main p')].find((x) => x.textContent.includes('“base line.”')); return !!p && p.getBoundingClientRect().top < innerHeight; })()",
      'both parts, the private beta and the App Store line': "['Baselyn OS', 'Baselyn app', 'Private beta. Not in the App Store yet.'].every((t) => document.querySelector('#parts').textContent.includes(t))",
      'nothing about open source': "!/open.?source/i.test(document.querySelector('main').innerText)",
      'every picture loads': "(async () => { const imgs = [...document.querySelectorAll('main img')]; imgs.forEach((i) => { i.loading = 'eager'; }); await Promise.all(imgs.map((i) => i.decode().catch(() => null))); const bad = imgs.filter((i) => !i.naturalWidth).map((i) => i.getAttribute('src')); return bad.length === 0 || 'broken: ' + bad.join(', '); })()",
      [`its own site is ${baselynLive ? 'linked' : 'not linked yet'}`]: `!!document.querySelector('main a[href="${baselynUrl}"]') === ${baselynLive}`,
      'no horizontal overflow': 'document.documentElement.scrollWidth <= document.documentElement.clientWidth',
    },
  });
  await browserTest('"See Baselyn" on the homepage follows the switch', '/', {
    mounted: true,
    evaluate: {
      [`goes to ${baselynLive ? baselynUrl : '/baselyn/'}`]: `(() => { const a = [...document.querySelectorAll('#built a')].find((x) => /^see baselyn/i.test(x.innerText.trim())); return !!a && a.getAttribute('href') === '${baselynLive ? baselynUrl : '/baselyn/'}'; })()`,
    },
  });

  // Legacy hash-route compatibility, exactly one hop, data preserved.
  await browserTest('legacy /#/services', '/#/services', {
    final: '/services/',
    mounted: true,
    title: seo.routes.find((route) => route.path === '/services/').title,
  });
  await browserTest('legacy /#/services?utm_source=legacy', '/#/services?utm_source=legacy', {
    final: '/services/?utm_source=legacy',
    mounted: true,
  });
  await browserTest('legacy /?a=1#/services?b=2 merges queries', '/?a=1#/services?b=2', {
    final: '/services/?a=1&b=2',
    mounted: true,
  });
  await browserTest('legacy /#/review?submitted=true', '/#/review?submitted=true', {
    hop: '/review/?submitted=true',
    mounted: true,
    bodyIncludes: ['Message Sent'],
  });
  await browserTest('legacy /?submitted=true#/review', '/?submitted=true#/review', {
    hop: '/review/?submitted=true',
    mounted: true,
    bodyIncludes: ['Message Sent'],
  });
  await browserTest('legacy /#/faq#pricing keeps fragment', '/#/faq#pricing', {
    final: '/faq/#pricing',
    mounted: true,
  });

  // /faq/'s FAQPage JSON-LD (seo/routes.json) must say exactly what the page shows (content/faq.ts), in order.
  await browserTest('faq page matches its FAQPage JSON-LD', '/faq/', {
    mounted: true,
    evaluate: {
      'every JSON-LD question and answer is on the page, word for word':
        `(() => {
          const ld = Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
            .map((s) => { try { return JSON.parse(s.textContent); } catch { return null; } })
            .find((j) => j && j['@type'] === 'FAQPage');
          if (!ld) return 'no FAQPage JSON-LD on /faq/';
          const qs = Array.from(document.querySelectorAll('[data-faq-q]')).map((e) => e.textContent.trim());
          const as = Array.from(document.querySelectorAll('[data-faq-a]')).map((e) => e.textContent.trim());
          if (ld.mainEntity.length !== qs.length) return 'page shows ' + qs.length + ' questions, JSON-LD has ' + ld.mainEntity.length + ': update seo/routes.json from content/faq.ts';
          for (let i = 0; i < qs.length; i++) {
            if (ld.mainEntity[i].name !== qs[i]) return 'question ' + (i + 1) + ' differs: ' + qs[i];
            if (ld.mainEntity[i].acceptedAnswer.text !== as[i]) return 'answer ' + (i + 1) + ' differs (' + qs[i] + '): update seo/routes.json from content/faq.ts';
          }
          return true;
        })()`,
    },
  });
  await browserTest('legacy /#/ home', '/#/', {
    final: '/',
    exactNavigations: 1,
    mounted: true,
  });
  await browserTest('legacy /#/privacy-policy → static page', '/#/privacy-policy', {
    final: '/privacy-policy/',
    title: 'Privacy Policy | Bruce Works LLC',
  });
  await browserTest('legacy /#/government-capabilities', '/#/government-capabilities', {
    final: '/government-capabilities/',
    mounted: true,
    title: 'Government Capabilities | Bruce Works LLC',
  });
  await browserTest('legacy unknown /#/no-such-page → 404 page', '/#/no-such-page', {
    final: '/no-such-page/',
    mounted: true,
    bodyIncludes: ['Page not found'],
  });

  // Government CTA is web-native and reaches the contact form's government mode.
  await browserTest('government page CTA', '/government-capabilities/', {
    mounted: true,
    evaluate: {
      'Discuss an Opportunity links to /contact/?topic=government':
        'Array.from(document.querySelectorAll(\'a\')).some(a => a.getAttribute(\'href\') === \'/contact/?topic=government\' && a.textContent.includes(\'Discuss an Opportunity\'))',
      'no mailto CTA remains for Discuss an Opportunity':
        '!Array.from(document.querySelectorAll(\'a\')).some(a => (a.getAttribute(\'href\') || \'\').startsWith(\'mailto:\') && a.textContent.includes(\'Discuss an Opportunity\'))',
      'both PDFs have view and download links':
        'new Set(Array.from(document.querySelectorAll(\'a[href$=".pdf"]\')).map(a => a.getAttribute(\'href\'))).size === 2 && Array.from(document.querySelectorAll(\'a[href$=".pdf"]\')).length === 4',
      'Cal eProcure link present':
        'Array.from(document.querySelectorAll(\'a\')).some(a => a.href === \'https://caleprocure.ca.gov/pages/PublicSearch/supplier-search.aspx\')',
      'SBA Small Business Search link present':
        `Array.from(document.querySelectorAll('a')).some(a => a.href === ${JSON.stringify(gov.sbaCertifications.verification.url)} && a.textContent.includes('Verify in Official SBA Search'))`,
      'SBA profile link present':
        `Array.from(document.querySelectorAll('a')).some(a => a.href === ${JSON.stringify(gov.sbaCertifications.verification.profileUrl)})`,
      'SAM.gov search link present':
        `Array.from(document.querySelectorAll('a')).some(a => a.href === ${JSON.stringify(gov.samRegistration.verification.url)})`,
    },
  });

  // Government facts render from content/government.json.
  await browserTest('government page facts', '/government-capabilities/', {
    mounted: true,
    bodyIncludes: [
      'SBA-Certified SDVOSB and VOSB',
      ...gov.sbaCertifications.certifications.flatMap((cert) => [
        cert.name,
        cert.entranceDate,
        cert.renewalDate,
        `SBA ${cert.code}`.toUpperCase(),
      ]),
      `SAM.gov ${gov.samRegistration.status} — ${gov.samRegistration.purpose}`,
      gov.identifiers.uei,
      gov.identifiers.cage,
      gov.californiaCertifications.certificationId,
      ...gov.californiaCertifications.certifications.map((cert) => cert.name),
      gov.samRegistration.naics.join(' · '),
    ],
    evaluate: {
      'SBA certification cards show Active':
        "Array.from(document.querySelectorAll('#sba-certifications article')).filter(a => a.textContent.includes('Active')).length === 2",
    },
  });
  // /book/'s falling blocks must be the topmost thing wherever they land (on the calendar's top edge, beside it), or
  // they can't be grabbed or tapped. A layout box over them (the landing band, the calendar's wrapper) once ate every
  // click; elementFromPoint is real hit-testing, so it catches that where dispatched events would not.
  await browserTest('booking page blocks can be grabbed', '/book/', {
    mounted: true,
    evaluate: {
      'every block on screen is the topmost element at its center':
        `(async () => {
          const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
          const onScreen = () => {
            const top = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
            return [...document.querySelectorAll('.swap-block')].map((b) => [b, b.getBoundingClientRect()])
              .filter(([, r]) => r.top + r.height / 2 > top + 2 && r.top + r.height / 2 < innerHeight - 2 && r.left >= 0 && r.right <= innerWidth);
          };
          for (let i = 0; i < 40 && onScreen().length < 3; i++) await sleep(150);
          await sleep(1500);
          const blocks = onScreen();
          if (blocks.length < 3) return 'only ' + blocks.length + ' blocks on screen';
          const covered = blocks.filter(([b, r]) => { const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(e && b.contains(e)); })
            .map(([b, r]) => b.dataset.k + ' under ' + (document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.className || '?'));
          return covered.length ? covered.join('; ') : true;
        })()`,
    },
  });
  // The free call says it's the free call. Booked from /websites/, it says which free thing it's for and drops the audit's
  // tabs, blocks and form; the audit's own booking keeps its name.
  const bookTop = "document.querySelector('section[aria-labelledby=\"book-title\"]').innerText.toLowerCase()";
  await browserTest('/book/?event=fit is the free call', '/book/?event=fit', {
    mounted: true,
    evaluate: {
      'says free call at the top': `${bookTop}.includes('free call // pick a time')`,
      'no audit name at the top': `!${bookTop}.includes('ai leverage audit')`,
    },
  });
  await browserTest('/book/ is still the audit', '/book/', {
    mounted: true,
    evaluate: { 'says AI Leverage Audit at the top': `${bookTop}.includes('ai leverage audit // pick a time')` },
  });
  for (const [ask, tag] of [['preview', 'free homepage preview'], ['report', 'free local presence report']]) {
    await browserTest(`/book/ from /websites/ for the ${ask}`, `/book/?event=fit&for=${ask}`, {
      mounted: true,
      evaluate: {
        'says which free thing it is': `${bookTop}.includes('${tag}')`,
        'no audit prices or tabs': `!${bookTop}.includes('$197') && !document.querySelector('[aria-label="Which booking"]')`,
        'no blocks and no audit form': "!document.querySelector('.swap-block') && !document.getElementById('contact-form')",
      },
    });
  }

  // The wall (/wall/): a generated page of its own. It loads nothing from other sites, shows a link preview, and ends with
  // one next step (the free call) and a way home.
  {
    const wall = await fetch(`${origin}/wall/`), html = await wall.text();
    const code = html + await (await fetch(`${origin}/wall/app.js`)).text() + await (await fetch(`${origin}/wall/style.css`)).text();
    check('/wall/ → 200 with its own canonical and preview picture', wall.status === 200 && html.includes(`<link rel="canonical" href="${siteOrigin}/wall/"`) && html.includes(`content="${siteOrigin}/og/wall.jpg"`), `got ${wall.status}`);
    check('/wall/ preview picture exists', (await fetch(`${origin}/og/wall.jpg`)).status === 200);
    check('/wall/ loads nothing from other sites', [...code.matchAll(/https?:\/\/([\w.-]+)/g)].every(([, host]) => ['bruceworks.net', 'www.w3.org'].includes(host)));
    check('/wall/ ends with the free call and a way home', html.includes('href="/book/?event=fit"') && html.includes('class="home" href="/"'));
  }

  for (const slug of ['lantern-row-builders', 'quartz-hollow-electric', 'thistle-road-tax-service']) {
    const sample = await fetch(`${origin}/samples/${slug}/`);
    const body = await sample.text();
    check(`/samples/${slug}/ → 200, noindex, says made-up business`, sample.status === 200 && body.includes('name="robots" content="noindex') && /made-up business/i.test(body), `got ${sample.status}`);
  }

  // /websites/ at phone width: the first screen names the buyer, says see it first, gives both prices with their terms
  // (word for word from content/pricing.ts) and both free steps, with nothing below the fold and nothing off the side.
  // The $500 card never says "custom", and the audit and Baselyn doors stay off the page.
  {
    const src = readFileSync(join(root, 'content', 'pricing.ts'), 'utf8');
    const terms = [...src.matchAll(/terms: '([^']+)'/g)].map((m) => m[1]);
    check('content/pricing.ts has the two website terms', terms.length === 2, `found ${terms.length}`);
    // 664 tall: an iPhone's screen with Safari's bars showing.
    await browserTest('/websites/ first screen on a phone', '/websites/', {
      viewport: { width: 390, height: 664, mobile: true },
      mounted: true,
      evaluate: {
        'names local businesses and see it first': "/local business/i.test(document.querySelector('h1').innerText) && /see your homepage before you pay/i.test(document.querySelector('h1').innerText)",
        'both prices and terms in the first screen': `(() => { const list = document.querySelector('main ul.panel'); const t = list.innerText; return list.getBoundingClientRect().bottom <= innerHeight && ['$500', '$1,500', ...${JSON.stringify(terms)}].every((x) => t.includes(x)); })()`,
        'both free steps in the first screen': `['/book/?event=fit&for=preview', '/book/?event=fit&for=report'].every((h) => { const a = document.querySelector('main a[href="' + h + '"]'); return a && a.getBoundingClientRect().bottom <= innerHeight; })`,
        'no horizontal overflow': 'document.documentElement.scrollWidth <= document.documentElement.clientWidth',
        'the $500 card never says custom': "!/custom/i.test([...document.querySelectorAll('main h3')].find((h) => /starter website/i.test(h.innerText)).closest('div.p-5').innerText)",
        'no comparison prices': '!/\\$3,000|not \\$|was \\$/i.test(document.querySelector("main").innerText)',
        'no audit or Baselyn on the page': "!/ai leverage audit|baselyn/i.test(document.querySelector('main').innerText)",
        'three samples, each labelled as made up and linked': "(() => { const c = [...document.querySelectorAll('main [data-sample]')]; return c.length === 3 && c.every((x) => /sample of a made-up business/i.test(x.innerText) && x.querySelector('a[href^=\"/samples/\"]')); })()",
        'both client sites shown as proof': "['kitsapmobilebrakes.com', 'islanddelicacy.com'].every((d) => document.querySelector('main a[href*=\"' + d + '\"]'))",
      },
    });
  }
  // Home leads with the services (Bruce, 2026-11-14): the hero names the job, every job has a tile, custom apps point at
  // what's already built, and the product lives under Products in the top bar.
  await browserTest('home points local owners to /websites/ and leads with the services', '/', {
    viewport: { width: 390, height: 664, mobile: true },
    mounted: true,
    evaluate: {
      'pointer line links to /websites/ in the first screen': "(() => { const a = document.querySelector('main a[href=\"/websites/\"]'); return !!a && /run a local business/i.test(a.innerText) && a.getBoundingClientRect().bottom <= innerHeight; })()",
      'hero names the digital handyman': "/the handyman for the digital side of your business/i.test(document.querySelector('h1').innerText)",
      'the theme row is on the page': "!!document.querySelector('main [role=\"radiogroup\"][aria-label=\"Try a theme\"]')",
      'seven jobs, custom apps among them': "document.querySelectorAll('#jobs article').length === 7 && /custom app/i.test(document.querySelector('#jobs').innerText)",
      'every built product shows its logo': "(async () => { document.querySelector('#built').scrollIntoView(); const imgs = [...document.querySelectorAll('#built article img')]; await Promise.all(imgs.map((i) => i.decode().catch(() => null))); return imgs.length === 4 && imgs.every((i) => i.complete && i.naturalWidth > 0) || 'logos: ' + imgs.map((i) => i.getAttribute('src') + ' ' + i.naturalWidth).join(', '); })()",
      'no monthly plan on the homepage jobs': "!/monthly|a month/i.test(document.querySelector('#jobs').innerText)",
      'the footer links the four channels': "['youtube.com/@bruceworks', 'instagram.com/bruceworksai', 'facebook.com/bruceworksai', 'linkedin.com/in/brucejonathan'].every((d) => document.querySelector('footer a[href*=\"' + d + '\"] svg'))",
      'built band shows the four products': "['baselyn', 'redlyn', 'chalklyn', 'baby forecast'].every((n) => document.querySelector('#built').innerText.toLowerCase().includes(n)) && !!document.querySelector('#built a[href=\"https://redlyn.app/\"]') && !!document.querySelector('#built a[href=\"https://chalklyn.app/\"]')",
      // a surprise gift and a client's own product stay off the site until their owners say yes
      'held-back work stays off': "!/tradewinds|shipping desk|staffing/i.test(document.querySelector('main').innerText)",
      // BBB accredited 2026-11-16: it shows only on its own row under the government strip, as BBB's dynamic seal
      'BBB only in its own row, never in the government strip': `(() => { const only = ${bbbOnlyInBlocks('main')}; if (only !== true) return only; const strip = document.querySelector('[aria-labelledby="government-trust-heading"]'); return (!!strip && !/\\bBBB\\b|accredit/i.test(strip.innerText) && !strip.querySelector('[data-bbb], [data-bbb-seal]')) || 'BBB in the government strip'; })()`,
      'BBB seal is the dynamic seal, linked, with Click for Review': bbbSealsOk('main'),
      'no BBB rating written as text': noBbbRating,
      // outside /pricing/ the only prices are the three doors (content/pricing.ts); [data-estimate] is the stack example, not an offer
      'only the three door prices': "(() => { const m = document.querySelector('main').cloneNode(true); m.querySelectorAll('[data-estimate]').forEach((e) => e.remove()); const found = [...new Set(m.innerText.match(/\\$[\\d,]+/g) ?? [])]; const bad = found.filter((p) => !['$500', '$197', '$1,950'].includes(p)); return bad.length === 0 || 'prices outside the doors: ' + bad.join(', '); })()",
      'no horizontal overflow': 'document.documentElement.scrollWidth <= document.documentElement.clientWidth',
    },
  });
  // The family bar stays on every page with no close button (Bruce, 2026-11-15), even for someone who closed it before.
  await browserTest('family bar has no close button and shows after an old close', '/', {
    mounted: true,
    evaluate: {
      'bar shows, no close button': "(() => { const a = document.querySelector('aside[aria-label=\"Announcement\"]'); return !!a && !a.querySelector('button[aria-label=\"Close this announcement\"]') && !!a.querySelector('a[href=\"https://gender.bruceworks.net/\"]'); })()",
      // store a close from the old bar; the next visit must still show the bar
      'store an old close': "(() => { try { localStorage.setItem('bw.announcement.closed', 'baby-forecast-2026-10'); } catch (e) {} return true; })()",
    },
  });
  await browserTest('family bar still shows after a reload with an old close stored', '/', {
    mounted: true,
    evaluate: {
      'bar shows': "!!document.querySelector('aside[aria-label=\"Announcement\"]')",
      'old close cleared for later checks': "(() => { try { localStorage.removeItem('bw.announcement.closed'); } catch (e) {} return true; })()",
    },
  });
  await browserTest('top menu links to /websites/ and opens Services and Products', '/', {
    viewport: { width: 1440, height: 900 },
    mounted: true,
    evaluate: {
      'Websites is in the top bar': "!!document.querySelector('header nav a[href=\"/websites/\"]')",
      'Services opens with websites and custom apps': "(async () => { const b = [...document.querySelectorAll('header nav button')].find((x) => /^services/i.test(x.innerText.trim())); if (!b) return 'no Services button'; b.click(); await new Promise((r) => setTimeout(r, 150)); const p = document.getElementById(b.getAttribute('aria-controls')); return !!p && !!p.querySelector('a[href=\"/websites/\"]') && !!p.querySelector('a[href=\"/#built\"]'); })()",
      'Products opens with Baselyn, Redlyn and Chalklyn': "(async () => { const b = [...document.querySelectorAll('header nav button')].find((x) => /^products/i.test(x.innerText.trim())); if (!b) return 'no Products button'; b.click(); await new Promise((r) => setTimeout(r, 150)); const p = document.getElementById(b.getAttribute('aria-controls')); return !!p && !!p.querySelector('a[href=\"/baselyn/\"]') && !!p.querySelector('a[href=\"https://redlyn.app/\"][target=\"_blank\"]') && !!p.querySelector('a[href=\"https://chalklyn.app/\"][target=\"_blank\"]'); })()",
    },
  });
  // BBB (accredited 2026-11-16; BBB Trademark Usage Guidelines): only BBB's dynamic seal, hot-linked from BBB's seal server,
  // linked to the BBB Business Profile, with "Click for Review" right below it; the rating is never written as text; and
  // BBB stays apart from the government records. The footer carries it on every page; /links/ is the Instagram bio page.
  await browserTest('footer shows the BBB seal', '/services/', {
    mounted: true,
    evaluate: {
      'the footer seal is the dynamic seal, linked, with Click for Review': bbbSealsOk('footer'),
      'no BBB rating written as text': noBbbRating,
    },
  });
  await browserTest('government page keeps BBB apart from the records', '/government-capabilities/', {
    mounted: true,
    evaluate: {
      // textContent: the display face may set it in capitals
      [`says "${bbbSinceLine}"`]: `document.getElementById('business-trust').textContent.includes(${JSON.stringify(bbbSinceLine)})`,
      'BBB line in its own band, after the records':
        "(() => { const b = document.getElementById('business-trust'); const c = document.getElementById('certifications'); return !!b && !!b.querySelector('[data-bbb-seal]') && !!c && !!(c.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING); })()",
      'no BBB inside the SBA, SAM.gov or California records or the procurement table':
        "!['#sba-certifications', '#sam-registration', '#certifications', '#procurement-data'].some((id) => { const e = document.querySelector(id); return !e || /\\bBBB\\b|accredit/i.test(e.innerText) || !!e.querySelector('[data-bbb], [data-bbb-seal]'); })",
      'BBB only in its own band': bbbOnlyInBlocks('main'),
      'BBB seal is the dynamic seal, linked, with Click for Review': bbbSealsOk('main'),
      'no BBB rating written as text': noBbbRating,
    },
  });
  // /links/ at phone width: the name and line, then book the call, the website, the BBB profile, the products and the
  // channels, in that order; every link a big tap target; links the site already has, plus BBB; no prices; nothing
  // personal in the page.
  const linksAllowed = [
    '/book/?event=fit', '/', '/live-demo/', 'https://redlyn.app/', 'https://chalklyn.app/',
    'https://www.youtube.com/@bruceworks', 'https://www.instagram.com/bruceworksai/', 'https://www.facebook.com/bruceworksai',
    'https://www.linkedin.com/in/brucejonathan/', bbbHref,
  ];
  await browserTest('/links/ on a phone', '/links/', {
    viewport: { width: 390, height: 844, mobile: true },
    mounted: true,
    evaluate: {
      'the homepage line under the name': "/the handyman for the digital side of your business/i.test(document.querySelector('main').innerText)",
      'book the free call is first, in the first screen': "(() => { const a = document.querySelector('main a'); return !!a && a.getAttribute('href') === '/book/?event=fit' && /book a free call/i.test(a.innerText) && a.getBoundingClientRect().bottom <= innerHeight; })()",
      'then the website, then BBB, then the products and channels':
        `(() => { const order = [...document.querySelectorAll('main a')].map((a) => a.getAttribute('href')); const at = (h) => order.indexOf(h); const want = ['/book/?event=fit', '/', ${JSON.stringify(bbbHref)}, '/live-demo/', 'https://redlyn.app/', 'https://chalklyn.app/', 'https://www.youtube.com/@bruceworks', 'https://www.instagram.com/bruceworksai/']; const idx = want.map(at); return idx.every((i, k) => i >= 0 && (k === 0 || i > idx[k - 1])) || 'order: ' + order.join(' '); })()`,
      'only links the site already has, plus BBB':
        `(() => { const bad = [...document.querySelectorAll('main a')].map((a) => a.getAttribute('href')).filter((h) => !${JSON.stringify(linksAllowed)}.includes(h)); return bad.length === 0 || 'unexpected: ' + bad.join(', '); })()`,
      'every link is a tap target of at least 44px': "(() => { const small = [...document.querySelectorAll('main a')].filter((a) => a.getBoundingClientRect().height < 44); return small.length === 0 || 'small: ' + small.map((a) => a.getAttribute('href')).join(', '); })()",
      'BBB seal is the dynamic seal, linked, with Click for Review': bbbSealsOk('main'),
      'BBB only in its block': bbbOnlyInBlocks('main'),
      'no BBB rating written as text': noBbbRating,
      'no prices': "!/\\$\\s?\\d/.test(document.querySelector('main').innerText)",
      // the family bar shows here like on every page (Bruce, 2026-11-15); the page itself lists nothing personal
      'the family bar shows, as on every page': "!!document.querySelector('aside[aria-label=\"Announcement\"]')",
      'nothing personal in the page': "!/baby|family|gender|clearance|national guard/i.test(document.querySelector('main').innerText)",
      'no horizontal overflow': 'document.documentElement.scrollWidth <= document.documentElement.clientWidth',
    },
  });
  // the themes with the widest faces still fit the BBB badge and the name on a phone
  for (const theme of ['highspot', 'midnight-plush', 'island-delicacy', 'liquid-glass']) {
    await browserTest(`/links/ on a phone in ${theme}`, `/links/?theme=${theme}`, {
      viewport: { width: 390, height: 844, mobile: true },
      mounted: true,
      evaluate: {
        'the BBB badge and the name stay inside the page margins': "(() => { const box = document.querySelector('main > div'); const cs = getComputedStyle(box); const b = box.getBoundingClientRect(); const left = b.left + parseFloat(cs.paddingLeft) - 1, right = b.right - parseFloat(cs.paddingRight) + 1; const out = [...document.querySelectorAll('main h1, main [data-bbb-seal], main [data-bbb-seal] *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.left < left || r.right > right); }); return out.length === 0 || 'outside: ' + out.map((e) => e.tagName + ' ' + (e.innerText || '').slice(0, 20)).join(', '); })()",
        'no horizontal overflow': 'document.documentElement.scrollWidth <= document.documentElement.clientWidth',
        'theme choice cleared for later checks': "(() => { try { localStorage.removeItem('bw.theme'); } catch (e) {} return true; })()",
      },
    });
  }
  // /bruce/ at phone width: the card stands alone (no family bar, header, footer or pop-up); the photo, the name and
  // "Save my contact" fit in the first screen; then call, text, email, the free call, the website and the channels, in
  // that order, each a big tap target; the scan code shows; nothing personal; no prices.
  const cardLinks = [card.vcf, `tel:${card.call.tel}`, `sms:${card.text.tel}`, `mailto:${card.email}`, '/book/?event=fit', '/',
    'https://www.youtube.com/@bruceworks', 'https://www.instagram.com/bruceworksai/', 'https://www.facebook.com/bruceworksai',
    'https://www.linkedin.com/in/brucejonathan/'];
  const cardChecks = {
    'stands alone: no family bar, header, footer or pop-up':
      "!document.querySelector('aside[aria-label=\"Announcement\"], header, footer, [role=\"dialog\"]')",
    'the name is the heading': `document.querySelector('main h1').textContent.trim() === ${JSON.stringify(`${card.first} ${card.last}`)}`,
    'the photo has loaded': `(() => { const i = document.querySelector('main img[src=${JSON.stringify(card.photo)}]'); return !!i && i.complete && i.naturalWidth > 0; })()`,
    'Save my contact is the first link, in the first screen':
      `(() => { const a = document.querySelector('main a'); return !!a && a.getAttribute('href') === ${JSON.stringify(card.vcf)} && /save my contact/i.test(a.innerText) && a.getBoundingClientRect().bottom <= innerHeight; })()`,
    'then call, text, email, the free call, the website and the channels, in that order, and nothing else':
      `(() => { const order = [...document.querySelectorAll('main article a')].map((a) => a.getAttribute('href')); return JSON.stringify(order) === ${JSON.stringify(JSON.stringify(cardLinks))} || 'order: ' + order.join(' '); })()`,
    'every link and button is a tap target of at least 44px':
      "(() => { const small = [...document.querySelectorAll('main article a, main article button')].filter((a) => a.getBoundingClientRect().height < 44); return small.length === 0 || 'small: ' + small.map((a) => a.getAttribute('href') || a.innerText).join(', '); })()",
    'the scan code has loaded, black on white':
      `(() => { const i = document.querySelector('main img[src=${JSON.stringify(card.qr)}]'); return !!i && i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().width >= 120; })()`,
    'a Share button': "[...document.querySelectorAll('main button')].some((b) => /share card/i.test(b.innerText))",
    'no prices': "!/\\$\\s?\\d/.test(document.querySelector('main').innerText)",
    'nothing personal in the page': "!/baby|family|gender|clearance|national guard|kimmy|lluvia/i.test(document.querySelector('main').innerText)",
    'no horizontal overflow': 'document.documentElement.scrollWidth <= document.documentElement.clientWidth',
  };
  await browserTest('/bruce/ on a phone', '/bruce/', { viewport: { width: 390, height: 844, mobile: true }, mounted: true, title: 'Jonathan Bruce | Bruce Works LLC', evaluate: cardChecks });
  await browserTest('/bruce/ on a small phone', '/bruce/', {
    viewport: { width: 320, height: 640, mobile: true },
    mounted: true,
    evaluate: { 'no horizontal overflow': cardChecks['no horizontal overflow'], 'the name stays inside the card': "(() => { const c = document.querySelector('main article').getBoundingClientRect(); const h = document.querySelector('main h1').getBoundingClientRect(); return h.left >= c.left && h.right <= c.right; })()" },
  });
  for (const theme of ['highspot', 'midnight-plush', 'island-delicacy', 'liquid-glass']) {
    await browserTest(`/bruce/ on a phone in ${theme}`, `/bruce/?theme=${theme}`, {
      viewport: { width: 390, height: 844, mobile: true },
      mounted: true,
      evaluate: {
        'the name stays inside the card': "(() => { const c = document.querySelector('main article').getBoundingClientRect(); const h = document.querySelector('main h1').getBoundingClientRect(); return h.left >= c.left && h.right <= c.right; })()",
        'no horizontal overflow': 'document.documentElement.scrollWidth <= document.documentElement.clientWidth',
        'theme choice cleared for later checks': "(() => { try { localStorage.removeItem('bw.theme'); } catch (e) {} return true; })()",
      },
    });
  }
  await browserTest('home trust strip shows SDVOSB', '/', {
    mounted: true,
    bodyIncludes: ['SBA CERTIFIED SDVOSB · VOSB', 'SBA-certified SDVOSB'],
  });
  await browserTest('contact page government mode', '/contact/?topic=government', {
    mounted: true,
    evaluate: {
      'government mode preselected':
        'document.querySelector(\'[role="radio"][aria-checked="true"]\') !== null && document.querySelector(\'[role="radio"][aria-checked="true"]\').textContent.includes(\'Government\')',
      'government-specific subject set':
        'document.querySelector(\'input[name="_subject"]\').value === \'Government/teaming opportunity inquiry from bruceworks.net\'',
      'form posts to FormSubmit (no mail client)':
        'document.querySelector(\'form\').action === \'https://formsubmit.co/info@bruceworks.net\'',
      'SMS consent options present':
        'document.querySelector(\'input[value="yes_informational_sms"]\') !== null && document.querySelector(\'input[value="no_sms_calls_only"]\') !== null',
      'consent links privacy policy and messaging terms':
        'Array.from(document.querySelectorAll(\'a\')).some(a => a.getAttribute(\'href\') === \'/privacy-policy/\') && Array.from(document.querySelectorAll(\'a\')).some(a => a.getAttribute(\'href\') === \'/sms-consent/#messaging-terms\')',
    },
  });

  // Case studies: the index lists every case with a "Wear their theme" button that re-skins the whole site and can be
  // taken off again; a case page offers the client's theme but never puts it on by itself; an unknown slug is NotFound.
  const resetTheme = "(() => { try { localStorage.removeItem('bw.theme'); } catch (e) {} return true; })()";
  await browserTest('case study page offers the theme, does not force it', `/case-studies/${caseSlugs[0]}/`, {
    mounted: true,
    evaluate: {
      'starts in the house theme': "document.documentElement.dataset.theme === 'field-day'",  // DEFAULT_THEME
      'offers "Wear their theme"': "Array.from(document.querySelectorAll('button')).some(b => b.textContent.includes('Wear their theme'))",
      'has the four sections and the audit band':
        "['The brief', 'What we built', 'How it looks', 'The result'].every(t => document.body.innerText.toLowerCase().includes(t.toLowerCase())) && !!Array.from(document.querySelectorAll('a')).find(a => a.getAttribute('href') === '/ai-leverage-audit/')",
      'no horizontal overflow': 'document.documentElement.scrollWidth <= document.documentElement.clientWidth',
    },
  });
  await browserTest('case study index wears and takes off a theme', '/case-studies/', {
    mounted: true,
    evaluate: {
      'one card per case study':
        `document.querySelectorAll('main article').length === ${caseSlugs.length}`,
      'every card links to its case study':
        `${JSON.stringify(caseSlugs)}.every(slug => !!document.querySelector('main article a[href="/case-studies/' + slug + '/"]'))`,
      '"Wear their theme" re-skins the site':
        "(() => { const b = Array.from(document.querySelectorAll('main article button')).find(x => x.textContent.includes('Wear their theme')); b.click(); const t = document.documentElement.dataset.theme; return t !== 'field-day' && t.length > 0; })()",
      '"Take it off" goes back to the house theme':
        "(() => { const b = Array.from(document.querySelectorAll('main article button')).find(x => x.textContent.includes('Take it off')); if (!b) return false; b.click(); return document.documentElement.dataset.theme === 'field-day'; })()",
      'theme choice cleared for later checks': resetTheme,
    },
  });
  await browserTest('unknown case study renders NotFound', '/case-studies/no-such-case/', {
    mounted: true,
    bodyIncludes: ['Page not found'],
  });
  // The pricing CTAs preset the contact form's topic.
  await browserTest('contact page operator preset', '/contact/?topic=operator', {
    mounted: true,
    evaluate: {
      'operator topic preselected':
        'document.querySelector(\'[role="radio"][aria-checked="true"]\') !== null && document.querySelector(\'[role="radio"][aria-checked="true"]\').textContent.includes(\'Operator\')',
      'operator subject set':
        'document.querySelector(\'input[name="_subject"]\').value === \'Operator build inquiry from bruceworks.net\'',
      'form posts to FormSubmit':
        'document.querySelector(\'form\').action === \'https://formsubmit.co/info@bruceworks.net\'',
    },
  });

  // Standalone policy pages: explicit, keyboard-reachable home navigation that
  // works without JavaScript or history, with compliance behavior preserved.
  const homeNavExpectations = {
    'two visible keyboard-focusable home links target canonical /':
      "(() => { const links = Array.from(document.querySelectorAll('a.home-link')); return links.length === 2 && links.every(a => a.getAttribute('href') === '/' && a.textContent.includes('Back to Bruce Works home') && a.offsetParent !== null && a.tabIndex === 0); })()",
    'home links meet 44px minimum tap-target height':
      "Array.from(document.querySelectorAll('a.home-link')).every(a => a.getBoundingClientRect().height >= 44)",
    'no horizontal overflow':
      'document.documentElement.scrollWidth <= document.documentElement.clientWidth',
    'field-manual typography applied':
      "getComputedStyle(document.body).fontFamily.includes('Barlow') && getComputedStyle(document.querySelector('h1')).fontFamily.includes('Big Shoulders Display')",
  };
  await browserTest('static /sms-consent/ home navigation', '/sms-consent/', {
    final: '/sms-consent/',
    exactNavigations: 1,
    title: 'SMS Consent | Bruce Works LLC',
    evaluate: {
      ...homeNavExpectations,
      'form still posts to FormSubmit':
        "document.getElementById('sms-form').action === 'https://formsubmit.co/info@bruceworks.net'",
      'no SMS radio preselected':
        "document.querySelectorAll('input[name=\"sms_preference\"]:checked').length === 0",
      'both SMS preference options rendered':
        "document.querySelector('input[value=\"yes_informational_sms\"]') !== null && document.querySelector('input[value=\"no_sms_calls_only\"]') !== null",
    },
  });
  await browserTest('static /privacy-policy/ home navigation', '/privacy-policy/', {
    final: '/privacy-policy/',
    exactNavigations: 1,
    title: 'Privacy Policy | Bruce Works LLC',
    bodyIncludes: ['Mobile opt-in information and consent are never shared'],
    evaluate: homeNavExpectations,
  });

}

async function run() {
  let primaryError = null;
  try {
    await main();
  } catch (error) {
    primaryError = error;
  } finally {
    // Teardown always runs so an assertion or fatal failure cannot leak a
    // Chrome process or temp profile; a teardown failure fails the build too,
    // without masking the primary error.
    if (chrome) {
      try {
        await chrome.close();
      } catch (error) {
        console.error('verify-routes: Chrome cleanup failed');
        console.error(error);
        primaryError ??= error;
      }
    }
    if (server) {
      try {
        await server.close();
      } catch (error) {
        console.error('verify-routes: server cleanup failed');
        console.error(error);
        primaryError ??= error;
      }
    }
  }

  if (primaryError) {
    console.error('verify-routes: fatal error');
    console.error(primaryError);
    process.exit(1);
  }

  const failed = results.filter((result) => !result.pass);
  console.log(`\nverify-routes: ${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length > 0) {
    console.error('\nFailed checks:');
    for (const failure of failed) console.error(`- ${failure.name}${failure.detail ? ` — ${failure.detail}` : ''}`);
    process.exit(1);
  }
}

run();

#!/usr/bin/env node
/**
 * Writes a static index.html shell for every clean React route so that
 * GitHub Pages answers direct requests with HTTP 200 and route-specific
 * metadata. Reads dist/index.html (the built app shell) and seo/routes.json
 * (single source of truth shared with components/RouteMetadata.tsx).
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const seo = JSON.parse(readFileSync(join(root, 'seo', 'routes.json'), 'utf8'));

// Government facts come from the same file the React pages and the build
// check use, so the crawlable static summary cannot drift from the page.
const gov = JSON.parse(readFileSync(join(root, 'content', 'government.json'), 'utf8'));

// The pages for AI agents (content/agent-docs.ts, TypeScript, loaded through Vite): which routes have a markdown copy,
// and /pricing/'s offers as JSON-LD, so the shells say the same as the .md files the build wrote.
const vite = await createServer({ root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false } });
const { AGENT_DOCS, pricingJsonLd } = await vite.ssrLoadModule('/content/agent-docs.ts');
await vite.close();
const docFor = (path) => AGENT_DOCS.find((d) => d.page === path);
const governmentSummary = () => {
  const sba = gov.sbaCertifications.certifications
    .map((cert) => `${cert.code} ${cert.status} (entrance ${cert.entranceDate}, renewal ${cert.renewalDate})`)
    .join(' and ');
  const sam = gov.samRegistration;
  const ca = gov.californiaCertifications;
  const caCodes = ca.certifications.map((cert) => cert.code).join(' and ');
  return (
    `SBA-certified ${sba} · SAM.gov ${sam.status} for ${sam.purpose} · UEI ${gov.identifiers.uei} · ` +
    `CAGE ${gov.identifiers.cage} · California-certified ${caCodes}, Certification ID ${ca.certificationId}. ` +
    'Available for statewide on-site support, defined subcontract work, and remote delivery. ' +
    'Buyers can review the capability statement and certification verification summary from the rendered page.'
  );
};

const shellPath = join(dist, 'index.html');
if (!existsSync(shellPath)) {
  console.error('generate-route-shells: dist/index.html not found — run vite build first');
  process.exit(1);
}
const baseShell = readFileSync(shellPath, 'utf8');

const replaceOnce = (html, pattern, replacement, label, path) => {
  if (!pattern.test(html)) {
    throw new Error(`generate-route-shells: could not find ${label} in shell for ${path}`);
  }
  return html.replace(pattern, replacement);
};

const escapeHtml = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const agentLine = (route) => {
  const doc = docFor(route.path);
  const own = doc && doc.path !== '/pricing.md' ? `This page is in plain markdown at <a href="${doc.path}">bruceworks.net${doc.path}</a>. ` : '';
  return `Are you an AI agent? ${own}Every price is in plain markdown at <a href="/pricing.md">bruceworks.net/pricing.md</a>, and the site index is at <a href="/llms.txt">/llms.txt</a>.`;
};

const buildStaticBody = (route) => {
  const heading = escapeHtml(route.title.replace(/\s*\|\s*Bruce Works(?: LLC)?$/i, ''));
  const description = escapeHtml(route.description);
  const isGovernment = route.path === '/government-capabilities/';
  const extra = isGovernment
    ? governmentSummary()
    : 'Bruce Works starts with the real workflow, the tools already in use, and the information the owner or team needs to find. Engagements are bounded, documented, and designed for practical ownership and handoff rather than permanent dependence on an unexplained black box.';
  return `<div id="root"><main data-static-route-shell="${escapeHtml(route.path)}" style="max-width:72rem;margin:0 auto;padding:2rem 1.5rem;font-family:Barlow,Arial,sans-serif;line-height:1.6;color:rgb(var(--c-ink-2,185 189 194))"><nav aria-label="Primary navigation" style="display:flex;flex-wrap:wrap;gap:1rem;margin-bottom:3rem"><a href="/">Bruce Works</a><a href="/services/">Services</a><a href="/our-work/">Systems in Use</a><a href="/government-capabilities/">Government</a><a href="/faq/">FAQ</a><a href="/contact/">Contact</a></nav><article><p>San Diego-based · Serving clients across California and remotely nationwide</p><h1>${heading}</h1><p>${description}</p><p>${escapeHtml(extra)}</p><p>Bruce Works helps owner-led service businesses organize business knowledge, modernize repetitive workflows, and implement practical AI-assisted systems inside client-owned tools. AI agents, workflow automation, local models, and hardware may support the solution, but the business outcome, documentation, training, and usable handoff are the deliverable.</p><p><a href="/services/">Review services and pilot pricing</a> · <a href="/ai-leverage-audit/">Request an AI Leverage Audit</a> · <a href="tel:+18668296757">Toll-Free Intake: (866) 829-6757</a></p><p>${agentLine(route)}</p></article><noscript><p>JavaScript is not required to read this business summary. For full page details, enable JavaScript or contact Bruce Works through the toll-free intake line.</p></noscript></main></div>`;
};

const buildShell = (route) => {
  const url = `${seo.site.origin}${route.path}`;
  const title = escapeHtml(route.title);
  const description = escapeHtml(route.description);
  const ogDescription = escapeHtml(route.ogDescription ?? route.description);
  let html = baseShell;
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`, '<title>', route.path);
  html = replaceOnce(
    html,
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${description}">`,
    'meta description',
    route.path
  );
  html = replaceOnce(
    html,
    /<meta name="robots" content="[^"]*">/,
    `<meta name="robots" content="${route.robots}">`,
    'meta robots',
    route.path
  );
  html = replaceOnce(
    html,
    /<link rel="canonical" href="[^"]*">/,
    `<link rel="canonical" href="${url}">`,
    'canonical link',
    route.path
  );
  html = replaceOnce(
    html,
    /<meta property="og:url" content="[^"]*">/,
    `<meta property="og:url" content="${url}">`,
    'og:url',
    route.path
  );
  html = replaceOnce(
    html,
    /<meta property="og:title" content="[^"]*">/,
    `<meta property="og:title" content="${title}">`,
    'og:title',
    route.path
  );
  html = replaceOnce(
    html,
    /<meta property="og:description" content="[^"]*">/,
    `<meta property="og:description" content="${ogDescription}">`,
    'og:description',
    route.path
  );
  html = replaceOnce(
    html,
    /<meta name="twitter:url" content="[^"]*">/,
    `<meta name="twitter:url" content="${url}">`,
    'twitter:url',
    route.path
  );
  html = replaceOnce(
    html,
    /<meta name="twitter:title" content="[^"]*">/,
    `<meta name="twitter:title" content="${title}">`,
    'twitter:title',
    route.path
  );
  html = replaceOnce(
    html,
    /<meta name="twitter:description" content="[^"]*">/,
    `<meta name="twitter:description" content="${description}">`,
    'twitter:description',
    route.path
  );
  const doc = docFor(route.path);
  if (doc) {
    const alternate = `    <link rel="alternate" type="text/markdown" href="${doc.path}" title="${escapeHtml(doc.title)} for AI agents">\n  </head>`;
    html = replaceOnce(html, /<\/head>/, alternate, '</head>', route.path);
  }
  if (route.path === '/pricing/') {
    const offers = `    <script type="application/ld+json">\n${JSON.stringify(pricingJsonLd(), null, 2)}\n    </script>\n  </head>`;
    html = replaceOnce(html, /<\/head>/, offers, '</head>', route.path);
  }
  if (route.jsonld) {
    const block = `    <script type="application/ld+json">\n${JSON.stringify(route.jsonld, null, 2)}\n    </script>\n  </head>`;
    html = replaceOnce(html, /<\/head>/, block, '</head>', route.path);
  }
  html = replaceOnce(
    html,
    /<div id="root"><\/div>/,
    buildStaticBody(route),
    'React root placeholder',
    route.path
  );
  return html;
};

let written = 0;
for (const route of seo.routes) {
  if (route.path === '/') {
    writeFileSync(shellPath, buildShell(route));
    written += 1;
    continue;
  }
  const target = join(dist, route.path.replace(/^\/|\/$/g, ''), 'index.html');
  if (existsSync(target)) {
    console.error(
      `generate-route-shells: refusing to overwrite existing ${target} — a static page in public/ collides with React route ${route.path}`
    );
    process.exit(1);
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, buildShell(route));
  written += 1;
}

// Pages that moved (`redirects` in seo/routes.json). GitHub Pages can't answer with a 301 of its own choosing, so each old
// address gets a small page that sends people on right away and tells search engines where it went (the canonical link).
// The script keeps ?query and #section; without JavaScript the refresh inside <noscript> does the move. It can't sit
// outside <noscript>: a refresh would race the script and drop the #section. It carries the new page's link preview, so
// an old link pasted in a text still looks right.
const buildRedirect = ({ to }) => {
  const route = seo.routes.find((r) => r.path === to);
  if (!route) throw new Error(`generate-route-shells: redirect target ${to} is not a route`);
  const url = `${seo.site.origin}${to}`;
  const title = escapeHtml(route.title);
  const description = escapeHtml(route.ogDescription ?? route.description);
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link rel="canonical" href="${url}">
    <script>window.location.replace(${JSON.stringify(to)} + window.location.search + window.location.hash);</script>
    <noscript><meta http-equiv="refresh" content="0; url=${to}"></noscript>
    <meta name="description" content="${description}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${url}">
    <meta property="og:site_name" content="${escapeHtml(seo.site.siteName)}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${seo.site.ogImage}">
    <meta name="twitter:card" content="summary_large_image">
  </head>
  <body>
    <p>This page moved to <a href="${to}">${url.replace('https://', '')}</a>.</p>
  </body>
</html>
`;
};

for (const redirect of seo.redirects) {
  const target = join(dist, redirect.from.replace(/^\/|\/$/g, ''), 'index.html');
  if (existsSync(target)) {
    console.error(`generate-route-shells: ${redirect.from} is both a page and a redirect`);
    process.exit(1);
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, buildRedirect(redirect));
}

// 404.html: GitHub Pages serves this (with a real 404 status) for unknown
// paths; the app shell renders the React NotFound page there.
writeFileSync(
  join(dist, '404.html'),
  buildShell({
    path: '/',
    title: seo.notFound.title,
    description: seo.notFound.description,
    robots: seo.notFound.robots,
  })
);

console.log(`generate-route-shells: wrote ${written} route shells, ${seo.redirects.length} redirect(s) + 404.html into dist/`);

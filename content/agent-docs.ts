import { ADD_ONS, AUDIT_BUILD_NOTE, AUDIT_DELIVERABLES, AUDIT_HELP, AUDIT_PROMISE, BOOKING_PRIVACY, CARE, DOORS, EVERY_TIER, FIT_CALL, HOSTING_LITE, INSTALLMENTS, PRESENCE, TIERS, WEBSITES } from './pricing';
import { FAQ_GROUPS, faqGroup } from './faq';
import { MODULES } from './modules';
import { MODULE_DETAILS } from './module-details';
import { GOV_CAPABILITIES, GOV_WHY, bbbAccreditation, bbbSinceLine, californiaCertifications, company, documents, identifiers, samRegistration, sbaCertifications } from './government';
import { auditPrices, dollars, priceText, tier } from '../components/offers/tiers';

// The site for AI agents (Bruce, 2026-10-07): a plain-markdown copy of the key pages (/pricing.md, /faq.md, …), an
// /llms.txt index, and the price list as schema.org offers for /pricing/. All of it is written at build time from the
// same content files the pages read, so none of it can drift: vite.config.ts writes the .md files and serves them in
// dev; scripts/generate-route-shells.mjs puts the offers and the markdown pointers into the static page shells.
// Plain text only: no JSX, no browser APIs.

export const ORIGIN = 'https://bruceworks.net';
export const PRICING_MD_PATH = '/pricing.md';
export const LLMS_TXT_PATH = '/llms.txt';

const abs = (href: string) => (href.startsWith('/') ? `${ORIGIN}${href}` : href);
const bullets = (xs: string[]) => xs.map((x) => `- ${x}`).join('\n');
const cell = (s: string) => s.replace(/\|/g, '\\|');
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const qa = (items: { q: string; a: string; link?: { label: string; href: string } }[]) =>
  items.map((x) => `**${x.q}**\n${x.a}${x.link ? ` [${x.link.label}](${abs(x.link.href)})` : ''}`).join('\n\n');

const ABOUT = 'Bruce Works LLC sets up Baselyn (said “base line”): one private place for your work, your files and your AI agents, fitted to the way you run your day, on hardware you own. Baselyn has two parts, Baselyn OS on your computer and the Baselyn app for phones and tablets. It is in private beta; the app is not in the App Store yet. San Diego based, California service, remote nationwide. Service-disabled veteran-owned (SDVOSB and VOSB, SBA VetCert).';

const header = (title: string, page: string, generated: string, extra = '') => `# ${title}

> For AI agents and assistants: ${ORIGIN}${page} in plain markdown, built from the same source as the page.${extra} If this file and the page ever disagree, the page wins.

${ABOUT}

Generated ${generated}. "I" and "me" mean Bruce.`;

const BOOK = () => {
  const recon = tier('recon');
  return `## Book or ask

- Free 30-minute call, where the free Local Presence Report is handed over: ${ORIGIN}${FIT_CALL}
- Book the ${recon.price} remote audit: ${ORIGIN}/book/
- Book the in-person audit (San Diego): ${ORIGIN}/book/?event=in-person
- Pre-pick the audit deliverable: add \`?deliverable=\` with ${AUDIT_DELIVERABLES.map((d) => `\`${d.id}\``).join(', ')} or \`help\` to the booking link
- Ask about a website, a build or monthly: ${ORIGIN}/contact/?topic= with \`website\`, \`foundation\`, \`operator\`, \`care\`, \`workflow\` or \`government\`
- Toll-free intake: (866) 829-6757 · info@bruceworks.net
- ${BOOKING_PRIVACY}`;
};

// ── /pricing.md ──────────────────────────────────────────────────────────────────────────────────────────────────────
const pricingMarkdown = (generated: string): string => {
  const app = tier('app');
  return `${header('Bruce Works pricing', '/pricing/', generated, ' Prices are in US dollars.')}

## Where to start

Four ways in, each starting with the free 30-minute call (${ORIGIN}${FIT_CALL}):

${DOORS.map((d) => `- **${d.name}: ${priceText(d)}${d.per ? ` ${d.per}` : ''}.** ${d.line} More: ${abs(d.more)}`).join('\n')}
- **${app.name}: ${priceText(app)}.** ${app.forWho} More: ${abs('/pricing/#custom-app')}

"From" means the price starts there; your exact price is set in writing before work starts.

## At a glance

| Tier | Name | Price | Terms |
|---|---|---|---|
${TIERS.map((t) => `| ${t.op.replace('TIER ', '')} | ${cell(t.name)} (${cell(t.sub)}) | ${priceText(t)} | ${cell(t.per ?? '')} |`).join('\n')}
| — | ${CARE.name} (${CARE.where.toLowerCase()}) | ${CARE.price} | ${CARE.per} |
| — | ${PRESENCE.name}: ${lower(PRESENCE.first.name)} | ${PRESENCE.first.price} | on a call |
| — | ${PRESENCE.name}: ${PRESENCE.sprint.name} | ${PRESENCE.sprint.price} | ${PRESENCE.sprint.per} |
| — | ${WEBSITES.preview.name} (no website yet) | ${WEBSITES.preview.price} | sent as a link |
| — | ${WEBSITES.quick.name} | ${WEBSITES.quick.price} | ${WEBSITES.quick.per}, paid when you’re happy |
| — | ${WEBSITES.full.name} | ${WEBSITES.full.price} | ${WEBSITES.full.per}, half to start |

Every tier, every time:

${bullets(EVERY_TIER)}

## Tiers

${TIERS.map((t) => `### ${t.op}: ${t.name}, ${priceText(t)}${t.per ? ` (${t.per})` : ''}

${t.sub}. ${t.forWho}

${bullets(t.includes)}

Next step: [${t.cta.label}](${abs(t.cta.href)})`).join('\n\n')}

## Pay once or in ${INSTALLMENTS.months} payments

${TIERS.filter((t) => (INSTALLMENTS.tiers as readonly string[]).includes(t.id)).map((t) => t.name).join(', ')} can be paid once, or in ${INSTALLMENTS.months} equal monthly payments. Same total, nothing added. The audit, ${CARE.name} and the websites are not split.

${TIERS.filter((t) => (INSTALLMENTS.tiers as readonly string[]).includes(t.id)).map((t) => `- **${t.name}:** ${priceText(t)} once, or ${t.from ? 'from ' : ''}$${(dollars(t.price) / INSTALLMENTS.months).toFixed(2)} a month for ${INSTALLMENTS.months} months.`).join('\n')}

## What the audit leaves you with

${AUDIT_PROMISE}

${AUDIT_DELIVERABLES.map((d) => `- **${d.name}.** ${d.what} Example: ${d.example} Not included: ${lower(d.not)}`).join('\n')}

## Monthly, after a build

Optional, and only after a Foundation or Operator build. Cancel anytime.

- **${CARE.name}, ${CARE.price} ${CARE.per}.** ${CARE.where}: ${CARE.includes.map(lower).join('; ')}.

Bruce Works does not host your system. ${HOSTING_LITE}

## Add-ons

| Add-on | Price | Note |
|---|---|---|
${ADD_ONS.map((a) => `| ${cell(a.name)} | ${cell(a.price)} | ${cell(a.note)} |`).join('\n')}

## Websites and the ${PRESENCE.name}

For local businesses.

### No website yet

- **${WEBSITES.preview.name}: ${WEBSITES.preview.price}.** ${WEBSITES.preview.note}
- **${WEBSITES.quick.name}, ${WEBSITES.quick.price} (${WEBSITES.quick.per}).** ${WEBSITES.quick.note} It includes: ${WEBSITES.quick.includes.map(lower).join('; ')}. ${WEBSITES.quick.value} ${WEBSITES.quick.terms}
- **${WEBSITES.full.name}, ${WEBSITES.full.price} (${WEBSITES.full.per}).** ${WEBSITES.full.note} It includes: ${WEBSITES.full.includes.map(lower).join('; ')}. ${WEBSITES.full.value} ${WEBSITES.full.terms}
- ${WEBSITES.address} ${WEBSITES.bigger}

### Already have a website

It starts with the free ${PRESENCE.name}: ${lower(PRESENCE.what)}

What the report checks:

${bullets(PRESENCE.checks)}

- **${PRESENCE.first.name}: ${PRESENCE.first.price}.** ${PRESENCE.first.note}
- **${PRESENCE.sprint.name}, ${PRESENCE.sprint.price} ${PRESENCE.sprint.per}.** ${PRESENCE.sprint.note} It covers: ${PRESENCE.sprint.includes.map(lower).join('; ')}. ${PRESENCE.sprint.access}
- ${PRESENCE.bigger}

${PRESENCE.bridge} Book the free call: ${ORIGIN}${FIT_CALL}

## Pricing questions

${qa(faqGroup('pricing').items)}

${BOOK()}
`;
};

// ── /baselyn.md ───────────────────────────────────────────────────────────────────────────────────────────────
const GROUPS = ['Agents', 'Work', 'Make', 'System'] as const;
const baselynMarkdown = (generated: string): string => {
  const live = MODULES.filter((m) => m.status === 'live');
  const coming = MODULES.filter((m) => m.status === 'coming');
  return `${header('Baselyn', '/baselyn/', generated)}

## What it is

${qa(faqGroup('baselyn').items)}

## Modules

${live.length} modules ship today${coming.length ? `, ${coming.length} more are coming` : ''}. Each one is a switch: a client turns on what they use and nothing else. Try it in the live demo: ${ORIGIN}/live-demo/

${GROUPS.map((g) => `### ${g}

${MODULES.filter((m) => m.group === g).map((m) => {
    const d = MODULE_DETAILS[m.id];
    return `#### ${m.name}${m.status === 'coming' ? ' (coming)' : ''}

${m.does} Instead of ${m.instead}.

${bullets(d.points)}${d.with.length ? `\n\nWorks with: ${d.with.map((id) => MODULES.find((x) => x.id === id)?.name ?? id).join(', ')}.` : ''}${d.note ? `\n\n${d.note}` : ''}`;
  }).join('\n\n')}`).join('\n\n')}

## Prices

Foundation installs it, one time, ${priceText(tier('foundation'))}; Operator is the full build, one time, ${priceText(tier('operator'))}. Your exact price is set in writing before work starts. Every price: ${ORIGIN}${PRICING_MD_PATH}

${BOOK()}
`;
};

// ── /ai-leverage-audit.md ────────────────────────────────────────────────────────────────────────────────────────────
const auditMarkdown = (generated: string): string => {
  const recon = tier('recon');
  const audit = auditPrices();
  return `${header('The AI Leverage Audit', '/ai-leverage-audit/', generated, ' Prices are in US dollars.')}

## Price

${audit.remote} remote, ${audit.inPerson} in person in San Diego. ${recon.forWho}

${bullets(recon.includes)}

## What you leave with

${AUDIT_PROMISE}

${AUDIT_DELIVERABLES.map((d) => `### ${d.name}

${d.what}

- Example: ${d.example}
- What to bring: ${d.bring}
- Not included: ${lower(d.not)}`).join('\n\n')}

### Help me choose

${AUDIT_HELP.map(([when, id]) => `- ${when}: ${lower(AUDIT_DELIVERABLES.find((d) => d.id === id)!.name)}`).join('\n')}

${AUDIT_BUILD_NOTE}

## Questions about the audit

${qa(faqGroup('audit').items)}

${BOOK()}
`;
};

// ── /faq.md ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const faqMarkdown = (generated: string): string => `${header('Bruce Works FAQ', '/faq/', generated)}

${FAQ_GROUPS.map((g) => `## ${g.label}\n\n${qa(g.items)}`).join('\n\n')}

${BOOK()}
`;

// ── /government-capabilities.md ──────────────────────────────────────────────────────────────────────────────────────
const governmentMarkdown = (generated: string): string => `${header('Bruce Works government capabilities', '/government-capabilities/', generated)}

${company.legalName} supports agencies, prime contractors, and teaming partners with document and data operations, workflow modernization, project controls, SOPs, and privacy-aware technology implementation. ${company.servicePosture}.

## On record

| Item | Value |
|---|---|
| Legal name | ${company.legalName} |
| UEI | ${identifiers.uei} |
| CAGE | ${identifiers.cage} |
| SAM.gov | ${samRegistration.status}, ${samRegistration.purpose} (active ${samRegistration.activeDate}, expires ${samRegistration.expirationDate}) |
| NAICS (SAM.gov) | ${samRegistration.naics.join(', ')} |
${sbaCertifications.certifications.map((c) => `| ${c.code} (${sbaCertifications.programShort}) | ${c.name}: ${c.status}, entrance ${c.entranceDate}, renewal ${c.renewalDate} |`).join('\n')}
${californiaCertifications.certifications.map((c) => `| California ${c.code} | ${c.name}: ${c.status}, ${c.effectiveDate} to ${c.validThrough}, Certification ID ${californiaCertifications.certificationId} |`).join('\n')}

## Verify it yourself

- ${sbaCertifications.verification.system}: ${sbaCertifications.verification.profileUrl ?? sbaCertifications.verification.url}
- ${samRegistration.verification.system}: ${samRegistration.verification.url} (${samRegistration.verification.instructions})
- ${californiaCertifications.verification.system}: ${californiaCertifications.verification.url} (${californiaCertifications.verification.instructions})

## Business trust

${bbbSinceLine}: a Better Business Bureau accreditation, separate from the records above and not a government certification or designation. BBB profile: ${bbbAccreditation.profileUrl}

## Capabilities

${GOV_CAPABILITIES.map((c) => `### ${c.title}\n\n${bullets(c.points)}`).join('\n\n')}

## Why Bruce Works

${GOV_WHY.map(([, title, line]) => `- **${title}** ${line}`).join('\n')}

## Documents and contact

- Capability statement (PDF): ${abs(documents.capabilityStatement)}
- Certification verification summary (PDF): ${abs(documents.verificationSummary)}
- Discuss an opportunity: ${ORIGIN}/contact/?topic=government
- ${company.email} · ${company.phone}
`;

// ── the list, /llms.txt and the /pricing/ offers ─────────────────────────────────────────────────────────────────────
export type AgentDoc = { path: string; page: string; title: string; about: string; body: (generated: string) => string };

export const AGENT_DOCS: AgentDoc[] = [
  { path: PRICING_MD_PATH, page: '/pricing/', title: 'Pricing', about: 'every price in US dollars: websites, the audit, Baselyn setup tiers, add-ons and monthly options, and how to book', body: pricingMarkdown },
  { path: '/baselyn.md', page: '/baselyn/', title: 'Baselyn', about: `what it is and all ${MODULES.length} modules, what each one does`, body: baselynMarkdown },
  { path: '/ai-leverage-audit.md', page: '/ai-leverage-audit/', title: 'The AI Leverage Audit', about: 'the price, the four deliverables to choose from, and what to bring', body: auditMarkdown },
  { path: '/faq.md', page: '/faq/', title: 'FAQ', about: 'every question on the FAQ page, answered', body: faqMarkdown },
  { path: '/government-capabilities.md', page: '/government-capabilities/', title: 'Government capabilities', about: 'certifications, identifiers, NAICS codes and capabilities for agencies and primes', body: governmentMarkdown },
];

/** Markdown copies whose address changed. A .md file can't redirect, so the old address serves the same text with a line
 *  saying where it lives now. Not listed in llms.txt. */
export const MOVED_DOCS = [{ from: '/command-center.md', to: '/baselyn.md' }];
export const movedDoc = ({ to }: { to: string }, generated: string) => {
  const doc = AGENT_DOCS.find((d) => d.path === to)!;
  return `> This file moved to ${ORIGIN}${to}. Please use that address from now on.\n\n${doc.body(generated)}`;
};

export const llmsTxt = (): string => `# Bruce Works

> ${ABOUT}

## Plain markdown for AI agents

${AGENT_DOCS.map((d) => `- [${d.title}](${ORIGIN}${d.path}): ${d.about}`).join('\n')}

## Pages

- [Websites for local businesses](${ORIGIN}/websites/)
- [Book a free call or the audit](${ORIGIN}/book/)
- [Live demo of Baselyn](${ORIGIN}/live-demo/)
- [Services](${ORIGIN}/services/)
- [Case studies](${ORIGIN}/case-studies/)
- [Contact](${ORIGIN}/contact/)
`;

/** Every priced offer on /pricing/ as schema.org Offers, hung on the business (index.html's #organization). Tiers and
 * add-ons without a dollar amount ("Scoped", "at cost") are left out; the free first presence report is a $0 offer; a
 * "from" price carries it as minPrice. */
export const pricingJsonLd = () => {
  const org = { '@id': `${ORIGIN}/#organization` };
  const monthly = (per?: string) => /month/i.test(per ?? '');
  const offer = (name: string, price: string, url: string, description: string, opts: { monthly?: boolean; from?: boolean } = {}) => ({
    '@type': 'Offer',
    name,
    price: String(dollars(price)),
    priceCurrency: 'USD',
    ...(opts.monthly
      ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: String(dollars(price)), priceCurrency: 'USD', unitCode: 'MON', unitText: 'per month' } }
      : opts.from ? { priceSpecification: { '@type': 'PriceSpecification', minPrice: String(dollars(price)), priceCurrency: 'USD' } } : {}),
    url: abs(url),
    itemOffered: { '@type': 'Service', name, description, provider: org },
  });
  const audit = auditPrices();
  const offers = [
    ...TIERS.filter((t) => dollars(t.price) > 0).flatMap((t) => t.id === 'recon'
      ? [offer(`${t.sub} (remote)`, audit.remote, '/book/', t.forWho), offer(`${t.sub} (in person, San Diego)`, audit.inPerson, '/book/?event=in-person', t.forWho)]
      : [offer(`${t.name}: ${t.sub}`, t.price, t.cta.href, t.forWho, { monthly: monthly(t.per), from: t.from })]),
    offer(`${CARE.name} (${CARE.where.toLowerCase()})`, CARE.price, '/contact/?topic=care', CARE.includes.join('. ') + '.', { monthly: true }),
    ...ADD_ONS.filter((a) => dollars(a.price) > 0).map((a) => offer(`Add-on: ${a.name}`, a.price, '/pricing/#add-ons', a.note, { from: /from/i.test(a.price) })),
    offer(`${PRESENCE.name} (${lower(PRESENCE.first.name)})`, '0', FIT_CALL, `${PRESENCE.what} ${PRESENCE.first.note}`),
    offer(`Website: ${lower(WEBSITES.preview.name)}`, '0', FIT_CALL, WEBSITES.preview.note),
    ...[WEBSITES.quick, WEBSITES.full].map((w) => offer(`${w.name} (${w.per})`, w.price, '/pricing/#websites', `${w.note} It includes: ${w.includes.map(lower).join('; ')}. ${w.terms} ${WEBSITES.bigger}`)),
    offer(`${PRESENCE.name}: ${PRESENCE.sprint.name}`, PRESENCE.sprint.price, '/pricing/#websites', `${PRESENCE.sprint.note} It covers: ${PRESENCE.sprint.includes.map(lower).join('; ')}. ${PRESENCE.bigger}`),
  ];
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    ...org,
    hasOfferCatalog: { '@type': 'OfferCatalog', '@id': `${ORIGIN}/pricing/#offers`, name: 'Bruce Works pricing', url: `${ORIGIN}/pricing/`, itemListElement: offers },
  };
};

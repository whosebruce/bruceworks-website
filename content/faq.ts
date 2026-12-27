import { LIVE_MODULES, MODULES } from './modules';
import { addOn, auditPrices, BUILD_SPEC, priceText, tier } from '../components/offers/tiers';
import type { QA } from '../components/offers/Accordion';
import { CARE, FIT_CALL, HOSTING_LITE, INSTALLMENTS, PRESENCE, WEBSITES } from './pricing';

// The FAQ, grouped. /faq/ shows every group; /pricing/ shows the "pricing" group. Prices come from content/pricing.ts.
// seo/routes.json carries the same questions and answers as FAQPage JSON-LD for /faq/, and the build's route verifier
// fails if the two drift apart: after editing a question here (or a price in pricing.ts), update that JSON-LD to match.

export type FAQGroup = { id: string; label: string; items: QA[] };

const audit = auditPrices();
const foundation = tier('foundation');
const agentAddOn = addOn('agent');
const themeAddOn = addOn('theme');
const workflowAddOn = addOn('workflow');
const coming = MODULES.filter((m) => m.status === 'coming');
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const count = (n: number) => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'][n] ?? String(n);
const Cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const FAQ_GROUPS: FAQGroup[] = [
  {
    id: 'baselyn', label: 'Baselyn',
    items: [
      {
        q: 'What is Baselyn?',
        a: 'Say it “base line.” It’s one private place for your files, notes, documents, tasks, content and AI agents, on a machine you own, instead of a stack of separate apps. It has two parts: Baselyn OS on your computer, and the Baselyn app on your phone or tablet. I install it, build it to how you work, and train you on it. It’s in private beta today.',
        link: { label: 'See what it does', href: '/baselyn/' },
      },
      {
        q: 'Is it an app I download?',
        a: 'No. It’s done for you. I install Baselyn OS on your hardware, switch on the modules you use and move your work in. The Baselyn app for iPhone, iPad and Android is in private beta too, and it isn’t in the App Store yet. The machine, your files and your data are yours.',
      },
      {
        q: 'What’s in it today?',
        a: `${Cap(count(LIVE_MODULES.length))} modules ship today: ${list(LIVE_MODULES.map((m) => m.name))}. Each one is a switch, so you only see what you use.`,
        link: { label: 'Try the live demo', href: '/live-demo/' },
      },
      {
        q: 'What does it replace, and what doesn’t it?',
        a: `It stands in for the notes app, the Notion-style workspace, the office suite, the PDF signer, cloud storage, the to-do app, the project tracker, the invoicing app and the content calendar. It doesn’t replace the AI plan you pay for: your agents run on it. Posting stays in each social app; plans and drafts live here.${coming.some((m) => m.id === 'pages') ? ' And Notion-style Pages aren’t here yet: they’re coming.' : ''}`,
      },
      {
        q: 'Is this ChatGPT with a new skin?',
        a: 'No. ChatGPT or another AI plan powers the agents, but Baselyn is where your files, tasks and approvals live, so the agents work with real context instead of whatever you paste into a chat.',
      },
    ],
  },
  {
    id: 'who', label: 'Who it’s for',
    items: [
      {
        q: 'Who is it for?',
        a: 'Owner-led businesses first: the shop, the firm, the crew where the owner still runs the day. It also fits creators, students and families who want their files, plans and AI in one place.',
      },
      {
        q: 'Do I need to be technical?',
        a: 'No. I set it up, write it down in plain English and train you on your real work, not a demo.',
      },
    ],
  },
  {
    id: 'hardware', label: 'Hardware and privacy',
    items: [
      {
        q: 'What does it run on?',
        a: 'A machine you own: a Mac mini, a mini PC or a server you already have. I can source a mini PC or Mac mini at cost and set it up. The audit checks whether a machine you already own is up to it.',
        link: { label: 'How hardware works', href: '/pricing/#hardware' },
      },
      {
        q: 'Where does my data live?',
        a: 'On storage you own. Files, notes and history stay on your machine. When an agent works, it sends the AI provider you use what that job needs, the same as any AI chat. Local models are an option when the hardware and the job allow it.',
      },
      {
        q: 'Does Bruce Works host my agents or hold my data?',
        a: 'No, not by default. Accounts, storage, subscriptions, credentials and hardware stay with you wherever practical. Any exception is scoped and approved in writing first.',
      },
      {
        q: 'Can I reach it away from home or the shop?',
        a: 'Yes, if you want to. It’s reachable from any device on your network, and from anywhere once secure remote access is set up.',
      },
    ],
  },
  {
    id: 'agents', label: 'Agents and approvals',
    items: [
      {
        q: 'What does “agent-native” mean?',
        a: 'Your AI agents live inside Baselyn, next to your documents, calendar and files, so they work with real context. Each one has its own job, its own briefing and its own approvals.',
      },
      {
        q: 'Can an agent do something I didn’t approve?',
        a: 'Anything risky waits for your OK. Agents ask before they send, delete or run anything that matters, and you approve or deny from the dashboard or your phone. The Vault hands an agent a key without it landing in a chat.',
      },
      {
        q: 'How many agents do I get?',
        a: `Foundation comes with ${count(BUILD_SPEC.foundation.agents)}, Operator with up to ${count(BUILD_SPEC.operator.agents)}. Each extra agent is ${agentAddOn.price} and gets its own job, briefing and approvals.`,
      },
    ],
  },
  {
    id: 'themes', label: 'Themes and updates',
    items: [
      {
        q: 'Can it wear my brand?',
        a: `Yes. Foundation starts with a stock theme like Field Manual or Harbor. Operator includes a custom theme built from your brand: your colors, type, corners and logo. On Foundation, a custom theme is a ${themeAddOn.price} add-on.`,
        link: { label: 'Try the themes', href: '/themes/' },
      },
      {
        q: 'How do updates work?',
        a: `New features roll in without touching your look. With Support, I roll them in for you, run health checks, verify your backups and fix what breaks. Without Support, your system keeps running the way it was installed.`,
      },
      {
        q: 'What’s coming next?',
        a: coming.length
          ? `${coming.map((m) => `${m.name}: ${m.does}`).join(' ')} ${coming.length === 1 ? 'It’s' : 'They’re'} designed, not shipped yet.${coming.some((m) => m.id === 'pages') ? ' Until then, notes live in Jot and documents in Office.' : ''}`
          : 'Everything designed so far has shipped. New modules show up in Field Notes when they land.',
      },
    ],
  },
  {
    id: 'pricing', label: 'Pricing',
    items: [
      {
        q: 'What does it cost?',
        a: `Every business is different, so there are three ways in: websites ${priceText({ price: WEBSITES.quick.price, from: true })}, the AI Leverage Audit at ${audit.remote} remote, and a Baselyn setup ${priceText(foundation)}, paid once. Every price is on the pricing page, and your exact price is set in writing before work starts.`,
        link: { label: 'Every price', href: '/pricing/' },
      },
      {
        q: 'How much is a website?',
        a: `A starter website, up to three pages, is ${WEBSITES.quick.price}: I build it first, so you see it before you pay, with up to 3 rounds of changes, hosting included, live within a week of getting your photos and info. You pay when you’re happy with it. A custom website, up to eight pages designed around your business, with booking or a quote form, is ${WEBSITES.full.price}, half to start and half when you’re happy. ${WEBSITES.bigger} ${WEBSITES.address} Already have a site? It starts with the free ${PRESENCE.name}, gone over with you on a free call.`,
        link: { label: 'Book a free call', href: FIT_CALL },
      },
      {
        q: 'Is there a monthly fee?',
        a: `Only if you want one. Foundation, Operator and a custom app are paid once. After a build, ${CARE.name} on your own machine is ${CARE.price} a month: I keep it current and fix what breaks. Cancel anytime.`,
      },
      {
        q: 'Can I pay for a build over time?',
        a: `Yes. Foundation, Operator and a custom app can be paid in ${INSTALLMENTS.months} equal monthly payments instead of once. It’s the same total, with nothing added. The audit, ${CARE.name} and the websites aren’t split.`,
      },
      {
        q: 'Can you host it for me?',
        a: `No. It runs on a machine you own, and that’s the point: it’s local and it’s yours. ${HOSTING_LITE}`,
      },
      {
        q: 'What happens if I stop paying monthly?',
        a: 'Support stops: no new features, no health checks, no monthly workflow, and if something breaks, fixing it is on you. It keeps running on your machine, and it’s still yours: your data and your files.',
      },
      {
        q: 'Is the audit fee credited?',
        a: `Yes. Book a build or a workflow buildout within 30 days of your audit and the ${audit.remote} (or ${audit.inPerson}) comes off the price.`,
      },
      {
        q: 'What isn’t in the price?',
        a: 'Your AI plan (your agents run on it), the hardware (sourced at cost if you want me to), and travel or extra scope, which are quoted up front before any work starts.',
      },
      {
        q: 'Can I add things later?',
        a: `Yes. Extra agents, a custom theme, workflow buildouts and the move-in from your old apps are add-ons you can book after the install. Moving from Foundation to Operator later is quoted against what’s already built.`,
      },
      {
        q: 'Can I get just one workflow built?',
        a: `Yes. A workflow buildout (${workflowAddOn.price}) can be booked on its own after the audit; you don’t need Baselyn for it. I build it in the tools you already use, write it down, train whoever runs it and hand it over. Book it within 30 days of the audit and the audit fee comes off. Anything bigger than one job is a scoped build.`,
      },
    ],
  },
  {
    id: 'audit', label: 'The audit',
    items: [
      {
        q: 'Where should I start?',
        a: 'With the AI Leverage Audit. It maps how you work, ranks the top opportunities by time saved, sets what data stays private, and ends with a 30-day plan and a clear call: build, optimize, or do nothing.',
        link: { label: 'About the audit', href: '/ai-leverage-audit/' },
      },
      {
        q: 'Remote or in person?',
        a: `Either. Remote is ${audit.remote} and works from anywhere. In person in San Diego is ${audit.inPerson}. You get the same written plan.`,
      },
      {
        q: 'How long does the audit take?',
        a: 'The target is 7 business days from the day your intake and source material are complete.',
      },
      {
        q: 'Do I have to send private files or passwords?',
        a: 'No. The request form needs none of that. During intake we agree on what I should look at and how; passwords and private records never go through a web form.',
      },
      {
        q: 'Do I have to buy a build after the audit?',
        a: 'No. The plan is written so you can run it without me. If you do build within 30 days, the audit fee is credited.',
      },
      {
        q: 'What do I walk away with?',
        a: 'A written map of how you work, the top opportunities ranked by time saved, what data stays private, a 30-day plan, and one deliverable you keep: an AI assistant brief, one documented workflow, one business template, or your plan on one page. We pick it together during the audit, and it stays small: no account integrations and no ongoing support.',
      },
      {
        q: 'Is there a free call first?',
        a: 'Yes. A free 30-minute fit call, by video, to see whether the audit makes sense for you. It has no deliverable and no pressure. Book it on the booking page.',
      },
    ],
  },
  {
    id: 'government', label: 'Government',
    items: [
      {
        q: 'Do you work with agencies and prime contractors?',
        a: 'Yes. Bruce Works is an SDVOSB and VOSB (SBA VetCert), a California DVBE and Small Business (Micro), and active in SAM.gov for all awards. I support agencies and primes with document and data operations, workflow modernization and private AI systems.',
        link: { label: 'Government capabilities', href: '/government-capabilities/' },
      },
      {
        q: 'How is government work priced?',
        a: 'From the actual scope: labor, risk, volume, controls, reporting, travel, schedule and acceptance requirements. A low-cost commercial pilot doesn’t set the price of a government or enterprise scope.',
      },
    ],
  },
];

export const faqGroup = (id: string) => FAQ_GROUPS.find((g) => g.id === id)!;

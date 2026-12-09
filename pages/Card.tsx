import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Check, Globe, Mail, MessageSquare, Phone, Share2, UserPlus } from 'lucide-react';
import { Logo } from '../components/Logo';
import { HazardStrip } from '../components/brand';
import { SOCIAL } from '../components/Footer';
import { HERO } from '../content/home';
import card from '../content/card.json';

// /bruce/: Bruce's digital business card (Bruce, 2026-12-08). Someone scans his code or taps his link and gets one
// card, phone first: his photo and name, the homepage line, then "Save my contact" (public/bruce.vcf, the phone's own
// add-contact screen), call, text and email, book the free call, the website and the channels. Last, the card's own
// scan code and a Share button, so Bruce can open this on his phone and let someone scan it across a table.
// It stands alone: no header, footer, family bar or pop-up (App.tsx BARE_PATHS). The facts live in content/card.json,
// which scripts/make-card-files.py also reads to write the contact file and the scan code.
// scripts/verify-routes.mjs holds the order, the tap sizes, the contact file and the stand-alone rule.

const radius = { borderRadius: 'var(--radius)' } as React.CSSProperties;
const tile = 'flex min-h-[76px] flex-col items-center justify-center gap-1.5 border-theme border-line bg-ground px-2 py-3 text-center text-sm font-semibold text-ink hover:border-ink-3';
const row = 'flex min-h-[64px] w-full items-center gap-3 border-theme border-line bg-ground px-4 py-3 text-left hover:border-ink-3';

const Words: React.FC<{ title: string; sub: string }> = ({ title, sub }) => (
  <span className="min-w-0 flex-1">
    <span className="block font-semibold leading-snug text-ink">{title}</span>
    <span className="block text-sm leading-snug text-ink-3">{sub}</span>
  </span>
);

export const Card: React.FC = () => {
  const name = `${card.first} ${card.last}`;
  const [copied, setCopied] = React.useState(false);

  // The phone's own share sheet where there is one (text it, AirDrop it); otherwise copy the address.
  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: `${name} · ${card.org}`, text: `${name}, ${card.org}`, url: card.url }); } catch { /* closed the sheet */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(card.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch { /* no clipboard: the address is written under the code */ }
  };

  return (
    <main className="min-h-screen bg-ground px-4 py-6 sm:py-12">
      <article aria-labelledby="card-name" className="panel mx-auto w-full max-w-md overflow-hidden">
        <HazardStrip height={10} />

        <div className="px-5 pb-6 pt-5 sm:px-7">
          <div className="flex items-center justify-between gap-3">
            <Logo size={30} title="" />
            <span className="label text-right">{card.org}</span>
          </div>

          <div className="mt-6 flex items-center gap-4 sm:gap-5">
            <img src={card.photo} alt={`${name}, founder of Bruce Works`} width={112} height={112}
              className="h-24 w-24 shrink-0 border-theme border-line object-cover sm:h-28 sm:w-28" style={radius} />
            <div className="min-w-0">
              <h1 id="card-name" className="display break-words text-[clamp(2rem,9.5vw,2.9rem)] leading-[0.95]">{name}</h1>
              <p className="label mt-2">Goes by {card.goesBy}</p>
            </div>
          </div>

          <p className="mt-5 font-semibold text-ink">{card.title}, {card.org}</p>
          <p className="mt-1 text-balance text-lg leading-snug text-ink-2">
            {HERO.headline[0]}<span className="sig">{HERO.headline[1]}</span>{HERO.headline[2]}
          </p>
          {/* small tags rather than a dotted line, so a wrap never starts a row with a dot */}
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="About Bruce">
            {[...card.credentials, `${card.city}, ${card.region}`].map((c) => (
              <li key={c} className="label border-theme border-line px-2 py-1 !text-ink-2" style={radius}>{c}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 border-t border-line bg-ground-2 px-5 py-6 sm:px-7">
          {/* the contact file: iPhone opens it as a contact to add; Android saves it, then opens it in Contacts */}
          <a href={card.vcf} data-save className="btn btn-primary w-full !min-h-[60px] text-lg">
            <UserPlus size={20} aria-hidden="true" /> Save my contact
          </a>

          <ul className="grid grid-cols-3 gap-3" aria-label="Reach Bruce">
            <li><a href={`tel:${card.call.tel}`} className={tile} style={radius} aria-label={`Call ${card.call.label}, ${card.call.what.toLowerCase()}`}>
              <Phone size={22} aria-hidden="true" className="text-signal-text" />Call</a></li>
            <li><a href={`sms:${card.text.tel}`} className={tile} style={radius} aria-label={`Text Bruce at ${card.text.label}`}>
              <MessageSquare size={22} aria-hidden="true" className="text-signal-text" />Text</a></li>
            <li><a href={`mailto:${card.email}`} className={tile} style={radius} aria-label={`Email ${card.email}`}>
              <Mail size={22} aria-hidden="true" className="text-signal-text" />Email</a></li>
          </ul>

          <Link to="/book/?event=fit" className={row} style={radius}>
            <CalendarCheck size={24} aria-hidden="true" className="shrink-0 text-signal-text" />
            <Words title="Book a free call" sub="30 minutes. Pick a time that works." />
            <ArrowRight size={18} aria-hidden="true" className="shrink-0 text-ink-3" />
          </Link>
          <Link to="/" className={row} style={radius}>
            <Globe size={24} aria-hidden="true" className="shrink-0 text-signal-text" />
            <Words title="The website" sub="bruceworks.net" />
            <ArrowRight size={18} aria-hidden="true" className="shrink-0 text-ink-3" />
          </Link>

          <ul className="grid grid-cols-4 gap-3 pt-1" aria-label="Follow along">
            {SOCIAL.map(({ href, name: site, label, path }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="grid min-h-[52px] place-items-center border-theme border-line bg-ground text-ink hover:border-ink-3" style={radius} title={site}>
                  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor" fillRule="evenodd"><path d={path} /></svg>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-line px-5 py-6 sm:px-7">
          <div className="flex items-center gap-4 sm:gap-5">
            {/* black on white in every theme, with its own quiet zone, so any phone camera reads it */}
            <img src={card.qr} alt={`Scan code that opens ${card.shortUrl}`} width={132} height={132}
              className="h-[120px] w-[120px] shrink-0 bg-white sm:h-[132px] sm:w-[132px]" />
            <div className="min-w-0">
              <p className="label">Scan to save</p>
              <p className="mt-1 font-semibold leading-snug text-ink">Point a phone camera here to open this card.</p>
              {/* on the smallest phones it may wrap, but only after the slash */}
              <p className="mt-1 font-mono text-[13px] text-ink-3">{card.shortUrl.split('/')[0]}/<wbr />{card.shortUrl.split('/')[1]}</p>
            </div>
          </div>
          <button type="button" onClick={share} className="btn btn-outline mt-4 w-full">
            {copied ? <><Check size={16} aria-hidden="true" /> Link copied</> : <><Share2 size={16} aria-hidden="true" /> Share card</>}
          </button>
          <span className="sr-only" aria-live="polite">{copied ? 'Link copied' : ''}</span>
        </div>
      </article>

      <p className="mx-auto mt-6 max-w-md text-center text-sm text-ink-3">
        {card.org} · {card.city}, {card.region} · <Link to="/" className="text-ink-2 underline underline-offset-4 hover:text-ink">bruceworks.net</Link>
      </p>
    </main>
  );
};

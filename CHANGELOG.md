# Changelog

Every release of [bruceworks.net](https://bruceworks.net). The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/)
for the site as a whole (see "Releases" in the README).

## [2.24.1] - 2027-01-01

### Changed
- **New drawings of Bruce all over the site**, from the one cartoon he picked (Bruce, 2027-01-01: "send it"): the crew at
  the desk and its moving version, the pointing, sign and whiteboard poses, his card in the crew motion graphic, the
  poster in the Studio one, and the two drawings inside the live demo. Same file names and sizes, so no page moved.
- Otto's shirt in the crew motion graphic no longer carries another company's logo.

### Removed
- Two old poses no page used (`bruce-cta-salute`, `bruce-cta-thumbs-up`).

## [2.24.0] - 2026-12-30

### Added
- **The wall, at `/wall/`** (Bruce, 2026-12-30: "yea to putting it on my page"). A 3D detective wall of how his own setup fits together: every machine,
  app and AI helper, with string between them, a narrated tour and a card to tap for each one. When the tour ends it
  asks one thing: "Want one for your business?" with a button to the free call. It has its own link preview. It's a
  plain page in `public/wall/`, made by `tools/site.mjs` in the wall's own source folder, so don't edit it by hand. It
  loads nothing from other sites. The words wait for the voice, so a slow connection never shows them in silence.
  Nothing on the home page links to it yet.

## [2.23.1] - 2026-12-29

### Changed
- **New photo on the digital business card** at `/bruce/` and inside the contact it saves (Bruce, 2026-12-29: "send
  it"). The old one was distorted. Nothing else on the card changed.

## [2.23.0] - 2026-12-27

### Added
- **Liquid Glass, a new theme** (Bruce, 2026-12-25: "We should also add Liquid Glass to the theme on bruceworks.net").
  Frosted panels over folded light, in the colors and type of baselynos.app. It's in the picker, on /themes/ and at
  `?theme=liquid-glass`. New visitors still open in Field Manual // Day. The live demo has no
  glass look yet, so it wears Harbor. Small print measures 4.5:1 or better on the deepest blue in the background.
  Funnel Display and Funnel Sans (OFL) load only when someone picks it.

## [2.22.0] - 2026-12-27

### Changed
- **The product is called Baselyn everywhere** (Bruce, 2026-12-25), said "base line". "Command Center" and "Bruce Works
  OS" are gone from the pages, menus, search titles, link previews, the `.md` copies, the offers list and the live demo.
  It has two parts: Baselyn OS, on a computer you own, and the Baselyn app for iPhone, iPad and Android. Both are in
  private beta, and the page says the app isn't in the App Store yet. The site keeps its own look.
- **The product page moved from `/command-center/` to `/baselyn/`.** The old address sends visitors on at once and keeps
  their `?query` and `#section`. `/command-center.md` still serves the text and names its new address. The renamed
  sections on /services/ and /faq/ still answer to their old `#` names.
- The product page opens with the name, how to say it and a real screen on made-up data, then what the two parts are,
  three screens of the app (made-up data) and who sets it up. The sections under it are the same.
- "Command Center from $1,950" is now "Baselyn setup from $1,950". Same price, same contents. Foundation, Operator and
  Support keep their names. The last mentions of the old Command tier now say Support, its name since v2.19.0.
- The questions and the spec sheet no longer say the code stays private. They say private beta.
- Baselyn OS "runs on a Linux machine you own", and a Mac works for trying it out. It said "a Mac or Linux machine".

### Added
- `content/baselyn.ts`: Baselyn's own website address, baselynos.app (Bruce, 2026-12-25: ".app instead of .com since the
  other apps is on .app"; baselynos.com forwards there), behind one switch. That site opened 2026-12-25, so the switch is
  on and "See Baselyn" goes there. Off, it stays on /baselyn/ and nothing links to the new address. The route check reads
  the switch and checks either way.
- `redirects` in `seo/routes.json`, for pages that move.
- Route checks: the old addresses, old names left in the build, links that go through a redirect, the product page.

### Fixed
- In the Wakandaboy theme, the black box behind highlighted words no longer covers the bottoms of the letters on the
  line above it.
- In the Island Delicacy theme on a phone, the Field Brief pop-up's "No thanks" button no longer runs off its edge.

### Removed
- Three motion loops with the old name drawn into them (the op intro, the theme morph and the mission brief). /themes/
  shows its live sample, /pricing/ its four steps, and /why-us/ a picture in their place, until new ones are made.

## [2.21.0] - 2026-12-09

### Added
- **Bruce's digital business card at `bruceworks.net/bruce/`** (Bruce, 2026-12-08). One card, phone first: his photo,
  name and the homepage line, then **Save my contact** (`/bruce.vcf`, a contact file with both numbers, the email, the
  website, the free call, the four channels and his photo), call the toll-free line, text Bruce direct, email, book the
  free call, the website and the channels. At the bottom, the card's own scan code and a Share button, so Bruce can
  open it on his phone and let someone scan it. It stands alone, with no family bar, header, footer or pop-up, and
  stays out of search and off the sitemap. The facts live in `content/card.json`; `scripts/make-card-files.py` writes
  the contact file, the photo and the scan code from it. `/card` (printed codes) still shows the home page.

## [2.20.0] - 2026-12-02

### Added
- **Five more short addresses that say where a visitor came from**: `bruceworks.net/fb` (Facebook page), `/yt` (YouTube
  channel and video descriptions), `/in` (LinkedIn), `/gh` (GitHub) and `/x` (X). Each shows the home page, is counted
  under its own name in Cloudflare Web Analytics, and stays out of search and off the sitemap, like `/ig`, `/g`, `/card`
  and `/mail`.

## [2.19.0] - 2026-11-30

### Changed
- /pricing/ reads as four lines: Websites from $500, the audit at $197, Command Center from $1,950, Custom app from $2,950.
- Foundation and Operator are worded as the house call: in person in San Diego or by video call, the gear checked, installed, connected, and the business written down for the AI the owner already pays for. Same prices.
- Tier 04 is now the Custom app, from $2,950, with 30 days of fixes after launch. It can be shown in 12 payments like the builds.
- Hosting by Bruce comes off the menu. The $295 a month is now Support on the customer's own machine, on its own card under the tiers. Old hosting links land on Support.
- The estimator, contact form, services page, questions, /pricing.md and the offers list follow.
- The 12-payments choice has its own question in the FAQ and its own section in /pricing.md.

## [2.18.0] - 2026-11-30

### Changed
- **More in both website prices, same prices** (Bruce, 2026-11-30). The $500 one-page website is now the **Starter
  website, up to 3 pages** (Home, Services, Contact), and adds a contact form that emails the owner, a standard privacy
  policy page, a share picture and a free Local Presence Report once it's live. The $1,500 **Custom website goes from 5
  pages to 8** and adds online booking or a quote-request form, standard privacy and terms pages, the Google Business
  Profile set up or cleaned up, the site submitted to Google, a plain SEO audit after launch, a visit counter and 30
  days of small changes. Terms are unchanged: the $500 is seen before paying and paid when happy; the $1,500 is half to
  start. On /pricing/, /websites/, /services/, the home punch list, the FAQ (and its JSON-LD), /pricing.md and the
  offers JSON-LD.
- **A value line on each website card.** It points only at Bruce's own prices on the same page (the $450 Fix Sprint,
  the $500 starter). No "worth $X" figure and no other company's price: the public price guides were too loose to
  stand behind (docs/LOCAL-OFFER.md).
- The policy pages are standard ones and the cards say they are not written by a lawyer.
## [2.17.0] - 2026-11-30

### Added
- **A "Pay once / 12 payments" switch on /pricing/**: above the tier cards and at the top of the estimator. On
  12 payments, Foundation and Operator show as 12 equal monthly payments (from $162.50 and from $412.50 a month) with
  the total next to them, on the tier cards, the comparison table and the estimator, where add-ons are spread the same
  way. Same total as paying once, nothing added. The audit, Command, monthly care and the websites don't change. The
  page opens on Pay once, so /pricing.md, the offers JSON-LD and the search descriptions are unchanged. A loadout sent
  from the estimator says when the visitor asked for the 12 payments. The terms are `INSTALLMENTS` in
  `content/pricing.ts`; the math is in `components/offers/billing.tsx`.

## [2.16.0] - 2026-11-29

### Added
- **Short addresses that say where a visitor came from**: `bruceworks.net/ig` (Instagram bio, shows the Links page),
  `/g` (Google Business Profile), `/card` (business cards, flyers and printed codes) and `/mail` (email signature),
  which show the home page. Cloudflare's visit counter lists each under its own name, so visits that used to pile up
  under "direct" split by where the link was handed out. They stay out of search (noindex, off the sitemap). The list
  is in `content/tracking.ts`.
- **A don't-count-me switch**: opening `bruceworks.net/?count=off` on a phone or computer keeps that browser out of
  the visit counts from then on, and `?count=on` puts it back. Automated browsers are never counted. A browser that is
  switched off sees one small line at the bottom of the footer saying so, with "Count it again".
- **Ad pixels, built and switched off**: the Meta pixel and the Google tag load only once an id is set in
  `content/tracking.ts`, and never for a browser that sends Global Privacy Control, used the off switch, or isn't
  counted. With an id set the footer shows one line about ad cookies with "Turn off". No id is set in this
  release, so no cookie is placed and nothing new shows. `docs/ADS-PIXELS.md` has the steps and the privacy wording
  for switching them on.

## [2.15.2] - 2026-11-20

### Added
- **Link-preview picture for the emergency handyman booking** (`public/og/schedule-handyman-emergency.png`): $300 for
  the first 2 hours, materials extra and priced first, booked once Bruce confirms.

### Changed
- **The handyman link-preview pictures** (4-hour block, 12-hour block and emergency) say "Not a licensed contractor"
  in the small print at the bottom, next to the veteran-owned line, the way California's rule for handyman ads asks.

## [2.15.1] - 2026-11-20

### Added
- **Link-preview pictures for the other Bruce Works sites**, in `public/og/` (1200×630, the Field Manual look of
  `og-image.png`): the booking pages on schedule.bruceworks.net (book a time, fit call, AI Leverage Audit remote and in
  person, call with Bruce, handyman work 4 and 12 hours, booked), sign.bruceworks.net (a document to sign, the sign
  home), secure.bruceworks.net (private upload), join.bruceworks.net (the free AI class) and preview.bruceworks.net (a
  homepage preview). A text or post with one of those links now shows a Bruce Works card instead of the Cal.com or
  Documenso default. The server in front of those sites hands the pictures to link-preview apps only; people who open
  a link get the same pages as before. Nothing on bruceworks.net itself changes.

## [2.15.0] - 2026-11-17

### Added
- **BBB Accredited Business since November 2026** (accredited 11/16/2026; bbb.org profile and Bruce's BBB portal checked
  2026-11-17). The site shows it the way BBB's Trademark Usage Guidelines say: BBB's compact dynamic seal (Accredited
  Business, Click for Profile), served by BBB and linked to the BBB Business Profile. Beside it, the badge Bruce picked
  ("Option A · Badge"): a Signal Yellow rule, "BBB Accredited", "Since Nov 2026" and "Click for Review →". On dark themes
  the seal sits on a small Bone plate so BBB's blue words stay readable; on light themes it sits on the page. The
  rating is never written on the site. It's in the footer on every page, on its own row under the government
  credentials on the homepage, and in its own band on /government-capabilities/ after the SBA, SAM.gov and California
  records. It is not a government certification, so it is never listed with them.
- **/links/, Bruce's own link-in-bio page** for the Instagram bio, phone first: the name and the homepage line, then
  big buttons to book a free call, the website, the BBB profile with its seal, Bruce Works OS, Redlyn and Chalklyn, and
  the YouTube, Instagram, Facebook and LinkedIn channels. No prices and nothing personal in the list; the family bar
  shows on it like on every page, and the Field Brief pop-up doesn't.

### Changed
- **The capability statement and the certification verification summary** (re-rendered, one page each) each carry one
  plain line marked Other: "BBB Accredited Business since November 2026 · bbb.org profile: …". No seal and no rating in
  the PDFs. The summary is now REV 2026-11.
- **The government check** pins the BBB facts and holds BBB's rules: the dynamic seal from BBB's server only, linked,
  with "Click for Review", and no copy of it in the repo; no rating, "BBB certified" or endorsement wording anywhere
  public; BBB never in the government records, the certification lines of the PDFs or the homepage's government strip.
  The route check looks at the seal on every page that shows it and at /links/ on a phone.

## [2.14.3] - 2026-11-15

### Changed
- **The family bar stays on every page** (Bruce, 2026-11-15): no close button, and it shows again for anyone who
  closed it before.

## [2.14.2] - 2026-11-15

### Changed
- **The family announcement turns over at the reveal on its own** (Bruce, 2026-11-15: "Update it"). From noon Pacific
  on 2026-11-15, the bar says "Bruce has a baby on the way, and the reveal is in. Boy or girl? See who called it." with
  a "See the reveal" link, and the Baby Forecast card on the homepage says family and friends made their calls. It
  still never shows a name, a gender or a date. The bar has a new id, so someone who closed the first one sees it once.

## [2.14.1] - 2026-11-15

### Changed
- **The link preview matches the new homepage** (Bruce, 2026-11-15): the card people see when bruceworks.net is
  shared says "The handyman for the digital side of your business" over "Websites, custom apps and AI agents, done for
  you", in Field Manual like before. Cache-busted to v=3 so apps fetch the new one.
- **The footer line under the logo** says the same thing, in place of "one private command center".

## [2.14.0] - 2026-11-14

### Changed
- **The homepage leads with what Bruce Works does** (Bruce, 2026-11-14: "that's just a product, it doesn't explain my
  services"). The hero is "The handyman for the digital side of your business", over a sample punch list of the jobs
  owners call about. Then: how it goes (three steps and the stack example), every job named by what it does (websites,
  a custom app, your own command center, AI agents, the full build, one workflow, the audit), how much help you want
  (learn it, plan it, or hand it off), what's already been built here (Bruce Works OS, Redlyn, Chalklyn, Baby
  Forecast, each with its own app icon), the client brands, the Field Brief and the free call. The theme row stays in
  the hero.
- **The Command Center reads as your own app** (Bruce, 2026-11-15): customize it how you want, ask for any feature you
  need, and it just works.
- **No monthly plan on the homepage** (Bruce, 2026-11-15: it doesn't make sense next to custom apps and people's own
  software). Monthly care and hosting stay on /pricing/.
- **The footer shows the YouTube, Instagram and Facebook logos**, and LinkedIn is added.
- **The only prices on the homepage are still the three doors.** A job without a door links to its price on /pricing/.
  The route check now holds this.
- **Services and Products in the top bar.** Services: websites, custom apps, AI agents and setup, the audit, every
  service. Products: Bruce Works OS (the Command Center), the live demo, themes, Redlyn (iOS, opens redlyn.app) and Chalklyn
  (iOS and Android, opens chalklyn.app). Websites, Pricing and Government stay plain links.
- **The footer gives each phone number its own line.**
- **The homepage's title and description** say websites, custom apps and AI for small businesses.
- The live demo box, the stack calculator, the modules and the "built to your life" day plans are no longer on the
  homepage. The first three are on /command-center/ and /live-demo/.

## [2.13.7] - 2026-11-06

### Changed
- **The live demo box shows the Command Center clearly** (Rod's feedback, 2026-11-05; Bruce, 2026-11-06). The still is no
  longer washed out under the words, which read as blurry or broken to a first-time visitor. The words and the Launch
  button sit in one solid bar along the bottom of the box, on the homepage and the Live Demo page.
- **"See the sample" is a real button** on /websites/: a full-width yellow button on each sample card, in place of a
  small text link that was easy to miss.
- **No diagonal stripes behind the homepage hero.** They read as static or a broken screen. The other bands keep their
  texture.

## [2.13.6] - 2026-11-01

### Fixed
- **/experience/ dates the Marine Corps from August 2015, not April 2016** (Bruce, 2026-11-01), in the record and the
  "Time in post" bars, which now start at 2015. It matches his LinkedIn.

## [2.13.5] - 2026-11-01

### Changed
- **/experience/ has an IT entry, August 2019 to present** (Bruce, 2026-11-01), in the record and the "Time in post"
  bars, with no employer. It closes the gap between the Marine Corps and Bruce Works. A post's organization line is now
  optional.

## [2.13.4] - 2026-11-01

### Changed
- **The homepage points local owners to /websites/** (Bruce, 2026-11-01). The title and description lead with local
  business websites, one line above the hero says "Run a local business? See your homepage before you pay." and links
  there, and Websites joins Pricing and Government as a plain link in the top bar. The Command Center hero and live demo
  stay as they were.

## [2.13.3] - 2026-11-01

### Added
- **/websites/ shows what the $500 site looks like** (Bruce, 2026-11-01): the three sample sites, each labelled "Sample of
  a made-up business", with a phone picture of its first screen and a link to the sample. The samples stay noindex and out
  of the sitemap.

## [2.13.2] - 2026-11-01

### Changed
- **The record shows Bruce Works and the Marine Corps** (Bruce, 2026-11-01). Other experience reads as "10+ years of
  logistics, supply, inventory and operations" and "7+ years of IT, network support, troubleshooting and technical
  problem solving", with no employer, unit or dates, on /experience/ and /about-bruce/.
- The capability statement's Key Personnel line says the same; re-rendered with `bw-doc-render`, still one page, REV
  2026-11.

## [2.13.1] - 2026-11-01

### Added
- **Three sample sites of the $500 one-page website** at `/samples/lantern-row-builders/`, `/samples/quartz-hollow-electric/`
  and `/samples/thistle-road-tax-service/` (Bruce, 2026-11-01). Each is a made-up business and says so: a yellow bar stays
  on screen all the way down. Phone numbers are in the 555-01XX block kept for made-up use, reviews are marked placeholders,
  license numbers are blank, and the map is drawn and shows no real place. They're noindex and left out of the sitemap, and
  nothing on the site links to them yet. Built by `scouts/sample_sites.py` in the research rig from the preview templates.

## [2.13.0] - 2026-11-01

### Added
- **/websites/: a page just for the local website offer** (winner research, 2026-11-01). The first screen says who it's
  for, that you see your homepage before you pay, the $500 and $1,500 prices with their terms, and one free next step:
  a free preview with no website yet, a free report with one. Below it: how it goes, the price cards, the free report
  and Fix Sprint, Kitsap Mobile Brakes & Oil and Island Delicacy as live sites (and not what $500 buys), and plain
  answers. No audit or Command Center on the page. Prices and terms come from `content/pricing.ts`; /pricing/ now shares
  the same cards. The Websites door's "What you get", the Services price link, the footer and /llms.txt point here.
  The family-news bar and the Field Brief prompt stay off this page.

### Fixed
- `/book/?event=fit` said "AI Leverage Audit" at the top. It now says "Free call", in the tag, the calendar's label and
  the page title. Booked from /websites/ (`&for=preview` or `&for=report`), it says which free thing it's for, pre-fills
  the booking notes, and leaves out the audit's tabs, the app blocks and the audit form.

## [2.12.0] - 2026-10-29

### Changed
- **The local offer, said one way** (Bruce, 2026-10-29; the plan and why in `docs/LOCAL-OFFER.md`). Same prices, new
  terms. No website yet: a **free preview** of your homepage first, then the **one-page website, $500** (was "Quick
  website"): built from a template made for your trade, every section a small site has on one page, tap-to-call and a
  Google reviews link, up to 3 rounds of changes to the words, photos and colors, your own web address with hosting
  included, live within a week of your photos and info, paid when you're happy with it. The **custom website, $1,500**
  (was "Full website"): designed around your business, up to 5 pages written for you, 3 rounds of changes, half to
  start. The web address is in the owner's name. Already have a website: the free Local Presence Report and the $450
  Fix Sprint, each fix said as what it does for calls; a site too far gone gets the custom website.
- /pricing/ "Websites" leads with "No website? See yours first." and splits into "No website yet" and "Already have a
  website". /services/, the "How much is a website?" FAQ (and its JSON-LD), /pricing.md, the offers JSON-LD (plus a
  $0 free-preview offer) and the free call's booking note follow. The Websites door's button is now "Book a free call",
  like the other two.

## [2.11.1] - 2026-10-23

### Added
- `/email/wordmark@2x.png` and `/email/hazard@2x.png`: the header (logo and BRUCE WORKS on Night) and the hazard stripe
  of the Bruce Works email template in Kit, which the Field Brief emails use. The template's source is in the brand kit,
  `field-brief/email-template/`.

## [2.11.0] - 2026-10-22

### Added
- **Three doors: three starting prices and one path.** Outside /pricing/ the site now shows three prices and no
  others: Websites from $500, the AI Leverage Audit $197 remote, and a Command Center from $1,950. Each has one button
  to the free 30-minute call ("Get the free report" or "Book a free call"). Home's "Pick your loadout" tier cards become
  "Three ways in. One free call."; the top of /services/ lists the three doors; /pricing/ gets a strip that jumps to
  each. The rule is written down in `docs/PRICING.md`, and every price the site showed before is in
  `docs/PRICE-INVENTORY.md`.
- **Website prices,** set by Bruce on 2026-10-22: a Quick website (one page) $500 and a Full website (up to 5 pages,
  hosting set up) $1,500. Anything bigger is quoted in writing. On /pricing/ the "Local presence" section becomes
  "Websites", with the free report, the $450 Fix Sprint and the two website prices together (`#presence` still lands
  there). Also in /pricing.md, the offers JSON-LD, a new Websites section on /services/, a "How much is a website?"
  FAQ and a Website topic on the contact form (`?topic=website`).

### Changed
- **The closing band at the bottom of 16 pages** says "Start with a free call." with the three doors listed, in
  place of the audit's "Remote $197 · San Diego in person $297".
- **"Book a free call" is the main button** in the header, the phone menu and on Home, Services, Command Center,
  Live Demo, Why Us and the FAQ, in place of "Book the $197 audit". The audit is still booked straight from /book/ and
  /ai-leverage-audit/.
- **Foundation and Operator read "from $1,950" and "from $4,950"** on /pricing/ and in /pricing.md; the exact price is
  set in writing before work starts. No price went up or down, and there are no "was" prices.
- **Prices other than the three doors come off the lead pages:** the ten-row price list and the per-offer prices on
  /services/, the prices on the contact topics, and the custom theme price on /themes/. They're all on /pricing/.
- **"What does it cost?"** leads with the three doors; the /pricing/ title and search description name websites.
- **The free call on /book/** asks for your website in the booking notes and goes over your free Local Presence Report,
  instead of "No deliverable".

## [2.10.6] - 2026-10-21

### Changed
- **The capability statement PDF matches the work Bruce Works now quotes.**
  - The four service lanes are property and inventory accountability; SOPs, continuity and training; workflow tools
    and dashboards; and administrative support.
  - A new Key Personnel section gives the owner's own record, labeled as his experience, not the company's.
  - The differentiators and "opportunity fit" now name small purchases and SDVOSB / VOSB set-asides.
  - Certifications, SAM registration, UEI, CAGE and NAICS are unchanged.
  - Re-rendered with `bw-doc-render`, still one page.

## [2.10.5] - 2026-10-20

### Added
- **The Bruce Works logo for emails** at `/email/bruce-works-logo.png`: the blue and yellow B with BRUCE WORKS in Big
  Shoulders, 906×192 on a transparent ground (shown at 240×51). Gmail doesn't show SVG or web fonts, so the login emails
  load this one image to carry the brand in every inbox. Nothing else on the site changes.

## [2.10.4] - 2026-10-19

### Fixed
- **Signups that Kit's spam guard holds back now reach Kit.** When Kit isn't sure about a signup, it answers
  `{"status":"quarantined","url":…}`: nothing is saved until the person ticks Kit's "I'm not a robot" box on that page.
  The site said "Check your inbox" and the signup was lost. It now says "One more step." with a "Finish signing up"
  button that opens Kit's check in a new tab. Only Kit's own check pages are followed. The stand-in plays this for any
  address with "+check", and a new check covers it (29/29).

## [2.10.3] - 2026-10-19

### Added
- **The Field Brief signup boxes are live**, posting to the Kit form "Field Brief - website" (double opt-in). Its
  confirm email's "Get the kit" button hands over the Look-Legit Kit. This turns on the homepage section, the footer
  strip, the prompt (desktop exit intent, phones after half the page), and the unchecked box on the contact and audit
  forms.

### Fixed
- A refused signup no longer says "Check your inbox". Kit answers a bad address with 200 and `"status":"failed"`, so
  the reply's body decides now, not the status code. The local stand-in answers the same way, and a new check covers it
  (28/28).

## [2.10.2] - 2026-10-19

### Added
- The Look-Legit Kit PDF at `/downloads/Bruce-Works-Look-Legit-Kit.pdf`. Kit's confirm button sends new subscribers
  there, so an updated kit is a site release, with no re-upload to Kit. It's not linked from any page.

## [2.10.1] - 2026-10-19

### Changed
- **The Field Brief's free download is now The Look-Legit Kit**: one landscape page of the ten tools that make a new
  business look professional (domain, business email, website, Google Business Profile, AI assistant, CRM, booking,
  e-signatures, email list, passwords), with the pick for each, what it costs, and a QR code to it. It replaces the AI
  Field Manual (too wordy to send out). The homepage section, footer strip, prompt, opt-in boxes and privacy policy say
  so; the cover is landscape, so the homepage panel and the leaving-the-page box give it a wider slot. The boxes are
  still hidden until the Kit form is connected.

## [2.10.0] - 2026-10-19

### Added
- **The Field Brief**, Bruce Works' email list, with a free one-page PDF, *The AI Field Manual: 5 workflows that save a
  small office 5 hours a week*. Signup boxes on the homepage (section 07, after the tiers) and at the top of every
  page's footer.
- **One prompt, never on arrival.** Desktop: a dialog only when the pointer leaves the window through the top, and not
  in a visit's first 8 seconds. Phones and tablets: a small card after half the page is read. Never on /book/,
  /contact/, /ai-leverage-audit/, /live-demo/ or /review/, at most once a visit, not again for 30 days after
  "No thanks", never after signing up. The dialog traps focus, closes on Escape and returns focus; the card never
  takes focus.
- An **unchecked** "Send me the weekly Field Brief" box on the contact, audit and booking-page forms.
- The privacy policy's new **Email list (the Field Brief)** section.
- `scripts/check-field-brief.mjs`: the prompt's rules and a real signup checked in headless Chrome with real input,
  plus screenshots in Field Manual // Day and Night, desktop and phone.

### How it ships
- **The signup boxes stay hidden on the live site until the Kit form is connected.** Signups post from the browser
  straight to Kit's public form address (`KIT_FORM_ACTION` in content/field-brief.ts); while it's empty, no box,
  prompt or opt-in shows anywhere. Turning it on is that one line plus a release.
- `npm run dev` and `vite preview` serve a local stand-in for Kit at /__field-brief/ (scripts/field-brief-stub.mjs)
  that keeps test signups in `.field-brief-stub/` (git-ignored). It is never part of a build.

## [2.9.1] - 2026-10-19

### Fixed
- **California certification dates.** The government page's search description, the capability statement PDF and the
  certification verification summary PDF now show the DVBE and SB(Micro) certifications valid **07/01/2026 to
  06/30/2029**, as the Cal eProcure public profile reads (rechecked 2026-10-19). They said 06/30/2028. The facts check
  now blocks "06/30/2028" anywhere public. The PDFs were re-rendered with `bw-doc-render`; nothing else on them moved.

## [2.9.0] - 2026-10-18

### Changed
- **New visitors open in Field Manual // Day** (Bone paper) instead of the Night theme. Night stays one tap away in
  the theme picker, and anyone who already picked a theme keeps it. A shared `?theme=` link still wins. The browser
  bar color matches the theme a visitor opens in.
- Case studies' "Take it off" and About's "Back to square" return to the theme you were in before, not to Night.

## [2.8.1] - 2026-10-18

### Added
- The Fix Sprint ($450) now includes **a plain SEO audit**: how Google sees your site, who shows up ahead of you, and
  what to fix first. It's on /pricing/, in /pricing.md and in the Fix Sprint's schema.org offer.

### Fixed
- **The loadout's tier picker** (01 // Pick where to start) no longer lets a tier name run into the next tile. In
  themes with a wide display face (2 Ships, Island Delicacy, Highspot, Phosphor, Harbor), FOUNDATION and OPERATOR
  ran past their tile, over the next tile's radio button. The radio now sits above the name, three across. The name
  sizes itself to the tile, and between 1024 and 1279 px wide the tiles stack one per row. Checked in all ten themes
  from 375 to 1920 px.
- The Local presence buttons ("Get your free report" and the intake number) wrap onto a second line when a wide
  theme face doesn't leave room for both, instead of running off the edge.
- The "Are you an AI agent?" strip on /pricing/ keeps its two buttons under the text until desktop width, so
  "Copy markdown" no longer pushes the page sideways on tablets in wide themes (Island Delicacy at 768 px).

## [2.8.0] - 2026-10-18

### Added
- **The Local Presence Report on /pricing/** (new section 05, "Local presence"), for local businesses: one page on how
  a business shows up when a new client looks it up (does the site load, is it secure, does it work on a phone, is it
  current, can people reach you from it, does it point to your Google reviews), scored 0 to 100. The first report is
  free, gone over on a call. The **Fix Sprint is $450 flat**: Bruce makes the small fixes on the report, re-checks the
  site and hands over a new report with the new score. Rebuilding a site for phones, building a new website or moving
  hosting is quoted separately. "Get your free report" books the free fit call; the intake line is next to it.
- The same offer in /pricing.md and as two schema.org Offers on /pricing/ (the free report at $0, the Fix Sprint at
  $450). Presence Watch (the monthly report with alerts) is approved but stays off the site until its weekly check runs.

### Changed
- Pricing questions are now section 06 on /pricing/, on the raised band.

## [2.7.0] - 2026-10-16

### Added
- **A family announcement bar** above the header on every page: "Bruce has a baby on the way. Boy or girl?" with a
  link to the gender-reveal game, Baby Forecast, at gender.bruceworks.net (opens in a new tab). It scrolls away with
  the page, takes each theme's colors turned around, and a visitor can close it; it stays closed in that browser. The
  wording and on/off switch live in content/announcement.ts.

### Fixed
- The phone menu opens right under the header wherever the header sits, instead of a fixed 64 px (100 px on wide
  screens) from the top, so a bar above the header can't push the header under it.

## [2.6.0] - 2026-10-07

### Added
- **Markdown copies of the key pages for AI agents:** /command-center.md (all seventeen modules, in depth),
  /ai-leverage-audit.md, /faq.md and /government-capabilities.md, next to /pricing.md. Each is written on every build
  from the same content files as its page, and /llms.txt lists them all.
- **Prices as structured data.** /pricing/ carries every priced offer as schema.org Offers on the business (the audit
  remote and in person, Foundation, Operator, Command and monthly care per month, and the add-ons), built from
  content/pricing.ts. "Scoped" and "at cost" stay off it.
- **Content signals in robots.txt:** search, AI answers and AI training are all allowed, and the file points agents to
  /llms.txt.
- Each page with a markdown copy names it as its markdown alternate, and its static shell tells agents where it is.

### Changed
- The government capability cards and "Why Bruce Works" lines moved into content/government.ts so the page and its
  markdown read the same list; the government claims check now scans that file and the agent docs too.
- The build checks every markdown copy is served and points back to its page, and that the /pricing/ offers carry every
  dollar amount in content/pricing.ts.

## [2.5.0] - 2026-10-07

### Added
- **Pricing for AI agents.** /pricing.md is the whole price list in plain markdown: every tier, monthly care, add-ons,
  what the audit leaves you with, the pricing questions and how to book. It is written on every build from the same
  content/pricing.ts and content/faq.ts the /pricing/ page reads, so it can't drift from the page.
- **"Are you an AI agent?"** A strip under the /pricing/ intro links to /pricing.md and copies it as markdown, for
  pasting into your own assistant. The footer has a "Pricing for AI agents" link.
- **/llms.txt**, a short index for AI agents that points to /pricing.md and the main pages.
- The static page shells (what an agent without JavaScript reads) point to /pricing.md and /llms.txt, and /pricing/
  names /pricing.md as its markdown alternate. The build checks both files exist and carry every price.

## [2.4.0] - 2026-10-06

### Added
- **The audit in the loadout builder.** The /pricing/ builder starts on the $197 audit, next to Foundation and
  Operator. On the audit you choose what you leave with (one of four deliverables, or "Help me choose") and see an
  example, what to bring, what's not included, the price and terms, and the next step. "Book the audit" carries the
  pick to /book/.
- **"Choose what you leave with" on /ai-leverage-audit/:** the same picker, and the pick stays in the address.
- **The pick rides into the booking.** /book/ shows "Your pick", and the Cal.com booking notes come pre-filled with it,
  as a preference confirmed during intake.
- **Monthly in the builder:** after a build, "Keep it current" offers nothing monthly, monthly care on your own machine,
  or Command hosted by Bruce. Picking hosted drops the hardware add-on.
- **A workflow buildout on its own.** One workflow (from $950) can be booked after the audit without the Command
  Center, built in the tools you already use. The audit fee comes off it within 30 days, same as a build. Services, the
  add-on list, the audit summary and a new FAQ say so, and the contact form has its own topic for it.
- Under hosting, one line for people who'd rather not pay monthly: a Foundation or Operator build on a cloud server in
  their name, paid to the provider directly.

### Changed
- **Tier 04 Command is now Bruce hosting it:** $295 a month after a Foundation or Operator build, on Bruce's servers,
  kept separate from other clients, with everything monthly care includes. Limited to 4 slots, fit confirmed before
  anyone pays, cancel anytime.
- Monthly care on your own machine stays its own option at $295 a month, on Pricing, Services, Contact and the FAQ.
- The pricing intro: "Start with a clear plan. Add a build when it makes sense." Then one line each on the audit, the
  builds and monthly.
- FAQ: "What happens if I stop paying monthly?" says it plainly: support stops, and if something breaks, fixing it is
  on you. New questions: "Can you host it for me?" and "Can I get just one workflow built?"
- The contact form keeps a workflow buildout, Command (hosted) and monthly care apart, and each sends its own inquiry
  type (`workflow-buildout`, `command-hosted`, `monthly-care`).
- Lines that said every Command Center runs at the client's place now allow for hosting and a cloud server in their
  name. On hardware you own is still the default.

## [2.3.0] - 2026-10-02

### Added
- **Pages is live.** Notion-style pages and linked databases (tables, boards, calendars, galleries, lists), with an
  import from Notion, are in the Command Center now. The module list, the "what it replaces" note, the app-stack
  calculator, the booking swaps ("Notion → Pages") and the FAQ say so, and the Pages motion loop lost its COMING SOON tag.
- The live demo has Pages switched on, with a sample workspace: a start page, a reading list, a term of classes and
  assignments linked together, and the content calendar. What you try there stays on your screen; nothing is saved.

### Changed
- **A cleaner top bar:** Product, Work and About open into panels, each page with one line on what's there. Pricing
  and Government stay one click away. Case Studies, Services, Field Notes, Experience, FAQ and Contact are now in the
  bar too. Panels open on hover or click, work from the keyboard (arrow keys, Escape) and close when you click away.
- The phone menu has the same groups: Home, Pricing and Government first, then Product, Work and About.
- Footer: "Why Bruce Works" and "Why hire Bruce" now go to the pages they name.

## [2.2.3] - 2026-10-02

### Fixed
- **The booking calendar sits centered:** on laptops the box around the calendar kept a fixed height after the calendar
  loaded, leaving an empty band under it, and the calendar sat flush to the top while Cal.com keeps a margin on the
  sides. The box now hugs the calendar once it's in (the reserved height is only for loading) and has the same inset
  on top as on the sides.

## [2.2.2] - 2026-10-01

### Fixed
- The live demo opened full screen (on a phone, or from "Full screen") had no way back to the site. Its Bruce Works
  logo now takes you back to the page you came from, or Home if you arrived another way; a small arrow shows it.
  Inside the site's frame the demo is unchanged.
- On phones, the list of swaps under the booking calendar ran into the page's grid lines; it's inset now.

### Changed
- The README no longer lists a private client redirect.

## [2.2.1] - 2026-10-01

### Fixed
- Most of the booking page's blocks couldn't be grabbed or tapped: the band they land in on top of the calendar, and
  the calendar's full-width wrapper, sat over them and took the clicks. Both now let clicks through, so every block
  can be tapped, dragged and thrown, on a phone too.
- The build now checks it: every block on screen must be the topmost element at its center.

## [2.2.0] - 2026-10-01

### Added
- **One included deliverable with the audit.** The client picks one with Bruce during the audit: an AI assistant
  brief, one documented workflow, one business template, or their plan on one page. It stays small (no account
  integrations, no ongoing support). Prices are unchanged, and the fee is still credited toward a build within 30 days.
- **A free 30-minute fit call**, offered on the booking page as "Not sure? Book a free fit call".
- Each booking choice loads its own event from Bruce's Cal.com (`ai-audit`, `ai-audit-in-person`, `fit-call`), the
  selected event's direct link is always on the card, and `/book/?event=in-person` or `/book/?event=fit` opens on that
  choice (the remote audit is the default). The card shows the price, the invoice-after-intake terms and the audit's
  promise before anyone books.
- **Booking page, `/book/`.** Bruce's self-hosted Cal.com sits in the middle of the page, in the visitor's theme (light
  or dark, plus the theme's brand, background, text and border colors, re-sent live when the theme changes). It has
  Remote ($197) and In person, San Diego ($297) tabs. Booking is free; the audit is invoiced after intake.
- **The falling blocks.** The 25 apps the Command Center replaces fall around the calendar. They land on top of it and
  pile up beside it, and you can grab, throw or tap them; a tap flips a block to what takes its place (a module, or an
  open-source app such as Cal.com, Nextcloud or Vaultwarden). The page uses Matter.js, loaded on this page only. It
  pauses when off screen or settled, shows 10 blocks on phones, and shows a still row when the visitor asks for
  reduced motion. After a booking, every block flips.
- A readable list of the same swaps under the calendar, and the request form as a fallback if the calendar can't load.
- Screenshots in the README, this changelog, version tags and GitHub Releases.

### Changed
- Every "Book the audit" button now goes to `/book/`. The audit page leads with "Pick a time".
- Header links fit in every theme. When a theme's font is too wide, the links first close up; if they still don't fit,
  About, then Government, then Themes move into the menu, which then shows on large screens too.
- The self-hosted service cards on Pricing are all the same height.
- The menu opens below the top bar on large screens.

### Fixed
- On Harbor, "About" ran into the Theme button.
- On phones, the swipe counter ran one card behind and never reached the last card (it showed 7 / 8 at the end). Tapping
  a dot now lands on that card, and rows that fit without scrolling don't show a counter.

## [2.1.0] - 2026-10-01

### Added
- Motion loops for every module: Files, Library, Projects, Finance, Pages (coming), Motion, Voice, Content,
  Notifications, Vault and Web, on top of Crew, Approvals, Jot, Office, Studio and School.
- Vulcan, the builder, joins the squad, and there's a five-bot hero image and loop.

### Changed
- Squad jobs corrected: Mira runs command and the agents, Apollo the content, Jade the research, Otto the ops and Vulcan
  the builds. New art for Apollo, Jade and Vulcan, and the squad, crew, theme and vault loops were re-rendered to match.
- The approval demo is now Apollo asking to publish a post.
- Both government PDFs were re-rendered with the SBA VetCert facts and the real logo (REV 2026-10).
- The Island Delicacy case study matches her updated brand kit.

### Removed
- Art that showed the old jobs (Apollo on automations, Jade on content, the four-bot hero).

## [2.0.0] - 2026-10-01

The Field Manual rebrand: the site now sells the private AI Command Center, one super app built to how you live and
work.

### Added
- A theme engine: five house themes (Field Manual, Field Manual // Day, Midnight Plush, Harbor, Phosphor) and five
  client themes from brand kits Bruce built (2 Ships, Island Delicacy, Highspot, Kitsap Brakes, Wakandaboy100), as
  tokens only. Visitors can switch at any time, and the logo, art and demo follow.
- The real Command Center as a live demo on sample data.
- New pages: Command Center, Live Demo, Themes, Pricing (the approved tiers: Recon, Foundation, Operator, Command,
  Government), Case Studies (five clients) and Field Notes (three articles).
- An app-stack calculator, a module explorer, approval and theme demos, and swipe rows on phones.
- SBA VetCert SDVOSB and VOSB alongside California DVBE and SB (Micro) and SAM.gov.
- Remotion motion graphics and on-brand art.

### Changed
- Every page redesigned in the Field Manual system, with the real tool-built B logo (the yellow B tile is retired).
- Faster first visits: code-split pages, subset WOFF2 fonts, and a demo that loads only when you launch it.
- SEO kept and extended: 26 routes with their own metadata, static shells and sitemap entries.

## [1.0.0] - 2026-09-25

The original bruceworks.net (January to September 2026): services, the AI Leverage Audit, government capabilities
with the SAM.gov registration and the California DVBE and SB (Micro) certifications, FormSubmit forms with SMS
consent, static route shells and the build checks.

[2.7.0]: https://github.com/whosebruce/bruceworks-website/compare/v2.6.0...v2.7.0
[2.6.0]: https://github.com/whosebruce/bruceworks-website/compare/v2.5.0...v2.6.0
[2.5.0]: https://github.com/whosebruce/bruceworks-website/compare/v2.4.0...v2.5.0
[2.4.0]: https://github.com/whosebruce/bruceworks-website/compare/v2.3.0...v2.4.0
[2.3.0]: https://github.com/whosebruce/bruceworks-website/compare/v2.2.3...v2.3.0
[2.2.3]: https://github.com/whosebruce/bruceworks-website/compare/v2.2.2...v2.2.3
[2.2.2]: https://github.com/whosebruce/bruceworks-website/compare/v2.2.1...v2.2.2
[2.2.1]: https://github.com/whosebruce/bruceworks-website/compare/v2.2.0...v2.2.1
[2.2.0]: https://github.com/whosebruce/bruceworks-website/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/whosebruce/bruceworks-website/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/whosebruce/bruceworks-website/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/whosebruce/bruceworks-website/releases/tag/v1.0.0

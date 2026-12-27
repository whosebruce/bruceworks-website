import React from 'react';
import { BrowserRouter as Router, Navigate, Routes, Route, useLocation } from 'react-router-dom';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FieldBriefPrompt } from './components/FieldBrief';
import { RouteMetadata } from './components/RouteMetadata';
import { AdPixels } from './components/Tracking';
import { TAGGED_LINKS } from './content/tracking';
import { ThemeProvider } from './theme/ThemeProvider';
import seo from './seo/routes.json';

// Pages. Home loads with the app (it's where most visits start); every other page loads when it's opened, so the
// first visit doesn't download the whole site.
import { Home } from './pages/Home';
const page = <K extends string>(load: () => Promise<Record<K, React.ComponentType>>, name: K) =>
  React.lazy(() => load().then((m) => ({ default: m[name] })));
const Services = page(() => import('./pages/Services'), 'Services');
const WhyUs = page(() => import('./pages/WhyUs'), 'WhyUs');
const OurWork = page(() => import('./pages/OurWork'), 'OurWork');
const FAQPage = page(() => import('./pages/FAQPage'), 'FAQPage');
const ReviewFunnel = page(() => import('./pages/Review'), 'ReviewFunnel');
const AboutBruce = page(() => import('./pages/AboutBruce'), 'AboutBruce');
const Experience = page(() => import('./pages/Experience'), 'Experience');
const WhyHireBruce = page(() => import('./pages/WhyHireBruce'), 'WhyHireBruce');
const AILeverageAudit = page(() => import('./pages/AILeverageAudit'), 'AILeverageAudit');
const Book = page(() => import('./pages/Book'), 'Book');
const GovernmentCapabilities = page(() => import('./pages/GovernmentCapabilities'), 'GovernmentCapabilities');
const Contact = page(() => import('./pages/Contact'), 'Contact');
const NotFound = page(() => import('./pages/NotFound'), 'NotFound');
const Baselyn = page(() => import('./pages/Baselyn'), 'Baselyn');
const LiveDemo = page(() => import('./pages/LiveDemo'), 'LiveDemo');
const Themes = page(() => import('./pages/Themes'), 'Themes');
const Pricing = page(() => import('./pages/Pricing'), 'Pricing');
const Websites = page(() => import('./pages/Websites'), 'Websites');
const FieldNotes = page(() => import('./pages/FieldNotes'), 'FieldNotes');
const FieldNote = page(() => import('./pages/FieldNote'), 'FieldNote');
const CaseStudies = page(() => import('./pages/CaseStudies'), 'CaseStudies');
const CaseStudy = page(() => import('./pages/CaseStudy'), 'CaseStudy');
const Links = page(() => import('./pages/Links'), 'Links');
const Card = page(() => import('./pages/Card'), 'Card');

// Pages that stand alone, with no family bar, header, footer or pop-up around them: Bruce's digital business card
// (2026-12-08), so a scan lands on the card and nothing else.
const BARE_PATHS = ['/bruce'];
const isBare = (pathname: string) => BARE_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

// A page that moved (`redirects` in seo/routes.json). On the live site the old address has its own small page that sends
// people on before the app loads (scripts/generate-route-shells.mjs); this covers the dev server and links inside the app.
const Moved: React.FC<{ to: string }> = ({ to }) => {
  const { search, hash } = useLocation();
  return <Navigate to={`${to}${search}${hash}`} replace />;
};

// Scroll to top component
const ScrollToTop = () => {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

function Shell() {
  const bare = isBare(useLocation().pathname);
  return (
      <div className="flex min-h-screen flex-col bg-ground text-ink-2">
        {!bare && <AnnouncementBar />}
        {!bare && <Header />}
        <div className="flex-grow">
          <React.Suspense fallback={<main className="min-h-[70vh]" aria-busy="true" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/baselyn" element={<Baselyn />} />
            <Route path="/live-demo" element={<LiveDemo />} />
            <Route path="/themes" element={<Themes />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/websites" element={<Websites />} />
            <Route path="/field-notes" element={<FieldNotes />} />
            <Route path="/field-notes/:slug" element={<FieldNote />} />
            <Route path="/services" element={<Services />} />
            <Route path="/why-us" element={<WhyUs />} />
            <Route path="/our-work" element={<OurWork />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/about-bruce" element={<AboutBruce />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/why-hire-bruce" element={<WhyHireBruce />} />
            <Route path="/review" element={<ReviewFunnel />} />
            <Route path="/ai-leverage-audit" element={<AILeverageAudit />} />
            <Route path="/book" element={<Book />} />
            <Route path="/government-capabilities" element={<GovernmentCapabilities />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/case-studies" element={<CaseStudies />} />
            <Route path="/case-studies/:slug" element={<CaseStudy />} />
            <Route path="/links" element={<Links />} />
            <Route path="/bruce" element={<Card />} />
            {/* the short addresses Bruce hands out, each counted under its own name (content/tracking.ts) */}
            {TAGGED_LINKS.map((t) => <Route key={t.path} path={t.path} element={t.shows === 'links' ? <Links /> : <Home />} />)}
            {seo.redirects.map((r) => <Route key={r.from} path={r.from} element={<Moved to={r.to} />} />)}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </React.Suspense>
        </div>
        {!bare && <Footer />}
        {!bare && <FieldBriefPrompt />}
      </div>
  );
}

function App() {
  return (
    <ThemeProvider>
    <Router>
      <ScrollToTop />
      <RouteMetadata />
      <AdPixels />
      <Shell />
    </Router>
    </ThemeProvider>
  );
}

export default App;

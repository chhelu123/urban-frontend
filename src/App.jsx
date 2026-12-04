import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Header, { AnnouncementBar } from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Services from './pages/Services';
import About from './pages/About';
import Waitlist from './pages/Waitlist';

const SITE = 'https://urbanwash.store';

const meta = {
  '/': {
    title: 'UrbanWash — Laundry, handled.',
    description:
      'UrbanWash is a laundry and dry-cleaning service with doorstep pickup, launching in Mumbai. Join the waitlist for early access.',
  },
  '/services': {
    title: 'Services — UrbanWash',
    description:
      'Wash & fold, wash & iron, steam press, dry cleaning, bedding, delicates, stain treatment and shoe cleaning, with pickup and delivery in Mumbai.',
  },
  '/about': {
    title: 'About — UrbanWash',
    description: 'Why we started UrbanWash, how we look after your clothes, and where in Mumbai we are starting.',
  },
  '/waitlist': {
    title: 'Join the waitlist — UrbanWash',
    description: 'Get UrbanWash first. Join the waitlist and we will tell you the day pickups start in your area of Mumbai.',
  },
};

function setMeta(selector, attr, value) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

function PageEffects() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const m = meta[pathname] || meta['/'];
    document.title = m.title;
    setMeta('meta[name="description"]', 'content', m.description);
    setMeta('link[rel="canonical"]', 'href', SITE + pathname);
    setMeta('meta[property="og:url"]', 'content', SITE + pathname);

    if (hash) {
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }));
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, hash]);
  return null;
}

function Page({ children }) {
  const { pathname } = useLocation();
  return (
    <div key={pathname} className="page-in">
      {children}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <PageEffects />
      <div className="flex min-h-screen flex-col">
        <AnnouncementBar />
        <Header />
        <main className="flex-grow">
          <Page>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/services" element={<Services />} />
              <Route path="/about" element={<About />} />
              <Route path="/waitlist" element={<Waitlist />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Page>
        </main>
        <Footer />
      </div>
      <Analytics />
    </BrowserRouter>
  );
}

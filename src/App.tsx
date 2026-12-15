import { Suspense, lazy, useEffect } from 'react';
import { Header } from './components/Header';
import { Bubbles } from './components/Bubbles';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { Work } from './components/Work';
import { Testimonials } from './components/Testimonials';
import { Pricing } from './components/Pricing';
import { Faq } from './components/Faq';
import { Footer } from './components/Footer';
import { FloatContact } from './components/FloatContact';
import { PageSkeleton } from './components/PageSkeleton';
import { ScrollFx } from './components/ScrollFx';
import { CtaBand } from './pages/Page';
import { caseStudies, guides, services } from './content';
import { useRoute } from './lib/router';
import { useReveal } from './lib/reveal';
import { prefetchPath } from './lib/prefetch';
import { OG_FALLBACK, metaFor, routeJsonLd } from './lib/pages';
import {
  ADMIN_SEO,
  NOT_FOUND_SEO,
  SITE_URL,
  applySeo,
  jsonLdGraph,
  webPageNode,
} from './lib/seo';

// صفحه‌های کم‌بازدید با بارگذاری تنبل، تا بستهٔ اولیه سبک‌تر شود.
const AllWork = lazy(() => import('./components/AllWork').then((m) => ({ default: m.AllWork })));
const Guide = lazy(() => import('./components/Guide').then((m) => ({ default: m.Guide })));
const NotFound = lazy(() => import('./components/NotFound').then((m) => ({ default: m.NotFound })));
const AdminApp = lazy(() => import('./admin/AdminApp').then((m) => ({ default: m.AdminApp })));
const ServicesPage = lazy(() => import('./pages/Services').then((m) => ({ default: m.ServicesPage })));
const ServicePage = lazy(() => import('./pages/Services').then((m) => ({ default: m.ServicePage })));
const CasePage = lazy(() => import('./pages/Case').then((m) => ({ default: m.CasePage })));
const GuideArticlePage = lazy(() => import('./pages/GuideArticle').then((m) => ({ default: m.GuideArticlePage })));
const PricingPage = lazy(() => import('./pages/Sections').then((m) => ({ default: m.PricingPage })));
const AboutPage = lazy(() => import('./pages/Sections').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/Sections').then((m) => ({ default: m.ContactPage })));
const OrderPage = lazy(() => import('./pages/Sections').then((m) => ({ default: m.OrderPage })));
const FaqPage = lazy(() => import('./pages/Sections').then((m) => ({ default: m.FaqPage })));

export function Home() {
  useReveal();
  return (
    <>
      <a href="#main" className="skip-link">
        رفتن به محتوا
      </a>
      <ScrollFx />
      <Header />
      <main id="main" tabIndex={-1}>
        <div className="scroll-glow" aria-hidden="true" />
        <Bubbles />
        <Hero />
        <Services />
        <Work />
        <Testimonials />
        <Pricing />
        <Faq />
        <CtaBand />
      </main>
      <Footer />
      <FloatContact />
    </>
  );
}

function renderPage(path: string) {
  if (path === '/') return <Home />;

  const detail = path.match(/^\/(services|work|guide)\/([a-z0-9-]+)$/);
  if (detail) {
    const [, section, slug] = detail;
    if (section === 'services' && services.some((s) => s.slug === slug)) return <ServicePage slug={slug} />;
    if (section === 'work' && caseStudies.some((c) => c.slug === slug)) return <CasePage slug={slug} />;
    if (section === 'guide' && guides.some((g) => g.slug === slug)) return <GuideArticlePage slug={slug} />;
  }

  switch (path) {
    case '/services':
      return <ServicesPage />;
    case '/work':
      return <AllWork />;
    case '/guide':
      return <Guide />;
    case '/pricing':
      return <PricingPage />;
    case '/about':
      return <AboutPage />;
    case '/contact':
      return <ContactPage />;
    case '/order':
      return <OrderPage />;
    case '/faq':
      return <FaqPage />;
    default:
      return <NotFound />;
  }
}

export default function App() {
  const path = useRoute();
  const isAdmin = path === '/admin';

  // بستهٔ صفحه‌ای که کاربر روی پیوندش می‌رود، پیش از کلیک دانلود می‌شود.
  useEffect(() => {
    const onIntent = (event: Event) => {
      const anchor = (event.target as Element | null)?.closest?.('a');
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const href = anchor.getAttribute('href') || '';
      if (!href.startsWith('/') || href.startsWith('//')) return;
      const path = (href.split('#')[0].split('?')[0].replace(/\/+$/, '') || '/') as string;
      prefetchPath(path);
    };
    document.addEventListener('pointerover', onIntent, { passive: true });
    document.addEventListener('focusin', onIntent);
    return () => {
      document.removeEventListener('pointerover', onIntent);
      document.removeEventListener('focusin', onIntent);
    };
  }, []);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, [path]);

  useEffect(() => {
    if (isAdmin) {
      applySeo({ ...ADMIN_SEO, path: '/admin', image: OG_FALLBACK, robots: 'noindex, nofollow' });
      return;
    }
    const meta = metaFor(path);
    if (!meta) {
      applySeo({
        ...NOT_FOUND_SEO,
        path,
        image: OG_FALLBACK,
        robots: 'noindex, nofollow',
        jsonLd: jsonLdGraph(
          webPageNode({
            path,
            title: NOT_FOUND_SEO.title,
            description: NOT_FOUND_SEO.description,
          }),
        ),
      });
      return;
    }
    applySeo({ ...meta, path, jsonLd: routeJsonLd(path, SITE_URL) });
  }, [path, isAdmin]);

  if (isAdmin) {
    return (
      <Suspense fallback={<PageSkeleton />}>
        <AdminApp />
      </Suspense>
    );
  }

  // تا وقتی بستهٔ صفحه می‌رسد، ساختار صفحه نشان داده می‌شود؛ نه صفحهٔ خالی.
  return (
    <Suspense fallback={<PageSkeleton />}>{renderPage(path)}</Suspense>
  );
}

import { Suspense, lazy, useEffect } from 'react';
import { Header } from './components/Header';
import { Bubbles } from './components/Bubbles';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { Work } from './components/Work';
import { Testimonials } from './components/Testimonials';
import { About } from './components/About';
import { Process } from './components/Process';
import { Pricing } from './components/Pricing';
import { SeoGuide } from './components/SeoGuide';
import { Quote } from './components/Quote';
import { Faq } from './components/Faq';
import { Contact } from './components/Contact';
import { OrderForm } from './components/OrderForm';
import { Footer } from './components/Footer';
import { FloatContact } from './components/FloatContact';
import { ScrollFx } from './components/ScrollFx';
import { Referral } from './components/Referral';

// صفحه‌های کم‌بازدید با بارگذاری تنبل، تا بستهٔ اولیه سبک‌تر شود.
const AllWork = lazy(() => import('./components/AllWork').then((m) => ({ default: m.AllWork })));
const Guide = lazy(() => import('./components/Guide').then((m) => ({ default: m.Guide })));
const NotFound = lazy(() => import('./components/NotFound').then((m) => ({ default: m.NotFound })));
const AdminApp = lazy(() => import('./admin/AdminApp').then((m) => ({ default: m.AdminApp })));
import { caseStudies, guides } from './content';
import {
  absoluteUrl,
  applySeo,
  ADMIN_SEO,
  breadcrumbNode,
  faqPageNode,
  GUIDE_SEO,
  HOME_SEO,
  jsonLdGraph,
  NOT_FOUND_SEO,
  webPageNode,
  WORK_SEO,
} from './lib/seo';

function useReveal() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '');
  const isAdmin = path === '/admin';
  const isAllWork = path === '/work';
  const isGuide = path === '/guide';
  const isHome = path === '' || path === '/index.html';

  useEffect(() => {
    // always land on the top of the page, never halfway down it
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const toTop = () => window.scrollTo(0, 0);
    toTop();
    // the browser can replay an old anchor jump after the sections mount
    const timers = [120, 600, 1400].map((delay) => window.setTimeout(toTop, delay));
    window.addEventListener('pageshow', toTop);
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('pageshow', toTop);
    };
  }, []);

  useReveal();

  // عنوان، توضیح، آدرس اصلی و داده ساختاریافتهٔ هر مسیر.
  useEffect(() => {
    if (isAdmin) {
      applySeo({ ...ADMIN_SEO, path: '/admin', robots: 'noindex, nofollow' });
      return;
    }
    if (isAllWork) {
      applySeo({
        ...WORK_SEO,
        path: '/work',
        jsonLd: jsonLdGraph(
          webPageNode({
            path: '/work',
            title: WORK_SEO.title,
            description: WORK_SEO.description,
            type: 'CollectionPage',
          }),
          breadcrumbNode([
            { name: 'خانه', path: '/' },
            { name: 'نمونه‌کارها', path: '/work' },
          ]),
          {
            '@type': 'ItemList',
            '@id': `${absoluteUrl('/work')}#works`,
            numberOfItems: caseStudies.length,
            itemListElement: caseStudies.map((item, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: item.title,
              url: absoluteUrl(item.href),
            })),
          },
        ),
      });
      return;
    }
    if (isGuide) {
      applySeo({
        ...GUIDE_SEO,
        path: '/guide',
        jsonLd: jsonLdGraph(
          webPageNode({
            path: '/guide',
            title: GUIDE_SEO.title,
            description: GUIDE_SEO.description,
            type: 'CollectionPage',
          }),
          breadcrumbNode([
            { name: 'خانه', path: '/' },
            { name: 'راهنما', path: '/guide' },
          ]),
          {
            '@type': 'ItemList',
            '@id': `${absoluteUrl('/guide')}#articles`,
            numberOfItems: guides.length,
            itemListElement: guides.map((item, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              item: {
                '@type': 'Article',
                headline: item.title,
                description: item.desc,
                url: `${absoluteUrl('/guide')}#${item.slug}`,
                inLanguage: 'fa-IR',
                author: { '@id': `${absoluteUrl('/')}#founder` },
                publisher: { '@id': `${absoluteUrl('/')}#organization` },
              },
            })),
          },
        ),
      });
      return;
    }
    if (!isHome) {
      applySeo({
        ...NOT_FOUND_SEO,
        path: window.location.pathname,
        robots: 'noindex, nofollow',
        jsonLd: jsonLdGraph(
          webPageNode({
            path: window.location.pathname,
            title: NOT_FOUND_SEO.title,
            description: NOT_FOUND_SEO.description,
          }),
        ),
      });
      return;
    }
    // صفحهٔ اصلی: سازمان و سایت از HTML اولیه می‌آید، پرسش‌ها همین‌جا ساخته می‌شوند
    // تا با متن دیده‌شده در صفحه یکی باشند.
    applySeo({
      ...HOME_SEO,
      path: '/',
      jsonLd: jsonLdGraph(faqPageNode('/')),
    });
  }, [isAdmin, isAllWork, isGuide, isHome]);

  if (isAdmin) {
    return (
      <Suspense fallback={null}>
        <AdminApp />
      </Suspense>
    );
  }

  if (isAllWork) {
    return (
      <>
        <a href="#main" className="skip-link">
          رفتن به محتوا
        </a>
        <ScrollFx />
        <Suspense fallback={null}>
          <AllWork />
        </Suspense>
        <Footer />
        <FloatContact />
      </>
    );
  }

  if (isGuide) {
    return (
      <>
        <a href="#main" className="skip-link">
          رفتن به محتوا
        </a>
        <ScrollFx />
        <Suspense fallback={null}>
          <Guide />
        </Suspense>
        <Footer />
        <FloatContact />
      </>
    );
  }

  if (!isHome) {
    return (
      <Suspense fallback={null}>
        <NotFound />
      </Suspense>
    );
  }

  return (
    <>
      <a href="#main" className="skip-link">
        رفتن به محتوا
      </a>
      <ScrollFx />
      <Header />
      <main id="main">
        <div className="scroll-glow" aria-hidden="true" />
        <Bubbles />
        <Hero />
        <Services />
        <Work />
        <Testimonials />
        <Referral />
        <About />
        <Process />
        <Pricing />
        <SeoGuide />
        <Quote />
        <Faq />
        <Contact />
        <OrderForm />
      </main>
      <Footer />
      <FloatContact />
    </>
  );
}

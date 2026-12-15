// پیش‌رندر: در زمان ساخت، بدنهٔ هر صفحه را با همان کامپوننت‌های سایت به HTML تبدیل می‌کند
// تا خزنده و کاربر پیش از اجرای جاوااسکریپت هم محتوای کامل صفحه را ببینند.
// این فایل فقط در اسکریپت ساخت استفاده می‌شود و وارد بستهٔ مرورگر نمی‌شود.
import { renderToStaticMarkup } from 'react-dom/server';
import { Home } from './App';
import { AllWork } from './components/AllWork';
import { Guide } from './components/Guide';
import { NotFound } from './components/NotFound';
import { ServicesPage, ServicePage } from './pages/Services';
import { CasePage } from './pages/Case';
import { GuideArticlePage } from './pages/GuideArticle';
import { AboutPage, ContactPage, FaqPage, OrderPage, PricingPage } from './pages/Sections';
import { allPages } from './lib/pages';
import { caseStudies, guides, services } from './content';

/** همان نگاشت مسیر به صفحه که در App.tsx هست، اما با بارگذاری مستقیم (بدون lazy). */
function staticPage(path: string) {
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

/** HTML بدنهٔ یک صفحه. اگر صفحه چیزی برنگرداند، ساخت با خطا متوقف می‌شود. */
export function renderPage(path: string): string {
  const html = renderToStaticMarkup(staticPage(path));
  if (html.length < 400) {
    throw new Error(`پیش‌رندر برای ${path} محتوای کافی نساخت (${html.length} نویسه).`);
  }
  return html;
}

/** فهرست صفحه‌هایی که باید پیش‌رندر شوند، همراه عنوان و توضیح (برای ساخت تصویر اشتراک). */
export const prerenderPages = allPages.map((page) => ({
  path: page.path,
  title: page.title,
  description: page.description,
}));

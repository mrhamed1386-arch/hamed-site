// فهرست همهٔ صفحه‌ها و عنوان و توضیح هر کدام.
// این فایل هیچ وابستگی به مرورگر ندارد؛ هم برنامه از آن می‌خواند و هم اسکریپت ساخت
// (vite.config.ts) تا برای هر صفحه یک فایل HTML جدا با سرصفحهٔ درست بسازد.

import { caseStudies, faqs, guides, services } from '../content';

export type PageMeta = {
  path: string;
  title: string;
  description: string;
  robots?: string;
};

const brand = 'حامد احمدی';

export const HOME_SEO = {
  title: 'طراحی سایت، ساخت فروشگاه اینترنتی و اپلیکیشن | حامد احمدی',
  description:
    'طراحی و ساخت سایت شرکتی، فروشگاه اینترنتی، اپلیکیشن موبایل و ربات تلگرام با قیمت شفاف، تحویل مرحله‌ای و شش ماه پشتیبانی رایگان. نمونه‌کارها را ببینید و سفارش دهید.',
};

export const WORK_SEO = {
  title: 'نمونه‌کارهای سایت، اپلیکیشن و ربات | حامد احمدی',
  description:
    'نمونه‌های نمایشی و قابل بررسی: فروشگاه اینترنتی، کلینیک، اپلیکیشن باشگاه، منوی کافه و ربات تلگرام. هر نمونه را باز کنید و خودتان بررسی کنید.'
};

export const GUIDE_SEO = {
  title: 'راهنمای سفارش سایت، قیمت و دیده‌شدن | حامد احمدی',
  description:
    'نوشته‌های کوتاه: آماده‌سازی پیش از سفارش، صفحات سایت شرکتی، قیمت سایت، ربات تلگرام، طراحی UI/UX، مقایسهٔ اپلیکیشن و وب‌سایت، آماده‌سازی فروشگاه اینترنتی، مقایسهٔ وردپرس و طراحی اختصاصی، دیده‌شدن در گوگل، سئوی محلی و پشتیبانی ماهانه. هر نوشته به یک پرسش واقعی پاسخ می‌دهد.',
};

export const ADMIN_SEO = {
  title: 'پنل مدیریت | حامد احمدی',
  description: 'ورود به پنل مدیریت سفارش‌ها و نظرها.',
};

export const NOT_FOUND_SEO = {
  title: 'این صفحه پیدا نشد | حامد احمدی',
  description: 'آدرس واردشده وجود ندارد. از صفحهٔ اصلی سایت ادامه دهید.',
};

export const SERVICES_SEO = {
  title: 'خدمات: سایت، فروشگاه، اپلیکیشن و ربات | حامد احمدی',
  description:
    'شش خدمت با توضیح روشن: سایت معرفی، فروشگاه اینترنتی، اپلیکیشن موبایل، ربات تلگرام، طراحی رابط کاربری و پشتیبانی ماهانه. هر خدمت یک صفحهٔ جدا دارد.',
};

export const PRICING_SEO = {
  title: 'قیمت طراحی سایت و فروشگاه؛ سه بستهٔ شفاف | حامد احمدی',
  description:
    'قیمت طراحی سایت معرفی و شرکتی از ۱۰ میلیون تومان و فروشگاه اینترنتی از ۱۵ میلیون تومان؛ اپلیکیشن و ربات پس از گفت‌وگو و بررسی نیازها برآورد می‌شوند. مبلغ نهایی در پیشنهاد مکتوب مشخص می‌شود.',
};

export const FAQ_SEO = {
  title: 'سؤال‌های متداول پیش از سفارش سایت | حامد احمدی',
  description:
    'پاسخ پرسش‌های رایج: قیمت نهایی، مدت اجرا، هزینه و زمان اپلیکیشن و ربات، زمان طراحی رابط کاربری و پشتیبانی، مالکیت کد، پرداخت و پشتیبانی پس از تحویل.',
};

export const ABOUT_SEO = {
  title: 'درباره حامد احمدی؛ طراح و برنامه‌نویس | حامد احمدی',
  description:
    'حامد احمدی، دانشجوی مهندسی کامپیوتر و برنامه‌نویس پایتون با حدود دو سال تجربه در ساخت سایت، اپلیکیشن و ربات تلگرام. کار را خودم انجام می‌دهم و پاسخ می‌دهم.',
};

export const CONTACT_SEO = {
  title: 'تماس و مشاورهٔ رایگان | حامد احمدی',
  description:
    'تلگرام، واتساپ، تلفن و ایمیل؛ هر روشی که راحت‌تر است. پاسخ معمولاً کمتر از دو ساعت طول می‌کشد و گفت‌وگوی اولیه هزینه‌ای ندارد.',
};

export const ORDER_SEO = {
  title: 'ثبت سفارش و دریافت برآورد قیمت | حامد احمدی',
  description:
    'فرم کوتاه سفارش: نوع پروژه، محدودهٔ بودجه، زمان تحویل و راه تماس. پیش از تأیید شما هیچ هزینه‌ای آغاز نمی‌شود.',
};

export const staticPages: PageMeta[] = [
  { path: '/', ...HOME_SEO },
  { path: '/services', ...SERVICES_SEO },
  { path: '/work', ...WORK_SEO },
  { path: '/pricing', ...PRICING_SEO },
  { path: '/guide', ...GUIDE_SEO },
  { path: '/faq', ...FAQ_SEO },
  { path: '/about', ...ABOUT_SEO },
  { path: '/contact', ...CONTACT_SEO },
  { path: '/order', ...ORDER_SEO },
];

const servicePages: PageMeta[] = services.map((s) => ({
  path: `/services/${s.slug}`,
  title: s.seoTitle ?? `${s.title} | ${brand}`,
  description: s.seoDescription ?? `${s.desc} مناسب برای ${s.fit}.`,
}));

const casePages: PageMeta[] = caseStudies.map((c) => ({
  path: `/work/${c.slug}`,
  title: `${c.title} — ${c.kind} | ${brand}`,
  description: c.blurb,
}));

const guidePages: PageMeta[] = guides.map((g) => ({
  path: `/guide/${g.slug}`,
  title: `${g.title} | ${brand}`,
  description: g.desc,
}));

export const allPages: PageMeta[] = [
  ...staticPages,
  ...servicePages,
  ...casePages,
  ...guidePages,
];

export function metaFor(path: string): PageMeta | undefined {
  return allPages.find((p) => p.path === path);
}

// --- تصویر اشتراک‌گذاری (og:image) هر صفحه ---
// نام فایل از مسیر ساخته می‌شود: «/» → home، «/services/shop» → services-shop.
// فایل‌ها در public/images/og ساخته می‌شوند (scripts/make-og.py).
export const OG_FALLBACK = '/images/og-cover.jpg';

export function ogImageFor(path: string): string {
  const slug = path === '/' ? 'home' : path.replace(/^\/+|\/+$/g, '').replace(/\//g, '-');
  return `/images/og/${slug || 'home'}.png`;
}

// --- نقشهٔ سایت ---
export const sitemapEntries: { path: string; priority: string; changefreq: string }[] = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  ...staticPages
    .filter((p) => p.path !== '/')
    .map((p) => ({ path: p.path, priority: p.path === '/order' ? '0.5' : '0.8', changefreq: 'monthly' })),
  ...servicePages.map((p) => ({ path: p.path, priority: '0.9', changefreq: 'monthly' })),
  ...casePages.map((p) => ({ path: p.path, priority: '0.7', changefreq: 'monthly' })),
  ...guidePages.map((p) => ({ path: p.path, priority: '0.7', changefreq: 'monthly' })),
];

// --- داده ساختاریافتهٔ هر صفحه برای فایل HTML ساخته‌شده ---
type Crumb = { name: string; path: string };

export function crumbsFor(path: string): Crumb[] {
  if (path.startsWith('/services/')) {
    const s = services.find((x) => `/services/${x.slug}` === path);
    return [
      { name: 'خانه', path: '/' },
      { name: 'خدمات', path: '/services' },
      ...(s ? [{ name: s.heading ?? s.title, path }] : []),
    ];
  }
  if (path.startsWith('/work/')) {
    const c = caseStudies.find((x) => `/work/${x.slug}` === path);
    return [
      { name: 'خانه', path: '/' },
      { name: 'نمونه‌کارها', path: '/work' },
      ...(c ? [{ name: c.title, path }] : []),
    ];
  }
  if (path.startsWith('/guide/')) {
    const g = guides.find((x) => `/guide/${x.slug}` === path);
    return [
      { name: 'خانه', path: '/' },
      { name: 'راهنما', path: '/guide' },
      ...(g ? [{ name: g.title, path }] : []),
    ];
  }
  if (path === '/') return [{ name: 'خانه', path: '/' }];
  const names: Record<string, string> = {
    '/services': 'خدمات',
    '/work': 'نمونه‌کارها',
    '/pricing': 'قیمت',
    '/guide': 'راهنما',
    '/faq': 'سؤال‌ها',
    '/about': 'درباره من',
    '/contact': 'ارتباط',
    '/order': 'ثبت سفارش',
  };
  return [
    { name: 'خانه', path: '/' },
    ...(names[path] ? [{ name: names[path], path }] : []),
  ];
}

function absoluteUrl(siteUrl: string, path: string): string {
  return !path || path === '/' ? `${siteUrl}/` : `${siteUrl}${path}`;
}

export function routeJsonLd(path: string, siteUrl: string): Record<string, unknown> {
  const meta = metaFor(path);
  const url = absoluteUrl(siteUrl, path);
  const webPageType =
    path === '/work' || path === '/guide' || path === '/services' ? 'CollectionPage' : 'WebPage';

  const graph: Record<string, unknown>[] = [
    {
      '@type': webPageType,
      '@id': `${url}#webpage`,
      url,
      name: meta?.title ?? NOT_FOUND_SEO.title,
      description: meta?.description ?? NOT_FOUND_SEO.description,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      inLanguage: 'fa-IR',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: crumbsFor(path).map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: absoluteUrl(siteUrl, c.path),
      })),
    },
  ];

  const service = services.find((s) => `/services/${s.slug}` === path);
  if (service) {
    const serviceNode: Record<string, unknown> = {
      '@type': 'Service',
      '@id': `${url}#service`,
      name: service.heading ?? service.title,
      description: service.seoDescription ?? service.desc,
      serviceType: service.heading ?? service.title,
      provider: { '@id': `${siteUrl}/#organization` },
      areaServed: { '@type': 'Country', name: 'ایران' },
      url,
    };
    graph.push(serviceNode);
    if (service.detail && Array.isArray(service.detail.faqs) && service.detail.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        isPartOf: { '@id': `${url}#webpage` },
        mainEntity: service.detail.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      });
    }
  }

  const item = caseStudies.find((c) => `/work/${c.slug}` === path);
  if (item) {
    graph.push({
      '@type': 'CreativeWork',
      '@id': `${url}#work`,
      name: item.title,
      description: item.blurb,
      image: absoluteUrl(siteUrl, item.image),
      genre: item.kind,
      creator: { '@id': `${siteUrl}/#founder` },
      url,
    });
  }

  const article = guides.find((g) => `/guide/${g.slug}` === path);
  if (article) {
    graph.push({
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: article.title,
      description: article.desc,
      url,
      image: absoluteUrl(siteUrl, ogImageFor(path)),
      inLanguage: 'fa-IR',
      author: { '@id': `${siteUrl}/#founder` },
      publisher: { '@id': `${siteUrl}/#organization` },
      timeRequired: `PT${article.minutes}M`,
    });
    if (article.faqs && article.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        isPartOf: { '@id': `${url}#webpage` },
        mainEntity: article.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      });
    }
  }

  if (path === '/faq' || path === '/') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      isPartOf: { '@id': `${url}#webpage` },
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

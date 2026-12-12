// تنظیم تگ‌های سئو برای هر مسیر.
// سایت تک‌صفحه‌ای است؛ پس عنوان، توضیح، آدرس اصلی (canonical) و داده ساختاریافته
// را همین‌جا در زمان نمایش هر صفحه عوض می‌کنیم.
// آدرس سایت یک‌جا تعریف می‌شود: VITE_SITE_URL (پیش‌فرض: دامنهٔ فعلی).

import { faqs } from '../content';

const FALLBACK_URL = 'https://hamed.freebuff.site';

export const SITE_URL = (
  (import.meta.env?.VITE_SITE_URL as string | undefined)?.trim() || FALLBACK_URL
).replace(/\/+$/, '');

export const SITE_NAME = 'استودیو ساخت محصول';
const DEFAULT_IMAGE = '/images/og-cover.jpg';
const IMAGE_WIDTH = 1200;
const IMAGE_HEIGHT = 630;

type SeoInput = {
  title: string;
  description: string;
  // مسیر صفحه، مثل "/work" یا "/admin"
  path: string;
  image?: string;
  // مثل "noindex, nofollow"
  robots?: string;
  jsonLd?: Record<string, unknown> | null;
};

export function absoluteUrl(path: string): string {
  if (!path || path === '/') return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

function nodeId(fragment: string): string {
  return `${SITE_URL}/#${fragment}`;
}

// --- داده ساختاریافته ---
// همهٔ صفحه‌ها به همین گره‌ها اشاره می‌کنند، پس یک سازمان و یک سایت بیشتر نداریم.

export function organizationNode(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': nodeId('organization'),
    name: SITE_NAME,
    alternateName: 'حامد احمدی',
    url: `${SITE_URL}/`,
    description: 'طراحی و ساخت سایت، فروشگاه اینترنتی، اپلیکیشن موبایل و ربات تلگرام.',
    email: 'mr.hamed1386@gmail.com',
    telephone: '+989373336063',
    logo: {
      '@type': 'ImageObject',
      '@id': nodeId('logo'),
      url: absoluteUrl('/images/hamed-avatar-logo.jpg'),
      width: 720,
      height: 720,
      caption: SITE_NAME,
    },
    image: { '@id': nodeId('logo') },
    founder: {
      '@type': 'Person',
      '@id': nodeId('founder'),
      name: 'حامد احمدی',
      jobTitle: 'طراح و برنامه‌نویس',
      url: `${SITE_URL}/#about`,
      image: absoluteUrl('/images/hamed-avatar-logo.jpg'),
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: '+989373336063',
      email: 'mr.hamed1386@gmail.com',
      availableLanguage: ['fa'],
      areaServed: 'IR',
    },
    areaServed: { '@type': 'Country', name: 'ایران' },
    knowsLanguage: 'fa-IR',
    sameAs: ['https://t.me/Hamed_DeVil', 'https://wa.me/989373336063'],
  };
}

export function websiteNode(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': nodeId('website'),
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    description: 'ساخت سایت، فروشگاه اینترنتی، اپلیکیشن موبایل و ربات تلگرام.',
    inLanguage: 'fa-IR',
    publisher: { '@id': nodeId('organization') },
  };
}

export function webPageNode(input: {
  path: string;
  title: string;
  description: string;
  type?: 'WebPage' | 'CollectionPage' | 'AboutPage';
}): Record<string, unknown> {
  const url = absoluteUrl(input.path);
  return {
    '@type': input.type ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: input.title,
    description: input.description,
    isPartOf: { '@id': nodeId('website') },
    about: { '@id': nodeId('organization') },
    inLanguage: 'fa-IR',
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: absoluteUrl(DEFAULT_IMAGE),
      width: IMAGE_WIDTH,
      height: IMAGE_HEIGHT,
    },
  };
}

// پرسش‌ها از همان متنِ نمایش‌داده‌شده در صفحه ساخته می‌شوند تا جواب گوگل با جواب کاربر یکی باشد.
export function faqPageNode(path = '/'): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    '@id': `${absoluteUrl(path)}#faq`,
    isPartOf: { '@id': `${absoluteUrl(path)}#webpage` },
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

export function breadcrumbNode(items: { name: string; path: string }[]): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${absoluteUrl(items[items.length - 1].path)}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function jsonLdGraph(...nodes: Record<string, unknown>[]): Record<string, unknown> {
  return { '@context': 'https://schema.org', '@graph': nodes };
}

// --- تگ‌های متا ---

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string): void {
  document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)?.remove();
}

function upsertLink(rel: string, href: string): void {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(data: Record<string, unknown> | null): void {
  const id = 'seo-jsonld-route';
  const old = document.getElementById(id);
  if (old) old.remove();
  if (!data) return;
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.id = id;
  script.textContent = JSON.stringify(data);
  document.head.appendChild(script);
}

// در صفحه‌های غیر از خانه، گره‌های مخصوص خانه (صفحه و پرسش‌ها) از اسکریپت ثابت حذف می‌شوند
// تا آدرس یا پرسشِ صفحهٔ اصلی روی صفحهٔ دیگر تکرار نشود.
function trimStaticGraph(isHome: boolean): void {
  const el = document.getElementById('site-jsonld');
  const text = el?.textContent;
  if (!el || !text) return;
  try {
    const data = JSON.parse(text) as { '@graph'?: { '@type'?: string }[] };
    if (!Array.isArray(data['@graph'])) return;
    if (isHome) {
      data['@graph'] = data['@graph'].filter((node) => node['@type'] !== 'FAQPage');
    } else {
      data['@graph'] = data['@graph'].filter(
        (node) => node['@type'] === 'Organization' || node['@type'] === 'WebSite',
      );
    }
    el.textContent = JSON.stringify(data);
  } catch {
    // اگر ساختار اسکریپت عوض شد، چیزی خراب نمی‌شود؛ فقط دست نمی‌زنیم.
  }
}

export function applySeo({ title, description, path, image, robots, jsonLd }: SeoInput): void {
  const url = absoluteUrl(path);
  const imageUrl = image ? absoluteUrl(image) : absoluteUrl(DEFAULT_IMAGE);
  const isHome = path === '/' || path === '' || path === '/index.html';

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta(
    'name',
    'robots',
    robots ?? 'index, follow, max-image-preview:large, max-snippet:-1',
  );
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:locale', 'fa_IR');
  upsertMeta('property', 'og:url', url);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:image', imageUrl);
  upsertMeta('property', 'og:image:alt', title);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', imageUrl);
  upsertMeta('name', 'twitter:image:alt', title);

  if (image) {
    removeMeta('property', 'og:image:width');
    removeMeta('property', 'og:image:height');
  } else {
    upsertMeta('property', 'og:image:width', String(IMAGE_WIDTH));
    upsertMeta('property', 'og:image:height', String(IMAGE_HEIGHT));
  }

  upsertLink('canonical', url);
  trimStaticGraph(isHome);
  upsertJsonLd(jsonLd ?? null);
}

export const HOME_SEO = {
  title: 'طراحی سایت، ساخت فروشگاه اینترنتی و اپلیکیشن | حامد احمدی',
  description:
    'طراحی و ساخت سایت شرکتی، فروشگاه اینترنتی، اپلیکیشن موبایل و ربات تلگرام با قیمت شفاف، تحویل مرحله‌ای و شش ماه پشتیبانی. نمونه‌کارها را مشاهده کنید و سفارش خود را ثبت کنید.',
};

export const WORK_SEO = {
  title: 'نمونه‌کارهای سایت، اپلیکیشن و ربات | حامد احمدی',
  description:
    'نمونه‌کارهای واقعی و قابل بررسی: فروشگاه اینترنتی، کلینیک، اپلیکیشن باشگاه، منوی کافه و ربات تلگرام. هر نمونه را باز کنید و خودتان بررسی کنید.',
};

export const GUIDE_SEO = {
  title: 'راهنمای سفارش سایت، قیمت و دیده‌شدن | حامد احمدی',
  description:
    'سه نوشتهٔ کوتاه: چه چیزی پیش از سفارش آماده شود، قیمت سایت از چه چیزی ساخته می‌شود و پس از تحویل چه کاری لازم است تا مشتری شما را پیدا کند.',
};

export const ADMIN_SEO = {
  title: 'پنل مدیریت | استودیو ساخت محصول',
  description: 'ورود به پنل مدیریت سفارش‌ها و نظرها.',
};

export const NOT_FOUND_SEO = {
  title: 'این صفحه پیدا نشد | استودیو ساخت محصول',
  description: 'آدرس واردشده وجود ندارد. از صفحهٔ اصلی سایت ادامه دهید.',
};

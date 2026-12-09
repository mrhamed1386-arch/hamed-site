// تنظیم تگ‌های سئو برای هر مسیر.
// سایت تک‌صفحه‌ای است؛ پس عنوان، توضیح، آدرس اصلی (canonical) و داده ساختاریافته
// را همین‌جا در زمان نمایش هر صفحه عوض می‌کنیم.

export const SITE_URL = 'https://hamed.freebuff.site';

const DEFAULT_IMAGE = '/images/og-cover.png';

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

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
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

export function applySeo({ title, description, path, image, robots, jsonLd }: SeoInput): void {
  const url = absoluteUrl(path);
  const imageUrl = image ? absoluteUrl(image) : absoluteUrl(DEFAULT_IMAGE);

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta(
    'name',
    'robots',
    robots ?? 'index, follow, max-image-preview:large, max-snippet:-1',
  );
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:site_name', 'استودیو ساخت محصول');
  upsertMeta('property', 'og:locale', 'fa_IR');
  upsertMeta('property', 'og:url', url);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:image', imageUrl);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', imageUrl);
  upsertLink('canonical', url);
  upsertJsonLd(jsonLd ?? null);
}

export const HOME_SEO = {
  title: 'طراحی سایت، اپلیکیشن و ربات تلگرام | استودیو ساخت محصول',
  description:
    'طراحی و ساخت سایت، فروشگاه اینترنتی، اپلیکیشن موبایل و ربات تلگرام؛ قیمت شفاف، تحویل مرحله‌ای و ۶ ماه پشتیبانی. نمونه‌کارها را ببین و سفارشت را ثبت کن.',
};

export const WORK_SEO = {
  title: 'نمونه‌کارهای سایت، اپلیکیشن و ربات | استودیو ساخت محصول',
  description:
    'ده نمونه‌کار واقعی و قابل تست: فروشگاه اینترنتی، کلینیک، اپ باشگاه، منوی کافه، ربات تلگرام و بیشتر. هر کدام را باز کن و خودت امتحان کن.',
};

export const ADMIN_SEO = {
  title: 'پنل مدیریت | استودیو ساخت محصول',
  description: 'ورود به پنل مدیریت سفارش‌ها و نظرها.',
};

export const NOT_FOUND_SEO = {
  title: 'این صفحه پیدا نشد | استودیو ساخت محصول',
  description: 'آدرس واردشده وجود ندارد. از صفحه اصلی سایت ادامه بده.',
};

// تنظیم تگ‌های سئو برای هر مسیر.
// سایت تک‌صفحه‌ای است؛ پس عنوان، توضیح، آدرس اصلی (canonical) و داده ساختاریافته
// را همین‌جا در زمان نمایش هر صفحه عوض می‌کنیم.
// آدرس سایت یک‌جا تعریف می‌شود: VITE_SITE_URL (پیش‌فرض: دامنهٔ فعلی).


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
  upsertJsonLd(jsonLd ?? null);
}

// عنوان و توضیح صفحه‌ها یک‌جا در pages.ts است تا اسکریپت ساخت هم از همان بخواند.
export {
  ABOUT_SEO,
  ADMIN_SEO,
  CONTACT_SEO,
  FAQ_SEO,
  GUIDE_SEO,
  HOME_SEO,
  NOT_FOUND_SEO,
  ORDER_SEO,
  PRICING_SEO,
  SERVICES_SEO,
  WORK_SEO,
} from './pages';

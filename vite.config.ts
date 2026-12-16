import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ADMIN_SEO,
  HOME_SEO,
  NOT_FOUND_SEO,
  OG_FALLBACK,
  allPages,
  ogImageFor,
  routeJsonLd,
  sitemapEntries,
} from './src/lib/pages';

// میزبان پیش‌نمایش از محیط خوانده می‌شود تا هیچ دامنه ثابتی در کد نماند.
const previewHost = process.env.PREVIEW_HOST;

// آدرس اصلی سایت. همهٔ فایل‌ها (%SITE_URL%) از همین مقدار پر می‌شوند.
// برای تغییر دامنه فقط VITE_SITE_URL را ست کن و دوباره بساز.
export const SITE_URL = (process.env.VITE_SITE_URL || 'https://hamed.freebuff.site').replace(/\/+$/, '');

function replaceTokens(dir: string): void {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      replaceTokens(path);
      continue;
    }
    if (!/\.(html|xml|txt|webmanifest|json)$/.test(name)) continue;
    const text = readFileSync(path, 'utf8');
    if (!text.includes('%SITE_URL%')) continue;
    writeFileSync(path, text.split('%SITE_URL%').join(SITE_URL));
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function canonicalFor(path: string): string {
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

// تصویر اشتراک‌گذاری هر صفحه؛ اگر ساخته نشده باشد، تصویر پیش‌فرض می‌آید.
function ogImageUrl(path: string): string {
  const image = ogImageFor(path);
  const exists = existsSync(join('public', image));
  return `${SITE_URL}${exists ? image : OG_FALLBACK}`;
}

// سرصفحه، آدرس اصلی و داده ساختاریافتهٔ یک صفحه را در فایل HTML می‌گذارد.
function fillPage(html: string, path: string, title: string, description: string): string {
  const jsonLd = `<script type="application/ld+json" id="seo-jsonld-route">${JSON.stringify(
    routeJsonLd(path, SITE_URL),
  ).replace(/</g, '\\u003c')}</script>`;
  const preload =
    path === '/'
      ? '<link rel="preload" as="image" href="/images/demo-shop.avif" fetchpriority="high" type="image/avif" />'
      : '';
  return html
    .split('%PAGE_PRELOAD%')
    .join(preload)
    .split('%PAGE_TITLE%')
    .join(escapeHtml(title))
    .split('%PAGE_DESCRIPTION%')
    .join(escapeHtml(description))
    .split('%PAGE_CANONICAL%')
    .join(canonicalFor(path))
    .split('%PAGE_OG_IMAGE%')
    .join(ogImageUrl(path))
    .split('%PAGE_OG_ALT%')
    .join(escapeHtml(title))
    .split('%PAGE_JSONLD%')
    .join(jsonLd);
}

// یک پلاگین: در زمان ساخت، %SITE_URL% را در index.html و فایل‌های public جایگزین می‌کند،
// برای هر آدرس یک فایل HTML جدا می‌سازد و نقشهٔ سایت را با تاریخ روز می‌نویسد.
function siteSeoPlugin(): Plugin {
  return {
    name: 'site-seo-pages',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        // هنگام ساخت، جای صفحه‌ها را closeBundle پر می‌کند؛ در حال توسعه
        // صفحهٔ خانه با عنوان و توضیح خودش باز می‌شود.
        const filled = ctx.server
          ? fillPage(html, '/', HOME_SEO.title, HOME_SEO.description)
          : html;
        return filled.split('%SITE_URL%').join(SITE_URL);
      },
    },
    closeBundle() {
      // اول جایگزینی توکن‌ها، سپس پیش‌رندر.
      replaceTokens('dist');

      const indexPath = 'dist/index.html';
      let base: string;
      try {
        base = readFileSync(indexPath, 'utf8');
      } catch {
        return;
      }
      if (!base.includes('%PAGE_TITLE%')) return;

      for (const page of allPages) {
        const html = fillPage(base, page.path, page.title, page.description);
        if (page.path === '/') {
          writeFileSync(indexPath, html);
          continue;
        }
        const dir = join('dist', page.path);
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, 'index.html'), html);
      }

      // صفحهٔ ۴۰۴ یک فایل جدا دارد؛ کارگر سایت همان را با کد ۴۰۴ برمی‌گرداند.
      const notFoundHtml = fillPage(base, '/', NOT_FOUND_SEO.title, NOT_FOUND_SEO.description)
        .replace(
          /<meta name="robots" content="[^"]*" \/>/,
          '<meta name="robots" content="noindex, nofollow" />',
        )
        .replace(/<link rel="canonical" href="[^"]*" \/>/, '')
        .replace(/<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>/g, '')
        .replace(/<meta property="og:url" content="[^"]*" \/>/, '')
        .replace(/<script type="application\/ld\+json" id="seo-jsonld-route">[\s\S]*?<\/script>/, '');
      writeFileSync('dist/404.html', notFoundHtml);

      // صفحهٔ مدیریت: یک فایل HTML جدا با noindex,nofollow تا محتوای صفحهٔ اصلی
      // به خزنده نشان داده نشود و متادیتا با هدرهای پاسخ هماهنگ باشد.
      const adminHtml = fillPage(base, '/admin', ADMIN_SEO.title, ADMIN_SEO.description)
        .replace(
          /<meta name="robots" content="[^"]*" \/>/,
          '<meta name="robots" content="noindex, nofollow" />',
        )
        .replace(/<script type="application\/ld\+json" id="seo-jsonld-route">[\s\S]*?<\/script>/, '')
        .replace(/<noscript>[\s\S]*?<\/noscript>/, '');
      mkdirSync('dist/admin', { recursive: true });
      writeFileSync('dist/admin/index.html', adminHtml);

      const today = new Date().toISOString().slice(0, 10);
      const urls = sitemapEntries
        .map(
          (entry) =>
            `  <url>\n    <loc>${canonicalFor(entry.path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`,
        )
        .join('\n');
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
      writeFileSync('dist/sitemap.xml', sitemap);
    },
  };
}

export default defineConfig({
  plugins: [react(), siteSeoPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) {
              return 'react';
            }
            if (id.includes('convex')) return 'convex';
            return 'vendor';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3001,
    strictPort: true,
    cors: false,
    allowedHosts: previewHost ? [previewHost] : [],
  },
});
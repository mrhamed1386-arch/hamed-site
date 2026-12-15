// کارگر (Worker) سایت: فایل‌های استاتیک را با هدرهای امنیتی برمی‌گرداند.
// هیچ منطق سمت سروری (داده، لاگین، پرداخت) اینجا نیست؛ فقط فایل‌های آمادهٔ dist سرو می‌شوند.

const SECURITY_HEADERS = {
  // Content-Security-Policy: تنها جای تعریف این قانون. اسکریپت درون‌صفحه‌ای مجاز نیست؛
  // اتصال شبکه فقط به همین دامنه و به دیتابیس خودمان باز است.
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self' https://bold-aardvark-900.convex.cloud https://cloudflareinsights.com; frame-ancestors 'none'; frame-src 'none'; child-src 'none'; worker-src 'none'; manifest-src 'self'; media-src 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests",
  // جلوگیری از MIME-sniffing
  'X-Content-Type-Options': 'nosniff',
  // جلوگیری از قرارگیری در iframe (Clickjacking)
  'X-Frame-Options': 'DENY',
  // کنترل اطلاعات referrer
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  // فیلتر قدیمی XSS مرورگر لازم نیست و می‌تواند آسیب بزند.
  'X-XSS-Protection': '0',
  // غیرفعال کردن قابلیت‌های حساس مرورگر
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  // جلوگیری از بارگذاری محتوا در پلاگین‌ها و فایل‌های سیاست دامنه.
  'X-Permitted-Cross-Domain-Policies': 'none',
  // اجبار HTTPS؛ preload یعنی دامنه در فهرست preload مرورگرها ثبت می‌شود.
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  // ایزوله‌سازی پنجره‌ها
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

function withSecurityHeaders(headers, downloadName) {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(name, value);
  }
  // فایل‌های پوشهٔ dl برای دانلود مستقیم در موبایل، نه نمایش در مرورگر.
  if (downloadName) {
    headers.set('Content-Disposition', `attachment; filename="${downloadName}"`);
  }
  return headers;
}

// مسیرهای ثابت برنامه. هر مسیر دیگری که فایل نباشد، «پیدا نشد» است.
const APP_ROUTES = new Set([
  '/',
  '/index.html',
  '/services',
  '/work',
  '/guide',
  '/pricing',
  '/faq',
  '/about',
  '/contact',
  '/order',
  '/admin',
]);

function isKnownPath(path) {
  if (APP_ROUTES.has(path)) return true;
  // صفحهٔ هر خدمت، نمونه‌کار و نوشتهٔ راهنما
  if (/^\/(services|work|guide)\/[a-z0-9-]+$/.test(path)) return true;
  // پوشهٔ نمونه‌کارها و فایل‌ها (با پسوند) با فایل‌های استاتیک سرو می‌شوند.
  return path.startsWith('/demo/') || /\.[a-z0-9]{2,8}$/i.test(path);
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const path = url.pathname;
      const hasFileExt = /\.[a-z0-9]{2,8}$/i.test(path);
      const cleanPath = path.replace(/\/+$/, '') || '/';

      // یک آدرس دو نسخه نداشته باشد: نسخهٔ اسلش‌دار به نسخهٔ اصلی می‌رود.
      // پوشهٔ نمونه‌کارها استثناست، چون فایل index خودش را دارد.
      if (
        request.method === 'GET' &&
        path !== '/' &&
        path.endsWith('/') &&
        !path.startsWith('/demo/') &&
        isKnownPath(cleanPath)
      ) {
        return new Response(null, {
          status: 301,
          headers: withSecurityHeaders(new Headers({ Location: cleanPath + url.search })),
        });
      }

      let response = await env.ASSETS.fetch(request);

      // security.txt در مسیر عادی نگهداری می‌شود (پوشهٔ مخفی در انتشار رد می‌شود).
      if (path === '/.well-known/security.txt' || path === '/security.txt') {
        const sec = await env.ASSETS.fetch(new URL('/security.txt', url).toString());
        if (sec.ok) {
          const secHeaders = withSecurityHeaders(new Headers(sec.headers), '');
          secHeaders.set('Content-Type', 'text/plain; charset=utf-8');
          secHeaders.set('Cache-Control', 'public, max-age=86400');
          return new Response(sec.body, { status: 200, headers: secHeaders });
        }
      }

      // هر صفحه یک فایل HTML جدا دارد. اگر آدرس بدون اسلش خواسته شد،
      // همان فایل ساخته‌شده را برگردان تا عنوان و دادهٔ ساختاریافتهٔ درست برسد.
      if (
        request.method === 'GET' &&
        !hasFileExt &&
        cleanPath !== '/' &&
        !cleanPath.startsWith('/demo') &&
        isKnownPath(cleanPath)
      ) {
        const page = await env.ASSETS.fetch(new URL(`${cleanPath}/index.html`, url).toString());
        if (page.ok) response = page;
      }

      const isHtml = (response.headers.get('content-type') || '').includes('text/html');

      // پوشهٔ دانلود کد برداشته شد؛ آدرس‌های قدیمی نباید صفحهٔ سایت را برگردانند.
      if (path === '/dl' || path.startsWith('/dl/')) {
        return new Response('Not Found', {
          status: 404,
          headers: withSecurityHeaders(new Headers({ 'Content-Type': 'text/plain; charset=utf-8' })),
        });
      }

      const headers = withSecurityHeaders(new Headers(response.headers), '');
      // فایل‌های نسخه‌دار سال‌ها در حافظهٔ مرورگر می‌مانند؛ HTML همیشه تازه بررسی می‌شود.
      if (path.startsWith('/assets/')) {
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      } else if (path.startsWith('/fonts/') || path.startsWith('/images/')) {
        // نام این فایل‌ها نسخه ندارد؛ یک ماه کافی است و پس از آن تازه می‌شوند.
        headers.set('Cache-Control', 'public, max-age=2592000, stale-while-revalidate=604800');
      } else if (path.startsWith('/demo/')) {
        headers.set('Cache-Control', 'public, max-age=86400');
      } else if (isHtml) {
        headers.set('Cache-Control', 'no-cache');
      }

      // آدرس ناموجود نباید «۲۰۰» برگرداند؛ وگرنه گوگل آن را صفحهٔ واقعی حساب می‌کند.
      // بدنهٔ صفحه هم از فایل ۴۰۴ می‌آید، نه از صفحهٔ خانه.
      const notFound = isHtml && request.method === 'GET' && !isKnownPath(cleanPath);
      if (notFound) {
        const page = await env.ASSETS.fetch(new URL('/404.html', url).toString());
        if (page.ok) response = page;
      }
      if (path === '/admin' || path.startsWith('/admin/') || path === '/demo' || path.startsWith('/demo/')) {
        headers.set('X-Robots-Tag', 'noindex, nofollow');
      }

      return new Response(response.body, {
        status: notFound ? 404 : response.status,
        statusText: notFound ? 'Not Found' : response.statusText,
        headers,
      });
    } catch (err) {
      // هیچ جزئیات داخلی را به کاربر نشان نده.
      return new Response('Not Found', {
        status: 404,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS },
      });
    }
  },
};

// کارگر (Worker) سایت: فایل‌های استاتیک را با هدرهای امنیتی برمی‌گرداند.
// هیچ منطق سمت سروری (داده، لاگین، پرداخت) اینجا نیست؛ فقط فایل‌های آمادهٔ dist سرو می‌شوند.

const SECURITY_HEADERS = {
  // Content-Security-Policy: تنها جای تعریف این قانون. اسکریپت درون‌صفحه‌ای مجاز نیست؛
  // اتصال شبکه فقط به همین دامنه و به دیتابیس خودمان باز است.
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self' https://bold-aardvark-900.convex.cloud; frame-ancestors 'none'; frame-src 'none'; child-src 'none'; worker-src 'none'; manifest-src 'self'; media-src 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests",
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
  // اجبار HTTPS
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  // ایزوله‌سازی پنجره‌ها
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

function applySecurityHeaders(response, downloadName) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(name, value);
  }
  // فایل‌های پوشهٔ dl برای دانلود مستقیم در موبایل، نه نمایش در مرورگر.
  if (downloadName) {
    headers.set('Content-Disposition', `attachment; filename="${downloadName}"`);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

// مسیرهای شناخته‌شدهٔ برنامه. هر مسیر دیگری که فایل نباشد، «پیدا نشد» است.
const APP_ROUTES = new Set(['/', '/index.html', '/work', '/guide', '/admin']);

function isKnownPath(path) {
  if (APP_ROUTES.has(path)) return true;
  // پوشهٔ نمونه‌کارها و فایل‌ها (با پسوند) با فایل‌های استاتیک سرو می‌شوند.
  return path.startsWith('/demo/') || /\.[a-z0-9]{2,8}$/i.test(path);
}

export default {
  async fetch(request, env) {
    try {
      const response = await env.ASSETS.fetch(request);
      const path = new URL(request.url).pathname;
      const downloadName = path.startsWith('/dl/') ? path.split('/').pop() : '';
      const secured = applySecurityHeaders(response, downloadName);

      // آدرس ناموجود نباید «۲۰۰» برگرداند؛ وگرنه گوگل آن را صفحهٔ واقعی حساب می‌کند.
      const isHtml = (response.headers.get('content-type') || '').includes('text/html');
      const notFound = isHtml && request.method === 'GET' && !isKnownPath(path);

      const headers = new Headers(secured.headers);
      // فایل‌های نسخه‌دار سال‌ها در حافظهٔ مرورگر می‌مانند؛ HTML همیشه تازه بررسی می‌شود.
      if (path.startsWith('/assets/')) {
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      } else if (isHtml) {
        headers.set('Cache-Control', 'no-cache');
      }
      if (downloadName) headers.set('X-Robots-Tag', 'noindex, nofollow');
      // پنل مدیریت نباید در نتایج جست‌وجو بیاید، حتی اگر فایل آن مستقیماً باز شود.
      if (path === '/admin' || path.startsWith('/admin/')) {
        headers.set('X-Robots-Tag', 'noindex, nofollow');
      }

      return new Response(secured.body, {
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
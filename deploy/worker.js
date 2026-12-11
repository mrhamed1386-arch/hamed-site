// کارگر (Worker) سایت: فایل‌های استاتیک را با هدرهای امنیتی برمی‌گرداند.
// هیچ منطق سمت سروری (داده، لاگین، پرداخت) اینجا نیست؛ فقط فایل‌های آمادهٔ dist سرو می‌شوند.

const SECURITY_HEADERS = {
  // Content-Security-Policy: تنها جای تعریف این قانون. اسکریپت درون‌صفحه‌ای مجاز نیست؛
  // اتصال شبکه فقط به همین دامنه و به دیتابیس خودمان باز است.
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self' https://bold-aardvark-900.convex.cloud; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests",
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

export default {
  async fetch(request, env) {
    try {
      const response = await env.ASSETS.fetch(request);
      const path = new URL(request.url).pathname;
      const downloadName = path.startsWith('/dl/') ? path.split('/').pop() : '';
      return applySecurityHeaders(response, downloadName);
    } catch (err) {
      // هیچ جزئیات داخلی را به کاربر نشان نده.
      return new Response('Not Found', {
        status: 404,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS },
      });
    }
  },
};
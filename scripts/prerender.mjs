// بدنهٔ پیش‌رندرشدهٔ هر صفحه را داخل فایل HTML ساخته‌شده می‌گذارد.
// اجرا: پس از دو ساخت vite (نسخهٔ مرورگر و نسخهٔ سروری).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const { renderPage, prerenderPages } = await import(
  pathToFileURL(join(root, '.prerender', 'prerender.mjs')).href
);

const MARKER = '<div id="root"></div>';
let failed = 0;

for (const page of prerenderPages) {
  const file = page.path === '/' ? join(root, 'dist', 'index.html') : join(root, 'dist', page.path, 'index.html');

  let doc;
  try {
    doc = readFileSync(file, 'utf8');
  } catch {
    console.error(`✗ فایل HTML پیدا نشد: ${page.path}`);
    failed += 1;
    continue;
  }

  if (!doc.includes(MARKER)) {
    console.error(`✗ جایگاه #root در ${page.path} پیدا نشد.`);
    failed += 1;
    continue;
  }

  let body;
  try {
    body = renderPage(page.path);
  } catch (error) {
    console.error(`✗ پیش‌رندر ${page.path} شکست خورد:`, error.message);
    failed += 1;
    continue;
  }

  writeFileSync(file, doc.replace(MARKER, `<div id="root">${body}</div>`));
}

// بدنهٔ صفحهٔ ۴۰۴ (فایل جدا، با کد ۴۰۴ از سوی کارگر سایت سرو می‌شود).
try {
  const file = join(root, 'dist', '404.html');
  const doc = readFileSync(file, 'utf8');
  const body = renderPage('/__not-found__');
  if (doc.includes(MARKER)) writeFileSync(file, doc.replace(MARKER, `<div id="root">${body}</div>`));
} catch (error) {
  console.error('✗ پیش‌رندر صفحهٔ ۴۰۴ شکست خورد:', error.message);
  failed += 1;
}

// فهرست عنوان‌ها برای ساخت تصویر اشتراک هر صفحه.
const manifest = prerenderPages.map((page) => ({
  path: page.path,
  title: page.title,
  description: page.description,
}));
mkdirSync(join(root, 'scripts'), { recursive: true });
writeFileSync(join(root, 'scripts', 'og-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

if (failed > 0) {
  console.error(`پیش‌رندر ناقص ماند: ${failed} صفحه.`);
  process.exit(1);
}

console.log(`✓ بدنهٔ ${prerenderPages.length} صفحه پیش‌رندر و داخل dist گذاشته شد.`);

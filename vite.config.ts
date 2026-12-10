import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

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

// جایگزینی %SITE_URL% در index.html و فایل‌های public در زمان ساخت.
function siteUrlPlugin(): Plugin {
  return {
    name: 'site-url-token',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.split('%SITE_URL%').join(SITE_URL);
      },
    },
    closeBundle() {
      replaceTokens('dist');
    },
  };
}

export default defineConfig({
  plugins: [react(), siteUrlPlugin()],
  server: {
    host: '0.0.0.0',
    port: 3001,
    strictPort: true,
    // جلوگیری از درخواست cross-origin به سرور توسعه (GHSA-67mh-4wv8-2f99)
    cors: false,
    allowedHosts: previewHost ? [previewHost] : [],
  },
});

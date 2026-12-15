import { defineConfig } from 'vite';

// ساخت نسخهٔ سروری فقط برای پیش‌رندر بدنهٔ صفحه‌ها.
// خروجی در پوشهٔ .prerender می‌رود و scripts/prerender.mjs آن را در dist می‌گذارد.
export default defineConfig({
  build: {
    ssr: 'src/prerender.tsx',
    outDir: '.prerender',
    emptyOutDir: true,
    target: 'node20',
    minify: false,
    rollupOptions: {
      output: { format: 'es', entryFileNames: 'prerender.mjs' },
    },
  },
});

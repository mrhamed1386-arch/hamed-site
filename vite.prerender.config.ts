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
      onwarn(warning, warn) {
        // پیش‌رندر عمدتاً همان ماژول‌هایی را که App.tsx به‌صورت تنبل بارگذاری می‌کند
        // به‌صورت ایستا وارد می‌کند؛ این هشدار Rollup بی‌اثر است و خروجی را کثیف می‌کند.
        if (warning.message?.includes('dynamic import will not move module into another chunk')) return;
        warn(warning);
      },
      output: { format: 'es', entryFileNames: 'prerender.mjs' },
    },
  },
});

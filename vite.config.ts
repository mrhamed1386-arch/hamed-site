import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// میزبان پیش‌نمایش از محیط خوانده می‌شود تا هیچ دامنه ثابتی در کد نماند.
const previewHost = process.env.PREVIEW_HOST;

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3001,
    strictPort: true,
    // جلوگیری از درخواست cross-origin به سرور توسعه (GHSA-67mh-4wv8-2f99)
    cors: false,
    allowedHosts: previewHost ? [previewHost] : [],
  },
});

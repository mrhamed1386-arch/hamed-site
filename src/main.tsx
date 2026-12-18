import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { captureReferralFromUrl } from './lib/referrals';

// کد معرفی (?ref=) از همان اولین لحظهٔ ورود به هر صفحه‌ای از سایت ثبت می‌شود.
// ثبت نهایی (زمان، انقضا و First-touch) در سرور انجام می‌شود.
void captureReferralFromUrl();

// kill any old #section before the first render so the browser has nothing to jump to
try {
  if (window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
} catch {
  /* ignore */
}
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

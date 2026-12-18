// مسیریابی سبک بدون کتابخانه: آدرس را می‌خواند، با کلیک روی پیوندهای داخلی
// بدون بارگذاری دوبارهٔ صفحه جابه‌جا می‌شود و دکمهٔ بازگشت مرورگر را هم پشتیبانی می‌کند.
import { useEffect, useState } from 'react';
import { captureReferralFromUrl } from './referrals';

export function currentPath(): string {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path || '/';
}

export function useRoute(): string {
  const [path, setPath] = useState(currentPath);

  useEffect(() => {
    const onPop = () => setPath(currentPath());
    window.addEventListener('popstate', onPop);

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.('a');
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;
      const href = anchor.getAttribute('href') || '';
      if (!href.startsWith('/')) return;

      let url: URL;
      try {
        url = new URL(href, window.location.origin);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      // پیوندهای بخش‌دار (#order و مانند آن) را به مرورگر می‌سپاریم.
      if (url.hash) return;

      event.preventDefault();
      // اگر پیوند داخلی کد معرفی داشت، پیش از حذف query string ثبت شود.
      if (url.searchParams.get('ref')) captureReferralFromUrl(url.search);
      const next = url.pathname.replace(/\/+$/, '') || '/';
      if (next === currentPath()) return;
      window.history.pushState(null, '', next);
      setPath(next);
      window.scrollTo(0, 0);
    };

    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', onPop);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return path;
}

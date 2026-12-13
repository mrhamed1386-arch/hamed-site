// نمایش تدریجی بخش‌ها هنگام رسیدن به دید کاربر.
// در صفحه‌هایی که با بارگذاری تنبل می‌آیند، این کار باید پس از سوارشدن محتوا انجام شود.
import { useEffect } from 'react';

export function useReveal(delay = 0) {
  useEffect(() => {
    let io: IntersectionObserver | null = null;

    const start = () => {
      const items = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.is-in)'));
      if (items.length === 0) return;
      if (!('IntersectionObserver' in window)) {
        items.forEach((el) => el.classList.add('is-in'));
        return;
      }
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              io?.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
      );
      items.forEach((el) => io?.observe(el));
    };

    const timer = window.setTimeout(start, delay);
    return () => {
      window.clearTimeout(timer);
      io?.disconnect();
    };
  }, [delay]);
}

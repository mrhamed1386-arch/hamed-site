import { useEffect } from 'react';

// افکت‌های وابسته به اسکرول: نوار پیشرفت بالا و پارالاکس نرم عکس نمونه‌کارها.
// این بخش بیرون از <main> رندر می‌شود تا نوار پیشرفت روی هدر بماند و دیده شود.
// همه در یک حلقهٔ requestAnimationFrame انجام می‌شوند تا صفحه کند نشود.
export function ScrollFx() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shots = Array.from(document.querySelectorAll<HTMLElement>('.thumb-img img'));
    let raf = 0;

    const paint = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      document.documentElement.style.setProperty('--scroll-p', p.toFixed(4));
      if (reduced) return;

      const vh = window.innerHeight;
      for (const img of shots) {
        const box = img.parentElement?.getBoundingClientRect();
        if (!box || box.bottom < -120 || box.top > vh + 120) continue;
        const offset = (box.top + box.bottom) / 2 - vh / 2;
        img.style.setProperty('--py', `${((-offset / vh) * 22).toFixed(1)}px`);
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true" />;
}

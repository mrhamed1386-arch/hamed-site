import { useEffect } from 'react';

// افکت‌های وابسته به اسکرول: نوار پیشرفت بالا، پارالاکس نرم عکس نمونه‌کارها
// و خاموش‌کردن لیزر پلن‌ها وقتی بیرون از دید است.
// همه در یک حلقهٔ requestAnimationFrame انجام می‌شوند تا صفحه کند نشود.
export function ScrollFx() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const progress = document.querySelector<HTMLElement>('.scroll-progress');
    const glow = document.querySelector<HTMLElement>('.scroll-glow');
    const shots = Array.from(document.querySelectorAll<HTMLElement>('.thumb-img img'));
    let raf = 0;
    let lastP = '';

    const paint = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const value = p.toFixed(4);
      // مقدار فقط روی همان دو عنصر نوشته می‌شود، نه روی ریشهٔ صفحه.
      // نوشتن روی ریشه هر فریم همهٔ صفحه را دوباره محاسبه می‌کرد و لگ می‌ساخت.
      if (value !== lastP) {
        lastP = value;
        progress?.style.setProperty('--scroll-p', value);
        glow?.style.setProperty('--scroll-p', value);
      }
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

    // لیزر پلن‌ها فقط وقتی دیده می‌شوند می‌چرخد؛ بیرون از دید متوقف می‌ماند
    // تا پردازندهٔ گرافیکی گوشی بیهوده کار نکند.
    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            entry.target.classList.toggle('fx-paused', !entry.isIntersecting);
          }
        },
        { rootMargin: '160px' },
      );
      document.querySelectorAll('.price-wrap').forEach((el) => io?.observe(el));
    }

    paint();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true" />;
}

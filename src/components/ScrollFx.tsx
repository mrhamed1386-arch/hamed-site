import { useEffect } from 'react';

// افکت‌های وابسته به اسکرول: نوار پیشرفت بالا و خاموش‌کردن لیزر پلن‌ها وقتی بیرون از دید است.
// همه در یک حلقهٔ requestAnimationFrame انجام می‌شوند تا صفحه کند نشود.
// پارالاکس عکس نمونه‌کارها دیگر اینجا نیست؛ با CSS و خارج از رشتهٔ اصلی انجام می‌شود
// تا هنگام اسکرول هیچ موقعیتی از مرورگر پرسیده نشود.
export function ScrollFx() {
  useEffect(() => {
    const progress = document.querySelector<HTMLElement>('.scroll-progress');
    const glow = document.querySelector<HTMLElement>('.scroll-glow');
    let raf = 0;
    let lastP = '';

    // بلندی قابل اسکرول و بلندی صفحه یک بار خوانده می‌شوند و در حافظه می‌مانند.
    // قبلاً هر فریم خوانده می‌شد؛ خواندن آن بعد از نوشتن استایل، کل صفحهٔ ۱۵هزار پیکسلی را
    // دوباره محاسبه می‌کرد و نوار بالای صفحه کند و پرش‌دار می‌شد.
    let maxScroll = 0;
    let docHeight = 0;
    let lastMeasure = 0;

    const measure = () => {
      const h = document.documentElement.scrollHeight;
      if (h !== docHeight) docHeight = h;
      maxScroll = Math.max(0, h - window.innerHeight);
      lastMeasure = performance.now();
    };

    const paint = () => {
      raf = 0;
      // اندازه‌ها حداکثر چهار بار در ثانیه تازه می‌شوند، نه در هر فریم.
      if (performance.now() - lastMeasure > 250) measure();

      const p = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      const value = p.toFixed(4);
      // مقدار فقط روی همان دو عنصر نوشته می‌شود، نه روی ریشهٔ صفحه.
      if (value !== lastP) {
        lastP = value;
        progress?.style.setProperty('--scroll-p', value);
        if (glow) glow.style.setProperty('--scroll-p', value);
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    // اگر ارتفاع صفحه عوض شود (باز شدن سؤال‌ها، تغییر اندازهٔ پنجره)، دوباره اندازه می‌گیریم.
    let ro: ResizeObserver | null = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(() => {
        measure();
        schedule();
      });
      ro.observe(document.body);
    }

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

    measure();
    paint();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  // پیوندهای منو: بخش‌های پایین صفحه با اندازهٔ تخمینی چیده می‌شوند؛
  // برای همین صفحه گاهی کمی بالاتر از بخش می‌ایستاد. بعد از اینکه اسکرول تمام شد،
  // یک بار جای درست تنظیم می‌شود. اگر جای بخش درست باشد، کاری انجام نمی‌شود.
  useEffect(() => {
    let target: HTMLElement | null = null;
    let idle = 0;
    let done = false;

    const align = () => {
      if (!target || done) return;
      done = true;
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const top = target.getBoundingClientRect().top;
      if (Math.abs(top - margin) > 12) {
        window.scrollTo({ top: Math.round(window.scrollY + top - margin), behavior: 'auto' });
      }
    };

    // تا وقتی اسکرول ادامه دارد صبر می‌کنیم؛ ۲۲۰ میلی‌ثانیه بی‌حرکت یعنی رسیده است.
    const settle = () => {
      window.clearTimeout(idle);
      idle = window.setTimeout(align, 220);
    };

    // بخش‌های پایین صفحه رندر نشده‌اند و فقط اندازهٔ تخمینی دارند؛ برای همین پرش به آن‌ها
    // می‌توانست چند صد پیکسل بالاتر بایستد. پیش از پرش، یک لحظه همه رندر می‌شوند.
    const jumpTo = (el: HTMLElement) => {
      const main = document.getElementById('main');
      main?.classList.add('fx-anchor');
      requestAnimationFrame(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(() => main?.classList.remove('fx-anchor'), 900);
      });
      target = el;
      done = false;
      settle();
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const link = (e.target as Element | null)?.closest?.('a[href^="#"]');
      if (!(link instanceof HTMLAnchorElement)) return;
      const id = decodeURIComponent((link.getAttribute('href') || '').slice(1));
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      e.preventDefault();
      try {
        window.history.replaceState(null, '', `#${id}`);
      } catch {
        /* ignore */
      }
      // در گوشی، منو باید اول ببند شود تا صفحه جابه‌جا شود.
      window.setTimeout(() => jumpTo(el), 120);
    };

    const onScroll = () => {
      if (target && !done) settle();
    };

    document.addEventListener('click', onClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(idle);
      document.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true" />;
}

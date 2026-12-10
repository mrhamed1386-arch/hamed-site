import { useEffect, useRef } from 'react';

// آیکون‌های مربوط به کار سایت. مثل برف از بالای صفحه می‌ریزند و تا پایین‌ترین بخش سایت می‌روند.
// هر آیکون ستون افقی جدا دارد، پس همیشه از هم فاصله دارند.
// مسیر افتادن (sway) و مدت زمان هر کدام متفاوت است.
type IconName =
  | 'laptop'
  | 'gamepad'
  | 'phone'
  | 'code'
  | 'cart'
  | 'cursor'
  | 'wifi'
  | 'cloud'
  | 'chat'
  | 'rocket'
  | 'chart'
  | 'pen'
  | 'shield';

const paths: Record<IconName, string> = {
  laptop: 'M4 6h16v10H4zM2 19h20',
  gamepad: 'M7 8h10a4 4 0 0 1 4 4v3a2 2 0 0 1-3.6 1.2L15 14H9l-2.4 2.2A2 2 0 0 1 3 15v-3a4 4 0 0 1 4-4zM8 11v2M7 12h2M15.5 11.5h.01M17.5 13.5h.01',
  phone: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2',
  code: 'M9 8l-4 4 4 4M15 8l4 4-4 4',
  cart: 'M3 4h2l2.4 11h11L21 7H6M9 20h.01M18 20h.01',
  cursor: 'M5 3l14 8-6 1.5L10 19z',
  wifi: 'M2 8.5a15 15 0 0 1 20 0M5.5 12a10 10 0 0 1 13 0M9 15.5a5 5 0 0 1 6 0M12 19h.01',
  cloud: 'M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 11a3.5 3.5 0 0 0 1 7z',
  chat: 'M4 5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-4 4V6a1 1 0 0 1 1-1zM8 10h.01M12 10h.01M16 10h.01',
  rocket: 'M12 3c3 2 5 5 5 9l-2 4H9l-2-4c0-4 2-7 5-9zM12 12h.01M8 16l-3 4M16 16l3 4',
  chart: 'M4 20V11M10 20V4M16 20v-6M2 20h20',
  pen: 'M4 20l4-1 10-10-3-3L5 16zM14 6l3 3',
  shield: 'M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6zM9 12l2 2 4-4',
};

// هر آیکون در یک ستون افقی جدا قرار می‌گیرد تا روی هم نیفتند.
// size ها ۲۰٪ بزرگ‌تر از نسخهٔ قبلی هستند.
const layout: {
  icon: IconName;
  color: string;
  x: number;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  op: number;
}[] = [
  { icon: 'laptop', color: '#6ec9ff', x: 4, size: 41, duration: 144, delay: 0, sway: 30, op: 0.55 },
  { icon: 'wifi', color: '#4ae3b5', x: 12, size: 31, duration: 112, delay: 1.2, sway: 22, op: 0.5 },
  { icon: 'code', color: '#8f7bff', x: 20, size: 36, duration: 160, delay: 0.6, sway: 34, op: 0.5 },
  { icon: 'cursor', color: '#ffc46b', x: 28, size: 29, duration: 128, delay: 2.1, sway: 26, op: 0.48 },
  { icon: 'cart', color: '#ff8f7a', x: 36, size: 34, duration: 144, delay: 1.0, sway: 28, op: 0.5 },
  { icon: 'cloud', color: '#a78bff', x: 44, size: 32, duration: 112, delay: 2.4, sway: 24, op: 0.5 },
  { icon: 'gamepad', color: '#ff9ac6', x: 52, size: 38, duration: 176, delay: 0.4, sway: 32, op: 0.52 },
  { icon: 'phone', color: '#5b9bff', x: 60, size: 31, duration: 128, delay: 1.7, sway: 20, op: 0.5 },
  { icon: 'chat', color: '#6ec9ff', x: 68, size: 36, duration: 160, delay: 0.3, sway: 30, op: 0.5 },
  { icon: 'rocket', color: '#ffc46b', x: 76, size: 40, duration: 144, delay: 2.9, sway: 26, op: 0.52 },
  { icon: 'chart', color: '#4ae3b5', x: 84, size: 30, duration: 112, delay: 1.2, sway: 22, op: 0.48 },
  { icon: 'pen', color: '#ff8f7a', x: 92, size: 34, duration: 176, delay: 2.2, sway: 28, op: 0.5 },
  { icon: 'shield', color: '#8f7bff', x: 98, size: 31, duration: 144, delay: 0.9, sway: 24, op: 0.5 },
];

// عدد شبه‌تصادفی و ثابت برای چرخش هر آیکون.
function wave(seed: number, step: number): number {
  return Math.sin(seed * 2.37 + step * 1.71) * Math.cos(seed * 0.91 - step * 0.53);
}

export function Bubbles() {
  const orbitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = orbitRef.current;
    if (!el) return;
    const measure = () => {
      const parent = el.parentElement;
      const h = Math.max(
        el.offsetHeight,
        el.scrollHeight,
        parent ? parent.offsetHeight : 0,
        parent ? parent.scrollHeight : 0,
        document.documentElement.scrollHeight,
        window.innerHeight * 2
      );
      el.style.setProperty('--fall', `${h}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.parentElement) ro.observe(el.parentElement);
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    const imgs = Array.from(document.images);
    imgs.forEach((img) => {
      if (!img.complete) img.addEventListener('load', measure, { once: true });
    });
    // إعادة قياس بعد تحميل المحتوى
    const t = window.setTimeout(measure, 500);
    const t2 = window.setTimeout(measure, 2000);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('load', measure);
      window.clearTimeout(t);
      window.clearTimeout(t2);
    };
  }, []);

  return (
    <div className="tech-orbit" ref={orbitRef} aria-hidden="true" style={{ '--fall': '8000px' } as React.CSSProperties}>
      {[...layout, ...layout].map((item, index) => {
        const r0 = Math.round(wave(index + 2, 5) * 12);
        const r1 = Math.round(wave(index + 3, 6) * 18);
        const r2 = Math.round(wave(index + 4, 7) * 14);
        const r3 = Math.round(wave(index + 5, 8) * 20);

        return (
          <span
            key={`${item.icon}-${index}`}
            className="tech-badge"
            style={
              {
                insetInlineStart: `${item.x}%`,
                '--s': `${item.size}px`,
                '--tone': item.color,
                '--dur': `${item.duration}s`,
                '--delay': `-${((index / 26) * item.duration).toFixed(1)}s`,
                '--sway': `${item.sway}px`,
                '--r0': `${r0}deg`,
                '--r1': `${r1}deg`,
                '--r2': `${r2}deg`,
                '--r3': `${r3}deg`,
                '--op': item.op,
              } as React.CSSProperties
            }
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={paths[item.icon]} />
            </svg>
          </span>
        );
      })}
    </div>
  );
}
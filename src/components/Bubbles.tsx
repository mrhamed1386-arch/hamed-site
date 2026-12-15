import { useEffect, useRef, useState } from 'react';

// آیکون‌های مربوط به کار سایت. مثل برف از بالای صفحه می‌ریزند و تا پایین‌ترین بخش سایت می‌روند.
// هر آیکون ستون افقی جدا دارد، پس همیشه از هم فاصله دارند.
// از هر ستون چند نسخه تکرار می‌شود. نسخه‌ها با فاصلهٔ مساوی پشت سر هم می‌آیند،
// پس وقتی یک نسخه به وسط صفحه می‌رسد، نسخهٔ بعدی از بالای صفحه شروع می‌کند.
// نتیجه: در هر جای صفحه که کاربر باشد، چند آیکون در حال حرکت می‌بیند.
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
const layout: {
  icon: IconName;
  color: string;
  x: number;
  size: number;
  duration: number;
  sway: number;
  op: number;
}[] = [
  // فقط سه رنگ سرد از پالت برند. رنگ‌های گرم (نارنجی، صورتی، قرمز)
  // با پس‌زمینهٔ آبی-بنفش قاطی می‌شدند و صفحه گل‌آلود دیده می‌شد.
  { icon: 'laptop', color: '#6ec9ff', x: 3, size: 50, duration: 150, sway: 44, op: 0.6 },
  { icon: 'wifi', color: '#4ae3b5', x: 9, size: 42, duration: 118, sway: 58, op: 0.56 },
  { icon: 'code', color: '#8f7bff', x: 15, size: 48, duration: 168, sway: 50, op: 0.58 },
  { icon: 'cursor', color: '#6ec9ff', x: 21, size: 40, duration: 132, sway: 64, op: 0.54 },
  { icon: 'cart', color: '#8f7bff', x: 27, size: 46, duration: 150, sway: 54, op: 0.58 },
  { icon: 'cloud', color: '#8f7bff', x: 33, size: 44, duration: 118, sway: 60, op: 0.58 },
  { icon: 'gamepad', color: '#4ae3b5', x: 39, size: 52, duration: 184, sway: 56, op: 0.6 },
  { icon: 'phone', color: '#6ec9ff', x: 45, size: 42, duration: 132, sway: 62, op: 0.56 },
  { icon: 'chat', color: '#6ec9ff', x: 50, size: 48, duration: 168, sway: 54, op: 0.58 },
  { icon: 'rocket', color: '#8f7bff', x: 55, size: 54, duration: 150, sway: 60, op: 0.62 },
  { icon: 'chart', color: '#4ae3b5', x: 61, size: 42, duration: 118, sway: 58, op: 0.54 },
  { icon: 'pen', color: '#6ec9ff', x: 67, size: 46, duration: 184, sway: 52, op: 0.58 },
  { icon: 'shield', color: '#8f7bff', x: 73, size: 44, duration: 150, sway: 60, op: 0.58 },
  { icon: 'phone', color: '#4ae3b5', x: 79, size: 48, duration: 132, sway: 56, op: 0.58 },
  { icon: 'code', color: '#8f7bff', x: 85, size: 42, duration: 168, sway: 62, op: 0.56 },
  { icon: 'rocket', color: '#6ec9ff', x: 91, size: 50, duration: 150, sway: 52, op: 0.6 },
  { icon: 'gamepad', color: '#4ae3b5', x: 97, size: 44, duration: 184, sway: 46, op: 0.58 },
];

// حداقل چند نسخه از هر ستون.
const COPIES_DESKTOP = 2;
const COPIES_MOBILE = 2;

// بیشترین فاصلهٔ عمودی بین دو آیکون یک ستون. لایه به اندازهٔ صفحهٔ دید است،
// پس در هر لحظه چند آیکون در حال حرکت دیده می‌شود و جای خالی نمی‌ماند.
// عدد بزرگ یعنی در صفحه‌های بلند هم تعداد نسخه‌ها کم می‌ماند.
const GAP_DESKTOP = 900;
// در موبایل آیکون‌ها کم‌ترند؛ فاصلهٔ بزرگ‌تر آن‌ها را یکنواخت در کل صفحه پخش می‌کند.
const GAP_MOBILE = 300;

// عدد شبه‌تصادفی و ثابت برای چرخش هر آیکون.
function wave(seed: number, step: number): number {
  return Math.sin(seed * 2.37 + step * 1.71) * Math.cos(seed * 0.91 - step * 0.53);
}

export function Bubbles() {
  const orbitRef = useRef<HTMLDivElement>(null);
  // در زمان ساخت (پیش‌رندر) مرورگر وجود ندارد؛ نسخهٔ دسکتاپ ساخته می‌شود.
  const [mobile, setMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches,
  );
  // بلندی لایهٔ آیکون‌ها (اندازهٔ صفحهٔ دید)؛ با آن تعداد نسخه‌ها را حساب می‌کنیم.
  const [layerHeight, setLayerHeight] = useState(0);
  const baseCopies = mobile ? COPIES_MOBILE : COPIES_DESKTOP;
  const gap = mobile ? GAP_MOBILE : GAP_DESKTOP;
  // در موبایل دقیقاً دو نسخه از هر ستون می‌آید: ۴ ستون × ۲ = ۸ آیکون.
  // دو نسخه با اختلاف نیم‌دوره، آیکون‌ها را یکنواخت در تمام ارتفاع صفحه پخش می‌کند،
  // پس در هر لحظه هشت آیکون در هشت ارتفاع مختلف دیده می‌شوند.
  const copies = mobile ? 2 : Math.max(baseCopies, Math.ceil(layerHeight / gap));
  // ستون‌ها با بیشترین فاصلهٔ افقی ممکن انتخاب می‌شوند: ۶ ستون در دسکتاپ و
  // ۴ ستون در موبایل. تعداد آیکون‌های در حال حرکت نصف شده و فاصله‌شان یکسان مانده.
  const columnStep = mobile ? 5 : 3;
  const columns = layout.filter((_, i) => i % columnStep === 0);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)');
    const onChange = () => setMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = orbitRef.current;
    if (!el) return;
    const measure = () => {
      const h = el.offsetHeight;
      if (h <= 0) return;
      el.style.setProperty('--fall', `${h}px`);
      // تعداد نسخه‌ها را طوری می‌گذاریم که فاصلهٔ آیکون‌ها هیچ‌وقت از «gap» بیشتر نشود.
      setLayerHeight((prev) => (prev === h ? prev : h));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    const t = window.setTimeout(measure, 1000);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.clearTimeout(t);
    };
  }, []);

  return (
    <div className="tech-orbit" ref={orbitRef} aria-hidden="true" style={{ '--fall': '8000px' } as React.CSSProperties}>
      {columns.map((item, index) => {
        const r0 = Math.round(wave(index + 2, 5) * 12);
        const r1 = Math.round(wave(index + 3, 6) * 18);
        const r2 = Math.round(wave(index + 4, 7) * 14);
        const r3 = Math.round(wave(index + 5, 8) * 20);

        return Array.from({ length: copies }, (_, copy) => {
          // نسخه‌ها با فاصلهٔ مساوی روی مسیر پخش می‌شوند و ستون‌ها هم کمی جابه‌جا هستند
          // تا آیکون‌ها موج‌وار بیایند، نه همه با هم.
          const offset = (copy + index / columns.length) / copies;
          // تأخیر را به‌صورت کسری از مدت حرکت می‌دهیم. اگر مدت روی موبایل بیشتر شود،
          // فاصلهٔ نسخه‌ها هم خودکار زیاد می‌شود و آیکون‌ها در نصف صفحه گیر نمی‌کنند.
          const delayN = offset.toFixed(4);
          // هر نسخه کمی چپ یا راست می‌رود تا آیکون‌ها در عرض کامل صفحه پخش شوند،
          // نه فقط در یک خط عمودی.
          const x = Math.min(98, Math.max(1, item.x + wave(copy + index, 3) * 2.4));
          // آیکون‌ها حالا پشت متن می‌مانند؛ در موبایل کم‌رنگ‌ترشان می‌کنیم تا خواندن متن راحت بماند.
          const opacity = Math.min(0.9, item.op + 0.16);

          return (
            <span
              key={`${item.icon}-${index}-${copy}`}
              className="tech-badge"
              style={
                {
                  insetInlineStart: `${x.toFixed(2)}%`,
                  '--s': `${item.size}px`,
                  '--tone': item.color,
                  '--dur': `${item.duration}s`,
                  '--delay-n': delayN,
                  '--sway': `${item.sway}px`,
                  '--r0': `${r0}deg`,
                  '--r1': `${r1}deg`,
                  '--r2': `${r2}deg`,
                  '--r3': `${r3}deg`,
                  '--op': Number((opacity * (mobile ? 0.3 : 0.5)).toFixed(3)),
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
        });
      })}
    </div>
  );
}

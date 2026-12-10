// آیکون‌های مربوط به کار سایت. هر آیکون در یک خانهٔ جدا از جدول پخش می‌شود،
// پس هیچ‌وقت روی هم نمی‌افتند. هر کدام مسیر شناوری جدا و مدت جدا دارد.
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

// جای هر آیکون: ستون و ردیف در یک جدول ۴ در ۴.
// فاصلهٔ کم (dx و dy) باعث می‌شود چیدمان طبیعی دیده شود، نه شبکه‌ای.
// ۱۳ خانه از ۱۶ خانه استفاده می‌شود، پس همیشه یک خانه خالی بین‌شان هست.
const layout: {
  icon: IconName;
  color: string;
  col: number;
  row: number;
  dx: number;
  dy: number;
  size: number;
  duration: number;
  delay: number;
}[] = [
  { icon: 'laptop', color: '#7d9fc4', col: 0, row: 0, dx: -1.4, dy: 1.6, size: 34, duration: 23, delay: 0 },
  { icon: 'wifi', color: '#6fa9a1', col: 1, row: 0, dx: 1.8, dy: -1.2, size: 26, duration: 19, delay: 3.4 },
  { icon: 'code', color: '#9a90c0', col: 2, row: 0, dx: -1.1, dy: 1.9, size: 30, duration: 27, delay: 1.7 },
  { icon: 'cursor', color: '#c6a274', col: 3, row: 0, dx: 1.3, dy: -1.5, size: 24, duration: 21, delay: 5.2 },
  { icon: 'cart', color: '#bd8a96', col: 0, row: 1, dx: 1.6, dy: 1.4, size: 28, duration: 25, delay: 2.6 },
  { icon: 'cloud', color: '#74a7b5', col: 2, row: 1, dx: -1.9, dy: -1.3, size: 27, duration: 18, delay: 6.1 },
  { icon: 'gamepad', color: '#8f9bc7', col: 3, row: 1, dx: 1.1, dy: 1.8, size: 32, duration: 29, delay: 1.1 },
  { icon: 'phone', color: '#7fa8a3', col: 0, row: 2, dx: -1.2, dy: -1.7, size: 26, duration: 22, delay: 4.3 },
  { icon: 'chat', color: '#a58fae', col: 1, row: 2, dx: 1.9, dy: 1.2, size: 30, duration: 26, delay: 0.8 },
  { icon: 'rocket', color: '#84a9c9', col: 2, row: 2, dx: -1.6, dy: 1.7, size: 33, duration: 24, delay: 7.5 },
  { icon: 'chart', color: '#8fb699', col: 3, row: 2, dx: 1.4, dy: -1.9, size: 25, duration: 20, delay: 3.1 },
  { icon: 'pen', color: '#c9a98c', col: 1, row: 3, dx: -1.3, dy: 1.3, size: 28, duration: 28, delay: 5.7 },
  { icon: 'shield', color: '#9aa8c4', col: 2, row: 3, dx: 1.7, dy: -1.4, size: 26, duration: 23.5, delay: 2.2 },
];

// عدد شبه‌تصادفی و ثابت: با هر بار باز شدن صفحه، همان مسیر قبلی ساخته می‌شود.
function wave(seed: number, step: number): number {
  return Math.sin(seed * 2.37 + step * 1.71) * Math.cos(seed * 0.91 - step * 0.53);
}

export function Bubbles() {
  return (
    <div className="tech-orbit" aria-hidden="true">
      {layout.map((item, index) => {
        // دامنهٔ حرکت کوچک است تا آیکون‌ها هیچ‌وقت به هم نرسند.
        const amp = 15 + (index % 4) * 3;
        const point = (step: number, axis: number) =>
          `${Math.round(wave(index + 1, step + axis) * amp)}px`;

        return (
          <span
            key={`${item.icon}-${index}`}
            className="tech-badge"
            style={
              {
                insetInlineStart: `${item.col * 25 + 12.5 + item.dx}%`,
                top: `${item.row * 25 + 12.5 + item.dy}%`,
                '--s': `${item.size}px`,
                '--tone': item.color,
                '--dur': `${item.duration}s`,
                '--delay': `-${item.delay}s`,
                '--x1': point(0, 0),
                '--y1': point(0, 1),
                '--x2': point(1, 0),
                '--y2': point(1, 1),
                '--x3': point(2, 0),
                '--y3': point(2, 1),
                '--x4': point(3, 0),
                '--y4': point(3, 1),
                '--x5': point(4, 0),
                '--y5': point(4, 1),
                '--r1': `${Math.round(wave(index + 2, 5) * 14)}deg`,
                '--r2': `${Math.round(wave(index + 3, 6) * 12)}deg`,
                '--r3': `${Math.round(wave(index + 4, 7) * 16)}deg`,
                '--r4': `${Math.round(wave(index + 5, 8) * 13)}deg`,
                '--r5': `${Math.round(wave(index + 6, 9) * 15)}deg`,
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

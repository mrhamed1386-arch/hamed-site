// آیکون‌های مربوط به کار سایت، روی یک قوس چیده شده‌اند و آرام شنا می‌کنند.
type IconName = 'laptop' | 'gamepad' | 'phone' | 'code' | 'cart' | 'cursor' | 'wifi' | 'cloud';

const paths: Record<IconName, string> = {
  laptop: 'M4 6h16v10H4zM2 19h20',
  gamepad: 'M7 8h10a4 4 0 0 1 4 4v3a2 2 0 0 1-3.6 1.2L15 14H9l-2.4 2.2A2 2 0 0 1 3 15v-3a4 4 0 0 1 4-4zM8 11v2M7 12h2M15.5 11.5h.01M17.5 13.5h.01',
  phone: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2',
  code: 'M9 8l-4 4 4 4M15 8l4 4-4 4',
  cart: 'M3 4h2l2.4 11h11L21 7H6M9 20h.01M18 20h.01',
  cursor: 'M5 3l14 8-6 1.5L10 19z',
  wifi: 'M2 8.5a15 15 0 0 1 20 0M5.5 12a10 10 0 0 1 13 0M9 15.5a5 5 0 0 1 6 0M12 19h.01',
  cloud: 'M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 11a3.5 3.5 0 0 0 1 7z',
};

const items: {
  icon: IconName;
  color: string;
  left: string;
  top: string;
  size: number;
  delay: number;
  duration: number;
  drift: number;
}[] = [
  { icon: 'laptop', color: '#4f8cff', left: '3%', top: '11%', size: 56, delay: 0, duration: 9, drift: 22 },
  { icon: 'wifi', color: '#2ec4b6', left: '14%', top: '14%', size: 38, delay: 1.4, duration: 11, drift: -18 },
  { icon: 'code', color: '#a78bfa', left: '25%', top: '9%', size: 48, delay: 0.6, duration: 10, drift: 26 },
  { icon: 'cursor', color: '#f6b73c', left: '36%', top: '13%', size: 34, delay: 2.2, duration: 12, drift: -16 },
  { icon: 'cart', color: '#f472b6', left: '47%', top: '8%', size: 42, delay: 1, duration: 9.5, drift: 20 },
  { icon: 'cloud', color: '#4ade80', left: '58%', top: '12%', size: 34, delay: 2.8, duration: 13, drift: -22 },
  { icon: 'gamepad', color: '#4f8cff', left: '69%', top: '8%', size: 50, delay: 0.3, duration: 10.5, drift: 18 },
  { icon: 'phone', color: '#2ec4b6', left: '80%', top: '13%', size: 38, delay: 1.8, duration: 12, drift: -20 },
  { icon: 'code', color: '#a78bfa', left: '91%', top: '9%', size: 46, delay: 2.4, duration: 11, drift: 16 },
];

export function Bubbles() {
  return (
    <div className="tech-orbit" aria-hidden="true">
      {items.map((item, index) => (
        <span
          key={index}
          className="tech-badge"
          style={
            {
              insetInlineStart: item.left,
              top: item.top,
              width: `${item.size}px`,
              height: `${item.size}px`,
              animationDelay: `-${item.delay}s`,
              animationDuration: `${item.duration}s`,
              '--tone': item.color,
              '--drift': `${item.drift}px`,
            } as React.CSSProperties
          }
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d={paths[item.icon]} />
          </svg>
        </span>
      ))}
    </div>
  );
}

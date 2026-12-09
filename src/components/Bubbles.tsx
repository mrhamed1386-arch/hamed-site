// آیکون‌های مربوط به کار سایت، روی یک قوس چیده شده‌اند؛
// هر کدام از یک زاویهٔ متفاوت وارد می‌شوند، آرام شنا می‌کنند و بیرون می‌روند.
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
  from: [number, number];
  to: [number, number];
  rot: [number, number];
}[] = [
  { icon: 'laptop', color: '#7d9fc4', left: '4%', top: '13%', size: 41, delay: 0, duration: 17, from: [-46, 34], to: [64, -38], rot: [-14, 10] },
  { icon: 'wifi', color: '#6fa9a1', left: '15%', top: '9%', size: 29, delay: 3.6, duration: 14.5, from: [30, -40], to: [-52, 30], rot: [12, -9] },
  { icon: 'code', color: '#9a90c0', left: '26%', top: '14%', size: 34, delay: 1.8, duration: 19, from: [-38, -34], to: [46, 44], rot: [-10, 14] },
  { icon: 'cursor', color: '#c6a274', left: '38%', top: '8%', size: 25, delay: 6.2, duration: 15.5, from: [44, 22], to: [-30, -46], rot: [16, -8] },
  { icon: 'cart', color: '#bd8a96', left: '49%', top: '15%', size: 31, delay: 2.7, duration: 17.5, from: [-30, 46], to: [52, -30], rot: [-12, 12] },
  { icon: 'cloud', color: '#74a7b5', left: '60%', top: '9%', size: 28, delay: 5.1, duration: 16, from: [38, -36], to: [-44, 34], rot: [14, -11] },
  { icon: 'gamepad', color: '#8f9bc7', left: '71%', top: '14%', size: 36, delay: 1.1, duration: 20, from: [-42, -30], to: [40, 48], rot: [-8, 13] },
  { icon: 'phone', color: '#7fa8a3', left: '82%', top: '8%', size: 29, delay: 4.4, duration: 15.5, from: [28, 34], to: [-38, -32], rot: [11, -13] },
  { icon: 'code', color: '#a58fae', left: '92%', top: '13%', size: 32, delay: 0.7, duration: 18.5, from: [-36, 40], to: [30, -36], rot: [-15, 9] },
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
              '--s': `${item.size}px`,
              '--tone': item.color,
              '--dur': `${item.duration}s`,
              '--delay': `-${item.delay}s`,
              '--fx': `${item.from[0]}px`,
              '--fy': `${item.from[1]}px`,
              '--tx': `${item.to[0]}px`,
              '--ty': `${item.to[1]}px`,
              '--r0': `${item.rot[0]}deg`,
              '--r1': `${item.rot[1]}deg`,
            } as React.CSSProperties
          }
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d={paths[item.icon]} />
          </svg>
        </span>
      ))}
    </div>
  );
}

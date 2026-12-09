// هر حباب یک «کجی» دارد؛ با آن، مسیرش از بالا به پایینِ صاف خارج می‌شود.
const bubbles = [
  { left: '3%', size: 18, delay: 0, duration: 13, drift: 120 },
  { left: '8%', size: 9, delay: 1.2, duration: 11, drift: -90 },
  { left: '13%', size: 24, delay: 2.6, duration: 15, drift: 150 },
  { left: '18%', size: 12, delay: 0.6, duration: 12, drift: -140 },
  { left: '23%', size: 7, delay: 3.4, duration: 10, drift: 80 },
  { left: '27%', size: 20, delay: 4.2, duration: 14, drift: -170 },
  { left: '32%', size: 11, delay: 1.8, duration: 13, drift: 110 },
  { left: '37%', size: 16, delay: 0.2, duration: 12, drift: -60 },
  { left: '42%', size: 8, delay: 2.2, duration: 10, drift: 170 },
  { left: '46%', size: 26, delay: 3.8, duration: 16, drift: -120 },
  { left: '51%', size: 13, delay: 1, duration: 12, drift: 95 },
  { left: '55%', size: 19, delay: 4.6, duration: 14, drift: -150 },
  { left: '60%', size: 9, delay: 2.9, duration: 11, drift: 130 },
  { left: '64%', size: 22, delay: 0.8, duration: 15, drift: -75 },
  { left: '69%', size: 10, delay: 3.2, duration: 12, drift: 160 },
  { left: '73%', size: 15, delay: 1.6, duration: 13, drift: -130 },
  { left: '77%', size: 7, delay: 4.4, duration: 10, drift: 70 },
  { left: '81%', size: 21, delay: 0.4, duration: 15, drift: -165 },
  { left: '85%', size: 12, delay: 2.4, duration: 11, drift: 105 },
  { left: '89%', size: 17, delay: 3.6, duration: 14, drift: -110 },
  { left: '93%', size: 9, delay: 1.4, duration: 12, drift: 145 },
  { left: '96%', size: 23, delay: 4.9, duration: 16, drift: -100 },
  { left: '6%', size: 14, delay: 5.2, duration: 14, drift: -55 },
  { left: '35%', size: 10, delay: 5.6, duration: 11, drift: 125 },
  { left: '58%', size: 18, delay: 5.4, duration: 13, drift: -145 },
  { left: '87%', size: 11, delay: 5.8, duration: 12, drift: 85 },
];

export function Bubbles() {
  return (
    <div className="bubbles" aria-hidden="true">
      {bubbles.map((bubble, index) => (
        <span
          key={index}
          style={
            {
              insetInlineStart: bubble.left,
              width: `${bubble.size}px`,
              height: `${bubble.size}px`,
              animationDelay: `-${bubble.delay}s`,
              animationDuration: `${bubble.duration}s`,
              '--drift': `${bubble.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

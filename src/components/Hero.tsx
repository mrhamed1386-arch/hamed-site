import { useState, useRef } from 'react';
import { caseStudies, site } from '../content';
import { Check } from './Icons';
import { OrderCount } from './OrderCount';
import { CountUp } from './CountUp';

export function Hero() {
  const demos = caseStudies.slice(0, 3);
  const [slide, setSlide] = useState(0);
  const startX = useRef<number | null>(null);
  const go = (delta: number) =>
    setSlide((v) => (v + delta + demos.length) % demos.length);
  const onDown = (e: React.PointerEvent) => {
    startX.current = e.clientX;
  };
  const onUp = (e: React.PointerEvent) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    startX.current = null;
  };

  return (
    <section className="hero" id="hero">
      <div className="shell hero-inner">
        <h1>
          ایده‌ات را بگو؛ <span className="grad-text">سایت یا اپلیکیشن یا رباتش</span> را
          می‌سازم
        </h1>

        <p className="hero-lead">
          از یک صفحهٔ معرفی ساده تا اپلیکیشن با پنل مدیریت و ربات تلگرام. همهٔ مراحل را خودم انجام
          می‌دهم و تا پایان پروژه همراهتان هستم؛ بدون واسطه و بدون تغییر مجری در میانهٔ کار.
        </p>

        <div className="hero-actions">
          <a href="/order" className="btn btn-primary">
            ثبت سفارش
          </a>
          <a href="/work" className="btn btn-secondary">
            مشاهدهٔ نمونه‌کارها
          </a>
        </div>

        <ul className="trust">
          <li>
            <Check />
            پاسخ اولیه {site.responseTime}
          </li>
          <li>
            <Check />
            هر هفته یک نسخه برای بررسی
          </li>
          <li>
            <Check />
            شش ماه پشتیبانی (قابل تمدید)
          </li>
        </ul>

        <OrderCount />

        <ul className="hero-stats">
          <li>
            <b>
              <CountUp to={site.supportDays} />
            </b>
            <span>روز پشتیبانی</span>
          </li>
          <li>
            <b>
              <CountUp to={2} />
            </b>
            <span>ساعت تا اولین پاسخ</span>
          </li>
          <li>
            <b>
              <CountUp to={100} suffix="٪" />
            </b>
            <span>مالکیت کد و حساب</span>
          </li>
        </ul>

        <div className="mockup" dir="ltr" role="region" aria-roledescription="carousel" aria-label="نمونه‌کارهای زنده">
          <div className="mockup-bar">
            <span />
            <span />
            <span />
          </div>
          <div
            className="mockup-viewport"
            onPointerDown={onDown}
            onPointerUp={onUp}
            onPointerCancel={() => (startX.current = null)}
            onPointerLeave={() => (startX.current = null)}
          >
            <div className="mockup-track" dir="ltr" style={{ transform: `translateX(-${slide * 100}%)` }}>
              {demos.map((d, idx) => (
                <figure className="mockup-slide" key={d.title}>
                  <picture>
                    <source srcSet={d.image} type="image/avif" />
                    <source srcSet={d.image.replace(/\.avif$/, '.webp')} type="image/webp" />
                    <img
                      src={d.image.replace(/\.avif$/, '.webp')}
                      alt={d.title}
                      width={800}
                      height={500}
                      /* فقط تصویر اول فوری بارگذاری می‌شود؛ دو تای دیگر بعداً می‌آیند. */
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      {...{ fetchpriority: idx === 0 ? 'high' : 'low' }}
                      decoding="async"
                      draggable={false}
                    />
                  </picture>
                  <figcaption>
                    <span className="mockup-slide-title">{d.title}</span>
                    <span className="mockup-slide-kind">{d.kind}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <button
              type="button"
              className="mockup-nav mockup-nav-prev"
              onClick={() => go(-1)}
              aria-label="نمونهٔ قبلی"
            >
              ‹
            </button>
            <button
              type="button"
              className="mockup-nav mockup-nav-next"
              onClick={() => go(1)}
              aria-label="نمونهٔ بعدی"
            >
              ›
            </button>
          </div>
          <div className="mockup-dots" role="tablist" aria-label="انتخاب نمونه">
            {demos.map((d, idx) => (
              <button
                key={d.title}
                type="button"
                role="tab"
                aria-selected={idx === slide}
                aria-label={d.title}
                className={idx === slide ? 'is-active' : ''}
                onClick={() => setSlide(idx)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

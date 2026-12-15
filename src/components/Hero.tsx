import { caseBySlug, site } from '../content';
import { CountUp } from './CountUp';
import { OrderCount } from './OrderCount';
import { ServiceGlyph, TelegramIcon } from './Icons';

type Demo = {
  title: string;
  image: string;
};

// فقط پروژه‌های نمایشی؛ در Hero هیچ نمونه‌ای به‌عنوان کار مشتری معرفی نمی‌شود.
function demoFor(slug: string, fallbackTitle: string): Demo {
  const item = caseBySlug(slug);
  return {
    title: item?.title ?? fallbackTitle,
    image: item?.image ?? `/images/demo-${slug}.avif`,
  };
}

function DemoPicture({ demo, eager = false }: { demo: Demo; eager?: boolean }) {
  const webp = demo.image.replace(/\.avif$/, '.webp');
  return (
    <picture>
      <source srcSet={demo.image} type="image/avif" />
      <source srcSet={webp} type="image/webp" />
      <img
        src={webp}
        alt={`پیش‌نمایش ${demo.title}؛ پروژهٔ نمایشی`}
        width={800}
        height={500}
        loading={eager ? 'eager' : 'lazy'}
        {...{ fetchpriority: eager ? 'high' : 'low' }}
        decoding="async"
        draggable={false}
      />
    </picture>
  );
}

export function Hero() {
  const shopDemo = demoFor('shop', 'فروشگاه اینترنتی نمایشی');
  const appDemo = demoFor('app', 'اپلیکیشن نمایشی');
  const botDemo = demoFor('bot', 'ربات تلگرام نمایشی');

  return (
    <section className="hero" id="hero">
      <div className="shell">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-eyebrow">
              <span>طراحی</span>
              <span className="hero-eyebrow-dot" aria-hidden="true" />
              <span>توسعه</span>
              <span className="hero-eyebrow-dot" aria-hidden="true" />
              <span>پشتیبانی</span>
              <span className="hero-eyebrow-icon" aria-hidden="true">
                <RocketIcon />
              </span>
            </div>

            <h1 className="hero-title">
              <span className="hero-title-line">ایده‌های دیجیتال شما را</span>{' '}
              <span className="hero-title-line">
                به <span className="grad-text">محصولی کاربردی</span>
              </span>{' '}
              <span className="hero-title-line">تبدیل می‌کنم.</span>
            </h1>

            <p className="hero-lead">
              از طراحی وب‌سایت و فروشگاه اینترنتی تا توسعه اپلیکیشن و ربات تلگرام؛ راهکارهایی متناسب با
              نیاز کسب‌وکار شما، از ایده تا اجرا.
            </p>

            <div className="hero-actions">
              <a href="/work" className="btn btn-primary">
                <EyeIcon />
                <span>مشاهده نمونه‌کارها</span>
              </a>
              <a href="/order" className="btn btn-secondary">
                <ClipboardIcon />
                <span>ثبت سفارش</span>
              </a>
            </div>

            <p className="hero-intro">
              <span className="hero-intro-icon" aria-hidden="true">
                <UserIcon />
              </span>
              <span>
                من حامد احمدی هستم؛ توسعه‌دهنده مستقل محصولات دیجیتال. با ترکیب برنامه‌نویسی، طراحی و
                ابزارهای نوین، ایده‌ها را به راهکارهای کاربردی تبدیل می‌کنم.
              </span>
            </p>

            <OrderCount />
          </div>

          <div className="hero-visual">
            <figure
              className="hero-stage"
              aria-label="پیش‌نمایش پروژه‌های نمایشی در لپ‌تاپ، موبایل و ربات تلگرام"
            >
              <svg className="hero-arcs" viewBox="0 0 560 520" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="heroArcA" x1="0" y1="0" x2="560" y2="0" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#54d6ff" stopOpacity="0" />
                    <stop offset="0.35" stopColor="#65c8ff" stopOpacity="0.7" />
                    <stop offset="0.72" stopColor="#8b7bff" stopOpacity="0.65" />
                    <stop offset="1" stopColor="#8b7bff" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="heroArcB" x1="40" y1="0" x2="530" y2="0" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#8b7bff" stopOpacity="0" />
                    <stop offset="0.4" stopColor="#6aa8ff" stopOpacity="0.55" />
                    <stop offset="1" stopColor="#5bd8ff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M-8 408C128 486 420 476 576 302"
                  stroke="url(#heroArcA)"
                  strokeWidth="1.4"
                />
                <path
                  d="M34 152C148 32 400 16 550 128"
                  stroke="url(#heroArcB)"
                  strokeWidth="1.2"
                />
                <path
                  d="M16 338C158 428 430 426 552 326"
                  stroke="url(#heroArcA)"
                  strokeWidth="1"
                  opacity="0.7"
                />
              </svg>

              <span className="hero-floor" aria-hidden="true" />

              <span className="hero-chip hero-chip--globe" aria-hidden="true">
                <ServiceGlyph name="globe" size={26} />
              </span>
              <span className="hero-chip hero-chip--code" aria-hidden="true">
                <CodeIcon />
              </span>
              <span className="hero-chip hero-chip--telegram" aria-hidden="true">
                <TelegramIcon size={26} />
              </span>
              <span className="hero-chip hero-chip--cart" aria-hidden="true">
                <ServiceGlyph name="cart" size={24} />
              </span>

              <div className="hero-laptop">
                <div className="hero-laptop-screen">
                  <div className="hero-browser">
                    <span className="hero-browser-dots" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="hero-browser-url" dir="ltr">
                      demo/shop
                    </span>
                    <span className="hero-demo-tag">پروژهٔ نمایشی</span>
                  </div>
                  <div className="hero-laptop-shot">
                    <DemoPicture demo={shopDemo} eager />
                  </div>
                </div>
                <div className="hero-laptop-base" aria-hidden="true">
                  <span />
                </div>
              </div>

              <div className="hero-bot">
                <div className="hero-bot-head">
                  <span className="hero-bot-avatar" aria-hidden="true">
                    <TelegramIcon size={16} />
                  </span>
                  <span className="hero-bot-title">
                    <b>ربات تلگرام</b>
                    <small>پروژهٔ نمایشی</small>
                  </span>
                  <span className="hero-bot-dot" aria-hidden="true" />
                </div>
                <div className="hero-bot-shot">
                  <DemoPicture demo={botDemo} />
                </div>
              </div>

              <div className="hero-phone">
                <div className="hero-phone-frame">
                  <span className="hero-phone-notch" aria-hidden="true" />
                  <div className="hero-phone-shot">
                    <DemoPicture demo={appDemo} />
                  </div>
                  <span className="hero-phone-tag">پروژهٔ نمایشی</span>
                </div>
              </div>
            </figure>
          </div>
        </div>

        <ul className="hero-stats" aria-label="آمار و تعهدات">
          <li>
            <span className="hero-stat-icon" aria-hidden="true">
              <HeadsetIcon />
            </span>
            <span className="hero-stat-text">
              <b>
                <CountUp to={site.supportDays} />
              </b>
              <span>روز پشتیبانی</span>
            </span>
          </li>
          <li>
            <span className="hero-stat-icon" aria-hidden="true">
              <ClockIcon />
            </span>
            <span className="hero-stat-text">
              <b>
                کمتر از <CountUp to={2} />
              </b>
              <span>ساعت تا اولین پاسخ</span>
            </span>
          </li>
          <li>
            <span className="hero-stat-icon" aria-hidden="true">
              <CodeIcon />
            </span>
            <span className="hero-stat-text">
              <b>
                <CountUp to={100} suffix="٪" />
              </b>
              <span>مالکیت کد و حساب</span>
            </span>
          </li>
        </ul>
      </div>
    </section>
  );
}

const iconProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

function EyeIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" {...iconProps}>
      <path d="M2.6 12s3.4-6 9.4-6 9.4 6 9.4 6-3.4 6-9.4 6-9.4-6-9.4-6Z" />
      <circle cx="12" cy="12" r="2.7" />
    </svg>
  );
}

function ClipboardIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" {...iconProps}>
      <rect x="5.5" y="4.5" width="13" height="16" rx="2.6" />
      <path d="M9.5 4.5V4a1.7 1.7 0 0 1 1.7-1.7h1.6A1.7 1.7 0 0 1 14.5 4v.5" />
      <path d="M9 10h6M9 13.5h6M9 17h3.5" />
    </svg>
  );
}

function RocketIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" {...iconProps}>
      <path d="M12.8 3.2c2.6.4 4.8 2.6 5.2 5.2-1.5 2.9-3.7 5.1-6.6 6.6l-2.3-1.2-1.7-1.7-1.2-2.3c1.5-2.9 3.7-5.1 6.6-6.6Z" />
      <circle cx="14.4" cy="8.6" r="1.4" />
      <path d="M7.6 11.8 5 12.4l1.9 1.9M12.2 16.4 11.6 19l-1.9-1.9M6 18l2-2" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...iconProps} strokeWidth={1.8}>
      <circle cx="12" cy="8" r="3.4" />
      <path d="M4.8 20c.7-3.4 3.5-5.4 7.2-5.4s6.5 2 7.2 5.4" />
    </svg>
  );
}

function HeadsetIcon() {
  return (
    <svg viewBox="0 0 24 24" {...iconProps} strokeWidth={1.6}>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="13" width="3.6" height="6" rx="1.6" />
      <rect x="17.4" y="13" width="3.6" height="6" rx="1.6" />
      <path d="M19.2 19a3 3 0 0 1-3 2H13.5" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" {...iconProps} strokeWidth={1.6}>
      <circle cx="12" cy="12" r="8.3" />
      <path d="M12 7.6V12l3 1.9" />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg viewBox="0 0 24 24" {...iconProps} strokeWidth={1.8}>
      <path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.4 6.6l-2.8 10.8" />
    </svg>
  );
}

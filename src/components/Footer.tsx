import { nav, site } from '../content';
import { MailIcon, TelegramIcon, WhatsAppIcon } from './Icons';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-cards">
          <div className="footer-card footer-card--brand">
            <a href="/" className="footer-brand" aria-label={site.brand}>
              <span className="logo-mark" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4AE3B5" strokeWidth="1.6">
                  <rect x="3" y="5" width="18" height="14" rx="3" />
                  <path d="M3 10h18" />
                </svg>
              </span>
              <span>
                <span className="logo-name">{site.brand}</span>
                <span className="logo-sub">{site.tagline}</span>
              </span>
            </a>
            <p className="footer-note">ربات تلگرام، اسکریپت پایتون و سایت ساده؛ ساخت، تحویل و پشتیبانی.</p>
          </div>

          <nav className="footer-card footer-card--nav" aria-label="لینک‌های فوتر">
            <p className="footer-card-title">دسترسی سریع</p>
            <div className="footer-nav">
              {nav.map((item) => (
                <a key={item.href} href={item.href}>
                  {item.label}
                </a>
              ))}
            </div>
          </nav>

          <div className="footer-card footer-card--contact">
            <p className="footer-card-title">راه ارتباط</p>
            <div className="footer-contact">
              <a
                className="footer-box"
                href={site.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="تلگرام"
              >
                <TelegramIcon size={18} />
                <span>تلگرام</span>
              </a>
              <a
                className="footer-box"
                href={site.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="واتساپ"
              >
                <WhatsAppIcon size={18} />
                <span>واتساپ</span>
              </a>
              <a className="footer-box" href={site.emailUrl} aria-label="ایمیل">
                <MailIcon size={18} />
                <span>ایمیل</span>
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© ۱۴۰۵ {site.brand}</span>
          <span aria-hidden="true">·</span>
          <span>قیمت‌ها به تومان؛ مبلغ نهایی در پیشنهاد مکتوب مشخص می‌شود.</span>
        </div>
      </div>
    </footer>
  );
}

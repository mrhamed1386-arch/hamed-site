import { nav, site } from '../content';
import { MailIcon, TelegramIcon, WhatsAppIcon } from './Icons';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-cards">
          <div className="footer-card footer-card--brand">
            <a href="/" className="footer-brand" aria-label={site.brand}>
              <img className="logo-mark" src="/logo-ha.svg" alt="" width={32} height={32} />
              <span>
                <span className="logo-name">{site.brand}</span>
                <span className="logo-sub">{site.tagline}</span>
              </span>
            </a>
            <p className="footer-note">طراحی، ساخت و پشتیبانی سایت، اپلیکیشن و ربات.</p>
          </div>

          <nav className="footer-card footer-card--nav" aria-label="لینک‌های فوتر">
            <p className="footer-card-title">دسترسی سریع</p>
            <div className="footer-nav">
              {nav.map((item) => (
                <a key={item.href} href={item.href}>
                  {item.label}
                </a>
              ))}
              <a href="/#reviews">نظرها</a>
              <a href="/contact#refer">معرفی به دوست</a>
              <a href="/faq">سؤال‌ها</a>
              <a href="/order">ثبت سفارش</a>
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

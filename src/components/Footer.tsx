import { nav, site } from '../content';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div>
            <div className="logo" style={{ marginBottom: 10 }}>
              <span className="logo-mark" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4AE3B5" strokeWidth="1.6">
                  <rect x="3" y="5" width="18" height="14" rx="3" />
                  <path d="M3 10h18" />
                </svg>
              </span>
              <span className="logo-name">{site.brand}</span>
            </div>
            <p className="secondary" style={{ fontSize: 14, maxWidth: '38ch' }}>
              سایت، اپلیکیشن و ربات — ساخته‌شده توسط یک نفر که تا آخر پروژه جواب می‌دهد.
            </p>
          </div>

          <div>
            <h4>لینک‌ها</h4>
            <div className="footer-links">
              {nav.map((item) => (
                <a key={item.href} href={item.href}>
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4>ارتباط با ما</h4>
            <div className="footer-links">
              <a href={`https://t.me/${site.telegramUsername}`} target="_blank" rel="noreferrer">
                تلگرام: @{site.telegramUsername}
              </a>
              <a href={site.whatsappUrl} target="_blank" rel="noreferrer">
                واتساپ: <bdi dir="ltr">{site.whatsappDisplay}</bdi>
              </a>
              <a href={site.whatsappUsernameUrl} target="_blank" rel="noreferrer">
                آیدی واتساپ: <bdi dir="ltr">@{site.whatsappUsername}</bdi>
              </a>
              <a href={`mailto:${site.email}`}>{site.email}</a>
              <a href="#contact">همه راه‌های تماس</a>
            </div>
          </div>
        </div>

        <p className="footer-legal">
          © ۱۴۰۵ {site.brand}. قیمت‌ها به تومان و بر اساس محدوده است؛ مبلغ نهایی در پیشنهاد مکتوب
          مشخص می‌شود.
        </p>
      </div>
    </footer>
  );
}

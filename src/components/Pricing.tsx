import { tiers } from '../content';
import { Check } from './Icons';

export function Pricing() {
  return (
    <section className="section" id="pricing">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">قیمت</p>
          <h2 className="section-title">سه مسیر، یک نتیجه: چیزی که کار می‌کند</h2>
          <p className="section-lead">
            قیمت‌ها نقطه شروع‌اند؛ عدد نهایی بعد از گفت‌وگوی ۳۰ دقیقه‌ای و پیشنهاد مکتوب مشخص
            می‌شود.
          </p>
        </div>

        <div className="tiers">
          {tiers.map((t) => (
            <div
              className={`price-card reveal${t.featured ? ' is-featured' : ''}`}
              data-tone={t.tone}
              key={t.name}
            >
              <span className="laser" aria-hidden="true" />

              <div className="price-top">
                <span className="price-name">{t.name}</span>
                {t.featured && <span className="badge">پیشنهاد ما</span>}
              </div>

              <div>
                <div className="price-value">{t.price}</div>
                <div className="price-note">{t.priceNote}</div>
              </div>

              <p className="price-best">{t.bestFor}</p>

              <ul className="price-rows">
                {t.rows.map((r) => (
                  <li key={r.label} className={r.included ? '' : 'off'}>
                    <span>{r.label}</span>
                    <span className="val">
                      {r.included && <Check size={14} className="inline align-middle" />} {r.value}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="price-meta">
                <span>تحویل: {t.delivery}</span>
                <span>پشتیبانی: {t.support}</span>
              </div>

              <a
                href="#order"
                className={`btn ${t.featured ? 'btn-primary' : 'btn-secondary'} btn-block`}
              >
                ثبت سفارش {t.name}
              </a>
            </div>
          ))}
        </div>

        <p className="price-footnote reveal">
          همه پکیج‌ها شامل آموزش استفاده و تحویل کد به نام شما هستند. هزینه دامنه، سرور و درگاه
          پرداخت جدا و به نام خودتان است.
        </p>
      </div>
    </section>
  );
}

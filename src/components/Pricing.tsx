import { tiers } from '../content';
import { Check } from './Icons';

export function Pricing() {
  return (
    <section className="section" id="pricing">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">قیمت</p>
          <h2 className="section-title">سه مسیر، یک نتیجه: ابزاری که کار می‌کند</h2>
          <p className="section-lead">
            قیمت‌های ذکرشده نقطهٔ شروع هستند؛ مبلغ نهایی پس از گفت‌وگوی سی دقیقه‌ای و ارائهٔ پیشنهاد
            مکتوب مشخص می‌شود. زمان انجام طراحی رابط کاربری و خدمات پشتیبانی هم پس از بررسی نیازها در
            پیشنهاد مکتوب نوشته می‌شود.
          </p>
        </div>

        <div className="tiers">
          {tiers.map((t) => (
            <div className={`price-wrap reveal${t.featured ? ' is-featured' : ''}`} key={t.name}>
              {/* نور لیزر پشت کارت است تا بتواند بدون ماسک و سبک بچرخد. */}
              <span className="laser" aria-hidden="true" />

              <div
                className={`price-card${t.featured ? ' is-featured' : ''}`}
                data-tone={t.tone}
              >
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
                href="/order"
                className={`btn ${t.featured ? 'btn-primary' : 'btn-secondary'} btn-block`}
              >
                ثبت سفارش {t.name}
              </a>
              </div>
            </div>
          ))}
        </div>

        <p className="price-footnote reveal">
          تمام بسته‌ها شامل آموزش استفاده و تحویل کد به نام شما هستند. هزینهٔ دامنه، سرور و درگاه
          پرداخت جداگانه و به نام شماست.
        </p>
      </div>
    </section>
  );
}

import { useState } from 'react';

const KINDS = [
  { key: 'site', label: 'سایت معرفی', base: 6 },
  { key: 'shop', label: 'فروشگاه اینترنتی', base: 15 },
  { key: 'app', label: 'اپلیکیشن موبایل', base: 22 },
  { key: 'bot', label: 'ربات تلگرام یا واتساپ', base: 8 },
];

const PAGES = [
  { key: 's', label: 'تا ۳ صفحه', add: 0 },
  { key: 'm', label: '۴ تا ۸ صفحه', add: 4 },
  { key: 'l', label: 'بیش از ۸ صفحه', add: 9 },
];

const EXTRAS = [
  { key: 'panel', label: 'پنل مدیریت سفارش‌ها', add: 6 },
  { key: 'pay', label: 'پرداخت آنلاین و درگاه', add: 4 },
  { key: 'users', label: 'ورود و حساب کاربری', add: 4 },
  { key: 'design', label: 'طراحی اختصاصی رابط', add: 5 },
];

export function Quote() {
  const [kind, setKind] = useState(KINDS[0].key);
  const [pages, setPages] = useState(PAGES[0].key);
  const [extras, setExtras] = useState<string[]>([]);

  const max = PAGES[PAGES.length - 1].add + EXTRAS.reduce((s, e) => s + e.add, 0) + 22;

  const total =
    (KINDS.find((k) => k.key === kind)?.base ?? 0) +
    (PAGES.find((p) => p.key === pages)?.add ?? 0) +
    EXTRAS.filter((e) => extras.includes(e.key)).reduce((s, e) => s + e.add, 0);

  const low = total;
  const high = Math.round(total * 1.4);

  const toggle = (key: string) =>
    setExtras((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  return (
    <section className="section quote-section" id="quote">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">ماشین‌حساب قیمت</p>
          <h2 className="section-title">پیش از تماس، حدود قیمت را مشاهده کنید</h2>
          <p className="section-lead">
            سه انتخاب انجام دهید و بازهٔ تقریبی را ببینید. این مبلغ بر اساس پروژه‌های قبلی برآورد شده است
            و قیمت نهایی نیست؛ مبلغ دقیق پس از گفت‌وگوی سی دقیقه‌ای در پیشنهاد مکتوب ذکر می‌شود.
          </p>
        </div>

        <div className="quote-wrap reveal">
          <div className="quote-form">
            <div className="quote-field">
              <span className="quote-label">۱. چه چیزی مورد نیاز است؟</span>
              <div className="quote-options" role="group" aria-label="نوع پروژه">
                {KINDS.map((k) => (
                  <button
                    key={k.key}
                    type="button"
                    className={`quote-opt${kind === k.key ? ' is-on' : ''}`}
                    aria-pressed={kind === k.key}
                    onClick={() => setKind(k.key)}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="quote-field">
              <span className="quote-label">۲. چند صفحه؟</span>
              <div className="quote-options" role="group" aria-label="تعداد صفحه">
                {PAGES.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    className={`quote-opt${pages === p.key ? ' is-on' : ''}`}
                    aria-pressed={pages === p.key}
                    onClick={() => setPages(p.key)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="quote-field">
              <span className="quote-label">۳. چه قابلیت‌هایی لازم است؟ (چند مورد نیز امکان‌پذیر است)</span>
              <div className="quote-options" role="group" aria-label="قابلیت‌های اضافه">
                {EXTRAS.map((e) => (
                  <button
                    key={e.key}
                    type="button"
                    className={`quote-opt${extras.includes(e.key) ? ' is-on' : ''}`}
                    aria-pressed={extras.includes(e.key)}
                    onClick={() => toggle(e.key)}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <aside className="quote-result" aria-live="polite">
            <span className="quote-result-label">برآورد تقریبی</span>
            <p className="quote-range">
              {low.toLocaleString('fa-IR')} تا {high.toLocaleString('fa-IR')}
              <small> میلیون تومان</small>
            </p>

            <div className="quote-bar" aria-hidden="true">
              <span style={{ width: `${Math.min(100, Math.round((total / max) * 100))}%` }} />
            </div>

            <ul className="quote-list">
              <li>زمان تحویل تقریبی: {kind === 'app' ? '۶ تا ۱۰ هفته' : kind === 'shop' ? '۴ تا ۶ هفته' : '۲ تا ۴ هفته'}</li>
              <li>شامل آموزش استفاده و شش ماه پشتیبانی</li>
              <li>دامنه، سرور و درگاه به نام شما</li>
            </ul>

            <a href="#order" className="btn btn-primary btn-block">
              ثبت سفارش با این برآورد
            </a>
            <p className="quote-note">
              بازهٔ قیمت بسته به پیچیدگی کار تغییر می‌کند. پیش از تأیید پیشنهاد مکتوب، هیچ هزینه‌ای آغاز
              نمی‌شود.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

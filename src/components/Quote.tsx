import { useState } from 'react';

type Extra = { key: string; label: string; add: number };
type Kind = {
  key: string;
  label: string;
  // قیمت پایه به میلیون تومان؛ با ستون «شروع از» در بخش قیمت یکی است.
  base: number;
  delivery: string;
  // تعداد صفحه فقط در سایت و فروشگاه معنا دارد.
  hasPages: boolean;
  // چیزهایی که در قیمت پایه آمده‌اند و دوباره حساب نمی‌شوند.
  includes: string;
  extras: Extra[];
};

const PAGES = [
  { key: 's', label: 'تا ۵ صفحه', add: 0 },
  { key: 'm', label: '۶ تا ۱۰ صفحه', add: 3 },
  { key: 'l', label: 'بیش از ۱۰ صفحه', add: 6 },
];

const KINDS: Kind[] = [
  {
    key: 'site',
    label: 'سایت معرفی',
    base: 6,
    delivery: '۲ تا ۴ هفته',
    hasPages: true,
    includes: 'تا ۵ صفحه، فرم تماس و سئوی پایه',
    extras: [
      { key: 'panel', label: 'پنل مدیریت محتوا', add: 5 },
      { key: 'users', label: 'ورود و حساب کاربری', add: 4 },
      { key: 'design', label: 'طراحی اختصاصی رابط', add: 4 },
    ],
  },
  {
    key: 'shop',
    label: 'فروشگاه اینترنتی',
    base: 15,
    delivery: '۴ تا ۶ هفته',
    hasPages: true,
    // پرداخت آنلاین و پنل سفارش‌ها در قیمت پایه هست.
    includes: 'تا ۱۰ صفحه، پرداخت آنلاین و پنل سفارش‌ها',
    extras: [
      { key: 'users', label: 'حساب کاربری مشتری', add: 4 },
      { key: 'design', label: 'طراحی اختصاصی رابط', add: 4 },
    ],
  },
  {
    key: 'app',
    label: 'اپلیکیشن موبایل',
    base: 22,
    delivery: '۶ تا ۱۰ هفته',
    hasPages: false,
    includes: 'اندروید و iOS همراه با پنل مدیریت',
    extras: [
      { key: 'web', label: 'نسخهٔ وب', add: 6 },
      { key: 'design', label: 'طراحی اختصاصی رابط', add: 4 },
    ],
  },
  {
    key: 'bot',
    label: 'ربات تلگرام یا واتساپ',
    base: 8,
    delivery: '۲ تا ۴ هفته',
    hasPages: false,
    includes: 'پاسخ خودکار، ثبت سفارش در چت و گزارش روزانه',
    extras: [
      { key: 'panel', label: 'پنل مدیریت', add: 4 },
      { key: 'pay', label: 'اتصال درگاه پرداخت', add: 3 },
    ],
  },
];

export function Quote() {
  const [kindKey, setKindKey] = useState(KINDS[0].key);
  const [pagesKey, setPagesKey] = useState(PAGES[0].key);
  const [extras, setExtras] = useState<string[]>([]);

  const kind = KINDS.find((k) => k.key === kindKey) ?? KINDS[0];
  const pagesAdd = kind.hasPages ? (PAGES.find((p) => p.key === pagesKey)?.add ?? 0) : 0;
  const extrasAdd = kind.extras
    .filter((e) => extras.includes(e.key))
    .reduce((s, e) => s + e.add, 0);
  const total = kind.base + pagesAdd + extrasAdd;

  // بیشترین حالت ممکن برای همان نوع پروژه، تا نوار پیشرفت درست پر شود.
  const max =
    kind.base +
    (kind.hasPages ? PAGES[PAGES.length - 1].add : 0) +
    kind.extras.reduce((s, e) => s + e.add, 0);

  const low = total;
  const high = Math.round(total * 1.25);

  const chooseKind = (key: string) => {
    setKindKey(key);
    // قابلیت‌های هر نوع پروژه جدا هستند؛ انتخاب‌های قبلی پاک می‌شوند.
    setExtras([]);
  };

  const toggle = (key: string) =>
    setExtras((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const extrasNo = kind.hasPages ? 3 : 2;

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
                    className={`quote-opt${kind.key === k.key ? ' is-on' : ''}`}
                    aria-pressed={kind.key === k.key}
                    onClick={() => chooseKind(k.key)}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
            </div>

            {kind.hasPages && (
              <div className="quote-field">
                <span className="quote-label">۲. چند صفحه؟</span>
                <div className="quote-options" role="group" aria-label="تعداد صفحه">
                  {PAGES.map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      className={`quote-opt${pagesKey === p.key ? ' is-on' : ''}`}
                      aria-pressed={pagesKey === p.key}
                      onClick={() => setPagesKey(p.key)}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="quote-field">
              <span className="quote-label">
                {extrasNo}. چه قابلیت‌هایی لازم است؟ (چند مورد نیز امکان‌پذیر است)
              </span>
              <div className="quote-options" role="group" aria-label="قابلیت‌های اضافه">
                {kind.extras.map((e) => (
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
              <li>شامل: {kind.includes}</li>
              <li>زمان تحویل تقریبی: {kind.delivery}</li>
              <li>آموزش استفاده و شش ماه پشتیبانی</li>
              <li>دامنه، سرور و درگاه به نام شما</li>
            </ul>

            <a href="/order" className="btn btn-primary btn-block">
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

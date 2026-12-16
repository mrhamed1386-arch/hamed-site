import { useState } from 'react';

type Extra = { key: string; label: string; add: number };
type Kind = {
  key: string;
  label: string;
  // قیمت پایه به میلیون تومان؛ با ستون «شروع از» در بخش قیمت یکی است.
  // برای اپلیکیشن و ربات عدد ثابت نداریم؛ null یعنی برآورد پس از گفت‌وگو.
  base: number | null;
  delivery: string | null;
  // گزینه‌های صفحه؛ فقط برای سایت و فروشگاه معنا دارد.
  pages: { key: string; label: string; add: number }[];
  // چیزهایی که در قیمت پایه آمده‌اند و دوباره حساب نمی‌شوند.
  includes: string;
  extras: Extra[];
};

const SITE_PAGES = [
  { key: 's', label: 'تا ۵ صفحه', add: 0 },
  { key: 'm', label: '۶ تا ۱۰ صفحه', add: 3 },
  { key: 'l', label: 'بیش از ۱۰ صفحه', add: 6 },
];

// پایهٔ فروشگاه تا ۱۰ صفحه است، پس صفحه‌های بیشتر از آن حساب می‌شوند.
const SHOP_PAGES = [
  { key: 's', label: 'تا ۱۰ صفحه', add: 0 },
  { key: 'm', label: '۱۱ تا ۱۵ صفحه', add: 3 },
  { key: 'l', label: 'بیش از ۱۵ صفحه', add: 6 },
];

const KINDS: Kind[] = [
  {
    key: 'site',
    label: 'سایت معرفی',
    base: 10,
    delivery: 'حداقل ۴ هفته',
    pages: SITE_PAGES,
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
    pages: SHOP_PAGES,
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
    base: null,
    delivery: null,
    pages: [],
    includes: 'اندروید و iOS همراه با پنل مدیریت',
    extras: [],
  },
  {
    key: 'bot',
    label: 'ربات تلگرام یا واتساپ',
    base: null,
    delivery: null,
    pages: [],
    includes: 'پاسخ خودکار، ثبت سفارش در چت و گزارش روزانه',
    extras: [],
  },
];

export function Quote() {
  const [kindKey, setKindKey] = useState(KINDS[0].key);
  const [pagesKey, setPagesKey] = useState('s');
  const [extras, setExtras] = useState<string[]>([]);

  const kind = KINDS.find((k) => k.key === kindKey) ?? KINDS[0];
  const hasEstimate = kind.base !== null;
  const hasPages = kind.pages.length > 0;
  const pagesAdd = kind.pages.find((p) => p.key === pagesKey)?.add ?? 0;
  const extrasAdd = kind.extras
    .filter((e) => extras.includes(e.key))
    .reduce((s, e) => s + e.add, 0);
  const total = hasEstimate ? (kind.base as number) + pagesAdd + extrasAdd : 0;

  // بیشترین حالت ممکن برای همان نوع پروژه، تا نوار پیشرفت درست پر شود.
  const max =
    (kind.base ?? 0) +
    (hasPages ? kind.pages[kind.pages.length - 1].add : 0) +
    kind.extras.reduce((s, e) => s + e.add, 0);

  const low = total;
  const high = Math.round(total * 1.25);

  const chooseKind = (key: string) => {
    setKindKey(key);
    // گزینه‌های هر نوع پروژه جدا هستند؛ انتخاب‌های قبلی پاک می‌شوند.
    setExtras([]);
    setPagesKey('s');
  };

  const toggle = (key: string) =>
    setExtras((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const extrasNo = hasPages ? '۳' : '۲';

  return (
    <section className="section quote-section" id="quote">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">ماشین‌حساب قیمت</p>
          <h2 className="section-title">پیش از تماس، برآورد اولیه را ببینید</h2>
          <p className="section-lead">
            برای سایت معرفی و فروشگاه، بازهٔ تقریبی را ببینید. برای اپلیکیشن و ربات، ابتدا دربارهٔ ایده
            و نیازها گفت‌وگو می‌کنیم و پس از توافق دربارهٔ محدودهٔ پروژه، پیشنهاد مکتوب شامل هزینه و
            زمان‌بندی ارائه می‌شود. اعداد این بخش برآورد اولیه‌اند و قیمت نهایی بر اساس نیاز واقعی شما
            در پیشنهاد مکتوب مشخص می‌شود.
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

            {hasPages && (
              <div className="quote-field">
                <span className="quote-label">۲. چند صفحه؟</span>
                <div className="quote-options" role="group" aria-label="تعداد صفحه">
                  {kind.pages.map((p) => (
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

            {kind.extras.length > 0 && (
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
            )}

            {!hasEstimate && (
              <div className="quote-field">
                <span className="quote-label">هزینه و زمان چطور مشخص می‌شود؟</span>
                <p className="quote-note" style={{ fontSize: 13.5, lineHeight: 1.9 }}>
                  ابتدا دربارهٔ ایده و نیازهای شما گفت‌وگو می‌کنیم و امکانات و جزئیات فنی را بررسی
                  می‌کنیم. پس از توافق دربارهٔ محدودهٔ پروژه، پیشنهاد مکتوب شامل هزینه و زمان‌بندی
                  ارائه می‌شود. اجرا پس از تأیید پیشنهاد و توافق نهایی آغاز می‌شود.
                </p>
              </div>
            )}
          </div>

          <aside className="quote-result" aria-live="polite">
            {hasEstimate ? (
              <>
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
                  {kind.delivery && <li>زمان تحویل تقریبی: {kind.delivery}</li>}
                  <li>آموزش استفاده و شش ماه پشتیبانی رایگان</li>
                  <li>دامنه، سرور و درگاه به نام شما</li>
                </ul>

                <a href="/order" className="btn btn-primary btn-block">
                  ثبت سفارش با این برآورد
                </a>
                <p className="quote-note">
                  بازهٔ قیمت بسته به پیچیدگی کار تغییر می‌کند. قیمت نهایی بر اساس نیاز واقعی شما در
                  پیشنهاد مکتوب مشخص می‌شود و پیش از تأیید آن هیچ هزینه‌ای آغاز نمی‌شود.
                </p>
              </>
            ) : (
              <>
                <span className="quote-result-label">پیشنهاد پس از گفت‌وگو</span>
                <p
                  className="quote-note"
                  style={{ fontSize: 14, lineHeight: 1.95, color: 'var(--text-secondary)' }}
                >
                  ابتدا دربارهٔ ایده و نیازهای شما گفت‌وگو می‌کنیم و امکانات و جزئیات فنی را بررسی
                  می‌کنیم. پس از توافق دربارهٔ محدودهٔ پروژه، پیشنهاد مکتوب شامل هزینه و زمان‌بندی
                  ارائه می‌شود.
                </p>

                <ul className="quote-list">
                  <li>شروع اجرا پس از تأیید پیشنهاد و توافق نهایی</li>
                  <li>آموزش استفاده و شش ماه پشتیبانی رایگان پس از تحویل</li>
                  <li>حساب‌ها و سرویس‌های جانبی به نام شما</li>
                </ul>

                <a href="/order" className="btn btn-primary btn-block">
                  شروع گفت‌وگو
                </a>
                <p className="quote-note">پیش از تأیید پیشنهاد مکتوب، هیچ هزینه‌ای آغاز نمی‌شود.</p>
              </>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}

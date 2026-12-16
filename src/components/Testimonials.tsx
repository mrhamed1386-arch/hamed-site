import { useEffect, useRef, useState } from 'react';
import type { Review } from '../lib/reviews';

// نظرها پایین صفحه هستند؛ کد و پرس‌وجوی پایگاه‌داده فقط وقتی این بخش نزدیک شد
// بارگذاری می‌شود تا باز شدن اولیهٔ سایت سبک‌تر بماند.
const reviewsReady = Boolean(import.meta.env.VITE_CONVEX_URL);

const faNum = (n: number) => n.toLocaleString('fa-IR');

function toLatinDigits(value: string): string {
  return value
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function Stars({ value, size = 15 }: { value: number; size?: number }) {
  return (
    <span className="stars" aria-label={`${faNum(value)} از ۵`} style={{ fontSize: size }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= Math.round(value) ? 'star is-on' : 'star'} aria-hidden="true">
          ★
        </span>
      ))}
    </span>
  );
}

const EMPTY = { name: '', email: '', phone: '', text: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+]?[0-9]{10,14}$/;

export function Testimonials() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [hp, setHp] = useState('');
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<'saved' | 'duplicate' | 'failed' | 'off' | null>(null);
  const [serverError, setServerError] = useState('');
  // قفل ارسال همزمان؛ جلوی ثبت دوباره با دو کلیک سریع را می‌گیرد.
  const sendingRef = useRef(false);

  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!reviewsReady) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    const start = async () => {
      const { loadReviews } = await import('../lib/reviews');
      const rows = await loadReviews();
      if (cancelled) return;
      setReviews(rows);
      setLoading(false);
    };
    const el = sectionRef.current;
    if (!el || !('IntersectionObserver' in window)) {
      void start();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          io.disconnect();
          void start();
        }
      },
      { rootMargin: '400px' },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, []);

  const count = reviews.length;
  const average = count ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 0;
  const bars = [5, 4, 3, 2, 1].map((n) => ({
    n,
    value: count ? Math.round((reviews.filter((r) => r.rating === n).length / count) * 100) : 0,
  }));

  const set = (key: keyof typeof EMPTY, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
    setResult(null);
    setServerError('');
  };

  const send = async () => {
    if (sendingRef.current) return;
    setServerError('');
    setResult(null);
    const name = form.name.trim();
    const email = form.email.trim();
    const phoneRaw = form.phone.trim();
    const phone = toLatinDigits(phoneRaw).replace(/[^\d+]/g, '');
    const text = form.text.trim();

    const e: Record<string, string> = {};
    if (name.length < 2) e.name = 'نام و نام خانوادگی را وارد کنید.';
    if (email && !EMAIL_RE.test(email)) e.email = 'ایمیل معتبر نیست.';
    if (phoneRaw && !PHONE_RE.test(phone)) e.phone = 'شماره تماس معتبر نیست.';
    if (!rating) e.rating = 'یک امتیاز از ۱ تا ۵ انتخاب کنید.';
    if (text.length < 10) e.text = 'حداقل ۱۰ نویسه وارد کنید.';
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    sendingRef.current = true;
    setSending(true);
    try {
      const { submitReview } = await import('../lib/reviews');
      const { result: res, message } = await submitReview({
        name,
        email,
        phone: phoneRaw ? phone : '',
        rating,
        text,
        website: hp,
      });
      setResult(res);
      if (res === 'saved' || res === 'duplicate') {
        setForm(EMPTY);
        setRating(0);
        setOpen(false);
      } else if (res === 'failed') {
        setServerError(message || 'ثبت نشد. یک بار دیگر تلاش کنید.');
      }
    } catch {
      setResult('failed');
      setServerError('ثبت نشد. یک بار دیگر تلاش کنید.');
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  return (
    <section className="section reviews-section" id="reviews" ref={sectionRef}>
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">بازخورد مشتری‌ها</p>
          <h2 className="section-title">تجربهٔ همکاری خود را بنویسید و به بهبود ما کمک کنید</h2>
          <p className="section-lead">
            هر کاربر می‌تواند امتیاز و بازخورد ثبت کند. تنها نام، امتیاز و متن نظر در سایت نمایش
            داده می‌شود؛ ایمیل و شمارهٔ تماس اختیاری‌اند و اگر وارد کنید فقط مدیر سایت آن را در پنل
            مدیریت و پیام خصوصی تلگرام می‌بیند. نظر جدید پس از تأیید در سایت منتشر می‌شود.
          </p>
        </div>

        <div className="review-top reveal">
          <div className="review-summary">
            <div className="review-score">
              <b>{count ? average.toLocaleString('fa-IR', { maximumFractionDigits: 1 }) : '—'}</b>
              <Stars value={average} size={17} />
              <span className="review-count">
                {count ? `از ${faNum(count)} نظر` : 'هنوز نظری ثبت نشده'}
              </span>
            </div>
            <div className="review-bars">
              {bars.map((b) => (
                <div className="review-bar" key={b.n}>
                  <span className="bar-label">{faNum(b.n)}</span>
                  <span className="bar-track">
                    <i style={{ width: `${b.value}%` }} />
                  </span>
                  <span className="bar-value">{faNum(b.value)}٪</span>
                </div>
              ))}
            </div>
          </div>

          <div className="review-cta">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setOpen((v) => !v);
                setResult(null);
                setServerError('');
              }}
              aria-expanded={open}
              aria-controls="review-form"
            >
              {open ? 'بستن فرم' : 'ثبت بازخورد'}
            </button>
            {!reviewsReady && (
              <p className="review-privacy">ثبت نظر الان روی این نسخه فعال نیست.</p>
            )}
          </div>
        </div>

        {open && (
          <form
            className="form-card review-form"
            id="review-form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <div className="review-fields">
              <label className={`field${errors.name ? ' has-error' : ''}`} htmlFor="rv-name">
                <span>نام نمایشی</span>
                <input
                  id="rv-name"
                  className="input"
                  maxLength={40}
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  autoComplete="name"
                  placeholder="مثلاً سارا محمدی"
                />
                {errors.name && <span className="err">{errors.name}</span>}
              </label>

              <label className={`field${errors.email ? ' has-error' : ''}`} htmlFor="rv-email">
                <span>ایمیل (اختیاری)</span>
                <input
                  id="rv-email"
                  className="input"
                  dir="ltr"
                  inputMode="email"
                  maxLength={120}
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  autoComplete="email"
                  placeholder="name@example.com"
                />
                {errors.email && <span className="err">{errors.email}</span>}
              </label>

              <label className={`field${errors.phone ? ' has-error' : ''}`} htmlFor="rv-phone">
                <span>شماره تماس (اختیاری)</span>
                <input
                  id="rv-phone"
                  className="input"
                  dir="ltr"
                  inputMode="tel"
                  maxLength={20}
                  value={form.phone}
                  onChange={(e) => set('phone', e.target.value)}
                  autoComplete="tel"
                  placeholder="0912 345 6789"
                />
                {errors.phone && <span className="err">{errors.phone}</span>}
              </label>
            </div>

            <div className={`field${errors.rating ? ' has-error' : ''}`}>
              <span id="rv-rate-label">امتیاز شما</span>
              <div className="rate-row" role="group" aria-labelledby="rv-rate-label">
                {[5, 4, 3, 2, 1].map((n) => (
                  <button
                    type="button"
                    key={n}
                    className={`rate-btn${rating >= n ? ' is-on' : ''}`}
                    aria-pressed={rating === n}
                    aria-label={`${faNum(n)} ستاره`}
                    onClick={() => {
                      setRating(n);
                      setErrors((e) => ({ ...e, rating: '' }));
                      setResult(null);
                      setServerError('');
                    }}
                  >
                    ★
                  </button>
                ))}
                <span className="rate-note">
                  {rating ? `${faNum(rating)} از ۵` : 'یکی را انتخاب کنید'}
                </span>
              </div>
              {errors.rating && <span className="err">{errors.rating}</span>}
            </div>

            <label className={`field${errors.text ? ' has-error' : ''}`} htmlFor="rv-text">
              <span>نظر شما</span>
              <textarea
                id="rv-text"
                className="textarea"
                maxLength={600}
                value={form.text}
                onChange={(e) => set('text', e.target.value)}
                placeholder="چه چیزی مناسب بود؟ چه چیزی می‌توانست بهتر باشد؟"
              />
              <span className="counter">{faNum(form.text.trim().length)} / ۶۰۰</span>
              {errors.text && <span className="err">{errors.text}</span>}
            </label>

            <label
              aria-hidden="true"
              style={{ position: 'absolute', left: -9999, opacity: 0, height: 0, width: 0, overflow: 'hidden' }}
            >
              وب‌سایت
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={hp}
                onChange={(e) => setHp(e.target.value)}
              />
            </label>

            <div className="review-form-foot">
              <button type="submit" className="btn btn-primary" disabled={sending}>
                {sending ? 'در حال ثبت…' : 'ثبت نظر'}
              </button>
              <p className="review-privacy">
                نظر شما پس از تأیید مدیر در سایت نمایش داده می‌شود. ایمیل و شماره تماس اختیاری‌اند و
                محرمانه می‌مانند: در سایت عمومی نمایش داده نمی‌شوند و فقط مدیر سایت آن‌ها را برای
                پیگیری در پنل مدیریت و پیام خصوصی تلگرام می‌بیند.
              </p>
            </div>

            {result === 'failed' && (
              <p className="err" role="alert">
                {serverError || 'ثبت نشد. یک بار دیگر تلاش کنید.'}
              </p>
            )}
            {result === 'off' && (
              <p className="err" role="alert">
                ثبت نظر الان فعال نیست.
              </p>
            )}
          </form>
        )}

        {result === 'saved' && (
          <p className="review-ok" role="status">
            نظر شما ثبت شد؛ پس از تأیید مدیر همین‌جا نمایش داده می‌شود.
          </p>
        )}
        {result === 'duplicate' && (
          <p className="review-ok" role="status">
            همین نظر چند لحظه پیش ثبت شده بود.
          </p>
        )}

        {loading ? (
          <p className="review-privacy">در حال خواندن نظرها…</p>
        ) : reviews.length > 0 ? (
          <div className="review-list">
            {reviews.map((r, i) => (
              <article className="review-item" key={`${r.createdAt}-${i}`}>
                <div className="review-item-head">
                  <span className="review-avatar" aria-hidden="true">
                    {r.name.trim().charAt(0)}
                  </span>
                  <div>
                    <p className="review-name">{r.name}</p>
                    <span className="review-date">
                      {new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(
                        new Date(r.createdAt),
                      )}
                    </span>
                  </div>
                  <Stars value={r.rating} />
                </div>
                <p className="review-text">{r.text}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="review-empty">
            <p className="review-empty-title">هنوز بازخوردی ثبت نشده</p>
            <p className="review-empty-text">اولین نفر باشید؛ بازخورد شما با نام خودتان همین‌جا ثبت می‌شود.</p>
          </div>
        )}
      </div>
    </section>
  );
}

import { useEffect, useState, type ReactNode } from 'react';
import {
  budgetOptions,
  caseStudies,
  contactChannels,
  preferredTimes,
  projectTypes,
  readinessOptions,
  site,
  timelineOptions,
} from '../content';
import {
  buildMessage,
  clearDraft,
  emptyDraft,
  formatPhone,
  isPhoneChannel,
  keepPhoneChars,
  loadDraft,
  saveDraft,
  telegramUrl,
  validateStep,
  whatsappUrl,
  type Channel,
  type Draft,
  type Errors,
} from '../lib/order';
import { databaseReady, saveOrder, type SaveResult } from '../lib/orders';
import { Check } from './Icons';

// متن آمادهٔ جواب که بعد از ثبت سفارش به مشتری نشان داده می‌شود.
const CONFIRM_TEXT =
  'سفارش شما ثبت شد و به دست من رسید. در اولین فرصت آن را می‌بینم. اگر تأیید شد، از راه تماسی که انتخاب کرده‌اید با شما تماس گرفته می‌شود.';

function Option({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`option${active ? ' is-selected' : ''}`}
      aria-pressed={active}
      onClick={onClick}
    >
      <span>{children}</span>
      {active && <Check size={16} className="tick" />}
    </button>
  );
}

export function OrderForm() {
  const [draft, setDraft] = useState<Draft>(() => {
    const loaded = loadDraft();
    // اگر کاربر از صفحهٔ نمونه‌ها با «مشابه این را می‌خواهم» آمده، همان نمونه انتخاب شود.
    try {
      const like = new URLSearchParams(window.location.search).get('like');
      if (like && caseStudies.some((c) => c.short === like)) loaded.like = like;
    } catch {
      /* آدرس قابل خواندن نبود؛ مهم نیست */
    }
    return loaded;
  });
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<SaveResult | null>(null);
  const [hp, setHp] = useState('');

  useEffect(() => {
    if (!done) saveDraft(draft);
  }, [draft, done]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const goNext = () => {
    const e = validateStep(step, draft);
    setErrors(e);
    if (Object.keys(e).length === 0) setStep((s) => Math.min(3, s + 1));
  };

  const message = done ? buildMessage(draft) : '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied('متن سفارش کپی شد.');
    } catch {
      setCopied('کپی خودکار ممکن نشد؛ متن را از کادر بالا انتخاب و کپی کن.');
    }
  };

  const finish = async () => {
    const e = validateStep(3, draft);
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    if (databaseReady) {
      setSaving(true);
      setSaved(await saveOrder(draft, hp));
      setSaving(false);
    } else {
      setSaved('off');
    }
    clearDraft();
    setDone(true);
  };

  if (done) {
    const delivered = saved === 'saved' || saved === 'duplicate';
    return (
      <section className="section" id="order">
        <div className="shell">
          <div className="form-card success">
            <span className="check" aria-hidden="true">
              <Check size={26} />
            </span>
            <h2 className="section-title">
              {delivered ? 'سفارش تو ثبت شد' : 'ثبت خودکار انجام نشد'}
            </h2>
            <p className="secondary">
              {delivered
                ? 'لازم نیست دوباره پیامی بفرستی؛ درخواستت همین حالا به دست من رسید.'
                : 'به پایگاه‌داده وصل نشدم. با یکی از دکمه‌های زیر پیام را بفرست تا از دست نرود.'}
            </p>

            <div className="done-step">
              <p className="done-step-title">۱. پیش‌نوشته‌ای که برای من فرستاده شد</p>
              <pre className="msg" aria-label="متن سفارش ارسال‌شده">
                {message}
              </pre>
            </div>

            <div className="done-step">
              <p className="done-step-title">۲. جواب من</p>
              <p className="done-reply">{CONFIRM_TEXT}</p>
            </div>

            {delivered ? (
              <p className="muted" style={{ fontSize: 13 }}>
                جواب اولیه {site.responseTime} در ساعات کاری. اگر تأیید شد، از راه تماسی که
                انتخاب کردی با تو تماس می‌گیرم.
              </p>
            ) : (
              <div className="success-actions">
                <a
                  className="btn btn-primary"
                  href={telegramUrl(message)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ارسال در تلگرام
                </a>
                <a
                  className="btn btn-secondary"
                  href={whatsappUrl(message)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ارسال در واتساپ
                </a>
                <button type="button" className="btn btn-secondary" onClick={copy}>
                  کپی متن سفارش
                </button>
              </div>
            )}

            <p className="copy-note" role="status">
              {copied}
            </p>

            {saved === 'duplicate' && (
              <p className="muted" style={{ fontSize: 13 }}>
                همین درخواست چند لحظه پیش ثبت شده بود؛ دوباره ذخیره نشد.
              </p>
            )}

            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setDone(false);
                setDraft(emptyDraft);
                setStep(1);
                setCopied('');
                setSaved(null);
              }}
            >
              پر کردن یک درخواست دیگر
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section" id="order">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">ثبت سفارش</p>
          <h2 className="section-title">قدم اول: همین‌جا بنویس چه می‌خواهی</h2>
          <p className="section-lead">سه مرحله کوتاه، حدود یک دقیقه. جواب اولیه را در {site.responseTime} می‌دهم.</p>
        </div>

        <div className="order-grid">
          <form
            className="form-card reveal"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (step < 3) goNext();
              else finish();
            }}
          >
            <div className="stepper">
              <span className="stepper-label">مرحله {['۱', '۲', '۳'][step - 1]} از ۳</span>
              <span className="step-dots" aria-hidden="true">
                <i className={step === 1 ? 'now' : step > 1 ? 'done' : ''} />
                <i className={step === 2 ? 'now' : step > 2 ? 'done' : ''} />
                <i className={step === 3 ? 'now' : ''} />
              </span>
            </div>

            {step === 1 && (
              <div>
                <div className={`field${errors.type ? ' has-error' : ''}`}>
                  <span id="type-label">چه می‌خواهی بسازی؟</span>
                  <div className="options" role="group" aria-labelledby="type-label">
                    {projectTypes.map((t) => (
                      <Option key={t} active={draft.type === t} onClick={() => set('type', t)}>
                        {t}
                      </Option>
                    ))}
                  </div>
                  {errors.type && <span className="err">{errors.type}</span>}
                </div>

                <div className="field">
                  <span id="like-label">
                    شبیه کدام نمونه باشد؟ <span className="hint">(اختیاری)</span>
                  </span>
                  <div className="options" role="group" aria-labelledby="like-label">
                    {caseStudies.map((c) => (
                      <Option
                        key={c.short}
                        active={draft.like === c.short}
                        onClick={() => set('like', draft.like === c.short ? '' : c.short)}
                      >
                        {c.short}
                      </Option>
                    ))}
                  </div>
                  <span className="hint">هر کدام را می‌خواهی در پیام می‌نویسم تا بدانم منظورت چیست.</span>
                </div>

                <label className={`field${errors.idea ? ' has-error' : ''}`} htmlFor="idea">
                  <span>
                    ایده‌ات را توضیح بده <span className="hint">(دو جمله هم کافی است)</span>
                  </span>
                  <textarea
                    id="idea"
                    className="textarea"
                    maxLength={620}
                    value={draft.idea}
                    onChange={(e) => set('idea', e.target.value)}
                    placeholder="مثلاً می‌خواهم محصولاتم را آنلاین بفروشم؛ الان همه‌چیز در دایرکت است."
                  />
                  <span className="counter">
                    {draft.idea.trim().length.toLocaleString('fa-IR')} / ۶۰۰
                  </span>
                  {errors.idea && <span className="err">{errors.idea}</span>}
                </label>
              </div>
            )}

            {step === 2 && (
              <div>
                <div className={`field${errors.budget ? ' has-error' : ''}`}>
                  <span id="budget-label">بازه بودجه</span>
                  <div className="options" role="group" aria-labelledby="budget-label">
                    {budgetOptions.map((b) => (
                      <Option key={b} active={draft.budget === b} onClick={() => set('budget', b)}>
                        {b}
                      </Option>
                    ))}
                  </div>
                  {errors.budget && <span className="err">{errors.budget}</span>}
                </div>

                <div className={`field${errors.timeline ? ' has-error' : ''}`}>
                  <span id="timeline-label">زمان مورد انتظار تحویل</span>
                  <div className="options" role="group" aria-labelledby="timeline-label">
                    {timelineOptions.map((t) => (
                      <Option
                        key={t}
                        active={draft.timeline === t}
                        onClick={() => set('timeline', t)}
                      >
                        {t}
                      </Option>
                    ))}
                  </div>
                  {errors.timeline && <span className="err">{errors.timeline}</span>}
                </div>

                <div className={`field${errors.readiness ? ' has-error' : ''}`}>
                  <span id="ready-label">آمادگی شروع</span>
                  <div className="options" role="group" aria-labelledby="ready-label">
                    {readinessOptions.map((r) => (
                      <Option
                        key={r}
                        active={draft.readiness === r}
                        onClick={() => set('readiness', r)}
                      >
                        {r}
                      </Option>
                    ))}
                  </div>
                  {errors.readiness && <span className="err">{errors.readiness}</span>}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <label className={`field${errors.name ? ' has-error' : ''}`} htmlFor="name">
                  <span>نام</span>
                  <input
                    id="name"
                    className="input"
                    maxLength={40}
                    required
                    value={draft.name}
                    onChange={(e) => set('name', e.target.value)}
                    autoComplete="name"
                  />
                  {errors.name && <span className="err">{errors.name}</span>}
                </label>

                <label className={`field${errors.phone ? ' has-error' : ''}`} htmlFor="phone">
                  <span>شماره تلفن</span>
                  <input
                    id="phone"
                    className="input"
                    dir="ltr"
                    required
                    inputMode="tel"
                    maxLength={20}
                    value={draft.phone}
                    onChange={(e) => set('phone', keepPhoneChars(e.target.value))}
                    autoComplete="tel"
                    placeholder="0912 345 6789"
                  />
                  {draft.phone.trim().length > 0 && (
                    <span className="hint">
                      برای تماس: <bdi dir="ltr">{formatPhone(draft.phone)}</bdi>
                    </span>
                  )}
                  {errors.phone && <span className="err">{errors.phone}</span>}
                </label>

                <label className={`field${errors.telegramId ? ' has-error' : ''}`} htmlFor="telegramId">
                  <span>آیدی تلگرام</span>
                  <input
                    id="telegramId"
                    className="input"
                    dir="ltr"
                    maxLength={40}
                    value={draft.telegramId}
                    onChange={(e) => set('telegramId', e.target.value)}
                    placeholder="@username"
                  />
                  {errors.telegramId && <span className="err">{errors.telegramId}</span>}
                </label>

                <div className="field">
                  <span id="channel-label">راه تماس</span>
                  <div className="options" role="group" aria-labelledby="channel-label">
                    {contactChannels.map((c) => (
                      <Option
                        key={c}
                        active={draft.channel === c}
                        onClick={() => set('channel', c as Channel)}
                      >
                        {c}
                      </Option>
                    ))}
                  </div>
                </div>

                <label className={`field${errors.contact ? ' has-error' : ''}`} htmlFor="contactInfo">
                  <span>
                    {draft.channel === 'ایمیل'
                      ? 'ایمیل'
                      : draft.channel === 'تلگرام'
                        ? 'آیدی تلگرام'
                        : draft.channel === 'واتساپ'
                          ? 'شماره واتساپ'
                          : draft.channel === 'ایتا'
                            ? 'شماره ایتا'
                            : 'شماره تماس'}
                  </span>
                  <input
                    id="contactInfo"
                    className="input"
                    dir="ltr"
                    required
                    inputMode={isPhoneChannel(draft.channel) ? 'tel' : 'text'}
                    value={draft.contact}
                    onChange={(e) =>
                      set(
                        'contact',
                        isPhoneChannel(draft.channel)
                          ? keepPhoneChars(e.target.value)
                          : e.target.value,
                      )
                    }
                    placeholder={
                      draft.channel === 'ایمیل'
                        ? 'name@example.com'
                        : draft.channel === 'تلگرام'
                          ? '@username'
                          : '0912 000 0000'
                    }
                  />
                  {errors.contact && <span className="err">{errors.contact}</span>}
                </label>

                <div className="field">
                  <span id="time-label">زمان مناسب تماس (اختیاری)</span>
                  <div className="options" role="group" aria-labelledby="time-label">
                    {preferredTimes.map((t) => (
                      <Option
                        key={t}
                        active={draft.preferredTime === t}
                        onClick={() =>
                          set('preferredTime', draft.preferredTime === t ? '' : t)
                        }
                      >
                        {t}
                      </Option>
                    ))}
                  </div>
                </div>
              </div>
            )}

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

            <div className="form-actions">
              {step > 1 ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setErrors({});
                    setStep((s) => s - 1);
                  }}
                >
                  مرحله قبل
                </button>
              ) : (
                <span />
              )}
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {step < 3 ? 'مرحله بعد' : saving ? 'در حال ثبت…' : 'ساخت پیام سفارش'}
              </button>
            </div>
          </form>

          <aside className="aside-note reveal">
            <h3>بعد از این فرم چه می‌شود؟</h3>
            <ol className="aside-list">
              <li>
                <span className="n">۱</span>
                <span>درخواستت همین‌جا ثبت می‌شود و به دست من می‌رسد؛ لازم نیست جایی دیگر بفرستی.</span>
              </li>
              <li>
                <span className="n">۲</span>
                <span>در {site.responseTime} سفارشت را می‌بینم و بررسی می‌کنم.</span>
              </li>
              <li>
                <span className="n">۳</span>
                <span>اگر تأیید شد، از راه تماسی که انتخاب کردی با تو تماس می‌گیرم.</span>
              </li>
            </ol>
            <p className="muted" style={{ fontSize: 13, marginTop: 16 }}>
              {databaseReady
                ? 'درخواستت در سرور ثبت می‌شود تا گم نشود. پیش‌نویس فرم فقط در مرورگر خودت می‌ماند و جای دیگری نمی‌رود.'
                : 'ثبت خودکار در سرور الان فعال نیست. بعد از ساخت پیام، آن را از تلگرام یا واتساپ بفرست تا دیده شود. پیش‌نویس فرم فقط در مرورگر خودت می‌ماند.'}
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

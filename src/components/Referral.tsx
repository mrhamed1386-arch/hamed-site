// معرفی به دوست: پیوند شخصی، توضیح قانون واقعی پاداش و آمار خود معرف.
// آمار فقط وقتی نمایش داده می‌شود که سرور پاسخ واقعی بدهد؛ هیچ عدد ساختگی نشان داده نمی‌شود.

import { useEffect, useState } from 'react';
import { absoluteUrl } from '../lib/seo';
import {
  claimLegacyReferral,
  createMyReferral,
  fetchReferralStats,
  getMyReferral,
  type ReferralStats,
} from '../lib/referrals';

const SHARE_TEXT = 'حامد احمدی — سایت، اپلیکیشن و ربات. نمونه‌کارها را ببین:';

const PAYMENT_LABEL: Record<string, string> = {
  unpaid: 'در انتظار تأیید پرداخت',
  paid: 'پرداخت تأیید شد',
  refunded_partial: 'استرداد جزئی',
  refunded_full: 'استرداد کامل',
};

const REWARD_LABEL: Record<string, string> = {
  none: 'بدون پاداش',
  issued: 'پاداش صادر شد',
  adjusted: 'پاداش اصلاح شد',
  reversed: 'پاداش باطل شد',
};

function faNum(value: number): string {
  return value.toLocaleString('fa-IR');
}

export function Referral() {
  const [copied, setCopied] = useState(false);
  const url = absoluteUrl('/');
  const text = `${SHARE_TEXT} ${url}`;

  // --- پیوند شخصی معرف ---
  const [inviterName, setInviterName] = useState('');
  const [inviterPhone, setInviterPhone] = useState('');
  const [personalCode, setPersonalCode] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [copiedPersonal, setCopiedPersonal] = useState(false);
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [statsChecked, setStatsChecked] = useState(false);
  const [claimCode, setClaimCode] = useState('');
  const [claimToken, setClaimToken] = useState('');
  const [claimError, setClaimError] = useState('');
  const [claiming, setClaiming] = useState(false);

  const loadStats = async (code: string, token: string) => {
    const result = await fetchReferralStats(code, token);
    setStats(result);
    setStatsChecked(true);
  };

  // اگر قبلاً در همین مرورگر کدی ساخته شده، پیوند و آمار همان نمایش داده می‌شود.
  useEffect(() => {
    const mine = getMyReferral();
    if (!mine) return;
    setPersonalCode(mine.code);
    setInviterName((v) => v || mine.inviterName);
    void loadStats(mine.code, mine.ownerToken);
  }, []);

  const personalLink = personalCode ? absoluteUrl(`/?ref=${personalCode}`) : '';

  const generate = async () => {
    setGenError('');
    const name = inviterName.trim();
    if (name.length < 2) {
      setGenError('نام خود را بنویسید.');
      return;
    }
    setGenerating(true);
    const created = await createMyReferral(name, inviterPhone.trim());
    setGenerating(false);
    if (!created) {
      setGenError('ساخت پیوند ممکن نشد؛ دوباره امتحان کنید یا با من تماس بگیرید.');
      return;
    }
    setPersonalCode(created.code);
    setStatsChecked(false);
    void loadStats(created.code, created.ownerToken);
  };

  const claim = async () => {
    setClaimError('');
    setClaiming(true);
    const result = await claimLegacyReferral(claimCode, claimToken);
    setClaiming(false);
    if (!result.ok || !result.stats) {
      setClaimError(result.message ?? 'بازیابی آمار انجام نشد.');
      return;
    }
    setPersonalCode(result.stats.code);
    setInviterName(result.stats.inviterName || inviterName);
    setStats(result.stats);
    setStatsChecked(true);
    setClaimCode('');
    setClaimToken('');
  };

  const copyPersonal = async () => {
    if (!personalLink) return;
    try {
      await navigator.clipboard.writeText(personalLink);
      setCopiedPersonal(true);
      window.setTimeout(() => setCopiedPersonal(false), 2000);
    } catch {
      setCopiedPersonal(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="section" id="refer">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">معرفی به دوست</p>
          <h2 className="section-title">آیا فردی را می‌شناسید که همین نیاز را دارد؟</h2>
          <p className="section-lead">
            اگر با من همکاری کرده‌اید و از نتیجه رضایت دارید، سایت را برای فردی بفرستید که به همین
            خدمت نیاز دارد. اگر دوست شما از پیوند شخصی شما وارد شود و اولین سفارش خود را ثبت کند،
            دو چیز در نظر گرفته می‌شود: ۱۰٪ تخفیف روی مبلغ نهایی توافق‌شدهٔ همان سفارش برای دوست
            شما، و ۱۰٪ اعتبار از مبلغ واقعی پرداخت‌شدهٔ آن سفارش برای شما. هر دو مورد پس از تأیید
            مدیر و تأیید پرداخت واقعی اعمال می‌شوند؛ اعتبار شما فقط برای سفارش بعدی خودتان مصرف
            می‌شود و قابل برداشت نقدی یا انتقال به دیگران نیست. اگر سفارش لغو یا مبلغی مسترد شود،
            پاداش هم به همان نسبت اصلاح یا باطل می‌شود.
          </p>
        </div>

        <article className="card reveal">
          <div className="refer-actions">
            <a
              className="btn btn-primary"
              href={`https://wa.me/?text=${encodeURIComponent(text)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              ارسال در واتساپ
            </a>
            <a
              className="btn btn-secondary"
              href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(SHARE_TEXT)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              ارسال در تلگرام
            </a>
            <button type="button" className="btn btn-secondary" onClick={() => void copy()}>
              {copied ? 'لینک کپی شد' : 'کپی کردن پیوند سایت'}
            </button>
          </div>
          <p className="refer-note">
            هیچ پیام خودکاری برای دوست شما ارسال نمی‌شود؛ ارسال پیام و انتخاب مخاطب بر عهدهٔ شماست.
          </p>
        </article>

        <article className="card reveal" style={{ marginTop: 18 }}>
          <h3 style={{ marginTop: 0 }}>پیوند شخصی شما</h3>
          <p className="muted" style={{ fontSize: 14 }}>
            برای اینکه سفارش دوستتان به نام شما ثبت شود، یک پیوند شخصی بسازید و همان را بفرستید.
            کد شما ۳۰ روز فعال می‌ماند و اگر دوستتان از پیوند فرد دیگری هم وارد شده باشد، اولین
            معرفی ثبت‌شده معتبر است. اگر کد را خودتان باز کنید یا با همان شماره سفارش دهید، به‌عنوان
            خودمعرفی رد می‌شود.
          </p>
          <div className="order-grid" style={{ marginTop: 12 }}>
            <div>
              <label className="field">
                <span>نام شما</span>
                <input
                  className="input"
                  maxLength={40}
                  value={inviterName}
                  onChange={(e) => setInviterName(e.target.value)}
                  placeholder="مثلاً علی رضایی"
                />
              </label>
              <label className="field">
                <span>شماره تلفن شما (اختیاری)</span>
                <input
                  className="input"
                  dir="ltr"
                  maxLength={20}
                  value={inviterPhone}
                  onChange={(e) => setInviterPhone(e.target.value)}
                  placeholder="0912 345 6789"
                />
              </label>
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => void generate()}
                  disabled={generating}
                >
                  {generating ? 'در حال ساخت…' : personalCode ? 'ساخت پیوند تازه' : 'ساخت پیوند شخصی'}
                </button>
              </div>
              {genError && <p className="err">{genError}</p>}
            </div>
            <aside className="aside-note">
              {personalLink ? (
                <>
                  <h3>پیوند شخصی شما</h3>
                  <p className="adm-mono" dir="ltr" style={{ wordBreak: 'break-all', fontSize: 13 }}>
                    {personalLink}
                  </p>
                  <p className="muted" style={{ fontSize: 13 }}>
                    کد: <b dir="ltr">{personalCode}</b>
                  </p>
                  <div className="form-actions" style={{ marginTop: 8, flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => void copyPersonal()}>
                      {copiedPersonal ? 'کپی شد' : 'کپی پیوند'}
                    </button>
                    <a
                      className="btn btn-secondary"
                      href={`https://wa.me/?text=${encodeURIComponent(personalLink)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      ارسال در واتساپ
                    </a>
                  </div>
                  <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>
                    این پیوند را فقط به دوستان واقعی بفرستید. سفارش دوستتان پس از تأیید مدیر در پنل
                    کنار نام شما دیده می‌شود.
                  </p>
                </>
              ) : (
                <p className="muted" style={{ fontSize: 13 }}>
                  پس از ساخت پیوند، آن را اینجا می‌بینید و می‌توانید کپی یا در واتساپ/تلگرام بفرستید.
                </p>
              )}
            </aside>
          </div>

          {personalCode && (
            <div style={{ marginTop: 18 }}>
              <h3>وضعیت معرفی‌های شما</h3>
              {!statsChecked ? (
                <p className="muted" style={{ fontSize: 13 }}>
                  در حال خواندن آمار…
                </p>
              ) : !stats ? (
                <p className="muted" style={{ fontSize: 13 }}>
                  آمار این کد در دسترس نیست. کدهای ساخته‌شده پیش از فعال شدن این بخش کلید مالکیت
                  ندارند؛ برای بازیابی آمار، پس از تأیید دستی مالکیت توسط مدیر، کلید بازیابی را در
                  بخش «بازیابی آمار کد قدیمی» پایین همین صفحه وارد کنید. خود کد همچنان برای معرفی
                  دوستان معتبر است.
                </p>
              ) : (
                <>
                  <div className="order-grid" style={{ marginTop: 8 }}>
                    <div className="aside-note">
                      <p style={{ margin: 0 }}>تعداد معرفی‌ها</p>
                      <b>{faNum(stats.referredCount)}</b>
                    </div>
                    <div className="aside-note">
                      <p style={{ margin: 0 }}>سفارش‌های پرداخت‌شده</p>
                      <b>{faNum(stats.successfulOrders)}</b>
                    </div>
                    <div className="aside-note">
                      <p style={{ margin: 0 }}>مجموع اعتبار کسب‌شده</p>
                      <b>{faNum(stats.totalEarned)} تومان</b>
                    </div>
                    <div className="aside-note">
                      <p style={{ margin: 0 }}>اعتبار قابل استفاده</p>
                      <b>{faNum(stats.balance)} تومان</b>
                    </div>
                  </div>
                  {stats.debt > 0 && (
                    <p className="muted" style={{ fontSize: 12, marginTop: 6 }}>
                      مبلغ {faNum(stats.debt)} تومان بابت اصلاح پاداش قبلی از پاداش‌های بعدی شما کسر
                      می‌شود.
                    </p>
                  )}
                  {stats.orders.length === 0 ? (
                    <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
                      هنوز سفارشی با پیوند شما ثبت نشده است.
                    </p>
                  ) : (
                    <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
                      {stats.orders.map((o, index) => (
                        <div key={`${o.createdAt}-${index}`} className="aside-note">
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
                            <b>سفارش معرفی‌شده</b>
                            <span className="muted" style={{ fontSize: 12 }}>
                              {new Date(o.createdAt).toLocaleDateString('fa-IR')}
                            </span>
                          </div>
                          <p className="muted" style={{ fontSize: 12, margin: '6px 0' }}>
                            {PAYMENT_LABEL[o.paymentStatus] ?? o.paymentStatus}
                            {' · '}
                            {REWARD_LABEL[o.rewardStatus] ?? o.rewardStatus}
                          </p>
                          <div className="order-grid">
                            <span>
                              تخفیف دعوت‌شونده: <b>{faNum(o.discountAmount)} تومان</b>
                            </span>
                            <span>
                              پاداش شما: <b>{faNum(o.rewardAmount)} تومان</b>
                            </span>
                            {o.refundedAmount > 0 && (
                              <span>
                                مبلغ مستردشده: <b>{faNum(o.refundedAmount)} تومان</b>
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>
                    اعتبار فقط پس از تأیید پرداخت واقعی توسط مدیر به کیف شما اضافه می‌شود و مصرف آن
                    در سفارش بعدی با تأیید مدیر انجام می‌شود. این اعتبار قابل برداشت نقدی یا انتقال
                    به کاربر دیگر نیست.
                  </p>
                </>
              )}
            </div>
          )}

          <details className="adm-tg-errors" style={{ marginTop: 18 }}>
            <summary>بازیابی آمار کد قدیمی</summary>
            <p className="muted" style={{ fontSize: 13, marginTop: 10 }}>
              این بخش فقط برای کدهایی است که پیش از فعال شدن آمار ساخته شده‌اند. اول مدیر مالکیت شما
              را دستی تأیید می‌کند و یک کلید بازیابی به شما می‌دهد. سپس کد و کلید را اینجا وارد کنید.
            </p>
            <div className="order-grid" style={{ marginTop: 10 }}>
              <label className="field">
                <span>کد معرفی</span>
                <input
                  className="input"
                  dir="ltr"
                  maxLength={20}
                  value={claimCode}
                  onChange={(e) => setClaimCode(e.target.value.toUpperCase())}
                  placeholder="مثلاً ABCD1234"
                />
              </label>
              <label className="field">
                <span>کلید بازیابی</span>
                <input
                  className="input"
                  dir="ltr"
                  maxLength={200}
                  value={claimToken}
                  onChange={(e) => setClaimToken(e.target.value.trim())}
                  placeholder="کلیدی که مدیر داده است"
                />
              </label>
            </div>
            <div className="form-actions" style={{ marginTop: 10 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => void claim()}
                disabled={claiming}
              >
                {claiming ? 'در حال بررسی…' : 'بررسی و نمایش آمار'}
              </button>
            </div>
            {claimError && <p className="err">{claimError}</p>}
          </details>
        </article>
      </div>
    </section>
  );
}

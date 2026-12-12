// معرفی به دوست: پاداش معرفی با توافق صاحب سایت اعلام شده است.

import { useState } from 'react';
import { absoluteUrl } from '../lib/seo';
import { createReferralCode } from '../lib/referrals';

const SHARE_TEXT = 'استودیو ساخت محصول — سایت، اپلیکیشن و ربات. نمونه‌کارها را ببین:';

export function Referral() {
  const [copied, setCopied] = useState(false);
  const url = absoluteUrl('/');
  const text = `${SHARE_TEXT} ${url}`;

  // --- پیوند شخصی معرف ---
  const [inviterName, setInviterName] = useState('');
  const [inviterPhone, setInviterPhone] = useState('');
  const [personalCode, setPersonalCode] = useState('');
  const [personalLink, setPersonalLink] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [copiedPersonal, setCopiedPersonal] = useState(false);

  const generate = async () => {
    setGenError('');
    const name = inviterName.trim();
    if (name.length < 2) {
      setGenError('نام خود را بنویسید.');
      return;
    }
    setGenerating(true);
    const code = await createReferralCode(name, inviterPhone.trim());
    setGenerating(false);
    if (!code) {
      setGenError('ساخت پیوند ممکن نشد؛ دوباره امتحان کنید یا با من تماس بگیرید.');
      return;
    }
    setPersonalCode(code);
    setPersonalLink(absoluteUrl(`/?ref=${code}`));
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
            خدمت نیاز دارد. در صورت ذکر نام شما در فرم سفارش یا پیام، مشخص می‌شود که از طرف شما آمده
            است و همان‌جا پاسخ داده می‌شود. در این صورت، بسته به پروژه، یکی از دو پاداش زیر در نظر
            گرفته می‌شود: ۱۰٪ تخفیف روی خرید بعدی، یا شش ماه پشتیبانی رایگان.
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
          <h3 style={{ marginTop: 0 }}>پیوند شخصی شما (برای شناسایی خودکار)</h3>
          <p className="muted" style={{ fontSize: 14 }}>
            اگر می‌خواهید وقتی دوستتان از پیوند شما وارد شد و سفارش داد، به‌صورت خودکار مشخص شود که
            از طرف شما آمده، یک پیوند شخصی بسازید و همان را بفرستید. در این صورت در پنل مدیریت نام شما
            کنار سفارش دوستتان دیده می‌شود.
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
                  {generating ? 'در حال ساخت…' : 'ساخت پیوند شخصی'}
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
                    این پیوند را فقط به دوستان واقعی بفرستید؛ هر بار که کسی با آن وارد شود و سفارش دهد،
                    نام شما در پنل مدیریت کنار سفارش او دیده می‌شود.
                  </p>
                </>
              ) : (
                <p className="muted" style={{ fontSize: 13 }}>
                  پس از ساخت پیوند، آن را اینجا می‌بینید و می‌توانید کپی یا در واتساپ/تلگرام بفرستید.
                </p>
              )}
            </aside>
          </div>
        </article>
      </div>
    </section>
  );
}

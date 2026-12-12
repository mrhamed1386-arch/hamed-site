// معرفی به دوست: پاداش معرفی با توافق صاحب سایت اعلام شده است.

import { useState } from 'react';
import { absoluteUrl } from '../lib/seo';

const SHARE_TEXT = 'استودیو ساخت محصول — سایت، اپلیکیشن و ربات. نمونه‌کارها را ببین:';

export function Referral() {
  const [copied, setCopied] = useState(false);
  const url = absoluteUrl('/');
  const text = `${SHARE_TEXT} ${url}`;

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
              {copied ? 'لینک کپی شد' : '              کپی کردن پیوند سایت'}
            </button>
          </div>
          <p className="refer-note">
            هیچ پیام خودکاری برای دوست شما ارسال نمی‌شود؛ ارسال پیام و انتخاب مخاطب بر عهدهٔ شماست.
          </p>
        </article>
      </div>
    </section>
  );
}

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
          <h2 className="section-title">کسی را می‌شناسی که همین نیاز را دارد؟</h2>
          <p className="section-lead">
            اگر با من کار کردی و نتیجه راضی‌ات کرد، سایت را برای یک نفر بفرست که به همین کار نیاز
            دارد. اگر او در فرم سفارش یا پیامش اسم تو را بنویسد، می‌فهمم از طرف تو آمده و همان‌جا
            جوابش را می‌دهم. در آن صورت، بسته به پروژه، یکی از این دو پاداش را برای تو در نظر
            می‌گیرم: ۱۰٪ تخفیف روی خرید بعدی، یا شش ماه پشتیبانی رایگان.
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
              فرستادن در واتساپ
            </a>
            <a
              className="btn btn-secondary"
              href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(SHARE_TEXT)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              فرستادن در تلگرام
            </a>
            <button type="button" className="btn btn-secondary" onClick={() => void copy()}>
              {copied ? 'لینک کپی شد' : 'کپی کردن لینک سایت'}
            </button>
          </div>
          <p className="refer-note">
            هیچ اعلان خودکاری به دوستت فرستاده نمی‌شود؛ پیام را خودت می‌فرستی و خودت انتخاب می‌کنی
            برای چه کسی.
          </p>
        </article>
      </div>
    </section>
  );
}

import { site } from '../content';
import { Check, Play } from './Icons';

export function About() {
  return (
    <section className="section" id="about">
      <div className="shell">
        <div className="about-grid">
          <div className="reveal">
            <div className="video-frame">
              <span className="play" aria-hidden="true">
                <Play />
              </span>
              <p className="frame-note">ویدیوی معرفی — ۷۵ ثانیه، به‌زودی</p>
            </div>
          </div>

          <div className="reveal">
            <p className="eyebrow">درباره من</p>
            <h2 className="section-title">کسی که پشت این کار است</h2>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              من <span className="muted">{site.ownerName}</span> هستم و چند سال است سایت و اپلیکیشن
              می‌سازم — از سایت معرفی چندصفحه‌ای تا اپلیکیشنی که روزانه چند هزار نفر از آن استفاده
              می‌کنند. کارم را خودم انجام می‌دهم؛ واسطه‌ای بین شما و کسی که کد می‌نویسد وجود ندارد.
            </p>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              بارها دیده‌ام کسب‌وکار خوبی که فقط ابزار درست را ندارد، از رقیب ضعیف‌تر عقب می‌ماند.
              ساختن آن ابزار برای من مسئله‌حل‌کردن است، نه فقط تحویل فایل.
            </p>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              اول هدف و معیار موفقیت را می‌نویسیم، بعد کد می‌زنیم. هر هفته یک نسخه قابل‌دیدن
              می‌بینید و تا وقتی راضی نباشید، پروژه «تمام» نیست.
            </p>

            <ul className="about-points">
              <li>
                <Check />
                <span>
                  <b style={{ fontWeight: 700 }}>پاسخ‌گویی مستقیم:</b> پیام شما را خودم می‌خوانم و
                  جواب می‌دهم.
                </span>
              </li>
              <li>
                <Check />
                <span>
                  <b style={{ fontWeight: 700 }}>تحویل مرحله‌ای:</b> هر هفته چیزی برای دیدن هست.
                </span>
              </li>
              <li>
                <Check />
                <span>
                  <b style={{ fontWeight: 700 }}>مالکیت کامل:</b> کد و دامنه و حساب‌ها به نام شما.
                </span>
              </li>
            </ul>

            <p style={{ marginTop: 24 }}>
              <a href="#order" className="btn btn-secondary">
                اگر سؤالی داری، قبل از سفارش هم می‌توانی بپرسی
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

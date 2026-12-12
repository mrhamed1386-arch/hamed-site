import { site } from '../content';
import { Check } from './Icons';

export function About() {
  return (
    <section className="section" id="about">
      <div className="shell">
        <div className="about-grid">
          <div className="reveal">
            <div className="about-photo">
              <img
                src="/images/hamed-avatar.webp"
                alt={`کاریکاتور ${site.ownerName}`}
                width={640}
                height={640}
                loading="lazy"
              />
              <span className="photo-badge">خودم، نه یک تیم ناشناس</span>
            </div>
          </div>

          <div className="reveal">
            <p className="eyebrow">درباره من</p>
            <div className="about-heading">
              <h2 className="section-title">سلام؛ من حامد احمدی هستم</h2>
              <img
                className="about-badge"
                src="/logo-ha.svg"
                alt="نشان HA"
                width={44}
                height={44}
                loading="lazy"
              />
            </div>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              چند سال است که سایت، اپلیکیشن و ربات می‌سازم؛ از یک سایت معرفی چندصفحه‌ای تا اپلیکیشنی
              که روزانه چند هزار نفر از آن استفاده می‌کنند.
            </p>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              تمام کار را خودم انجام می‌دهم. بنابراین میان شما و کسی که کد را می‌نویسد واسطه‌ای وجود
              ندارد و در میانهٔ کار، فرد جدیدی وارد پروژه نمی‌شود.
            </p>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              بارها دیده‌ام کسب‌وکار مناسبی که تنها به دلیل نداشتن ابزار درست، از رقیب ضعیف‌تر خود عقب
              می‌ماند. کار من دقیقاً همین‌جاست: ساخت همان ابزار، نه فقط تحویل یک فایل.
            </p>

            <ul className="about-points">
              <li>
                <Check />
                <span>
                  <b style={{ fontWeight: 700 }}>خودم پاسخ می‌دهم:</b> پیام شما را خودم می‌خوانم و
                  پاسخ می‌دهم، نه یک ربات.
                </span>
              </li>
              <li>
                <Check />
                <span>
                  <b style={{ fontWeight: 700 }}>هر هفته چیزی برای بررسی:</b> در طول کار از پیشرفت
                  پروژه باخبر می‌شوید.
                </span>
              </li>
              <li>
                <Check />
                <span>
                  <b style={{ fontWeight: 700 }}>همه‌چیز به نام شما:</b> کد، دامنه و حساب‌ها متعلق به
                  شماست.
                </span>
              </li>
            </ul>

            <p style={{ marginTop: 24 }}>
              <a href="#contact" className="btn btn-secondary">
                در صورت وجود پرسش، همین‌جا مطرح کنید
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

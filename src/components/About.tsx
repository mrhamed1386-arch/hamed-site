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
              <h2 className="section-title">سلام، من حامدم</h2>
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
              چند ساله که سایت، اپلیکیشن و ربات می‌سازم؛ از یه سایت معرفی چندصفحه‌ای تا اپی که
              روزانه چند هزار نفر ازش استفاده می‌کنن.
            </p>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              همه کار رو خودم انجام می‌دم. یعنی نه بین تو و کسی که کد می‌نویسه واسطه هست، نه وسط کار
              یه نفر جدید می‌آد و باید از اول توضیح بدی چی می‌خواستی.
            </p>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              یه چیز رو زیاد دیدم: کسب‌وکار خوبی که فقط ابزار درست نداره و از رقیب ضعیف‌ترش عقب
              می‌مونه. کار من هم دقیقاً همین‌جاست — ساختن اون ابزار، نه فقط تحویل دادن یه فایل.
            </p>

            <ul className="about-points">
              <li>
                <Check />
                <span>
                  <b style={{ fontWeight: 700 }}>خودم جواب می‌دم:</b> پیامت رو خودم می‌خونم و
                  جواب می‌دم، نه یه ربات.
                </span>
              </li>
              <li>
                <Check />
                <span>
                  <b style={{ fontWeight: 700 }}>هر هفته چیزی برای دیدن:</b> وسط کار هم بی‌خبر
                  نمی‌مونی.
                </span>
              </li>
              <li>
                <Check />
                <span>
                  <b style={{ fontWeight: 700 }}>همه‌چیز به اسم خودت:</b> کد، دامنه و حساب‌ها مال
                  خودته.
                </span>
              </li>
            </ul>

            <p style={{ marginTop: 24 }}>
              <a href="#contact" className="btn btn-secondary">
                اگه فقط یه سؤال داری، همین‌جا بپرس
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

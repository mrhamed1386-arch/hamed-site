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
                src="/images/hamed-avatar.jpg"
                alt={`تصویر ${site.ownerName}`}
                width={720}
                height={720}
                loading="lazy"
              />
              <span className="photo-badge">خودم، نه یک تیم ناشناس</span>
            </div>
          </div>

          <div className="reveal">
            <p className="eyebrow">درباره من</p>
            <h2 className="section-title">سلام، من حامدم</h2>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              چند سالی هست که با تلگرام و پایتون کار می‌کنم. ربات می‌سازم، اسکریپت می‌نویسم، و با
              کمک ابزارهای مدرن سایت‌های ساده هم می‌سازم.
            </p>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              در حد حرفه‌ای نیستم، اما پروژه‌های کوچک و متوسط رو با دقت و قیمت مناسب تحویل می‌دم.
              از هوش مصنوعی هم برای سریع‌تر و بهتر کار کردن استفاده می‌کنم — این یه امتیازه، نه
              ضعف.
            </p>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              پروژه‌های واقعی زیادی ندارم، اما چند نمونه نمایشی ساختم که می‌تونی ببینی. هر پروژه‌ای
              که بگیرم رو با دقت انجام می‌دم و تا آخر پشتیبانی‌اش می‌کنم.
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
                  <b style={{ fontWeight: 700 }}>قیمت مناسب:</b> فقط هزینه‌های واقعی + سود کم. از
                  جیب خودت نمی‌پردازی.
                </span>
              </li>
              <li>
                <Check />
                <span>
                  <b style={{ fontWeight: 700 }}>۶ ماه پشتیبانی:</b> بعد از تحویل هم همراهت هستم.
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

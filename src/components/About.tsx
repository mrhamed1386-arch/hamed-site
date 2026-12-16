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
                decoding="async"
              />
              <span className="photo-badge">خودم، نه یک تیم ناشناس</span>
            </div>
          </div>

          <div className="reveal">
            <p className="eyebrow">درباره من</p>
            <div className="about-heading">
              <h2 className="section-title">برنامه‌نویس و توسعه‌دهنده محصولات دیجیتال</h2>
              <img
                className="about-badge"
                src="/logo-ha.svg"
                alt="نشان HA"
                width={44}
                height={44}
                loading="lazy"
                decoding="async"
              />
            </div>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              درود، من حامد احمدی هستم؛ دانشجوی مهندسی کامپیوتر و فعال در حوزهٔ برنامه‌نویسی و توسعهٔ
              محصولات دیجیتال. علاقه‌ام به دنیای فناوری با یادگیری، تحقیق و بررسی مستمر شروع شد و
              چند سال است که دانش و مهارتم را در این مسیر گسترش می‌دهم.
            </p>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              حدود دو سال تجربهٔ عملی در برنامه‌نویسی و توسعهٔ نرم‌افزار دارم، با تمرکز ویژه بر زبان
              Python، و مدرک مهارت برنامه‌نویسی پایتون از سازمان آموزش فنی و حرفه‌ای کشور را دارم.
              در طراحی و توسعهٔ وب‌سایت، ساخت اپلیکیشن و توسعهٔ ربات‌های تلگرامی هم کار می‌کنم و
              پروژه‌های شخصی و پروژه‌های مشتریان را انجام داده‌ام.
            </p>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              یکی از زمینه‌های مورد علاقه و تخصصی من کار با فناوری‌های نو هوش مصنوعی است. با طیف
              گسترده‌ای از ابزارهای هوش مصنوعی، دستیارهای هوشمند و AI Agent‌ها کار کرده‌ام و از آن‌ها
              برای تحقیق، تحلیل، ایده‌پردازی، حل مسائل پیچیده و بهتر شدن روند توسعه استفاده می‌کنم.
              از نگاه من هوش مصنوعی دستیاری قدرتمند برای افزایش بازدهی است؛ ابزاری که در کنار دانش
              فنی، تجربه و نظارت انسانی می‌تواند راهکارهای بهتری بسازد.
            </p>

            <h3 className="about-subtitle">مهارت‌ها و حوزه‌های فعالیت</h3>
            <ul className="about-skills">
              <li>برنامه‌نویسی با زبان Python</li>
              <li>طراحی و توسعهٔ وب‌سایت</li>
              <li>توسعهٔ اپلیکیشن</li>
              <li>طراحی و توسعهٔ ربات‌های تلگرامی</li>
              <li>کار با ابزارهای هوش مصنوعی و AI Agent‌ها</li>
              <li>تحقیق، تحلیل و حل مسائل فنی</li>
              <li>یادگیری و به‌کارگیری فناوری‌های تازه</li>
              <li>استفاده از هوش مصنوعی در روند توسعهٔ نرم‌افزار</li>
            </ul>

            <p className="section-lead" style={{ maxWidth: '100%' }}>
              <b style={{ fontWeight: 700 }}>رویکرد حرفه‌ای:</b> صداقت در همکاری، مسئولیت‌پذیری،
              پاسخ‌گویی، یادگیری مستمر و تعهد به کیفیت، اصولی است که در انجام پروژه‌ها به آن‌ها پایبندم.
              هدف من تبدیل ایده‌ها و نیازهای واقعی به محصولات دیجیتال کاربردی، باکیفیت و قابل اعتماد است.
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
              <a href="/contact" className="btn btn-secondary">
                در صورت وجود پرسش، همین‌جا مطرح کنید
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

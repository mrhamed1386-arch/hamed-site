import { site } from '../content';
import { Check } from './Icons';

export function Hero() {
  return (
    <section className="hero" id="hero">
      <div className="shell hero-inner">
        {site.capacity > 0 && (
          <p className="eyebrow">
            <span className="dot" aria-hidden="true" />
            پروژه‌های محدود در هر ماه — {site.capacity.toLocaleString('fa-IR')} ظرفیت خالی
          </p>
        )}

        <h1>
          ایده‌ات رو بگو، <span className="grad-text">سایت و اپلیکیشنش</span> رو می‌سازم
        </h1>

        <p className="hero-lead">
          از یه سایت ساده معرفی تا اپلیکیشن با پنل مدیریت و ربات تلگرام. همه‌ش رو خودم می‌سازم و تا
          آخر پروژه جواب می‌دم — بدون واسطه و بدون اینکه وسط کار کسی عوض بشه.
        </p>

        <div className="hero-actions">
          <a href="#order" className="btn btn-primary">
            ثبت سفارش
          </a>
          <a href="#work" className="btn btn-secondary">
            نمونه‌کارها رو ببین
          </a>
        </div>

        <ul className="trust">
          <li>
            <Check />
            پاسخ اولیه {site.responseTime}
          </li>
          <li>
            <Check />
            هر هفته یه نسخه برای دیدن
          </li>
          <li>
            <Check />
            {site.supportDays.toLocaleString('fa-IR')} روز پشتیبانی رایگان
          </li>
        </ul>

        <div className="mockup" aria-hidden="true">
          <div className="mockup-bar">
            <span />
            <span />
            <span />
          </div>
          <div className="mockup-body">
            <div className="mockup-side">
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="mockup-main">
              <div className="mockup-title" />
              <div className="mockup-line" />
              <div className="mockup-line short" />
              <div className="mockup-cards">
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

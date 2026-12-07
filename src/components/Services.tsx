import { services } from '../content';
import { ServiceGlyph } from './Icons';

export function Services() {
  return (
    <section className="section" id="services">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">خدمات</p>
          <h2 className="section-title">کاری که برایت انجام می‌دهم</h2>
          <p className="section-lead">لازم نیست برای هر تکه سراغ یک نفر جدا بروی.</p>
        </div>

        <div className="grid-3">
          {services.map((s) => (
            <article className="card reveal" key={s.title}>
              <span className="icon-box" aria-hidden="true">
                <ServiceGlyph name={s.icon} />
              </span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
              <p className="fit">مناسب برای: {s.fit}</p>
            </article>
          ))}
        </div>

        <p className="secondary reveal" style={{ marginTop: 32, fontSize: 15 }}>
          مطمئن نیستی کدام را لازم داری؟{' '}
          <a href="#order" className="btn-ghost" style={{ paddingInline: 0 }}>
            بنویس چه مشکلی داری، راه‌حل را من پیشنهاد می‌دهم.
          </a>
        </p>
      </div>
    </section>
  );
}

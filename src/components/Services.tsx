import { services } from '../content';
import { ServiceGlyph } from './Icons';

export function Services() {
  return (
    <section className="section" id="services">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">خدمات</p>
          <h2 className="section-title">خدماتی که ارائه می‌شود</h2>
          <p className="section-lead">برای هر بخش، نیازی به مراجعه به فرد جداگانه نیست.</p>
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
              <a href={`/services/${s.slug}`} className="btn-ghost" style={{ paddingInline: 0 }}>
                جزئیات این خدمت
              </a>
            </article>
          ))}
        </div>

        <p className="secondary reveal" style={{ marginTop: 32, fontSize: 15 }}>
          در انتخاب نوع خدمت تردید دارید؟{' '}
          <a href="/order" className="btn-ghost" style={{ paddingInline: 0 }}>
            مشکل خود را بنویسید تا راه‌حل پیشنهاد شود.
          </a>
        </p>
      </div>
    </section>
  );
}

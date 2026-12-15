import { caseStudies, type CaseStudy } from '../content';
import { Arrow } from './Icons';

function Shot({ item, className = '' }: { item: CaseStudy; className?: string }) {
  return (
    <a
      className={`thumb-img ${className}`}
      data-tone={item.tone}
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`دیدن نمونه ${item.title}`}
    >
      <picture>
        <source srcSet={item.image} type="image/avif" />
        <source srcSet={item.image.replace(/\.avif$/, '.webp')} type="image/webp" />
        <img
          src={item.image.replace(/\.avif$/, '.webp')}
          alt={`نمای صفحه ${item.title}`}
          width={800}
          height={500}
          loading="lazy"
          decoding="async"
        />
      </picture>
    </a>
  );
}

export function Work() {
  const featured = caseStudies.find((c) => c.featured) ?? caseStudies[0];
  const rest = caseStudies.filter((c) => c !== featured);

  return (
    <section className="section" id="work">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">نمونه‌کار</p>
          <h2 className="section-title">نمونه‌کارها؛ امکان مشاهدهٔ زنده نیز فراهم است</h2>
          <p className="section-lead">
            هر کارت یک نمونهٔ نمایشی و قابل استفاده است، نه تصویر تزئینی. روی تصویر کلیک کنید یا
            گزینهٔ «مشاهدهٔ نمونهٔ زنده» را انتخاب کنید و آن را بررسی کنید؛ نمونه‌های مشابه برای
            پروژهٔ شما نیز ساخته می‌شود. این نمونه‌ها آزمایشی هستند و پروژهٔ واقعی مشتریان نیستند.
          </p>
          <a className="btn btn-secondary" href="/work" style={{ marginTop: 18 }}>
            مشاهدهٔ همهٔ نمونه‌ها با فیلتر
          </a>
        </div>

        <div className="case-list">
          <article className="case-featured reveal" data-tone={featured.tone}>
            <Shot item={featured} className="shot-lg" />
            <div>
              <div className="case-meta">
                <span className="badge">{featured.kind}</span>
                <span className="badge badge-muted">نمونهٔ نمایشی</span>
              </div>
              <h3 className="case-title">{featured.title}</h3>
              <p className="case-problem">{featured.blurb}</p>
              <ul className="case-actions">
                {featured.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <div className="tags">
                {featured.tags.map((t) => (
                  <span className="tag" key={t}>
                    {t}
                  </span>
                ))}
              </div>
              <div className="case-foot">
                <a href={featured.href} className="btn btn-primary" target="_blank" rel="noopener noreferrer">
                  مشاهدهٔ نمونهٔ زنده
                </a>
                <a href={`/work/${featured.slug}`} className="btn-ghost">
                  صفحهٔ این نمونه <Arrow size={16} />
                </a>
              </div>
            </div>
          </article>

          <div className="grid-3">
            {rest.map((c) => (
              <article className={`card work-card work-card--${c.group} reveal`} key={c.title} data-tone={c.tone}>
                <Shot item={c} className={`thumb-img--${c.group}`} />
                <div className="case-meta" style={{ marginTop: 14 }}>
                  <span className="badge">{c.kind}</span>
                  <span className="badge badge-muted">نمونهٔ نمایشی</span>
                </div>
                <h3>
                  <a href={`/work/${c.slug}`}>{c.title}</a>
                </h3>
                <p>{c.blurb}</p>
                <div className="tags">
                  {c.tags.map((t) => (
                    <span className="tag" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
                <div className="case-foot">
                  <a href={`/work/${c.slug}`} className="btn-ghost">
                    صفحهٔ این نمونه <Arrow size={16} />
                  </a>
                  <a href={c.href} className="btn-ghost" target="_blank" rel="noopener noreferrer">
                    نمونهٔ زنده
                  </a>
                </div>
              </article>
            ))}
          </div>

          <p className="work-note reveal">
            همهٔ موارد بالا نمونهٔ نمایشی (دمو) هستند. صفحهٔ نمونه‌کارها سه دسته دارد: پروژه‌های
            نمایشی، پروژه‌های شخصی و پروژه‌های مشتریان.{' '}
            <a href="/work" style={{ textDecoration: 'underline' }}>
              دیدن هر سه دسته
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

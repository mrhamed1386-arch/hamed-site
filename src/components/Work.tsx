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
      <img
        src={item.image}
        alt={`نمای صفحه ${item.title}`}
        width={800}
        height={500}
        loading="lazy"
        decoding="async"
      />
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
          <h2 className="section-title">این نمونه‌کارهای منه؛ دوست داشتی زنده هم تماشاشون کن</h2>
          <p className="section-lead">
            هر کارت یک نمونهٔ واقعی و کارکننده است، نه عکس تزئینی. روی عکس بزن یا «دیدن نمونه زنده»
            را انتخاب کن و مثل یک مشتری با آن ور برو — همین‌ها را برای پروژه تو هم می‌سازم.
          </p>
          <a className="btn btn-secondary" href="/work" style={{ marginTop: 18 }}>
            دیدن همهٔ نمونه‌ها با فیلتر
          </a>
        </div>

        <div className="case-list">
          <article className="case-featured reveal" data-tone={featured.tone}>
            <Shot item={featured} className="shot-lg" />
            <div>
              <div className="case-meta">
                <span className="badge">{featured.kind}</span>
                <span className="badge badge-muted">نمونه نمایشی</span>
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
                  دیدن نمونه زنده
                </a>
                <a href="#order" className="btn-ghost">
                  مشابه این را می‌خواهم <Arrow size={16} />
                </a>
              </div>
            </div>
          </article>

          <div className="grid-3">
            {rest.map((c) => (
              <article className="card work-card reveal" key={c.title} data-tone={c.tone}>
                <Shot item={c} />
                <div className="case-meta" style={{ marginTop: 14 }}>
                  <span className="badge">{c.kind}</span>
                  <span className="badge badge-muted">نمونه نمایشی</span>
                </div>
                <h3>{c.title}</h3>
                <p>{c.blurb}</p>
                <div className="tags">
                  {c.tags.map((t) => (
                    <span className="tag" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
                <div className="case-foot">
                  <a href={c.href} className="btn-ghost" target="_blank" rel="noopener noreferrer">
                    دیدن نمونه <Arrow size={16} />
                  </a>
                </div>
              </article>
            ))}
          </div>

          <p className="work-note reveal">
            نمونه‌های بیشتری هم دارم که به‌خاطر قرارداد مشتری نمی‌توانم عمومی نشان بدهم؛ در گفت‌وگو
            نشانت می‌دهم.
          </p>
        </div>
      </div>
    </section>
  );
}

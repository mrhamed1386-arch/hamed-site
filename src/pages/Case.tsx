import { caseStudies, serviceSlugForGroup, services } from '../content';
import { Arrow } from '../components/Icons';
import { PageHero, PageShell, CtaBand } from './Page';

export function CasePage({ slug }: { slug: string }) {
  const item = caseStudies.find((c) => c.slug === slug);
  if (!item) return null;

  const service = services.find((s) => s.slug === serviceSlugForGroup(item.group));
  const related = caseStudies.filter((c) => c.group === item.group && c.slug !== item.slug);

  return (
    <PageShell
      crumbs={[
        { name: 'خانه', href: '/' },
        { name: 'نمونه‌کارها', href: '/work' },
        { name: item.title, href: `/work/${item.slug}` },
      ]}
    >
      <PageHero eyebrow={item.kind} title={item.title} lead={item.blurb} />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <a
            className={`thumb-img page-shot thumb-img--${item.group}`}
            data-tone={item.tone}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`مشاهدهٔ نمونهٔ زندهٔ ${item.title}`}
          >
            <picture>
              <source srcSet={item.image} type="image/avif" />
              <source srcSet={item.image.replace(/\.avif$/, '.webp')} type="image/webp" />
              <img
                src={item.image.replace(/\.avif$/, '.webp')}
                alt={`نمای صفحه ${item.title}`}
                width={800}
                height={500}
                loading="eager"
                decoding="async"
              />
            </picture>
          </a>

          <div className="page-split" style={{ marginTop: 36 }}>
            <div className="reveal">
              <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
                در این نمونه چه چیزی کار می‌کند
              </h2>
              <ul className="about-points" style={{ marginTop: 18 }}>
                {item.bullets.map((b) => (
                  <li key={b}>
                    <span aria-hidden="true">✓</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div className="tags" style={{ marginTop: 18 }}>
                {item.tags.map((t) => (
                  <span className="tag" key={t}>
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <aside className="card reveal">
              <h2 style={{ fontSize: '1.1rem' }}>همین کار برای شما</h2>
              <p>
                این نمونه یک نسخهٔ نمایشی است و با داده‌های ساختگی کار می‌کند؛ برای پروژهٔ شما با
                محتوای واقعی خودتان ساخته می‌شود.
              </p>
              <div className="refer-actions" style={{ justifyContent: 'flex-start' }}>
                <a href="/order" className="btn btn-primary">
                  سفارش مشابه
                </a>
                <a
                  href={item.href}
                  className="btn btn-secondary"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  نمونهٔ زنده <Arrow size={16} />
                </a>
              </div>
              {service && (
                <p style={{ marginTop: 16 }}>
                  خدمت مرتبط:{' '}
                  <a href={`/services/${service.slug}`} className="btn-ghost" style={{ paddingInline: 0 }}>
                    {service.title}
                  </a>
                </p>
              )}
            </aside>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="shell">
            <div className="head reveal">
              <p className="eyebrow">نمونه‌های دیگر</p>
              <h2 className="section-title">کارهای نزدیک به این نمونه</h2>
            </div>
            <div className="grid-3">
              {related.map((c) => (
                <article className="card reveal" key={c.slug}>
                  <span className="badge">{c.kind}</span>
                  <h3>{c.title}</h3>
                  <p>{c.blurb}</p>
                  <a href={`/work/${c.slug}`} className="btn-ghost" style={{ paddingInline: 0 }}>
                    صفحهٔ این نمونه <Arrow size={16} />
                  </a>
                </article>
              ))}
            </div>
            <p style={{ marginTop: 24 }}>
              <a href="/work" className="btn btn-secondary">
                همهٔ نمونه‌کارها
              </a>
            </p>
          </div>
        </section>
      )}

      <CtaBand />
    </PageShell>
  );
}

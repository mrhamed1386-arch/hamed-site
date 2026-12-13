import { useMemo, useState } from 'react';
import { caseGroups, caseStudies } from '../content';
import { Arrow } from './Icons';
import { PageHero, PageShell, CtaBand } from '../pages/Page';

const faNum = (n: number) => n.toLocaleString('fa-IR');

export function AllWork() {
  const [group, setGroup] = useState<string>('all');

  const list = useMemo(
    () => caseStudies.filter((c) => group === 'all' || c.group === group),
    [group],
  );

  const countOf = (key: string) =>
    key === 'all' ? caseStudies.length : caseStudies.filter((c) => c.group === key).length;

  return (
    <PageShell
      crumbs={[
        { name: 'خانه', href: '/' },
        { name: 'نمونه‌کارها', href: '/work' },
      ]}
    >
      <PageHero
        eyebrow="همهٔ نمونه‌کارها"
        title="هر نمونه یک صفحهٔ جدا دارد"
        lead="با فیلتر پایین، فقط دسته‌ای را ببینید که به کار شما نزدیک است. تمام صفحه‌ها واقعاً کار می‌کنند و فرم‌ها و دکمه‌هایشان فعال است."
      />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <div className="work-filter" role="group" aria-label="دسته‌بندی نمونه‌ها">
            {caseGroups.map((g) => (
              <button
                key={g.key}
                type="button"
                className={`work-filter-btn${group === g.key ? ' is-on' : ''}`}
                aria-pressed={group === g.key}
                onClick={() => setGroup(g.key)}
              >
                {g.label}
                <span>{faNum(countOf(g.key))}</span>
              </button>
            ))}
          </div>

          <div className="grid-3 work-all">
            {list.map((c) => (
              <article className={`card work-card work-card--${c.group}`} key={c.slug} data-tone={c.tone}>
                <a
                  className={`thumb-img thumb-img--${c.group}`}
                  data-tone={c.tone}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`مشاهدهٔ نمونه ${c.title}`}
                >
                  <picture>
                    <source srcSet={c.image} type="image/avif" />
                    <source srcSet={c.image.replace(/\.avif$/, '.webp')} type="image/webp" />
                    <img
                      src={c.image.replace(/\.avif$/, '.webp')}
                      alt={`نمای صفحه ${c.title}`}
                      width={800}
                      height={500}
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
                </a>
                <div className="case-meta" style={{ marginTop: 14 }}>
                  <span className="badge">{c.kind}</span>
                  <span className="badge badge-muted">نمونهٔ نمایشی</span>
                </div>
                <h2 style={{ fontSize: '1.15rem' }}>
                  <a href={`/work/${c.slug}`}>{c.title}</a>
                </h2>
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

          <p className="work-note">
            نمونه‌های بیشتری نیز وجود دارد که به دلیل قرارداد با مشتری به‌صورت عمومی نمایش داده نمی‌شود؛
            در گفت‌وگو ارائه می‌شود.
          </p>
        </div>
      </section>

      <CtaBand />
    </PageShell>
  );
}

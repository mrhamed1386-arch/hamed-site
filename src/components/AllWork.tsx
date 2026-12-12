import { useMemo, useState } from 'react';
import { caseGroups, caseStudies, site } from '../content';
import { Arrow } from './Icons';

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
    <>
      <header className="site-header">
        <div className="shell">
          <div className="header-inner">
            <a href="/" className="logo" aria-label={site.brand}>
              <img className="logo-mark" src="/logo-ha.svg" alt="" width={38} height={38} />
              <span>
                <span className="logo-name">{site.brand}</span>
                <span className="logo-sub">{site.tagline}</span>
              </span>
            </a>
            <a className="btn btn-secondary" href="/">
              بازگشت به خانه
            </a>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="section">
          <div className="shell">
            <div className="head">
              <p className="eyebrow">همهٔ نمونه‌کارها</p>
              <h1 className="section-title">هر نمونه در یک صفحه؛ آن را باز کنید و بررسی کنید</h1>
              <p className="section-lead">
                با فیلتر پایین، فقط دسته‌ای را ببینید که به کار شما نزدیک است. تمام صفحه‌ها واقعاً کار
                می‌کنند و فرم‌ها و دکمه‌هایشان فعال است.
              </p>
            </div>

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
                <article className={`card work-card work-card--${c.group}`} key={c.title} data-tone={c.tone}>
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
                      مشاهدهٔ نمونه <Arrow size={16} />
                    </a>
                    <a href={`/?like=${encodeURIComponent(c.short)}#order`} className="btn-ghost">
                      نمونهٔ مشابه این را می‌خواهم
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <p className="work-note">
              نمونه‌های بیشتری نیز وجود دارد که به دلیل قرارداد با مشتری به‌صورت عمومی نمایش داده
              نمی‌شود؛ در گفت‌وگو ارائه می‌شود.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}

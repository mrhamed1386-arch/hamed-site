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
              <span className="logo-mark" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5b9bff" strokeWidth="1.6">
                  <rect x="3" y="5" width="18" height="14" rx="3" />
                  <path d="M3 10h18" />
                </svg>
              </span>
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
              <h1 className="section-title">هر نمونه، یک جا؛ خودت باز کن و امتحان کن</h1>
              <p className="section-lead">
                با فیلتر پایین، فقط دسته‌ای را ببین که به کار خودت نزدیک است. همهٔ صفحه‌ها واقعاً کار
                می‌کنند و فرم‌ها و دکمه‌هایشان زنده‌اند.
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
                <article className="card work-card" key={c.title} data-tone={c.tone}>
                  <a
                    className="thumb-img"
                    data-tone={c.tone}
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`دیدن نمونه ${c.title}`}
                  >
                    <img
                      src={c.image}
                      alt={`نمای صفحه ${c.title}`}
                      width={800}
                      height={500}
                      loading="lazy"
                      decoding="async"
                    />
                  </a>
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
                    <a href={`/?like=${encodeURIComponent(c.short)}#order`} className="btn-ghost">
                      مشابه این را می‌خواهم
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <p className="work-note">
              نمونه‌های بیشتری هم دارم که به‌خاطر قرارداد مشتری نمی‌توانم عمومی نشان بدهم؛ در گفت‌وگو
              نشانت می‌دهم.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}

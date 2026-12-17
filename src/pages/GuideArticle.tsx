import { guides, site } from '../content';
import { Arrow } from '../components/Icons';
import { PageHero, PageShell, CtaBand } from './Page';
import { formatFaDate } from '../lib/date';

export function GuideArticlePage({ slug }: { slug: string }) {
  const article = guides.find((g) => g.slug === slug);
  if (!article) return null;

  const others = guides.filter((g) => g.slug !== article.slug);

  return (
    <PageShell
      crumbs={[
        { name: 'خانه', href: '/' },
        { name: 'راهنما', href: '/guide' },
        { name: article.title, href: `/guide/${article.slug}` },
      ]}
    >
      <PageHero eyebrow="نوشتهٔ راهنما" title={article.title} lead={article.desc} />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <article className="card page-article">
            <p className="guide-meta">
              <span>حدود {article.minutes.toLocaleString('fa-IR')} دقیقه خواندن</span>
              <span aria-hidden="true">·</span>
              <span>{site.ownerName}</span>
              <span aria-hidden="true">·</span>
              <span>انتشار: <time dateTime={article.published}>{formatFaDate(article.published)}</time></span>
              <span aria-hidden="true">·</span>
              <span>آخرین ویرایش: <time dateTime={article.updated}>{formatFaDate(article.updated)}</time></span>
            </p>
            <p className="guide-intro">{article.intro}</p>
            {article.sections.map((s) => (
              <div className="guide-section" key={s.h}>
                <h2>{s.h}</h2>
                {s.p.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                {s.list && (
                  <ul>
                    {s.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            {article.faqs && article.faqs.length > 0 && (
              <div className="guide-section">
                <h2>پرسش‌های متداول</h2>
                {article.faqs.map((f) => (
                  <div key={f.q} style={{ marginTop: 18 }}>
                    <h3>{f.q}</h3>
                    <p>{f.a}</p>
                  </div>
                ))}
              </div>
            )}
          </article>

          {article.links && article.links.length > 0 && (
            <div className="page-split" style={{ marginTop: 36 }}>
              <div className="reveal">
                <h2 className="section-title sub-title">پیوندهای مرتبط</h2>
                <ul className="page-links">
                  {article.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href}>
                        {l.label} <Arrow size={16} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="page-split" style={{ marginTop: 36 }}>
            <div className="reveal">
              <h2 className="section-title sub-title">نوشته‌های دیگر</h2>
              <ul className="page-links">
                {others.map((g) => (
                  <li key={g.slug}>
                    <a href={`/guide/${g.slug}`}>
                      {g.title} <Arrow size={16} />
                    </a>
                  </li>
                ))}
                <li>
                  <a href="/guide">
                    همهٔ نوشته‌های راهنما <Arrow size={16} />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <CtaBand />
    </PageShell>
  );
}

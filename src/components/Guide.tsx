// صفحهٔ راهنما: فهرست نوشته‌ها. متن کامل هر نوشته یک صفحهٔ جدا دارد.
import { guides } from '../content';
import { Arrow } from './Icons';
import { PageHero, PageShell, CtaBand } from '../pages/Page';
import { formatFaDate } from '../lib/date';

const guideGroups = [
  {
    title: 'پیش از سفارش و قیمت',
    slugs: ['before-order', 'site-contract', 'corporate-site-pages', 'telegram-bot-guide', 'ui-ux-design', 'price', 'price-1405', 'wordpress-vs-custom', 'app-vs-website', 'shop-checklist'],
  },
  {
    title: 'پس از تحویل و دیده‌شدن',
    slugs: ['after-launch', 'local-seo', 'site-maintenance'],
  },
];

export function Guide() {
  const bySlug = Object.fromEntries(guides.map((g) => [g.slug, g]));

  return (
    <PageShell
      crumbs={[
        { name: 'خانه', href: '/' },
        { name: 'راهنما', href: '/guide' },
      ]}
    >
      <PageHero
        eyebrow="راهنمای سفارش"
        title="پیش از سفارش، این مطالب را بخوانید"
        lead="چند نوشتهٔ کوتاه، بدون اصطلاح فنی. هر کدام به یک پرسش واقعی پاسخ می‌دهد که بیشتر مشتری‌ها پیش از شروع مطرح می‌کنند."
      />

      {guideGroups.map((group) => {
        const items = group.slugs.map((s) => bySlug[s]).filter(Boolean);
        if (items.length === 0) return null;
        return (
          <section className="section" style={{ paddingTop: 0 }} key={group.title}>
            <div className="shell">
              <h2 className="section-title sub-title" style={{ marginBottom: 20 }}>
                {group.title}
              </h2>
              <div className="grid-3">
                {items.map((g) => (
                  <article className="card guide-card" key={g.slug}>
                    <h2>
                      <a href={`/guide/${g.slug}`}>{g.title}</a>
                    </h2>
                    <p className="guide-meta">
                      <span>حدود {g.minutes.toLocaleString('fa-IR')} دقیقه خواندن</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatFaDate(g.published)}</span>
                      {g.updated !== g.published && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>آخرین ویرایش: {formatFaDate(g.updated)}</span>
                        </>
                      )}
                    </p>
                    <p>{g.desc}</p>
                    <a href={`/guide/${g.slug}`} className="btn-ghost" style={{ paddingInline: 0 }}>
                      خواندن نوشته <Arrow size={16} />
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      <CtaBand />
    </PageShell>
  );
}
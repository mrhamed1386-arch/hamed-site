// صفحهٔ راهنما: فهرست نوشته‌ها. متن کامل هر نوشته یک صفحهٔ جدا دارد.
import { guides } from '../content';
import { Arrow } from './Icons';
import { PageHero, PageShell, CtaBand } from '../pages/Page';

export function Guide() {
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

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <div className="grid-3">
            {guides.map((g) => (
              <article className="card guide-card" key={g.slug}>
                <h2>
                  <a href={`/guide/${g.slug}`}>{g.title}</a>
                </h2>
                <p className="guide-meta">
                  <span>حدود {g.minutes.toLocaleString('fa-IR')} دقیقه خواندن</span>
                  <span aria-hidden="true">·</span>
                  <span>حامد احمدی</span>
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

      <CtaBand />
    </PageShell>
  );
}

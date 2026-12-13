import { caseStudies, groupForService, processSteps, services, tiers } from '../content';
import { ServiceGlyph, Arrow } from '../components/Icons';
import { SeoGuide } from '../components/SeoGuide';
import { PageHero, PageShell, CtaBand } from './Page';

const listCrumbs = [
  { name: 'خانه', href: '/' },
  { name: 'خدمات', href: '/services' },
];

// فهرست همهٔ خدمت‌ها؛ هر کارت به صفحهٔ همان خدمت می‌رود.
export function ServicesPage() {
  return (
    <PageShell crumbs={listCrumbs}>
      <PageHero
        eyebrow="خدمات"
        title="شش خدمت، هر کدام در یک صفحهٔ جدا"
        lead="برای هر خدمت توضیح داده شده که چه چیزی تحویل می‌گیرید، برای چه کاری مناسب است و از چه بستهٔ قیمتی شروع می‌شود."
      />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <div className="grid-3">
            {services.map((s) => (
              <article className="card reveal" key={s.slug}>
                <span className="icon-box" aria-hidden="true">
                  <ServiceGlyph name={s.icon} />
                </span>
                <h2 style={{ fontSize: '1.15rem' }}>{s.title}</h2>
                <p>{s.desc}</p>
                <p className="fit">مناسب برای: {s.fit}</p>
                <a href={`/services/${s.slug}`} className="btn-ghost" style={{ paddingInline: 0 }}>
                  جزئیات این خدمت <Arrow size={16} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <SeoGuide />

      <CtaBand />
    </PageShell>
  );
}

export function ServicePage({ slug }: { slug: string }) {
  const service = services.find((s) => s.slug === slug);
  if (!service) return null;

  const tier = tiers.find((t) => t.name === service.tier);
  const group = groupForService(service.slug);
  const related = group ? caseStudies.filter((c) => c.group === group).slice(0, 3) : [];

  return (
    <PageShell
      crumbs={[
        { name: 'خانه', href: '/' },
        { name: 'خدمات', href: '/services' },
        { name: service.title, href: `/services/${service.slug}` },
      ]}
    >
      <PageHero
        eyebrow="خدمات"
        title={service.title}
        lead={service.intro}
        extra={
          <div className="refer-actions" style={{ marginTop: 22, justifyContent: 'flex-start' }}>
            <a href="/order" className="btn btn-primary">
              سفارش این خدمت
            </a>
            <a href="/pricing" className="btn btn-secondary">
              دیدن قیمت‌ها
            </a>
          </div>
        }
      />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <div className="page-split">
            <div className="reveal">
              <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
                چه چیزی تحویل می‌گیرید
              </h2>
              <ul className="about-points" style={{ marginTop: 18 }}>
                {service.bullets.map((b) => (
                  <li key={b}>
                    <span aria-hidden="true">✓</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <aside className="card reveal">
              <h2 style={{ fontSize: '1.1rem' }}>خلاصه</h2>
              <dl className="page-facts">
                <dt>مناسب برای</dt>
                <dd>{service.fit}</dd>
                <dt>بستهٔ قیمتی</dt>
                <dd>
                  {service.tier}
                  {tier ? ` — از ${tier.price} ${tier.priceNote}` : ''}
                </dd>
                <dt>زمان تحویل</dt>
                <dd>{tier ? tier.delivery : 'در پیشنهاد مکتوب مشخص می‌شود'}</dd>
                <dt>پشتیبانی</dt>
                <dd>۶ ماه (قابل تمدید)</dd>
              </dl>
              <a href="/pricing" className="btn-ghost" style={{ paddingInline: 0 }}>
                مقایسهٔ سه بسته <Arrow size={16} />
              </a>
            </aside>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="head reveal">
            <p className="eyebrow">فرایند</p>
            <h2 className="section-title">از پیام اول تا تحویل</h2>
          </div>
          <div className="steps">
            {processSteps.map((s, i) => (
              <div className="step reveal" key={s.title}>
                <span className="step-num" aria-hidden="true">
                  {['۱', '۲', '۳', '۴', '۵'][i]}
                </span>
                <h3>{s.title}</h3>
                <p className="what">{s.what}</p>
                <span className="time">{s.time}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="shell">
            <div className="head reveal">
              <p className="eyebrow">نمونه‌کار</p>
              <h2 className="section-title">نمونه‌های نزدیک به این خدمت</h2>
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
          </div>
        </section>
      )}

      <CtaBand title={`${service.title} را شروع کنیم؟`} />
    </PageShell>
  );
}

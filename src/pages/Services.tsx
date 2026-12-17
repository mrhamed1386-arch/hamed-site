import { useState } from 'react';
import { caseStudies, groupForService, processSteps, services, tiers } from '../content';
import { ServiceGlyph, Arrow, Chevron } from '../components/Icons';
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
        eyebrow="آنچه انجام می‌دهم"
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
                <h2>{s.title}</h2>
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

// پرسش‌های متداول مخصوص یک خدمت؛ همان ظاهر بخش سؤال‌های سایت.
function ServiceFaq({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="section">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">سؤال‌های متداول</p>
          <h2 className="section-title">{title}</h2>
        </div>

        <div className="faq reveal">
          {items.map((f, i) => {
            const isOpen = open === i;
            return (
              <div className="faq-item" key={f.q}>
                <button
                  type="button"
                  className="faq-q"
                  aria-expanded={isOpen}
                  aria-controls={`service-faq-a-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span>{f.q}</span>
                  <Chevron className="chev" />
                </button>
                <div
                  className={`faq-a${isOpen ? ' is-open' : ''}`}
                  id={`service-faq-a-${i}`}
                  aria-hidden={!isOpen}
                >
                  <div className="faq-a-inner">
                    <p>{f.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ServicePage({ slug }: { slug: string }) {
  const service = services.find((s) => s.slug === slug);
  if (!service) return null;

  const detail = service.detail;
  const heading = service.heading ?? service.title;
  const steps = detail?.steps ?? service.steps ?? processSteps;
  const tier = tiers.find((t) => t.name === service.tier);
  const group = groupForService(service.slug);
  const related = group ? caseStudies.filter((c) => c.group === group).slice(0, 3) : [];
  const samples = (service.samples ?? [])
    .map((s) => caseStudies.find((c) => c.slug === s))
    .filter((c): c is (typeof caseStudies)[number] => Boolean(c));

  return (
    <PageShell
      crumbs={[
        { name: 'خانه', href: '/' },
        { name: 'خدمات', href: '/services' },
        { name: heading, href: `/services/${service.slug}` },
      ]}
    >
      <PageHero
        eyebrow="جزئیات خدمت"
        title={heading}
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
              <h2 className="section-title sub-title">چه چیزی تحویل می‌گیرید</h2>
              <ul
                className={`about-points${detail ? ' about-points--top' : ''}`}
                style={{ marginTop: 18 }}
              >
                {service.bullets.map((b) => (
                  <li key={b}>
                    <span aria-hidden="true">✓</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <aside className="card reveal">
              <h2 className="panel-title">خلاصه</h2>
              <dl className="page-facts">
                <dt>مناسب برای</dt>
                <dd>{service.fit}</dd>
                <dt>بستهٔ قیمتی</dt>
                <dd>
                  {service.tier}
                  {tier
                    ? tier.price === 'برآورد اختصاصی'
                      ? ` — ${tier.price}، ${tier.priceNote}`
                      : ` — ${tier.price} ${tier.priceNote}`
                    : ''}
                </dd>
                <dt>زمان تحویل</dt>
                <dd>{tier ? tier.delivery : 'در پیشنهاد مکتوب مشخص می‌شود'}</dd>
                <dt>پشتیبانی</dt>
                <dd>۶ ماه رایگان (قابل تمدید)</dd>
              </dl>
              <a href="/pricing" className="btn-ghost" style={{ paddingInline: 0 }}>
                مقایسهٔ سه بسته <Arrow size={16} />
              </a>
            </aside>
          </div>
        </div>
      </section>

      {detail && (
        <section className="section">
          <div className="shell">
            <div className="head reveal">
              <p className="eyebrow">امکانات</p>
              <h2 className="section-title">{detail.featuresTitle}</h2>
            </div>
            <div className="grid-3">
              {detail.features.map((f) => (
                <article className="card reveal" key={f.title}>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {detail?.scope && (
        <section className="section">
          <div className="shell">
            <div className="head reveal">
              <p className="eyebrow">محدودهٔ کار</p>
              <h2 className="section-title">چه چیزهایی شامل این خدمت است؟</h2>
              <p className="section-lead">
                برای اینکه از ابتدا انتظار روشنی وجود داشته باشد، موارد داخل و خارج از محدودهٔ این
                خدمت را ببینید. جزئیات دقیق در پیشنهاد مکتوب مشخص می‌شود.
              </p>
            </div>
            <div className="compare-grid">
              <article className="card reveal">
                <span className="badge">شامل می‌شود</span>
                <h3>در محدودهٔ این خدمت</h3>
                <ul className="about-points about-points--top" style={{ marginTop: 14 }}>
                  {detail.scope.included.map((item) => (
                    <li key={item}>
                      <span aria-hidden="true">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
              <article className="card reveal">
                <span className="badge badge-muted">شامل نمی‌شود</span>
                <h3>جداگانه یا خارج از محدوده</h3>
                <ul className="about-points about-points--top" style={{ marginTop: 14 }}>
                  {detail.scope.excluded.map((item) => (
                    <li key={item}>
                      <span aria-hidden="true">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="shell">
          <div className="head reveal">
            <p className="eyebrow">فرایند</p>
            <h2 className="section-title">از پیام اول تا تحویل</h2>
          </div>
          <div className="steps">
            {steps.map((s, i) => (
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

      {detail && (
        <section className="section">
          <div className="shell">
            <div className="head reveal">
              <p className="eyebrow">قیمت</p>
              <h2 className="section-title">{detail.priceTitle}</h2>
              <p className="section-lead">{detail.priceLead}</p>
            </div>
            <div className="guide-text reveal">
              <ul>
                {detail.priceFactors.map((f) => (
                  <li key={f.term}>
                    <b>{f.term}:</b> {f.text}
                  </li>
                ))}
              </ul>
              <p>
                برای دیدن بسته‌ها به <a href="/pricing">صفحهٔ قیمت</a> بروید یا مستقیم{' '}
                <a href="/order">فرم سفارش</a> را پر کنید. اگر می‌خواهید بدانید قیمت سایت از چه
                اجزایی ساخته می‌شود، <a href="/guide/price">راهنمای قیمت</a> را بخوانید. برای روشن‌شدن
                محدوده، زمان و هزینه، <a href="/guide/site-contract">راهنمای قرارداد طراحی سایت</a> هم
                مفید است.
              </p>
            </div>
          </div>
        </section>
      )}

      {detail && (
        <section className="section">
          <div className="shell">
            <div className="head reveal">
              <p className="eyebrow">مقایسه</p>
              <h2 className="section-title">{detail.compare.title}</h2>
            </div>
            <div className="compare-grid">
              <article className="card reveal">
                <span className="badge">{detail.compare.left.badge}</span>
                <h3>{detail.compare.left.title}</h3>
                <ul className="about-points about-points--top" style={{ marginTop: 14 }}>
                  {detail.compare.left.points.map((p) => (
                    <li key={p}>
                      <span aria-hidden="true">✓</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </article>
              <article className="card reveal">
                <span className="badge badge-muted">{detail.compare.right.badge}</span>
                <h3>{detail.compare.right.title}</h3>
                <ul className="about-points about-points--top" style={{ marginTop: 14 }}>
                  {detail.compare.right.points.map((p) => (
                    <li key={p}>
                      <span aria-hidden="true">•</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
            <div className="guide-text reveal">
              <p>{detail.compare.note}</p>
            </div>
          </div>
        </section>
      )}

      {detail && (
        <section className="section">
          <div className="shell">
            <div className="page-split">
              <div className="reveal">
                <h2 className="section-title sub-title">{detail.checklistTitle}</h2>
                <ul className="about-points about-points--top" style={{ marginTop: 18 }}>
                  {detail.checklist.map((c) => (
                    <li key={c}>
                      <span aria-hidden="true">✓</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
                <p className="section-lead" style={{ marginTop: 18 }}>
                  لازم نیست همهٔ این موارد از ابتدا کامل باشد. در{' '}
                  <a href="/guide/before-order">راهنمای پیش از سفارش</a> توضیح داده شده چه چیزی را
                  چطور آماده کنید.
                </p>
              </div>

              <aside className="card reveal">
                <h2 className="panel-title">خدمات و راهنمای مرتبط</h2>
                <ul className="page-links">
                  {detail.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href}>
                        {l.label} <Arrow size={14} />
                      </a>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          </div>
        </section>
      )}

      {samples.length > 0 && (
        <section className="section">
          <div className="shell">
            <div className="head reveal">
              <p className="eyebrow">نمونه‌های نمایشی</p>
              <h2 className="section-title">نمونه‌هایی از رابط کاربری و ظاهر سایت</h2>
              <p className="section-lead">
                این نمونه‌ها برای نمایش ظاهر و امکانات ساخته شده‌اند و پروژهٔ واقعی مشتری نیستند.
                هر کدام را می‌توانید باز کنید و بررسی کنید.
              </p>
            </div>
            <div className="grid-3">
              {samples.map((c) => (
                <article className="card reveal" key={c.slug}>
                  <span className="badge badge-muted">پروژهٔ نمایشی</span>{' '}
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

      {related.length > 0 && (
        <section className="section">
          <div className="shell">
            <div className="head reveal">
              <p className="eyebrow">{detail ? 'نمونه‌های نمایشی' : 'نمونه‌کار'}</p>
              <h2 className="section-title">
                {detail ? 'پروژه‌های نمایشی نزدیک به این خدمت' : 'نمونه‌های نزدیک به این خدمت'}
              </h2>
              {detail && (
                <p className="section-lead">
                  این نمونه‌ها برای نمایش ظاهر و امکانات ساخته شده‌اند و پروژهٔ واقعی مشتری نیستند.
                  هر کدام را می‌توانید باز کنید و بررسی کنید.
                </p>
              )}
            </div>
            <div className="grid-3">
              {related.map((c) => (
                <article className="card reveal" key={c.slug}>
                  {detail && <span className="badge badge-muted">پروژهٔ نمایشی</span>}{' '}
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

      {detail && <ServiceFaq title={detail.faqTitle} items={detail.faqs} />}

      <CtaBand title={`${heading} را شروع کنیم؟`} />
    </PageShell>
  );
}

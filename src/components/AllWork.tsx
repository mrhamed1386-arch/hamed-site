import { useState } from 'react';
import { caseGroups, caseStudies } from '../content';
import { Arrow } from './Icons';
import { PageHero, PageShell, CtaBand } from '../pages/Page';

const faNum = (n: number) => n.toLocaleString('fa-IR');

// سه دستهٔ مستقل صفحهٔ نمونه‌کارها. توضیح‌ها کوتاه‌اند و در بالای صفحه کامل دیده می‌شوند.
const categories = [
  {
    id: 'demo',
    title: 'پروژه‌های نمایشی',
    badge: 'پروژهٔ نمایشی',
    count: '۸ نمونه',
    desc: 'این پروژه‌ها نمونه‌های آزمایشی هستند که با هدف نمایش توانایی طراحی و توسعه، بررسی ایده‌ها و ارائه نمونه‌ای از قابلیت‌های قابل‌پیاده‌سازی ساخته شده‌اند. این موارد پروژه‌های واقعی مشتریان نیستند.',
    cta: 'رفتن به پروژه‌های نمایشی',
  },
  {
    id: 'personal',
    title: 'پروژه‌های شخصی',
    badge: 'پروژهٔ شخصی',
    count: '۱ پروژه',
    desc: 'پروژه‌های شخصی، محصولاتی هستند که با هدف یادگیری، تجربه عملی و توسعه مستقل ساخته‌ام؛ نه به سفارش مشتری. وب‌سایت حاضر نیز یکی از این پروژه‌هاست.',
    cta: 'رفتن به پروژه‌های شخصی',
  },
  {
    id: 'client',
    title: 'پروژه‌های مشتریان',
    badge: 'پروژهٔ مشتریان',
    count: '۰ پروژه',
    desc: 'هنوز پروژه‌ای برای مشتری در این بخش ثبت نشده است. با شروع همکاری‌های واقعی، نمونه‌کارهای اجراشده با اجازه مشتریان در این قسمت قرار خواهند گرفت.',
    cta: 'رفتن به پروژه‌های مشتریان',
  },
] as const;

const [demoCat, personalCat, clientCat] = categories;

export function AllWork() {
  const [group, setGroup] = useState<string>('all');

  const list = caseStudies.filter((c) => group === 'all' || c.group === group);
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
        eyebrow="نمونه‌کارها"
        title="پروژه‌ها در سه دستهٔ جدا"
        lead="در این صفحه سه دسته داریم: پروژه‌های نمایشی، پروژه‌های شخصی و پروژه‌های مشتریان. توضیح هر دسته را پایین می‌خوانید و کارهای همان دسته را می‌بینید."
      />

      <section className="section" style={{ paddingTop: 0, paddingBottom: 0 }}>
        <div className="shell">
          <nav className="work-cats" aria-label="دسته‌بندی پروژه‌ها">
            {categories.map((cat) => (
              <a className="card work-cat-card reveal" href={`#${cat.id}`} key={cat.id}>
                <div className="case-meta">
                  <span className="badge">{cat.badge}</span>
                  <span className="badge badge-muted">{cat.count}</span>
                </div>
                <h2>{cat.title}</h2>
                <p>{cat.desc}</p>
                <span className="work-cat-link">
                  {cat.cta}
                  <Arrow size={15} />
                </span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="section work-block" id="demo">
        <div className="shell">
          <div className="work-cat-head reveal">
            <div className="case-meta">
              <span className="badge">{demoCat.badge}</span>
              <span className="badge badge-muted">{faNum(caseStudies.length)} نمونه</span>
            </div>
            <h2 className="section-title">{demoCat.title}</h2>
            <p className="work-cat-desc">{demoCat.desc}</p>
          </div>

          <div className="work-filter" role="group" aria-label="دسته‌بندی نمونه‌های نمایشی">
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
                  <span className="badge badge-muted">پروژهٔ نمایشی (دمو)</span>
                </div>
                <h3>
                  <a href={`/work/${c.slug}`}>{c.title}</a>
                </h3>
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
        </div>
      </section>

      <section className="section work-block" id="personal">
        <div className="shell">
          <div className="work-cat-head reveal">
            <div className="case-meta">
              <span className="badge">{personalCat.badge}</span>
              <span className="badge badge-muted">{personalCat.count}</span>
            </div>
            <h2 className="section-title">{personalCat.title}</h2>
            <p className="work-cat-desc">{personalCat.desc}</p>
          </div>

          <div className="grid-3 work-all">
            <article className="card work-personal reveal">
              <div className="case-meta">
                <span className="badge">پروژهٔ شخصی</span>
                <span className="badge badge-muted">وب‌سایت</span>
              </div>
              <h3>وب‌سایت حاضر (همین سایت)</h3>
              <p>
                این وب‌سایت، پروژهٔ شخصی من است که با هدف یادگیری، تجربه عملی و توسعهٔ مستقل ساخته
                شده است؛ نه به سفارش مشتری. طراحی، متن‌ها و کد این سایت را خودم انجام داده‌ام و
                صفحه‌های قیمت، نمونه‌کارها و فرم سفارش آن فعال است.
              </p>
              <div className="tags">
                <span className="tag">طراحی و توسعهٔ شخصی</span>
                <span className="tag">وب‌سایت</span>
              </div>
              <div className="case-foot">
                <a href="/" className="btn-ghost">
                  مشاهدهٔ این سایت <Arrow size={16} />
                </a>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="section work-block" id="client">
        <div className="shell">
          <div className="work-cat-head reveal">
            <div className="case-meta">
              <span className="badge">{clientCat.badge}</span>
              <span className="badge badge-muted">{clientCat.count}</span>
            </div>
            <h2 className="section-title">{clientCat.title}</h2>
            <p className="work-cat-desc">{clientCat.desc}</p>
          </div>

          <div className="work-empty reveal">
            <p className="work-empty-title">هنوز پروژه‌ای برای مشتری ثبت نشده است</p>
            <p>
              با شروع همکاری‌های واقعی، نمونه‌کارهای اجراشده با اجازهٔ مشتریان در این قسمت قرار
              خواهند گرفت.
            </p>
          </div>
        </div>
      </section>

      <CtaBand />
    </PageShell>
  );
}

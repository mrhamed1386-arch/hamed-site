import { caseStudies } from '../content';
import { Arrow } from './Icons';

function Thumb({ tone }: { tone: 'shop' | 'app' | 'bot' }) {
  return (
    <div className="thumb" data-tone={tone} aria-hidden="true">
      <div className="thumb-bar">
        <i />
        <i />
        <i />
      </div>
      <div className="thumb-rows">
        <i />
        <i />
        <i />
      </div>
      <div className="thumb-grid">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

export function Work() {
  const [featured, ...rest] = caseStudies;

  return (
    <section className="section" id="work">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">نمونه‌کار</p>
          <h2 className="section-title">مشکل، کاری که کردم، نتیجه</h2>
          <p className="section-lead">
            اسکرین‌شات ثابت می‌کند طراحی بلدم؛ این‌ها نشان می‌دهند چه مشکلی حل شده.
          </p>
        </div>

        <div className="case-list">
          <article className="case-featured reveal">
            <Thumb tone={featured.tone} />
            <div>
              <div className="case-meta">
                <span className="badge">{featured.category}</span>
                <span>{featured.duration}</span>
                <span aria-hidden="true">·</span>
                <span>{featured.role}</span>
              </div>
              <h3 className="case-title">{featured.title}</h3>
              <p className="case-problem">{featured.problem}</p>
              <ul className="case-actions">
                {featured.actions.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
              <div className="metrics">
                {featured.results.map((r) => (
                  <span className="metric" key={r}>
                    {r}
                  </span>
                ))}
              </div>
              <div className="case-foot">
                <a href="#order" className="btn btn-secondary">
                  پروژه‌ای مثل این می‌خواهم
                </a>
                <span className="badge badge-muted">نمونه نمایشی</span>
              </div>
            </div>
          </article>

          <div className="grid-3">
            {rest.map((c) => (
              <article className="card reveal" key={c.title}>
                <Thumb tone={c.tone} />
                <div className="case-meta" style={{ marginTop: 14 }}>
                  <span className="badge">{c.category}</span>
                  <span>{c.duration}</span>
                </div>
                <h3>{c.title}</h3>
                <p>{c.problem}</p>
                <div className="metrics">
                  {c.results.map((r) => (
                    <span className="metric" key={r}>
                      {r}
                    </span>
                  ))}
                </div>
                <div className="case-foot">
                  <span className="badge badge-muted">نمونه نمایشی</span>
                  <a href="#order" className="btn-ghost">
                    درخواست مشابه <Arrow size={16} />
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="case-small reveal">
            <Thumb tone="shop" />
            <div>
              <p className="muted" style={{ fontSize: 12 }}>
                نمونه‌های بیشتر
              </p>
              <p className="secondary" style={{ fontSize: 14 }}>
                سایت‌های معرفی، فروشگاه‌های کوچک و ربات‌های پشتیبانی — چند نمونه دیگر در گفت‌وگو
                نشان می‌دهم.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

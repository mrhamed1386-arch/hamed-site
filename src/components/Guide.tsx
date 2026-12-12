// صفحهٔ راهنما: سه نوشتهٔ کوتاه و واقعی برای کسی که هنوز تصمیم نگرفته.
// این صفحه برای گوگل هم ساخته شده است: هر نوشته آدرس جدا و دادهٔ ساختاریافته دارد.

import { guides, site } from '../content';

export function Guide() {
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
              <p className="eyebrow">راهنما</p>
              <h1 className="section-title">پیش از سفارش، این مطالب را مطالعه کنید</h1>
              <p className="section-lead">
                سه نوشتهٔ کوتاه، بدون اصطلاح فنی. هر کدام به یک پرسش واقعی پاسخ می‌دهد که بیشتر
                مشتری‌ها پیش از شروع مطرح می‌کنند.
              </p>
            </div>

            <nav className="guide-jump" aria-label="فهرست نوشته‌ها">
              {guides.map((g) => (
                <a key={g.slug} href={`#${g.slug}`}>
                  {g.title}
                </a>
              ))}
            </nav>

            <div className="guide-list">
              {guides.map((g) => (
                <article className="card guide-card" id={g.slug} key={g.slug}>
                  <h2>{g.title}</h2>
                  <p className="guide-meta">
                    <span>حدود {g.minutes.toLocaleString('fa-IR')} دقیقه خواندن</span>
                    <span aria-hidden="true">·</span>
                    <span>حامد احمدی</span>
                  </p>
                  <p className="guide-intro">{g.intro}</p>
                  {g.sections.map((s) => (
                    <div className="guide-section" key={s.h}>
                      <h3>{s.h}</h3>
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
                </article>
              ))}
            </div>

            <div className="guide-cta reveal">
              <p>
                پرسش شما بی‌پاسخ نماند؟ یک پیام ارسال کنید؛ بدون هزینه و بدون تعهد پاسخ داده می‌شود.
              </p>
              <div className="refer-actions">
                <a className="btn btn-primary" href="/#order">
                  ثبت درخواست
                </a>
                <a
                  className="btn btn-secondary"
                  href={site.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  پرسش در تلگرام
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

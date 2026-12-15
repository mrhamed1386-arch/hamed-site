import type { ReactNode } from 'react';
import { useReveal } from '../lib/reveal';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { FloatContact } from '../components/FloatContact';
import { ScrollFx } from '../components/ScrollFx';
import { Arrow } from '../components/Icons';

export type Crumb = { name: string; href: string };

// قالب مشترک همهٔ صفحه‌ها: سرصفحه، محتوا، فوتر.
export function PageShell({ crumbs, children }: { crumbs?: Crumb[]; children: ReactNode }) {
  // محتوای صفحه بعد از سوارشدن دیده می‌شود؛ انیمیشن باید از همین‌جا شروع شود.
  useReveal(60);
  return (
    <>
      <a href="#main" className="skip-link">
        رفتن به محتوا
      </a>
      <ScrollFx />
      <Header />
      <main id="main" tabIndex={-1}>
        <div className="scroll-glow" aria-hidden="true" />
        {crumbs && crumbs.length > 1 && (
          <div className="shell">
            <nav className="crumbs" aria-label="مسیر صفحه">
              {crumbs.map((c, i) => (
                <span key={c.href}>
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {i === crumbs.length - 1 ? (
                    <span aria-current="page">{c.name}</span>
                  ) : (
                    <a href={c.href}>{c.name}</a>
                  )}
                </span>
              ))}
            </nav>
          </div>
        )}
        {children}
      </main>
      <Footer />
      <FloatContact />
    </>
  );
}

export function PageHero({
  eyebrow,
  title,
  lead,
  extra,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  extra?: ReactNode;
}) {
  return (
    <section className="section page-hero">
      <div className="shell">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="section-title">{title}</h1>
        {lead && <p className="section-lead">{lead}</p>}
        {extra}
      </div>
    </section>
  );
}

// دعوت پایانی صفحه‌های داخلی.
export function CtaBand({
  title = 'قدم اول، یک پیام کوتاه است',
  text = 'پرسش خود را بنویسید یا فرم سفارش را تکمیل کنید. پیش از تأیید شما هیچ هزینه‌ای آغاز نمی‌شود.',
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="section">
      <div className="shell">
        <div className="page-cta">
          <h2 className="section-title">{title}</h2>
          <p className="section-lead" style={{ marginInline: 'auto' }}>
            {text}
          </p>
          <div className="refer-actions">
            <a href="/order" className="btn btn-primary">
              ثبت سفارش
            </a>
            <a href="/contact" className="btn btn-secondary">
              راه‌های ارتباط <Arrow size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { faqs } from '../content';
import { Chevron } from './Icons';

type FaqItem = { q: string; a: string };

export function Faq({
  items = faqs,
  title = 'پرسش‌هایی که پیش از سفارش مطرح می‌شود',
  eyebrow = 'سؤال‌های متداول',
  id = 'faq',
}: { items?: FaqItem[]; title?: string; eyebrow?: string; id?: string } = {}) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="section" id={id}>
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">{eyebrow}</p>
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
                  aria-controls={`${id}-a-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span>{f.q}</span>
                  <Chevron className="chev" />
                </button>
                <div
                  className={`faq-a${isOpen ? ' is-open' : ''}`}
                  id={`${id}-a-${i}`}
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

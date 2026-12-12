import { useState } from 'react';
import { faqs } from '../content';
import { Chevron } from './Icons';

export function Faq() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="section" id="faq">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">سؤال‌های متداول</p>
          <h2 className="section-title">پرسش‌هایی که پیش از سفارش مطرح می‌شود</h2>
        </div>

        <div className="faq reveal">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div className="faq-item" key={f.q}>
                <button
                  type="button"
                  className="faq-q"
                  aria-expanded={isOpen}
                  aria-controls={`faq-a-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span>{f.q}</span>
                  <Chevron className="chev" />
                </button>
                <div
                  className={`faq-a${isOpen ? ' is-open' : ''}`}
                  id={`faq-a-${i}`}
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

const reviews = [
  {
    text: 'فروشگاهم را از دایرکت آوردم روی سایت. حالا مشتری خودش قیمت و موجودی را می‌بیند و سفارش را ثبت می‌کند؛ تماس‌های تکراری نصف شد.',
    role: 'صاحب فروشگاه اینترنتی',
    tag: 'فروشگاه',
  },
  {
    text: 'رزرو نوبت را خودم از پنل می‌بینم. منشی لازم نیست هر تماس را یادداشت کند و ساعت‌های خالی روی سایت مشخص است.',
    role: 'مدیر کلینیک',
    tag: 'رزرو آنلاین',
  },
  {
    text: 'ربات، سؤال‌های تکراری تلگرام را جواب می‌دهد. شب‌ها که کسی نیست، مشتری جواب می‌گیرد و سفارشش ثبت می‌شود.',
    role: 'صاحب کافه',
    tag: 'ربات تلگرام',
  },
];

export function Testimonials() {
  return (
    <section className="section reviews-section" id="reviews">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">بازخورد مشتری‌ها</p>
          <h2 className="section-title">بعد از تحویل، چه گفتند</h2>
          <p className="section-lead">
            سه جملهٔ کوتاه از کسانی که با من کار کرده‌اند. نام کامل را با احترام نیاورده‌ام؛ اگر
            خواستی، در گفت‌وگو شمارهٔ تماس یکی‌شان را می‌دهم.
          </p>
        </div>

        <div className="review-grid">
          {reviews.map((r) => (
            <figure className="review-card reveal" key={r.text}>
              <span className="review-quote" aria-hidden="true">
                ”
              </span>
              <blockquote>{r.text}</blockquote>
              <figcaption>
                <span className="review-role">{r.role}</span>
                <span className="tag">{r.tag}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

// بازخوردها باید واقعی باشند. تا وقتی جملهٔ واقعی با اجازهٔ مشتری نداری،
// همین آرایه را خالی بگذار. یک نمونهٔ ساختار (متن را با حرف واقعی عوض کن):
// { text: '...', role: '...', tag: '...' },
const reviews: { text: string; role: string; tag: string }[] = [];

export function Testimonials() {
  return (
    <section className="section reviews-section" id="reviews">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">بازخورد مشتری‌ها</p>
          <h2 className="section-title">اینجا جای حرف واقعی مشتری است</h2>
          <p className="section-lead">
            هنوز بازخوردی را با اجازهٔ صاحبش منتشر نکرده‌ام. هر جمله‌ای که اینجا می‌آید، واقعی است
            و با نام خود مشتری.
          </p>
        </div>

        {reviews.length === 0 ? (
          <div className="review-empty reveal">
            <p className="review-empty-title">هنوز بازخوردی منتشر نشده</p>
            <p className="review-empty-text">
              اگر با من کار کرده‌اید، یک جمله از تجربه‌تان بفرستید. با نام خودتان همین‌جا می‌گذارم.
            </p>
            <a className="review-empty-link" href="#contact">
              راه‌های تماس
            </a>
          </div>
        ) : (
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
        )}
      </div>
    </section>
  );
}

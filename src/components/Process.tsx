import { processSteps } from '../content';

export function Process() {
  return (
    <section className="section" id="process">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">فرایند</p>
          <h2 className="section-title">از پیام اول تا تحویل، در پنج مرحله</h2>
          <p className="section-lead">
            هیچ مرحله‌ای پنهان نیست؛ در هر هفته از روند کار آگاه هستید.
          </p>
        </div>

        <div className="steps">
          {processSteps.map((s, i) => (
            <div className="step reveal" key={s.title}>
              <span className="step-num" aria-hidden="true">
                {['۱', '۲', '۳', '۴', '۵'][i]}
              </span>
              <h3>{s.title}</h3>
              <p className="what">{s.what}</p>
              <p className="you">شما: {s.you}</p>
              <span className="time">{s.time}</span>
            </div>
          ))}
        </div>

        <p className="reveal" style={{ marginTop: 36 }}>
          <a href="/order" className="btn btn-primary">
            قدم اول، ارسال یک پیام است
          </a>
        </p>
      </div>
    </section>
  );
}

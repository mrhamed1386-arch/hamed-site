import { useState, type ReactElement } from 'react';
import { site } from '../content';
import { CopyIcon, MailIcon, TelegramIcon, WhatsAppIcon } from './Icons';

type Extra = {
  label: string;
  value: string;
  copyValue: string;
  href?: string;
};

type Channel = {
  key: string;
  label: string;
  value: string;
  valueNote?: string;
  copyValue: string;
  copyLabel: string;
  href: string;
  hint: string;
  Icon: (p: { size?: number }) => ReactElement;
  extras?: Extra[];
  qr?: string;
};

const channels: Channel[] = [
  {
    key: 'telegram',
    label: 'تلگرام',
    value: `@${site.telegramUsername}`,
    copyValue: `@${site.telegramUsername}`,
    copyLabel: 'کپی آیدی',
    href: `https://t.me/${site.telegramUsername}`,
    hint: 'سریع‌ترین راه؛ معمولاً همان روز جواب می‌دهم.',
    Icon: TelegramIcon,
  },
  {
    key: 'whatsapp',
    label: 'واتساپ',
    value: site.whatsappDisplay,
    valueNote: site.whatsappIntl,
    copyValue: `+${site.whatsappNumber}`,
    copyLabel: 'کپی شماره',
    href: site.whatsappUrl,
    hint: 'روی شماره یا آیدی بزن، یا کیوآرکد را با دوربین گوشی اسکن کن.',
    Icon: WhatsAppIcon,
    extras: [
      {
        label: 'آیدی واتساپ',
        value: `@${site.whatsappUsername}`,
        copyValue: site.whatsappUsername,
        href: site.whatsappUsernameUrl,
      },
    ],
    qr: site.whatsappQr,
  },
  {
    key: 'email',
    label: 'ایمیل',
    value: site.email,
    copyValue: site.email,
    copyLabel: 'کپی ایمیل',
    href: `mailto:${site.email}`,
    hint: 'برای فایل، پیشنهاد همکاری یا توضیح طولانی.',
    Icon: MailIcon,
  },
];

export function Contact() {
  const [copied, setCopied] = useState('');
  const [qrOpen, setQrOpen] = useState(false);

  const copy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(''), 1800);
    } catch {
      setCopied('');
    }
  };

  return (
    <section className="section contact-section" id="contact">
      <div className="shell">
        <div className="head reveal">
          <p className="eyebrow">ارتباط با ما</p>
          <h2 className="section-title">هر جوری راحت‌تری پیام بده</h2>
          <p className="section-lead">
            لازم نیست فرم پر کنی تا حرف بزنیم. هر کدام از این‌ها را که دوست داری انتخاب کن؛ پیام را
            خودم می‌خوانم و جواب می‌دهم.
          </p>
        </div>

        <div className="contact-grid">
          {channels.map((c) => (
            <article className={`contact-card reveal contact-card--${c.key}`} key={c.key}>
              <span className="contact-icon" aria-hidden="true">
                <c.Icon size={22} />
              </span>
              <p className="contact-label">{c.label}</p>
              <a
                className="contact-value"
                href={c.href}
                target="_blank"
                rel="noreferrer"
                dir="ltr"
              >
                <bdi>{c.value}</bdi>
              </a>
              {c.valueNote && (
                <p className="contact-intl">
                  بین‌المللی: <bdi dir="ltr">{c.valueNote}</bdi>
                </p>
              )}

              {c.extras?.map((x) => (
                <div className="contact-alt" key={x.label}>
                  <span className="contact-alt-label">{x.label}</span>
                  {x.href ? (
                    <a
                      className="contact-alt-value"
                      href={x.href}
                      target="_blank"
                      rel="noreferrer"
                      dir="ltr"
                    >
                      <bdi>{x.value}</bdi>
                    </a>
                  ) : (
                    <span className="contact-alt-value" dir="ltr">
                      <bdi>{x.value}</bdi>
                    </span>
                  )}
                  <button
                    type="button"
                    className="copy-chip"
                    onClick={() => copy(x.copyValue, `${c.key}-${x.label}`)}
                    aria-label={`کپی ${x.label}`}
                  >
                    <CopyIcon size={15} />
                    {copied === `${c.key}-${x.label}` ? 'کپی شد' : 'کپی'}
                  </button>
                </div>
              ))}

              <p className="contact-hint">{c.hint}</p>

              <div className="contact-actions">
                <a className="contact-go" href={c.href} target="_blank" rel="noreferrer">
                  باز کردن {c.label}
                </a>
                <button
                  type="button"
                  className="copy-chip"
                  onClick={() => copy(c.copyValue, c.key)}
                  aria-label={`کپی ${c.copyLabel}`}
                >
                  <CopyIcon size={15} />
                  {copied === c.key ? 'کپی شد' : c.copyLabel}
                </button>
                {c.qr && (
                  <button
                    type="button"
                    className="copy-chip"
                    onClick={() => setQrOpen((v) => !v)}
                    aria-expanded={qrOpen}
                  >
                    {qrOpen ? 'بستن کیوآرکد' : 'کیوآرکد'}
                  </button>
                )}
              </div>

              {c.qr && qrOpen && (
                <div className="qr-box">
                  <img src={c.qr} alt="کیوآرکد واتساپ" width={120} height={120} />
                  <p className="qr-note">
                    دوربین گوشی را بگیر روی کد؛ چت واتساپ با شماره درست باز می‌شود. لازم نیست شماره
                    را ذخیره کنی.
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>

        <div className="contact-note reveal">
          <p>
            <b>ساعت پاسخ‌گویی:</b> هر روز از ۱۰ صبح تا ۱۱ شب. اگر شب پیام بدهی، صبح اول وقت جواب
            می‌گیری.
          </p>
          <a href="#order" className="btn btn-primary">
            یا فرم سفارش را پر کن
          </a>
        </div>
      </div>
    </section>
  );
}

import { useState, type ReactElement } from 'react';
import { site } from '../content';
import { CopyIcon, EitaaIcon, MailIcon, PhoneIcon, TelegramIcon, WhatsAppIcon } from './Icons';

type Extra = {
  label: string;
  value: string;
  copyValue: string;
  href?: string;
};

type Qr = {
  src: string;
  alt: string;
  note: string;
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
  qr?: Qr;
};

const channels: Channel[] = [
  {
    key: 'telegram',
    label: 'تلگرام',
    value: `@${site.telegramUsername}`,
    copyValue: `@${site.telegramUsername}`,
    copyLabel: 'کپی آیدی',
    href: site.telegramUrl,
    hint: 'سریع‌ترین روش؛ معمولاً همان روز پاسخ داده می‌شود.',
    Icon: TelegramIcon,
    qr: {
      src: site.telegramQr,
      alt: 'کیو‌آرکد تلگرام',
      note: 'دوربین گوشی را روی کد بگیرید؛ تلگرام باز می‌شود و گفت‌وگو آغاز می‌گردد.',
    },
  },
  {
    key: 'whatsapp',
    label: 'واتساپ',
    value: site.whatsappDisplay,
    valueNote: site.whatsappIntl,
    copyValue: `+${site.whatsappNumber}`,
    copyLabel: 'کپی شماره',
    href: site.whatsappUrl,
    hint: 'روی شماره یا شناسه کلیک کنید، یا کد را اسکن کنید.',
    Icon: WhatsAppIcon,
    extras: [
      {
        label: 'آیدی واتساپ',
        value: `@${site.whatsappUsername}`,
        copyValue: site.whatsappUsername,
        href: site.whatsappUsernameUrl,
      },
    ],
    qr: {
      src: site.whatsappQr,
      alt: 'کیو‌آرکد واتساپ',
      note: 'دوربین گوشی را روی کد بگیرید؛ گفت‌وگوی واتساپ با شمارهٔ درست باز می‌شود؛ نیازی به ذخیرهٔ شماره نیست.',
    },
  },
  {
    key: 'phone',
    label: 'تماس تلفنی',
    value: site.phoneDisplay,
    copyValue: `+${site.whatsappNumber}`,
    copyLabel: 'کپی شماره',
    href: `tel:+${site.whatsappNumber}`,
    hint: 'در صورت تمایل به تماس تلفنی، همین شماره را بگیرید. در ساعات پاسخ‌گویی پاسخ داده می‌شود.',
    Icon: PhoneIcon,
  },
  {
    key: 'eitaa',
    label: 'ایتا',
    value: site.whatsappDisplay,
    valueNote: site.whatsappIntl,
    copyValue: `+${site.whatsappNumber}`,
    copyLabel: 'کپی شماره',
    href: site.eitaaWebUrl,
    hint: 'با همان شمارهٔ واتساپ؛ در صورت استفاده از ایتا، با همین شماره یا جست‌وجو پیدا می‌شوید.',
    Icon: EitaaIcon,
  },
  {
    key: 'email',
    label: 'ایمیل',
    value: site.email,
    copyValue: site.email,
    copyLabel: 'کپی ایمیل',
    href: site.emailUrl,
    hint: 'برای ارسال فایل، پیشنهاد همکاری یا توضیحات طولانی.',
    Icon: MailIcon,
    qr: {
      src: site.emailQr,
      alt: 'کیو‌آرکد ایمیل',
      note: 'دوربین گوشی را روی کد بگیرید؛ برنامهٔ ایمیل با آدرس من باز می‌شود. در غیر این صورت، آدرس بالا را کپی کنید.',
    },
  },
];

export function Contact() {
  const [copied, setCopied] = useState('');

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
          <h2 className="section-title">از هر روشی که راحت‌تر است، پیام بدهید</h2>
          <p className="section-lead">
            برای گفت‌وگو نیازی به تکمیل فرم نیست. یکی از روش‌های زیر را انتخاب کنید؛ پیام را خودم
            می‌خوانم و پاسخ می‌دهم. روی پیوند کلیک کنید یا کد را با دوربین گوشی اسکن کنید.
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
                rel="noopener noreferrer"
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
                      rel="noopener noreferrer"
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
                <a className="contact-go" href={c.href} target="_blank" rel="noopener noreferrer">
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
              </div>

              {c.qr && (
                <div className="qr-box">
                  <img
                    src={c.qr.src}
                    alt={c.qr.alt}
                    width={96}
                    height={96}
                    loading="lazy"
                    decoding="async"
                  />
                  <div>
                    <p className="qr-title">یا با دوربین گوشی اسکن کنید</p>
                    <p className="qr-note">{c.qr.note}</p>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>

        <div className="contact-note reveal">
          <p>
            <b>ساعات پاسخ‌گویی:</b> هر روز از ۱۰ صبح تا ۱۱ شب. در صورت ارسال پیام در شب، صبح روز بعد
            پاسخ داده می‌شود.
          </p>
          <a href="/order" className="btn btn-primary">
            یا فرم سفارش را تکمیل کنید
          </a>
        </div>
      </div>
    </section>
  );
}

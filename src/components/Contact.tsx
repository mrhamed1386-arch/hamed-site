import { useState, type ReactElement } from 'react';
import { site } from '../content';
import { CopyIcon, MailIcon, TelegramIcon, WhatsAppIcon } from './Icons';

type Channel = {
  key: string;
  label: string;
  value: string;
  copyValue: string;
  href: string;
  hint: string;
  Icon: (p: { size?: number }) => ReactElement;
};

const channels: Channel[] = [
  {
    key: 'telegram',
    label: 'تلگرام',
    value: `@${site.telegramUsername}`,
    copyValue: `@${site.telegramUsername}`,
    href: `https://t.me/${site.telegramUsername}`,
    hint: 'سریع‌ترین راه؛ معمولاً همان روز جواب می‌دهم.',
    Icon: TelegramIcon,
  },
  {
    key: 'whatsapp',
    label: 'واتساپ',
    value: site.phoneDisplay,
    copyValue: `+${site.whatsappNumber}`,
    href: `https://wa.me/${site.whatsappNumber}`,
    hint: 'برای کسی که ترجیح می‌دهد پیام صوتی بفرستد.',
    Icon: WhatsAppIcon,
  },
  {
    key: 'email',
    label: 'ایمیل',
    value: site.email,
    copyValue: site.email,
    href: `mailto:${site.email}`,
    hint: 'برای فایل، پیشنهاد همکاری یا توضیح طولانی.',
    Icon: MailIcon,
  },
];

export function Contact() {
  const [copied, setCopied] = useState('');

  const copy = async (c: Channel) => {
    try {
      await navigator.clipboard.writeText(c.copyValue);
      setCopied(c.key);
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
              <a className="contact-value" href={c.href} target="_blank" rel="noreferrer">
                {c.value}
              </a>
              <p className="contact-hint">{c.hint}</p>
              <div className="contact-actions">
                <a className="contact-go" href={c.href} target="_blank" rel="noreferrer">
                  باز کردن {c.label}
                </a>
                <button
                  type="button"
                  className="copy-chip"
                  onClick={() => copy(c)}
                  aria-label={`کپی ${c.label}`}
                >
                  <CopyIcon size={15} />
                  {copied === c.key ? 'کپی شد' : 'کپی'}
                </button>
              </div>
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

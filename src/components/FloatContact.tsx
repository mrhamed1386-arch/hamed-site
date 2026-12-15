import { useEffect, useState } from 'react';
import { site } from '../content';
import { TelegramIcon, WhatsAppIcon } from './Icons';

// دکمه‌های شناور تماس سریع؛ در همهٔ صفحه‌های سایت دیده می‌شوند.
// دکمهٔ سفارش در موبایل فقط بعد از کمی اسکرول می‌آید تا روی بخش اول صفحه نیفتد.
export function FloatContact() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 320);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <a className={`float-order${shown ? ' is-shown' : ''}`} href="/order">
        ثبت سفارش
      </a>
      <div className="float-contact" aria-label="تماس سریع">
        <a
          className="float-btn float-tg"
          href={site.telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="پیام در تلگرام"
        >
          <TelegramIcon size={22} />
          <span className="float-label">تلگرام</span>
        </a>
        <a
          className="float-btn float-wa"
          href={site.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="پیام در واتساپ"
        >
          <WhatsAppIcon size={22} />
          <span className="float-label">واتساپ</span>
        </a>
      </div>
    </>
  );
}
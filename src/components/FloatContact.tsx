import { site } from '../content';
import { TelegramIcon, WhatsAppIcon } from './Icons';

// تماس سریع؛ یک ریل باریک و کم‌رنگ در گوشهٔ صفحه.
export function FloatContact() {
  return (
    <div className="quick-contact" aria-label="تماس سریع">
      <a
        className="qc-btn qc-tg"
        href={site.telegramUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="پیام در تلگرام"
      >
        <TelegramIcon size={18} />
        <span className="qc-tip">تلگرام</span>
      </a>
      <a
        className="qc-btn qc-wa"
        href={site.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="پیام در واتساپ"
      >
        <WhatsAppIcon size={18} />
        <span className="qc-tip">واتساپ</span>
      </a>
    </div>
  );
}

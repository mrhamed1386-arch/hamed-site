import { site } from '../content';

export type Channel = 'تلگرام' | 'واتساپ' | 'ایمیل' | 'تماس تلفنی' | 'ایتا';

// راه‌های تماسی که مقدارشان یک شمارهٔ تلفن است.
const PHONE_CHANNELS: Channel[] = ['واتساپ', 'تماس تلفنی', 'ایتا'];

export function isPhoneChannel(channel: Channel): boolean {
  return PHONE_CHANNELS.includes(channel);
}

export type Draft = {
  type: string;
  like: string;
  referralCode: string;
  idea: string;
  budget: string;
  timeline: string;
  readiness: string;
  name: string;
  phone: string;
  telegramId: string;
  channel: Channel;
  contact: string;
  preferredTime: string;
};

export const emptyDraft: Draft = {
  type: '',
  like: '',
  referralCode: '',
  idea: '',
  budget: '',
  timeline: '',
  readiness: '',
  name: '',
  phone: '',
  telegramId: '',
  channel: 'تلگرام',
  contact: '',
  preferredTime: '',
};

export const DRAFT_KEY = 'order-draft-v1';

const DRAFT_KEYS: (keyof Draft)[] = [
  'type',
  'like',
  'referralCode',
  'idea',
  'budget',
  'timeline',
  'readiness',
  'name',
  'phone',
  'telegramId',
  'channel',
  'contact',
  'preferredTime',
];

// رقم‌های فارسی و عربی را به رقم انگلیسی تبدیل می‌کند تا ترتیب عدد همیشه درست بماند.
export function toLatinDigits(value: string): string {
  return value
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

// فقط رقم و علامت + را نگه می‌دارد؛ فاصله و خط تیره را هم می‌پذیرد تا خواناتر باشد.
export function keepPhoneChars(value: string): string {
  return toLatinDigits(value).replace(/[^0-9+\s-]/g, '').slice(0, 20);
}

// شمارهٔ تمیز برای ذخیره و لینک تماس: فقط رقم، با + اگر بین‌المللی بود.
export function normalizePhone(value: string): string {
  const latin = toLatinDigits(value).replace(/[^\d+]/g, '');
  const plus = latin.startsWith('+') ? '+' : '';
  return plus + latin.replace(/[+]/g, '').slice(0, 15);
}

// نمایش خوانا برای پیام: ۰۹۳۷ ۳۳۳ ۶۰۶۳ به شکل 0937 333 6063
export function formatPhone(value: string): string {
  const n = normalizePhone(value);
  const plus = n.startsWith('+') ? '+' : '';
  const digits = n.replace('+', '');
  if (digits.startsWith('98') && digits.length === 12) {
    return `${plus}98 ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }
  const groups = digits.length === 11 ? [digits.slice(0, 4), digits.slice(4, 7), digits.slice(7)] : [];
  return plus + (groups.length ? groups.join(' ') : digits);
}

export function loadDraft(): Draft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return emptyDraft;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    // فقط کلیدهای معتبر را بپذیر تا از افزودن ویژگی‌های ناخواسته (prototype pollution) جلوگیری شود.
    const safe: Partial<Draft> = {};
    for (const key of DRAFT_KEYS) {
      const value = parsed[key];
      if (typeof value === 'string') {
        safe[key] = value.slice(0, 2000) as never;
      }
    }
    return { ...emptyDraft, ...safe };
  } catch {
    return emptyDraft;
  }
}

export function saveDraft(draft: Draft) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    /* حافظه مرورگر در دسترس نیست؛ فرم بدون پیش‌نویس کار می‌کند */
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* بی‌اثر */
  }
}

export type Errors = Partial<Record<keyof Draft, string>>;

export function validateStep(step: number, d: Draft): Errors {
  const e: Errors = {};
  if (step === 1) {
    if (!d.type) e.type = 'نوع پروژه را انتخاب کنید تا مشخص شود از کجا شروع می‌شود.';
    const len = d.idea.trim().length;
    if (len < 10) e.idea = 'توضیح بیشتری ارائه دهید؛ حتی دو جمله کافی است.';
    if (len > 600) e.idea = 'توضیح کوتاه‌تری بنویسید (حداکثر ۶۰۰ نویسه)؛ جزئیات را در گفت‌وگو می‌گوییم.';
  }
  if (step === 2) {
    if (!d.budget) e.budget = 'یکی از بازه‌ها را انتخاب کنید؛ گزینهٔ «نمی‌دانم» نیز موجود است.';
    if (!d.timeline) e.timeline = 'زمان تقریبی تحویل را انتخاب کنید.';
    if (!d.readiness) e.readiness = 'مشخص کنید آمادهٔ شروع هستید یا فقط برآورد می‌خواهید.';
  }
  if (step === 3) {
    if (d.name.trim().length < 2) e.name = 'نام خود را بنویسید تا بدانم چطور صدایتان کنم.';
    if (d.name.trim().length > 40) e.name = 'نام را کمی کوتاه‌تر بنویسید.';
    const phone = normalizePhone(d.phone);
    if (!phone) e.phone = 'شماره تلفن خود را بنویسید تا بتوانم تماس بگیرم یا پیام بدهم.';
    else if (!/^[+]?[0-9]{10,14}$/.test(phone))
      e.phone = 'شماره تلفن معتبر نیست؛ ۱۱ رقم مانند ۰۹۱۲۳۴۵۶۷۸۹ بنویسید.';
    const tg = d.telegramId.trim();
    if (!tg) e.telegramId = 'آیدی تلگرام خود را بنویسید (مثلاً @username) تا بتوانم پیام بدهم.';
    else if (!/^@?[a-zA-Z0-9_]{4,32}$/.test(tg))
      e.telegramId = 'شناسهٔ تلگرام معتبر به نظر نمی‌رسد؛ دوباره بررسی کنید.';
    const c = d.contact.trim();
    if (c) {
      const ok =
        d.channel === 'ایمیل'
          ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c)
          : isPhoneChannel(d.channel)
            ? /^[+]?[0-9]{10,14}$/.test(normalizePhone(c))
            : /^@?[a-zA-Z0-9_]{4,32}$/.test(c);
      if (!ok) e.contact = 'این شناسه یا شماره معتبر به نظر نمی‌رسد؛ دوباره بررسی کنید.';
    }
  }
  return e;
}

function clean(value: string, max: number): string {
  // حذف کاراکترهای کنترلی (به‌جز خط جدید) برای جلوگیری از تزریق در پیام/URL.
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()
    .slice(0, max);
}

export function buildMessage(d: Draft): string {
  const intro =
    d.readiness === 'فقط برآورد قیمت می‌خواهم'
      ? `سلام، از سایت ${site.brand} یک درخواست برآورد قیمت دارم:`
      : `سلام، از سایت ${site.brand} یک درخواست پروژه دارم:`;
  const lines = [
    intro,
    '',
    `• نوع: ${clean(d.type, 80)}`,
    ...(d.like ? [`• شبیه نمونه: ${clean(d.like, 80)}`] : []),
    `• ایده: ${clean(d.idea, 620)}`,
    `• بودجه: ${clean(d.budget, 80)}`,
    `• زمان: ${clean(d.timeline, 80)}`,
    `• وضعیت: ${clean(d.readiness, 80)}`,
    `• نام: ${clean(d.name, 40)}`,
    `• شماره تلفن: ${formatPhone(d.phone)}`,
    `• آیدی تلگرام: ${clean(d.telegramId, 60)}`,
    `• تماس: ${isPhoneChannel(d.channel) ? formatPhone(d.contact) : clean(d.contact, 120)} (${clean(d.channel, 20)})`,
  ];
  if (d.preferredTime) lines.push(`• زمان مناسب تماس: ${clean(d.preferredTime, 40)}`);
  lines.push('', '(این پیام از فرم سایت ساخته شده)');
  return lines.join('\n');
}

export function telegramUrl(message: string) {
  return `https://t.me/${site.telegramUsername}?text=${encodeURIComponent(message)}`;
}

export function whatsappUrl(message: string) {
  const digits = site.whatsappNumber.replace(/[^\d]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

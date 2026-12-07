import { site } from '../content';

export type Channel = 'تلگرام' | 'واتساپ' | 'ایمیل';

export type Draft = {
  type: string;
  idea: string;
  budget: string;
  timeline: string;
  readiness: string;
  name: string;
  channel: Channel;
  contact: string;
  preferredTime: string;
};

export const emptyDraft: Draft = {
  type: '',
  idea: '',
  budget: '',
  timeline: '',
  readiness: '',
  name: '',
  channel: 'تلگرام',
  contact: '',
  preferredTime: '',
};

export const DRAFT_KEY = 'order-draft-v1';

export function loadDraft(): Draft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return emptyDraft;
    const parsed = JSON.parse(raw) as Partial<Draft>;
    return { ...emptyDraft, ...parsed };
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
    if (!d.type) e.type = 'نوع پروژه را انتخاب کن تا بدانم از کجا شروع کنیم.';
    const len = d.idea.trim().length;
    if (len < 10) e.idea = 'کمی بیشتر توضیح بده؛ حتی دو جمله کافی است.';
    if (len > 600) e.idea = 'توضیح کوتاه‌تر بنویس (حداکثر ۶۰۰ نویسه)؛ جزئیات را در گفت‌وگو می‌گوییم.';
  }
  if (step === 2) {
    if (!d.budget) e.budget = 'یکی از بازه‌ها را انتخاب کن؛ گزینه «نمی‌دانم» هم هست.';
    if (!d.timeline) e.timeline = 'زمان تقریبی تحویل را انتخاب کن.';
    if (!d.readiness) e.readiness = 'مشخص کن آماده شروعی یا فقط برآورد می‌خواهی.';
  }
  if (step === 3) {
    if (d.name.trim().length < 2) e.name = 'اسمت را بنویس تا بدانم چطور صدایت کنم.';
    if (d.name.trim().length > 40) e.name = 'نام کمی کوتاه‌تر بنویس.';
    const c = d.contact.trim();
    const ok =
      d.channel === 'ایمیل'
        ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c)
        : d.channel === 'واتساپ'
          ? /^[+]?[0-9\u06F0-\u06F9\s-]{9,15}$/.test(c)
          : /^@?[a-zA-Z0-9_]{4,32}$/.test(c);
    if (!c) e.contact = 'راه تماس را بنویس تا بتوانم جواب بدهم.';
    else if (!ok) e.contact = 'این آیدی یا شماره معتبر به نظر نمی‌رسد؛ دوباره چک کن.';
  }
  return e;
}

export function buildMessage(d: Draft): string {
  const intro =
    d.readiness === 'فقط برآورد قیمت می‌خواهم'
      ? `سلام، از سایت ${site.brand} یک درخواست برآورد قیمت دارم:`
      : `سلام، از سایت ${site.brand} یک درخواست پروژه دارم:`;
  const lines = [
    intro,
    '',
    `• نوع: ${d.type}`,
    `• ایده: ${d.idea.trim()}`,
    `• بودجه: ${d.budget}`,
    `• زمان: ${d.timeline}`,
    `• وضعیت: ${d.readiness}`,
    `• نام: ${d.name.trim()}`,
    `• تماس: ${d.contact.trim()} (${d.channel})`,
  ];
  if (d.preferredTime) lines.push(`• زمان مناسب تماس: ${d.preferredTime}`);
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

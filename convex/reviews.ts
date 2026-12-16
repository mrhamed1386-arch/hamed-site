import { mutation, query } from './_generated/server';
import { internal } from './_generated/api';
import { v } from 'convex/values';

// سقف نظر هر ایمیل یا شماره در ۲۴ ساعت؛ جلوی پر شدن جدول با یک کاربر را می‌گیرد.
const MAX_PER_DAY = 3;
// پنجرهٔ ضدتکرار: نظر یکسان در این مدت دوباره ذخیره نمی‌شود.
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
// سقف طول ورودی‌ها؛ ورودی بلندتر از این رد می‌شود (نه اینکه بی‌صدا کوتاه شود).
const MAX_NAME = 40;
const MAX_EMAIL = 120;
const MAX_PHONE = 20;
const MAX_TEXT = 600;
const MIN_TEXT = 10;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+]?[0-9]{10,14}$/;

// رقم فارسی و عربی را به انگلیسی تبدیل می‌کند.
function toLatinDigits(value: string): string {
  return value
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function normalizePhone(value: string): string {
  const latin = toLatinDigits(value).replace(/[^\d+]/g, '');
  const plus = latin.startsWith('+') ? '+' : '';
  return plus + latin.replace(/[+]/g, '').slice(0, 15);
}

// حذف نویسه‌های کنترلی و فاصله‌های اضافه؛ طول بیش از حد را رد می‌کند.
function clean(value: string, max: number, label: string): string {
  const text = value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
  if (text.length > max) {
    throw new Error(`${label} بیش از حد طولانی است؛ حداکثر ${max} نویسه.`);
  }
  return text;
}

// فهرست عمومی نظرها. ایمیل و شماره تلفن هرگز برنمی‌گردد.
// فقط نظرهایی که در پنل تأیید شده‌اند (status یعنی published) دیده می‌شوند.
export const list = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query('reviews')
      .withIndex('by_status', (q) => q.eq('status', 'published'))
      .order('desc')
      .take(60);
    return rows.map((r) => ({
      name: r.name,
      rating: r.rating,
      text: r.text,
      createdAt: r.createdAt,
    }));
  },
});

// ثبت نظر تازه. ایمیل و شماره اختیاری‌اند و فقط در پایگاه‌داده می‌مانند.
export const create = mutation({
  args: {
    name: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    rating: v.number(),
    text: v.string(),
    // honeypot: اگر ربات این فیلد پنهان را پر کند، نظر ذخیره نمی‌شود.
    website: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // honeypot: ربات‌ها این فیلد پنهان را پر می‌کنند؛ در آن صورت بی‌صدا رد می‌شود.
    if (args.website && String(args.website).trim() !== '') return { duplicate: true };

    // محدودیت سادهٔ نرخ: جلوی ارسال انبوه در یک پنجرهٔ کوتاه را می‌گیرد.
    // سقف کلی بالا است تا کاربران همزمان رد نشوند؛ سقف هر مخاطب جداگانه است.
    const RL_WINDOW_MS = 5 * 60 * 1000;
    const RL_MAX = 60;
    const now = Date.now();
    const recentAll = await ctx.db
      .query('reviews')
      .withIndex('by_created', (q) => q.gte('createdAt', now - RL_WINDOW_MS))
      .collect();
    if (recentAll.length >= RL_MAX) {
      throw new Error('درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کن.');
    }

    const name = clean(args.name ?? '', MAX_NAME, 'نام');
    const email = clean(args.email ?? '', MAX_EMAIL, 'ایمیل').toLowerCase();
    const phoneRaw = clean(args.phone ?? '', MAX_PHONE, 'شماره تماس');
    const text = clean(args.text ?? '', MAX_TEXT, 'متن نظر');
    const rating = Math.round(Number(args.rating));

    if (name.length < 2) throw new Error('نام را کامل بنویس.');
    if (email && !EMAIL_RE.test(email)) throw new Error('ایمیل معتبر نیست.');
    const phone = phoneRaw ? normalizePhone(phoneRaw) : '';
    if (phoneRaw && !PHONE_RE.test(phone)) throw new Error('شماره تماس معتبر نیست.');
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      throw new Error('امتیاز را از ۱ تا ۵ انتخاب کن.');
    }
    if (text.length < MIN_TEXT) throw new Error('متن نظر خیلی کوتاه است.');

    // جلوگیری از ثبت تکراری: نظر یکسان از همین شخص در ۱۰ دقیقهٔ گذشته.
    const recentDup = await ctx.db
      .query('reviews')
      .withIndex('by_created', (q) => q.gte('createdAt', now - DUPLICATE_WINDOW_MS))
      .collect();
    const duplicate = recentDup.some(
      (r) =>
        r.text === text &&
        (r.name === name ||
          (email !== '' && r.email === email) ||
          (phone !== '' && r.phone === phone)),
    );
    if (duplicate) return { duplicate: true };

    // سقف روزانه برای هر ایمیل یا شماره.
    const since = now - 24 * 60 * 60 * 1000;
    if (email) {
      const recentByEmail = await ctx.db
        .query('reviews')
        .withIndex('by_email', (q) => q.eq('email', email).gte('createdAt', since))
        .collect();
      if (recentByEmail.length >= MAX_PER_DAY) {
        throw new Error('از این ایمیل امروز چند نظر ثبت شده؛ فردا دوباره تلاش کن.');
      }
    }
    if (phone) {
      const recentByPhone = await ctx.db
        .query('reviews')
        .withIndex('by_phone', (q) => q.eq('phone', phone).gte('createdAt', since))
        .collect();
      if (recentByPhone.length >= MAX_PER_DAY) {
        throw new Error('از این شماره امروز چند نظر ثبت شده؛ فردا دوباره تلاش کن.');
      }
    }

    const id = await ctx.db.insert('reviews', {
      name,
      email,
      phone,
      rating,
      text,
      // نظر تازه اول در انتظار تأیید می‌ماند و در سایت نمایش داده نمی‌شود.
      status: 'pending',
      createdAt: now,
    });

    // پیام تلگرام بعد از ذخیره و جدا از آن اجرا می‌شود؛
    // پس اگر تلگرام از دسترس خارج باشد، نظر ذخیره‌شده از بین نمی‌رود.
    await ctx.scheduler.runAfter(0, internal.notify.newReview, { reviewId: id });

    return { duplicate: false };
  },
});

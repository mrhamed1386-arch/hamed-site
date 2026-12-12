import { mutation, query } from './_generated/server';
import { internal } from './_generated/api';
import { v } from 'convex/values';

// سقف نظر هر ایمیل در ۲۴ ساعت؛ جلوی پر شدن جدول با یک کاربر را می‌گیرد.
const MAX_PER_DAY = 3;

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

function clean(value: string, max: number): string {
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()
    .slice(0, max);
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

// ثبت نظر تازه. ایمیل و شماره فقط در پایگاه‌داده می‌مانند.
export const create = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    rating: v.number(),
    text: v.string(),
    // honeypot: اگر ربات این فیلد پنهان را پر کند، نظر ذخیره نمی‌شود.
    website: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // honeypot: ربات‌ها این فیلد پنهان را پر می‌کنند؛ در آن صورت بی‌صدا رد می‌شود.
    if (args.website && args.website.trim() !== '') return { duplicate: true };

    // محدودیت سادهٔ نرخ: جلوی ارسال انبوه در یک پنجرهٔ کوتاه را می‌گیرد.
    // سقف کلی بالا است تا کاربران همزمان رد نشوند؛ سقف هر ایمیل جداگانه است.
    const RL_WINDOW_MS = 5 * 60 * 1000;
    const RL_MAX = 100;
    const recentAll = await ctx.db
      .query('reviews')
      .withIndex('by_created', (q) => q.gte('createdAt', Date.now() - RL_WINDOW_MS))
      .collect();
    if (recentAll.length >= RL_MAX) {
      throw new Error('درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کن.');
    }
    const name = clean(args.name, 40);
    const email = clean(args.email, 120).toLowerCase();
    const phone = normalizePhone(args.phone);
    const text = clean(args.text, 600);
    const rating = Math.round(Number(args.rating));

    if (name.length < 2) throw new Error('نام را کامل بنویس.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('ایمیل معتبر نیست.');
    if (!/^[+]?[0-9]{10,14}$/.test(phone)) throw new Error('شماره تماس معتبر نیست.');
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      throw new Error('امتیاز را از ۱ تا ۵ انتخاب کن.');
    }
    if (text.length < 10) throw new Error('متن نظر خیلی کوتاه است.');

    // سقف روزانه برای هر ایمیل.
    const since = Date.now() - 24 * 60 * 60 * 1000;
    const recent = await ctx.db
      .query('reviews')
      .withIndex('by_email', (q) => q.eq('email', email).gte('createdAt', since))
      .collect();
    if (recent.length >= MAX_PER_DAY) {
      throw new Error('از این ایمیل امروز چند نظر ثبت شده؛ فردا دوباره تلاش کن.');
    }
    // یک نظر تکراری در ۱۰ دقیقه ذخیره نشود.
    if (recent.some((r) => Date.now() - r.createdAt < 10 * 60 * 1000 && r.text === text)) {
      return { duplicate: true };
    }

    const id = await ctx.db.insert('reviews', {
      name,
      email,
      phone,
      rating,
      text,
      // نظر تازه اول در انتظار تأیید می‌ماند و در سایت نمایش داده نمی‌شود.
      status: 'pending',
      createdAt: Date.now(),
    });

    // پیام تلگرام برای صاحب سایت تا بداند نظر تازه‌ای آمده و باید تأییدش کند.
    await ctx.scheduler.runAfter(0, internal.notify.newReview, { reviewId: id });

    return { duplicate: false };
  },
});

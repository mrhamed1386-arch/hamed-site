import { mutation, query } from './_generated/server';
import { internal } from './_generated/api';
import { v } from 'convex/values';

// راه‌های تماس مجاز؛ هر چیز دیگری به مقدار پیش‌فرض تبدیل می‌شود.
const CHANNELS = ['تلگرام', 'واتساپ', 'ایمیل', 'تماس تلفنی', 'ایتا'];
// راه‌های تماسی که مقدار تماسشان یک شمارهٔ تلفن است.
const PHONE_CHANNELS = ['واتساپ', 'تماس تلفنی', 'ایتا'];
// سقف تعداد درخواست یک شماره در ۲۴ ساعت؛ جلوی پر شدن جدول با یک شماره را می‌گیرد.
const MAX_PER_DAY = 5;
// فاصله ضدتکرار: درخواست یکسان از یک شماره در این مدت دوباره ذخیره نمی‌شود.
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

// شمارندهٔ عمومی: فقط یک «عدد» برمی‌گرداند، هیچ اطلاعاتی از مشتری‌ها نمی‌دهد.
// سقف ۱۰۰۰ برای اینکه هزینهٔ این خواندن محدود بماند.
export const publicCount = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query('orders').take(1000);
    return rows.length;
  },
});

// رقم فارسی و عربی را به انگلیسی تبدیل می‌کند تا شماره همیشه یک شکل ذخیره شود.
function toLatinDigits(value: string): string {
  return value
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

// شمارهٔ تمیز: فقط رقم، با + اگر بین‌المللی بود.
function normalizePhone(value: string): string {
  const latin = toLatinDigits(value).replace(/[^\d+]/g, '');
  const plus = latin.startsWith('+') ? '+' : '';
  return plus + latin.replace(/[+]/g, '').slice(0, 15);
}

// سقف طول هر فیلد؛ همان سقف‌های فرم سمت سایت.
function clean(value: string, max: number): string {
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()
    .slice(0, max);
}

// ذخیره یک درخواست. فقط نوشتن مجاز است؛ خواندن داده‌ها از داشبورد Convex انجام می‌شود.
export const create = mutation({
  args: {
    type: v.string(),
    idea: v.string(),
    budget: v.string(),
    timeline: v.string(),
    readiness: v.string(),
    name: v.string(),
    phone: v.string(),
    telegramId: v.string(),
    channel: v.string(),
    contact: v.string(),
    preferredTime: v.string(),
    like: v.optional(v.string()),
    // کد ارجاع: اگر مشتری از پیوند شخصی یک معرف آمده باشد.
    referralCode: v.optional(v.string()),
    // honeypot: اگر ربات این فیلد پنهان را پر کند، سفارش ذخیره نمی‌شود.
    website: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // honeypot: ربات‌ها این فیلد پنهان را پر می‌کنند؛ در آن صورت بی‌صدا رد می‌شود.
    if (args.website && String(args.website).trim() !== '') {
      return { id: undefined, duplicate: true };
    }

    // محدودیت نرخ: جلوی ارسال انبوه در یک پنجرهٔ کوتاه را می‌گیرد.
    // عدد بالا است تا چند مشتری همزمان را متوقف نکند؛ سقف هر شماره جداگانه است.
    const RL_WINDOW_MS = 5 * 60 * 1000;
    const RL_MAX = 200;
    const recentAll = await ctx.db
      .query('orders')
      .withIndex('by_created', (q) => q.gte('createdAt', Date.now() - RL_WINDOW_MS))
      .collect();
    if (recentAll.length >= RL_MAX) {
      throw new Error('درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کن.');
    }
    const order = {
      type: clean(args.type, 80),
      idea: clean(args.idea, 620),
      budget: clean(args.budget, 80),
      timeline: clean(args.timeline, 80),
      readiness: clean(args.readiness, 80),
      name: clean(args.name, 40),
      phone: normalizePhone(args.phone),
      telegramId: clean(args.telegramId, 60),
      channel: clean(args.channel, 20),
      contact: clean(args.contact, 120),
      preferredTime: clean(args.preferredTime, 40),
      like: clean(args.like ?? '', 80),
      referralCode: clean(args.referralCode ?? '', 20),
    };

    // اگر کد ارجاع معتبر باشد، نام معرف را از جدول referrals می‌خوانیم.
    let referredBy = '';
    if (order.referralCode) {
      const refRow = await ctx.db
        .query('referrals')
        .withIndex('by_code', (q) => q.eq('code', order.referralCode))
        .first();
      if (refRow) referredBy = refRow.inviterName;
      else order.referralCode = '';
    }

    // فقط مقادیر مجاز برای راه تماس ذخیره شود.
    if (!CHANNELS.includes(order.channel)) order.channel = 'تلگرام';
    if (PHONE_CHANNELS.includes(order.channel)) order.contact = normalizePhone(order.contact);
    if (!order.type) throw new Error('نوع پروژه مشخص نیست.');

    if (order.name.length < 2) throw new Error('نام خیلی کوتاه است.');
    if (!/^[+]?[0-9]{10,14}$/.test(order.phone)) {
      throw new Error('شماره تلفن معتبر نیست.');
    }
    if (order.idea.length < 10) throw new Error('توضیح پروژه خیلی کوتاه است.');

    // جلوگیری از ثبت تکراری: اگر همین شماره در ۱۰ دقیقه گذشته ثبت شده، دوباره ذخیره نکن.
    const since = Date.now() - 24 * 60 * 60 * 1000;
    const recent = await ctx.db
      .query('orders')
      .withIndex('by_phone', (q) => q.eq('phone', order.phone).gte('createdAt', since))
      .order('desc')
      .collect();
    const last = recent[0];
    if (last && Date.now() - last.createdAt < DUPLICATE_WINDOW_MS) {
      return { id: last._id, duplicate: true };
    }
    // سقف روزانه برای هر شماره.
    if (recent.length >= MAX_PER_DAY) {
      throw new Error('از این شماره درخواست زیادی ثبت شده؛ لطفاً بعداً تلاش کن.');
    }

    const id = await ctx.db.insert('orders', {
      ...order,
      referralCode: order.referralCode || undefined,
      referredBy: referredBy || undefined,
      status: 'new',
      createdAt: Date.now(),
    });

    // خبر دادن به صاحب سایت (تلگرام). اگر تنظیم نشده باشد، بی‌صدا رد می‌شود.
    await ctx.scheduler.runAfter(0, internal.notify.newOrder, { orderId: id });

    return { id, duplicate: false };
  },
});

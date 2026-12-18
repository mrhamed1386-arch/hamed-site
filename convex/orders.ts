import { mutation, query } from './_generated/server';
import { internal } from './_generated/api';
import { v } from 'convex/values';
import { REFERRAL_WINDOW_MS, cleanText, normalizePhone } from './money';
import type { Id } from './_generated/dataModel';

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

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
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
    // کد ارجاع قدیمی؛ برای سازگاری پذیرفته می‌شود ولی مبنای انتساب نیست.
    referralCode: v.optional(v.string()),
    // زمان ارسالی مرورگر؛ نادیده گرفته می‌شود. زمان معتبر فقط از ثبت سرور می‌آید.
    referralCapturedAt: v.optional(v.number()),
    // توکن ثبت سروری که مرورگر پس از بازدید از لینک معرفی گرفته است.
    // فقط با این توکن، انتساب معرفی انجام می‌شود و سرور انقضا و First-touch را کنترل می‌کند.
    referralToken: v.optional(v.string()),
    // توکن خصوصی کد، اگر همان مرورگر خودش کد را ساخته باشد (برای رد خودمعرفی).
    refOwnerToken: v.optional(v.string()),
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
      type: cleanText(args.type, 80),
      idea: cleanText(args.idea, 620),
      budget: cleanText(args.budget, 80),
      timeline: cleanText(args.timeline, 80),
      readiness: cleanText(args.readiness, 80),
      name: cleanText(args.name, 40),
      phone: normalizePhone(args.phone),
      telegramId: cleanText(args.telegramId, 60),
      channel: cleanText(args.channel, 20),
      contact: cleanText(args.contact, 120),
      preferredTime: cleanText(args.preferredTime, 40),
      like: cleanText(args.like ?? '', 80),
    };

    // فقط مقادیر مجاز برای راه تماس ذخیره شود.
    if (!CHANNELS.includes(order.channel)) order.channel = 'تلگرام';
    if (PHONE_CHANNELS.includes(order.channel)) order.contact = normalizePhone(order.contact);
    if (!order.type) throw new Error('نوع پروژه مشخص نیست.');

    if (order.name.length < 2) throw new Error('نام خیلی کوتاه است.');
    if (!/^[+]?[0-9]{10,14}$/.test(order.phone)) {
      throw new Error('شماره تلفن معتبر نیست.');
    }
    if (order.idea.length < 10) throw new Error('توضیح پروژه خیلی کوتاه است.');

    // ---------- انتساب معرفی (همه چیز در سرور بررسی می‌شود) ----------
    const now = Date.now();
    let referralId: Id<'referrals'> | undefined = undefined;
    let referredBy = '';
    let savedCode = '';
    let referralCapturedAt: number | undefined;
    let referralEligible = false;
    let referralBlocked = '';
    let blockedReferralCode = '';

    // فقط توکن ثبت سروری معتبر پذیرفته است. کد و زمان ارسالی مرورگر (referralCode و
    // referralCapturedAt) مبنای انتساب نیستند؛ با دست‌کاری localStorage یا درخواست مستقیم
    // نمی‌توان کد منقضی یا بازدید جعلی ساخت.
    const tokenInput = cleanText(args.referralToken ?? '', 200).trim();
    if (tokenInput) {
      const capture = await ctx.db
        .query('referralCaptures')
        .withIndex('by_token', (q) => q.eq('token', tokenInput))
        .first();
      if (
        capture &&
        capture.expiresAt > now &&
        now - capture.createdAt >= 0 &&
        now - capture.createdAt <= REFERRAL_WINDOW_MS
      ) {
        const refRow = await ctx.db.get(capture.referralId);
        if (refRow) {
          // خودمعرفی: ۱) همان مرورگری که کد را ساخته با توکن خصوصی، ۲) شمارهٔ سفارش برابر شمارهٔ ثبت‌شدهٔ معرف.
          // شماره تلفن تأیید هویت‌شده نیست؛ فقط یک نشانه برای جلوگیری از سوءاستفاده و نمایش به مدیر است
          // و هیچ دسترسی یا پاداشی بر پایهٔ آن باز نمی‌شود.
          let blocked = '';
          const inviterPhone =
            refRow.inviterPhoneNormalized || normalizePhone(refRow.inviterPhone ?? '');
          if (refRow.disabledAt) {
            // کد غیرفعال شده است؛ سفارش عادی ثبت می‌شود ولی انتساب و تخفیف نمی‌گیرد.
            blocked = 'referral_disabled';
          } else if (args.refOwnerToken && refRow.ownerTokenHash) {
            const tokenHash = await sha256Hex(args.refOwnerToken.trim());
            if (tokenHash === refRow.ownerTokenHash) blocked = 'self_owner';
          }
          if (!blocked && inviterPhone && inviterPhone === order.phone) blocked = 'self_phone';

          if (blocked) {
            referralBlocked = blocked;
            blockedReferralCode = refRow.code;
          } else {
            referralId = refRow._id;
            referredBy = refRow.inviterName;
            savedCode = refRow.code;
            // زمان ثبت از رکورد سرور خوانده می‌شود، نه از مرورگر.
            referralCapturedAt = capture.createdAt;
            // قانون مدیر: اولین سفارش دارای کد معرفی معتبر واجد شرایط است؛
            // سفارش‌های بدون کد که قبلاً از این شماره ثبت شده‌اند مانع نمی‌شوند.
            // سفارش‌های دارای کد معتبر قبلی (واجد شرایط) مانع تخفیف/پاداش دوباره هستند.
            const phoneOrders = await ctx.db
              .query('orders')
              .withIndex('by_phone', (q) => q.eq('phone', order.phone))
              .take(200);
            referralEligible = !phoneOrders.some((o) => o.referralEligible === true);
          }
        }
      }
    }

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
      referralCode: savedCode || undefined,
      referredBy: referredBy || undefined,
      referralId,
      referralCapturedAt,
      referralEligible: referralId ? referralEligible : undefined,
      referralBlocked: referralBlocked || undefined,
      blockedReferralCode: blockedReferralCode || undefined,
      status: 'new',
      createdAt: now,
    });

    // خبر دادن به صاحب سایت (تلگرام). اگر تنظیم نشده باشد، بی‌صدا رد می‌شود.
    await ctx.scheduler.runAfter(0, internal.notify.newOrder, { orderId: id });

    return { id, duplicate: false };
  },
});

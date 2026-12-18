import { mutation, query } from './_generated/server';
import type { MutationCtx } from './_generated/server';
import { v } from 'convex/values';
import { REFERRAL_WINDOW_MS, cleanText, normalizePhone } from './money';

// ساخت کد ارجاع برای یک معرف. کد باید کوتاه و یکتا باشد.
function makeCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  for (const b of bytes) out += chars[b % chars.length];
  return out;
}

function randomToken(bytesLen = 32): string {
  const bytes = new Uint8Array(bytesLen);
  crypto.getRandomValues(bytes);
  let out = '';
  for (const b of bytes) out += b.toString(16).padStart(2, '0');
  return out;
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// سقف ساخت کد: برای هر مرورگر در ۲۴ ساعت، و یک سقف کلی در یک ساعت.
const MAX_PER_CLIENT = 3;
const CLIENT_WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_GLOBAL_PER_HOUR = 20;
const GLOBAL_WINDOW_MS = 60 * 60 * 1000;

// محدودکنندهٔ ساده در جدول referralGuards. اگر از سقف رد شده باشد خطا می‌دهد.
async function checkRate(ctx: MutationCtx, key: string, max: number, windowMs: number) {
  const now = Date.now();
  const row = await ctx.db
    .query('referralGuards')
    .withIndex('by_key', (q) => q.eq('key', key))
    .first();
  if (row && now - row.windowStart < windowMs) {
    if (row.count >= max) {
      throw new Error('درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کن.');
    }
    await ctx.db.patch(row._id, { count: row.count + 1, updatedAt: now });
  } else if (row) {
    await ctx.db.patch(row._id, { count: 1, windowStart: now, updatedAt: now });
  } else {
    await ctx.db.insert('referralGuards', { key, count: 1, windowStart: now, updatedAt: now });
  }
}

export const create = mutation({
  args: {
    inviterName: v.string(),
    inviterPhone: v.string(),
    // شناسهٔ تصادفی مرورگر که خود سایت می‌سازد؛ فقط برای سقف ساخت کد استفاده می‌شود.
    clientId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const name = cleanText(args.inviterName, 40);
    if (name.length < 2) throw new Error('نام معرف را بنویسید.');

    const rawPhone = cleanText(args.inviterPhone, 20);
    let phone = '';
    if (rawPhone) {
      phone = normalizePhone(rawPhone);
      if (!/^[+]?[0-9]{10,14}$/.test(phone)) {
        throw new Error('شماره تلفن معتبر نیست؛ دوباره بررسی کن.');
      }
    }

    const rawClient = (args.clientId ?? '').trim();
    const clientKey = /^[A-Za-z0-9_-]{8,64}$/.test(rawClient) ? rawClient : '';
    if (clientKey) {
      await checkRate(ctx, `client:${clientKey}`, MAX_PER_CLIENT, CLIENT_WINDOW_MS);
    }
    await checkRate(ctx, 'global', MAX_GLOBAL_PER_HOUR, GLOBAL_WINDOW_MS);

    // کد یکتا: تا ۵ بار تلاش می‌کنیم.
    let code = '';
    for (let i = 0; i < 5; i += 1) {
      const c = makeCode();
      const exists = await ctx.db
        .query('referrals')
        .withIndex('by_code', (q) => q.eq('code', c))
        .first();
      if (!exists) {
        code = c;
        break;
      }
    }
    if (!code) throw new Error('ساخت کد ممکن نشد؛ دوباره امتحان کن.');

    // توکن خصوصی صاحب کد: فقط یک بار به مرورگر او برمی‌گردد و در سرور فقط هش آن می‌ماند.
    // با آن، آمار معرفی فقط برای صاحب کد نمایش داده می‌شود و خودمعرفی از همان مرورگر رد می‌شود.
    const ownerToken = randomToken(32);
    const ownerTokenHash = await sha256Hex(ownerToken);

    await ctx.db.insert('referrals', {
      code,
      inviterName: name,
      inviterPhone: phone,
      inviterPhoneNormalized: phone || undefined,
      ownerTokenHash,
      createdAt: Date.now(),
    });
    return { code, ownerToken };
  },
});

// ثبت بازدید از لینک معرفی. زمان ثبت و انقضا فقط در سرور تعیین می‌شود و
// زمان ارسالی مرورگر هیچ‌وقت پذیرفته نیست. سیاست First-touch: اگر توکن معتبر قبلی
// داده شود، همان بازدید برمی‌گردد و کد تازه جای آن را نمی‌گیرد. اگر توکن منقضی یا
// نامعتبر باشد، null برمی‌گردد تا مرورگر فقط با بازدید تازه از لینک، ثبت تازه بگیرد.
export const capture = mutation({
  args: { code: v.string(), existingToken: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const now = Date.now();
    const tokenIn = (args.existingToken ?? '').trim();
    if (tokenIn) {
      if (!/^[a-f0-9]{32,128}$/i.test(tokenIn)) return null;
      const existing = await ctx.db
        .query('referralCaptures')
        .withIndex('by_token', (q) => q.eq('token', tokenIn))
        .first();
      if (!existing) return null;
      if (existing.expiresAt <= now || now - existing.createdAt > REFERRAL_WINDOW_MS) {
        return null;
      }
      return { token: existing.token, code: existing.code, expiresAt: existing.expiresAt };
    }

    const code = cleanText(args.code ?? '', 20).toUpperCase();
    if (!/^[A-Z0-9]{4,20}$/.test(code)) return null;
    const ref = await ctx.db
      .query('referrals')
      .withIndex('by_code', (q) => q.eq('code', code))
      .first();
    if (!ref || ref.disabledAt) return null;

    const token = randomToken(32);
    const expiresAt = now + REFERRAL_WINDOW_MS;
    await ctx.db.insert('referralCaptures', {
      token,
      code: ref.code,
      referralId: ref._id,
      createdAt: now,
      expiresAt,
    });
    // پاک کردن ثبت‌های منقضی‌شده تا جدول بزرگ نشود.
    const old = await ctx.db
      .query('referralCaptures')
      .withIndex('by_expires', (q) => q.lt('expiresAt', now))
      .take(50);
    for (const row of old) await ctx.db.delete(row._id);
    return { token, code: ref.code, expiresAt };
  },
});

// مقایسهٔ ثابت‌زمان هش کلید مالکیت تا از روی زمان پاسخ نتوان کلید را حدس زد.
function sameHash(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// آمار معرفی برای صاحب کد (در مرورگر خودش). بدون توکن خصوصی، هیچ داده‌ای برنمی‌گردد.
// هیچ شماره یا نام مشتری در این خروجی نیست.
export const myStats = query({
  args: { code: v.string(), ownerToken: v.string() },
  handler: async (ctx, args) => {
    const code = args.code.trim().toUpperCase().slice(0, 20);
    const token = args.ownerToken.trim();
    if (!code || token.length < 20 || token.length > 200) return null;
    const ref = await ctx.db
      .query('referrals')
      .withIndex('by_code', (q) => q.eq('code', code))
      .first();
    // کدهای قدیمی که توکن خصوصی ندارند از این مسیر آمار نشان نمی‌دهند.
    if (!ref || !ref.ownerTokenHash) return null;
    const hash = await sha256Hex(token);
    if (!sameHash(hash, ref.ownerTokenHash)) return null;

    const wallet = await ctx.db
      .query('wallets')
      .withIndex('by_referral', (q) => q.eq('referralId', ref._id))
      .first();
    const rows = await ctx.db
      .query('orders')
      .withIndex('by_referral', (q) => q.eq('referralId', ref._id))
      .order('desc')
      .take(100);

    const orders = rows.map((row) => ({
      createdAt: row.createdAt,
      paymentStatus: row.paymentStatus ?? 'unpaid',
      paidAmount: row.paidAmount ?? 0,
      refundedAmount: row.refundedAmount ?? 0,
      discountAmount: row.discountAmount ?? 0,
      rewardAmount: row.rewardAmount ?? 0,
      rewardStatus: row.rewardStatus ?? 'none',
    }));

    return {
      code: ref.code,
      inviterName: ref.inviterName,
      createdAt: ref.createdAt,
      balance: wallet?.balance ?? 0,
      debt: wallet?.debt ?? 0,
      totalEarned: wallet?.totalEarned ?? 0,
      totalUsed: wallet?.totalUsed ?? 0,
      referredCount: orders.length,
      // سفارش‌هایی که پرداختشان تأیید شده، حتی اگر بعداً جزئی یا کامل مسترد شده باشند.
      successfulOrders: orders.filter(
        (o) =>
          o.paymentStatus === 'paid' ||
          o.paymentStatus === 'refunded_partial' ||
          o.paymentStatus === 'refunded_full',
      ).length,
      orders,
    };
  },
});

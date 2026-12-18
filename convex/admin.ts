import { mutation, query } from './_generated/server';
import type { MutationCtx, QueryCtx } from './_generated/server';
import { internal } from './_generated/api';
import { v } from 'convex/values';
import type { Id } from './_generated/dataModel';
import {
  MAX_AMOUNT,
  REFERRAL_PERCENT,
  cleanText,
  isValidAmount,
  normalizePhone,
  percentOf,
  rewardForPaid,
} from './money';

// ---------- تنظیمات ----------
const SESSION_MS = 12 * 60 * 60 * 1000; // هر ورود ۱۲ ساعت کار می‌کند
const MAX_FAILURES = 5; // بعد از ۵ رمز اشتباه
const LOCK_MS = 10 * 60 * 1000; // ۱۰ دقیقه قفل می‌شود
const ITERATIONS = 60000;
const MIN_PASSWORD = 10;

const STATUSES = ['new', 'contacted', 'done', 'ignored'] as const;

// ---------- ابزارها ----------
function hex(bytes: Uint8Array): string {
  let out = '';
  for (const b of bytes) out += b.toString(16).padStart(2, '0');
  return out;
}

function randomToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return hex(bytes);
}

// مقایسهٔ ثابت‌زمان تا از روی زمان پاسخ نتوان رمز را حدس زد.
// طول هم در همان حلقه سنجیده می‌شود، تا طول کد لو نرود.
function sameText(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  const size = Math.max(x.length, y.length);
  let diff = x.length ^ y.length;
  for (let i = 0; i < size; i += 1) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return hex(new Uint8Array(digest));
}

async function pbkdf2(password: string, salt: string, iterations: number): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations, hash: 'SHA-256' },
    key,
    256,
  );
  return hex(new Uint8Array(bits));
}

// رمز را فقط با PBKDF2 درهم می‌کنیم. اگر سرور پشتیبانی نکند، خطا می‌دهیم؛
// هیچ‌وقت رمز با روش ضعیف‌تر ذخیره نمی‌شود.
async function hashPassword(password: string, salt: string) {
  return {
    hash: await pbkdf2(password, salt, ITERATIONS),
    method: 'pbkdf2',
    iterations: ITERATIONS,
  };
}

type AuthRecord = { salt: string; hash: string; method: string; iterations: number };

async function checkPassword(password: string, rec: AuthRecord): Promise<boolean> {
  if (password.length > 200) return false;
  // فقط هش قوی (PBKDF2) با تعداد دورهای کافی پذیرفته می‌شود.
  // هر روش دیگر یا تعداد دورهای کم، نشانهٔ دست‌کاری پایگاه‌داده است.
  if (rec.method !== 'pbkdf2') return false;
  if (!Number.isFinite(rec.iterations) || rec.iterations < 10000) return false;
  const got = await pbkdf2(password, rec.salt, rec.iterations);
  return sameText(got, rec.hash);
}

async function newSession(ctx: MutationCtx): Promise<string> {
  const token = randomToken();
  const now = Date.now();
  await ctx.db.insert('adminSessions', { token, createdAt: now, expiresAt: now + SESSION_MS });
  // پاک کردن نشست‌های منقضی، تا جدول بزرگ نشود.
  const old = await ctx.db.query('adminSessions').take(200);
  for (const row of old) {
    if (row.expiresAt <= now) await ctx.db.delete(row._id);
  }
  return token;
}

async function readSession(ctx: QueryCtx | MutationCtx, token: string) {
  if (typeof token !== 'string' || token.length < 20 || token.length > 80) return null;
  // first() به‌جای unique(): اگر به هر دلیل چند ردیف با یک توکن باشد،
  // پرس‌وجو ۵۰۰ نمی‌دهد و نشست همچنان بررسی می‌شود.
  const row = await ctx.db
    .query('adminSessions')
    .withIndex('by_token', (q) => q.eq('token', token))
    .first();
  if (!row) return null;
  if (row.expiresAt <= Date.now()) return null;
  return row;
}

async function requireSession(ctx: QueryCtx | MutationCtx, token: string) {
  const session = await readSession(ctx, token);
  if (!session) throw new Error('نشست منقضی شده؛ دوباره وارد شو.');
  return session;
}

// کد نصب فقط از متغیر محیطی خوانده می‌شود؛ هیچ‌وقت در دیتابیس یا سایت نیست.
const SETUP_CODE = () => (process.env.ADMIN_SETUP_CODE ?? '').trim();
// کد کوتاه با حدس زدن پیدا می‌شود؛ پس کمتر از این تعداد نویسه قبول نیست.
const MIN_SETUP_CODE = 16;

function shortSetupCode(): boolean {
  const code = SETUP_CODE();
  return Boolean(code) && code.length < MIN_SETUP_CODE;
}

// ---------- وضعیت اولیه ----------
// پنل از این می‌فهمد رمز تنظیم شده یا نه.
export const publicStatus = query({
  args: {},
  handler: async (ctx) => {
    const auth = await ctx.db.query('adminAuth').first();
    return { configured: Boolean(auth), setupReady: Boolean(SETUP_CODE()) && !shortSetupCode() };
  },
});

// ---------- تعیین رمز برای اولین بار ----------
// بدون کد نصب، هیچ‌کس نمی‌تواند رمز اول را بگذارد.
export const setup = mutation({
  args: { password: v.string(), code: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query('adminAuth').first();
    if (existing) {
      return { ok: false as const, message: 'رمز قبلاً تنظیم شده است. با همان رمز وارد شو.' };
    }

    const expected = SETUP_CODE();
    if (!expected) {
      return {
        ok: false as const,
        message:
          'برای امنیت، اول کد نصب (ADMIN_SETUP_CODE) را در داشبورد Convex بگذار. بعد از آن این فرم کار می‌کند.',
      };
    }
    if (shortSetupCode()) {
      return {
        ok: false as const,
        message: `کد نصب کوتاه است. در داشبورد Convex یک کد حداقل ${MIN_SETUP_CODE} نویسه بگذار.`,
      };
    }

    // کد اشتباه هم مثل رمز اشتباه شمرده می‌شود؛ کسی نمی‌تواند کد را حدس بزند.
    const now = Date.now();
    const guard = await ctx.db
      .query('loginGuard')
      .withIndex('by_key', (q) => q.eq('key', 'setup'))
      .first();

    if (guard && guard.lockedUntil > now) {
      const minutes = Math.ceil((guard.lockedUntil - now) / 60000);
      return {
        ok: false as const,
        locked: true,
        message: `به دلیل چند بار کد اشتباه، تعیین رمز ${minutes} دقیقه قفل است.`,
      };
    }

    if (!sameText(args.code ?? '', expected)) {
      const failures = (guard?.failures ?? 0) + 1;
      const lockedUntil = failures >= MAX_FAILURES ? now + LOCK_MS : 0;
      const nextFailures = lockedUntil ? 0 : failures;
      if (guard) {
        await ctx.db.patch(guard._id, { failures: nextFailures, lockedUntil, updatedAt: now });
      } else {
        await ctx.db.insert('loginGuard', {
          key: 'setup',
          failures: nextFailures,
          lockedUntil,
          updatedAt: now,
        });
      }
      return {
        ok: false as const,
        locked: Boolean(lockedUntil),
        message: lockedUntil
          ? `کد نصب ${MAX_FAILURES} بار اشتباه بود؛ ۱۰ دقیقه بعد دوباره امتحان کن.`
          : `کد نصب درست نیست. ${MAX_FAILURES - failures} تلاش دیگر مانده.`,
      };
    }

    const password = args.password;
    if (password.length < MIN_PASSWORD) {
      return { ok: false as const, message: `رمز باید حداقل ${MIN_PASSWORD} نویسه باشد.` };
    }
    if (password.length > 200) {
      return { ok: false as const, message: 'رمز خیلی بلند است؛ کوتاه‌ترش کن.' };
    }
    const salt = randomToken();
    let hashed: Awaited<ReturnType<typeof hashPassword>>;
    try {
      hashed = await hashPassword(password, salt);
    } catch {
      return { ok: false as const, message: 'درهم‌سازی رمز در این سرور ممکن نشد؛ بعداً دوباره امتحان کن.' };
    }
    await ctx.db.insert('adminAuth', { salt, ...hashed, updatedAt: Date.now() });
    if (guard) await ctx.db.delete(guard._id);
    const token = await newSession(ctx);
    return { ok: true as const, token };
  },
});

// ---------- ورود ----------
export const login = mutation({
  args: { password: v.string() },
  handler: async (ctx, args) => {
    const auth = await ctx.db.query('adminAuth').first();
    if (!auth) {
      return { ok: false as const, message: 'هنوز رمزی تنظیم نشده است.' };
    }

    const now = Date.now();
    const guard = await ctx.db
      .query('loginGuard')
      .withIndex('by_key', (q) => q.eq('key', 'global'))
      .first();

    if (guard && guard.lockedUntil > now) {
      const minutes = Math.ceil((guard.lockedUntil - now) / 60000);
      return {
        ok: false as const,
        locked: true,
        message: `به دلیل چند بار رمز اشتباه، ورود ${minutes} دقیقه قفل است.`,
      };
    }

    const ok = await checkPassword(args.password ?? '', auth);

    if (!ok) {
      const failures = (guard?.failures ?? 0) + 1;
      const lockedUntil = failures >= MAX_FAILURES ? now + LOCK_MS : 0;
      const nextFailures = lockedUntil ? 0 : failures;
      if (guard) {
        await ctx.db.patch(guard._id, { failures: nextFailures, lockedUntil, updatedAt: now });
      } else {
        await ctx.db.insert('loginGuard', {
          key: 'global',
          failures: nextFailures,
          lockedUntil,
          updatedAt: now,
        });
      }
      return {
        ok: false as const,
        locked: Boolean(lockedUntil),
        message: lockedUntil
          ? `رمز ${MAX_FAILURES} بار اشتباه بود؛ ۱۰ دقیقه بعد دوباره امتحان کن.`
          : `رمز اشتباه است. ${MAX_FAILURES - failures} تلاش دیگر مانده.`,
      };
    }

    if (guard) await ctx.db.patch(guard._id, { failures: 0, lockedUntil: 0, updatedAt: now });
    const token = await newSession(ctx);
    // خبر ورود به پنل؛ اگر خودت نبودی، متوجه می‌شوی.
    await ctx.scheduler.runAfter(0, internal.notify.adminLogin, { at: now });
    return { ok: true as const, token };
  },
});

// ---------- خروج ----------
export const logout = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const session = await readSession(ctx, args.token);
    if (session) await ctx.db.delete(session._id);
    return { ok: true as const };
  },
});

// ---------- تغییر رمز ----------
export const changePassword = mutation({
  args: { token: v.string(), current: v.string(), next: v.string() },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    const now = Date.now();
    // محافظ بروت‌فورس برای «رمز فعلی»: حتی با توکن دزدیده‌شده نتوان رمز را حدس زد.
    const guard = await ctx.db
      .query('loginGuard')
      .withIndex('by_key', (q) => q.eq('key', 'changePassword'))
      .first();
    if (guard && guard.lockedUntil > now) {
      const minutes = Math.ceil((guard.lockedUntil - now) / 60000);
      return {
        ok: false as const,
        message: `به دلیل چند بار رمز اشتباه، تغییر رمز ${minutes} دقیقه قفل است.`,
      };
    }

    const auth = await ctx.db.query('adminAuth').first();
    if (!auth) return { ok: false as const, message: 'رمز پیدا نشد.' };

    if (!(await checkPassword(args.current, auth))) {
      const failures = (guard?.failures ?? 0) + 1;
      const lockedUntil = failures >= MAX_FAILURES ? now + LOCK_MS : 0;
      const nextFailures = lockedUntil ? 0 : failures;
      if (guard) {
        await ctx.db.patch(guard._id, { failures: nextFailures, lockedUntil, updatedAt: now });
      } else {
        await ctx.db.insert('loginGuard', {
          key: 'changePassword',
          failures: nextFailures,
          lockedUntil,
          updatedAt: now,
        });
      }
      return {
        ok: false as const,
        message: lockedUntil
          ? `رمز فعلی ${MAX_FAILURES} بار اشتباه بود؛ ۱۰ دقیقه بعد دوباره امتحان کن.`
          : `رمز فعلی درست نیست. ${MAX_FAILURES - failures} تلاش دیگر مانده.`,
      };
    }
    if (guard) {
      await ctx.db.patch(guard._id, { failures: 0, lockedUntil: 0, updatedAt: now });
    }
    if (args.next.length < MIN_PASSWORD) {
      return { ok: false as const, message: `رمز تازه باید حداقل ${MIN_PASSWORD} نویسه باشد.` };
    }
    if (args.next.length > 200) {
      return { ok: false as const, message: 'رمز خیلی بلند است؛ کوتاه‌ترش کن.' };
    }

    const salt = randomToken();
    let hashed: Awaited<ReturnType<typeof hashPassword>>;
    try {
      hashed = await hashPassword(args.next, salt);
    } catch {
      return { ok: false as const, message: 'درهم‌سازی رمز در این سرور ممکن نشد؛ بعداً دوباره امتحان کن.' };
    }
    await ctx.db.patch(auth._id, { salt, ...hashed, updatedAt: Date.now() });
    // همهٔ نشست‌های قبلی باطل می‌شوند.
    const sessions = await ctx.db.query('adminSessions').take(200);
    for (const row of sessions) await ctx.db.delete(row._id);
    const token = await newSession(ctx);
    return { ok: true as const, token };
  },
});

// ---------- خواندن سفارش‌ها ----------
// فقط با توکن معتبر داده می‌دهد. هیچ خواندن عمومی روی این جدول نیست.
export const list = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    const rows = await ctx.db.query('orders').withIndex('by_created').order('desc').take(300);
    return rows.map((row) => ({
      id: row._id as string,
      createdAt: row.createdAt,
      status: row.status,
      type: row.type,
      idea: row.idea,
      budget: row.budget,
      timeline: row.timeline,
      readiness: row.readiness,
      name: row.name,
      phone: row.phone,
      telegramId: row.telegramId,
      channel: row.channel,
      contact: row.contact,
      preferredTime: row.preferredTime,
      like: row.like ?? '',
      referralCode: row.referralCode ?? '',
      referredBy: row.referredBy ?? '',
      contactedAt: row.contactedAt ?? 0,
      referralId: row.referralId ?? '',
      referralEligible: row.referralEligible === true,
      referralBlocked: row.referralBlocked ?? '',
      blockedReferralCode: row.blockedReferralCode ?? '',
      baseAmount: row.baseAmount ?? 0,
      discountPercent: row.discountPercent ?? 0,
      discountAmount: row.discountAmount ?? 0,
      creditUsed: row.creditUsed ?? 0,
      creditReferralId: row.creditReferralId ?? '',
      payableAmount: row.payableAmount ?? 0,
      paidAmount: row.paidAmount ?? 0,
      refundedAmount: row.refundedAmount ?? 0,
      paymentStatus: row.paymentStatus ?? 'unpaid',
      paymentConfirmedAt: row.paymentConfirmedAt ?? 0,
      rewardAmount: row.rewardAmount ?? 0,
      rewardStatus: row.rewardStatus ?? 'none',
    }));
  },
});

// ---------- نظرها ----------
// فقط با توکن معتبر. ایمیل و شماره فقط برای صاحب سایت برمی‌گردد.
const REVIEW_STATUSES = ['pending', 'published', 'hidden'] as const;

export const listReviews = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    const rows = await ctx.db.query('reviews').withIndex('by_created').order('desc').take(300);
    return rows.map((row) => ({
      id: row._id as string,
      name: row.name,
      email: row.email,
      phone: row.phone,
      rating: row.rating,
      text: row.text,
      status: row.status ?? 'pending',
      createdAt: row.createdAt,
    }));
  },
});

// تأیید، پنهان کردن یا برگرداندن نظر به حالت انتظار.
export const setReviewStatus = mutation({
  args: { token: v.string(), id: v.id('reviews'), status: v.string() },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    if (!(REVIEW_STATUSES as readonly string[]).includes(args.status)) {
      return { ok: false as const, message: 'وضعیت نظر نامعتبر است.' };
    }
    const row = await ctx.db.get(args.id);
    if (!row) return { ok: false as const, message: 'این نظر پیدا نشد.' };
    await ctx.db.patch(row._id, { status: args.status });
    await ctx.scheduler.runAfter(0, internal.notify.reviewStatus, {
      name: row.name,
      status: args.status,
    });
    return { ok: true as const };
  },
});

// خطاهای اخیر ارسال تلگرام؛ فقط برای صاحب سایت و بدون هیچ توکن یا اطلاعات تماس.
export const telegramErrors = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    const rows = await ctx.db
      .query('telegramLogs')
      .withIndex('by_created')
      .order('desc')
      .take(120);
    return rows
      .filter((row) => !row.ok)
      .slice(0, 15)
      .map((row) => ({
        kind: row.kind,
        error: row.error ?? 'خطای نامشخص',
        createdAt: row.createdAt,
      }));
  },
});

// حذف کامل یک نظر.
export const deleteReview = mutation({
  args: { token: v.string(), id: v.id('reviews') },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    const row = await ctx.db.get(args.id);
    if (!row) return { ok: false as const, message: 'این نظر پیدا نشد.' };
    await ctx.db.delete(row._id);
    await ctx.scheduler.runAfter(0, internal.notify.reviewDeleted, { name: row.name });
    return { ok: true as const };
  },
});

// ---------- تغییر وضعیت ----------
export const setStatus = mutation({
  args: { token: v.string(), id: v.id('orders'), status: v.string() },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    const status = args.status;
    if (!(STATUSES as readonly string[]).includes(status)) {
      return { ok: false as const, message: 'وضعیت نامعتبر است.' };
    }
    const row = await ctx.db.get(args.id);
    if (!row) return { ok: false as const, message: 'این سفارش پیدا نشد.' };
    // زمان اولین تماس نگه داشته می‌شود تا در پنل ببینی کِی زنگ زدی.
    const contactedAt =
      status === 'contacted' ? (row.contactedAt ?? Date.now()) : row.contactedAt;
    await ctx.db.patch(row._id, { status, contactedAt });
    await ctx.scheduler.runAfter(0, internal.notify.orderStatus, {
      name: row.name,
      phone: row.phone,
      type: row.type,
      status,
    });
    return { ok: true as const };
  },
});

// ==========================================================================
// سیستم معرفی دوستان: قیمت، تخفیف، تأیید پرداخت، پاداش، کیف اعتبار و دفترکل
// همهٔ این توابع فقط با نشست معتبر مدیر کار می‌کنند. هیچ تابع عمومی این کارها را نمی‌کند.
// ==========================================================================

async function getOrCreateWallet(ctx: MutationCtx, referralId: Id<'referrals'>) {
  const existing = await ctx.db
    .query('wallets')
    .withIndex('by_referral', (q) => q.eq('referralId', referralId))
    .first();
  if (existing) return existing;
  const id = await ctx.db.insert('wallets', {
    referralId,
    balance: 0,
    debt: 0,
    totalEarned: 0,
    totalUsed: 0,
    updatedAt: Date.now(),
  });
  const row = await ctx.db.get(id);
  if (!row) throw new Error('ساخت کیف اعتبار ممکن نشد.');
  return row;
}

// تغییر موجودی و بدهی کیف به‌شکل یکسان در همهٔ مسیرها:
// افزایش، اول بدهی را پوشش می‌دهد؛ کاهش، اول از موجودی می‌کاهد و مازاد را بدهی می‌کند.
// موجودی هرگز منفی نمی‌شود.
function applyWalletDelta(balance: number, debt: number, delta: number) {
  if (delta >= 0) {
    const toDebt = Math.min(debt, delta);
    return { balance: balance + delta - toDebt, debt: debt - toDebt };
  }
  const need = -delta;
  const fromBalance = Math.min(balance, need);
  return { balance: balance - fromBalance, debt: debt + (need - fromBalance) };
}

async function addLedger(
  ctx: MutationCtx,
  entry: {
    referralId: Id<'referrals'>;
    orderId?: Id<'orders'>;
    type: string;
    amount: number;
    balanceAfter: number;
    debtAfter: number;
    note?: string;
  },
) {
  await ctx.db.insert('walletLedger', {
    referralId: entry.referralId,
    orderId: entry.orderId,
    type: entry.type,
    amount: entry.amount,
    balanceAfter: entry.balanceAfter,
    debtAfter: entry.debtAfter,
    note: entry.note ? entry.note.slice(0, 200) : undefined,
    createdAt: Date.now(),
  });
}

async function logAudit(
  ctx: MutationCtx,
  action: string,
  details: string,
  orderId?: Id<'orders'>,
  referralId?: Id<'referrals'>,
) {
  await ctx.db.insert('adminAudit', {
    action,
    orderId,
    referralId,
    details: details.slice(0, 500),
    createdAt: Date.now(),
  });
}

// ثبت مبلغ نهایی توافق‌شده و محاسبهٔ تخفیف ۱۰٪ دعوت‌شونده (فقط برای سفارش واجد شرایط).
// تا این مرحله تخفیف قطعی نیست و هیچ پاداشی ساخته نمی‌شود.
export const setPricing = mutation({
  args: { token: v.string(), id: v.id('orders'), baseAmount: v.number() },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    if (!isValidAmount(args.baseAmount)) {
      return { ok: false as const, message: 'مبلغ نهایی باید عدد صحیح مثبت باشد.' };
    }
    const row = await ctx.db.get(args.id);
    if (!row) return { ok: false as const, message: 'این سفارش پیدا نشد.' };
    const payment = row.paymentStatus ?? 'unpaid';
    if (payment !== 'unpaid') {
      return { ok: false as const, message: 'برای سفارش پرداخت ثبت شده؛ مبلغ پایه قابل تغییر نیست.' };
    }

    const eligible = row.referralEligible === true && Boolean(row.referralId);
    const discountPercent = eligible ? REFERRAL_PERCENT : 0;
    const discountAmount = percentOf(args.baseAmount, discountPercent);
    const creditUsed = row.creditUsed ?? 0;
    if (creditUsed > args.baseAmount - discountAmount) {
      return {
        ok: false as const,
        message: 'مبلغ پایه کمتر از اعتبار مصرف‌شدهٔ این سفارش است؛ اول مشکل اعتبار را بررسی کن.',
      };
    }
    const payableAmount = args.baseAmount - discountAmount - creditUsed;
    await ctx.db.patch(row._id, {
      baseAmount: args.baseAmount,
      discountPercent,
      discountAmount,
      payableAmount,
    });
    await logAudit(
      ctx,
      'setPricing',
      `مبلغ پایه ${args.baseAmount}، تخفیف ${discountPercent}٪ (${discountAmount})، قابل پرداخت ${payableAmount}`,
      row._id,
      row.referralId,
    );
    return { ok: true as const, payableAmount, discountAmount };
  },
});

// مصرف اعتبار از کیف یک معرف در سفارش بعدی، فقط با تأیید مدیر.
export const applyCredit = mutation({
  args: {
    token: v.string(),
    id: v.id('orders'),
    referralId: v.id('referrals'),
    amount: v.number(),
  },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    if (!isValidAmount(args.amount)) {
      return { ok: false as const, message: 'مبلغ اعتبار باید عدد صحیح مثبت باشد.' };
    }
    const row = await ctx.db.get(args.id);
    if (!row) return { ok: false as const, message: 'این سفارش پیدا نشد.' };
    const payment = row.paymentStatus ?? 'unpaid';
    if (payment !== 'unpaid') {
      return { ok: false as const, message: 'برای سفارش پرداخت ثبت شده؛ اعتبار قابل افزودن نیست.' };
    }
    if (row.baseAmount === undefined) {
      return { ok: false as const, message: 'اول مبلغ نهایی توافق‌شده را ثبت کن.' };
    }
    if (row.creditReferralId && row.creditReferralId !== args.referralId) {
      return {
        ok: false as const,
        message: 'برای این سفارش از اعتبار معرف دیگری استفاده شده است.',
      };
    }
    const referral = await ctx.db.get(args.referralId);
    if (!referral) return { ok: false as const, message: 'این معرف پیدا نشد.' };
    if (referral.disabledAt) {
      return {
        ok: false as const,
        message: 'این کد معرفی غیرفعال شده است؛ مصرف اعتبار جدید برای آن مجاز نیست.',
      };
    }
    // قانون مصرف اعتبار: فقط سفارشی مجاز است که شمارهٔ ثبت‌شده‌اش با شمارهٔ ثبت‌شدهٔ معرف یکی باشد.
    // هیچ استثنا یا تغییر دستی شماره وجود ندارد؛ این بررسی در سرور انجام می‌شود.
    const inviterPhone =
      referral.inviterPhoneNormalized || normalizePhone(referral.inviterPhone ?? '');
    if (!inviterPhone) {
      return {
        ok: false as const,
        message: 'شمارهٔ تلفن ثبت‌شدهٔ این معرف خالی است؛ مصرف اعتبار تا ثبت شماره مجاز نیست.',
      };
    }
    if (inviterPhone !== normalizePhone(row.phone)) {
      return {
        ok: false as const,
        message: 'مصرف اعتبار فقط برای سفارشی مجاز است که شمارهٔ آن با شمارهٔ ثبت‌شدهٔ معرف یکسان باشد.',
      };
    }
    const wallet = await getOrCreateWallet(ctx, args.referralId);
    if (args.amount > wallet.balance) {
      return { ok: false as const, message: 'موجودی اعتبار این معرف کافی نیست.' };
    }
    const discount = row.discountAmount ?? 0;
    const already = row.creditUsed ?? 0;
    const remaining = row.baseAmount - discount - already;
    if (args.amount > remaining) {
      return {
        ok: false as const,
        message: 'مبلغ اعتبار بیشتر از باقی‌ماندهٔ قابل پرداخت این سفارش است.',
      };
    }
    const creditUsed = already + args.amount;
    const payableAmount = row.baseAmount - discount - creditUsed;
    const now = Date.now();
    await ctx.db.patch(row._id, {
      creditUsed,
      creditReferralId: args.referralId,
      payableAmount,
    });
    const balance = wallet.balance - args.amount;
    await ctx.db.patch(wallet._id, {
      balance,
      totalUsed: wallet.totalUsed + args.amount,
      updatedAt: now,
    });
    await addLedger(ctx, {
      referralId: args.referralId,
      orderId: row._id,
      type: 'credit_use',
      amount: -args.amount,
      balanceAfter: balance,
      debtAfter: wallet.debt,
      note: 'مصرف اعتبار در سفارش بعدی',
    });
    await logAudit(
      ctx,
      'applyCredit',
      `مصرف ${args.amount} از اعتبار معرف ${referral.code} برای سفارش با شمارهٔ یکسان؛ موجودی تازه ${balance}`,
      row._id,
      args.referralId,
    );
    return { ok: true as const, payableAmount };
  },
});

// تأیید پرداخت واقعی توسط مدیر و صدور پاداش ۱۰٪ برای معرف.
// اگر دوباره صدا زده شود، دوباره پاداش نمی‌سازد.
export const confirmPayment = mutation({
  args: { token: v.string(), id: v.id('orders'), paidAmount: v.number() },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    if (!isValidAmount(args.paidAmount)) {
      return { ok: false as const, message: 'مبلغ دریافت‌شده باید عدد صحیح مثبت باشد.' };
    }
    const row = await ctx.db.get(args.id);
    if (!row) return { ok: false as const, message: 'این سفارش پیدا نشد.' };
    const payment = row.paymentStatus ?? 'unpaid';
    if (payment !== 'unpaid') {
      return { ok: false as const, message: 'پرداخت این سفارش قبلاً ثبت شده است.' };
    }
    if (row.baseAmount === undefined) {
      return { ok: false as const, message: 'اول مبلغ نهایی توافق‌شده را ثبت کن.' };
    }
    const payable = row.payableAmount ?? row.baseAmount - (row.discountAmount ?? 0) - (row.creditUsed ?? 0);
    if (args.paidAmount > payable) {
      return { ok: false as const, message: 'مبلغ دریافت‌شده بیشتر از مبلغ قابل پرداخت است.' };
    }

    const now = Date.now();
    let reward = 0;
    if (row.referralEligible === true && row.referralId) {
      // محافظ Idempotent: اگر ردیف پاداش برای این سفارش در دفترکل باشد، دوباره صادر نمی‌شود.
      const already = await ctx.db
        .query('walletLedger')
        .withIndex('by_order_type', (q) => q.eq('orderId', row._id).eq('type', 'reward'))
        .first();
      if (!already) reward = rewardForPaid(args.paidAmount);
    }

    await ctx.db.patch(row._id, {
      paidAmount: args.paidAmount,
      paymentStatus: 'paid',
      paymentConfirmedAt: now,
      rewardAmount: reward,
      rewardStatus: reward > 0 ? 'issued' : 'none',
    });

    if (reward > 0 && row.referralId) {
      const wallet = await getOrCreateWallet(ctx, row.referralId);
      // اگر از استرداد قبلی بدهی مانده باشد، اول از پاداش تازه کسر می‌شود.
      const next = applyWalletDelta(wallet.balance, wallet.debt, reward);
      const payDebt = wallet.debt - next.debt;
      const balance = next.balance;
      const debt = next.debt;
      await ctx.db.patch(wallet._id, {
        balance,
        debt,
        totalEarned: wallet.totalEarned + reward,
        updatedAt: now,
      });
      await addLedger(ctx, {
        referralId: row.referralId,
        orderId: row._id,
        type: 'reward',
        amount: reward,
        balanceAfter: balance,
        debtAfter: debt,
        note: payDebt > 0 ? `پاداش سفارش؛ ${payDebt} بابت بدهی قبلی کسر شد` : 'پاداش ۱۰٪ از مبلغ واقعی پرداخت‌شده',
      });
    }

    await logAudit(
      ctx,
      'confirmPayment',
      `تأیید پرداخت ${args.paidAmount} از ${payable}؛ پاداش ${reward}`,
      row._id,
      row.referralId,
    );
    return { ok: true as const, reward };
  },
});

// ثبت استرداد جزئی یا کامل و اصلاح پاداش/اعتبار دفترکل بر اساس مبلغ واقعی باقی‌مانده.
export const recordRefund = mutation({
  args: {
    token: v.string(),
    id: v.id('orders'),
    amount: v.number(),
    reason: v.string(),
  },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    if (!isValidAmount(args.amount)) {
      return { ok: false as const, message: 'مبلغ استرداد باید عدد صحیح مثبت باشد.' };
    }
    const reason = cleanText(args.reason, 200);
    if (reason.length < 3) {
      return { ok: false as const, message: 'دلیل استرداد را بنویس.' };
    }
    const row = await ctx.db.get(args.id);
    if (!row) return { ok: false as const, message: 'این سفارش پیدا نشد.' };
    const paid = row.paidAmount ?? 0;
    const payment = row.paymentStatus ?? 'unpaid';
    if (payment === 'unpaid' || paid <= 0) {
      return { ok: false as const, message: 'پرداخت این سفارش ثبت نشده؛ استرداد ممکن نیست.' };
    }
    const currentRefunded = row.refundedAmount ?? 0;
    const refundedAmount = currentRefunded + args.amount;
    if (refundedAmount > paid) {
      return { ok: false as const, message: 'مبلغ استرداد بیشتر از مبلغ پرداخت‌شده است.' };
    }
    const now = Date.now();
    const paymentStatus = refundedAmount >= paid ? 'refunded_full' : 'refunded_partial';
    await ctx.db.patch(row._id, { refundedAmount, paymentStatus });

    // اصلاح پاداش معرف متناسب با مبلغ باقی‌مانده.
    let rewardDelta = 0;
    const currentReward = row.rewardAmount ?? 0;
    if (row.referralId && (currentReward > 0 || (row.rewardStatus && row.rewardStatus !== 'none'))) {
      const desired = rewardForPaid(paid, refundedAmount);
      rewardDelta = desired - currentReward;
      if (rewardDelta !== 0) {
        const wallet = await getOrCreateWallet(ctx, row.referralId);
        const next = applyWalletDelta(wallet.balance, wallet.debt, rewardDelta);
        const balance = next.balance;
        const debt = next.debt;
        await ctx.db.patch(wallet._id, { balance, debt, updatedAt: now });
        await addLedger(ctx, {
          referralId: row.referralId,
          orderId: row._id,
          type: 'refund_adjust',
          amount: rewardDelta,
          balanceAfter: balance,
          debtAfter: debt,
          note: `اصلاح پاداش پس از استرداد: ${reason}`,
        });
        await ctx.db.patch(row._id, {
          rewardAmount: desired,
          rewardStatus: desired > 0 ? 'adjusted' : 'reversed',
        });
      }
    }

    // در استرداد کامل، اعتباری که در این سفارش مصرف شده به کیف برگردانده می‌شود (فقط یک بار).
    if (
      refundedAmount >= paid &&
      (row.creditUsed ?? 0) > 0 &&
      row.creditReferralId &&
      !row.creditRestored
    ) {
      const creditUsed = row.creditUsed ?? 0;
      const wallet = await getOrCreateWallet(ctx, row.creditReferralId);
      const next = applyWalletDelta(wallet.balance, wallet.debt, creditUsed);
      const balance = next.balance;
      const debt = next.debt;
      await ctx.db.patch(wallet._id, {
        balance,
        debt,
        totalUsed: Math.max(0, wallet.totalUsed - creditUsed),
        updatedAt: now,
      });
      await addLedger(ctx, {
        referralId: row.creditReferralId,
        orderId: row._id,
        type: 'refund_credit',
        amount: creditUsed,
        balanceAfter: balance,
        debtAfter: debt,
        note: 'برگشت اعتبار مصرف‌شده پس از استرداد کامل',
      });
      await ctx.db.patch(row._id, { creditRestored: true });
    }

    await logAudit(
      ctx,
      'recordRefund',
      `استرداد ${args.amount}؛ مجموع استرداد ${refundedAmount} از ${paid}؛ اصلاح پاداش ${rewardDelta}؛ دلیل: ${reason}`,
      row._id,
      row.referralId,
    );
    return { ok: true as const, refundedAmount, paymentStatus, rewardDelta };
  },
});

// اصلاح دستی اعتبار یک معرف با دلیل. موجودی منفی ممنوع است.
export const adjustCredit = mutation({
  args: {
    token: v.string(),
    referralId: v.id('referrals'),
    amount: v.number(),
    note: v.string(),
  },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    if (!Number.isInteger(args.amount) || args.amount === 0 || Math.abs(args.amount) > MAX_AMOUNT) {
      return { ok: false as const, message: 'مبلغ اصلاح باید عدد صحیح و غیرصفر باشد.' };
    }
    const note = cleanText(args.note, 200);
    if (note.length < 3) {
      return { ok: false as const, message: 'دلیل اصلاح اعتبار را بنویس.' };
    }
    const referral = await ctx.db.get(args.referralId);
    if (!referral) return { ok: false as const, message: 'این معرف پیدا نشد.' };
    const wallet = await getOrCreateWallet(ctx, args.referralId);
    if (args.amount < 0 && -args.amount > wallet.balance) {
      return { ok: false as const, message: 'موجودی این معرف برای این کاهش کافی نیست.' };
    }
    const next = applyWalletDelta(wallet.balance, wallet.debt, args.amount);
    const balance = next.balance;
    const debt = next.debt;
    const now = Date.now();
    await ctx.db.patch(wallet._id, { balance, debt, updatedAt: now });
    await addLedger(ctx, {
      referralId: args.referralId,
      type: 'manual_adjust',
      amount: args.amount,
      balanceAfter: balance,
      debtAfter: debt,
      note,
    });
    await logAudit(
      ctx,
      'adjustCredit',
      `اصلاح اعتبار ${referral.code}: ${args.amount}؛ موجودی تازه ${balance}؛ دلیل: ${note}`,
      undefined,
      args.referralId,
    );
    return { ok: true as const, balance };
  },
});

// تأیید دستی مالکیت کد قدیمی توسط مدیر: کدهای قدیمی توکن خصوصی ندارند.
// مدیر پس از بررسی مالکیت، یک کلید تازه می‌سازد و فقط یک بار به او می‌دهد تا به صاحب
// کدِ تأییدشده بدهد. فقط هش کلید ذخیره می‌شود و اقدام در تاریخچهٔ مدیر ثبت می‌شود.
// هیچ اطلاعات شخصی مشتری در این مسیر خوانده یا برگردانده نمی‌شود.
export const verifyLegacyOwnership = mutation({
  args: { token: v.string(), referralId: v.id('referrals'), note: v.string() },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    const note = cleanText(args.note, 200);
    if (note.length < 3) {
      return { ok: false as const, message: 'نحوهٔ تأیید مالکیت را بنویس.' };
    }
    const referral = await ctx.db.get(args.referralId);
    if (!referral) return { ok: false as const, message: 'این معرف پیدا نشد.' };
    if (referral.ownerTokenHash) {
      return {
        ok: false as const,
        message: 'این کد از قبل کلید مالکیت دارد؛ نیازی به تأیید دوباره نیست.',
      };
    }
    const ownerToken = randomToken();
    const ownerTokenHash = await sha256Hex(ownerToken);
    const now = Date.now();
    await ctx.db.patch(referral._id, {
      ownerTokenHash,
      ownershipVerifiedAt: now,
      ownershipNote: note,
    });
    await logAudit(
      ctx,
      'verifyLegacyOwnership',
      `تأیید دستی مالکیت کد ${referral.code}؛ نحوهٔ تأیید: ${note}`,
      undefined,
      referral._id,
    );
    return { ok: true as const, ownerToken };
  },
});

// غیرفعال‌سازی یا فعال‌سازی نرم یک کد معرفی. رکورد، بازدیدها، سفارش‌های قبلی،
// کیف اعتبار و دفترکل حفظ می‌شوند؛ فقط ثبت بازدید تازه، انتساب سفارش تازه و
// مصرف اعتبار جدید متوقف می‌شود. دلیل و اقدام در تاریخچهٔ مدیر ثبت می‌شود.
export const setReferralDisabled = mutation({
  args: {
    token: v.string(),
    referralId: v.id('referrals'),
    disabled: v.boolean(),
    note: v.string(),
  },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    const note = cleanText(args.note, 200);
    if (note.length < 3) {
      return { ok: false as const, message: 'دلیل غیرفعال یا فعال کردن کد را بنویس.' };
    }
    const referral = await ctx.db.get(args.referralId);
    if (!referral) return { ok: false as const, message: 'این معرف پیدا نشد.' };
    const isDisabled = Boolean(referral.disabledAt);
    if (args.disabled === isDisabled) {
      return {
        ok: false as const,
        message: args.disabled ? 'این کد از قبل غیرفعال است.' : 'این کد از قبل فعال است.',
      };
    }
    if (args.disabled) {
      await ctx.db.patch(referral._id, { disabledAt: Date.now(), disabledReason: note });
    } else {
      await ctx.db.patch(referral._id, { disabledAt: undefined, disabledReason: undefined });
    }
    const action = args.disabled ? 'disableReferral' : 'enableReferral';
    await logAudit(
      ctx,
      action,
      `${args.disabled ? 'غیرفعال‌سازی' : 'فعال‌سازی'} کد ${referral.code}؛ دلیل: ${note}`,
      undefined,
      referral._id,
    );
    return { ok: true as const };
  },
});

// فهرست معرف‌ها، دفترکل، تاریخچهٔ اقدامات و موارد مشکوک؛ فقط برای مدیر.
export const referralDetails = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await requireSession(ctx, args.token);
    const referrals = await ctx.db.query('referrals').take(500);
    const wallets = await ctx.db.query('wallets').take(500);
    const orders = await ctx.db.query('orders').take(1000);
    const ledgerRows = await ctx.db
      .query('walletLedger')
      .withIndex('by_created')
      .order('desc')
      .take(400);
    const auditRows = await ctx.db
      .query('adminAudit')
      .withIndex('by_created')
      .order('desc')
      .take(200);

    const walletByReferral = new Map<string, (typeof wallets)[number]>();
    for (const w of wallets) walletByReferral.set(w.referralId, w);
    const referralById = new Map<string, (typeof referrals)[number]>();
    const referralByCode = new Map<string, (typeof referrals)[number]>();
    for (const r of referrals) {
      referralById.set(r._id, r);
      referralByCode.set(r.code, r);
    }

    const orderedByReferral = new Map<string, number>();
    const paidByReferral = new Map<string, number>();
    const paidAmountByReferral = new Map<string, number>();
    for (const o of orders) {
      if (!o.referralId) continue;
      orderedByReferral.set(o.referralId, (orderedByReferral.get(o.referralId) ?? 0) + 1);
      const p = o.paymentStatus ?? 'unpaid';
      if (p === 'paid' || p === 'refunded_partial' || p === 'refunded_full') {
        paidByReferral.set(o.referralId, (paidByReferral.get(o.referralId) ?? 0) + 1);
        paidAmountByReferral.set(
          o.referralId,
          (paidAmountByReferral.get(o.referralId) ?? 0) + (o.paidAmount ?? 0),
        );
      }
    }

    // تعداد بازدیدهای ثبت‌شده برای هر کد (برای بررسی وابستگی‌ها و سابقه).
    const captureCountByReferral = new Map<string, number>();
    for (const r of referrals) {
      const rows = await ctx.db
        .query('referralCaptures')
        .withIndex('by_referral', (q) => q.eq('referralId', r._id))
        .take(500);
      captureCountByReferral.set(r._id, rows.length);
    }

    // موارد مشکوک: خودمعرفی ردشده، یا سفارشی که شماره‌اش با شمارهٔ ثبت‌شدهٔ معرف یکی است.
    const suspicious: {
      orderId: string;
      name: string;
      phone: string;
      code: string;
      reason: string;
      createdAt: number;
    }[] = [];
    const suspiciousByReferral = new Map<string, number>();
    for (const o of orders) {
      let reason = '';
      let code = o.blockedReferralCode ?? o.referralCode ?? '';
      let refId: string | undefined = o.referralId;
      if (o.referralBlocked === 'self_owner') reason = 'خودمعرفی از همان مرورگر سازندهٔ کد';
      else if (o.referralBlocked === 'self_phone') reason = 'شمارهٔ سفارش با شمارهٔ معرف یکی است';
      else if (o.referralBlocked === 'referral_disabled') reason = 'کد معرفی هنگام ثبت سفارش غیرفعال بوده است';
      else {
        const ref = o.referralId
          ? referralById.get(o.referralId)
          : o.referralCode
            ? referralByCode.get(o.referralCode)
            : undefined;
        if (ref) {
          const inviterPhone = ref.inviterPhoneNormalized || normalizePhone(ref.inviterPhone ?? '');
          if (inviterPhone && inviterPhone === o.phone) {
            reason = 'شمارهٔ سفارش با شمارهٔ معرف یکی است';
            code = ref.code;
            refId = ref._id;
          }
        }
      }
      if (reason) {
        if (!refId && code) {
          const byCode = referralByCode.get(code);
          if (byCode) refId = byCode._id;
        }
        suspicious.push({
          orderId: o._id,
          name: o.name,
          phone: o.phone,
          code,
          reason,
          createdAt: o.createdAt,
        });
        if (refId) {
          suspiciousByReferral.set(refId, (suspiciousByReferral.get(refId) ?? 0) + 1);
        }
      }
    }

    return {
      referrals: referrals
        .slice()
        .sort((a, b) => b.createdAt - a.createdAt)
        .map((r) => {
          const w = walletByReferral.get(r._id);
          return {
            id: r._id as string,
            code: r.code,
            inviterName: r.inviterName,
            inviterPhone: r.inviterPhone,
            createdAt: r.createdAt,
            hasOwnerKey: Boolean(r.ownerTokenHash),
            ownershipVerifiedAt: r.ownershipVerifiedAt ?? 0,
            ownershipNote: r.ownershipNote ?? '',
            ordersCount: orderedByReferral.get(r._id) ?? 0,
            paidOrdersCount: paidByReferral.get(r._id) ?? 0,
            totalPaidAmount: paidAmountByReferral.get(r._id) ?? 0,
            capturesCount: captureCountByReferral.get(r._id) ?? 0,
            disabledAt: r.disabledAt ?? 0,
            disabledReason: r.disabledReason ?? '',
            balance: w?.balance ?? 0,
            debt: w?.debt ?? 0,
            totalEarned: w?.totalEarned ?? 0,
            totalUsed: w?.totalUsed ?? 0,
            suspiciousCount: suspiciousByReferral.get(r._id) ?? 0,
            orders: orders
              .filter((o) => o.referralId === r._id)
              .sort((a, b) => b.createdAt - a.createdAt)
              .slice(0, 100)
              .map((o) => ({
                id: o._id as string,
                createdAt: o.createdAt,
                name: o.name,
                phone: o.phone,
                paymentStatus: o.paymentStatus ?? 'unpaid',
                baseAmount: o.baseAmount ?? 0,
                discountAmount: o.discountAmount ?? 0,
                creditUsed: o.creditUsed ?? 0,
                paidAmount: o.paidAmount ?? 0,
                refundedAmount: o.refundedAmount ?? 0,
                rewardAmount: o.rewardAmount ?? 0,
                rewardStatus: o.rewardStatus ?? 'none',
              })),
          };
        }),
      ledger: ledgerRows.map((l) => ({
        id: l._id as string,
        referralId: l.referralId as string,
        referralCode: referralById.get(l.referralId)?.code ?? '',
        orderId: (l.orderId ?? '') as string,
        type: l.type,
        amount: l.amount,
        balanceAfter: l.balanceAfter,
        debtAfter: l.debtAfter,
        note: l.note ?? '',
        createdAt: l.createdAt,
      })),
      audit: auditRows.map((a) => ({
        id: a._id as string,
        action: a.action,
        orderId: (a.orderId ?? '') as string,
        referralCode: a.referralId ? referralById.get(a.referralId)?.code ?? '' : '',
        details: a.details,
        createdAt: a.createdAt,
      })),
      suspicious: suspicious.sort((a, b) => b.createdAt - a.createdAt).slice(0, 100),
    };
  },
});

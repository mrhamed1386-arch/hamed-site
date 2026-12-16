import { mutation, query } from './_generated/server';
import type { MutationCtx, QueryCtx } from './_generated/server';
import { internal } from './_generated/api';
import { v } from 'convex/values';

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

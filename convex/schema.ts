import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

// یک جدول ساده برای درخواست‌هایی که از فرم سایت می‌آید.
// هر ردیف یک سفارش/درخواست است.
export default defineSchema({
  orders: defineTable({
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
    // کد ارجاع: اگر مشتری از پیوند شخصی یک معرف آمده باشد، کد او اینجاست.
    referralCode: v.optional(v.string()),
    // نام معرف (از جدول referrals) تا در پنل بدون جست‌وجو دیده شود.
    referredBy: v.optional(v.string()),
    status: v.string(),
    contactedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index('by_phone', ['phone', 'createdAt'])
    .index('by_created', ['createdAt'])
    .index('by_status', ['status', 'createdAt']),

  // نظرهای کاربران سایت. ایمیل و شماره فقط برای پیگیری در همین جدول می‌ماند
  // و هیچ‌جا نمایش داده نمی‌شود؛ فقط نام، امتیاز و متن نظر عمومی است.
  // ایمیل و شماره اختیاری‌اند و اگر وارد نشوند، رشتهٔ خالی ذخیره می‌شود.
  reviews: defineTable({
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    rating: v.number(),
    text: v.string(),
    // وضعیت نمایش: pending (در انتظار تأیید)، published (تأیید شده)، hidden (رد شده).
    // نظر تازه تا تأیید نشدن در سایت دیده نمی‌شود.
    status: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index('by_created', ['createdAt'])
    .index('by_status', ['status', 'createdAt'])
    .index('by_email', ['email', 'createdAt'])
    .index('by_phone', ['phone', 'createdAt']),

  // گزارش ارسال پیام‌های تلگرام؛ برای پیگیری خطاهای اتصال در پنل مدیریت.
  // هیچ توکن یا اطلاعات خصوصی کاربر در این جدول ذخیره نمی‌شود.
  telegramLogs: defineTable({
    kind: v.string(),
    refId: v.optional(v.string()),
    ok: v.boolean(),
    error: v.optional(v.string()),
    createdAt: v.number(),
  }).index('by_created', ['createdAt']),

  // کدهای معرفی: هر معرف یک کد یکتا دارد که با آن پیوند شخصی می‌سازد.
  referrals: defineTable({
    code: v.string(),
    inviterName: v.string(),
    inviterPhone: v.string(),
    createdAt: v.number(),
  }).index('by_code', ['code']),

  // رمز پنل مدیریت. فقط یک ردیف دارد و رمز به‌صورت درهم‌شده (هش) ذخیره می‌شود.
  adminAuth: defineTable({
    salt: v.string(),
    hash: v.string(),
    method: v.string(),
    iterations: v.number(),
    updatedAt: v.number(),
  }),

  // نشست‌های ورود پنل. هر ورود موفق یک توکن موقت می‌سازد.
  adminSessions: defineTable({
    token: v.string(),
    createdAt: v.number(),
    expiresAt: v.number(),
  }).index('by_token', ['token']),

  // شمارندهٔ تلاش‌های ناموفق ورود، برای جلوگیری از حدس زدن رمز.
  loginGuard: defineTable({
    key: v.string(),
    failures: v.number(),
    lockedUntil: v.number(),
    updatedAt: v.number(),
  }).index('by_key', ['key']),
});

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
    // شناسهٔ واقعی رکورد معرف در جدول referrals (برای اتصال سفارش به کیف اعتبار).
    referralId: v.optional(v.id('referrals')),
    // زمان ثبت کد معرفی در مرورگر (برای کنترل پنجرهٔ ۳۰روزه).
    referralCapturedAt: v.optional(v.number()),
    // فقط اولین سفارش واجد شرایط هر شماره تخفیف دعوت‌شونده و پاداش معرف می‌گیرد.
    referralEligible: v.optional(v.boolean()),
    // اگر معرفی به دلیل خودمعرفی رد شد، دلیلش برای بررسی مدیر اینجاست.
    referralBlocked: v.optional(v.string()),
    blockedReferralCode: v.optional(v.string()),
    // ---------- اطلاعات مالی سفارش (فقط توسط مدیر ثبت می‌شود) ----------
    baseAmount: v.optional(v.number()), // مبلغ نهایی توافق‌شده
    discountPercent: v.optional(v.number()), // ۰ یا ۱۰
    discountAmount: v.optional(v.number()), // تخفیف دعوت‌شونده
    creditUsed: v.optional(v.number()), // اعتبار مصرف‌شده از کیف معرف
    creditReferralId: v.optional(v.id('referrals')), // کیف اعتباری که مصرف شده
    creditRestored: v.optional(v.boolean()), // با استرداد کامل، اعتبار مصرف‌شده برگشته؟
    payableAmount: v.optional(v.number()), // مبلغ قابل پرداخت پس از تخفیف و اعتبار
    paidAmount: v.optional(v.number()), // مبلغ واقعاً دریافت‌شده
    refundedAmount: v.optional(v.number()), // مجموع مبلغ استردادشده
    // unpaid | paid | refunded_partial | refunded_full
    paymentStatus: v.optional(v.string()),
    paymentConfirmedAt: v.optional(v.number()),
    rewardAmount: v.optional(v.number()), // پاداش ۱۰٪ معرف
    // none | issued | adjusted | reversed
    rewardStatus: v.optional(v.string()),
    status: v.string(),
    contactedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index('by_phone', ['phone', 'createdAt'])
    .index('by_created', ['createdAt'])
    .index('by_status', ['status', 'createdAt'])
    .index('by_referral', ['referralId', 'createdAt']),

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
    // شمارهٔ تمیز معرف برای مقایسهٔ خودمعرفی (شماره تأیید هویت‌شده نیست).
    inviterPhoneNormalized: v.optional(v.string()),
    // هش توکن خصوصی صاحب کد؛ برای نمایش آمار فقط به صاحب همان مرورگر و تشخیص خودمعرفی.
    ownerTokenHash: v.optional(v.string()),
    // برای کدهای قدیمی: مدیر پس از بررسی دستی مالکیت، کلید صاحب کد را ثبت می‌کند.
    ownershipVerifiedAt: v.optional(v.number()),
    ownershipNote: v.optional(v.string()),
    // غیرفعال‌سازی نرم: رکورد، بازدیدها، سفارش‌های قبلی و دفترکل حفظ می‌شوند؛
    // فقط ثبت بازدید تازه و انتساب سفارش تازه با این کد متوقف می‌شود.
    disabledAt: v.optional(v.number()),
    disabledReason: v.optional(v.string()),
    createdAt: v.number(),
  }).index('by_code', ['code']),

  // کیف اعتبار هر معرف. اعتبار فقط برای سفارش بعدی خودش مصرف می‌شود و قابل برداشت نقدی نیست.
  wallets: defineTable({
    referralId: v.id('referrals'),
    balance: v.number(), // اعتبار قابل استفاده
    debt: v.number(), // بدهی ناشی از اصلاح/استرداد بیش از موجودی
    totalEarned: v.number(), // مجموع پاداش‌های صادرشده
    totalUsed: v.number(), // مجموع اعتبار مصرف‌شده
    updatedAt: v.number(),
  }).index('by_referral', ['referralId']),

  // دفترکل تغییرناپذیر اعتبار: هر افزایش، مصرف، اصلاح یا استرداد یک ردیف تازه است.
  // هیچ تابعی این ردیف‌ها را ویرایش یا حذف نمی‌کند.
  walletLedger: defineTable({
    referralId: v.id('referrals'),
    orderId: v.optional(v.id('orders')),
    // reward | credit_use | refund_adjust | refund_credit | manual_adjust
    type: v.string(),
    amount: v.number(), // مثبت: افزایش، منفی: کاهش
    balanceAfter: v.number(),
    debtAfter: v.number(),
    note: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index('by_referral', ['referralId', 'createdAt'])
    .index('by_order_type', ['orderId', 'type'])
    .index('by_created', ['createdAt']),

  // تاریخچهٔ اقدامات مالی و حساس مدیر (فقط برای صاحب سایت).
  adminAudit: defineTable({
    action: v.string(),
    orderId: v.optional(v.id('orders')),
    referralId: v.optional(v.id('referrals')),
    details: v.string(),
    createdAt: v.number(),
  }).index('by_created', ['createdAt']),

  // ثبت بازدید از لینک معرفی: زمان ثبت و انقضا فقط توسط سرور تعیین می‌شود.
  // مرورگر فقط یک توکن تصادفی نگه می‌دارد و سرور با آن اعتبار ۳۰روزه و First-touch را کنترل می‌کند.
  referralCaptures: defineTable({
    token: v.string(),
    code: v.string(),
    referralId: v.id('referrals'),
    createdAt: v.number(),
    expiresAt: v.number(),
  })
    .index('by_token', ['token'])
    .index('by_expires', ['expiresAt'])
    .index('by_referral', ['referralId']),

  // شمارندهٔ ساخت کد معرفی برای هر مرورگر و سقف کلی، برای جلوگیری از ساخت انبوه.
  referralGuards: defineTable({
    key: v.string(),
    count: v.number(),
    windowStart: v.number(),
    updatedAt: v.number(),
  }).index('by_key', ['key']),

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

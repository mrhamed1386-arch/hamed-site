import { internalAction, internalQuery } from './_generated/server';
import { internal } from './_generated/api';
import { v } from 'convex/values';

// ---------- تنظیمات ----------
// این دو مقدار در داشبورد Convex، بخش Environment Variables گذاشته می‌شوند.
// اگر نباشند، هیچ پیامی فرستاده نمی‌شود و بقیهٔ سایت عادی کار می‌کند.
const BOT_TOKEN = () => process.env.TELEGRAM_BOT_TOKEN ?? '';
const CHAT_ID = () => process.env.TELEGRAM_CHAT_ID ?? '';
const REMIND_DAYS = 3;

function faDate(ts: number): string {
  try {
    return new Date(ts).toLocaleString('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return new Date(ts).toISOString();
  }
}

async function sendTelegram(text: string): Promise<boolean> {
  const token = BOT_TOKEN();
  const chat = CHAT_ID();
  if (!token || !chat) return false;
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chat,
        text,
        disable_web_page_preview: true,
      }),
    });
    if (!response.ok) {
      console.error('telegram sendMessage failed', response.status, await response.text());
    }
    return response.ok;
  } catch (error) {
    console.error('telegram request failed', error);
    return false;
  }
}

// ---------- خواندن سفارش برای پیام ----------
export const orderById = internalQuery({
  args: { orderId: v.id('orders') },
  handler: async (ctx, args) => {
    const row = await ctx.db.get(args.orderId);
    if (!row) return null;
    return {
      name: row.name,
      phone: row.phone,
      type: row.type,
      idea: row.idea,
      budget: row.budget,
      timeline: row.timeline,
      channel: row.channel,
      telegramId: row.telegramId,
      createdAt: row.createdAt,
    };
  },
});

// ---------- سفارش‌های قدیمیِ پیگیری‌نشده ----------
export const pendingForReminder = internalQuery({
  args: { before: v.number() },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query('orders')
      .withIndex('by_status', (q) => q.eq('status', 'new').lte('createdAt', args.before))
      .take(30);
    return rows.map((row) => ({
      name: row.name,
      phone: row.phone,
      type: row.type,
      createdAt: row.createdAt,
    }));
  },
});

// ---------- پیام «سفارش جدید» ----------
export const newOrder = internalAction({
  args: { orderId: v.id('orders') },
  handler: async (ctx, args) => {
    const order = await ctx.runQuery(internal.notify.orderById, { orderId: args.orderId });
    if (!order) return null;
    const text = [
      'درخواست تازه از سایت',
      '',
      `نام: ${order.name}`,
      `نوع پروژه: ${order.type}`,
      `بودجه: ${order.budget}`,
      `زمان تحویل: ${order.timeline}`,
      `شماره: ${order.phone}`,
      `راه تماس: ${order.channel}${
        order.telegramId ? ` (${order.telegramId})` : ''
      }`,
      '',
      `ایده: ${order.idea.slice(0, 500)}`,
      '',
      `زمان ثبت: ${faDate(order.createdAt)}`,
    ].join('\n');
    const sent = await sendTelegram(text);
    return { sent };
  },
});

// ---------- نظر تازه ----------
// هر نظر تازه برای صاحب سایت پیام می‌فرستد تا بداند باید در پنل تأییدش کند.
export const reviewById = internalQuery({
  args: { reviewId: v.id('reviews') },
  handler: async (ctx, args) => {
    const row = await ctx.db.get(args.reviewId);
    if (!row) return null;
    return {
      name: row.name,
      rating: row.rating,
      email: row.email,
      phone: row.phone,
      text: row.text,
      createdAt: row.createdAt,
    };
  },
});

export const newReview = internalAction({
  args: { reviewId: v.id('reviews') },
  handler: async (ctx, args) => {
    const review = await ctx.runQuery(internal.notify.reviewById, { reviewId: args.reviewId });
    if (!review) return null;
    const text = [
      'نظر تازه از سایت',
      '',
      `نام: ${review.name}`,
      `امتیاز: ${review.rating} از ۵`,
      `ایمیل: ${review.email}`,
      `شماره: ${review.phone}`,
      '',
      `نظر: ${review.text.slice(0, 400)}`,
      '',
      `زمان ثبت: ${faDate(review.createdAt)}`,
      'این نظر در سایت نمایش داده نمی‌شود تا در پنل تأییدش کنی.',
    ].join('\n');
    const sent = await sendTelegram(text);
    return { sent };
  },
});

// ---------- تغییر وضعیت سفارش ----------
const ORDER_STATUS: Record<string, string> = {
  new: 'جدید',
  contacted: 'تماس گرفته شد',
  done: 'انجام شد',
  ignored: 'رد شد',
};

export const orderStatus = internalAction({
  args: { name: v.string(), phone: v.string(), type: v.string(), status: v.string() },
  handler: async (_ctx, args) => {
    const text = [
      'وضعیت سفارش عوض شد',
      '',
      `نام: ${args.name}`,
      `شماره: ${args.phone}`,
      `نوع پروژه: ${args.type}`,
      `وضعیت تازه: ${ORDER_STATUS[args.status] ?? args.status}`,
      '',
      'این سفارش در فهرست «بررسی شده» پنل است.',
    ].join('\n');
    const sent = await sendTelegram(text);
    return { sent };
  },
});

// ---------- تغییر وضعیت نظر ----------
const REVIEW_STATUS: Record<string, string> = {
  pending: 'در انتظار تأیید',
  published: 'تأیید و نمایش',
  hidden: 'پنهان',
};

export const reviewStatus = internalAction({
  args: { name: v.string(), status: v.string() },
  handler: async (_ctx, args) => {
    const text = [
      'وضعیت نظر عوض شد',
      '',
      `نام: ${args.name}`,
      `وضعیت تازه: ${REVIEW_STATUS[args.status] ?? args.status}`,
    ].join('\n');
    const sent = await sendTelegram(text);
    return { sent };
  },
});

// ---------- حذف نظر ----------
export const reviewDeleted = internalAction({
  args: { name: v.string() },
  handler: async (_ctx, args) => {
    const sent = await sendTelegram(`یک نظر از دیتابیس حذف شد\n\nنام: ${args.name}`);
    return { sent };
  },
});

// ---------- ورود به پنل ----------
// برای امنیت: اگر خودت وارد نشدی، بدانی یک نفر دیگر وارد شده است.
export const adminLogin = internalAction({
  args: { at: v.number() },
  handler: async (_ctx, args) => {
    const sent = await sendTelegram(`ورود به پنل مدیریت\n\nزمان: ${faDate(args.at)}`);
    return { sent };
  },
});

// ---------- تست اتصال ربات ----------
// با «npx convex run notify:test» یک پیام واقعی به تلگرام می‌رود
// تا مطمئن شوی توکن و آیدی چت درست هستند.
export const test = internalAction({
  args: {},
  handler: async () => {
    if (!BOT_TOKEN() || !CHAT_ID()) {
      return { sent: false, reason: 'TELEGRAM_BOT_TOKEN یا TELEGRAM_CHAT_ID تنظیم نشده است.' };
    }
    const sent = await sendTelegram('ربات وصل شد ✅\nاز این به بعد سفارش‌های جدید سایت همین‌جا می‌آید.');
    return { sent, reason: sent ? '' : 'تلگرام پیام را قبول نکرد. توکن یا آیدی چت را چک کن.' };
  },
});

// ---------- یادآوری روزانه ----------
export const reminder = internalAction({
  args: {},
  handler: async () => {
    const before = Date.now() - REMIND_DAYS * 24 * 60 * 60 * 1000;
    const rows = await ctx.runQuery(internal.notify.pendingForReminder, { before });
    if (rows.length === 0) return { sent: false, count: 0 };

    const lines = rows
      .slice(0, 15)
      .map((row) => {
        const days = Math.floor((Date.now() - row.createdAt) / (24 * 60 * 60 * 1000));
        return `• ${row.name} — ${row.phone} — ${row.type} (${days} روز پیش)`;
      });

    const text = [
      `${rows.length} سفارش هنوز «جدید» است و پیگیری نشده:`,
      '',
      ...lines,
      '',
      'برای دیدن همه: پنل مدیریت سایت (/admin)',
    ].join('\n');

    const sent = await sendTelegram(text);
    return { sent, count: rows.length };
  },
});

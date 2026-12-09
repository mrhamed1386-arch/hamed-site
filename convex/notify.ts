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

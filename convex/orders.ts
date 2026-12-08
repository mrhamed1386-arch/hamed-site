import { mutation } from './_generated/server';
import { v } from 'convex/values';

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
  },
  handler: async (ctx, args) => {
    const order = {
      type: clean(args.type, 80),
      idea: clean(args.idea, 620),
      budget: clean(args.budget, 80),
      timeline: clean(args.timeline, 80),
      readiness: clean(args.readiness, 80),
      name: clean(args.name, 40),
      phone: clean(args.phone, 40),
      telegramId: clean(args.telegramId, 60),
      channel: clean(args.channel, 20),
      contact: clean(args.contact, 120),
      preferredTime: clean(args.preferredTime, 40),
    };

    if (order.name.length < 2) throw new Error('نام خیلی کوتاه است.');
    if (!/^[+]?[0-9\u06F0-\u06F9\s-]{9,15}$/.test(order.phone)) {
      throw new Error('شماره تلفن معتبر نیست.');
    }
    if (order.idea.length < 10) throw new Error('توضیح پروژه خیلی کوتاه است.');

    // جلوگیری از ثبت تکراری: اگر همین شماره در ۲ دقیقه گذشته ثبت شده، دوباره ذخیره نکن.
    const recent = await ctx.db
      .query('orders')
      .withIndex('by_phone', (q) => q.eq('phone', order.phone))
      .order('desc')
      .first();
    if (recent && Date.now() - recent.createdAt < 2 * 60 * 1000) {
      return { id: recent._id, duplicate: true };
    }

    const id = await ctx.db.insert('orders', {
      ...order,
      status: 'new',
      createdAt: Date.now(),
    });
    return { id, duplicate: false };
  },
});

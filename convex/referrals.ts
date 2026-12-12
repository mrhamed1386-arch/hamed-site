import { mutation } from './_generated/server';
import { v } from 'convex/values';

// ساخت کد ارجاع برای یک معرف. کد باید کوتاه و یکتا باشد.
function makeCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  for (const b of bytes) out += chars[b % chars.length];
  return out;
}

// سقف تعداد کد در یک ساعت، جلوی ساخت انبوه را می‌گیرد.
const MAX_PER_HOUR = 20;

export const create = mutation({
  args: {
    inviterName: v.string(),
    inviterPhone: v.string(),
  },
  handler: async (ctx, args) => {
    const name = args.inviterName.trim().slice(0, 40);
    if (name.length < 2) throw new Error('نام معرف را بنویسید.');
    const phone = args.inviterPhone.trim().slice(0, 20);

    const since = Date.now() - 60 * 60 * 1000;
    const recent = await ctx.db
      .query('referrals')
      .filter((q) => q.gte(q.field('createdAt'), since))
      .collect();
    if (recent.length >= MAX_PER_HOUR) {
      throw new Error('درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کن.');
    }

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

    await ctx.db.insert('referrals', {
      code,
      inviterName: name,
      inviterPhone: phone,
      createdAt: Date.now(),
    });
    return { code };
  },
});


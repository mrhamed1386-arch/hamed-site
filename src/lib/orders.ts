import { ConvexHttpClient } from 'convex/browser';
import type { FunctionReference } from 'convex/server';
import { isPhoneChannel, normalizePhone, type Draft } from './order';

// آدرس پایگاه‌داده هنگام ساخت سایت خوانده می‌شود (متغیر VITE_CONVEX_URL).
const url = import.meta.env.VITE_CONVEX_URL as string | undefined;
const CREATE = 'orders:create' as unknown as FunctionReference<'mutation'>;

let client: ConvexHttpClient | null = null;

function getClient(): ConvexHttpClient | null {
  if (!url) return null;
  if (!client) client = new ConvexHttpClient(url);
  return client;
}

// تا وقتی آدرس پایگاه‌داده تنظیم نشده، سایت نباید بگوید درخواست ذخیره شده است.
export const databaseReady = Boolean(url);

export type SaveResult = 'saved' | 'duplicate' | 'failed' | 'off';

export type ReferralMeta = {
  // توکن ثبت سروری که پس از بازدید از لینک معرفی گرفته شده است.
  referralToken?: string;
  refOwnerToken?: string;
};

// ذخیره درخواست روی سرور. هیچ‌وقت خطا پرتاب نمی‌کند تا ارسال پیام کاربر متوقف نشود.
export async function saveOrder(
  draft: Draft,
  honeypot = '',
  referral: ReferralMeta = {},
): Promise<SaveResult> {
  const c = getClient();
  if (!c) return 'off';
  try {
    const call = c.mutation(CREATE, {
      type: draft.type,
      idea: draft.idea,
      budget: draft.budget,
      timeline: draft.timeline,
      readiness: draft.readiness,
      name: draft.name,
      phone: normalizePhone(draft.phone),
      telegramId: draft.telegramId,
      channel: draft.channel,
      contact: isPhoneChannel(draft.channel) ? normalizePhone(draft.contact) : draft.contact,
      preferredTime: draft.preferredTime,
      like: draft.like,
      referralToken: referral.referralToken,
      refOwnerToken: referral.refOwnerToken,
      website: honeypot,
    });
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), 8000),
    );
    const result = (await Promise.race([call, timeout])) as { duplicate?: boolean };
    return result?.duplicate ? 'duplicate' : 'saved';
  } catch {
    return 'failed';
  }
}

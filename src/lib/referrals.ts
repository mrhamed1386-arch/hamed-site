import { ConvexHttpClient } from 'convex/browser';
import type { FunctionReference } from 'convex/server';

const url = import.meta.env.VITE_CONVEX_URL as string | undefined;
const CREATE = 'referrals:create' as unknown as FunctionReference<'mutation'>;

let client: ConvexHttpClient | null = null;
function getClient(): ConvexHttpClient | null {
  if (!url) return null;
  if (!client) client = new ConvexHttpClient(url);
  return client;
}

const REFERRAL_STORAGE_KEY = 'referral-code-v1';

// ذخیرهٔ کد ارجاع در مرورگر تا هنگام ثبت سفارش همراه شود.
export function storeReferralCode(code: string) {
  const clean = code.trim().toUpperCase().slice(0, 20);
  if (!clean) return;
  try {
    localStorage.setItem(REFERRAL_STORAGE_KEY, clean);
  } catch {
    /* بی‌اثر */
  }
}

export function getStoredReferralCode(): string {
  try {
    return (localStorage.getItem(REFERRAL_STORAGE_KEY) ?? '').trim().toUpperCase();
  } catch {
    return '';
  }
}

// پس از ثبت موفق سفارش، کد ارجاع ذخیره‌شده پاک می‌شود تا دوباره به سفارش دیگر
// نسبت داده نشود.
export function clearStoredReferralCode() {
  try {
    localStorage.removeItem(REFERRAL_STORAGE_KEY);
  } catch {
    /* بی‌اثر */
  }
}


// ساخت کد ارجاع برای یک معرف. در صورت قطع بودن دیتابیس، null برمی‌گرداند.
export async function createReferralCode(
  inviterName: string,
  inviterPhone: string,
): Promise<string | null> {
  const c = getClient();
  if (!c) return null;
  try {
    const result = (await c.mutation(CREATE, {
      inviterName,
      inviterPhone,
    })) as { code?: string };
    return result?.code ?? null;
  } catch {
    return null;
  }
}

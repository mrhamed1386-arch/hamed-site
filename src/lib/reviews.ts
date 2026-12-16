import { ConvexHttpClient } from 'convex/browser';
import type { FunctionReference } from 'convex/server';

// آدرس پایگاه‌داده هنگام ساخت سایت خوانده می‌شود (متغیر VITE_CONVEX_URL).
const url = import.meta.env.VITE_CONVEX_URL as string | undefined;
const LIST = 'reviews:list' as unknown as FunctionReference<'query'>;
const CREATE = 'reviews:create' as unknown as FunctionReference<'mutation'>;

let client: ConvexHttpClient | null = null;

function getClient(): ConvexHttpClient | null {
  if (!url) return null;
  if (!client) client = new ConvexHttpClient(url);
  return client;
}

export const reviewsReady = Boolean(url);

export type Review = {
  name: string;
  rating: number;
  text: string;
  createdAt: number;
};

export async function loadReviews(): Promise<Review[]> {
  const c = getClient();
  if (!c) return [];
  try {
    const rows = (await c.query(LIST, {})) as Review[];
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

export type NewReview = {
  name: string;
  email: string;
  phone: string;
  rating: number;
  text: string;
  website?: string;
};

export type ReviewResult = 'saved' | 'duplicate' | 'failed' | 'off';

// پیام خطای سرور را از متن خطای Convex جدا می‌کند تا به کاربر نمایش داده شود.
function serverMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : '';
  const match = raw.match(/Uncaught Error:\s*([^\n]+)/);
  const text = (match?.[1] ?? raw.split('\n').pop() ?? '').trim();
  return text.slice(0, 200);
}

// ثبت نظر. خطا پرتاب نمی‌کند تا فرم قطع نشود.
export async function submitReview(
  input: NewReview,
): Promise<{ result: ReviewResult; message?: string }> {
  const c = getClient();
  if (!c) return { result: 'off' };
  try {
    const call = c.mutation(CREATE, input);
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), 10000),
    );
    const result = (await Promise.race([call, timeout])) as { duplicate?: boolean };
    return { result: result?.duplicate ? 'duplicate' : 'saved' };
  } catch (error) {
    const message = serverMessage(error);
    if (!message || message === 'timeout') {
      return { result: 'failed', message: 'ثبت نشد. یک بار دیگر تلاش کنید.' };
    }
    return { result: 'failed', message };
  }
}

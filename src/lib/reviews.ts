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

// ثبت نظر. خطا پرتاب نمی‌کند تا فرم قطع نشود.
export async function submitReview(input: NewReview): Promise<ReviewResult> {
  const c = getClient();
  if (!c) return 'off';
  try {
    const call = c.mutation(CREATE, input);
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), 10000),
    );
    const result = (await Promise.race([call, timeout])) as { duplicate?: boolean };
    return result?.duplicate ? 'duplicate' : 'saved';
  } catch {
    return 'failed';
  }
}

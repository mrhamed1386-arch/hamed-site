import { ConvexHttpClient } from 'convex/browser';
import type { FunctionReference } from 'convex/server';

const url = import.meta.env.VITE_CONVEX_URL as string | undefined;
const CREATE = 'referrals:create' as unknown as FunctionReference<'mutation'>;
const CAPTURE = 'referrals:capture' as unknown as FunctionReference<'mutation'>;
const MY_STATS = 'referrals:myStats' as unknown as FunctionReference<'query'>;

type ClientLike = {
  mutation: (ref: FunctionReference<'mutation'>, args: unknown) => Promise<unknown>;
  query: (ref: FunctionReference<'query'>, args: unknown) => Promise<unknown>;
};

let client: ClientLike | null = null;
let testClient: ClientLike | null = null;

// فقط برای تست‌های محلی: به‌جای اتصال شبکه‌ای، توابع سرور در حافظه صدا زده می‌شوند.
export function __setReferralTestClient(next: ClientLike | null) {
  testClient = next;
}

function getClient(): ClientLike | null {
  if (testClient) return testClient;
  if (!url) return null;
  if (!client) {
    const real = new ConvexHttpClient(url);
    client = {
      mutation: (ref, args) => real.mutation(ref as never, args as never) as Promise<unknown>,
      query: (ref, args) => real.query(ref as never, args as never) as Promise<unknown>,
    };
  }
  return client;
}

// مدت اعتبار لینک معرفی از لحظهٔ ثبت در سرور: ۳۰ روز.
export const REFERRAL_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

const REFERRAL_STORAGE_KEY = 'referral-code-v1';
const DEVICE_KEY = 'referral-device-v1';
const OWN_CODES_KEY = 'referral-own-codes-v1';

export type StoredReferral = {
  code: string;
  // توکن ثبت سروری. تا وقتی سرور پاسخ نداده، رشتهٔ خالی است و برای انتساب سفارش استفاده نمی‌شود.
  token: string;
  // فقط برای نمایش؛ اعتبار واقعی در سرور با time خود سرور بررسی می‌شود.
  expiresAt: number;
  // اگر خود کاربر صاحب این کد در همین مرورگر باشد، توکن خصوصی کد هم اینجاست
  // تا سرور خودمعرفی را تشخیص دهد. این توکن هیچ‌وقت در لینک قرار نمی‌گیرد.
  ownOwnerToken?: string;
};

type ServerCapture = { token: string; code: string; expiresAt: number };

export type MyReferral = {
  code: string;
  ownerToken: string;
  inviterName: string;
  createdAt: number;
};

type OwnCodes = Record<string, MyReferral>;

export type ReferralStats = {
  code: string;
  inviterName: string;
  createdAt: number;
  balance: number;
  debt: number;
  totalEarned: number;
  totalUsed: number;
  referredCount: number;
  successfulOrders: number;
  orders: {
    createdAt: number;
    paymentStatus: string;
    paidAmount: number;
    refundedAmount: number;
    discountAmount: number;
    rewardAmount: number;
    rewardStatus: string;
  }[];
};

function normalizeCode(value: string): string {
  return value.trim().toUpperCase().slice(0, 20);
}

function readOwnCodes(): OwnCodes {
  try {
    const raw = localStorage.getItem(OWN_CODES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const out: OwnCodes = {};
    for (const [code, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!value || typeof value !== 'object') continue;
      const v = value as Record<string, unknown>;
      if (typeof v.ownerToken !== 'string' || v.ownerToken.length < 20) continue;
      out[normalizeCode(code)] = {
        code: normalizeCode(code),
        ownerToken: v.ownerToken,
        inviterName: typeof v.inviterName === 'string' ? v.inviterName : '',
        createdAt: typeof v.createdAt === 'number' ? v.createdAt : 0,
      };
    }
    return out;
  } catch {
    return {};
  }
}

function writeOwnCodes(map: OwnCodes) {
  try {
    localStorage.setItem(OWN_CODES_KEY, JSON.stringify(map));
  } catch {
    /* بی‌اثر */
  }
}

function saveOwnCode(entry: MyReferral) {
  const map = readOwnCodes();
  map[entry.code] = entry;
  writeOwnCodes(map);
}

function readStoredRaw(): StoredReferral | null {
  try {
    const raw = localStorage.getItem(REFERRAL_STORAGE_KEY);
    if (!raw) return null;
    const value = raw.trim();
    if (!value) return null;
    // سازگاری با نسخهٔ قبلی: مقدار قدیمی فقط یک کد رشته‌ای بود.
    if (!value.startsWith('{')) {
      const code = normalizeCode(value);
      if (!/^[A-Z0-9]{4,20}$/.test(code)) return null;
      // توکن ندارد؛ در اولین فرصت از سرور توکن با زمان سرور گرفته می‌شود.
      return { code, token: '', expiresAt: 0 };
    }
    const parsed = JSON.parse(value) as Record<string, unknown>;
    const code = normalizeCode(typeof parsed.code === 'string' ? parsed.code : '');
    if (!/^[A-Z0-9]{4,20}$/.test(code)) return null;
    const token =
      typeof parsed.token === 'string' && /^[a-f0-9]{32,128}$/i.test(parsed.token.trim())
        ? parsed.token.trim()
        : '';
    const expiresAt = typeof parsed.expiresAt === 'number' ? parsed.expiresAt : 0;
    const ownOwnerToken =
      typeof parsed.ownOwnerToken === 'string' && parsed.ownOwnerToken.length >= 20
        ? parsed.ownOwnerToken
        : undefined;
    return { code, token, expiresAt, ownOwnerToken };
  } catch {
    return null;
  }
}

function writeStored(record: StoredReferral) {
  try {
    localStorage.setItem(REFERRAL_STORAGE_KEY, JSON.stringify(record));
  } catch {
    /* بی‌اثر */
  }
}

export function getStoredReferral(): StoredReferral | null {
  const record = readStoredRaw();
  if (!record) return null;
  const own = readOwnCodes()[record.code];
  const ownOwnerToken = own?.ownerToken ?? record.ownOwnerToken;
  if (ownOwnerToken && ownOwnerToken !== record.ownOwnerToken) {
    const updated = { ...record, ownOwnerToken };
    writeStored(updated);
    return updated;
  }
  return record;
}

// ثبت کد در حافظهٔ محلی (فقط نمایش و First-touch محلی). اعتبار واقعی را سرور تعیین می‌کند.
export function captureReferralCode(code: string): string {
  const clean = normalizeCode(code);
  if (!/^[A-Z0-9]{4,20}$/.test(clean)) return getStoredReferralCode();
  const existing = readStoredRaw();
  if (existing) return existing.code;
  const own = readOwnCodes()[clean];
  writeStored({
    code: clean,
    token: '',
    expiresAt: 0,
    ownOwnerToken: own?.ownerToken,
  });
  return clean;
}

let lastUrlRef = '';
let syncing: Promise<StoredReferral | null> | null = null;

async function serverCapture(
  code: string,
  existingToken?: string,
): Promise<ServerCapture | null | 'error'> {
  if (!/^[A-Z0-9]{4,20}$/.test(code)) return null;
  const c = getClient();
  if (!c) return 'error';
  try {
    const args: Record<string, string> = { code };
    if (existingToken) args.existingToken = existingToken;
    const result = (await c.mutation(CAPTURE, args)) as Partial<ServerCapture> | null;
    if (!result) return null;
    if (
      typeof result.token !== 'string' ||
      typeof result.code !== 'string' ||
      typeof result.expiresAt !== 'number'
    ) {
      return null;
    }
    return { token: result.token, code: normalizeCode(result.code), expiresAt: result.expiresAt };
  } catch {
    return 'error';
  }
}

function storeServerCapture(capture: ServerCapture): StoredReferral {
  const code = normalizeCode(capture.code);
  const own = readOwnCodes()[code];
  const record: StoredReferral = {
    code,
    token: capture.token,
    expiresAt: capture.expiresAt,
    ownOwnerToken: own?.ownerToken,
  };
  writeStored(record);
  return record;
}

async function doSync(): Promise<StoredReferral | null> {
  const raw = readStoredRaw();
  const urlCode = lastUrlRef;
  if (raw?.token) {
    // توکن موجود را با سرور بررسی می‌کنیم؛ اگر معتبر باشد همان می‌ماند (First-touch).
    const res = await serverCapture(raw.code, raw.token);
    if (res === 'error') return raw;
    if (res) return storeServerCapture(res);
    // توکن منقضی یا نامعتبر است؛ فقط یک بازدید تازه از لینک می‌تواند ثبت تازه بسازد.
    clearStoredReferralCode();
    if (urlCode) {
      const fresh = await serverCapture(urlCode);
      if (fresh && fresh !== 'error') return storeServerCapture(fresh);
    }
    return null;
  }
  const candidate = raw?.code || urlCode;
  if (!candidate) return null;
  const res = await serverCapture(candidate);
  if (res === 'error') return raw;
  if (res) return storeServerCapture(res);
  if (raw) clearStoredReferralCode();
  return null;
}

// همگام‌سازی ثبت معرفی با سرور: زمان ثبت، انقضا و First-touch را سرور تعیین می‌کند.
export function syncReferralCapture(): Promise<StoredReferral | null> {
  if (syncing) return syncing;
  syncing = doSync().finally(() => {
    syncing = null;
  });
  return syncing;
}

// ثبت کد از هر صفحه‌ای از سایت (از جمله صفحهٔ اصلی). سیاست First-touch:
// اگر کد معتبر و منقضی‌نشده‌ای از قبل ثبت شده باشد، کد جدید جای آن را نمی‌گیرد.
export async function captureReferralFromUrl(search?: string): Promise<string> {
  try {
    const query = search ?? (typeof window !== 'undefined' ? window.location.search : '');
    const params = new URLSearchParams(query);
    const ref = normalizeCode(params.get('ref') ?? '');
    const valid = /^[A-Z0-9]{4,20}$/.test(ref);
    lastUrlRef = valid ? ref : '';
    if (valid) captureReferralCode(ref);
    const synced = await syncReferralCapture();
    return synced?.code ?? getStoredReferralCode();
  } catch {
    return getStoredReferralCode();
  }
}

// قبل از ثبت سفارش: توکن معتبر از سرور گرفته می‌شود. اگر کد منقضی باشد، سرور آن را رد می‌کند.
export async function ensureReferralToken(): Promise<StoredReferral | null> {
  return syncReferralCapture();
}

export function getStoredReferralCode(): string {
  return getStoredReferral()?.code ?? '';
}

// فقط کد ثبت‌شده در این مرورگر پاک می‌شود؛ کدهایی که خود کاربر ساخته باقی می‌مانند.
export function clearStoredReferralCode() {
  try {
    localStorage.removeItem(REFERRAL_STORAGE_KEY);
  } catch {
    /* بی‌اثر */
  }
}

function getDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_KEY);
    if (existing && /^[A-Za-z0-9_-]{8,64}$/.test(existing)) return existing;
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    let id = '';
    for (const b of bytes) id += b.toString(16).padStart(2, '0');
    localStorage.setItem(DEVICE_KEY, id);
    return id;
  } catch {
    return '';
  }
}

// ساخت کد ارجاع برای معرف و نگه داشتن توکن خصوصی آن در همین مرورگر.
// در صورت قطع بودن دیتابیس، null برمی‌گرداند.
export async function createMyReferral(
  inviterName: string,
  inviterPhone: string,
): Promise<{ code: string; ownerToken: string } | null> {
  const c = getClient();
  if (!c) return null;
  try {
    const result = (await c.mutation(CREATE, {
      inviterName,
      inviterPhone,
      clientId: getDeviceId() || undefined,
    })) as { code?: string; ownerToken?: string };
    if (!result?.code || !result?.ownerToken) return null;
    saveOwnCode({
      code: result.code,
      ownerToken: result.ownerToken,
      inviterName: inviterName.trim().slice(0, 40),
      createdAt: Date.now(),
    });
    return { code: result.code, ownerToken: result.ownerToken };
  } catch {
    return null;
  }
}

// سازگاری با نسخهٔ قبلی: فقط کد را برمی‌گرداند.
export async function createReferralCode(
  inviterName: string,
  inviterPhone: string,
): Promise<string | null> {
  const created = await createMyReferral(inviterName, inviterPhone);
  return created?.code ?? null;
}

// آخرین کدی که این مرورگر ساخته است (برای نمایش پیوند و آمار به خود معرف).
export function getMyReferral(): MyReferral | null {
  const map = readOwnCodes();
  const list = Object.values(map).sort((a, b) => b.createdAt - a.createdAt);
  return list[0] ?? null;
}

// آمار معرفی فقط برای صاحب کد. اگر سرور پاسخ نداد یا کد قدیمی باشد، null برمی‌گردد.
export async function fetchReferralStats(
  code: string,
  ownerToken: string,
): Promise<ReferralStats | null> {
  const c = getClient();
  if (!c) return null;
  try {
    const result = (await c.query(MY_STATS, { code, ownerToken })) as ReferralStats | null;
    return result ?? null;
  } catch {
    return null;
  }
}

// بازیابی آمار کد قدیمی: فقط با کلید مالکیتی که مدیر پس از تأیید دستی داده است.
// اگر سرور کلید را نپذیرد، چیزی ذخیره نمی‌شود. هیچ اطلاعات مشتری در این پاسخ نیست.
export async function claimLegacyReferral(
  codeInput: string,
  tokenInput: string,
): Promise<{ ok: boolean; stats?: ReferralStats; message?: string }> {
  const code = normalizeCode(codeInput);
  const ownerToken = tokenInput.trim();
  if (!/^[A-Z0-9]{4,20}$/.test(code)) {
    return { ok: false, message: 'کد معرفی معتبر نیست.' };
  }
  if (ownerToken.length < 20 || ownerToken.length > 200) {
    return { ok: false, message: 'کلید بازیابی معتبر نیست.' };
  }
  const stats = await fetchReferralStats(code, ownerToken);
  if (!stats || stats.code !== code) {
    return {
      ok: false,
      message: 'کد یا کلید بازیابی درست نیست. فقط کلیدی که مدیر پس از تأیید مالکیت داده معتبر است.',
    };
  }
  saveOwnCode({
    code,
    ownerToken,
    inviterName: stats.inviterName,
    createdAt: stats.createdAt,
  });
  return { ok: true, stats };
}

import { ConvexHttpClient } from 'convex/browser';
import type { FunctionReference } from 'convex/server';

// آدرس پایگاه‌داده هنگام ساخت سایت خوانده می‌شود (متغیر VITE_CONVEX_URL).
const url = import.meta.env.VITE_CONVEX_URL as string | undefined;

export const adminAvailable = Boolean(url);

const ref = (name: string) => name as unknown as FunctionReference<any, any, any>;
const QUERY = {
  status: ref('admin:publicStatus'),
  list: ref('admin:list'),
  listReviews: ref('admin:listReviews'),
  telegramErrors: ref('admin:telegramErrors'),
  referralDetails: ref('admin:referralDetails'),
};
const MUTATION = {
  setup: ref('admin:setup'),
  login: ref('admin:login'),
  logout: ref('admin:logout'),
  setStatus: ref('admin:setStatus'),
  changePassword: ref('admin:changePassword'),
  setReviewStatus: ref('admin:setReviewStatus'),
  deleteReview: ref('admin:deleteReview'),
  setPricing: ref('admin:setPricing'),
  applyCredit: ref('admin:applyCredit'),
  confirmPayment: ref('admin:confirmPayment'),
  recordRefund: ref('admin:recordRefund'),
  adjustCredit: ref('admin:adjustCredit'),
  verifyLegacyOwnership: ref('admin:verifyLegacyOwnership'),
  setReferralDisabled: ref('admin:setReferralDisabled'),
};

let client: ConvexHttpClient | null = null;

function getClient(): ConvexHttpClient {
  if (!url) throw new Error('off');
  if (!client) client = new ConvexHttpClient(url);
  return client;
}

const TIMEOUT_MS = 12000;

function withTimeout<T>(work: Promise<T>): Promise<T> {
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS),
  );
  return Promise.race([work, timeout]);
}

export type AdminOrder = {
  id: string;
  createdAt: number;
  status: string;
  type: string;
  idea: string;
  budget: string;
  timeline: string;
  readiness: string;
  name: string;
  phone: string;
  telegramId: string;
  channel: string;
  contact: string;
  preferredTime: string;
  like: string;
  referralCode: string;
  referredBy: string;
  contactedAt: number;
  referralId: string;
  referralEligible: boolean;
  referralBlocked: string;
  blockedReferralCode: string;
  baseAmount: number;
  discountPercent: number;
  discountAmount: number;
  creditUsed: number;
  creditReferralId: string;
  payableAmount: number;
  paidAmount: number;
  refundedAmount: number;
  paymentStatus: string;
  paymentConfirmedAt: number;
  rewardAmount: number;
  rewardStatus: string;
};

export type AdminReferral = {
  id: string;
  code: string;
  inviterName: string;
  inviterPhone: string;
  createdAt: number;
  hasOwnerKey: boolean;
  ownershipVerifiedAt: number;
  ownershipNote: string;
  ordersCount: number;
  paidOrdersCount: number;
  totalPaidAmount: number;
  capturesCount: number;
  disabledAt: number;
  disabledReason: string;
  balance: number;
  debt: number;
  totalEarned: number;
  totalUsed: number;
  suspiciousCount: number;
  orders: AdminReferralOrder[];
};

export type AdminReferralOrder = {
  id: string;
  createdAt: number;
  name: string;
  phone: string;
  paymentStatus: string;
  baseAmount: number;
  discountAmount: number;
  creditUsed: number;
  paidAmount: number;
  refundedAmount: number;
  rewardAmount: number;
  rewardStatus: string;
};

export type AdminLedgerRow = {
  id: string;
  referralId: string;
  referralCode: string;
  orderId: string;
  type: string;
  amount: number;
  balanceAfter: number;
  debtAfter: number;
  note: string;
  createdAt: number;
};

export type AdminAuditRow = {
  id: string;
  action: string;
  orderId: string;
  referralCode: string;
  details: string;
  createdAt: number;
};

export type AdminSuspicious = {
  orderId: string;
  name: string;
  phone: string;
  code: string;
  reason: string;
  createdAt: number;
};

export type AdminReferralDetails = {
  referrals: AdminReferral[];
  ledger: AdminLedgerRow[];
  audit: AdminAuditRow[];
  suspicious: AdminSuspicious[];
};

export type FinanceResult = { ok: boolean; message?: string; reward?: number };
export type OwnershipResult = { ok: boolean; message?: string; ownerToken?: string };

export type AdminReview = {
  id: string;
  name: string;
  email: string;
  phone: string;
  rating: number;
  text: string;
  status: string;
  createdAt: number;
};

export type TelegramIssue = {
  kind: string;
  error: string;
  createdAt: number;
};

export type AuthResult = { ok: boolean; token?: string; message?: string };

export async function fetchStatus(): Promise<{ configured: boolean; setupReady: boolean }> {
  const result = (await withTimeout(getClient().query(QUERY.status, {}))) as {
    configured: boolean;
    setupReady: boolean;
  };
  return result;
}

export async function setupAdmin(password: string, code: string): Promise<AuthResult> {
  const result = (await withTimeout(
    getClient().mutation(MUTATION.setup, { password, code }),
  )) as AuthResult;
  return result;
}

export async function loginAdmin(password: string): Promise<AuthResult> {
  const result = (await withTimeout(getClient().mutation(MUTATION.login, { password }))) as AuthResult;
  return result;
}

export async function logoutAdmin(token: string): Promise<void> {
  try {
    await withTimeout(getClient().mutation(MUTATION.logout, { token }));
  } catch {
    /* خروج محلی هم کافی است */
  }
}

export async function loadOrders(token: string): Promise<AdminOrder[]> {
  const result = (await withTimeout(getClient().query(QUERY.list, { token }))) as AdminOrder[];
  return result;
}

export async function loadReviews(token: string): Promise<AdminReview[]> {
  const result = (await withTimeout(
    getClient().query(QUERY.listReviews, { token }),
  )) as AdminReview[];
  return result;
}

export async function loadTelegramErrors(token: string): Promise<TelegramIssue[]> {
  const result = (await withTimeout(
    getClient().query(QUERY.telegramErrors, { token }),
  )) as TelegramIssue[];
  return Array.isArray(result) ? result : [];
}

export async function updateReviewStatus(
  token: string,
  id: string,
  status: string,
): Promise<{ ok: boolean; message?: string }> {
  const result = (await withTimeout(
    getClient().mutation(MUTATION.setReviewStatus, { token, id, status }),
  )) as { ok: boolean; message?: string };
  return result;
}

export async function removeReview(
  token: string,
  id: string,
): Promise<{ ok: boolean; message?: string }> {
  const result = (await withTimeout(
    getClient().mutation(MUTATION.deleteReview, { token, id }),
  )) as { ok: boolean; message?: string };
  return result;
}

export async function updateStatus(
  token: string,
  id: string,
  status: string,
): Promise<{ ok: boolean; message?: string }> {
  const result = (await withTimeout(
    getClient().mutation(MUTATION.setStatus, { token, id, status }),
  )) as { ok: boolean; message?: string };
  return result;
}

export async function changePassword(
  token: string,
  current: string,
  next: string,
): Promise<AuthResult> {
  const result = (await withTimeout(
    getClient().mutation(MUTATION.changePassword, { token, current, next }),
  )) as AuthResult;
  return result;
}

export async function loadReferralDetails(token: string): Promise<AdminReferralDetails> {
  const result = (await withTimeout(
    getClient().query(QUERY.referralDetails, { token }),
  )) as AdminReferralDetails;
  return result;
}

export async function setOrderPricing(
  token: string,
  id: string,
  baseAmount: number,
): Promise<FinanceResult> {
  return (await withTimeout(
    getClient().mutation(MUTATION.setPricing, { token, id, baseAmount }),
  )) as FinanceResult;
}

export async function applyOrderCredit(
  token: string,
  id: string,
  referralId: string,
  amount: number,
): Promise<FinanceResult> {
  return (await withTimeout(
    getClient().mutation(MUTATION.applyCredit, { token, id, referralId, amount }),
  )) as FinanceResult;
}

export async function confirmOrderPayment(
  token: string,
  id: string,
  paidAmount: number,
): Promise<FinanceResult> {
  return (await withTimeout(
    getClient().mutation(MUTATION.confirmPayment, { token, id, paidAmount }),
  )) as FinanceResult;
}

export async function recordOrderRefund(
  token: string,
  id: string,
  amount: number,
  reason: string,
): Promise<FinanceResult> {
  return (await withTimeout(
    getClient().mutation(MUTATION.recordRefund, { token, id, amount, reason }),
  )) as FinanceResult;
}

export async function adjustReferralCredit(
  token: string,
  referralId: string,
  amount: number,
  note: string,
): Promise<FinanceResult> {
  return (await withTimeout(
    getClient().mutation(MUTATION.adjustCredit, { token, referralId, amount, note }),
  )) as FinanceResult;
}

// غیرفعال یا فعال کردن نرم کد معرفی؛ داده‌های قبلی حفظ می‌شوند.
export async function setReferralDisabled(
  token: string,
  referralId: string,
  disabled: boolean,
  note: string,
): Promise<FinanceResult> {
  return (await withTimeout(
    getClient().mutation(MUTATION.setReferralDisabled, { token, referralId, disabled, note }),
  )) as FinanceResult;
}

// تأیید دستی مالکیت کد قدیمی؛ کلید مالکیت فقط یک بار برمی‌گردد.
export async function verifyReferralOwnership(
  token: string,
  referralId: string,
  note: string,
): Promise<OwnershipResult> {
  return (await withTimeout(
    getClient().mutation(MUTATION.verifyLegacyOwnership, { token, referralId, note }),
  )) as OwnershipResult;
}

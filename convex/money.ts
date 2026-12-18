// قوانین مالی و اعتبار معرفی دوستان.
// این فایل هیچ تابع Convex ندارد و فقط محاسبه‌های خالص و ثابت‌ها را نگه می‌دارد
// تا در سرور و در آزمایش‌ها یکسان استفاده شود.

// درصد تخفیف دعوت‌شونده و درصد اعتبار معرف (بر اساس مبلغ واقعی پرداخت‌شده).
export const REFERRAL_PERCENT = 10;

// اعتبار لینک معرفی: از لحظهٔ ثبت کد در مرورگر، ۳۰ روز.
export const REFERRAL_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

// اختلاف ساعت مرورگر و سرور که برای زمان ثبت کد پذیرفته می‌شود.
export const CLOCK_SKEW_MS = 5 * 60 * 1000;

// سقف منطقی هر مبلغ (ریال/تومان) برای رد کردن ورودی‌های نامعقول.
export const MAX_AMOUNT = 10_000_000_000;

// شماره‌های تلفن ذخیره‌شده همیشه به یک شکل یکسان درمی‌آیند تا مقایسه درست باشد.
export function toLatinDigits(value: string): string {
  return value
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function normalizePhone(value: string): string {
  const latin = toLatinDigits(value).replace(/[^\d+]/g, '');
  const plus = latin.startsWith('+') ? '+' : '';
  return plus + latin.replace(/[+]/g, '').slice(0, 15);
}

// حذف کاراکترهای کنترلی و محدود کردن طول متن.
export function cleanText(value: string, max: number): string {
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()
    .slice(0, max);
}

// درصد از مبلغ، همیشه عدد صحیح و رو به پایین (بدون اعشار گرد).
export function percentOf(amount: number, percent = REFERRAL_PERCENT): number {
  return Math.floor((amount * percent) / 100);
}

// مبلغ معتبر برای ورودی مدیر: عدد صحیح مثبت و کمتر از سقف.
export function isValidAmount(value: number): boolean {
  return Number.isInteger(value) && value > 0 && value <= MAX_AMOUNT;
}

// آیا زمان ثبت کد هنوز در پنجرهٔ ۳۰روزه است؟
// این تابع فقط برای محاسبه‌های خالص است؛ مسیر ثبت کد در سرور از رکورد خودش استفاده می‌کند.
export function isCaptureWithinWindow(capturedAt: number, now: number): boolean {
  if (!Number.isFinite(capturedAt) || capturedAt <= 0) return false;
  if (capturedAt > now + CLOCK_SKEW_MS) return false;
  return now - capturedAt <= REFERRAL_WINDOW_MS;
}

// مبلغ پاداش معرف پس از کسر استرداد از مبلغ واقعی پرداخت‌شده.
export function rewardForPaid(paidAmount: number, refundedTotal = 0): number {
  const remaining = Math.max(0, paidAmount - refundedTotal);
  return percentOf(remaining, REFERRAL_PERCENT);
}

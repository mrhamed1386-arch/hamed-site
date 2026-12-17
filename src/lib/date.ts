// قالب تاریخ خوانا برای نمایش در صفحه‌ها (تاریخ ذخیره‌شده میلادی است: YYYY-MM-DD).
export function formatFaDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
}

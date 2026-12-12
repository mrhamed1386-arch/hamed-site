import { useEffect, useState } from 'react';
import type { FunctionReference } from 'convex/server';

const url = import.meta.env.VITE_CONVEX_URL as string | undefined;
const COUNT = 'orders:publicCount' as unknown as FunctionReference<'query'>;

// شمارندهٔ ساده: فقط تعداد درخواست‌های ثبت‌شده را نشان می‌دهد، نه اطلاعات کسی.
export function OrderCount() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!url) return;
    let alive = true;
    // کتابخانهٔ Convex بعد از نمایش اولیه بارگذاری می‌شود تا بستهٔ اصلی سبک‌تر بماند.
    void import('convex/browser')
      .then(({ ConvexHttpClient }) => {
        if (!alive) return;
        const client = new ConvexHttpClient(url);
        return client.query(COUNT, {}).then((value) => {
          if (alive && typeof value === 'number' && value > 0) setCount(value);
        });
      })
      .catch(() => {
        /* بی‌صدا رد شود؛ شمارنده چیزی را خراب نمی‌کند */
      });
    return () => {
      alive = false;
    };
  }, []);

  if (!count) return null;

  return (
    <p className="order-count">
      <span className="dot" aria-hidden="true" />
      تا امروز <b>{count.toLocaleString('fa-IR')}</b> درخواست از این فرم ثبت شده
    </p>
  );
}

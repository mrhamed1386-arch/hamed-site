import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  adminAvailable,
  changePassword,
  fetchStatus,
  loadOrders,
  loadReviews,
  loginAdmin,
  logoutAdmin,
  removeReview,
  setupAdmin,
  updateReviewStatus,
  updateStatus,
  type AdminOrder,
  type AdminReview,
} from '../lib/admin';
import './admin.css';

const TOKEN_KEY = 'admin-token-v1';

const STATUS_LABEL: Record<string, string> = {
  new: 'جدید',
  contacted: 'تماس گرفتم',
  done: 'انجام شد',
  ignored: 'رد شده',
};

const FILTERS: { key: string; label: string }[] = [
  { key: 'all', label: 'همه' },
  { key: 'new', label: 'جدید' },
  { key: 'contacted', label: 'تماس گرفتم' },
  { key: 'done', label: 'انجام شد' },
  { key: 'ignored', label: 'رد شده' },
];

function faNum(value: number): string {
  return value.toLocaleString('fa-IR');
}

function faDate(ts: number): string {
  try {
    return new Date(ts).toLocaleString('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

// خروجی CSV که اکسل باز می‌کند (با BOM تا فارسی درست بخواند).
function downloadCsv(rows: AdminOrder[]) {
  const head = [
    'تاریخ',
    'نام',
    'شماره',
    'آیدی تلگرام',
    'نوع پروژه',
    'نمونهٔ مشابه',
    'ایده',
    'بودجه',
    'زمان تحویل',
    'آمادگی',
    'راه تماس',
    'تماس',
    'ساعت مناسب',
    'وضعیت',
    'زمان تماس',
  ];

  // اگر خانه‌ای با = یا + شروع شود، اکسل آن را فرمول می‌خواند؛ با ' بی‌اثر می‌شود.
  const cell = (value: string) => {
    let text = String(value ?? '').replace(/"/g, '""');
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text}"`;
  };

  const lines = [head.map(cell).join(',')];
  for (const row of rows) {
    lines.push(
      [
        faDate(row.createdAt),
        row.name,
        row.phone,
        row.telegramId,
        row.type,
        row.like,
        row.idea,
        row.budget,
        row.timeline,
        row.readiness,
        row.channel,
        row.contact,
        row.preferredTime,
        STATUS_LABEL[row.status] ?? row.status,
        row.contactedAt ? faDate(row.contactedAt) : '',
      ]
        .map(cell)
        .join(','),
    );
  }

  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `orders-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

type Phase = 'boot' | 'off' | 'setup' | 'login' | 'panel';

export function AdminApp() {
  const [phase, setPhase] = useState<Phase>('boot');
  const [token, setToken] = useState('');
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [tab, setTab] = useState<'orders' | 'reviews'>('orders');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [setupCode, setSetupCode] = useState('');
  const [setupReady, setSetupReady] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showPasswordBox, setShowPasswordBox] = useState(false);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    if (!adminAvailable) {
      setPhase('off');
      return;
    }
    let alive = true;
    (async () => {
      const stored = sessionStorage.getItem(TOKEN_KEY) ?? '';
      if (stored) {
        try {
          const rows = await loadOrders(stored);
          if (!alive) return;
          setToken(stored);
          setOrders(rows);
          setPhase('panel');
          try {
            const revs = await loadReviews(stored);
            if (alive) setReviews(revs);
          } catch {
            /* فهرست نظرها بعداً با دکمهٔ به‌روزرسانی می‌آید */
          }
          return;
        } catch {
          sessionStorage.removeItem(TOKEN_KEY);
        }
      }
      try {
        const status = await fetchStatus();
        if (!alive) return;
        setSetupReady(status.setupReady);
        setPhase(status.configured ? 'login' : 'setup');
      } catch {
        if (!alive) return;
        setMessage('به دیتابیس وصل نشدم. اینترنت را چک کن و صفحه را دوباره باز کن.');
        setPhase('login');
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const refresh = useCallback(async (nextToken = token) => {
    try {
      const rows = await loadOrders(nextToken);
      setOrders(rows);
      setMessage('');
      try {
        setReviews(await loadReviews(nextToken));
      } catch {
        /* سفارش‌ها آمدند؛ نظرها را بار بعد می‌گیریم */
      }
    } catch {
      setMessage('خواندن سفارش‌ها ممکن نشد. یک بار دیگر امتحان کن.');
    }
  }, [token]);

  const enter = async (newToken: string, rows: AdminOrder[]) => {
    sessionStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setOrders(rows);
    setPhase('panel');
    setPassword('');
    setConfirm('');
    setMessage('');
    try {
      setReviews(await loadReviews(newToken));
    } catch {
      /* بعداً با دکمهٔ به‌روزرسانی */
    }
  };

  const submit = async () => {
    setMessage('');
    if (phase === 'setup') {
      if (password.length < 10) {
        setMessage('رمز باید حداقل ۱۰ نویسه باشد.');
        return;
      }
      if (password !== confirm) {
        setMessage('دو رمز با هم یکی نیستند.');
        return;
      }
      if (!setupCode.trim()) {
        setMessage('کد نصب را از داشبورد Convex بردار و اینجا بگذار.');
        return;
      }
      setBusy(true);
      try {
        const result = await setupAdmin(password, setupCode.trim());
        if (!result.ok || !result.token) {
          setMessage(result.message ?? 'تنظیم رمز انجام نشد.');
          return;
        }
        const rows = await loadOrders(result.token);
        await enter(result.token, rows);
      } catch {
        setMessage('انجام نشد. یک بار دیگر امتحان کن.');
      } finally {
        setBusy(false);
      }
      return;
    }

    setBusy(true);
    try {
      const result = await loginAdmin(password);
      if (!result.ok || !result.token) {
        setMessage(result.message ?? 'رمز درست نیست.');
        return;
      }
      const rows = await loadOrders(result.token);
      await enter(result.token, rows);
    } catch {
      setMessage('ورود ممکن نشد. یک بار دیگر امتحان کن.');
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    await logoutAdmin(token);
    sessionStorage.removeItem(TOKEN_KEY);
    setToken('');
    setOrders([]);
    setPhase('login');
  };

  const changeStatus = async (order: AdminOrder, status: string) => {
    setOrders((prev) => prev.map((row) => (row.id === order.id ? { ...row, status } : row)));
    try {
      const result = await updateStatus(token, order.id, status);
      if (!result.ok) {
        setMessage(result.message ?? 'وضعیت عوض نشد.');
        await refresh();
      }
    } catch {
      setMessage('وضعیت عوض نشد. یک بار دیگر امتحان کن.');
      await refresh();
    }
  };

  const changeReview = async (review: AdminReview, status: string) => {
    setReviews((prev) => prev.map((row) => (row.id === review.id ? { ...row, status } : row)));
    try {
      const result = await updateReviewStatus(token, review.id, status);
      if (!result.ok) {
        setMessage(result.message ?? 'وضعیت نظر عوض نشد.');
        await refresh();
      }
    } catch {
      setMessage('وضعیت نظر عوض نشد. یک بار دیگر امتحان کن.');
      await refresh();
    }
  };

  const dropReview = async (review: AdminReview) => {
    if (!window.confirm(`نظر «${review.name}» کامل حذف شود؟`)) return;
    try {
      const result = await removeReview(token, review.id);
      if (!result.ok) {
        setMessage(result.message ?? 'نظر حذف نشد.');
        await refresh();
        return;
      }
      setReviews((prev) => prev.filter((row) => row.id !== review.id));
      setMessage('نظر حذف شد.');
    } catch {
      setMessage('نظر حذف نشد. یک بار دیگر امتحان کن.');
    }
  };

  const copyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(phone);
      setTimeout(() => setCopied(''), 1600);
    } catch {
      setCopied('');
    }
  };

  const counts = useMemo(() => {
    const base: Record<string, number> = {
      all: orders.length,
      new: 0,
      contacted: 0,
      done: 0,
      ignored: 0,
    };
    for (const row of orders) {
      if (row.status in base) base[row.status] += 1;
    }
    return base;
  }, [orders]);

  const reviewCounts = useMemo(() => {
    const base: Record<string, number> = {
      all: reviews.length,
      pending: 0,
      published: 0,
      hidden: 0,
    };
    for (const row of reviews) {
      if (row.status in base) base[row.status] += 1;
    }
    return base;
  }, [reviews]);

  const visible = useMemo(() => {
    const q = search.trim();
    return orders.filter((row) => {
      if (filter !== 'all' && row.status !== filter) return false;
      if (!q) return true;
      return [row.name, row.phone, row.type, row.idea, row.telegramId, row.budget].some((value) =>
        (value ?? '').includes(q),
      );
    });
  }, [orders, filter, search]);

  if (phase === 'off') {
    return (
      <main className="adm">
        <div className="adm-shell adm-center">
          <div className="adm-card">
            <h1>پنل مدیریت</h1>
            <p className="adm-muted">
              دیتابیس برای این نسخه تنظیم نشده است. بعد از تنظیم دیتابیس، این صفحه کار می‌کند.
            </p>
            <a className="adm-btn adm-btn-primary" href="/">
              بازگشت به سایت
            </a>
          </div>
        </div>
      </main>
    );
  }

  if (phase === 'boot') {
    return (
      <main className="adm">
        <div className="adm-shell adm-center">
          <p className="adm-muted">یک لحظه…</p>
        </div>
      </main>
    );
  }

  if (phase === 'setup' || phase === 'login') {
    const isSetup = phase === 'setup';
    return (
      <main className="adm">
        <div className="adm-shell adm-center">
          <form
            className="adm-card adm-login"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            <p className="adm-eyebrow">پنل مدیریت</p>
            <h1>{isSetup ? 'یک رمز برای خودت بگذار' : 'ورود با رمز'}</h1>
            <p className="adm-muted">
              {isSetup
                ? 'این اولین بار است. یک رمز قوی (حداقل ۱۰ نویسه) انتخاب کن. رمز فقط برای تو است و در دیتابیس به‌صورت درهم ذخیره می‌شود.'
                : 'این صفحه فقط برای تو است. سفارش‌های مشتری‌ها اینجاست.'}
            </p>

            {isSetup && !setupReady && (
              <p className="adm-note">
                کد نصب آماده نیست. در داشبورد Convex، بخش Environment Variables، یک متغیر به اسم{' '}
                <span dir="ltr">ADMIN_SETUP_CODE</span> با یک کد دلخواه (حداقل ۱۶ نویسه) بگذار و این
                صفحه را دوباره باز کن.
              </p>
            )}

            {isSetup && (
              <label className="adm-field">
                <span>کد نصب</span>
                <input
                  className="adm-input"
                  type="password"
                  value={setupCode}
                  onChange={(event) => setSetupCode(event.target.value)}
                  autoComplete="off"
                  placeholder="ADMIN_SETUP_CODE"
                />
                <small className="adm-muted">
                  همان چیزی که در داشبورد Convex گذاشتی. بدون آن هیچ‌کس نمی‌تواند رمز اول را بگذارد.
                </small>
              </label>
            )}

            <label className="adm-field">
              <span>{isSetup ? 'رمز تازه' : 'رمز'}</span>
              <input
                className="adm-input"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                placeholder="••••••••••"
              />
            </label>

            {isSetup && (
              <label className="adm-field">
                <span>تکرار رمز</span>
                <input
                  className="adm-input"
                  type="password"
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  autoComplete="new-password"
                  placeholder="••••••••••"
                />
              </label>
            )}

            {message && <p className="adm-error">{message}</p>}

            <button className="adm-btn adm-btn-primary adm-btn-block" type="submit" disabled={busy}>
              {busy ? 'یک لحظه…' : isSetup ? 'ذخیرهٔ رمز و ورود' : 'ورود'}
            </button>

            <a className="adm-link" href="/">
              بازگشت به سایت
            </a>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="adm">
      <div className="adm-shell">
        <header className="adm-top">
          <div>
            <p className="adm-eyebrow">پنل مدیریت</p>
            <h1>سفارش‌ها</h1>
          </div>
          <div className="adm-top-actions">
            <button className="adm-btn adm-btn-ghost" type="button" onClick={() => void refresh()}>
              به‌روزرسانی
            </button>
            <button
              className="adm-btn adm-btn-ghost"
              type="button"
              onClick={() => downloadCsv(visible)}
              disabled={visible.length === 0}
            >
              دانلود اکسل
            </button>
            <button
              className="adm-btn adm-btn-ghost"
              type="button"
              onClick={() => setShowPasswordBox((value) => !value)}
            >
              تغییر رمز
            </button>
            <button className="adm-btn adm-btn-ghost" type="button" onClick={() => void logout()}>
              خروج
            </button>
          </div>
        </header>

        <div className="adm-tabs" role="tablist" aria-label="بخش پنل">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'orders'}
            className={`adm-tab${tab === 'orders' ? ' is-active' : ''}`}
            onClick={() => setTab('orders')}
          >
            سفارش‌ها
            <span>{faNum(orders.length)}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'reviews'}
            className={`adm-tab${tab === 'reviews' ? ' is-active' : ''}`}
            onClick={() => setTab('reviews')}
          >
            نظرها
            <span>{faNum(reviews.length)}</span>
            {reviewCounts.pending > 0 && (
              <i className="adm-tab-dot">{faNum(reviewCounts.pending)} منتظر تأیید</i>
            )}
          </button>
        </div>

        {tab === 'orders' && (
          <>
        <div className="adm-stats">
          {FILTERS.map((item) => (
            <div className="adm-stat" key={item.key}>
              <span>{item.label}</span>
              <b>{faNum(counts[item.key] ?? 0)}</b>
            </div>
          ))}
        </div>

        {showPasswordBox && (
          <PasswordBox
            token={token}
            onDone={(newToken) => {
              sessionStorage.setItem(TOKEN_KEY, newToken);
              setToken(newToken);
              setShowPasswordBox(false);
              setMessage('رمز عوض شد. از این به بعد با رمز تازه وارد شو.');
            }}
          />
        )}

        <div className="adm-toolbar">
          <div className="adm-filters">
            {FILTERS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`adm-chip${filter === item.key ? ' is-active' : ''}`}
                onClick={() => setFilter(item.key)}
              >
                {item.label}
                <span>{faNum(counts[item.key] ?? 0)}</span>
              </button>
            ))}
          </div>
          <input
            className="adm-input adm-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="جست‌وجو در نام، شماره یا متن…"
          />
        </div>

        {message && <p className="adm-note">{message}</p>}

        {orders.length === 0 ? (
          <p className="adm-empty">
            هنوز هیچ سفارشی ثبت نشده. وقتی کسی فرم سایت را پر کند، همین‌جا می‌بینی.
          </p>
        ) : visible.length === 0 ? (
          <p className="adm-empty">با این فیلتر چیزی پیدا نشد.</p>
        ) : (
          <ul className="adm-list">
            {visible.map((order) => (
              <li className={`adm-order is-${order.status}`} key={order.id}>
                <div className="adm-order-head">
                  <div className="adm-who">
                    <b>{order.name}</b>
                    <span className={`adm-badge is-${order.status}`}>
                      {STATUS_LABEL[order.status] ?? order.status}
                    </span>
                  </div>
                  <span className="adm-date">{faDate(order.createdAt)}</span>
                </div>

                <div className="adm-rows">
                  <div>
                    <span>نوع پروژه</span>
                    <b>{order.type}</b>
                  </div>
                  <div>
                    <span>بودجه</span>
                    <b>{order.budget}</b>
                  </div>
                  <div>
                    <span>زمان تحویل</span>
                    <b>{order.timeline}</b>
                  </div>
                  <div>
                    <span>آمادگی</span>
                    <b>{order.readiness}</b>
                  </div>
                  {order.like && (
                    <div>
                      <span>نمونهٔ مشابه</span>
                      <b>{order.like}</b>
                    </div>
                  )}
                </div>

                <p className="adm-idea">{order.idea}</p>

                <div className="adm-contact">
                  <a className="adm-contact-item" dir="ltr" href={`tel:${order.phone.replace(/[^\d+]/g, '')}`}>
                    {order.phone}
                  </a>
                  <button
                    className="adm-mini"
                    type="button"
                    onClick={() => void copyPhone(order.phone)}
                  >
                    {copied === order.phone ? 'کپی شد' : 'کپی شماره'}
                  </button>
                  {order.telegramId && (
                    <a
                      className="adm-contact-item"
                      dir="ltr"
                      href={`https://t.me/${order.telegramId.replace(/^@/, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {order.telegramId}
                    </a>
                  )}
                  {order.contact && (
                    <span className="adm-contact-item" dir="ltr">
                      {order.contact}
                    </span>
                  )}
                  {order.preferredTime && (
                    <span className="adm-contact-item">ساعت مناسب: {order.preferredTime}</span>
                  )}
                  {order.contactedAt > 0 && (
                    <span className="adm-contact-item">تماس گرفته شد: {faDate(order.contactedAt)}</span>
                  )}
                </div>

                <div className="adm-order-actions">
                  <button
                    type="button"
                    className="adm-btn adm-btn-tiny"
                    onClick={() => void changeStatus(order, 'contacted')}
                    disabled={order.status === 'contacted'}
                  >
                    تماس گرفتم
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn-tiny"
                    onClick={() => void changeStatus(order, 'done')}
                    disabled={order.status === 'done'}
                  >
                    انجام شد
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn-tiny adm-btn-danger"
                    onClick={() => void changeStatus(order, 'ignored')}
                    disabled={order.status === 'ignored'}
                  >
                    رد کردن
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
          </>
        )}

        {tab === 'reviews' && (
          <>
            <div className="adm-stats">
              <div className="adm-stat">
                <span>همه</span>
                <b>{faNum(reviewCounts.all)}</b>
              </div>
              <div className="adm-stat">
                <span>منتظر تأیید</span>
                <b>{faNum(reviewCounts.pending)}</b>
              </div>
              <div className="adm-stat">
                <span>نمایش داده می‌شود</span>
                <b>{faNum(reviewCounts.published)}</b>
              </div>
              <div className="adm-stat">
                <span>پنهان</span>
                <b>{faNum(reviewCounts.hidden)}</b>
              </div>
            </div>

            <p className="adm-note">
              نظر تازه تا وقتی اینجا «تأیید و نمایش» را نزنی در سایت دیده نمی‌شود. ایمیل و شماره
              فقط همین‌جا برای تو نمایش داده می‌شود.
            </p>

            {reviews.length === 0 ? (
              <p className="adm-empty">هنوز نظری ثبت نشده است.</p>
            ) : (
              <ul className="adm-list">
                {reviews.map((review) => (
                  <li
                    className={`adm-order is-${
                      review.status === 'published'
                        ? 'done'
                        : review.status === 'hidden'
                          ? 'ignored'
                          : 'new'
                    }`}
                    key={review.id}
                  >
                    <div className="adm-order-head">
                      <div className="adm-who">
                        <b>{review.name}</b>
                        <span
                          className={`adm-badge is-${
                            review.status === 'published'
                              ? 'done'
                              : review.status === 'hidden'
                                ? 'ignored'
                                : 'new'
                          }`}
                        >
                          {review.status === 'published'
                            ? 'نمایش داده می‌شود'
                            : review.status === 'hidden'
                              ? 'پنهان'
                              : 'منتظر تأیید'}
                        </span>
                        <span className="adm-review-stars" aria-label={`${faNum(review.rating)} از ۵`}>
                          {'★'.repeat(review.rating)}
                          {'☆'.repeat(Math.max(0, 5 - review.rating))}
                        </span>
                      </div>
                      <span className="adm-date">{faDate(review.createdAt)}</span>
                    </div>

                    <p className="adm-idea">{review.text}</p>

                    <div className="adm-contact">
                      <a className="adm-contact-item" dir="ltr" href={`mailto:${review.email}`}>
                        {review.email}
                      </a>
                      <a
                        className="adm-contact-item"
                        dir="ltr"
                        href={`tel:${review.phone.replace(/[^\d+]/g, '')}`}
                      >
                        {review.phone}
                      </a>
                    </div>

                    <div className="adm-order-actions">
                      <button
                        type="button"
                        className="adm-btn adm-btn-tiny"
                        onClick={() => void changeReview(review, 'published')}
                        disabled={review.status === 'published'}
                      >
                        تأیید و نمایش
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn-tiny"
                        onClick={() => void changeReview(review, 'hidden')}
                        disabled={review.status === 'hidden'}
                      >
                        پنهان کن
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn-tiny adm-btn-danger"
                        onClick={() => void dropReview(review)}
                      >
                        حذف
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        <p className="adm-foot">فقط ۳۰۰ سفارش آخر نمایش داده می‌شود. برای آرشیو، اکسل بگیر.</p>
      </div>
    </main>
  );
}

function PasswordBox({ token, onDone }: { token: string; onDone: (newToken: string) => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [note, setNote] = useState('');

  return (
    <form
      className="adm-card adm-password"
      onSubmit={(event) => {
        event.preventDefault();
        if (next.length < 10) {
          setNote('رمز تازه باید حداقل ۱۰ نویسه باشد.');
          return;
        }
        if (next !== repeat) {
          setNote('دو رمز تازه با هم یکی نیستند.');
          return;
        }
        void (async () => {
          try {
            const result = await changePassword(token, current, next);
            if (!result.ok || !result.token) {
              setNote(result.message ?? 'رمز عوض نشد.');
              return;
            }
            onDone(result.token);
          } catch {
            setNote('رمز عوض نشد. یک بار دیگر امتحان کن.');
          }
        })();
      }}
    >
      <h2>تغییر رمز</h2>
      <label className="adm-field">
        <span>رمز فعلی</span>
        <input
          className="adm-input"
          type="password"
          value={current}
          onChange={(event) => setCurrent(event.target.value)}
          autoComplete="current-password"
        />
      </label>
      <label className="adm-field">
        <span>رمز تازه</span>
        <input
          className="adm-input"
          type="password"
          value={next}
          onChange={(event) => setNext(event.target.value)}
          autoComplete="new-password"
        />
      </label>
      <label className="adm-field">
        <span>تکرار رمز تازه</span>
        <input
          className="adm-input"
          type="password"
          value={repeat}
          onChange={(event) => setRepeat(event.target.value)}
          autoComplete="new-password"
        />
      </label>
      {note && <p className="adm-error">{note}</p>}
      <button className="adm-btn adm-btn-primary" type="submit">
        ذخیرهٔ رمز تازه
      </button>
    </form>
  );
}

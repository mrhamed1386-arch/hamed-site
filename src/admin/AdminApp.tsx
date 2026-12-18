import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  adminAvailable,
  adjustReferralCredit,
  applyOrderCredit,
  changePassword,
  confirmOrderPayment,
  fetchStatus,
  loadOrders,
  loadReferralDetails,
  loadReviews,
  loadTelegramErrors,
  loginAdmin,
  logoutAdmin,
  recordOrderRefund,
  removeReview,
  setOrderPricing,
  setReferralDisabled,
  setupAdmin,
  updateReviewStatus,
  updateStatus,
  verifyReferralOwnership,
  type AdminOrder,
  type AdminReferral,
  type AdminReferralDetails,
  type AdminReview,
  type TelegramIssue,
} from '../lib/admin';
import './admin.css';

const TOKEN_KEY = 'admin-token-v1';

const STATUS_LABEL: Record<string, string> = {
  new: 'جدید',
  contacted: 'تماس گرفتم',
  done: 'انجام شد',
  ignored: 'رد شده',
};

const PAYMENT_LABEL: Record<string, string> = {
  unpaid: 'پرداخت ثبت نشده',
  paid: 'پرداخت تأیید شد',
  refunded_partial: 'استرداد جزئی',
  refunded_full: 'استرداد کامل',
};

const REWARD_LABEL: Record<string, string> = {
  none: 'بدون پاداش',
  issued: 'صادر شد',
  adjusted: 'اصلاح شد',
  reversed: 'باطل شد',
};

const LEDGER_LABEL: Record<string, string> = {
  reward: 'پاداش',
  credit_use: 'مصرف اعتبار',
  refund_adjust: 'اصلاح پس از استرداد',
  refund_credit: 'برگشت اعتبار',
  manual_adjust: 'اصلاح دستی',
};

const EMPTY_REFERRALS: AdminReferralDetails = {
  referrals: [],
  ledger: [],
  audit: [],
  suspicious: [],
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
    'شناسه',
    'نام',
    'شماره',
    'آیدی تلگرام',
    'نوع پروژه',
    'نمونهٔ مشابه',
    'معرف (کد ارجاع)',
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
        row.id,
        row.name,
        row.phone,
        row.telegramId,
        row.type,
        row.like,
        row.referredBy ? `${row.referredBy} (${row.referralCode})` : '',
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
  const [tab, setTab] = useState<'orders' | 'reviews' | 'referrals'>('orders');
  const [referralDetails, setReferralDetails] = useState<AdminReferralDetails>(EMPTY_REFERRALS);
  const [referralError, setReferralError] = useState('');
  const [referralSearch, setReferralSearch] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [setupCode, setSetupCode] = useState('');
  const [setupReady, setSetupReady] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  // دو فهرست پنل: کارهایی که هنوز دست نزدی، و کارهایی که بررسی شده‌اند.
  const [bucket, setBucket] = useState<'open' | 'done'>('open');
  const [reviewBucket, setReviewBucket] = useState<'pending' | 'published' | 'hidden'>('pending');
  const [telegramIssues, setTelegramIssues] = useState<TelegramIssue[]>([]);
  const [reviewSearch, setReviewSearch] = useState('');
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
          try {
            const issues = await loadTelegramErrors(stored);
            if (alive) setTelegramIssues(issues);
          } catch {
            /* خطاهای تلگرام بعداً با دکمهٔ به‌روزرسانی می‌آید */
          }
          try {
            const details = await loadReferralDetails(stored);
            if (alive) {
              setReferralDetails(details);
              setReferralError('');
            }
          } catch {
            if (alive) {
              setReferralError('خواندن اطلاعات معرفی‌ها ممکن نشد. دکمهٔ به‌روزرسانی را بزن.');
            }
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
      // پیام موفقیت یا خطای اقدام قبلی تا اقدام بعدی روی صفحه می‌ماند.
      try {
        setReviews(await loadReviews(nextToken));
      } catch {
        /* سفارش‌ها آمدند؛ نظرها را بار بعد می‌گیریم */
      }
      try {
        setTelegramIssues(await loadTelegramErrors(nextToken));
      } catch {
        /* خطاهای تلگرام را بار بعد می‌گیریم */
      }
      try {
        setReferralDetails(await loadReferralDetails(nextToken));
        setReferralError('');
      } catch {
        setReferralError('خواندن اطلاعات معرفی‌ها ممکن نشد. دکمهٔ به‌روزرسانی را بزن.');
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
    try {
      setTelegramIssues(await loadTelegramErrors(newToken));
    } catch {
      /* بعداً با دکمهٔ به‌روزرسانی */
    }
    try {
      setReferralDetails(await loadReferralDetails(newToken));
      setReferralError('');
    } catch {
      setReferralError('خواندن اطلاعات معرفی‌ها ممکن نشد. دکمهٔ به‌روزرسانی را بزن.');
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
    setReviews([]);
    setTelegramIssues([]);
    setReferralDetails(EMPTY_REFERRALS);
    setReferralError('');
    setReferralSearch('');
    setMessage('');
    setShowPasswordBox(false);
    setTab('orders');
    setPhase('login');
  };

  const changeStatus = async (order: AdminOrder, status: string) => {
    setOrders((prev) => prev.map((row) => (row.id === order.id ? { ...row, status } : row)));
    // بعد از این کار، سفارش از فهرست «بررسی نشده» به «بررسی شده» می‌رود.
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
      const status = row.status || 'pending';
      if (status in base) base[status] += 1;
    }
    return base;
  }, [reviews]);

  // سفارش «بررسی شده» یعنی یکی از سه کار روی آن انجام شده: تماس، انجام، رد.
  const visible = useMemo(() => {
    const q = search.trim();
    return orders.filter((row) => {
      const checked = row.status !== 'new';
      if (bucket === 'open' ? checked : !checked) return false;
      if (filter !== 'all' && row.status !== filter) return false;
      if (!q) return true;
      return [row.name, row.phone, row.type, row.idea, row.telegramId, row.budget, row.id].some(
        (value) => (value ?? '').includes(q),
      );
    });
  }, [orders, bucket, filter, search]);

  // فهرست نظرها بر اساس وضعیت: در انتظار تأیید، تأییدشده، ردشده.
  const visibleReviews = useMemo(() => {
    const q = reviewSearch.trim();
    return reviews.filter((row) => {
      const status = row.status || 'pending';
      if (status !== reviewBucket) return false;
      if (!q) return true;
      return [row.name, row.email, row.phone, row.text].some((value) =>
        (value ?? '').includes(q),
      );
    });
  }, [reviews, reviewBucket, reviewSearch]);

  // جست‌وجو در معرف‌ها بر اساس نام، کد یا شماره.
  const visibleReferrals = useMemo(() => {
    const q = referralSearch.trim();
    if (!q) return referralDetails.referrals;
    return referralDetails.referrals.filter((r) =>
      [r.inviterName, r.code, r.inviterPhone, r.disabledReason].some((value) =>
        (value ?? '').includes(q),
      ),
    );
  }, [referralDetails.referrals, referralSearch]);

  const openOrders = orders.filter((row) => row.status === 'new').length;
  const openReviews = reviews.filter((row) => row.status === 'pending' || !row.status).length;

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
            <h1>
              {tab === 'orders' ? 'سفارش‌ها' : tab === 'reviews' ? 'نظرها' : 'معرفی دوستان'}
            </h1>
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
            id="adm-tab-orders"
            role="tab"
            aria-controls="adm-panel-orders"
            aria-selected={tab === 'orders'}
            className={`adm-tab${tab === 'orders' ? ' is-active' : ''}`}
            onClick={() => setTab('orders')}
          >
            سفارش‌ها
            <span>{faNum(orders.length)}</span>
            {openOrders > 0 && <i className="adm-tab-dot">{faNum(openOrders)} بررسی نشده</i>}
          </button>
          <button
            type="button"
            id="adm-tab-reviews"
            role="tab"
            aria-controls="adm-panel-reviews"
            aria-selected={tab === 'reviews'}
            className={`adm-tab${tab === 'reviews' ? ' is-active' : ''}`}
            onClick={() => setTab('reviews')}
          >
            نظرها
            <span>{faNum(reviews.length)}</span>
            {openReviews > 0 && <i className="adm-tab-dot">{faNum(openReviews)} بررسی نشده</i>}
          </button>
          <button
            type="button"
            id="adm-tab-referrals"
            role="tab"
            aria-controls="adm-panel-referrals"
            aria-selected={tab === 'referrals'}
            className={`adm-tab${tab === 'referrals' ? ' is-active' : ''}`}
            onClick={() => setTab('referrals')}
          >
            معرفی دوستان
            <span>{faNum(referralDetails.referrals.length)}</span>
            {referralDetails.suspicious.length > 0 && (
              <i className="adm-tab-dot">{faNum(referralDetails.suspicious.length)} مشکوک</i>
            )}
          </button>
        </div>

        {tab === 'orders' && (
          <div id="adm-panel-orders" role="tabpanel" aria-labelledby="adm-tab-orders">
        <div className="adm-stats">
          {FILTERS.map((item) => (
            <div className="adm-stat" key={item.key}>
              <span>{item.label}</span>
              <b>{faNum(counts[item.key] ?? 0)}</b>
            </div>
          ))}
        </div>

        <div className="adm-buckets" role="group" aria-label="دستهٔ بررسی">
          <button
            type="button"
            className={`adm-bucket${bucket === 'open' ? ' is-active' : ''}`}
            aria-pressed={bucket === 'open'}
            onClick={() => {
              setBucket('open');
              setFilter('all');
            }}
          >
            بررسی نشده
            <b>{faNum(openOrders)}</b>
          </button>
          <button
            type="button"
            className={`adm-bucket${bucket === 'done' ? ' is-active' : ''}`}
            aria-pressed={bucket === 'done'}
            onClick={() => {
              setBucket('done');
              setFilter('all');
            }}
          >
            بررسی شده
            <b>{faNum(orders.length - openOrders)}</b>
          </button>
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
            {FILTERS.filter((item) =>
              bucket === 'open' ? item.key === 'all' || item.key === 'new' : item.key !== 'new',
            ).map((item) => (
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

        {visible.length === 0 ? (
          <p className="adm-empty">
            {orders.length === 0
              ? 'هنوز هیچ سفارشی ثبت نشده. وقتی کسی فرم سایت را پر کند، همین‌جا می‌بینی.'
              : bucket === 'open'
                ? 'همهٔ سفارش‌ها بررسی شده‌اند. سفارش تازه خودش همین‌جا می‌آید.'
                : 'هنوز هیچ سفارشی بررسی نشده است.'}
          </p>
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

                {/* هر قلم با اسم خودش، تا شناسه و شماره و ایمیل با هم قاطی نشوند. */}
                <div className="adm-facts">
                  <div>
                    <span>شناسه سفارش</span>
                    <b className="adm-mono" dir="ltr">
                      {order.id.slice(-8)}
                    </b>
                  </div>
                  <div>
                    <span>شماره تماس</span>
                    <a
                      className="adm-mono"
                      dir="ltr"
                      href={`tel:${order.phone.replace(/[^\d+]/g, '')}`}
                    >
                      {order.phone}
                    </a>
                  </div>
                  <div>
                    <span>آیدی تلگرام</span>
                    {order.telegramId ? (
                      <a
                        className="adm-mono"
                        dir="ltr"
                        href={`https://t.me/${order.telegramId.replace(/^@/, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {order.telegramId}
                      </a>
                    ) : (
                      <b className="adm-dim">ندارد</b>
                    )}
                  </div>
                  <div>
                    <span>{order.channel === 'ایمیل' ? 'ایمیل' : 'راه تماس'}</span>
                    {order.channel === 'ایمیل' && order.contact ? (
                      <a className="adm-mono" dir="ltr" href={`mailto:${order.contact}`}>
                        {order.contact}
                      </a>
                    ) : (
                      <b>{order.contact ? `${order.channel} — ${order.contact}` : order.channel}</b>
                    )}
                  </div>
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
                  {order.referredBy && (
                    <div>
                      <span>معرف (کد ارجاع)</span>
                      <b>
                        {order.referredBy}{' '}
                        <span className="adm-mono" dir="ltr" style={{ fontSize: 12 }}>
                          ({order.referralCode})
                        </span>
                      </b>
                    </div>
                  )}
                  {order.preferredTime && (
                    <div>
                      <span>ساعت مناسب تماس</span>
                      <b>{order.preferredTime}</b>
                    </div>
                  )}
                  {order.contactedAt > 0 && (
                    <div>
                      <span>زمان اولین تماس</span>
                      <b>{faDate(order.contactedAt)}</b>
                    </div>
                  )}
                </div>

                <p className="adm-idea">{order.idea}</p>

                <div className="adm-contact">
                  <button
                    className="adm-mini"
                    type="button"
                    onClick={() => void copyPhone(order.phone)}
                  >
                    {copied === order.phone ? 'کپی شد' : 'کپی شماره'}
                  </button>
                  {order.channel === 'ایمیل' && order.contact && (
                    <button
                      className="adm-mini"
                      type="button"
                      onClick={() => void copyPhone(order.contact)}
                    >
                      {copied === order.contact ? 'کپی شد' : 'کپی ایمیل'}
                    </button>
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

                <OrderFinanceBox
                  key={`${order.id}-${order.paymentStatus}-${order.baseAmount}-${order.creditUsed}-${order.rewardAmount}-${order.refundedAmount}`}
                  token={token}
                  order={order}
                  referrals={referralDetails.referrals}
                  onChanged={() => void refresh()}
                  onMessage={setMessage}
                />
              </li>
            ))}
          </ul>
        )}
          </div>
        )}

        {tab === 'reviews' && (
          <div id="adm-panel-reviews" role="tabpanel" aria-labelledby="adm-tab-reviews">
            <div className="adm-stats">
              <div className="adm-stat">
                <span>همه</span>
                <b>{faNum(reviewCounts.all)}</b>
              </div>
              <div className="adm-stat">
                <span>در انتظار تأیید</span>
                <b>{faNum(reviewCounts.pending)}</b>
              </div>
              <div className="adm-stat">
                <span>تأییدشده</span>
                <b>{faNum(reviewCounts.published)}</b>
              </div>
              <div className="adm-stat">
                <span>ردشده</span>
                <b>{faNum(reviewCounts.hidden)}</b>
              </div>
            </div>

            <p className="adm-note">
              نظر تازه تا وقتی اینجا «تأیید و نمایش» را نزنی در سایت دیده نمی‌شود. هر نظر تازه
              پیام تلگرام هم دارد. ایمیل و شماره اختیاری‌اند و فقط همین‌جا و در پیام خصوصی تلگرام
              برای تو نمایش داده می‌شوند.
            </p>

            {telegramIssues.length > 0 && (
              <details className="adm-tg-errors">
                <summary>
                  {faNum(telegramIssues.length)} خطای اخیر ارسال تلگرام (آخرین مورد:{' '}
                  {faDate(telegramIssues[0].createdAt)})
                </summary>
                <ul>
                  {telegramIssues.map((issue, index) => (
                    <li key={`${issue.createdAt}-${index}`}>
                      <span>{faDate(issue.createdAt)}</span>
                      <b>{issue.error}</b>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            <div className="adm-buckets" role="group" aria-label="دستهٔ وضعیت نظرها">
              <button
                type="button"
                className={`adm-bucket${reviewBucket === 'pending' ? ' is-active' : ''}`}
                aria-pressed={reviewBucket === 'pending'}
                onClick={() => setReviewBucket('pending')}
              >
                در انتظار تأیید
                <b>{faNum(reviewCounts.pending)}</b>
              </button>
              <button
                type="button"
                className={`adm-bucket${reviewBucket === 'published' ? ' is-active' : ''}`}
                aria-pressed={reviewBucket === 'published'}
                onClick={() => setReviewBucket('published')}
              >
                تأییدشده
                <b>{faNum(reviewCounts.published)}</b>
              </button>
              <button
                type="button"
                className={`adm-bucket${reviewBucket === 'hidden' ? ' is-active' : ''}`}
                aria-pressed={reviewBucket === 'hidden'}
                onClick={() => setReviewBucket('hidden')}
              >
                ردشده
                <b>{faNum(reviewCounts.hidden)}</b>
              </button>
            </div>

            <input
              className="adm-input adm-search"
              type="search"
              value={reviewSearch}
              onChange={(event) => setReviewSearch(event.target.value)}
              placeholder="جست‌وجو در نام، ایمیل، شماره یا متن…"
            />

            {visibleReviews.length === 0 ? (
              <p className="adm-empty">
                {reviews.length === 0
                  ? 'هنوز نظری ثبت نشده است.'
                  : reviewBucket === 'pending'
                    ? 'نظر جدیدی در انتظار تأیید نیست.'
                    : reviewBucket === 'published'
                      ? 'هنوز نظر تأییدشده‌ای وجود ندارد.'
                      : 'هنوز نظری رد نشده است.'}
              </p>
            ) : (
              <ul className="adm-list">
                {visibleReviews.map((review) => (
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
                            ? 'تأییدشده'
                            : review.status === 'hidden'
                              ? 'ردشده'
                              : 'در انتظار تأیید'}
                        </span>
                        <span className="adm-review-stars" aria-label={`${faNum(review.rating)} از ۵`}>
                          {'★'.repeat(review.rating)}
                          {'☆'.repeat(Math.max(0, 5 - review.rating))}
                        </span>
                      </div>
                      <span className="adm-date">{faDate(review.createdAt)}</span>
                    </div>

                    <p className="adm-idea">{review.text}</p>

                    <div className="adm-facts">
                      <div>
                        <span>شناسه نظر</span>
                        <b className="adm-mono" dir="ltr">
                          {review.id.slice(-8)}
                        </b>
                      </div>
                      <div>
                        <span>ایمیل</span>
                        {review.email ? (
                          <a className="adm-mono" dir="ltr" href={`mailto:${review.email}`}>
                            {review.email}
                          </a>
                        ) : (
                          <b className="adm-dim">وارد نشده</b>
                        )}
                      </div>
                      <div>
                        <span>شماره تماس</span>
                        {review.phone ? (
                          <a
                            className="adm-mono"
                            dir="ltr"
                            href={`tel:${review.phone.replace(/[^\d+]/g, '')}`}
                          >
                            {review.phone}
                          </a>
                        ) : (
                          <b className="adm-dim">وارد نشده</b>
                        )}
                      </div>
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
                        className="adm-btn adm-btn-tiny adm-btn-danger"
                        onClick={() => void changeReview(review, 'hidden')}
                        disabled={review.status === 'hidden'}
                      >
                        رد کن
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
          </div>
        )}

        {tab === 'referrals' && (
          <div id="adm-panel-referrals" role="tabpanel" aria-labelledby="adm-tab-referrals">
            <div className="adm-stats">
              <div className="adm-stat">
                <span>معرف‌ها</span>
                <b>{faNum(referralDetails.referrals.length)}</b>
              </div>
              <div className="adm-stat">
                <span>مجموع اعتبار قابل استفاده</span>
                <b>{faNum(referralDetails.referrals.reduce((s, r) => s + r.balance, 0))}</b>
              </div>
              <div className="adm-stat">
                <span>مجموع پاداش صادرشده</span>
                <b>{faNum(referralDetails.referrals.reduce((s, r) => s + r.totalEarned, 0))}</b>
              </div>
              <div className="adm-stat">
                <span>موارد مشکوک</span>
                <b>{faNum(referralDetails.suspicious.length)}</b>
              </div>
              <div className="adm-stat">
                <span>ردیف دفترکل</span>
                <b>{faNum(referralDetails.ledger.length)}</b>
              </div>
            </div>

            <p className="adm-note">
              پاداش ۱۰٪ فقط پس از «تأیید پرداخت» سفارش و بر اساس مبلغ واقعی پرداخت‌شده ساخته می‌شود.
              تغییر وضعیت سفارش به «انجام شد» هیچ پاداشی نمی‌سازد. اعتبار قابل برداشت نقدی نیست و
              فقط با تأیید مدیر در سفارش بعدی مصرف می‌شود.
            </p>

            {message && <p className="adm-note">{message}</p>}
            {referralError && (
              <p className="adm-error" role="alert">
                {referralError}{' '}
                <button
                  type="button"
                  className="adm-mini"
                  onClick={() => void refresh()}
                >
                  تلاش دوباره
                </button>
              </p>
            )}

            {referralDetails.referrals.length > 0 && (
              <input
                className="adm-input adm-search"
                type="search"
                value={referralSearch}
                onChange={(event) => setReferralSearch(event.target.value)}
                placeholder="جست‌وجو در نام، کد یا شمارهٔ معرف…"
              />
            )}

            {referralDetails.suspicious.length > 0 && (
              <details className="adm-tg-errors" open>
                <summary>
                  {faNum(referralDetails.suspicious.length)} مورد احتمالی خودمعرفی
                </summary>
                <ul>
                  {referralDetails.suspicious.map((s) => (
                    <li key={s.orderId}>
                      <span>{faDate(s.createdAt)}</span>
                      <b>
                        {s.name} — <span dir="ltr">{s.phone}</span> — کد{' '}
                        <span dir="ltr">{s.code || '—'}</span> — {s.reason}
                      </b>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            {referralDetails.referrals.length === 0 ? (
              <p className="adm-empty">هنوز کد معرفی ساخته نشده است.</p>
            ) : visibleReferrals.length === 0 ? (
              <p className="adm-empty">معرفی با این عبارت پیدا نشد.</p>
            ) : (
              <ul className="adm-list">
                {visibleReferrals.map((r) => (
                  <li className="adm-order" key={r.id}>
                    <div className="adm-order-head">
                      <div className="adm-who">
                        <b>{r.inviterName}</b>
                        <span className="adm-badge" dir="ltr">
                          {r.code}
                        </span>
                        {r.disabledAt > 0 && (
                          <span className="adm-badge is-ignored">غیرفعال</span>
                        )}
                        {r.suspiciousCount > 0 && (
                          <span className="adm-badge is-contacted">
                            {faNum(r.suspiciousCount)} مورد مشکوک
                          </span>
                        )}
                        {!r.hasOwnerKey && <span className="adm-badge">کد قدیمی</span>}
                        {r.ownershipVerifiedAt > 0 && (
                          <span className="adm-badge is-contacted">مالکیت تأییدشده</span>
                        )}
                      </div>
                      <span className="adm-date">{faDate(r.createdAt)}</span>
                    </div>
                    {r.disabledAt > 0 && (
                      <p className="adm-note" style={{ marginTop: 10, marginBottom: 0 }}>
                        این کد در تاریخ {faDate(r.disabledAt)} غیرفعال شده است.
                        {r.disabledReason ? ` دلیل: ${r.disabledReason}` : ''} سابقهٔ بازدیدها،
                        سفارش‌ها و اعتبار قبلی حفظ شده است.
                      </p>
                    )}
                    <div className="adm-facts">
                      <div>
                        <span>شماره معرف</span>
                        <b className="adm-mono" dir="ltr">
                          {r.inviterPhone || 'وارد نشده'}
                        </b>
                      </div>
                      <div>
                        <span>بازدید ثبت‌شده</span>
                        <b>{faNum(r.capturesCount)}</b>
                      </div>
                      <div>
                        <span>معرفی‌ها (سفارش‌ها)</span>
                        <b>{faNum(r.ordersCount)}</b>
                      </div>
                      <div>
                        <span>سفارش‌های پرداخت‌شده</span>
                        <b>{faNum(r.paidOrdersCount)}</b>
                      </div>
                      <div>
                        <span>مجموع پرداختی</span>
                        <b>{faNum(r.totalPaidAmount)} تومان</b>
                      </div>
                      <div>
                        <span>اعتبار قابل استفاده</span>
                        <b>{faNum(r.balance)} تومان</b>
                      </div>
                      <div>
                        <span>مجموع کسب‌شده</span>
                        <b>{faNum(r.totalEarned)} تومان</b>
                      </div>
                      <div>
                        <span>مصرف‌شده</span>
                        <b>{faNum(r.totalUsed)} تومان</b>
                      </div>
                      {r.debt > 0 && (
                        <div>
                          <span>بدهی ناشی از اصلاح</span>
                          <b>{faNum(r.debt)} تومان</b>
                        </div>
                      )}
                    </div>
                    {r.orders.length > 0 && (
                      <details className="adm-tg-errors" style={{ marginTop: 10, marginBottom: 0 }}>
                        <summary>سفارش‌های معرفی‌شده با این کد ({faNum(r.orders.length)})</summary>
                        <ul>
                          {r.orders.map((o) => (
                            <li key={o.id}>
                              <span>{faDate(o.createdAt)}</span>
                              <b>
                                {o.name} — <span dir="ltr">{o.phone}</span> —{' '}
                                {PAYMENT_LABEL[o.paymentStatus] ?? o.paymentStatus} — تخفیف{' '}
                                {faNum(o.discountAmount)} — پرداختی {faNum(o.paidAmount)} — پاداش{' '}
                                {faNum(o.rewardAmount)} ({REWARD_LABEL[o.rewardStatus] ?? o.rewardStatus})
                                {o.refundedAmount > 0 ? ` — مسترد ${faNum(o.refundedAmount)}` : ''}
                              </b>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                    {(!r.hasOwnerKey || r.ownershipVerifiedAt > 0) && (
                      <VerifyOwnershipBox
                        token={token}
                        referral={r}
                        onChanged={() => void refresh()}
                        onMessage={setMessage}
                      />
                    )}
                    <ReferralStatusBox
                      token={token}
                      referral={r}
                      onChanged={() => void refresh()}
                      onMessage={setMessage}
                    />
                    <AdjustCreditBox
                      token={token}
                      referral={r}
                      onChanged={() => void refresh()}
                      onMessage={setMessage}
                    />
                  </li>
                ))}
              </ul>
            )}

            <h2 style={{ marginTop: 24 }}>دفترکل اعتبار</h2>
            {referralDetails.ledger.length === 0 ? (
              <p className="adm-empty">هنوز تغییری در اعتبارها ثبت نشده است.</p>
            ) : (
              <ul className="adm-list">
                {referralDetails.ledger.slice(0, 100).map((l) => (
                  <li className="adm-order" key={l.id}>
                    <div className="adm-order-head">
                      <div className="adm-who">
                        <b>{LEDGER_LABEL[l.type] ?? l.type}</b>
                        <span className="adm-badge" dir="ltr">
                          {l.referralCode}
                        </span>
                      </div>
                      <span className="adm-date">{faDate(l.createdAt)}</span>
                    </div>
                    <div className="adm-facts">
                      <div>
                        <span>مبلغ تغییر</span>
                        <b dir="ltr">
                          {l.amount > 0 ? '+' : ''}
                          {faNum(l.amount)}
                        </b>
                      </div>
                      <div>
                        <span>موجودی پس از تغییر</span>
                        <b>{faNum(l.balanceAfter)}</b>
                      </div>
                      {l.debtAfter > 0 && (
                        <div>
                          <span>بدهی پس از تغییر</span>
                          <b>{faNum(l.debtAfter)}</b>
                        </div>
                      )}
                      {l.orderId && (
                        <div>
                          <span>شناسه سفارش</span>
                          <b className="adm-mono" dir="ltr">
                            {l.orderId.slice(-8)}
                          </b>
                        </div>
                      )}
                      {l.note && (
                        <div>
                          <span>توضیح</span>
                          <b>{l.note}</b>
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <h2 style={{ marginTop: 24 }}>تاریخچهٔ اقدامات مدیریتی</h2>
            {referralDetails.audit.length === 0 ? (
              <p className="adm-empty">هنوز اقدام مالی ثبت نشده است.</p>
            ) : (
              <ul className="adm-list">
                {referralDetails.audit.slice(0, 80).map((a) => (
                  <li className="adm-order" key={a.id}>
                    <div className="adm-order-head">
                      <div className="adm-who">
                        <b>{a.action}</b>
                        {a.referralCode && (
                          <span className="adm-badge" dir="ltr">
                            {a.referralCode}
                          </span>
                        )}
                        {a.orderId && (
                          <span className="adm-badge adm-mono" dir="ltr">
                            {a.orderId.slice(-8)}
                          </span>
                        )}
                      </div>
                      <span className="adm-date">{faDate(a.createdAt)}</span>
                    </div>
                    <p className="adm-idea">{a.details}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <p className="adm-foot">
          {tab === 'orders'
            ? 'فقط ۳۰۰ سفارش آخر نمایش داده می‌شود. برای آرشیو، اکسل بگیر.'
            : tab === 'referrals'
              ? 'دفترکل تا ۴۰۰ ردیف آخر و تاریخچه تا ۲۰۰ اقدام آخر نمایش داده می‌شود.'
              : ''}
        </p>
      </div>
    </main>
  );
}

function VerifyOwnershipBox({
  token,
  referral,
  onChanged,
  onMessage,
}: {
  token: string;
  referral: AdminReferral;
  onChanged: () => void;
  onMessage: (message: string) => void;
}) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [issuedToken, setIssuedToken] = useState('');
  const [copied, setCopied] = useState(false);

  const submit = async () => {
    if (referral.hasOwnerKey) return;
    if (note.trim().length < 3) {
      onMessage('نحوهٔ تأیید مالکیت را بنویس (مثلاً تماس تلفنی یا پیام در تلگرام).');
      return;
    }
    if (
      !window.confirm(
        `مالکیت کد ${referral.code} برای «${referral.inviterName}» به‌صورت دستی تأیید شده است؟`,
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      const result = await verifyReferralOwnership(token, referral.id, note.trim());
      if (!result.ok || !result.ownerToken) {
        onMessage(result.message ?? 'تأیید مالکیت انجام نشد.');
        return;
      }
      setIssuedToken(result.ownerToken);
      setNote('');
      onMessage('مالکیت تأیید و ثبت شد. کلید بازیابی را فقط به صاحب تأییدشدهٔ کد بده.');
      onChanged();
    } catch {
      onMessage('تأیید مالکیت انجام نشد. یک بار دیگر امتحان کن.');
    } finally {
      setBusy(false);
    }
  };

  const copyToken = async () => {
    try {
      await navigator.clipboard.writeText(issuedToken);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <details className="adm-tg-errors" style={{ marginTop: 12, marginBottom: 0 }}>
      <summary>
        {referral.hasOwnerKey ? 'تأیید مالکیت کد قدیمی' : 'تأیید مالکیت کد قدیمی (برای بازیابی آمار)'}
      </summary>
      {issuedToken ? (
        <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
          <p className="adm-note" style={{ margin: 0 }}>
            کلید بازیابی فقط همین یک بار نشان داده می‌شود. آن را فقط از راهی به صاحب تأییدشدهٔ کد
            بده که خودت مطمئنی. صاحب کد این کلید را در بخش «بازیابی آمار کد قدیمی» صفحهٔ معرفی وارد
            می‌کند.
          </p>
          <p className="adm-mono" dir="ltr" style={{ wordBreak: 'break-all', fontSize: 12, margin: 0 }}>
            {issuedToken}
          </p>
          <div className="adm-toolbar" style={{ marginBottom: 0 }}>
            <button type="button" className="adm-btn adm-btn-tiny" onClick={() => void copyToken()}>
              {copied ? 'کپی شد' : 'کپی کلید بازیابی'}
            </button>
          </div>
        </div>
      ) : referral.hasOwnerKey ? (
        <p className="adm-note" style={{ marginTop: 10, marginBottom: 0 }}>
          مالکیت این کد در تاریخ{' '}
          {referral.ownershipVerifiedAt ? faDate(referral.ownershipVerifiedAt) : '—'} تأیید شده است.
          {referral.ownershipNote ? ` نحوهٔ تأیید: ${referral.ownershipNote}` : ''} کلید قبلی دوباره
          نشان داده نمی‌شود؛ اگر لازم است، دسترسی را از صاحب کد بگیر و بررسی کن.
        </p>
      ) : (
        <>
          <p className="adm-note" style={{ marginTop: 10, marginBottom: 0 }}>
            کدهای قدیمی کلید مالکیت ندارند. فقط اگر مالکیت صاحب کد را دستی تأیید کردی (مثلاً با تماس
            یا پیام)، اینجا تأیید کن. با این کار یک کلید بازیابی یک‌باره ساخته می‌شود و در تاریخچهٔ
            اقدامات ثبت می‌شود.
          </p>
          <div className="adm-toolbar" style={{ marginTop: 10, marginBottom: 0 }}>
            <input
              className="adm-input adm-search"
              placeholder="نحوهٔ تأیید مالکیت (مثلاً تماس تلفنی)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button
              type="button"
              className="adm-btn adm-btn-tiny"
              disabled={busy}
              onClick={() => void submit()}
            >
              {busy ? 'در حال ثبت…' : 'تأیید دستی مالکیت'}
            </button>
          </div>
        </>
      )}
    </details>
  );
}

function ReferralStatusBox({
  token,
  referral,
  onChanged,
  onMessage,
}: {
  token: string;
  referral: AdminReferral;
  onChanged: () => void;
  onMessage: (message: string) => void;
}) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const disabled = referral.disabledAt > 0;

  const submit = async () => {
    if (note.trim().length < 3) {
      onMessage('دلیل غیرفعال یا فعال کردن کد را بنویس.');
      return;
    }
    if (
      !window.confirm(
        disabled
          ? `کد ${referral.code} («${referral.inviterName}») دوباره فعال شود؟`
          : `کد ${referral.code} («${referral.inviterName}») غیرفعال شود؟ سفارش‌ها، بازدیدها و اعتبار قبلی حفظ می‌شوند، اما بازدید و سفارش تازه با این کد پذیرفته نمی‌شود.`,
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      const result = await setReferralDisabled(token, referral.id, !disabled, note.trim());
      if (!result.ok) {
        onMessage(result.message ?? 'تغییر وضعیت کد انجام نشد.');
        return;
      }
      setNote('');
      onMessage(disabled ? 'کد دوباره فعال شد.' : 'کد غیرفعال شد. سابقه و داده‌های قبلی حفظ شد.');
      onChanged();
    } catch {
      onMessage('تغییر وضعیت کد انجام نشد. یک بار دیگر امتحان کن.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <details className="adm-tg-errors" style={{ marginTop: 12, marginBottom: 0 }}>
      <summary>{disabled ? 'فعال‌سازی دوباره کد' : 'غیرفعال‌سازی کد'}</summary>
      <p className="adm-note" style={{ marginTop: 10, marginBottom: 0 }}>
        غیرفعال‌سازی، کد را حذف نمی‌کند. رکورد کد، بازدیدها، سفارش‌های قبلی، کیف اعتبار و
        دفترکل می‌مانند؛ فقط ثبت بازدید تازه، انتساب سفارش تازه و مصرف اعتبار جدید با این کد
        متوقف می‌شود. دلیل در تاریخچهٔ اقدامات ثبت می‌شود.
      </p>
      <div className="adm-toolbar" style={{ marginTop: 10, marginBottom: 0 }}>
        <input
          className="adm-input adm-search"
          placeholder={disabled ? 'دلیل فعال‌سازی دوباره' : 'دلیل غیرفعال‌سازی'}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <button
          type="button"
          className={`adm-btn adm-btn-tiny${disabled ? '' : ' adm-btn-danger'}`}
          disabled={busy}
          onClick={() => void submit()}
        >
          {busy ? 'در حال ثبت…' : disabled ? 'فعال‌سازی دوباره' : 'غیرفعال‌سازی کد'}
        </button>
      </div>
    </details>
  );
}

function AdjustCreditBox({
  token,
  referral,
  onChanged,
  onMessage,
}: {
  token: string;
  referral: AdminReferral;
  onChanged: () => void;
  onMessage: (message: string) => void;
}) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const value = Number(amount);
    if (!Number.isInteger(value) || value === 0) {
      onMessage('مبلغ اصلاح باید عدد صحیح و غیرصفر باشد.');
      return;
    }
    if (note.trim().length < 3) {
      onMessage('دلیل اصلاح اعتبار را بنویس.');
      return;
    }
    if (!window.confirm(`اعتبار معرف ${referral.inviterName} به اندازهٔ ${faNum(value)} اصلاح شود؟`)) {
      return;
    }
    setBusy(true);
    try {
      const result = await adjustReferralCredit(token, referral.id, value, note.trim());
      if (!result.ok) {
        onMessage(result.message ?? 'اصلاح اعتبار انجام نشد.');
        return;
      }
      setAmount('');
      setNote('');
      onMessage('اصلاح اعتبار ثبت شد.');
      onChanged();
    } catch {
      onMessage('اصلاح اعتبار انجام نشد. یک بار دیگر امتحان کن.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <details className="adm-tg-errors" style={{ marginTop: 12, marginBottom: 0 }}>
      <summary>اصلاح دستی اعتبار</summary>
      <div className="adm-toolbar" style={{ marginTop: 10, marginBottom: 0 }}>
        <input
          className="adm-input adm-search"
          dir="ltr"
          inputMode="numeric"
          placeholder="مبلغ (مثبت یا منفی)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <input
          className="adm-input adm-search"
          placeholder="دلیل اصلاح"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <button
          type="button"
          className="adm-btn adm-btn-tiny"
          disabled={busy}
          onClick={() => void submit()}
        >
          {busy ? 'در حال ثبت…' : 'ثبت اصلاح'}
        </button>
      </div>
    </details>
  );
}

function OrderFinanceBox({
  token,
  order,
  referrals,
  onChanged,
  onMessage,
}: {
  token: string;
  order: AdminOrder;
  referrals: AdminReferral[];
  onChanged: () => void;
  onMessage: (message: string) => void;
}) {
  const [base, setBase] = useState(order.baseAmount ? String(order.baseAmount) : '');
  const [paid, setPaid] = useState(
    order.paidAmount ? String(order.paidAmount) : order.payableAmount ? String(order.payableAmount) : '',
  );
  const [refund, setRefund] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [creditRef, setCreditRef] = useState(order.creditReferralId || '');
  const [creditAmount, setCreditAmount] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (work: () => Promise<{ ok: boolean; message?: string }>, okText: string) => {
    setBusy(true);
    try {
      const result = await work();
      if (!result.ok) {
        onMessage(result.message ?? 'انجام نشد.');
        return;
      }
      onMessage(okText);
      onChanged();
    } catch {
      onMessage('انجام نشد. یک بار دیگر امتحان کن.');
    } finally {
      setBusy(false);
    }
  };

  const saveBase = () => {
    const value = Number(base);
    if (!Number.isInteger(value) || value <= 0) {
      onMessage('مبلغ نهایی باید عدد صحیح مثبت باشد.');
      return;
    }
    void run(() => setOrderPricing(token, order.id, value), 'قیمت نهایی و تخفیف ثبت شد.');
  };

  const useCredit = () => {
    if (!creditRef) {
      onMessage('معرف را برای مصرف اعتبار انتخاب کن.');
      return;
    }
    const value = Number(creditAmount);
    if (!Number.isInteger(value) || value <= 0) {
      onMessage('مبلغ اعتبار باید عدد صحیح مثبت باشد.');
      return;
    }
    if (!window.confirm(`مبلغ ${faNum(value)} از اعتبار این معرف در این سفارش مصرف شود؟`)) return;
    void run(
      () => applyOrderCredit(token, order.id, creditRef, value),
      'اعتبار در سفارش مصرف شد.',
    );
  };

  const confirmPaid = () => {
    const value = Number(paid);
    if (!Number.isInteger(value) || value <= 0) {
      onMessage('مبلغ دریافت‌شده باید عدد صحیح مثبت باشد.');
      return;
    }
    if (
      !window.confirm(
        `تأیید پرداخت ${faNum(value)} تومان؟ با این کار پاداش ۱۰٪ (در صورت وجود معرف واجد شرایط) ساخته می‌شود و قابل برگشت نیست.`,
      )
    ) {
      return;
    }
    void run(() => confirmOrderPayment(token, order.id, value), 'پرداخت تأیید شد.');
  };

  const submitRefund = () => {
    const value = Number(refund);
    if (!Number.isInteger(value) || value <= 0) {
      onMessage('مبلغ استرداد باید عدد صحیح مثبت باشد.');
      return;
    }
    if (refundReason.trim().length < 3) {
      onMessage('دلیل استرداد را بنویس.');
      return;
    }
    if (
      !window.confirm(
        `ثبت استرداد ${faNum(value)} تومان؟ پاداش معرف این سفارش و در صورت استرداد کامل اعتبار مصرف‌شده اصلاح می‌شود.`,
      )
    ) {
      return;
    }
    void run(
      () => recordOrderRefund(token, order.id, value, refundReason.trim()),
      'استرداد ثبت و پاداش/اعتبار اصلاح شد.',
    );
  };

  const blockedLabel =
    order.referralBlocked === 'self_owner'
      ? 'خودمعرفی از همان مرورگر (رد شد)'
      : order.referralBlocked === 'self_phone'
        ? 'شمارهٔ سفارش با شمارهٔ معرف یکی است (رد شد)'
        : order.referralBlocked === 'referral_disabled'
          ? 'کد معرفی هنگام ثبت سفارش غیرفعال بوده است (رد شد)'
          : '';

  return (
    <div className="adm-idea" style={{ marginTop: 12 }}>
      <div className="adm-facts" style={{ marginTop: 0 }}>
        <div>
          <span>وضعیت پرداخت</span>
          <b>{PAYMENT_LABEL[order.paymentStatus] ?? order.paymentStatus}</b>
        </div>
        <div>
          <span>مبلغ پایه توافق‌شده</span>
          <b>{order.baseAmount ? `${faNum(order.baseAmount)} تومان` : 'ثبت نشده'}</b>
        </div>
        <div>
          <span>
            تخفیف دعوت‌شونده {order.discountPercent ? `(${faNum(order.discountPercent)}٪)` : ''}
          </span>
          <b>{faNum(order.discountAmount)} تومان</b>
        </div>
        <div>
          <span>اعتبار مصرف‌شده</span>
          <b>{faNum(order.creditUsed)} تومان</b>
        </div>
        <div>
          <span>مبلغ قابل پرداخت</span>
          <b>{faNum(order.payableAmount)} تومان</b>
        </div>
        <div>
          <span>مبلغ دریافت‌شده</span>
          <b>{faNum(order.paidAmount)} تومان</b>
        </div>
        <div>
          <span>استردادشده</span>
          <b>{faNum(order.refundedAmount)} تومان</b>
        </div>
        <div>
          <span>پاداش معرف</span>
          <b>
            {faNum(order.rewardAmount)} تومان — {REWARD_LABEL[order.rewardStatus] ?? order.rewardStatus}
          </b>
        </div>
      </div>

      {order.referralEligible && (
        <p className="adm-note" style={{ marginTop: 8, marginBottom: 0 }}>
          این سفارش برای تخفیف ۱۰٪ دعوت‌شونده و پاداش معرف واجد شرایط است.
        </p>
      )}
      {order.referralBlocked && (
        <p className="adm-note" style={{ marginTop: 8, marginBottom: 0 }}>
          معرفی رد شد: {blockedLabel} (کد {order.blockedReferralCode})
        </p>
      )}

      <details className="adm-tg-errors" style={{ marginTop: 10, marginBottom: 0 }}>
        <summary>ثبت قیمت، اعتبار، پرداخت و استرداد</summary>

        <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
          <div className="adm-toolbar" style={{ marginBottom: 0 }}>
            <input
              className="adm-input adm-search"
              dir="ltr"
              inputMode="numeric"
              placeholder="مبلغ نهایی توافق‌شده"
              value={base}
              disabled={order.paymentStatus !== 'unpaid'}
              onChange={(e) => setBase(e.target.value)}
            />
            <button
              type="button"
              className="adm-btn adm-btn-tiny"
              disabled={busy || order.paymentStatus !== 'unpaid'}
              onClick={saveBase}
            >
              ثبت قیمت نهایی و تخفیف
            </button>
          </div>

          <div className="adm-toolbar" style={{ marginBottom: 0 }}>
            <select
              className="adm-input adm-search"
              value={creditRef}
              disabled={order.paymentStatus !== 'unpaid'}
              onChange={(e) => setCreditRef(e.target.value)}
            >
              <option value="">معرف برای مصرف اعتبار…</option>
              {referrals.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.inviterName} ({r.code}) — موجودی {r.balance}
                </option>
              ))}
            </select>
            <input
              className="adm-input adm-search"
              dir="ltr"
              inputMode="numeric"
              placeholder="مبلغ مصرف اعتبار"
              value={creditAmount}
              disabled={order.paymentStatus !== 'unpaid'}
              onChange={(e) => setCreditAmount(e.target.value)}
            />
            <button
              type="button"
              className="adm-btn adm-btn-tiny"
              disabled={busy || order.paymentStatus !== 'unpaid'}
              onClick={useCredit}
            >
              مصرف اعتبار
            </button>
          </div>

          <div className="adm-toolbar" style={{ marginBottom: 0 }}>
            <input
              className="adm-input adm-search"
              dir="ltr"
              inputMode="numeric"
              placeholder="مبلغ واقعی دریافت‌شده"
              value={paid}
              disabled={order.paymentStatus !== 'unpaid'}
              onChange={(e) => setPaid(e.target.value)}
            />
            <button
              type="button"
              className="adm-btn adm-btn-tiny adm-btn-primary"
              disabled={busy || order.paymentStatus !== 'unpaid' || !order.baseAmount}
              onClick={confirmPaid}
            >
              تأیید پرداخت
            </button>
          </div>

          <div className="adm-toolbar" style={{ marginBottom: 0 }}>
            <input
              className="adm-input adm-search"
              dir="ltr"
              inputMode="numeric"
              placeholder="مبلغ استرداد"
              value={refund}
              disabled={order.paymentStatus === 'unpaid' || order.paymentStatus === 'refunded_full'}
              onChange={(e) => setRefund(e.target.value)}
            />
            <input
              className="adm-input adm-search"
              placeholder="دلیل استرداد"
              value={refundReason}
              disabled={order.paymentStatus === 'unpaid' || order.paymentStatus === 'refunded_full'}
              onChange={(e) => setRefundReason(e.target.value)}
            />
            <button
              type="button"
              className="adm-btn adm-btn-tiny adm-btn-danger"
              disabled={busy || order.paymentStatus === 'unpaid' || order.paymentStatus === 'refunded_full'}
              onClick={submitRefund}
            >
              ثبت استرداد
            </button>
          </div>
        </div>
      </details>
    </div>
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

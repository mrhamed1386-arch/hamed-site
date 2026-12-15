export type Theme = 'dark' | 'light';

const KEY = 'theme';

export function getStoredTheme(): Theme {
  // در زمان ساخت (پیش‌رندر) مرورگر وجود ندارد؛ تم پیش‌فرض برمی‌گردد.
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* storage can be blocked; fall back to the markup default */
  }
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* nothing to do if the browser refuses storage */
  }
}

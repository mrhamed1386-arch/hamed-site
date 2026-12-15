import { useEffect, useState } from 'react';
import { nav, site } from '../content';
import { MoonIcon, SunIcon } from './Icons';
import { applyTheme, getStoredTheme, type Theme } from '../theme';
import { currentPath } from '../lib/router';

export function Header() {
  const [open, setOpen] = useState(false);
  // صفحهٔ جاری برای نشانه‌گذاری پیوند فعال در منو (در زمان ساخت خالی است).
  const path = typeof window !== 'undefined' ? currentPath() : '';
  const isCurrent = (href: string) => path === href || (href !== '/' && path.startsWith(`${href}/`));
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  return (
    <header className="site-header">
      <div className="shell">
        <div className="header-inner">
          <a href="/" className="logo" aria-label={site.brand}>
            <img className="logo-mark" src="/logo-ha.svg" alt="" width={38} height={38} />
            <span>
              <span className="logo-name">{site.brand}</span>
              <span className="logo-sub">{site.tagline}</span>
            </span>
          </a>

          <nav className="nav" aria-label="منوی اصلی">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={isCurrent(item.href) ? 'page' : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="theme-btn"
              onClick={() => setTheme((value) => (value === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'روشن کردن صفحه' : 'تاریک کردن صفحه'}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
            <a href="/order" className="btn btn-primary">
              <span className="cta-full">ثبت سفارش</span>
              <span className="cta-short">سفارش</span>
            </a>
            <button
              type="button"
              className={`menu-btn${open ? ' is-open' : ''}`}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'بستن منو' : 'باز کردن منو'}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="menu-bars" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className={`mobile-panel${open ? ' is-open' : ''}`} id="mobile-nav">
        <div className="mobile-panel-inner">
          <div className="shell">
            <nav aria-label="منوی موبایل">
              {nav.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}

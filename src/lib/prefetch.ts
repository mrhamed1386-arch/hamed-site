// پیش‌بارگذاری بستهٔ صفحه پیش از کلیک.
// وقتی نشانگر روی یک پیوند داخلی می‌آید یا با صفحه‌کلید روی آن می‌رویم، بستهٔ همان
// صفحه در پس‌زمینه دانلود می‌شود. کلیک بعدی صفحه را بدون اسکلتون نشان می‌دهد.

const loaders: Record<string, () => Promise<unknown>> = {
  '/services': () => import('../pages/Services'),
  '/work': () => import('../components/AllWork'),
  '/guide': () => import('../components/Guide'),
  '/pricing': () => import('../pages/Sections'),
  '/about': () => import('../pages/Sections'),
  '/contact': () => import('../pages/Sections'),
  '/order': () => import('../pages/Sections'),
  '/faq': () => import('../pages/Sections'),
};

const detailLoaders: Record<string, () => Promise<unknown>> = {
  services: () => import('../pages/Services'),
  work: () => import('../pages/Case'),
  guide: () => import('../pages/GuideArticle'),
};

const started = new Set<string>();

export function prefetchPath(path: string): void {
  if (started.has(path)) return;

  const detail = path.match(/^\/(services|work|guide)\/[a-z0-9-]+$/);
  const load = detail ? detailLoaders[detail[1]] : loaders[path];
  if (!load) {
    // مسیر ناشناخته: بستهٔ ۴۰۴ را آماده می‌کنیم.
    if (path === '/') return;
  }

  started.add(path);
  const task = load ? load() : import('../components/NotFound');
  void task.catch(() => {
    // خطای شبکه مهم نیست؛ کلیک بعدی خودش دوباره تلاش می‌کند.
    started.delete(path);
  });
}

// جایگزین صفحهٔ خالی هنگام بارگذاری بستهٔ هر صفحه.
// ساختار کلی صفحه را نشان می‌دهد تا کاربر بداند صفحه در حال آمدن است.
// سرصفحه هم دارد تا هنگام بارگذاری، بالای صفحه ناپدید نشود.
export function PageSkeleton() {
  return (
    <div className="skeleton-page" aria-busy="true" aria-live="polite">
      <span className="skeleton-sr">در حال بارگذاری صفحه…</span>

      <div className="sk-header">
        <div className="shell sk-header-inner">
          <div className="sk-bar sk-logo" />
          <div className="sk-nav">
            <span className="sk-bar" />
            <span className="sk-bar" />
            <span className="sk-bar" />
          </div>
          <div className="sk-bar sk-cta" />
        </div>
      </div>

      <div className="shell">
        <div className="sk-bar sk-crumbs" />
        <div className="sk-bar sk-title" />
        <div className="sk-bar sk-lead" />
        <div className="sk-grid">
          <div className="sk-card" />
          <div className="sk-card" />
          <div className="sk-card" />
        </div>
      </div>
    </div>
  );
}

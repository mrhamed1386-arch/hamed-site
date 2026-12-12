export function NotFound() {
  return (
    <main className="notfound">
      <div className="shell">
        <p className="code" aria-hidden="true">
          ۴۰۴
        </p>
        <h1>این صفحه پیدا نشد</h1>
        <p className="secondary" style={{ marginTop: 12, maxWidth: 420, marginInline: 'auto' }}>
          شاید پیوند قدیمی است یا آدرس اشتباه وارد شده است. از این‌جا بازگردید.
        </p>
        <div
          style={{
            marginTop: 28,
            display: 'flex',
            gap: 12,
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          <a href="/" className="btn btn-primary">
            بازگشت به خانه
          </a>
          <a href="/#order" className="btn btn-secondary">
            ثبت سفارش
          </a>
        </div>
      </div>
    </main>
  );
}

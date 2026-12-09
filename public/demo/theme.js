// کلید روشن/تاریک برای همهٔ نمونه‌ها؛ انتخاب در مرورگر ذخیره می‌شود.
(function () {
  var KEY = 'demo-theme';
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  } catch (e) {}

  function paint() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var light = root.dataset.theme === 'light';
    btn.textContent = light ? '☾' : '☀';
    btn.setAttribute('aria-label', light ? 'تاریک کردن صفحه' : 'روشن کردن صفحه');
    btn.setAttribute('aria-pressed', String(light));
  }

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    paint();
    btn.addEventListener('click', function () {
      var next = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = next;
      try {
        localStorage.setItem(KEY, next);
      } catch (e) {}
      paint();
    });
  });
})();

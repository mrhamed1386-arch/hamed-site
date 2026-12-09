// اجرای پیش از رندر: تم ذخیره‌شده را اعمال می‌کند و صفحه را از بالا باز می‌کند.
// این فایل جدا است تا Content-Security-Policy بتواند اجرای اسکریپت درون‌صفحه‌ای را کامل ببندد.
(function () {
  try {
    var saved = localStorage.getItem('theme');
    document.documentElement.dataset.theme = saved === 'light' ? 'light' : 'dark';
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
  }

  // never reopen the page halfway down it: kill the browser's scroll restore
  try {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  } catch (e) {}

  // always start at the very top: drop any old #section and undo the
  // anchor jump the browser does while the page is still loading
  function toTop() {
    try {
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch (e) {}
    window.scrollTo(0, 0);
  }

  toTop();
  document.addEventListener('DOMContentLoaded', toTop);
  window.addEventListener('load', toTop);
  window.addEventListener('pageshow', toTop);
  setTimeout(toTop, 60);
  setTimeout(toTop, 400);
  setTimeout(toTop, 1200);
})();

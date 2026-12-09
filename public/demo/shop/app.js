const PRODUCTS = {
  esp: { name: 'اسپرسو رستا', price: 380000 },
  eth: { name: 'دم‌آوری اتیوپی', price: 460000 },
  turk: { name: 'ترک مدیوم', price: 390000 },
};

const cart = {}; // id -> qty
let lastOrder = null;

const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const money = (n) => fa(n.toLocaleString('en-US').replace(/,/g, '٬'));
const countEl = document.getElementById('count');
const bodyEl = document.getElementById('sheet-body');
const footEl = document.getElementById('sheet-foot');
const sheet = document.getElementById('sheet');
const backdrop = document.getElementById('backdrop');
const toastEl = document.getElementById('toast');
let toastTimer;

function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2200);
}

const items = () =>
  Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ id, qty, ...PRODUCTS[id] }));
const count = () => items().reduce((s, i) => s + i.qty, 0);
const total = () => items().reduce((s, i) => s + i.qty * i.price, 0);
const shipping = () => (total() === 0 || total() >= 500000 ? 0 : 45000);

function openSheet() {
  sheet.classList.add('on');
  backdrop.classList.add('on');
  sheet.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeSheet() {
  sheet.classList.remove('on');
  backdrop.classList.remove('on');
  sheet.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function render() {
  countEl.textContent = fa(count());

  if (lastOrder) {
    bodyEl.innerHTML =
      '<div class="receipt">' +
      '<p>سفارش ثبت شد ✅</p>' +
      '<p class="code"><bdi dir="ltr">' + lastOrder.code + '</bdi></p>' +
      '<ul>' +
      lastOrder.lines +
      '</ul>' +
      '<p>جمع کالاها: ' + money(lastOrder.sum) + ' تومان<br />ارسال: ' +
      (lastOrder.shipping ? money(lastOrder.shipping) + ' تومان' : 'رایگان') +
      '<br /><b>قابل پرداخت در محل: ' + money(lastOrder.sum + lastOrder.shipping) + ' تومان</b></p>' +
      '<p class="fine">این سفارش داخل همین دمو ذخیره شده؛ جایی ارسال نشده و پیامکی هم نمی‌آید. در نسخه واقعی همین سفارش به پنل فروشگاه و واتساپ رستری می‌رسد.</p>' +
      '</div>';
    footEl.innerHTML = '';
    const done = document.createElement('button');
    done.type = 'button';
    done.className = 'btn';
    done.textContent = 'باشه، ممنون';
    done.addEventListener('click', () => {
      lastOrder = null;
      closeSheet();
      render();
    });
    footEl.appendChild(done);
    return;
  }

  if (!items().length) {
    bodyEl.innerHTML = '<p class="empty">سبد خریدت خالیه.<br />از محصول‌های بالا یکی اضافه کن.</p>';
    footEl.innerHTML = '';
    const browse = document.createElement('button');
    browse.type = 'button';
    browse.className = 'btn ghost';
    browse.textContent = 'دیدن محصول‌ها';
    browse.addEventListener('click', () => {
      closeSheet();
      document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
    });
    footEl.appendChild(browse);
    return;
  }

  bodyEl.innerHTML = '';
  items().forEach((item) => {
    const row = document.createElement('div');
    row.className = 'line-item';
    row.innerHTML =
      '<b>' + item.name + '</b>' +
      '<span class="sum">' + money(item.price * item.qty) + ' تومان</span>' +
      '<span class="qty">' +
      '<button type="button" data-act="minus" data-id="' + item.id + '" aria-label="کم کردن">−</button>' +
      '<span>' + fa(item.qty) + '</span>' +
      '<button type="button" data-act="plus" data-id="' + item.id + '" aria-label="زیاد کردن">+</button>' +
      '</span>' +
      '<span class="muted" style="font-size:12px">' + money(item.price) + ' تومان هر بسته</span>';
    bodyEl.appendChild(row);
  });

  const sumRow = document.createElement('div');
  sumRow.className = 'total-row';
  sumRow.innerHTML =
    '<span>جمع کالاها</span><b>' + money(total()) + ' تومان</b>';
  bodyEl.appendChild(sumRow);

  const shipRow = document.createElement('div');
  shipRow.className = 'total-row';
  shipRow.style.fontSize = '13px';
  shipRow.innerHTML =
    '<span class="muted">ارسال پیشتاز</span><span>' +
    (shipping() ? money(shipping()) + ' تومان' : 'رایگان') +
    '</span>';
  bodyEl.appendChild(shipRow);

  if (shipping()) {
    const hint = document.createElement('p');
    hint.className = 'muted';
    hint.style.fontSize = '12px';
    hint.textContent =
      'با ' + money(500000 - total()) + ' تومان خرید بیشتر، ارسال رایگان می‌شود.';
    bodyEl.appendChild(hint);
  }

  footEl.innerHTML = '';
  const checkout = document.createElement('button');
  checkout.type = 'button';
  checkout.className = 'btn';
  checkout.textContent = 'ثبت سفارش — ' + money(total() + shipping()) + ' تومان';
  checkout.addEventListener('click', placeOrder);
  footEl.appendChild(checkout);

  const clear = document.createElement('button');
  clear.type = 'button';
  clear.className = 'btn ghost';
  clear.textContent = 'خالی کردن سبد';
  clear.addEventListener('click', () => {
    Object.keys(cart).forEach((k) => delete cart[k]);
    render();
    toast('سبد خرید خالی شد');
  });
  footEl.appendChild(clear);
}

function placeOrder() {
  const lines = items()
    .map((i) => '<li>' + i.name + ' × ' + fa(i.qty) + ' — ' + money(i.price * i.qty) + ' تومان</li>')
    .join('');
  const sum = total();
  const ship = shipping();
  lastOrder = {
    code: 'RS-' + String(1000 + Math.floor(Math.random() * 8000)),
    lines,
    sum,
    shipping: ship,
  };
  Object.keys(cart).forEach((k) => delete cart[k]);
  countEl.textContent = '۰';
  render();
  openSheet();
  toast('سفارش ثبت شد — کد ' + lastOrder.code);
}

document.querySelectorAll('.add').forEach((btn) =>
  btn.addEventListener('click', () => {
    const id = btn.dataset.id;
    cart[id] = (cart[id] || 0) + 1;
    render();
    toast('«' + PRODUCTS[id].name + '» به سبد اضافه شد');
  }),
);

document.getElementById('cart-btn').addEventListener('click', () => {
  lastOrder = null;
  render();
  openSheet();
});
document.getElementById('sheet-close').addEventListener('click', closeSheet);
backdrop.addEventListener('click', closeSheet);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSheet();
});

bodyEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const { act, id } = btn.dataset;
  if (act === 'plus') cart[id] = (cart[id] || 0) + 1;
  if (act === 'minus') {
    cart[id] = (cart[id] || 0) - 1;
    if (cart[id] <= 0) delete cart[id];
  }
  render();
});

render();

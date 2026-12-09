const feed = document.getElementById('feed');
const presence = document.getElementById('presence');
const input = document.getElementById('text');

const MENU = {
  hot: { title: 'نوشیدنی گرم', items: [['اسپرسو دوبل', 95000], ['لاته', 120000], ['کاپوچینو', 110000]] },
  cold: { title: 'نوشیدنی سرد', items: [['آیس لاته', 135000], ['لیموناد', 98000], ['آیس آمریکانو', 105000]] },
  cake: { title: 'کیک و شیرینی', items: [['کیک هویج', 85000], ['چیزکیک', 110000], ['کوکی شکلاتی', 45000]] },
};

const PLANT_MILK = 15000; // شیر گیاهی، اضافه‌به‌قیمت هر لیوان
const cart = []; // { name, price, qty }
const orders = [];

const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const money = (n) => fa(n.toLocaleString('en-US').replace(/,/g, '٬')) + ' تومان';
const total = () => cart.reduce((s, i) => s + i.price * i.qty, 0);
const clock = () =>
  new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit' }).format(new Date());

function buttonRow(rows, cls) {
  const kb = document.createElement('div');
  kb.className = 'keyboard' + (cls ? ' ' + cls : '');
  rows.forEach((row) => {
    row.forEach((b) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.textContent = b.label;
      if (b.ghost) el.className = 'ghost';
      el.addEventListener('click', () => {
        if (b.me) bubble(b.me, 'me');
        act(b.act, b.arg);
      });
      kb.appendChild(el);
    });
  });
  return kb;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
function bubble(text, who, buttons) {
  const el = document.createElement('div');
  el.className = 'msg ' + who;
  // متن کاربر را به‌صورت امن (بدون تفسیر HTML) نمایش بده تا از XSS خودی جلوگیری شود.
  el.innerHTML = escapeHtml(text).replace(/\n/g, '<br>');
  if (buttons) el.appendChild(buttons);
  const time = document.createElement('small');
  time.textContent = clock();
  el.appendChild(time);
  feed.appendChild(el);
  feed.scrollTop = feed.scrollHeight;
}

let busy = false;
function reply(text, buttons, delay) {
  busy = true;
  presence.textContent = 'bot · در حال نوشتن…';
  setTimeout(() => {
    busy = false;
    presence.textContent = 'bot · آنلاین';
    bubble(text, 'bot', buttons ? buttonRow(buttons) : null);
  }, delay || 420);
}

function qtyStep(name, price, milkKey) {
  const label = name + (milkKey === 'plant' ? ' با شیر گیاهی' : '');
  const unit = price + (milkKey === 'plant' ? PLANT_MILK : 0);
  return reply('چند تا «' + label + '»؟ (' + money(unit) + ' هر عدد)', [
    [1, 2, 3].map((n) => ({
      label: fa(n),
      act: 'qty',
      arg: name + '|' + unit + '|' + n + '|' + milkKey,
      me: fa(n),
    })),
    [{ label: 'برگشت به منو', act: 'menu', ghost: true }],
  ]);
}

function addToCart(name, price, qty) {
  const found = cart.find((i) => i.name === name);
  if (found) found.qty += qty;
  else cart.push({ name, price, qty });
}

function act(action, arg) {
  if (busy) return;

  switch (action) {
    case 'menu':
      return reply('چی دوست داری؟ یکی از دسته‌ها رو بزن:', [
        [
          { label: 'نوشیدنی گرم', act: 'cat', arg: 'hot' },
          { label: 'نوشیدنی سرد', act: 'cat', arg: 'cold' },
        ],
        [{ label: 'کیک و شیرینی', act: 'cat', arg: 'cake' }],
        [{ label: 'برگشت به اول', act: 'start', ghost: true }],
      ]);

    case 'cat': {
      const c = MENU[arg];
      return reply('«' + c.title + '» — یکی رو انتخاب کن:', [
        ...c.items.map(([name, price]) => [
          { label: name + ' — ' + money(price), act: 'item', arg: arg + '|' + name, me: name },
        ]),
        [{ label: 'برگشت', act: 'menu', ghost: true }],
      ]);
    }

    case 'item': {
      const [catKey, name] = arg.split('|');
      const price = MENU[catKey].items.find((i) => i[0] === name)[1];
      if (catKey === 'cake') return qtyStep(name, price, 'normal');
      return reply(
        '«' + name + '» با چه شیری؟ (شیر گیاهی ' + money(PLANT_MILK) + ' اضافه‌ست)',
        [
          [
            { label: 'شیر معمولی', act: 'milk', arg: arg + '|normal', me: 'شیر معمولی' },
            { label: 'شیر گیاهی 🌱', act: 'milk', arg: arg + '|plant', me: 'شیر گیاهی' },
          ],
          [{ label: 'برگشت', act: 'cat', arg: catKey, ghost: true }],
        ],
      );
    }

    case 'milk': {
      const [catKey, name, milkKey] = arg.split('|');
      const price = MENU[catKey].items.find((i) => i[0] === name)[1];
      return qtyStep(name, price, milkKey);
    }

    case 'qty': {
      const [name, price, qty, milkKey] = arg.split('|');
      const label = name + (milkKey === 'plant' ? ' با شیر گیاهی' : '');
      addToCart(label, Number(price), Number(qty));
      return reply(
        '✅ ' + fa(qty) + ' × «' + label + '» به سبد اضافه شد.\nجمع سبد: ' + money(total()),
        [
          [
            { label: 'دیدن سبد', act: 'cart', me: 'دیدن سبد' },
            { label: 'ادامه سفارش', act: 'menu', me: 'ادامه سفارش' },
          ],
        ],
      );
    }

    case 'cart': {
      if (!cart.length) {
        return reply('سبدت خالیه. از منو یکی انتخاب کن.', [
          [{ label: 'دیدن منو', act: 'menu', me: 'منو' }],
        ]);
      }
      const lines = cart
        .map((i) => '• ' + i.name + ' × ' + fa(i.qty) + ' — ' + money(i.price * i.qty))
        .join('\n');
      return reply(
        'سبد سفارش:\n' +
          lines +
          '\n\nجمع کل: ' +
          money(total()) +
          '\nاین سبد هنوز ثبت نشده؛ با «ثبت سفارش» نهاییش کن.',
        [
          [
            { label: 'ثبت سفارش', act: 'confirm', me: 'ثبت سفارش' },
            { label: 'خالی کردن سبد', act: 'clear', ghost: true },
          ],
          [{ label: 'ادامه انتخاب', act: 'menu', ghost: true }],
        ],
      );
    }

    case 'clear':
      cart.length = 0;
      return reply('سبد خالی شد. از منو دوباره انتخاب کن.', [
        [{ label: 'دیدن منو', act: 'menu', me: 'منو' }],
      ]);

    case 'confirm': {
      if (!cart.length) {
        return reply('سبدت خالیه؛ اول یه چیزی انتخاب کن.', [
          [{ label: 'دیدن منو', act: 'menu', me: 'منو' }],
        ]);
      }
      const code = 'CB-' + String(1000 + orders.length * 37 + Math.floor(Math.random() * 400));
      const order = {
        code,
        lines: cart.map((i) => i.name + ' × ' + fa(i.qty)).join(' + '),
        count: cart.reduce((s, i) => s + i.qty, 0),
        sum: total(),
        at: clock(),
      };
      orders.unshift(order);
      const summary = order.lines + '\nجمع: ' + money(order.sum) + '\nپرداخت: در محل';
      cart.length = 0;
      return reply(
        'سفارش ثبت شد ✅\nکد سفارش: <bdi dir="ltr">' +
          code +
          '</bdi>\n' +
          summary +
          '\n\nآماده‌سازی حدود ۲۰ دقیقه.' +
          '<span class="fine">این سفارش داخل همین دمو ذخیره شده و در «سفارش‌های من» می‌بینی‌اش. در نسخه واقعی، همین سفارش به تلگرام کافه و پنل سفارش‌ها می‌رسد.</span>',
        [
          [
            { label: 'سفارش‌های من', act: 'orders', me: 'سفارش‌های من' },
            { label: 'دیدن منو', act: 'menu', ghost: true },
          ],
        ],
        620,
      );
    }

    case 'orders': {
      if (!orders.length) {
        return reply('هنوز سفارشی ثبت نکردی. یه سبد بساز و «ثبت سفارش» رو بزن.', [
          [{ label: 'دیدن منو', act: 'menu', me: 'منو' }],
        ]);
      }
      const body = orders
        .map(
          (o) =>
            '• <bdi dir="ltr">' +
            o.code +
            '</bdi> — ' +
            o.lines +
            '\n  ' +
            money(o.sum) +
            ' · ' +
            fa(o.count) +
            ' قلم · ' +
            o.at,
        )
        .join('\n\n');
      return reply('سفارش‌های من:\n\n' + body, [
        [{ label: 'سفارش جدید', act: 'menu', me: 'سفارش جدید' }],
      ]);
    }

    case 'info':
      return reply(
        '📍 کافه‌بار، خیابان ولیعصر، پلاک ۱۲\n🕘 هر روز ۹ تا ۲۳\n🛵 ارسال تا شعاع ۵ کیلومتر — ۳۵٬۰۰۰ تومان\n🪑 داخل کافه ۱۲ میز داریم',
        [
          [
            { label: 'دیدن منو', act: 'menu', me: 'منو' },
            { label: 'سؤال دارم', act: 'help', me: 'سؤال دارم' },
          ],
        ],
      );

    case 'help':
      return reply('سؤالت درباره چیه؟', [
        [
          { label: 'پرداخت', act: 'faq', arg: 'pay', me: 'پرداخت' },
          { label: 'ارسال', act: 'faq', arg: 'ship', me: 'ارسال' },
        ],
        [
          { label: 'شیر گیاهی', act: 'faq', arg: 'milk', me: 'شیر گیاهی' },
          { label: 'حرف زدن با آدم', act: 'human', me: 'حرف زدن با آدم' },
        ],
        [{ label: 'برگشت', act: 'start', ghost: true }],
      ]);

    case 'faq': {
      const faq = {
        pay: 'آنلاین با کارت یا در محل با کارت‌خوان. لینک پرداخت هم می‌تونم بفرستم.',
        ship: 'تا شعاع ۵ کیلومتر، حدود ۳۰ دقیقه. هزینه ارسال ۳۵٬۰۰۰ تومان و بالای ۵۰۰ هزار تومان رایگانه.',
        milk: 'بله 🌱 شیر بادام و شیر جو داریم. موقع انتخاب نوشیدنی، دکمه «شیر گیاهی» رو بزن؛ ' + money(PLANT_MILK) + ' به هر لیوان اضافه می‌شه.',
      };
      return reply(faq[arg], [
        [
          { label: 'سؤال دیگه', act: 'help', me: 'سؤال دیگه' },
          { label: 'دیدن منو', act: 'menu', me: 'منو' },
        ],
      ]);
    }

    case 'human':
      return reply(
        'این دمو اپراتور زنده نداره 🙂<br />در نسخه واقعی، همین دکمه چت رو به تلگرام صاحب کافه وصل می‌کنه و براش اعلان می‌فرسته. اگر سؤالت رو همین‌جا بنویسی، خودم جواب می‌دم.' +
          '<span class="fine">اگر اپراتور آنلاین نباشه، ربات هم الکی نمی‌گه «وصلت کردم»؛ این رو عمداً این‌طوری ساختم.</span>',
        [
          [
            { label: 'سؤال دارم', act: 'help', me: 'سؤال دارم' },
            { label: 'دیدن منو', act: 'menu', me: 'منو' },
          ],
        ],
      );

    case 'start':
      return reply('از کجا شروع کنیم؟', [
        [
          { label: 'دیدن منو', act: 'menu', me: 'منو' },
          { label: 'سفارش‌های من', act: 'orders', me: 'سفارش‌های من' },
        ],
        [{ label: 'سؤال دارم', act: 'help', me: 'سؤال دارم' }],
      ]);

    default:
      return reply('این را نفهمیدم 🤔 از دکمه‌ها استفاده کن یا بنویس «منو».');
  }
}

// دکمه‌های پیام اول
document.querySelectorAll('#start-keys button').forEach((btn) => {
  btn.addEventListener('click', () => {
    bubble(btn.textContent, 'me');
    document.getElementById('start-keys').remove();
    act(btn.dataset.act);
  });
});

document.getElementById('composer').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text || busy) return;
  bubble(text, 'me');
  input.value = '';

  const t = text.replace(/[؟?!.]/g, '');
  if (/^(سلام|درود|hi|hello)$/i.test(t)) {
    return reply('سلام 👋 خوش اومدی. چی میل داری؟', [
      [{ label: 'دیدن منو', act: 'menu', me: 'منو' }],
      [{ label: 'سفارش‌های من', act: 'orders', me: 'سفارش‌های من' }],
    ]);
  }
  if (/(منو|menu|لیست)/.test(t)) return act('menu');
  if (/(سبد|کارت|سفارشهام|سفارش‌هام)/.test(t)) return act('cart');
  if (/(ساعت|آدرس|کجا|ارسال)/.test(t)) return act('info');
  if (/(اپراتور|آدم|پشتیبان)/.test(t)) return act('human');
  if (/^[۰-۹0-9]+$/.test(t)) {
    return reply('برای انتخاب تعداد، از دکمه‌های زیر پیام قبلی استفاده کن 🙂');
  }
  return reply(
    'این پیام رو نفهمیدم. من فعلاً منو، سفارش و سؤال‌های پرتکرار رو می‌فهمم؛ از دکمه‌ها استفاده کن:',
    [[{ label: 'دیدن منو', act: 'menu', me: 'منو' }]],
  );
});

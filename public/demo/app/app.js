const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

const POOL = [
  { name: 'کراس‌فیت', time: '۱۷:۳۰', coach: 'مرادی', cap: 12, left: 4 },
  { name: 'یوگا', time: '۱۹:۰۰', coach: 'کاظمی', cap: 10, left: 2 },
  { name: 'بدنسازی تخصصی', time: '۲۰:۳۰', coach: 'رستمی', cap: 8, left: 0 },
  { name: 'پیلاتس', time: '۱۸:۱۵', coach: 'سلطانی', cap: 9, left: 5 },
  { name: 'TRX', time: '۲۱:۰۰', coach: 'مرادی', cap: 8, left: 3 },
];

const today = new Date();
const days = [];
for (let i = 0; i < 5; i++) {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
  days.push({
    date: d,
    num: new Intl.DateTimeFormat('fa-IR', { day: 'numeric' }).format(d),
    weekday: new Intl.DateTimeFormat('fa-IR', { weekday: 'long' }).format(d),
    /** کلاس‌های هر روز کمی فرق دارند، ولی برای هر روز ثابت‌اند */
    classes: [0, 1, 2].map((k) => {
      const t = POOL[(d.getDate() + k * 2) % POOL.length];
      return { id: d.toDateString() + '-' + t.name, ...t, wait: 0 };
    }),
  });
}

let dayIndex = 0;
const mine = new Set();

const weekEl = document.getElementById('week');
const classesEl = document.getElementById('classes');
const labelEl = document.getElementById('section-label');
const myEl = document.getElementById('my');
const flashEl = document.getElementById('flash');
let flashTimer;

document.getElementById('clock').textContent = new Intl.DateTimeFormat('fa-IR', {
  hour: '2-digit',
  minute: '2-digit',
}).format(new Date());

function flash(text) {
  flashEl.textContent = text;
  flashEl.hidden = false;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => (flashEl.hidden = true), 2600);
}

function renderWeek() {
  weekEl.innerHTML = '';
  days.forEach((d, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'day' + (i === dayIndex ? ' on' : '');
    btn.innerHTML = '<b>' + d.num + '</b>' + d.weekday;
    btn.addEventListener('click', () => {
      dayIndex = i;
      renderWeek();
      renderClasses();
    });
    weekEl.appendChild(btn);
  });
}

function renderClasses() {
  const day = days[dayIndex];
  const free = day.classes.filter((c) => c.left > 0).length;
  labelEl.textContent =
    'کلاس‌های ' + day.weekday + ' — ' + (free ? fa(free) + ' کلاس ظرفیت دارد' : 'همه پر شده‌اند');

  classesEl.innerHTML = '';
  day.classes.forEach((c) => {
    const art = document.createElement('article');
    art.className = 'klass';
    const booked = mine.has(c.id);
    const info = booked
      ? c.time + ' · مربی ' + c.coach + ' · رزرو شما'
      : c.left > 0
        ? c.time + ' · مربی ' + c.coach + ' · ' + fa(c.left) + ' جا مانده'
        : c.time + ' · مربی ' + c.coach + ' · ظرفیت کامل';

    const btn = document.createElement('button');
    btn.type = 'button';
    if (booked) {
      btn.className = 'done';
      btn.textContent = 'لغو رزرو';
      btn.addEventListener('click', () => {
        mine.delete(c.id);
        c.left += 1;
        renderClasses();
        flash('رزرو «' + c.name + '» لغو شد و جا آزاد شد.');
      });
    } else if (c.left > 0) {
      btn.textContent = 'رزرو';
      btn.addEventListener('click', () => {
        mine.add(c.id);
        c.left -= 1;
        renderClasses();
        flash('«' + c.name + '» رزرو شد — ۲ ساعت قبل یادآوری می‌آید.');
      });
    } else {
      btn.className = 'full';
      btn.textContent = c.wait ? 'در انتظار' : 'لیست انتظار';
      btn.addEventListener('click', () => {
        if (c.wait) return;
        c.wait = 1;
        renderClasses();
        flash('به لیست انتظار «' + c.name + '» اضافه شدی. اگر کسی لغو کند خبر می‌دهیم.');
      });
    }

    art.innerHTML =
      '<div><h3>' + c.name + '</h3><p>' + info + '</p></div>';
    art.appendChild(btn);
    classesEl.appendChild(art);
  });

  const list = days[dayIndex].classes.filter((c) => mine.has(c.id));
  if (list.length) {
    myEl.hidden = false;
    myEl.innerHTML =
      '<b>رزروهای ' + days[dayIndex].weekday + '</b>' +
      list.map((c) => '<span>' + c.name + ' — ' + c.time + '</span>').join('');
  } else {
    myEl.hidden = true;
    myEl.innerHTML = '';
  }
}

document.getElementById('tabbar').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn || btn.classList.contains('on')) return;
  flash('تب «' + btn.textContent + '» در این دمو ساخته نشده؛ نسخه کامل آن را دارد.');
});

renderWeek();
renderClasses();

const TIMES = ['۱۰:۳۰', '۱۲:۰۰', '۱۴:۰۰', '۱۶:۳۰', '۱۸:۰۰'];
const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

// پنج شنبه کلینیک تعطیل است
const days = [];
const today = new Date();
for (let i = 0; days.length < 5; i++) {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
  if (d.getDay() === 5) continue; // جمعه
  days.push({
    date: d,
    weekday: new Intl.DateTimeFormat('fa-IR', { weekday: 'long' }).format(d),
    label: new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long' }).format(d),
  });
}

// چند ساعت از قبل پر شده‌اند (ثابت، تا هر بار یک‌جور نباشد)
const taken = new Set(['1|۱۲:۰۰', '1|۱۸:۰۰', '3|۱۰:۳۰', '4|۱۶:۳۰', '4|۱۸:۰۰']);

let dayIndex = 0;
let time = TIMES[0];
let service = 'مشاوره پوست';
let booking = null;

const daysEl = document.getElementById('days');
const timesEl = document.getElementById('times');
const resultEl = document.getElementById('result');
const doneEl = document.getElementById('done');
const confirmBtn = document.getElementById('confirm');

function isTaken(di, t) {
  return taken.has(di + '|' + t) || (booking && booking.dayIndex === di && booking.time === t);
}

function renderDays() {
  daysEl.innerHTML = '';
  days.forEach((d, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip' + (i === dayIndex ? ' on' : '');
    btn.innerHTML = d.weekday + '<small>' + d.label + '</small>';
    btn.addEventListener('click', () => {
      dayIndex = i;
      if (isTaken(dayIndex, time)) {
        time = TIMES.find((t) => !isTaken(dayIndex, t)) || '';
      }
      resultEl.textContent = '';
      renderDays();
      renderTimes();
    });
    daysEl.appendChild(btn);
  });
}

function renderTimes() {
  timesEl.innerHTML = '';
  TIMES.forEach((t) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const busy = isTaken(dayIndex, t);
    btn.className = 'chip' + (t === time && !busy ? ' on' : '');
    btn.textContent = t + (busy ? ' — پر' : '');
    btn.disabled = busy;
    btn.addEventListener('click', () => {
      time = t;
      resultEl.textContent = '';
      renderTimes();
    });
    timesEl.appendChild(btn);
  });
}

document.querySelectorAll('#services-list .chip').forEach((chip) =>
  chip.addEventListener('click', () => {
    document.querySelectorAll('#services-list .chip').forEach((c) => c.classList.remove('on'));
    chip.classList.add('on');
    service = chip.dataset.name;
    resultEl.textContent = '';
  }),
);

function renderBooking() {
  confirmBtn.disabled = Boolean(booking);
  confirmBtn.textContent = booking ? 'نوبت این هفته ثبت شده' : 'تأیید نوبت';
  renderDays();
  renderTimes();
}

confirmBtn.addEventListener('click', () => {
  if (booking) return;
  if (!time) {
    resultEl.textContent = 'برای این روز ساعت خالی نمانده؛ روز دیگری را انتخاب کن.';
    return;
  }
  const d = days[dayIndex];
  booking = {
    service,
    time,
    dayIndex,
    dayLabel: d.weekday + ' ' + d.label,
    code: fa(String(1000 + Math.floor(Math.random() * 8000))),
  };
  resultEl.textContent = '';
  renderBooking();
  doneEl.innerHTML =
    '<div class="done-card">' +
    '<p class="head">نوبت شما ثبت شد ✅</p>' +
    '<p><b>کد نوبت:</b> <span class="code">' + booking.code + '</span></p>' +
    '<p>' + booking.service + ' · ' + booking.dayLabel + ' · ساعت ' + booking.time +
    '<br />دکتر سارا رضایی — کلینیک رز، سعادت‌آباد</p>' +
    '<p class="fine">یک ساعت قبل پیامک یادآوری می‌آید. این نوبت فقط داخل همین دمو ذخیره شده؛ در نسخه واقعی به تقویم کلینیک می‌رود و بقیه ساعت‌ها را برای بقیه پر می‌کند.</p>' +
    '<button type="button" id="cancel">لغو نوبت</button>' +
    '</div>';
  document.getElementById('cancel').addEventListener('click', () => {
    booking = null;
    doneEl.innerHTML = '';
    resultEl.textContent = 'نوبت لغو شد؛ ساعت آزاد شد و می‌توانی دوباره انتخاب کنی.';
    renderBooking();
  });
});

renderBooking();

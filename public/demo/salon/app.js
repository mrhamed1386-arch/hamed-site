const SERVICES = [
        { name: 'کوتاهی مو', price: 350000, time: '۴۵ دقیقه' },
        { name: 'رنگ و لایت', price: 1200000, time: '۲ ساعت' },
        { name: 'اکستنشن مژه', price: 850000, time: '۹۰ دقیقه' },
      ];
      const SLOTS = ['۱۰:۰۰', '۱۱:۳۰', '۱۳:۰۰', '۱۵:۰۰', '۱۶:۳۰', '۱۸:۰۰'];
      const TAKEN = new Set(['۱۱:۳۰', '۱۶:۳۰']);
      const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
      const money = (n) => fa(n.toLocaleString('en-US')) + ' تومان';

      let service = SERVICES[0];
      let slot = '';

      const listEl = document.getElementById('service-list');
      const slotsEl = document.getElementById('slots');
      const sumEl = document.getElementById('sum');
      const resultEl = document.getElementById('result');

      function renderServices() {
        listEl.innerHTML = '';
        SERVICES.forEach((s) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'pick' + (s.name === service.name ? ' on' : '');
          b.innerHTML =
            '<span>' + s.name + '<br><small>' + s.time + '</small></span><b>' + money(s.price) + '</b>';
          b.onclick = () => {
            service = s;
            renderServices();
            renderSum();
          };
          listEl.append(b);
        });
      }

      function renderSlots() {
        slotsEl.innerHTML = '';
        SLOTS.forEach((t) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = t;
          b.disabled = TAKEN.has(t);
          b.className = t === slot ? 'on' : '';
          b.onclick = () => {
            slot = t;
            renderSlots();
          };
          slotsEl.append(b);
        });
      }

      function renderSum() {
        sumEl.textContent = money(service.price);
      }

      document.getElementById('confirm').onclick = () => {
        if (!slot) {
          resultEl.textContent = 'اول یک ساعت خالی را انتخاب کن.';
          return;
        }
        resultEl.textContent =
          'نوبتت ثبت شد:\n' + service.name + ' · ساعت ' + slot + '\nمبلغ تقریبی: ' + money(service.price);
      };

      renderServices();
      renderSlots();
      renderSum();

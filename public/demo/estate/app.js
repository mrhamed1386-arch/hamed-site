const HOMES = [
        { title: 'آپارتمان ۸۵ متری', district: 'ونک', deal: 'خرید', rooms: 2, area: 85, price: 7200, emoji: '🏢' },
        { title: 'آپارتمان ۶۰ متری', district: 'نارمک', deal: 'اجاره', rooms: 1, area: 60, price: 450, deposit: 300, emoji: '🏬' },
        { title: 'آپارتمان ۱۱۰ متری', district: 'پونک', deal: 'خرید', rooms: 3, area: 110, price: 9500, emoji: '🏙️' },
        { title: 'واحد ۷۵ متری', district: 'نارمک', deal: 'خرید', rooms: 2, area: 75, price: 6100, emoji: '🏠' },
        { title: 'آپارتمان ۹۵ متری', district: 'ونک', deal: 'اجاره', rooms: 2, area: 95, price: 850, deposit: 600, emoji: '🏢' },
        { title: 'واحد ۱۳۰ متری', district: 'پونک', deal: 'خرید', rooms: 3, area: 130, price: 11200, emoji: '🏡' },
      ];
      const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
      const money = (n) => fa(n.toLocaleString('en-US'));
      const gridEl = document.getElementById('grid');
      const countEl = document.getElementById('count');
      const form = document.getElementById('filters');

      function card(h) {
        const el = document.createElement('article');
        el.className = 'home';
        const thumb = document.createElement('div');
        thumb.className = 'thumb';
        thumb.textContent = h.emoji;
        const body = document.createElement('div');
        body.className = 'body';
        const title = document.createElement('h3');
        title.textContent = h.title;
        const where = document.createElement('p');
        where.className = 'where';
        where.textContent = h.district + ' · ' + h.deal;
        const specs = document.createElement('div');
        specs.className = 'specs';
        specs.innerHTML =
          '<span>' + fa(h.area) + ' متر</span><span>' + fa(h.rooms) + ' اتاق</span>';
        const price = document.createElement('p');
        price.className = 'price';
        price.innerHTML =
          money(h.price) + ' میلیون تومان' +
          (h.deposit ? '<small>ودیعه: ' + money(h.deposit) + ' میلیون</small>' : '<small>قیمت کل</small>');
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 'more';
        more.textContent = 'درخواست بازدید';
        more.onclick = () => {
          const old = el.querySelector('.card-note');
          if (old) old.remove();
          const note = document.createElement('p');
          note.className = 'card-note';
          note.textContent =
            'درخواست بازدید برای «' + h.title + '» ثبت شد.\nکارشناس برای هماهنگی ساعت تماس می‌گیرد.';
          body.append(note);
          more.disabled = true;
          more.textContent = 'ثبت شد';
        };
        body.append(title, where, specs, price, more);
        el.append(thumb, body);
        return el;
      }

      function render() {
        const deal = document.getElementById('deal').value;
        const district = document.getElementById('district').value;
        const rooms = document.getElementById('rooms').value;
        const max = Number(document.getElementById('max').value || 0);
        const list = HOMES.filter(
          (h) =>
            (deal === 'all' || h.deal === deal) &&
            (district === 'all' || h.district === district) &&
            (rooms === 'all' || (rooms === '3' ? h.rooms >= 3 : h.rooms === Number(rooms))) &&
            (!max || h.price <= max),
        );
        gridEl.innerHTML = '';
        countEl.textContent = fa(list.length) + ' آگهی پیدا شد.';
        if (list.length === 0) {
          const empty = document.createElement('p');
          empty.className = 'empty';
          empty.textContent = 'با این فیلتر چیزی پیدا نشد. یکی از شرط‌ها را ساده‌تر کن.';
          gridEl.append(empty);
          return;
        }
        list.forEach((h) => gridEl.append(card(h)));
      }

      form.onsubmit = (e) => {
        e.preventDefault();
        render();
      };
      render();

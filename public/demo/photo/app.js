const SHOTS = [
        { label: 'پرتره', color: 'linear-gradient(140deg,#f2a38a,#8f4a3a)' },
        { label: 'نامزدی', color: 'linear-gradient(140deg,#e8c07d,#8a6234)' },
        { label: 'عروسی', color: 'linear-gradient(140deg,#dcc4b0,#6b4a3d)' },
        { label: 'خانوادگی', color: 'linear-gradient(140deg,#b7c9a8,#4a5c40)' },
      ];
      const PACKAGES = [
        { name: 'پرتره', price: 2500000, items: ['۱ ساعت عکاسی', '۱۵ عکس ویرایش‌شده', 'تحویل ۵ روزه'] },
        { name: 'نامزدی', price: 4800000, items: ['۳ ساعت عکاسی', '۴۰ عکس ویرایش‌شده', 'آلبوم دیجیتال'] },
        { name: 'عروسی', price: 9500000, items: ['تمام روز', '۹۰ عکس ویرایش‌شده', 'آلبوم چاپی'] },
      ];
      const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
      const money = (n) => fa(Math.round(n).toLocaleString('en-US')) + ' تومان';

      let picked = PACKAGES[0];
      const galleryEl = document.getElementById('gallery');
      const packagesEl = document.getElementById('packages');
      const resultEl = document.getElementById('result');

      function renderGallery() {
        galleryEl.innerHTML = '';
        SHOTS.forEach((s) => {
          const d = document.createElement('div');
          d.className = 'ph';
          d.style.background = s.color;
          d.textContent = s.label;
          galleryEl.append(d);
        });
      }

      function renderPackages() {
        packagesEl.innerHTML = '';
        PACKAGES.forEach((p) => {
          const el = document.createElement('article');
          el.className = 'pack' + (p.name === picked.name ? ' on' : '');
          el.innerHTML =
            '<h3>' + p.name + '</h3><ul>' +
            p.items.map((i) => '<li>' + i + '</li>').join('') +
            '</ul><p class="price">' + money(p.price) + '</p>';
          el.onclick = () => {
            picked = p;
            renderPackages();
            renderTotal();
          };
          packagesEl.append(el);
        });
      }

      function renderTotal() {
        const place = Number(document.getElementById('place').value);
        document.getElementById('pkg-name').textContent = picked.name;
        document.getElementById('total').textContent = money(picked.price + place);
        document.getElementById('detail').textContent =
          'شامل ' + picked.items.length + ' مورد · ' + (place ? 'محل دلخواه' : 'استودیو');
      }

      document.getElementById('place').onchange = renderTotal;

      document.getElementById('send').onclick = () => {
        const date = document.getElementById('date').value;
        if (!date) {
          resultEl.textContent = 'اول تاریخ را انتخاب کن.';
          return;
        }
        const people = document.getElementById('people').value;
        resultEl.textContent =
          'درخواستت ثبت شد.\nپکیج ' + picked.name + ' · ' + fa(people) + ' نفر\nبرای تأیید تاریخ تماس می‌گیریم.';
      };

      renderGallery();
      renderPackages();
      renderTotal();

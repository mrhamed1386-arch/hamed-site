const MENU = [
        { cat: 'قهوه', name: 'اسپرسو دوبل', desc: 'دانهٔ عربیکا، رست تیره', price: 85000 },
        { cat: 'قهوه', name: 'لاته', desc: 'شیر تازه، بدون شکر', price: 120000 },
        { cat: 'قهوه', name: 'آیس آمریکانو', desc: 'یخ و لیمو', price: 110000 },
        { cat: 'صبحانه', name: 'املت قارچ', desc: 'دو تخم‌مرغ، نان سنگک', price: 165000 },
        { cat: 'صبحانه', name: 'پنکیک عسل', desc: 'سه لایه، کره و عسل', price: 145000 },
        { cat: 'شیرینی', name: 'چیزکیک نیویورکی', desc: 'با سس تمشک', price: 135000 },
        { cat: 'شیرینی', name: 'کوکی شکلاتی', desc: 'تازه از فر', price: 65000 },
        { cat: 'نوشیدنی سرد', name: 'لیموناد نعنا', desc: 'خنک و ترش', price: 95000 },
        { cat: 'نوشیدنی سرد', name: 'آیس تی هلو', desc: 'بدون شکر افزوده', price: 90000 },
      ];
      const CATS = ['همه', ...new Set(MENU.map((m) => m.cat))];
      const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
      const money = (n) => fa(n.toLocaleString('en-US')) + ' تومان';

      const cart = new Map();
      let cat = 'همه';

      const catsEl = document.getElementById('cats');
      const listEl = document.getElementById('menu-list');
      const linesEl = document.getElementById('lines');
      const totalEl = document.getElementById('total');
      const countEl = document.getElementById('count');
      const sendEl = document.getElementById('send');
      const doneEl = document.getElementById('done');

      function renderCats() {
        catsEl.innerHTML = '';
        CATS.forEach((c) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = c;
          b.className = c === cat ? 'on' : '';
          b.onclick = () => {
            cat = c;
            renderCats();
            renderMenu();
          };
          catsEl.append(b);
        });
      }

      function renderMenu() {
        listEl.innerHTML = '';
        MENU.filter((m) => cat === 'همه' || m.cat === cat).forEach((m) => {
          const row = document.createElement('article');
          row.className = 'item';
          const info = document.createElement('div');
          const h = document.createElement('h3');
          h.textContent = m.name;
          const p = document.createElement('p');
          p.textContent = m.desc;
          info.append(h, p);
          const side = document.createElement('div');
          side.style.display = 'flex';
          side.style.alignItems = 'center';
          side.style.gap = '10px';
          const price = document.createElement('span');
          price.className = 'price';
          price.textContent = money(m.price);
          const add = document.createElement('button');
          add.type = 'button';
          add.className = 'add';
          add.textContent = '+';
          add.setAttribute('aria-label', 'افزودن ' + m.name);
          add.onclick = () => {
            cart.set(m.name, { ...m, qty: (cart.get(m.name)?.qty ?? 0) + 1 });
            renderCart();
          };
          side.append(price, add);
          row.append(info, side);
          listEl.append(row);
        });
      }

      function total() {
        let sum = 0;
        cart.forEach((v) => (sum += v.price * v.qty));
        return sum;
      }

      function renderCart() {
        linesEl.innerHTML = '';
        if (cart.size === 0) {
          countEl.textContent = 'هنوز چیزی اضافه نکردی.';
        } else {
          let n = 0;
          cart.forEach((v) => (n += v.qty));
          countEl.textContent = fa(n) + ' قلم در سبد';
        }
        cart.forEach((v, key) => {
          const row = document.createElement('div');
          row.className = 'line';
          const name = document.createElement('span');
          name.textContent = v.name;
          const qty = document.createElement('span');
          qty.className = 'qty';
          const minus = document.createElement('button');
          minus.type = 'button';
          minus.textContent = '−';
          minus.onclick = () => {
            if (v.qty <= 1) cart.delete(key);
            else cart.set(key, { ...v, qty: v.qty - 1 });
            renderCart();
          };
          const num = document.createElement('span');
          num.textContent = fa(v.qty);
          const plus = document.createElement('button');
          plus.type = 'button';
          plus.textContent = '+';
          plus.onclick = () => {
            cart.set(key, { ...v, qty: v.qty + 1 });
            renderCart();
          };
          qty.append(plus, num, minus);
          row.append(name, qty);
          linesEl.append(row);
        });
        totalEl.textContent = money(total());
        sendEl.disabled = cart.size === 0;
      }

      sendEl.onclick = () => {
        const rows = [];
        cart.forEach((v) => rows.push('• ' + v.name + ' × ' + fa(v.qty)));
        doneEl.className = 'done';
        doneEl.textContent =
          'سفارشت ثبت شد:\n' + rows.join('\n') + '\nجمع: ' + money(total()) + '\nزمان آماده شدن: ۱۵ دقیقه';
        cart.clear();
        renderCart();
      };

      renderCats();
      renderMenu();
      renderCart();

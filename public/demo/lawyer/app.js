const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
      const money = (n) => fa(Math.round(n).toLocaleString('en-US')) + ' تومان';
      const kindEl = document.getElementById('kind');
      const amountEl = document.getElementById('amount');
      const priceEl = document.getElementById('price');
      const answerEl = document.getElementById('answer');

      function update() {
        const rate = Number(kindEl.value);
        const base = Number(amountEl.value || 0) * 1000000 * rate;
        const fixed = 2500000;
        priceEl.textContent = money(Math.max(fixed, base));
      }

      kindEl.onchange = update;
      amountEl.oninput = update;

      document.getElementById('ask').onclick = () => {
        answerEl.textContent =
          'درخواستت ثبت شد.\nتا یک روز کاری برای هماهنگی جلسه تماس می‌گیریم.';
      };

      update();

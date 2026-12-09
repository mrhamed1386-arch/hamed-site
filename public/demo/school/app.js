const QUESTIONS = [
        {
          q: 'وقتی یک متن انگلیسی می‌بینی، چه می‌کنی؟',
          a: [
            { text: 'هیچ کلمه‌ای نمی‌فهمم', score: 0 },
            { text: 'کلمه‌ها را می‌شناسم ولی جمله را نه', score: 1 },
            { text: 'معنی کلی را می‌فهمم', score: 2 },
          ],
        },
        {
          q: 'می‌توانی دربارهٔ کارت دو جمله بگویی؟',
          a: [
            { text: 'نه، دنبال کلمه می‌مانم', score: 0 },
            { text: 'با مکث و کمک', score: 1 },
            { text: 'راحت حرف می‌زنم', score: 2 },
          ],
        },
        {
          q: 'قبلاً کلاس زبان رفته‌ای؟',
          a: [
            { text: 'هیچ‌وقت', score: 0 },
            { text: 'یکی دو ترم', score: 1 },
            { text: 'چند سال', score: 2 },
          ],
        },
      ];
      const answers = {};
      const quizEl = document.getElementById('quiz');
      const resultEl = document.getElementById('result');

      function render() {
        quizEl.innerHTML = '';
        QUESTIONS.forEach((item, i) => {
          const box = document.createElement('div');
          box.className = 'q';
          const q = document.createElement('p');
          q.textContent = (i + 1) + '. ' + item.q;
          const list = document.createElement('div');
          list.className = 'answers';
          item.a.forEach((opt) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = opt.text;
            b.className = answers[i] === opt.score ? 'on' : '';
            b.onclick = () => {
              answers[i] = opt.score;
              render();
            };
            list.append(b);
          });
          box.append(q, list);
          quizEl.append(box);
        });
      }

      document.getElementById('check').onclick = () => {
        if (Object.keys(answers).length < QUESTIONS.length) {
          resultEl.textContent = 'به هر سه سؤال جواب بده تا سطحت مشخص شود.';
          return;
        }
        const sum = Object.values(answers).reduce((a, b) => a + b, 0);
        const level = sum <= 1 ? 'مقدماتی' : sum <= 3 ? 'متوسط' : 'آیلتس / پیشرفته';
        const course =
          level === 'مقدماتی' ? 'انگلیسی مقدماتی' : level === 'متوسط' ? 'انگلیسی متوسط' : 'آیلتس فشرده';
        resultEl.textContent =
          'سطح تو: ' + level + '\nکلاس پیشنهادی: ' + course + '\nاولین جلسه آزمایشی رایگان است.';
      };

      render();

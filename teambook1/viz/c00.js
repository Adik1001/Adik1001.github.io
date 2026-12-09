// Chapter 0: contest setup. Checklists stay text-only; techniques get a visualization (each ≥ 20 steps).
(function () {
  const I = Ink, { def, nums, range } = V;

  def("stress-testing", {
    kind: "цикл проверки", input: "10", hint: "на каком сиде решения разойдутся (1..12)",
    run(inp, F) {
      const bad = Math.max(1, Math.min(12, nums(inp, [10])[0] | 0)), rnd = I.rng(11);
      const flow = (seed, test, ra, rb, st) => (g) => {
        I.title(g, "Стресс-тест: gen → a и b → сравнение");
        I.box(g, 60, 190, 130, 70, "gen " + seed, { fill: st === "gen" ? "black" : "white", bold: true, size: 15 });
        I.box(g, 330, 100, 130, 70, "a (быстрое)", { fill: st === "run" || st === "a" ? "hatch" : "white", bold: true, size: 14 });
        I.box(g, 330, 280, 130, 70, "b (перебор)", { fill: st === "run" || st === "b" ? "hatch" : "white", bold: true, size: 14 });
        I.box(g, 600, 190, 140, 70, st === "diff" ? "РАЗНЫЕ!" : st === "ok" ? "совпали" : "fc / cmp", { fill: st === "diff" ? "black" : st === "ok" ? "dots" : "white", bold: true, size: 15 });
        I.line(g, 190, 215, 328, 140, { arrow: true, sw: 2 }); I.line(g, 190, 235, 328, 310, { arrow: true, sw: 2 });
        I.line(g, 460, 135, 598, 215, { arrow: true, sw: 2 }); I.line(g, 460, 315, 598, 235, { arrow: true, sw: 2 });
        if (test) I.text(g, 255, 290, "тест: " + test, { size: 13, anchor: "middle", halo: true });
        if (ra !== undefined) { I.text(g, 530, 150, "→ " + ra, { size: 14, bold: true, halo: true }); I.text(g, 530, 300, "→ " + rb, { size: 14, bold: true, halo: true }); }
        I.line(g, 670, 260, 670, 440, { sw: 1.4, dash: true }); I.line(g, 670, 440, 125, 440, { sw: 1.4, dash: true }); I.line(g, 125, 440, 125, 262, { arrow: true, sw: 1.4, dash: true });
        I.text(g, 400, 456, "следующий seed", { size: 12, italic: true, serif: true });
      };
      F("Три программы: генератор gen (печатает случайный тест по сиду), быстрое решение a и медленный, но надёжный перебор b.", flow(1, "", undefined, undefined, ""),
        "Стресс-тест ловит ошибки, которые не видны на примерах: переполнения, крайние случаи, неверные границы. Перебор пишется за 5 минут и почти не ошибается — он служит «эталоном».");
      F("Скрипт в цикле: для seed = 1, 2, 3, … запустить gen, подать тест обеим программам и сравнить выводы (fc в Windows, cmp/diff в Linux).", flow(1, "", undefined, undefined, "run"));
      for (let s = 1; s <= bad; s++) {
        const arr = range(3 + (s % 3)).map(() => Math.floor(rnd() * 9) + 1), right = Math.max(...arr), wrong = s === bad ? right - 1 : right;
        F(`seed = ${s}: gen печатает тест «${arr.join(" ")}».`, flow(s, arr.join(" "), undefined, undefined, "gen"),
          s === 1 ? "Сид делает тест воспроизводимым: тот же seed — тот же тест. Поэтому найденный падающий тест можно получить снова одной командой." : undefined);
        F(`a выдал ${wrong}, b выдал ${right} → ${s === bad ? "<b>расходятся</b> — цикл останавливается, тест сохранён." : "совпали, следующий сид."}`, flow(s, arr.join(" "), wrong, right, s === bad ? "diff" : "ok"));
      }
      F(`Падающий тест воспроизводится командой gen ${bad}. Смотрим его глазами и считаем ответ руками.`, flow(bad, "", undefined, undefined, "diff"),
        "Маленькие тесты (n ≤ 5, числа ≤ 10) находят почти все ошибки и легко разбираются вручную. Большие тесты нужны отдельно — для проверки времени работы.");
      F("Исправляем a и запускаем цикл заново, пока сотни тестов подряд не совпадут.", flow(1, "", undefined, undefined, "ok"));
    },
  });

  def("random-numbers-and-anti-hash", {
    kind: "хеш-таблица", input: "8 16 24 32 40 48 56 64 72", hint: "ключи (подобраны против простого хеша x mod 8)",
    run(inp, F) {
      const K = nums(inp, [8, 16, 24, 32, 40, 48, 56, 64, 72]).slice(0, 12).map((v) => Math.abs(v | 0)), B = 8;
      const splitmix = (x) => { let z = (BigInt(x) + 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn; z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & 0xffffffffffffffffn; z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & 0xffffffffffffffffn; return Number((z ^ (z >> 31n)) % BigInt(B)); };
      const draw = (hf, k, title, cur) => (g) => {
        I.title(g, title);
        const buckets = range(B).map(() => []);
        K.slice(0, k).forEach((x) => buckets[hf(x)].push(x));
        buckets.forEach((b, i) => { I.box(g, 70 + i * 86, 400, 70, 34, "корзина " + i, { size: 11 }); b.forEach((x, j) => I.box(g, 78 + i * 86, 360 - j * 34, 54, 32, x, { fill: x === cur ? "black" : j >= 2 ? "hatch" : "white", size: 13, bold: true })); });
        const mx = Math.max(0, ...buckets.map((b) => b.length));
        I.text(g, I.W / 2, 460, `самая длинная цепочка: ${mx}`, { size: 15, bold: true });
      };
      F(`Хеш-таблица раскладывает ключи по ${B} корзинам; поиск идёт только внутри своей корзины. Хорошо, пока корзины короткие.`, draw((x) => x % B, 0, "Анти-хеш тест против x mod m"),
        "unordered_map в среднем работает за O(1), но только если ключи распределены по корзинам равномерно. Хеш-функция для целых в libstdc++ — тождественная: h(x) = x, корзина = x mod (число корзин). Число корзин известно заранее, поэтому авторы тестов подбирают ключи с одинаковым остатком.");
      K.forEach((x, i) => F(`Простой хеш: ключ ${x} → корзина ${x} mod ${B} = ${x % B}. ${i ? `Цепочка в корзине ${x % B} уже длины ${K.slice(0, i + 1).filter((y) => y % B === x % B).length}.` : ""}`, draw((y) => y % B, i + 1, "Анти-хеш тест против x mod m", x),
        i === 2 ? "Каждая вставка и каждый поиск сначала проходят по всей цепочке своей корзины. Если все ключи попали в одну корзину, i-я операция стоит O(i)." : undefined));
      F(`Все ${K.length} ключей в одной корзине — каждая операция O(n), всего O(n²). На 2·10⁵ ключей это TLE.`, draw((x) => x % B, K.length, "Анти-хеш тест против x mod m"));
      K.forEach((x, i) => F(`splitmix64(${x} + соль) → корзина ${splitmix(x)}.`, draw(splitmix, i + 1, "splitmix64: равномерно", x),
        i === 0 ? "splitmix64 — это несколько умножений на большие нечётные константы и сдвигов с xor. Близкие ключи дают совершенно разные хеши. Соль — случайное число от времени запуска, поэтому подобрать плохие ключи заранее невозможно." : undefined));
      F("splitmix64 со случайной солью раскладывает ключи равномерно — подобрать плохой тест заранее нельзя.", draw(splitmix, K.length, "splitmix64: равномерно"),
        "Так же защищаются полиномиальные хеши строк (случайное основание) и рандомизированные алгоритмы (mt19937 с сидом от времени, не rand()).");
    },
  });

  def("policy-based-data-structures", {
    kind: "дерево с размерами", input: "50 20 70 10 30 60 80 25 65 90 5 | 6 | 62", hint: "ключи | k для find_by_order | x для order_of_key",
    run(inp, F) {
      const [s0, s1, s2] = inp.split("|"); const keys = [...new Set(nums(s0, [50, 20, 70, 10, 30, 60, 80, 25]).map((v) => v | 0))].slice(0, 15);
      const k = Math.max(0, Math.min(keys.length - 1, nums(s1, [6])[0] | 0)), x = nums(s2, [62])[0];
      const ins = (t, v) => (t ? (v < t.v ? { ...t, l: ins(t.l, v) } : { ...t, r: ins(t.r, v) }) : { v, l: null, r: null });
      const sz = (t) => (t ? 1 + sz(t.l) + sz(t.r) : 0);
      const toTree = (t, hl) => ({ label: t.v, sub: "size " + sz(t), fill: hl[t.v], ch: [t.l, t.r].filter(Boolean).map((c) => toTree(c, hl)) });
      let root = null;
      const draw = (hl, note, side) => { const R = root; return (g) => {
        I.title(g, "ordered_set: в каждой вершине — размер поддерева");
        if (R) I.tree(g, toTree(R, hl), { x: 30, y: 70, w: 560, h: 300, r: 19 });
        if (side) V.lines(g, 610, 110, side, { size: 14 });
        note && I.caption(g, note);
      }; };
      F("ordered_set из __gnu_pbds — дерево поиска, где каждая вершина знает размер своего поддерева. Строим его вставками.", draw({}),
        "Обычный std::set умеет искать элемент, но не умеет быстро ответить «какой элемент k-й по величине» и «сколько элементов меньше x». Если в каждой вершине хранить size = 1 + size(левого) + size(правого), обе операции делаются одним спуском за O(log n).");
      keys.forEach((v, i) => {
        const path = []; let t = root; while (t) { path.push(t.v); t = v < t.v ? t.l : t.r; }
        root = ins(root, v);
        F(`Вставка ${v}${path.length ? `: путь ${path.join(" → ")}, у каждой вершины пути size += 1` : " — корень"}.`, draw({ ...Object.fromEntries(path.map((p) => [p, "dots"])), [v]: "black" }),
          i === 1 ? "При вставке новый элемент попадает в поддерево каждой вершины на пути от корня. Поэтому у них (и только у них) размер растёт на 1 — это O(высоты) дополнительной работы." : undefined);
      });
      let t = root, kk = k; const hl = {}; const log = [];
      F(`Запрос find_by_order(${k}): найти элемент, перед которым ровно ${k} меньших (нумерация с 0).`, draw({}),
        "В каждой вершине сравниваем k с размером левого поддерева L: если k < L — ответ слева; если k = L — это сама вершина; иначе пропускаем L + 1 элемент и ищем (k − L − 1)-й справа.");
      while (t) { const ls = sz(t.l); if (kk < ls) { hl[t.v] = "dots"; log.push(`${t.v}: слева ${ls} > ${kk} → влево`); F(`В вершине ${t.v} слева ${ls} элементов > ${kk} — ответ слева, идём влево.`, draw({ ...hl }, null, log.slice())); t = t.l; } else if (kk === ls) { hl[t.v] = "black"; log.push(`${t.v}: слева ровно ${ls} → ответ`); F(`find_by_order(${k}) = <b>${t.v}</b>: слева ровно ${kk} элементов. O(log n).`, draw({ ...hl }, null, log.slice())); break; } else { hl[t.v] = "dots"; kk -= ls + 1; log.push(`${t.v}: k −= ${ls}+1 → ${kk}, вправо`); F(`В ${t.v} слева ${ls} ≤ k: пропускаем их и саму вершину, k = ${kk}, идём вправо.`, draw({ ...hl }, null, log.slice())); t = t.r; } }
      let cnt = 0; t = root; const h2 = {}; const log2 = [];
      F(`Запрос order_of_key(${x}): сколько элементов строго меньше ${x}?`, draw({}));
      while (t) { if (x <= t.v) { h2[t.v] = "dots"; log2.push(`${t.v} ≥ ${x}: влево`); F(`${t.v} ≥ ${x}: эта вершина и всё справа не меньше x — идём влево, счётчик не меняется (${cnt}).`, draw({ ...h2 }, null, log2.slice())); t = t.l; } else { cnt += sz(t.l) + 1; h2[t.v] = "hatch"; log2.push(`${t.v} < ${x}: +${sz(t.l) + 1} = ${cnt}`); F(`${t.v} < ${x}: вся левая часть (${sz(t.l)}) и сама вершина меньше x — прибавляем ${sz(t.l) + 1}, счётчик ${cnt}. Идём вправо.`, draw({ ...h2 }, null, log2.slice())); t = t.r; } }
      F(`order_of_key(${x}) = <b>${cnt}</b>. Штриховка — вершины, которые мы посчитали вместе с их левыми поддеревьями.`, draw(h2, null, log2),
        "Для мультимножества храните пары (значение, уникальный номер) — ordered_set не хранит дубликаты. Константа у pbds-дерева большая (в 2–3 раза медленнее std::set), но обычно этого хватает.");
    },
  });

  def("bitset-tricks", {
    kind: "сдвиги битов", input: "3 5 7 2 9 4 6 11 8 | 24", hint: "веса предметов | максимальная сумма",
    run(inp, F) {
      const [s0, s1] = inp.split("|"); const w = nums(s0, [3, 5, 7]).map((v) => Math.max(1, v | 0)).slice(0, 10), N = Math.max(8, Math.min(24, nums(s1, [24])[0] | 0));
      let b = range(N + 1).map((i) => (i === 0 ? 1 : 0));
      const draw = (rows, note) => (g) => {
        I.title(g, "Суммы подмножеств: b |= b << w");
        rows.forEach(([lab, arr, mk], r) => I.array(g, arr, { x: 140, y: 80 + r * 90, cw: Math.min(28, 600 / (N + 1)), ch: 32, size: 13, label: lab, idx: r === 0, marks: Object.fromEntries(arr.map((v, i) => [i, v ? mk : "white"])) }));
        note && I.caption(g, note);
      };
      F(`Задача: какие суммы от 0 до ${N} можно набрать из предметов ${w.join(", ")} (каждый не больше раза)?`, draw([["b", b, "black"]]),
        "Обычное ДП: can[s] |= can[s − w] для каждого предмета и каждой суммы — O(n·W) операций. bitset хранит 64 значения в одном машинном слове и сдвигает их все разом, поэтому то же ДП стоит O(n·W/64).");
      F("Бит i = 1, если сумму i можно набрать. Изначально только сумма 0 (ничего не берём).", draw([["b", b, "black"]]));
      w.forEach((x, k) => {
        const sh = b.map((_, i) => (i >= x ? b[i - x] : 0)), nb = b.map((v, i) => v | sh[i]);
        F(`Предмет ${x}: сдвигаем всю строку на ${x} влево — каждая набираемая сумма s превращается в s + ${x}.`, draw([["b", b, "black"], ["b << " + x, sh, "hatch"]]),
          k === 0 ? "Сдвиг b << w делает бит s + w равным биту s: «если s набиралась без предмета, то s + w набирается с ним». Биты дальше N просто отбрасываются." : undefined);
        F(`OR со старой строкой: суммы «без предмета ${x}» и «с ним» вместе. Новых сумм: ${nb.filter((v, i) => v && !b[i]).length}.`, draw([["b", b, "black"], ["b << " + x, sh, "hatch"], ["b | …", nb, "black"]]),
          k === 0 ? "Важно, что сдвигаем старую строку целиком: предмет используется не больше раза. В обычном ДП для этого идут по суммам сверху вниз; у bitset это получается само." : undefined);
        b = nb;
      });
      const sums = b.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
      F(`Набираемые суммы: ${sums.join(", ")}. Время O(n·W/64) вместо O(n·W).`, draw([["b", b, "black"]]),
        "Другие применения: транзитивное замыкание (reach[i] |= reach[j] — O(n³/64)), подсчёт треугольников ((adj[u] & adj[v]).count()), LCS на маленьком алфавите. Размер bitset задаётся константой при компиляции.");
    },
  });

  def("pragmas-and-vectorization", {
    kind: "SIMD-полосы", input: "40", hint: "длина массива (кратно 8 удобнее)",
    run(inp, F) {
      const n = Math.max(16, Math.min(40, nums(inp, [32])[0] | 0)), a = range(n).map((i) => (i * 7) % 10), cw = Math.min(40, 660 / n);
      const draw = (done, cur, lanes, acc, note) => (g) => {
        I.title(g, lanes > 1 ? `AVX2: ${lanes} int за одну инструкцию` : "Обычный цикл: по одному элементу");
        const mk = {}; for (let i = 0; i < done; i++) mk[i] = "dots"; cur.forEach((i) => (mk[i] = "black"));
        I.array(g, a, { x: 80, y: 130, cw, ch: 40, marks: mk, label: "a" });
        if (cur.length) I.path(g, `M${80 + cur[0] * cw + 2},200 L${80 + (cur[cur.length - 1] + 1) * cw - 2},200`, { sw: 4 });
        if (acc) I.array(g, acc, { x: 240, y: 300, cw: 44, ch: 40, label: acc.length > 1 ? "полосы" : "сумма", marks: Object.fromEntries(acc.map((_, i) => [i, "hatch"])) });
        note && I.caption(g, note);
      };
      F(`Сумма массива из ${n} чисел. Обычный цикл делает одно сложение за такт.`, draw(0, [], 1),
        "Современный процессор умеет SIMD: одна инструкция AVX2 складывает 8 пар 32-битных чисел сразу (регистр 256 бит). Компилятор сам «векторизует» простой цикл, если ему разрешить: #pragma GCC optimize(\"O3,unroll-loops\") и #pragma GCC target(\"avx2\").");
      let s = 0;
      for (let i = 0; i < 8; i++) { s += a[i]; F(`Скалярно: шаг ${i + 1} — s += a[${i}] = ${a[i]}, s = ${s}.`, draw(i, [i], 1, [s])); }
      const tot = a.reduce((x, y) => x + y, 0);
      F(`…и так ещё ${n - 8} раз: после всех ${n} шагов s = ${tot}. Каждое сложение ждёт результат предыдущего — цепочка зависимостей.`, draw(n, [], 1, [tot]), "Даже без SIMD помогает развернуть цикл на несколько независимых сумм: процессор выполняет независимые сложения параллельно (конвейер).");
      F(`Скалярно понадобится ${n} шагов. Векторизуем: заведём 8 «полос» — 8 частичных сумм в одном регистре.`, draw(0, [], 8, Array(8).fill(0)),
        "Условия векторизации: цикл по непрерывной памяти, без ветвлений внутри (if заменяют на min/max или тернарный оператор), без зависимостей между итерациями, кроме простой редукции (сумма, минимум).");
      const lanes = Array(8).fill(0);
      for (let i = 0; i < n; i += 8) { range(8).forEach((j) => i + j < n && (lanes[j] += a[i + j])); F(`Одна инструкция: полосы += a[${i}..${Math.min(n, i + 8) - 1}] — 8 сложений за раз.`, draw(i, range(i, Math.min(n, i + 8)), 8, lanes.slice()), i === 0 ? "Полоса j копит сумму элементов a[j], a[j + 8], a[j + 16], … Порядок сложения меняется — для целых это не важно, для double ответ может чуть отличаться." : undefined); }
      let L = lanes.slice();
      while (L.length > 1) { const h = L.length / 2; L = range(h).map((j) => L[j] + L[j + h]); F(`Горизонтальное сложение: складываем половины, осталось ${L.length} ${L.length > 1 ? "полосы" : "число"}.`, draw(n, [], 8, L.slice())); }
      F(`Сумма = ${L[0]} за ${Math.ceil(n / 8)} векторных шагов + 3 на сведение, вместо ${n}.`, draw(n, [], 8, L),
        "Прагмы ставятся самыми первыми строками, до #include. Если сервер не поддерживает AVX2, программа упадёт с RE — тогда оставьте только O3. Ускорение до 4–8 раз, но только для «плоских» циклов.");
    },
  });

  def("interactive-problems", {
    kind: "запросы к жюри", input: "737 1000", hint: "загаданное число и верхняя граница",
    run(inp, F) {
      let [x, hi] = nums(inp, [737, 1000]).map((v) => v | 0); hi = Math.max(4, Math.min(1000, hi)); x = Math.max(1, Math.min(hi, x));
      let lo = 1, h = hi, q = 0; const log = [];
      const draw = (lo, h, m, note) => { const L = log.slice(); return (g) => {
        I.title(g, `Угадай число от 1 до ${hi}: ≤ ⌈log₂ ${hi}⌉ = ${Math.ceil(Math.log2(hi))} запросов`);
        const A = I.axes(g, { xr: [1, hi], yr: [0, 1], x: 60, y: 120, w: 700, h: 60, grid: false });
        I.poly(g, A, [[lo, 0], [h, 0], [h, 1], [lo, 1]], { fill: "hatch", sw: 2 });
        if (m) I.pt(g, A, m, 0.5, { r: 9, fill: "black", label: "? " + m, dy: -24 });
        I.box(g, 80, 260, 230, 44, "мы → «? m» + flush", { size: 13 }); I.box(g, 500, 260, 230, 44, "жюри → «<» или «>=»", { size: 13, fill: "light" });
        V.lines(g, 80, 340, L.slice(-5), { size: 14 });
        note && I.caption(g, note);
      }; };
      F(`Жюри загадало число от 1 до ${hi}. Мы задаём вопросы «? m», жюри отвечает «<» или «>=».`, draw(lo, h, null),
        "В интерактивной задаче вход не дан целиком: следующий ввод зависит от нашего вывода. Программа общается с программой-интерактором жюри через стандартные потоки.");
      F("Протокол: печатаем запрос, обязательно сбрасываем буфер (cout << endl или fflush), читаем ответ.", draw(lo, h, null),
        "Без flush запрос останется в буфере нашей программы, жюри его не увидит и будет ждать — обе программы зависнут, получим Idleness Limit Exceeded. endl сбрасывает буфер сам; '\\n' — нет.");
      while (lo < h) {
        const m = (lo + h + 1) >> 1; q++; const ans = x >= m ? ">=" : "<";
        F(`Запрос ${q}: отрезок кандидатов [${lo}, ${h}], спрашиваем середину: печатаем «? ${m}» и flush.`, draw(lo, h, m), q === 1 ? "Спрашиваем середину, чтобы при любом ответе осталась половина кандидатов. Худший случай — ⌈log₂ n⌉ запросов, это оптимально: каждый ответ даёт один бит информации." : undefined);
        log.push(`запрос ${q}: ? ${m} → ${ans}`); if (ans === ">=") lo = m; else h = m - 1;
        F(`Жюри: «${ans}». Остаётся [${lo}, ${h}] — ${h - lo + 1} кандидат(ов).`, draw(lo, h, null));
      }
      F(`Остался один кандидат — печатаем «! ${lo}». Запросов: ${q}.`, draw(lo, h, null),
        "Перед кодом сверьте лимит запросов с ⌈log₂ n⌉. Для отладки напишите свой маленький интерактор и соедините программы через пайп — или просто отвечайте в консоли руками.");
    },
  });
})();

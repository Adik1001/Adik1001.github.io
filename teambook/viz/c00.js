// Chapter 0: contest setup. Templates and checklists stay text-only; techniques get a visualization.
(function () {
  const I = Ink, { def, nums, range } = V;

  def("stress-testing", {
    kind: "цикл проверки", input: "6", hint: "на каком сиде решения разойдутся (1..12)",
    run(inp, F) {
      const bad = Math.max(1, Math.min(12, nums(inp, [6])[0] | 0)), rnd = I.rng(11);
      const flow = (seed, test, ra, rb, st) => (g) => {
        I.title(g, "Стресс-тест: gen → a и b → сравнение");
        I.box(g, 60, 190, 130, 70, "gen " + seed, { fill: st === "gen" ? "black" : "white", bold: true, size: 15 });
        I.box(g, 330, 100, 130, 70, "a (быстрое)", { fill: st === "run" ? "hatch" : "white", bold: true, size: 14 });
        I.box(g, 330, 280, 130, 70, "b (перебор)", { fill: st === "run" ? "hatch" : "white", bold: true, size: 14 });
        I.box(g, 600, 190, 140, 70, st === "diff" ? "РАЗНЫЕ!" : st === "ok" ? "совпали" : "fc / cmp", { fill: st === "diff" ? "black" : st === "ok" ? "dots" : "white", bold: true, size: 15 });
        I.line(g, 190, 215, 328, 140, { arrow: true, sw: 2 }); I.line(g, 190, 235, 328, 310, { arrow: true, sw: 2 });
        I.line(g, 460, 135, 598, 215, { arrow: true, sw: 2 }); I.line(g, 460, 315, 598, 235, { arrow: true, sw: 2 });
        if (test) I.text(g, 255, 290, "тест: " + test, { size: 13, anchor: "middle", halo: true });
        if (ra !== undefined) { I.text(g, 530, 150, "→ " + ra, { size: 14, bold: true, halo: true }); I.text(g, 530, 300, "→ " + rb, { size: 14, bold: true, halo: true }); }
        I.line(g, 670, 260, 670, 440, { sw: 1.4, dash: true }); I.line(g, 670, 440, 125, 440, { sw: 1.4, dash: true }); I.line(g, 125, 440, 125, 262, { arrow: true, sw: 1.4, dash: true });
        I.text(g, 400, 456, "следующий seed", { size: 12, italic: true, serif: true });
      };
      F("Генератор gen печатает случайный тест по сиду; быстрое решение a и перебор b запускаются на нём.", flow(1, "", undefined, undefined, ""));
      for (let s = 1; s <= bad; s++) {
        const arr = range(3 + (s % 3)).map(() => Math.floor(rnd() * 9) + 1), right = Math.max(...arr), wrong = s === bad ? right - 1 : right;
        F(`seed = ${s}: тест «${arr.join(" ")}».`, flow(s, arr.join(" "), undefined, undefined, "gen"));
        F(`a выдал ${wrong}, b выдал ${right} → ${s === bad ? "<b>расходятся</b> — цикл останавливается, тест сохранён." : "совпали, следующий сид."}`, flow(s, arr.join(" "), wrong, right, s === bad ? "diff" : "ok"));
      }
      F(`Падающий тест воспроизводится командой gen ${bad}. Уменьшайте размер теста в генераторе — так проще найти ошибку руками.`, flow(bad, "", undefined, undefined, "diff"));
    },
  });

  def("random-numbers-and-anti-hash", {
    kind: "хеш-таблица", input: "8 16 24 32 40 48 56 64", hint: "ключи (подобраны против простого хеша x mod 8)",
    run(inp, F) {
      const K = nums(inp, [8, 16, 24, 32, 40, 48, 56, 64]).slice(0, 14).map((v) => Math.abs(v | 0)), B = 8;
      const splitmix = (x) => { let z = (BigInt(x) + 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn; z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & 0xffffffffffffffffn; z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & 0xffffffffffffffffn; return Number((z ^ (z >> 31n)) % BigInt(B)); };
      const draw = (hf, k, title) => (g) => {
        I.title(g, title);
        const buckets = range(B).map(() => []);
        K.slice(0, k).forEach((x) => buckets[hf(x)].push(x));
        buckets.forEach((b, i) => { I.box(g, 70 + i * 86, 400, 70, 34, "корзина " + i, { size: 11 }); b.forEach((x, j) => I.box(g, 78 + i * 86, 360 - j * 34, 54, 32, x, { fill: j >= 2 ? "black" : j ? "hatch" : "white", size: 13, bold: true })); });
        const mx = Math.max(...buckets.map((b) => b.length));
        I.text(g, I.W / 2, 460, `самая длинная цепочка: ${mx}`, { size: 15, bold: true });
      };
      for (let k = 1; k <= K.length; k += Math.max(1, Math.floor(K.length / 4))) F(`Простой хеш x mod ${B}: ключ ${K[k - 1]} → корзина ${K[k - 1] % B}. Взломщик подобрал ключи с одним остатком — все в одной цепочке.`, draw((x) => x % B, k, "Анти-хеш тест против x mod m"));
      F(`Все ${K.length} ключей в одной корзине — каждый поиск O(n), итого O(n²) и TLE.`, draw((x) => x % B, K.length, "Анти-хеш тест против x mod m"));
      F("splitmix64 (плюс случайная соль от времени) перемешивает биты — ключи равномерно ложатся по корзинам, и подобрать плохой тест заранее нельзя.", draw(splitmix, K.length, "splitmix64: равномерно"));
    },
  });

  def("policy-based-data-structures", {
    kind: "дерево с размерами", input: "50 20 70 10 30 60 80 25 | 3 | 55", hint: "ключи | k для find_by_order | x для order_of_key",
    run(inp, F) {
      const [s0, s1, s2] = inp.split("|"); const keys = [...new Set(nums(s0, [50, 20, 70, 10, 30, 60, 80, 25]).map((v) => v | 0))].slice(0, 15);
      const k = Math.max(0, Math.min(keys.length - 1, nums(s1, [3])[0] | 0)), x = nums(s2, [55])[0];
      const ins = (t, v) => (t ? (v < t.v ? { ...t, l: ins(t.l, v) } : { ...t, r: ins(t.r, v) }) : { v, l: null, r: null });
      let root = null; keys.forEach((v) => (root = ins(root, v)));
      const sz = (t) => (t ? 1 + sz(t.l) + sz(t.r) : 0);
      const toTree = (t, hl) => ({ label: t.v, sub: "size " + sz(t), fill: hl[t.v], ch: [t.l, t.r].filter(Boolean).map((c) => toTree(c, hl)) });
      const draw = (hl, note, side) => (g) => {
        I.title(g, "ordered_set: в каждой вершине — размер поддерева");
        const t = toTree(root, hl);
        I.tree(g, t, { x: 30, y: 70, w: 560, h: 300, r: 19 });
        if (side) V.lines(g, 610, 110, side, { size: 14 });
        note && I.caption(g, note);
      };
      F("Это сбалансированное дерево поиска (здесь без балансировки для наглядности) с размером поддерева в каждой вершине.", draw({}));
      let t = root, kk = k; const hl = {}; const log = [];
      while (t) { const ls = sz(t.l); if (kk < ls) { hl[t.v] = "dots"; log.push(`${t.v}: слева ${ls} > ${kk} → влево`); F(`find_by_order(${k}): в вершине ${t.v} слева ${ls} элементов > ${kk} — идём влево.`, draw({ ...hl }, null, log.slice())); t = t.l; } else if (kk === ls) { hl[t.v] = "black"; log.push(`${t.v}: слева ровно ${ls} → ответ`); F(`find_by_order(${k}) = <b>${t.v}</b>: слева ровно ${kk} элементов. O(log n).`, draw({ ...hl }, null, log.slice())); break; } else { hl[t.v] = "dots"; kk -= ls + 1; log.push(`${t.v}: k −= ${ls}+1 → ${kk}, вправо`); F(`В ${t.v} слева ${ls} ≤ k: пропускаем их и саму вершину, k = ${kk}, идём вправо.`, draw({ ...hl }, null, log.slice())); t = t.r; } }
      let cnt = 0; t = root; const h2 = {}; const log2 = [];
      while (t) { if (x <= t.v) { h2[t.v] = "dots"; log2.push(`${t.v} ≥ ${x}: влево`); t = t.l; } else { cnt += sz(t.l) + 1; h2[t.v] = "hatch"; log2.push(`${t.v} < ${x}: +${sz(t.l) + 1} = ${cnt}`); t = t.r; } }
      F(`order_of_key(${x}) = <b>${cnt}</b>: спускаемся как при поиске; уходя вправо, прибавляем размер левого поддерева + 1 (штриховка).`, draw(h2, null, log2));
    },
  });

  def("bitset-tricks", {
    kind: "сдвиги битов", input: "3 5 7 | 16", hint: "веса предметов | максимальная сумма",
    run(inp, F) {
      const [s0, s1] = inp.split("|"); const w = nums(s0, [3, 5, 7]).map((v) => Math.max(1, v | 0)).slice(0, 6), N = Math.max(8, Math.min(24, nums(s1, [16])[0] | 0));
      let b = range(N + 1).map((i) => (i === 0 ? 1 : 0));
      const draw = (rows, note) => (g) => {
        I.title(g, "Суммы подмножеств: b |= b << w");
        rows.forEach(([lab, arr, mk], r) => I.array(g, arr, { x: 140, y: 80 + r * 90, cw: Math.min(28, 600 / (N + 1)), ch: 32, size: 13, label: lab, idx: r === 0, marks: Object.fromEntries(arr.map((v, i) => [i, v ? mk : "white"])) }));
        note && I.caption(g, note);
      };
      F("Бит i = 1, если сумму i можно набрать. Изначально только сумма 0.", draw([["b", b, "black"]]));
      for (const x of w) {
        const sh = b.map((_, i) => (i >= x ? b[i - x] : 0)), nb = b.map((v, i) => v | sh[i]);
        F(`Предмет ${x}: сдвигаем всю строку на ${x} одним действием (N/64 машинных слов) и делаем OR.`, draw([["b", b, "black"], ["b << " + x, sh, "hatch"], ["b | …", nb, "black"]]));
        b = nb;
      }
      const sums = b.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
      F(`Набираемые суммы: ${sums.join(", ")}. Время O(n·W/64) вместо O(n·W). Так же: транзитивное замыкание reach[i] |= reach[j].`, draw([["b", b, "black"]]));
    },
  });

  def("pragmas-and-vectorization", {
    kind: "SIMD-полосы", input: "16", hint: "длина массива",
    run(inp, F) {
      const n = Math.max(8, Math.min(32, nums(inp, [16])[0] | 0)), a = range(n).map((i) => (i * 7) % 10), cw = Math.min(40, 640 / n);
      const draw = (done, cur, note, lanes) => (g) => {
        I.title(g, lanes > 1 ? `AVX2: ${lanes} int за одну инструкцию` : "Обычный цикл: по одному элементу");
        const mk = {}; for (let i = 0; i < done; i++) mk[i] = "dots"; cur.forEach((i) => (mk[i] = "black"));
        I.array(g, a, { x: 80, y: 180, cw, ch: 40, marks: mk, label: "a" });
        if (cur.length) I.path(g, `M${80 + cur[0] * cw + 2},250 L${80 + (cur[cur.length - 1] + 1) * cw - 2},250`, { sw: 4 });
        note && I.caption(g, note);
      };
      for (let i = 0; i < Math.min(n, 6); i++) F(`Скалярно: шаг ${i + 1} обрабатывает только a[${i}].`, draw(i, [i], null, 1));
      for (let i = 0; i < n; i += 8) F(`С #pragma GCC target("avx2") цикл без ветвлений по непрерывной памяти обрабатывает 8 чисел сразу: a[${i}..${Math.min(n, i + 8) - 1}].`, draw(i, range(i, Math.min(n, i + 8)), null, 8));
      F(`${n} элементов за ${Math.ceil(n / 8)} шагов вместо ${n}. Прагмы ставятся первыми строками; без поддержки AVX2 на сервере — RE.`, draw(n, [], null, 8));
    },
  });

  def("interactive-problems", {
    kind: "запросы к жюри", input: "37 100", hint: "загаданное число и верхняя граница",
    run(inp, F) {
      let [x, hi] = nums(inp, [37, 100]).map((v) => v | 0); hi = Math.max(4, Math.min(1000, hi)); x = Math.max(1, Math.min(hi, x));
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
      F("Протокол: печатаем запрос, обязательно сбрасываем буфер (cout << endl или fflush), читаем ответ.", draw(lo, h, null));
      while (lo < h) { const m = (lo + h + 1) >> 1; q++; const ans = x >= m ? ">=" : "<"; log.push(`запрос ${q}: ? ${m} → ${ans}`); F(`Запрос ${q}: «? ${m}» → «${ans}». Остаётся [${ans === ">=" ? m : lo}, ${ans === ">=" ? h : m - 1}].`, draw(lo, h, m)); if (ans === ">=") lo = m; else h = m - 1; }
      F(`Ответ «! ${lo}» за ${q} запросов. Перед кодом проверьте лимит запросов; для отладки напишите маленький интерактор.`, draw(lo, h, null));
    },
  });
})();

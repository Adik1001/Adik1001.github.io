// Chapter 4: combinatorics
(function () {
  const I = Ink, { def, nums, range } = V;
  const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
  const Cb = (n, k) => { if (k < 0 || k > n) return 0n; let r = 1n; for (let i = 1n; i <= BigInt(k); i++) r = (r * (BigInt(n - k) + i)) / i; return r; };

  function pascal(g, N, cell, o = {}) {
    const s = o.s || Math.min(30, 420 / (N + 1)), cx = I.W / 2, y0 = o.y || 50;
    for (let n = 0; n <= N; n++) for (let k = 0; k <= n; k++) {
      const x = cx + (k - n / 2) * s * 1.15, y = y0 + n * s;
      const [lab, fill] = cell(n, k);
      I.box(g, x - s * 0.55, y, s * 1.1, s, lab, { fill: fill || "white", size: Math.min(12, s * 0.42), sw: 1 });
    }
  }

  def("binomial-coefficients-modulo-a-prime", {
    kind: "треугольник Паскаля", input: "10 4 | 13", hint: "n k | простое p",
    run(inp, F) {
      const [nk, p0] = inp.split("|"); let [n, k] = nums(nk, [10, 4]); n = Math.max(2, Math.min(12, n)); k = Math.max(0, Math.min(n, k)); const p = nums(p0, [13])[0];
      F(`C(n, k) — сколькими способами выбрать k предметов из n. Построим треугольник Паскаля по модулю ${p}.`, (g) => pascal(g, 0, (a, b) => [C(a, b) % p, "black"]),
        "Рекуррента C(n, k) = C(n−1, k−1) + C(n−1, k): n-й предмет либо взят (осталось выбрать k−1 из n−1), либо не взят (k из n−1). Края треугольника — единицы.");
      for (let r = 1; r <= n; r++) F(`Строка ${r}: каждое число — сумма двух над ним (по модулю ${p}).${r === n ? ` C(${n}, ${k}) mod ${p} = <b>${C(n, k) % p}</b>.` : ""}`, (g) => pascal(g, r, (a, b) => [C(a, b) % p, a === r ? (r === n && b === k ? "black" : "hatch") : a === n - 1 && r === n && (b === k || b === k - 1) ? "cross" : null]),
        r === n ? "Таблица занимает O(n²) памяти и времени — подходит до n ≈ 5000. Для n до 10⁷ используют формулу через факториалы." : undefined);
      const fact = [1]; for (let i = 1; i <= n; i++) fact.push((fact[i - 1] * i) % p);
      const pw = (a, e) => { let r = 1; a %= p; while (e) { if (e & 1) r = (r * a) % p; a = (a * a) % p; e >>= 1; } return r; };
      const ifact = Array(n + 1).fill("");
      const tab = (hi, note) => { const IF = ifact.slice(); return (g) => { I.title(g, `Предподсчёт по модулю ${p}: C(n, k) = n! · inv(k!) · inv((n−k)!)`); I.table(g, [range(n + 1), fact.map((v, i) => (i <= hi ? v : "")), IF], { y: 140, cw: Math.min(56, 700 / (n + 1)), ch: 44, rowHead: ["i", "i!", "inv(i!)"], marks: hi >= 0 && hi <= n ? { ["1," + hi]: "black" } : {} }); if (note) I.caption(g, note, I.W / 2, 400); }; };
      F("Формула C(n, k) = n! / (k!·(n−k)!). Делить по модулю нельзя, но можно умножать на обратные.", tab(-1), "По простому модулю p обратный к x — это x^(p−2). Требование: n < p, иначе n! ≡ 0 (тогда — теорема Люка).");
      for (let i = 1; i <= n; i++) F(`${i}! = ${i - 1}!·${i} ≡ ${fact[i]} (mod ${p}).`, tab(i));
      ifact[n] = pw(fact[n], p - 2);
      F(`inv(${n}!) = (${n}!)^(p−2) = ${ifact[n]} — одно возведение в степень.`, tab(n + 1), "Остальные обратные получаем без степеней, двигаясь вниз: inv((i−1)!) = inv(i!) · i. Весь предподсчёт — O(n + log p).");
      for (let i = n; i >= 1; i--) ifact[i - 1] = (ifact[i] * i) % p;
      F(`inv((i−1)!) = inv(i!)·i для i = ${n}..1 — вся строка обратных за один проход.`, tab(n + 1));
      F(`C(${n}, ${k}) = ${fact[n]} · ${ifact[k]} · ${ifact[n - k]} mod ${p} = <b>${(((fact[n] * ifact[k]) % p) * ifact[n - k]) % p}</b> — за O(1) на запрос.`, tab(n + 1));
    },
  });

  def("lucas-theorem-and-c-modulo-prime-powers", {
    kind: "фрактал", input: "3 | 25 7 | 100 30", hint: "простое p | n k | n k",
    run(inp, F) {
      const parts = inp.split("|"); const p = Math.max(2, Math.min(7, nums(parts[0], [3])[0]));
      const pairs = parts.slice(1).map((s) => nums(s)).filter((x) => x.length >= 2).slice(0, 3); if (!pairs.length) pairs.push([25, 7], [100, 30]);
      const tri = (N, note) => (g) => {
        const s = 440 / (N + 1);
        for (let a = 0; a <= N; a++) for (let b = 0; b <= a; b++) { const v = C(a, b) % p; I.rect(g, I.W / 2 + (b - a / 2) * s - s / 2, 30 + a * s, s, s, { fill: v ? (v === 1 ? "black" : "hatch") : "white", sw: 0.4 }); }
        I.caption(g, note || "чёрный ≡ 1, штриховка — другие ненулевые остатки, белый — 0", I.W / 2, 484);
      };
      const lvls = []; for (let q = p; q <= 30; q *= p) lvls.push(q);
      lvls.forEach((q, i) => F(`Треугольник Паскаля по модулю ${p}, первые ${q} строк${i ? ` — состоит из копий треугольника из ${q / p} строк` : ""}.`, tri(q - 1), i === 0 ? `Белые клетки — C(n, k) ≡ 0. Картинка самоподобна с шагом ${p}: это и есть теорема Люка в геометрическом виде.` : undefined));
      F("Самоподобие означает: блок номер (n₁, k₁) «большого» треугольника — это копия малого, умноженная на C(n₁, k₁). Отсюда поразрядная формула.", tri(Math.min(lvls[lvls.length - 1] * p, 34) - 1));
      pairs.forEach(([n, k]) => {
        const dn = [], dk = []; let a = n, b = k;
        const tbl = (cols, note) => (g) => { I.title(g, `n = ${n}, k = ${k} в системе счисления ${p}`); I.table(g, [dn.slice().reverse(), dk.slice().reverse(), cols ? dn.map((d, i) => (i < cols ? C(d, dk[i]) % p : "")).reverse() : dn.map(() => "")], { y: 120, cw: 70, ch: 48, rowHead: ["цифры n", "цифры k", "C(nᵢ, kᵢ)"], fillFn: (r, c, v) => (r === 2 && v === 0 ? "black" : null) }); if (note) I.caption(g, note, I.W / 2, 380); };
        F(`Посчитаем C(${n}, ${k}) mod ${p}. Переводим n и k в систему с основанием ${p}.`, tbl(0));
        while (a || b) { dn.push(a % p); dk.push(b % p); F(`${a} = ${Math.floor(a / p)}·${p} + ${a % p},  ${b} = ${Math.floor(b / p)}·${p} + ${b % p}: цифры ${a % p} и ${b % p}.`, tbl(0)); a = Math.floor(a / p); b = Math.floor(b / p); }
        let res = 1;
        dn.forEach((d, i) => { res = (res * C(d, dk[i])) % p; F(`Разряд ${i}: C(${d}, ${dk[i]}) = ${C(d, dk[i])}${dk[i] > d ? " — цифра k больше цифры n, множитель 0" : ""}. Произведение ≡ ${res}.`, tbl(i + 1)); });
        F(`C(${n}, ${k}) ≡ <b>${res}</b> (mod ${p}).`, tbl(dn.length, `проверка: C(${n}, ${k}) mod ${p} = ${Number(Cb(n, k) % BigInt(p))}`));
      });
      F(`Время O(p + log_p n). Для модуля p^e — факториалы без множителей p и КТО по простым степеням.`, tri(lvls[lvls.length - 1] - 1));
    },
  });

  def("catalan-numbers", {
    kind: "пути Дика", input: "4", hint: "n (до 7)",
    run(inp, F) {
      const n = Math.max(1, Math.min(7, nums(inp, [4])[0]));
      const D = range(n + 1).map(() => Array(n + 1).fill(0)); D[0][0] = 1;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= i; j++) { if (i === 0 && j === 0) continue; D[i][j] = (i > 0 ? D[i - 1][j] : 0) + (j > 0 ? D[i][j - 1] : 0); }
      const cat = (m) => C(2 * m, m) / (m + 1);
      const paths = []; (function gen(s, o, c) { if (paths.length >= 14) return; if (o === n && c === n) { paths.push(s); return; } if (o < n) gen(s + "(", o + 1, c); if (c < o) gen(s + ")", o, c + 1); })("", 0, 0);
      const draw = (k, rowsT, bad) => (g) => {
        const A = I.axes(g, { xr: [0, n], yr: [0, n], x: 60, y: 40, w: 380, h: 380, step: 1, xl: "(", yl: ")" });
        I.poly(g, A, [[0, 0], [n, n], [n, 0]], { fill: "light", sw: 0.1 });
        I.seg(g, A, 0, 0, n, n, { dash: true, sw: 1.5 });
        for (let i = 0; i <= Math.min(rowsT, n); i++) for (let j = 0; j <= i; j++) I.text(g, A.X(i) + 8, A.Y(j) + 10, D[i][j], { size: 11, anchor: "start", halo: true });
        if (k >= 0) { const s = paths[k]; let x = 0, y = 0; const pts = [[0, 0]]; for (const ch of s) { if (ch === "(") x++; else y++; pts.push([x, y]); } I.poly(g, A, pts, { open: true, sw: 4 }); I.text(g, 620, 80, s, { size: 22, bold: true }); }
        if (bad) { I.poly(g, A, bad[0], { open: true, sw: 3, dash: "6 4" }); I.seg(g, A, -1, 0, n, n + 1, { sw: 1 }); I.poly(g, A, bad[1], { open: true, sw: 2 }); }
        I.text(g, 620, 140, "C(n) для n = 0..7:", { size: 13 }); I.text(g, 620, 165, range(8).map(cat).join(" "), { size: 13, bold: true });
      };
      F(`Сколько правильных скобочных последовательностей из ${n} пар? Каждую нарисуем как путь: «(» — шаг вправо, «)» — шаг вверх.`, draw(-1, -1),
        "Правильность значит: в любом префиксе закрывающих не больше, чем открывающих. На рисунке — путь никогда не поднимается выше диагонали y = x.");
      paths.forEach((s, k) => F(`Путь ${k + 1}: «${s}».`, draw(k, -1)));
      for (let i = 0; i <= n; i++) F(`Динамика: в точке (${i}, j) число путей = слева + снизу. Столбец ${i} заполнен.`, draw(-1, i), i === 0 ? "Это та же рекуррента, что у треугольника Паскаля, только клетки выше диагонали запрещены. В точке (n, n) получится число Каталана." : undefined);
      F(`Принцип отражения: «плохой» путь впервые касается прямой y = x + 1; отражаем его хвост — получаем путь в (${n - 1}, ${n + 1}). Таких C(2n, n−1).`, draw(-1, -1, [[[0, 0], [0, 1], [1, 1], [1, 2]], [[0, 0], [0, 1], [1, 1]]]),
        "Всего путей C(2n, n), плохих C(2n, n − 1) (биекция через отражение). Разность C(2n, n) − C(2n, n−1) = C(2n, n)/(n + 1).");
      F(`C(${n}) = C(${2 * n}, ${n})/${n + 1} = <b>${cat(n)}</b>. Рекуррента C(n+1) = Σ C(i)·C(n−i): первая «(» и парная ей «)» делят последовательность на две.`, draw(-1, n),
        "Числа Каталана считают также: бинарные деревья из n вершин, триангуляции (n+2)-угольника, пути Дика, непересекающиеся разбиения, стековые перестановки.");
    },
  });

  def("stars-and-bars-compositions-inclusion-exclusion", {
    kind: "звёзды и перегородки", input: "7 3 | 3", hint: "n k | ограничение c (xᵢ ≤ c)",
    run(inp, F) {
      const [a0, c0] = inp.split("|"); let [n, k] = nums(a0, [7, 3]); n = Math.max(1, Math.min(10, n)); k = Math.max(2, Math.min(5, k)); const c = Math.max(1, nums(c0, [3])[0]);
      const sols = []; (function gen(rem, parts) { if (sols.length >= 10) return; if (parts.length === k - 1) { sols.push([...parts, rem]); return; } for (let x = rem; x >= 0; x--) gen(rem - x, [...parts, x]); })(n, []);
      const draw = (sol, note) => (g) => {
        I.title(g, `${n} звёзд и ${k - 1} перегородок в ряд: каждая расстановка — одно решение`);
        let x = 80; const y = 180;
        sol.forEach((cc, i) => { for (let t = 0; t < cc; t++) { I.text(g, x, y, "★", { size: 34 }); x += 44; } if (i < sol.length - 1) { I.line(g, x, y - 34, x, y + 34, { sw: 5 }); x += 30; } });
        I.text(g, I.W / 2, 300, sol.map((v, i) => `x${i + 1} = ${v}`).join(",  "), { size: 18, bold: true });
        note && I.caption(g, note, I.W / 2, 440);
      };
      const txt = (lines) => (g) => { I.title(g, "Подсчёт формулой"); V.lines(g, 80, 110, lines, { size: 18, serif: true }); };
      F(`Сколько решений у x₁ + … + x${k} = ${n} в неотрицательных целых? Например: разложить ${n} одинаковых конфет по ${k} коробкам.`, draw(sols[0]), "Конфеты одинаковые, коробки разные. Важно только, сколько конфет в каждой коробке.");
      sols.forEach((s, i) => F(`Решение (${s.join(", ")}): перегородки разделяют звёзды на ${k} групп.`, draw(s), i === 0 ? "Каждое решение — ряд из n звёзд и k − 1 перегородок, и наоборот: любая расстановка перегородок задаёт решение. Это биекция." : undefined));
      F(`Всего мест ${n + k - 1}; выбираем, какие ${k - 1} из них — перегородки.`, txt([`мест: n + k − 1 = ${n + k - 1}`, `перегородок: k − 1 = ${k - 1}`, `C(${n + k - 1}, ${k - 1}) = ${C(n + k - 1, k - 1)}`]));
      F(`Если каждое xᵢ ≥ 1: положим yᵢ = xᵢ − 1 ≥ 0, тогда Σ yᵢ = n − k = ${n - k}.`, txt([`yᵢ = xᵢ − 1`, `y₁ + … + y${k} = ${n - k}`, `C(n − 1, k − 1) = ${C(n - 1, k - 1)}`]));
      F(`То же звёздами: ставим перегородки только в ${n - 1} промежутков между звёздами, не больше одной в каждый.`, txt([`промежутков: n − 1 = ${n - 1}`, `C(${n - 1}, ${k - 1}) = ${C(n - 1, k - 1)}`]));
      F(`Ограничение сверху xᵢ ≤ ${c}: включения-исключения по множеству «плохих» переменных (xᵢ ≥ ${c + 1}).`, txt([`плохая xᵢ: заменяем xᵢ = ${c + 1} + yᵢ`, `сумма уменьшается на ${c + 1}`]), "Пусть A_i — решения, где x_i > c. Нужно |всё| − |A₁ ∪ … ∪ A_k|. По формуле включений-исключений: Σ по подмножествам S размера j: (−1)^j · (число решений, где все x_i из S > c) — а это снова звёзды и перегородки с суммой n − j(c+1).");
      let tot = 0; const L = [];
      for (let j = 0; j <= k; j++) { const r = n - j * (c + 1); const t = r < 0 ? 0 : C(k, j) * C(r + k - 1, k - 1); tot += (j % 2 ? -1 : 1) * t; L.push(`j = ${j}: ${j % 2 ? "−" : "+"} C(${k},${j})·C(${Math.max(r, 0) + k - 1},${k - 1}) = ${j % 2 ? "−" : "+"}${t}`); F(`Слагаемое j = ${j}: ${r < 0 ? "сумма стала отрицательной — 0" : `C(${k}, ${j})·C(${r + k - 1}, ${k - 1}) = ${t}`}.`, txt(L.slice()), undefined); }
      let brute = 0; (function go(i, rem) { if (i === k - 1) { if (rem <= c) brute++; return; } for (let x = 0; x <= Math.min(c, rem); x++) go(i + 1, rem - x); })(0, n);
      F(`Итого решений с xᵢ ≤ ${c}: <b>${tot}</b> (перебором: ${brute}).`, txt([...L, `сумма = ${tot}`]));
    },
  });

  def("stirling-numbers-bell-numbers-partitions", {
    kind: "треугольник", input: "7", hint: "n (до 9)",
    run(inp, F) {
      const N = Math.max(4, Math.min(9, nums(inp, [7])[0]));
      const S = range(N + 1).map(() => Array(N + 1).fill(0)); S[0][0] = 1;
      for (let n = 1; n <= N; n++) for (let k = 1; k <= n; k++) S[n][k] = k * S[n - 1][k] + S[n - 1][k - 1];
      const draw = (upto, marks, note) => (g) => {
        I.title(g, "S(n, k) — число разбиений n-элементного множества на k непустых блоков");
        const T = range(upto + 1).map((n) => range(N + 1).map((k) => (k <= n ? S[n][k] : "")));
        I.table(g, T, { y: 60, cw: 60, ch: 36, rowHead: range(upto + 1).map((n) => "n=" + n), colHead: range(N + 1).map((k) => "k=" + k), marks });
        note && I.caption(g, note, I.W / 2, 474);
      };
      const parts = []; for (let m = 1; m < 8; m++) { const A = [], B = []; for (let i = 0; i < 4; i++) ((i === 0 ? 0 : (m >> (i - 1)) & 1) ? B : A).push(i + 1); if (A.length && B.length) parts.push([A, B]); }
      F("Сколькими способами разбить множество {1, 2, 3, 4} на 2 непустые группы (порядок групп не важен)?", (g) => { I.title(g, "Разбиения {1,2,3,4} на 2 блока"); }, "Это число Стирлинга второго рода S(4, 2). Ниже — все варианты: элемент 1 всегда в первой группе, чтобы не считать одно разбиение дважды.");
      parts.forEach((pp, i) => F(`Разбиение ${i + 1}: {${pp[0].join(", ")}} | {${pp[1].join(", ")}}.`, (g) => { I.title(g, "Разбиения {1,2,3,4} на 2 блока"); parts.slice(0, i + 1).forEach((q, t) => I.text(g, I.W / 2, 90 + t * 48, `{${q[0].join(", ")}}   {${q[1].join(", ")}}`, { size: 22, bold: t === i, serif: true })); }));
      for (let n = 1; n <= N; n++) { const k = Math.min(n, 3); F(`Строка n = ${n}: элемент n либо добавляется в один из k блоков (k·S(n−1, k)), либо образует новый блок (S(n−1, k−1)). Например S(${n}, ${k}) = ${k}·${S[n - 1][k]} + ${S[n - 1][k - 1]} = ${S[n][k]}.`, draw(n, { [`${n},${k}`]: "black", [`${n - 1},${k}`]: "hatch", [`${n - 1},${k - 1}`]: "cross" }), n === 4 ? "S(4, 2) = 7 — ровно столько разбиений мы перечислили." : undefined); }
      const bell = range(N + 1).map((n) => S[n].reduce((a, b) => a + b, 0));
      F(`Числа Белла B(n) = Σₖ S(n, k) — все разбиения на любое число блоков: ${bell.join(", ")}.`, draw(N, Object.fromEntries(range(N + 1).map((k) => [`${N},${k}`, "hatch"]))),
        "Стирлинг первого рода c(n, k) — перестановки из n элементов ровно с k циклами: c(n, k) = (n−1)·c(n−1, k) + c(n−1, k−1). Сумма по k даёт n!.");
      const M = 10, P = range(6).map(() => Array(M + 1).fill(0));
      const pd = Array(M + 1).fill(0); pd[0] = 1;
      for (let part = 1; part <= 5; part++) { for (let v = part; v <= M; v++) pd[v] += pd[v - part]; P[part] = pd.slice();
        F(`Разбиения числа (не множества!) на слагаемые ≤ ${part}: p[v] += p[v − ${part}].`, (g) => { I.title(g, "p(v) — число разбиений числа v на слагаемые"); I.table(g, [range(M + 1), ...range(1, part + 1).map((q) => P[q])], { y: 90, cw: 56, ch: 40, rowHead: ["v", ...range(1, part + 1).map((q) => "≤ " + q)], marks: { [part + ",0"]: "hatch" } }); }, part === 1 ? "Порядок слагаемых не важен: 4 = 3 + 1 = 1 + 3 — одно разбиение. Поэтому перебираем слагаемые по одному виду, как в задаче о монетах (неограниченный рюкзак)." : undefined); }
      F("Для всех v ≤ n — пентагональная теорема Эйлера, O(n√n): p(n) = Σ (−1)^(k+1)·[p(n − k(3k−1)/2) + p(n − k(3k+1)/2)].", draw(N, {}));
    },
  });

  def("burnside-s-lemma-and-polya-enumeration", {
    kind: "ожерелья", input: "6 2", hint: "n бусин, c цветов (n до 8, c до 3)",
    run(inp, F) {
      let [n, c] = nums(inp, [6, 2]); n = Math.max(3, Math.min(8, n)); c = Math.max(2, Math.min(3, c));
      const gcd = (a, b) => (b ? gcd(b, a % b) : a);
      const all = []; for (let x = 0; x < Math.pow(c, n); x++) { const s = []; let t = x; for (let i = 0; i < n; i++) { s.push(t % c); t = Math.floor(t / c); } all.push(s); }
      const rot = (s, r) => s.map((_, i) => s[(i + r) % n]);
      const refl = (s, r) => s.map((_, i) => s[(((r - i) % n) + n) % n]);
      const fills = ["white", "black", "hatch"];
      const neck = (g, s, cx, cy, R, hl) => { I.circle(g, cx, cy, R, { fill: "none", sw: 1, dash: true }); s.forEach((v, i) => { const t = -Math.PI / 2 + (2 * Math.PI * i) / n; I.circle(g, cx + R * Math.cos(t), cy + R * Math.sin(t), R > 60 ? 14 : 9, { fill: fills[v], sw: hl ? 2.4 : 1.4 }); }); };
      const fixed = range(n).map((r) => all.filter((s) => rot(s, r).every((v, i) => v === s[i])).length);
      const orbits = new Set(all.map((s) => range(n).map((r) => rot(s, r).join("")).sort()[0]));
      const ex = all.find((s) => new Set(range(n).map((r) => rot(s, r).join(""))).size === n) || all[1];
      F(`Всего раскрасок ${c}^${n} = ${all.length}, но ожерелья, совпадающие при повороте, считаем одним. Сколько различных?`, (g) => { I.title(g, "Несколько раскрасок (повороты одного ожерелья — одинаковые)"); [...orbits].slice(0, 12).forEach((s, i) => neck(g, s.split("").map(Number), 90 + (i % 6) * 125, 140 + Math.floor(i / 6) * 160, 40)); });
      range(n).forEach((r) => F(`Орбита: раскраска ${ex.join("")}, повёрнутая на ${r}, — это ${rot(ex, r).join("")}. Все повороты — одно ожерелье.`, (g) => { I.title(g, `Поворот на ${r}`); neck(g, rot(ex, r), 260, 240, 150, true); I.text(g, 600, 200, rot(ex, r).join(""), { size: 24, bold: true }); }, r === 0 ? "Множество всех раскрасок, получающихся друг из друга поворотами, называется орбитой. Ответ — число орбит. Орбиты бывают разного размера (у «000000» — одна раскраска), поэтому просто поделить на n нельзя." : undefined));
      range(n).forEach((r) => F(`Поворот на ${r}: раскраска неподвижна ⇔ цвет постоянен на циклах перестановки; циклов gcd(${r}, ${n}) = ${gcd(r, n)} → неподвижных ${c}^${gcd(r, n)} = ${fixed[r]}.`, (g) => {
        I.title(g, `Поворот на ${r} позиций разбивает бусины на ${gcd(r, n)} цикл(ов)`);
        const cyc = Array(n).fill(-1); let id = 0; for (let i = 0; i < n; i++) if (cyc[i] < 0) { let j = i; while (cyc[j] < 0) { cyc[j] = id; j = (j + r) % n; } id++; }
        neck(g, cyc.map((x) => x % c), 260, 240, 150, true);
        if (r) for (let i = 0; i < n; i++) { const t1 = -Math.PI / 2 + (2 * Math.PI * i) / n, t2 = -Math.PI / 2 + (2 * Math.PI * ((i + r) % n)) / n; I.path(g, `M${260 + 125 * Math.cos(t1)},${240 + 125 * Math.sin(t1)} Q260,240 ${260 + 125 * Math.cos(t2)},${240 + 125 * Math.sin(t2)}`, { arrow: true, sw: 1, color: "#777" }); }
        I.text(g, 600, 200, `неподвижных: ${fixed[r]}`, { size: 18, bold: true });
      }, r === 0 ? "Лемма Бернсайда: число орбит = среднее по всем симметриям числа неподвижных раскрасок. Поворот на 0 оставляет на месте всё." : undefined));
      const tot = fixed.reduce((a, b) => a + b, 0);
      F(`Лемма Бернсайда: число ожерелий = (${fixed.join(" + ")}) / ${n} = <b>${tot / n}</b> (перебором: ${orbits.size}).`, (g) => { I.title(g, "Все различные ожерелья"); [...orbits].slice(0, 24).forEach((s, i) => neck(g, s.split("").map(Number), 70 + (i % 8) * 96, 100 + Math.floor(i / 8) * 120, 32)); },
        "Пойа: если симметрия разбивает позиции на cyc(g) циклов, то неподвижных раскрасок c^cyc(g). Для поворотов ответ (1/n)·Σ φ(d)·c^(n/d) по делителям d числа n.");
      const fr = range(n).map((r) => all.filter((s) => refl(s, r).every((v, i) => v === s[i])).length);
      F(`Браслеты: можно ещё и переворачивать. Добавляем ${n} отражений — группа диэдра из ${2 * n} элементов.`, (g) => { I.title(g, "Отражения"); neck(g, ex, 260, 240, 150, true); I.line(g, 260, 60, 260, 420, { sw: 1.5, dash: "6 4" }); });
      range(Math.min(n, 4)).forEach((r) => F(`Отражение ${r}: неподвижных ${fr[r]}.`, (g) => { I.title(g, `Отражение ${r}`); const t = (-Math.PI / 2) + (Math.PI * r) / n; neck(g, ex, 260, 240, 150, true); I.line(g, 260 - 190 * Math.cos(t), 240 - 190 * Math.sin(t), 260 + 190 * Math.cos(t), 240 + 190 * Math.sin(t), { sw: 1.5, dash: "6 4" }); I.text(g, 600, 200, `неподвижных: ${fr[r]}`, { size: 18, bold: true }); }, r === 0 ? `Ось отражения проходит через бусины или между ними. Бусины на оси остаются на месте, остальные меняются парами.` : undefined));
      const ft = fr.reduce((a, b) => a + b, 0);
      F(`Браслетов: (${tot} + ${ft}) / ${2 * n} = <b>${(tot + ft) / (2 * n)}</b>.`, (g) => { I.title(g, "Итог"); V.lines(g, 120, 160, [`ожерелий (повороты): ${tot / n}`, `браслетов (повороты + отражения): ${(tot + ft) / (2 * n)}`], { size: 20, serif: true }); });
    },
  });

  def("bracket-sequences-check-next-index-k-th", {
    kind: "баланс", input: "(()(()))", hint: "скобочная последовательность",
    run(inp, F) {
      const s = (inp.replace(/[^()]/g, "") || "(()(()))").slice(0, 16);
      const bal = [0]; for (const ch of s) bal.push(bal[bal.length - 1] + (ch === "(" ? 1 : -1));
      const ok = bal.every((b) => b >= 0) && bal[bal.length - 1] === 0;
      const plot = (str, B, hl, upto) => (g) => {
        const U = upto === undefined ? B.length - 1 : upto;
        const A = I.axes(g, { xr: [0, Math.max(str.length, 2)], yr: [Math.min(-1, ...B), Math.max(3, ...B) + 1], x: 60, y: 40, w: 700, h: 300, step: 1, xl: "i", yl: "баланс" });
        I.poly(g, A, B.slice(0, U + 1).map((b, i) => [i, b]), { open: true, sw: 3 });
        str.split("").forEach((ch, i) => I.text(g, A.X(i + 0.5), 380, ch, { size: 20, bold: i === hl }));
        if (hl >= 0) I.pt(g, A, hl, B[hl], { r: 7 });
      };
      F("Проверка: идём слева направо и считаем баланс = открытые − закрытые.", plot(s, bal, -1, 0), "Последовательность правильная, если баланс никогда не становится отрицательным (нельзя закрыть то, что не открыто) и в конце равен 0 (всё закрыто).");
      for (let i = 0; i < s.length; i++) F(`Символ ${i + 1} «${s[i]}»: баланс ${bal[i]} → ${bal[i + 1]}${bal[i + 1] < 0 ? " — <b>ниже нуля, ошибка</b>" : ""}.`, plot(s, bal, i + 1, i + 1));
      F(ok ? "Баланс ни разу не был отрицательным и закончился в 0 — последовательность <b>правильная</b>." : "Баланс уходит ниже 0 или не возвращается в 0 — последовательность <b>неправильная</b>.", plot(s, bal, -1));
      if (!ok) return;
      const n = s.length; let depth = 0, pos = -1;
      for (let i = n - 1; i >= 0; i--) { if (s[i] === "(") depth--; else depth++; if (s[i] === "(" && depth > 0) { pos = i; break; } }
      if (pos >= 0) {
        const open = (n - pos - 1 - depth) / 2; const nxt = s.slice(0, pos) + ")" + "(".repeat(open) + ")".repeat(n - pos - 1 - open);
        F(`Следующая в лексикографическом порядке («(» < «)»): справа ищем «(», которую можно заменить на «)», не уронив баланс ниже 0 — позиция ${pos}.`, plot(s, bal, pos));
        const b2 = [0]; for (const ch of nxt) b2.push(b2[b2.length - 1] + (ch === "(" ? 1 : -1));
        F(`Ставим «)» и дописываем минимальный хвост: сначала все «(», потом «)». Результат: <b>${nxt}</b>.`, plot(nxt, b2, pos));
      }
      const d = range(n + 2).map(() => Array(n + 2).fill(0)); d[0][0] = 1;
      for (let L = 1; L <= n; L++) for (let b = 0; b <= n; b++) d[L][b] = (b + 1 <= n ? d[L - 1][b + 1] : 0) + (b ? d[L - 1][b - 1] : 0);
      F(`Номер последовательности: d[len][b] — сколькими способами дописать len символов, начиная с баланса b, чтобы получилась правильная.`, plot(s, bal, -1), "d[0][0] = 1; d[len][b] = d[len−1][b+1] + d[len−1][b−1] (дописали «(» или «)»). Номер = количество правильных последовательностей, которые меньше нашей: на каждой позиции, где у нас «)», все варианты с «(» в этом месте меньше.");
      let idx = 0;
      for (let i = 0; i < n; i++) { if (s[i] === ")") { const add = d[n - i - 1][bal[i] + 1]; idx += add; F(`Позиция ${i}: у нас «)». Поставив здесь «(», получили бы ${add} меньших последовательностей. Номер += ${add} → ${idx}.`, plot(s, bal, i + 1)); } else F(`Позиция ${i}: «(» — меньше её ничего нет, номер не меняется.`, plot(s, bal, i + 1)); }
      F(`Номер (с нуля) = <b>${idx}</b> из ${d[n][0]}. k-я последовательность строится обратным ходом по той же таблице за O(n²).`, plot(s, bal, -1));
    },
  });

  def("generating-combinations-and-permutations", {
    kind: "next_permutation", input: "1 3 5 4 2", hint: "перестановка",
    run(inp, F) {
      let a = nums(inp).slice(0, 9);
      const draw = (marks) => { const A = a.slice(); return (g) => { I.title(g, "next_permutation: следующая в лексикографическом порядке"); I.bars(g, A, { y: 60, h: 280, marks }); I.text(g, I.W / 2, 420, A.join(" "), { size: 22, bold: true }); }; };
      F("Перестановки упорядочены как слова в словаре. Найдём следующую за данной — так перебирают все n! перестановок.", draw({}), "Цель: увеличить перестановку как можно меньше. Значит, менять нужно как можно правее: найти самый правый элемент, который можно увеличить, заменив на что-то из правой части.");
      for (let it = 0; it < 7; it++) {
        let i = a.length - 2; while (i >= 0 && a[i] >= a[i + 1]) i--;
        const suf = {}; for (let t = i + 1; t < a.length; t++) suf[t] = "dots";
        if (i < 0) { F("Вся последовательность невозрастающая — это последняя перестановка.", draw(suf)); return; }
        F(`Справа самый длинный невозрастающий суффикс (точки). Перед ним a[${i}] = ${a[i]} — его надо увеличить.`, draw({ ...suf, [i]: "black" }), it === 0 ? "Невозрастающий суффикс — уже максимальная перестановка своих элементов, внутри него увеличить нечего." : undefined);
        let j = a.length - 1; while (a[j] <= a[i]) j--;
        F(`В суффиксе самый правый элемент больше ${a[i]} — a[${j}] = ${a[j]}. Меняем их местами.`, draw({ ...suf, [i]: "black", [j]: "hatch" }));
        [a[i], a[j]] = [a[j], a[i]];
        const rest = a.slice(i + 1).reverse(); a = a.slice(0, i + 1).concat(rest);
        F(`Разворачиваем суффикс (он становится возрастающим, т.е. наименьшим): <b>${a.join(" ")}</b>.`, draw({ ...Object.fromEntries(range(i + 1, a.length).map((t) => [t, "hatch"])), [i]: "black" }), it === 0 ? "После обмена суффикс остаётся невозрастающим, поэтому разворот делает его возрастающим — наименьшим. В среднем алгоритм работает за O(1) амортизированно." : undefined);
      }
    },
  });

  def("classic-counting-results", {
    kind: "слоны", input: "6 4", hint: "n k: k не бьющих друг друга слонов на доске n×n (n до 7)",
    run(inp, F) {
      let [n, K] = nums(inp, [6, 4]); n = Math.max(2, Math.min(7, n)); K = Math.max(0, Math.min(2 * n - 2, K));
      const s = 300 / n;
      const board = (g, fill) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) I.rect(g, 60 + j * s, 80 + i * s, s, s, { fill: fill(i, j) || "white", sw: 1 }); };
      const colorDP = (par) => { const L = []; for (let d = par; d <= 2 * n - 2; d += 2) L.push({ d, len: range(n).filter((i) => d - i >= 0 && d - i < n).length }); L.sort((a, b) => a.len - b.len); const dp = [Array(2 * n).fill(0)]; dp[0][0] = 1; L.forEach((x, i) => { dp.push(range(2 * n).map((j) => dp[i][j] + (j ? dp[i][j - 1] * Math.max(0, x.len - (j - 1)) : 0))); }); return { L, dp }; };
      const W = colorDP(0), B = colorDP(1);
      const step = (C0, name, par) => C0.L.forEach((x, i) => F(`${name} диагональ длины ${x.len}: dp[${i + 1}][j] = dp[${i}][j] + dp[${i}][j−1]·(${x.len} − (j−1)).`, (g) => {
        I.title(g, `${name} клетки: диагонали «/» по возрастанию длины`);
        board(g, (a, b) => ((a + b) % 2 !== par ? "light" : a + b === x.d ? "black" : C0.L.slice(0, i).some((y) => y.d === a + b) ? "hatch" : null));
        I.table(g, C0.dp.slice(0, i + 2).map((r) => r.slice(0, Math.min(n + 1, 8))), { x: 420, y: 80, cw: 46, ch: 30, rowHead: range(i + 2).map((t) => (t ? "len " + C0.L[t - 1].len : "∅")), colHead: range(Math.min(n + 1, 8)).map((j) => "j=" + j), size: 11 });
      }, i === 0 ? "Слон бьёт по двум диагоналям. Повернём доску на 45°: «/»-диагонали станут строками, «\\»-диагонали — столбцами. Если идти по строкам в порядке возрастания длины, то каждый уже поставленный слон занимает ровно один из доступных столбцов текущей строки — отсюда множитель len − (j−1)." : undefined));
      F(`Ставим ${K} слонов на доску ${n}×${n} так, чтобы они не били друг друга.`, (g) => { I.title(g, "Доска"); board(g, (i, j) => ((i + j) % 2 ? "light" : null)); }, "Слон ходит по диагонали, поэтому никогда не меняет цвет клетки. Слоны на белых и на чёрных клетках не взаимодействуют — посчитаем каждый цвет отдельно и потом скомбинируем.");
      F("Белые клетки: каждая диагональ «/» — набор клеток с одинаковой суммой i + j. Слоны на одной такой диагонали бьют друг друга.", (g) => { I.title(g, "Белые диагонали «/»"); board(g, (a, b) => ((a + b) % 2 ? "light" : ((a + b) / 2) % 2 ? "hatch" : "dots")); });
      step(W, "Белые", 0);
      step(B, "Чёрные", 1);
      const w = W.dp[W.L.length], b = B.dp[B.L.length];
      let ans = 0; const terms = [];
      for (let i = 0; i <= K; i++) { const t = (w[i] || 0) * (b[K - i] || 0); ans += t; terms.push(`${i} белых · ${K - i} чёрных: ${w[i] || 0}·${b[K - i] || 0} = ${t}`); F(`${i} слонов на белых и ${K - i} на чёрных: ${w[i] || 0} · ${b[K - i] || 0} = ${t}.`, (g) => { I.title(g, "Свёртка по цветам"); V.lines(g, 80, 110, terms.slice(), { size: 16 }); }); }
      F(`Ответ: <b>${ans}</b> способов поставить ${K} слонов.`, (g) => { I.title(g, "Свёртка по цветам"); V.lines(g, 80, 110, [...terms, `итого ${ans}`], { size: 16 }); });
      F("Другие классические формулы — каждая выводится похожим разбиением на независимые части.", (g) => { I.title(g, "Ещё классические формулы"); V.lines(g, 80, 120, ["k ладей на n×m:  C(n,k)·C(m,k)·k!", "пути (0,0)→(n,m):  C(n+m, n)", "помеченные деревья:  n^(n−2)", "разбиения на различные = на нечётные слагаемые", "композиции n на k частей:  C(n−1, k−1)", "мат. ожидание: линейность, Σ P(max ≥ t)"], { size: 18, serif: true }); },
        "Ладьи: выбрать k строк, k столбцов и паросочетание между ними. Пути: выбрать, какие n из n+m шагов — вправо. Деревья: код Прюфера — биекция с последовательностями длины n−2.");
    },
  });

  def("counting-labeled-connected-graphs", {
    kind: "рекуррента", input: "6", hint: "n (до 8)",
    run(inp, F) {
      const N = Math.max(3, Math.min(8, nums(inp, [6])[0]));
      const all = range(N + 1).map((n) => Math.pow(2, (n * (n - 1)) / 2)), conn = [0, 1];
      const draw = (n, k) => (g) => {
        I.title(g, "conn[n] = all[n] − Σₖ C(n−1, k−1)·conn[k]·all[n−k]");
        I.table(g, [range(1, N + 1), all.slice(1), range(1, N + 1).map((i) => (i < n || (i === n && !k) ? conn[i] : ""))], { y: 90, cw: Math.min(100, 700 / N), ch: 46, rowHead: ["n", "все графы", "связные"], marks: { ["2," + (n - 1)]: "black", ...(k ? { ["2," + (k - 1)]: "hatch", ["1," + (n - k - 1)]: "cross" } : {}) }, size: 12 });
        const nd = V.circ(n, 400, 350, 70);
        I.graph(g, nd.map((p, i) => ({ ...p, label: i + 1, fill: k && i < k ? "hatch" : "white", r: 13 })), k ? range(k - 1).map((i) => [i, i + 1]) : [], { r: 13 });
      };
      F(`Сколько связных графов на n помеченных вершинах? Всех графов 2^(n(n−1)/2) — каждое ребро есть или нет. Связные найдём вычитанием.`, draw(2, 0),
        "Прямо считать связные трудно, а все графы — легко. В несвязном графе посмотрим на компоненту, содержащую вершину 1: её размер k < n однозначно определён. Значит, несвязные графы разбиваются на группы по k, и каждую группу легко посчитать.");
      for (let n = 2; n <= N; n++) {
        let s = 0;
        for (let k = 1; k < n; k++) { const t = C(n - 1, k - 1) * conn[k] * all[n - k]; s += t; F(`n = ${n}, компонента вершины 1 размера k = ${k}: C(${n - 1}, ${k - 1}) · conn[${k}] · all[${n - k}] = ${C(n - 1, k - 1)}·${conn[k]}·${all[n - k]} = ${t}.`, draw(n, k), n === 3 && k === 1 ? "Выбираем k − 1 спутников вершины 1 из остальных n − 1; внутри компоненты — любой связный граф; на оставшихся n − k вершинах — любой граф (рёбер между частями нет)." : undefined); }
        conn[n] = all[n] - s;
        F(`conn[${n}] = ${all[n]} − ${s} = <b>${conn[n]}</b>.`, draw(n, 0));
      }
      F(`Схема «вычесть через компоненту фиксированной вершины» — O(n²). Тем же способом: графы ровно с k компонентами, связные двудольные, сильно связные турниры.`, draw(N, 0));
    },
  });
})();

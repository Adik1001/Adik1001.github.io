// Chapter 2: number theory and algebra
(function () {
  const I = Ink, { def, nums, range } = V;
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const mod = (a, m) => ((a % m) + m) % m;
  const pw = (a, e, m) => { let r = 1n, b = BigInt(mod(a, m)), M = BigInt(m), E = BigInt(e); while (E > 0n) { if (E & 1n) r = (r * b) % M; b = (b * b) % M; E >>= 1n; } return Number(r); };
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };

  function clock(g, m, hl, o = {}) {
    const cx = o.cx || 300, cy = o.cy || 250, R = o.R || 170;
    I.circle(g, cx, cy, R, { fill: "none", sw: 2 });
    range(m).forEach((k) => { const t = -Math.PI / 2 + (2 * Math.PI * k) / m; const x = cx + R * Math.cos(t), y = cy + R * Math.sin(t); I.node(g, x, y, k, { r: m > 16 ? 12 : 17, fill: hl[k] || "white" }); });
    return (k) => { const t = -Math.PI / 2 + (2 * Math.PI * k) / m; return [cx + R * Math.cos(t), cy + R * Math.sin(t)]; };
  }

  def("modular-arithmetic-and-a-modint", {
    kind: "циферблат", input: "12 | 7 9", hint: "модуль m | a b",
    run(inp, F) {
      const [m0, ab] = inp.split("|"); const m = Math.max(2, Math.min(24, nums(m0, [12])[0])); const [a, b] = nums(ab, [7, 9]).map((x) => Math.trunc(x));
      const draw = (hl, arcs, side) => (g) => {
        I.title(g, `Вычисления по модулю ${m}: числа живут на циферблате`);
        const P = clock(g, m, hl);
        (arcs || []).forEach(([u, v]) => { const [x1, y1] = P(u), [x2, y2] = P(v); I.path(g, `M${x1},${y1} Q300,250 ${x2},${y2}`, { arrow: true, sw: 1.6, dash: "5 4" }); });
        (side || []).forEach((s, k) => I.text(g, 520, 110 + k * 28, s, { anchor: "start", size: 15 }));
      };
      F(`Остатки по модулю ${m} — это ${m} делений циферблата: 0, 1, …, ${m - 1}. После ${m - 1} снова идёт 0.`, draw({}, [], [`x mod ${m} ∈ [0, ${m})`]),
        "Арифметика по модулю нужна, когда ответ огромный и просят «по модулю 10⁹ + 7»: брать остаток можно после каждой операции сложения, вычитания и умножения — результат не изменится. Деление так просто не работает.");
      F(`В C++ (−7) % ${m} = −${7 % m}: знак остатка как у делимого. Правильный остаток: ((x % m) + m) % m = ${mod(-7, m)}.`, draw({ [mod(-7, m)]: "black" }, [], [`(−7) mod ${m} = ${mod(-7, m)}`]));
      F(`Сложение: ${a} + ${b} = ${a + b} ≡ <b>${mod(a + b, m)}</b> — от ${mod(a, m)} проходим ${b} делений по кругу.`, draw({ [mod(a, m)]: "hatch", [mod(a + b, m)]: "black" }, [[mod(a, m), mod(a + b, m)]], [`${a} + ${b} ≡ ${mod(a + b, m)}`]),
        "(a + b) mod m = ((a mod m) + (b mod m)) mod m. В коде: x += y; if (x >= m) x -= m; — без деления, это быстрее.");
      F(`Вычитание: ${a} − ${b} = ${a - b} ≡ <b>${mod(a - b, m)}</b> — идём против часовой. В коде: x −= y; if (x < 0) x += m.`, draw({ [mod(a, m)]: "hatch", [mod(a - b, m)]: "black" }, [[mod(a, m), mod(a - b, m)]], [`${a} − ${b} ≡ ${mod(a - b, m)}`]));
      const steps = Math.min(Math.abs(b), 10);
      for (let k = 1; k <= steps; k++) F(`Умножение ${a} · ${b} — это ${b} прыжков по ${mod(a, m)}. Прыжок ${k}: ${a}·${k} ≡ ${mod(a * k, m)}.`, draw({ [mod(a * k, m)]: "black", [mod(a * (k - 1), m)]: "hatch" }, range(k).map((t) => [mod(a * t, m), mod(a * (t + 1), m)]), [`${a}·${k} ≡ ${mod(a * k, m)}`]),
        k === 1 ? "Произведение двух остатков меньше m², поэтому при m ≈ 10⁹ его считают в long long; при m ≈ 10¹⁸ — в __int128." : undefined);
      F(`${a} · ${b} = ${a * b} ≡ <b>${mod(a * b, m)}</b>.`, draw({ [mod(a * b, m)]: "black" }, [], [`${a} · ${b} ≡ ${mod(a * b, m)}`]));
      const inv = range(m).find((x) => mod(a * x, m) === 1);
      F(`Деление на ${a} = умножение на обратный ${a}⁻¹: такое x, что ${a}·x ≡ 1. Ищем перебором.`, draw({ 1: "cross" }, [], ["ищем x: a·x ≡ 1"]),
        "Обратный существует ⇔ gcd(a, m) = 1. Для простого m по малой теореме Ферма a^(m−1) ≡ 1, значит a⁻¹ = a^(m−2) — быстрое возведение в степень. Для любого m — расширенный алгоритм Евклида.");
      const lim = inv !== undefined ? inv : Math.min(m - 1, 6);
      for (let x = 1; x <= lim; x++) F(`x = ${x}: ${a}·${x} = ${a * x} ≡ ${mod(a * x, m)}${mod(a * x, m) === 1 ? " — <b>это 1!</b>" : ""}.`, draw({ [mod(a * x, m)]: mod(a * x, m) === 1 ? "black" : "hatch", 1: "cross" }, [], [`${a}·${x} ≡ ${mod(a * x, m)}`]));
      F(inv !== undefined ? `${a}⁻¹ ≡ ${inv} (mod ${m}). Теперь «${b} / ${a}» = ${b}·${inv} ≡ ${mod(b * inv, m)}.` : `gcd(${a}, ${m}) = ${gcd(a, m)} ≠ 1 — обратного к ${a} по модулю ${m} нет, делить нельзя.`, draw(inv !== undefined ? { [mod(b * inv, m)]: "black" } : {}, [], inv !== undefined ? [`${b} / ${a} ≡ ${mod(b * inv, m)}`] : ["обратного нет"]),
        "Структура Modint оборачивает всё это: перегруженные +, −, *, / с автоматическим взятием остатка. Деление через pow(x, MOD − 2) работает только для простого MOD.");
    },
  });

  def("binary-exponentiation-and-64-bit-mulmod", {
    kind: "биты степени", input: "3 1000000 1000", hint: "a n m: a^n mod m",
    run(inp, F) {
      const [a, n, m] = nums(inp, [3, 1000000, 1000]).map((x) => Math.max(1, Math.trunc(x))); const bits = n.toString(2).split("").reverse();
      const M = BigInt(m), sq = [BigInt(a) % M]; for (let k = 1; k < bits.length; k++) sq.push((sq[k - 1] * sq[k - 1]) % M);
      let res = 1n;
      const W = bits.length, cw = Math.min(80, 700 / W);
      const draw = (k) => { const R = res; return (g) => {
        I.title(g, `${a}^${n} mod ${m}: n = ${n.toString(2)}₂ — перемножаем a^(2^k) там, где бит = 1`);
        const cells = [bits.slice(), sq.map((v, i) => (i <= Math.max(k, 0) ? String(v) : "")), bits.map((_, i) => i)];
        const marks = {}; bits.forEach((b, i) => { if (i <= k && b === "1") marks["1," + i] = "hatch"; if (i === k) marks["0," + i] = "black"; });
        I.table(g, cells, { y: 110, cw, ch: 48, rowHead: ["бит", "a^(2^k)", "k"], marks, size: W > 12 ? 10 : 14 });
        I.text(g, I.W / 2, 330, `результат = ${R}`, { size: 20, bold: true, serif: true });
      }; };
      F(`Нужно ${a}^${n} mod ${m}. Умножать ${n} раз — долго. Разложим показатель по степеням двойки: n = ${n.toString(2)}₂.`, draw(-1),
        "aⁿ = ∏ a^(2^k) по единичным битам n. Например, a¹³ = a⁸·a⁴·a¹ (13 = 1101₂). Нужны только квадраты a, a², a⁴, a⁸, … — каждый из предыдущего одним умножением.");
      bits.forEach((b, k) => { if (b === "1") res = (res * sq[k]) % M; F(`Бит ${k} = ${b}: ${b === "1" ? `умножаем результат на a^(2^${k}) ≡ ${sq[k]} → ${res}` : `пропускаем (a^(2^${k}) ≡ ${sq[k]} не входит)`}.`, draw(k)); });
      F(`${a}^${n} mod ${m} = <b>${res}</b> за ${bits.length} шагов вместо ${n}. Для модулей до 10¹⁸ умножение делают через __int128 (mulmod), иначе переполнение.`, draw(bits.length),
        "Тот же алгоритм работает для любой ассоциативной операции: матрицы (линейные рекурренты), перестановки (k-я степень перестановки), умножение по модулю.");
    },
  });

  def("gcd-lcm-and-the-extended-euclidean-algorithm", {
    kind: "квадраты", input: "42 30", hint: "a b",
    run(inp, F) {
      let [a, b] = nums(inp, [42, 30]).map((x) => Math.abs(Math.floor(x))); if (!a || !b) { a = 42; b = 30; }
      const W0 = a, H0 = b, steps = [];
      let x = 0, y = 0, w = a, h = b;
      while (w && h) { if (w >= h) { const q = Math.floor(w / h); for (let i = 0; i < q; i++) steps.push([x + i * h, y, h]); x += q * h; w -= q * h; } else { const q = Math.floor(h / w); for (let i = 0; i < q; i++) steps.push([x, y + i * w, w]); y += q * w; h -= q * w; } }
      const sc = Math.min(560 / W0, 360 / H0);
      const draw = (k, rows, note) => (g) => {
        I.title(g, `Прямоугольник ${a}×${b} режем на наибольшие квадраты — это алгоритм Евклида`);
        I.rect(g, 40, 70, W0 * sc, H0 * sc, { fill: "white", sw: 2.5 });
        steps.slice(0, k).forEach(([sx, sy, s], i) => I.box(g, 40 + sx * sc, 70 + sy * sc, s * sc, s * sc, s * sc > 26 ? s : "", { fill: i === k - 1 ? "black" : i % 2 ? "dots" : "hatch", size: 12 }));
        rows.forEach((r, i) => I.text(g, 640, 90 + i * 26, r, { anchor: "start", size: 14 }));
        note && I.caption(g, note, I.W / 2, 476);
      };
      const rows = []; let A = a, B = b;
      F("gcd(a, b) = gcd(b, a mod b): от большей стороны отрезаем квадраты со стороной меньшей.", draw(0, []));
      let k = 0;
      while (B) { const q = Math.floor(A / B); k += q; rows.push(`${A} = ${q}·${B} + ${A % B}`); F(`${A} = ${q}·${B} + ${A % B}: отрезаем ${q} квадрат(а) ${B}×${B}.`, draw(k, rows.slice())); [A, B] = [B, A % B]; }
      const ext = (p, q) => { if (!q) return [p, 1, 0]; const [d, x1, y1] = ext(q, p % q); return [d, y1, x1 - Math.floor(p / q) * y1]; };
      const [d, ex, ey] = ext(a, b);
      F(`Последний квадрат ${d}×${d} — это <b>gcd = ${d}</b>. lcm = a / gcd · b = ${a / d * b}. Расширенный алгоритм на обратном ходу даёт x, y: ${a}·(${ex}) + ${b}·(${ey}) = ${d}. O(log min).`, draw(steps.length, [...rows, `x = ${ex}, y = ${ey}`]));
    },
  });

  def("linear-diophantine-equation-a-x-b-y-c", {
    kind: "решётка", input: "3 4 5", hint: "a b c: a·x + b·y = c",
    run(inp, F) {
      const [a, b, c] = nums(inp, [3, 4, 5]).map((x) => Math.trunc(x));
      const rows = []; { let p = Math.abs(a), q = Math.abs(b); for (;;) { rows.push({ p, q, k: q ? Math.floor(p / q) : null }); if (!q) break; [p, q] = [q, p % q]; } }
      const K = rows.length, d = rows[K - 1].p; rows[K - 1].x = 1; rows[K - 1].y = 0;
      const R = 15;
      const draw = (shown, from, sols, cur) => (g) => {
        I.table(g, rows.slice(0, shown).map((r, i) => [r.p, r.q, r.k === null ? "—" : r.k, i >= from ? r.x : "", i >= from ? r.y : ""]), { x: 30, y: 70, cw: 42, ch: 30, colHead: ["a", "b", "q", "x", "y"], size: 12, marks: cur >= 0 ? Object.fromEntries(range(5).map((cc) => [cur + "," + cc, "black"])) : {} });
        const A = I.axes(g, { xr: [-R, R], yr: [-R, R], x: 310, y: 30, w: 440, h: 440, step: 4 });
        if (b) I.fn(g, A, (x) => (c - a * x) / b, { sw: 2.2, label: `${a}x + ${b}y = ${c}`, lx: -R + 1 });
        (sols || []).forEach(([x, y], i) => I.pt(g, A, x, y, { r: 6, fill: i === sols.length - 1 ? "black" : "hatch", label: i === sols.length - 1 ? `(${x}, ${y})` : undefined }));
      };
      F(`Ищем целые x, y: ${a}x + ${b}y = ${c}. Геометрически — целые точки на прямой.`, draw(0, K, []),
        "Если d = gcd(a, b), то левая часть всегда делится на d. Значит, решение возможно только если d | c. Обратное тоже верно: расширенный Евклид находит x, y с a·x + b·y = d, остаётся домножить.");
      F(`Шаг 1 — алгоритм Евклида для (${a}, ${b}): заменяем пару (a, b) на (b, a mod b), запоминая частные q.`, draw(0, K, []));
      for (let i = 1; i <= K; i++) F(i < K ? `Евклид: (${rows[i - 1].p}, ${rows[i - 1].q}) → (${rows[i].p}, ${rows[i].q}).` : `b = 0: gcd = ${d}, и ${d}·1 + 0·0 = ${d}.`, draw(i, i === K ? K - 1 : K, [], i === K ? K - 1 : -1));
      F(`Шаг 2 — обратный ход: поднимаемся по таблице снизу вверх и пересчитываем x, y для каждой пары.`, draw(K, K - 1, [], K - 1));
      for (let i = K - 2; i >= 0; i--) { const r = rows[i], nx = rows[i + 1]; r.x = nx.y; r.y = nx.x - r.k * nx.y; F(`Обратный ход: x = y′ = ${r.x}, y = x′ − q·y′ = ${r.y}.`, draw(K, i, [], i), i === K - 2 ? "Подставляем a mod b = a − q·b в решение для пары (b, a mod b): b·x′ + (a − q·b)·y′ = a·y′ + b·(x′ − q·y′)." : undefined); }
      const sx = a < 0 ? -1 : 1, sy = b < 0 ? -1 : 1, x0 = rows[0].x * sx, y0 = rows[0].y * sy;
      if (c % d) { F(`${a}·${x0} + ${b}·${y0} = ${d}, но ${d} не делит ${c} — <b>решений нет</b>: прямая не проходит через точки решётки.`, draw(K, 0, [])); return; }
      const X = x0 * (c / d), Y = y0 * (c / d);
      F(`${a}·${x0} + ${b}·${y0} = ${d}. ${d} делит ${c} — умножаем на ${c / d}: частное решение (${X}, ${Y}).`, draw(K, 0, Math.abs(X) <= R && Math.abs(Y) <= R ? [[X, Y]] : []));
      F(`Все решения: x = ${X} + t·${b / d}, y = ${Y} − t·${a / d}. Сдвиг (${b / d}, ${-a / d}) не меняет сумму: ${a}·${b / d} − ${b}·${a / d} = 0.`, draw(K, 0, []),
        "Других решений нет: если a·x + b·y = a·x′ + b·y′, то (a/d)(x − x′) = (b/d)(y′ − y), а a/d и b/d взаимно просты, поэтому x − x′ кратно b/d.");
      const sols = []; for (let t = -40; t <= 40; t++) { const x = X + t * (b / d), y = Y - t * (a / d); if (Math.abs(x) <= R && Math.abs(y) <= R) sols.push([x, y, t]); }
      sols.forEach((s, i) => F(`t = ${s[2]}: (${s[0]}, ${s[1]}) — проверка ${a}·${s[0]} + ${b}·${s[1]} = ${a * s[0] + b * s[1]}.`, draw(K, 0, sols.slice(0, i + 1).map((q) => [q[0], q[1]]))));
      const bx = mod(X, Math.abs(b / d));
      F(`Чтобы получить x в нужном диапазоне, сдвигаем t: наименьший неотрицательный x = ${bx}, y = ${(c - a * bx) / b}.`, draw(K, 0, sols.map((q) => [q[0], q[1]])),
        "Типичные вопросы: решение с x ≥ 0 и y ≥ 0 (сколько их — неравенства на t), минимум |x| + |y|, минимальный x > 0. Все сводятся к выбору t в отрезке.");
    },
  });

  def("linear-congruence-a-x-b-and-the-modular-inverse", {
    kind: "таблица", input: "8 4 12", hint: "a b m: a·x ≡ b (mod m)",
    run(inp, F) {
      let [a, b, m] = nums(inp, [8, 4, 12]).map((x) => Math.trunc(x)); m = Math.max(2, Math.min(20, m)); a = mod(a, m); b = mod(b, m);
      const row = range(m).map((x) => mod(a * x, m)), d = gcd(a, m);
      const draw = (upto, marks) => (g) => { I.title(g, `Таблица ${a}·x mod ${m}`); I.table(g, [range(m), row.map((v, x) => (x <= upto ? v : ""))], { y: 140, cw: Math.min(52, 740 / m), ch: 46, rowHead: ["x", `${a}x mod ${m}`], marks: marks || {} }); };
      F(`Решаем ${a}·x ≡ ${b} (mod ${m}). Можно перебрать все x от 0 до ${m - 1} — посмотрим, что получается.`, draw(-1),
        "Перебор — O(m), это медленно для m ~ 10⁹. Но таблица маленького примера показывает структуру: значения a·x повторяются, и достигаются только числа, кратные gcd(a, m).");
      for (let x = 0; x < m; x++) F(`x = ${x}: ${a}·${x} = ${a * x} ≡ ${row[x]}${row[x] === b ? ` — <b>подходит</b>` : ""}.`, draw(x, { ["1," + x]: row[x] === b ? "black" : "hatch" }));
      const sol = range(m).filter((x) => row[x] === b), mk = {}; sol.forEach((x) => { mk["1," + x] = "black"; mk["0," + x] = "hatch"; });
      F(`d = gcd(${a}, ${m}) = ${d}. Значения — только кратные ${d}, период ${m / d}. ${b % d ? `${b} не кратно ${d} — решений нет.` : `${b} кратно ${d} — решений ровно ${d}.`}`, draw(m, mk),
        "Почему решений ровно d: если x — решение, то и x + k·(m/d) тоже, ведь a·m/d = (a/d)·m ≡ 0. Внутри [0, m) таких сдвигов ровно d.");
      if (b % d) return;
      const a1 = a / d, b1 = b / d, m1 = m / d, inv = range(m1).find((x) => mod(a1 * x, m1) === 1 % m1) ?? 0;
      F(`Делим всё на d = ${d}: ${a1}·x ≡ ${b1} (mod ${m1}). Теперь gcd(${a1}, ${m1}) = 1.`, draw(m, mk));
      F(`Обратный к ${a1} по модулю ${m1}: ${a1}·${inv} ≡ ${mod(a1 * inv, m1)} → ${a1}⁻¹ = ${inv}.`, draw(m, mk),
        "Обратный по любому модулю находит расширенный Евклид: a·x + m·y = 1 ⇒ a·x ≡ 1. Для всех 1..n по простому p сразу: inv[i] = −(p / i) · inv[p mod i] mod p — O(n).");
      const x0 = mod(b1 * inv, m1);
      F(`x₀ = ${b1}·${inv} mod ${m1} = ${x0}. Это наименьшее решение.`, draw(m, { ...mk, ["1," + x0]: "black", ["0," + x0]: "black" }));
      sol.forEach((x, k) => F(`Решение ${k + 1}: x = ${x0} + ${k}·${m1} = ${x}.`, draw(m, { ...mk, ["0," + x]: "black" })));
    },
  });

  def("chinese-remainder-theorem-and-garner-s-algorithm", {
    kind: "таблица остатков", input: "3 2 | 4 5", hint: "остатки r1 r2 | модули m1 m2 (до 9)",
    run(inp, F) {
      const [r0, m0] = inp.split("|"); let [r1, r2] = nums(r0, [3, 2]).map((x) => Math.trunc(x)); let [m1, m2] = nums(m0, [4, 5]).map((x) => Math.max(2, Math.min(9, Math.trunc(x))));
      r1 = mod(r1, m1); r2 = mod(r2, m2); const G = gcd(m1, m2), M = (m1 * m2) / G;
      const T = range(m1).map(() => Array(m2).fill(""));
      for (let x = 0; x < M; x++) T[x % m1][x % m2] = x;
      const draw = (k, marks) => (g) => {
        I.title(g, `Клетка (x mod ${m1}, x mod ${m2}) для x = 0..${M - 1}`);
        I.table(g, T.map((r) => r.map((v) => (v !== "" && v <= k ? v : ""))), { y: 70, cw: 56, ch: 40, rowHead: range(m1).map((i) => "≡" + i), colHead: range(m2).map((j) => "≡" + j), marks, corner: `mod ${m1} \\ mod ${m2}` });
      };
      F(`Ищем x: x ≡ ${r1} (mod ${m1}) и x ≡ ${r2} (mod ${m2}). Поставим каждое число x в клетку (x mod ${m1}, x mod ${m2}).`, draw(-1, {}),
        "При переходе x → x + 1 оба остатка растут на 1 (с переносом через край), поэтому числа идут по «диагонали» таблицы, заворачиваясь как на торе.");
      for (let x = 0; x < M; x++) F(`x = ${x}: ${x} mod ${m1} = ${x % m1}, ${x} mod ${m2} = ${x % m2}.`, draw(x, { [`${x % m1},${x % m2}`]: "black" }),
        x === M - 1 ? (G === 1 ? `Модули взаимно просты, поэтому за ${M} = ${m1}·${m2} шагов диагональ обошла все клетки ровно по разу — это и есть китайская теорема об остатках: пара остатков однозначно задаёт x по модулю m1·m2.` : `gcd = ${G} > 1: после ${M} шагов диагональ вернулась в начало, не заполнив таблицу. Часть пар остатков недостижима.`) : undefined);
      const x = range(M).find((v) => v % m1 === r1 && v % m2 === r2);
      F(x !== undefined ? `Пара (${r1}, ${r2}) стоит в клетке с числом <b>x = ${x}</b>: ответ x ≡ ${x} (mod ${M}).` : `Пары (${r1}, ${r2}) в таблице нет — система несовместна (нужно r1 ≡ r2 mod gcd).`, draw(M, x !== undefined ? { [`${r1},${r2}`]: "black" } : {}));
      F(`Формулой: x = r1 + m1·t, подставляем во второе: m1·t ≡ r2 − r1 (mod m2) → t = (r2 − r1)·m1⁻¹ mod m2.`, draw(M, x !== undefined ? { [`${r1},${r2}`]: "black" } : {}),
        "Для нескольких уравнений сливаем их по очереди. Если модули не взаимно просты: решение есть ⇔ g = gcd(m1, m2) делит r2 − r1, и тогда t = (r2 − r1)/g · inv(m1/g, m2/g). Новый модуль — lcm. Гарнер строит ответ в смешанной системе счисления без больших промежуточных чисел.");
    },
  });

  def("sieve-of-eratosthenes-segmented-sieve", {
    kind: "решето", input: "100", hint: "N (до 120)",
    run(inp, F) {
      const N = Math.max(10, Math.min(120, nums(inp, [100])[0])), comp = Array(N + 1).fill(false); comp[0] = comp[1] = true;
      const C = 12;
      const draw = (p, newly, note) => { const cp = comp.slice(), nw = new Set(newly); return (g) => {
        I.title(g, `Решето Эратосфена до ${N}`);
        const rows = Math.ceil(N / C), cells = range(rows).map((r) => range(C).map((c) => { const v = r * C + c + 1; return v <= N ? v : ""; }));
        const marks = {}; for (let v = 1; v <= N; v++) { const k = `${Math.floor((v - 1) / C)},${(v - 1) % C}`; if (v === p) marks[k] = "black"; else if (nw.has(v)) marks[k] = "cross"; else if (cp[v]) marks[k] = "light"; else if (v < (p < 0 ? N + 1 : p)) marks[k] = "hatch"; }
        I.table(g, cells, { y: 60, cw: 52, ch: Math.min(38, 380 / rows), marks });
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      F("Все числа от 2 — кандидаты в простые.", draw(-1, []));
      for (let p = 2; p * p <= N; p++) {
        if (comp[p]) continue; const nw = [];
        for (let j = p * p; j <= N; j += p) if (!comp[j]) { comp[j] = true; nw.push(j); }
        F(`${p} — простое. Вычёркиваем кратные, начиная с <b>${p}² = ${p * p}</b> (меньшие уже вычеркнуты меньшими простыми).`, draw(p, nw));
      }
      const pr = range(N + 1).filter((v) => !comp[v]);
      F(`p² > ${N} — остальные невычеркнутые простые: всего ${pr.length}. O(N log log N). Сегментное решето прогоняет то же блоками по √N.`, draw(-1, []));
    },
  });

  def("linear-sieve", {
    kind: "решето", input: "30", hint: "N (до 60)",
    run(inp, F) {
      const N = Math.max(10, Math.min(60, nums(inp, [30])[0])), lp = Array(N + 1).fill(0), pr = [];
      const C = 10;
      const draw = (i, hit) => { const L = lp.slice(), H = new Set(hit), P = pr.slice(); return (g) => {
        I.title(g, "lp[x] — наименьший простой делитель; каждое составное помечается ровно один раз");
        const rows = Math.ceil((N - 1) / C), cells = range(rows).map((r) => range(C).map((c) => { const v = r * C + c + 2; return v <= N ? `${v}${L[v] ? "·" + L[v] : ""}` : ""; }));
        const marks = {}; for (let v = 2; v <= N; v++) { const k = `${Math.floor((v - 2) / C)},${(v - 2) % C}`; if (v === i) marks[k] = "black"; else if (H.has(v)) marks[k] = "hatch"; else if (L[v] && L[v] !== v) marks[k] = "light"; }
        I.table(g, cells, { y: 70, cw: 66, ch: Math.min(42, 360 / rows), marks, size: 12 });
        I.text(g, 60, 455, "простые: " + P.join(" "), { anchor: "start", size: 13 });
      }; };
      F("Решето Эратосфена вычёркивает некоторые числа много раз (12 — и двойкой, и тройкой). Линейное решето помечает каждое составное ровно один раз.", draw(-1, []),
        "Каждое составное x однозначно записывается как x = lp[x] · i, где lp[x] — наименьший простой делитель, и lp[x] ≤ lp[i]. Поэтому для каждого i перебираем простые p ≤ lp[i] и помечаем p·i — так каждое x получит пометку ровно от одной пары (p, i).");
      for (let i = 2; i <= N; i++) {
        const isP = !lp[i]; if (isP) { lp[i] = i; pr.push(i); }
        const hit = []; for (const p of pr) { if (p > lp[i] || i * p > N) break; lp[i * p] = p; hit.push(i * p); }
        F(`i = ${i}${isP ? " — простое (никто его не пометил)" : `, lp[${i}] = ${lp[i]}`}: помечаем ${hit.length ? hit.map((v) => `${v} (lp ${lp[v]})`).join(", ") : "— (i·p > N)"}.`, draw(i, hit),
          i === 6 ? "Для i = 6 = 2·3 перебор простых останавливается на p = 2 = lp[6]. Число 6·3 = 18 пометит потом i = 9 с p = 2: у 18 наименьший делитель 2, и пометить его должна именно двойка." : undefined);
      }
      F(`Готово: каждое x получило lp ровно один раз — O(N). Простых до ${N}: ${pr.length}.`, draw(-1, []),
        "Массив lp даёт разложение на множители за O(log x): делим на lp[x], пока не дойдём до 1. Мультипликативные функции (φ, μ, число делителей) считаются в том же цикле.");
    },
  });

  def("primality-trial-division-and-miller-rabin", {
    kind: "свидетели", input: "561", hint: "нечётное n (до 10⁶)",
    run(inp, F) {
      const n = Math.max(5, Math.min(1e6, Math.floor(nums(inp, [561])[0])) | 1);
      let d = n - 1, s = 0; while (d % 2 === 0) { d /= 2; s++; }
      const bases = [2, 3, 5, 7, 11, 13].filter((a) => a < n);
      const rows = []; let composite = false;
      const draw = (note) => { const R = rows.slice(); return (g) => {
        I.title(g, `n − 1 = ${n - 1} = 2^${s} · ${d}. Последовательность a^d, a^(2d), …, a^(2^s·d) mod n`);
        I.table(g, R.map((r) => r.seq.concat(Array(s + 1 - r.seq.length).fill(""))), { y: 80, cw: 80, ch: 40, rowHead: R.map((r) => "a = " + r.a), colHead: range(s + 1).map((k) => "·2^" + k), marks: Object.fromEntries(R.flatMap((r, i) => r.marks.map(([c, f]) => [i + "," + c, f]))) });
        note && I.caption(g, note, I.W / 2, 470);
      }; };
      F(`Тест Миллера–Рабина для n = ${n}. Если n простое, то ряд или начинается с 1, или где-то встречает n − 1 = ${n - 1}.`, draw());
      for (const a of bases) {
        const seq = []; let x = pw(a, d, n); seq.push(x); const marks = [];
        let ok = x === 1 || x === n - 1; if (ok) marks.push([0, "hatch"]);
        for (let r = 1; r <= s && !ok; r++) { x = Number((BigInt(x) * BigInt(x)) % BigInt(n)); seq.push(x); if (x === n - 1) { ok = true; marks.push([r, "hatch"]); } }
        if (!ok) marks.push([seq.length - 1, "black"]);
        rows.push({ a, seq, marks });
        F(ok ? `a = ${a}: ряд проходит проверку (заштрихована 1 или n − 1).` : `a = ${a}: ни 1 в начале, ни ${n - 1} — <b>${a} — свидетель составности</b>, n составное.`, draw());
        if (!ok) { composite = true; break; }
      }
      F(composite ? `${n} — составное${(() => { for (let p = 2; p * p <= n; p++) if (n % p === 0) return ` (${p} · ${n / p})`; return ""; })()}. Для 64-битных n хватает баз 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37.` : `${n} — вероятно простое (для n < 3·10⁹ эти базы дают точный ответ). Пробное деление до √n — O(√n).`, draw());
    },
  });

  def("integer-factorization", {
    kind: "ρ Полларда", input: "9240 | 10403", hint: "число для пробного деления | число для ρ Полларда",
    run(inp, F) {
      const [s0, n0] = inp.split("|"); let m = Math.max(4, Math.min(1e6, Math.trunc(nums(s0, [9240])[0]))); const n = Math.max(15, Math.trunc(nums(n0, [10403])[0])), c = 1;
      const fac = []; const M0 = m;
      const d1 = (note) => { const fs = fac.slice(), cur = m; return (g) => { I.title(g, `Пробное деление ${M0}`); I.text(g, I.W / 2, 150, `${M0} = ${fs.length ? fs.join(" · ") : ""}${cur > 1 ? (fs.length ? " · " : "") + cur : ""}`, { size: 30, bold: true, serif: true }); if (note) I.text(g, I.W / 2, 240, note, { size: 16 }); }; };
      F(`Разложим ${M0} пробным делением: перебираем d = 2, 3, … пока d² ≤ остаток.`, d1(""),
        "Если у числа нет делителя ≤ √n, оно простое. Поэтому после каждого найденного делителя граница √(остаток) сжимается. Время O(√n) — для n до 10¹² это 10⁶ делений.");
      for (let d = 2; d * d <= m; d++) { if (m % d) { if (d <= 6) F(`d = ${d}: ${m} не делится на ${d}.`, d1(`${m} mod ${d} = ${m % d}`)); continue; } while (m % d === 0) { m /= d; fac.push(d); F(`d = ${d}: делится! ${m * d} / ${d} = ${m}.`, d1(`делим на ${d}`)); } }
      if (m > 1) { fac.push(m); m = 1; F(`d² > остатка — остаток ${fac[fac.length - 1]} простой.`, d1("")); }
      const f = (x) => Number((BigInt(x) * BigInt(x) + BigInt(c)) % BigInt(n));
      const seq = [2]; for (let i = 0; i < 24; i++) seq.push(f(seq[seq.length - 1]));
      let p = 0; for (let q = 2; q * q <= n; q++) if (n % q === 0) { p = q; break; }
      const draw = (log, t, h) => (g) => {
        I.title(g, `x → x² + ${c} mod ${n}; по модулю делителя p последовательность зацикливается раньше`);
        const L = 20;
        I.table(g, [seq.slice(0, L), p ? seq.slice(0, L).map((x) => x % p) : []], { x: 110, y: 80, cw: 34, ch: 36, rowHead: ["x mod n", `x mod ${p}`], colHead: range(L), size: 9, marks: { ["0," + t]: "hatch", ["0," + h]: "cross", ["1," + t]: "hatch", ["1," + h]: "cross" } });
        log.forEach((s, i) => I.text(g, 80, 210 + i * 24, s, { anchor: "start", size: 13 }));
      };
      F(`Теперь n = ${n}: пробное деление дошло бы до ${p}. ρ-алгоритм Полларда ищет делитель примерно за √p ≈ ${Math.round(Math.sqrt(p))} шагов.`, draw([], -1, -1),
        "Идея: последовательность x → x² + c mod n «случайная». По модулю неизвестного делителя p она зацикливается через ~√p шагов (парадокс дней рождения). Совпадение x_i ≡ x_j (mod p) при x_i ≠ x_j (mod n) даёт gcd(|x_i − x_j|, n) = p.");
      let t = 0, h = 0; const log = [];
      for (let it = 1; it <= 12; it++) {
        t += 1; h += 2;
        const dd = gcd(Math.abs(seq[t] - seq[h]), n);
        log.push(`x${t} = ${seq[t]}, x${h} = ${seq[h]}: gcd(${Math.abs(seq[t] - seq[h])}, n) = ${dd}`);
        F(dd === 1 ? `Итерация ${it}: черепаха x${t}, заяц x${h}. gcd = 1 — по модулю p ещё не совпали.` : dd === n ? "gcd = n — неудача, меняем c и начинаем заново." : `Итерация ${it}: gcd = <b>${dd}</b> — делитель! ${n} = ${dd} · ${n / dd}.`, draw(log.slice(-8), t, h),
          it === 1 ? "Черепаха и заяц (Флойд): заяц ходит вдвое быстрее, и как только оба внутри цикла по модулю p, разность их позиций станет кратна длине цикла — значения совпадут по модулю p." : dd > 1 && dd < n ? "Значения x_t и x_h совпали по модулю p, но не по модулю n — поэтому gcd дал ровно p. Дальше рекурсивно раскладываем обе части, проверяя каждую тестом Миллера–Рабина." : undefined);
        if (dd !== 1) break;
      }
      F(`Итог: пробное деление — O(√n), ρ Полларда — около n^(1/4) шагов. Вместе с Миллером–Рабином раскладывают числа до 10¹⁸.`, draw(log.slice(-8), t, h));
    },
  });

  def("euler-s-totient-function", {
    kind: "взаимная простота", input: "36", hint: "n (до 60)",
    run(inp, F) {
      const n = Math.max(2, Math.min(60, Math.trunc(nums(inp, [36])[0]))), C = 12;
      const ps = [];
      const grid = (k, row) => (g) => {
        I.title(g, `φ(${n}) — сколько чисел 1..${n} взаимно просты с ${n}`);
        const rows = Math.ceil(n / C), cells = range(rows).map((r) => range(C).map((c) => (r * C + c + 1 <= n ? r * C + c + 1 : "")));
        const marks = {}; for (let v = 1; v <= n; v++) { const r = Math.floor((v - 1) / C), key = `${r},${(v - 1) % C}`; const hit = ps.slice(0, k).some((p) => v % p === 0); marks[key] = hit ? "light" : row !== undefined && r <= row ? "hatch" : undefined; }
        I.table(g, cells, { y: 70, cw: 52, ch: 40, marks });
        if (ps.length) I.text(g, I.W / 2, 330, `простые делители: ${ps.join(", ")}`, { size: 15, bold: true });
      };
      F(`Сколько чисел от 1 до ${n} не имеют общих делителей с ${n}? Это функция Эйлера φ(${n}).`, grid(0),
        "Число взаимно просто с n, если не делится ни на один простой делитель n. Поэтому сначала раскладываем n на простые, а потом выкидываем их кратные.");
      let m = n;
      for (let p = 2; p * p <= m; p++) if (m % p === 0) { ps.push(p); let e = 0; while (m % p === 0) { m /= p; e++; } F(`Делим ${n} на ${p}: входит в степени ${e}, остаток ${m}.`, grid(0)); }
      if (m > 1) { ps.push(m); F(`Остаток ${m} > 1 — тоже простой делитель.`, grid(0)); }
      let phi = n;
      ps.forEach((p, i) => { const before = phi; phi = (phi / p) * (p - 1); F(`Убираем кратные ${p} (бледные): каждое ${p}-е число. Остаётся доля (1 − 1/${p}): ${before} → ${phi}.`, grid(i + 1), i === 0 ? "Доля кратных p среди 1..n ровно 1/p. Для нескольких простых события «делится на p» и «делится на q» независимы (по КТО), поэтому доли перемножаются: φ(n) = n·∏(1 − 1/p)." : undefined); });
      const rows = Math.ceil(n / C);
      for (let r = 0; r < rows; r++) { const cnt = range(r * C + 1, Math.min(n, r * C + C) + 1).filter((v) => gcd(v, n) === 1).length; F(`Проверка по строке ${r + 1}: взаимно простых ${cnt}.`, grid(ps.length, r)); }
      F(`φ(${n}) = ${n} · ∏(1 − 1/p) = <b>${phi}</b>. O(√n) на одно число.`, grid(ps.length, rows));
      const L = 20, ph = range(L + 1);
      const sv = (pp) => { const P = ph.slice(); return (g) => { I.title(g, "φ для всех чисел до N решетом"); I.array(g, range(1, L + 1), { y: 120, label: "i", idx: false, cw: 34, marks: pp ? Object.fromEntries(range(1, L + 1).filter((i) => i % pp === 0).map((i) => [i - 1, "hatch"])) : {} }); I.array(g, P.slice(1), { y: 220, label: "φ", idx: false, cw: 34 }); }; };
      F(`Для всех чисел до N сразу: φ[i] = i, затем для каждого простого p: φ[кратное] −= φ[кратное] / p.`, sv(0));
      for (let p = 2; p <= L; p++) { if (ph[p] !== p) continue; for (let j = p; j <= L; j += p) ph[j] -= ph[j] / p; F(`p = ${p}: умножаем φ всех кратных ${p} на (1 − 1/${p}).`, sv(p)); }
      F(`φ мультипликативна: φ(a·b) = φ(a)·φ(b) при gcd(a, b) = 1. Например φ(36) = φ(4)·φ(9) = 2·6 = 12.`, sv(0));
      F("Теорема Эйлера: a^φ(n) ≡ 1 (mod n) при gcd(a, n) = 1. Поэтому a^e ≡ a^(e mod φ(n)) — так сокращают огромные показатели.", sv(0),
        "Для огромных показателей без условия взаимной простоты: a^e ≡ a^(e mod φ(n) + φ(n)) при e ≥ log₂ n (обобщённая теорема Эйлера). Сумма φ(d) по делителям d числа n равна n.");
    },
  });

  def("number-and-sum-of-divisors", {
    kind: "решётка делителей", input: "72", hint: "n с не более чем двумя разными простыми делителями (например 72, 200, 108)",
    run(inp, F) {
      const n = Math.max(2, Math.min(1e6, Math.trunc(nums(inp, [72])[0])));
      const fac = []; const steps = []; { let m = n; for (let p = 2; p * p <= m; p++) if (m % p === 0) { let e = 0; while (m % p === 0) { m /= p; e++; steps.push([p, m]); } fac.push([p, e]); } if (m > 1) { fac.push([m, 1]); steps.push([m, 1]); } }
      if (fac.length === 1) fac.push([1, 0]);
      const [[p, a], [q, b]] = fac.length > 2 ? [[fac[0][0], fac[0][1]], [n / Math.pow(fac[0][0], fac[0][1]), 1]] : fac;
      const T = range(b + 1).map((j) => range(a + 1).map((i) => Math.pow(p, i) * Math.pow(q, j)));
      const draw = (marks, k, side) => (g) => { I.title(g, `Делители ${n} = ${p}^${a}${q > 1 ? " · " + q + "^" + b : ""}: таблица ${p}^i · ${q}^j`); I.table(g, T.map((r, j) => r.map((v, i) => (j * (a + 1) + i < k ? v : ""))), { y: 90, cw: 70, ch: 50, marks, colHead: range(a + 1).map((i) => `${p}^${i}`), rowHead: range(b + 1).map((j) => `${q}^${j}`) }); if (side) I.text(g, I.W / 2, 400, side, { size: 16, bold: true }); };
      F(`Найдём все делители ${n}. Перебор до √n работает, но формула через разложение даёт ответ сразу.`, draw({}, 0),
        "Любой делитель n = p₁^e₁ · … · p_k^e_k имеет вид p₁^f₁ · … · p_k^f_k, где 0 ≤ fᵢ ≤ eᵢ, и каждую степень можно выбрать независимо. Отсюда формулы для количества и суммы.");
      let cur = n; steps.forEach(([pp, rest]) => { F(`${cur} / ${pp} = ${rest}.`, draw({}, 0, `${n} = ${fac.filter((f) => f[1]).map(([x, e]) => x + (e > 1 ? "^" + e : "")).join(" · ")}`)); cur = rest; });
      const total = (a + 1) * (b + 1);
      for (let k = 1; k <= total; k++) { const j = Math.floor((k - 1) / (a + 1)), i = (k - 1) % (a + 1); F(`Делитель ${p}^${i}·${q}^${j} = ${T[j][i]}.`, draw({ [j + "," + i]: "black" }, k), k === 1 ? "Строки — степень второго простого, столбцы — первого. Каждая клетка — ровно один делитель, и каждый делитель встречается ровно один раз." : undefined); }
      const all = {}; T.forEach((r, j) => r.forEach((_, i) => (all[j + "," + i] = "hatch")));
      const sig = ((Math.pow(p, a + 1) - 1) / (p - 1)) * (q > 1 ? (Math.pow(q, b + 1) - 1) / (q - 1) : 1);
      F(`Число делителей d(n) = ∏(e + 1) = ${a + 1}·${b + 1} = <b>${total}</b>.`, draw(all, total));
      F(`Сумма σ(n) = (1 + ${p} + … + ${p}^${a})·(1 + ${q} + … + ${q}^${b}) = <b>${sig}</b>.`, draw(all, total),
        "Сумма таблицы раскладывается в произведение сумм строки и столбца — это и есть мультипликативность. σ(n) = ∏ (p^(e+1) − 1)/(p − 1). Самые «делительные» числа до 10⁹ имеют 1344 делителя, до 10¹⁸ — 103680.");
    },
  });

  def("power-of-a-prime-dividing-n", {
    kind: "формула Лежандра", input: "64 2", hint: "n p (n до 64)",
    run(inp, F) {
      let [n, p0] = nums(inp, [64, 2]).map((x) => Math.trunc(x)); n = Math.max(2, Math.min(64, n)); p0 = Math.max(2, p0);
      const primes = [...new Set([p0, 3, 5])].filter((p) => p <= n).slice(0, 3), res = {};
      const draw = (p, k) => { const levels = []; for (let q = p; q <= n; q *= p) levels.push(q); return (g) => {
        I.title(g, `Сколько раз ${p} входит в ${n}! — считаем «кубики» по уровням ${p}, ${p}², …`);
        const cw = Math.min(24, 700 / n), x0 = 30;
        for (let v = 1; v <= n; v++) { if (n <= 32 || v % 4 === 0) I.text(g, x0 + (v - 0.5) * cw, 420, v, { size: 9, color: "#666" }); levels.slice(0, k).forEach((q, l) => { if (v % q === 0) I.rect(g, x0 + (v - 1) * cw + 2, 390 - l * (cw + 2) - cw, cw - 4, cw - 4, { fill: l === k - 1 ? "black" : "hatch", sw: 1 }); }); }
        levels.slice(0, k).forEach((q, l) => I.text(g, x0 + n * cw + 10, 390 - l * (cw + 2) - cw / 2, `⌊${n}/${q}⌋ = ${Math.floor(n / q)}`, { anchor: "start", size: 12 }));
      }; };
      F(`${n}! = 1·2·…·${n} — огромное число. Сколько раз в нём содержится множитель ${primes[0]}? Раскладывать не нужно.`, draw(primes[0], 0),
        "Каждое число v ≤ n даёт столько множителей p, сколько раз p делит v. Нарисуем над каждым v столбик из кубиков: первый кубик — если p | v, второй — если p² | v, и так далее. Ответ — общее число кубиков, а считать их удобнее по горизонтальным уровням.");
      primes.forEach((p, idx) => {
        const levels = []; for (let q = p; q <= n; q *= p) levels.push(q);
        if (idx) F(`Теперь p = ${p}.`, draw(p, 0));
        let s = 0;
        levels.forEach((q, k) => { s += Math.floor(n / q); F(`Уровень ${q}: кратных ${q} среди 1..${n} — ⌊${n}/${q}⌋ = ${Math.floor(n / q)}. Накоплено ${s}.`, draw(p, k + 1), idx === 0 && k === 1 ? `Числа, кратные ${q}, уже посчитаны на уровне ${p} — но у них есть ещё один множитель ${p}, его даёт второй уровень.` : undefined); });
        res[p] = s;
        if (idx === 0) F(`Проверка другим способом: v_${p}(n!) = (n − сумма цифр n в системе ${p}) / (${p} − 1) = (${n} − ${n.toString(p).split("").reduce((t, c) => t + +c, 0)}) / ${p - 1} = ${(n - n.toString(p).split("").reduce((t, c) => t + +c, 0)) / (p - 1)}.`, draw(p, levels.length));
        F(`${p} входит в ${n}! ровно <b>${s}</b> раз: Σ ⌊n / ${p}^i⌋.`, draw(p, levels.length));
      });
      F(`Общая формула: v_p(n!) = Σ ⌊n / p^i⌋ — сумма идёт, пока p^i ≤ n, всего log_p n слагаемых.`, draw(primes[0], 0));
      if (res[5] !== undefined) F(`Нулей в конце ${n}! = min(степень 2, степень 5) = min(${res[2] ?? "—"}, ${res[5]}) = ${Math.min(res[2] ?? Infinity, res[5])}.`, draw(5, 2),
        "Для составного k (например, k = 12 = 2²·3) степень k в n! = min по простым p | k от ⌊v_p(n!) / e_p⌋. Формула Лежандра работает за O(log_p n), а ещё v_p(n!) = (n − s_p(n)) / (p − 1), где s_p — сумма цифр n в системе p.");
    },
  });

  def("factorial-modulo-p", {
    kind: "блоки по p", input: "40 3", hint: "n p: n! без множителей p по модулю p (n до 40)",
    run(inp, F) {
      let [n, p] = nums(inp, [40, 3]).map((x) => Math.trunc(x)); n = Math.max(2, Math.min(40, n)); p = Math.max(2, Math.min(11, p)); while (!isPrime(p)) p++;
      const draw = (N, hl) => (g) => {
        I.title(g, `n! без множителей ${p}: числа 1..${N} по строкам длины ${p}`);
        const rows = Math.ceil(N / p), cells = range(rows).map((r) => range(p).map((c) => (r * p + c + 1 <= N ? r * p + c + 1 : "")));
        const marks = {}; for (let v = 1; v <= N; v++) { const r = Math.floor((v - 1) / p); marks[`${r},${(v - 1) % p}`] = v % p === 0 ? "black" : hl === "tail" && v > Math.floor(N / p) * p ? "hatch" : hl === r ? "hatch" : v > Math.floor(N / p) * p ? "dots" : undefined; }
        I.table(g, cells, { y: 60, cw: 56, ch: Math.min(40, 380 / rows), marks });
      };
      F(`Нужно n! mod p, но n! содержит множители ${p} и по модулю ${p} равен 0. Поэтому считают n! без всех множителей ${p} (и отдельно — их количество).`, draw(n),
        "Это нужно для C(n, k) mod p при n ≥ p: n!/(k!(n−k)!) = (произведения без p) · p^(степень). Если степень > 0 — ответ 0, иначе делим произведения без p.");
      F(`Теорема Вильсона: (p − 1)! ≡ −1 (mod p). Для p = ${p}: ${range(1, p).join("·")} = ${range(1, p).reduce((s, x) => s * x, 1)} ≡ ${mod(range(1, p).reduce((s, x) => s * x, 1), p)} = −1.`, draw(n),
        "Почему: у каждого числа 2..p−2 есть парный обратный, отличный от него самого; в произведении они сокращаются до 1. Остаются 1 и p − 1 ≡ −1.");
      let res = 1, N = n, level = 0;
      while (N > 1) {
        level++;
        const full = Math.floor(N / p);
        for (let r = 0; r < full; r++) F(`N = ${N}, строка ${r + 1}: ${range(r * p + 1, r * p + p).join("·")} без кратного ${(r + 1) * p} — это (p−1)! с точностью до сдвига ≡ −1.`, draw(N, r));
        let tail = 1; for (let v = 1; v <= N % p; v++) tail = (tail * v) % p;
        res = (res * (full % 2 ? p - 1 : 1) * tail) % p;
        F(`Хвост ${N % p} чисел даёт ${N % p}! ≡ ${tail}. Полные строки: (−1)^${full}. Итог уровня: ${res}.`, draw(N, "tail"));
        F(`Чёрные кратные ${p}·1, ${p}·2, …, ${p}·${full}: делим на ${p} и получаем 1, 2, …, ${full} — та же задача для N = ${full}.`, draw(N), level === 1 ? `Это рекурсия: n!_{без p} = (−1)^⌊n/p⌋ · (n mod p)! · (⌊n/p⌋)!_{без p}. Глубина log_p n.` : undefined);
        N = full;
      }
      F(`Ответ: ${n}! без множителей ${p} ≡ <b>${res}</b> (mod ${p}). Время O(p + log_p n) с предподсчётом факториалов до p.`, draw(n));
    },
  });

  def("discrete-logarithm", {
    kind: "шаги младенца/великана", input: "3 13 17", hint: "a b m: a^x ≡ b (mod m)",
    run(inp, F) {
      const [a, b, m] = nums(inp, [3, 13, 17]); const n = Math.ceil(Math.sqrt(m));
      const baby = range(n).map((j) => (Number(BigInt(b) * BigInt(pw(a, j, m)) % BigInt(m))));
      const an = pw(a, n, m), giant = range(1, n + 1).map((i) => pw(an, i, m));
      const draw = (gi, mj, note) => (g) => {
        I.title(g, `x = i·n − j, n = ⌈√m⌉ = ${n}: ищем a^(i·n) ≡ b · a^j`);
        I.table(g, [range(n), baby], { y: 90, cw: 56, ch: 40, rowHead: ["j", "b·a^j"], marks: mj >= 0 ? { ["1," + mj]: "black" } : {} });
        I.table(g, [range(1, n + 1), giant], { y: 250, cw: 56, ch: 40, rowHead: ["i", "a^(in)"], marks: gi >= 0 ? { ["1," + gi]: mj >= 0 ? "black" : "hatch" } : {} });
        note && I.caption(g, note, I.W / 2, 440);
      };
      F(`Шаги младенца: кладём b · a^j для j = 0..${n - 1} в хеш-таблицу.`, draw(-1, -1));
      for (let i = 0; i < n; i++) {
        const j = baby.indexOf(giant[i]);
        if (j >= 0) { F(`Шаг великана i = ${i + 1}: a^${(i + 1) * n} ≡ ${giant[i]} есть в таблице при j = ${j} → <b>x = ${(i + 1) * n} − ${j} = ${(i + 1) * n - j}</b>. Проверка: ${a}^${(i + 1) * n - j} mod ${m} = ${pw(a, (i + 1) * n - j, m)}.`, draw(i, j)); return; }
        F(`Шаг великана i = ${i + 1}: a^${(i + 1) * n} ≡ ${giant[i]} — в таблице нет.`, draw(i, -1));
      }
      F("Совпадений нет — решения не существует. Время и память O(√m).", draw(-1, -1));
    },
  });

  def("primitive-root-and-discrete-root", {
    kind: "таблица степеней", input: "13", hint: "простое p (до 19)",
    run(inp, F) {
      let p = Math.max(3, Math.min(19, nums(inp, [13])[0])); while (!isPrime(p)) p++;
      const T = range(1, p).map((g) => range(1, p).map((k) => pw(g, k, p)));
      const ord = (g) => range(1, p).find((k) => pw(g, k, p) === 1);
      const draw = (rows, marks) => (g) => { I.title(g, `g^k mod ${p}`); I.table(g, T.map((r, i) => (i < rows ? r : r.map(() => ""))), { y: 60, cw: Math.min(46, 680 / p), ch: Math.min(30, 380 / p), rowHead: range(1, p).map((x) => "g=" + x), colHead: range(1, p).map((k) => "k" + k), marks, size: 11 }); };
      F(`Выпишем степени каждого g по модулю ${p}. Порядок g — первая степень, равная 1.`, draw(0, {}),
        `По малой теореме Ферма g^(p−1) ≡ 1, поэтому степени повторяются с периодом, который делит p − 1 = ${p - 1}. Первообразный корень — такое g, у которого период ровно p − 1: его степени пробегают все ненулевые остатки.`);
      for (let g = 1; g < p; g++) { const o = ord(g); F(`g = ${g}: порядок ${o}${o === p - 1 ? " — <b>первообразный корень</b>" : ` (делит ${p - 1})`}.`, draw(g, Object.fromEntries(range(o).map((k) => [`${g - 1},${k}`, o === p - 1 ? "hatch" : "dots"])))); }
      const roots = range(1, p).filter((g) => ord(g) === p - 1), m = {};
      roots.forEach((g) => range(p - 1).forEach((k) => (m[`${g - 1},${k}`] = "hatch")));
      F(`Первообразные корни: ${roots.join(", ")}. Их ровно φ(${p - 1}) = ${roots.length}.`, draw(p, m));
      const qs = []; { let x = p - 1; for (let d = 2; d * d <= x; d++) if (x % d === 0) { qs.push(d); while (x % d === 0) x /= d; } if (x > 1) qs.push(x); }
      const g0 = roots[0];
      F(`Быстрая проверка без таблицы: g — корень ⇔ g^((p−1)/q) ≠ 1 для каждого простого q | ${p - 1} (q ∈ {${qs.join(", ")}}).`, draw(p, {}),
        "Если порядок g меньше p − 1, то он делит p − 1 и поэтому делит (p − 1)/q для некоторого простого q. Значит, достаточно проверить только эти несколько показателей. Корни встречаются часто, поэтому перебор g = 2, 3, … находит корень быстро.");
      qs.forEach((q) => F(`g = ${g0}: ${g0}^(${p - 1}/${q}) = ${g0}^${(p - 1) / q} ≡ ${pw(g0, (p - 1) / q, p)} ≠ 1 ✓.`, draw(p, { [`${g0 - 1},${(p - 1) / q - 1}`]: "black" })));
      F(`Зная один корень g, все остальные — g^k с gcd(k, ${p - 1}) = 1: ${roots.join(", ")}.`, draw(p, m));
      const A = 3 % p || 1, k = 2;
      const sols = range(1, p).filter((x) => pw(x, k, p) === A);
      F(`Дискретный корень: x^${k} ≡ ${A}. Пишем x = ${g0}^y и a = ${g0}^t — получаем ${k}·y ≡ t (mod ${p - 1}), линейное сравнение.`, draw(p, {}),
        "Логарифм a по основанию g находят шагами младенца и великана. После этого уравнение k·y ≡ t (mod p − 1) решается расширенным Евклидом — решений gcd(k, p − 1) или ни одного.");
      F(sols.length ? `Ответ: x ∈ {${sols.join(", ")}} (проверка: ${sols.map((x) => `${x}² ≡ ${pw(x, 2, p)}`).join(", ")}).` : `${A} не является квадратом по модулю ${p} — решений нет.`, draw(p, Object.fromEntries(sols.map((x) => [`${x - 1},${k - 1}`, "black"]))));
    },
  });

  def("montgomery-multiplication", {
    kind: "числа", input: "7 15 17", hint: "a b n (n нечётное, R = 2^5 = 32)",
    run(inp, F) {
      const [a, b, n] = nums(inp, [7, 15, 17]).map((x) => Math.trunc(x)); const R = 32;
      const nInv = range(R).find((x) => (n * x) % R === 1), np = mod(-nInv, R);
      const redc = (T) => { const m = ((T % R) * np) % R; const t = (T + m * n) / R; return [t >= n ? t - n : t, m, t]; };
      const lines = [];
      const draw = () => { const L = lines.slice(); return (g) => { I.title(g, "Умножение по модулю без деления: только умножения и сдвиги"); L.slice(-9).forEach((s, i, arr) => I.text(g, 70, 80 + i * 42, s, { anchor: "start", size: 16, bold: i === arr.length - 1 })); }; };
      const step = (s, cap, more) => { lines.push(s); F(cap, draw(), more); };
      F(`Нужно много раз считать x·y mod ${n}. Деление — самая медленная операция. Монтгомери заменяет его на сдвиги.`, draw(),
        "Идея: выбираем R = 2^k > n (здесь 2^5 = 32) и храним числа в «форме Монтгомери» x̄ = x·R mod n. Функция REDC(T) = T·R⁻¹ mod n считается без деления на n — только умножения, маски (mod R) и сдвиг (деление на R).");
      step(`R = 2^5 = ${R} > n = ${n}, gcd(R, n) = 1 (n нечётно)`, "Выбираем R — степень двойки больше n.");
      step(`n⁻¹ mod R = ${nInv},  n' = −n⁻¹ mod R = ${np}`, `Предподсчёт: n' такое, что n·n' ≡ −1 (mod R). Проверка: ${n}·${np} = ${n * np} ≡ ${(n * np) % R} = −1 mod ${R}.`);
      const aR = (a * R) % n, bR = (b * R) % n;
      step(`ā = ${a}·${R} mod ${n} = ${aR}`, `Переводим a = ${a} в форму Монтгомери.`);
      step(`b̄ = ${b}·${R} mod ${n} = ${bR}`, `Переводим b = ${b}.`);
      const T = aR * bR; const [cR, m1, t1] = redc(T);
      step(`T = ā·b̄ = ${T}  (= a·b·R² mod n в «форме»)`, "Перемножаем как обычные числа.");
      step(`m = (T mod R)·n' mod R = (${T % R}·${np}) mod ${R} = ${m1}`, "REDC, шаг 1: подбираем m, чтобы T + m·n делилось на R.", "T + m·n ≡ T + T·n'·n ≡ T − T ≡ 0 (mod R). Прибавление m·n не меняет остаток по модулю n, а делимость на R делает деление точным.");
      step(`t = (T + m·n) / R = (${T} + ${m1 * n}) / ${R} = ${t1}`, "REDC, шаг 2: деление на R = сдвиг вправо на 5 бит.");
      step(`t ${t1 >= n ? "≥" : "<"} n → c̄ = ${cR}`, `REDC, шаг 3: ${t1 >= n ? "одно вычитание n" : "вычитать не нужно"}. Результат < n.`, "t < 2n всегда (T < n·R и m < R), поэтому хватает одного условного вычитания.");
      const [c, m2, t2] = redc(cR);
      step(`REDC(c̄) = (${cR} + ${m2}·${n}) / ${R} = ${t2} → ${c}`, "Выход из формы Монтгомери: REDC(c̄) = c·R·R⁻¹ = c.");
      step(`Проверка: ${a}·${b} mod ${n} = ${(a * b) % n} ✓`, `${a}·${b} = ${a * b}, ${a * b} mod ${n} = ${(a * b) % n} — совпадает.`);
      const e = 13; let X = (1 * R) % n, B2 = aR; const bits = e.toString(2);
      step(`Степень ${a}^${e}: всё время внутри формы Монтгомери`, "Выгода видна при цепочке умножений: переводим один раз, внутри только REDC, выходим один раз.", "Так ускоряют Миллер–Рабин и ρ-Полларда для 64-битных n: в 2–3 раза быстрее, чем __int128 с делением.");
      for (const bt of bits) { X = redc(X * X)[0]; step(`квадрат: x̄ = REDC(x̄²) = ${X}`, "Возводим текущий результат в квадрат."); if (bt === "1") { X = redc(X * B2)[0]; step(`бит 1: x̄ = REDC(x̄·ā) = ${X}`, "Бит показателя равен 1 — домножаем на ā."); } }
      step(`${a}^${e} mod ${n} = REDC(${X}) = ${redc(X)[0]}  (проверка: ${pw(a, e, n)})`, `Выходим из формы: <b>${redc(X)[0]}</b>.`);
    },
  });

  def("fibonacci-numbers", {
    kind: "спираль", input: "10 | 150", hint: "сколько квадратов (до 10) | n для быстрого удвоения",
    run(inp, F) {
      const [k0, n0] = inp.split("|"); const K = Math.max(3, Math.min(10, nums(k0, [10])[0])); const N = Math.max(2, Math.min(200, Math.trunc(nums(n0, [150])[0]))); const f = [1, 1]; while (f.length < K) f.push(f[f.length - 1] + f[f.length - 2]);
      let x = 0, y = 0, w = 1, h = 1; const sq = [[0, 0, 1]];
      for (let i = 1; i < K; i++) { const s = f[i], d = i % 4; let sx, sy; if (d === 1) { sx = x + w; sy = y; w += s; } else if (d === 2) { sx = x; sy = y + h; h += s; } else if (d === 3) { sx = x - s; sy = y; x -= s; w += s; } else { sx = x; sy = y - s; y -= s; h += s; } sq.push([sx, sy, s]); }
      const draw = (k) => (g) => {
        I.title(g, "Квадраты со сторонами F(1), F(2), … складываются в прямоугольник F(k) × F(k+1)");
        const B = sq.slice(0, k); const minx = Math.min(...B.map((s) => s[0])), miny = Math.min(...B.map((s) => s[1])), maxx = Math.max(...B.map((s) => s[0] + s[2])), maxy = Math.max(...B.map((s) => s[1] + s[2]));
        const sc = Math.min(560 / (maxx - minx), 380 / (maxy - miny));
        B.forEach(([sx, sy, s], i) => I.box(g, 40 + (sx - minx) * sc, 60 + (sy - miny) * sc, s * sc, s * sc, s * sc > 22 ? s : "", { fill: i === k - 1 ? "hatch" : "white", size: Math.min(20, s * sc / 3) }));
        I.text(g, 640, 90, "F: " + f.slice(0, k).join(" "), { anchor: "start", size: 14 });
      };
      for (let k = 1; k <= K; k++) F(k < 3 ? "F(1) = F(2) = 1." : `F(${k}) = F(${k - 1}) + F(${k - 2}) = ${f[k - 1]}: новый квадрат приставляется к длинной стороне.`, draw(k),
        k === 4 ? "Прямоугольник из первых k квадратов имеет размеры F(k) × F(k+1). Отсюда тождество F(1)² + … + F(k)² = F(k)·F(k+1): площадь прямоугольника равна сумме площадей квадратов." : undefined);
      const fib = (n) => { if (n === 0) return [0n, 1n]; const [a, b] = fib(n >> 1); const c = a * (2n * b - a), d = a * a + b * b; return n & 1 ? [d, c + d] : [c, d]; };
      const bits = N.toString(2);
      const d2 = (k, val) => (g) => { I.title(g, `Быстрое удвоение: F(${N}), n = ${bits}₂`); I.array(g, bits.split(""), { y: 110, idx: false, label: "биты n", marks: Object.fromEntries(bits.split("").map((_, i) => [i, i < k ? "hatch" : i === k ? "black" : "white"])) }); if (val) V.lines(g, 120, 230, val, { size: 16 }); };
      F(`Считать F(${N}) сложением — ${N} шагов. Удвоение даёт O(log n): идём по битам n от старшего, поддерживая пару (F(m), F(m+1)).`, d2(-1),
        "Формулы удвоения: F(2m) = F(m)·(2F(m+1) − F(m)), F(2m+1) = F(m)² + F(m+1)². Из пары для m получаем пару для 2m или 2m + 1 — в зависимости от следующего бита. Это то же самое, что возведение матрицы [[1,1],[1,0]] в степень.");
      let m = 0;
      bits.split("").forEach((bt, i) => { m = m * 2 + +bt; const [a, b] = fib(m); F(`Бит ${bt}: m = ${m}. F(${m}) = ${a}, F(${m + 1}) = ${b}.`, d2(i, [`m = ${m}`, `F(m) = ${a}`, `F(m+1) = ${b}`])); });
      F(`F(${N}) = <b>${fib(N)[0]}</b> за ${bits.length} шагов.`, d2(bits.length, [`F(${N}) = ${fib(N)[0]}`]),
        "Полезные свойства: gcd(F(m), F(n)) = F(gcd(m, n)); период Пизано — F(n) mod m периодична с периодом ≤ 6m; F(n) ≈ φⁿ/√5, где φ = (1 + √5)/2.");
    },
  });

  def("balanced-ternary", {
    kind: "разряды", input: "2024", hint: "целое n",
    run(inp, F) {
      let n = Math.trunc(nums(inp, [2024])[0]); const orig = n; const digits = []; const rows = [];
      while (n !== 0) { const r = mod(n, 3); const d = r === 2 ? -1 : r; digits.push(d); rows.push([n, r, d === -1 ? "Z (−1)" : d, (n - d) / 3]); n = (n - d) / 3; }
      const sym = (d) => (d === -1 ? "Z" : String(d));
      const draw = (k, wt) => (g) => {
        I.title(g, "Сбалансированная троичная: цифры −1 (Z), 0, 1");
        if (wt === undefined) I.table(g, rows.slice(0, k), { x: 140, y: 60, cw: 120, ch: 34, colHead: ["n", "n mod 3", "цифра", "(n − d)/3"] });
        if (k === rows.length || wt !== undefined) { const s = digits.slice().reverse().map(sym); I.array(g, s, { y: wt !== undefined ? 90 : 380, cw: 54, idx: false, label: "запись", marks: wt !== undefined ? { [digits.length - 1 - wt]: "black" } : {} }); }
        if (wt !== undefined) { const L = [], Rr = []; digits.slice(0, wt + 1).forEach((d, i) => { if (d === 1) Rr.push(3 ** i); if (d === -1) L.push(3 ** i); }); I.text(g, 220, 260, "левая чаша: груз " + orig + (L.length ? " + " + L.join(" + ") : ""), { size: 15, bold: true }); I.text(g, 600, 260, "правая: " + (Rr.join(" + ") || "—"), { size: 15, bold: true }); }
      };
      F(`Запишем ${orig} цифрами −1, 0, 1 по основанию 3. Делим на 3 и смотрим на остаток.`, draw(0),
        "Обычная троичная система использует цифры 0, 1, 2. Если заменить 2 на 3 − 1, то есть «цифра −1 и перенос единицы в следующий разряд», получится запись без цифры 2. Отрицательные числа пишутся без знака минус.");
      for (let k = 1; k <= rows.length; k++) F(rows[k - 1][1] === 2 ? `${rows[k - 1][0]} mod 3 = 2 = 3 − 1: пишем Z (−1) и переносим +1: (${rows[k - 1][0]} + 1) / 3 = ${rows[k - 1][3]}.` : `${rows[k - 1][0]} mod 3 = ${rows[k - 1][1]} — цифра ${rows[k - 1][1]}, дальше ${rows[k - 1][3]}.`, draw(k));
      F(`${orig} = ${digits.slice().reverse().map(sym).join("")}. Проверка: Σ dᵢ·3ⁱ = ${digits.reduce((s, d, i) => s + d * Math.pow(3, i), 0)}.`, draw(rows.length));
      F(`Применение — взвешивание гирями 1, 3, 9, 27, … на двух чашах: цифра 1 — гиря на правой чаше, Z — на левой, вместе с грузом.`, draw(rows.length, -1),
        "Каждую гирю можно не брать (0), положить напротив груза (+1) или рядом с грузом (−1). Поэтому гирями 1, 3, …, 3^k можно уравновесить любой вес от 1 до (3^(k+1) − 1)/2, и разложение единственно.");
      digits.forEach((d, i) => F(`Гиря ${3 ** i}: цифра ${sym(d)} → ${d === 1 ? "на правую чашу" : d === -1 ? "на левую, к грузу" : "не нужна"}.`, draw(rows.length, i)));
      F(`Отрицание числа — просто заменить 1 ↔ Z: −${orig} = ${digits.slice().reverse().map((d) => sym(-d)).join("")}.`, draw(rows.length),
        "Сложение идёт столбиком с переносами −1, 0, 1. Округление до ближайшего — просто отбросить младшие разряды, без отдельной логики для «половины».");
    },
  });

  def("arbitrary-precision-arithmetic", {
    kind: "столбик", input: "4729 | 386", hint: "a | b: умножение в столбик (база 10 для наглядности)",
    run(inp, F) {
      const [a0, b0] = inp.split("|"); const A = (a0.match(/\d+/) || ["4729"])[0].slice(0, 6), B = ((b0 || "").match(/\d+/) || ["386"])[0].slice(0, 4);
      const a = A.split("").reverse().map(Number), b = B.split("").reverse().map(Number), c = Array(a.length + b.length).fill(0);
      const W = c.length;
      const draw = (k, carry, hi, hj) => { const C = c.slice(); return (g) => {
        I.title(g, "Цифры хранятся в обратном порядке (младшие первыми); база в коде — 10⁹");
        const pad = (arr) => range(W).map((i) => (W - 1 - i < arr.length ? arr[W - 1 - i] : ""));
        I.table(g, [pad(a), pad(b)], { y: 70, cw: 52, ch: 40, rowHead: ["a", "× b"], marks: { ...(hi >= 0 ? { ["0," + (W - 1 - hi)]: "hatch" } : {}), ...(hj >= 0 ? { ["1," + (W - 1 - hj)]: "hatch" } : {}) } });
        I.table(g, [pad(C)], { y: 200, cw: 52, ch: 40, rowHead: [carry ? "переносы" : "накопление"], marks: k >= 0 ? { ["0," + (W - 1 - k)]: "black" } : {} });
      }; };
      F(`Числа длиннее 64 бит храним массивом цифр, младшие — первыми. Умножим ${A} × ${B} в столбик.`, draw(-1, false, -1, -1),
        "Младшие цифры первыми — чтобы перенос шёл в сторону роста индексов, а длина могла увеличиться в конце массива. В реальном коде «цифра» — число до 10⁹, тогда произведение двух цифр помещается в long long.");
      for (let j = 0; j < b.length; j++) for (let i = 0; i < a.length; i++) { c[i + j] += a[i] * b[j]; F(`a[${i}]·b[${j}] = ${a[i]}·${b[j]} = ${a[i] * b[j]} → в разряд ${i + j}: c[${i + j}] = ${c[i + j]}.`, draw(i + j, false, i, j), i === 0 && j === 0 ? "Цифра a[i]·b[j] вносит вклад в разряд i + j — как в школьном столбике, где каждая следующая строка сдвинута на один разряд. Переносы можно делать в конце: накопленные суммы ещё помещаются в тип." : undefined); }
      for (let i = 0; i < W - 1; i++) { const cr = Math.floor(c[i] / 10); c[i + 1] += cr; c[i] %= 10; if (cr || i < 2) F(`Разряд ${i}: оставляем ${c[i]}, переносим ${cr} в разряд ${i + 1}.`, draw(i, true, -1, -1)); }
      F(`Результат ${A} × ${B} = <b>${c.slice().reverse().join("").replace(/^0+/, "") || 0}</b>. Время O(n·m).`, draw(-1, true, -1, -1),
        "Для чисел из 10⁵ цифр квадратичное умножение медленно — используют Карацубу (O(n^1.58)) или БПФ (O(n log n)). Деление длинного на короткое — один проход от старших разрядов с остатком.");
    },
  });

  function butterfly(g, n, stage, o = {}) {
    const L = Math.log2(n), x0 = 80, dx = 600 / L, y0 = 70, dy = 360 / (n - 1);
    const rev = (i) => parseInt(i.toString(2).padStart(L, "0").split("").reverse().join(""), 2);
    for (let s = 0; s < L; s++) {
      const half = 1 << s;
      for (let i = 0; i < n; i++) { const j = i ^ half; const act = s === stage; I.line(g, x0 + s * dx, y0 + i * dy, x0 + (s + 1) * dx, y0 + j * dy, { sw: act ? 2 : 1, color: act ? "#111" : "#aaa" }); I.line(g, x0 + s * dx, y0 + i * dy, x0 + (s + 1) * dx, y0 + i * dy, { sw: act ? 2 : 1, color: act ? "#111" : "#aaa" }); }
    }
    for (let s = 0; s <= L; s++) for (let i = 0; i < n; i++) I.node(g, x0 + s * dx, y0 + i * dy, s === 0 ? "a" + rev(i) : "", { r: 13, fill: s <= stage ? "hatch" : s === stage + 1 ? "black" : "white", size: 10 });
    I.text(g, x0 - 10, y0 - 30, "вход в порядке bit-reverse", { anchor: "start", size: 12, italic: true, serif: true });
    for (let s = 0; s < L; s++) I.text(g, x0 + (s + 0.5) * dx, y0 + 380, "длина " + (2 << s), { size: 12, bold: true });
    for (let i = 0; i < n; i++) I.text(g, x0 + L * dx + 22, y0 + i * dy, o.out ? o.out(i) : "A(w^" + i + ")", { anchor: "start", size: 12 });
  }

  def("fast-fourier-transform", {
    kind: "бабочки", input: "8", hint: "n (4, 8 или 16)",
    run(inp, F) {
      let n = nums(inp, [8])[0]; n = n >= 16 ? 16 : n >= 8 ? 8 : 4; const L = Math.log2(n);
      const rev = (i) => parseInt(i.toString(2).padStart(L, "0").split("").reverse().join(""), 2);
      const unit = (k, hl) => (g) => {
        const A = I.axes(g, { xr: [-1.4, 1.4], yr: [-1.4, 1.4], x: 240, y: 40, w: 340, h: 340, step: 0.5, ticks: false });
        I.fn(g, A, (x) => Math.sqrt(Math.max(0, 1 - x * x)), { dom: [-1, 1] }); I.fn(g, A, (x) => -Math.sqrt(Math.max(0, 1 - x * x)), { dom: [-1, 1] });
        range(n).forEach((j) => I.pt(g, A, Math.cos((2 * Math.PI * j) / n), Math.sin((2 * Math.PI * j) / n), { r: 6, fill: j === k ? "black" : hl && hl(j) ? "hatch" : "white", label: "w^" + j }));
      };
      F("Произведение многочленов = свёртка коэффициентов, наивно O(n²). БПФ переводит коэффициенты в значения в особых точках, там умножение поточечное — O(n).", unit(-1),
        "Многочлен степени < n однозначно задаётся значениями в n точках. Если знать значения A и B в 2n точках, то значения C = A·B — просто их произведения. Весь вопрос — как быстро перейти «коэффициенты → значения» и обратно. Точки берут особые — комплексные корни из единицы.");
      F(`Корни из единицы степени ${n}: w = e^(2πi/${n}), точки w⁰, w¹, …, w^${n - 1} на единичной окружности.`, unit(1),
        `Возведение в степень поворачивает точку по окружности: w^k — поворот на k·360°/${n}. Корни образуют правильный ${n}-угольник.`);
      F(`Их квадраты — корни степени ${n / 2}: (w^k)² = w^(2k), и w^k и w^(k + ${n / 2}) = −w^k дают один и тот же квадрат.`, unit(2, (j) => j % 2 === 0),
        "Это главный трюк: вместо n точек нужно только n/2 разных квадратов. Задача уменьшается вдвое на каждом уровне рекурсии.");
      F("A(x) = A₀(x²) + x·A₁(x²): A₀ — чётные коэффициенты, A₁ — нечётные. Каждый — многочлен вдвое меньшей степени.", (g) => butterfly(g, n, -1),
        "Например, a₀ + a₁x + a₂x² + a₃x³ = (a₀ + a₂x²) + x·(a₁ + a₃x²). Значения A₀ и A₁ нужны только в n/2 точках-квадратах — две задачи размера n/2 плюс O(n) работы: T(n) = 2T(n/2) + O(n) = O(n log n).");
      const swaps = range(n).filter((i) => i < rev(i));
      F(`Рекурсию разворачивают в цикл: сначала переставляем коэффициенты в порядке bit-reverse (номер с перевёрнутыми битами).`, (g) => butterfly(g, n, -1),
        `Например, при n = ${n} позиция 1 = ${(1).toString(2).padStart(L, "0")}₂ меняется местами с ${rev(1)} = ${rev(1).toString(2).padStart(L, "0")}₂. После перестановки элементы, которые в рекурсии попадают в одну подзадачу, стоят рядом.`);
      swaps.slice(0, 3).forEach((i) => F(`Меняем a${i} ↔ a${rev(i)}: ${i.toString(2).padStart(L, "0")} ↔ ${rev(i).toString(2).padStart(L, "0")}.`, (g) => butterfly(g, n, -1)));
      for (let s = 0; s < L; s++) {
        F(`Уровень ${s + 1}: бабочки длины ${2 << s} — пары (u, v) → (u + w·v, u − w·v).`, (g) => butterfly(g, n, s), s === 0 ? undefined : undefined);
        F(`Пример бабочки уровня ${s + 1}: u = a[i], v = w^k·a[i + ${1 << s}]; новые a[i] = u + v, a[i + ${1 << s}] = u − v — потому что w^(k + ${1 << s}) = −w^k для длины ${2 << s}.`, (g) => butterfly(g, n, s));
        F(`На уровне ${s + 1} ${n / 2} бабочек по O(1): всего ${n} операций. Корень w для длины ${2 << s} — w_${2 << s} = e^(2πi/${2 << s}).`, (g) => butterfly(g, n, s));
      }
      F(`Готово: значения A(w^k) для всех k. Уровней log₂ ${n} = ${L}, на каждом O(n): O(n log n).`, (g) => butterfly(g, n, L));
      F("Умножение: FFT(a), FFT(b), поэлементное произведение, обратное FFT — то же самое с w⁻¹ и делением на n.", (g) => butterfly(g, n, L),
        "Обратное преобразование — это БПФ с сопряжёнными корнями: матрица Фурье F удовлетворяет F·F̄ = n·E. Длину берут степенью двойки ≥ |a| + |b| − 1 и дополняют нулями.");
      F(`Почему w^(k + n/2) = −w^k: поворот на половину круга (180°) — это умножение на −1. Отсюда одна бабочка даёт два значения: A(w^k) и A(w^(k+n/2)).`, unit(-1));
      F("Ответ округляют до целых: с double точность ~10¹⁵, при больших коэффициентах — NTT или разбиение на части.", (g) => butterfly(g, n, L));
    },
  });

  def("number-theoretic-transform-and-convolution-modul", {
    kind: "свёртка", input: "1 2 3 4 5 6 7 | 2 1 3 1 2 1 4", hint: "коэффициенты a | b",
    run(inp, F) {
      const [a0, b0] = inp.split("|"); const a = nums(a0).slice(0, 7), b = nums(b0).slice(0, 7);
      const c = Array(a.length + b.length - 1).fill(0);
      const draw = (k) => { const C = c.slice(); return (g) => {
        I.title(g, "c[k] = Σ a[i]·b[j] по i + j = k — сумма по антидиагонали");
        const T = range(a.length).map((i) => range(b.length).map((j) => a[i] * b[j]));
        const marks = {}; range(a.length).forEach((i) => range(b.length).forEach((j) => { if (i + j === k) marks[i + "," + j] = "black"; else if (i + j < k) marks[i + "," + j] = "dots"; }));
        I.table(g, T, { x: 120, y: 70, cw: 52, ch: 40, rowHead: a.map((v) => "a=" + v), colHead: b.map((v) => "b=" + v), marks, size: 12 });
        I.array(g, C.map((v, i) => (i <= k ? v : null)), { y: 400, x: 80, cw: Math.min(52, 680 / C.length), label: "c" });
      }; };
      F("Свёртка: коэффициенты произведения многочленов. Таблица всех попарных произведений a[i]·b[j].", draw(-1),
        "Слагаемое a[i]·b[j] попадает в степень x^(i+j), то есть в c[i + j]. Клетки с одинаковой суммой i + j лежат на антидиагонали. Наивно — O(n·m) умножений.");
      for (let k = 0; k < c.length; k++) { range(a.length).forEach((i) => { const j = k - i; if (j >= 0 && j < b.length) c[k] += a[i] * b[j]; }); F(`c[${k}] = сумма антидиагонали i + j = ${k}: ${range(a.length).filter((i) => k - i >= 0 && k - i < b.length).map((i) => `${a[i]}·${b[k - i]}`).join(" + ")} = ${c[k]}.`, draw(k)); }
      F("NTT считает то же за O(n log n), но вместо комплексных корней из единицы — корни по простому модулю.", draw(c.length),
        "Нужен простой p, в котором есть корень из единицы степени 2^k: p = c·2^k + 1. Стандарт — 998244353 = 119·2²³ + 1 с первообразным корнем 3. Тогда w = 3^((p−1)/n) — корень степени n, и алгоритм БПФ работает дословно, только все операции по модулю p.");
      F("Корень для длины n = 16: w = 3^((998244353 − 1)/16) mod p. Тогда w^16 ≡ 1, а w^8 ≡ −1 — ровно как у комплексного корня.", draw(c.length));
      F("Обратное NTT: тот же алгоритм с w⁻¹ вместо w, в конце каждый элемент умножаем на n⁻¹ mod p.", draw(c.length));
      F("Плюс NTT: нет погрешностей округления. Минус: ответ получается по модулю p.", draw(c.length));
      F("Если нужен ответ по другому модулю (10⁹ + 7): три NTT по разным простым и КТО, или разбиение коэффициентов на половины по 15 бит с FFT.", draw(c.length));
      F(`Длина свёртки ${c.length}: дополняем до степени двойки ${1 << Math.ceil(Math.log2(c.length))}, иначе «циклическая» свёртка завернёт хвост в начало.`, draw(c.length),
        "БПФ на самом деле считает циклическую свёртку длины n: индексы складываются по модулю n. Если n ≥ |a| + |b| − 1, заворачиваться нечему, и циклическая свёртка совпадает с обычной.");
    },
  });

  def("operations-on-polynomials-and-formal-power-serie", {
    kind: "удвоение точности", input: "1 -1 -1", hint: "коэффициенты A(x) (A[0] ≠ 0): найдём 1/A(x)",
    run(inp, F) {
      const A = nums(inp, [1, -1, -1]).slice(0, 6); const N = 16;
      const inv = [1 / A[0]]; for (let k = 1; k < N; k++) { let s = 0; for (let i = 1; i <= Math.min(k, A.length - 1); i++) s += A[i] * inv[k - i]; inv.push(-s / A[0]); }
      const fmt = (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v.toFixed(2));
      const mulT = (P, Q, len) => range(len).map((k) => range(k + 1).reduce((s, i) => s + (P[i] || 0) * (Q[k - i] || 0), 0));
      const draw = (len, extra, lab) => (g) => {
        I.title(g, "Ньютон: B ← B·(2 − A·B) mod x^(2k): каждая итерация удваивает число верных коэффициентов");
        I.array(g, A.concat(Array(Math.max(0, 8 - A.length)).fill(0)), { y: 70, cw: 44, x: 120, label: "A" });
        I.array(g, range(N).map((i) => (i < len ? fmt(inv[i]) : "?")), { y: 180, cw: 42, x: 60, label: "B", marks: Object.fromEntries(range(len).map((i) => [i, i >= len / 2 && len > 1 ? "hatch" : "white"])), size: 12 });
        if (extra) I.array(g, extra.map(fmt), { y: 300, cw: 42, x: 60, label: lab, size: 12 });
      };
      F("Нужен ряд B = 1/A, то есть A·B = 1. Наивно коэффициенты B находят по одному.", draw(0),
        "Из A·B = 1: A[0]·B[0] = 1, а для k ≥ 1 сумма Σ A[i]·B[k−i] = 0, откуда B[k] = −(Σ_{i≥1} A[i]·B[k−i]) / A[0]. Это O(n²). Ньютон даёт O(n log n).");
      for (let k = 0; k < 5; k++) F(`Наивно: B[${k}] = ${fmt(inv[k])}.`, draw(k + 1));
      F("B₀ = 1 / A[0]: верен один коэффициент. Теперь — итерации Ньютона.", draw(1),
        "Если B верен по модулю x^k (первые k коэффициентов), то B′ = B·(2 − A·B) верен по модулю x^(2k). Доказательство: 1 − A·B′ = (1 − A·B)², а (1 − A·B) делится на x^k, значит квадрат делится на x^(2k).");
      for (let len = 2; len <= N; len *= 2) {
        const Bc = inv.slice(0, len / 2), AB = mulT(A, Bc, len);
        F(`Точность ${len / 2} → ${len}: считаем A·B mod x^${len}.`, draw(len / 2, AB, "A·B"), len === 2 ? "Произведение берём только по модулю x^(2k) — старшие коэффициенты не нужны. Каждое умножение делается через БПФ/NTT." : undefined);
        const T = AB.map((v, i) => (i === 0 ? 2 - v : -v));
        F(`2 − A·B: первый коэффициент 1, следующие ${len / 2 - 1} нулей, дальше «ошибка».`, draw(len / 2, T, "2 − AB"));
        F(`B ← B·(2 − A·B) mod x^${len}: верных коэффициентов теперь ${len} (заштрихованы новые).`, draw(len, mulT(Bc, T, len), "B·(2−AB)"));
      }
      F(`Для A = 1 − x − x² обратный ряд — числа Фибоначчи. T(n) = T(n/2) + O(n log n) = O(n log n).`, draw(N),
        "Тем же приёмом: деление многочленов с остатком (через обращение «перевёрнутого» делителя), ln A = ∫ A′/A, exp (Ньютон для ln B − A = 0), корень. Всё по модулю 998244353 через NTT.");
    },
  });

  def("continued-fractions-and-best-rational-approximat", {
    kind: "числовая прямая", input: "2.718281828", hint: "вещественное x > 0",
    run(inp, F) {
      const x = Math.abs(nums(inp, [Math.E])[0]) || Math.E; const a = [], rest = []; let y = x;
      for (let i = 0; i < 9; i++) { const ai = Math.floor(y + 1e-12); a.push(ai); rest.push(y); if (Math.abs(y - ai) < 1e-7) break; y = 1 / (y - ai); }
      const conv = []; let [p0, q0, p1, q1] = [1, 0, a[0], 1]; conv.push([p1, q1]);
      for (let i = 1; i < a.length; i++) { const p = a[i] * p1 + p0, q = a[i] * q1 + q0; conv.push([p, q]); [p0, q0, p1, q1] = [p1, q1, p, q]; }
      const draw = (k, showA) => (g) => {
        I.title(g, `x = [${a.slice(0, showA).join("; ")}${showA < a.length ? "; …" : ""}]: подходящие дроби по очереди с разных сторон от x`);
        const lo = Math.floor(x) - 0.2, hi = Math.floor(x) + 1.2;
        const A = I.axes(g, { xr: [lo, hi], yr: [0, Math.max(k, 0) + 2], x: 60, y: 40, w: 700, h: 340, grid: false });
        I.seg(g, A, x, 0, x, Math.max(k, 0) + 2, { sw: 2.5 }); I.text(g, A.X(x), 30, "x = " + x, { size: 13, bold: true });
        conv.slice(0, k + 1).forEach(([p, q], i) => { const v = p / q; if (v >= lo && v <= hi) I.pt(g, A, v, i + 1, { r: 6, fill: i === k ? "black" : "hatch", label: `${p}/${q}  (ошибка ${Math.abs(v - x).toExponential(1)})`, dx: v < x ? -10 : 10 }); });
      };
      F(`Разложим x = ${x} в цепную дробь: x = a₀ + 1/(a₁ + 1/(a₂ + …)).`, draw(-1, 0),
        "Это алгоритм Евклида для вещественных чисел: целую часть забираем как очередную цифру, а дробную часть «переворачиваем». Для рационального x процесс заканчивается, и цифры — это частные из алгоритма Евклида для числителя и знаменателя.");
      conv.forEach(([p, q], k) => {
        F(k === 0 ? `a₀ = ⌊x⌋ = ${a[0]}.` : `Остаток ${(rest[k - 1] - a[k - 1]).toFixed(6)} → 1/остаток = ${rest[k].toFixed(6)}, a${k} = ⌊${rest[k].toFixed(4)}⌋ = ${a[k]}.`, draw(k - 1, k + 1));
        F(k === 0 ? `Первая подходящая дробь ${p}/${q}.` : `p${k} = a${k}·p${k - 1} + p${k - 2} = ${p}, q${k} = ${q}. Дробь ${p}/${q} — ${p / q < x ? "меньше" : "больше"} x.`, draw(k, k + 1),
          k === 2 ? "Подходящие дроби чередуются: меньше x, больше x, меньше x… и каждая — лучшее приближение среди всех дробей со знаменателем не больше своего. Ошибка |x − p/q| < 1/(q·q_next) < 1/q²." : undefined);
      });
      F("Применения: лучшее рациональное приближение со знаменателем ≤ N, дробь со наименьшим знаменателем в интервале, суммы ⌊(a·i + b)/c⌋, решение x² − n·y² = 1 (Пелль).", draw(conv.length - 1, a.length),
        "Числа с большой цифрой aₖ приближаются особенно хорошо: у π цифра 292 даёт приближение 355/113 с ошибкой 2.7·10⁻⁷. Для e цифры идут по закономерности [2; 1, 2, 1, 1, 4, 1, 1, 6, …].");
    },
  });

  def("matrix-exponentiation", {
    kind: "матрицы", input: "1000", hint: "n: F(n) mod 10⁹+7 через [[1,1],[1,0]]^n",
    run(inp, F) {
      const n = Math.max(1, Math.min(1e9, Math.trunc(nums(inp, [1000])[0]))), MOD = 1000000007n;
      const mul = (A, B) => [[(A[0][0] * B[0][0] + A[0][1] * B[1][0]) % MOD, (A[0][0] * B[0][1] + A[0][1] * B[1][1]) % MOD], [(A[1][0] * B[0][0] + A[1][1] * B[1][0]) % MOD, (A[1][0] * B[0][1] + A[1][1] * B[1][1]) % MOD]];
      let R = [[1n, 0n], [0n, 1n]], P = [[1n, 1n], [1n, 0n]], e = n, k = 0;
      const draw = (bit) => { const r = R.map((x) => x.map(String)), p = P.map((x) => x.map(String)); return (g) => {
        I.title(g, "(F(n+1), F(n)) = M^n · (1, 0), M = [[1,1],[1,0]]  (mod 10⁹+7)");
        I.text(g, 190, 110, `M^(2^${k})`, { size: 16, italic: true, serif: true }); I.table(g, p, { x: 60, y: 130, cw: 130, ch: 50, size: 12, marks: bit ? { "0,0": "hatch", "0,1": "hatch", "1,0": "hatch", "1,1": "hatch" } : {} });
        I.text(g, 580, 110, "результат R", { size: 16, italic: true, serif: true }); I.table(g, r, { x: 450, y: 130, cw: 130, ch: 50, size: 12 });
        I.text(g, I.W / 2, 330, `n = ${n} = ${n.toString(2)}₂`, { size: 16, bold: true });
      }; };
      F("Рекуррента F(n) = F(n−1) + F(n−2) — это умножение вектора (F(n), F(n−1)) на матрицу M = [[1,1],[1,0]].", draw(false),
        "Любая линейная рекуррента порядка k записывается как умножение вектора из k последних членов на матрицу k×k. Тогда n-й член — это M^n, применённая к начальному вектору, а M^n считается бинарным возведением в степень за O(k³ log n).");
      F(`Возводим M в степень ${n} по битам: R копит произведение, M по очереди возводится в квадрат.`, draw(false));
      while (e) {
        const b = e & 1;
        if (b) R = mul(R, P);
        F(`Бит ${k} = ${b}: ${b ? `R ← R · M^(2^${k})` : "пропускаем"}.`, draw(!!b), k === 0 ? "Умножение матриц ассоциативно, поэтому M^n = ∏ M^(2^k) по единичным битам n — как с числами." : undefined);
        P = mul(P, P); e = Math.floor(e / 2); k++;
        if (e) F(`M^(2^${k}) = (M^(2^${k - 1}))².`, draw(false));
      }
      F(`F(${n}) mod 10⁹+7 = R[0][1] = <b>${R[0][1]}</b>. O(k³ log n) для рекурренты порядка k.`, draw(false),
        "Тот же приём: число путей длины n в графе (степень матрицы смежности), рекурренты с константой (добавить 1 в вектор), DP с переходами, не зависящими от шага. Для k > 50 используют Берлекэмпа–Мэсси + умножение многочленов по модулю.");
    },
  });

  def("xor-basis", {
    kind: "биты", input: "13 7 10 6 3 9 21 28 17 5 30 11", hint: "числа (до 31)",
    run(inp, F) {
      const xs = nums(inp).slice(0, 14).map((x) => Math.max(0, Math.min(31, Math.floor(x)))), B = 5, basis = Array(B).fill(0);
      const bits = (x) => x.toString(2).padStart(B, "0").split("");
      const draw = (cur) => { const b = basis.slice(); return (g) => {
        I.title(g, "basis[i] — вектор со старшим битом i (Гаусс над GF(2))");
        I.table(g, b.map((v, i) => (v ? [...bits(v), "= " + v] : ["", "", "", "", "", "пусто"])).reverse(), { x: 140, y: 80, cw: 56, ch: 46, rowHead: range(B).map((i) => "бит " + (B - 1 - i)), colHead: ["16", "8", "4", "2", "1", ""], fillFn: (r, c, v) => (v === "1" ? "hatch" : null) });
        if (cur) V.lines(g, 560, 110, cur, { size: 14 });
      }; };
      F("XOR-базис хранит набор чисел, через XOR которых выражается любое число из исходного множества. Числа — векторы из битов, XOR — сложение векторов.", draw(),
        "Это метод Гаусса над полем из двух элементов. basis[i] — число со старшим битом i. Вставка: идём по битам x от старшего; если бит i есть и basis[i] занят — x ^= basis[i] (убираем этот бит); если свободен — x становится новым базисным вектором.");
      for (const x0 of xs) {
        let x = x0; const log = [`вставка ${x0} = ${bits(x0).join("")}`];
        for (let i = B - 1; i >= 0; i--) { if (!(x >> i & 1)) continue; if (!basis[i]) { basis[i] = x; log.push(`бит ${i} свободен → basis[${i}] = ${x}`); break; } log.push(`бит ${i}: ${x} ⊕ ${basis[i]} = ${x ^ basis[i]}`); x ^= basis[i]; }
        F(`Вставка ${x0}: ${x === 0 ? "свелась к 0 — число <b>линейно зависимо</b> (выражается через базис), базис не меняется." : `новый вектор с битом ${Math.floor(Math.log2(basis.indexOf(x) >= 0 ? 2 ** basis.indexOf(x) : 1))}.`}`, draw(log),
          x === 0 && x0 ? "Число стало 0 — значит, оно уже равно XOR некоторых базисных векторов. Размер базиса не превышает число бит (здесь 5), поэтому вставка всегда O(log C)." : undefined);
      }
      const r = basis.filter(Boolean).length;
      F(`Размер базиса r = ${r}: различных XOR подмножеств ровно 2^${r} = ${1 << r}.`, draw(),
        "Каждое достижимое значение получается ровно 2^(n − r) способами (n — сколько чисел вставили). Отсюда ответы на задачи о количестве подмножеств с заданным XOR.");
      let mx = 0;
      for (let i = B - 1; i >= 0; i--) { const take = basis[i] && (mx ^ basis[i]) > mx; if (take) mx ^= basis[i]; F(`Максимум XOR, бит ${i}: ${basis[i] ? (take ? `берём basis[${i}] = ${basis[i]} → ${mx}` : `${mx} ⊕ ${basis[i]} не больше — не берём`) : "базисного вектора нет"}.`, draw([`текущий максимум ${mx}`])); }
      F(`Максимальный XOR подмножества = <b>${mx}</b> (жадно от старших битов).`, draw([`максимум ${mx}`]),
        "Жадность верна: старший бит важнее всех младших вместе взятых, а basis[i] — единственный вектор, который может поменять бит i, не трогая старшие. Так же ищут k-й по величине XOR (приведя базис к ступенчатому виду).");
    },
  });

  def("prefix-sums-of-number-theoretic-functions", {
    kind: "значения n/i", input: "100", hint: "n (до 100): π(n) методом Люси",
    run(inp, F) {
      const n = Math.max(10, Math.min(100, nums(inp, [100])[0]));
      const vs = [...new Set(range(1, n + 1).map((i) => Math.floor(n / i)))].sort((a, b) => b - a);
      const S = Object.fromEntries(vs.map((v) => [v, v - 1]));
      const draw = (changed, cur) => { const s = { ...S }; return (g) => {
        I.title(g, `Храним S(v) = #кандидатов ≤ v только для v = ⌊${n}/i⌋ (их ${vs.length} ≈ 2√n)`);
        I.table(g, [vs, vs.map((v) => s[v])], { y: 120, cw: Math.min(52, 740 / vs.length), ch: 44, rowHead: ["v", "S(v)"], marks: { ...Object.fromEntries(changed.map((v) => ["1," + vs.indexOf(v), "hatch"])), ...(cur ? { ["1," + vs.indexOf(cur)]: "black" } : {}) }, size: 12 });
      }; };
      F(`Нужно π(${n}) — количество простых до ${n}. Для n ~ 10¹¹ решето не помещается в память, а метод Люси работает за O(n^(3/4)).`, draw([]),
        `Ключевое наблюдение: в формулах встречаются только значения ⌊n/i⌋, а различных таких чисел всего около 2√n. Для n = ${n}: ${vs.join(", ")}.`);
      F("Сначала S(v) = v − 1: «кандидатами» считаем все числа 2..v. Дальше будем вычёркивать составные, как в решете.", draw(vs));
      for (let p = 2; p * p <= n; p++) {
        if (S[p] === S[p - 1]) continue;
        const sp = S[p - 1], ch = [];
        F(`p = ${p} простое (S(${p}) > S(${p - 1})). Вычёркиваем числа, у которых наименьший простой делитель ${p}.`, draw([]), p === 2 ? "Из S(v) убираем числа вида p·m, где m ≤ v/p и у m нет простых делителей меньше p. Таких ровно S(⌊v/p⌋) − S(p − 1): кандидаты до v/p минус простые меньше p." : undefined);
        let shown = 0;
        for (const v of vs) { if (v < p * p) break; const old = S[v], dlt = S[Math.floor(v / p)] - sp; S[v] -= dlt; ch.push(v); if (shown < 2) { shown++; F(`S(${v}) −= S(⌊${v}/${p}⌋) − S(${p - 1}) = ${S[Math.floor(v / p)] + (Math.floor(v / p) === v ? dlt : 0)} − ${sp}: ${old} → ${S[v]}.`, draw(ch.slice(), v)); } }
        F(`Остальные v ≥ ${p * p} обновлены так же (${ch.length} значений). Значения v < ${p}² = ${p * p} не меняются.`, draw(ch));
      }
      F(`π(${n}) = S(${n}) = <b>${S[n]}</b>.`, draw([n]),
        "Порядок обновлений важен: v идут по убыванию, чтобы S(⌊v/p⌋) ещё было значением с предыдущего шага. Так же считают сумму простых (S(v) = 2 + 3 + … кандидатов), а через свёртки Дирихле — суммы φ и μ (Мертенс) за O(n^(2/3)).");
      F(`Проверка решетом: простых до ${n} — ${range(2, n + 1).filter(isPrime).length} ✓.`, draw([n]));
    },
  });
})();

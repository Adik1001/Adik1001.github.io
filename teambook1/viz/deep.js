// TEAMBOOK/01 — deeper walkthroughs.
// 1) Re-written visualizations for algorithms that had only a few coarse steps.
// 2) "Разбор шага" notes (V.note) on the steps of other algorithms that actually need an explanation.
(function () {
  const I = window.Ink, def = V.def, nums = V.nums, range = V.range, note = V.note;
  const big = (x) => BigInt(Math.trunc(x));
  const md = (a, m) => ((a % m) + m) % m;
  const pw = (a, e, m) => { let r = 1n, b = big(md(a, m)), M = big(m), E = big(e); while (E > 0n) { if (E & 1n) r = (r * b) % M; b = (b * b) % M; E >>= 1n; } return Number(r); };
  const mul = (a, b, m) => Number((big(a) * big(b)) % big(m));
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const bin = (x, w) => x.toString(2).padStart(w || 1, "0");
  const lowbit = (x) => x & -x;
  const INF = "∞";
  // tree object from a parent array (-1 = root); f(v) may add fill/sub/top/edgeBold
  function ptree(par, f) {
    const nodes = par.map((_, i) => ({ id: i, label: i, ch: [] })); let root = nodes[0];
    par.forEach((p, i) => { if (p < 0 || p === i) root = nodes[i]; else if (nodes[p]) nodes[p].ch.push(nodes[i]); });
    nodes.forEach((nd) => Object.assign(nd, (f && f(nd.id)) || {}));
    return root;
  }

  // ===================================================================== rewrites

  // ---- binary search: one step to pick mid, one step to move the bound
  def("binary-search", {
    kind: "массив + предикат", input: "1 3 4 4 7 9 11 15 18 21 25 30 | 11", hint: "отсортированный массив | x: найти lower_bound",
    run(inp, F) {
      const [a0, x0] = inp.split("|"); const a = nums(a0, [1, 3, 5]).slice(0, 14).sort((p, q) => p - q), x = nums(x0, [11])[0], n = a.length;
      const draw = (lo, hi, mid, reveal) => (g) => {
        I.title(g, `lower_bound(${x}): lo — последнее «нет», hi — первое «да»`);
        const m = {}; for (let i = 0; i < n; i++) m[i] = i <= lo ? "dots" : i >= hi ? "hatch" : undefined; if (mid >= 0) m[mid] = "black";
        const ptr = {}; if (lo >= 0) ptr[lo] = "lo"; if (hi < n) ptr[hi] = "hi"; if (mid >= 0) ptr[mid] = "mid";
        I.array(g, a, { y: 120, marks: m, ptr });
        I.array(g, a.map((v) => (v >= x ? "да" : "нет")), { y: 290, idx: false, label: `a[i] ≥ ${x}?`, marks: Object.fromEntries(a.map((v, i) => [i, reveal || i <= lo || i >= hi || i === mid ? (v >= x ? "gray" : "white") : "light"])) });
      };
      F(`Ищем первый индекс, где a[i] ≥ ${x}. Нижний ряд — ответы этого вопроса: сначала только «нет», потом только «да».`, draw(-1, n, -1, true),
        "Бинпоиск ищет <b>границу монотонного предиката</b>, а не «число в массиве». Если ответы выглядят как нет…нет да…да, границу можно найти за O(log n). Так же решают «минимальное k, при котором можно…» — бинпоиск по ответу: вместо a[i] ≥ x проверяют ok(k).");
      let lo = -1, hi = n, k = 0;
      F(`Стражи: lo = −1 («нет» левее массива), hi = ${n} («да» правее). Бледные клетки ещё не проверены.`, draw(lo, hi, -1),
        "<b>Инвариант</b>: в lo ответ «нет», в hi — «да». Индексы −1 и n никогда не читаются — это воображаемые клетки, поэтому крайние случаи (все меньше x или все ≥ x) не требуют отдельного кода. Цикл идёт, пока hi − lo > 1, то есть пока между ними есть непроверенная клетка.");
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1, ok = a[mid] >= x; k++;
        F(`Итерация ${k}: mid = ⌊(${lo} + ${hi}) / 2⌋ = ${mid}. Спрашиваем: a[${mid}] = ${a[mid]} ≥ ${x}?`, draw(lo, hi, mid),
          k === 1 ? "Пока hi − lo ≥ 2, середина лежит строго внутри: lo < mid < hi. Значит, каждая итерация сужает отрезок и цикл конечен. Вариант while (lo < hi) с mid = (lo + hi) / 2 и lo = mid легко зацикливается — стражи и условие hi − lo > 1 от этого избавляют." : undefined);
        if (ok) hi = mid; else lo = mid;
        F(`${ok ? "Да" : "Нет"} → ${ok ? "hi" : "lo"} = ${mid}. ${ok ? "Правее mid тоже «да» — ответ не правее mid." : "Левее mid тоже «нет» — ответ правее mid."} Непроверенных клеток: ${hi - lo - 1}.`, draw(lo, hi, -1));
      }
      F(`hi − lo = 1 — непроверенных клеток нет. Ответ <b>hi = ${hi}</b>${hi < n ? ` (a[${hi}] = ${a[hi]})` : " — все элементы меньше x"}. Проверок: ${k} вместо ${n}.`, draw(lo, hi, -1, true),
        `Проверок ровно ⌈log₂(n + 1)⌉ = ${Math.ceil(Math.log2(n + 1))}: каждая делит непроверенный кусок пополам. upper_bound — то же самое с вопросом a[i] > x. Для вещественного ответа делают фиксированное число итераций (60–100), а не сравнивают hi − lo с eps.`);
    },
  });

  // ---- baby-step giant-step: every baby step and every giant step
  def("discrete-logarithm", {
    kind: "шаги младенца / великана", input: "3 13 17", hint: "a b m: a^x ≡ b (mod m), gcd(a, m) = 1",
    run(inp, F) {
      let [a, b, m] = nums(inp, [3, 13, 17]).map((v) => Math.trunc(v)); m = Math.max(2, Math.min(m, 400)); a = md(a, m); b = md(b, m);
      const n = Math.ceil(Math.sqrt(m));
      const baby = range(n + 1).map((j) => mul(b, pw(a, j, m), m)), an = pw(a, n, m), giant = range(1, n + 1).map((i) => pw(an, i, m));
      const draw = (bj, gi, hitJ) => (g) => {
        I.title(g, `${a}^x ≡ ${b} (mod ${m}); x = i·n − j, n = ⌈√m⌉ = ${n}`);
        const bm = {}; if (bj > 0 && bj <= n + 1 && gi < 0) bm["1," + (bj - 1)] = "hatch"; if (hitJ >= 0) bm["1," + hitJ] = "black";
        I.table(g, [range(n + 1), baby.map((v, j) => (j < bj ? v : ""))], { y: 80, cw: Math.min(56, 700 / (n + 1)), ch: 40, rowHead: ["j", "b·a^j"], marks: bm });
        const gm = {}; if (gi >= 0) gm["1," + gi] = hitJ >= 0 ? "black" : "hatch";
        I.table(g, [range(1, n + 1), giant.map((v, i) => (i <= gi ? v : ""))], { y: 260, cw: Math.min(56, 700 / (n + 1)), ch: 40, rowHead: ["i", "a^(i·n)"], marks: gm });
      };
      F(`Решаем ${a}^x ≡ ${b} (mod ${m}). Перебор x = 0, 1, 2, … — это O(m) шагов. Разобьём x на две части и встретимся посередине: O(√m).`, draw(0, -1, -1),
        `Запишем x = i·n − j, где n = ⌈√m⌉ = ${n}, i ∈ [1, n], j ∈ [0, n]. Такие x покрывают 0 … n² ≥ m − 1, а ответ (если он есть) лежит в [0, m − 2]. Тогда a^x ≡ b ⇔ a^(i·n) ≡ b·a^j: слева только i, справа только j. Считаем все правые части, кладём в хеш-таблицу и ищем в ней левые.`);
      for (let j = 0; j <= n; j++)
        F(`Шаг младенца j = ${j}: b·a^${j} ≡ ${baby[j]} — кладём в таблицу: значение ${baby[j]} → j = ${j}.`, draw(j + 1, -1, -1),
          j === n ? "Если одно и то же значение встретилось при разных j, храните <b>наибольшее</b> j: при том же i ответ x = i·n − j получится меньше." : undefined);
      for (let i = 0; i < n; i++) {
        const j = baby.lastIndexOf(giant[i]);
        if (j >= 0) {
          const x = (i + 1) * n - j;
          F(`Шаг великана i = ${i + 1}: a^${(i + 1) * n} ≡ ${giant[i]} — есть в таблице при j = ${j}! x = ${i + 1}·${n} − ${j} = <b>${x}</b>. Проверка: ${a}^${x} mod ${m} = ${pw(a, x, m)}.`, draw(n + 1, i, j),
            "Первое найденное i даёт наименьший ответ: x растёт вместе с i, а внутри одного i мы взяли наибольшее j. Итого O(√m) умножений и O(√m) памяти; с std::map — O(√m log m). Если gcd(a, m) ≠ 1, сначала нужна редукция — она есть в коде тимбука.");
          return;
        }
        F(`Шаг великана i = ${i + 1}: a^${(i + 1) * n} ≡ ${giant[i]} — в таблице нет, идём дальше.`, draw(n + 1, i, -1),
          i === 0 ? `Каждый шаг великана прыгает сразу на n = ${n} степеней вперёд: a^(i·n) = a^((i−1)·n) · a^n. Поэтому шагов великана тоже не больше n.` : undefined);
      }
      F("Ни одно значение не совпало — решения нет.", draw(n + 1, n - 1, -1));
    },
  });

  // ---- extended Euclid: the table going down, then the coefficients coming back up
  def("gcd-lcm-and-the-extended-euclidean-algorithm", {
    kind: "таблица Евклида", input: "240 46", hint: "a b",
    run(inp, F) {
      let [A, B] = nums(inp, [240, 46]).map((v) => Math.abs(Math.trunc(v))); if (!A && !B) A = 1; A = Math.min(A, 1e9); B = Math.min(B, 1e9);
      const rows = []; { let a = A, b = B; for (;;) { rows.push({ a, b, q: b ? Math.floor(a / b) : null }); if (!b) break; [a, b] = [b, a % b]; } }
      const K = rows.length, G = rows[K - 1].a;
      const draw = (shown, from, cur) => (g) => {
        I.title(g, "Расширенный Евклид: a·x + b·y = gcd(a, b)");
        const cells = rows.slice(0, shown).map((r, i) => [r.a, r.b, r.q === null ? "—" : r.q, i >= from ? r.x : "", i >= from ? r.y : ""]);
        const marks = {}; if (cur >= 0) for (let c = 0; c < 5; c++) marks[cur + "," + c] = "black"; if (cur + 1 < shown && from <= cur + 1 && cur >= 0) for (let c = 3; c < 5; c++) marks[cur + 1 + "," + c] = "dots";
        if (from >= shown) for (let c = 0; c < 3; c++) marks[shown - 1 + "," + c] = "hatch";
        I.table(g, cells, { y: 60, cw: 92, ch: Math.min(40, 380 / K), colHead: ["a", "b", "q = ⌊a/b⌋", "x", "y"], marks, size: 14 });
      };
      F(`Ищем gcd(${A}, ${B}) и коэффициенты x, y: ${A}·x + ${B}·y = gcd.`, draw(1, K, -1),
        "Евклид: gcd(a, b) = gcd(b, a mod b), потому что общие делители пар (a, b) и (b, a − q·b) одинаковы. Каждые два шага числа уменьшаются хотя бы вдвое — шагов O(log min(a, b)).");
      for (let i = 1; i < K; i++) {
        const p = rows[i - 1];
        F(`${p.a} = ${p.q}·${p.b} + ${p.a % p.b} → переходим к паре (${rows[i].a}, ${rows[i].b}).`, draw(i + 1, K, -1));
      }
      rows[K - 1].x = 1; rows[K - 1].y = 0;
      F(`b = 0, значит gcd = <b>${G}</b>. Для пары (${G}, 0) решение очевидно: ${G}·1 + 0·0 = ${G}.`, draw(K, K - 1, K - 1),
        "Дальше идём по таблице снизу вверх и в каждой строке выражаем решение через решение строки под ней. Так работает рекурсивная версия из тимбука: сначала рекурсия до b = 0, потом пересчёт на выходе.");
      for (let i = K - 2; i >= 0; i--) {
        const r = rows[i], nx = rows[i + 1]; r.x = nx.y; r.y = nx.x - r.q * nx.y;
        F(`Строка (${r.a}, ${r.b}): x = y′ = ${r.x}, y = x′ − q·y′ = ${nx.x} − ${r.q}·${nx.y} = ${r.y}.`, draw(K, i, i),
          i === K - 2 ? "Под нами решение b·x′ + (a mod b)·y′ = g. Подставим a mod b = a − q·b: b·x′ + (a − q·b)·y′ = a·y′ + b·(x′ − q·y′). Поэтому новая пара — (y′, x′ − q·y′)." : undefined);
      }
      const x = rows[0].x, y = rows[0].y;
      F(`Готово: ${A}·(${x}) + ${B}·(${y}) = ${A * x + B * y}. НОК = ${A} / ${G} · ${B} = ${G ? (A / G) * B : 0}.`, draw(K, 0, 0),
        `Все решения: x + k·${B / G || 0}, y − k·${A / G || 0}. Если gcd(a, m) = 1, то x из a·x + m·y = 1 — это обратный элемент a⁻¹ (mod m). НОК пишут как a / g * b: сначала деление, иначе переполнение.`);
    },
  });

  // ---- Miller–Rabin: the squaring chain for every base
  def("primality-trial-division-and-miller-rabin", {
    kind: "свидетели", input: "561", hint: "нечётное n (до 10⁶)",
    run(inp, F) {
      let n = Math.trunc(nums(inp, [561])[0]); n = Math.max(5, Math.min(n, 1e6)); if (n % 2 === 0) n++;
      let d = n - 1, s = 0; while (d % 2 === 0) { d /= 2; s++; }
      const bases = [2, 3, 5, 7].filter((a) => a < n), rows = [];
      const lab = (v) => (v === n - 1 ? "−1" : String(v));
      const draw = (hl) => (g) => {
        I.title(g, `n = ${n}, n − 1 = ${d}·2^${s}: смотрим на a^d, a^(2d), …, a^(n−1)`);
        if (!rows.length) { I.array(g, [n - 1, d, s], { y: 180, idx: false, cw: 120, ch: 50, marks: { 1: "hatch", 2: "hatch" } }); I.text(g, 410, 260, "n − 1          d            s", { size: 13, color: "#555" }); return; }
        const cells = rows.map((r) => [r.a, ...range(s + 1).map((k) => (k < r.vals.length ? lab(r.vals[k]) : ""))]);
        const marks = {}; if (hl) marks[hl[0] + "," + (hl[1] + 1)] = hl[2] || "black";
        rows.forEach((r, i) => r.vals.forEach((v, k) => { if (v === n - 1 && !marks[i + "," + (k + 1)]) marks[i + "," + (k + 1)] = "hatch"; }));
        I.table(g, cells, { y: 80, cw: Math.min(96, 640 / (s + 2)), ch: 42, colHead: ["a", ...range(s + 1).map((k) => (k ? `a^(${2 ** k}d)` : "a^d"))], marks, size: 13 });
      };
      F(`Проверим n = ${n} на простоту. Пробное деление до √n стоит O(√n); тест Миллера–Рабина — O(k·log n) для k баз.`, draw(),
        "Тест Ферма: если n простое, то a^(n−1) ≡ 1. Но есть числа Кармайкла (561 = 3·11·17), которые проходят его для всех взаимно простых a. Миллер–Рабин добавляет вторую проверку: в поле по простому модулю x² ≡ 1 только при x ≡ ±1.");
      F(`Выделяем степень двойки: n − 1 = ${n - 1} = ${d} · 2^${s}. Тогда a^(n−1) получается из a^d за ${s} возведений в квадрат.`, draw(),
        "Последовательность a^d, a^(2d), a^(4d), …, a^(n−1): каждое следующее — квадрат предыдущего. Если n простое, она либо начинается с 1, либо где-то содержит −1 (и дальше одни единицы).");
      let verdict = true, done = false;
      for (const a of bases) {
        const r = { a, vals: [pw(a, d, n)] }; rows.push(r); const i = rows.length - 1;
        if (r.vals[0] === 1 || r.vals[0] === n - 1) { F(`База ${a}: a^d = ${a}^${d} ≡ ${lab(r.vals[0])} — цепочка сразу хорошая, база не опровергает простоту.`, draw([i, 0, "hatch"])); continue; }
        F(`База ${a}: a^d = ${a}^${d} mod ${n} = ${r.vals[0]}. Это не ±1 — возводим в квадрат и ждём −1.`, draw([i, 0]));
        let ok = false;
        for (let k = 1; k <= s; k++) {
          const prev = r.vals[k - 1], cur = mul(prev, prev, n); r.vals.push(cur);
          if (cur === n - 1 && k < s) { F(`${prev}² mod ${n} = −1 (то есть ${n - 1}). Дальше будут только единицы — база ${a} «за» простоту.`, draw([i, k, "hatch"])); ok = true; break; }
          if (cur === 1) {
            const f = gcd(prev - 1, n);
            F(`${prev}² mod ${n} = 1, но ${prev} ≢ ±1 — <b>нетривиальный корень из единицы</b>. n составное.`, draw([i, k]),
              `В поле по простому модулю x² − 1 = (x − 1)(x + 1) ≡ 0 возможно только при x ≡ ±1. Мы нашли другой корень, значит n не простое. Заодно получили делитель: gcd(${prev} − 1, ${n}) = ${f}${f > 1 && f < n ? ` (${n} = ${f}·${n / f})` : ""}.`);
            verdict = false; done = true; break;
          }
          F(`${prev}² mod ${n} = ${cur}.`, draw([i, k]));
        }
        if (done) break;
        if (!ok) { F(`Дошли до a^(n−1) = ${r.vals[r.vals.length - 1]} ≠ 1 — n не проходит даже тест Ферма по базе ${a}. Составное.`, draw([i, s])); verdict = false; break; }
      }
      F(verdict ? `Все базы ${bases.join(", ")} согласны: n = ${n} <b>простое</b> (для n < 3,2·10⁹ этих баз достаточно).` : `Итог: n = ${n} <b>составное</b>. База ${rows[rows.length - 1].a} — свидетель.`, draw(),
        "Для n < 3,4·10¹⁴ хватает баз 2, 3, 5, 7, 11, 13, 17; для всех 64-битных — семь особых баз из кода тимбука. Умножение по модулю 64-битных чисел — через __int128 или mulmod, иначе переполнение.");
    },
  });

  // ---- sieve: confirm each prime, then cross its multiples starting at p²
  def("sieve-of-eratosthenes-segmented-sieve", {
    kind: "решето", input: "100", hint: "N (до 120)",
    run(inp, F) {
      const N = Math.max(10, Math.min(120, Math.trunc(nums(inp, [100])[0])));
      const comp = Array(N + 1).fill(0), primes = []; // comp[i] = step number when crossed
      const C = 10, R = Math.ceil(N / C);
      const draw = (cur, fresh, final) => { const cc = comp.slice(), pr = primes.slice(); return (g) => {
        I.title(g, `Решето Эратосфена до ${N}`);
        const cells = range(R).map((r) => range(C).map((c) => { const v = r * C + c + 1; return v <= N ? v : ""; }));
        const marks = {};
        for (let v = 1; v <= N; v++) { const k = Math.floor((v - 1) / C) + "," + ((v - 1) % C); if (v === 1) marks[k] = "light"; else if (v === cur) marks[k] = "black"; else if (fresh && fresh.includes(v)) marks[k] = "hatch"; else if (cc[v]) marks[k] = "light"; else if (pr.includes(v) || final) marks[k] = "gray"; }
        I.table(g, cells, { y: 50, cw: 54, ch: Math.min(40, 400 / R), marks, size: 14 });
      }; };
      F(`Выписываем числа 2…${N}. Пока ни одно не вычеркнуто — все кандидаты в простые.`, draw(),
        "Идея: каждое составное число имеет простой делитель. Вычеркнем кратные каждого простого — останутся только простые. Проверять делимость каждого числа не нужно.");
      let first = true;
      for (let p = 2; p * p <= N; p++) {
        if (comp[p]) continue;
        primes.push(p);
        F(`${p} не вычеркнуто ни одним меньшим числом — значит, ${p} простое.`, draw(p), first ? "Если p не вычеркнуто, ни одно простое меньше p его не делит. А любой делитель p в [2, p − 1] имел бы простой делитель меньше p — значит, делителей нет, p простое." : undefined);
        const fresh = []; for (let j = p * p; j <= N; j += p) if (!comp[j]) { comp[j] = p; fresh.push(j); }
        F(`Вычёркиваем кратные ${p}, начиная с ${p}² = ${p * p}: ${fresh.slice(0, 12).join(", ")}${fresh.length > 12 ? ", …" : ""} (${fresh.length} новых).`, draw(p, fresh),
          first ? "Почему с p², а не с 2p: кратные k·p при k < p уже вычеркнуты простым делителем числа k. Поэтому внешний цикл идёт только до √N, а суммарная работа ∑ N/p по простым p — O(N log log N)." : undefined);
        first = false;
      }
      let q = primes[primes.length - 1] + 1; while (comp[q]) q++;
      for (let v = 2; v <= N; v++) if (!comp[v] && !primes.includes(v)) primes.push(v);
      F(`Следующее простое ${q}: ${q}² = ${q * q} > ${N} — вычеркивать больше нечего. Все оставшиеся числа простые.`, draw(-1, null, true),
        "Любое составное c ≤ N имеет делитель ≤ √c ≤ √N, поэтому к этому моменту оно уже вычеркнуто. Для N до ~10⁷ решето — самый быстрый способ; для отрезка [L, R] с большим R — сегментированное решето: простые до √R вычёркивают кратные внутри окна.");
      F(`Простых до ${N}: <b>${primes.length}</b> (≈ N / ln N = ${Math.round(N / Math.log(N))}). Массив comp[] заодно хранит наименьший простой делитель — с ним факторизация за O(log n).`, draw(-1, null, true));
    },
  });

  // ---- LCA with binary lifting: build every table row, then lift step by step
  def("lowest-common-ancestor", {
    kind: "двоичные подъёмы", input: "-1 0 0 1 1 2 2 3 4 4 6 7 9 | 11 12", hint: "parent[] (−1 у корня) | u v",
    run(inp, F) {
      const [t0, q0] = inp.split("|"); const par = nums(t0, [-1, 0, 0]).map((v) => Math.trunc(v)).slice(0, 16), n = par.length;
      let root = par.findIndex((p) => p < 0); if (root < 0) { root = 0; par[0] = -1; }
      let [u, v] = nums(q0, [n - 2, n - 1]).map((x) => Math.max(0, Math.min(n - 1, Math.trunc(x))));
      const dep = Array(n).fill(0), kids = range(n).map(() => []); par.forEach((p, i) => p >= 0 && p < n && kids[p].push(i));
      (function go(x, h) { dep[x] = h; kids[x].forEach((c) => go(c, h + 1)); })(root, 0);
      const LOG = Math.max(1, Math.ceil(Math.log2(Math.max(...dep) + 1)) + 1);
      const up = range(LOG).map(() => Array(n).fill(0)); par.forEach((p, i) => (up[0][i] = p < 0 ? i : p));
      for (let j = 1; j < LOG; j++) for (let i = 0; i < n; i++) up[j][i] = up[j - 1][up[j - 1][i]];
      const draw = (rowsShown, a, b, hl) => (g) => {
        I.title(g, "up[j][v] — предок вершины v на 2^j уровней выше");
        I.tree(g, ptree(par, (x) => ({ fill: x === a || x === b ? "black" : x === hl ? "hatch" : x === u || x === v ? "dots" : undefined, sub: "d=" + dep[x] })), { x: 10, y: 50, w: 470, h: 330, r: 15 });
        const marks = {}; for (const x of [a, b]) if (x >= 0) for (let j = 0; j < rowsShown; j++) marks[j + "," + x] = "dots";
        I.table(g, up.slice(0, rowsShown).map((r) => r.slice()), { x: 520, y: 80, cw: Math.min(24, 290 / n), ch: 32, rowHead: range(rowsShown).map((j) => "2^" + j), colHead: range(n), size: 10, marks });
      };
      F(`Дерево с корнем ${root}; под вершинами — глубина. Найдём LCA(${u}, ${v}) — самого нижнего общего предка.`, draw(0, -1, -1),
        "Наивно: поднимать глубокую вершину до глубины второй, затем обе по одному шагу до встречи — O(глубины). Двоичные подъёмы делают то же самое прыжками по 2^j, как бинпоиск по высоте подъёма.");
      for (let j = 0; j < LOG; j++)
        F(j === 0 ? "Строка 2^0: непосредственный родитель. У корня родителя нет — пишем его самого." : `Строка 2^${j}: up[${j}][v] = up[${j - 1}][ up[${j - 1}][v] ] — два прыжка по 2^${j - 1}.`, draw(j + 1, -1, -1),
          j === 1 ? "Предок на 2^j выше — это предок на 2^(j−1) выше от предка на 2^(j−1) выше. Строки считаются по возрастанию j: O(n log n) времени и памяти. Корень ссылается на себя, поэтому прыжок «выше корня» безопасно остаётся в корне." : undefined);
      let a = u, b = v; if (dep[a] < dep[b]) [a, b] = [b, a];
      const diff = dep[a] - dep[b];
      F(`Запрос LCA(${u}, ${v}): глубины ${dep[u]} и ${dep[v]}. Поднимем более глубокую вершину ${a} на ${diff} = ${bin(diff)}₂ уровней.`, draw(LOG, a, b),
        "Разницу глубин раскладываем по битам: прыгаем на 2^j для каждого единичного бита. Прыжков не больше log n.");
      for (let j = LOG - 1; j >= 0; j--) if ((diff >> j) & 1) { const na = up[j][a]; F(`Бит 2^${j} в разнице: прыжок ${a} → ${na}.`, draw(LOG, na, b, a)); a = na; }
      if (a === b) { F(`После выравнивания вершины совпали: ${b} — предок ${u === b ? v : u}. LCA = <b>${a}</b>.`, draw(LOG, a, a)); return; }
      let firstSkip = true;
      for (let j = LOG - 1; j >= 0; j--) {
        if (up[j][a] !== up[j][b]) { const na = up[j][a], nb = up[j][b]; F(`2^${j}: предки ${na} и ${nb} различны — общий предок выше. Прыгаем обеими: ${a} → ${na}, ${b} → ${nb}.`, draw(LOG, na, nb)); a = na; b = nb; }
        else { F(`2^${j}: предки совпадают (${up[j][a]}) — это общий предок, но, может быть, не самый нижний. Не прыгаем.`, draw(LOG, a, b, up[j][a]), firstSkip ? "Мы хотим остановиться <b>прямо под</b> LCA. Прыгаем только когда предки различны: тогда LCA точно выше. После перебора всех j вершины a и b — дети LCA." : undefined); firstSkip = false; }
      }
      const l = up[0][a];
      F(`Теперь ${a} и ${b} — дети общего предка. LCA = родитель = <b>${l}</b>.`, draw(LOG, l, l),
        `O(log n) на запрос. Расстояние в дереве: dep[u] + dep[v] − 2·dep[lca] = ${dep[u] + dep[v] - 2 * dep[l]}. Если запросов очень много, эйлеров обход + разреженная таблица дают O(1) на запрос.`);
    },
  });

  // ---- polynomial hashing: every prefix hash, then two substrings
  def("polynomial-hashing", {
    kind: "хеши префиксов", input: "abracadabra | 0 4 7 11", hint: "строка | l1 r1 l2 r2 (полуинтервалы) — сравнить подстроки",
    run(inp, F) {
      const [s0, q0] = inp.split("|"); const s = (s0 || "abracadabra").trim().toLowerCase().replace(/[^a-z]/g, "").slice(0, 14) || "abracadabra", n = s.length;
      let [l1, r1, l2, r2] = nums(q0, [0, 4, 7, 11]).map((x) => Math.max(0, Math.min(n, Math.trunc(x)))); if (r1 < l1) [l1, r1] = [r1, l1]; if (r2 < l2) [l2, r2] = [r2, l2];
      const P = 31, M = 1009, val = (c) => c.charCodeAt(0) - 96;
      const h = [0], pp = [1]; for (let i = 0; i < n; i++) { h.push((h[i] * P + val(s[i])) % M); pp.push((pp[i] * P) % M); }
      const sub = (l, r) => md(h[r] - h[l] * pp[r - l], M);
      const draw = (upto, hl, rngs) => (g) => {
        I.title(g, `p = ${P}, M = ${M} (в коде тимбука — 2^61 − 1)`);
        const m = {}; (hl || []).forEach(([i, f]) => (m[i] = f));
        I.array(g, s.split(""), { y: 80, marks: m, ranges: rngs, cw: Math.min(52, 700 / (n + 1)) });
        const hm = {}; if (upto > 0) hm[upto] = "black";
        I.array(g, h.map((x, i) => (i <= upto ? x : "")), { y: 270, label: "h", cw: Math.min(52, 700 / (n + 1)), x: (I.W - n * Math.min(52, 700 / (n + 1))) / 2 - Math.min(52, 700 / (n + 1)) / 2, marks: Object.assign(hm, ...(rngs || []).map((r) => ({ [r[0]]: "dots", [r[1]]: "hatch" }))) });
      };
      F(`Буквы → числа: a = 1, b = 2, …, z = 26. Строку читаем как число в системе счисления с основанием p = ${P} по модулю M = ${M}.`, draw(0),
        "Хеш s = s₀·p^(n−1) + s₁·p^(n−2) + … + s_(n−1) (mod M). Равные строки — равные хеши; разные могут совпасть (коллизия) с вероятностью ≈ 1/M на пару. Поэтому M берут огромным (2^61 − 1) или считают два хеша по разным модулям. Буквам дают значения с 1, а не с 0 — иначе «a» и «aa» неразличимы.");
      for (let i = 0; i < n; i++)
        F(`h[${i + 1}] = h[${i}]·${P} + «${s[i]}» = ${h[i]}·${P} + ${val(s[i])} ≡ ${h[i + 1]}.`, draw(i + 1, [[i, "black"]]),
          i === 0 ? "Префиксные хеши по схеме Горнера: O(n) один раз. Вместе с ними храним степени p^k — они нужны, чтобы «вырезать» подстроку из префикса." : undefined);
      const show = (l, r, k) => {
        const len = r - l;
        F(`Подстрока [${l}, ${r}) = «${s.slice(l, r)}»: hash = h[${r}] − h[${l}]·p^${len} = ${h[r]} − ${h[l]}·${pp[len]} ≡ ${sub(l, r)}.`, draw(n, range(l, r).map((i) => [i, k ? "dots" : "hatch"]), [[l, r - 1, `«${s.slice(l, r)}»`]]),
          k === 0 ? "h[r] — это префикс длины l, «сдвинутый» на r − l разрядов, плюс сама подстрока. Вычитаем h[l]·p^(r−l) — остаётся ровно подстрока. В C++ после вычитания прибавьте M, чтобы остаток не был отрицательным." : undefined);
      };
      show(l1, r1, 0); show(l2, r2, 1);
      const eq = sub(l1, r1) === sub(l2, r2) && r1 - l1 === r2 - l2, real = s.slice(l1, r1) === s.slice(l2, r2);
      F(`Хеши ${eq ? "равны" : "различны"} → подстроки ${eq ? "считаем равными" : "различны"}${eq !== real ? " (коллизия! с M = 1009 такое бывает)" : ""}. Сравнение — O(1) после O(n) предподсчёта.`, draw(n, [...range(l1, r1).map((i) => [i, "hatch"]), ...range(l2, r2).map((i) => [i, "dots"])], [[l1, r1 - 1, "1"], [l2, r2 - 1, "2", 1]]),
        "Анти-хеш тесты ломают фиксированное основание и модуль 2^64 (через последовательность Туэ–Морса). Защита — случайное основание p, выбранное при запуске, и модуль 2^61 − 1. С хешами удобно искать LCP двух суффиксов бинпоиском и сравнивать подстроки в DP.");
    },
  });

  // ---- sparse table: each level, then the two overlapping blocks of a query
  def("sparse-table", {
    kind: "таблица", input: "5 2 8 1 9 3 7 4 6 2 | 2 8", hint: "массив | запрос l r (индексы с 0)",
    run(inp, F) {
      const [a0, q0] = inp.split("|"); const a = nums(a0, [5, 2, 8, 1]).slice(0, 12), n = a.length;
      let [l, r] = nums(q0, [2, 8]).map((x) => Math.max(0, Math.min(n - 1, Math.trunc(x)))); if (l > r) [l, r] = [r, l];
      const K = Math.floor(Math.log2(n)) + 1, st = [a.slice()];
      for (let j = 1; j < K; j++) st.push(range(n - (1 << j) + 1).map((i) => Math.min(st[j - 1][i], st[j - 1][i + (1 << (j - 1))])));
      const draw = (rows, cm, am, rngs) => (g) => {
        I.title(g, "st[j][i] = min на отрезке [i, i + 2^j)");
        I.array(g, a, { y: 50, marks: am || {}, ranges: rngs });
        const cells = st.slice(0, rows).map((row) => range(n).map((i) => (i < row.length ? row[i] : "")));
        I.table(g, cells, { y: 200, cw: Math.min(52, 640 / n), ch: 38, rowHead: range(rows).map((j) => `2^${j}`), marks: cm || {} });
      };
      F(`Строка j = 0 — сами элементы: отрезки длины 1.`, draw(1),
        "Минимум идемпотентен: min(x, x) = x. Поэтому ответ можно собрать из двух <b>перекрывающихся</b> кусков — это даёт O(1) на запрос. Для суммы перекрытие посчитало бы элементы дважды, там нужен Фенвик или дерево отрезков.");
      for (let j = 1; j < K; j++) {
        const h = 1 << (j - 1);
        F(`Уровень j = ${j}: отрезок длины ${1 << j} — две половины длины ${h}. Например, st[${j}][0] = min(st[${j - 1}][0], st[${j - 1}][${h}]) = min(${st[j - 1][0]}, ${st[j - 1][h]}) = ${st[j][0]}.`, draw(j + 1, { [j + ",0"]: "black", [j - 1 + ",0"]: "hatch", [j - 1 + "," + h]: "hatch" }, Object.fromEntries(range(Math.min(n, 1 << j)).map((i) => [i, "dots"]))),
          j === 1 ? "Каждая строка считается из предыдущей за O(n): правая половина сдвинута на 2^(j−1). Строк ⌊log₂ n⌋ + 1, итого O(n log n) времени и памяти. Строка j короче на 2^j − 1: отрезок не должен вылезать за массив." : undefined);
      }
      const len = r - l + 1, k = Math.floor(Math.log2(len)), L = st[k][l], R = st[k][r - (1 << k) + 1];
      F(`Запрос min[${l}, ${r}]: длина ${len}, k = ⌊log₂ ${len}⌋ = ${k} — наибольшая степень двойки, не больше длины.`, draw(K, {}, Object.fromEntries(range(l, r + 1).map((i) => [i, "dots"]))),
        "Два куска длины 2^k — от l вправо и от r влево — вместе покрывают [l, r] целиком (ведь 2·2^k > len) и не выходят за его границы. ⌊log₂⌋ берут из предподсчитанного массива или __lg(len).");
      F(`Левый кусок st[${k}][${l}] = ${L} покрывает [${l}, ${l + (1 << k) - 1}].`, draw(K, { [k + "," + l]: "black" }, Object.fromEntries(range(l, l + (1 << k)).map((i) => [i, "hatch"])), [[l, l + (1 << k) - 1, "лево"]]));
      F(`Правый кусок st[${k}][${r - (1 << k) + 1}] = ${R} покрывает [${r - (1 << k) + 1}, ${r}]. Куски перекрываются — для минимума это не страшно.`, draw(K, { [k + "," + l]: "hatch", [k + "," + (r - (1 << k) + 1)]: "black" }, Object.fromEntries(range(r - (1 << k) + 1, r + 1).map((i) => [i, "hatch"])), [[l, l + (1 << k) - 1, "лево"], [r - (1 << k) + 1, r, "право", 1]]));
      F(`Ответ: min(${L}, ${R}) = <b>${Math.min(L, R)}</b> за O(1).`, draw(K, { [k + "," + l]: "hatch", [k + "," + (r - (1 << k) + 1)]: "hatch" }, { [a.indexOf(Math.min(L, R), l)]: "black" }),
        "Так же устроены LCA через эйлеров обход (минимум глубины) и LCP двух суффиксов через суффиксный массив. Если массив меняется — разреженная таблица не подходит: перестройка O(n log n).");
    },
  });

  // ---- Fenwick tree: what each cell covers, the query path and the update path
  def("fenwick-tree-point-update-prefix-sum-lower-bound", {
    kind: "интервалы", input: "3 1 4 1 5 9 2 6 5 3 5 8 9 7 9 3 | 13 | 6 +2", hint: "массив (индексация с 1) | префикс r | позиция +дельта",
    run(inp, F) {
      const [a0, r0, u0] = inp.split("|"); const a = [0, ...nums(a0, [3, 1, 4, 1]).slice(0, 16)], n = a.length - 1;
      const r = Math.max(1, Math.min(n, Math.trunc(nums(r0, [13])[0]))); const [p0, d0] = nums((u0 || "6 +2").replace("+", " "), [6, 2]); const p = Math.max(1, Math.min(n, Math.trunc(p0))), dl = d0;
      const t = Array(n + 1).fill(0); for (let i = 1; i <= n; i++) for (let j = i; j <= n; j += lowbit(j)) t[j] += a[i];
      const W = Math.ceil(Math.log2(n + 1));
      const draw = (tm, am, rngs, tt) => { const T = (tt || t).slice(); return (g) => {
        I.title(g, "t[i] = сумма a на (i − lowbit(i), i], lowbit(i) = i & −i");
        I.array(g, a.slice(1), { y: 60, base: 1, marks: am || {}, ranges: rngs, label: "a" });
        I.array(g, T.slice(1), { y: 250, base: 1, marks: tm || {}, label: "t" });
        I.array(g, range(1, n + 1).map((i) => bin(i, W)), { y: 370, idx: false, size: 9, label: "i₂", marks: Object.fromEntries(Object.keys(tm || {}).map((k) => [k, "gray"])) });
      }; };
      const cov = (i) => [i - lowbit(i), i - 1];
      F(`t[i] хранит сумму не одного элемента, а отрезка длины lowbit(i) — младшего единичного бита i. Нижний ряд — i в двоичной записи.`, draw({}),
        "Пример: 12 = 1100₂, lowbit = 4, значит t[12] = a[9] + … + a[12]. Длины отрезков — степени двойки. Любой префикс [1, r] раскладывается на столько кусков, сколько единиц в двоичной записи r, — не больше log n.");
      const ex = [n, 12, 13, 6].filter((i, k, arr) => i >= 1 && i <= n && arr.indexOf(i) === k).slice(0, 3);
      F(`Например: ${ex.map((i) => `t[${i}] → [${i - lowbit(i) + 1}, ${i}]`).join(", ")}.`, draw(Object.fromEntries(ex.map((i) => [i - 1, "hatch"])), {}, ex.map((i, k) => [...cov(i), `t[${i}]`, k])));
      let i = r, sum = 0, step = 0;
      while (i > 0) {
        const lb = lowbit(i); sum += t[i];
        F(`sum(${r}): i = ${i} = ${bin(i, W)}₂ — берём t[${i}] = ${t[i]} (отрезок [${i - lb + 1}, ${i}]). Сумма = ${sum}. Снимаем младший бит: i = ${i - lb}.`, draw({ [i - 1]: "black" }, Object.fromEntries(range(i - lb, i).map((k) => [k, "hatch"])), [[...cov(i), `t[${i}]`]]),
          step === 0 ? "i −= i & −i убирает младший единичный бит. Взятые отрезки идут встык справа налево и вместе покрывают ровно [1, r]. Шагов столько, сколько единиц в двоичной записи r." : undefined);
        i -= lb; step++;
      }
      F(`i = 0 — стоп. sum[1..${r}] = <b>${sum}</b> за ${step} шага(ов). Сумма на [l, r] = sum(r) − sum(l − 1).`, draw({}, Object.fromEntries(range(0, r).map((k) => [k, "dots"]))));
      const t2 = t.slice(); i = p; step = 0;
      while (i <= n) {
        const lb = lowbit(i); t2[i] += dl;
        F(`add(${p}, ${dl > 0 ? "+" : ""}${dl}): i = ${i} = ${bin(i, W)}₂ — t[${i}] += ${dl} (его отрезок [${i - lb + 1}, ${i}] содержит позицию ${p}). Дальше i += lowbit = ${i + lb}.`, draw({ [i - 1]: "black" }, { [p - 1]: "hatch" }, [[...cov(i), `t[${i}]`]], t2),
          step === 0 ? "Какие t[j] содержат позицию p? Ровно те, что получаются из p прибавлением младшего бита: i += i & −i. При каждом прибавлении младший бит сдвигается влево, поэтому шагов не больше log n." : undefined);
        i += lb; step++;
      }
      F(`i > ${n} — стоп. Изменились ${step} ячеек. Обе операции — O(log n), память n + 1, константа меньше, чем у дерева отрезков.`, draw({}, { [p - 1]: "hatch" }, [], t2),
        "Спуск по Фенвику (найти наименьшее r с префиксной суммой ≥ s) идёт по степеням двойки сверху вниз за O(log n) — см. lower_bound в коде тимбука. Для прибавления на отрезке и суммы на отрезке используют два Фенвика.");
    },
  });

  // ---- binomials mod p: factorials, one Fermat inverse, inverse factorials backwards
  def("binomial-coefficients-modulo-a-prime", {
    kind: "факториалы", input: "8 3 | 13", hint: "n k | простое p",
    run(inp, F) {
      const [nk, p0] = inp.split("|"); let [n, k] = nums(nk, [8, 3]).map((x) => Math.max(0, Math.trunc(x))); n = Math.min(n, 14); k = Math.min(k, n);
      const p = Math.max(2, Math.trunc(nums(p0, [13])[0]));
      const f = [1]; for (let i = 1; i <= n; i++) f.push(mul(f[i - 1], i, p));
      const inv = Array(n + 1).fill("");
      const draw = (fu, iu, hl) => (g) => {
        I.title(g, `C(n, k) = n! · (k!)⁻¹ · ((n−k)!)⁻¹ mod ${p}`);
        const marks = {}; (hl || []).forEach(([r, c, m]) => (marks[r + "," + c] = m));
        I.table(g, [range(n + 1), f.map((v, i) => (i <= fu ? v : "")), inv.map((v, i) => (i >= iu ? v : ""))], { y: 120, cw: Math.min(56, 680 / (n + 1)), ch: 46, rowHead: ["i", "i! mod p", "(i!)⁻¹"], marks, size: 14 });
      };
      F(`Нужно C(${n}, ${k}) по простому модулю ${p}. Делить по модулю нельзя, но можно умножать на обратный элемент.`, draw(-1, n + 1),
        "p простое, поэтому у любого x ≢ 0 есть обратный: x^(p−2) (малая теорема Ферма: x^(p−1) ≡ 1). Предподсчёт факториалов и обратных факториалов до N — O(N), после этого каждый C(n, k) — O(1).");
      if (n >= p) { F(`n = ${n} ≥ p = ${p}: n! делится на p и равен 0 по модулю — формула ломается. Нужна теорема Люка: C(n, k) = ∏ C(nᵢ, kᵢ) по цифрам в системе счисления p.`, draw(n, n + 1)); return; }
      F(`f[0] = 1, f[i] = f[i−1]·i mod ${p}: ${f.join(", ")}.`, draw(n, n + 1, range(n + 1).map((i) => [1, i, i === n ? "black" : "dots"])));
      inv[n] = pw(f[n], p - 2, p);
      F(`Обратный к f[${n}] = ${f[n]}: возводим в степень p − 2 = ${p - 2}. ${f[n]}^${p - 2} mod ${p} = ${inv[n]} (проверка: ${f[n]}·${inv[n]} mod ${p} = ${mul(f[n], inv[n], p)}).`, draw(n, n, [[1, n, "hatch"], [2, n, "black"]]),
        "Одно возведение в степень за O(log p) вместо n штук. Остальные обратные факториалы получаем назад одним умножением каждый.");
      for (let i = n; i >= 1; i--) inv[i - 1] = mul(inv[i], i, p);
      F(`Идём назад: (i−1)!⁻¹ = (i!)⁻¹ · i. Получаем ${inv.join(", ")}.`, draw(n, 0, range(n + 1).map((i) => [2, i, i === 0 ? "black" : "dots"])),
        "Почему так: 1/(i−1)! = i / i!. Все обратные факториалы — за O(n) после одного возведения в степень. А обратные к самим числам: i⁻¹ = (i!)⁻¹ · (i−1)!.");
      const c = mul(mul(f[n], inv[k], p), inv[n - k], p);
      let exact = 1n; for (let i = 0; i < k; i++) exact = (exact * BigInt(n - i)) / BigInt(i + 1);
      F(`C(${n}, ${k}) = f[${n}]·inv[${k}]·inv[${n - k}] = ${f[n]}·${inv[k]}·${inv[n - k]} mod ${p} = <b>${c}</b>. Точное значение ${exact} mod ${p} = ${Number(exact % BigInt(p))} — совпадает.`, draw(n, 0, [[1, n, "black"], [2, k, "black"], [2, n - k, "black"]]));
    },
  });

  // ---- Bellman–Ford: every relaxation of the first phase, then whole phases, then the n-th check
  def("bellman-ford-negative-cycles-spfa-johnson", {
    kind: "фазы релаксации", input: "0>1:6 0>2:7 1>3:5 1>4:-4 2>3:-3 2>4:9 3>1:-2 4>0:2 4>3:7", hint: "дуги u>v:вес; старт 0",
    run(inp, F) {
      const E = V.edges(inp).filter((e) => e.w !== undefined).slice(0, 14);
      const n = Math.max(2, ...E.map((e) => Math.max(e.u, e.v) + 1)); if (n > 8) return F("Не больше 8 вершин.", () => {});
      const pos = V.circ(n, 300, 230, 165);
      const d = Array(n).fill(Infinity), par = Array(n).fill(-1); d[0] = 0;
      const show = (x) => (x === Infinity ? INF : x);
      const draw = (hlE, hlV, tree) => { const D = d.slice(), Pr = par.slice(); return (g) => {
        I.title(g, "Bellman–Ford: n − 1 фаз, в каждой — все рёбра");
        I.graph(g, pos.map((p, i) => ({ ...p, label: i, fill: i === hlV ? "black" : D[i] === Infinity ? "light" : i === 0 ? "hatch" : undefined, top: show(D[i]) })),
          E.map((e, k) => ({ ...e, dir: true, label: e.w, bold: k === hlE || (tree && Pr[e.v] === e.u && D[e.u] + e.w === D[e.v]), dash: k !== hlE && hlE >= 0 })), { r: 20 });
        I.table(g, [range(n), D.map(show)], { x: 560, y: 340, cw: 30, ch: 34, rowHead: ["v", "d"], size: 12, marks: hlV >= 0 ? { ["1," + hlV]: "black" } : {} });
      }; };
      F(`d[0] = 0, остальные ∞. Отрицательные веса есть (${E.filter((e) => e.w < 0).length} шт.), поэтому Дейкстра не подходит.`, draw(-1, 0),
        "Кратчайший путь без отрицательных циклов простой, в нём ≤ n − 1 рёбер. После k-й фазы d[v] не больше длины лучшего пути из ≤ k рёбер (индукция по k). Значит, n − 1 фаз достаточно — при любых знаках весов.");
      for (let ph = 1; ph < n; ph++) {
        const changed = [];
        E.forEach((e, k) => {
          const was = d[e.v], cand = d[e.u] + e.w, ok = d[e.u] !== Infinity && cand < d[e.v];
          if (ok) { d[e.v] = cand; par[e.v] = e.u; changed.push(e.v); }
          if (ph === 1) F(`Фаза 1, ребро ${e.u}→${e.v} (${e.w}): ${d[e.u] === Infinity && !ok ? `d[${e.u}] = ∞ — пропускаем.` : `${show(d[e.u])} + ${e.w} = ${cand} ${ok ? `< ${show(was)} — улучшаем d[${e.v}] = ${cand}.` : `≥ ${show(was)} — не лучше.`}`}`, draw(k, ok ? e.v : -1),
            k === 0 ? "Релаксация: если через u до v короче, обновляем d[v] и запоминаем parent[v] = u. Порядок рёбер влияет только на скорость: улучшение может «пробежать» по цепочке за одну фазу." : undefined);
        });
        if (ph > 1) F(changed.length ? `Фаза ${ph}: улучшены d[${[...new Set(changed)].join("], d[")}].` : `Фаза ${ph}: ни одного улучшения — дальше ничего не изменится, останавливаемся раньше.`, draw(-1, -1),
          !changed.length ? "Ранняя остановка: если за фазу ничего не изменилось, следующие фазы видят те же d. SPFA развивает идею — релаксирует только из вершин, чьи d менялись (очередь), но в худшем случае остаётся O(nm)." : undefined);
        if (ph > 1 && !changed.length) break;
      }
      const bad = E.findIndex((e) => d[e.u] !== Infinity && d[e.u] + e.w < d[e.v]);
      F(bad >= 0 ? `Проверочная n-я фаза: ребро ${E[bad].u}→${E[bad].v} всё ещё улучшает — есть отрицательный цикл, достижимый из 0.` : "Проверочная n-я фаза: улучшений нет — отрицательных циклов, достижимых из 0, нет. Жирные рёбра — дерево кратчайших путей.", draw(bad, -1, bad < 0),
        "Если на n-й фазе что-то улучшилось, нашёлся путь из n рёбер лучше всех путей из ≤ n − 1 рёбер — значит, в нём есть цикл отрицательного веса. Чтобы получить сам цикл, от улучшенной вершины n раз идут по parent (так точно попадём на цикл) и затем обходят его. Джонсон: Bellman–Ford один раз даёт потенциалы, после которых веса неотрицательны и работает Дейкстра.");
    },
  });

  // ---- tree diameter: BFS layer by layer twice, path, center
  def("tree-diameter-center-isomorphism", {
    kind: "два BFS", input: "0-1 1-2 2-3 1-4 4-5 5-6 4-7 7-8 0-9", hint: "рёбра дерева",
    run(inp, F) {
      const E = V.edges(inp).slice(0, 18); const n = Math.max(2, ...E.map((e) => Math.max(e.u, e.v) + 1)); const adj = range(n).map(() => []); E.forEach((e) => { adj[e.u].push(e.v); adj[e.v].push(e.u); });
      const bfs = (s) => { const d = Array(n).fill(-1), p = Array(n).fill(-1), layers = []; d[s] = 0; let q = [s]; while (q.length) { layers.push(q); const nq = []; for (const x of q) for (const y of adj[x]) if (d[y] < 0) { d[y] = d[x] + 1; p[y] = x; nq.push(y); } q = nq; } return { d, p, layers }; };
      const par0 = bfs(0).p.map((x, i) => (i === 0 ? -1 : x));
      const draw = (dist, fills, path) => (g) => {
        I.title(g, "Диаметр дерева: два обхода в ширину");
        const onPath = new Set(); if (path) for (let i = 1; i < path.length; i++) { onPath.add(path[i - 1] + "," + path[i]); onPath.add(path[i] + "," + path[i - 1]); }
        I.tree(g, ptree(par0, (x) => ({ fill: fills[x], sub: dist && dist[x] >= 0 ? "d=" + dist[x] : undefined, edgeBold: par0[x] >= 0 && onPath.has(x + "," + par0[x]) })), { x: 40, y: 50, w: 740, h: 330, r: 17 });
      };
      F("Диаметр — самый длинный путь между двумя вершинами дерева. Его можно найти двумя BFS (или DFS).", draw(null, {}),
        "Почему работает: самая дальняя вершина от <b>любой</b> стартовой — конец некоторого диаметра (доказывается от противного: иначе нашёлся бы путь длиннее диаметра). Второй обход из этого конца находит длину диаметра и второй конец.");
      const A = bfs(0), fA = {};
      A.layers.forEach((L, k) => { L.forEach((x) => (fA[x] = k === A.layers.length - 1 ? "hatch" : "dots")); F(`BFS из 0, слой ${k}: ${L.join(", ")} (расстояние ${k}).`, draw(A.d.map((x, i) => (A.layers.slice(0, k + 1).flat().includes(i) ? x : -1)), { ...fA, 0: "black" })); });
      const u = A.layers[A.layers.length - 1][0];
      F(`Дальше всех от 0 — вершина u = ${u} (расстояние ${A.d[u]}). Это один конец диаметра.`, draw(A.d, { [u]: "black" }));
      const B = bfs(u), fB = {};
      B.layers.forEach((L, k) => { L.forEach((x) => (fB[x] = "dots")); F(`BFS из u = ${u}, слой ${k}: ${L.join(", ")}.`, draw(B.d.map((x, i) => (B.layers.slice(0, k + 1).flat().includes(i) ? x : -1)), { ...fB, [u]: "black" })); });
      const v = B.layers[B.layers.length - 1][0], D = B.d[v];
      const path = [v]; while (path[path.length - 1] !== u) path.push(B.p[path[path.length - 1]]);
      F(`Дальше всех от u — v = ${v}. Диаметр = <b>${D}</b> рёбер. Путь восстанавливаем по родителям второго BFS: ${path.join(" → ")}.`, draw(B.d, Object.fromEntries(path.map((x) => [x, x === u || x === v ? "black" : "hatch"])), path),
        "Для взвешенного дерева то же самое, но вместо BFS — DFS с суммой весов. Альтернатива одним DFS: для каждой вершины две самые длинные ветви вниз, диаметр = max их суммы (это заодно ДП на деревьях).");
      const c = D % 2 === 0 ? [path[D / 2]] : [path[(D - 1) / 2], path[(D + 1) / 2]];
      F(`Центр — середина диаметра: ${c.join(" и ")}. Расстояние от центра до самой дальней вершины = ⌈D / 2⌉ = ${Math.ceil(D / 2)}.`, draw(null, Object.fromEntries([...path.map((x) => [x, "dots"]), ...c.map((x) => [x, "black"])]), path),
        "Центр (одна или две соседние вершины) минимизирует максимальное расстояние до остальных. Он нужен для изоморфизма деревьев: подвешиваем оба дерева за центры и сравниваем канонические коды поддеревьев (AHU), отсортированные у каждой вершины.");
    },
  });

  // ===================================================================== step notes for the rest
  const N = (id, rules) => note(id, rules);
  N("segment-tree", [
    { m: /^Листья/, more: "Итеративное дерево хранит всё в одном массиве t[1..2n): у вершины v дети 2v и 2v + 1, лист элемента i — это n + i. Рекурсии нет, поэтому оно в 2–3 раза быстрее рекурсивного и пишется в 10 строк." },
    { m: /^Запрос суммы/, more: "Полуинтервал [l, r) в листьях. Пока l < r: если l — правый ребёнок (нечётный), его отрезок целиком внутри запроса, а его родитель уже нет — берём t[l] и сдвигаем l вправо. Симметрично для r. Затем оба поднимаются на уровень: l /= 2, r /= 2." },
    { m: /^Нечётная граница/, more: "Нечётная левая граница — правый ребёнок: родитель покрывал бы и элемент левее l, которого в запросе нет. Поэтому берём саму вершину. На каждом уровне берём не больше двух вершин — итого O(log n)." },
    { m: /^Присваивание/, more: "Меняем лист и пересчитываем всех предков: v = (n + i) / 2, затем v /= 2 до корня. Только эти log n вершин содержат элемент i в своём отрезке." },
  ]);
  N("segment-tree-with-lazy-propagation", [
    { m: /целиком внутри/, more: "Ключевая идея: если отрезок вершины целиком внутри операции, мы <b>не спускаемся</b> к детям. Меняем сумму вершины сразу (x·длина) и записываем «долг» lazy для поддерева. Поэтому операция затрагивает O(log n) вершин, а не все элементы отрезка." },
    { m: /^Пересчёт/, more: "На выходе из рекурсии сумма вершины = сумма детей. У детей суммы уже учитывают их собственные метки, поэтому формула не меняется." },
    { m: /^Запрос sum/, more: "push(v): прежде чем спуститься в детей, отдаём им отложенную операцию — применяем её к их суммам и складываем метки. После этого дети актуальны. Без push запрос вернул бы старые суммы детей." },
    { at: "last", more: "Ленивые метки должны <b>композироваться</b>: «прибавить x, потом y» = «прибавить x + y». Для «присвоить» и «прибавить» вместе метка — пара (присвоение, прибавка), и порядок применения важен." },
  ]);
  N("dijkstra", [
    { m: /^d\[0\] = 0/, more: "Дейкстра поддерживает множество вершин с окончательными расстояниями. Каждый раз оно пополняется вершиной с минимальным d — для неё лучшего пути уже не найдётся." },
    { m: /^Достаём из кучи/, more: "Почему достаточно минимума: любой другой путь до этой вершины проходит через ещё не обработанную вершину w с d[w] ≥ текущего минимума, а дальше веса неотрицательны — путь только удлиняется. С отрицательными весами это ломается — нужен Bellman–Ford." },
    { at: "last", more: "В куче лежат пары (d, v), и одна вершина может лежать там несколько раз. Устаревшие пары пропускают проверкой if (d != dist[v]) continue — это «ленивое удаление» вместо decrease-key. Итог O(m log m)." },
  ]);
  N("bfs-0-1-bfs-multi-source-bfs", [
    { m: /^Старт/, more: "Очередь всегда содержит вершины не более двух соседних уровней: сначала все с расстоянием d, затем с d + 1. Поэтому вершина достаётся в порядке неубывания расстояния, и первое присвоенное d — кратчайшее." },
    { m: /встают в конец очереди/, more: "Вершину помечаем при <b>добавлении</b> в очередь, а не при извлечении — иначе она может попасть в очередь много раз. Мульти-исток: положите в очередь сразу все стартовые вершины с d = 0." },
    { at: "last", more: "0-1 BFS: ребро веса 0 кладёт вершину в начало дека, веса 1 — в конец. Дек остаётся отсортированным по расстоянию, получаем Дейкстру за O(n + m)." },
  ]);
  N("dfs-components-bipartiteness-cycles-topological", [
    { m: /^Выходим из/, more: "Вершина «выходит», когда обработаны все её потомки. Значит, у любого ребра u → v (в ациклическом графе) v выходит раньше u. Поэтому обратный порядок выхода — топологическая сортировка." },
    { m: /^Топологический/, more: "Цикл в ориентированном графе = ребро в вершину «серого» цвета (вошли, но ещё не вышли). Двудольность проверяется тем же обходом: красим в 2 цвета, конфликт цвета на ребре — нечётный цикл." },
  ]);
  N("prefix-function-kmp-automaton-periods", [
    { m: /^π\[0\]/, more: "π[i] — длина наибольшего собственного префикса строки s[0..i], который одновременно её суффикс. На ней построены КМП, автомат и поиск периода." },
    { m: /откатываемся/, more: "Если s[i] ≠ s[k], следующий кандидат — не k − 1, а π[k − 1]: это наибольший префикс, который тоже является суффиксом уже совпавшего куска. Промежуточные длины гарантированно не подходят." },
    { at: "last", more: "Почему O(n): k растёт не больше чем на 1 за шаг, а каждый откат уменьшает k. Суммарно откатов не больше n. Поиск P в T: π-функция строки P + '#' + T, вхождения — где π = |P|. Период s: n − π[n − 1], если он делит n." },
  ]);
  N("z-function", [
    { at: 0, more: "z[i] — длина наибольшего общего префикса s и s[i..]. Отрезок [l, r) — самый правый найденный «отрезок совпадения»: s[l..r) = s[0..r − l)." },
    { m: /внутри \[l, r\)/, more: "Если i < r, то s[i..r) совпадает с s[i − l..r − l) — значит, z[i] ≥ min(r − i, z[i − l]). Начинаем с этого значения и дорасширяем наивно только за границей r." },
    { at: "last", more: "Каждое наивное сравнение за r сдвигает r вправо, поэтому всего сравнений O(n). Поиск P в T: z-функция P + '#' + T, вхождения там, где z = |P|." },
  ]);
  N("manacher-s-algorithm", [
    { m: /зеркальная позиция/, more: "Внутри самого правого найденного палиндрома [l, r] позиция i имеет зеркало j = l + r − i. Палиндром вокруг j отражается вокруг i — но только в пределах r. Поэтому старт = min(d1[j], r − i + 1), дальше — наивно." },
    { at: "last", more: "Чётные палиндромы считают вторым массивом d2 тем же способом или вставляют разделитель между символами (a#b#a). Количество палиндромных подстрок = ∑ d1 + ∑ d2." },
  ]);
  N("disjoint-set-union", [
    { at: 0, more: "DSU хранит лес: у каждой вершины ссылка на родителя, корень — представитель множества. Два множества объединяют, подвешивая один корень к другому." },
    { m: /^Сжатие путей/, more: "Сжатие путей: после find все вершины на пути смотрят прямо в корень. Вместе с объединением по размеру (меньшее под большее) это даёт O(α(n)) — практически константу — на операцию." },
    { m: /^Корни совпали/, more: "Если find(a) = find(b), ребро (a, b) замыкает цикл. Именно так Краскал отбрасывает лишние рёбра, а DSU считает компоненты связности онлайн." },
    { at: "last", more: "Варианты: DSU с откатами (без сжатия путей, только по размеру — для offline-связности), DSU с чётностью (храним xor до родителя — проверка двудольности на лету)." },
  ]);
  N("longest-increasing-subsequence", [
    { at: 0, more: "d[len] — наименьший возможный последний элемент возрастающей подпоследовательности длины len. Чем меньше хвост, тем легче её продлить. Массив d строго возрастает — поэтому в нём работает бинпоиск." },
    { m: /Заменяем d/, more: "Замена не портит ответ: длина d не меняется, но хвост последовательности этой длины становится меньше — значит, лучше. Сам массив d — не обязательно настоящая подпоследовательность; для восстановления храните индексы и предков." },
    { at: "last", more: "Строго возрастающая — lower_bound, неубывающая — upper_bound. LIS по двум параметрам (конверты) — сортировка по первому и LIS по второму с аккуратным порядком при равенстве." },
  ]);
  N("two-pointers", [
    { m: /превысила/, more: "Левый указатель только растёт: если окно [l, r] плохое, то любое окно [l, r′] при r′ > r тоже плохое (суммы положительны). Поэтому l никогда не нужно возвращать назад." },
    { at: "last", more: "Два указателя работают, когда свойство «окно хорошее» монотонно: сужение хорошего окна оставляет его хорошим. С отрицательными числами это ломается — нужны префиксные суммы и другая структура." },
  ]);
  N("sliding-window-minimum", [
    { m: /выкидываем с конца/, more: "Элемент, который старше и не меньше нового, никогда не станет минимумом: новый элемент меньше (или равен) и проживёт в окне дольше. Поэтому дек хранит возрастающую последовательность «кандидатов»." },
    { m: /Голова вышла/, more: "Голова — минимум окна. Когда её индекс выходит за левую границу окна (i − k), снимаем её спереди. Каждый индекс входит и выходит из дека по одному разу — O(n) на все окна." },
  ]);
  N("nearest-smaller-element", [
    { m: /снимаем со стека [1-9]/, more: "Элементы ≥ a[i] на вершине стека больше никому справа не понадобятся: a[i] ближе и не больше их. Поэтому снимаем их навсегда. Стек остаётся строго возрастающим." },
    { at: "last", more: "Каждый индекс кладётся и снимается один раз — O(n). Тем же стеком находят «ближайший больший», ширину максимального прямоугольника в гистограмме и вклад каждого элемента как минимума подотрезков." },
  ]);
  N("maximum-minimum-sum-subarray", [
    { m: /отрицательной/, more: "Кадане: если сумма текущего куска отрицательна, любой подотрезок, начинающийся раньше, выгоднее начать заново с текущего элемента — отрицательный префикс только мешает." },
    { at: "last", more: "Это ДП: best_end[i] = max(a[i], best_end[i − 1] + a[i]). Минимальная сумма — тот же алгоритм для −a. Для кольцевого массива: max(обычный ответ, total − минимальная сумма)." },
  ]);
  N("prefix-sums-1d-and-2d", [
    { at: 0, more: "p[i] = a[0] + … + a[i − 1], p[0] = 0. Тогда сумма на [l, r) = p[r] − p[l] за O(1). Нулевой префикс избавляет от отдельного случая l = 0." },
    { at: "last", more: "2D: P[i][j] = a[i−1][j−1] + P[i−1][j] + P[i][j−1] − P[i−1][j−1] (включения-исключения). Сумма прямоугольника — четыре обращения к P." },
  ]);
  N("binary-exponentiation-and-64-bit-mulmod", [
    { at: 0, more: "aⁿ = ∏ a^(2^k) по единичным битам n. Квадраты a, a², a⁴, … получаются по одному умножению каждый, поэтому всего O(log n) умножений вместо n." },
    { m: /пропускаем/, more: "Нулевой бит — множитель a^(2^k) в произведение не входит, но квадрат для следующего бита всё равно считаем." },
    { at: "last", more: "Для 64-битного модуля произведение двух остатков не помещается в 64 бита: используйте __int128 или mulmod через long double. То же возведение в степень работает для матриц — быстрые линейные рекурренты." },
  ]);
  N("fast-fourier-transform", [
    { at: 0, more: "Наивное умножение многочленов — O(n²). БПФ переводит коэффициенты в значения в n корнях из единицы за O(n log n); в значениях умножение поточечное, затем обратное БПФ." },
    { m: /^A\(x\) = A₀/, more: "Корни из единицы особенные: квадраты n корней n-й степени — это n/2 корней степени n/2. Поэтому A₀(x²) и A₁(x²) нужно вычислить всего в n/2 точках — задача той же формы вдвое меньше." },
    { m: /бабочки/, more: "Бабочка: A(w) = A₀(w²) + w·A₁(w²) и A(−w) = A₀(w²) − w·A₁(w²) — одна пара умножений даёт два значения. Итеративная версия сначала переставляет элементы в порядке бит-реверса." },
    { at: "last", more: "Точность double теряется при коэффициентах ~10⁹ и n ~ 10⁶. Тогда — NTT по простому модулю 998244353 или разбиение коэффициентов на половины." },
  ]);
  N("knapsack", [
    { m: /^Предмет #1/, more: "dp[i][w] — лучшая ценность из первых i предметов при вместимости w. Переход: не брать i-й (dp[i−1][w]) или взять (dp[i−1][w − вес] + ценность). Каждая клетка — O(1), всего O(n·W)." },
    { at: "last", more: "Одномерная версия: dp[w] по убыванию w (чтобы предмет не взяли дважды). По возрастанию w — неограниченный рюкзак. Ограниченное количество — разбиение на степени двойки. Восстановление ответа — идём назад по таблице." },
  ]);
  N("lcs-edit-distance-grid-paths", [
    { at: 0, more: "d[i][j] — расстояние между префиксами длины i и j. Первая строка и столбец — превращение в пустую строку: только удаления или вставки." },
    { m: /^Строка/, more: "Каждая клетка смотрит на три соседа: сверху (удалить символ), слева (вставить), по диагонали (заменить, бесплатно при совпадении). Порядок «строка за строкой» гарантирует, что соседи уже посчитаны." },
    { at: "last", more: "Память O(min(n, m)) — хранить две строки. Восстановление операций — путь назад из правого нижнего угла. НОП — тот же шаблон с max и +1 на диагонали при совпадении." },
  ]);
  N("bitmask-dp", [
    { at: 0, more: "dp[mask][v] — можно ли (или за сколько) обойти ровно вершины mask и закончить в v. Маски перебираем по возрастанию: любая подмаска численно меньше, значит уже посчитана." },
    { at: "last", more: "O(2ⁿ·n²) — для n ≤ 20. Гамильтонов цикл — замкнуть на старт. Совет: фиксируйте стартовую вершину 0, чтобы не считать одно и то же n раз." },
  ]);
  N("convex-hull-trick-linecontainer-and-monotone-deq", [
    { at: 0, more: "dp вида dp[i] = max_j (k_j·x_i + m_j) — максимум по прямым в точке. Нужна верхняя огибающая: прямые, которые хоть где-то максимальны. Остальные можно выбросить навсегда." },
    { m: /вытесняет/, more: "Прямая выкинута, если новая и предыдущая вместе покрывают её участок: точка пересечения соседей левее её начала. Проверка — сравнение точек пересечения (в целых числах — через деление с округлением вниз)." },
    { at: "last", more: "Монотонные наклоны и запросы — дек, амортизированно O(1). Произвольный порядок — LineContainer (set с поиском по x), O(log n). Если запросы произвольные, а прямые лишь добавляются — также дерево Ли Чао." },
  ]);
  N("li-chao-tree", [
    { at: 0, more: "Каждая вершина дерева отрезков по x хранит одну прямую — лучшую в середине своего отрезка. Запрос в точке x идёт от корня к листу и берёт максимум по пути: O(log C)." },
    { m: /середина x/, more: "Сравниваем две прямые в середине: лучшая остаётся в вершине. Проигравшая может быть лучше только по одну сторону — там, где она выигрывает на краю. Её спускаем в одного ребёнка. Две прямые пересекаются не больше раза, поэтому достаточно одной ветки." },
  ]);
  N("suffix-array-and-lcp-array", [
    { m: /^Удвоение, длина 1/, more: "Класс суффикса по первым 2k символам = пара (класс по первым k, класс по следующим k). Пары сортируются (подсчётом — O(n) за раунд), раундов log n — итого O(n log n)." },
    { m: /^Отсортированные суффиксы/, more: "LCP соседей в суффиксном массиве считают алгоритмом Касаи за O(n): при переходе к суффиксу i + 1 общий префикс уменьшается не больше чем на 1. LCP двух любых суффиксов — минимум на отрезке LCP (разреженная таблица)." },
  ]);
  N("aho-corasick-automaton", [
    { m: /^Ссылки считаем/, more: "Суффиксная ссылка вершины — самый длинный собственный суффикс её строки, который есть в боре. Считается BFS-ом по уровням: ссылки более коротких строк уже готовы." },
    { at: "last", more: "Чтобы найти <b>все</b> вхождения, от каждого состояния идут по «словарным» ссылкам (ближайший суффикс-шаблон) или копят счётчики по дереву ссылок в конце. Автомат: переходы go[v][c] достраиваются через ссылки — O(|Σ|·суммарная длина)." },
  ]);
  N("trie-and-binary-trie", [
    { at: 0, more: "Двоичный бор хранит числа по битам от старшего к младшему. Путь от корня — двоичная запись. Вставка и поиск — O(log C)." },
    { at: "last", more: "Максимальный xor с x: идём от старшего бита и каждый раз выбираем ребёнка с противоположным битом, если он есть — жадность верна, потому что старший бит важнее всех младших вместе." },
  ]);
  N("bridges-articulation-points-2-edge-connected-com", [
    { m: /Обратное ребро/, more: "low[v] — минимальное tin, достижимое из поддерева v, используя не больше одного обратного ребра. Обратное ребро «перепрыгивает» вверх и делает рёбра на пути не мостами." },
    { at: "last", more: "Ребро (p, v) — мост, если low[v] > tin[p]: из поддерева v нельзя подняться выше v. Точка сочленения — low[v] ≥ tin[p] (для корня DFS — если у него ≥ 2 детей). Кратные рёбра: пропускайте по номеру ребра, а не по вершине-родителю." },
  ]);
  N("strongly-connected-components-and-condensation", [
    { at: 0, more: "Косарайю: первый DFS запоминает порядок выхода. Вершина с самым поздним выходом лежит в «истоковой» компоненте конденсации." },
    { m: /^Берём/, more: "В обратном графе из вершины истоковой компоненты достижима ровно её компонента: все рёбра в другие компоненты теперь ведут «назад». Поэтому DFS по транспонированному графу в порядке убывания выхода выделяет компоненты по одной." },
    { at: "last", more: "Компоненты получаются в топологическом порядке конденсации. Это используют в 2-SAT. Тарьян делает то же самое одним DFS со стеком и low-значениями." },
  ]);
  N("2-sat", [
    { at: 0, more: "Каждое условие (a ∨ b) эквивалентно двум импликациям: ¬a → b и ¬b → a. Граф импликаций на 2n вершинах: x и ¬x для каждой переменной." },
    { at: 1, more: "Внутри компоненты сильной связности все литералы равны друг другу. Если x и ¬x оказались в одной компоненте — противоречие, решения нет." },
    { at: 2, more: "Присваивание: x истинно, если компонента x позже компоненты ¬x в топологическом порядке (у Тарьяна номера компонент идут в обратном порядке — сравнение меняется). Импликация никогда не ведёт из истины в ложь." },
  ]);
  N("floyd-warshall-negative-cycles-fixed-length-path", [
    { m: /^k = 0/, more: "После фазы k d[i][j] — кратчайший путь, у которого все промежуточные вершины из {0, …, k}. Новая вершина k либо не нужна, либо путь проходит через неё ровно один раз: d[i][k] + d[k][j]." },
    { at: "last", more: "Отрицательный цикл — d[i][i] < 0 после всех фаз. Порядок циклов важен: k — внешний. O(n³), для n ≤ 500." },
  ]);
  N("minimum-spanning-tree-second-best-mst", [
    { at: 0, more: "Краскал: рёбра по возрастанию веса, берём ребро, если оно соединяет разные компоненты (проверка через DSU). Корректность — лемма о разрезе: самое лёгкое ребро через любой разрез входит в некоторое MST." },
    { m: /одн(ой|у) компонент|цикл/, more: "Ребро внутри одной компоненты замкнуло бы цикл. Оно самое тяжёлое на этом цикле (рёбра идут по возрастанию), а такое ребро никогда не нужно в MST." },
    { at: "last", more: "Второе по весу остовное: для каждого не взятого ребра (u, v, w) замените им максимальное ребро на пути u–v в MST (двоичные подъёмы с максимумом). Лучший обмен даёт ответ." },
  ]);
  N("euler-path-circuit", [
    { at: 0, more: "Эйлеров цикл существует, если граф связен (по рёбрам) и все степени чётные; путь — если ровно две вершины нечётной степени, и путь идёт из одной в другую." },
    { at: "last", more: "Алгоритм Хирхольцера: идём по неиспользованным рёбрам, пока можно; застряв, добавляем вершину в ответ и откатываемся. Ответ — в обратном порядке. O(m) с указателем на следующее ребро у каждой вершины." },
  ]);
  N("heavy-light-decomposition", [
    { at: 0, more: "Тяжёлый ребёнок — с наибольшим поддеревом. Тяжёлые рёбра складываются в пути; DFS, который сначала идёт в тяжёлого ребёнка, даёт каждому пути непрерывный отрезок позиций — по ним строится дерево отрезков." },
    { at: 1, more: "Поднимаем ту вершину, у которой голова пути глубже: берём отрезок [pos[head], pos[v]] и прыгаем в родителя головы. Так не перепрыгнем LCA." },
    { at: 2, more: "Каждое лёгкое ребро на пути вверх хотя бы удваивает размер поддерева — их O(log n). Запрос на пути — O(log n) отрезков, с деревом отрезков O(log² n)." },
  ]);
  N("centroid-decomposition", [
    { at: 0, more: "Центроид — вершина, после удаления которой все куски не больше половины. Он всегда существует. Ищем: идём в ребёнка с поддеревом > n/2, пока такой есть." },
    { at: "last", more: "Каждый уровень разбиения уменьшает куски вдвое, глубина O(log n). Любой путь проходит через центроид, на котором его концы впервые разделились — так считают пути с условием за O(n log n) или O(n log² n)." },
  ]);
  N("maximum-flow-dinic", [
    { at: 0, more: "Остаточная сеть: у каждого ребра остаток c − f, а у обратного — f (можно «отменить» поток). Поток максимален, когда в остаточной сети нет пути из s в t (теорема Форда–Фалкерсона)." },
    { m: /^Фаза 1/, more: "BFS даёт уровни; оставляем только рёбра уровень → уровень + 1. В такой сети все пути из s в t кратчайшие, и блокирующий поток ищется DFS-ами с указателем на текущее ребро (ptr) — мёртвые рёбра не просматриваются повторно." },
    { at: "last", more: "Каждая фаза увеличивает расстояние s → t, фаз ≤ n. Итого O(n²m), а на единичных пропускных способностях (паросочетания) — O(m√n). Минимальный разрез — вершины, достижимые из s в остаточной сети." },
  ]);
  N("bipartite-matching-kuhn-and-hopcroft-karp", [
    { at: 0, more: "Увеличивающая цепь чередует свободные и занятые рёбра и начинается и кончается в свободных вершинах. Паросочетание максимально ⇔ увеличивающих цепей нет (теорема Бержа)." },
    { m: /^Инвертируем/, more: "Свободные рёбра цепи становятся занятыми и наоборот: занятых на одно больше. Вершины, уже бывшие в паросочетании, остаются в нём — меняются только их пары." },
    { at: "last", more: "Кун — O(n·m), но очень быстр на практике (особенно с перемешиванием и жадной инициализацией). Хопкрофт–Карп ищет сразу максимальный набор кратчайших цепей: O(m√n). Минимальное вершинное покрытие = размер паросочетания (Кёниг)." },
  ]);
  N("convex-hull-and-point-in-convex-polygon", [
    { at: 0, more: "Монотонная цепочка (Эндрю): после сортировки точки идут слева направо. Нижняя оболочка — это цепочка, которая всё время поворачивает против часовой стрелки." },
    { m: /по часовой/, more: "Последние две точки цепочки и новая точка образуют правый поворот (векторное произведение ≤ 0) — средняя точка лежит не снаружи, она не на оболочке. Снимаем её; так может уйти несколько точек подряд." },
    { at: "last", more: "O(n log n) из-за сортировки. Точка в выпуклом многоугольнике за O(log n): бинпоиск по углу от вершины 0 до нужного треугольника, затем одно векторное произведение. Аккуратно с коллинеарными точками на границе." },
  ]);
  N("modular-arithmetic-and-a-modint", [
    { at: 0, more: "Все операции берут остаток сразу, чтобы числа не росли. Вычитание: (a − b + M) % M, иначе в C++ получится отрицательный остаток." },
    { at: "last", more: "Деление — умножение на обратный: a / b = a·b^(M−2) для простого M. Ноль обратного не имеет — частая ошибка в формулах с C(n, k)." },
  ]);
  N("euler-s-totient-function", [
    { at: 0, more: "φ(n) — количество чисел от 1 до n, взаимно простых с n. Для n = ∏ pᵢ^kᵢ: φ(n) = n·∏ (1 − 1/pᵢ). Нужны только различные простые делители." },
    { at: "last", more: "Теорема Эйлера: a^φ(m) ≡ 1 (mod m) при gcd(a, m) = 1 — отсюда понижение огромных показателей: a^e ≡ a^(e mod φ(m)). Для всех чисел до N φ считают решетом." },
  ]);
  N("integer-factorization", [
    { at: 0, more: "Пробное деление до √n: если делителя ≤ √n нет, число простое. После каждого найденного делителя n уменьшается, и граница √n — тоже." },
    { at: "last", more: "Для n до 10¹⁸ — ρ-алгоритм Полларда (ожидаемо O(n^(1/4))) вместе с Миллером–Рабином: проверяем на простоту, иначе ищем делитель и рекурсивно раскладываем обе части." },
  ]);
})();

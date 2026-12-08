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
      const [m0, ab] = inp.split("|"); const m = Math.max(2, Math.min(24, nums(m0, [12])[0])); const [a, b] = nums(ab, [7, 9]);
      const draw = (hl, arcs, note, side) => (g) => {
        I.title(g, `Вычисления по модулю ${m}: числа живут на циферблате`);
        const P = clock(g, m, hl);
        (arcs || []).forEach(([u, v]) => { const [x1, y1] = P(u), [x2, y2] = P(v); I.path(g, `M${x1},${y1} Q300,250 ${x2},${y2}`, { arrow: true, sw: 1.6, dash: "5 4" }); });
        (side || []).forEach((s, k) => I.text(g, 520, 120 + k * 30, s, { anchor: "start", size: 15 }));
        note && I.caption(g, note, I.W / 2, 482);
      };
      F(`Остаток всегда в [0, ${m}). В C++ (−7) % ${m} = −${7 % m}, поэтому пишут ((x % m) + m) % m.`, draw({}, [], null, [`(−7) mod ${m} = ${mod(-7, m)}`]));
      F(`${a} + ${b} = ${a + b} ≡ <b>${mod(a + b, m)}</b>: от ${mod(a, m)} проходим ${b} делений.`, draw({ [mod(a, m)]: "hatch", [mod(a + b, m)]: "black" }, [[mod(a, m), mod(a + b, m)]], null, [`${a} + ${b} ≡ ${mod(a + b, m)}`]));
      F(`${a} · ${b} = ${a * b} ≡ <b>${mod(a * b, m)}</b>. Умножение — это ${b} прыжков по ${mod(a, m)}. Перед умножением берите остаток, а произведение считайте в long long.`, draw({ [mod(a * b, m)]: "black" }, range(b).map((k) => [mod(a * k, m), mod(a * (k + 1), m)]), null, [`${a} · ${b} ≡ ${mod(a * b, m)}`]));
      const inv = range(m).find((x) => (a * x) % m === 1);
      F(inv !== undefined ? `Деление = умножение на обратный: ${a}⁻¹ ≡ ${inv}, т.к. ${a}·${inv} ≡ 1. Для простого m: a⁻¹ = a^(m−2).` : `gcd(${a}, ${m}) = ${gcd(a, m)} ≠ 1 — обратного к ${a} по модулю ${m} нет.`, draw(inv !== undefined ? { [mod(a, m)]: "hatch", [inv]: "black", 1: "cross" } : { [mod(a, m)]: "hatch" }, [], null, inv !== undefined ? [`${a}⁻¹ ≡ ${inv}`] : ["обратного нет"]));
    },
  });

  def("binary-exponentiation-and-64-bit-mulmod", {
    kind: "биты степени", input: "3 13 1000", hint: "a n m: a^n mod m",
    run(inp, F) {
      const [a, n, m] = nums(inp, [3, 13, 1000]); const bits = n.toString(2).split("").reverse();
      const sq = [mod(a, m)]; for (let k = 1; k < bits.length; k++) sq.push((sq[k - 1] * sq[k - 1]) % m);
      let res = 1; const rows = [];
      const draw = (k, note) => { const R = res; return (g) => {
        I.title(g, `${a}^${n} mod ${m}: n = ${n.toString(2)}₂ — перемножаем a^(2^k) там, где бит = 1`);
        const cells = [bits.map((b) => b), sq.map((v, i) => v), bits.map((_, i) => "2^" + i)];
        const marks = {}; bits.forEach((b, i) => { if (i <= k && b === "1") marks["1," + i] = "hatch"; if (i === k) marks["0," + i] = "black"; });
        I.table(g, cells, { y: 110, cw: 80, ch: 48, rowHead: ["бит", "a^(2^k)", "k"], marks });
        I.text(g, I.W / 2, 330, `результат = ${R}`, { size: 20, bold: true, serif: true });
        note && I.caption(g, note, I.W / 2, 440);
      }; };
      F("Каждый следующий квадрат: a^(2^(k+1)) = (a^(2^k))². Битов — log₂ n.", draw(-1));
      bits.forEach((b, k) => { if (b === "1") res = (res * sq[k]) % m; F(`Бит ${k} = ${b}: ${b === "1" ? `умножаем результат на ${sq[k]} → ${res}` : "пропускаем"}.`, draw(k)); });
      F(`${a}^${n} mod ${m} = <b>${res}</b> за O(log n). Для модулей до 10¹⁸ умножение делают через __int128 (mulmod), иначе переполнение.`, draw(bits.length));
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
    kind: "решётка", input: "3 5 7", hint: "a b c: a·x + b·y = c",
    run(inp, F) {
      const [a, b, c] = nums(inp, [3, 5, 7]);
      const ext = (p, q) => { if (!q) return [p, 1, 0]; const [d, x1, y1] = ext(q, p % q); return [d, y1, x1 - Math.floor(p / q) * y1]; };
      const [d, x0, y0] = ext(Math.abs(a), Math.abs(b));
      const sx = a < 0 ? -1 : 1, sy = b < 0 ? -1 : 1;
      const R = 8;
      const draw = (sols, note) => (g) => {
        const A = I.axes(g, { xr: [-R, R], yr: [-R, R], x: 220, y: 30, w: 420, h: 420, step: 2 });
        for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) I.circle(g, A.X(x), A.Y(y), 1.6, { fill: "black", sw: 0 });
        if (b) I.fn(g, A, (x) => (c - a * x) / b, { sw: 2.2, label: `${a}x + ${b}y = ${c}`, lx: -R + 1 });
        sols.forEach(([x, y], i) => I.pt(g, A, x, y, { r: 6, fill: i === 0 ? "black" : "hatch", label: i < 3 ? `(${x}, ${y})` : undefined }));
        note && I.caption(g, note, I.W / 2, 486);
      };
      F(`Ищем целые точки на прямой ${a}x + ${b}y = ${c}. Решение есть ⇔ gcd(${a}, ${b}) = ${d} делит ${c}.`, draw([]));
      if (c % d) { F(`${d} не делит ${c} — целых решений нет: прямая не проходит ни через одну точку решётки.`, draw([])); return; }
      const X = x0 * (c / d) * sx, Y = y0 * (c / d) * sy;
      F(`Расширенный Евклид: ${a}·${x0 * sx} + ${b}·${y0 * sy} = ${d}. Умножаем на ${c / d}: частное решение (${X}, ${Y}).`, draw([[X, Y]]));
      const sols = []; for (let t = -30; t <= 30; t++) { const x = X + t * (b / d), y = Y - t * (a / d); if (Math.abs(x) <= R && Math.abs(y) <= R) sols.push([x, y]); }
      F(`Все решения: x = ${X} + t·${b / d}, y = ${Y} − t·${a / d}. Точки идут по прямой с шагом (${b / d}, ${-a / d}).`, draw(sols));
    },
  });

  def("linear-congruence-a-x-b-and-the-modular-inverse", {
    kind: "таблица", input: "6 4 10", hint: "a b m: a·x ≡ b (mod m)",
    run(inp, F) {
      let [a, b, m] = nums(inp, [6, 4, 10]); m = Math.max(2, Math.min(20, m));
      const row = range(m).map((x) => mod(a * x, m)), d = gcd(a, m);
      const draw = (marks, note) => (g) => { I.title(g, `Таблица a·x mod ${m}`); I.table(g, [range(m), row], { y: 140, cw: Math.min(46, 740 / m), ch: 46, rowHead: ["x", `${a}x mod ${m}`], marks }); note && I.caption(g, note, I.W / 2, 400); };
      F(`Значения a·x по модулю m повторяются с периодом m / gcd(a, m) = ${m / d}: достигаются только кратные ${d}.`, draw({}));
      const sol = range(m).filter((x) => row[x] === mod(b, m));
      const marks = {}; sol.forEach((x) => { marks["1," + x] = "black"; marks["0," + x] = "hatch"; });
      F(sol.length ? `${mod(b, m)} делится на gcd = ${d} → решений ровно ${d}: x ∈ {${sol.join(", ")}}. Делим всё на d и умножаем на обратный к a/d по модулю m/d.` : `${mod(b, m)} не делится на gcd = ${d} — решений нет.`, draw(marks));
      if (d === 1) F(`gcd = 1: обратный элемент ${a}⁻¹ ≡ ${range(m).find((x) => row[x] === 1)} существует.`, draw({}));
      else F(`Обратный к ${a} по модулю ${m} не существует (gcd ≠ 1). Обратный есть ⇔ gcd(a, m) = 1; для всех 1..n по простому p: inv[i] = −(p / i) · inv[p mod i].`, draw({}));
    },
  });

  def("chinese-remainder-theorem-and-garner-s-algorithm", {
    kind: "таблица остатков", input: "2 3 | 3 5", hint: "остатки r1 r2 | модули m1 m2 (взаимно простые, до 9)",
    run(inp, F) {
      const [r0, m0] = inp.split("|"); let [r1, r2] = nums(r0, [2, 3]); let [m1, m2] = nums(m0, [3, 5]); m1 = Math.min(9, m1); m2 = Math.min(9, m2);
      r1 = mod(r1, m1); r2 = mod(r2, m2); const M = (m1 * m2) / gcd(m1, m2);
      const T = range(m1).map(() => Array(m2).fill(""));
      for (let x = 0; x < m1 * m2; x++) if (T[x % m1][x % m2] === "") T[x % m1][x % m2] = x < M ? x : "";
      const draw = (k, marks, note) => (g) => {
        I.title(g, `Клетка (x mod ${m1}, x mod ${m2}) для x = 0..${M - 1}`);
        const S = T.map((r) => r.map((v) => (v !== "" && v <= k ? v : "")));
        I.table(g, S, { y: 70, cw: 56, ch: 40, rowHead: range(m1).map((i) => "≡" + i), colHead: range(m2).map((j) => "≡" + j), marks, corner: `mod ${m1} \\ mod ${m2}` });
        note && I.caption(g, note, I.W / 2, 470);
      };
      F("Число x ставим в строку x mod m1 и столбец x mod m2. Идём по диагонали с переносом.", draw(-1, {}));
      for (let k = 0; k < M; k += Math.max(1, Math.floor(M / 5))) F(`x = 0..${k}: ${gcd(m1, m2) === 1 ? "каждая клетка заполняется ровно один раз" : "заполняются не все клетки"}.`, draw(k, { [`${k % m1},${k % m2}`]: "black" }));
      const x = range(M).find((v) => v % m1 === r1 && v % m2 === r2);
      F(x !== undefined ? `Взаимно простые модули — таблица заполнена полностью, значит любая пара остатков (${r1}, ${r2}) встречается ровно один раз: <b>x = ${x}</b> mod ${M}.` : `Модули не взаимно просты: пары (${r1}, ${r2}) нет в таблице — система несовместна.`, draw(M, x !== undefined ? { [`${r1},${r2}`]: "black" } : {}));
      F("В коде: x = r1 + m1 · ((r2 − r1) / g · inv(m1/g, m2/g) mod m2/g) — по очереди сливаем уравнения. Гарнер даёт смешанную систему счисления без больших чисел.", draw(M, x !== undefined ? { [`${r1},${r2}`]: "black" } : {}));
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
    kind: "решето", input: "40", hint: "N (до 60)",
    run(inp, F) {
      const N = Math.max(10, Math.min(60, nums(inp, [40])[0])), lp = Array(N + 1).fill(0), pr = [];
      const C = 10;
      const draw = (i, hit, note) => { const L = lp.slice(), H = new Set(hit); return (g) => {
        I.title(g, "lp[x] — наименьший простой делитель; каждое составное вычёркивается ровно один раз");
        const rows = Math.ceil((N - 1) / C), cells = range(rows).map((r) => range(C).map((c) => { const v = r * C + c + 2; return v <= N ? `${v}${L[v] ? "·" + L[v] : ""}` : ""; }));
        const marks = {}; for (let v = 2; v <= N; v++) { const k = `${Math.floor((v - 2) / C)},${(v - 2) % C}`; if (v === i) marks[k] = "black"; else if (H.has(v)) marks[k] = "hatch"; else if (L[v] && L[v] !== v) marks[k] = "light"; }
        I.table(g, cells, { y: 70, cw: 66, ch: Math.min(42, 360 / rows), marks, size: 12 });
        I.text(g, 60, 455, "простые: " + pr.join(" "), { anchor: "start", size: 13 });
      }; };
      for (let i = 2; i <= N; i++) {
        if (!lp[i]) { lp[i] = i; pr.push(i); }
        const hit = []; for (const p of pr) { if (p > lp[i] || i * p > N) break; lp[i * p] = p; hit.push(i * p); }
        if (i <= 8 || i === 12) F(`i = ${i}${lp[i] === i ? " — простое" : ", lp = " + lp[i]}: помечаем i·p для простых p ≤ lp[i]: ${hit.join(", ") || "—"} (их lp = p).`, draw(i, hit));
      }
      F("Каждое x получает lp ровно один раз (x = lp[x] · i) — O(N). По lp раскладывают на множители за O(log x) и считают φ, μ мультипликативно.", draw(-1, []));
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
    kind: "ρ Полларда", input: "8051 | 1", hint: "n | c в f(x) = x² + c",
    run(inp, F) {
      const [n0, c0] = inp.split("|"); const n = Math.max(15, Math.floor(nums(n0, [8051])[0])), c = nums(c0, [1])[0];
      const f = (x) => (x * x + c) % n;
      let p = 0; for (let q = 2; q * q <= n; q++) if (n % q === 0) { p = q; break; }
      const seq = [2]; for (let i = 0; i < 40; i++) seq.push(f(seq[seq.length - 1]));
      const draw = (k, t, h, note) => (g) => {
        I.title(g, `x → x² + ${c} mod n. По модулю делителя p = ${p || "?"} последовательность зацикливается раньше`);
        I.table(g, [seq.slice(0, 12), p ? seq.slice(0, 12).map((x) => x % p) : []], { y: 80, cw: 58, ch: 40, rowHead: ["x mod n", `x mod ${p}`], colHead: range(12).map((i) => "x" + i), marks: { ["0," + t]: "hatch", ["0," + h]: "cross", ["1," + t]: "hatch", ["1," + h]: "cross" } });
        k.forEach((s, i) => I.text(g, 80, 220 + i * 26, s, { anchor: "start", size: 14 }));
        note && I.caption(g, note, I.W / 2, 476);
      };
      F(`Хотим разложить n = ${n}. Пробное деление — O(√n); ρ-алгоритм Полларда — около O(n^(1/4)).`, draw([], -1, -1));
      let t = 0, h = 0; const log = [];
      for (let it = 1; it <= 12; it++) {
        t += 1; h += 2; if (h >= seq.length) break;
        const d = gcd(Math.abs(seq[t] - seq[h]), n);
        log.push(`черепаха x${t} = ${seq[t]}, заяц x${h} = ${seq[h]}: gcd(|x${t} − x${h}|, n) = ${d}`);
        F(d === 1 ? "gcd = 1 — ещё не совпали по модулю p, продолжаем." : d === n ? "gcd = n — неудача, меняем c." : `Найден делитель <b>${d}</b>: ${n} = ${d} · ${n / d}. Значения совпали по модулю ${d}, но не по модулю n.`, draw(log.slice(-8), t < 12 ? t : -1, h < 12 ? h : -1));
        if (d !== 1) break;
      }
    },
  });

  def("euler-s-totient-function", {
    kind: "взаимная простота", input: "36", hint: "n (до 60)",
    run(inp, F) {
      const n = Math.max(2, Math.min(60, nums(inp, [36])[0])), C = 12;
      const ps = []; { let m = n; for (let p = 2; p * p <= m; p++) if (m % p === 0) { ps.push(p); while (m % p === 0) m /= p; } if (m > 1) ps.push(m); }
      const draw = (k, note) => (g) => {
        I.title(g, `φ(${n}) — сколько чисел 1..${n} взаимно просты с ${n}`);
        const rows = Math.ceil(n / C), cells = range(rows).map((r) => range(C).map((c) => (r * C + c + 1 <= n ? r * C + c + 1 : "")));
        const marks = {}; for (let v = 1; v <= n; v++) { const key = `${Math.floor((v - 1) / C)},${(v - 1) % C}`; const hit = ps.slice(0, k).some((p) => v % p === 0); marks[key] = hit ? "light" : k >= ps.length ? "hatch" : undefined; }
        I.table(g, cells, { y: 70, cw: 52, ch: 40, marks });
        note && I.caption(g, note, I.W / 2, 470);
      };
      F(`${n} = ${ps.map((p) => p).join(" · ")}^… Простые делители: ${ps.join(", ")}.`, draw(0));
      let phi = n; ps.forEach((p, i) => { phi = (phi / p) * (p - 1); F(`Убираем кратные ${p}: остаётся доля (1 − 1/${p}). Текущее значение ${phi}.`, draw(i + 1)); });
      F(`φ(${n}) = ${n} · ∏(1 − 1/p) = <b>${phi}</b> (заштрихованы). O(√n). Для всех чисел до N — решетом. Теорема Эйлера: a^φ(n) ≡ 1 при gcd(a, n) = 1.`, draw(ps.length));
    },
  });

  def("number-and-sum-of-divisors", {
    kind: "решётка делителей", input: "72", hint: "n с не более чем двумя разными простыми делителями (например 72, 200, 108)",
    run(inp, F) {
      const n = Math.max(2, Math.floor(nums(inp, [72])[0]));
      const fac = []; { let m = n; for (let p = 2; p * p <= m; p++) if (m % p === 0) { let e = 0; while (m % p === 0) { m /= p; e++; } fac.push([p, e]); } if (m > 1) fac.push([m, 1]); }
      if (fac.length === 1) fac.push([1, 0]);
      const [[p, a], [q, b]] = fac.length > 2 ? [[fac[0][0], fac[0][1]], [n / Math.pow(fac[0][0], fac[0][1]), 1]] : fac;
      const T = range(b + 1).map((j) => range(a + 1).map((i) => Math.pow(p, i) * Math.pow(q, j)));
      const draw = (marks, note) => (g) => { I.title(g, `Делители ${n} = ${p}^${a}${q > 1 ? " · " + q + "^" + b : ""}: таблица ${p}^i · ${q}^j`); I.table(g, T, { y: 90, cw: 70, ch: 50, marks, colHead: range(a + 1).map((i) => `${p}^${i}`), rowHead: range(b + 1).map((j) => `${q}^${j}`) }); note && I.caption(g, note, I.W / 2, 460); };
      F(`Каждый делитель выбирает степень каждого простого независимо: ${a + 1} · ${b + 1} вариантов.`, draw({}));
      const all = {}; T.forEach((r, j) => r.forEach((_, i) => (all[j + "," + i] = "hatch")));
      const sig = ((Math.pow(p, a + 1) - 1) / (p - 1)) * (q > 1 ? (Math.pow(q, b + 1) - 1) / (q - 1) : 1);
      F(`Число делителей d(n) = ∏(e + 1) = <b>${(a + 1) * (b + 1)}</b>. Сумма σ(n) = ∏(p^(e+1) − 1)/(p − 1) = <b>${sig}</b>.`, draw(all));
      F("Обе функции мультипликативны — считаются по разложению или линейным решетом для всех чисел сразу. Самые «делительные» числа до 10⁹ имеют 1344 делителя.", draw({}));
    },
  });

  def("power-of-a-prime-dividing-n", {
    kind: "формула Лежандра", input: "30 2", hint: "n p (n до 64)",
    run(inp, F) {
      let [n, p] = nums(inp, [30, 2]); n = Math.max(2, Math.min(64, n)); p = Math.max(2, p);
      const levels = []; for (let q = p; q <= n; q *= p) levels.push(q);
      const draw = (k, note) => (g) => {
        I.title(g, `Сколько раз ${p} входит в ${n}! — считаем «точки» по уровням p, p², p³ …`);
        const cw = Math.min(24, 740 / n), x0 = 40;
        for (let v = 1; v <= n; v++) { I.text(g, x0 + (v - 0.5) * cw, 420, v, { size: 9, color: "#666", rotate: n > 30 ? -90 : 0 }); levels.slice(0, k).forEach((q, l) => { if (v % q === 0) I.rect(g, x0 + (v - 1) * cw + 2, 390 - l * (cw + 2) - cw, cw - 4, cw - 4, { fill: l === k - 1 ? "black" : "hatch", sw: 1 }); }); }
        levels.slice(0, k).forEach((q, l) => I.text(g, x0 + n * cw + 10, 390 - l * (cw + 2) - cw / 2, `⌊${n}/${q}⌋ = ${Math.floor(n / q)}`, { anchor: "start", size: 12 }));
        note && I.caption(g, note, I.W / 2, 470);
      };
      let s = 0;
      F("Каждое число 1..n даёт столько множителей p, сколько квадратиков над ним.", draw(0));
      levels.forEach((q, k) => { s += Math.floor(n / q); F(`Уровень ${q}: кратных ${q} среди 1..${n} — ⌊${n}/${q}⌋ = ${Math.floor(n / q)}. Сумма ${s}.`, draw(k + 1)); });
      F(`Ответ: <b>${s}</b> = Σ ⌊n / p^i⌋. O(log_p n). Для составного k — разложить k и взять минимум по простым.`, draw(levels.length));
    },
  });

  def("factorial-modulo-p", {
    kind: "блоки по p", input: "23 5", hint: "n p: n! без множителей p по модулю p (n до 40)",
    run(inp, F) {
      let [n, p] = nums(inp, [23, 5]); n = Math.max(2, Math.min(40, n)); p = Math.max(2, Math.min(11, p));
      const draw = (N, note) => (g) => {
        I.title(g, `n! без множителей ${p}: числа 1..${N} по строкам длины ${p}`);
        const rows = Math.ceil(N / p), cells = range(rows).map((r) => range(p).map((c) => (r * p + c + 1 <= N ? r * p + c + 1 : "")));
        const marks = {}; for (let v = 1; v <= N; v++) marks[`${Math.floor((v - 1) / p)},${(v - 1) % p}`] = v % p === 0 ? "black" : v > Math.floor(N / p) * p ? "dots" : "hatch";
        I.table(g, cells, { y: 60, cw: 56, ch: Math.min(40, 380 / rows), marks });
        note && I.caption(g, note, I.W / 2, 474);
      };
      let res = 1, N = n;
      const wil = p - 1;
      while (N > 1) {
        const full = Math.floor(N / p);
        let tail = 1; for (let v = 1; v <= N % p; v++) tail = (tail * v) % p;
        const before = res; res = (res * (full % 2 ? wil : 1) * tail) % p;
        F(`N = ${N}: каждая полная строка (без чёрного кратного) даёт (p−1)! ≡ −1 (теорема Вильсона): (−1)^${full}. Хвост ${N % p} чисел: ${tail}. Чёрные кратные p/p = 1..${full} — это снова задача для N = ${full}.`, draw(N));
        N = full;
      }
      F(`Ответ: <b>${res}</b>. Рекурсия глубины log_p n, каждый шаг O(p) (или O(1) с предподсчётом факториалов до p).`, draw(n));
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
    kind: "таблица степеней", input: "11", hint: "простое p (до 19)",
    run(inp, F) {
      let p = Math.max(3, Math.min(19, nums(inp, [11])[0])); while (!isPrime(p)) p++;
      const T = range(1, p).map((g) => range(1, p).map((k) => pw(g, k, p)));
      const ord = (g) => range(1, p).find((k) => pw(g, k, p) === 1);
      const draw = (marks, note) => (g) => { I.title(g, `g^k mod ${p}`); I.table(g, T, { y: 60, cw: Math.min(46, 700 / p), ch: Math.min(34, 380 / p), rowHead: range(1, p).map((x) => "g=" + x), colHead: range(1, p).map((k) => "k" + k), marks, size: 11 }); note && I.caption(g, note, I.W / 2, 476); };
      F(`Строка g — его степени. Порядок g — первая степень, равная 1; он делит ${p - 1}.`, draw({}));
      const roots = range(1, p).filter((g) => ord(g) === p - 1), m = {};
      roots.forEach((g) => range(p - 1).forEach((k) => (m[`${g - 1},${k}`] = "hatch")));
      F(`Первообразные корни — строки, где встречаются все ${p - 1} остатков: ${roots.join(", ")}. Их φ(${p - 1}) = ${roots.length}.`, draw(m));
      F(`Поиск: g — корень ⇔ g^((p−1)/q) ≠ 1 для каждого простого q | p − 1. Тогда x^k ≡ a сводится к дискретному логарифму по основанию g.`, draw({ [`${roots[0] - 1},${p - 2}`]: "black" }));
    },
  });

  def("montgomery-multiplication", {
    kind: "числа", input: "7 15 17", hint: "a b n (n нечётное, R = 2^5 = 32)",
    run(inp, F) {
      const [a, b, n] = nums(inp, [7, 15, 17]); const R = 32;
      const nInv = range(R).find((x) => (n * x) % R === 1), np = mod(-nInv, R);
      const redc = (T) => { const m = ((T % R) * np) % R; const t = (T + m * n) / R; return [t >= n ? t - n : t, m]; };
      const aR = (a * R) % n, bR = (b * R) % n, T = aR * bR;
      const [cR, m1] = redc(T), [c] = redc(cR);
      const rows = [`R = 2^5 = ${R} > n = ${n}, gcd(R, n) = 1`, `n' = −n⁻¹ mod R = ${np}`, `ā = a·R mod n = ${aR},  b̄ = ${bR}`, `T = ā · b̄ = ${T}`, `m = (T mod R) · n' mod R = ${m1}`, `t = (T + m·n) / R = ${(T + m1 * n) / R}  — деление на R = сдвиг`, `c̄ = ${cR},  из формы Монтгомери: ${c}`];
      const draw = (k, note) => (g) => { I.title(g, "Умножение по модулю без деления: только умножения и сдвиги"); rows.slice(0, k).forEach((s, i) => I.text(g, 80, 90 + i * 44, s, { anchor: "start", size: 17, bold: i === k - 1 })); note && I.caption(g, note, I.W / 2, 460); };
      for (let k = 1; k <= rows.length; k++) F(k === 5 ? "Подбираем m так, чтобы T + m·n делилось на R." : k === rows.length ? `Проверка: ${a}·${b} mod ${n} = ${(a * b) % n} = <b>${c}</b>. Выгодно, когда умножений много (Миллер–Рабин, Поллард).` : "Переводим числа в форму Монтгомери x̄ = x·R mod n.", draw(k));
    },
  });

  def("fibonacci-numbers", {
    kind: "спираль", input: "9", hint: "сколько квадратов (до 10)",
    run(inp, F) {
      const K = Math.max(3, Math.min(10, nums(inp, [9])[0])); const f = [1, 1]; while (f.length < K) f.push(f[f.length - 1] + f[f.length - 2]);
      // build squares rectangle
      let x = 0, y = 0, w = 1, h = 1; const sq = [[0, 0, 1]];
      for (let i = 1; i < K; i++) { const s = f[i], d = i % 4; let sx, sy; if (d === 1) { sx = x + w; sy = y; w += s; } else if (d === 2) { sx = x; sy = y + h; h += s; } else if (d === 3) { sx = x - s; sy = y; x -= s; w += s; } else { sx = x; sy = y - s; y -= s; h += s; } sq.push([sx, sy, s]); }
      const draw = (k, note) => (g) => {
        I.title(g, "Квадраты со сторонами F(1), F(2), … складываются в прямоугольник F(k) × F(k+1)");
        const B = sq.slice(0, k); const minx = Math.min(...B.map((s) => s[0])), miny = Math.min(...B.map((s) => s[1])), maxx = Math.max(...B.map((s) => s[0] + s[2])), maxy = Math.max(...B.map((s) => s[1] + s[2]));
        const sc = Math.min(560 / (maxx - minx), 380 / (maxy - miny));
        B.forEach(([sx, sy, s], i) => I.box(g, 40 + (sx - minx) * sc, 60 + (sy - miny) * sc, s * sc, s * sc, s * sc > 22 ? s : "", { fill: i === k - 1 ? "hatch" : "white", size: Math.min(20, s * sc / 3) }));
        I.text(g, 640, 90, "F: " + f.slice(0, k).join(" "), { anchor: "start", size: 14 });
        note && I.caption(g, note, I.W / 2, 476);
      };
      for (let k = 1; k <= K; k++) F(k < 3 ? "F(1) = F(2) = 1." : `F(${k}) = F(${k - 1}) + F(${k - 2}) = ${f[k - 1]}: новый квадрат приставляется к длинной стороне.`, draw(k));
      F("Быстро: [[1,1],[1,0]]^n или «удвоение» F(2k) = F(k)(2F(k+1) − F(k)), F(2k+1) = F(k)² + F(k+1)² — O(log n). gcd(F(m), F(n)) = F(gcd(m, n)).", draw(K));
    },
  });

  def("balanced-ternary", {
    kind: "разряды", input: "47", hint: "целое n",
    run(inp, F) {
      let n = Math.floor(nums(inp, [47])[0]); const orig = n; const digits = []; const rows = [];
      while (n !== 0) { let r = mod(n, 3); let d = r === 2 ? -1 : r; digits.push(d); rows.push([n, r, d === -1 ? "Z (−1)" : d, (n - d) / 3]); n = (n - d) / 3; }
      const draw = (k, note) => (g) => {
        I.title(g, "Сбалансированная троичная: цифры −1 (Z), 0, 1");
        I.table(g, rows.slice(0, k), { x: 140, y: 70, cw: 120, ch: 38, colHead: ["n", "n mod 3", "цифра", "(n − d)/3"] });
        if (k === rows.length) { const s = digits.slice().reverse().map((d) => (d === -1 ? "Z" : d)); I.array(g, s, { y: 360, cw: 54, idx: false, label: "запись", marks: {} }); }
        note && I.caption(g, note, I.W / 2, 470);
      };
      for (let k = 1; k <= rows.length; k++) F(rows[k - 1][1] === 2 ? `Остаток 2 = 3 − 1: пишем цифру −1 (Z) и переносим +1 в старший разряд.` : `Остаток ${rows[k - 1][1]} — цифра ${rows[k - 1][1]}.`, draw(k));
      F(`${orig} = ${digits.slice().reverse().map((d) => (d === -1 ? "Z" : d)).join("")}. Проверка: Σ dᵢ·3ⁱ = ${digits.reduce((s, d, i) => s + d * Math.pow(3, i), 0)}. Применение — взвешивание гирями на обеих чашах.`, draw(rows.length));
    },
  });

  def("arbitrary-precision-arithmetic", {
    kind: "столбик", input: "4729 | 386", hint: "a | b: умножение в столбик (база 10 для наглядности)",
    run(inp, F) {
      const [a0, b0] = inp.split("|"); const A = (a0.match(/\d+/) || ["4729"])[0].slice(0, 7), B = (b0.match(/\d+/) || ["386"])[0].slice(0, 5);
      const a = A.split("").reverse().map(Number), b = B.split("").reverse().map(Number), c = Array(a.length + b.length).fill(0);
      const W = c.length;
      const draw = (k, carry, note) => { const C = c.slice(); return (g) => {
        I.title(g, "Цифры хранятся в обратном порядке (младшие первыми); база в коде — 10⁹");
        const pad = (arr) => range(W).map((i) => (W - 1 - i < arr.length ? arr[W - 1 - i] : ""));
        I.table(g, [pad(a), pad(b)], { y: 70, cw: 52, ch: 40, rowHead: ["a", "× b"] });
        I.table(g, [pad(C)], { y: 200, cw: 52, ch: 40, rowHead: [carry ? "после переносов" : "накопление"], marks: k >= 0 ? { ["0," + (W - 1 - k)]: "black" } : {} });
        note && I.caption(g, note, I.W / 2, 420);
      }; };
      F("c[i + j] += a[i] · b[j] для всех пар — O(n·m).", draw(-1, false));
      for (let j = 0; j < b.length; j++) { for (let i = 0; i < a.length; i++) c[i + j] += a[i] * b[j]; F(`Цифра b[${j}] = ${b[j]}: прибавляем a · ${b[j]} со сдвигом на ${j}.`, draw(j, false)); }
      for (let i = 0; i < W - 1; i++) { c[i + 1] += Math.floor(c[i] / 10); c[i] %= 10; }
      F(`Переносы: c[i+1] += c[i] / база, c[i] %= база. Результат ${A} × ${B} = <b>${c.slice().reverse().join("").replace(/^0+/, "") || 0}</b>. Для больших чисел — БПФ.`, draw(-1, true));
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
      F("Произведение многочленов = свёртка коэффициентов. БПФ переводит коэффициенты в значения в корнях из единицы, там умножение поточечное.", (g) => {
        const A = I.axes(g, { xr: [-1.4, 1.4], yr: [-1.4, 1.4], x: 240, y: 40, w: 340, h: 340, step: 0.5, ticks: false });
        I.fn(g, A, (x) => Math.sqrt(Math.max(0, 1 - x * x)), { dom: [-1, 1] }); I.fn(g, A, (x) => -Math.sqrt(Math.max(0, 1 - x * x)), { dom: [-1, 1] });
        range(n).forEach((k) => I.pt(g, A, Math.cos((2 * Math.PI * k) / n), Math.sin((2 * Math.PI * k) / n), { r: 6, fill: k ? "white" : "black", label: "w^" + k }));
        I.caption(g, `Корни из единицы степени ${n}: w = e^(2πi/${n}). Их квадраты — корни степени ${n / 2}: задача делится пополам.`, I.W / 2, 470);
      });
      F("A(x) = A₀(x²) + x·A₁(x²): чётные и нечётные коэффициенты. Рекурсию разворачивают: сначала переставляем входы по bit-reverse.", (g) => butterfly(g, n, -1));
      for (let s = 0; s < L; s++) F(`Уровень ${s + 1}: «бабочки» длины ${2 << s} — пары (u, v) → (u + w·v, u − w·v).`, (g) => butterfly(g, n, s));
      F(`log₂ ${n} = ${L} уровней по n операций: O(n log n). Умножение: FFT(a), FFT(b), поэлементно, обратное FFT (с w⁻¹ и делением на n). Для точности с double: ответы до ~10¹⁵.`, (g) => butterfly(g, n, L));
    },
  });

  def("number-theoretic-transform-and-convolution-modul", {
    kind: "свёртка", input: "1 2 3 | 4 5 6", hint: "коэффициенты a | b",
    run(inp, F) {
      const [a0, b0] = inp.split("|"); const a = nums(a0).slice(0, 7), b = nums(b0).slice(0, 7);
      const c = Array(a.length + b.length - 1).fill(0);
      const draw = (k, note) => { const C = c.slice(); return (g) => {
        I.title(g, "c[k] = Σ a[i]·b[j] по i + j = k — сумма по антидиагонали");
        const T = range(a.length).map((i) => range(b.length).map((j) => a[i] * b[j]));
        const marks = {}; range(a.length).forEach((i) => range(b.length).forEach((j) => { if (i + j === k) marks[i + "," + j] = "black"; else if (i + j < k) marks[i + "," + j] = "dots"; }));
        I.table(g, T, { x: 120, y: 80, cw: 56, ch: 44, rowHead: a.map((v) => "a=" + v), colHead: b.map((v) => "b=" + v), marks });
        I.array(g, C.map((v, i) => (i <= k ? v : null)), { y: 400, x: 120, cw: 56, label: "c" });
      }; };
      for (let k = 0; k < c.length; k++) { range(a.length).forEach((i) => { const j = k - i; if (j >= 0 && j < b.length) c[k] += a[i] * b[j]; }); F(`c[${k}] = ${c[k]}.`, draw(k)); }
      F("NTT делает то же в O(n log n), но по модулю простого p = c·2^k + 1 (998244353) вместо комплексных чисел — без погрешностей. Для любого модуля: три NTT + КТО или разбиение на 15-битные части.", draw(c.length));
    },
  });

  def("operations-on-polynomials-and-formal-power-serie", {
    kind: "удвоение точности", input: "1 -1 -1", hint: "коэффициенты A(x) (A[0] ≠ 0): найдём 1/A(x)",
    run(inp, F) {
      const A = nums(inp, [1, -1, -1]).slice(0, 6); const N = 16;
      // compute inverse series exactly with rationals as floats
      const inv = [1 / A[0]]; for (let k = 1; k < N; k++) { let s = 0; for (let i = 1; i <= Math.min(k, A.length - 1); i++) s += A[i] * inv[k - i]; inv.push(-s / A[0]); }
      const fmt = (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v.toFixed(2));
      const draw = (len, note) => (g) => {
        I.title(g, "Ньютон: B ← B·(2 − A·B) mod x^(2k): каждая итерация удваивает число верных коэффициентов");
        I.array(g, A.concat(Array(Math.max(0, 8 - A.length)).fill(0)), { y: 90, cw: 44, x: 120, label: "A" });
        I.array(g, range(N).map((i) => (i < len ? fmt(inv[i]) : "?")), { y: 220, cw: 42, x: 60, label: "1/A", marks: Object.fromEntries(range(len).map((i) => [i, i >= len / 2 ? "hatch" : "white"])), size: 12 });
        note && I.caption(g, note, I.W / 2, 400);
      };
      F("B₀ = 1 / A[0]: верен один коэффициент.", draw(1));
      for (let len = 2; len <= N; len *= 2) F(`Точность ${len}: новые коэффициенты (заштрихованы) получены одним умножением многочленов длины ${len}.`, draw(len));
      F(`Для A = 1 − x − x² обратный ряд — числа Фибоначчи. Итого O(n log n) (T(n) = T(n/2) + O(n log n)). Так же: деление с остатком, log, exp, sqrt рядов.`, draw(N));
    },
  });

  def("continued-fractions-and-best-rational-approximat", {
    kind: "числовая прямая", input: "3.14159265", hint: "вещественное x > 0",
    run(inp, F) {
      const x = Math.abs(nums(inp, [Math.PI])[0]) || Math.PI; const a = []; let y = x;
      for (let i = 0; i < 6; i++) { const ai = Math.floor(y); a.push(ai); if (Math.abs(y - ai) < 1e-9) break; y = 1 / (y - ai); }
      const conv = []; let [p0, q0, p1, q1] = [1, 0, a[0], 1]; conv.push([p1, q1]);
      for (let i = 1; i < a.length; i++) { const p = a[i] * p1 + p0, q = a[i] * q1 + q0; conv.push([p, q]); [p0, q0, p1, q1] = [p1, q1, p, q]; }
      const draw = (k, note) => (g) => {
        I.title(g, `x = [${a.join("; ")}]: подходящие дроби p/q по очереди с разных сторон от x`);
        const lo = Math.floor(x) - 0.2, hi = Math.floor(x) + 1.2;
        const A = I.axes(g, { xr: [lo, hi], yr: [0, k + 2], x: 60, y: 40, w: 700, h: 340, grid: false });
        I.seg(g, A, x, 0, x, k + 2, { sw: 2.5 }); I.text(g, A.X(x), 30, "x = " + x, { size: 13, bold: true });
        conv.slice(0, k + 1).forEach(([p, q], i) => { const v = p / q; if (v >= lo && v <= hi) I.pt(g, A, v, i + 1, { r: 6, fill: i === k ? "black" : "hatch", label: `${p}/${q}  (ошибка ${Math.abs(v - x).toExponential(1)})`, dx: v < x ? -10 : 10 }); });
        note && I.caption(g, note, I.W / 2, 470);
      };
      conv.forEach(([p, q], k) => F(k === 0 ? `a₀ = ⌊x⌋ = ${a[0]}. Далее x ← 1 / (x − a), как в алгоритме Евклида.` : `a${k} = ${a[k]}: p${k} = a·p${k - 1} + p${k - 2} = ${p}, q${k} = ${q}. Это лучшее приближение среди всех дробей со знаменателем ≤ ${q}.`, draw(k)));
      F("|x − p/q| < 1/q². Применения: «дробь между двумя числами», точная рациональная арифметика, суммы floor.", draw(conv.length - 1));
    },
  });

  def("matrix-exponentiation", {
    kind: "матрицы", input: "10", hint: "n: F(n) через [[1,1],[1,0]]^n",
    run(inp, F) {
      const n = Math.max(1, Math.min(60, nums(inp, [10])[0]));
      const mul = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
      let R = [[1, 0], [0, 1]], P = [[1, 1], [1, 0]], e = n, k = 0;
      const draw = (bit, note) => { const r = R.map((x) => x.slice()), p = P.map((x) => x.slice()); return (g) => {
        I.title(g, "(F(n+1), F(n)) = M^n · (1, 0), M = [[1,1],[1,0]]");
        I.text(g, 150, 110, "M^(2^k)", { size: 16, italic: true, serif: true }); I.table(g, p, { x: 90, y: 130, cw: 70, ch: 50, marks: bit ? { "0,0": "hatch", "0,1": "hatch", "1,0": "hatch", "1,1": "hatch" } : {} });
        I.text(g, 520, 110, "результат R", { size: 16, italic: true, serif: true }); I.table(g, r, { x: 450, y: 130, cw: 90, ch: 50 });
        I.text(g, I.W / 2, 330, `n = ${n} = ${n.toString(2)}₂`, { size: 16, bold: true });
        note && I.caption(g, note, I.W / 2, 440);
      }; };
      F("Линейная рекуррента → матрица перехода; n-й член — степень матрицы, бинарным возведением.", draw(false));
      while (e) { const b = e & 1; if (b) R = mul(R, P); F(`Бит ${k} = ${b}: ${b ? "R ← R · M^(2^" + k + ")" : "пропускаем"}; затем M возводим в квадрат.`, draw(!!b)); P = mul(P, P); e >>= 1; k++; }
      F(`F(${n}) = R[0][1] = <b>${R[0][1]}</b>. O(k³ log n) для рекурренты порядка k.`, draw(false));
    },
  });

  def("xor-basis", {
    kind: "биты", input: "13 7 10 6 3 9", hint: "числа (до 15)",
    run(inp, F) {
      const xs = nums(inp).slice(0, 8).map((x) => Math.max(0, Math.min(15, Math.floor(x)))), B = 4, basis = Array(B).fill(0);
      const bits = (x) => x.toString(2).padStart(B, "0").split("");
      const draw = (cur, note) => { const b = basis.slice(); return (g) => {
        I.title(g, "basis[i] — вектор со старшим битом i (Гаусс над GF(2))");
        I.table(g, b.map((v, i) => (v ? [...bits(v), "= " + v] : ["", "", "", "", "пусто"])).reverse(), { x: 160, y: 80, cw: 56, ch: 46, rowHead: range(B).map((i) => "бит " + (B - 1 - i)), colHead: ["8", "4", "2", "1", ""], fillFn: (r, c, v) => (v === "1" ? "hatch" : null) });
        if (cur) I.text(g, 560, 120, cur, { anchor: "start", size: 15, bold: true });
        note && I.caption(g, note, I.W / 2, 440);
      }; };
      for (const x0 of xs) {
        let x = x0; const log = [];
        for (let i = B - 1; i >= 0; i--) { if (!(x >> i & 1)) continue; if (!basis[i]) { basis[i] = x; log.push(`→ basis[${i}] = ${x}`); break; } log.push(`${x}⊕${basis[i]}`); x ^= basis[i]; }
        F(`Вставка ${x0}: ${log.join(" → ") || "0"}${x === 0 ? " → 0: число <b>линейно зависимо</b>, базис не меняется." : "."}`, draw(`вставка ${x0}`));
      }
      let mx = 0; for (let i = B - 1; i >= 0; i--) if ((mx ^ basis[i]) > mx) mx ^= basis[i];
      F(`Размер базиса r = ${basis.filter(Boolean).length}: различных XOR подмножеств 2^r = ${1 << basis.filter(Boolean).length}. Максимальный XOR = <b>${mx}</b> (жадно от старших битов). O(log C) на вставку.`, draw());
    },
  });

  def("prefix-sums-of-number-theoretic-functions", {
    kind: "значения n/i", input: "30", hint: "n (до 100): π(n) методом Люси",
    run(inp, F) {
      const n = Math.max(10, Math.min(100, nums(inp, [30])[0]));
      const vs = [...new Set(range(1, n + 1).map((i) => Math.floor(n / i)))].sort((a, b) => b - a);
      const S = Object.fromEntries(vs.map((v) => [v, v - 1]));
      const draw = (p, changed, note) => { const s = { ...S }; return (g) => {
        I.title(g, `Храним S(v) = #простых-кандидатов ≤ v только для v = ⌊${n}/i⌋ (их ~2√n = ${vs.length})`);
        I.table(g, [vs, vs.map((v) => s[v])], { y: 120, cw: Math.min(52, 740 / vs.length), ch: 44, rowHead: ["v", "S(v)"], marks: Object.fromEntries(changed.map((v) => ["1," + vs.indexOf(v), "hatch"])), size: 12 });
        note && I.caption(g, note, I.W / 2, 400);
      }; };
      F("Сначала S(v) = v − 1 (все числа 2..v).", draw(0, []));
      for (let p = 2; p * p <= n; p++) {
        if (S[p] === S[p - 1]) continue;
        const sp = S[p - 1], ch = [];
        for (const v of vs) { if (v < p * p) break; S[v] -= S[Math.floor(v / p)] - sp; ch.push(v); }
        F(`Простое p = ${p}: для v ≥ ${p * p} вычитаем числа, у которых наименьший простой делитель p: S(v) −= S(⌊v/${p}⌋) − S(${p - 1}).`, draw(p, ch));
      }
      F(`π(${n}) = S(${n}) = <b>${S[n]}</b>. Время O(n^(3/4)) — π(10¹¹) за секунды. Так же — суммы простых, функция Мертенса (через Дирихле).`, draw(0, [n]));
    },
  });
})();

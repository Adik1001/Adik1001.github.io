// Chapter 3: linear algebra
(function () {
  const I = Ink, { def, nums, range } = V;
  const fmt = (v) => (Math.abs(v) < 1e-9 ? 0 : Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : +v.toFixed(2));
  const parseM = (s) => s.split(/[;|]/).map((r) => nums(r)).filter((r) => r.length);
  const mod = (a, m) => ((a % m) + m) % m;

  // generic elimination recorder. ops: field ops {add, mul, inv, zero(x)}
  function eliminate(M, field, F, title, o = {}) {
    const n = M.length, m = M[0].length, cols = o.cols || m - (o.aug ? 1 : 0);
    const draw = (marks, note) => { const T = M.map((r) => r.map(field.show)); return (g) => {
      I.title(g, title);
      const tb = I.table(g, T, { y: 80, cw: Math.min(80, 600 / m), ch: 50, marks, colHead: range(m).map((j) => (o.aug && j === m - 1 ? "b" : o.head ? o.head(j) : "x" + j)), rowHead: range(n).map((i) => "r" + i) });
      if (o.aug) I.line(g, tb.x0 + (m - 1) * tb.cw, 70, tb.x0 + (m - 1) * tb.cw, 90 + n * tb.ch, { sw: 3 });
      note && I.caption(g, note, I.W / 2, 470);
    }; };
    F(o.start || "Исходная матрица.", draw({}));
    let row = 0; const where = [];
    for (let col = 0; col < cols && row < n; col++) {
      let sel = -1; for (let i = row; i < n; i++) if (!field.zero(M[i][col]) && (sel < 0 || field.better(M[i][col], M[sel][col]))) sel = i;
      if (sel < 0) { F(`Столбец ${col}: ниже строки ${row} все нули — переменная <b>свободная</b>, идём дальше.`, draw({})); continue; }
      if (sel !== row) { [M[sel], M[row]] = [M[row], M[sel]]; o.onSwap && o.onSwap(); F(`Столбец ${col}: опорный элемент ${field.show(M[row][col])} в строке ${sel}${field.note || ""} — меняем строки ${sel} и ${row}.`, draw({ [row + "," + col]: "black" })); }
      else F(`Столбец ${col}: опорный элемент ${field.show(M[row][col])} в строке ${row}${field.note || ""}.`, draw({ [row + "," + col]: "black" }));
      if (o.normalize) { const iv = field.inv(M[row][col]); M[row] = M[row].map((v) => field.mul(v, iv)); }
      const touched = {};
      for (let i = 0; i < n; i++) if (i !== row && (o.full || i > row) && !field.zero(M[i][col])) {
        const f = o.normalize ? M[i][col] : field.mul(M[i][col], field.inv(M[row][col]));
        M[i] = M[i].map((v, j) => field.sub(v, field.mul(f, M[row][j]))); range(m).forEach((j) => (touched[i + "," + j] = "dots"));
      }
      touched[row + "," + col] = "black"; range(m).forEach((j) => { if (j !== col) touched[row + "," + j] = touched[row + "," + j] || "hatch"; });
      F(`Вычитаем строку ${row} (кратно) из ${o.full ? "всех остальных" : "нижних"} строк — в столбце ${col} остаётся только опорный элемент.`, draw(touched));
      where[col] = row; row++;
    }
    return { rank: row, where, draw };
  }

  const real = { zero: (x) => Math.abs(x) < 1e-9, better: (a, b) => Math.abs(a) > Math.abs(b), mul: (a, b) => a * b, sub: (a, b) => a - b, inv: (a) => 1 / a, show: fmt, note: " (наибольший по модулю — меньше погрешность)" };

  def("gaussian-elimination", {
    kind: "матрица", input: "2 1 -1 8; -3 -1 2 -11; -2 1 2 -3", hint: "строки расширенной матрицы [A | b] через ;",
    run(inp, F) {
      const M = parseM(inp).slice(0, 5); const n = M.length, m = M[0].length;
      const r = eliminate(M, real, F, "Гаусс–Жордан: приводим [A | b] к виду, где у каждой переменной своя строка", { aug: true, full: true, normalize: true });
      const x = range(m - 1).map((c) => (r.where[c] !== undefined ? fmt(M[r.where[c]][m - 1]) : "своб."));
      const bad = M.some((row) => row.slice(0, m - 1).every((v) => Math.abs(v) < 1e-9) && Math.abs(row[m - 1]) > 1e-9);
      F(bad ? "Есть строка 0 = b ≠ 0 — система <b>несовместна</b>." : `Решение: ${x.map((v, i) => `x${i} = ${v}`).join(", ")}. ${r.rank < m - 1 ? "Свободные переменные — решений бесконечно много." : "Ранг = числу неизвестных — решение единственное."} O(n³).`, r.draw({}));
    },
  });

  def("gaussian-elimination-modulo-a-prime", {
    kind: "матрица mod p", input: "7 | 3 2 1 4; 1 5 2 0; 2 2 6 3", hint: "простое p | строки [A | b]",
    run(inp, F) {
      const [p0, m0] = inp.split("|"); const p = Math.max(2, nums(p0, [7])[0]); const M = parseM(m0).slice(0, 5).map((r) => r.map((v) => mod(v, p)));
      const pw = (a, e) => { let r = 1; a = mod(a, p); while (e) { if (e & 1) r = (r * a) % p; a = (a * a) % p; e >>= 1; } return r; };
      const fld = { zero: (x) => x === 0, better: () => false, mul: (a, b) => (a * b) % p, sub: (a, b) => mod(a - b, p), inv: (a) => pw(a, p - 2), show: (x) => x, note: ` (любой ненулевой; деление = умножение на обратный a^(p−2))` };
      const m = M[0].length;
      const r = eliminate(M, fld, F, `Те же шаги в поле вычетов по модулю ${p}`, { aug: true, full: true, normalize: true });
      F(`Решение по модулю ${p}: ${range(m - 1).map((c) => `x${c} ≡ ${r.where[c] !== undefined ? M[r.where[c]][m - 1] : "своб."}`).join(", ")}. Погрешностей нет; число решений = p^(свободных).`, r.draw({}));
    },
  });

  def("gaussian-elimination-over-gf-with-bitsets", {
    kind: "биты", input: "1101 1; 0111 0; 1011 1; 1110 0", hint: "строки: коэффициенты (биты) и правая часть",
    run(inp, F) {
      const M = inp.split(";").map((s) => { const [a, b] = s.trim().split(/\s+/); return [...a.slice(0, 6)].map(Number).concat([+(b || 0)]); }).slice(0, 6);
      const fld = { zero: (x) => x === 0, better: () => false, mul: (a, b) => a & b, sub: (a, b) => a ^ b, inv: () => 1, show: (x) => x, note: " — над GF(2) вычитание это XOR целой строки (bitset: одна операция на 64 бита)" };
      const m = M[0].length;
      const r = eliminate(M, fld, F, "Система XOR-уравнений: строка = bitset", { aug: true, full: true, normalize: true });
      F(`Ответ: ${range(m - 1).map((c) => `x${c} = ${r.where[c] !== undefined ? M[r.where[c]][m - 1] : "?"}`).join(", ")}. С bitset: O(n³ / 64).`, r.draw({}));
    },
  });

  def("determinant", {
    kind: "площадь + треугольник", input: "3 1; 1 2", hint: "строки матрицы (2×2 для рисунка; можно 3×3)",
    run(inp, F) {
      const M = parseM(inp).slice(0, 4); const n = M.length;
      if (n === 2) {
        const [[a, b], [c, d]] = M, det = a * d - b * c;
        F(`Для 2×2 определитель — ориентированная площадь параллелограмма на векторах-строках: ${a}·${d} − ${b}·${c} = <b>${det}</b>.`, (g) => {
          const L = Math.max(4, Math.abs(a) + Math.abs(c), Math.abs(b) + Math.abs(d)) + 1;
          const A = I.axes(g, { xr: [-L, L], yr: [-L, L], x: 220, y: 30, w: 400, h: 400, step: 1 });
          I.poly(g, A, [[0, 0], [a, b], [a + c, b + d], [c, d]], { fill: "hatch", sw: 2.4 });
          I.seg(g, A, 0, 0, a, b, { arrow: true, sw: 3 }); I.seg(g, A, 0, 0, c, d, { arrow: true, sw: 3 });
          I.pt(g, A, a, b, { r: 3, label: `(${a}, ${b})` }); I.pt(g, A, c, d, { r: 3, label: `(${c}, ${d})` });
          I.caption(g, `det = ${det}`, I.W / 2, 476);
        });
      }
      let sign = 1;
      const r = eliminate(M, real, F, "Приводим к треугольному виду: det = ± произведение диагонали", { onSwap: () => (sign = -sign), start: "Перестановка строк меняет знак, вычитание строк определитель не меняет." });
      const det = sign * range(n).reduce((s, i) => s * (M[i] && M[i][i] !== undefined ? M[i][i] : 0), 1);
      const marks = Object.fromEntries(range(n).map((i) => [i + "," + i, "hatch"]));
      F(`det = ${sign < 0 ? "−" : ""}(${range(n).map((i) => fmt(M[i][i])).join(" · ")}) = <b>${fmt(det)}</b>. O(n³). По модулю простого — то же с обратными; по составному — Евклидом по строкам.`, r.draw(marks));
    },
  });

  def("rank-of-a-matrix", {
    kind: "матрица", input: "1 2 3 4; 2 4 6 8; 1 0 1 0; 3 2 5 4", hint: "строки матрицы",
    run(inp, F) {
      const M = parseM(inp).slice(0, 5);
      const r = eliminate(M, real, F, "Ранг = число ненулевых строк после исключения", { head: (j) => "c" + j });
      const marks = {}; range(M.length).forEach((i) => { if (i >= r.rank) range(M[0].length).forEach((j) => (marks[i + "," + j] = "light")); });
      F(`Ненулевых строк: <b>${r.rank}</b> — это ранг (столько линейно независимых строк/столбцов). Серые строки — линейные комбинации остальных.`, r.draw(marks));
    },
  });

  def("matrix-tricks", {
    kind: "обратная матрица", input: "2 1; 5 3", hint: "квадратная матрица (2×2 или 3×3): обратная через [A | I]",
    run(inp, F) {
      const A = parseM(inp).slice(0, 3); const n = A.length;
      const M = A.map((r, i) => r.slice(0, n).concat(range(n).map((j) => (i === j ? 1 : 0))));
      const r = eliminate(M, real, F, "Гаусс–Жордан на [A | I]: слева получится I, справа — A⁻¹", { full: true, normalize: true, cols: n, head: (j) => (j < n ? "a" + j : "e" + (j - n)), start: "Справа приписана единичная матрица." });
      const inv = {}; range(n).forEach((i) => range(n).forEach((j) => (inv[i + "," + (n + j)] = "hatch")));
      F(r.rank < n ? "Опорного элемента не нашлось — матрица вырожденная, обратной нет." : "Справа — A⁻¹ (заштриховано). Та же техника: матрица Кирхгофа (число остовов), сопровождающая матрица для рекуррент, Берлекэмп–Месси.", r.draw(inv));
    },
  });
})();

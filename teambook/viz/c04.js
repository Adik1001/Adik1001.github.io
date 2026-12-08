// Chapter 4: combinatorics
(function () {
  const I = Ink, { def, nums, range } = V;
  const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };

  function pascal(g, N, cell, o = {}) {
    const s = o.s || Math.min(30, 420 / (N + 1)), cx = I.W / 2, y0 = o.y || 50;
    for (let n = 0; n <= N; n++) for (let k = 0; k <= n; k++) {
      const x = cx + (k - n / 2) * s * 1.15, y = y0 + n * s;
      const [lab, fill] = cell(n, k);
      I.box(g, x - s * 0.55, y, s * 1.1, s, lab, { fill: fill || "white", size: Math.min(12, s * 0.42), sw: 1 });
    }
  }

  def("binomial-coefficients-modulo-a-prime", {
    kind: "треугольник Паскаля", input: "8 3 | 13", hint: "n k | простое p",
    run(inp, F) {
      const [nk, p0] = inp.split("|"); let [n, k] = nums(nk, [8, 3]); n = Math.max(1, Math.min(12, n)); k = Math.max(0, Math.min(n, k)); const p = nums(p0, [13])[0];
      F("C(n, k) = C(n−1, k−1) + C(n−1, k): треугольник Паскаля. Таблицей — O(n²) памяти, годится до n ≈ 5000.", (g) => pascal(g, n, (a, b) => [C(a, b) % p, a === n && b === k ? "black" : (a === n - 1 && (b === k || b === k - 1)) ? "hatch" : null]));
      const fact = [1]; for (let i = 1; i <= n; i++) fact.push((fact[i - 1] * i) % p);
      F(`Для больших n: C(n, k) = n! · inv(k!) · inv((n−k)!) mod p, факториалы и обратные предподсчитаны за O(n). Здесь ${n}! ≡ ${fact[n]}, ответ C(${n}, ${k}) mod ${p} = <b>${C(n, k) % p}</b>.`, (g) => {
        I.title(g, `Предподсчёт по модулю ${p}`);
        I.table(g, [range(n + 1), fact], { y: 140, cw: Math.min(56, 700 / (n + 1)), ch: 44, rowHead: ["i", "i! mod p"], marks: { ["1," + n]: "black", ["1," + k]: "hatch", ["1," + (n - k)]: "hatch" } });
        I.caption(g, "Требование: n < p, иначе n! ≡ 0 — тогда теорема Люка.", I.W / 2, 400);
      });
    },
  });

  def("lucas-theorem-and-c-modulo-prime-powers", {
    kind: "фрактал", input: "3 | 25 7", hint: "простое p | n k",
    run(inp, F) {
      const [p0, nk] = inp.split("|"); const p = Math.max(2, Math.min(7, nums(p0, [3])[0])); const [n, k] = nums(nk, [25, 7]);
      const N = p === 2 ? 31 : p === 3 ? 26 : 24;
      F(`Треугольник Паскаля по модулю ${p}: чёрные клетки — C(n, k) ≢ 0. Видно самоподобие с шагом ${p}^t.`, (g) => {
        const s = 440 / (N + 1);
        for (let a = 0; a <= N; a++) for (let b = 0; b <= a; b++) { const v = C(a, b) % p; I.rect(g, I.W / 2 + (b - a / 2) * s - s / 2, 30 + a * s, s, s, { fill: v ? (v === 1 ? "black" : "hatch") : "white", sw: 0.4 }); }
        I.caption(g, "чёрный ≡ 1, штриховка — другие ненулевые остатки", I.W / 2, 484);
      });
      const dn = [], dk = []; let a = n, b = k; while (a || b) { dn.push(a % p); dk.push(b % p); a = Math.floor(a / p); b = Math.floor(b / p); }
      let res = 1; dn.forEach((d, i) => (res = (res * C(d, dk[i])) % p));
      F(`Теорема Люка: C(n, k) ≡ ∏ C(nᵢ, kᵢ) (mod p) по цифрам в системе с основанием ${p}. n = ${n} → (${dn.slice().reverse().join(" ")})₍${p}₎, k = ${k} → (${dk.slice().reverse().join(" ")})₍${p}₎.`, (g) => {
        I.title(g, "Поразрядно");
        I.table(g, [dn.slice().reverse(), dk.slice().reverse(), dn.map((d, i) => C(d, dk[i]) % p).reverse()], { y: 120, cw: 70, ch: 48, rowHead: ["цифры n", "цифры k", "C(nᵢ, kᵢ)"], fillFn: (r, c, v) => (r === 2 && v === 0 ? "black" : null) });
        I.caption(g, `Произведение = ${res}. Если какая-то цифра kᵢ > nᵢ — ответ 0.`, I.W / 2, 380);
      });
      F(`C(${n}, ${k}) mod ${p} = <b>${res}</b> за O(p + log_p n). Для p^e — обобщённый Люк (факториалы без множителей p) + КТО по простым степеням.`, (g) => { I.title(g, "Итог"); I.text(g, I.W / 2, 220, `C(${n}, ${k}) ≡ ${res} (mod ${p})`, { size: 30, serif: true, bold: true }); });
    },
  });

  def("catalan-numbers", {
    kind: "пути Дика", input: "4", hint: "n (до 7)",
    run(inp, F) {
      const n = Math.max(1, Math.min(7, nums(inp, [4])[0]));
      const D = range(n + 1).map(() => Array(n + 1).fill(0)); D[0][0] = 1;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= i; j++) { if (i === 0 && j === 0) continue; D[i][j] = (i > 0 ? D[i - 1][j] : 0) + (j > 0 ? D[i][j - 1] : 0); }
      const cat = (m) => C(2 * m, m) / (m + 1);
      const paths = []; (function gen(s, o, c) { if (paths.length > 8) return; if (o === n && c === n) { paths.push(s); return; } if (o < n) gen(s + "(", o + 1, c); if (c < o) gen(s + ")", o, c + 1); })("", 0, 0);
      const draw = (k, showT, note) => (g) => {
        const A = I.axes(g, { xr: [0, n], yr: [0, n], x: 60, y: 40, w: 380, h: 380, step: 1, xl: "(", yl: ")" });
        I.poly(g, A, [[0, 0], [n, n], [n, 0]], { fill: "light", sw: 0.1 });
        I.seg(g, A, 0, 0, n, n, { dash: true, sw: 1.5 });
        if (showT) for (let i = 0; i <= n; i++) for (let j = 0; j <= i; j++) I.text(g, A.X(i) + 8, A.Y(j) + 10, D[i][j], { size: 11, anchor: "start", halo: true });
        if (k >= 0) { const s = paths[k]; let x = 0, y = 0; const pts = [[0, 0]]; for (const ch of s) { if (ch === "(") x++; else y++; pts.push([x, y]); } I.poly(g, A, pts, { open: true, sw: 4 }); I.text(g, 620, 80, s, { size: 22, bold: true }); }
        I.text(g, 620, 140, "C(n) для n = 0..7:", { size: 13 }); I.text(g, 620, 165, range(8).map(cat).join(" "), { size: 13, bold: true });
        note && I.caption(g, note, I.W / 2, 476);
      };
      paths.slice(0, 5).forEach((s, k) => F(`Правильная скобочная последовательность «${s}» = путь из (0,0) в (${n},${n}), который не поднимается выше диагонали («(» — вправо, «)» — вверх).`, draw(k, false)));
      F(`Число путей = C(${n}) = C(2n, n)/(n+1) = <b>${cat(n)}</b>. В углах — число путей до точки (динамика). Рекуррента C(n+1) = Σ C(i)·C(n−i).`, draw(-1, true));
    },
  });

  def("stars-and-bars-compositions-inclusion-exclusion", {
    kind: "звёзды и перегородки", input: "7 3", hint: "n k: число решений x₁ + … + x_k = n, xᵢ ≥ 0",
    run(inp, F) {
      let [n, k] = nums(inp, [7, 3]); n = Math.max(1, Math.min(10, n)); k = Math.max(2, Math.min(5, k));
      const sols = []; (function gen(rem, parts) { if (sols.length > 5) return; if (parts.length === k - 1) { sols.push([...parts, rem]); return; } for (let x = rem; x >= 0; x--) gen(rem - x, [...parts, x]); })(n, []);
      const draw = (sol, note) => (g) => {
        I.title(g, `${n} звёзд и ${k - 1} перегородок в ряд: каждая расстановка — одно решение`);
        let x = 80; const y = 180;
        sol.forEach((c, i) => { for (let t = 0; t < c; t++) { I.text(g, x, y, "★", { size: 34 }); x += 44; } if (i < sol.length - 1) { I.line(g, x, y - 34, x, y + 34, { sw: 5 }); x += 30; } });
        I.text(g, I.W / 2, 300, sol.map((v, i) => `x${i + 1} = ${v}`).join(",  "), { size: 18, bold: true });
        note && I.caption(g, note, I.W / 2, 440);
      };
      sols.slice(0, 4).forEach((s) => F(`Решение (${s.join(", ")}): перегородки разделяют звёзды на ${k} групп.`, draw(s)));
      F(`Выбираем позиции ${k - 1} перегородок среди ${n + k - 1} мест: C(${n + k - 1}, ${k - 1}) = <b>${C(n + k - 1, k - 1)}</b>. Если xᵢ ≥ 1 — C(n−1, k−1); если xᵢ ≤ c — включения-исключения: Σ (−1)^j C(k, j) C(n − j(c+1) + k − 1, k − 1).`, draw(sols[0]));
    },
  });

  def("stirling-numbers-bell-numbers-partitions", {
    kind: "треугольник", input: "7", hint: "n (до 9)",
    run(inp, F) {
      const N = Math.max(2, Math.min(9, nums(inp, [7])[0]));
      const S = range(N + 1).map(() => Array(N + 1).fill(0)); S[0][0] = 1;
      for (let n = 1; n <= N; n++) for (let k = 1; k <= n; k++) S[n][k] = k * S[n - 1][k] + S[n - 1][k - 1];
      const draw = (upto, marks, note) => (g) => {
        I.title(g, "S(n, k) — число разбиений n-элементного множества на k непустых блоков");
        const T = range(upto + 1).map((n) => range(N + 1).map((k) => (k <= n ? S[n][k] : "")));
        I.table(g, T, { y: 60, cw: 60, ch: 36, rowHead: range(upto + 1).map((n) => "n=" + n), colHead: range(N + 1).map((k) => "k=" + k), marks });
        note && I.caption(g, note, I.W / 2, 474);
      };
      for (let n = 1; n <= N; n++) { const k = Math.min(n, 3); F(`Строка n = ${n}: элемент n либо добавляется в один из k блоков (k·S(n−1, k)), либо образует новый блок (S(n−1, k−1)). Например S(${n}, ${k}) = ${k}·${S[n - 1][k]} + ${S[n - 1][k - 1]} = ${S[n][k]}.`, draw(n, { [`${n},${k}`]: "black", [`${n - 1},${k}`]: "hatch", [`${n - 1},${k - 1}`]: "cross" })); }
      const bell = range(N + 1).map((n) => S[n].reduce((a, b) => a + b, 0));
      F(`Числа Белла B(n) = Σₖ S(n, k): ${bell.join(", ")}. Разбиения числа n на слагаемые — отдельная DP (пентагональная теорема Эйлера, O(n√n)).`, draw(N, Object.fromEntries(range(N + 1).map((k) => [`${N},${k}`, "hatch"]))));
    },
  });

  def("burnside-s-lemma-and-polya-enumeration", {
    kind: "ожерелья", input: "6 2", hint: "n бусин, c цветов (n до 8, c до 3)",
    run(inp, F) {
      let [n, c] = nums(inp, [6, 2]); n = Math.max(3, Math.min(8, n)); c = Math.max(2, Math.min(3, c));
      const gcd = (a, b) => (b ? gcd(b, a % b) : a);
      const all = []; for (let x = 0; x < Math.pow(c, n); x++) { const s = []; let t = x; for (let i = 0; i < n; i++) { s.push(t % c); t = Math.floor(t / c); } all.push(s); }
      const rot = (s, r) => s.map((_, i) => s[(i + r) % n]);
      const fills = ["white", "black", "hatch"];
      const neck = (g, s, cx, cy, R, hl) => { I.circle(g, cx, cy, R, { fill: "none", sw: 1, dash: true }); s.forEach((v, i) => { const t = -Math.PI / 2 + (2 * Math.PI * i) / n; I.circle(g, cx + R * Math.cos(t), cy + R * Math.sin(t), 9, { fill: fills[v], sw: hl ? 2.4 : 1.4 }); }); };
      const fixed = range(n).map((r) => all.filter((s) => rot(s, r).every((v, i) => v === s[i])).length);
      const orbits = new Set(all.map((s) => range(n).map((r) => rot(s, r).join("")).sort()[0]));
      F(`Всего раскрасок ${c}^${n} = ${all.length}, но ожерелья, совпадающие при повороте, считаем одним. Сколько различных?`, (g) => { I.title(g, "Несколько раскрасок (повороты одного ожерелья — одинаковые)"); [...orbits].slice(0, 12).forEach((s, i) => neck(g, s.split("").map(Number), 90 + (i % 6) * 125, 140 + Math.floor(i / 6) * 160, 40)); });
      range(n).forEach((r) => F(`Поворот на ${r}: раскраска неподвижна ⇔ цвет постоянен на циклах перестановки; циклов gcd(${r}, ${n}) = ${gcd(r, n)} → неподвижных ${c}^${gcd(r, n)} = ${fixed[r]}.`, (g) => {
        I.title(g, `Поворот на ${r} позиций разбивает бусины на ${gcd(r, n)} цикл(ов)`);
        const cyc = Array(n).fill(-1); let id = 0; for (let i = 0; i < n; i++) if (cyc[i] < 0) { let j = i; while (cyc[j] < 0) { cyc[j] = id; j = (j + r) % n; } id++; }
        const ex = cyc.map((x) => x % c);
        neck(g, ex, 260, 240, 150, true);
        if (r) for (let i = 0; i < n; i++) { const t1 = -Math.PI / 2 + (2 * Math.PI * i) / n, t2 = -Math.PI / 2 + (2 * Math.PI * ((i + r) % n)) / n; I.path(g, `M${260 + 125 * Math.cos(t1)},${240 + 125 * Math.sin(t1)} Q260,240 ${260 + 125 * Math.cos(t2)},${240 + 125 * Math.sin(t2)}`, { arrow: true, sw: 1, color: "#777" }); }
        I.text(g, 600, 200, `неподвижных: ${fixed[r]}`, { size: 18, bold: true });
      }));
      const tot = fixed.reduce((a, b) => a + b, 0);
      F(`Лемма Бернсайда: число классов = среднее число неподвижных = (${fixed.join(" + ")}) / ${n} = <b>${tot / n}</b> (перебором: ${orbits.size}). Пойа: c^(число циклов) для каждой перестановки.`, (g) => { I.title(g, "Все различные ожерелья"); [...orbits].slice(0, 24).forEach((s, i) => neck(g, s.split("").map(Number), 70 + (i % 8) * 96, 100 + Math.floor(i / 8) * 120, 32)); });
    },
  });

  def("bracket-sequences-check-next-index-k-th", {
    kind: "баланс", input: "(()(()))", hint: "скобочная последовательность",
    run(inp, F) {
      const s = (inp.replace(/[^()]/g, "") || "(()(()))").slice(0, 16);
      const bal = [0]; for (const ch of s) bal.push(bal[bal.length - 1] + (ch === "(" ? 1 : -1));
      const ok = bal.every((b) => b >= 0) && bal[bal.length - 1] === 0;
      const plot = (str, B, hl, note) => (g) => {
        const A = I.axes(g, { xr: [0, Math.max(str.length, 2)], yr: [Math.min(-1, ...B), Math.max(3, ...B) + 1], x: 60, y: 40, w: 700, h: 300, step: 1, xl: "i", yl: "баланс" });
        I.poly(g, A, B.map((b, i) => [i, b]), { open: true, sw: 3 });
        str.split("").forEach((ch, i) => I.text(g, A.X(i + 0.5), 380, ch, { size: 20, bold: i === hl }));
        if (hl >= 0) I.pt(g, A, hl, B[hl], { r: 7 });
        note && I.caption(g, note, I.W / 2, 450);
      };
      F(ok ? "Баланс (открытые − закрытые) никогда не опускается ниже 0 и заканчивается в 0 — последовательность <b>правильная</b>." : "Баланс уходит ниже 0 или не возвращается в 0 — последовательность <b>неправильная</b>.", plot(s, bal, -1));
      if (!ok) return;
      // next sequence
      const n = s.length; let depth = 0, pos = -1;
      for (let i = n - 1; i >= 0; i--) { if (s[i] === "(") depth--; else depth++; if (s[i] === "(" && depth > 0) { pos = i; break; } }
      if (pos < 0) { F("Это последняя последовательность в лексикографическом порядке.", plot(s, bal, -1)); return; }
      const open = (n - pos - 1 - depth) / 2; const nxt = s.slice(0, pos) + ")" + "(".repeat(open) + ")".repeat(n - pos - 1 - open);
      F(`Следующая: справа ищем «(» , которую можно заменить на «)», не уронив баланс ниже 0 — позиция ${pos}.`, plot(s, bal, pos));
      const b2 = [0]; for (const ch of nxt) b2.push(b2[b2.length - 1] + (ch === "(" ? 1 : -1));
      F(`Ставим «)» и дописываем минимальный хвост: сначала все «(», потом «)». Результат: <b>${nxt}</b>. Номер и k-ю последовательность находят DP «число дополнений с балансом b».`, plot(nxt, b2, pos));
    },
  });

  def("generating-combinations-and-permutations", {
    kind: "next_permutation", input: "1 3 5 4 2", hint: "перестановка",
    run(inp, F) {
      let a = nums(inp).slice(0, 9);
      const draw = (marks, note) => { const A = a.slice(); return (g) => { I.title(g, "next_permutation: следующая в лексикографическом порядке"); I.bars(g, A, { y: 60, h: 280, marks }); note && I.caption(g, note, I.W / 2, 450); }; };
      for (let it = 0; it < 3; it++) {
        let i = a.length - 2; while (i >= 0 && a[i] >= a[i + 1]) i--;
        const suf = {}; for (let t = i + 1; t < a.length; t++) suf[t] = "dots";
        if (i < 0) { F("Вся последовательность невозрастающая — это последняя перестановка.", draw(suf)); return; }
        F(`Справа самый длинный невозрастающий суффикс (точки). Перед ним a[${i}] = ${a[i]} — его надо увеличить.`, draw({ ...suf, [i]: "black" }));
        let j = a.length - 1; while (a[j] <= a[i]) j--;
        F(`В суффиксе самый правый элемент больше ${a[i]} — a[${j}] = ${a[j]}. Меняем их местами.`, draw({ ...suf, [i]: "black", [j]: "hatch" }));
        [a[i], a[j]] = [a[j], a[i]];
        const rest = a.slice(i + 1).reverse(); a = a.slice(0, i + 1).concat(rest);
        F(`Разворачиваем суффикс (он становится возрастающим, т.е. наименьшим): <b>${a.join(" ")}</b>. Амортизированно O(1).`, draw({ ...Object.fromEntries(range(i + 1, a.length).map((t) => [t, "hatch"])), [i]: "black" }));
      }
    },
  });

  def("classic-counting-results", {
    kind: "слоны", input: "5 3", hint: "n k: k не бьющих друг друга слонов на доске n×n (n до 7)",
    run(inp, F) {
      let [n, K] = nums(inp, [5, 3]); n = Math.max(2, Math.min(7, n)); K = Math.max(0, K);
      const board = (g, hl) => { const s = 300 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) I.rect(g, 60 + j * s, 80 + i * s, s, s, { fill: (i + j) % 2 ? "light" : hl && hl(i, j) ? hl(i, j) : "white", sw: 1 }); };
      F("Слоны на белых и чёрных клетках не мешают друг другу — считаем цвета отдельно, затем свёртка по k.", (g) => { I.title(g, "Доска: считаем только белые клетки"); board(g); });
      const diags = []; for (let d = 0; d <= 2 * n - 2; d += 2) diags.push(range(n).filter((i) => d - i >= 0 && d - i < n).length);
      diags.sort((a, b) => a - b);
      const dp = range(diags.length + 1).map(() => Array(n * 2).fill(0)); dp[0][0] = 1;
      diags.forEach((len, i) => { for (let j = 0; j < n * 2; j++) dp[i + 1][j] = dp[i][j] + (j ? dp[i][j - 1] * Math.max(0, len - (j - 1)) : 0); });
      F(`Диагонали одного цвета отсортированы по длине: ${diags.join(", ")}. На i-й диагонали слона можно поставить в len − (уже поставлено) клеток: dp[i][j] = dp[i−1][j] + dp[i−1][j−1]·(len_i − (j−1)).`, (g) => {
        I.title(g, "Белые диагонали «/» — каждая своя штриховка");
        board(g, (i, j) => (((i + j) / 2) % 2 ? "hatch" : "dots"));
        I.table(g, dp.map((r) => r.slice(0, Math.min(n + 1, 8))), { x: 420, y: 80, cw: 46, ch: 30, rowHead: range(diags.length + 1).map((i) => (i ? "len " + diags[i - 1] : "∅")), colHead: range(Math.min(n + 1, 8)).map((j) => "j=" + j), size: 11 });
      });
      F(`Ладьи: k не бьющих на n×m — C(n,k)·C(m,k)·k!. Путей по решётке (0,0)→(n,m) — C(n+m, n). Деревьев на n помеченных вершинах — n^(n−2) (Кэли).`, (g) => { I.title(g, "Ещё классические формулы"); V.lines(g, 80, 120, ["k ладей на n×m:  C(n,k)·C(m,k)·k!", "пути (0,0)→(n,m):  C(n+m, n)", "помеченные деревья:  n^(n−2)", "разбиения на различные = на нечётные слагаемые", "композиции n на k частей:  C(n−1, k−1)", "мат. ожидание: линейность, Σ P(max ≥ t)"], { size: 18, serif: true }); });
    },
  });

  def("counting-labeled-connected-graphs", {
    kind: "рекуррента", input: "6", hint: "n (до 8)",
    run(inp, F) {
      const N = Math.max(2, Math.min(8, nums(inp, [6])[0]));
      const all = range(N + 1).map((n) => Math.pow(2, (n * (n - 1)) / 2)), conn = [0, 1];
      const draw = (n, note) => (g) => {
        I.title(g, "conn[n] = all[n] − Σₖ C(n−1, k−1)·conn[k]·all[n−k]");
        I.table(g, [range(1, N + 1), all.slice(1), range(1, N + 1).map((i) => (i <= n ? conn[i] : ""))], { y: 90, cw: Math.min(100, 700 / N), ch: 46, rowHead: ["n", "все графы", "связные"], marks: { ["2," + (n - 1)]: "black" }, size: 12 });
        // small picture: vertex 1's component of size k
        const nd = V.circ(Math.min(n, 8), 400, 350, 70);
        I.graph(g, nd.map((p, i) => ({ ...p, label: i + 1, fill: i < Math.ceil(n / 2) ? "hatch" : "white", r: 13 })), [], { r: 13 });
        note && I.caption(g, note, I.W / 2, 476);
      };
      for (let n = 2; n <= N; n++) {
        let s = 0; for (let k = 1; k < n; k++) s += C(n - 1, k - 1) * conn[k] * all[n - k];
        conn[n] = all[n] - s;
        F(`n = ${n}: из всех ${all[n]} графов вычитаем несвязные. В несвязном графе компонента вершины 1 имеет размер k < n: выбрать остальных k−1 её вершин, сделать её связной, остальные — как угодно. conn[${n}] = ${conn[n]}.`, draw(n));
      }
      F(`Это пример «вычитания через компоненту фиксированной вершины» — O(n²). С ровно k компонентами — D[n][k] той же схемой.`, draw(N));
    },
  });
})();

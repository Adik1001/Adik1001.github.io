// Chapter 6: dynamic programming
(function () {
  const I = Ink, { def, nums, copy, range, segTree, walk } = V;
  const INF = 1e18;

  def("knapsack", {
    kind: "таблица DP", input: "2:3 3:4 4:5 5:6 1:1 | 8", hint: "вес:ценность … | вместимость W (до 12)",
    run(inp, F) {
      const [it0, w0] = inp.split("|"); const items = it0.trim().split(/\s+/).map((t) => t.split(":").map(Number)).filter((p) => p.length === 2 && p.every((x) => !isNaN(x))).slice(0, 6);
      const W = Math.min(12, Math.max(1, nums(w0, [8])[0]));
      const dp = range(items.length + 1).map(() => Array(W + 1).fill(0));
      const shown = range(items.length + 1).map(() => Array(W + 1).fill(false)); shown[0].fill(true);
      const draw = (marks) => { const t = dp.map((r, i) => r.map((v, w) => (shown[i][w] ? v : null))); return (g) => {
        I.title(g, "dp[i][w] — лучшая ценность из первых i предметов при весе ≤ w");
        I.table(g, t, { y: 80, cw: 46, ch: 40, marks, colHead: range(W + 1).map((w) => "w=" + w), rowHead: ["∅", ...items.map(([w, v], i) => `#${i + 1} (${w}:${v})`)] });
      }; };
      F("Строка 0: без предметов ценность 0 при любой вместимости.", draw({}),
        "Состояние — сколько первых предметов уже рассмотрено и сколько места занято. Для каждого предмета два варианта: не брать (значение из строки выше) или взять (строка выше, на w_i левее, плюс ценность).");
      for (let i = 1; i <= items.length; i++) {
        const [wi, vi] = items[i - 1];
        for (let w = 0; w <= W; w++) dp[i][w] = Math.max(dp[i - 1][w], w >= wi ? dp[i - 1][w - wi] + vi : -1);
        shown[i].fill(true);
        const same = {}, better = {};
        range(W + 1).forEach((w) => { if (dp[i][w] === dp[i - 1][w]) same[`${i},${w}`] = "dots"; else better[`${i},${w}`] = "hatch"; });
        F(`Предмет #${i} (вес ${wi}, ценность ${vi}). Точки — клетки, где выгоднее не брать (копия строки выше).`, draw(same));
        F(`Штриховка — клетки, где «взять» лучше: dp[${i - 1}][w − ${wi}] + ${vi} > dp[${i - 1}][w]. При w < ${wi} предмет не помещается.`, draw({ ...same, ...better }), i === 1 ? "Каждая клетка смотрит только на строку выше: поэтому в одномерной версии w перебирают сверху вниз — так dp[w − w_i] ещё «старое» и предмет не возьмётся дважды." : undefined);
        const take = W >= wi && dp[i - 1][W - wi] + vi >= dp[i - 1][W];
        const m = { [`${i},${W}`]: "black", [`${i - 1},${W}`]: "hatch" }; if (W >= wi) m[`${i - 1},${W - wi}`] = "cross";
        F(`Для w = ${W}: max(${dp[i - 1][W]}, ${W >= wi ? dp[i - 1][W - wi] + " + " + vi : "—"}) → ${take ? "<b>берём</b>" : "не берём"}, dp[${i}][${W}] = ${dp[i][W]}.`, draw(m));
      }
      const path = {}; let w = W;
      for (let i = items.length; i >= 1; i--) {
        path[`${i},${w}`] = "hatch";
        const took = dp[i][w] !== dp[i - 1][w];
        F(`Восстановление, строка ${i}: dp[${i}][${w}] = ${dp[i][w]} ${took ? `≠ dp[${i - 1}][${w}] — предмет #${i} <b>взят</b>, w −= ${items[i - 1][0]}` : `= dp[${i - 1}][${w}] — предмет #${i} не взят`}.`, draw({ ...path, [`${i},${w}`]: "black" }));
        if (took) w -= items[i - 1][0];
      }
      path[`0,${w}`] = "hatch";
      F(`Ответ <b>${dp[items.length][W]}</b>. O(n·W) времени. Для неограниченного рюкзака в одномерном массиве w перебирают <b>вверх</b>.`, draw(path));
    },
  });

  def("longest-increasing-subsequence", {
    kind: "массив", input: "3 10 2 1 20 4 6 7 15 5 8 9 12 11", hint: "последовательность",
    run(inp, F) {
      const a = nums(inp).slice(0, 16), d = [], who = [], prev = [];
      const draw = (i, pos, mk) => { const dd = d.slice(); return (g) => {
        I.title(g, "d[len] — минимальный последний элемент возрастающей подпоследовательности длины len");
        I.array(g, a, { y: 90, marks: mk || (i >= 0 ? { [i]: "black" } : {}), label: "a" });
        I.array(g, dd.length ? dd : [null], { y: 260, x: 120, cw: 50, marks: pos >= 0 ? { [pos]: "hatch" } : {}, label: "d", base: 1 });
      }; };
      F("Идём слева направо и поддерживаем массив d — он всегда строго возрастает.", draw(-1, -1),
        "Если две возрастающие подпоследовательности одной длины, выгоднее та, что кончается меньшим числом: к ней можно приписать больше. d[len] хранит этот наименьший возможный хвост. Из-за этого d возрастает, и место для нового элемента ищется бинарным поиском.");
      a.forEach((x, i) => {
        let lo = 0, hi = d.length; while (lo < hi) { const m = (lo + hi) >> 1; if (d[m] < x) lo = m + 1; else hi = m; }
        const ext = lo === d.length; d[lo] = x; who[lo] = i; prev[i] = lo ? who[lo - 1] : -1;
        F(`a[${i}] = ${x}: lower_bound в d → позиция ${lo + 1}. ${ext ? "Больше всех — <b>удлиняем</b> d." : "Заменяем d[" + (lo + 1) + "] на " + x + " — хвост той же длины стал меньше."}`, draw(i, lo));
      });
      const seq = []; for (let i = who[d.length - 1]; i >= 0; i = prev[i]) seq.unshift(i);
      F(`Длина НВП = <b>${d.length}</b>. Восстановим саму подпоследовательность по ссылкам prev.`, draw(-1, d.length - 1), "Для каждого a[i] запоминаем prev[i] — индекс элемента, который стоял в d на позиции перед ним в момент вставки. Идём от последнего элемента длины L по ссылкам назад.");
      const mk = {};
      seq.slice().reverse().forEach((i, k) => { mk[i] = "black"; F(`Шаг ${k + 1}: a[${i}] = ${a[i]}${k + 1 < seq.length ? `, prev → a[${prev[i]}]` : " — начало"}.`, draw(-1, -1, { ...mk })); });
      F(`НВП: ${seq.map((i) => a[i]).join(" < ")}. O(n log n). Для неубывающей — upper_bound.`, draw(-1, -1, mk));
    },
  });

  def("lcs-edit-distance-grid-paths", {
    kind: "таблица DP", input: "intention | execution", hint: "строка A | строка B (до 9 символов)",
    run(inp, F) {
      const [A, B] = inp.split("|").map((s) => s.trim().slice(0, 9));
      const n = A.length, m = B.length, d = range(n + 1).map((i) => range(m + 1).map((j) => (i === 0 ? j : j === 0 ? i : null)));
      const draw = (marks) => { const t = d.map((r) => r.slice()); return (g) => {
        I.title(g, "Редакционное расстояние: d[i][j] для префиксов A[0..i) и B[0..j)");
        I.table(g, t, { y: 70, cw: 48, ch: 36, marks, colHead: ["", ...B], rowHead: ["", ...A] });
      }; };
      F("Первая строка и столбец: превратить префикс в пустую строку (или наоборот) — столько операций, какова длина.", draw({}),
        "Последняя операция в оптимальном решении — либо удаление A[i−1], либо вставка B[j−1], либо замена (или совпадение) последних символов. Отсюда три перехода из соседних клеток.");
      for (let i = 1; i <= n; i++) {
        for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
        let j = 1; for (let t = 1; t <= m; t++) if (A[i - 1] === B[t - 1]) { j = t; break; }
        F(`Строка «${A[i - 1]}» заполнена. Например d[${i}][${j}] = ${d[i][j]}${A[i - 1] === B[j - 1] ? " — символы равны, по диагонали бесплатно" : ""}.`, draw({ [`${i},${j}`]: "black", [`${i - 1},${j}`]: "hatch", [`${i},${j - 1}`]: "hatch", [`${i - 1},${j - 1}`]: "cross" }));
      }
      const path = {}; let i = n, j = m;
      F(`Расстояние = <b>${d[n][m]}</b>. Восстанавливаем операции, идя из (${n}, ${m}) назад.`, draw({ [`${n},${m}`]: "black" }));
      while (i > 0 || j > 0) {
        path[`${i},${j}`] = "hatch"; let op;
        if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1)) { op = A[i - 1] === B[j - 1] ? `«${A[i - 1]}» совпадает — по диагонали` : `заменить «${A[i - 1]}» → «${B[j - 1]}»`; i--; j--; }
        else if (i > 0 && d[i][j] === d[i - 1][j] + 1) { op = `удалить «${A[i - 1]}»`; i--; } else { op = `вставить «${B[j - 1]}»`; j--; }
        F(`(${i}, ${j}) ← ${op}.`, draw({ ...path, [`${i},${j}`]: "black" }));
      }
      F("LCS считается так же: при равенстве символов +1 по диагонали, иначе max из соседей. O(nm) времени, O(min(n, m)) памяти, если путь не нужен.", draw(path));
    },
  });

  def("range-dp", {
    kind: "интервалы", input: "4 1 3 5 2 6", hint: "кучки камней: слить соседние кучки стоит их суммарный размер; минимизировать стоимость (до 7)",
    run(inp, F) {
      const a = nums(inp).slice(0, 7), n = a.length, pre = [0]; a.forEach((x) => pre.push(pre[pre.length - 1] + x));
      const dp = range(n).map((i) => range(n).map((j) => (i === j ? 0 : null))), opt = range(n).map(() => Array(n).fill(-1));
      const draw = (marks) => { const t = dp.map((r) => r.slice()); return (g) => {
        I.title(g, "dp[l][r] — минимальная стоимость слить кучки l..r в одну");
        I.array(g, a, { y: 70, cw: 56, label: "кучки" });
        I.table(g, t, { y: 160, cw: 56, ch: 40, marks, colHead: range(n).map((j) => "r=" + j), rowHead: range(n).map((i) => "l=" + i), fillFn: (r, c) => (c < r ? "light" : null) });
      }; };
      F("Отрезки длины 1 стоят 0. Заполняем по возрастанию длины — все подотрезки уже посчитаны.", draw({}),
        "Последнее слияние объединяет две кучи: одну, собранную из l..k, и другую из k+1..r. Его стоимость — сумма всех камней на [l, r], не зависящая от k. Поэтому dp[l][r] = min по k (dp[l][k] + dp[k+1][r]) + sum(l, r).");
      for (let len = 2; len <= n; len++) for (let l = 0; l + len - 1 < n; l++) {
        const r = l + len - 1; let best = INF, bk = -1;
        for (let k = l; k < r; k++) { const c = dp[l][k] + dp[k + 1][r] + pre[r + 1] - pre[l]; if (c < best) { best = c; bk = k; } }
        dp[l][r] = best; opt[l][r] = bk;
        F(`dp[${l}][${r}] = dp[${l}][${bk}] + dp[${bk + 1}][${r}] + сумма ${pre[r + 1] - pre[l]} = ${best} (лучший разрез после ${bk}).`, draw({ [`${l},${r}`]: "black", [`${l},${bk}`]: "cross", [`${bk + 1},${r}`]: "cross" }));
      }
      const parts = [];
      (function rec(l, r) { if (l >= r) return; const k = opt[l][r]; parts.push([l, r, k]); rec(l, k); rec(k + 1, r); })(0, n - 1);
      parts.forEach(([l, r, k]) => F(`Восстановление: [${l}, ${r}] — последним сливаются [${l}, ${k}] и [${k + 1}, ${r}].`, draw({ [`${l},${r}`]: "black", [`${l},${k}`]: "hatch", [`${k + 1},${r}`]: "hatch" })));
      F(`Ответ dp[0][${n - 1}] = <b>${dp[0][n - 1]}</b>. Состояний O(n²), переходов O(n) — всего O(n³) (Кнут ускоряет до O(n²)).`, draw({ [`0,${n - 1}`]: "black" }));
    },
  });

  def("digit-dp", {
    kind: "разряды", input: "3527 | 10", hint: "N | S: сколько чисел в [0, N] с суммой цифр S",
    run(inp, F) {
      const [n0, s0] = inp.split("|"); const N = String(Math.max(0, Math.floor(nums(n0, [3527])[0]))).slice(0, 7), S = nums(s0, [10])[0];
      const L = N.length;
      const cnt = (len, s) => { if (s < 0) return 0; const d = range(len + 1).map(() => Array(s + 1).fill(0)); d[0][0] = 1; for (let i = 1; i <= len; i++) for (let t = 0; t <= s; t++) for (let x = 0; x <= 9 && x <= t; x++) d[i][t] += d[i - 1][t - x]; return d[len][s]; };
      const draw = (pos, rows) => (g) => {
        I.title(g, "Идём по разрядам N; пока префикс совпадает с N — «tight», иначе остаток свободен");
        I.array(g, N.split(""), { y: 70, cw: 56, marks: pos >= 0 ? Object.fromEntries(range(pos).map((i) => [i, "dots"]).concat([[pos, "black"]])) : {}, label: "N" });
        rows.slice(-11).forEach((r, k) => I.text(g, 120, 190 + k * 24, r, { anchor: "start", size: 14 }));
      };
      F(`Считаем числа ≤ ${N} с суммой цифр ${S}. Состояние: (позиция, сумма до сих пор, tight).`, draw(-1, []),
        "Любое число x < N совпадает с N в некотором префиксе, а в следующем разряде у него цифра меньше. После этого все оставшиеся цифры могут быть любыми. Поэтому перебираем место первого отличия и цифру в нём, а «свободный хвост» считаем таблицей cnt[длина][сумма].");
      F(`Таблица cnt[len][s] — сколькими способами len цифр 0..9 дают сумму s. Например cnt[2][${Math.min(S, 18)}] = ${cnt(2, Math.min(S, 18))}.`, draw(-1, []));
      let total = 0, sum = 0; const rows = [];
      for (let p = 0; p < L; p++) {
        const dg = +N[p], free = L - p - 1;
        for (let x = 0; x < dg; x++) { const c = cnt(free, S - sum - x); total += c; rows.push(`${N.slice(0, p)}${x}${"*".repeat(free)}: остаток суммы ${S - sum - x} → +${c}`); F(`Разряд ${p}, цифра ${x} < ${dg}: дальше ${free} свободных цифр с суммой ${S - sum - x} — cnt = ${c}. Итого ${total}.`, draw(p, rows)); }
        sum += dg;
        F(`Ставим цифру ${dg} (как в N) — остаёмся «tight», сумма префикса ${sum}.`, draw(p, rows));
      }
      if (sum === S) { total++; rows.push(`само N = ${N}: +1`); }
      F(`Ответ: <b>${total}</b>. Состояний O(разрядов · сумм · 2), переходов по 10 цифр. Для [L, R] считают f(R) − f(L−1).`, draw(L, rows));
    },
  });

  def("bitmask-dp", {
    kind: "маски", input: "0-1:2 0-2:9 0-3:10 1-2:6 1-3:4 2-3:3", hint: "рёбра u-v:вес полного графа на 4 вершинах; цикл коммивояжёра из 0",
    run(inp, F) {
      const n = 4, w = range(n).map(() => Array(n).fill(INF));
      V.edges(inp).forEach(({ u, v, w: c }) => { if (u < n && v < n) w[u][v] = w[v][u] = c ?? 1; });
      const dp = range(1 << n).map(() => Array(n).fill(INF)), par = range(1 << n).map(() => Array(n).fill(-1)); dp[1][0] = 0;
      const pos = [[20, 20], [80, 20], [80, 80], [20, 80]];
      const fmt = (x) => (x >= INF ? "∞" : x);
      const rows = range(1 << n).filter((m) => m & 1);
      const draw = (mask, v, marks, hlE) => { const t = dp.map((r) => r.map(fmt)); return (g) => {
        I.title(g, "dp[mask][v] — кратчайший путь из 0, посетивший множество mask и стоящий в v");
        const nd = V.place(pos, { x: 30, y: 70, w: 200, h: 200 }).map((p, i) => ({ ...p, fill: mask >> i & 1 ? (i === v ? "black" : "hatch") : "white" }));
        const es = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (w[a][b] < INF) es.push({ u: a, v: b, w: w[a][b], bold: hlE && hlE.some(([x, y]) => (x === a && y === b) || (x === b && y === a)) });
        I.graph(g, nd, es, { r: 16 });
        I.table(g, rows.map((m) => t[m]), { x: 360, y: 60, cw: 70, ch: 25, marks, colHead: range(n).map((i) => "v=" + i), rowHead: rows.map((m) => m.toString(2).padStart(n, "0")), size: 12 });
      }; };
      F("Старт: dp[0001][0] = 0 — посетили только вершину 0 и стоим в ней.", draw(1, 0, { [rows.indexOf(1) + ",0"]: "black" }),
        "Перебор всех порядков обхода — (n−1)!. Но для продолжения пути важно только, какие вершины уже посещены и где мы стоим, а не порядок. Состояний 2ⁿ·n, переходов n из каждого — O(2ⁿ·n²).");
      F("Маски перебираем по возрастанию: добавление бита увеличивает число, поэтому все «меньшие» множества посчитаны раньше.", draw(1, 0, {}));
      for (const mask of rows) for (let v = 0; v < n; v++) {
        if (!(mask >> v & 1) || dp[mask][v] >= INF || mask === (1 << n) - 1) continue;
        const ups = [];
        for (let u = 0; u < n; u++) if (!(mask >> u & 1) && w[v][u] < INF) { const nv = dp[mask][v] + w[v][u]; if (nv < dp[mask | 1 << u][u]) { dp[mask | 1 << u][u] = nv; par[mask | 1 << u][u] = v; } ups.push(u); }
        const mk = { [rows.indexOf(mask) + "," + v]: "black" }; ups.forEach((u) => (mk[rows.indexOf(mask | 1 << u) + "," + u] = "hatch"));
        F(`dp[${mask.toString(2).padStart(n, "0")}][${v}] = ${dp[mask][v]}: идём в ${ups.join(", ")} — обновляем ${ups.map((u) => `dp[${(mask | 1 << u).toString(2).padStart(n, "0")}][${u}]`).join(", ")}.`, draw(mask, v, mk, ups.map((u) => [v, u])));
      }
      const full = (1 << n) - 1; let best = INF, bv = 0;
      for (let v = 1; v < n; v++) { const c = dp[full][v] + w[v][0]; F(`Замыкаем цикл из v = ${v}: dp[1111][${v}] + w(${v}, 0) = ${fmt(dp[full][v])} + ${w[v][0]} = ${fmt(c)}.`, draw(full, v, { [rows.indexOf(full) + "," + v]: "black" }, [[v, 0]])); if (c < best) { best = c; bv = v; } }
      const tour = [0]; let m = full, v = bv; while (v > 0) { tour.push(v); const pv = par[m][v]; m ^= 1 << v; v = pv; } tour.push(0);
      tour.reverse(); tour.slice(1).forEach((x, i) => F(`Восстановление: ребро ${tour[i]} → ${x} (вес ${w[tour[i]][x]}).`, draw(full, x, {}, tour.slice(1, i + 2).map((y, j) => [tour[j], y]))));
      F(`Лучший цикл <b>${fmt(best)}</b>: ${tour.join(" → ")}. Восстановлен по ссылкам par[mask][v].`, draw(full, bv, {}, tour.slice(1).map((x, i) => [tour[i], x])));
    },
  });

  def("sos-dp-and-subset-convolution-notes", {
    kind: "гиперкуб", input: "3 1 4 1 5 9 2 6", hint: "f[mask] для mask = 0..7",
    run(inp, F) {
      const f = nums(inp).slice(0, 8); while (f.length < 8) f.push(0);
      const pos = range(8).map((m) => [20 + (m & 1) * 40 + (m >> 2 & 1) * 22, 80 - (m >> 1 & 1) * 50 - (m >> 2 & 1) * 22]);
      const draw = (vals, bit, hl) => { const v = vals.slice(); return (g) => {
        I.title(g, "SOS: после обработки всех битов F[mask] = сумма f по всем подмаскам mask");
        const nd = V.place(pos, { x: 120, y: 50, w: 560, h: 420 }).map((p, m) => ({ ...p, label: v[m], top: m.toString(2).padStart(3, "0"), r: 24, fill: hl && hl.includes(m) ? (m === hl[0] ? "black" : "hatch") : undefined }));
        const es = []; for (let m = 0; m < 8; m++) for (let b = 0; b < 3; b++) if (m >> b & 1) es.push({ u: m ^ (1 << b), v: m, bold: b === bit, dir: b === bit, gray: bit >= 0 && b !== bit });
        I.graph(g, nd, es, { r: 24 });
      }; };
      const F0 = f.slice();
      F("Маски — вершины куба, рёбра соединяют маски, отличающиеся одним битом. Сейчас F = f.", draw(F0, -1),
        "Нужно для каждой маски сумму f по всем её подмаскам. Перебор подмасок всех масок — 3ⁿ операций. SOS делает это за n·2ⁿ: обрабатываем биты по одному, как многомерные префиксные суммы.");
      F("Наивно: для 111 надо сложить все 8 значений, для 101 — 4 значения и т.д. Сумма по всем маскам 3ⁿ = 27 слагаемых.", draw(F0, -1, [7]));
      for (let b = 0; b < 3; b++) {
        F(`Бит ${b}: для всех масок с этим битом F[mask] += F[mask без бита ${b}] — прибавляем вдоль рёбер одного направления.`, draw(F0, b), b === 0 ? "После обработки битов 0..b значение F[mask] = сумма f по подмаскам, отличающимся от mask только в битах 0..b. Это префиксные суммы по одной оси многомерного куба 2×2×…×2." : undefined);
        for (let m = 0; m < 8; m++) if (m >> b & 1) { F0[m] += F0[m ^ (1 << b)]; F(`F[${m.toString(2).padStart(3, "0")}] += F[${(m ^ (1 << b)).toString(2).padStart(3, "0")}] → ${F0[m]}.`, draw(F0, b, [m, m ^ (1 << b)])); }
      }
      const sub = (m) => range(8).filter((s) => (s & m) === s);
      [5, 7].forEach((m) => F(`Проверка: F[${m.toString(2).padStart(3, "0")}] = ${sub(m).map((s) => f[s]).join(" + ")} = ${F0[m]} — все подмаски.`, draw(F0, -1, [m, ...sub(m).filter((s) => s !== m)])));
      F(`Готово за O(n · 2ⁿ) вместо O(3ⁿ). Для надмасок — прибавлять в обратную сторону; обратное преобразование (Мёбиус) — вычитать.`, draw(F0, -1),
        "Свёртка по подмножествам h[S] = Σ f[A]·g[S∖A] (A ⊆ S) делается за O(n²·2ⁿ): «ранжированное» SOS по числу бит.");
    },
  });

  def("broken-profile-dp", {
    kind: "профиль", input: "3 6", hint: "n m: число замощений доминошками доски n×m (n ≤ 4, m ≤ 6)",
    run(inp, F) {
      let [n, m] = nums(inp, [3, 6]); n = Math.max(1, Math.min(4, n)); m = Math.max(1, Math.min(6, m));
      let dp = new Map([[0, 1]]);
      const draw = (c, r, d) => { const entries = [...d.entries()].sort((a, b) => a[0] - b[0]); return (g) => {
        I.title(g, "Клетки обходим по столбцам; бит профиля = клетка уже закрыта доминошкой слева");
        const cs = 48, x0 = 60, y0 = 80;
        for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) I.rect(g, x0 + j * cs, y0 + i * cs, cs, cs, { fill: j < c || (j === c && i < r) ? "dots" : j === c && i === r ? "black" : "white", sw: 1.2 });
        if (c < m) { let dpath = `M${x0 + (c + 1) * cs},${y0}`; dpath += ` L${x0 + (c + 1) * cs},${y0 + r * cs} L${x0 + c * cs},${y0 + r * cs} L${x0 + c * cs},${y0 + n * cs}`; I.path(g, dpath, { sw: 4 }); }
        I.text(g, 420, 70, "профиль → количество способов", { anchor: "start", size: 13, bold: true });
        entries.slice(0, 14).forEach(([mask, v], k) => I.text(g, 420, 98 + k * 24, mask.toString(2).padStart(n, "0").split("").reverse().join("") + "  →  " + v, { anchor: "start", size: 14 }));
      }; };
      F(`Доска ${n}×${m}. В начале профиль пуст: dp[000…] = 1. Жирная линия — «сломанный» профиль.`, draw(0, 0, dp),
        "Заполняем доску по одной клетке. Всё, что левее профиля, уже покрыто; от правой части нужно знать только, какие клетки на границе уже заняты доминошками, торчащими слева. Это n бит — 2ⁿ состояний.");
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
        const nd = new Map(); const addv = (k, v) => nd.set(k, (nd.get(k) || 0) + v);
        for (const [mask, v] of dp) {
          if (mask >> i & 1) addv(mask & ~(1 << i), v);
          else { addv(mask | (1 << i), v); if (i + 1 < n && !(mask >> (i + 1) & 1)) addv(mask | (1 << (i + 1)), v); }
        }
        dp = nd;
        F(`Клетка (${i}, ${j}): если уже занята — бит сбрасываем; иначе кладём горизонтальную доминошку (бит = 1 для следующего столбца) или вертикальную (занимаем клетку ниже). Состояний: ${dp.size}.`, draw(j, i, dp));
      }
      F(`Число замощений = dp[000…] = <b>${dp.get(0) || 0}</b>. Время O(n · m · 2ⁿ).`, draw(m, 0, dp));
    },
  });

  def("largest-zero-submatrix", {
    kind: "сетка", input: "001000 000000 100010 000100 000000 010000 000001 000000", hint: "строки из 0/1 (до 8×8)",
    run(inp, F) {
      const a = inp.trim().split(/\s+/).map((r) => r.slice(0, 8).split("").map(Number)).slice(0, 8), n = a.length, m = a[0].length;
      const d = Array(m).fill(-1); let best = 0, bestR = null;
      const draw = (row, rect, cur) => { const dd = d.slice(); return (g) => {
        I.title(g, "d[j] — ближайшая сверху единица в столбце j (высота нулевого столбика = i − d[j])");
        const marks = {}; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (a[i][j]) marks[`${i},${j}`] = "black";
        if (rect) for (let i = rect[0]; i <= rect[2]; i++) for (let j = rect[1]; j <= rect[3]; j++) marks[`${i},${j}`] = "hatch";
        if (cur) for (let i = cur[0]; i <= cur[2]; i++) for (let j = cur[1]; j <= cur[3]; j++) marks[`${i},${j}`] = "cross";
        I.table(g, a, { x: 60, y: 70, cw: 44, ch: 44, marks, rowHead: range(n), colHead: range(m) });
        if (row >= 0) { I.rect(g, 58, 70 + row * 44 - 2, m * 44 + 4, 48, { fill: "none", sw: 3.5 }); I.bars(g, dd.map((x) => row - x), { x: 480, y: 90, w: 300, h: 220 }); I.text(g, 630, 350, "высоты в строке " + row, { size: 13, italic: true, serif: true }); }
      }; };
      F("Ищем наибольший прямоугольник из нулей (единицы — чёрные).", draw(-1, null, null),
        "Перебираем нижнюю строку прямоугольника. Для неё каждый столбец даёт «столбик» из нулей, уходящий вверх. Задача сводится к наибольшему прямоугольнику в гистограмме — её решает стек за O(m).");
      F("Вначале d[j] = −1: над таблицей единиц нет, столбики растут от самого верха.", draw(-1, null, null));
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < m; j++) if (a[i][j]) d[j] = i;
        F(`Строка ${i}: обновляем d — где в строке единица, столбик обнуляется. Высоты: ${d.map((x) => i - x).join(" ")}.`, draw(i, bestR, null));
        const h = d.map((x) => i - x), L = Array(m), R = Array(m); const st = [];
        for (let j = 0; j < m; j++) { while (st.length && h[st[st.length - 1]] >= h[j]) st.pop(); L[j] = st.length ? st[st.length - 1] : -1; st.push(j); }
        st.length = 0; for (let j = m - 1; j >= 0; j--) { while (st.length && h[st[st.length - 1]] >= h[j]) st.pop(); R[j] = st.length ? st[st.length - 1] : m; st.push(j); }
        let rb = 0, rr = null;
        for (let j = 0; j < m; j++) { const ar = h[j] * (R[j] - L[j] - 1); if (ar > rb) { rb = ar; rr = [i - h[j] + 1, L[j] + 1, i, R[j] - 1]; } }
        if (rb > best) { best = rb; bestR = rr; }
        F(`Стеком находим для каждого столбика, насколько он расширяется влево и вправо, не встречая более низкого. Лучший в строке: ${rb}${rb === best && rb ? " — <b>новый рекорд</b>" : ""}.`, draw(i, bestR, rr), i === 0 ? "Для столбика j: L[j] — ближайший слева столбик ниже, R[j] — справа. Площадь h[j]·(R[j] − L[j] − 1). Оба массива — монотонным стеком, каждый столбец входит и выходит один раз." : undefined);
      }
      if (bestR) F(`Лучший прямоугольник: строки ${bestR[0]}..${bestR[2]}, столбцы ${bestR[1]}..${bestR[3]}.`, draw(-1, bestR, null));
      F(`Наибольшая нулевая подматрица — площадь <b>${best}</b>. O(n·m).`, draw(-1, bestR, null));
    },
  });

  def("divide-and-conquer-optimization", {
    kind: "opt-монотонность", input: "4 2 7 1 8 3 6 5 2 9 | 3", hint: "массив | k групп: разбить на k подряд идущих групп, минимизируя сумму квадратов сумм групп",
    run(inp, F) {
      const [a0, k0] = inp.split("|"); const a = nums(a0).slice(0, 12), n = a.length, K = Math.max(2, Math.min(4, nums(k0, [3])[0]));
      const pre = [0]; a.forEach((x) => pre.push(pre[pre.length - 1] + x));
      const C = (j, i) => (pre[i] - pre[j]) ** 2;
      let prev = range(n + 1).map((i) => C(0, i)), cur;
      const draw = (layer, marks, rows, note) => (g) => {
        I.title(g, `Слой ${layer}: dp[i] = min по j < i (prev[j] + cost(j, i)); строка i — кандидаты j`);
        const cells = range(n + 1).map((i) => range(n + 1).map((j) => (j < i ? "" : null)));
        I.table(g, cells.slice(1), { x: 120, y: 60, cw: 44, ch: 30, marks, rowHead: range(1, n + 1).map((i) => "i=" + i), colHead: range(n + 1).map((j) => "j" + j), fillFn: (r, c) => (c > r ? "light" : null) });
        (rows || []).forEach((s, k) => I.text(g, 120, 432 + k * 20, s, { anchor: "start", size: 13 }));
        note && I.caption(g, note, I.W / 2, 482);
      };
      F("opt(i) — лучшее j для i — не убывает с ростом i. Поэтому считаем середину отрезка i, а слева и справа сужаем диапазон поиска j.", draw(2, {}));
      for (let layer = 2; layer <= K; layer++) {
        cur = Array(n + 1).fill(INF); const opt = Array(n + 1).fill(0); const marks = {};
        const frames = [];
        (function go(l, r, ol, or) {
          if (l > r) return; const mid = (l + r) >> 1; let best = INF, bj = ol;
          for (let j = ol; j <= Math.min(mid - 1, or); j++) { const v = prev[j] + C(j, mid); if (v < best) { best = v; bj = j; } }
          cur[mid] = best; opt[mid] = bj;
          for (let j = ol; j <= Math.min(mid - 1, or); j++) marks[`${mid - 1},${j}`] = "dots";
          marks[`${mid - 1},${bj}`] = "black";
          frames.push([`compute(i ∈ [${l}, ${r}], j ∈ [${ol}, ${or}]): для i = ${mid} перебираем j от ${ol} до ${Math.min(mid - 1, or)}, opt = <b>${bj}</b>. Левая половина ищет j ≤ ${bj}, правая — j ≥ ${bj}.`, { ...marks }]);
          go(l, mid - 1, ol, bj); go(mid + 1, r, bj, or);
        })(1, n, 0, n - 1);
        frames.forEach(([t, m]) => F(t, draw(layer, m)));
        F(`Слой ${layer} посчитан (чёрные — opt(i), они идут «лесенкой»): dp для ${layer} групп готово.`, draw(layer, marks));
        prev = cur;
      }
      F(`Ответ для ${K} групп: <b>${prev[n]}</b>. Каждый слой — O(n log n) вместо O(n²); всего O(k · n log n).`, draw(K, {}));
    },
  });

  def("knuth-s-optimization", {
    kind: "opt-таблица", input: "4 1 3 5 2 6 3", hint: "кучки камней (как в интервальной DP), до 8",
    run(inp, F) {
      const a = nums(inp).slice(0, 8), n = a.length, pre = [0]; a.forEach((x) => pre.push(pre[pre.length - 1] + x));
      const dp = range(n).map(() => Array(n).fill(0)), opt = range(n).map((i) => range(n).map((j) => (i === j ? i : null)));
      const draw = (marks, note) => { const t = opt.map((r) => r.slice()); return (g) => {
        I.title(g, "Таблица opt[l][r] (лучшая точка разреза) — монотонна по строкам и столбцам");
        I.table(g, t, { y: 70, cw: 56, ch: 40, marks, colHead: range(n).map((j) => "r=" + j), rowHead: range(n).map((i) => "l=" + i), fillFn: (r, c) => (c < r ? "light" : null) });
        note && I.caption(g, note, I.W / 2, 470);
      }; };
      F("Если cost удовлетворяет неравенству четырёхугольника, opt[l][r−1] ≤ opt[l][r] ≤ opt[l+1][r].", draw({}));
      let shown = 0;
      for (let len = 2; len <= n; len++) for (let l = 0; l + len - 1 < n; l++) {
        const r = l + len - 1, lo = opt[l][r - 1], hi = Math.min(r - 1, opt[l + 1][r]); let best = INF, bk = lo;
        for (let k = lo; k <= hi; k++) { const c = dp[l][k] + dp[k + 1][r] + pre[r + 1] - pre[l]; if (c < best) { best = c; bk = k; } }
        dp[l][r] = best; opt[l][r] = bk;
        if (len >= 2) { shown++; F(`dp[${l}][${r}]: k перебираем только от opt[${l}][${r - 1}] = ${lo} до opt[${l + 1}][${r}] = ${opt[l + 1][r]} (а не от ${l} до ${r - 1}). opt = <b>${bk}</b>.`, draw({ [`${l},${r}`]: "black", [`${l},${r - 1}`]: "hatch", [`${l + 1},${r}`]: "hatch" })); }
      }
      F(`Ответ dp[0][${n - 1}] = <b>${dp[0][n - 1]}</b>. Сумма длин диапазонов по каждой диагонали телескопируется в O(n), итого O(n²).`, draw({}));
    },
  });

  def("convex-hull-trick-linecontainer-and-monotone-deq", {
    kind: "графики функций", input: "-2 9, -1 6, 0 3.5, 1 1, 0.5 2, 2 -3, -0.5 5, 1.5 0 | 1.2, -3, 4", hint: "прямые k m (y = kx + m) | x для запросов максимума",
    run(inp, F) {
      const [l0, q0] = inp.split("|"); const lines = l0.split(",").map((s) => nums(s)).filter((p) => p.length === 2).slice(0, 8);
      const qxs = (q0 || "1.2").split(",").map((s) => nums(s)[0]).filter((x) => x !== undefined && !isNaN(x)).slice(0, 4);
      const X0 = -6, X1 = 6;
      const env = (L) => (x) => Math.max(...L.map(([k, m]) => k * x + m));
      const ys = lines.flatMap(([k, m]) => [k * X0 + m, k * X1 + m]);
      const yr = [Math.min(-6, ...ys.map((y) => Math.max(y, -20))), Math.min(25, Math.max(...ys)) + 1];
      const hullOf = (L) => L.filter(([k, m]) => { for (let s = 0; s <= 400; s++) { const x = X0 + ((X1 - X0) * s) / 400; if (k * x + m >= env(L)(x) - 1e-9) return true; } return false; });
      const draw = (added, cur, q) => (g) => {
        const A = I.axes(g, { xr: [X0, X1], yr, x: 60, y: 30, w: 700, h: 400, xl: "x", yl: "y" });
        const H = hullOf(added);
        added.forEach(([k, m], i) => { const on = H.includes(added[i]); I.fn(g, A, (x) => k * x + m, { sw: on ? 1.6 : 1.2, dash: on ? null : "4 5", color: on ? "#111" : "#999", label: `y=${k}x${m >= 0 ? "+" : ""}${m}`, lx: X0 + 0.6 + (i % 3) * 0.3 }); });
        if (added.length) I.fn(g, A, env(added), { sw: 5 });
        if (cur) I.fn(g, A, (x) => cur[0] * x + cur[1], { sw: 3, dash: "10 4" });
        if (q !== undefined && added.length) { const y = env(added)(q); I.seg(g, A, q, yr[0], q, y, { dash: true, sw: 1.6 }); I.pt(g, A, q, y, { r: 7, label: `max = ${+y.toFixed(2)}`, bold: true }); }
      };
      F("Хотим быстро находить max по прямым kx + m в точке x. Нужна только <b>верхняя огибающая</b> — толстая ломаная.", draw([], null),
        "Каждая прямая на огибающей — лучшая на некотором отрезке x, и эти отрезки идут слева направо в порядке возрастания наклона. Поэтому огибающую можно хранить упорядоченной по наклону и искать нужную прямую бинарным поиском.");
      const added = [];
      for (const ln of lines) {
        const before = hullOf(added).length; added.push(ln);
        const H = hullOf(added), useful = H.includes(ln), removed = before + 1 - H.length - (useful ? 0 : 1);
        F(`add(k = ${ln[0]}, m = ${ln[1]}): ${useful ? "прямая выходит на огибающую" + (removed > 0 ? ` и вытесняет ${removed} прямую(ые) — они становятся пунктирными.` : ".") : "она нигде не выше огибающей — <b>бесполезна</b>, сразу удаляется."}`, draw(added.slice(), ln));
      }
      qxs.forEach((qx, i) => F(`query(${qx}): прямая, лучшая в этой точке, находится lower_bound по точкам смены — O(log n).`, draw(added.slice(), null, qx), i === 0 ? "В LineContainer для каждой прямой хранится p — правая граница её отрезка на огибающей. Запрос — первая прямая с p ≥ x." : undefined));
      const sorted = lines.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]), dq = [];
      const bad = (l1, l2, l3) => (l3[1] - l1[1]) * (l1[0] - l2[0]) >= (l2[1] - l1[1]) * (l1[0] - l3[0]);
      F("Монотонный вариант: если прямые приходят по возрастанию наклона, хватает дека — каждая прямая добавляется и удаляется один раз.", draw([], null));
      for (const ln of sorted) {
        if (dq.length && dq[dq.length - 1][0] === ln[0]) { if (dq[dq.length - 1][1] >= ln[1]) { F(`Прямая (${ln[0]}, ${ln[1]}) параллельна последней и ниже — пропускаем.`, draw(dq.slice(), ln)); continue; } dq.pop(); }
        while (dq.length >= 2 && bad(dq[dq.length - 2], dq[dq.length - 1], ln)) { const out = dq.pop(); F(`Прямая (${out[0]}, ${out[1]}) больше не нужна: новая перекрывает её раньше, чем она успевает стать лучшей. Снимаем с конца дека.`, draw(dq.slice(), ln)); }
        dq.push(ln); F(`Кладём (${ln[0]}, ${ln[1]}) в конец дека. В деке ${dq.length} прямых.`, draw(dq.slice(), null));
      }
      F("Если и запросы x монотонны — указатель на начало дека двигается только вперёд: O(1) амортизированно. Для минимума — меняем знаки k, m и ответа.", draw(dq.slice(), null, qxs[0]));
    },
  });

  def("li-chao-tree", {
    kind: "графики + дерево", input: "1 0, -1 8, 0.25 3, -0.5 6, 2 -9, 0 1, -2 12 | 5, 1, 7", hint: "прямые k m — ищем МИНИМУМ на x ∈ [0, 8] | точки запросов",
    run(inp, F) {
      const [l0, q0] = inp.split("|"); const lines = l0.split(",").map((s) => nums(s)).filter((p) => p.length === 2).slice(0, 7);
      const qxs = nums(q0, [5, 1]).map((x) => Math.max(0, Math.min(7, Math.round(x)))).slice(0, 3);
      const name = (i) => "L" + (i + 1), val = (i, x) => lines[i][0] * x + lines[i][1];
      const node = {};
      const draw = (hl, cur) => { const nd = { ...node }; return (g) => {
        const A = I.axes(g, { xr: [0, 8], yr: [-10, 12], x: 50, y: 30, w: 440, h: 300, xl: "x", step: 1 });
        lines.forEach(([k, m], i) => { if (Object.values(nd).includes(i) || i === cur) I.fn(g, A, (x) => k * x + m, { sw: i === cur ? 3.2 : 1.4, dash: i === cur ? "9 4" : null, label: name(i), lx: 0.3 + i * 0.9 }); });
        const used = Object.values(nd);
        if (used.length) I.fn(g, A, (x) => Math.min(...used.map((i) => val(i, x))), { sw: 4.5, color: "#111" });
        if (hl) { const [l, r] = hl; I.poly(g, A, [[l, -10], [r + 1, -10], [r + 1, 12], [l, 12]], { fill: "none", sw: 2, dash: true }); }
        const t = segTree(0, 7, (l, r) => (nd[l + "," + r] !== undefined ? name(nd[l + "," + r]) : "·"), 3);
        walk(t, (n) => { n.sub = n.l === n.r ? "x=" + n.l : `[${n.l},${n.r}]`; if (hl && hl[0] === n.l && hl[1] === n.r) n.fill = "black"; });
        I.tree(g, t, { x: 500, y: 60, w: 310, h: 260, r: 15, size: 11 });
        I.text(g, 655, 30, "дерево по x: в вершине прямая, лучшая в её середине", { size: 12, italic: true, serif: true });
      }; };
      F("Дерево Ли Чао: дерево отрезков по x (здесь целые 0..7). Ищем минимум в точке. Толстая линия — текущий нижний «конверт».", draw(null, -1),
        "Две прямые пересекаются не более одного раза. Поэтому в отрезке вершины одна из двух прямых лучше в середине, а вторая может быть лучше только в одной половине — туда её и отправляем. Вставка — один спуск, O(log C).");
      lines.forEach((_, li) => {
        let cur = li, l = 0, r = 7;
        while (true) {
          const key = l + "," + r, m = (l + r) >> 1;
          if (node[key] === undefined) { node[key] = cur; F(`${name(cur)} попадает в пустую вершину [${l}, ${r}] — остаётся здесь.`, draw([l, r], cur)); break; }
          const old = node[key]; if (val(cur, m) < val(old, m)) { node[key] = cur; cur = old; }
          const lb = val(cur, l) < val(node[key], l), rb = val(cur, r) < val(node[key], r);
          F(`Вершина [${l}, ${r}], середина x = ${m}: в середине лучше ${name(node[key])}, он остаётся. Проигравший ${name(cur)} ${l === r ? "выбывает" : lb ? "ещё может выиграть слева — идёт в левого ребёнка" : rb ? "может выиграть только справа — идёт вправо" : "нигде не лучше — выбывает"}.`, draw([l, r], cur));
          if (l === r || (!lb && !rb)) break;
          if (lb) r = m; else l = m + 1;
        }
      });
      for (const qx of qxs) {
        let best = INF, who = -1, l = 0, r = 7;
        while (true) { const k = l + "," + r; if (node[k] !== undefined) { const v = val(node[k], qx); if (v < best) { best = v; who = node[k]; } F(`Запрос x = ${qx}: вершина [${l}, ${r}] хранит ${name(node[k])}, значение ${+v.toFixed(2)}; минимум пока ${+best.toFixed(2)} (${name(who)}).`, draw([l, r], node[k])); } if (l === r) break; const m = (l + r) >> 1; if (qx <= m) r = m; else l = m + 1; }
        F(`min в x = ${qx} = <b>${+best.toFixed(2)}</b> (${name(who)}). Запрос — минимум по прямым на пути корень → лист.`, draw([qx, qx], who));
      }
    },
  });

  def("aliens-trick", {
    kind: "выпуклая функция", input: "0 10 17 21 23 24 24.5 24.7 | 3", hint: "f(0..n) — лучший ответ ровно с k частями (вогнутая) | нужное K",
    run(inp, F) {
      const [f0, k0] = inp.split("|"); const f = nums(f0).slice(0, 10), K = Math.max(0, Math.min(f.length - 1, nums(k0, [3])[0]));
      const solve = (lam) => { let best = -INF, bk = 0; f.forEach((v, k) => { const s = v - lam * k; if (s > best + 1e-9) { best = s; bk = k; } }); return [best, bk]; };
      const draw = (lam, hk) => (g) => {
        const A = I.axes(g, { xr: [0, f.length - 1], yr: [Math.min(0, ...f) - 1, Math.max(...f) + 3], x: 70, y: 30, w: 680, h: 390, xl: "k", yl: "f(k)", step: 1 });
        I.poly(g, A, f.map((v, k) => [k, v]), { open: true, sw: 1.4, dash: "3 4" });
        f.forEach((v, k) => I.pt(g, A, k, v, { r: k === K ? 7 : 5, fill: k === K ? "black" : "white", label: k === K ? "нужно K=" + K : undefined }));
        if (hk !== undefined) { I.seg(g, A, hk - 1, f[hk - 1], hk, f[hk], { sw: 4 }); }
        if (lam !== null) {
          const [best, bk] = solve(lam);
          I.fn(g, A, (x) => best + lam * x, { sw: 2.4, label: `наклон λ=${+lam.toFixed(2)}`, lx: Math.max(0.5, bk - 1.2) });
          I.pt(g, A, bk, f[bk], { r: 8, fill: "hatch", label: `касание: k=${bk}`, dy: 18, bold: true });
        }
      };
      F("f(k) — лучший ответ ровно с k частями. Посчитать f(K) напрямую дорого: в DP появляется лишнее измерение «сколько частей уже использовано».", draw(null),
        "Трюк работает, когда f вогнута: каждая следующая часть приносит не больше, чем предыдущая. Тогда вместо ограничения «ровно K частей» можно штрафовать каждую часть на λ и подбирать λ.");
      for (let k = 1; k < f.length; k++) F(`Приращение f(${k}) − f(${k - 1}) = ${+(f[k] - f[k - 1]).toFixed(2)}${k > 1 ? (f[k] - f[k - 1] <= f[k - 1] - f[k - 2] + 1e-9 ? " — не больше предыдущего ✓" : " — больше предыдущего, f не вогнута!") : ""}.`, draw(null, k));
      let lo = 0, hi = Math.max(1, f[1] - f[0] + 2);
      for (let it = 0; it < 11; it++) {
        const mid = (lo + hi) / 2, [, k] = solve(mid);
        F(`Штраф λ = ${mid.toFixed(3)}: максимизируем f(k) − λk без ограничения на k. Касательная с наклоном λ касается в k = ${k}. ${k > K ? "Частей слишком много — штраф увеличиваем." : k < K ? "Частей мало — штраф уменьшаем." : "Попали в K — можно остановиться (или сужать дальше)."}`, draw(mid), it === 0 ? "Задача без ограничения на k решается обычной DP (на одно измерение меньше). Чем больше λ, тем меньше частей выгодно брать — поэтому k монотонно зависит от λ, и λ ищется бинпоиском." : undefined);
        if (k > K) lo = mid; else hi = mid;
      }
      const lam = (lo + hi) / 2, [best] = solve(lam);
      F(`Ответ: f(K) = значение + λ·K = ${best.toFixed(2)} + ${lam.toFixed(2)}·${K} = <b>${(best + lam * K).toFixed(2)}</b>. Бинпоиск по λ × O(обычная DP).`, draw(lam),
        "Если на одном λ касание в нескольких k (отрезок на огибающей), ответ всё равно корректен: f(K) = g(λ) + λK для любого K на этом отрезке. В целых числах λ ищут бинпоиском по целым, при равенстве выбирая наименьшее k.");
    },
  });

  def("slope-trick", {
    kind: "кусочно-линейные функции", input: "3 1 4 1 5 2 6 3 5", hint: "массив: минимальная сумма |a_i − b_i|, чтобы b не убывал",
    run(inp, F) {
      const a = nums(inp).slice(0, 10); const lo = Math.min(...a) - 2, hi = Math.max(...a) + 2;
      const xs = []; for (let x = lo; x <= hi; x += 0.25) xs.push(x);
      let f = xs.map(() => 0); // f_{i}(x) = min cost with b_i ≤ x
      const L = []; let ans = 0;
      const draw = (g0, f1, bp, note, yMaxHint) => (g) => {
        const ym = Math.max(4, ...f1, ...(g0 || [0])) + 1;
        const A = I.axes(g, { xr: [lo, hi], yr: [0, Math.min(ym, 40)], x: 70, y: 30, w: 680, h: 380, xl: "x", yl: "f(x)", step: 1 });
        if (g0) I.poly(g, A, xs.map((x, i) => [x, g0[i]]), { open: true, sw: 1.6, dash: "6 5" });
        I.poly(g, A, xs.map((x, i) => [x, f1[i]]), { open: true, sw: 3.5 });
        bp.forEach((x, k) => I.pt(g, A, x, 0, { square: true, r: 5, label: k === bp.length - 1 ? "точки излома (куча)" : undefined, dy: -14 }));
        note && I.caption(g, note, I.W / 2, 476);
      };
      F("f(x) — минимальная стоимость первых i элементов, если последний b ≤ x. Это выпуклая кусочно-линейная функция; храним только точки излома в куче.", draw(null, f, []));
      a.forEach((ai, i) => {
        const g0 = f.map((v, k) => v + Math.abs(xs[k] - ai));
        F(`Элемент a${i} = ${ai}: прибавляем |x − ${ai}| — в точке ${ai} появляется излом (пунктир).`, draw(g0, f, L.slice().sort((p, q) => p - q)));
        let m = INF; f = g0.map((v) => (m = Math.min(m, v)));
        L.push(ai); L.sort((p, q) => q - p);
        if (L[0] > ai) { ans += L[0] - ai; L.shift(); L.push(ai); L.sort((p, q) => q - p); }
        F(`Берём префиксный минимум (b не убывает): правая часть функции становится горизонтальной. В куче: максимум извлекается, если он > a_i, и ответ растёт на разницу. Сейчас ответ = ${ans}.`, draw(null, f, L.slice().sort((p, q) => p - q)));
      });
      F(`Минимум функции = <b>${ans}</b>. Вместо массива значений — куча изломов: O(n log n).`, draw(null, f, L.slice().sort((p, q) => p - q)));
    },
  });

  def("tree-dp-rerooting-merging-subtrees", {
    kind: "дерево", input: "-1 0 0 1 1 2 2 4 4 6", hint: "parent[i] (корень −1): сумма расстояний от каждой вершины до всех",
    run(inp, F) {
      const par = nums(inp).slice(0, 12), n = par.length, ch = range(n).map(() => []);
      par.forEach((p, i) => p >= 0 && ch[p].push(i)); const root = par.indexOf(-1) >= 0 ? par.indexOf(-1) : 0;
      const sz = Array(n).fill(0), down = Array(n).fill(0), ans = Array(n).fill(null);
      const tree = (lab, fill) => { const mk = (v) => ({ label: v, sub: lab(v), fill: fill(v), ch: ch[v].map(mk) }); return mk(root); };
      const draw = (lab, fill, note) => { const t = tree(lab, fill); return (g) => { I.title(g, "Под вершиной: значения DP"); I.tree(g, t, { x: 40, y: 70, w: I.W - 80, h: 300, r: 19 }); note && I.caption(g, note, I.W / 2, 460); }; };
      const order = []; (function dfs(v) { ch[v].forEach(dfs); order.push(v); })(root);
      F("Задача: для каждой вершины сумма расстояний до всех остальных. Наивно — n обходов, O(n²).", draw(() => "", () => undefined));
      const doneD = new Set();
      for (const v of order) {
        sz[v] = 1 + ch[v].reduce((s, c) => s + sz[c], 0); down[v] = ch[v].reduce((s, c) => s + down[c] + sz[c], 0); doneD.add(v);
        F(`Проход вниз-вверх (post-order), вершина ${v}: size = ${sz[v]}, down = Σ(down[c] + size[c]) = ${down[v]} — сумма расстояний внутри поддерева.`, draw((u) => (doneD.has(u) ? `s${sz[u]} d${down[u]}` : ""), (u) => (u === v ? "black" : doneD.has(u) ? "dots" : undefined)));
      }
      ans[root] = down[root];
      const pre = []; (function dfs(v) { pre.push(v); ch[v].forEach(dfs); })(root);
      for (const v of pre) {
        if (v !== root) ans[v] = ans[par[v]] - sz[v] + (n - sz[v]);
        F(v === root ? `Корень: ответ = down = ${ans[root]}.` : `Переукоренение в ${v}: ans[${v}] = ans[${par[v]}] − size[${v}] + (n − size[${v}]) = ${ans[v]} — ${sz[v]} вершин стали ближе на 1, ${n - sz[v]} — дальше.`, draw((u) => (ans[u] !== null ? "ans " + ans[u] : ""), (u) => (u === v ? "black" : ans[u] !== null ? "hatch" : undefined)));
      }
      F("Два обхода — O(n). Тот же приём работает для любой DP, где ответ родителя можно «вычесть» ребёнка (иначе — префиксы/суффиксы по детям).", draw((u) => "ans " + ans[u], () => undefined));
    },
  });
})();

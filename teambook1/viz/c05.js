// Chapter 5: data structures
(function () {
  const I = Ink, { def, nums, copy, range, segTree, walk } = V;
  const sum = (a, l, r) => { let s = 0; for (let i = l; i <= r; i++) s += a[i]; return s; };

  def("sparse-table", {
    kind: "таблица", input: "5 2 8 1 9 3 7 4 6 2 | 2 8", hint: "массив | запрос l r (индексы с 0)",
    run(inp, F) {
      const [a0, q] = inp.split("|"); const a = nums(a0).slice(0, 14); let [l, r] = nums(q, [1, a.length - 2]);
      r = Math.min(r, a.length - 1); l = Math.max(0, Math.min(l, r));
      const n = a.length, st = [a.slice()];
      for (let k = 1; (1 << k) <= n; k++) st.push(range(n - (1 << k) + 1).map((i) => Math.min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))])));
      const grid = (upto, marks) => st.slice(0, upto + 1).map((row) => range(n).map((i) => (i < row.length ? row[i] : null)));
      const draw = (upto, marks, extra) => (g) => {
        I.title(g, "st[k][i] = min на отрезке [i, i + 2^k)");
        const T = I.table(g, grid(upto), { y: 70, cw: 50, ch: 40, colHead: range(n), rowHead: range(upto + 1).map((k) => "k=" + k + " (" + (1 << k) + ")"), marks });
        extra && extra(g, T);
      };
      F("Уровень <b>k = 0</b> — это сам массив: отрезки длины 1.", draw(0, {}));
      for (let k = 1; k < st.length; k++) {
        const i = 0, h = 1 << (k - 1);
        F(`Уровень <b>k = ${k}</b>: каждый отрезок длины ${1 << k} — минимум двух половинок длины ${h} с уровня k−1: <code>st[${k}][i] = min(st[${k - 1}][i], st[${k - 1}][i+${h}])</code>.`,
          draw(k, { [`${k},${i}`]: "black", [`${k - 1},${i}`]: "hatch", [`${k - 1},${i + h}`]: "hatch" }));
      }
      const len = r - l + 1, k = 31 - Math.clz32(len), j = r - (1 << k) + 1;
      const ans = Math.min(st[k][l], st[k][j]);
      F(`Запрос min на [${l}, ${r}]: длина ${len}, берём <b>k = ⌊log₂ ${len}⌋ = ${k}</b>. Два отрезка длины ${1 << k} — от l и заканчивающийся в r — перекрываются, но для min это не страшно.`,
        draw(st.length - 1, { [`${k},${l}`]: "hatch", [`${k},${j}`]: "cross" }, (g, T) => {
          const A = I.array(g, a, { y: T.y0 + T.ch * st.length + 40, cw: 50, x: T.x0, idx: false, ranges: [[l, l + (1 << k) - 1, "st[" + k + "][" + l + "]", 0], [j, r, "st[" + k + "][" + j + "]", 1]] });
        }));
      F(`Ответ: min(${st[k][l]}, ${st[k][j]}) = <b>${ans}</b> за O(1). Построение — O(n log n), обновлений нет (статическая структура).`,
        draw(st.length - 1, { [`${k},${l}`]: "black", [`${k},${j}`]: "black" }));
    },
  });

  def("disjoint-set-union", {
    kind: "лес", input: "0-1 2-3 1-3 4-5 6-7 5-7 3-7 0-6 2-5 1-7", hint: "объединения a-b; вершин 8 (0..7)",
    run(inp, F) {
      const ops = V.edges(inp).filter((e) => e.u < 8 && e.v < 8);
      const par = range(8), size = range(8).map(() => 1);
      const draw = (marks, bold, note) => { const p = par.slice(), s = size.slice(); return (g) => { I.title(g, "Лес: стрелка ребёнок → родитель, под вершиной — размер (у корня)"); V.forest(g, p, { marks, y: 80, h: 280, sub: (i) => (p[i] === i ? "size " + s[i] : "") }); if (note) I.caption(g, note); }; };
      F("Сначала каждая вершина — отдельное множество (сама себе корень).", draw({}));
      const find = (x, path) => { path.push(x); return par[x] === x ? x : find(par[x], path); };
      for (const { u, v } of ops) {
        const pu = [], pv = []; let a = find(u, pu), b = find(v, pv);
        const m = {}; pu.forEach((x) => (m[x] = "dots")); pv.forEach((x) => (m[x] = "dots")); m[a] = "hatch"; m[b] = "hatch";
        F(`unite(${u}, ${v}): поднимаемся к корням — find(${u}) = <b>${a}</b>, find(${v}) = <b>${b}</b>.`, draw(m));
        if (a === b) { F(`Корни совпали — ${u} и ${v} уже в одном множестве, ничего не делаем.`, draw({ [a]: "black" })); continue; }
        // path compression for the visited paths
        pu.forEach((x) => (par[x] = a)); pv.forEach((x) => (par[x] = b));
        if (size[a] < size[b]) [a, b] = [b, a];
        par[b] = a; size[a] += size[b];
        F(`Сжатие путей: пройденные вершины подвешены прямо к корню. По размеру: меньшее дерево (корень ${b}) подвешиваем к большему (корень <b>${a}</b>), размер ${size[a]}.`, draw({ [a]: "black", [b]: "hatch" }));
      }
      F("Итог: высота деревьев остаётся крошечной — каждая операция почти O(1) (α(n)). Версия с откатом не сжимает пути, а запоминает изменения в стеке.", draw({}));
    },
  });

  def("fenwick-tree-point-update-prefix-sum-lower-bound", {
    kind: "интервалы", input: "3 1 4 1 5 9 2 6 5 3 5 8 | 13 | 6 +2", hint: "массив (индексация с 1) | префикс r | позиция +дельта",
    run(inp, F) {
      const [a0, q0, u0] = inp.split("|"); const a = [0, ...nums(a0).slice(0, 16)], n = a.length - 1;
      const r = Math.min(n, Math.max(1, nums(q0, [n])[0])); const [up, dl] = nums((u0 || "1 +1").replace("+", " "), [1, 1]);
      const t = Array(n + 1).fill(0);
      for (let i = 1; i <= n; i++) for (let j = i; j <= n; j += j & -j) t[j] += a[i];
      const lb = (i) => i & -i;
      const draw = (marks, note) => { const tt = t.slice(), aa = a.slice(); return (g) => {
        I.title(g, "t[i] хранит сумму на (i − lowbit(i), i]");
        const cw = Math.min(50, 720 / n), x0 = (I.W - n * cw) / 2;
        I.array(g, aa.slice(1), { y: 400, cw, x: x0, base: 1, label: "a" });
        const lev = (i) => Math.log2(lb(i));
        for (let i = 1; i <= n; i++) {
          const L = i - lb(i), y = 360 - lev(i) * 62, xa = x0 + L * cw + 2, xb = x0 + i * cw - 2;
          I.box(g, xa, y - 34, xb - xa, 34, "t" + i + "=" + tt[i], { fill: marks[i] || "white", size: 12, bold: !!marks[i] });
        }
        if (note) I.caption(g, note, I.W / 2, 476);
      }; };
      F("Дерево Фенвика: ячейка <b>t[i]</b> отвечает за отрезок длины lowbit(i) = i & −i, заканчивающийся в i. Чем больше степень двойки в i, тем выше «этаж».", draw({}));
      let i = r, acc = 0; const m = {};
      while (i > 0) { m[i] = "black"; acc += t[i]; F(`sum(${r}): берём t[${i}] = ${t[i]} (отрезок (${i - lb(i)}, ${i}]), итого ${acc}. Переход i −= i & −i → ${i - lb(i)}.`, draw({ ...m })); m[i] = "hatch"; i -= lb(i); }
      F(`Префиксная сумма a[1..${r}] = <b>${acc}</b> за O(log n): не больше одного отрезка на каждый бит.`, draw(m));
      const mu = {};
      for (let j = up; j <= n; j += lb(j)) { t[j] += dl; mu[j] = "black"; F(`add(${up}, ${dl}): t[${j}] += ${dl}. Отрезки, содержащие позицию ${up}, — переход i += i & −i → ${j + lb(j)}.`, draw({ ...mu })); mu[j] = "hatch"; }
      a[up] += dl;
      F("Обновление тоже O(log n). lower_bound(s) спускается по степеням двойки от старшей к младшей — тоже O(log n), если все числа ≥ 0.", draw(mu));
    },
  });

  def("2d-fenwick-tree", {
    kind: "сетка", input: "7 7 | 3 2", hint: "запрос префикса (x, y) | точка обновления (x, y), 1..8",
    run(inp, F) {
      const [q0, u0] = inp.split("|"); let [qx, qy] = nums(q0, [7, 7]); let [ux, uy] = nums(u0, [3, 2]); ux = Math.min(8, Math.max(1, ux)); uy = Math.min(8, Math.max(1, uy)); qx = Math.min(8, Math.max(1, qx)); qy = Math.min(8, Math.max(1, qy));
      const blocks = (v) => { const r = []; while (v > 0) { r.push([v - (v & -v), v]); v -= v & -v; } return r; };
      const bx = blocks(qx), by = blocks(qy);
      const draw = (rects, cur, note) => (g) => {
        I.title(g, `sum(${qx}, ${qy}) = сумма прямоугольника [1..${qx}] × [1..${qy}]`);
        const cells = range(8).map(() => range(8).map(() => ""));
        const marks = {};
        for (const [[xa, xb], [ya, yb], f] of rects) for (let x = xa; x < xb; x++) for (let y = ya; y < yb; y++) marks[`${y},${x}`] = f;
        I.table(g, cells, { x: 230, y: 70, cw: 42, ch: 42, marks, colHead: range(8).map((i) => "x" + (i + 1)), rowHead: range(8).map((i) => "y" + (i + 1)) });
        I.rect(g, 230, 70, qx * 42, qy * 42, { fill: "none", sw: 3.5 });
        if (note) I.caption(g, note, I.W / 2, 450);
      };
      F(`Разбиваем x = ${qx} на блоки по младшим битам: ${bx.map(([a, b]) => `(${a},${b}]`).join(", ")}; y = ${qy}: ${by.map(([a, b]) => `(${a},${b}]`).join(", ")}.`, draw([]));
      const done = [];
      for (const X of bx) for (const Y of by) {
        F(`Ячейка t[${X[1]}][${Y[1]}] хранит прямоугольник x∈(${X[0]},${X[1]}], y∈(${Y[0]},${Y[1]}]. Добавляем её к ответу.`, draw([...done, [X, Y, "black"]]));
        done.push([X, Y, "hatch"]);
      }
      F(`Всего ${bx.length} × ${by.length} = ${bx.length * by.length} ячеек покрыли прямоугольник без пересечений: O(log n · log m) на запрос.`, draw(done));
      const up = (v) => { const r = []; while (v <= 8) { r.push([v - (v & -v), v]); v += v & -v; } return r; };
      const ux_ = up(ux), uy_ = up(uy), du = [];
      const draw2 = (rects) => (g) => { I.title(g, `add(${ux}, ${uy}): меняем все ячейки, чьи прямоугольники содержат точку`); const marks = {}; for (const [[xa, xb], [ya, yb], f] of rects) for (let x = xa; x < xb; x++) for (let y = ya; y < yb; y++) marks[`${y},${x}`] = f; marks[`${uy - 1},${ux - 1}`] = "black"; I.table(g, range(8).map(() => range(8).map(() => "")), { x: 230, y: 70, cw: 42, ch: 42, marks, colHead: range(8).map((i) => "x" + (i + 1)), rowHead: range(8).map((i) => "y" + (i + 1)) }); };
      F(`Обновление точки (${ux}, ${uy}): по x идём i += lowbit(i): ${ux_.map((b) => b[1]).join(" → ")}; по y так же: ${uy_.map((b) => b[1]).join(" → ")}.`, draw2([]), "Ячейка t[X][Y] содержит точку ⇔ X получается из x прибавлением младших битов и Y — из y. Два вложенных цикла, по одному на координату.");
      for (const X of ux_) for (const Y of uy_) { du.push([X, Y, "hatch"]); F(`t[${X[1]}][${Y[1]}] += дельта (прямоугольник x∈(${X[0]},${X[1]}], y∈(${Y[0]},${Y[1]}]).`, draw2(du.slice())); }
      F(`Обновлено ${ux_.length}·${uy_.length} ячеек — тоже O(log n · log m).`, draw2(du));
    },
  });

  // ---------- segment trees
  function stDraw(g, tree, o = {}) {
    I.tree(g, tree, { x: 20, y: o.y || 50, w: I.W - 40, h: o.h || 300, r: 19, size: 12 });
  }

  def("segment-tree", {
    kind: "дерево", input: "5 3 8 6 1 4 7 2 | 2 6 | 4 =10", hint: "массив (8 чисел) | запрос суммы [l, r] | позиция =значение",
    run(inp, F) {
      const [a0, q0, u0] = inp.split("|"); let a = nums(a0).slice(0, 8); while (a.length < 8) a.push(0);
      let [l, r] = nums(q0, [2, 6]); l = Math.max(0, l); r = Math.min(7, r);
      const [p, val] = nums((u0 || "0 =0").replace("=", " "), [0, 0]);
      const n = 8, t = Array(2 * n).fill(0);
      for (let i = 0; i < n; i++) t[n + i] = a[i];
      for (let i = n - 1; i >= 1; i--) t[i] = t[2 * i] + t[2 * i + 1];
      const mk = (marks) => { const tt = t.slice(); const b = (v) => ({ label: tt[v], top: "t" + v, fill: marks[v], ch: v < n ? [b(2 * v), b(2 * v + 1)] : [], sub: v >= n ? "a" + (v - n) : undefined }); return b(1); };
      const draw = (marks, note) => { const tr = mk(marks); return (g) => { I.title(g, "Итеративное дерево отрезков: t[v] = t[2v] + t[2v+1], листья t[n+i] = a[i]"); stDraw(g, tr, { y: 70 }); if (note) I.caption(g, note); }; };
      const leaves = {}; for (let i = 0; i < n; i++) leaves[n + i] = "dots";
      F("Листья — элементы массива (индексы n…2n−1). Каждая внутренняя вершина v хранит сумму двух детей.", draw(leaves));
      const bm = { ...leaves };
      for (let v = n - 1; v >= 1; v--) { bm[v] = "hatch"; F(`Строим снизу вверх: t${v} = t${2 * v} + t${2 * v + 1} = ${t[2 * v]} + ${t[2 * v + 1]} = ${t[v]}.`, draw({ ...bm, [v]: "black" }), v === n - 1 ? "В итеративной версии вершина v имеет детей 2v и 2v+1, корень — 1. Массив длины 2n, никаких указателей." : undefined); }
      const query = (l, r) => {
      let L = l + n, R = r + n + 1, res = 0; const m = {};
      F(`Запрос суммы на [${l}, ${r}]: ставим l = ${L}, r = ${R} (полуинтервал [l, r) в листьях) и поднимаемся.`, draw({ [L]: "dots", [R - 1]: "dots" }));
      while (L < R) {
        const took = [];
        if (L & 1) { res += t[L]; m[L] = "hatch"; took.push(L); L++; }
        if (R & 1) { --R; res += t[R]; m[R] = "hatch"; took.push(R); }
        F(took.length ? `Нечётная граница — вершина ${took.map((v) => "t" + v + " = " + t[v]).join(" и ")} целиком внутри отрезка: добавляем. Сумма = ${res}. Поднимаемся: l /= 2, r /= 2.` : `Границы чётные — ничего не берём, поднимаемся на уровень выше.`, draw({ ...m }));
        L >>= 1; R >>= 1;
      }
      F(`Ответ: <b>${res}</b>. Заштрихованные вершины покрывают [${l}, ${r}] без пересечений — их O(log n).`, draw(m));
      };
      query(l, r);
      const pv = Math.max(0, Math.min(7, p)); let v = pv + n; t[v] = val; const mu = { [v]: "black" };
      F(`Присваивание a[${pv}] = ${val}: меняем лист t${v}.`, draw({ ...mu }));
      for (v >>= 1; v >= 1; v >>= 1) { t[v] = t[2 * v] + t[2 * v + 1]; mu[v] = "black"; F(`Пересчитываем предка t${v} = t${2 * v} + t${2 * v + 1} = ${t[v]}.`, draw({ ...mu })); }
      F("Обновление затронуло только путь лист → корень: O(log n).", draw(mu));
      query(l, r);
    },
  });

  def("segment-tree-with-lazy-propagation", {
    kind: "дерево", input: "1 2 3 4 5 6 7 8 | add 2 6 +3 | sum 4 7 | add 0 3 +2 | sum 1 5", hint: "массив (8) | операции: add l r +x или sum l r",
    run(inp, F) {
      const parts = inp.split("|"); let a = nums(parts[0]).slice(0, 8); while (a.length < 8) a.push(0);
      const ops = parts.slice(1).map((s) => ({ t: /add/.test(s) ? "add" : "sum", v: nums(s.replace(/[a-z+]/g, " ")) })).filter((o) => o.v.length >= 2).slice(0, 5);
      if (!ops.length) ops.push({ t: "add", v: [2, 6, 3] }, { t: "sum", v: [4, 7] });
      const N = 8, sm = Array(16).fill(0), lz = Array(16).fill(0);
      const build = (v, l, r) => { if (l === r) { sm[v] = a[l]; return; } const m = (l + r) >> 1; build(2 * v, l, m); build(2 * v + 1, m + 1, r); sm[v] = sm[2 * v] + sm[2 * v + 1]; };
      build(1, 0, N - 1);
      const mk = (marks) => { const S = sm.slice(), Z = lz.slice(); const b = (v, l, r) => ({ label: S[v], top: Z[v] ? "lazy +" + Z[v] : "", sub: l === r ? "a" + l : `[${l},${r}]`, fill: marks[v], ch: l < r ? [b(2 * v, l, (l + r) >> 1), b(2 * v + 1, ((l + r) >> 1) + 1, r)] : [] }); return b(1, 0, N - 1); };
      const draw = (marks) => { const tr = mk(marks); return (g) => { I.title(g, "Сумма в вершине; «lazy +x» — отложенное прибавление для всего поддерева"); stDraw(g, tr, { y: 80, h: 290 }); }; };
      F("Дерево сумм над массивом: вершина [l, r] хранит сумму своего отрезка. Пока отложенных операций нет.", draw({}),
        "Прибавить x на отрезке «честно» — значит обновить все листья, O(n). Ленивая идея: если отрезок вершины целиком внутри запроса, обновляем только её сумму (сумма += x·длина) и оставляем записку «детям потом прибавить x».");
      const apply = (v, l, r, x) => { sm[v] += x * (r - l + 1); lz[v] += x; };
      let firstPush = true;
      const push = (v, l, r) => { if (lz[v]) { const md = (l + r) >> 1; apply(2 * v, l, md, lz[v]); apply(2 * v + 1, md + 1, r, lz[v]); F(`push: спускаем отложенное +${lz[v]} из вершины [${l},${r}] в детей.`, draw({ [v]: "dots", [2 * v]: "hatch", [2 * v + 1]: "hatch" }), firstPush ? "Перед тем как идти в детей, записку надо передать им — иначе дети хранят устаревшие суммы. После push у вершины метка обнуляется." : undefined); firstPush = false; lz[v] = 0; } };
      for (const op of ops) {
        if (op.t === "add") {
          const [al, ar, ax] = [op.v[0], op.v[1], op.v[2] ?? 1]; const m = {};
          const upd = (v, l, r) => {
            if (r < al || ar < l) return;
            if (al <= l && r <= ar) { apply(v, l, r, ax); m[v] = "black"; F(`[${l},${r}] целиком внутри [${al},${ar}]: сумма += ${ax}·${r - l + 1}, метка <b>lazy +${ax}</b>, детей не трогаем.`, draw({ ...m })); m[v] = "hatch"; return; }
            push(v, l, r); const md = (l + r) >> 1; upd(2 * v, l, md); upd(2 * v + 1, md + 1, r); sm[v] = sm[2 * v] + sm[2 * v + 1];
            m[v] = "dots"; F(`Пересчёт [${l},${r}] = ${sm[v]} из детей.`, draw({ ...m }));
          };
          F(`Операция <b>add(${al}, ${ar}, +${ax})</b>: спускаемся, пока отрезок вершины не окажется целиком внутри.`, draw({}));
          upd(1, 0, N - 1);
        } else {
          const [ql, qr] = op.v; let res = 0; const q = {};
          const qry = (v, l, r) => {
            if (r < ql || qr < l) return;
            if (ql <= l && r <= qr) { res += sm[v]; q[v] = "hatch"; F(`[${l},${r}] внутри запроса: берём ${sm[v]}, сумма = ${res}.`, draw({ ...q })); return; }
            push(v, l, r); const md = (l + r) >> 1; qry(2 * v, l, md); qry(2 * v + 1, md + 1, r);
          };
          F(`Запрос <b>sum(${ql}, ${qr})</b>. По пути вниз проталкиваем метки, чтобы дети были актуальны.`, draw({}));
          qry(1, 0, N - 1);
          F(`sum(${ql}, ${qr}) = <b>${res}</b>.`, draw(q));
        }
      }
      F("И обновление, и запрос — O(log n): каждая вершина посещается, только если её отрезок пересекает границу запроса.", draw({}));
    },
  });

  def("merge-sort-tree", {
    kind: "дерево", input: "5 1 4 8 2 7 3 6 | 1 6 4 | 0 7 5 | 2 5 6", hint: "массив (8) | запросы l r x: сколько чисел ≤ x на [l, r]",
    run(inp, F) {
      const [a0, ...qq] = inp.split("|"); let a = nums(a0).slice(0, 8); while (a.length < 8) a.push(0);
      const QS = qq.map((q) => nums(q)).filter((q) => q.length === 3).slice(0, 3); if (!QS.length) QS.push([1, 6, 4]);
      const tr = segTree(0, 7, (L, R) => a.slice(L, R + 1).sort((p, q) => p - q).join(" "));
      const draw = (fn, note) => { const t = copy(tr); walk(t, (n) => fn && fn(n)); return (g) => { I.title(g, "Каждая вершина хранит отсортированный список своего отрезка"); I.tree(g, t, { x: 10, y: 60, w: I.W - 20, h: 300, r: 17, boxes: true, bw: 0, size: 12 }); note && I.caption(g, note); }; };
      // boxes width: compute based on level
      const drawB = (fn, note) => { const t = copy(tr); walk(t, (n) => fn && fn(n)); return (g) => {
        I.title(g, "Каждая вершина хранит отсортированный список своего отрезка");
        const lvl = (n) => Math.log2(8 / (n.r - n.l + 1));
        const place = (n, x0, w) => { n._x = x0 + w / 2; n._y = 70 + lvl(n) * 95; if (n.ch.length) { place(n.ch[0], x0, w / 2); place(n.ch[1], x0 + w / 2, w / 2); } };
        place(t, 20, I.W - 40);
        walk(t, (n) => n.ch.forEach((c) => I.line(g, n._x, n._y + 16, c._x, c._y - 16)));
        walk(t, (n) => { const w = (I.W - 40) / Math.pow(2, lvl(n)) - 8; I.box(g, n._x - w / 2, n._y - 16, w, 32, n.label, { fill: n.fill || "white", size: 13, bold: !!n.fill }); if (n.note) I.text(g, n._x, n._y + 28, n.note, { size: 12, bold: true }); });
        note && I.caption(g, note);
      }; };
      F("Листья — отдельные элементы. Строим как сортировку слиянием снизу вверх.", drawB((n) => { if (n.l !== n.r) n.label = ""; }), "Список вершины — слияние (merge) отсортированных списков детей за линейное время. На каждом уровне в сумме n чисел, уровней log n — память и время построения O(n log n).");
      const built = new Set();
      [[0, 1], [2, 3], [4, 5], [6, 7], [0, 3], [4, 7], [0, 7]].forEach(([L0, R0]) => { built.add(L0 + "," + R0); F(`Сливаем детей вершины [${L0}, ${R0}]: ${a.slice(L0, R0 + 1).sort((p, q) => p - q).join(" ")}.`, drawB((n) => { if (n.l !== n.r && !built.has(n.l + "," + n.r)) n.label = ""; if (n.l === L0 && n.r === R0) n.fill = "black"; })); });
      for (const [l, r, x] of QS) {
      let res = 0;
      walk(tr, (n) => { if (l <= n.l && n.r <= r && !(n.l > 0 && false)) {} });
      const cover = []; (function go(n) { if (n.r < l || r < n.l) return; if (l <= n.l && n.r <= r) { cover.push(n); return; } n.ch.forEach(go); })(tr);
      F(`Запрос: сколько чисел ≤ ${x} на [${l}, ${r}]. Разбиваем отрезок на O(log n) вершин дерева.`, drawB((n) => { if (cover.some((c) => c.l === n.l && c.r === n.r)) n.fill = "dots"; }));
      const done = [];
      for (const c of cover) {
        const k = a.slice(c.l, c.r + 1).filter((v) => v <= x).length; res += k; done.push([c.l, c.r, k]);
        F(`В вершине [${c.l}, ${c.r}] бинпоиском (upper_bound) находим ${k} чисел ≤ ${x}. Итого ${res}.`, drawB((n) => { const d = done.find((q) => q[0] === n.l && q[1] === n.r); if (d) { n.fill = "hatch"; n.note = "≤" + x + ": " + d[2]; } if (n.l === c.l && n.r === c.r) n.fill = "black"; }));
      }
      F(`Ответ: <b>${res}</b>. Время O(log² n) на запрос.`, drawB((n) => { const d = done.find((q) => q[0] === n.l && q[1] === n.r); if (d) { n.fill = "hatch"; n.note = "≤" + x + ": " + d[2]; } }));
      }
    },
  });

  def("persistent-segment-tree", {
    kind: "версии", input: "3 1 4 1 5 2 6 0 | 2 5 2 | 1 8 4 | 3 7 1", hint: "массив значений 0..7 | l r k: k-е по величине (с 1) на [l, r] (индексы с 1)",
    run(inp, F) {
      const [a0, ...qq] = inp.split("|"); const a = nums(a0).map((v) => Math.max(0, Math.min(7, v))).slice(0, 8);
      const QS = qq.map((q) => nums(q)).filter((q) => q.length === 3).slice(0, 3); if (!QS.length) QS.push([2, 5, 2]);
      // versions: count tree over values 0..7
      const nodes = [{ l: 0, r: 7, c: 0, L: -1, R: -1, ver: 0 }];
      const mkEmpty = (l, r) => { const id = nodes.length; nodes.push({ l, r, c: 0, L: -1, R: -1, ver: 0 }); if (l < r) { const m = (l + r) >> 1; nodes[id].L = mkEmpty(l, m); nodes[id].R = mkEmpty(m + 1, r); } return id; };
      nodes.length = 0; const roots = [mkEmpty(0, 7)];
      const ins = (v, x, ver) => { const o = nodes[v]; const id = nodes.length; nodes.push({ ...o, c: o.c + 1, ver }); if (o.l < o.r) { const m = (o.l + o.r) >> 1; if (x <= m) nodes[id].L = ins(o.L, x, ver); else nodes[id].R = ins(o.R, x, ver); } return id; };
      const toTree = (id, ver, marks) => { const o = nodes[id]; return { label: o.c, sub: o.l === o.r ? "v=" + o.l : "", fill: marks?.[id] || (o.ver === ver && ver > 0 ? "black" : undefined), edgeDash: o.ver !== ver, ch: o.l < o.r ? [toTree(o.L, ver, marks), toTree(o.R, ver, marks)] : [] }; };
      const draw = (ver, marks, note) => { const t = toTree(roots[ver], ver, marks); return (g) => { I.title(g, `Версия ${ver}: дерево количеств по значениям после первых ${ver} элементов`); I.array(g, a, { x: 560, y: 44, cw: 30, ch: 28, base: 1, marks: Object.fromEntries(range(ver).map((i) => [i, "dots"])), idx: true }); I.tree(g, t, { x: 20, y: 110, w: I.W - 40, h: 280, r: 17 }); I.legend(g, [["black", "новые вершины этой версии"], ["white", "общие с прошлой версией (пунктирные рёбра)"]]); note && I.caption(g, note, I.W / 2, 440); }; };
      F("Версия 0 — пустое дерево: в каждой вершине количество чисел из её диапазона значений.", draw(0));
      a.forEach((x, i) => { roots.push(ins(roots[i], x, i + 1)); F(`Добавляем a${i + 1} = ${x}: копируем только путь корень → лист «${x}» (${4} новых вершин), остальные поддеревья <b>общие</b> с версией ${i}.`, draw(i + 1)); });
      for (let [ql, qr, k] of QS) {
      ql = Math.max(1, Math.min(ql, a.length)); qr = Math.max(ql, Math.min(qr, a.length)); k = Math.max(1, Math.min(k, qr - ql + 1));
      let u = roots[qr], v = roots[ql - 1], kk = k; const path = {};
      const sorted = a.slice(ql - 1, qr).sort((x, y) => x - y);
      while (nodes[u].l < nodes[u].r) {
        const cl = nodes[nodes[u].L].c - nodes[nodes[v].L].c; path[u] = "hatch";
        F(`k-е на [${ql}, ${qr}]: в левой половине значений [${nodes[nodes[u].L].l}, ${nodes[nodes[u].L].r}] лежит ${cl} чисел (разность версий ${qr} и ${ql - 1}). k = ${kk} ${kk <= cl ? "≤" : ">"} ${cl} → идём ${kk <= cl ? "влево" : "вправо, k −= " + cl}.`, draw(qr, { ...path }));
        if (kk <= cl) { u = nodes[u].L; v = nodes[v].L; } else { kk -= cl; u = nodes[u].R; v = nodes[v].R; }
      }
      path[u] = "black";
      F(`Пришли в лист: <b>${k}-е по величине = ${nodes[u].l}</b> (проверка: отсортировано ${sorted.join(" ")}). O(log C) на запрос.`, draw(qr, path));
      }
    },
  });

  def("dynamic-segment-tree", {
    kind: "дерево", input: "37 5 50 6 12 63 0 33 20 47 25 | 10 40", hint: "позиции 0..63, в которые добавляем +1 | запрос количества на [l, r]",
    run(inp, F) {
      const [p0, q0] = inp.split("|"); const ps = nums(p0).map((x) => Math.max(0, Math.min(63, x))).slice(0, 12); const [qa, qb] = nums(q0, [10, 40]);
      const root = { l: 0, r: 63, c: 0, ch: [null, null] };
      const draw = (hl, note) => { const conv = (n) => ({ label: n.c, sub: n.l === n.r ? "p" + n.l : `${n.l}-${n.r}`, fill: hl.has(n) ? "black" : undefined, ch: n.ch.filter(Boolean).map(conv) }); const t = conv(root); return (g) => { I.title(g, "Создаются только вершины на путях к затронутым позициям (диапазон 0..63)"); I.tree(g, t, { x: 10, y: 60, w: I.W - 20, h: 340, r: 15, size: 11 }); note && I.caption(g, note); }; };
      F("Вначале есть только корень [0, 63] — память не тратится на весь диапазон (он может быть 10⁹).", draw(new Set()));
      let total = 1;
      for (const p of ps) {
        const hl = new Set(); let n = root; n.c++; hl.add(n);
        while (n.l < n.r) { const m = (n.l + n.r) >> 1, s = p <= m ? 0 : 1; if (!n.ch[s]) { n.ch[s] = s ? { l: m + 1, r: n.r, c: 0, ch: [null, null] } : { l: n.l, r: m, c: 0, ch: [null, null] }; total++; } n = n.ch[s]; n.c++; hl.add(n); }
        F(`add(${p}): идём от корня, создавая отсутствующих детей. Всего вершин: ${total}.`, draw(hl));
      }
      F(`Итого ${total} вершин вместо 127: O(q log C) памяти.`, draw(new Set()));
      let cnt = 0; const seen = new Set();
      F(`Запрос: сколько отмеченных позиций на [${qa}, ${qb}]? Обычный спуск, но отсутствующий ребёнок означает 0.`, draw(new Set()));
      (function go(n) { if (!n || n.r < qa || qb < n.l) return; seen.add(n); if (qa <= n.l && n.r <= qb) { cnt += n.c; F(`[${n.l}, ${n.r}] целиком внутри: +${n.c}, итого ${cnt}.`, draw(new Set(seen))); return; } if (!n.ch[0] || !n.ch[1]) F(`[${n.l}, ${n.r}]: ${!n.ch[0] && !n.ch[1] ? "детей нет" : "одного ребёнка нет"} — там ни одной отметки, пропускаем.`, draw(new Set(seen))); go(n.ch[0]); go(n.ch[1]); })(root);
      F(`Ответ: <b>${cnt}</b> (проверка: ${ps.filter((p) => p >= qa && p <= qb).length}).`, draw(seen));
    },
  });

  def("2d-range-queries", {
    kind: "плоскость", input: "2 3, 5 7, 7 2, 8 8, 4 5, 6 4, 1 8, 9 5, 3 6 | 3 3 8 7", hint: "точки x y | прямоугольник x1 y1 x2 y2",
    run(inp, F) {
      const [p0, q0] = inp.split("|"); const ps = p0.split(",").map((s) => nums(s)).filter((p) => p.length === 2);
      const [x1, y1, x2, y2] = nums(q0, [3, 3, 8, 7]);
      const cnt = (X, Y) => ps.filter(([x, y]) => x <= X && y <= Y).length;
      const draw = (rects, note) => (g) => {
        const A = I.axes(g, { xr: [0, 10], yr: [0, 10], x: 200, y: 40, w: 400, h: 380, step: 1 });
        for (const [X, Y, f, lab] of rects) { I.poly(g, A, [[0, 0], [X, 0], [X, Y], [0, Y]], { fill: f, sw: 1.5, opacity: 0.9 }); if (lab) I.text(g, A.X(X) - 6, A.Y(Y) + 12, lab, { size: 13, bold: true, anchor: "end", halo: true }); }
        I.poly(g, A, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], { sw: 3.5 });
        ps.forEach(([x, y]) => I.pt(g, A, x, y, { fill: x >= x1 && x <= x2 && y >= y1 && y <= y2 ? "black" : "white", r: 6 }));
        note && I.caption(g, note, I.W / 2, 470);
      };
      F("Точки и прямоугольник-запрос. Оффлайн: сводим к префиксным запросам «сколько точек с x ≤ X и y ≤ Y».", draw([]));
      const terms = [[x2, y2, "+", "hatch"], [x1 - 1, y2, "−", "dots"], [x2, y1 - 1, "−", "dots"], [x1 - 1, y1 - 1, "+", "cross"]];
      const shown = [];
      for (const [X, Y, s, f] of terms) { shown.push([X, Y, f, s + "P(" + X + "," + Y + ")"]); F(`${s} P(${X}, ${Y}) = ${cnt(X, Y)} точек в прямоугольнике [0..${X}] × [0..${Y}].`, draw(shown.slice())); }
      const ans = cnt(x2, y2) - cnt(x1 - 1, y2) - cnt(x2, y1 - 1) + cnt(x1 - 1, y1 - 1);
      F(`Включения-исключения: <b>${ans}</b> точек внутри.`, draw([]), "Остаётся быстро отвечать на запросы P(X, Y) — «сколько точек левее X и ниже Y». Оффлайн это делает сканирующая прямая: идём по x слева направо, добавляем точки в дерево Фенвика по y и отвечаем на запросы, когда прямая доходит до их X.");
      const evs = [...ps.map(([x, y]) => ({ x, y, pt: 1 })), ...terms.map(([X, Y, sg]) => ({ x: X, y: Y, sg }))].sort((p, q) => p.x - q.x || (q.pt || 0) - (p.pt || 0));
      const cntY = Array(11).fill(0), answered = [];
      const sw = (X, hl) => { const cy = cntY.slice(), an = answered.slice(); return (g) => {
        const A = I.axes(g, { xr: [0, 10], yr: [0, 10], x: 120, y: 30, w: 330, h: 330, step: 1 });
        I.seg(g, A, X, 0, X, 10, { sw: 2.5, dash: "6 4" });
        ps.forEach(([x, y]) => I.pt(g, A, x, y, { fill: x <= X ? "black" : "white", r: 6 }));
        if (hl) I.poly(g, A, [[0, 0], [hl.x, 0], [hl.x, hl.y], [0, hl.y]], { fill: "hatch", sw: 1.5, opacity: 0.6 });
        I.table(g, [range(11), cy], { x: 480, y: 60, cw: 28, ch: 30, rowHead: ["y", "cnt"], size: 11, marks: hl && hl.pt ? { ["1," + hl.y]: "black" } : {} });
        V.lines(g, 480, 170, an, { size: 13 });
      }; };
      for (const e of evs) {
        if (e.pt) { cntY[e.y]++; F(`Прямая x = ${e.x}: добавляем точку (${e.x}, ${e.y}) — cnt[${e.y}]++ в Фенвике по y.`, sw(e.x, e)); }
        else { const v = cntY.slice(0, Math.max(0, e.y) + 1).reduce((a, b) => a + b, 0); answered.push(`${e.sg}P(${e.x},${e.y}) = ${v}`); F(`Запрос P(${e.x}, ${e.y}): все точки с x ≤ ${e.x} уже добавлены, префиксная сумма cnt[0..${e.y}] = ${v}.`, sw(e.x, e)); }
      }
      F(`Итог: ${answered.join(", ")} → <b>${ans}</b>. O((n + q) log n).`, sw(10));
    },
  });

  def("segment-tree-beats", {
    kind: "столбики", input: "7 2 9 4 8 3 6 5 | 6 4", hint: "массив (8) | значения x для операций a[i] = min(a[i], x) на всём массиве",
    run(inp, F) {
      const [a0, q0] = inp.split("|"); let a = nums(a0).slice(0, 8); while (a.length < 8) a.push(1); const xs = nums(q0, [6, 4]).slice(0, 3);
      const info = (l, r) => { const s = a.slice(l, r + 1), mx = Math.max(...s), se = Math.max(-Infinity, ...s.filter((v) => v < mx)), c = s.filter((v) => v === mx).length; return { mx, se, c }; };
      let x = xs[0];
      const draw = (marks) => { const aa = a.slice(), X = x; const t = segTree(0, 7, (l, r) => info(l, r).mx); walk(t, (n) => { const q = info(n.l, n.r); n.sub = n.l === n.r ? "" : "2-й " + (q.se === -Infinity ? "–" : q.se); n.fill = marks[n.l + "," + n.r]; }); return (g) => {
        I.title(g, "В вершине: максимум (в круге) и второй максимум (подпись)");
        I.tree(g, t, { x: 20, y: 60, w: I.W - 40, h: 170, r: 16, size: 12 });
        const B = I.bars(g, aa, { x: 40, y: 290, w: I.W - 80, h: 150, idx: false });
        const yx = B.base - X * B.scale; I.line(g, 30, yx, I.W - 30, yx, { dash: true, sw: 2 }); I.text(g, I.W - 34, yx - 10, "x = " + X, { anchor: "end", size: 13, bold: true, halo: true });
      }; };
      F("Нужна операция «a[i] = min(a[i], x) на отрезке» вместе с суммой. Обычная ленивая метка не работает: новое значение зависит от старого по-разному в разных листьях.", draw({}),
        "Segment tree beats хранит в вершине максимум, второй максимум (строго меньше) и число максимумов. Если x лежит между вторым максимумом и максимумом, то меняются только максимумы, и все на одно и то же значение — это можно сделать лениво.");
      for (const X of xs) {
        x = X; const marks = {};
        F(`Операция chmin(x = ${x}) на всём массиве. Пунктир — уровень x.`, draw({}));
        (function go(l, r) {
          const q = info(l, r);
          if (q.mx <= x) { marks[l + "," + r] = "dots"; F(`[${l},${r}]: max = ${q.mx} ≤ x — ничего не меняется, <b>выходим</b>.`, draw({ ...marks })); return; }
          if (q.se < x) { for (let i = l; i <= r; i++) if (a[i] === q.mx) a[i] = x; marks[l + "," + r] = "black"; F(`[${l},${r}]: второй максимум ${q.se === -Infinity ? "–" : q.se} < x < max ${q.mx} — меняются только ${q.c} максимум(а): сумма −= ${q.c}·(${q.mx}−${x}), ставим метку и <b>выходим</b>.`, draw({ ...marks })); return; }
          marks[l + "," + r] = "hatch"; F(`[${l},${r}]: второй максимум ${q.se} ≥ x — разных затронутых значений несколько, спускаемся в детей.`, draw({ ...marks }));
          const m = (l + r) >> 1; go(l, m); go(m + 1, r);
        })(0, 7);
        F(`После chmin(${x}) все значения ≤ ${x}.`, draw(marks));
      }
      F("Амортизированно O((n + q) log n) для chmin + sum (и O(log²) с add): каждый «лишний» спуск уменьшает число различных значений в вершине.", draw({}),
        "Потенциал — суммарное число различных значений по всем вершинам дерева. Спуск в детей происходит только когда x ≤ второго максимума, и тогда максимум и второй максимум сливаются — потенциал уменьшается.");
    },
  });

  def("sqrt-decomposition-and-mo-s-algorithm", {
    kind: "блоки + Мо", input: "4 7 1 8 2 9 3 6 5 2 7 1 4 8 3 6 | 2 13", hint: "массив (до 16) | запрос суммы l r",
    run(inp, F) {
      const [a0, q0] = inp.split("|"); const a = nums(a0).slice(0, 16), n = a.length, B = Math.max(2, Math.round(Math.sqrt(n)));
      let [l, r] = nums(q0, [2, 13]); l = Math.max(0, l); r = Math.min(n - 1, r);
      const blocks = range(Math.ceil(n / B)).map((b) => sum(a, b * B, Math.min(n - 1, b * B + B - 1)));
      const draw = (marks, bm, note) => (g) => {
        I.title(g, `Блоки по √n ≈ ${B}: над каждым блоком хранится его сумма`);
        const A = I.array(g, a, { y: 250, marks });
        blocks.forEach((s, b) => { const xa = A.left(b * B), xb = A.left(Math.min(n, b * B + B)); I.box(g, xa + 2, 150, xb - xa - 4, 40, "Σ=" + s, { fill: bm[b] || "white", size: 13, bold: !!bm[b] }); I.line(g, (xa + xb) / 2, 190, (xa + xb) / 2, 210, { sw: 1 }); });
        note && I.caption(g, note, I.W / 2, 400);
      };
      F(`Массив делим на блоки длины ${B}. Запрос [${l}, ${r}] = хвост слева + целые блоки + хвост справа.`, draw({}, {}));
      const m = {}, bm = {}; let s = 0, i = l;
      while (i <= r) { if (i % B === 0 && i + B - 1 <= r) { bm[i / B] = "hatch"; s += blocks[i / B]; F(`Блок ${i / B} целиком внутри: берём готовую сумму ${blocks[i / B]}. Итого ${s}.`, draw({ ...m }, { ...bm })); i += B; } else { m[i] = "dots"; s += a[i]; F(`Позиция ${i} в неполном блоке: прибавляем a[${i}] = ${a[i]}. Итого ${s}.`, draw({ ...m }, { ...bm })); i++; } }
      F(`Точками — отдельные элементы хвостов, штриховкой — целые блоки. Сумма = <b>${s}</b>, O(√n) на запрос.`, draw(m, bm));
      // Mo's ordering
      const rnd = I.rng(7), Q = range(14).map(() => { const x = Math.floor(rnd() * n), y = Math.floor(rnd() * n); return [Math.min(x, y), Math.max(x, y)]; });
      const ord = Q.map((q, i) => i).sort((p, q) => { const bp = Math.floor(Q[p][0] / B), bq = Math.floor(Q[q][0] / B); return bp !== bq ? bp - bq : bp & 1 ? Q[q][1] - Q[p][1] : Q[p][1] - Q[q][1]; });
      const plot = (k, note) => (g) => {
        const A = I.axes(g, { xr: [0, n], yr: [0, n], x: 220, y: 40, w: 380, h: 380, xl: "l", yl: "r", step: B });
        for (let b = 0; b * B <= n; b++) I.seg(g, A, b * B, 0, b * B, n, { dash: "2 4", sw: 1 });
        const pts = ord.slice(0, k + 1).map((i) => Q[i]);
        I.poly(g, A, pts.map(([x, y]) => [x + 0.5, y + 0.5]), { open: true, sw: 2 });
        Q.forEach(([x, y], i) => I.pt(g, A, x + 0.5, y + 0.5, { fill: ord.indexOf(i) <= k ? "black" : "white", r: 6, label: ord.indexOf(i) <= k ? String(ord.indexOf(i) + 1) : undefined }));
        note && I.caption(g, note, I.W / 2, 470);
      };
      F("<b>Алгоритм Мо</b> (оффлайн): запросы — точки (l, r). Сортируем по блоку l, внутри блока — по r (чередуя направление).", plot(-1));
      ord.forEach((_, k) => F(`Обрабатываем запрос №${k + 1}: двигаем указатели l и r от предыдущего запроса, добавляя/удаляя элементы по одному.`, plot(k)));
      F("Внутри блока r двигается монотонно (O(n) на блок), l — не больше чем на √n за запрос: итого O((n + q)·√n).", plot(ord.length - 1));
    },
  });

  def("treap", {
    kind: "декартово дерево", input: "a b c d e f g h i j k l | 2 5 | 0 6 | 3 9", hint: "элементы | отрезки [l, r] (с 0) для разворота",
    run(inp, F) {
      const [a0, ...qq] = inp.split("|"); const vals = a0.trim().split(/\s+/).slice(0, 12); const RV = qq.map((q) => nums(q)).filter((q) => q.length === 2).slice(0, 3); if (!RV.length) RV.push([2, 5]);
      const rnd = I.rng(11); let id = 0;
      const mk = (v) => ({ v, p: Math.floor(rnd() * 90) + 10, sz: 1, rev: false, l: null, r: null, id: id++ });
      const sz = (t) => (t ? t.sz : 0), upd = (t) => { if (t) t.sz = 1 + sz(t.l) + sz(t.r); };
      const push = (t) => { if (t && t.rev) { [t.l, t.r] = [t.r, t.l]; if (t.l) t.l.rev = !t.l.rev; if (t.r) t.r.rev = !t.r.rev; t.rev = false; } };
      const merge = (a, b) => { push(a); push(b); if (!a || !b) return a || b; if (a.p > b.p) { a.r = merge(a.r, b); upd(a); return a; } b.l = merge(a, b.l); upd(b); return b; };
      const split = (t, k) => { if (!t) return [null, null]; push(t); if (sz(t.l) < k) { const [x, y] = split(t.r, k - sz(t.l) - 1); t.r = x; upd(t); return [t, y]; } const [x, y] = split(t.l, k); t.l = y; upd(t); return [x, t]; };
      const conv = (t, hl) => { if (!t) return null; const ch = [conv(t.l, hl), conv(t.r, hl)]; return { label: t.v, top: "p" + t.p, sub: t.rev ? "rev" : "", fill: hl?.(t), ch: ch.some(Boolean) ? ch.map((c) => c || { label: "", fill: "none", _e: 1 }) : [] }; };
      const clean = (n) => { if (!n) return n; n.ch = (n.ch || []).map((c) => (c && c._e ? null : clean(c))); return n; };
      const inorder = (t, out = []) => { if (!t) return out; push(t); inorder(t.l, out); out.push(t.v); inorder(t.r, out); return out; };
      const draw = (trees, note) => { const ts = trees.map(([t, hl]) => clean(conv(t, hl))); const seqs = trees.map(([t]) => inorder(JSON.parse(JSON.stringify(t || null)) && t ? cloneT(t) : null)); return (g) => {
        I.title(g, "Ключ — позиция (in-order), сверху приоритет p: у родителя p больше (куча)");
        const w = (I.W - 40) / ts.length;
        ts.forEach((t, i) => { if (t) I.tree(g, t, { x: 20 + i * w, y: 80, w, h: 260, r: 17 }); I.text(g, 20 + i * w + w / 2, 400, "порядок: " + seqs[i].join(" "), { size: 13, bold: true }); });
        note && I.caption(g, note, I.W / 2, 450);
      }; };
      const cloneT = (t) => (t ? { ...t, l: cloneT(t.l), r: cloneT(t.r) } : null);
      let root = null; const steps = [];
      for (const v of vals) { root = merge(root, mk(v)); F(`Добавляем «${v}» в конец: merge(дерево, новая вершина). Вершина поднимается, пока её приоритет больше родительского.`, draw([[cloneT(root), (t) => (t.v === v ? "black" : undefined)]])); }
      for (let [L, R] of RV) {
      L = Math.max(0, Math.min(L, vals.length - 1)); R = Math.max(L, Math.min(R, vals.length - 1));
      let [A, B] = split(root, L); let [M, C] = split(B, R - L + 1);
      F(`split по позициям ${L} и ${R + 1}: три дерева — левая часть, отрезок [${L}, ${R}] и правая часть. O(log n) каждое.`, draw([[cloneT(A)], [cloneT(M), () => "hatch"], [cloneT(C)]]));
      M.rev = !M.rev;
      F("Разворот отрезка — это просто флаг <b>rev</b> в корне среднего дерева: дети меняются местами лениво, при следующем push.", draw([[cloneT(A)], [cloneT(M), (t) => (t.rev ? "black" : "hatch")], [cloneT(C)]]));
      root = merge(merge(A, M), C);
      F(`merge обратно: порядок «${inorder(cloneT(root)).join(" ")}» — отрезок развёрнут. Все операции O(log n) в среднем.`, draw([[cloneT(root)]]));
      }
    },
  });

  def("randomized-meldable-heap", {
    kind: "кучи", input: "3 9 12 7 15 | 1 5 8 20 11", hint: "элементы первой кучи | второй кучи (min-куча)",
    run(inp, F) {
      const [a0, b0] = inp.split("|"); const rnd = I.rng(5);
      let flips = [];
      const meld = (a, b, log) => { if (!a || !b) return a || b; if (b.v < a.v) [a, b] = [b, a]; const s = rnd() < 0.5; log.push([a.v, b.v, s]); if (s) a.l = meld(a.l, b, log); else a.r = meld(a.r, b, log); return a; };
      const build = (xs) => { let h = null; xs.forEach((v) => (h = meld(h, { v, l: null, r: null }, []))); return h; };
      const cl = (t) => (t ? { ...t, l: cl(t.l), r: cl(t.r) } : null);
      const conv = (t, hl) => { if (!t) return null; const ch = [t.l, t.r].filter(Boolean).map((c) => conv(c, hl)); return { label: t.v, fill: hl && hl.has(t.v) ? "hatch" : undefined, ch }; };
      const draw = (ts, note) => { const cs = ts.map(([t, hl]) => conv(t, hl)); return (g) => { I.title(g, "Min-куча: значение родителя ≤ значений детей"); const w = (I.W - 40) / cs.length; cs.forEach((t, i) => t && I.tree(g, t, { x: 20 + i * w, y: 80, w, h: 280, r: 18 })); note && I.caption(g, note); }; };
      let h1 = null, h2 = null;
      nums(a0).slice(0, 6).forEach((v, i) => { h1 = meld(h1, { v, l: null, r: null }, []); F(`Первая куча: push(${v}) = meld(куча, вершина ${v}).`, draw([[cl(h1), new Set([v])], [cl(h2)]]), i === 0 ? "Вставка — это слияние кучи с кучей из одной вершины. Отдельной логики «просеивания» не нужно." : undefined); });
      nums(b0).slice(0, 6).forEach((v) => { h2 = meld(h2, { v, l: null, r: null }, []); F(`Вторая куча: push(${v}).`, draw([[cl(h1)], [cl(h2), new Set([v])]])); });
      F("Две кучи-дерева. Слияние (meld) — единственная основная операция: push = meld с одной вершиной, pop = meld детей корня.", draw([[cl(h1)], [cl(h2)]]));
      const log = []; const res = meld(cl(h1), cl(h2), log);
      log.forEach(([a, b, s], i) => F(`meld: меньший корень <b>${a}</b> остаётся сверху, кучу с корнем ${b} рекурсивно сливаем со <b>${s ? "левым" : "правым"}</b> ребёнком (выбор — монетка).`, draw([[cl(res), new Set([a])]])));
      let hp = res;
      for (let t = 0; t < 2 && hp; t++) { const mn = hp.v; F(`pop: минимум — корень ${mn}. Удаляем его…`, draw([[cl(hp), new Set([mn])]])); hp = meld(hp.l, hp.r, []); F(`…и сливаем двух его детей: новый корень ${hp ? hp.v : "—"}.`, draw([[cl(hp)]])); }
      F("Ожидаемая глубина случайного спуска — O(log n), поэтому meld, push и pop работают за O(log n) в среднем.", draw([[cl(hp)]]), "Спуск идёт по случайной ветке, а ожидаемая длина случайного пути вниз в любом бинарном дереве из n вершин не больше log₂(n + 1).");
    },
  });

  def("wavelet-tree", {
    kind: "дерево", input: "3 6 1 7 2 5 0 4 | 1 6 3 | 0 7 5 | 2 4 1 | 3 7 2", hint: "массив значений 0..7 | запросы l r k: k-е наименьшее на [l, r] (k с 1)",
    run(inp, F) {
      const [a0, ...qq] = inp.split("|"); const a = nums(a0).map((v) => Math.max(0, Math.min(7, v))).slice(0, 10);
      const QS = qq.map((q) => nums(q)).filter((q) => q.length === 3).slice(0, 4); if (!QS.length) QS.push([1, 6, 3]);
      const build = (seq, lo, hi) => { const n = { lo, hi, seq, ch: [] }; if (lo < hi && seq.length) { const m = (lo + hi) >> 1; n.ch = [build(seq.filter((v) => v <= m), lo, m), build(seq.filter((v) => v > m), m + 1, hi)]; } return n; };
      const root = build(a, 0, 7);
      const draw = (hl, note) => (g) => {
        I.title(g, "Вершина делит значения [lo, hi] пополам: ≤ mid уходят влево (бит 0), > mid — вправо (бит 1)");
        const place = (n, x0, w, d) => { n._x = x0 + w / 2; n._y = 75 + d * 100; n._w = w - 8; n.ch.forEach((c, i) => place(c, x0 + (i * w) / 2, w / 2, d + 1)); };
        place(root, 20, I.W - 40, 0);
        walk(root, (n) => n.ch.forEach((c) => c.seq.length && I.line(g, n._x, n._y + 20, c._x, c._y - 20)));
        walk(root, (n) => { if (!n.seq.length) return; const h = hl.get(n); const s = n.seq.map((v, i) => (h && i >= h[0] && i <= h[1] ? "[" + v + "]" : v)).join(" "); I.box(g, n._x - n._w / 2, n._y - 18, n._w, 36, n.lo === n.hi ? "=" + n.lo : s, { fill: h ? (h[2] || "hatch") : "white", size: n._w < 90 ? 11 : 13 }); I.text(g, n._x, n._y + 28, `[${n.lo},${n.hi}]`, { size: 10, color: "#666" }); });
        note && I.caption(g, note);
      };
      F("Дерево вейвлетов: в каждой вершине — подпоследовательность (порядок сохраняется). Хранят префиксные счётчики «сколько ушло влево».", draw(new Map()));
      [0, 1, 2].forEach((d) => { const hm = new Map(); walk(root, (n) => { if (Math.log2(8 / (n.hi - n.lo + 1)) === d && n.lo < n.hi) hm.set(n, [-1, -1, "dots"]); }); F(`Уровень ${d}: каждая вершина раскладывает свою последовательность на «≤ mid» и «> mid», сохраняя порядок.`, draw(hm), d === 0 ? "Это как один шаг устойчивой сортировки по старшему биту значения. Глубина дерева — log σ, где σ — число различных значений; память O(n log σ) или n log σ бит с битовыми векторами." : undefined); });
      for (let [l, r, k] of QS) {
      l = Math.max(0, l); r = Math.min(a.length - 1, r); k = Math.max(1, Math.min(k, r - l + 1));
      let n = root, L = l, R = r, kk = k; const hl = new Map();
      while (n.lo < n.hi) {
        const m = (n.lo + n.hi) >> 1, cntL = (i) => n.seq.slice(0, i).filter((v) => v <= m).length;
        const inL = cntL(R + 1) - cntL(L); hl.set(n, [L, R]);
        F(`На [${n.lo},${n.hi}] отрезок позиций [${L}, ${R}]: в левого ребёнка (значения ≤ ${m}) ушло <b>${inL}</b>. k = ${kk} ${kk <= inL ? "≤" : ">"} ${inL} → ${kk <= inL ? "влево" : "вправо, k −= " + inL}.`, draw(new Map(hl)));
        if (kk <= inL) { const nl = cntL(L), nr = cntL(R + 1) - 1; L = nl; R = nr; n = n.ch[0]; }
        else { const nl = L - cntL(L), nr = R + 1 - cntL(R + 1) - 1; kk -= inL; L = nl; R = nr; n = n.ch[1]; }
      }
      hl.set(n, [0, n.seq.length - 1, "black"]);
      F(`Лист со значением <b>${n.lo}</b> — это ${k}-е наименьшее на [${l}, ${r}] (проверка: ${a.slice(l, r + 1).sort((p, q) => p - q).join(" ")}).`, draw(new Map(hl)));
      }
    },
  });

  def("count-min-sketch", {
    kind: "таблица", input: "cat dog cat fox cat dog owl bee cat fox dog cat ant cow | cat, dog, owl, ant", hint: "поток слов | слово для оценки частоты",
    run(inp, F) {
      const [s0, q0] = inp.split("|"); const words = s0.trim().split(/\s+/).slice(0, 16), QW = (q0 || "cat").split(",").map((w) => w.trim()).filter(Boolean).slice(0, 4);
      const D = 3, Wd = 8, T = range(D).map(() => Array(Wd).fill(0));
      const h = (w, i) => { let x = 7 + i * 131; for (const c of w) x = (x * (31 + 2 * i) + c.charCodeAt(0)) % 1000003; return x % Wd; };
      const draw = (marks, note) => { const t = T.map((r) => r.slice()); return (g) => { I.title(g, "d = 3 хеш-функции × w = 8 счётчиков"); I.table(g, t, { y: 110, cw: 64, ch: 56, marks, rowHead: ["h₁", "h₂", "h₃"], colHead: range(Wd) }); note && I.caption(g, note, I.W / 2, 400); }; };
      F("Count-min sketch оценивает частоты в потоке, используя O(d·w) памяти вместо словаря.", draw({}));
      for (const w of words) { const m = {}; range(D).forEach((i) => { T[i][h(w, i)]++; m[i + "," + h(w, i)] = "hatch"; }); F(`Пришло «${w}»: в каждой строке i увеличиваем счётчик в столбце h_i(«${w}»).`, draw(m)); }
      for (const q of QW) {
      const m = {}, vals = range(D).map((i) => { m[i + "," + h(q, i)] = "black"; return T[i][h(q, i)]; });
      const real = words.filter((w) => w === q).length;
      F(`Оценка для «${q}» = min(${vals.join(", ")}) = <b>${Math.min(...vals)}</b> (реально ${real}). Оценка никогда не меньше правды; коллизии только завышают.`, draw(m));
      }
      F("Гарантия: с вероятностью ≥ 1 − δ ошибка ≤ ε·N (N — длина потока) при w = ⌈e/ε⌉, d = ⌈ln(1/δ)⌉.", draw({}), "Каждая строка независимо завышает счётчик на ожидаемо N/w за счёт коллизий; по неравенству Маркова вероятность завысить больше чем на eN/w не больше 1/e, а минимум по d строкам ошибается, только если ошиблись все строки.");
    },
  });

  def("offline-dynamic-connectivity", {
    kind: "время", input: "0-1:0-6 1-2:1-4 2-3:2-7 0-3:5-7 3-4:3-5", hint: "ребро u-v:начало-конец (живёт на запросах [начало, конец)), время 0..7",
    run(inp, F) {
      const E = inp.split(/\s+/).map((t) => t.match(/^(\d+)-(\d+):(\d+)-(\d+)$/)).filter(Boolean).map((m) => ({ u: +m[1], v: +m[2], a: Math.max(0, +m[3]), b: Math.min(8, +m[4]) }));
      const Tn = 8, lists = {};
      const add = (v, l, r, a, b, e) => { if (b <= l || r <= a) return; if (a <= l && r <= b) { (lists[v] = lists[v] || []).push(e); return; } const m = (l + r) >> 1; add(2 * v, l, m, a, b, e); add(2 * v + 1, m, r, a, b, e); };
      E.forEach((e, i) => add(1, 0, Tn, e.a, e.b, i));
      const tr = (v, l, r, marks) => ({ label: (lists[v] || []).map((i) => "e" + i).join(",") || "·", sub: r - l === 1 ? "t" + l : "", fill: marks[v], ch: r - l > 1 ? [tr(2 * v, l, (l + r) >> 1, marks), tr(2 * v + 1, (l + r) >> 1, r, marks)] : [] });
      const draw = (marks, extra, note) => (g) => {
        I.title(g, "Каждое ребро живёт на отрезке времени — кладём его в O(log T) вершин дерева отрезков по времени");
        const x0 = 70, cw = (I.W - 100) / Tn;
        E.forEach((e, i) => { const y = 60 + i * 22; I.text(g, x0 - 8, y, `e${i}: ${e.u}-${e.v}`, { anchor: "end", size: 12 }); I.rect(g, x0 + e.a * cw, y - 7, (e.b - e.a) * cw, 14, { fill: "hatch", sw: 1.2 }); });
        range(Tn + 1).forEach((t) => I.line(g, x0 + t * cw, 50, x0 + t * cw, 60 + E.length * 22, { color: "#bbb", sw: 1 }));
        I.tree(g, tr(1, 0, Tn, marks), { x: x0 - cw / 2, y: 90 + E.length * 22, w: cw * Tn + cw, h: 220, boxes: true, bw: 62, r: 14, size: 11 });
        extra && I.caption(g, extra, I.W / 2, 482);
      };
      F("Сверху — время жизни рёбер. Внизу — дерево отрезков по времени: в вершине список рёбер, которые живы на всём её отрезке.", draw({}), "Удалять рёбра из DSU нельзя, а добавлять и откатывать последнее добавление — можно. Поэтому каждое ребро кладём в O(log T) вершин, покрывающих его отрезок жизни, и обходим дерево в глубину: на входе в вершину добавляем её рёбра, на выходе — откатываем.");
      E.forEach((e, i) => { const mm = {}; (function mark(v, l, r) { if (e.b <= l || r <= e.a) return; if (e.a <= l && r <= e.b) { mm[v] = "hatch"; return; } const md = (l + r) >> 1; mark(2 * v, l, md); mark(2 * v + 1, md, r); })(1, 0, Tn); F(`Ребро e${i} (${e.u}-${e.v}) живо на [${e.a}, ${e.b}): кладём в ${Object.keys(mm).length} вершин(ы), покрывающих этот отрезок.`, draw(mm)); });
      const order = [];
      (function dfs(v, l, r) { order.push([v, l, r]); if (r - l > 1) { const m = (l + r) >> 1; dfs(2 * v, l, m); dfs(2 * v + 1, m, r); } })(1, 0, Tn);
      const marks = {};
      // DSU simulation
      const par = range(10); const find = (x) => (par[x] === x ? x : find(par[x]));
      const stackDsu = [];
      const run = (v, l, r) => {
        const before = stackDsu.length;
        for (const i of lists[v] || []) { const a = find(E[i].u), b = find(E[i].v); if (a !== b) { par[a] = b; stackDsu.push(a); } }
        marks[v] = "black";
        if (r - l === 1) { const comps = new Set(range(5).map(find)).size; F(`Лист t${l}: в DSU добавлены все рёбра на пути от корня. Компонент среди вершин 0..4: <b>${comps}</b>.`, draw({ ...marks })); }
        else { F(`Входим в [${l}, ${r}): добавляем в DSU рёбра вершины (${(lists[v] || []).map((i) => "e" + i).join(", ") || "нет"}).`, draw({ ...marks })); const m = (l + r) >> 1; run(2 * v, l, m); run(2 * v + 1, m, r); }
        while (stackDsu.length > before) { const a = stackDsu.pop(); par[a] = a; }
        marks[v] = "dots";
      };
      run(1, 0, Tn);
      F("Выходя из вершины, откатываем DSU (без сжатия путей, по рангу). Итого O(T log T log n).", draw(marks));
    },
  });

  def("link-cut-tree", {
    kind: "пути", input: "7 9 3 5 12 6", hint: "вершины для access(v) по очереди (дерево из 13 вершин)",
    run(inp, F) {
      const par = [-1, 0, 0, 0, 1, 1, 2, 3, 3, 4, 4, 7, 8];
      const pref = Array(13).fill(-1); // preferred child
      const seq = nums(inp).filter((v) => v >= 0 && v < 13).slice(0, 6);
      const draw = (hl, note) => { const pc = pref.slice(); const mk = (i) => ({ label: i, fill: hl.has(i) ? "black" : undefined, edgeBold: pc[par[i]] === i, ch: par.map((p, j) => (p === i ? j : -1)).filter((j) => j >= 0).map(mk) }); const t = mk(0); return (g) => { I.title(g, "Жирные рёбра — «предпочтительные пути»; каждый хранится в своём splay-дереве"); I.tree(g, t, { x: 40, y: 70, w: I.W - 80, h: 300, r: 18 }); I.legend(g, [["black", "путь access"]], 20, 470); note && I.caption(g, note, I.W / 2, 440); }; };
      F("Дерево разбито на непересекающиеся вертикальные пути. Пока предпочтительных рёбер нет.", draw(new Set()));
      for (const v of seq) {
        const path = new Set(); let u = v; pref[v] = -1;
        F(`access(${v}): начинаем в ${v}, отрезаем его предпочтительного ребёнка — путь будет заканчиваться в ${v}.`, draw(new Set([v])));
        while (u > 0) { path.add(u); const old = pref[par[u]]; pref[par[u]] = u; F(`Ребро ${par[u]} → ${u} становится предпочтительным${old >= 0 && old !== u ? ` (раньше у ${par[u]} предпочтительным был ребёнок ${old} — отрезаем)` : ""}.`, draw(new Set([...path, par[u]]))); u = par[u]; }
        path.add(0);
        F(`access(${v}): поднимаемся от ${v} к корню и делаем все рёбра пути предпочтительными (старые предпочтения на пути отрезаются). Путь корень → ${v} теперь в одном splay-дереве.`, draw(path));
      }
      F("После access(v) агрегат на пути корень → v лежит в корне splay-дерева. link/cut/make_root сводятся к access: O(log n) амортизированно.", draw(new Set()));
    },
  });

  def("divide-and-conquer-for-static-range-queries", {
    kind: "рекурсия", input: "3 8 2 7 5 1 9 4 6 2 8 3 7 1 5 9 | 1 5, 6 10, 2 13, 9 11, 0 3, 4 7, 12 15, 8 14, 3 3, 5 12, 0 15", hint: "массив | запросы суммы l r",
    run(inp, F) {
      const [a0, q0] = inp.split("|"); const a = nums(a0).slice(0, 16), n = a.length;
      const Q = (q0 || "").split(",").map((s) => nums(s)).filter((q) => q.length === 2).map(([l, r]) => [Math.max(0, Math.min(l, r)), Math.min(n - 1, Math.max(l, r))]);
      const draw = (l, r, mid, qs, note) => (g) => {
        I.title(g, "Каждый запрос отвечается в той вершине рекурсии, где он впервые пересекает середину");
        const marks = {}; for (let i = l; i <= r; i++) marks[i] = "dots"; if (mid >= 0) marks[mid] = "black";
        const A = I.array(g, a, { y: 120, marks });
        if (mid >= 0) {
          let s = 0; const left = []; for (let i = mid; i >= l; i--) { s += a[i]; left[i] = s; } s = 0; const right = [];
          for (let i = mid + 1; i <= r; i++) { s += a[i]; right[i] = s; }
          I.array(g, range(n).map((i) => (i >= l && i <= mid ? left[i] : i > mid && i <= r ? right[i] : null)), { y: 210, idx: false, label: "суфф/преф" });
          I.line(g, A.left(mid + 1), 90, A.left(mid + 1), 270, { sw: 3, dash: true });
        }
        qs.forEach(([ql, qr], k) => { const y = 300 + k * 26; I.path(g, `M${A.left(ql) + 4},${y} L${A.left(qr + 1) - 4},${y}`, { sw: 4 }); I.text(g, A.left(qr + 1) + 8, y, `[${ql},${qr}] = ${sum(a, ql, qr)}`, { anchor: "start", size: 12, bold: true }); });
        note && I.caption(g, note, I.W / 2, 470);
      };
      (function go(l, r, qs, d) {
        if (!qs.length || l > r) return;
        const mid = (l + r) >> 1;
        const here = qs.filter(([ql, qr]) => ql <= mid && qr > mid || (l === r));
        F(`Отрезок [${l}, ${r}], середина ${mid}. Считаем суммы от середины влево и вправо (вторая строка). ${here.length ? "Запросы, проходящие через середину: ответ = суффикс слева + префикс справа." : "Через середину запросов нет."}`, draw(l, r, l < r ? mid : -1, here));
        here.forEach(([ql, qr]) => F(`Запрос [${ql}, ${qr}] проходит через середину ${mid}: суффикс [${ql}, ${mid}] = ${sum(a, ql, mid)} + префикс [${mid + 1}, ${qr}] = ${qr > mid ? sum(a, mid + 1, qr) : 0} = <b>${sum(a, ql, qr)}</b>.`, draw(l, r, l < r ? mid : -1, [[ql, qr]])));
        go(l, mid, qs.filter(([ql, qr]) => qr <= mid && !(l === r)), d + 1);
        go(mid + 1, r, qs.filter(([ql, qr]) => ql > mid), d + 1);
      })(0, n - 1, Q, 0);
      F("Каждый уровень рекурсии — O(n), уровней O(log n): O(n log n + q) для любой ассоциативной операции.", draw(0, -1, -1, Q));
    },
  });
})();

// Chapter 9: flows and matchings
(function () {
  const I = Ink, { def, nums, range, edges: parseE } = V;
  // network layout: 0 = s (left), n-1 = t (right), others in two/three columns
  const NETP = { 6: [[0, 50], [33, 15], [33, 85], [66, 15], [66, 85], [100, 50]], 7: [[0, 50], [30, 10], [30, 50], [30, 90], [70, 20], [70, 80], [100, 50]], 8: [[0, 50], [25, 15], [25, 85], [50, 50], [75, 15], [75, 85], [60, 95], [100, 50]] };
  const netPos = (n) => V.place(NETP[n] || V.circ(n, 50, 50, 45).map((p) => [p.x, p.y]), { x: 60, y: 60, w: 560, h: 340 }).map((p, i) => ({ ...p, label: i === 0 ? "s" : i === n - 1 ? "t" : i }));
  const nOf = (E) => Math.max(0, ...E.flatMap((e) => [e.u, e.v])) + 1;

  def("maximum-flow-dinic", {
    kind: "сеть", input: "0>1:10 0>2:10 1>2:2 1>3:4 1>4:8 2>4:9 4>3:6 3>5:10 4>5:10", hint: "дуги u>v:пропускная способность; s = 0, t = последняя",
    run(inp, F) {
      const E0 = parseE(inp).map((e) => ({ ...e, w: Math.max(0, e.w ?? 1) })), n = nOf(E0), pos = netPos(n), s = 0, t = n - 1;
      const g = range(n).map(() => []), E = [];
      E0.forEach((e) => { g[e.u].push(E.length); E.push({ to: e.v, cap: e.w, f: 0 }); g[e.v].push(E.length); E.push({ to: e.u, cap: 0, f: 0 }); });
      let flow = 0;
      const draw = (lvl, path, note) => { const fl = E.map((e) => e.f); return (gr) => {
        I.title(gr, "Подписи рёбер: поток / пропускная способность. Под вершиной — уровень BFS");
        I.graph(gr, pos.map((p, i) => ({ ...p, fill: i === s || i === t ? "black" : path && path.includes(i) ? "hatch" : "white", sub: lvl && lvl[i] >= 0 ? "ур." + lvl[i] : "" })), E0.map((e, k) => ({ u: e.u, v: e.v, dir: true, label: `${fl[2 * k]}/${e.w}`, bold: fl[2 * k] > 0, dash: lvl && !(lvl[e.v] === lvl[e.u] + 1), gray: lvl && !(lvl[e.v] === lvl[e.u] + 1) })), { r: 20 });
        I.text(gr, 660, 90, "поток = " + flow, { anchor: "start", size: 18, bold: true });
        note && I.caption(gr, note, I.W / 2, 482);
      }; };
      F("Максимальный поток из s в t. Остаточная сеть: прямое ребро c − f, обратное f.", draw(null));
      for (let phase = 1; phase < 10; phase++) {
        const lvl = Array(n).fill(-1); lvl[s] = 0; const q = [s];
        while (q.length) { const v = q.shift(); for (const id of g[v]) if (E[id].cap - E[id].f > 0 && lvl[E[id].to] < 0) { lvl[E[id].to] = lvl[v] + 1; q.push(E[id].to); } }
        if (lvl[t] < 0) { F(`Фаза ${phase}: t недостижим в остаточной сети — поток максимален.`, draw(lvl)); break; }
        F(`Фаза ${phase}: BFS строит слоистую сеть — оставляем только рёбра из уровня k в k + 1 (остальные пунктиром).`, draw(lvl));
        const it = Array(n).fill(0);
        const dfs = (v, pushed, path) => { if (v === t) return [pushed, path]; for (; it[v] < g[v].length; it[v]++) { const id = g[v][it[v]], e = E[id]; if (lvl[e.to] === lvl[v] + 1 && e.cap - e.f > 0) { const r = dfs(e.to, Math.min(pushed, e.cap - e.f), [...path, e.to]); if (r) { e.f += r[0]; E[id ^ 1].f -= r[0]; return r; } } } return null; };
        let r; while ((r = dfs(s, Infinity, [s]))) { flow += r[0]; F(`Путь ${r[1].map((x) => (x === s ? "s" : x === t ? "t" : x)).join("→")}: проталкиваем ${r[0]}. Поток = ${flow}.`, draw(lvl, r[1])); }
        F(`Блокирующий поток найден — пересчитываем уровни.`, draw(null));
      }
      F(`Максимальный поток = <b>${flow}</b> = минимальный разрез. Диниц: O(V²E), на единичных сетях O(E√V). Эдмондс–Карп — по одному кратчайшему пути: O(VE²).`, draw(null));
    },
  });

  def("push-relabel", {
    kind: "высоты и избытки", input: "0>1:10 0>2:10 1>2:2 1>3:4 1>4:8 2>4:9 4>3:6 3>5:10 4>5:10", hint: "дуги u>v:cap",
    run(inp, F) {
      const E0 = parseE(inp).map((e) => ({ ...e, w: Math.max(0, e.w ?? 1) })), n = nOf(E0), s = 0, t = n - 1;
      const cap = range(n).map(() => Array(n).fill(0)), f = range(n).map(() => Array(n).fill(0)); E0.forEach((e) => (cap[e.u][e.v] += e.w));
      const h = Array(n).fill(0), ex = Array(n).fill(0); h[s] = n;
      const draw = (cur, note) => { const H = h.slice(), X = ex.slice(), Fl = f.map((r) => r.slice()); return (g) => {
        I.title(g, "Вершины расставлены по высоте; подпись — избыток (сколько втекло лишнего)");
        const pos = range(n).map((i) => ({ x: 80 + (i / (n - 1)) * 520, y: 420 - H[i] * (340 / (2 * n)), label: i === s ? "s" : i === t ? "t" : i, sub: "e=" + X[i], fill: i === cur ? "black" : X[i] > 0 && i !== s && i !== t ? "hatch" : "white" }));
        for (let k = 0; k <= 2 * n; k += 2) I.text(g, 40, 420 - k * (340 / (2 * n)), "h" + k, { size: 10, color: "#888" });
        I.graph(g, pos, E0.map((e) => ({ u: e.u, v: e.v, dir: true, label: `${Math.max(0, Fl[e.u][e.v])}/${e.w}`, bold: Fl[e.u][e.v] > 0 })), { r: 18 });
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      for (let v = 0; v < n; v++) if (cap[s][v]) { f[s][v] = cap[s][v]; f[v][s] = -cap[s][v]; ex[v] += cap[s][v]; ex[s] -= cap[s][v]; }
      F(`Предпоток: h(s) = n = ${n}, все рёбра из s насыщаем. Теперь у соседей s избыток.`, draw(-1));
      let steps = 0;
      while (steps < 40) {
        const v = range(n).filter((x) => x !== s && x !== t && ex[x] > 0).sort((a, b) => h[b] - h[a])[0];
        if (v === undefined) break; steps++;
        const u = range(n).find((x) => cap[v][x] - f[v][x] > 0 && h[v] === h[x] + 1);
        if (u !== undefined) { const d = Math.min(ex[v], cap[v][u] - f[v][u]); f[v][u] += d; f[u][v] -= d; ex[v] -= d; ex[u] += d; if (steps < 18) F(`push: ${v} → ${u} на ${d} (вниз ровно на 1 уровень).`, draw(v)); }
        else { const mh = Math.min(...range(n).filter((x) => cap[v][x] - f[v][x] > 0).map((x) => h[x])); h[v] = mh + 1; if (steps < 18) F(`relabel: из ${v} некуда толкать вниз — поднимаем h(${v}) до ${h[v]}.`, draw(v)); }
      }
      F(`Избытков не осталось: поток = <b>${ex[t]}</b>. Выбор наибольшей высоты + gap-эвристика дают O(V²√E) — быстро на плотных сетях.`, draw(-1));
    },
  });

  def("flows-with-lower-bounds", {
    kind: "преобразование сети", input: "",
    run(_, F) {
      const pos = V.place([[0, 50], [35, 15], [35, 85], [70, 50], [100, 50]], { x: 80, y: 90, w: 480, h: 300 }).map((p, i) => ({ ...p, label: ["s", "a", "b", "c", "t"][i] }));
      const E = [{ u: 0, v: 1, l: 2, c: 5 }, { u: 0, v: 2, l: 0, c: 4 }, { u: 1, v: 3, l: 3, c: 6 }, { u: 2, v: 3, l: 1, c: 3 }, { u: 3, v: 4, l: 0, c: 9 }, { u: 1, v: 2, l: 0, c: 2 }];
      F("Каждое ребро: поток должен лежать в [l, c]. Обычный поток таких ограничений не умеет.", (g) => { I.title(g, "Исходная сеть, подписи [l, c]"); I.graph(g, pos, E.map((e) => ({ ...e, dir: true, label: `[${e.l},${e.c}]`, bold: e.l > 0 }))); });
      const dem = [0, 0, 0, 0, 0]; E.forEach((e) => { dem[e.v] += e.l; dem[e.u] -= e.l; });
      F("Пускаем по каждому ребру обязательные l единиц сразу: ребро становится [0, c − l], а у вершин появляется дисбаланс d(v) = Σвход l − Σвыход l.", (g) => { I.title(g, "Остаток c − l и баланс вершин"); I.graph(g, pos.map((p, i) => ({ ...p, sub: "d=" + dem[i], fill: dem[i] > 0 ? "hatch" : dem[i] < 0 ? "dots" : "white" })), E.map((e) => ({ ...e, dir: true, label: e.c - e.l }))); });
      const P2 = [...pos, { x: 320, y: 40, label: "S'", fill: "black" }, { x: 320, y: 450, label: "T'", fill: "black" }];
      const E2 = E.map((e) => ({ u: e.u, v: e.v, dir: true, label: e.c - e.l })).concat([{ u: 4, v: 0, dir: true, label: "∞", curve: 60, dash: true }]);
      dem.forEach((d, i) => { if (d > 0) E2.push({ u: 5, v: i, dir: true, label: d, bold: true }); if (d < 0) E2.push({ u: i, v: 6, dir: true, label: -d, bold: true }); });
      F("Новый исток S' даёт вершинам с d > 0 их избыток, новый сток T' забирает недостаток; ребро t → s с ∞ замыкает циркуляцию.", (g) => { I.title(g, "Вспомогательная сеть"); I.graph(g, P2, E2); });
      F("Допустимый поток существует ⇔ max flow(S', T') насыщает все рёбра из S'. Затем для максимального потока — убрать t→s и запустить ещё один поток s → t. O(поток).", (g) => { I.title(g, "Проверка насыщения"); I.graph(g, P2, E2.map((e) => (e.u === 5 || e.v === 6 ? { ...e, label: e.label + " ✓" } : e))); });
    },
  });

  def("minimum-cost-flow", {
    kind: "кратчайшие пути", input: "0>1:3:1 0>2:2:2 1>2:2:1 1>3:2:3 2>3:3:1 1>4:1:6 3>4:4:1", hint: "дуги u>v:cap:cost (вершина 0 — s, последняя — t)",
    run(inp, F) {
      const E0 = inp.split(/\s+/).map((t) => t.match(/^(\d+)>(\d+):(\d+):(-?\d+)$/)).filter(Boolean).map((m) => ({ u: +m[1], v: +m[2], c: +m[3], w: +m[4] }));
      const n = nOf(E0), s = 0, t = n - 1, pos = netPos(n); const E = [], g = range(n).map(() => []);
      E0.forEach((e) => { g[e.u].push(E.length); E.push({ to: e.v, cap: e.c, cost: e.w, f: 0 }); g[e.v].push(E.length); E.push({ to: e.u, cap: 0, cost: -e.w, f: 0 }); });
      let flow = 0, cost = 0;
      const draw = (path, d, note) => { const fl = E.map((e) => e.f); return (gr) => {
        I.title(gr, "Подписи: поток/cap, цена; каждый раз — самый дешёвый путь в остаточной сети");
        I.graph(gr, pos.map((p, i) => ({ ...p, fill: path && path.includes(i) ? "hatch" : i === s || i === t ? "black" : "white", sub: d && d[i] < Infinity ? "d=" + d[i] : "" })), E0.map((e, k) => ({ u: e.u, v: e.v, dir: true, label: `${fl[2 * k]}/${e.c}, $${e.w}`, bold: fl[2 * k] > 0 })), { r: 20 });
        I.text(gr, 650, 90, `поток ${flow}, стоимость ${cost}`, { anchor: "start", size: 16, bold: true });
        note && I.caption(gr, note, I.W / 2, 482);
      }; };
      F("Минимальная стоимость максимального потока: последовательно пускаем поток по кратчайшим (по цене) путям.", draw(null, null));
      for (let it = 0; it < 8; it++) {
        const d = Array(n).fill(Infinity), pe = Array(n).fill(-1); d[s] = 0;
        for (let k = 0; k < n; k++) for (let v = 0; v < n; v++) if (d[v] < Infinity) for (const id of g[v]) { const e = E[id]; if (e.cap - e.f > 0 && d[v] + e.cost < d[e.to]) { d[e.to] = d[v] + e.cost; pe[e.to] = id; } }
        if (d[t] === Infinity) break;
        let push = Infinity, path = [t]; for (let v = t; v !== s; v = E[pe[v] ^ 1].to) { push = Math.min(push, E[pe[v]].cap - E[pe[v]].f); path.unshift(E[pe[v] ^ 1].to); }
        for (let v = t; v !== s; v = E[pe[v] ^ 1].to) { E[pe[v]].f += push; E[pe[v] ^ 1].f -= push; }
        flow += push; cost += push * d[t];
        F(`Кратчайший путь ${path.map((x) => (x === s ? "s" : x === t ? "t" : x)).join("→")} цены ${d[t]}: пускаем ${push}. Итог: поток ${flow}, стоимость ${cost}.`, draw(path, d));
      }
      F(`Путей больше нет. Минимальная стоимость = <b>${cost}</b> при потоке ${flow}. С потенциалами Джонсона можно использовать Дейкстру: O(F · m log n).`, draw(null, null));
    },
  });

  def("assignment-problem", {
    kind: "матрица стоимостей", input: "9 2 7 8; 6 4 3 7; 5 8 1 8; 7 6 9 4", hint: "квадратная матрица cost[работник][работа]",
    run(inp, F) {
      const A = inp.split(";").map((r) => nums(r)).filter((r) => r.length).slice(0, 6); const n = A.length;
      // Hungarian (e-maxx), 1-indexed
      const INF = 1e18, u = Array(n + 1).fill(0), v = Array(n + 1).fill(0), p = Array(n + 1).fill(0), way = Array(n + 1).fill(0);
      const draw = (marks, note) => { const U = u.slice(1), Vv = v.slice(1); return (g) => {
        I.title(g, "Венгерский алгоритм: потенциалы u (строки) и v (столбцы); в клетке — приведённая стоимость a − u − v");
        I.table(g, A.map((r, i) => r.map((x, j) => `${x} (${x - U[i] - Vv[j]})`)), { x: 160, y: 80, cw: 100, ch: 50, marks, rowHead: U.map((x, i) => `w${i} u=${x}`), colHead: Vv.map((x, j) => `j${j} v=${x}`), size: 13 });
        note && I.caption(g, note, I.W / 2, 470);
      }; };
      F("Нужно выбрать по одной клетке в каждой строке и столбце с минимальной суммой.", draw({}));
      for (let i = 1; i <= n; i++) {
        p[0] = i; let j0 = 0; const minv = Array(n + 1).fill(INF), used = Array(n + 1).fill(false);
        do { used[j0] = true; const i0 = p[j0]; let delta = INF, j1 = 0; for (let j = 1; j <= n; j++) if (!used[j]) { const cur = A[i0 - 1][j - 1] - u[i0] - v[j]; if (cur < minv[j]) { minv[j] = cur; way[j] = j0; } if (minv[j] < delta) { delta = minv[j]; j1 = j; } } for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta; j0 = j1; } while (p[j0] !== 0);
        do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
        const m = {}; for (let j = 1; j <= n; j++) if (p[j]) m[`${p[j] - 1},${j - 1}`] = "black";
        F(`Добавили строку ${i - 1}: меняем потенциалы так, чтобы появились нулевые клетки, и находим увеличивающую цепь по нулям. Паросочетание (чёрные) — ${i} строк.`, draw(m));
      }
      let tot = 0; const m = {}; for (let j = 1; j <= n; j++) { m[`${p[j] - 1},${j - 1}`] = "black"; tot += A[p[j] - 1][j - 1]; }
      F(`Минимальная сумма = <b>${tot}</b> (= −v[0]). Все выбранные клетки имеют приведённую стоимость 0. O(n³).`, draw(m));
    },
  });

  def("bipartite-matching-kuhn-and-hopcroft-karp", {
    kind: "двудольный граф", input: "0-0 0-1 1-0 2-1 2-2 3-2 3-3 4-3", hint: "рёбра левая-правая",
    run(inp, F) {
      const E = parseE(inp); const L = Math.max(...E.map((e) => e.u)) + 1, R = Math.max(...E.map((e) => e.v)) + 1;
      const adj = range(L).map(() => []); E.forEach((e) => adj[e.u].push(e.v));
      const mt = Array(R).fill(-1);
      const pos = [...range(L).map((i) => ({ x: 220, y: 70 + i * (340 / Math.max(1, L - 1)), label: "L" + i })), ...range(R).map((j) => ({ x: 560, y: 70 + j * (340 / Math.max(1, R - 1)), label: "R" + j }))];
      const draw = (path, cur, note) => { const M = mt.slice(); return (g) => {
        I.title(g, "Жирные — рёбра паросочетания; увеличивающая цепь чередует свободные и занятые рёбра");
        const P = new Set(); for (let k = 0; k + 1 < (path || []).length; k++) P.add(path[k] + "," + path[k + 1]);
        I.graph(g, pos.map((p, i) => ({ ...p, fill: i === cur ? "black" : (i < L ? M.includes(i) : M[i - L] >= 0) ? "dots" : "white" })), E.map((e) => { const inM = M[e.v] === e.u, onP = P.has(e.u + "," + (L + e.v)) || P.has(L + e.v + "," + e.u); return { u: e.u, v: L + e.v, bold: inM, dash: onP && !inM ? "8 4" : null, label: onP ? "◆" : "" }; }), { r: 20 });
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      F("Кун: для каждой левой вершины ищем DFS-ом увеличивающую цепь.", draw(null, -1));
      for (let v = 0; v < L; v++) {
        const used = Array(L).fill(false), path = [];
        const tryK = (x) => { if (used[x]) return false; used[x] = true; for (const y of adj[x]) { if (mt[y] < 0 || tryK(mt[y])) { mt[y] = x; path.unshift(x, L + y); return true; } } return false; };
        const before = mt.slice(); const ok = tryK(v);
        if (ok) { const save = mt.slice(); mt.splice(0, R, ...before); F(`L${v}: найдена увеличивающая цепь (◆): ${path.map((x) => (x < L ? "L" + x : "R" + (x - L))).join(" → ")}.`, draw(path, v)); mt.splice(0, R, ...save); F(`Инвертируем рёбра цепи: паросочетание выросло на 1 (${mt.filter((x) => x >= 0).length}).`, draw(null, v)); }
        else F(`L${v}: цепи нет — вершина остаётся свободной.`, draw(null, v));
      }
      F(`Максимальное паросочетание = <b>${mt.filter((x) => x >= 0).length}</b>. Кун — O(VE); Хопкрофт–Карп ищет сразу много кратчайших цепей: O(E√V).`, draw(null, -1));
    },
  });

  def("general-matching", {
    kind: "цветок", input: "",
    run(_, F) {
      const pos = V.place([[0, 50], [16, 50], [32, 50], [52, 12], [76, 25], [76, 75], [52, 88], [100, 88]], { x: 70, y: 70, w: 580, h: 320 }).map((p, i) => ({ ...p, label: i }));
      const E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 2], [5, 7]];
      const M0 = new Set(["1,2", "3,4", "5,6"]);
      const has = (M, u, v) => M.has(u + "," + v) || M.has(v + "," + u);
      const draw = (M, o, note) => (g) => {
        I.title(g, "Жирные рёбра — текущее паросочетание, пунктир — увеличивающая цепь");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: (o.fill || {})[i] || "white" })), E.map(([u, v]) => ({ u, v, bold: has(M, u, v), dash: (o.path || []).some(([a, b]) => (a === u && b === v) || (a === v && b === u)) ? "8 4" : null })));
        if (o.blob) I.circle(g, o.blob[0], o.blob[1], o.blob[2], { fill: "none", sw: 2.4, dash: true });
        if (o.blob) I.text(g, o.blob[0], o.blob[1], "B", { size: 30, serif: true, bold: true, color: "#888" });
        note && I.caption(g, note, I.W / 2, 482);
      };
      F("Паросочетание из 3 рёбер, свободны 0 и 7. В недвудольном графе есть нечётные циклы — DFS Куна может пройти мимо цепи.", draw(M0, { fill: { 0: "black", 7: "black" } }));
      F("Ищем чередующуюся цепь из 0: 0–1 (свободное), 1–2 (в паросочетании), 2–3, 3–4, 4–5, 5–6 … и ребро 6–2 замыкает нечётный цикл 2–3–4–5–6. Это <b>цветок</b> с основанием 2.", draw(M0, { fill: { 0: "black", 2: "cross", 3: "hatch", 4: "hatch", 5: "hatch", 6: "hatch" } }));
      const cx = [2, 3, 4, 5, 6].reduce((s, i) => s + pos[i].x, 0) / 5, cy = [2, 3, 4, 5, 6].reduce((s, i) => s + pos[i].y, 0) / 5;
      F("Сжимаем цветок в одну вершину B. Теорема Эдмондса: увеличивающая цепь есть в исходном графе ⇔ она есть в сжатом.", draw(M0, { blob: [cx, cy, 165], fill: { 0: "black", 7: "black" } }));
      F("В сжатом графе цепь 0 → 1 → B → 7 очевидна (из цветка выходит ребро 5–7 в свободную 7).", draw(M0, { blob: [cx, cy, 165], path: [[0, 1], [1, 2], [5, 7]], fill: { 0: "black", 7: "black" } }));
      F("Разжимаем: внутри цветка выбираем ту сторону цикла, где рёбра чередуются: 2 → 6 → 5. Цепь 0–1–2–6–5–7.", draw(M0, { path: [[0, 1], [1, 2], [2, 6], [6, 5], [5, 7]], fill: { 0: "black", 7: "black" } }));
      F("Инвертируем рёбра цепи: паросочетание {0–1, 2–6, 3–4, 5–7} — 4 ребра, все вершины покрыты. Алгоритм Эдмондса — O(V³).", draw(new Set(["0,1", "2,6", "3,4", "5,7"]), {}));
    },
  });

  def("global-minimum-cut", {
    kind: "Штор–Вагнер", input: "0-1:2 0-4:3 1-2:3 1-4:2 1-5:2 2-3:4 2-6:2 3-6:2 3-7:2 4-5:3 5-6:1 6-7:3", hint: "рёбра u-v:вес",
    run(inp, F) {
      const E = parseE(inp).map((e) => ({ ...e, w: e.w ?? 1 })), n = nOf(E), pos = V.place([[0, 20], [33, 20], [66, 20], [100, 20], [0, 80], [33, 80], [66, 80], [100, 80], [50, 50]].slice(0, n), { x: 80, y: 80, w: 560, h: 300 });
      const W = range(n).map(() => Array(n).fill(0)); E.forEach((e) => { W[e.u][e.v] += e.w; W[e.v][e.u] += e.w; });
      const groups = range(n).map((i) => [i]); let alive = range(n), best = Infinity, bestSet = null;
      const draw = (order, note) => (g) => {
        I.title(g, "Каждая фаза: порядок «максимальной смежности»; последние две вершины склеиваем");
        const fills = ["hatch", "dots", "cross", "vert", "gray", "light", "white", "black"];
        I.graph(g, pos.map((p, i) => { const gi = alive.findIndex((a) => groups[a].includes(i)); return { ...p, fill: bestSet && bestSet.includes(i) ? "black" : fills[gi % fills.length], sub: order && order.includes(alive[gi]) && groups[alive[gi]][0] === i ? "#" + (order.indexOf(alive[gi]) + 1) : "" }; }), E);
        I.text(g, 660, 90, "лучший разрез: " + (best === Infinity ? "—" : best), { anchor: "start", size: 15, bold: true });
        note && I.caption(g, note, I.W / 2, 482);
      };
      F("Глобальный минимальный разрез без выделенных s и t.", draw(null));
      while (alive.length > 1) {
        const inA = new Set(), wsum = {}; alive.forEach((v) => (wsum[v] = 0)); const order = [];
        for (let k = 0; k < alive.length; k++) { let sel = alive.filter((v) => !inA.has(v)).sort((a, b) => wsum[b] - wsum[a])[0]; inA.add(sel); order.push(sel); alive.forEach((v) => { if (!inA.has(v)) wsum[v] += W[sel][v]; }); }
        const s = order[order.length - 2], t = order[order.length - 1], cut = alive.filter((v) => v !== t).reduce((a, v) => a + W[t][v], 0);
        if (cut < best) { best = cut; bestSet = groups[t].slice(); }
        F(`Фаза: добавляем вершины по убыванию суммарного веса рёбер в уже выбранное множество. Последняя ${t}: разрез «${t} против остальных» = ${cut}. Склеиваем ${s} и ${t}.`, draw(order));
        alive.forEach((v) => { W[s][v] += W[t][v]; W[v][s] = W[s][v]; }); groups[s] = groups[s].concat(groups[t]); alive = alive.filter((v) => v !== t);
      }
      F(`Минимальный разрез = <b>${best}</b>: чёрные вершины против остальных. n − 1 фаз по O(n²) — O(n³).`, draw(null));
    },
  });

  def("matching-and-flow-facts", {
    kind: "Кёниг", input: "0-0 0-1 1-0 2-1 2-2 3-2 3-3 4-3", hint: "двудольный граф: минимальное вершинное покрытие = максимальное паросочетание",
    run(inp, F) {
      const E = parseE(inp); const L = Math.max(...E.map((e) => e.u)) + 1, R = Math.max(...E.map((e) => e.v)) + 1;
      const adj = range(L).map(() => []); E.forEach((e) => adj[e.u].push(e.v)); const mt = Array(R).fill(-1);
      for (let v = 0; v < L; v++) { const used = Array(L).fill(false); const tryK = (x) => { if (used[x]) return false; used[x] = true; for (const y of adj[x]) if (mt[y] < 0 || tryK(mt[y])) { mt[y] = x; return true; } return false; }; tryK(v); }
      const pos = [...range(L).map((i) => ({ x: 220, y: 70 + i * (340 / Math.max(1, L - 1)), label: "L" + i })), ...range(R).map((j) => ({ x: 560, y: 70 + j * (340 / Math.max(1, R - 1)), label: "R" + j }))];
      const visL = new Set(), visR = new Set(); const st = range(L).filter((x) => !mt.includes(x)); st.forEach((x) => visL.add(x));
      while (st.length) { const x = st.pop(); for (const y of adj[x]) if (mt[y] !== x && !visR.has(y)) { visR.add(y); if (mt[y] >= 0 && !visL.has(mt[y])) { visL.add(mt[y]); st.push(mt[y]); } } }
      const cover = new Set([...range(L).filter((x) => !visL.has(x)), ...[...visR].map((y) => L + y)]);
      const draw = (hl, note) => (g) => { I.title(g, "Теорема Кёнига"); I.graph(g, pos.map((p, i) => ({ ...p, fill: hl.has(i) ? "black" : "white" })), E.map((e) => ({ u: e.u, v: L + e.v, bold: mt[e.v] === e.u })), { r: 20 }); note && I.caption(g, note, I.W / 2, 482); };
      F(`Максимальное паросочетание (жирные): ${mt.filter((x) => x >= 0).length}.`, draw(new Set()));
      F(`Обходим чередующиеся пути из свободных левых вершин. Покрытие = (левые НЕ посещённые) ∪ (правые посещённые): ${cover.size} вершин — каждое ребро задето. |покрытие| = |паросочетание|.`, draw(cover));
      F("Следствия: максимальное независимое = V − паросочетание; минимальное покрытие DAG путями = n − паросочетание в расщеплённом графе; max flow = min cut.", draw(new Set(range(L + R).filter((x) => !cover.has(x)))));
    },
  });
})();

// Chapter 8: graphs
(function () {
  const I = Ink, { def, nums, range, edges: parseE } = V;
  // 9 well-spread positions
  const P9 = [[8, 45], [28, 12], [30, 78], [50, 40], [55, 90], [72, 10], [75, 62], [95, 35], [97, 85]];
  const P12 = [[5, 50], [20, 15], [20, 85], [38, 45], [45, 5], [45, 95], [60, 30], [62, 70], [78, 10], [80, 50], [82, 92], [97, 35]];
  const layout = (n, o = {}) => V.place((n <= 9 ? P9 : P12).slice(0, n), { x: o.x ?? 60, y: o.y ?? 50, w: o.w ?? 520, h: o.h ?? 360 });
  const nOf = (E) => Math.max(0, ...E.flatMap((e) => [e.u, e.v])) + 1;
  const adjU = (n, E) => { const a = range(n).map(() => []); E.forEach((e, i) => { a[e.u].push([e.v, e.w ?? 1, i]); a[e.v].push([e.u, e.w ?? 1, i]); }); return a; };
  const adjD = (n, E) => { const a = range(n).map(() => []); E.forEach((e, i) => a[e.u].push([e.v, e.w ?? 1, i])); return a; };
  const side = (g, rows, x = 620, y = 70) => rows.forEach((s, k) => I.text(g, x, y + k * 24, s, { anchor: "start", size: 14, bold: k === 0 }));

  def("bfs-0-1-bfs-multi-source-bfs", {
    kind: "граф", input: "0-1 0-2 1-3 2-3 3-4 3-5 5-6 4-6 6-7 7-8 4-8", hint: "рёбра u-v (неориентированные); старт 0",
    run(inp, F) {
      const E = parseE(inp), n = nOf(E), A = adjU(n, E), pos = layout(n), d = Array(n).fill(-1); d[0] = 0; let q = [0];
      const draw = (front, cur, note) => { const D = d.slice(), Q = q.slice(); return (g) => {
        I.title(g, "BFS: вершины по слоям; в подписи — расстояние");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: i === cur ? "black" : front.includes(i) ? "hatch" : D[i] >= 0 ? "dots" : "white", sub: D[i] >= 0 ? "d=" + D[i] : "" })), E.map((e) => ({ ...e, w: undefined, bold: D[e.u] >= 0 && D[e.v] >= 0 && Math.abs(D[e.u] - D[e.v]) === 1 })));
        side(g, ["очередь:", Q.join(" ") || "пусто"]);
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      F("Старт из 0: расстояние 0, кладём в очередь.", draw([0], 0));
      while (q.length) {
        const v = q.shift(), nw = [];
        for (const [u] of A[v]) if (d[u] < 0) { d[u] = d[v] + 1; q.push(u); nw.push(u); }
        F(`Достаём ${v} (d = ${d[v]}): ${nw.length ? `соседи ${nw.join(", ")} получают d = ${d[v] + 1} и встают в конец очереди.` : "новых соседей нет."}`, draw(nw, v));
      }
      F("Каждая вершина и ребро — один раз: O(n + m). 0-1 BFS: рёбра веса 0 кладутся в начало дека, веса 1 — в конец. Мультиисточник — все старты сразу в очередь с d = 0.", draw([], -1));
    },
  });

  def("dfs-components-bipartiteness-cycles-topological", {
    kind: "ориентированный граф", input: "0>1 0>2 1>3 2>3 3>4 2>5 5>4 6>5 6>7", hint: "дуги u>v: топологическая сортировка",
    run(inp, F) {
      const E = parseE(inp), n = nOf(E), A = adjD(n, E), pos = layout(n);
      const col = Array(n).fill(0), tin = Array(n).fill(""), tout = Array(n).fill(""), order = []; let t = 0, cyc = false;
      const draw = (cur, note) => { const C = col.slice(), Ti = tin.slice(), To = tout.slice(), O = order.slice(); return (g) => {
        I.title(g, "DFS: белая — не посещена, штрих — в стеке рекурсии (серая), чёрная — завершена");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: C[i] === 0 ? "white" : C[i] === 1 ? "hatch" : "black", sub: Ti[i] !== "" ? `${Ti[i]}/${To[i]}` : "", ring: i === cur })), E.map((e) => ({ ...e, dir: true, w: undefined })));
        side(g, ["порядок выхода:", O.join(" "), "", "топ. порядок:", O.slice().reverse().join(" ")]);
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      const dfs = (v) => {
        col[v] = 1; tin[v] = t++; F(`Входим в ${v} (время ${tin[v]}).`, draw(v));
        for (const [u] of A[v]) { if (col[u] === 1) { cyc = true; F(`Ребро ${v}→${u} ведёт в серую вершину — <b>цикл</b>!`, draw(v)); } if (col[u] === 0) dfs(u); }
        col[v] = 2; tout[v] = t++; order.push(v); F(`Выходим из ${v} (время ${tout[v]}), добавляем в список выхода.`, draw(v));
      };
      for (let v = 0; v < n; v++) if (!col[v]) dfs(v);
      F(cyc ? "Найден цикл — топологической сортировки нет." : `Топологический порядок — обратный порядок выхода: <b>${order.slice().reverse().join(" → ")}</b>. O(n + m). Двудольность — раскраска в 2 цвета тем же обходом.`, draw(-1));
    },
  });

  def("bridges-articulation-points-2-edge-connected-com", {
    kind: "tin / low", input: "0-1 1-2 2-0 1-3 3-4 4-5 5-3 4-6 6-7", hint: "рёбра неориентированного графа",
    run(inp, F) {
      const E = parseE(inp), n = nOf(E), A = adjU(n, E), pos = layout(n);
      const tin = Array(n).fill(-1), low = Array(n).fill(-1), br = new Set(), art = new Set(), treeE = new Set(); let t = 0;
      const draw = (cur, note) => { const Ti = tin.slice(), L = low.slice(), B = new Set(br), Ar = new Set(art), Te = new Set(treeE); return (g) => {
        I.title(g, "Под вершиной tin/low; low — минимальный tin, достижимый из поддерева одним обратным ребром");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: i === cur ? "black" : Ar.has(i) ? "cross" : Ti[i] >= 0 ? "dots" : "white", sub: Ti[i] >= 0 ? `${Ti[i]}/${L[i]}` : "" })), E.map((e, i) => ({ ...e, w: undefined, bold: B.has(i), dash: Ti[e.u] >= 0 && Ti[e.v] >= 0 && !Te.has(i) && !B.has(i), label: B.has(i) ? "мост" : "" })));
        I.legend(g, [["cross", "точка сочленения"], ["dots", "посещена"]], 20, 482);
        note && I.caption(g, note, I.W / 2, 455);
      }; };
      const dfs = (v, pe) => {
        tin[v] = low[v] = t++; let kids = 0; F(`Входим в ${v}: tin = low = ${tin[v]}.`, draw(v));
        for (const [u, , id] of A[v]) {
          if (id === pe) continue;
          if (tin[u] >= 0) { if (tin[u] < low[v]) { low[v] = tin[u]; F(`Обратное ребро ${v}–${u} (пунктир): low[${v}] = ${low[v]}.`, draw(v)); } }
          else { treeE.add(id); dfs(u, id); kids++; low[v] = Math.min(low[v], low[u]);
            if (low[u] > tin[v]) { br.add(id); F(`low[${u}] = ${low[u]} > tin[${v}] = ${tin[v]} — из поддерева ${u} не подняться выше: ребро ${v}–${u} — <b>мост</b>.`, draw(v)); }
            if (pe !== -1 && low[u] >= tin[v] && !art.has(v)) { art.add(v); F(`low[${u}] ≥ tin[${v}] — ${v} <b>точка сочленения</b>.`, draw(v)); }
          }
        }
        if (pe === -1 && kids > 1) { art.add(v); F(`Корень ${v} с ${kids} детьми в дереве DFS — точка сочленения.`, draw(v)); }
      };
      for (let v = 0; v < n; v++) if (tin[v] < 0) dfs(v, -1);
      F(`Мостов: ${br.size}, точек сочленения: ${art.size}. O(n + m). Удалив мосты, получаем компоненты рёберной двусвязности; блоки + точки сочленения образуют дерево блоков.`, draw(-1));
    },
  });

  def("strongly-connected-components-and-condensation", {
    kind: "Косарайю", input: "0>1 1>2 2>0 2>3 3>4 4>5 5>3 6>5 6>7 7>6", hint: "дуги u>v",
    run(inp, F) {
      const E = parseE(inp), n = nOf(E), A = adjD(n, E), R = range(n).map(() => []), pos = layout(n);
      E.forEach((e) => R[e.v].push(e.u));
      const fills = ["hatch", "dots", "cross", "gray", "vert", "black", "light"];
      const used = Array(n).fill(false), order = [], comp = Array(n).fill(-1);
      const draw = (cur, rev, note) => { const O = order.slice(), Cm = comp.slice(), U = used.slice(); return (g) => {
        I.title(g, rev ? "Проход 2 — по обратному графу в порядке убывания времени выхода" : "Проход 1 — DFS, запоминаем порядок выхода");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: Cm[i] >= 0 ? fills[Cm[i] % fills.length] : U[i] && !rev ? "light" : "white", ring: i === cur })), E.map((e) => (rev ? { u: e.v, v: e.u, dir: true } : { ...e, dir: true, w: undefined })));
        side(g, ["порядок выхода:", O.join(" ")]);
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      const d1 = (v) => { used[v] = true; A[v].forEach(([u]) => !used[u] && d1(u)); order.push(v); };
      for (let v = 0; v < n; v++) if (!used[v]) { d1(v); F(`DFS из ${v} завершён; порядок выхода пополнился.`, draw(v, false)); }
      let c = 0;
      const d2 = (v) => { comp[v] = c; R[v].forEach((u) => comp[u] < 0 && d2(u)); };
      for (const v of order.slice().reverse()) if (comp[v] < 0) { d2(v); F(`Берём ${v} (самый поздний выход). В обратном графе из него достижима ровно его компонента — <b>КСС №${c}</b>.`, draw(v, true)); c++; }
      F(`${c} компонент сильной связности. Сжав каждую в вершину, получаем ацикличную конденсацию. O(n + m).`, (g) => {
        I.title(g, "Конденсация");
        const cp = range(c).map((k) => { const vs = range(n).filter((v) => comp[v] === k); return { x: vs.reduce((s, v) => s + pos[v].x, 0) / vs.length, y: vs.reduce((s, v) => s + pos[v].y, 0) / vs.length, label: "{" + vs.join(",") + "}", fill: fills[k % fills.length], r: 30 }; });
        const ce = []; const seen = new Set(); E.forEach((e) => { const a = comp[e.u], b = comp[e.v]; if (a !== b && !seen.has(a + "," + b)) { seen.add(a + "," + b); ce.push({ u: a, v: b, dir: true }); } });
        I.graph(g, cp, ce, { r: 30 });
      });
    },
  });

  def("2-sat", {
    kind: "граф импликаций", input: "(a|b) (!a|c) (!b|!c) (b|c)", hint: "дизъюнкты из двух литералов: a, !a, b, …",
    run(inp, F) {
      const cls = (inp.match(/\(([^)]*)\)/g) || []).map((s) => s.slice(1, -1).split("|").map((t) => t.trim())).filter((c) => c.length === 2).slice(0, 6);
      const vars = [...new Set(cls.flat().map((t) => t.replace("!", "")))].slice(0, 4), k = vars.length;
      const lit = (t) => 2 * vars.indexOf(t.replace("!", "")) + (t.startsWith("!") ? 1 : 0), name = (x) => (x & 1 ? "¬" : "") + vars[x >> 1];
      const E = []; cls.forEach(([a, b]) => { const x = lit(a), y = lit(b); E.push({ u: x ^ 1, v: y, dir: true }, { u: y ^ 1, v: x, dir: true }); });
      const n = 2 * k, pos = range(n).map((x) => ({ x: 140 + (x >> 1) * (520 / Math.max(1, k - 1 || 1)), y: x & 1 ? 330 : 130, label: name(x), r: 22 }));
      F("Каждое (a ∨ b) даёт две импликации: ¬a → b и ¬b → a. Вершины — литералы.", (g) => { I.title(g, "Граф импликаций"); I.graph(g, pos, E.map((e) => ({ ...e, curve: 14 })), { r: 22 }); });
      // SCC by Kosaraju
      const A = range(n).map(() => []), R = range(n).map(() => []); E.forEach((e) => { A[e.u].push(e.v); R[e.v].push(e.u); });
      const used = Array(n).fill(false), ord = [], comp = Array(n).fill(-1);
      const d1 = (v) => { used[v] = true; A[v].forEach((u) => !used[u] && d1(u)); ord.push(v); }; range(n).forEach((v) => !used[v] && d1(v));
      let c = 0; const d2 = (v) => { comp[v] = c; R[v].forEach((u) => comp[u] < 0 && d2(u)); }; ord.slice().reverse().forEach((v) => { if (comp[v] < 0) { d2(v); c++; } });
      const fills = ["hatch", "dots", "cross", "gray", "vert", "light", "black", "white"];
      F(`Ищем КСС (номера в топологическом порядке): ${c} компонент.`, (g) => { I.title(g, "Компоненты сильной связности"); I.graph(g, pos.map((p, x) => ({ ...p, fill: fills[comp[x] % fills.length], sub: "КСС " + comp[x] })), E.map((e) => ({ ...e, curve: 14 })), { r: 22 }); });
      const bad = vars.some((_, i) => comp[2 * i] === comp[2 * i + 1]);
      const val = vars.map((_, i) => comp[2 * i] > comp[2 * i + 1]);
      F(bad ? "x и ¬x в одной компоненте — формула <b>невыполнима</b>." : `x = истина, если comp[x] позже comp[¬x] в топологическом порядке: ${vars.map((v, i) => `${v} = ${val[i] ? 1 : 0}`).join(", ")}. Проверка: все дизъюнкты истинны. O(n + m).`, (g) => {
        I.title(g, "Присваивание");
        I.graph(g, pos.map((p, x) => ({ ...p, fill: !bad && (val[x >> 1] !== !!(x & 1)) ? "black" : "white" })), E.map((e) => ({ ...e, curve: 14 })), { r: 22 });
        I.legend(g, [["black", "истинный литерал"]], 20, 470);
      });
    },
  });

  def("dijkstra", {
    kind: "взвешенный граф", input: "0-1:4 0-2:1 2-1:2 1-3:1 2-3:5 3-4:3 2-5:8 4-5:1 5-6:2 4-7:6 6-7:1", hint: "рёбра u-v:вес (≥ 0); старт 0",
    run(inp, F) {
      const E = parseE(inp).map((e) => ({ ...e, w: Math.max(0, e.w ?? 1) })), n = nOf(E), A = adjU(n, E), pos = layout(n);
      const d = Array(n).fill(Infinity), done = Array(n).fill(false), par = Array(n).fill(-1); d[0] = 0;
      const draw = (cur, relaxed, note) => { const D = d.slice(), Dn = done.slice(), Pa = par.slice(); return (g) => {
        I.title(g, "Дейкстра: подпись — текущее расстояние; чёрные — окончательные");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: i === cur ? "black" : Dn[i] ? "dots" : relaxed.includes(i) ? "hatch" : "white", sub: D[i] === Infinity ? "∞" : D[i] })), E.map((e) => ({ ...e, bold: Pa[e.v] === e.u || Pa[e.u] === e.v })));
        side(g, ["куча (d, v):", ...range(n).filter((i) => !Dn[i] && D[i] < Infinity).sort((a, b) => D[a] - D[b]).map((i) => `(${D[i]}, ${i})`)]);
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      F("d[0] = 0, остальные ∞.", draw(-1, [0]));
      for (;;) {
        let v = -1; for (let i = 0; i < n; i++) if (!done[i] && d[i] < Infinity && (v < 0 || d[i] < d[v])) v = i;
        if (v < 0) break; done[v] = true; const rl = [];
        for (const [u, w] of A[v]) if (d[v] + w < d[u]) { d[u] = d[v] + w; par[u] = v; rl.push(u); }
        F(`Достаём из кучи ${v} с минимальным d = ${d[v]} — это расстояние уже окончательно (веса ≥ 0). ${rl.length ? "Релаксируем соседей: " + rl.map((u) => `${u}→${d[u]}`).join(", ") : "Улучшений нет"}.`, draw(v, rl));
      }
      F("Жирные рёбра — дерево кратчайших путей. С кучей O(m log n); для плотных графов — O(n²) без кучи. В куче пропускайте устаревшие пары (d ≠ dist[v]).", draw(-1, []));
    },
  });

  def("bellman-ford-negative-cycles-spfa-johnson", {
    kind: "фазы релаксации", input: "0>1:6 0>2:7 1>3:5 1>4:-4 2>3:-3 2>4:9 3>1:-2 4>0:2 4>3:7", hint: "дуги u>v:вес; старт 0",
    run(inp, F) {
      const E = parseE(inp).map((e) => ({ ...e, w: e.w ?? 1 })), n = nOf(E), pos = layout(n);
      const d = Array(n).fill(Infinity); d[0] = 0;
      const draw = (hl, note) => { const D = d.slice(); return (g) => {
        I.title(g, "Bellman–Ford: n − 1 фаз, в каждой релаксируем все рёбра");
        I.graph(g, pos.map((p, i) => ({ ...p, sub: D[i] === Infinity ? "∞" : D[i], fill: i === 0 ? "dots" : "white" })), E.map((e, i) => ({ ...e, dir: true, bold: hl.includes(i), curve: E.some((f) => f.u === e.v && f.v === e.u) ? 16 : 0 })));
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      F("d[0] = 0.", draw([]));
      for (let ph = 1; ph < n; ph++) {
        const hl = []; E.forEach((e, i) => { if (d[e.u] < Infinity && d[e.u] + e.w < d[e.v]) { d[e.v] = d[e.u] + e.w; hl.push(i); } });
        F(`Фаза ${ph}: улучшено рёбер — ${hl.length}${hl.length ? " (жирные)" : ". Ничего не изменилось — можно остановиться раньше"}.`, draw(hl));
        if (!hl.length) break;
      }
      const neg = E.findIndex((e) => d[e.u] < Infinity && d[e.u] + e.w < d[e.v]);
      F(neg >= 0 ? `Фаза n: ребро ${E[neg].u}→${E[neg].v} всё ещё улучшает — есть <b>отрицательный цикл</b>, достижимый из старта.` : "На n-й фазе улучшений нет — отрицательных циклов нет, расстояния окончательны. O(n·m). SPFA — очередь только изменившихся; Джонсон — потенциалы + n Дейкстр.", draw(neg >= 0 ? [neg] : []));
    },
  });

  def("floyd-warshall-negative-cycles-fixed-length-path", {
    kind: "матрица", input: "0>1:3 0>3:7 1>0:8 1>2:2 2>0:5 2>3:1 3>0:2", hint: "дуги u>v:вес (до 6 вершин)",
    run(inp, F) {
      const E = parseE(inp).map((e) => ({ ...e, w: e.w ?? 1 })), n = Math.min(6, nOf(E));
      const d = range(n).map((i) => range(n).map((j) => (i === j ? 0 : Infinity))); E.forEach((e) => { if (e.u < n && e.v < n) d[e.u][e.v] = Math.min(d[e.u][e.v], e.w); });
      const pos = V.circ(n, 170, 250, 130);
      const draw = (k, ch, note) => { const D = d.map((r) => r.map((x) => (x === Infinity ? "∞" : x))); return (g) => {
        I.title(g, k >= 0 ? `После k = ${k}: пути с промежуточными вершинами из {0..${k}}` : "Матрица смежности");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: i === k ? "black" : "white" })), E.filter((e) => e.u < n && e.v < n).map((e) => ({ ...e, dir: true, curve: 18 })), { r: 18 });
        const marks = {}; ch.forEach(([i, j]) => (marks[i + "," + j] = "hatch")); if (k >= 0) range(n).forEach((t) => { marks[k + "," + t] = marks[k + "," + t] || "dots"; marks[t + "," + k] = marks[t + "," + k] || "dots"; });
        I.table(g, D, { x: 400, y: 80, cw: 58, ch: 44, marks, rowHead: range(n), colHead: range(n) });
        note && I.caption(g, note, I.W / 2, 476);
      }; };
      F("d[i][j] — вес ребра или ∞.", draw(-1, []));
      for (let k = 0; k < n; k++) { const ch = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (d[i][k] + d[k][j] < d[i][j]) { d[i][j] = d[i][k] + d[k][j]; ch.push([i, j]); } F(`k = ${k}: d[i][j] = min(d[i][j], d[i][${k}] + d[${k}][j]) — пробуем идти через ${k}. Улучшено ${ch.length} клеток.`, draw(k, ch)); }
      F(`Готово за O(n³). Отрицательный цикл ⇔ d[i][i] < 0. Пути ровно из k рёбер — возведение матрицы в степень в (min, +).`, draw(-1, []));
    },
  });

  def("minimum-spanning-tree-second-best-mst", {
    kind: "Краскал", input: "0-1:4 0-2:3 1-2:1 1-3:2 2-3:4 3-4:2 4-5:6 3-5:5 2-6:7 5-6:1 6-7:3 4-7:8", hint: "рёбра u-v:вес",
    run(inp, F) {
      const E = parseE(inp).map((e) => ({ ...e, w: e.w ?? 1 })), n = nOf(E), pos = layout(n);
      const ord = E.map((e, i) => i).sort((a, b) => E[a].w - E[b].w); const par = range(n); const find = (x) => (par[x] === x ? x : (par[x] = find(par[x])));
      const st = {}; let total = 0;
      const draw = (cur, note) => { const S = { ...st }; return (g) => {
        I.title(g, "Краскал: рёбра по возрастанию веса; берём, если соединяет разные компоненты (DSU)");
        I.graph(g, pos.map((p, i) => ({ ...p })), E.map((e, i) => ({ ...e, bold: S[i] === 1, dash: S[i] === 0, gray: S[i] === 0, label: i === cur ? "[" + e.w + "]" : e.w })));
        side(g, ["по порядку:", ...ord.slice(0, 13).map((i) => `${E[i].u}-${E[i].v} : ${E[i].w}${S[i] === 1 ? "  ✓" : S[i] === 0 ? "  ✗" : ""}`)]);
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      F("Сортируем рёбра по весу.", draw(-1));
      for (const i of ord) { const a = find(E[i].u), b = find(E[i].v); if (a !== b) { par[a] = b; st[i] = 1; total += E[i].w; F(`${E[i].u}–${E[i].v} (вес ${E[i].w}): разные компоненты — <b>берём</b>.`, draw(i)); } else { st[i] = 0; F(`${E[i].u}–${E[i].v} (вес ${E[i].w}): концы уже связаны — образовал бы цикл, пропускаем.`, draw(i)); } }
      F(`Вес MST = <b>${total}</b>. O(m log m). Прим — как Дейкстра, O(m log n) или O(n²). Второй по весу MST: добавить не-деревесное ребро и выкинуть максимум на пути (двоичные подъёмы).`, draw(-1));
    },
  });

  def("kruskal-reconstruction-tree", {
    kind: "дерево слияний", input: "0-1:2 1-2:5 2-3:1 3-4:4 0-4:7 4-5:3", hint: "рёбра u-v:вес",
    run(inp, F) {
      const E = parseE(inp).map((e) => ({ ...e, w: e.w ?? 1 })).sort((a, b) => a.w - b.w), n = nOf(E);
      const par = range(n), node = range(n).map((i) => ({ label: i, ch: [], square: false })); const find = (x) => (par[x] === x ? x : (par[x] = find(par[x])));
      let roots = new Set(range(n));
      const draw = (hl, note) => { const forestRoots = [...roots].map((r) => node[r]); const clone = JSON.parse(JSON.stringify({ label: "", ch: forestRoots, fill: "none" })); return (g) => {
        I.title(g, "Каждое ребро MST становится новой вершиной-родителем со значением = вес");
        I.tree(g, clone, { x: 20, y: 30, w: I.W - 40, h: 380, r: 17 });
        note && I.caption(g, note, I.W / 2, 476);
      }; };
      F("Листья — исходные вершины.", draw());
      for (const e of E) {
        const a = find(e.u), b = find(e.v); if (a === b) continue;
        const id = par.length; par.push(id); par[a] = id; par[b] = id;
        node[id] = { label: "w" + e.w, ch: [node[a], node[b]], fill: "hatch", square: true };
        roots.delete(a); roots.delete(b); roots.add(id);
        F(`Ребро ${e.u}–${e.v} веса ${e.w}: новая вершина над компонентами.`, draw());
      }
      F("Свойство: максимальный вес на пути u–v в MST = значение LCA(u, v) в этом дереве. «Все вершины, достижимые из v по рёбрам ≤ x» — поддерево предка (подъёмы).", draw());
    },
  });

  def("number-of-spanning-trees-and-prufer-codes", {
    kind: "код Прюфера", input: "-1 0 0 1 1 2 5", hint: "parent[i] дерева (корень −1)",
    run(inp, F) {
      const par = nums(inp).slice(0, 10), n = par.length; const adj = range(n).map(() => new Set());
      par.forEach((p, i) => { if (p >= 0) { adj[i].add(p); adj[p].add(i); } });
      const pos = V.circ(n, 300, 250, 170); const code = [], removed = new Set();
      const draw = (leaf, note) => { const R = new Set(removed), Cd = code.slice(); return (g) => {
        I.title(g, "Код Прюфера: n − 2 раза удаляем лист с наименьшим номером и пишем его соседа");
        const es = []; par.forEach((p, i) => { if (p >= 0) es.push({ u: i, v: p, gray: R.has(i) || R.has(p), dash: R.has(i) || R.has(p) }); });
        I.graph(g, pos.map((p, i) => ({ ...p, fill: i === leaf ? "black" : R.has(i) ? "light" : "white" })), es);
        I.text(g, 560, 100, "код:", { anchor: "start", size: 16, bold: true }); I.text(g, 560, 130, Cd.join(" ") || "—", { anchor: "start", size: 18 });
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      F(`Дерево на ${n} вершинах.`, draw(-1));
      for (let t = 0; t < n - 2; t++) {
        const leaf = range(n).find((v) => !removed.has(v) && adj[v].size === 1); const nb = [...adj[leaf]][0];
        code.push(nb); removed.add(leaf); adj[nb].delete(leaf);
        F(`Наименьший лист ${leaf}, его сосед ${nb} → пишем ${nb}.`, draw(leaf));
      }
      F(`Код длины n − 2 однозначно задаёт дерево и наоборот, поэтому деревьев ${n}^${n - 2} (Кэли). Степень вершины = 1 + число её вхождений в код. Матрица Кирхгофа: число остовов любого графа = det минора лапласиана.`, draw(-1));
    },
  });

  def("euler-path-circuit", {
    kind: "Хирхольцер", input: "0-1 1-2 2-0 0-3 3-4 4-0 1-4 4-2", hint: "рёбра (все степени чётные — цикл; 2 нечётные — путь)",
    run(inp, F) {
      const E = parseE(inp), n = nOf(E), A = adjU(n, E), pos = layout(n);
      const deg = range(n).map((v) => A[v].length), odd = range(n).filter((v) => deg[v] % 2);
      const usedE = new Set(), ptr = Array(n).fill(0), st = [odd.length ? odd[0] : 0], path = [];
      const draw = (note) => { const U = new Set(usedE), S = st.slice(), P = path.slice(); return (g) => {
        I.title(g, "Хирхольцер: идём по неиспользованным рёбрам; тупик — вершину в ответ");
        I.graph(g, pos.map((p, i) => ({ ...p, sub: "deg " + deg[i], fill: S.length && S[S.length - 1] === i ? "black" : "white" })), E.map((e, i) => ({ ...e, w: undefined, dash: U.has(i), gray: U.has(i) })));
        side(g, ["стек:", S.join(" "), "", "ответ:", P.join(" ")]);
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      if (odd.length > 2) { F(`Нечётных степеней ${odd.length} > 2 — эйлерова пути нет.`, draw()); return; }
      F(odd.length ? `Две вершины нечётной степени (${odd.join(", ")}) — есть эйлеров путь, начинаем с ${odd[0]}.` : "Все степени чётные — есть эйлеров цикл.", draw());
      let guard = 0;
      while (st.length && guard++ < 80) {
        const v = st[st.length - 1];
        while (ptr[v] < A[v].length && usedE.has(A[v][ptr[v]][2])) ptr[v]++;
        if (ptr[v] === A[v].length) { path.push(st.pop()); F(`Из ${v} нет свободных рёбер — выписываем ${v} в ответ.`, draw()); }
        else { const [u, , id] = A[v][ptr[v]]; usedE.add(id); st.push(u); F(`Идём ${v} → ${u} (ребро становится пунктирным).`, draw()); }
      }
      F(`Эйлеров ${odd.length ? "путь" : "цикл"}: <b>${path.slice().reverse().join(" → ")}</b>. O(m). Проверьте, что использованы все m рёбер (связность).`, draw());
    },
  });

  // a fixed rooted tree used by several sections
  const TP = [-1, 0, 0, 1, 1, 2, 2, 3, 4, 4, 6, 7, 9];
  const kidsOf = (par) => { const k = par.map(() => []); par.forEach((p, i) => p >= 0 && k[p].push(i)); return k; };
  const treeObj = (par, f) => { const k = kidsOf(par); const mk = (v) => ({ id: v, label: v, ...f(v), ch: k[v].map(mk) }); return mk(par.indexOf(-1)); };
  const parseTree = (inp) => { const p = nums(inp); return p.length > 1 && p.filter((x) => x < 0).length === 1 ? p.slice(0, 16) : TP; };

  def("lowest-common-ancestor", {
    kind: "двоичные подъёмы", input: "-1 0 0 1 1 2 2 3 4 4 6 7 9 | 11 12", hint: "parent[] | u v",
    run(inp, F) {
      const [t0, q0] = inp.split("|"); const par = parseTree(t0), n = par.length; let [u, v] = nums(q0, [11, 12]); u = Math.min(n - 1, u); v = Math.min(n - 1, v);
      const dep = par.map(() => 0); const k = kidsOf(par); (function d(x, h) { dep[x] = h; k[x].forEach((c) => d(c, h + 1)); })(par.indexOf(-1), 0);
      const LOG = 4, up = range(LOG).map(() => Array(n).fill(0)); par.forEach((p, i) => (up[0][i] = p < 0 ? i : p)); for (let j = 1; j < LOG; j++) for (let i = 0; i < n; i++) up[j][i] = up[j - 1][up[j - 1][i]];
      const draw = (a, b, note) => (g) => {
        I.title(g, "up[j][v] — предок на 2^j выше");
        I.tree(g, treeObj(par, (x) => ({ fill: x === a || x === b ? "black" : x === u || x === v ? "hatch" : undefined, sub: "d" + dep[x] })), { x: 20, y: 50, w: 460, h: 300, r: 15 });
        I.table(g, up.map((r) => r.slice()), { x: 520, y: 70, cw: 22, ch: 30, rowHead: range(LOG).map((j) => "2^" + j), colHead: range(n), size: 10, marks: Object.fromEntries([a, b].filter((x) => x >= 0).flatMap((x) => range(LOG).map((j) => [j + "," + x, "dots"]))) });
        note && I.caption(g, note, I.W / 2, 476);
      };
      F(`Запрос LCA(${u}, ${v}). Таблица подъёмов строится за O(n log n): up[j][v] = up[j−1][up[j−1][v]].`, draw(u, v));
      let a = u, b = v; if (dep[a] < dep[b]) [a, b] = [b, a];
      for (let j = LOG - 1; j >= 0; j--) if (dep[a] - (1 << j) >= dep[b]) { a = up[j][a]; F(`Выравниваем глубины: прыжок на 2^${j} → ${a}.`, draw(a, b)); }
      if (a !== b) { for (let j = LOG - 1; j >= 0; j--) if (up[j][a] !== up[j][b]) { a = up[j][a]; b = up[j][b]; F(`Прыгаем обоими на 2^${j}, пока предки различны: ${a}, ${b}.`, draw(a, b)); } a = par[a]; }
      F(`LCA = <b>${a}</b>. O(log n) на запрос. Альтернатива: эйлеров обход + RMQ по глубинам — O(1) на запрос.`, draw(a, a));
    },
  });

  def("euler-tour-on-trees", {
    kind: "tin / tout", input: "-1 0 0 1 1 2 2 3 4 4 6 7 9 | 1", hint: "parent[] | вершина v: её поддерево — отрезок",
    run(inp, F) {
      const [t0, q0] = inp.split("|"); const par = parseTree(t0), n = par.length, k = kidsOf(par), v0 = Math.min(n - 1, nums(q0, [1])[0]);
      const tin = Array(n), tout = Array(n), ord = []; let t = 0;
      (function d(x) { tin[x] = t++; ord.push(x); k[x].forEach(d); tout[x] = t - 1; })(par.indexOf(-1));
      const draw = (upto, sub, note) => (g) => {
        I.title(g, "Нумеруем вершины в порядке входа DFS: поддерево = отрезок [tin, tout]");
        const inSub = (x) => sub >= 0 && tin[x] >= tin[sub] && tin[x] <= tout[sub];
        I.tree(g, treeObj(par, (x) => ({ fill: inSub(x) ? "hatch" : tin[x] <= upto ? "dots" : undefined, sub: tin[x] <= upto ? `[${tin[x]},${tout[x]}]` : "" })), { x: 40, y: 50, w: I.W - 80, h: 250, r: 16 });
        I.array(g, ord.map((x, i) => (i <= upto ? x : "")), { y: 380, cw: 50, label: "порядок", marks: Object.fromEntries(ord.map((x, i) => [i, inSub(x) ? "hatch" : "white"])) });
        note && I.caption(g, note, I.W / 2, 482);
      };
      for (let i = 0; i < n; i += 3) F(`tin присваивается при входе; к моменту выхода tout = последний номер в поддереве.`, draw(i, -1));
      F(`Поддерево ${v0} = отрезок [${tin[v0]}, ${tout[v0]}] массива. Запросы на поддереве → дерево Фенвика/отрезков по этому массиву. Путь: значения на рёбрах с +x при входе и −x при выходе.`, draw(n, v0));
    },
  });

  def("heavy-light-decomposition", {
    kind: "тяжёлые пути", input: "-1 0 0 1 1 2 2 3 4 4 6 7 9 | 11 12", hint: "parent[] | u v: путь = O(log n) отрезков",
    run(inp, F) {
      const [t0, q0] = inp.split("|"); const par = parseTree(t0), n = par.length, k = kidsOf(par); let [u, v] = nums(q0, [11, 12]); u = Math.min(n - 1, u); v = Math.min(n - 1, v);
      const sz = Array(n).fill(1), heavy = Array(n).fill(-1), head = Array(n), pos = Array(n), dep = Array(n).fill(0); const root = par.indexOf(-1);
      (function s(x) { k[x].forEach((c) => { dep[c] = dep[x] + 1; s(c); sz[x] += sz[c]; if (heavy[x] < 0 || sz[c] > sz[heavy[x]]) heavy[x] = c; }); })(root);
      let cur = 0; (function d(x, h) { head[x] = h; pos[x] = cur++; if (heavy[x] >= 0) d(heavy[x], h); k[x].forEach((c) => c !== heavy[x] && d(c, c)); })(root, root);
      const fills = ["hatch", "dots", "cross", "vert", "gray", "light", "white"]; const heads = [...new Set(head)];
      const draw = (hl, note) => (g) => {
        I.title(g, "Тяжёлое ребро — в ребёнка с наибольшим поддеревом (жирные); пути нумеруются подряд");
        const mk = (x) => ({ id: x, label: x, fill: hl.has(x) ? "black" : fills[heads.indexOf(head[x]) % fills.length], sub: "pos " + pos[x], edgeBold: par[x] >= 0 && heavy[par[x]] === x, ch: k[x].map(mk) });
        I.tree(g, mk(root), { x: 30, y: 50, w: I.W - 60, h: 270, r: 16 });
        const arr = range(n).map((p) => range(n).find((x) => pos[x] === p));
        I.array(g, arr, { y: 410, cw: 48, label: "pos→v", marks: Object.fromEntries(arr.map((x, p) => [p, hl.has(x) ? "black" : fills[heads.indexOf(head[x]) % fills.length]])) });
        note && I.caption(g, note, I.W / 2, 486);
      };
      F("Каждый тяжёлый путь — непрерывный отрезок позиций, поэтому одно дерево отрезков обслуживает все пути.", draw(new Set()));
      let a = u, b = v; const hl = new Set();
      while (head[a] !== head[b]) { if (dep[head[a]] < dep[head[b]]) [a, b] = [b, a]; const seg = []; for (let x = a; ; x = par[x]) { hl.add(x); seg.push(x); if (x === head[a]) break; } F(`Путь ${u}–${v}: поднимаем более глубокую голову — отрезок позиций [${pos[head[a]]}, ${pos[a]}] (${seg.join(", ")}), затем переход по лёгкому ребру.`, draw(new Set(hl))); a = par[head[a]]; }
      if (dep[a] > dep[b]) [a, b] = [b, a]; for (let x = b; ; x = par[x]) { hl.add(x); if (x === a) break; }
      F(`Последний отрезок [${pos[a]}, ${pos[b]}] на общем пути. Лёгких рёбер на любом пути ≤ log n, итого O(log² n) на запрос.`, draw(hl));
    },
  });

  def("centroid-decomposition", {
    kind: "центроиды", input: "0-1 1-2 2-3 3-4 4-5 5-6 3-7 7-8 8-9 1-10 10-11", hint: "рёбра дерева",
    run(inp, F) {
      const E = parseE(inp), n = nOf(E), A = adjU(n, E), pos = layout(n); const removed = new Set(), level = Array(n).fill(-1);
      const fills = ["black", "hatch", "cross", "dots", "gray"];
      const draw = (hl, note) => { const L = level.slice(); return (g) => {
        I.title(g, "Центроид: после удаления все части ≤ n/2. Удаляем и повторяем в частях");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: L[i] >= 0 ? fills[L[i]] : hl.has(i) ? "light" : "white", sub: L[i] >= 0 ? "ур. " + L[i] : "" })), E.map((e) => ({ ...e, w: undefined, dash: L[e.u] >= 0 || L[e.v] >= 0, gray: L[e.u] >= 0 || L[e.v] >= 0 })));
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      const comp = (s) => { const seen = new Set([s]), st = [s]; while (st.length) { const x = st.pop(); A[x].forEach(([y]) => { if (!removed.has(y) && !seen.has(y)) { seen.add(y); st.push(y); } }); } return seen; };
      const go = (s, lv) => {
        const C = comp(s), N = C.size; let best = s, bestMax = Infinity;
        for (const c of C) { removed.add(c); let mx = 0; const sizes = []; A[c].forEach(([y]) => { if (!removed.has(y) && C.has(y)) { const sz = comp(y).size; mx = Math.max(mx, sz); } }); mx = Math.max(mx, 0); removed.delete(c); if (mx < bestMax) { bestMax = mx; best = c; } }
        level[best] = lv; removed.add(best);
        F(`Часть из ${N} вершин: центроид <b>${best}</b> (наибольший кусок после удаления — ${bestMax} ≤ ${Math.floor(N / 2)}). Уровень ${lv}.`, draw(C));
        A[best].forEach(([y]) => { if (!removed.has(y)) go(y, lv + 1); });
      };
      go(0, 0);
      F(`Глубина дерева центроидов ≤ log₂ n = ${Math.ceil(Math.log2(n))}. Любой путь проходит через центроид наименьшего уровня — считаем пути через каждый центроид: O(n log n).`, draw(new Set()));
    },
  });

  def("small-to-large-merging", {
    kind: "слияние множеств", input: "-1 0 0 1 1 2 2 3 4 4 6 7 9 | 1 2 1 3 2 2 1 3 3 1 2 1 2", hint: "parent[] | цвет каждой вершины: число различных цветов в поддереве",
    run(inp, F) {
      const [t0, c0] = inp.split("|"); const par = parseTree(t0), n = par.length, k = kidsOf(par); const col = nums(c0).slice(0, n); while (col.length < n) col.push(1);
      const S = Array(n).fill(null); let moves = 0;
      const draw = (cur, note) => { const SS = S.map((s) => (s ? [...s].sort().join(",") : null)); return (g) => {
        I.title(g, "Подпись — множество цветов поддерева; меньшие множества вливаются в большее");
        I.tree(g, treeObj(par, (x) => ({ label: col[x], fill: x === cur ? "black" : SS[x] ? "dots" : undefined, sub: SS[x] ? "{" + SS[x] + "}" : "" })), { x: 30, y: 50, w: I.W - 60, h: 330, r: 16 });
        I.text(g, 40, 470, `перенесено элементов: ${moves}`, { anchor: "start", size: 14, bold: true });
      }; };
      const order = []; (function d(x) { k[x].forEach(d); order.push(x); })(par.indexOf(-1));
      for (const v of order) {
        let big = new Set([col[v]]);
        for (const c of k[v]) { let a = big, b = S[c]; if (a.size < b.size) [a, b] = [b, a]; b.forEach((x) => { a.add(x); moves++; }); big = a; S[c] = S[c]; }
        S[v] = big;
        if (k[v].length) F(`Вершина ${v}: берём множество самого большого ребёнка и переносим в него элементы остальных. Различных цветов: ${big.size}.`, draw(v));
      }
      F(`Каждый элемент переносится, только когда его множество как минимум удваивается — не более log n раз: O(n log n) (с set — O(n log² n)).`, draw(-1));
    },
  });

  def("virtual-tree", {
    kind: "сжатое дерево", input: "-1 0 0 1 1 2 2 3 4 4 6 7 9 | 7 8 10 12", hint: "parent[] | ключевые вершины",
    run(inp, F) {
      const [t0, q0] = inp.split("|"); const par = parseTree(t0), n = par.length, k = kidsOf(par); const keys = [...new Set(nums(q0, [7, 8, 10, 12]).filter((x) => x >= 0 && x < n))];
      const tin = Array(n); let t = 0; (function d(x) { tin[x] = t++; k[x].forEach(d); })(par.indexOf(-1));
      const anc = (x) => { const r = []; while (x >= 0) { r.push(x); x = par[x]; } return r; };
      const lca = (a, b) => { const A = new Set(anc(a)); for (const x of anc(b)) if (A.has(x)) return x; return 0; };
      const sorted = keys.slice().sort((a, b) => tin[a] - tin[b]);
      const extra = new Set(sorted); for (let i = 0; i + 1 < sorted.length; i++) extra.add(lca(sorted[i], sorted[i + 1]));
      const all = [...extra].sort((a, b) => tin[a] - tin[b]);
      F(`Ключевые вершины: ${keys.join(", ")}. Нам нужно дерево только на них и их LCA.`, (g) => { I.title(g, "Исходное дерево"); I.tree(g, treeObj(par, (x) => ({ fill: keys.includes(x) ? "black" : undefined })), { x: 30, y: 50, w: I.W - 60, h: 340, r: 16 }); });
      F(`Сортируем по tin и добавляем LCA соседних: ${[...extra].filter((x) => !keys.includes(x)).join(", ") || "—"}. Этого достаточно — всего ≤ 2k − 1 вершин.`, (g) => { I.title(g, "Ключевые + LCA соседних по tin"); I.tree(g, treeObj(par, (x) => ({ fill: keys.includes(x) ? "black" : extra.has(x) ? "hatch" : undefined })), { x: 30, y: 50, w: I.W - 60, h: 340, r: 16 }); });
      const vp = all.map(() => -1); all.forEach((x, i) => { let p = par[x]; while (p >= 0 && !extra.has(p)) p = par[p]; vp[i] = p < 0 ? -1 : all.indexOf(p); });
      F("Соединяем каждую вершину с ближайшим отмеченным предком (стеком по tin). На сжатом дереве запускаем ту же DP — O(k log k) на запрос.", (g) => {
        I.title(g, "Виртуальное дерево");
        const kd = all.map(() => []); vp.forEach((p, i) => p >= 0 && kd[p].push(i)); const mk = (i) => ({ label: all[i], fill: keys.includes(all[i]) ? "black" : "hatch", ch: kd[i].map(mk) });
        I.tree(g, mk(vp.indexOf(-1)), { x: 150, y: 60, w: 520, h: 300, r: 18 });
      });
    },
  });

  def("tree-diameter-center-isomorphism", {
    kind: "два BFS", input: "0-1 1-2 2-3 1-4 4-5 5-6 4-7 7-8 0-9", hint: "рёбра дерева",
    run(inp, F) {
      const E = parseE(inp), n = nOf(E), A = adjU(n, E), pos = layout(n);
      const bfs = (s) => { const d = Array(n).fill(-1), p = Array(n).fill(-1); d[s] = 0; const q = [s]; while (q.length) { const x = q.shift(); A[x].forEach(([y]) => { if (d[y] < 0) { d[y] = d[x] + 1; p[y] = x; q.push(y); } }); } return [d, p]; };
      const draw = (d, hl, path, note) => (g) => {
        I.title(g, "Диаметр дерева двумя обходами");
        const P = new Set(path || []);
        I.graph(g, pos.map((p, i) => ({ ...p, fill: hl.includes(i) ? "black" : P.has(i) ? "hatch" : "white", sub: d ? "d=" + d[i] : "" })), E.map((e) => ({ ...e, w: undefined, bold: P.has(e.u) && P.has(e.v) })));
        note && I.caption(g, note, I.W / 2, 482);
      };
      const [d0] = bfs(0); const a = d0.indexOf(Math.max(...d0));
      F(`BFS из любой вершины (0): самая дальняя — <b>${a}</b>. Она обязательно конец какого-то диаметра.`, draw(d0, [0, a]));
      const [d1, p1] = bfs(a); const b = d1.indexOf(Math.max(...d1)); const path = []; for (let x = b; x >= 0; x = p1[x]) path.push(x);
      F(`BFS из ${a}: самая дальняя — ${b}. Диаметр = <b>${d1[b]}</b>, путь ${path.join("–")}.`, draw(d1, [a, b], path));
      const c = path.length % 2 ? [path[(path.length - 1) / 2]] : [path[path.length / 2 - 1], path[path.length / 2]];
      F(`Центр — середина диаметра: ${c.join(" и ")}. Изоморфизм деревьев: укореняем в центре и сравниваем канонические хеши/коды поддеревьев (отсортированные коды детей) — O(n log n).`, draw(null, c, path));
    },
  });

  def("dominator-tree", {
    kind: "доминаторы", input: "0>1 0>2 1>3 2>3 3>4 4>5 4>6 5>7 6>7 7>3 2>6", hint: "дуги u>v; исток 0",
    run(inp, F) {
      const E = parseE(inp), n = nOf(E), pos = layout(n); const pred = range(n).map(() => []); E.forEach((e) => pred[e.v].push(e.u));
      // iterative dominator sets
      let dom = range(n).map((v) => (v === 0 ? new Set([0]) : new Set(range(n))));
      let changed = true, it = 0;
      while (changed && it < 20) { changed = false; it++; for (let v = 1; v < n; v++) { let s = null; for (const p of pred[v]) { s = s ? new Set([...s].filter((x) => dom[p].has(x))) : new Set(dom[p]); } s = s || new Set(); s.add(v); if (s.size !== dom[v].size) { dom[v] = s; changed = true; } } }
      const idom = range(n).map((v) => { if (!v) return -1; const ds = [...dom[v]].filter((x) => x !== v); return ds.find((d) => ds.every((o) => dom[d].has(o))) ?? 0; });
      const v0 = 7 < n ? 7 : n - 1;
      F(`u доминирует v, если любой путь из истока в v проходит через u. Например, для ${v0}: {${[...dom[v0]].sort((a, b) => a - b).join(", ")}}.`, (g) => { I.title(g, "Граф потока управления"); I.graph(g, pos.map((p, i) => ({ ...p, fill: i === v0 ? "black" : dom[v0].has(i) ? "hatch" : "white" })), E.map((e) => ({ ...e, dir: true, w: undefined, curve: E.some((f) => f.u === e.v && f.v === e.u) ? 16 : 0 }))); });
      F("Непосредственный доминатор idom(v) — ближайший из них. Рёбра idom(v) → v образуют дерево доминаторов. Алгоритм Ленгауэра–Тарьяна — O(m α(n)).", (g) => {
        I.title(g, "Дерево доминаторов");
        const kd = range(n).map(() => []); idom.forEach((p, i) => p >= 0 && kd[p].push(i)); const mk = (x) => ({ label: x, ch: kd[x].map(mk), fill: x === v0 ? "black" : undefined });
        I.tree(g, mk(0), { x: 120, y: 60, w: 580, h: 320, r: 18 });
      });
    },
  });

  def("games-on-graphs", {
    kind: "ретроанализ", input: "0>1 0>2 1>3 2>3 2>4 3>5 4>5 4>6 6>4 5>7", hint: "дуги u>v: ход из u в v; кто не может ходить — проиграл",
    run(inp, F) {
      const E = parseE(inp), n = nOf(E), pos = layout(n); const out = range(n).map(() => 0), pred = range(n).map(() => []);
      E.forEach((e) => { out[e.u]++; pred[e.v].push(e.u); });
      const res = Array(n).fill(0); // 0 unknown, 1 win, -1 lose
      const cnt = out.slice(); const q = [];
      for (let v = 0; v < n; v++) if (!out[v]) { res[v] = -1; q.push(v); }
      const draw = (cur, note) => { const R = res.slice(); return (g) => {
        I.title(g, "Ретроанализ: чёрные — проигрышные (L), штриховка — выигрышные (W), белые — ничья");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: R[i] === -1 ? "black" : R[i] === 1 ? "hatch" : "white", sub: R[i] === -1 ? "L" : R[i] === 1 ? "W" : "?", ring: i === cur })), E.map((e) => ({ ...e, dir: true, w: undefined, curve: E.some((f) => f.u === e.v && f.v === e.u) ? 16 : 0 })));
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      F("Вершины без ходов — проигрыш для того, кто ходит. Кладём их в очередь.", draw(-1));
      while (q.length) {
        const v = q.shift();
        for (const u of pred[v]) { if (res[u]) continue; if (res[v] === -1) { res[u] = 1; q.push(u); F(`Из ${u} есть ход в проигрышную ${v} → ${u} <b>выигрышная</b>.`, draw(u)); } else if (--cnt[u] === 0) { res[u] = -1; q.push(u); F(`Все ходы из ${u} ведут в выигрышные → ${u} <b>проигрышная</b>.`, draw(u)); } }
      }
      F("Неразмеченные вершины — ничья (игра может идти бесконечно по циклу). O(n + m) — как BFS с конца.", draw(-1));
    },
  });
})();

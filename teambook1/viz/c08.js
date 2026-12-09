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
    kind: "граф", input: "0-1 0-2 1-3 2-3 2-4 3-5 4-6 5-7 6-7 6-8 7-9 8-10 9-11 10-11 5-9", hint: "рёбра u-v (неориентированные, вершины 0..11); старт 0",
    run(inp, F) {
      const E = parseE(inp).filter((e) => e.u < 12 && e.v < 12), n = nOf(E), A = adjU(n, E), pos = layout(n), d = Array(n).fill(-1), par = Array(n).fill(-1); d[0] = 0; let q = [0];
      const draw = (front, cur, path) => { const D = d.slice(), Q = q.slice(), Pa = par.slice(), P = new Set(path || []); return (g) => {
        I.title(g, "BFS: вершины по слоям; в подписи — расстояние; жирные рёбра — дерево BFS");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: i === cur ? "black" : front.includes(i) ? "hatch" : D[i] >= 0 ? "dots" : "white", sub: D[i] >= 0 ? "d=" + D[i] : "" })),
          E.map((e) => ({ ...e, w: undefined, bold: path ? P.has(e.u) && P.has(e.v) && (Pa[e.u] === e.v || Pa[e.v] === e.u) : Pa[e.v] === e.u || Pa[e.u] === e.v })));
        side(g, ["очередь:", Q.join(" ") || "пусто"]);
      }; };
      F("Старт из 0: d[0] = 0, кладём 0 в очередь. Остальные пока не открыты (d = −1).", draw([0], 0),
        "BFS обходит граф «волнами»: сначала все вершины на расстоянии 1, потом 2 и т. д. Очередь гарантирует, что вершины достаются в порядке неубывания расстояния, поэтому первое найденное расстояние — кратчайшее (в рёбрах).");
      let first = true;
      while (q.length) {
        const v = q.shift(), nw = [];
        F(`Достаём ${v} (d = ${d[v]}). Соседи: ${A[v].map(([u]) => u + (d[u] >= 0 ? " (уже открыт)" : "")).join(", ")}.`, draw([], v));
        for (const [u] of A[v]) if (d[u] < 0) { d[u] = d[v] + 1; par[u] = v; q.push(u); nw.push(u); }
        if (nw.length) { F(`Новые вершины ${nw.join(", ")} получают d = ${d[v] + 1}, родитель — ${v}; встают в конец очереди.`, draw(nw, v), first ? "Вершину помечаем сразу при добавлении в очередь, а не при извлечении — иначе одна вершина может попасть в очередь много раз." : undefined); first = false; }
      }
      const t = d.indexOf(Math.max(...d)), path = []; for (let x = t; x >= 0; x = par[x]) path.push(x);
      F(`Кратчайший путь 0 → ${t}: идём по родителям назад — ${path.slice().reverse().join(" → ")} (${d[t]} рёбер).`, draw([], -1, path));
      F("Каждая вершина и ребро обрабатываются один раз: O(n + m).", draw([], -1),
        "0-1 BFS: если веса рёбер 0 или 1, используем дек — по ребру веса 0 кладём в начало, веса 1 — в конец. Мультиисточник: в начале кладём в очередь все стартовые вершины с d = 0 — получим расстояние до ближайшего источника.");
    },
  });

  def("dfs-components-bipartiteness-cycles-topological", {
    kind: "ориентированный граф", input: "0>1 0>2 1>3 2>3 3>4 2>5 5>4 6>5 6>7 7>8 8>9 4>9 10>8 10>6", hint: "дуги u>v (вершины 0..11): топологическая сортировка",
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
    kind: "tin / low", input: "0-1 1-2 2-0 1-3 3-4 4-5 5-3 4-6 6-7 7-8 8-6 8-9 9-10", hint: "рёбра неориентированного графа (вершины 0..11)",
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
    kind: "Косарайю", input: "0>1 1>2 2>0 2>3 3>4 4>5 5>3 6>5 6>7 7>6 7>8 8>9 9>8", hint: "дуги u>v (вершины 0..11)",
    run(inp, F) {
      const E = parseE(inp).filter((e) => e.u < 12 && e.v < 12), n = nOf(E), A = adjD(n, E), R = range(n).map(() => []), pos = layout(n);
      E.forEach((e) => R[e.v].push(e.u));
      const fills = ["hatch", "dots", "cross", "gray", "vert", "light", "black"];
      const used = Array(n).fill(false), order = [], comp = Array(n).fill(-1);
      const draw = (cur, rev) => { const O = order.slice(), Cm = comp.slice(), U = used.slice(); return (g) => {
        I.title(g, rev ? "Проход 2 — по обратному графу в порядке убывания времени выхода" : "Проход 1 — DFS, запоминаем порядок выхода");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: Cm[i] >= 0 ? fills[Cm[i] % fills.length] : U[i] && !rev ? "light" : "white", ring: i === cur, sub: Cm[i] >= 0 ? "КСС " + Cm[i] : "" })), E.map((e) => (rev ? { u: e.v, v: e.u, dir: true } : { ...e, dir: true, w: undefined })));
        side(g, ["порядок выхода:", O.join(" ") || "—"]);
      }; };
      F("Компонента сильной связности — максимальное множество вершин, где из любой можно дойти до любой.", draw(-1, false),
        "Алгоритм Косарайю: (1) DFS по графу, записываем вершины в порядке выхода; (2) разворачиваем все дуги; (3) идём по вершинам в порядке убывания времени выхода и запускаем DFS по обратному графу — каждый такой запуск собирает ровно одну КСС.");
      let fx = true;
      const d1 = (v) => { used[v] = true; A[v].forEach(([u]) => !used[u] && d1(u)); order.push(v);
        F(`Выход из ${v}: все вершины, достижимые из ${v}, уже обработаны. Порядок выхода: ${order.join(" ")}.`, draw(v, false), fx ? "Вершина с самым поздним выходом лежит в «истоковой» компоненте конденсации: из неё достижимы другие, но не наоборот." : undefined); fx = false; };
      for (let v = 0; v < n; v++) if (!used[v]) d1(v);
      F("Разворачиваем все дуги. Теперь из истоковой компоненты никуда не выйти — DFS по обратному графу не «утечёт» в чужую КСС.", draw(-1, true),
        "В обратном графе из вершины с максимальным временем выхода достижимы только вершины её же компоненты: все дуги, ведущие из неё в другие компоненты, развернулись и теперь входят в неё.");
      let c = 0;
      const d2 = (v, from) => { comp[v] = c; F(from < 0 ? `Берём ${v} — самый поздний выход среди непомеченных. Новая <b>КСС №${c}</b>.` : `По обратной дуге ${from} ← ${v}: ${v} тоже в КСС №${c}.`, draw(v, true)); R[v].forEach((u) => comp[u] < 0 && d2(u, v)); };
      for (const v of order.slice().reverse()) if (comp[v] < 0) { d2(v, -1); c++; }
      F(`${c} компонент сильной связности. Сжав каждую в вершину, получаем ацикличную конденсацию. O(n + m).`, (g) => {
        I.title(g, "Конденсация — DAG из компонент");
        const cp = range(c).map((k) => { const vs = range(n).filter((v) => comp[v] === k); return { x: vs.reduce((s, v) => s + pos[v].x, 0) / vs.length, y: vs.reduce((s, v) => s + pos[v].y, 0) / vs.length, label: "{" + vs.join(",") + "}", fill: fills[k % fills.length], r: 30 }; });
        const ce = []; const seen = new Set(); E.forEach((e) => { const a = comp[e.u], b = comp[e.v]; if (a !== b && !seen.has(a + "," + b)) { seen.add(a + "," + b); ce.push({ u: a, v: b, dir: true }); } });
        I.graph(g, cp, ce, { r: 30 });
      }, "Номера КСС в алгоритме Косарайю идут в топологическом порядке конденсации. Тарьян находит КСС за один DFS (стек + low), но в обратном топологическом порядке.");
    },
  });

  def("2-sat", {
    kind: "граф импликаций", input: "(a|b) (!a|c) (!b|!c) (b|c) (!c|d) (a|!d)", hint: "дизъюнкты из двух литералов: a, !a, b, …",
    run(inp, F) {
      const cls = (inp.match(/\(([^)]*)\)/g) || []).map((s) => s.slice(1, -1).split("|").map((t) => t.trim())).filter((c) => c.length === 2 && c[0] && c[1]).slice(0, 8);
      const vars = [...new Set(cls.flat().map((t) => t.replace("!", "")))].slice(0, 4), k = vars.length;
      const ok = cls.filter((c) => c.every((t) => vars.includes(t.replace("!", ""))));
      const lit = (t) => 2 * vars.indexOf(t.replace("!", "")) + (t.startsWith("!") ? 1 : 0), name = (x) => (x & 1 ? "¬" : "") + vars[x >> 1];
      const n = 2 * k, pos = range(n).map((x) => ({ x: 120 + (x >> 1) * (560 / Math.max(1, k - 1)), y: x & 1 ? 340 : 120, label: name(x), r: 22 }));
      const E = [];
      const draw = (fillFn, hlE, subFn) => { const Es = E.slice(); return (g) => { I.title(g, "Граф импликаций: вершины — литералы x и ¬x"); I.graph(g, pos.map((p, x) => ({ ...p, fill: fillFn ? fillFn(x) : "white", sub: subFn ? subFn(x) : "" })), Es.map((e, i) => ({ ...e, curve: 14, bold: hlE && hlE.includes(i) })), { r: 22 }); }; };
      F(`Переменные: ${vars.join(", ")}. Для каждой — две вершины: x и ¬x. Задача — выбрать значения так, чтобы все дизъюнкты были истинны.`, draw(),
        "2-SAT: каждый дизъюнкт — «a или b» из двух литералов. В отличие от 3-SAT, решается за линейное время через компоненты сильной связности.");
      ok.forEach(([a, b], i) => { const x = lit(a), y = lit(b); E.push({ u: x ^ 1, v: y, dir: true }, { u: y ^ 1, v: x, dir: true });
        F(`(${name(x)} ∨ ${name(y)}): если ${name(x ^ 1)}, то обязательно ${name(y)}; если ${name(y ^ 1)}, то ${name(x)}. Две дуги.`, draw(null, [E.length - 2, E.length - 1]), i === 0 ? "«a ∨ b» ложно только когда оба ложны. Значит, если a ложно — b обязано быть истинным: ¬a → b. И симметрично ¬b → a. Граф всегда «кососимметричен»." : undefined); });
      const A = range(n).map(() => []), R = range(n).map(() => []); E.forEach((e) => { A[e.u].push(e.v); R[e.v].push(e.u); });
      const used = Array(n).fill(false), ord = [], comp = Array(n).fill(-1);
      const d1 = (v) => { used[v] = true; A[v].forEach((u) => !used[u] && d1(u)); ord.push(v); }; range(n).forEach((v) => !used[v] && d1(v));
      let c = 0; const d2 = (v) => { comp[v] = c; R[v].forEach((u) => comp[u] < 0 && d2(u)); }; ord.slice().reverse().forEach((v) => { if (comp[v] < 0) { d2(v); c++; } });
      const fills = ["hatch", "dots", "cross", "gray", "vert", "light", "black", "white"];
      F(`Ищем КСС (Косарайю/Тарьян): ${c} компонент. Номер КСС — её место в топологическом порядке.`, draw(null), "Внутри одной КСС все литералы равны: из каждого следует каждый. Если x и ¬x оказались в одной КСС, то x → ¬x → x — противоречие.");
      for (let t = 0; t < c; t++) F(`КСС №${t}: {${range(n).filter((x) => comp[x] === t).map(name).join(", ")}}.`, draw((x) => (comp[x] === t ? "black" : comp[x] < t ? fills[comp[x] % fills.length] : "white"), null, (x) => (comp[x] <= t ? "КСС " + comp[x] : "")));
      const bad = vars.some((_, i) => comp[2 * i] === comp[2 * i + 1]);
      const val = vars.map((_, i) => comp[2 * i] > comp[2 * i + 1]);
      vars.forEach((v, i) => F(`${v}: comp(${v}) = ${comp[2 * i]}, comp(¬${v}) = ${comp[2 * i + 1]} — ${comp[2 * i] === comp[2 * i + 1] ? "<b>одна КСС — невыполнимо</b>" : `${v} = ${val[i] ? 1 : 0} (берём литерал, чья КСС позже в топологическом порядке)`}.`, draw((x) => ((x >> 1) === i ? (!bad && val[i] !== !!(x & 1) ? "black" : "hatch") : "white"), null, (x) => "КСС " + comp[x]),
        i === 0 ? "Почему «позже»: если выбрать литерал из более ранней КСС, из него может следовать его отрицание (путь вперёд по топологическому порядку). Из более поздней КСС пути назад нет." : undefined));
      if (bad) { F("Формула <b>невыполнима</b>.", draw()); return; }
      F(`Присваивание: ${vars.map((v, i) => `${v} = ${val[i] ? 1 : 0}`).join(", ")}. Чёрные — истинные литералы.`, draw((x) => (val[x >> 1] !== !!(x & 1) ? "black" : "white")));
      const tv = (t) => { const x = lit(t); return val[x >> 1] !== !!(x & 1); };
      ok.forEach(([a, b]) => F(`Проверка (${a.replace("!", "¬")} ∨ ${b.replace("!", "¬")}): ${a.replace("!", "¬")} = ${tv(a) ? 1 : 0}, ${b.replace("!", "¬")} = ${tv(b) ? 1 : 0} → ${tv(a) || tv(b) ? "истина ✓" : "ложь ✗"}.`, draw((x) => (x === lit(a) || x === lit(b) ? (val[x >> 1] !== !!(x & 1) ? "black" : "hatch") : "white"))));
      F("Всё за O(n + m): построить граф, найти КСС, сравнить номера.", draw((x) => (val[x >> 1] !== !!(x & 1) ? "black" : "white")));
    },
  });

  def("dijkstra", {
    kind: "взвешенный граф", input: "0-1:4 0-2:1 2-1:2 1-3:1 2-3:5 3-4:3 2-5:8 4-5:1 5-6:2 4-7:6 6-7:1 6-8:4 7-9:2 8-10:3 9-10:1 9-11:5 10-11:2", hint: "рёбра u-v:вес (≥ 0, вершины 0..11); старт 0",
    run(inp, F) {
      const E = parseE(inp).filter((e) => e.u < 12 && e.v < 12).map((e) => ({ ...e, w: Math.max(0, e.w ?? 1) })), n = nOf(E), A = adjU(n, E), pos = layout(n);
      const d = Array(n).fill(Infinity), done = Array(n).fill(false), par = Array(n).fill(-1); d[0] = 0;
      const draw = (cur, relaxed, path) => { const D = d.slice(), Dn = done.slice(), Pa = par.slice(), P = new Set(path || []); return (g) => {
        I.title(g, "Дейкстра: подпись — текущее расстояние; точки — окончательные");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: i === cur ? "black" : Dn[i] ? "dots" : relaxed.includes(i) ? "hatch" : "white", sub: D[i] === Infinity ? "∞" : D[i] })),
          E.map((e) => ({ ...e, bold: path ? P.has(e.u) && P.has(e.v) && (Pa[e.v] === e.u || Pa[e.u] === e.v) : Pa[e.v] === e.u || Pa[e.u] === e.v })));
        side(g, ["куча (d, v):", ...range(n).filter((i) => !Dn[i] && D[i] < Infinity).sort((a, b) => D[a] - D[b]).slice(0, 14).map((i) => `(${D[i]}, ${i})`)]);
      }; };
      F("d[0] = 0, остальные ∞. В куче одна пара (0, 0).", draw(-1, [0]),
        "Дейкстра — «BFS с весами»: всегда расширяем вершину с наименьшим текущим расстоянием. Работает только при неотрицательных весах.");
      let first = true;
      for (;;) {
        let v = -1; for (let i = 0; i < n; i++) if (!done[i] && d[i] < Infinity && (v < 0 || d[i] < d[v])) v = i;
        if (v < 0) break; done[v] = true;
        F(`Достаём из кучи ${v} с минимальным d = ${d[v]} — это расстояние окончательное.`, draw(v, []), first ? "Почему окончательное: любой другой путь в v проходит через вершину из кучи с d ≥ d[v], а веса неотрицательны — значит, он не короче." : undefined);
        const rl = [], no = [];
        for (const [u, w] of A[v]) { if (done[u]) continue; if (d[v] + w < d[u]) { d[u] = d[v] + w; par[u] = v; rl.push(`${u}: ${d[u]}`); } else no.push(u); }
        if (rl.length) F(`Релаксация рёбер из ${v}: ${rl.join(", ")}${no.length ? `; для ${no.join(", ")} не лучше` : ""}.`, draw(v, rl.map((s) => +s.split(":")[0])), first ? "Релаксация: если d[v] + w(v, u) < d[u], нашли путь короче — обновляем d[u] и родителя, кладём новую пару в кучу." : undefined);
        first = false;
      }
      const t = range(n).reduce((a, b) => (d[b] > d[a] && d[b] < Infinity ? b : a), 0), path = []; for (let x = t; x >= 0; x = par[x]) path.push(x);
      F(`Путь 0 → ${t} по родителям: ${path.slice().reverse().join(" → ")}, длина ${d[t]}.`, draw(-1, [], path));
      F("Жирные рёбра — дерево кратчайших путей. С кучей O(m log n); для плотных графов — O(n²) без кучи.", draw(-1, []),
        "В реализации с priority_queue пары не удаляются при улучшении — устаревшие (d ≠ dist[v]) просто пропускаем при извлечении. Отрицательные рёбра ломают алгоритм: «окончательное» расстояние может потом улучшиться.");
    },
  });

  def("bellman-ford-negative-cycles-spfa-johnson", {
    kind: "фазы релаксации", input: "0>1:6 0>2:7 1>3:5 1>4:-4 2>3:-3 2>4:9 3>1:-2 4>0:2 4>3:7", hint: "дуги u>v:вес; старт 0",
    run(inp, F) {
      const E = parseE(inp).filter((e) => e.u < 12 && e.v < 12).map((e) => ({ ...e, w: e.w ?? 1 })), n = nOf(E), pos = layout(n);
      const d = Array(n).fill(Infinity), par = Array(n).fill(-1); d[0] = 0;
      const fmt = (x) => (x === Infinity ? "∞" : x);
      const draw = (hl, cyc) => { const D = d.slice(), C = new Set(cyc || []); return (g) => {
        I.title(g, "Bellman–Ford: n − 1 фаз, в каждой релаксируем все рёбра");
        I.graph(g, pos.map((p, i) => ({ ...p, sub: fmt(D[i]), fill: C.has(i) ? "black" : i === 0 ? "dots" : "white" })), E.map((e, i) => ({ ...e, dir: true, bold: hl.includes(i), curve: E.some((f) => f.u === e.v && f.v === e.u) ? 16 : 0 })));
      }; };
      F("d[0] = 0, остальные ∞. Веса могут быть отрицательными.", draw([]),
        "Кратчайший путь без отрицательных циклов содержит ≤ n − 1 рёбер. После фазы k правильно посчитаны все пути из ≤ k рёбер, поэтому n − 1 фаз достаточно.");
      let ph = 1;
      E.forEach((e, i) => {
        const was = d[e.v];
        if (d[e.u] === Infinity) F(`Фаза 1, ребро ${e.u}→${e.v} (${e.w}): d[${e.u}] = ∞ — пропускаем.`, draw([i]));
        else if (d[e.u] + e.w < d[e.v]) { d[e.v] = d[e.u] + e.w; par[e.v] = e.u; F(`Фаза 1, ребро ${e.u}→${e.v} (${e.w}): ${d[e.u]} + ${e.w} = ${d[e.v]} < ${fmt(was)} — улучшаем d[${e.v}].`, draw([i])); }
        else F(`Фаза 1, ребро ${e.u}→${e.v} (${e.w}): ${d[e.u]} + ${e.w} = ${d[e.u] + e.w} ≥ ${fmt(was)} — без изменений.`, draw([i]));
      });
      F("Фаза 1 окончена. Порядок рёбер влияет на скорость: удачный порядок может найти всё уже за одну фазу.", draw([]));
      for (ph = 2; ph < n; ph++) {
        const hl = [];
        E.forEach((e, i) => { if (d[e.u] < Infinity && d[e.u] + e.w < d[e.v]) { const was = d[e.v]; d[e.v] = d[e.u] + e.w; par[e.v] = e.u; hl.push(i); F(`Фаза ${ph}: ${e.u}→${e.v} (${e.w}) улучшает d[${e.v}]: ${fmt(was)} → ${d[e.v]}.`, draw([i])); } });
        F(`Фаза ${ph} окончена: улучшений — ${hl.length}.${hl.length ? "" : " Ничего не изменилось — дальше тоже не изменится, можно остановиться."}`, draw(hl));
        if (!hl.length) break;
      }
      const neg = E.findIndex((e) => d[e.u] < Infinity && d[e.u] + e.w < d[e.v]);
      if (neg >= 0) {
        let x = E[neg].v; par[x] = E[neg].u; for (let i = 0; i < n; i++) x = par[x];
        const cyc = []; for (let y = x; ; y = par[y]) { cyc.push(y); if (y === x && cyc.length > 1) break; }
        F(`Ещё одна (n-я) проверка: ребро ${E[neg].u}→${E[neg].v} всё ещё улучшает — есть <b>отрицательный цикл</b>: ${cyc.reverse().join(" → ")}.`, draw([neg], cyc), "Чтобы найти сам цикл: от вершины, улучшившейся на n-й фазе, n раз идём по родителям — гарантированно окажемся на цикле, затем обходим его.");
      } else F("Проверка n-й фазой: ни одно ребро не улучшает — отрицательных циклов нет, расстояния окончательны.", draw([]));
      if (neg < 0) {
        F("Родители (par) образуют дерево кратчайших путей: для каждой вершины — откуда пришло последнее улучшение.", draw(E.map((e, i) => i).filter((i) => par[E[i].v] === E[i].u && d[E[i].v] < Infinity)));
        range(1, n).filter((v) => d[v] < Infinity).forEach((v) => { const p = []; for (let x = v; x >= 0 && p.length <= n; x = par[x]) p.push(x); p.reverse();
          F(`Путь 0 → ${v}: ${p.join(" → ")}, длина ${d[v]}.`, draw(E.map((e, i) => i).filter((i) => p.some((x, t) => x === E[i].u && p[t + 1] === E[i].v)), [v])); });
      }
      F("Итог: O(n·m).", draw([]),
        "SPFA — очередь только тех вершин, чьё d изменилось (в среднем быстро, в худшем те же O(nm)). Джонсон: Bellman–Ford из фиктивной вершины даёт потенциалы h, веса w + h(u) − h(v) ≥ 0, затем n Дейкстр — все пары за O(nm log n).");
    },
  });

  def("floyd-warshall-negative-cycles-fixed-length-path", {
    kind: "матрица", input: "0>1:3 0>3:7 1>0:8 1>2:2 2>0:5 2>3:1 3>0:2 3>4:4 4>1:1", hint: "дуги u>v:вес (до 6 вершин)",
    run(inp, F) {
      const E = parseE(inp).map((e) => ({ ...e, w: e.w ?? 1 })), n = Math.min(6, nOf(E));
      const d = range(n).map((i) => range(n).map((j) => (i === j ? 0 : Infinity))); E.forEach((e) => { if (e.u < n && e.v < n) d[e.u][e.v] = Math.min(d[e.u][e.v], e.w); });
      const nx = range(n).map((i) => range(n).map((j) => (d[i][j] < Infinity ? j : -1)));
      const pos = V.circ(n, 170, 250, 130);
      const draw = (k, ch, path) => { const D = d.map((r) => r.map((x) => (x === Infinity ? "∞" : x))); const P = path || []; return (g) => {
        I.title(g, k >= 0 ? `k = ${k}: пути с промежуточными вершинами из {0..${k}}` : "Матрица кратчайших расстояний");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: i === k ? "black" : P.includes(i) ? "hatch" : "white" })), E.filter((e) => e.u < n && e.v < n).map((e) => ({ ...e, dir: true, curve: 18, bold: P.some((x, t) => x === e.u && P[t + 1] === e.v) })), { r: 18 });
        const marks = {}; ch.forEach(([i, j]) => (marks[i + "," + j] = "hatch")); if (k >= 0) range(n).forEach((t) => { marks[k + "," + t] = marks[k + "," + t] || "dots"; marks[t + "," + k] = marks[t + "," + k] || "dots"; });
        I.table(g, D, { x: 400, y: 80, cw: 58, ch: 44, marks, rowHead: range(n), colHead: range(n) });
      }; };
      F("d[i][j] — вес ребра или ∞; d[i][i] = 0.", draw(-1, []),
        "Динамика по множеству разрешённых промежуточных вершин: после шага k в d[i][j] — кратчайший путь, проходящий внутри только через вершины 0..k.");
      let first = true;
      for (let k = 0; k < n; k++) {
        F(`k = ${k}: строка и столбец ${k} (точки) — пути «в ${k}» и «из ${k}». Пробуем d[i][${k}] + d[${k}][j].`, draw(k, []));
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (d[i][k] + d[k][j] < d[i][j]) {
          const was = d[i][j]; d[i][j] = d[i][k] + d[k][j]; nx[i][j] = nx[i][k];
          F(`d[${i}][${j}]: ${was === Infinity ? "∞" : was} → ${d[i][k]} + ${d[k][j]} = <b>${d[i][j]}</b> (через ${k}).`, draw(k, [[i, j]]), first ? "Порядок циклов важен: k — внешний. Тогда при обработке k значения d[i][k] и d[k][j] уже учитывают все вершины < k." : undefined);
          first = false;
        }
      }
      const negs = range(n).filter((i) => d[i][i] < 0);
      F(negs.length ? `Отрицательный цикл: d[i][i] < 0 для ${negs.join(", ")}.` : "Диагональ неотрицательна — отрицательных циклов нет.", draw(-1, range(n).map((i) => [i, i])));
      let bi = 0, bj = 1; range(n).forEach((i) => range(n).forEach((j) => { if (i !== j && d[i][j] < Infinity && d[i][j] > d[bi][bj]) { bi = i; bj = j; } }));
      const path = [bi]; if (nx[bi][bj] >= 0) { let x = bi; while (x !== bj && path.length <= n) { x = nx[x][bj]; path.push(x); } }
      F(`Восстановление пути ${bi} → ${bj} по матрице next: ${path.join(" → ")}, длина ${d[bi][bj]}.`, draw(-1, [[bi, bj]], path),
        "next[i][j] — первая вершина после i на кратчайшем пути. При улучшении через k: next[i][j] = next[i][k].");
      F("Готово за O(n³). Пути ровно из k рёбер — возведение матрицы в степень в полукольце (min, +).", draw(-1, []));
    },
  });

  def("minimum-spanning-tree-second-best-mst", {
    kind: "Краскал", input: "0-1:4 0-2:3 1-2:1 1-3:2 2-3:4 3-4:2 4-5:6 3-5:5 2-6:7 5-6:1 6-7:3 4-7:8 7-8:2 8-9:5 6-9:4 9-10:3 10-11:1 8-11:6", hint: "рёбра u-v:вес (вершины 0..11)",
    run(inp, F) {
      const E = parseE(inp).filter((e) => e.u < 12 && e.v < 12).map((e) => ({ ...e, w: e.w ?? 1 })), n = nOf(E), pos = layout(n);
      const ord = E.map((e, i) => i).sort((a, b) => E[a].w - E[b].w); const par = range(n); const find = (x) => (par[x] === x ? x : (par[x] = find(par[x])));
      const st = {}; let total = 0;
      const draw = (cur, pathE) => { const S = { ...st }, PE = new Set(pathE || []); return (g) => {
        I.title(g, "Краскал: рёбра по возрастанию веса; берём, если соединяет разные компоненты (DSU)");
        I.graph(g, pos.map((p) => ({ ...p })), E.map((e, i) => ({ ...e, bold: S[i] === 1 || PE.has(i), dash: S[i] === 0 && !PE.has(i), gray: S[i] === 0 && i !== cur, label: i === cur || PE.has(i) ? "[" + e.w + "]" : e.w })));
        const at = Math.max(0, ord.indexOf(cur)), st0 = Math.max(0, Math.min(ord.length - 14, at - 6));
        side(g, ["по порядку:", ...ord.slice(st0, st0 + 14).map((i) => `${i === cur ? "▸ " : ""}${E[i].u}-${E[i].v} : ${E[i].w}${S[i] === 1 ? "  ✓" : S[i] === 0 ? "  ✗" : ""}`)]);
      }; };
      F("Сортируем рёбра по весу. Каждая вершина — отдельная компонента.", draw(-1),
        "Лемма о разрезе: самое лёгкое ребро через любой разрез входит в некоторое MST. Краскал берёт рёбра по возрастанию и добавляет ребро, если оно соединяет разные компоненты — это и есть самое лёгкое ребро через разрез между ними.");
      let fs = true;
      for (const i of ord) { const a = find(E[i].u), b = find(E[i].v);
        if (a !== b) { par[a] = b; st[i] = 1; total += E[i].w; F(`${E[i].u}–${E[i].v} (вес ${E[i].w}): разные компоненты — <b>берём</b>. Вес дерева: ${total}.`, draw(i)); }
        else { st[i] = 0; F(`${E[i].u}–${E[i].v} (вес ${E[i].w}): концы уже связаны — образовал бы цикл, пропускаем.`, draw(i), fs ? "Проверка «в одной ли компоненте» — DSU (find с сжатием путей), почти O(1). Итог O(m log m) из-за сортировки." : undefined); fs = false; }
      }
      F(`Вес MST = <b>${total}</b>. Теперь второй по весу остов.`, draw(-1),
        "Второй MST отличается от первого ровно одним ребром: добавляем не-деревесное ребро (u, v) и выкидываем самое тяжёлое ребро на пути u–v в дереве. Перебираем все такие рёбра, максимум на пути — двоичными подъёмами за O(log n).");
      const T = range(n).map(() => []); E.forEach((e, i) => { if (st[i] === 1) { T[e.u].push([e.v, i]); T[e.v].push([e.u, i]); } });
      const pathE = (u, v) => { const pr = Array(n).fill(null); pr[u] = [-1, -1]; const q = [u]; while (q.length) { const x = q.shift(); T[x].forEach(([y, id]) => { if (!pr[y]) { pr[y] = [x, id]; q.push(y); } }); } const r = []; for (let x = v; x !== u && pr[x]; x = pr[x][0]) r.push(pr[x][1]); return r; };
      let best = Infinity, bestDesc = "";
      ord.filter((i) => st[i] === 0).slice(0, 4).forEach((i) => {
        const p = pathE(E[i].u, E[i].v); if (!p.length) return; const mx = p.reduce((a, b) => (E[b].w > E[a].w ? b : a));
        const cand = total + E[i].w - E[mx].w; if (cand < best) { best = cand; bestDesc = `+${E[i].u}-${E[i].v}, −${E[mx].u}-${E[mx].v}`; }
        F(`Пробуем ребро ${E[i].u}–${E[i].v} (${E[i].w}): путь в дереве (жирный) — максимум ${E[mx].w} на ${E[mx].u}–${E[mx].v}. Остов: ${total} + ${E[i].w} − ${E[mx].w} = ${cand}.`, draw(i, p));
      });
      F(`Лучший кандидат (из проверенных): ${best} (${bestDesc}). Прим — альтернатива Краскалу: как Дейкстра, O(m log n) или O(n²).`, draw(-1));
    },
  });

  def("kruskal-reconstruction-tree", {
    kind: "дерево слияний", input: "0-1:2 1-2:5 2-3:1 3-4:4 0-4:7 4-5:3 5-6:6 6-7:2 7-8:4 8-9:1 5-9:8 2-7:9", hint: "рёбра u-v:вес",
    run(inp, F) {
      const E = parseE(inp).map((e) => ({ ...e, w: e.w ?? 1 })).filter((e) => e.u < 12 && e.v < 12).sort((a, b) => a.w - b.w), n = nOf(E);
      const dsu = range(n); const find = (x) => (dsu[x] === x ? x : (dsu[x] = find(dsu[x])));
      const kch = range(n).map(() => []), kw = range(n).map(() => null), kpar = range(n).map(() => -1), top = range(n);
      let roots = new Set(range(n));
      const draw = (hl, soft) => { const R = [...roots], C = kch.map((c) => c.slice()), Wt = kw.slice(), H = new Set(hl || []), S = new Set(soft || []); return (g) => {
        I.title(g, "Каждое ребро MST становится новой вершиной-родителем со значением = вес");
        const mk = (id) => ({ id, label: id < n ? id : "w" + Wt[id], fill: H.has(id) ? "black" : S.has(id) ? "hatch" : id >= n ? "dots" : undefined, ch: C[id].map(mk), square: id >= n });
        I.tree(g, { label: "", fill: "none", ch: R.map(mk) }, { x: 20, y: 20, w: I.W - 40, h: 400, r: 16 });
      }; };
      F(`Листья — исходные вершины 0..${n - 1}. Рёбра обрабатываем по возрастанию веса, как в Краскале.`, draw(),
        "Дерево Краскала (Kruskal reconstruction tree): при каждом слиянии двух компонент создаём новую вершину с весом ребра и делаем корни компонент её детьми. Получаем дерево из 2n − 1 вершин.");
      F(`Рёбра по весу: ${E.map((e) => `${e.u}-${e.v}:${e.w}`).join(", ")}.`, draw());
      let fs = true;
      for (const e of E) {
        const a = find(e.u), b = find(e.v);
        if (a === b) { F(`Ребро ${e.u}–${e.v} (${e.w}): уже в одной компоненте — пропускаем.`, draw([top[a]])); continue; }
        const id = kch.length; kch.push([top[a], top[b]]); kw.push(e.w); kpar.push(-1); kpar[top[a]] = id; kpar[top[b]] = id;
        dsu[a] = b; roots.delete(top[a]); roots.delete(top[b]); roots.add(id); top[b] = id;
        F(`Ребро ${e.u}–${e.v} (${e.w}): новая вершина «w${e.w}» над компонентами.`, draw([id], [e.u, e.v]), fs ? "Веса на пути от листа к корню не убывают — потому что рёбра добавляются по возрастанию." : undefined); fs = false;
      }
      F(`Дерево готово: ${kch.length} вершин (${n} листьев + ${kch.length - n} внутренних). Это «история слияний» Краскала.`, draw());
      const anc = (x) => { const r = []; while (x >= 0) { r.push(x); x = kpar[x]; } return r; };
      const lca = (a, b) => { const A = new Set(anc(a)); for (const x of anc(b)) if (A.has(x)) return x; return -1; };
      [[0, n - 1], [1, Math.max(2, n - 3)]].forEach(([u, v]) => {
        if (u >= n || v >= n) return; const l = lca(u, v);
        F(`Запрос: максимальный вес на пути ${u}–${v} в MST. Отмечаем ${u} и ${v}.`, draw([u, v]));
        F(l < 0 ? `${u} и ${v} в разных компонентах.` : `LCA(${u}, ${v}) в дереве Краскала — вершина «w${kw[l]}». Ответ: <b>${kw[l]}</b>.`, draw(l < 0 ? [u, v] : [l], [u, v]), "LCA — момент, когда u и v впервые оказались в одной компоненте. Это случилось на ребре с весом w(LCA) — оно и есть самое тяжёлое на пути в MST.");
      });
      const x = 0, lim = E[Math.floor(E.length / 2)].w; let y = x; while (kpar[y] >= 0 && kw[kpar[y]] <= lim) y = kpar[y];
      const sub = []; (function c(z) { if (z < n) sub.push(z); kch[z].forEach(c); })(y);
      F(`Какие вершины достижимы из ${x} по рёбрам веса ≤ ${lim}? Поднимаемся от ${x}, пока вес предка ≤ ${lim}: листья поддерева — {${sub.join(", ")}}.`, draw([y], sub), "Подъём делается двоичными подъёмами за O(log n), поддерево — отрезок в эйлеровом обходе. Так решаются запросы «по рёбрам не тяжелее x» онлайн.");
    },
  });

  def("number-of-spanning-trees-and-prufer-codes", {
    kind: "код Прюфера", input: "-1 0 0 1 1 2 5 5 3 8 6 6", hint: "parent[i] дерева (корень −1), до 12 вершин",
    run(inp, F) {
      const par = nums(inp).slice(0, 12), n = par.length; const adj = range(n).map(() => new Set());
      par.forEach((p, i) => { if (p >= 0 && p < n) { adj[i].add(p); adj[p].add(i); } });
      const pos = V.circ(n, 300, 250, 170); const code = [], removed = new Set();
      const edges0 = []; par.forEach((p, i) => { if (p >= 0 && p < n) edges0.push([i, p]); });
      const draw = (leaf, es, hl) => { const R = new Set(removed), Cd = code.slice(), Es = es || edges0; return (g) => {
        I.title(g, "Код Прюфера: n − 2 раза удаляем лист с наименьшим номером и пишем его соседа");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: i === leaf ? "black" : (hl || []).includes(i) ? "hatch" : R.has(i) ? "light" : "white" })), Es.map(([a, b]) => ({ u: a, v: b, gray: !es && (R.has(a) || R.has(b)), dash: !es && (R.has(a) || R.has(b)) })));
        I.text(g, 600, 100, "код:", { anchor: "start", size: 16, bold: true }); I.text(g, 600, 130, Cd.join(" ") || "—", { anchor: "start", size: 18 });
      }; };
      F(`Дерево на ${n} вершинах. Код Прюфера — последовательность из n − 2 = ${n - 2} чисел.`, draw(-1),
        "Код Прюфера — взаимно однозначное соответствие между помеченными деревьями на n вершинах и последовательностями длины n − 2 из чисел 0..n−1. Отсюда формула Кэли: деревьев n^(n−2).");
      for (let t = 0; t < n - 2; t++) {
        const leaf = range(n).find((v) => !removed.has(v) && adj[v].size === 1); const nb = [...adj[leaf]][0];
        code.push(nb); removed.add(leaf); adj[nb].delete(leaf);
        F(`Наименьший лист — ${leaf}, его сосед ${nb} → пишем ${nb}. Удаляем ${leaf}.`, draw(leaf, null, [nb]), t === 0 ? "Вершина v встречается в коде ровно deg(v) − 1 раз: её пишут каждый раз, когда удаляют соседа-лист, кроме последнего раза, когда она сама станет листом." : undefined);
      }
      F(`Код: [${code.join(", ")}]. Осталось одно ребро — его не пишем.`, draw(-1));
      const deg = range(n).map((v) => 1 + code.filter((x) => x === v).length), es = [];
      F(`Декодирование. Степени: deg(v) = 1 + вхождений в код: ${deg.join(" ")}.`, draw(-1, []), "Обратное преобразование: на каждом шаге берём наименьшую вершину степени 1 (лист), соединяем со следующим числом кода и уменьшаем обе степени.");
      for (const x of code) { const leaf = range(n).find((v) => deg[v] === 1); es.push([leaf, x]); deg[leaf]--; deg[x]--; F(`Число кода ${x}: наименьший лист ${leaf} — ребро ${leaf}–${x}.`, draw(-1, es.slice(), [leaf, x])); }
      const last = range(n).filter((v) => deg[v] === 1); es.push(last);
      F(`Последние две вершины степени 1 (${last.join(", ")}) соединяем. Дерево восстановлено.`, draw(-1, es.slice(), last));
      F(`Деревьев на ${n} вершинах: ${n}^${n - 2}. Для произвольного графа число остовов = det любого минора матрицы Кирхгофа (теорема о матрице деревьев).`, draw(-1),
        "Лапласиан L = D − A (степени на диагонали, −1 за ребро). Удаляем любую строку и столбец, считаем определитель (Гаусс по модулю) — O(n³). Обобщение Кэли: лесов из k деревьев с заданными корнями — k·n^(n−k−1).");
    },
  });

  def("euler-path-circuit", {
    kind: "Хирхольцер", input: "0-1 1-2 2-0 0-3 3-4 4-0 1-4 4-2 2-5 5-6 6-2", hint: "рёбра (все степени чётные — цикл; 2 нечётные — путь)",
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
    kind: "двоичные подъёмы", input: "-1 0 0 1 1 2 2 3 4 4 6 7 9 | 11 12, 7 10, 8 9", hint: "parent[] | запросы u v через запятую",
    run(inp, F) {
      const [t0, q0] = inp.split("|"); const par = parseTree(t0), n = par.length;
      const QS = (q0 || "11 12").split(",").map((q) => nums(q)).filter((q) => q.length === 2).slice(0, 3).map((q) => q.map((x) => Math.max(0, Math.min(n - 1, Math.trunc(x)))));
      const dep = par.map(() => 0); const k = kidsOf(par); (function d(x, h) { dep[x] = h; k[x].forEach((c) => d(c, h + 1)); })(par.indexOf(-1), 0);
      const LOG = Math.max(2, Math.ceil(Math.log2(n))), up = range(LOG).map(() => Array(n).fill(0)); par.forEach((p, i) => (up[0][i] = p < 0 ? i : p)); for (let j = 1; j < LOG; j++) for (let i = 0; i < n; i++) up[j][i] = up[j - 1][up[j - 1][i]];
      const draw = (lv, a, b, qu) => (g) => {
        I.title(g, "up[j][v] — предок на 2^j выше (корень ссылается сам на себя)");
        I.tree(g, treeObj(par, (x) => ({ fill: x === a || x === b ? "black" : qu && qu.includes(x) ? "hatch" : undefined, sub: "d" + dep[x] })), { x: 20, y: 50, w: 460, h: 300, r: 15 });
        I.table(g, up.map((r, j) => (j <= lv ? r.slice() : r.map(() => ""))), { x: 520, y: 70, cw: Math.min(22, 290 / n), ch: 30, rowHead: range(LOG).map((j) => "2^" + j), colHead: range(n), size: 10, marks: Object.fromEntries([a, b].filter((x) => x >= 0).flatMap((x) => range(LOG).map((j) => [j + "," + x, "dots"]))) });
      };
      F("Двоичные подъёмы: для каждой вершины храним предков на 1, 2, 4, 8, … уровней выше.", draw(-1, -1, -1),
        "Идея как у разреженной таблицы: любой подъём на h уровней раскладывается в сумму степеней двойки (двоичная запись h). Таблица — O(n log n) памяти, запрос — O(log n).");
      for (let j = 0; j < LOG; j++) F(j ? `Уровень 2^${j}: up[${j}][v] = up[${j - 1}][up[${j - 1}][v]] — прыжок на 2^${j} = два прыжка по 2^${j - 1}.` : "Уровень 2^0: up[0][v] = parent[v].", draw(j, -1, -1));
      QS.forEach(([u, v], qi) => {
        F(`Запрос LCA(${u}, ${v}): глубины ${dep[u]} и ${dep[v]}.`, draw(LOG - 1, -1, -1, [u, v]));
        let a = u, b = v; if (dep[a] < dep[b]) [a, b] = [b, a];
        if (dep[a] !== dep[b]) { for (let j = LOG - 1; j >= 0; j--) if (dep[a] - (1 << j) >= dep[b]) { a = up[j][a]; F(`Выравниваем глубины: прыжок на 2^${j} → ${a} (глубина ${dep[a]}).`, draw(LOG - 1, a, b, [u, v])); } }
        else F("Глубины равны — выравнивать не нужно.", draw(LOG - 1, a, b, [u, v]));
        if (a === b) { F(`После выравнивания вершины совпали: LCA = <b>${a}</b> (одна — предок другой).`, draw(LOG - 1, a, a, [u, v])); return; }
        for (let j = LOG - 1; j >= 0; j--) {
          if (up[j][a] !== up[j][b]) { a = up[j][a]; b = up[j][b]; F(`2^${j}: предки различны → прыгаем обоими: ${a}, ${b}.`, draw(LOG - 1, a, b, [u, v]), qi === 0 ? "Прыгаем, только если предки различны: так мы останавливаемся ровно на детях LCA и никогда не «перепрыгиваем» его." : undefined); }
          else F(`2^${j}: предки совпадают (${up[j][a]}) — это общий предок, но, может, не самый низкий. Не прыгаем.`, draw(LOG - 1, a, b, [u, v]));
        }
        F(`${a} и ${b} — дети LCA. LCA(${u}, ${v}) = parent = <b>${par[a]}</b>. Расстояние: ${dep[u]} + ${dep[v]} − 2·${dep[par[a]]} = ${dep[u] + dep[v] - 2 * dep[par[a]]}.`, draw(LOG - 1, par[a], par[a], [u, v]));
      });
      F("O(log n) на запрос. Альтернатива: эйлеров обход + разреженная таблица по глубинам — O(1) на запрос; офлайн — Тарьян с DSU.", draw(LOG - 1, -1, -1));
    },
  });

  def("euler-tour-on-trees", {
    kind: "tin / tout", input: "-1 0 0 1 1 2 2 3 4 4 6 7 9 | 1", hint: "parent[] | вершина v: её поддерево — отрезок",
    run(inp, F) {
      const [t0, q0] = inp.split("|"); const par = parseTree(t0), n = par.length, k = kidsOf(par), v0 = Math.min(n - 1, nums(q0, [1])[0]);
      const tin = Array(n).fill(-1), tout = Array(n).fill(-1), ord = []; let t = 0;
      const draw = (cur, sub) => { const Ti = tin.slice(), To = tout.slice(), O = ord.slice(); return (g) => {
        I.title(g, "Нумеруем вершины в порядке входа DFS: поддерево = отрезок [tin, tout]");
        const inSub = (x) => sub >= 0 && Ti[x] >= Ti[sub] && Ti[x] <= To[sub];
        I.tree(g, treeObj(par, (x) => ({ fill: x === cur ? "black" : inSub(x) ? "hatch" : Ti[x] >= 0 ? "dots" : undefined, sub: Ti[x] >= 0 ? `[${Ti[x]},${To[x] >= 0 ? To[x] : "…"}]` : "" })), { x: 40, y: 50, w: I.W - 80, h: 250, r: 16 });
        I.array(g, range(n).map((i) => (i < O.length ? O[i] : "")), { y: 380, cw: 50, label: "порядок", marks: Object.fromEntries(O.map((x, i) => [i, x === cur ? "black" : inSub(x) ? "hatch" : "white"])) });
      }; };
      F("Запускаем DFS из корня и записываем вершины в порядке входа.", draw(-1, -1),
        "Главное свойство: вершины поддерева v идут в этом порядке подряд — DFS не выходит из v, пока не обойдёт всё её поддерево. Значит, поддерево — это отрезок [tin[v], tout[v]].");
      let first = true;
      (function d(x) { tin[x] = t++; ord.push(x); F(`Вход в ${x}: tin = ${tin[x]}, позиция ${tin[x]} в массиве.`, draw(x, -1)); k[x].forEach(d); tout[x] = t - 1;
        F(`Выход из ${x}: tout = ${tout[x]} — последний номер в поддереве. Поддерево ${x} = [${tin[x]}, ${tout[x]}].`, draw(x, x), first ? "tout = номер последней вершины поддерева. Проверка «u — предок v»: tin[u] ≤ tin[v] ≤ tout[u]." : undefined); first = false; })(par.indexOf(-1));
      F(`Поддерево ${v0} = отрезок [${tin[v0]}, ${tout[v0]}] массива. Сумма/минимум по поддереву → Фенвик или дерево отрезков по этому массиву.`, draw(v0, v0));
      F("Путь от корня: значения кладём +x на позицию tin и −x на позицию tout + 1; сумма префикса до tin[v] = сумма на пути корень → v.", draw(-1, -1),
        "Другой вариант — полный эйлеров обход длины 2n − 1 (вершина пишется при каждом возвращении в неё): LCA = минимум глубины на отрезке между первыми вхождениями.");
    },
  });

  def("heavy-light-decomposition", {
    kind: "тяжёлые пути", input: "-1 0 0 1 1 2 2 3 4 4 6 7 9 | 11 12, 10 8", hint: "parent[] | запросы u v через запятую",
    run(inp, F) {
      const [t0, q0] = inp.split("|"); const par = parseTree(t0), n = par.length, k = kidsOf(par);
      const QS = (q0 || "11 12").split(",").map((q) => nums(q)).filter((q) => q.length === 2).slice(0, 2).map((q) => q.map((x) => Math.max(0, Math.min(n - 1, Math.trunc(x)))));
      const sz = Array(n).fill(0), heavy = Array(n).fill(-1), head = Array(n).fill(-1), pos = Array(n).fill(-1), dep = Array(n).fill(0); const root = par.indexOf(-1);
      const fills = ["hatch", "dots", "cross", "vert", "gray", "light", "white"]; const heads = [];
      const draw = (hl, cur) => { const S = sz.slice(), Hv = heavy.slice(), Hd = head.slice(), Ps = pos.slice(), HS = heads.slice(), H = new Set(hl || []); return (g) => {
        I.title(g, "Тяжёлое ребро — в ребёнка с наибольшим поддеревом (жирные); пути нумеруются подряд");
        const fl = (x) => (H.has(x) || x === cur ? "black" : Hd[x] >= 0 ? fills[HS.indexOf(Hd[x]) % fills.length] : undefined);
        const mk = (x) => ({ id: x, label: x, fill: fl(x), sub: Ps[x] >= 0 ? "pos " + Ps[x] : S[x] ? "sz " + S[x] : "", edgeBold: par[x] >= 0 && Hv[par[x]] === x, ch: k[x].map(mk) });
        I.tree(g, mk(root), { x: 30, y: 50, w: I.W - 60, h: 270, r: 16 });
        const arr = range(n).map((p) => { const x = Ps.indexOf(p); return x >= 0 ? x : ""; });
        I.array(g, arr, { y: 410, cw: 48, label: "pos→v", marks: Object.fromEntries(arr.map((x, p) => [p, x === "" ? "white" : H.has(x) ? "black" : fills[HS.indexOf(Hd[x]) % fills.length]])) });
      }; };
      F("Шаг 1: считаем размеры поддеревьев снизу вверх и выбираем у каждой вершины тяжёлого ребёнка.", draw(),
        "HLD разрезает дерево на вертикальные пути. Ребро в ребёнка с наибольшим поддеревом — тяжёлое, остальные — лёгкие. Спускаясь по лёгкому ребру, размер поддерева уменьшается хотя бы вдвое, поэтому на любом пути ≤ log n лёгких рёбер.");
      const post = []; (function s(x) { k[x].forEach((c) => { dep[c] = dep[x] + 1; s(c); }); post.push(x); })(root);
      const leaves = post.filter((x) => !k[x].length); leaves.forEach((x) => (sz[x] = 1));
      F(`Листья (${leaves.join(", ")}): sz = 1, тяжёлого ребёнка нет.`, draw(leaves));
      post.filter((x) => k[x].length).forEach((x) => { sz[x] = 1; k[x].forEach((c) => { sz[x] += sz[c]; if (heavy[x] < 0 || sz[c] > sz[heavy[x]]) heavy[x] = c; });
        F(`sz[${x}] = 1 + ${k[x].map((c) => sz[c]).join(" + ")} = ${sz[x]}; тяжёлый ребёнок — ${heavy[x]} (sz ${sz[heavy[x]]}).`, draw([], x)); });
      F("Шаг 2: DFS, который сначала идёт в тяжёлого ребёнка. Тогда каждый тяжёлый путь получает подряд идущие позиции.", draw());
      let cur = 0; const paths = [];
      (function d(x, h) { if (h === x) { heads.push(x); paths.push([]); } head[x] = h; pos[x] = cur++; paths[heads.indexOf(h)].push(x); if (heavy[x] >= 0) d(heavy[x], h); k[x].forEach((c) => c !== heavy[x] && d(c, c)); })(root, root);
      const shown = []; head.fill(-1); pos.fill(-1); heads.length = 0;
      paths.forEach((p) => { heads.push(p[0]); p.forEach((x) => { head[x] = p[0]; }); let c0 = shown.length; p.forEach((x) => { pos[x] = c0++; shown.push(x); });
        F(`Путь с головой ${p[0]}: ${p.join(" → ")} — позиции ${pos[p[0]]}..${pos[p[p.length - 1]]}.`, draw(p)); });
      QS.forEach(([u, v], qi) => {
        let a = u, b = v; const hl = new Set();
        F(`Запрос на пути ${u} – ${v}: разбиваем путь на отрезки позиций.`, draw([u, v]));
        while (head[a] !== head[b]) { if (dep[head[a]] < dep[head[b]]) [a, b] = [b, a]; for (let x = a; ; x = par[x]) { hl.add(x); if (x === head[a]) break; }
          F(`Голова ${head[a]} глубже: отрезок [${pos[head[a]]}, ${pos[a]}], затем по лёгкому ребру в ${par[head[a]]}.`, draw([...hl]), qi === 0 ? "Всегда поднимаем ту вершину, чья голова глубже, — иначе можно проскочить LCA." : undefined); a = par[head[a]]; }
        if (dep[a] > dep[b]) [a, b] = [b, a]; for (let x = b; ; x = par[x]) { hl.add(x); if (x === a) break; }
        F(`Теперь на одном пути: последний отрезок [${pos[a]}, ${pos[b]}]. LCA = ${a}.`, draw([...hl]));
      });
      F("Любой путь — O(log n) отрезков, каждый — запрос к дереву отрезков: O(log² n). Поддерево — тоже отрезок [pos, pos + sz − 1].", draw());
    },
  });

  def("centroid-decomposition", {
    kind: "центроиды", input: "0-1 1-2 2-3 3-4 4-5 5-6 3-7 7-8 8-9 1-10 10-11", hint: "рёбра дерева (вершины 0..11)",
    run(inp, F) {
      const E = parseE(inp).filter((e) => e.u < 12 && e.v < 12), n = nOf(E), A = adjU(n, E), pos = layout(n); const removed = new Set(), level = Array(n).fill(-1);
      const fills = ["black", "hatch", "cross", "dots", "gray"];
      const draw = (hl, subs) => { const L = level.slice(), S = subs || {}; return (g) => {
        I.title(g, "Центроид: после удаления все части ≤ n/2. Удаляем и повторяем в частях");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: L[i] >= 0 ? fills[L[i] % fills.length] : hl.has(i) ? "light" : "white", sub: L[i] >= 0 ? "ур. " + L[i] : S[i] !== undefined ? "max " + S[i] : "" })), E.map((e) => ({ ...e, w: undefined, dash: L[e.u] >= 0 || L[e.v] >= 0, gray: L[e.u] >= 0 || L[e.v] >= 0 })));
      }; };
      F("Центроид дерева — вершина, после удаления которой все оставшиеся куски имеют размер ≤ n/2. Он всегда существует.", draw(new Set()),
        "Как найти: подвесить дерево, посчитать размеры поддеревьев, затем идти от корня в ребёнка с поддеревом > n/2, пока такой есть. Остановились — это центроид.");
      const comp = (s) => { const seen = new Set([s]), st = [s]; while (st.length) { const x = st.pop(); A[x].forEach(([y]) => { if (!removed.has(y) && !seen.has(y)) { seen.add(y); st.push(y); } }); } return seen; };
      let first = true;
      const go = (s, lv) => {
        const C = comp(s), N = C.size; let best = s, bestMax = Infinity; const mxs = {};
        for (const c of C) { removed.add(c); let mx = 0; A[c].forEach(([y]) => { if (!removed.has(y) && C.has(y)) mx = Math.max(mx, comp(y).size); }); removed.delete(c); mxs[c] = mx; if (mx < bestMax) { bestMax = mx; best = c; } }
        if (N >= 2) F(`Часть из ${N} вершин: для каждой вершины — размер наибольшего куска после её удаления (подпись «max»).`, draw(C, mxs), first ? "Здесь для наглядности считаем перебором. В коде — один DFS для размеров и спуск к центроиду, O(размер части)." : undefined);
        first = false;
        level[best] = lv; removed.add(best);
        F(`Центроид <b>${best}</b> (наибольший кусок ${bestMax} ≤ ${Math.floor(N / 2)}). Уровень ${lv}. Удаляем его.`, draw(C));
        A[best].forEach(([y]) => { if (!removed.has(y)) cpar[go(y, lv + 1)] = best; });
        return best;
      };
      const cpar = Array(n).fill(-1);
      const croot = go(0, 0);
      F("Дерево центроидов: родитель каждого центроида — центроид, который удалили перед ним (уровнем выше).", (g) => {
        I.title(g, "Дерево центроидов");
        const kd = range(n).map(() => []); cpar.forEach((p, i) => p >= 0 && kd[p].push(i)); const mk = (x) => ({ label: x, fill: fills[level[x] % fills.length], sub: "ур. " + level[x], ch: kd[x].map(mk) });
        I.tree(g, mk(croot), { x: 60, y: 60, w: I.W - 120, h: 320, r: 17 });
      }, "Путь между любыми u и v в исходном дереве проходит через LCA(u, v) в дереве центроидов. Это позволяет отвечать на запросы «ближайшая отмеченная вершина» за O(log n): перебираем предков в дереве центроидов.");
      F(`Глубина дерева центроидов ≤ log₂ n = ${Math.ceil(Math.log2(n))}. Любой путь проходит через центроид наименьшего уровня среди его вершин.`, draw(new Set()),
        "Задачи о путях (число путей длины k, ближайшая отмеченная вершина) решаются так: для каждого центроида считаем пути, проходящие через него, по всем его кускам. Каждая вершина лежит в O(log n) частях — итого O(n log n).");
    },
  });

  def("small-to-large-merging", {
    kind: "слияние множеств", input: "-1 0 0 1 1 2 2 3 4 4 6 7 9 | 1 2 1 3 2 2 1 3 3 1 2 1 2", hint: "parent[] | цвет каждой вершины: число различных цветов в поддереве",
    run(inp, F) {
      const [t0, c0] = inp.split("|"); const par = parseTree(t0), n = par.length, k = kidsOf(par); const col = nums(c0).slice(0, n); while (col.length < n) col.push(1);
      const S = Array(n).fill(null); let moves = 0;
      const draw = (cur, hl) => { const SS = S.map((s) => (s ? [...s].sort().join(",") : null)), M = moves; return (g) => {
        I.title(g, "Над вершиной — её цвет; подпись — множество цветов поддерева");
        I.tree(g, treeObj(par, (x) => ({ label: col[x], fill: x === cur ? "black" : (hl || []).includes(x) ? "hatch" : SS[x] ? "dots" : undefined, sub: SS[x] ? "{" + SS[x] + "}" : "" })), { x: 30, y: 50, w: I.W - 60, h: 330, r: 16 });
        I.text(g, 40, 470, `перенесено элементов: ${M}`, { anchor: "start", size: 14, bold: true });
      }; };
      F("Для каждой вершины хотим знать число различных цветов в её поддереве. Собираем множества снизу вверх.", draw(-1),
        "Наивно — копировать множества всех детей: O(n²) в худшем случае (бамбук). Small-to-large: берём множество самого большого ребёнка как есть и переливаем в него меньшие.");
      const order = []; (function d(x) { k[x].forEach(d); order.push(x); })(par.indexOf(-1));
      const leaves = order.filter((x) => !k[x].length); leaves.forEach((x) => (S[x] = new Set([col[x]])));
      F(`Листья ${leaves.join(", ")}: множество из одного своего цвета.`, draw(-1, leaves));
      let first = true;
      for (const v of order) {
        if (!k[v].length) continue;
        const kids = k[v].slice().sort((a, b) => S[b].size - S[a].size); let big = S[kids[0]];
        F(`Вершина ${v}: самое большое множество у ребёнка ${kids[0]} ({${[...big].sort().join(",")}}) — забираем его без копирования.`, draw(v, [kids[0]]), first ? "Забрать — это O(1): передаём указатель (swap). В C++: swap(S[v], S[big_child])." : undefined);
        first = false;
        for (const c of kids.slice(1)) { const before = moves; S[c].forEach((x) => { big.add(x); moves++; }); F(`Переливаем {${[...S[c]].sort().join(",")}} ребёнка ${c} в большое: перенесено ${moves - before}.`, draw(v, [c])); }
        big.add(col[v]); S[v] = big;
        F(`Добавляем цвет самой ${v} (${col[v]}). Различных цветов в поддереве ${v}: <b>${big.size}</b>.`, draw(v));
      }
      F(`Всего перенесено ${moves} элементов. Каждый элемент переносится только из меньшего множества в большее — его множество хотя бы удваивается, значит ≤ log n раз.`, draw(-1),
        "Итог O(n log n) переносов; с std::set — O(n log² n). Тот же приём — DSU on tree (sack): сохраняем данные тяжёлого ребёнка, лёгкие поддеревья обходим заново.");
    },
  });

  def("virtual-tree", {
    kind: "сжатое дерево", input: "-1 0 0 1 1 2 2 3 4 4 6 7 9 | 7 8 10 12 5", hint: "parent[] | ключевые вершины",
    run(inp, F) {
      const [t0, q0] = inp.split("|"); const par = parseTree(t0), n = par.length, k = kidsOf(par); const keys = [...new Set(nums(q0, [7, 8, 10, 12, 5]).filter((x) => x >= 0 && x < n))].slice(0, 6);
      const tin = Array(n), tout = Array(n), dep = Array(n).fill(0); let t = 0; (function d(x) { tin[x] = t++; k[x].forEach((c) => { dep[c] = dep[x] + 1; d(c); }); tout[x] = t - 1; })(par.indexOf(-1));
      const anc = (x) => { const r = []; while (x >= 0) { r.push(x); x = par[x]; } return r; };
      const lca = (a, b) => { const A = new Set(anc(a)); for (const x of anc(b)) if (A.has(x)) return x; return 0; };
      const isAnc = (a, b) => tin[a] <= tin[b] && tout[b] <= tout[a];
      const drawT = (fillFn, title) => (g) => { I.title(g, title || "Исходное дерево (подпись — tin)"); I.tree(g, treeObj(par, (x) => ({ fill: fillFn(x), sub: "tin " + tin[x] })), { x: 30, y: 50, w: I.W - 60, h: 340, r: 16 }); };
      F(`Ключевые вершины: ${keys.join(", ")}. Нужно дерево, где есть только они и их попарные LCA — с сохранением отношения «предок».`, drawT((x) => (keys.includes(x) ? "black" : undefined)),
        "Если на каждый запрос даётся k вершин и сумма k небольшая, DP по всему дереву на каждый запрос — слишком дорого. Виртуальное дерево имеет ≤ 2k − 1 вершин, и DP на нём — O(k log k).");
      const sorted = keys.slice().sort((a, b) => tin[a] - tin[b]);
      sorted.forEach((x, i) => F(`Сортировка по tin: №${i + 1} — вершина ${x} (tin ${tin[x]}).`, drawT((y) => (y === x ? "black" : sorted.slice(0, i).includes(y) ? "hatch" : keys.includes(y) ? "dots" : undefined))));
      const extra = new Set(sorted);
      for (let i = 0; i + 1 < sorted.length; i++) { const l = lca(sorted[i], sorted[i + 1]); const isNew = !extra.has(l); extra.add(l);
        F(`LCA(${sorted[i]}, ${sorted[i + 1]}) = ${l}${isNew ? " — добавляем" : " — уже есть"}.`, drawT((y) => (y === l ? "black" : y === sorted[i] || y === sorted[i + 1] ? "hatch" : extra.has(y) ? "dots" : undefined)), i === 0 ? "Достаточно LCA соседних в порядке tin: LCA любых двух ключевых совпадает с LCA каких-то соседних." : undefined); }
      const all = [...extra].sort((a, b) => tin[a] - tin[b]);
      F(`Все вершины виртуального дерева по tin: ${all.join(", ")}.`, drawT((y) => (keys.includes(y) ? "black" : extra.has(y) ? "hatch" : undefined)));
      const st = [all[0]], vE = [];
      const drawS = (cur) => { const S = st.slice(), VE = vE.slice(); return (g) => {
        I.title(g, "Строим стеком: в стеке — путь от корня до текущей вершины");
        const kd = {}; all.forEach((x) => (kd[x] = [])); VE.forEach(([p, c]) => kd[p].push(c));
        const mk = (x) => ({ label: x, fill: x === cur ? "black" : keys.includes(x) ? "hatch" : "dots", sub: S.includes(x) ? "стек" : "", ch: kd[x].map(mk) });
        I.tree(g, mk(all[0]), { x: 80, y: 60, w: 520, h: 300, r: 18 });
        I.stack(g, S.map(String), { x: 680, y: 440, w: 80, h: 30, label: "стек" });
      }; };
      F(`Корень виртуального дерева — ${all[0]} (наименьший tin). Кладём в стек.`, drawS(all[0]));
      for (const x of all.slice(1)) { const popped = []; while (!isAnc(st[st.length - 1], x)) popped.push(st.pop()); vE.push([st[st.length - 1], x]); st.push(x);
        F(`${x}: ${popped.length ? `снимаем ${popped.join(", ")} (не предки ${x}); ` : ""}родитель — ${vE[vE.length - 1][0]}, кладём ${x}.`, drawS(x)); }
      const len = vE.reduce((s, [p, c]) => s + dep[c] - dep[p], 0);
      F(`Виртуальное дерево готово: ${all.length} вершин. Пример DP: суммарная длина рёбер = ${len} — столько рёбер исходного дерева соединяют ключевые вершины.`, drawS(-1),
        "Рёбрам виртуального дерева дают вес — длину пути в исходном (разность глубин). На нём запускают любую DP задачи (например, минимальная стоимость разрезать рёбра, чтобы отделить ключевые вершины от корня).");
    },
  });

  def("tree-diameter-center-isomorphism", {
    kind: "два BFS", input: "0-1 1-2 2-3 1-4 4-5 5-6 4-7 7-8 0-9 9-10 6-11", hint: "рёбра дерева (вершины 0..11)",
    run(inp, F) {
      const E = parseE(inp).filter((e) => e.u < 12 && e.v < 12), n = nOf(E), A = adjU(n, E), pos = layout(n);
      const draw = (d, hl, path, subs) => (g) => {
        I.title(g, "Диаметр дерева двумя обходами; центр; канонические коды");
        const P = new Set(path || []);
        I.graph(g, pos.map((p, i) => ({ ...p, fill: hl.includes(i) ? "black" : P.has(i) ? "hatch" : d && d[i] >= 0 ? "dots" : "white", sub: subs ? subs[i] ?? "" : d && d[i] >= 0 ? "d=" + d[i] : "" })), E.map((e) => ({ ...e, w: undefined, bold: P.has(e.u) && P.has(e.v) })));
      };
      const bfs = (s, tag) => { const d = Array(n).fill(-1), p = Array(n).fill(-1); d[s] = 0; let layer = [s], L = 0;
        F(`BFS из ${s}: слой 0 — {${s}}.`, draw(d.slice(), [s]), tag);
        while (true) { const nx = []; layer.forEach((x) => A[x].forEach(([y]) => { if (d[y] < 0) { d[y] = d[x] + 1; p[y] = x; nx.push(y); } })); if (!nx.length) break; L++; layer = nx; F(`BFS из ${s}: слой ${L} — {${nx.join(", ")}}.`, draw(d.slice(), nx)); }
        return [d, p]; };
      const [d0] = bfs(0, "Диаметр — самый длинный путь в дереве. Утверждение: самая дальняя вершина от любой вершины — конец какого-то диаметра. Поэтому хватает двух обходов.");
      const a = d0.indexOf(Math.max(...d0));
      F(`Самая дальняя от 0 — <b>${a}</b> (d = ${d0[a]}). Она обязательно конец некоторого диаметра.`, draw(d0, [a]));
      const [d1, p1] = bfs(a);
      const b = d1.indexOf(Math.max(...d1)); const path = []; for (let x = b; x >= 0; x = p1[x]) path.push(x);
      F(`Самая дальняя от ${a} — ${b}. Диаметр = <b>${d1[b]}</b>, путь ${path.join("–")}.`, draw(d1, [a, b], path), "Работает только с неотрицательными весами рёбер. Для отрицательных — DP по дереву: для каждой вершины две самые длинные ветви вниз.");
      const c = path.length % 2 ? [path[(path.length - 1) / 2]] : [path[path.length / 2 - 1], path[path.length / 2]];
      F(`Центр — середина диаметра: ${c.join(" и ")}. Эксцентриситет центра = ⌈${d1[b]}/2⌉ = ${Math.ceil(d1[b] / 2)}.`, draw(null, c, path), "Центр минимизирует максимальное расстояние до остальных вершин. Центров один или два (тогда они соседи). Другой способ найти — снимать листья слоями.");
      const root = c[0], parr = Array(n).fill(-1), dep = Array(n).fill(0), ordr = []; (function d(x, p) { parr[x] = p; ordr.push(x); A[x].forEach(([y]) => y !== p && (dep[y] = dep[x] + 1, d(y, x))); })(root, -1);
      const ids = new Map(), code = Array(n).fill(null);
      F(`Изоморфизм: подвешиваем за центр ${root} и даём каждому поддереву канонический номер снизу вверх.`, draw(null, [root], null, {}), "AHU: номер поддерева = номер отсортированного списка номеров детей. Одинаковые поддеревья получают одинаковые номера. Два дерева изоморфны ⇔ совпадают номера корней (при двух центрах пробуем оба).");
      const maxD = Math.max(...dep);
      for (let L = maxD; L >= 0; L--) { const lv = ordr.filter((x) => dep[x] === L);
        lv.forEach((x) => { const key = A[x].filter(([y]) => y !== parr[x]).map(([y]) => code[y]).sort((p, q) => p - q).join(","); if (!ids.has(key)) ids.set(key, ids.size); code[x] = ids.get(key); });
        F(`Глубина ${L}: ${lv.map((x) => `${x} → #${code[x]}`).join(", ")}.`, draw(null, lv, null, Object.fromEntries(range(n).filter((x) => code[x] !== null).map((x) => [x, "#" + code[x]])))); }
      F(`Канонический номер дерева — #${code[root]}. Всего разных форм поддеревьев: ${ids.size}. O(n log n) с сортировкой.`, draw(null, [root], null, Object.fromEntries(range(n).map((x) => [x, "#" + code[x]]))));
    },
  });

  def("dominator-tree", {
    kind: "доминаторы", input: "0>1 0>2 1>3 2>3 3>4 4>5 4>6 5>7 6>7 7>3 2>6 7>8", hint: "дуги u>v; исток 0",
    run(inp, F) {
      const E = parseE(inp).filter((e) => e.u < 12 && e.v < 12), n = nOf(E), pos = layout(n); const pred = range(n).map(() => []); E.forEach((e) => pred[e.v].push(e.u));
      let dom = range(n).map((v) => (v === 0 ? new Set([0]) : new Set(range(n))));
      const fmt = (s) => (s.size === n ? "все" : "{" + [...s].sort((a, b) => a - b).join(",") + "}");
      const draw = (v, idomShow) => { const D = dom.map((s) => new Set(s)); return (g) => {
        I.title(g, "dom(v) — вершины, через которые проходит любой путь из 0 в v");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: i === v ? "black" : v >= 0 && D[v].has(i) ? "hatch" : "white", sub: idomShow ? (idomShow[i] >= 0 ? "idom " + idomShow[i] : "") : fmt(D[i]) })), E.map((e) => ({ ...e, dir: true, w: undefined, curve: E.some((f) => f.u === e.v && f.v === e.u) ? 16 : 0 })));
      }; };
      F("u доминирует v, если любой путь из истока 0 в v проходит через u. Сначала считаем dom(0) = {0}, для остальных — «все вершины».", draw(-1),
        "Итеративный алгоритм: dom(v) = {v} ∪ ⋂ dom(p) по всем предшественникам p. Повторяем, пока множества меняются. Для учебных графов этого хватает; на контесте — Ленгауэр–Тарьян за O(m α(n)).");
      let changed = true, it = 0, first = true;
      while (changed && it < 6) { changed = false; it++;
        for (let v = 1; v < n; v++) { let s = null; for (const p of pred[v]) s = s ? new Set([...s].filter((x) => dom[p].has(x))) : new Set(dom[p]); s = s || new Set(); s.add(v);
          if (s.size !== dom[v].size) { dom[v] = s; changed = true; F(`Итерация ${it}, вершина ${v}: пересечение dom по предкам ${pred[v].join(", ")} плюс сама ${v} → ${fmt(s)}.`, draw(v), first ? "Пересечение: вершина доминирует v, только если она доминирует всех, откуда можно прийти в v." : undefined); first = false; } }
        F(`Итерация ${it} закончена: ${changed ? "были изменения — ещё круг" : "изменений нет — множества окончательны"}.`, draw(-1)); }
      const idom = range(n).map((v) => { if (!v) return -1; const ds = [...dom[v]].filter((x) => x !== v); return ds.find((d) => ds.every((o) => dom[d].has(o))) ?? 0; });
      range(1, n).forEach((v) => F(`idom(${v}) = ${idom[v]} — ближайший строгий доминатор (его доминируют все остальные из ${fmt(new Set([...dom[v]].filter((x) => x !== v)))}).`, draw(v, idom.map((x, i) => (i <= v ? x : -1)))));
      F("Рёбра idom(v) → v образуют дерево доминаторов. Вершина u доминирует v ⇔ u — предок v в этом дереве.", (g) => {
        I.title(g, "Дерево доминаторов");
        const kd = range(n).map(() => []); idom.forEach((p, i) => p >= 0 && kd[p].push(i)); const mk = (x) => ({ label: x, ch: kd[x].map(mk) });
        I.tree(g, mk(0), { x: 120, y: 60, w: 580, h: 320, r: 18 });
      }, "Применения: «какие вершины обязательно пройти», критические рёбра и вершины в потоках управления, задачи вида «удаление какой вершины отрезает v от истока».");
    },
  });

  def("games-on-graphs", {
    kind: "ретроанализ", input: "0>1 0>2 1>3 1>4 2>4 2>5 3>6 4>6 4>7 5>7 5>8 6>9 7>9 7>10 8>10 9>11 10>11 8>5", hint: "дуги u>v: ход из u в v; кто не может ходить — проиграл",
    run(inp, F) {
      const E = parseE(inp).filter((e) => e.u < 12 && e.v < 12), n = nOf(E), pos = layout(n); const out = range(n).map(() => 0), pred = range(n).map(() => []);
      E.forEach((e) => { out[e.u]++; pred[e.v].push(e.u); });
      const res = Array(n).fill(0), cnt = out.slice(), q = [];
      const draw = (cur, from) => { const R = res.slice(), C = cnt.slice(); return (g) => {
        I.title(g, "Ретроанализ: чёрные — проигрышные (L), штриховка — выигрышные (W), белые — ничья/неизвестно");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: R[i] === -1 ? "black" : R[i] === 1 ? "hatch" : "white", sub: R[i] === -1 ? "L" : R[i] === 1 ? "W" : "ходов " + C[i], ring: i === cur || i === from })), E.map((e) => ({ ...e, dir: true, w: undefined, bold: e.u === cur && e.v === from, curve: E.some((f) => f.u === e.v && f.v === e.u) ? 16 : 0 })));
        side(g, ["очередь:", q.join(" ") || "пусто"]);
      }; };
      F("Игра: фишка в вершине, игроки по очереди сдвигают её по дуге. Кто не может сходить — проиграл. Для каждой вершины ищем исход для того, кто ходит.", draw(-1),
        "В графе могут быть циклы, поэтому обычная рекурсия не подходит. Ретроанализ идёт с конца: от известных позиций к их предшественникам, как BFS по обратным дугам.");
      for (let v = 0; v < n; v++) if (!out[v]) { res[v] = -1; q.push(v); }
      F(`Вершины без ходов (${q.join(", ")}) — проигрыш (L). Кладём их в очередь.`, draw(-1));
      let fw = true, fl = true;
      while (q.length) {
        const v = q.shift();
        for (const u of pred[v]) {
          if (res[u]) { F(`Дуга ${u}→${v}: исход ${u} уже известен (${res[u] === 1 ? "W" : "L"}) — пропускаем.`, draw(u, v)); continue; }
          if (res[v] === -1) { res[u] = 1; q.push(u); F(`Из ${u} есть ход в проигрышную ${v} → ${u} <b>выигрышная</b>.`, draw(u, v), fw ? "Позиция выигрышная, если есть хотя бы один ход в проигрышную для соперника." : undefined); fw = false; }
          else if (--cnt[u] === 0) { res[u] = -1; q.push(u); F(`Ход ${u}→${v} ведёт в выигрышную, и это был последний ход из ${u} → ${u} <b>проигрышная</b>.`, draw(u, v), fl ? "Позиция проигрышная, если все ходы ведут в выигрышные. Считаем для каждой вершины, сколько ходов ещё не «опровергнуто»; дошло до 0 — проигрыш." : undefined); fl = false; }
          else F(`Ход ${u}→${v} ведёт в выигрышную — плохой ход. У ${u} осталось непроверенных ходов: ${cnt[u]}.`, draw(u, v));
        }
      }
      F("Неразмеченные вершины — ничья: оба игрока могут вечно избегать проигрыша, ходя по циклу. O(n + m).", draw(-1),
        "Для игр на DAG без ничьих — обычная DP в обратном топологическом порядке. Для суммы игр нужны числа Гранди (глава 11).");
    },
  });
})();

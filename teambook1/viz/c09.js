// Chapter 9: flows and matchings
(function () {
  const I = Ink, { def, nums, range, edges: parseE } = V;
  // network layout: 0 = s (left), n-1 = t (right), others in two/three columns
  const NETP = { 6: [[0, 50], [33, 15], [33, 85], [66, 15], [66, 85], [100, 50]], 7: [[0, 50], [30, 10], [30, 50], [30, 90], [70, 20], [70, 80], [100, 50]], 8: [[0, 50], [25, 15], [25, 85], [50, 50], [75, 15], [75, 85], [60, 95], [100, 50]] };
  const netPos = (n) => V.place(NETP[n] || V.circ(n, 50, 50, 45).map((p) => [p.x, p.y]), { x: 60, y: 60, w: 560, h: 340 }).map((p, i) => ({ ...p, label: i === 0 ? "s" : i === n - 1 ? "t" : i }));
  const nOf = (E) => Math.max(0, ...E.flatMap((e) => [e.u, e.v])) + 1;

  def("maximum-flow-dinic", {
    kind: "сеть", input: "0>1:10 0>2:8 1>2:3 1>3:6 2>3:4 2>5:7 3>4:5 3>7:6 5>4:4 4>7:9 5>6:5 6>7:6", hint: "дуги u>v:пропускная способность; s = 0, t = последняя",
    run(inp, F) {
      const E0 = parseE(inp).map((e) => ({ ...e, w: Math.max(0, e.w ?? 1) })), n = nOf(E0), pos = netPos(n), s = 0, t = n - 1;
      const g = range(n).map(() => []), E = [];
      E0.forEach((e) => { g[e.u].push(E.length); E.push({ to: e.v, cap: e.w, f: 0 }); g[e.v].push(E.length); E.push({ to: e.u, cap: 0, f: 0 }); });
      let flow = 0;
      const draw = (lvl, path, cut, bott) => { const fl = E.map((e) => e.f), F0 = flow, C = cut ? new Set(cut) : null; return (gr) => {
        I.title(gr, "Подписи рёбер: поток / пропускная способность. Под вершиной — уровень BFS");
        I.graph(gr, pos.map((p, i) => ({ ...p, fill: C ? (C.has(i) ? "black" : "white") : i === s || i === t ? "black" : path && path.includes(i) ? "hatch" : lvl && lvl[i] >= 0 ? "dots" : "white", sub: lvl && lvl[i] >= 0 ? "ур." + lvl[i] : "" })),
          E0.map((e, k) => ({ u: e.u, v: e.v, dir: true, label: `${fl[2 * k]}/${e.w}`, bold: C ? C.has(e.u) && !C.has(e.v) : fl[2 * k] > 0 || (bott === k), dash: C ? C.has(e.u) && !C.has(e.v) ? "6 4" : null : lvl && !(lvl[e.v] === lvl[e.u] + 1) ? "4 4" : null, gray: !C && lvl && !(lvl[e.v] === lvl[e.u] + 1) })), { r: 20 });
        I.text(gr, 660, 90, "поток = " + F0, { anchor: "start", size: 18, bold: true });
      }; };
      F("Максимальный поток из s в t: сколько «воды» можно прогнать по трубам с ограниченной пропускной способностью.", draw(null),
        "Остаточная сеть: у ребра с потоком f из c остаётся c − f «вперёд» и f «назад» (поток можно отменить). Поток максимален ⇔ в остаточной сети нет пути s → t.");
      let firstP = true;
      for (let phase = 1; phase < 10; phase++) {
        const lvl = Array(n).fill(-1); lvl[s] = 0; let layer = [s], L = 0;
        F(`Фаза ${phase}: BFS по остаточной сети из s. Уровень 0 — {s}.`, draw(lvl.slice()), phase === 1 ? "Диниц ищет пути только по рёбрам «уровень k → k + 1». Так все найденные пути — кратчайшие, а после фазы расстояние до t строго растёт: фаз ≤ V." : undefined);
        while (layer.length) { const nx = []; layer.forEach((v) => g[v].forEach((id) => { if (E[id].cap - E[id].f > 0 && lvl[E[id].to] < 0) { lvl[E[id].to] = lvl[v] + 1; nx.push(E[id].to); } })); if (!nx.length) break; L++; layer = nx;
          F(`Фаза ${phase}: уровень ${L} — {${nx.map((x) => (x === t ? "t" : x)).join(", ")}}.`, draw(lvl.slice())); }
        if (lvl[t] < 0) { F(`Фаза ${phase}: t недостижим в остаточной сети — поток максимален.`, draw(lvl)); break; }
        const it = Array(n).fill(0);
        const dfs = (v, pushed, path, ids) => { if (v === t) return [pushed, path, ids]; for (; it[v] < g[v].length; it[v]++) { const id = g[v][it[v]], e = E[id]; if (lvl[e.to] === lvl[v] + 1 && e.cap - e.f > 0) { const r = dfs(e.to, Math.min(pushed, e.cap - e.f), [...path, e.to], [...ids, id]); if (r) { e.f += r[0]; E[id ^ 1].f -= r[0]; return r; } } } return null; };
        let r;
        while ((r = dfs(s, Infinity, [s], []))) {
          flow += r[0];
          const b = r[2].find((id) => E[id].cap - E[id].f === 0 && !(id & 1)); const bk = b !== undefined ? b >> 1 : -1;
          F(`Путь ${r[1].map((x) => (x === s ? "s" : x === t ? "t" : x)).join("→")}: узкое место ${r[0]}${bk >= 0 ? ` (ребро ${E0[bk].u}→${E0[bk].v} насыщено)` : ""}. Поток = ${flow}.`, draw(lvl, r[1], null, bk),
            firstP ? "DFS помнит для каждой вершины указатель на первое ещё не «мёртвое» ребро (it[v]). Тупиковые рёбра больше не просматриваются — это даёт O(VE) на фазу." : undefined);
          firstP = false;
        }
        F(`Фаза ${phase}: путей по уровням больше нет — блокирующий поток найден. Пересчитываем уровни.`, draw(null));
      }
      const seen = new Set([s]), q = [s]; while (q.length) { const v = q.shift(); g[v].forEach((id) => { if (E[id].cap - E[id].f > 0 && !seen.has(E[id].to)) { seen.add(E[id].to); q.push(E[id].to); } }); }
      const cutE = E0.filter((e) => seen.has(e.u) && !seen.has(e.v));
      F(`Минимальный разрез: вершины, достижимые из s в остаточной сети (чёрные), против остальных. Рёбра разреза: ${cutE.map((e) => `${e.u}→${e.v}`).join(", ")}; сумма ${cutE.reduce((a, e) => a + e.w, 0)}.`, draw(null, null, [...seen]),
        "Теорема Форда–Фалкерсона: максимальный поток = минимальный разрез. Все рёбра разреза насыщены, а обратные ему — пусты.");
      F(`Максимальный поток = <b>${flow}</b>. Диниц: O(V²E), на единичных сетях O(E√V).`, draw(null), "Эдмондс–Карп пускает по одному кратчайшему пути (BFS) — O(VE²). С масштабированием пропускных способностей — O(E² log C).");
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
        if (u !== undefined) { const d = Math.min(ex[v], cap[v][u] - f[v][u]); f[v][u] += d; f[u][v] -= d; ex[v] -= d; ex[u] += d; F(`push: ${v} → ${u} на ${d} (вниз ровно на 1 уровень).`, draw(v)); }
        else { const mh = Math.min(...range(n).filter((x) => cap[v][x] - f[v][x] > 0).map((x) => h[x])); h[v] = mh + 1; F(`relabel: из ${v} некуда толкать вниз — поднимаем h(${v}) до ${h[v]}.`, draw(v)); }
      }
      F(`Избытков не осталось: поток = <b>${ex[t]}</b>. Выбор наибольшей высоты + gap-эвристика дают O(V²√E) — быстро на плотных сетях.`, draw(-1));
    },
  });

  def("flows-with-lower-bounds", {
    kind: "преобразование сети", input: "",
    run(_, F) {
      const names = ["s", "a", "b", "c", "t", "S'", "T'"];
      const pos = V.place([[0, 50], [35, 15], [35, 85], [70, 50], [100, 50]], { x: 80, y: 100, w: 480, h: 290 }).map((p, i) => ({ ...p, label: names[i] }));
      const P2 = [...pos, { x: 320, y: 40, label: "S'" }, { x: 320, y: 450, label: "T'" }];
      const E = [{ u: 0, v: 1, l: 2, c: 5 }, { u: 0, v: 2, l: 0, c: 4 }, { u: 1, v: 3, l: 3, c: 6 }, { u: 2, v: 3, l: 1, c: 3 }, { u: 3, v: 4, l: 0, c: 9 }, { u: 1, v: 2, l: 0, c: 2 }];
      const N = 7, cap = range(N).map(() => Array(N).fill(0)), fl = range(N).map(() => Array(N).fill(0));
      F("Каждое ребро: поток должен лежать в [l, c]. Обычный поток умеет только [0, c].", (g) => { I.title(g, "Исходная сеть, подписи [l, c]"); I.graph(g, pos, E.map((e) => ({ ...e, dir: true, label: `[${e.l},${e.c}]`, bold: e.l > 0 }))); },
        "Нижняя граница l — «по этому ребру обязательно должно течь хотя бы l». Пример: каждый маршрут должен перевезти минимум груза. Сначала ищем хоть какой-нибудь допустимый поток, потом — максимальный.");
      const dem = Array(5).fill(0), done = [];
      E.forEach((e, i) => { dem[e.v] += e.l; dem[e.u] -= e.l; cap[e.u][e.v] += e.c - e.l; done.push(i); const D = dem.slice(), Dn = done.slice();
        F(`Ребро ${names[e.u]}→${names[e.v]} [${e.l}, ${e.c}]: ${e.l ? `сразу пускаем ${e.l} обязательных единиц — остаток ${e.c - e.l}; d(${names[e.v]}) += ${e.l}, d(${names[e.u]}) −= ${e.l}` : `нижняя граница 0 — просто ёмкость ${e.c}`}.`, (g) => {
          I.title(g, "Вычитаем l: ребро → [0, c − l], у вершин дисбаланс d");
          I.graph(g, pos.map((p, k) => ({ ...p, sub: "d=" + D[k], fill: D[k] > 0 ? "hatch" : D[k] < 0 ? "dots" : "white" })), E.map((x, k) => ({ ...x, dir: true, label: Dn.includes(k) ? x.c - x.l : `[${x.l},${x.c}]`, bold: k === i })));
        }, i === 0 ? "d(v) = Σ l входящих − Σ l исходящих. Если d > 0, в v «втекло» обязательного больше, чем вытекает, — этот избыток надо куда-то отправить." : undefined); });
      const D = dem.reduce((a, x) => a + Math.max(0, x), 0);
      cap[4][0] = 99;
      const auxE = () => { const r = E.map((e) => ({ u: e.u, v: e.v, dir: true, k: "e" })); r.push({ u: 4, v: 0, dir: true, curve: 60, k: "ts" }); dem.forEach((d, i) => { if (d > 0) r.push({ u: 5, v: i, dir: true, k: "S" }); if (d < 0) r.push({ u: i, v: 6, dir: true, k: "T" }); }); return r; };
      F("Добавляем ребро t → s с ёмкостью ∞: теперь любой поток s → t можно «замкнуть» в циркуляцию.", (g) => { I.title(g, "Циркуляция"); I.graph(g, pos, E.map((e) => ({ ...e, dir: true, label: e.c - e.l })).concat([{ u: 4, v: 0, dir: true, label: "∞", curve: 60, bold: true }])); });
      dem.forEach((d, i) => { if (!d) return; if (d > 0) cap[5][i] = d; else cap[i][6] = -d;
        F(d > 0 ? `d(${names[i]}) = ${d} > 0: ребро S' → ${names[i]} ёмкости ${d} — новый исток «выдаёт» этот избыток.` : `d(${names[i]}) = ${d} < 0: ребро ${names[i]} → T' ёмкости ${-d} — новый сток «забирает» недостаток.`, (g) => {
          I.title(g, "Вспомогательная сеть: S' и T'");
          I.graph(g, P2.map((p, k) => ({ ...p, fill: k === i || k === (d > 0 ? 5 : 6) ? "black" : "white" })), auxE().map((e) => ({ ...e, label: e.k === "ts" ? "∞" : cap[e.u][e.v] || "" })));
        }); });
      const drawA = (path) => { const Fl = fl.map((r) => r.slice()); return (g) => {
        I.title(g, "Поток S' → T' (поток / ёмкость)");
        const P = new Set(); (path || []).forEach((x, k) => k && P.add(path[k - 1] + "," + x));
        I.graph(g, P2.map((p, k) => ({ ...p, fill: (path || []).includes(k) ? "hatch" : "white" })), auxE().map((e) => ({ ...e, label: `${Math.max(0, Fl[e.u][e.v])}/${e.k === "ts" ? "∞" : cap[e.u][e.v]}`, bold: P.has(e.u + "," + e.v) })));
      }; };
      const ek = (S, T, tag) => { let tot = 0; for (let it = 0; it < 12; it++) { const pr = Array(N).fill(-1); pr[S] = S; const q = [S]; while (q.length) { const x = q.shift(); for (let y = 0; y < N; y++) if (pr[y] < 0 && cap[x][y] - fl[x][y] > 0) { pr[y] = x; q.push(y); } } if (pr[T] < 0) break;
        const path = [T]; let b = Infinity; for (let y = T; y !== S; y = pr[y]) { b = Math.min(b, cap[pr[y]][y] - fl[pr[y]][y]); path.unshift(pr[y]); } for (let y = T; y !== S; y = pr[y]) { fl[pr[y]][y] += b; fl[y][pr[y]] -= b; } tot += b;
        F(`${tag}: путь ${path.map((x) => names[x]).join("→")}, пускаем ${b}.`, drawA(path)); } return tot; };
      const got = ek(5, 6, "Поток S'→T'");
      F(`Поток S' → T' = ${got}, нужно ${D}. ${got === D ? "Все рёбра из S' насыщены — <b>допустимый поток существует</b>." : "Не все насыщены — допустимого потока нет."}`, drawA(null),
        "Если рёбра из S' насыщены, то каждая вершина получила ровно свой недостающий баланс — значит, вместе с обязательными l единицами все законы сохранения выполнены.");
      const base = fl[4][0];
      F(`Поток по ребру t → s = ${base} — это величина найденного допустимого потока s → t. Удаляем t → s, S', T'.`, drawA(null));
      cap[4][0] = 0; fl[4][0] = 0; fl[0][4] = 0; for (let i = 0; i < 5; i++) { cap[5][i] = cap[i][6] = 0; fl[5][i] = fl[i][5] = fl[i][6] = fl[6][i] = 0; }
      const extra = ek(0, 4, "Доталкиваем s→t");
      F(`Доталкиваем по остаточной сети s → t: ещё ${extra}. Максимальный поток с нижними границами = ${base} + ${extra} = <b>${base + extra}</b>.`, (g) => {
        I.title(g, "Ответ: поток на ребре = l + поток во вспомогательной сети");
        I.graph(g, pos, E.map((e) => ({ ...e, dir: true, label: `${e.l + Math.max(0, fl[e.u][e.v])} ∈ [${e.l},${e.c}]`, bold: e.l + fl[e.u][e.v] > 0 })));
      }, "Минимальный поток — наоборот: из допустимого «откачиваем» t → s. Циркуляция без s и t — то же без ребра t → s. Всё — один-два запуска обычного потока.");
    },
  });

  def("minimum-cost-flow", {
    kind: "кратчайшие пути", input: "0>1:4:2 0>2:3:1 1>2:2:1 1>3:3:4 2>3:2:2 2>5:3:3 3>4:3:1 3>7:2:6 5>4:2:2 4>7:4:2 5>6:3:1 6>7:3:3", hint: "дуги u>v:cap:cost (вершина 0 — s, последняя — t)",
    run(inp, F) {
      const E0 = inp.split(/\s+/).map((t) => t.match(/^(\d+)>(\d+):(\d+):(-?\d+)$/)).filter(Boolean).map((m) => ({ u: +m[1], v: +m[2], c: +m[3], w: +m[4] }));
      const n = nOf(E0), s = 0, t = n - 1, pos = netPos(n); const E = [], g = range(n).map(() => []);
      E0.forEach((e) => { g[e.u].push(E.length); E.push({ to: e.v, cap: e.c, cost: e.w, f: 0 }); g[e.v].push(E.length); E.push({ to: e.u, cap: 0, cost: -e.w, f: 0 }); });
      let flow = 0, cost = 0;
      const draw = (path, d) => { const fl = E.map((e) => e.f), Fl = flow, C = cost; return (gr) => {
        I.title(gr, "Подписи: поток/cap, цена за единицу");
        I.graph(gr, pos.map((p, i) => ({ ...p, fill: path && path.includes(i) ? "hatch" : i === s || i === t ? "black" : "white", sub: d && d[i] < Infinity ? "d=" + d[i] : d ? "∞" : "" })), E0.map((e, k) => ({ u: e.u, v: e.v, dir: true, label: `${fl[2 * k]}/${e.c}, $${e.w}`, bold: fl[2 * k] > 0 || (path && path.some((x, j) => j && path[j - 1] === e.u && x === e.v)) })), { r: 20 });
        I.text(gr, 650, 90, `поток ${Fl}`, { anchor: "start", size: 16, bold: true }); I.text(gr, 650, 115, `стоимость ${C}`, { anchor: "start", size: 16, bold: true });
      }; };
      F("У каждого ребра есть ёмкость и цена за единицу потока. Нужен максимальный поток минимальной стоимости.", draw(null, null),
        "Алгоритм последовательных кратчайших путей: каждый раз ищем самый дешёвый путь s → t в остаточной сети и пускаем по нему максимум. Обратное ребро имеет цену −cost — «отмена» потока возвращает деньги.");
      F("В остаточной сети появятся рёбра с отрицательной ценой, поэтому кратчайший путь ищем Беллманом–Фордом (или Дейкстрой с потенциалами).", draw(null, null));
      for (let it = 0; it < 8; it++) {
        const d = Array(n).fill(Infinity), pe = Array(n).fill(-1); d[s] = 0;
        for (let k = 0; k < n; k++) for (let v = 0; v < n; v++) if (d[v] < Infinity) for (const id of g[v]) { const e = E[id]; if (e.cap - e.f > 0 && d[v] + e.cost < d[e.to]) { d[e.to] = d[v] + e.cost; pe[e.to] = id; } }
        if (d[t] === Infinity) { F(`Итерация ${it + 1}: t недостижим из s в остаточной сети — поток максимален.`, draw(null, d)); break; }
        F(`Итерация ${it + 1}: цены кратчайших путей от s (подписи d). До t — ${d[t]}.`, draw(null, d.slice()), it === 0 ? "Ключевой инвариант: если каждый раз идти по самому дешёвому пути, текущий поток всегда минимальной стоимости для своей величины (в остаточной сети нет отрицательных циклов)." : undefined);
        let push = Infinity, path = [t]; for (let v = t; v !== s; v = E[pe[v] ^ 1].to) { push = Math.min(push, E[pe[v]].cap - E[pe[v]].f); path.unshift(E[pe[v] ^ 1].to); }
        const back = path.some((x, j) => j && !E0.some((e) => e.u === path[j - 1] && e.v === x));
        F(`Путь ${path.map((x) => (x === s ? "s" : x === t ? "t" : x)).join("→")} цены ${d[t]}${back ? " (идёт по обратному ребру — частично отменяет старый поток)" : ""}. Узкое место — ${push}.`, draw(path, d.slice()));
        for (let v = t; v !== s; v = E[pe[v] ^ 1].to) { E[pe[v]].f += push; E[pe[v] ^ 1].f -= push; }
        flow += push; cost += push * d[t];
        F(`Пускаем ${push} единиц: стоимость += ${push}·${d[t]} = ${push * d[t]}. Итог: поток ${flow}, стоимость ${cost}.`, draw(path, null));
      }
      F("Проверка оптимальности: в остаточной сети нет цикла отрицательной стоимости — иначе по нему можно было бы пустить поток и стать дешевле.", draw(null, null),
        "Это критерий: поток данной величины имеет минимальную стоимость ⇔ в остаточной сети нет отрицательных циклов. Отсюда и альтернатива — алгоритм вычёркивания циклов.");
      F(`Минимальная стоимость = <b>${cost}</b> при максимальном потоке ${flow}. Цены путей не убывали — признак оптимальности.`, draw(null, null),
        "С потенциалами Джонсона h(v) = d(v) с прошлой итерации все приведённые цены неотрицательны — можно Дейкстру: O(F · m log n). Если нужен поток величины K, а не максимальный, — останавливаемся, когда пустили K.");
    },
  });

  def("assignment-problem", {
    kind: "матрица стоимостей", input: "9 2 7 8 6; 6 4 3 7 5; 5 8 1 8 7; 7 6 9 4 3; 4 5 6 2 8", hint: "квадратная матрица cost[работник][работа]",
    run(inp, F) {
      const A = inp.split(";").map((r) => nums(r)).filter((r) => r.length).slice(0, 6); const n = A.length;
      const INF = 1e18, u = Array(n + 1).fill(0), v = Array(n + 1).fill(0), p = Array(n + 1).fill(0), way = Array(n + 1).fill(0);
      const matchMarks = () => { const m = {}; for (let j = 1; j <= n; j++) if (p[j]) m[`${p[j] - 1},${j - 1}`] = "black"; return m; };
      const draw = (extra) => { const U = u.slice(1), Vv = v.slice(1), M = { ...matchMarks(), ...(extra || {}) }; return (g) => {
        I.title(g, "Венгерский алгоритм: в клетке — стоимость (приведённая a − u − v)");
        I.table(g, A.map((r, i) => r.map((x, j) => `${x} (${x - U[i] - Vv[j]})`)), { x: 170, y: 80, cw: 112, ch: 56, marks: M, rowHead: U.map((x, i) => `w${i} u=${x}`), colHead: Vv.map((x, j) => `j${j} v=${x}`), size: 13 });
      }; };
      F(`${n} работников, ${n} работ: выбрать по одной клетке в каждой строке и столбце с минимальной суммой.`, draw(),
        "Перебор n! вариантов — слишком долго. Венгерский алгоритм поддерживает потенциалы u (строки) и v (столбцы) с u_i + v_j ≤ a_ij. Клетки с равенством («нули» приведённой матрицы) — кандидаты, по ним ищем паросочетание.");
      F("Двойственная задача: максимизировать Σu + Σv при u_i + v_j ≤ a_ij. Если удалось набрать полное паросочетание из нулевых клеток, суммы совпадают — ответ оптимален.", draw());
      let firstD = true;
      for (let i = 1; i <= n; i++) {
        p[0] = i; let j0 = 0; const minv = Array(n + 1).fill(INF), used = Array(n + 1).fill(false);
        F(`Добавляем строку w${i - 1}: ищем для неё увеличивающую цепь по нулевым клеткам.`, draw(Object.fromEntries(range(n).map((j) => [`${i - 1},${j}`, "dots"]))));
        do { used[j0] = true; const i0 = p[j0]; let delta = INF, j1 = 0;
          for (let j = 1; j <= n; j++) if (!used[j]) { const cur = A[i0 - 1][j - 1] - u[i0] - v[j]; if (cur < minv[j]) { minv[j] = cur; way[j] = j0; } if (minv[j] < delta) { delta = minv[j]; j1 = j; } }
          for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
          const usedCols = range(n).filter((j) => used[j + 1]);
          F(`Строка w${i0 - 1}: минимальная приведённая стоимость среди непосещённых столбцов δ = ${delta} (столбец j${j1 - 1}). Сдвигаем потенциалы на δ — в j${j1 - 1} появляется ноль${p[j1] ? `; столбец занят w${p[j1] - 1} — продолжаем из неё` : " — столбец свободен, цепь найдена"}.`,
            draw(Object.fromEntries([[`${i0 - 1},${j1 - 1}`, "hatch"], ...usedCols.flatMap((j) => range(n).map((r) => [`${r},${j}`, "light"]))].reverse())),
            firstD ? "δ — минимум по «достижимым» строкам и непосещённым столбцам. Прибавляем δ к u посещённых строк и вычитаем из v посещённых столбцов: нули на цепи сохраняются, а в новом столбце появляется ноль." : undefined);
          firstD = false; j0 = j1;
        } while (p[j0] !== 0);
        do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
        F(`Инвертируем цепь: паросочетание (чёрные) — ${i} строк${i === 1 ? "а" : i < 5 ? "и" : ""}.`, draw());
      }
      let tot = 0; for (let j = 1; j <= n; j++) tot += A[p[j] - 1][j - 1];
      F(`Минимальная сумма = <b>${tot}</b> (= −v[0] в реализации). Все выбранные клетки имеют приведённую стоимость 0. O(n³).`, draw(),
        "Для максимума — взять −a. Для прямоугольной n×m (n ≤ m) работает без изменений. Альтернатива — min cost flow, но венгерский быстрее и короче.");
    },
  });

  def("bipartite-matching-kuhn-and-hopcroft-karp", {
    kind: "двудольный граф", input: "0-0 0-1 1-0 2-1 2-2 3-2 3-3 4-3", hint: "рёбра левая-правая",
    run(inp, F) {
      const E = parseE(inp).filter((e) => e.u < 8 && e.v < 8); const L = Math.max(...E.map((e) => e.u)) + 1, R = Math.max(...E.map((e) => e.v)) + 1;
      const adj = range(L).map(() => []); E.forEach((e) => adj[e.u].push(e.v));
      const mt = Array(R).fill(-1);
      const pos = [...range(L).map((i) => ({ x: 220, y: 70 + i * (340 / Math.max(1, L - 1)), label: "L" + i })), ...range(R).map((j) => ({ x: 560, y: 70 + j * (340 / Math.max(1, R - 1)), label: "R" + j }))];
      const draw = (path, cur, try_) => { const M = mt.slice(); return (g) => {
        I.title(g, "Жирные — рёбра паросочетания; ◆ — увеличивающая цепь");
        const P = new Set(); for (let k = 0; k + 1 < (path || []).length; k++) P.add(path[k] + "," + path[k + 1]);
        I.graph(g, pos.map((p, i) => ({ ...p, fill: i === cur ? "black" : try_ && try_.includes(i) ? "hatch" : (i < L ? M.includes(i) : M[i - L] >= 0) ? "dots" : "white" })), E.map((e) => { const inM = M[e.v] === e.u, onP = P.has(e.u + "," + (L + e.v)) || P.has(L + e.v + "," + e.u); return { u: e.u, v: L + e.v, bold: inM, dash: onP && !inM ? "8 4" : null, label: onP ? "◆" : "" }; }), { r: 20 });
      }; };
      F("Паросочетание — набор рёбер без общих вершин. Ищем максимальное. Кун: для каждой левой вершины ищем DFS-ом увеличивающую цепь.", draw(null, -1),
        "Увеличивающая цепь начинается в свободной левой вершине, заканчивается в свободной правой и чередует рёбра «не в паросочетании / в паросочетании». Если поменять статус всех её рёбер, паросочетание вырастет на 1 (теорема Бержа).");
      let firstT = true;
      for (let v = 0; v < L; v++) {
        const used = Array(L).fill(false), path = [];
        F(`L${v}: запускаем DFS (метки посещения сбрасываем).`, draw(null, v));
        const tryK = (x) => { if (used[x]) return false; used[x] = true;
          for (const y of adj[x]) { const occ = mt[y];
            F(`L${x} пробует R${y}: ${occ < 0 ? "свободна — цепь найдена!" : `занята L${occ} — пытаемся переселить L${occ}${used[occ] ? " (уже посещена — нельзя)" : ""}`}.`, draw(null, x, [L + y, ...(occ >= 0 ? [occ] : [])]), firstT ? "Переселить L_z — значит найти для неё другую правую вершину, рекурсивно. Метка used не даёт заходить в одну левую вершину дважды за один поиск: O(E) на поиск." : undefined);
            firstT = false;
            if (occ < 0 || tryK(occ)) { mt[y] = x; path.unshift(x, L + y); return true; } }
          return false; };
        const before = mt.slice(); const ok = tryK(v);
        if (ok) { const save = mt.slice(); mt.splice(0, R, ...before); F(`L${v}: увеличивающая цепь (◆): ${path.map((x) => (x < L ? "L" + x : "R" + (x - L))).join(" → ")}.`, draw(path, v)); mt.splice(0, R, ...save); F(`Инвертируем рёбра цепи: паросочетание = ${mt.filter((x) => x >= 0).length}.`, draw(null, v)); }
        else F(`L${v}: цепи нет — вершина остаётся свободной.`, draw(null, v));
      }
      F(`Максимальное паросочетание = <b>${mt.filter((x) => x >= 0).length}</b>. Кун — O(VE).`, draw(null, -1),
        "Хопкрофт–Карп: BFS строит слои от всех свободных левых вершин, затем DFS находит максимальный набор непересекающихся кратчайших цепей. Фаз O(√V), итого O(E√V). Практический трюк для Куна: сначала жадное паросочетание и случайный порядок вершин.");
    },
  });

  def("general-matching", {
    kind: "цветок", input: "",
    run(_, F) {
      const pos = V.place([[0, 50], [16, 50], [32, 50], [52, 12], [76, 25], [76, 75], [52, 88], [100, 88]], { x: 70, y: 70, w: 580, h: 320 }).map((p, i) => ({ ...p, label: i }));
      const E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 2], [5, 7]];
      const M0 = new Set(["1,2", "3,4", "5,6"]);
      const has = (M, u, v) => M.has(u + "," + v) || M.has(v + "," + u);
      const draw = (M, o) => (g) => {
        I.title(g, "Жирные рёбра — паросочетание, пунктир — путь; E/O — чётная/нечётная метка в чередующемся дереве");
        I.graph(g, pos.map((p, i) => ({ ...p, fill: (o.fill || {})[i] || "white", sub: (o.sub || {})[i] || "" })), E.map(([u, v]) => ({ u, v, bold: has(M, u, v), dash: (o.path || []).some(([a, b]) => (a === u && b === v) || (a === v && b === u)) ? "8 4" : null })));
        if (o.blob) { I.circle(g, o.blob[0], o.blob[1], o.blob[2], { fill: "none", sw: 2.4, dash: true }); I.text(g, o.blob[0], o.blob[1], "B", { size: 30, serif: true, bold: true, color: "#888" }); }
      };
      const lab = {};
      F("Граф не двудольный: в нём есть нечётный цикл 2–3–4–5–6. Паросочетание из 3 рёбер, свободны 0 и 7.", draw(M0, { fill: { 0: "black", 7: "black" } }),
        "В двудольном графе Кун работает, потому что все циклы чётные. Нечётный цикл («цветок») ломает это: вершина может быть достижима по чередующемуся пути и с чётной, и с нечётной стороны.");
      F("Попробуем DFS как у Куна из 0: 0→1⇒2→3⇒4→5⇒6, из 6 только ребро в 2 — уже посещена. Тупик, хотя цепь 0…7 существует!", draw(M0, { path: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]], fill: { 0: "black", 6: "cross" } }),
        "Проблема в том, что 5 мы посетили «не с той стороны»: пришли в неё по свободному ребру 4–5, а выйти к 7 можно только после ребра паросочетания 6–5.");
      F("Задача — найти увеличивающую цепь между свободными 0 и 7: она чередует свободные рёбра и рёбра паросочетания.", draw(M0, { fill: { 0: "black", 7: "black" } }));
      F("Эдмондс: строим чередующееся дерево из свободной вершины. Корень 0 — чётный (E).", draw(M0, { fill: { 0: "black", 7: "black" }, sub: (lab[0] = "E", { ...lab }) }));
      const steps = [[1, "O", "0–1 свободное ребро → 1 нечётная (O)"], [2, "E", "1 сопоставлена с 2 → 2 чётная (E)"], [3, "O", "из 2 по ребру 2–3 → 3 нечётная"], [4, "E", "3 сопоставлена с 4 → 4 чётная"], [6, "O", "из 2 по ребру 2–6 → 6 нечётная"], [5, "E", "6 сопоставлена с 5 → 5 чётная"]];
      steps.forEach(([v, l, txt], k) => { lab[v] = l; F(`Шаг ${k + 1}: ${txt}.`, draw(M0, { fill: { 0: "black", 7: "black", [v]: "hatch" }, sub: { ...lab } }), k === 0 ? "Из чётной вершины идём по свободному ребру в нечётную, из нечётной — по ребру паросочетания в чётную. Чётные — концы чередующихся путей чётной длины от корня." : undefined); });
      F("Ребро 4–5 соединяет две <b>чётные</b> вершины — нашли нечётный цикл 2–3–4–5–6–2. Это цветок.", draw(M0, { fill: { 4: "cross", 5: "cross", 0: "black", 7: "black" }, sub: { ...lab }, path: [[4, 5]] }),
        "Ребро чётная–чётная в разных деревьях даёт увеличивающую цепь сразу. В одном дереве — цветок: цикл нечётной длины, основание — LCA концов ребра в дереве.");
      F("Основание цветка — LCA(4, 5) в дереве = 2. Цикл: 2–3–4–5–6–2 (5 рёбер).", draw(M0, { fill: { 2: "black", 3: "hatch", 4: "hatch", 5: "hatch", 6: "hatch" }, sub: { ...lab } }));
      const cx = [2, 3, 4, 5, 6].reduce((s, i) => s + pos[i].x, 0) / 5, cy = [2, 3, 4, 5, 6].reduce((s, i) => s + pos[i].y, 0) / 5;
      F("Сжимаем цветок в одну чётную вершину B. Теорема Эдмондса: увеличивающая цепь есть в исходном графе ⇔ она есть в сжатом.", draw(M0, { blob: [cx, cy, 165], fill: { 0: "black", 7: "black" } }),
        "Внутри цветка до любой вершины можно дойти от основания чётным путём — одной из двух сторон цикла. Поэтому весь цветок ведёт себя как одна чётная вершина.");
      F("Продолжаем поиск от B: ребро 5–7 ведёт в свободную вершину 7!", draw(M0, { blob: [cx, cy, 165], path: [[5, 7]], fill: { 0: "black", 7: "black" } }));
      F("В сжатом графе цепь: 0 → 1 ⇒ B → 7.", draw(M0, { blob: [cx, cy, 165], path: [[0, 1], [1, 2], [5, 7]], fill: { 0: "black", 7: "black" } }));
      F("Разжимаем. Нужно пройти от основания 2 до 5 чётным путём. Вариант 2–3⇒4–5: после свободного 4–5 идёт свободное 5–7 — два свободных подряд ✗.", draw(M0, { path: [[2, 3], [3, 4], [4, 5]], fill: { 2: "black", 5: "black" } }));
      F("Вариант 2–6⇒5: свободное 2–6, паросочетание 6–5, затем свободное 5–7 — чередуется ✓.", draw(M0, { path: [[2, 6], [6, 5]], fill: { 2: "black", 5: "black" } }));
      F("Полная цепь: 0–1 ⇒ 1–2, 2–6 ⇒ 6–5, 5–7. Чередуется и соединяет свободные 0 и 7.", draw(M0, { path: [[0, 1], [1, 2], [2, 6], [6, 5], [5, 7]], fill: { 0: "black", 7: "black" } }));
      F("Инвертируем рёбра цепи: паросочетание {0–1, 2–6, 3–4, 5–7} — 4 ребра, все вершины покрыты.", draw(new Set(["0,1", "2,6", "3,4", "5,7"]), {}),
        "Цветков может быть много и они вкладываются друг в друга — сжатие делается рекурсивно, а при разжатии каждый цветок раскрывается так же.");
      F("Итог: алгоритм Эдмондса — O(V³). Паросочетание максимально, когда из свободных вершин нет увеличивающих цепей.", draw(new Set(["0,1", "2,6", "3,4", "5,7"]), {}),
        "На контесте часто проще рандомизированный способ: ранг матрицы Татта (случайные значения по модулю простого) = 2 × размер максимального паросочетания, O(V³).");
    },
  });

  def("global-minimum-cut", {
    kind: "Штор–Вагнер", input: "0-1:2 0-4:3 1-2:3 1-4:2 1-5:2 2-3:4 2-6:2 3-6:2 3-7:2 4-5:3 5-6:1 6-7:3", hint: "рёбра u-v:вес (до 9 вершин)",
    run(inp, F) {
      const E = parseE(inp).filter((e) => e.u < 9 && e.v < 9).map((e) => ({ ...e, w: e.w ?? 1 })), n = nOf(E), pos = V.place([[0, 20], [33, 20], [66, 20], [100, 20], [0, 80], [33, 80], [66, 80], [100, 80], [50, 50]].slice(0, n), { x: 80, y: 80, w: 560, h: 300 });
      const W = range(n).map(() => Array(n).fill(0)); E.forEach((e) => { W[e.u][e.v] += e.w; W[e.v][e.u] += e.w; });
      const groups = range(n).map((i) => [i]); let alive = range(n), best = Infinity, bestSet = null;
      const draw = (order, ws, fin) => { const G = groups.map((x) => x.slice()), Al = alive.slice(), B = best, BS = bestSet && bestSet.slice(); return (g) => {
        I.title(g, "Фаза: порядок «максимальной смежности»; последние две вершины склеиваем");
        const fills = ["hatch", "dots", "cross", "vert", "gray", "light", "white", "black"];
        I.graph(g, pos.map((p, i) => { const gi = Al.findIndex((a) => G[a].includes(i)), rep = Al[gi]; return { ...p, fill: fin && BS && BS.includes(i) ? "black" : order && order.includes(rep) ? "hatch" : fills[(gi + 1) % 7], sub: order && order.includes(rep) && G[rep][0] === i ? "#" + (order.indexOf(rep) + 1) : ws && ws[rep] !== undefined && G[rep][0] === i && !(order || []).includes(rep) ? "w=" + ws[rep] : "" }; }), E);
        I.text(g, 660, 90, "лучший разрез: " + (B === Infinity ? "—" : B), { anchor: "start", size: 15, bold: true });
      }; };
      F("Глобальный минимальный разрез: разбить вершины на две непустые части, минимизируя суммарный вес рёбер между ними. Выделенных s и t нет.", draw(null),
        "Можно n − 1 раз запустить поток (s = 0, t = любая), но Штор–Вагнер проще и быстрее: O(n³) или O(nm + n² log n). Цвета показывают склеенные группы вершин.");
      let phase = 0;
      while (alive.length > 1) {
        phase++;
        const inA = new Set(), wsum = {}; alive.forEach((v) => (wsum[v] = 0)); const order = [];
        for (let k = 0; k < alive.length; k++) { const sel = alive.filter((v) => !inA.has(v)).sort((a, b) => wsum[b] - wsum[a])[0]; inA.add(sel); order.push(sel); alive.forEach((v) => { if (!inA.has(v)) wsum[v] += W[sel][v]; });
          if (phase === 1) F(`Фаза 1, шаг ${k + 1}: добавляем ${sel} — вершину с наибольшим суммарным весом рёбер в уже выбранное множество. Подписи w — эти суммы у остальных.`, draw(order.slice(), { ...wsum }), k === 0 ? "Это как алгоритм Прима, только берём максимум связи с множеством, а не минимум ребра. Порядок обеспечивает: разрез «последняя против всех остальных» — минимальный разрез между двумя последними." : undefined); }
        const s = order[order.length - 2], t = order[order.length - 1], cut = alive.filter((v) => v !== t).reduce((a, v) => a + W[t][v], 0);
        const improved = cut < best; if (improved) { best = cut; bestSet = groups[t].slice(); }
        F(`Фаза ${phase}: порядок ${order.map((x) => "{" + groups[x].join(",") + "}").join(" ")}. Последняя группа {${groups[t].join(",")}}: разрез «она против остальных» = ${cut}${improved ? " — новый лучший" : ""}.`, draw(order), phase === 1 ? "Либо минимальный разрез разделяет s и t (тогда он равен найденному), либо нет — тогда s и t можно склеить, ничего не потеряв." : undefined);
        alive.forEach((v) => { W[s][v] += W[t][v]; W[v][s] = W[s][v]; }); groups[s] = groups[s].concat(groups[t]); alive = alive.filter((v) => v !== t);
        F(`Склеиваем {${groups[s].filter((x) => !groups[t].includes(x) || true).join(",")}} в одну вершину; веса рёбер складываются. Осталось ${alive.length} групп.`, draw(null));
      }
      F(`Минимальный разрез = <b>${best}</b>: чёрные вершины против остальных. n − 1 фаз по O(n²) — O(n³).`, draw(null, null, true),
        "Рандомизированная альтернатива — Каргер–Штейн: случайно стягиваем рёбра; O(n² log³ n) с высокой вероятностью. Для разреза между фиксированными s и t — максимальный поток.");
    },
  });

  def("matching-and-flow-facts", {
    kind: "Кёниг", input: "0-0 0-1 1-0 2-1 2-2 3-2 3-3 4-3 5-3 5-4", hint: "двудольный граф: минимальное вершинное покрытие = максимальное паросочетание",
    run(inp, F) {
      const E = parseE(inp).filter((e) => e.u < 8 && e.v < 8); const L = Math.max(...E.map((e) => e.u)) + 1, R = Math.max(...E.map((e) => e.v)) + 1;
      const adj = range(L).map(() => []); E.forEach((e) => adj[e.u].push(e.v)); const mt = Array(R).fill(-1);
      const pos = [...range(L).map((i) => ({ x: 220, y: 70 + i * (340 / Math.max(1, L - 1)), label: "L" + i })), ...range(R).map((j) => ({ x: 560, y: 70 + j * (340 / Math.max(1, R - 1)), label: "R" + j }))];
      const draw = (hl, soft) => { const M = mt.slice(), H = new Set(hl || []), S = new Set(soft || []); return (g) => { I.title(g, "Теорема Кёнига: минимальное вершинное покрытие = максимальное паросочетание"); I.graph(g, pos.map((p, i) => ({ ...p, fill: H.has(i) ? "black" : S.has(i) ? "hatch" : "white" })), E.map((e) => ({ u: e.u, v: L + e.v, bold: M[e.v] === e.u })), { r: 20 }); }; };
      F("Вершинное покрытие — множество вершин, задевающее каждое ребро. Найдём минимальное через паросочетание.", draw(),
        "В любом графе покрытие ≥ паросочетания: каждое ребро паросочетания нужно покрыть своей вершиной. Кёниг: в двудольном графе достигается равенство, и покрытие строится явно.");
      for (let v = 0; v < L; v++) { const used = Array(L).fill(false); const tryK = (x) => { if (used[x]) return false; used[x] = true; for (const y of adj[x]) if (mt[y] < 0 || tryK(mt[y])) { mt[y] = x; return true; } return false; };
        const ok = tryK(v); F(`Кун, L${v}: ${ok ? "паросочетание выросло" : "цепи нет"} — сейчас ${mt.filter((x) => x >= 0).length}.`, draw([v])); }
      F(`Паросочетание максимально: ${mt.filter((x) => x >= 0).length} рёбер (жирные). Теперь строим покрытие того же размера.`, draw());
      const visL = new Set(), visR = new Set(); const st = range(L).filter((x) => !mt.includes(x)); st.forEach((x) => visL.add(x));
      F(`Свободные левые вершины: ${st.map((x) => "L" + x).join(", ") || "нет"}. Из них обходим чередующиеся пути: влево→вправо по любому ребру, вправо→влево по ребру паросочетания.`, draw([], st.slice()));
      while (st.length) { const x = st.pop(); for (const y of adj[x]) if (mt[y] !== x && !visR.has(y)) { visR.add(y);
        F(`L${x} → R${y}${mt[y] >= 0 ? ` ⇒ L${mt[y]} (по ребру паросочетания)` : ""}. Посещены: ${[...visL].map((a) => "L" + a).concat([...visR].map((b) => "R" + b)).join(", ")}.`, draw([L + y], [...visL, ...[...visR].map((b) => L + b)]));
        if (mt[y] >= 0 && !visL.has(mt[y])) { visL.add(mt[y]); st.push(mt[y]); } } }
      const cover = [...range(L).filter((x) => !visL.has(x)), ...[...visR].map((y) => L + y)];
      F(`Левые, которые НЕ посетили: ${range(L).filter((x) => !visL.has(x)).map((x) => "L" + x).join(", ") || "нет"} — берём в покрытие.`, draw(range(L).filter((x) => !visL.has(x))));
      F(`Правые, которые посетили: ${[...visR].map((y) => "R" + y).join(", ") || "нет"} — тоже берём.`, draw([...visR].map((y) => L + y)));
      F(`Покрытие = (левые НЕ посещённые) ∪ (правые посещённые): ${cover.map((x) => (x < L ? "L" + x : "R" + (x - L))).join(", ")} — ${cover.length} вершин.`, draw(cover));
      F(`Проверка: каждое из ${E.length} рёбер задето покрытием, и |покрытие| = ${cover.length} = |паросочетание|.`, draw(cover),
        "Почему каждое ребро покрыто: ребро (Lx, Ry) не покрыто, только если Lx посещена, а Ry — нет. Но из посещённой Lx мы прошли бы по этому ребру в Ry.");
      const indep = range(L + R).filter((x) => !cover.includes(x));
      F(`Максимальное независимое множество = дополнение покрытия: ${indep.length} = V − паросочетание.`, draw(indep));
      F("Теорема Холла: паросочетание, покрывающее всю левую долю, существует ⇔ для любого S из левой доли |N(S)| ≥ |S|.", draw([], range(L)),
        "Следствие: k-регулярный двудольный граф имеет совершенное паросочетание. Покрытие DAG минимальным числом путей = n − паросочетание в «раздвоенном» графе (u_out → v_in).");
      F("Max flow = min cut; паросочетание = поток в сети s → L → R → t с единичными ёмкостями; вершинная связность — поток с раздвоенными вершинами.", draw());
    },
  });
})();

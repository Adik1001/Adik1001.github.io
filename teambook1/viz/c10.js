// Chapter 10: geometry
(function () {
  const I = Ink, { def, nums, range } = V;
  const pts = (s, d) => { const a = String(s || "").split(",").map((t) => nums(t)).filter((p) => p.length >= 2).map((p) => [p[0], p[1]]); return a.length ? a : d; };
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const plane = (g, r = [0, 10], o = {}) => I.axes(g, { xr: r, yr: o.yr || r, x: o.x ?? 200, y: o.y ?? 30, w: o.w ?? 420, h: o.h ?? 420, step: o.step || 1, ticks: o.ticks });
  const bounds = (P, pad = 1) => { const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]); const lo = Math.floor(Math.min(...xs, ...ys)) - pad, hi = Math.ceil(Math.max(...xs, ...ys)) + pad; return [lo, hi]; };
  const f2 = (x) => +x.toFixed(2);

  def("point-vector-primitives", {
    kind: "векторы", input: "4 1, 2 3", hint: "векторы a, b",
    run(inp, F) {
      const [a, b] = pts(inp, [[4, 1], [2, 3]]); const r = bounds([[0, 0], a, b, [a[0] + b[0], a[1] + b[1]]]);
      const base = (g) => { const A = plane(g, r); I.seg(g, A, 0, 0, a[0], a[1], { arrow: true, sw: 3 }); I.seg(g, A, 0, 0, b[0], b[1], { arrow: true, sw: 3 }); I.pt(g, A, a[0], a[1], { r: 2, label: "a" }); I.pt(g, A, b[0], b[1], { r: 2, label: "b" }); return A; };
      const dot = a[0] * b[0] + a[1] * b[1], cr = a[0] * b[1] - a[1] * b[0];
      F(`Скалярное произведение a·b = ${dot} = |a|·|b|·cos θ. ${dot > 0 ? "> 0 — угол острый" : dot < 0 ? "< 0 — тупой" : "= 0 — перпендикулярны"}. Длина проекции b на a = a·b / |a| = ${f2(dot / Math.hypot(...a))}.`, (g) => { const A = base(g); const t = dot / (a[0] ** 2 + a[1] ** 2); I.seg(g, A, b[0], b[1], a[0] * t, a[1] * t, { dash: true }); I.seg(g, A, 0, 0, a[0] * t, a[1] * t, { sw: 6, color: "#111" }); I.pt(g, A, a[0] * t, a[1] * t, { r: 4, fill: "white", label: "проекция" }); });
      F(`Векторное (псевдоскалярное) a × b = ${cr} — ориентированная площадь параллелограмма. ${cr > 0 ? "> 0: b левее a (поворот против часовой)" : cr < 0 ? "< 0: b правее a" : "= 0: коллинеарны"}.`, (g) => { const A = base(g); I.poly(g, A, [[0, 0], a, [a[0] + b[0], a[1] + b[1]], b], { fill: "hatch", sw: 1.2 }); base(g); });
      F("В коде всё на целых числах (long long), где возможно: cross и dot без погрешности. Для вещественных — сравнение с eps. Поворот, нормаль, угол — через atan2.", (g) => { const A = base(g); const n = [-a[1], a[0]]; I.seg(g, A, 0, 0, n[0], n[1], { arrow: true, dash: true, sw: 2 }); I.pt(g, A, n[0], n[1], { r: 2, label: "perp(a) = (−a.y, a.x)" }); });
    },
  });

  def("lines-and-segments-intersection-distance-project", {
    kind: "отрезки", input: "1 1, 8 6, 2 7, 7 1 | 3 8", hint: "A B C D (отрезки AB и CD) | точка P",
    run(inp, F) {
      const [p0, q0] = inp.split("|"); const [A0, B0, C0, D0] = pts(p0, [[1, 1], [8, 6], [2, 7], [7, 1]]); const P = pts(q0, [[3, 8]])[0];
      const r = bounds([A0, B0, C0, D0, P]);
      const base = (g) => { const A = plane(g, r); I.seg(g, A, ...A0, ...B0, { sw: 3 }); I.seg(g, A, ...C0, ...D0, { sw: 3 }); [["A", A0], ["B", B0], ["C", C0], ["D", D0]].forEach(([l, p]) => I.pt(g, A, p[0], p[1], { r: 5, label: l })); return A; };
      const d1 = cross(A0, B0, C0), d2 = cross(A0, B0, D0), d3 = cross(C0, D0, A0), d4 = cross(C0, D0, B0);
      F(`Знаки cross(AB, C) = ${d1} и cross(AB, D) = ${d2} ${d1 * d2 < 0 ? "разные — C и D по разные стороны прямой AB" : "одного знака — по одну сторону"}.`, (g) => { const A = base(g); I.fn(g, A, (x) => A0[1] + ((B0[1] - A0[1]) / (B0[0] - A0[0] || 1e-9)) * (x - A0[0]), { dash: true, sw: 1 }); });
      const inter = d1 * d2 <= 0 && d3 * d4 <= 0;
      const t = d3 / (d3 - d4), X = [A0[0] + (B0[0] - A0[0]) * t, A0[1] + (B0[1] - A0[1]) * t];
      F(inter ? `И то же для CD относительно A, B (${d3}, ${d4}) — отрезки <b>пересекаются</b> в (${f2(X[0])}, ${f2(X[1])}). Точка: A + (B − A)·cross(CD, A)/(cross(CD, A) − cross(CD, B)).` : "Для другой пары знаки совпадают — отрезки не пересекаются. (Коллинеарный случай — проверка проекций отрезков на оси.)", (g) => { const A = base(g); if (inter) I.pt(g, A, X[0], X[1], { r: 8, fill: "hatch", label: "X" }); });
      const ab = [B0[0] - A0[0], B0[1] - A0[1]], tt = Math.max(0, Math.min(1, ((P[0] - A0[0]) * ab[0] + (P[1] - A0[1]) * ab[1]) / (ab[0] ** 2 + ab[1] ** 2))), H = [A0[0] + ab[0] * tt, A0[1] + ab[1] * tt];
      F(`Расстояние от P до отрезка AB: проекция на прямую с параметром t, обрезанным до [0, 1] → ${f2(dist(P, H))}.`, (g) => { const A = base(g); I.pt(g, A, P[0], P[1], { r: 6, label: "P" }); I.seg(g, A, P[0], P[1], H[0], H[1], { dash: true, sw: 2 }); I.pt(g, A, H[0], H[1], { r: 5, fill: "white", label: "H" }); });
    },
  });

  def("polygons-area-point-inside-lattice-points", {
    kind: "многоугольник", input: "1 1, 7 2, 8 6, 4 8, 2 5 | 5 4", hint: "вершины (целые) | точка",
    run(inp, F) {
      const [p0, q0] = inp.split("|"); const P = pts(p0, [[1, 1], [7, 2], [8, 6], [4, 8], [2, 5]]); const Q = pts(q0, [[5, 4]])[0]; const r = bounds(P.concat([Q]));
      let S2 = 0; const terms = [];
      F("Формула шнурования: 2S = Σ cross(Pᵢ, Pᵢ₊₁) — сумма ориентированных площадей треугольников с вершиной в начале координат.", (g) => { const A = plane(g, r); I.poly(g, A, P, { sw: 3 }); });
      P.forEach((p, i) => { const q = P[(i + 1) % P.length], c = p[0] * q[1] - p[1] * q[0]; S2 += c; terms.push(c); });
      F(`Слагаемые: ${terms.join(" + ")} = ${S2} → S = ${S2 / 2}. Знак говорит об обходе (против часовой — плюс).`, (g) => { const A = plane(g, r); P.forEach((p, i) => { const q = P[(i + 1) % P.length]; I.poly(g, A, [[0, 0], p, q], { fill: terms[i] > 0 ? "hatch" : "dots", sw: 0.8 }); }); I.poly(g, A, P, { sw: 3 }); });
      let cnt = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if ((p[1] > Q[1]) !== (q[1] > Q[1]) && Q[0] < p[0] + ((Q[1] - p[1]) * (q[0] - p[0])) / (q[1] - p[1])) cnt++; });
      F(`Точка внутри? Луч вправо пересекает границу ${cnt} раз — ${cnt % 2 ? "нечётно: <b>внутри</b>" : "чётно: <b>снаружи</b>"}. O(n).`, (g) => { const A = plane(g, r); I.poly(g, A, P, { sw: 3 }); I.seg(g, A, Q[0], Q[1], r[1], Q[1], { arrow: true, dash: true }); I.pt(g, A, Q[0], Q[1], { r: 7, fill: cnt % 2 ? "black" : "white", label: "Q" }); });
      const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a)); const B = P.reduce((s, p, i) => s + gcd(P[(i + 1) % P.length][0] - p[0], P[(i + 1) % P.length][1] - p[1]), 0); const In = Math.abs(S2) / 2 - B / 2 + 1;
      F(`Формула Пика: S = I + B/2 − 1. Точек на границе B = Σ gcd(|dx|, |dy|) = ${B}, значит внутри I = ${In}.`, (g) => { const A = plane(g, r); I.poly(g, A, P, { sw: 2.5, fill: "light" }); for (let x = r[0]; x <= r[1]; x++) for (let y = r[0]; y <= r[1]; y++) { let c = 0, on = false; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if (cross(p, q, [x, y]) === 0 && Math.min(p[0], q[0]) <= x && x <= Math.max(p[0], q[0]) && Math.min(p[1], q[1]) <= y && y <= Math.max(p[1], q[1])) on = true; if ((p[1] > y) !== (q[1] > y) && x < p[0] + ((y - p[1]) * (q[0] - p[0])) / (q[1] - p[1])) c++; }); if (on) I.pt(g, A, x, y, { r: 5, fill: "black" }); else if (c % 2) I.pt(g, A, x, y, { r: 5, fill: "hatch" }); } });
    },
  });

  def("lattice-points-under-a-line", {
    kind: "floor sum", input: "7 3 2 5", hint: "n a b c: Σ_{x=0}^{n−1} ⌊(a·x + b)/c⌋",
    run(inp, F) {
      const [n, a, b, c] = nums(inp, [7, 3, 2, 5]).map((v) => Math.max(0, Math.floor(v)));
      const f = (x) => Math.floor((a * x + b) / (c || 1)); const tot = range(n).reduce((s, x) => s + f(x), 0);
      const ym = Math.max(2, f(n - 1) + 1);
      const draw = (k, note) => (g) => {
        const A = I.axes(g, { xr: [0, n], yr: [0, ym], x: 120, y: 30, w: 560, h: 400, step: 1 });
        I.fn(g, A, (x) => (a * x + b) / c, { sw: 2.6, label: `y = (${a}x + ${b}) / ${c}` });
        for (let x = 0; x < n; x++) for (let y = 1; y <= f(x); y++) I.pt(g, A, x, y, { r: 5, fill: x <= k ? "black" : "white" });
        note && I.caption(g, note, I.W / 2, 482);
      };
      for (let k = 0; k < n; k++) F(`x = ${k}: под прямой ⌊(${a}·${k} + ${b})/${c}⌋ = ${f(k)} точек.`, draw(k));
      F(`Сумма = <b>${tot}</b>. Быстро — за O(log): если a ≥ c или b ≥ c, выделяем целые части; иначе меняем оси местами (как Евклид).`, draw(n));
    },
  });

  def("convex-hull-and-point-in-convex-polygon", {
    kind: "монотонная цепь", input: "1 3, 2 7, 3 2, 4 5, 5 1, 5 8, 6 4, 7 6, 8 2, 9 5, 4 3", hint: "точки x y",
    run(inp, F) {
      const P = pts(inp, []).slice(0, 16).sort((a, b) => a[0] - b[0] || a[1] - b[1]); const r = bounds(P);
      const draw = (st, cur, done, note) => (g) => {
        const A = plane(g, r);
        if (done) I.poly(g, A, done, { fill: "hatch", sw: 3 });
        if (st.length > 1) I.poly(g, A, st, { open: true, sw: 3 });
        P.forEach((p, i) => I.pt(g, A, p[0], p[1], { r: 6, fill: i === cur ? "black" : st.some((q) => q === p) ? "hatch" : "white" }));
        note && I.caption(g, note, I.W / 2, 482);
      };
      F("Сортируем точки по x (затем по y). Строим нижнюю и верхнюю цепь стеком.", draw([], -1));
      const hull = []; const build = (order, label) => { const st = []; for (const i of order) { while (st.length >= 2 && cross(st[st.length - 2], st[st.length - 1], P[i]) <= 0) { const pop = st.pop(); F(`${label}: точка (${P[i]}) даёт поворот по часовой (или прямо) — выкидываем (${pop}).`, draw(hull.concat(st), i)); } st.push(P[i]); F(`${label}: добавляем (${P[i]}).`, draw(hull.concat(st), i)); } return st; };
      const lower = build(range(P.length), "Нижняя цепь"); lower.pop(); hull.push(...lower);
      const upper = build(range(P.length).reverse(), "Верхняя цепь"); upper.pop(); hull.push(...upper);
      F(`Выпуклая оболочка: ${hull.length} вершин. O(n log n). Точка в выпуклом многоугольнике — бинпоиск по углу от вершины 0: O(log n).`, draw([], -1, hull));
    },
  });

  def("rotating-calipers-and-minkowski-sum", {
    kind: "вращающиеся калиперы", input: "1 2, 3 0, 7 1, 9 4, 7 8, 3 7, 0 5", hint: "выпуклый многоугольник против часовой",
    run(inp, F) {
      const P = pts(inp, []).slice(0, 12), n = P.length; const r = bounds(P, 2);
      let j = 1, best = 0, bp = [0, 0];
      const draw = (i, jj, note) => (g) => {
        const A = plane(g, r); I.poly(g, A, P, { fill: "light", sw: 2.5 });
        if (i >= 0) { const a = P[i], b = P[(i + 1) % n], d = [b[0] - a[0], b[1] - a[1]]; I.seg(g, A, a[0] - d[0] * 3, a[1] - d[1] * 3, b[0] + d[0] * 3, b[1] + d[1] * 3, { sw: 2 }); const c = P[jj]; I.seg(g, A, c[0] - d[0] * 3, c[1] - d[1] * 3, c[0] + d[0] * 3, c[1] + d[1] * 3, { sw: 2, dash: true }); I.pt(g, A, c[0], c[1], { r: 7, fill: "black" }); }
        I.seg(g, A, ...P[bp[0]], ...P[bp[1]], { sw: 4 });
        P.forEach((p, k) => I.pt(g, A, p[0], p[1], { r: 4, label: k }));
        note && I.caption(g, note, I.W / 2, 482);
      };
      for (let i = 0; i < n; i++) {
        const a = P[i], b = P[(i + 1) % n];
        while (Math.abs(cross(a, b, P[(j + 1) % n])) > Math.abs(cross(a, b, P[j]))) j = (j + 1) % n;
        for (const k of [i, (i + 1) % n]) if (dist(P[k], P[j]) > best) { best = dist(P[k], P[j]); bp = [k, j]; }
        F(`Ребро ${i}–${(i + 1) % n}: самая дальняя от него вершина ${j} (параллельная «калипера» пунктиром). Указатель j только двигается вперёд. Диаметр пока ${f2(best)}.`, draw(i, j));
      }
      F(`Диаметр = <b>${f2(best)}</b> (жирный отрезок). Два указателя — O(n). Так же: ширина, минимальный охватывающий прямоугольник, сумма Минковского (слияние рёбер по углу).`, draw(-1, 0));
    },
  });

  def("closest-pair-of-points", {
    kind: "разделяй и властвуй", input: "1 2, 2 7, 3 4, 4 9, 5 1, 5.5 5, 6 3, 7 8, 8 5, 9 2, 9.5 6.5", hint: "точки",
    run(inp, F) {
      const P = pts(inp, []).slice(0, 16).sort((a, b) => a[0] - b[0]); const r = bounds(P);
      let best = Infinity, bp = null;
      const draw = (l, rr, mid, d, strip, note) => { const B = bp && bp.slice(), bd = best; return (g) => {
        const A = plane(g, r);
        if (mid !== null) { I.seg(g, A, mid, r[0], mid, r[1], { sw: 2.4 }); if (d < Infinity) I.poly(g, A, [[mid - d, r[0]], [mid + d, r[0]], [mid + d, r[1]], [mid - d, r[1]]], { fill: "dots", sw: 1, opacity: 0.6 }); I.seg(g, A, mid, r[0], mid, r[1], { sw: 2.4 }); }
        P.forEach((p, i) => I.pt(g, A, p[0], p[1], { r: 6, fill: i >= l && i < rr ? (strip && strip.includes(p) ? "black" : "hatch") : "white" }));
        if (B) I.seg(g, A, ...B[0], ...B[1], { sw: 4 });
        I.text(g, 680, 60, "d = " + (bd === Infinity ? "∞" : f2(bd)), { size: 16, bold: true });
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      F("Сортируем по x и делим пополам: ответ слева, справа или «через середину».", draw(0, P.length, null, Infinity));
      const rec = (l, rr, depth) => {
        if (rr - l <= 3) { for (let i = l; i < rr; i++) for (let j = i + 1; j < rr; j++) if (dist(P[i], P[j]) < best) { best = dist(P[i], P[j]); bp = [P[i], P[j]]; } return; }
        const m = (l + rr) >> 1, mx = P[m][0];
        rec(l, m, depth + 1); rec(m, rr, depth + 1);
        const strip = P.slice(l, rr).filter((p) => Math.abs(p[0] - mx) < best).sort((a, b) => a[1] - b[1]);
        for (let i = 0; i < strip.length; i++) for (let j = i + 1; j < strip.length && strip[j][1] - strip[i][1] < best; j++) if (dist(strip[i], strip[j]) < best) { best = dist(strip[i], strip[j]); bp = [strip[i], strip[j]]; }
        F(`Отрезок точек [${l}, ${rr}): лучшее в половинах d = ${f2(best)}. Полоса шириной 2d вокруг середины (чёрные): по y каждую точку сравниваем лишь с несколькими следующими.`, draw(l, rr, mx, best, strip));
      };
      rec(0, P.length, 0);
      F(`Ближайшая пара — расстояние <b>${f2(best)}</b>. O(n log n). Альтернатива: случайный порядок + сетка с шагом d — O(n) в среднем.`, draw(0, 0, null, best));
    },
  });

  def("circles-line-and-circle-intersections-tangents-c", {
    kind: "окружности", input: "2 3, 8 4, 5 8", hint: "три точки: окружность через них",
    run(inp, F) {
      const [a, b, c] = pts(inp, [[2, 3], [8, 4], [5, 8]]);
      const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
      const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d;
      const uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d;
      const R = dist([ux, uy], a); const r = [Math.floor(ux - R) - 1, Math.ceil(ux + R) + 1];
      const circ = (g, A, cx, cy, rr, o = {}) => I.circle(g, A.X(cx), A.Y(cy), (A.X(cx + rr) - A.X(cx)), { fill: o.fill || "none", sw: o.sw || 2.4, dash: o.dash });
      F("Окружность через три точки: центр — пересечение серединных перпендикуляров.", (g) => { const A = plane(g, r); I.poly(g, A, [a, b, c], { sw: 1.5 }); [a, b, c].forEach((p, i) => I.pt(g, A, p[0], p[1], { r: 6, label: "ABC"[i] })); const mAB = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], mBC = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]; I.seg(g, A, mAB[0], mAB[1], ux, uy, { dash: true }); I.seg(g, A, mBC[0], mBC[1], ux, uy, { dash: true }); });
      if (!isFinite(ux)) { F("Точки коллинеарны — окружности нет.", () => {}); return; }
      F(`Центр (${f2(ux)}, ${f2(uy)}), радиус ${f2(R)}.`, (g) => { const A = plane(g, r); circ(g, A, ux, uy, R); [a, b, c].forEach((p, i) => I.pt(g, A, p[0], p[1], { r: 6, label: "ABC"[i] })); I.pt(g, A, ux, uy, { r: 5, fill: "white", label: "O" }); });
      const k = 0.4, m0 = uy - 1; // line y = k x + m0 through near center
      const A2 = 1 + k * k, B2 = 2 * (k * (m0 - uy) - ux), C2 = ux * ux + (m0 - uy) ** 2 - R * R, D = B2 * B2 - 4 * A2 * C2;
      F(`Прямая и окружность: подставляем y = ${k}x + ${f2(m0)} — квадратное уравнение; дискриминант ${f2(D)} > 0 → две точки. Через проекцию центра на прямую: h = расстояние, точки на ±√(R² − h²).`, (g) => { const A = plane(g, r); circ(g, A, ux, uy, R); I.fn(g, A, (x) => k * x + m0, { sw: 2 }); if (D > 0) [(-B2 - Math.sqrt(D)) / (2 * A2), (-B2 + Math.sqrt(D)) / (2 * A2)].forEach((x) => I.pt(g, A, x, k * x + m0, { r: 7, fill: "hatch" })); });
      const P = [ux + R * 2.2, uy + R * 0.3]; const dP = dist(P, [ux, uy]), ang = Math.atan2(P[1] - uy, P[0] - ux), al = Math.acos(R / dP);
      F("Касательные из точки P: точки касания под углом ±arccos(R / |OP|) от направления OP. Две окружности: пересечение сводится к прямой и окружности.", (g) => { const A = plane(g, [r[0], r[1] + R * 1.4]); circ(g, A, ux, uy, R); I.pt(g, A, P[0], P[1], { r: 6, label: "P" }); [ang + al, ang - al].forEach((t) => { const T = [ux + R * Math.cos(t), uy + R * Math.sin(t)]; I.seg(g, A, P[0], P[1], T[0], T[1], { sw: 2 }); I.pt(g, A, T[0], T[1], { r: 5, fill: "hatch" }); I.seg(g, A, ux, uy, T[0], T[1], { dash: true, sw: 1 }); }); });
    },
  });

  def("minimum-enclosing-circle", {
    kind: "Вельцль", input: "2 3, 7 2, 5 8, 3 6, 8 6, 5 4, 1 5, 6 1", hint: "точки",
    run(inp, F) {
      const P = pts(inp, []).slice(0, 14); const rnd = I.rng(9); const Q = P.slice(); for (let i = Q.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [Q[i], Q[j]] = [Q[j], Q[i]]; }
      const c2 = (a, b) => [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dist(a, b) / 2];
      const c3 = (a, b, c) => { const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); if (Math.abs(d) < 1e-12) return null; const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d; const uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d; return [[ux, uy], dist([ux, uy], a)]; };
      const inC = (C, p) => dist(C[0], p) <= C[1] + 1e-9;
      const r = bounds(P, 3);
      const draw = (C, k, hl, note) => (g) => { const A = plane(g, r); if (C) I.circle(g, A.X(C[0][0]), A.Y(C[0][1]), A.X(C[0][0] + C[1]) - A.X(C[0][0]), { fill: "none", sw: 2.6 }); Q.forEach((p, i) => I.pt(g, A, p[0], p[1], { r: 6, fill: hl.includes(i) ? "black" : i <= k ? "hatch" : "white", label: i <= k ? String(i) : undefined })); note && I.caption(g, note, I.W / 2, 482); };
      F("Перемешиваем точки случайно — это главное для оценки O(n) в среднем.", draw(null, -1, []));
      let C = [Q[0], 0];
      for (let i = 1; i < Q.length; i++) {
        if (inC(C, Q[i])) { F(`Точка ${i} внутри текущего круга — ничего не делаем.`, draw(C, i, [i])); continue; }
        C = [Q[i], 0];
        for (let j = 0; j < i; j++) if (!inC(C, Q[j])) { C = c2(Q[i], Q[j]); for (let k = 0; k < j; k++) if (!inC(C, Q[k])) C = c3(Q[i], Q[j], Q[k]) || C; }
        F(`Точка ${i} снаружи — она обязана лежать на границе нового круга. Перестраиваем по точкам 0..${i} с ${i} на границе (вложенные циклы).`, draw(C, i, [i]));
      }
      F(`Минимальный охватывающий круг: центр (${f2(C[0][0])}, ${f2(C[0][1])}), радиус <b>${f2(C[1])}</b>. Ожидаемое время O(n).`, draw(C, Q.length, []));
    },
  });

  def("half-plane-intersection", {
    kind: "полуплоскости", input: "1 0 1, -1 0 9, 0 1 1, 0 -1 9, 1 1 5, -1 1 3, 1 -2 -12", hint: "a b c: полуплоскость a·x + b·y ≥ c",
    run(inp, F) {
      const H = inp.split(",").map((t) => nums(t)).filter((h) => h.length === 3).slice(0, 9);
      let poly = [[-2, -2], [12, -2], [12, 12], [-2, 12]];
      const clip = (P, [a, b, c]) => { const out = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], fp = a * p[0] + b * p[1] - c, fq = a * q[0] + b * q[1] - c; if (fp >= 0) out.push(p); if (fp * fq < 0) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return out; };
      const draw = (k, note) => { const PP = poly.slice(); return (g) => {
        const A = plane(g, [-2, 12]);
        H.slice(0, k + 1).forEach(([a, b, c], i) => { if (Math.abs(b) > 1e-9) I.fn(g, A, (x) => (c - a * x) / b, { sw: i === k ? 2.6 : 1.2, dash: i === k ? null : "4 4" }); else I.seg(g, A, c / a, -2, c / a, 12, { sw: i === k ? 2.6 : 1.2, dash: i === k ? null : "4 4" }); });
        if (PP.length >= 3) I.poly(g, A, PP, { fill: "hatch", sw: 3 });
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      F("Начинаем с большого квадрата (ограничивающей рамки).", draw(-1));
      H.forEach((h, k) => { poly = clip(poly, h); F(`Полуплоскость ${h[0]}x + ${h[1]}y ≥ ${h[2]}: отрезаем лишнее. Осталось вершин: ${poly.length}${poly.length < 3 ? " — пересечение пусто" : ""}.`, draw(k)); });
      F("Здесь — простое отсечение O(n²). Алгоритм из тимбука: сортировка по углу + дек, O(n log n). Пустой/неограниченный случай проверяйте рамкой.", draw(H.length - 1));
    },
  });

  def("sweep-line-does-any-pair-of-segments-intersect", {
    kind: "сканирующая прямая", input: "1 2 6 3, 2 6 8 7, 3 4 9 1, 5 8 9 9, 7 2 9 5", hint: "отрезки x1 y1 x2 y2",
    run(inp, F) {
      const S = inp.split(",").map((t) => nums(t)).filter((s) => s.length === 4).map(([a, b, c, d]) => (a <= c ? [[a, b], [c, d]] : [[c, d], [a, b]])).slice(0, 8);
      const yAt = (s, x) => (s[1][0] === s[0][0] ? s[0][1] : s[0][1] + ((s[1][1] - s[0][1]) * (x - s[0][0])) / (s[1][0] - s[0][0]));
      const inter = (s, t) => { const d1 = cross(s[0], s[1], t[0]), d2 = cross(s[0], s[1], t[1]), d3 = cross(t[0], t[1], s[0]), d4 = cross(t[0], t[1], s[1]); return d1 * d2 <= 0 && d3 * d4 <= 0; };
      const ev = S.flatMap((s, i) => [[s[0][0], 0, i], [s[1][0], 1, i]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const act = []; let found = null;
      const draw = (x, chk, note) => { const Ac = act.slice(); return (g) => {
        const A = plane(g, [0, 10]);
        S.forEach((s, i) => I.seg(g, A, ...s[0], ...s[1], { sw: chk.includes(i) ? 4.5 : Ac.includes(i) ? 2.6 : 1.4, dash: Ac.includes(i) || chk.includes(i) ? null : "4 4" }));
        S.forEach((s, i) => I.text(g, A.X(s[0][0]) - 10, A.Y(s[0][1]), "s" + i, { size: 12, anchor: "end", halo: true }));
        if (x !== null) I.seg(g, A, x, 0, x, 10, { sw: 1.6, color: "#888" });
        I.text(g, 660, 60, "активные (по y):", { anchor: "start", size: 13, bold: true }); Ac.slice().sort((a, b) => yAt(S[b], x ?? 0) - yAt(S[a], x ?? 0)).forEach((i, k) => I.text(g, 660, 84 + k * 22, "s" + i, { anchor: "start", size: 14 }));
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      for (const [x, typ, i] of ev) {
        if (found) break;
        const sorted = () => act.slice().sort((a, b) => yAt(S[a], x) - yAt(S[b], x));
        if (typ === 0) { act.push(i); const o = sorted(), k = o.indexOf(i), nb = [o[k - 1], o[k + 1]].filter((v) => v !== undefined); const hit = nb.find((j) => inter(S[i], S[j])); F(`x = ${x}: начало s${i}. Вставляем в set по y и проверяем только соседей: ${nb.map((j) => "s" + j).join(", ") || "нет"}.${hit !== undefined ? ` <b>s${i} и s${hit} пересекаются!</b>` : ""}`, draw(x, hit !== undefined ? [i, hit] : [i])); if (hit !== undefined) found = [i, hit]; }
        else { const o = sorted(), k = o.indexOf(i), a = o[k - 1], b = o[k + 1]; act.splice(act.indexOf(i), 1); const hit = a !== undefined && b !== undefined && inter(S[a], S[b]); F(`x = ${x}: конец s${i}. Удаляем; его соседи ${a !== undefined ? "s" + a : "—"} и ${b !== undefined ? "s" + b : "—"} становятся соседями — проверяем их.${hit ? " <b>Пересекаются!</b>" : ""}`, draw(x, hit ? [a, b] : [])); if (hit) found = [a, b]; }
      }
      F(found ? `Найдено пересечение s${found[0]} и s${found[1]}. Если до первого пересечения порядок по y не меняется, достаточно проверять соседей: O(n log n).` : "Пересечений нет. O(n log n).", draw(null, found || []));
    },
  });

  def("manhattan-and-chebyshev-distance", {
    kind: "поворот на 45°", input: "1 1, 4 7, 8 2, 6 5, 2 8", hint: "точки: наибольшее манхэттенское расстояние",
    run(inp, F) {
      const P = pts(inp, []).slice(0, 12);
      F("Шар манхэттенской метрики |dx| + |dy| ≤ r — ромб; чебышёвской max(|dx|, |dy|) ≤ r — квадрат.", (g) => { const A = plane(g, [-5, 5], { x: 50, w: 340, h: 340, y: 60 }); I.poly(g, A, [[3, 0], [0, 3], [-3, 0], [0, -3]], { fill: "hatch", sw: 2.4 }); const B = plane(g, [-5, 5], { x: 430, w: 340, h: 340, y: 60 }); I.poly(g, B, [[3, 3], [-3, 3], [-3, -3], [3, -3]], { fill: "dots", sw: 2.4 }); I.text(g, 220, 440, "манхэттен", { size: 14, italic: true, serif: true }); I.text(g, 600, 440, "Чебышёв", { size: 14, italic: true, serif: true }); });
      const Q = P.map(([x, y]) => [x + y, x - y]);
      F("Поворот (x, y) → (x + y, x − y) превращает ромб в квадрат: манхэттенское расстояние = чебышёвское в новых координатах.", (g) => { const A = plane(g, [-10, 18], { step: 2 }); P.forEach((p, i) => I.pt(g, A, p[0], p[1], { r: 5, fill: "white", label: "" + i })); Q.forEach((p, i) => I.pt(g, A, p[0], p[1], { r: 6, fill: "black", label: i + "'" })); });
      const su = Q.map((q) => q[0]), df = Q.map((q) => q[1]); const best = Math.max(Math.max(...su) - Math.min(...su), Math.max(...df) - Math.min(...df));
      F(`Максимальное манхэттенское расстояние = max(max(x+y) − min(x+y), max(x−y) − min(x−y)) = <b>${best}</b> — за O(n). Манхэттенский MST: для каждой точки ближайший сосед в 8 октантах — O(n log n).`, (g) => { const A = plane(g, [-10, 18], { step: 2 }); I.poly(g, A, [[Math.min(...su), Math.min(...df)], [Math.max(...su), Math.min(...df)], [Math.max(...su), Math.max(...df)], [Math.min(...su), Math.max(...df)]], { sw: 2, dash: true }); Q.forEach((p, i) => I.pt(g, A, p[0], p[1], { r: 6, fill: "black", label: i + "'" })); });
    },
  });

  def("geometry-notes", {
    kind: "Вороной / Делоне", input: "2 2, 8 1, 5 5, 1 8, 9 7, 6 9, 3 5", hint: "точки-центры",
    run(inp, F) {
      const S = pts(inp, []).slice(0, 9); const fills = ["hatch", "dots", "cross", "vert", "gray", "light", "white", "hatch", "dots"];
      const cellsDraw = (g, A, withDel) => {
        const step = 0.25; const owner = (x, y) => { let b = 0; S.forEach((s, i) => { if (dist(s, [x, y]) < dist(S[b], [x, y])) b = i; }); return b; };
        const adj = new Set();
        for (let x = 0; x < 10; x += step) for (let y = 0; y < 10; y += step) { const o = owner(x + step / 2, y + step / 2); I.rect(g, A.X(x), A.Y(y + step), A.X(x + step) - A.X(x) + 0.5, A.Y(y) - A.Y(y + step) + 0.5, { fill: fills[o], sw: 0 }); const o2 = owner(x + step * 1.5, y + step / 2), o3 = owner(x + step / 2, y + step * 1.5); if (o2 !== o && x + step < 10) adj.add(Math.min(o, o2) + "," + Math.max(o, o2)); if (o3 !== o && y + step < 10) adj.add(Math.min(o, o3) + "," + Math.max(o, o3)); }
        if (withDel) adj.forEach((k) => { const [a, b] = k.split(",").map(Number); I.seg(g, A, ...S[a], ...S[b], { sw: 2.6 }); });
        S.forEach((s, i) => I.pt(g, A, s[0], s[1], { r: 6, fill: "black", label: "" + i }));
      };
      F("Диаграмма Вороного: каждой точке — область плоскости, где она ближайшая (здесь каждая область своей штриховкой).", (g) => { const A = plane(g, [0, 10], { grid: false }); cellsDraw(g, A, false); });
      F("Триангуляция Делоне — двойственный граф: соединяем точки с соседними областями. Её рёбра содержат евклидов MST; описанные окружности треугольников пусты.", (g) => { const A = plane(g, [0, 10], { grid: false }); cellsDraw(g, A, true); });
      F("В тимбуке — заметки: Делоне за O(n log n) (или через 3D-оболочку на параболоиде), локализация точки, пересечение полигонов, формулы площадей и объёмов.", (g) => { const A = plane(g, [0, 10], { grid: false }); cellsDraw(g, A, true); });
    },
  });
})();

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
    kind: "векторы", input: "4 1, 2 3 | -1 3, 3 -2, -2 -1, 8 2, 1 4", hint: "векторы a, b | проверочные векторы c",
    run(inp, F) {
      const [p0, q0] = inp.split("|"); const [a, b] = pts(p0, [[4, 1], [2, 3]]); const C = pts(q0, [[-1, 3], [3, -2], [-2, -1], [8, 2]]).slice(0, 5);
      const r = bounds([[0, 0], a, b, [a[0] + b[0], a[1] + b[1]], [b[0] - a[0], b[1] - a[1]], [-a[1], a[0]], ...C]);
      const base = (g, o = {}) => { const A = plane(g, r); if (!o.noA) { I.seg(g, A, 0, 0, a[0], a[1], { arrow: true, sw: 3 }); I.pt(g, A, a[0], a[1], { r: 2, label: "a" }); } if (!o.noB) { I.seg(g, A, 0, 0, b[0], b[1], { arrow: true, sw: 3 }); I.pt(g, A, b[0], b[1], { r: 2, label: "b" }); } return A; };
      const len = (v) => Math.hypot(v[0], v[1]);
      const dot = a[0] * b[0] + a[1] * b[1], cr = a[0] * b[1] - a[1] * b[0];
      F(`Векторы a = (${a}) и b = (${b}). Точка и вектор хранятся одинаково — парой чисел.`, (g) => base(g),
        "Вектор — направление и длина, точка — позиция. В коде это одна структура P{x, y} с операциями +, −, умножение на число. Вектор из A в B — это B − A.");
      F(`Длины: |a| = √(${a[0]}² + ${a[1]}²) = ${f2(len(a))}, |b| = ${f2(len(b))}. В целых считаем квадрат длины — без корня и без погрешности.`, (g) => { const A = base(g); I.seg(g, A, a[0], 0, a[0], a[1], { dash: true, sw: 1 }); I.seg(g, A, 0, 0, a[0], 0, { dash: true, sw: 1 }); });
      F(`Сумма a + b = (${a[0] + b[0]}, ${a[1] + b[1]}) — диагональ параллелограмма (правило параллелограмма).`, (g) => { const A = base(g); const s = [a[0] + b[0], a[1] + b[1]]; I.seg(g, A, a[0], a[1], s[0], s[1], { dash: true }); I.seg(g, A, b[0], b[1], s[0], s[1], { dash: true }); I.seg(g, A, 0, 0, s[0], s[1], { arrow: true, sw: 4 }); I.pt(g, A, s[0], s[1], { r: 3, label: "a+b" }); });
      F(`Разность b − a = (${b[0] - a[0]}, ${b[1] - a[1]}) — вектор из конца a в конец b.`, (g) => { const A = base(g); I.seg(g, A, a[0], a[1], b[0], b[1], { arrow: true, sw: 4 }); I.pt(g, A, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { r: 2, label: "b − a" }); });
      F(`Скалярное произведение: a·b = ${a[0]}·${b[0]} + ${a[1]}·${b[1]} = <b>${dot}</b>.`, (g) => base(g), "a·b = |a|·|b|·cos θ. Это «насколько b смотрит в ту же сторону, что a». Считается в целых числах точно.");
      F(`a·b ${dot > 0 ? "> 0 — угол острый" : dot < 0 ? "< 0 — угол тупой" : "= 0 — перпендикулярны"}: cos θ = ${f2(dot / len(a) / len(b))}, θ ≈ ${f2((Math.acos(dot / len(a) / len(b)) * 180) / Math.PI)}°.`, (g) => { const A = base(g); I.path(g, `M${A.X(a[0] * 0.25)},${A.Y(a[1] * 0.25)} Q${A.X((a[0] + b[0]) * 0.2)},${A.Y((a[1] + b[1]) * 0.2)} ${A.X(b[0] * 0.25)},${A.Y(b[1] * 0.25)}`, { sw: 2 }); });
      const t = dot / (a[0] ** 2 + a[1] ** 2);
      F(`Проекция b на a: длина a·b / |a| = ${f2(dot / len(a))}; точка проекции = a · (a·b / |a|²) = (${f2(a[0] * t)}, ${f2(a[1] * t)}).`, (g) => { const A = base(g); I.seg(g, A, b[0], b[1], a[0] * t, a[1] * t, { dash: true }); I.seg(g, A, 0, 0, a[0] * t, a[1] * t, { sw: 6 }); I.pt(g, A, a[0] * t, a[1] * t, { r: 4, fill: "white", label: "проекция" }); }, "Проекция нужна для расстояния от точки до прямой/отрезка и для «ближайшей точки на прямой».");
      F(`Векторное (псевдоскалярное) произведение: a × b = ${a[0]}·${b[1]} − ${a[1]}·${b[0]} = <b>${cr}</b>.`, (g) => base(g), "a × b = |a|·|b|·sin θ — ориентированная площадь параллелограмма на a и b. Это главный инструмент всей вычислительной геометрии.");
      F(`|a × b| = ${Math.abs(cr)} — площадь параллелограмма (штриховка); треугольника — вдвое меньше: ${Math.abs(cr) / 2}.`, (g) => { const A = base(g); I.poly(g, A, [[0, 0], a, [a[0] + b[0], a[1] + b[1]], b], { fill: "hatch", sw: 1.2 }); base(g); });
      F(`Знак: a × b ${cr > 0 ? "> 0 — b левее a (поворот против часовой)" : cr < 0 ? "< 0 — b правее a (по часовой)" : "= 0 — коллинеарны"}.`, (g) => { const A = base(g); I.poly(g, A, [[0, 0], a, b], { fill: cr > 0 ? "dots" : "cross", sw: 1 }); }, "cross(O, A, B) = (A − O) × (B − O) — поворот при движении O → A → B: > 0 налево, < 0 направо, 0 — на одной прямой. На этом тесте строятся оболочки, пересечения отрезков, точка в многоугольнике.");
      C.forEach((c, i) => { const v = a[0] * c[1] - a[1] * c[0];
        F(`Проверка c${i + 1} = (${c}): a × c = ${a[0]}·${c[1]} − ${a[1]}·${c[0]} = ${v} → c ${v > 0 ? "<b>слева</b> от a" : v < 0 ? "<b>справа</b> от a" : "на прямой a"}.`, (g) => { const A = base(g, { noB: true }); I.fn(g, A, (x) => (a[0] ? (a[1] / a[0]) * x : 0), { dash: "4 4", sw: 1 }); I.seg(g, A, 0, 0, c[0], c[1], { arrow: true, sw: 3 }); I.pt(g, A, c[0], c[1], { r: 6, fill: v > 0 ? "black" : v < 0 ? "white" : "hatch", label: "c" + (i + 1) }); }); });
      F(`Поворот на 90° против часовой: perp(a) = (−a.y, a.x) = (${-a[1]}, ${a[0]}). Перпендикуляр — нормаль к прямой.`, (g) => { const A = base(g, { noB: true }); I.seg(g, A, 0, 0, -a[1], a[0], { arrow: true, dash: true, sw: 2 }); I.pt(g, A, -a[1], a[0], { r: 2, label: "perp(a)" }); });
      const th = Math.PI / 6, ra = [a[0] * Math.cos(th) - a[1] * Math.sin(th), a[0] * Math.sin(th) + a[1] * Math.cos(th)];
      F(`Поворот на угол θ = 30°: (x cos θ − y sin θ, x sin θ + y cos θ) = (${f2(ra[0])}, ${f2(ra[1])}).`, (g) => { const A = base(g, { noB: true }); I.seg(g, A, 0, 0, ra[0], ra[1], { arrow: true, sw: 2.5, dash: true }); I.pt(g, A, ra[0], ra[1], { r: 2, label: "rot(a)" }); });
      F(`Угол между a и b: atan2(a × b, a·b) = atan2(${cr}, ${dot}) = ${f2((Math.atan2(cr, dot) * 180) / Math.PI)}°. atan2 точнее, чем acos.`, (g) => base(g), "acos теряет точность около 0° и 180°, atan2 — нет. Полярный угол точки: atan2(y, x) ∈ (−π, π].");
      const all = [a, b, ...C].map((v, i) => ({ v, n: i === 0 ? "a" : i === 1 ? "b" : "c" + (i - 1), ang: Math.atan2(v[1], v[0]) })).sort((x, y) => x.ang - y.ang);
      F(`Полярная сортировка (по углу от оси x): ${all.map((x) => x.n).join(", ")}.`, (g) => { const A = plane(g, r); all.forEach((x, k) => { I.seg(g, A, 0, 0, x.v[0], x.v[1], { arrow: true, sw: 2 }); I.pt(g, A, x.v[0], x.v[1], { r: 2, label: `${k + 1}: ${x.n}` }); }); },
        "Без вещественных чисел: сначала по полуплоскости (y > 0 или y = 0, x > 0 — верхняя), внутри — по знаку cross. Это нужно для оболочки, сортировки событий по углу, суммы Минковского.");
      F("Правило: по возможности всё в целых (long long): cross и dot точные. Для вещественных — сравнение с eps ≈ 1e−9.", (g) => base(g), "Произведение координат до 10⁹ влезает в long long (до 10¹⁸), а cross от трёх точек — разность двух таких произведений: осторожно с переполнением, при |x| ≤ 10⁹ иногда нужен __int128.");
    },
  });

  def("lines-and-segments-intersection-distance-project", {
    kind: "отрезки", input: "1 1, 8 6, 2 7, 7 1 | 3 8 | 1 2, 4 2, 6 2, 9 2", hint: "A B C D (отрезки AB и CD) | точка P | второй пример: два отрезка",
    run(inp, F) {
      const [p0, q0, w0] = inp.split("|"); const [A0, B0, C0, D0] = pts(p0, [[1, 1], [8, 6], [2, 7], [7, 1]]); const P = pts(q0, [[3, 8]])[0];
      const [E0, F0, G0, H0] = pts(w0, [[1, 2], [4, 2], [6, 2], [9, 2]]);
      const r = bounds([A0, B0, C0, D0, P, E0, F0, G0, H0]);
      const base = (g, o = {}) => { const A = plane(g, r); I.seg(g, A, ...A0, ...B0, { sw: 3 }); I.seg(g, A, ...C0, ...D0, { sw: o.thinCD ? 1.5 : 3 }); [["A", A0], ["B", B0], ["C", C0], ["D", D0]].forEach(([l, p]) => I.pt(g, A, p[0], p[1], { r: 5, label: l })); return A; };
      const lineAB = (g, A, p, q) => { if (q[0] !== p[0]) I.fn(g, A, (x) => p[1] + ((q[1] - p[1]) / (q[0] - p[0])) * (x - p[0]), { dash: "4 4", sw: 1 }); else I.seg(g, A, p[0], r[0], p[0], r[1], { dash: "4 4", sw: 1 }); };
      const la = A0[1] - B0[1], lb = B0[0] - A0[0], lc = la * A0[0] + lb * A0[1];
      F("Два отрезка AB и CD. Пересекаются ли они, и где? Всё решается знаками векторного произведения.", (g) => base(g),
        "Тест на пересечение отрезков: концы CD лежат по разные стороны прямой AB, и концы AB — по разные стороны прямой CD. Плюс отдельный случай коллинеарных отрезков.");
      F(`Прямая AB в виде a·x + b·y = c: a = y_A − y_B = ${la}, b = x_B − x_A = ${lb}, c = ${lc}. Нормаль (a, b) перпендикулярна AB.`, (g) => { const A = base(g); lineAB(g, A, A0, B0); });
      const d1 = cross(A0, B0, C0), d2 = cross(A0, B0, D0), d3 = cross(C0, D0, A0), d4 = cross(C0, D0, B0);
      F(`cross(A, B, C) = ${d1}: C ${d1 > 0 ? "слева" : d1 < 0 ? "справа" : "на прямой"} от AB.`, (g) => { const A = base(g); lineAB(g, A, A0, B0); I.pt(g, A, ...C0, { r: 8, fill: "black", label: "C" }); });
      F(`cross(A, B, D) = ${d2}: D ${d2 > 0 ? "слева" : d2 < 0 ? "справа" : "на прямой"}. Знаки ${d1 * d2 < 0 ? "разные — C и D по разные стороны прямой AB ✓" : "не разные — по одну сторону ✗"}.`, (g) => { const A = base(g); lineAB(g, A, A0, B0); I.pt(g, A, ...D0, { r: 8, fill: "black", label: "D" }); });
      F(`Этого мало: прямая AB может пересекать CD вне отрезка AB. Проверяем симметрично относительно прямой CD.`, (g) => { const A = base(g); lineAB(g, A, C0, D0); });
      F(`cross(C, D, A) = ${d3}, cross(C, D, B) = ${d4}: ${d3 * d4 < 0 ? "разные знаки ✓" : "не разные ✗"}.`, (g) => { const A = base(g); lineAB(g, A, C0, D0); I.pt(g, A, ...A0, { r: 8, fill: "black", label: "A" }); I.pt(g, A, ...B0, { r: 8, fill: "black", label: "B" }); });
      const inter = d1 * d2 <= 0 && d3 * d4 <= 0;
      const t = d3 / (d3 - d4), X = [A0[0] + (B0[0] - A0[0]) * t, A0[1] + (B0[1] - A0[1]) * t];
      F(inter ? "Оба условия выполнены — отрезки <b>пересекаются</b>." : "Отрезки не пересекаются.", (g) => base(g));
      if (inter) {
        F(`Точка пересечения: X = A + (B − A)·t, t = cross(C,D,A) / (cross(C,D,A) − cross(C,D,B)) = ${d3} / ${d3 - d4} = ${f2(t)}.`, (g) => { const A = base(g); I.seg(g, A, ...A0, X[0], X[1], { sw: 6 }); }, "t — доля пути от A к B. cross(C, D, ·) — «высота» точки над прямой CD; она линейно меняется вдоль AB и обращается в 0 ровно в X.");
        F(`X = (${f2(X[0])}, ${f2(X[1])}).`, (g) => { const A = base(g); I.pt(g, A, X[0], X[1], { r: 8, fill: "hatch", label: "X" }); });
      }
      const ab = [B0[0] - A0[0], B0[1] - A0[1]], tr = ((P[0] - A0[0]) * ab[0] + (P[1] - A0[1]) * ab[1]) / (ab[0] ** 2 + ab[1] ** 2), tt = Math.max(0, Math.min(1, tr)), H = [A0[0] + ab[0] * tt, A0[1] + ab[1] * tt], Hl = [A0[0] + ab[0] * tr, A0[1] + ab[1] * tr];
      F(`Точка P = (${P}). Расстояние до прямой AB: |cross(A, B, P)| / |AB| = ${Math.abs(cross(A0, B0, P))} / ${f2(Math.hypot(...ab))} = ${f2(Math.abs(cross(A0, B0, P)) / Math.hypot(...ab))}.`, (g) => { const A = base(g, { thinCD: true }); lineAB(g, A, A0, B0); I.pt(g, A, P[0], P[1], { r: 6, label: "P" }); I.seg(g, A, P[0], P[1], Hl[0], Hl[1], { dash: true, sw: 2 }); }, "Площадь параллелограмма на AB и AP = |cross| = основание × высота, поэтому высота = |cross| / |AB|.");
      F(`Проекция P на прямую: параметр t = (P − A)·(B − A) / |B − A|² = ${f2(tr)}${tr < 0 || tr > 1 ? " — вне [0, 1], ближайшая точка отрезка — его конец" : " — внутри отрезка"}.`, (g) => { const A = base(g, { thinCD: true }); lineAB(g, A, A0, B0); I.pt(g, A, P[0], P[1], { r: 6, label: "P" }); I.pt(g, A, Hl[0], Hl[1], { r: 5, fill: "white", label: "t=" + f2(tr) }); });
      F(`Обрезаем t до [0, 1] → ближайшая точка H = (${f2(H[0])}, ${f2(H[1])}); расстояние до отрезка = ${f2(dist(P, H))}.`, (g) => { const A = base(g, { thinCD: true }); I.pt(g, A, P[0], P[1], { r: 6, label: "P" }); I.seg(g, A, P[0], P[1], H[0], H[1], { dash: true, sw: 2 }); I.pt(g, A, H[0], H[1], { r: 5, fill: "white", label: "H" }); });
      const base2 = (g) => { const A = plane(g, r); I.seg(g, A, ...E0, ...F0, { sw: 3.5 }); I.seg(g, A, ...G0, ...H0, { sw: 3.5, dash: "8 4" }); [["E", E0], ["F", F0], ["G", G0], ["H", H0]].forEach(([l, p]) => I.pt(g, A, p[0], p[1], { r: 5, label: l })); return A; };
      const e1 = cross(E0, F0, G0), e2 = cross(E0, F0, H0);
      F(`Второй пример: EF и GH. cross(E, F, G) = ${e1}, cross(E, F, H) = ${e2}.${!e1 && !e2 ? " Оба нуля — отрезки <b>коллинеарны</b>: знаки ничего не решают." : ""}`, (g) => base2(g), "Коллинеарный случай — главный источник ошибок. Нужна отдельная проверка: пересекаются ли проекции отрезков на ось x (и на ось y).");
      const ov = (p, q, s, t2, k) => Math.max(Math.min(p[k], q[k]), Math.min(s[k], t2[k])) <= Math.min(Math.max(p[k], q[k]), Math.max(s[k], t2[k]));
      const ovx = ov(E0, F0, G0, H0, 0), ovy = ov(E0, F0, G0, H0, 1);
      F(`Проекции на x: [${Math.min(E0[0], F0[0])}, ${Math.max(E0[0], F0[0])}] и [${Math.min(G0[0], H0[0])}, ${Math.max(G0[0], H0[0])}] — ${ovx ? "пересекаются" : "не пересекаются"}; на y — ${ovy ? "пересекаются" : "нет"}. ${ovx && ovy && !e1 && !e2 ? "Отрезки пересекаются." : "Общих точек нет."}`, (g) => base2(g));
      const psd = (p, s, t2) => { const v = [t2[0] - s[0], t2[1] - s[1]], q = Math.max(0, Math.min(1, ((p[0] - s[0]) * v[0] + (p[1] - s[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2 || 1))); return [dist(p, [s[0] + v[0] * q, s[1] + v[1] * q]), [s[0] + v[0] * q, s[1] + v[1] * q]]; };
      const cands = [["E", E0, G0, H0], ["F", F0, G0, H0], ["G", G0, E0, F0], ["H", H0, E0, F0]].map(([n, p, s, t2]) => [n, p, ...psd(p, s, t2)]);
      cands.forEach(([n, p, d, q]) => F(`Расстояние от ${n} до другого отрезка: ${f2(d)}.`, (g) => { const A = base2(g); I.seg(g, A, p[0], p[1], q[0], q[1], { sw: 2, dash: true }); I.pt(g, A, p[0], p[1], { r: 8, fill: "black", label: n }); }));
      const best = cands.reduce((x, y) => (y[2] < x[2] ? y : x));
      F("Итак, для отрезков: 4 знака cross + проверка коллинеарности по проекциям. Для расстояния — 4 проекции «конец → отрезок».", (g) => base2(g));
      F(`Расстояние между непересекающимися отрезками = минимум из четырёх расстояний «конец — отрезок» = <b>${f2(best[2])}</b>.`, (g) => { const A = base2(g); I.seg(g, A, best[1][0], best[1][1], best[3][0], best[3][1], { sw: 4 }); }, "Если отрезки пересекаются — расстояние 0. Иначе ближайшая пара точек всегда включает конец одного из отрезков.");
    },
  });

  def("polygons-area-point-inside-lattice-points", {
    kind: "многоугольник", input: "1 1, 7 2, 8 6, 4 8, 2 5 | 5 4", hint: "вершины (целые) | точка",
    run(inp, F) {
      const [p0, q0] = inp.split("|"); const P = pts(p0, [[1, 1], [7, 2], [8, 6], [4, 8], [2, 5]]).slice(0, 8), n = P.length; const Q = pts(q0, [[5, 4]])[0]; const r = bounds(P.concat([Q, [0, 0]]));
      const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
      F(`Многоугольник из ${n} вершин (по порядку обхода). Посчитаем площадь, проверим точку и посчитаем целые точки.`, (g) => { const A = plane(g, r); I.poly(g, A, P, { sw: 3 }); P.forEach((p, i) => I.pt(g, A, p[0], p[1], { r: 4, label: "P" + i })); },
        "Формула площади Гаусса (шнурования): 2S = Σ (x_i·y_{i+1} − x_{i+1}·y_i). Каждое слагаемое — ориентированная площадь треугольника (O, P_i, P_{i+1}).");
      let S2 = 0; const terms = [];
      P.forEach((p, i) => { const q = P[(i + 1) % n], c = p[0] * q[1] - p[1] * q[0]; S2 += c; terms.push(c); const T = terms.slice();
        F(`Ребро P${i}→P${(i + 1) % n}: cross = ${p[0]}·${q[1]} − ${p[1]}·${q[0]} = ${c}. Сумма: ${S2}.`, (g) => { const A = plane(g, r); T.forEach((tv, k) => { const a = P[k], b = P[(k + 1) % n]; I.poly(g, A, [[0, 0], a, b], { fill: k === i ? (tv > 0 ? "hatch" : "cross") : "light", sw: 0.8 }); }); I.poly(g, A, P, { sw: 3 }); I.pt(g, A, 0, 0, { r: 4, label: "O" }); },
          i === 0 ? "Треугольники с вершиной в начале координат. Положительные (против часовой) прибавляются, отрицательные вычитаются — лишнее взаимно сокращается." : undefined); });
      F(`2S = ${S2} → S = <b>${Math.abs(S2) / 2}</b>. Знак ${S2 > 0 ? "«+» — обход против часовой" : "«−» — по часовой"}.`, (g) => { const A = plane(g, r); I.poly(g, A, P, { sw: 3, fill: "hatch" }); });
      F(`Точка Q = (${Q}): внутри? Пускаем луч вправо и считаем пересечения с границей.`, (g) => { const A = plane(g, r); I.poly(g, A, P, { sw: 3 }); I.seg(g, A, Q[0], Q[1], r[1], Q[1], { arrow: true, dash: true }); I.pt(g, A, Q[0], Q[1], { r: 7, label: "Q" }); },
        "Чётность пересечений: каждый раз, пересекая границу, мы входим внутрь или выходим. Нечётно — внутри. Чтобы вершины на уровне луча не считались дважды, используем полуоткрытое правило (y_i > y) ≠ (y_{i+1} > y).");
      let cnt = 0;
      P.forEach((p, i) => { const q = P[(i + 1) % n]; const span = (p[1] > Q[1]) !== (q[1] > Q[1]); const xi = span ? p[0] + ((Q[1] - p[1]) * (q[0] - p[0])) / (q[1] - p[1]) : null; const hit = span && Q[0] < xi; if (hit) cnt++; const c = cnt;
        F(`Ребро P${i}→P${(i + 1) % n}: ${!span ? "не пересекает уровень y = " + Q[1] : `пересекает уровень в x = ${f2(xi)} — ${hit ? "правее Q, считаем" : "левее Q, не считаем"}`}. Пересечений: ${c}.`, (g) => { const A = plane(g, r); I.poly(g, A, P, { sw: 1.5 }); I.seg(g, A, p[0], p[1], q[0], q[1], { sw: 4.5 }); I.seg(g, A, Q[0], Q[1], r[1], Q[1], { arrow: true, dash: true }); if (span) I.pt(g, A, xi, Q[1], { r: 5, fill: hit ? "black" : "white" }); I.pt(g, A, Q[0], Q[1], { r: 7, label: "Q" }); }); });
      F(`${cnt} пересечений — ${cnt % 2 ? "нечётно: Q <b>внутри</b>" : "чётно: Q <b>снаружи</b>"}. O(n). Точку на границе проверяют отдельно (cross = 0 и внутри bbox ребра).`, (g) => { const A = plane(g, r); I.poly(g, A, P, { sw: 3 }); I.pt(g, A, Q[0], Q[1], { r: 7, fill: cnt % 2 ? "black" : "white", label: "Q" }); });
      let B = 0;
      P.forEach((p, i) => { const q = P[(i + 1) % n], gg = gcd(q[0] - p[0], q[1] - p[1]); B += gg; const b = B;
        F(`Целых точек на ребре P${i}→P${(i + 1) % n} (без одного конца): gcd(|${q[0] - p[0]}|, |${q[1] - p[1]}|) = ${gg}. Всего на границе: ${b}.`, (g) => { const A = plane(g, r); I.poly(g, A, P, { sw: 1.5 }); I.seg(g, A, p[0], p[1], q[0], q[1], { sw: 4 }); for (let k = 0; k < gg; k++) I.pt(g, A, p[0] + ((q[0] - p[0]) * k) / gg, p[1] + ((q[1] - p[1]) * k) / gg, { r: 5, fill: "black" }); },
          i === 0 ? "Шаг между соседними целыми точками на отрезке — (dx/g, dy/g), где g = gcd(dx, dy). Поэтому точек g + 1, считая оба конца." : undefined); });
      const In = Math.abs(S2) / 2 - B / 2 + 1;
      F(`Формула Пика: S = I + B/2 − 1 ⇒ I = ${Math.abs(S2) / 2} − ${B}/2 + 1 = <b>${In}</b> целых точек внутри.`, (g) => { const A = plane(g, r); I.poly(g, A, P, { sw: 2.5, fill: "light" }); for (let x = r[0]; x <= r[1]; x++) for (let y = r[0]; y <= r[1]; y++) { let c = 0, on = false; P.forEach((p, i) => { const q = P[(i + 1) % n]; if (cross(p, q, [x, y]) === 0 && Math.min(p[0], q[0]) <= x && x <= Math.max(p[0], q[0]) && Math.min(p[1], q[1]) <= y && y <= Math.max(p[1], q[1])) on = true; if ((p[1] > y) !== (q[1] > y) && x < p[0] + ((y - p[1]) * (q[0] - p[0])) / (q[1] - p[1])) c++; }); if (on) I.pt(g, A, x, y, { r: 5, fill: "black" }); else if (c % 2) I.pt(g, A, x, y, { r: 5, fill: "hatch" }); } },
        "Пик работает только для многоугольников с целыми вершинами. Штриховка — внутренние точки, чёрные — на границе.");
    },
  });

  def("lattice-points-under-a-line", {
    kind: "floor sum", input: "14 3 2 5", hint: "n a b c: Σ_{x=0}^{n−1} ⌊(a·x + b)/c⌋",
    run(inp, F) {
      const [n, a, b, c0] = nums(inp, [14, 3, 2, 5]).map((v) => Math.max(0, Math.floor(v))); const c = c0 || 1; const N = Math.min(n, 20);
      const f = (x) => Math.floor((a * x + b) / c); const tot = range(N).reduce((s, x) => s + f(x), 0);
      const ym = Math.max(2, f(N - 1) + 1);
      const draw = (k) => (g) => {
        const A = I.axes(g, { xr: [0, N], yr: [0, ym], x: 120, y: 30, w: 560, h: 400, step: 1 });
        I.fn(g, A, (x) => (a * x + b) / c, { sw: 2.6, label: `y = (${a}x + ${b}) / ${c}` });
        for (let x = 0; x < N; x++) for (let y = 1; y <= f(x); y++) I.pt(g, A, x, y, { r: 5, fill: x === k ? "black" : x < k ? "hatch" : "white" });
      };
      F(`Считаем целые точки (x, y) с 0 ≤ x < ${N}, 1 ≤ y ≤ (${a}x + ${b})/${c} — это Σ ⌊(${a}x + ${b})/${c}⌋.`, draw(-1), "Такие суммы («floor sum») встречаются в задачах на подсчёт точек под прямой, в суммах остатков, в количестве решений линейных неравенств. Наивно — O(n), но n бывает 10¹⁸.");
      let acc = 0;
      for (let k = 0; k < N; k++) { acc += f(k); F(`x = ${k}: ⌊(${a}·${k} + ${b})/${c}⌋ = ${f(k)} точек. Сумма: ${acc}.`, draw(k)); }
      F(`Сумма = <b>${tot}</b>. Теперь то же за O(log) — алгоритм, похожий на Евклида.`, draw(N));
      const lines = []; let ans = 0;
      const fs = (nn, m, aa, bb, depth) => {
        if (depth > 8) return;
        const L = [];
        if (aa >= m) { const add = ((nn - 1) * nn / 2) * Math.floor(aa / m); ans += add; L.push(`a = ${aa} ≥ m = ${m}: + n(n−1)/2·⌊a/m⌋ = ${add}; a = ${aa % m}`); aa %= m; }
        if (bb >= m) { const add = nn * Math.floor(bb / m); ans += add; L.push(`b = ${bb} ≥ m: + n·⌊b/m⌋ = ${add}; b = ${bb % m}`); bb %= m; }
        const yMax = aa * nn + bb;
        if (yMax < m) { L.push(`a·n + b = ${yMax} < m — остальное 0. Готово.`); lines.push(`f(${nn}, ${m}, ${aa}, ${bb}):`, ...L.map((s) => "   " + s)); const LL = lines.slice(), A0 = ans; F(`Шаг ${depth + 1}: ${L.join("; ")}. Итог: ${A0}.`, (g) => { I.title(g, "floor_sum(n, m, a, b) = Σ ⌊(a·i + b)/m⌋"); V.lines(g, 60, 80, LL.slice(-14), { size: 15 }); }); return; }
        L.push(`меняем оси: n' = ⌊${yMax}/${m}⌋ = ${Math.floor(yMax / m)}, b' = ${yMax % m}; дальше f(n', a, m, b')`);
        lines.push(`f(${nn}, ${m}, ${aa}, ${bb}):`, ...L.map((s) => "   " + s)); const LL = lines.slice(), A0 = ans;
        F(`Шаг ${depth + 1}: ${L.join("; ")}. Накоплено ${A0}.`, (g) => { I.title(g, "floor_sum(n, m, a, b) = Σ ⌊(a·i + b)/m⌋"); V.lines(g, 60, 80, LL.slice(-14), { size: 15 }); },
          depth === 0 ? "Если a ≥ m или b ≥ m — выносим целые части: они дают арифметическую прогрессию. Иначе прямая «пологая», и мы смотрим на те же точки, поменяв оси местами: роли a и m меняются, как в алгоритме Евклида." : undefined);
        fs(Math.floor(yMax / m), aa, m, yMax % m, depth + 1);
      };
      fs(N, c, a, b, 0);
      F(`floor_sum = ${ans} ${ans === tot ? "— совпадает с прямым подсчётом ✓" : ""}. Глубина рекурсии O(log m).`, draw(N), "Код в разделе — нерекурсивный вариант той же идеи. Для Σ ⌊(a·x + b)/c⌋ с отрицательными a, b — сначала привести к неотрицательным.");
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
      const P = pts(inp, []).slice(0, 12), n = P.length;
      const Qt = [[0, 0], [2, 0], [1, 2]];
      let j = 1, best = 0, bp = [0, 0], wbest = Infinity, wedge = 0;
      const r0 = bounds(P, 2);
      const draw = (i, jj) => { const B = bp.slice(); return (g) => {
        const A = plane(g, r0); I.poly(g, A, P, { fill: "light", sw: 2.5 });
        if (i >= 0) { const a = P[i], b = P[(i + 1) % n], d = [b[0] - a[0], b[1] - a[1]]; I.seg(g, A, a[0] - d[0] * 3, a[1] - d[1] * 3, b[0] + d[0] * 3, b[1] + d[1] * 3, { sw: 2 }); const c = P[jj]; I.seg(g, A, c[0] - d[0] * 3, c[1] - d[1] * 3, c[0] + d[0] * 3, c[1] + d[1] * 3, { sw: 2, dash: true }); I.pt(g, A, c[0], c[1], { r: 7, fill: "black" }); }
        I.seg(g, A, ...P[B[0]], ...P[B[1]], { sw: 4 });
        P.forEach((p, k) => I.pt(g, A, p[0], p[1], { r: 4, label: k }));
      }; };
      F("Диаметр выпуклого многоугольника — самая дальняя пара вершин. Перебор пар O(n²); калиперы — O(n).", draw(-1, 0),
        "Две параллельные прямые («штангенциркуль») зажимают многоугольник. Поворачиваем их, прикладывая одну к каждому ребру по очереди; вторая касается самой дальней от ребра вершины. Самая дальняя пара вершин обязательно встретится как такая «противолежащая» пара.");
      let first = true;
      for (let i = 0; i < n; i++) {
        const a = P[i], b = P[(i + 1) % n];
        while (Math.abs(cross(a, b, P[(j + 1) % n])) > Math.abs(cross(a, b, P[j]))) { const old = j; j = (j + 1) % n; F(`Ребро ${i}–${(i + 1) % n}: вершина ${j} дальше от прямой, чем ${old} — двигаем указатель j.`, draw(i, j), first ? "Расстояние до прямой ребра — |cross| / |ребро|; сравниваем просто |cross|. Пока следующая вершина дальше — двигаем j. Указатель за весь алгоритм делает один оборот." : undefined); first = false; }
        for (const k of [i, (i + 1) % n]) if (dist(P[k], P[j]) > best) { best = dist(P[k], P[j]); bp = [k, j]; }
        const h = Math.abs(cross(a, b, P[j])) / dist(a, b); if (h < wbest) { wbest = h; wedge = i; }
        F(`Ребро ${i}–${(i + 1) % n}: противолежащая вершина ${j}, расстояние до ребра ${f2(h)}. Кандидаты в диаметр: (${i}, ${j}), (${(i + 1) % n}, ${j}). Лучший: ${f2(best)}.`, draw(i, j));
      }
      F(`Диаметр = <b>${f2(best)}</b> (жирный отрезок), вершины ${bp[0]} и ${bp[1]}.`, draw(-1, 0));
      F(`Ширина (минимальное расстояние между параллельными опорными прямыми) = ${f2(wbest)} — у ребра ${wedge}–${(wedge + 1) % n}.`, draw(wedge, (() => { let jj = 0, bh = -1; P.forEach((p, k) => { const h = Math.abs(cross(P[wedge], P[(wedge + 1) % n], p)); if (h > bh) { bh = h; jj = k; } }); return jj; })()), "Тем же проходом: минимальный по площади/периметру охватывающий прямоугольник (одна сторона лежит на ребре), максимальное расстояние между двумя выпуклыми многоугольниками.");
      const low = (S) => S.reduce((bi, p, k) => (p[1] < S[bi][1] || (p[1] === S[bi][1] && p[0] < S[bi][0]) ? k : bi), 0);
      const rot = (S) => { const k = low(S); return S.slice(k).concat(S.slice(0, k)); };
      const A1 = rot(P), B1 = rot(Qt), m = B1.length; const R = [];
      const r2 = bounds(P.concat(P.map((p) => [p[0] + 2, p[1] + 2])), 1);
      const drawM = (hlA, hlB) => { const RR = R.map((p) => p.slice()); return (g) => {
        const A = plane(g, r2); I.poly(g, A, P, { sw: 1.4, dash: true }); I.poly(g, A, Qt, { sw: 2, fill: "dots" });
        if (RR.length > 1) I.poly(g, A, RR, { sw: 3, open: RR.length < n + m, fill: RR.length >= n + m ? "hatch" : undefined });
        if (hlA >= 0) I.pt(g, A, ...A1[hlA % n], { r: 6, fill: "black" }); RR.forEach((p) => I.pt(g, A, p[0], p[1], { r: 4, fill: "white" }));
      }; };
      F("Сумма Минковского P ⊕ Q = {p + q}: многоугольник P «обводится» треугольником Q (пунктир — P, точки — Q).", drawM(-1),
        "Для выпуклых P и Q сумма — выпуклый многоугольник из n + m рёбер: рёбра обоих, отсортированные по углу. Строится слиянием двух списков за O(n + m), начиная с самых нижних вершин.");
      let i = 0, k = 0;
      while ((i < n || k < m) && R.length < n + m + 1) {
        R.push([A1[i % n][0] + B1[k % m][0], A1[i % n][1] + B1[k % m][1]]);
        const ea = [A1[(i + 1) % n][0] - A1[i % n][0], A1[(i + 1) % n][1] - A1[i % n][1]], eb = [B1[(k + 1) % m][0] - B1[k % m][0], B1[(k + 1) % m][1] - B1[k % m][1]];
        const c = i >= n ? -1 : k >= m ? 1 : ea[0] * eb[1] - ea[1] * eb[0];
        F(`Вершина ${R.length}: P[${i % n}] + Q[${k % m}] = (${R[R.length - 1]}). Следующее ребро — ${c > 0 ? "от P (меньший угол)" : c < 0 ? "от Q" : "оба (параллельны)"}.`, drawM(i));
        if (c >= 0) i++; if (c <= 0) k++;
      }
      F(`Сумма Минковского: ${R.length} вершин. Применения: пересекаются ли P и Q ⇔ 0 ∈ P ⊕ (−Q); расстояние между ними; движение многоугольника среди препятствий.`, drawM(-1));
    },
  });

  def("closest-pair-of-points", {
    kind: "разделяй и властвуй", input: "1 2, 2 7, 3 4, 4 9, 5 1, 5.5 5, 6 3, 7 8, 8 5, 9 2, 9.5 6.5, 2.5 1, 7.5 3.5, 4 6.5", hint: "точки",
    run(inp, F) {
      const P = pts(inp, []).slice(0, 16).sort((a, b) => a[0] - b[0]); const r = bounds(P);
      let best = Infinity, bp = null;
      const draw = (l, rr, mid, d, strip, pair) => { const B = bp && bp.slice(), bd = best; return (g) => {
        const A = plane(g, r);
        if (mid !== null) { if (d < Infinity) I.poly(g, A, [[mid - d, r[0]], [mid + d, r[0]], [mid + d, r[1]], [mid - d, r[1]]], { fill: "dots", sw: 1, opacity: 0.6 }); I.seg(g, A, mid, r[0], mid, r[1], { sw: 2.4 }); }
        P.forEach((p, i) => I.pt(g, A, p[0], p[1], { r: 6, fill: i >= l && i < rr ? (strip && strip.includes(p) ? "black" : "hatch") : "white" }));
        if (pair) I.seg(g, A, ...pair[0], ...pair[1], { sw: 2, dash: true });
        if (B) I.seg(g, A, ...B[0], ...B[1], { sw: 4 });
        I.text(g, 680, 60, "d = " + (bd === Infinity ? "∞" : f2(bd)), { size: 16, bold: true });
      }; };
      F(`${P.length} точек. Наивно — сравнить все пары, O(n²). Разделяй и властвуй — O(n log n).`, draw(0, P.length, null, Infinity),
        "Сортируем по x, делим пополам вертикальной линией. Ответ — либо целиком слева, либо справа, либо пара «через линию». Для последнего хватает узкой полосы шириной 2d вокруг линии.");
      F("Точки отсортированы по x. Рекурсивно спускаемся до групп из ≤ 3 точек — их проверяем перебором.", draw(0, P.length, null, Infinity));
      let firstS = true;
      const rec = (l, rr) => {
        if (rr - l <= 3) { const was = best; for (let i = l; i < rr; i++) for (let j = i + 1; j < rr; j++) if (dist(P[i], P[j]) < best) { best = dist(P[i], P[j]); bp = [P[i], P[j]]; }
          F(`База [${l}, ${rr}): ${rr - l} точки, перебор пар. ${best < was ? `Новый минимум d = ${f2(best)}.` : `Лучше ${f2(best)} не нашлось.`}`, draw(l, rr, null, best)); return; }
        const m = (l + rr) >> 1, mx = P[m][0];
        rec(l, m); rec(m, rr);
        const strip = P.slice(l, rr).filter((p) => Math.abs(p[0] - mx) < best).sort((a, b) => a[1] - b[1]);
        F(`Слияние [${l}, ${rr}): линия x = ${mx}, d = ${f2(best)}. В полосе шириной 2d (чёрные) — ${strip.length} точек, сортируем по y.`, draw(l, rr, mx, best, strip),
          firstS ? "В полосе каждую точку достаточно сравнить с несколькими следующими по y (не более 7): в прямоугольнике d × 2d помещается мало точек, попарно отстоящих ≥ d." : undefined);
        firstS = false;
        for (let i = 0; i < strip.length; i++) for (let j = i + 1; j < strip.length && strip[j][1] - strip[i][1] < best; j++) {
          const dd = dist(strip[i], strip[j]), imp = dd < best; if (imp) { best = dd; bp = [strip[i], strip[j]]; }
          F(`Полоса: (${strip[i]}) и (${strip[j]}) — расстояние ${f2(dd)}${imp ? " — <b>улучшение</b>" : ""}.`, draw(l, rr, mx, best, strip, [strip[i], strip[j]]));
        }
      };
      rec(0, P.length);
      F(`Ближайшая пара — расстояние <b>${f2(best)}</b>. O(n log n) (с merge-сортировкой по y внутри рекурсии).`, draw(0, 0, null, best),
        "Альтернатива: перемешать точки и поддерживать хеш-сетку с шагом d; при улучшении d — перестроить. Ожидаемо O(n). Для манхэттенской метрики — поворот на 45° и сканирующая прямая.");
    },
  });

  def("circles-line-and-circle-intersections-tangents-c", {
    kind: "окружности", input: "2 3, 8 4, 5 8", hint: "три точки: окружность через них",
    run(inp, F) {
      const [a, b, c] = pts(inp, [[2, 3], [8, 4], [5, 8]]);
      const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
      if (!d) { F("Точки коллинеарны — окружности через них нет.", (g) => { const A = plane(g, bounds([a, b, c])); [a, b, c].forEach((p) => I.pt(g, A, p[0], p[1], { r: 6 })); }); return; }
      const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d;
      const uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d;
      const O = [ux, uy], R = dist(O, a); const r = [Math.floor(Math.min(ux - R, uy - R)) - 1, Math.ceil(Math.max(ux + R, uy + R)) + 1];
      const circ = (g, A, cx, cy, rr, o = {}) => I.circle(g, A.X(cx), A.Y(cy), A.X(cx + rr) - A.X(cx), { fill: o.fill || "none", sw: o.sw || 2.4, dash: o.dash });
      const tri = (g, A) => { I.poly(g, A, [a, b, c], { sw: 1.2 }); [a, b, c].forEach((p, i) => I.pt(g, A, p[0], p[1], { r: 6, label: "ABC"[i] })); };
      const bis = (g, A, p, q) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], v = [-(q[1] - p[1]), q[0] - p[0]]; I.seg(g, A, m[0] - v[0], m[1] - v[1], m[0] + v[0], m[1] + v[1], { dash: "6 4", sw: 1.6 }); I.pt(g, A, m[0], m[1], { r: 4, fill: "white" }); };
      F("Окружность через три точки A, B, C. Центр равноудалён от всех трёх.", (g) => { const A = plane(g, r); tri(g, A); }, "Окружность задаётся центром и радиусом: (x − cx)² + (y − cy)² = R². Через три точки не на одной прямой проходит ровно одна.");
      F("Точки, равноудалённые от A и B, — серединный перпендикуляр к AB.", (g) => { const A = plane(g, r); tri(g, A); bis(g, A, a, b); });
      F("То же для B и C — второй серединный перпендикуляр.", (g) => { const A = plane(g, r); tri(g, A); bis(g, A, a, b); bis(g, A, b, c); });
      F(`Их пересечение — центр O = (${f2(ux)}, ${f2(uy)}). В формулах: решение системы 2×2 (определитель = 2·cross).`, (g) => { const A = plane(g, r); tri(g, A); bis(g, A, a, b); bis(g, A, b, c); I.pt(g, A, ux, uy, { r: 6, fill: "black", label: "O" }); });
      [a, b, c].forEach((p, i) => F(`Проверка: |O${"ABC"[i]}| = √((${p[0]} − ${f2(ux)})² + (${p[1]} − ${f2(uy)})²) = ${f2(dist(O, p))}.`, (g) => { const A = plane(g, r); tri(g, A); I.pt(g, A, ux, uy, { r: 6, fill: "black", label: "O" }); I.seg(g, A, ux, uy, p[0], p[1], { sw: 3 }); }));
      F(`Радиус R = |OA| = ${f2(R)}. Окружность построена.`, (g) => { const A = plane(g, r); circ(g, A, ux, uy, R); tri(g, A); I.pt(g, A, ux, uy, { r: 5, fill: "white", label: "O" }); I.seg(g, A, ux, uy, a[0], a[1], { dash: true }); });
      const k = 0.4, m0 = uy - R * 0.4;
      const foot = (() => { const t = (ux + k * (uy - m0)) / (1 + k * k); return [t, k * t + m0]; })(), h = dist(O, foot);
      const lineDraw = (g, A) => { circ(g, A, ux, uy, R); I.fn(g, A, (x) => k * x + m0, { sw: 2 }); I.pt(g, A, ux, uy, { r: 4, fill: "white", label: "O" }); };
      F(`Прямая y = ${k}x + ${f2(m0)}. Сколько у неё общих точек с окружностью?`, (g) => { const A = plane(g, r); lineDraw(g, A); }, "Два способа: подставить прямую в уравнение окружности (квадратное уравнение) или геометрически — через проекцию центра. Второй устойчивее к погрешностям.");
      F(`Проекция центра на прямую H = (${f2(foot[0])}, ${f2(foot[1])}); h = |OH| = ${f2(h)}.`, (g) => { const A = plane(g, r); lineDraw(g, A); I.seg(g, A, ux, uy, foot[0], foot[1], { dash: true, sw: 2 }); I.pt(g, A, foot[0], foot[1], { r: 5, fill: "hatch", label: "H" }); });
      F(`Алгебраически: подставляем прямую в уравнение окружности — получаем квадратное уравнение A·x² + B·x + C = 0; дискриминант даёт 0, 1 или 2 корня.`, (g) => { const A = plane(g, r); lineDraw(g, A); });
      F(`h ${h < R ? "<" : h > R ? ">" : "="} R = ${f2(R)}: ${h < R ? "две точки" : h > R ? "общих точек нет" : "касание"}.`, (g) => { const A = plane(g, r); lineDraw(g, A); I.seg(g, A, ux, uy, foot[0], foot[1], { dash: true, sw: 2 }); });
      const off = Math.sqrt(Math.max(0, R * R - h * h)), dirv = [1 / Math.hypot(1, k), k / Math.hypot(1, k)], X1 = [foot[0] - dirv[0] * off, foot[1] - dirv[1] * off], X2 = [foot[0] + dirv[0] * off, foot[1] + dirv[1] * off];
      F(`Точки: H ± v·√(R² − h²), где v — единичный направляющий вектор прямой; √(R² − h²) = ${f2(off)}.`, (g) => { const A = plane(g, r); lineDraw(g, A); I.seg(g, A, ux, uy, X1[0], X1[1], { dash: true }); [X1, X2].forEach((X, i) => I.pt(g, A, X[0], X[1], { r: 7, fill: "hatch", label: "X" + (i + 1) })); }, "Прямоугольный треугольник O–H–X: катет h, гипотенуза R, второй катет — √(R² − h²) по Пифагору.");
      const P = [ux + R * 2.1, uy + R * 0.4]; const dP = dist(P, O), ang = Math.atan2(P[1] - uy, P[0] - ux), al = Math.acos(R / dP);
      const rT = [Math.min(r[0], P[0] - 1), Math.max(r[1], P[0] + 1)];
      const tDraw = (g, A) => { circ(g, A, ux, uy, R); I.pt(g, A, P[0], P[1], { r: 6, label: "P" }); I.pt(g, A, ux, uy, { r: 4, fill: "white", label: "O" }); };
      const Tp = [ux + R, uy];
      F(`Касательная в точке T окружности перпендикулярна радиусу OT: направление касательной — perp(T − O).`, (g) => { const A = plane(g, r); circ(g, A, ux, uy, R); I.seg(g, A, ux, uy, Tp[0], Tp[1], { sw: 2 }); I.seg(g, A, Tp[0], Tp[1] - R * 0.8, Tp[0], Tp[1] + R * 0.8, { sw: 2.5 }); I.pt(g, A, Tp[0], Tp[1], { r: 6, fill: "hatch", label: "T" }); });
      F(`Касательные из точки P = (${f2(P[0])}, ${f2(P[1])}): |OP| = ${f2(dP)} > R — их две.`, (g) => { const A = plane(g, rT); tDraw(g, A); I.seg(g, A, ux, uy, P[0], P[1], { dash: true }); });
      F(`Радиус в точку касания перпендикулярен касательной ⇒ угол между OP и OT: α = arccos(R / |OP|) = ${f2((al * 180) / Math.PI)}°.`, (g) => { const A = plane(g, rT); tDraw(g, A); const T = [ux + R * Math.cos(ang + al), uy + R * Math.sin(ang + al)]; I.seg(g, A, ux, uy, T[0], T[1], { sw: 2 }); I.seg(g, A, ux, uy, P[0], P[1], { dash: true }); I.pt(g, A, T[0], T[1], { r: 5, fill: "hatch", label: "T" }); });
      F(`Точки касания T = O + R·(cos(φ ± α), sin(φ ± α)), φ — угол OP. Длина касательной √(|OP|² − R²) = ${f2(Math.sqrt(dP * dP - R * R))}.`, (g) => { const A = plane(g, rT); tDraw(g, A); [ang + al, ang - al].forEach((t) => { const T = [ux + R * Math.cos(t), uy + R * Math.sin(t)]; I.seg(g, A, P[0], P[1], T[0], T[1], { sw: 2 }); I.pt(g, A, T[0], T[1], { r: 5, fill: "hatch" }); I.seg(g, A, ux, uy, T[0], T[1], { dash: true, sw: 1 }); }); });
      const O2 = [ux + R * 1.1, uy - R * 0.5], R2 = R * 0.8, dd = dist(O, O2), aa = (dd * dd + R * R - R2 * R2) / (2 * dd), hh = Math.sqrt(Math.max(0, R * R - aa * aa)), M = [ux + ((O2[0] - ux) * aa) / dd, uy + ((O2[1] - uy) * aa) / dd];
      const rC = [Math.min(r[0], O2[1] - R2 - 1), Math.max(r[1], O2[0] + R2 + 1)];
      const cDraw = (g, A) => { circ(g, A, ux, uy, R); circ(g, A, O2[0], O2[1], R2, { dash: "6 4" }); I.pt(g, A, ux, uy, { r: 4, fill: "white", label: "O₁" }); I.pt(g, A, O2[0], O2[1], { r: 4, fill: "white", label: "O₂" }); };
      F(`Две окружности: d = |O₁O₂| = ${f2(dd)}, R₁ = ${f2(R)}, R₂ = ${f2(R2)}. |R₁ − R₂| ≤ d ≤ R₁ + R₂ — пересекаются.`, (g) => { const A = plane(g, rC); cDraw(g, A); I.seg(g, A, ux, uy, O2[0], O2[1], { dash: true }); }, "Случаи: d > R₁ + R₂ — далеко; d < |R₁ − R₂| — одна внутри другой; d = 0 и R₁ = R₂ — совпадают (бесконечно много точек).");
      F(`Расстояние от O₁ до хорды пересечения: a = (d² + R₁² − R₂²) / (2d) = ${f2(aa)}. Вычитание уравнений окружностей даёт прямую — радикальную ось.`, (g) => { const A = plane(g, rC); cDraw(g, A); I.seg(g, A, ux, uy, M[0], M[1], { sw: 3 }); I.pt(g, A, M[0], M[1], { r: 5, fill: "hatch", label: "M" }); });
      const nv = [-(O2[1] - uy) / dd, (O2[0] - ux) / dd], Y1 = [M[0] + nv[0] * hh, M[1] + nv[1] * hh], Y2 = [M[0] - nv[0] * hh, M[1] - nv[1] * hh];
      F(`Точки: M ± n·√(R₁² − a²) = (${f2(Y1[0])}, ${f2(Y1[1])}), (${f2(Y2[0])}, ${f2(Y2[1])}) — свели к случаю «прямая и окружность».`, (g) => { const A = plane(g, rC); cDraw(g, A); I.seg(g, A, Y1[0], Y1[1], Y2[0], Y2[1], { sw: 2.5 }); [Y1, Y2].forEach((Y) => I.pt(g, A, Y[0], Y[1], { r: 7, fill: "black" })); });
      F("Итог: все задачи с окружностями сводятся к проекции точки на прямую и теореме Пифагора. Сравнения — с eps, корни — из max(0, ·).", (g) => { const A = plane(g, rC); cDraw(g, A); }, "Общие касательные двух окружностей (до 4 штук) строятся похоже: прямые a·x + b·y + c = 0 с |a·O + c| = R₁·sign и так же для O₂ — решение системы с нормированием a² + b² = 1.");
    },
  });

  def("minimum-enclosing-circle", {
    kind: "Вельцль", input: "2 3, 7 2, 5 8, 3 6, 8 6, 5 4, 1 5, 6 1, 4 2, 9 4", hint: "точки",
    run(inp, F) {
      const P = pts(inp, []).slice(0, 14); const rnd = I.rng(9); const Q = P.slice(); for (let i = Q.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [Q[i], Q[j]] = [Q[j], Q[i]]; }
      const c2 = (a, b) => [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dist(a, b) / 2];
      const c3 = (a, b, c) => { const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); if (Math.abs(d) < 1e-12) return null; const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d; const uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d; return [[ux, uy], dist([ux, uy], a)]; };
      const inC = (C, p) => dist(C[0], p) <= C[1] + 1e-9;
      const r = bounds(P, 3);
      const draw = (C, k, hl, bnd) => { const CC = C && [C[0].slice(), C[1]]; return (g) => { const A = plane(g, r); if (CC) I.circle(g, A.X(CC[0][0]), A.Y(CC[0][1]), A.X(CC[0][0] + CC[1]) - A.X(CC[0][0]), { fill: "none", sw: 2.6 }); Q.forEach((p, i) => I.pt(g, A, p[0], p[1], { r: 6, fill: hl.includes(i) ? "black" : (bnd || []).includes(i) ? "cross" : i <= k ? "hatch" : "white", label: String(i) })); }; };
      F("Наименьший круг, содержащий все точки. Сначала перемешиваем точки случайно — это главное для оценки O(n) в среднем.", draw(null, -1, []),
        "Минимальный круг однозначно определяется 2 точками (диаметр) или 3 точками на границе. Алгоритм Вельцля добавляет точки по одной; если точка снаружи — она обязана лежать на границе нового круга.");
      let C = [Q[0], 0];
      F("Круг из одной точки 0 (радиус 0).", draw(C, 0, [0]));
      let fi = true;
      for (let i = 1; i < Q.length; i++) {
        if (inC(C, Q[i])) { F(`Точка ${i} внутри текущего круга — ничего не делаем.`, draw(C, i, [i])); continue; }
        C = [Q[i], 0];
        F(`Точка ${i} <b>снаружи</b>. Она будет на границе. Строим круг заново по точкам 0..${i}, начиная с круга из одной точки ${i}.`, draw(C, i, [i]), fi ? "Вероятность, что i-я точка снаружи, ≤ 3/i (она одна из ≤ 3 определяющих точек). Поэтому дорогая перестройка O(i) случается редко — в сумме O(n) в среднем." : undefined); fi = false;
        for (let j = 0; j < i; j++) if (!inC(C, Q[j])) { C = c2(Q[i], Q[j]);
          F(`Точка ${j} не помещается — теперь на границе ${i} и ${j}: круг на отрезке ${i}–${j} как на диаметре.`, draw(C, i, [i, j]));
          for (let k = 0; k < j; k++) if (!inC(C, Q[k])) { C = c3(Q[i], Q[j], Q[k]) || C; F(`Точка ${k} снаружи — на границе три точки ${i}, ${j}, ${k}: описанная окружность.`, draw(C, i, [i, j, k])); } }
        F(`Круг для точек 0..${i}: центр (${f2(C[0][0])}, ${f2(C[0][1])}), радиус ${f2(C[1])}.`, draw(C, i, []));
      }
      F(`Минимальный охватывающий круг: центр (${f2(C[0][0])}, ${f2(C[0][1])}), радиус <b>${f2(C[1])}</b>. Ожидаемое время O(n).`, draw(C, Q.length, []),
        "Без перемешивания возможен худший случай O(n³). Для устойчивости — сравнение с eps. Аналог в 3D (минимальная сфера) — тот же алгоритм с ещё одним уровнем вложенности.");
    },
  });

  def("half-plane-intersection", {
    kind: "полуплоскости", input: "1 0 1, -1 0 -9, 0 1 1, 0 -1 -9, 1 1 5, -1 1 3, 1 -2 -12, -1 -1 -14, 2 -1 0", hint: "a b c: полуплоскость a·x + b·y ≥ c",
    run(inp, F) {
      const H = inp.split(",").map((t) => nums(t)).filter((h) => h.length === 3).slice(0, 10);
      let poly = [[-2, -2], [12, -2], [12, 12], [-2, 12]];
      const area = (P) => Math.abs(P.reduce((s, p, i) => s + p[0] * P[(i + 1) % P.length][1] - p[1] * P[(i + 1) % P.length][0], 0)) / 2;
      const clip = (P, [a, b, c]) => { const out = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], fp = a * p[0] + b * p[1] - c, fq = a * q[0] + b * q[1] - c; if (fp >= 0) out.push(p); if (fp * fq < 0) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return out; };
      const lineOf = (g, A, [a, b, c], o) => { if (Math.abs(b) > 1e-9) I.fn(g, A, (x) => (c - a * x) / b, o); else I.seg(g, A, c / a, -2, c / a, 12, o); };
      const draw = (k, showSide) => { const PP = poly.map((p) => p.slice()); return (g) => {
        const A = plane(g, [-2, 12]);
        if (PP.length >= 3) I.poly(g, A, PP, { fill: "hatch", sw: 3 });
        H.slice(0, k + 1).forEach((h, i) => lineOf(g, A, h, { sw: i === k ? 2.6 : 1.2, dash: i === k ? null : "4 4" }));
        if (showSide && k >= 0) { const [a, b, c] = H[k]; const L = Math.hypot(a, b); const mid = Math.abs(b) > 1e-9 ? [5, (c - a * 5) / b] : [c / a, 5]; I.seg(g, A, mid[0], mid[1], mid[0] + (a / L) * 1.5, mid[1] + (b / L) * 1.5, { arrow: true, sw: 2.5 }); }
      }; };
      F("Пересечение полуплоскостей — выпуклый многоугольник (или пусто, или неограниченно). Начинаем с большой рамки.", draw(-1),
        "Полуплоскость a·x + b·y ≥ c — всё по одну сторону прямой. Задачи: область допустимых решений системы линейных неравенств, ядро многоугольника (откуда видна вся комната), ячейка Вороного.");
      H.forEach((h, k) => { const before = poly.length;
        F(`Полуплоскость ${h[0]}x + ${h[1]}y ≥ ${h[2]}: прямая и стрелка — в сторону допустимой области.`, draw(k, true), k === 0 ? "Стрелка — нормаль (a, b): направление, в котором a·x + b·y растёт. Сохраняется сторона, куда смотрит нормаль." : undefined);
        poly = clip(poly, h);
        F(`Отсекаем: вершины по ту сторону выкидываем, на пересечениях рёбер с прямой добавляем новые. Было ${before}, стало ${poly.length}${poly.length < 3 ? " — пересечение <b>пусто</b>" : ""}.`, draw(k), k === 0 ? "Отсечение выпуклого многоугольника прямой (Сазерленд–Ходжмен) — O(размер). Итого O(n²) для n полуплоскостей." : undefined);
        if (poly.length < 3) return; });
      F(poly.length >= 3 ? `Итог: многоугольник из ${poly.length} вершин, площадь ${f2(area(poly))}.` : "Итог: пусто.", draw(H.length - 1),
        "Полный алгоритм: сортировка полуплоскостей по углу нормали + дек (как выпуклая оболочка) — O(n log n). Перед добавлением новой снимаем с концов дека те, чья точка пересечения оказалась снаружи.");
      F("Неограниченный случай проверяйте рамкой: если ответ касается рамки — область бесконечна. Параллельные прямые с одинаковым направлением — оставить самую «строгую».", draw(H.length - 1));
    },
  });

  def("sweep-line-does-any-pair-of-segments-intersect", {
    kind: "сканирующая прямая", input: "0.5 1 3 1.5, 1 3 4 2.5, 1.5 5 6 5.5, 2 7 5 8, 3.5 0.5 8 1, 4.5 3 9 3.5, 5.5 6.5 9.5 9, 6.5 2 9.5 6", hint: "отрезки x1 y1 x2 y2",
    run(inp, F) {
      const S = inp.split(",").map((t) => nums(t)).filter((s) => s.length === 4).map(([a, b, c, d]) => (a <= c ? [[a, b], [c, d]] : [[c, d], [a, b]])).slice(0, 10);
      const yAt = (s, x) => (s[1][0] === s[0][0] ? s[0][1] : s[0][1] + ((s[1][1] - s[0][1]) * (x - s[0][0])) / (s[1][0] - s[0][0]));
      const inter = (s, t) => { const d1 = cross(s[0], s[1], t[0]), d2 = cross(s[0], s[1], t[1]), d3 = cross(t[0], t[1], s[0]), d4 = cross(t[0], t[1], s[1]); return d1 * d2 <= 0 && d3 * d4 <= 0; };
      const ev = S.flatMap((s, i) => [[s[0][0], 0, i], [s[1][0], 1, i]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const act = []; let found = null;
      const draw = (x, chk, hit) => { const Ac = act.slice(), H = hit || []; return (g) => {
        const A = plane(g, [0, 10]);
        S.forEach((s, i) => I.seg(g, A, ...s[0], ...s[1], { sw: H.includes(i) ? 5 : chk.includes(i) ? 4 : Ac.includes(i) ? 2.6 : 1.4, dash: Ac.includes(i) || chk.includes(i) || H.includes(i) ? null : "4 4" }));
        S.forEach((s, i) => I.text(g, A.X(s[0][0]) - 6, A.Y(s[0][1]), "s" + i, { size: 12, anchor: "end", halo: true }));
        if (x !== null) I.seg(g, A, x, 0, x, 10, { sw: 1.6, color: "#888" });
        I.text(g, 660, 60, "активные (сверху вниз):", { anchor: "start", size: 13, bold: true }); Ac.slice().sort((a, b) => yAt(S[b], x ?? 0) - yAt(S[a], x ?? 0)).forEach((i, k) => I.text(g, 660, 84 + k * 22, "s" + i, { anchor: "start", size: 14, bold: chk.includes(i) }));
      }; };
      F(`${S.length} отрезков. Есть ли хоть одна пересекающаяся пара? Перебор — O(n²); сканирующая прямая — O(n log n).`, draw(null, []),
        "Ведём вертикальную прямую слева направо. «Активные» отрезки — те, что она сейчас пересекает, — храним в set, упорядоченном по y в текущем x. Ключевой факт: до первого пересечения порядок отрезков в set не меняется, а пересекающиеся отрезки становятся соседями.");
      F(`События: начала и концы отрезков, отсортированные по x (начала раньше концов при равенстве): ${ev.map(([x, t, i]) => `${x}${t ? "↑" : "↓"}s${i}`).join(" ")}.`, draw(null, []));
      let firstI = true;
      for (const [x, typ, i] of ev) {
        if (found) break;
        const sorted = () => act.slice().sort((a, b) => yAt(S[a], x) - yAt(S[b], x));
        if (typ === 0) { act.push(i); const o = sorted(), k = o.indexOf(i), nb = [o[k - 1], o[k + 1]].filter((v) => v !== undefined);
          F(`x = ${x}: начало s${i}. Вставляем в set по y: ${o.map((j) => "s" + j).join(" < ")}.`, draw(x, [i]), firstI ? "Сравнение двух отрезков в set — по y в текущем x. В C++ — set с компаратором, который читает глобальный x." : undefined); firstI = false;
          const hit = nb.find((j) => inter(S[i], S[j]));
          F(`Проверяем s${i} только с соседями: ${nb.map((j) => "s" + j + (inter(S[i], S[j]) ? " — пересекаются!" : " — нет")).join("; ") || "соседей нет"}.`, draw(x, [i, ...nb], hit !== undefined ? [i, hit] : []));
          if (hit !== undefined) found = [i, hit]; }
        else { const o = sorted(), k = o.indexOf(i), a = o[k - 1], b = o[k + 1]; act.splice(act.indexOf(i), 1); const hit = a !== undefined && b !== undefined && inter(S[a], S[b]);
          F(`x = ${x}: конец s${i}. Удаляем; ${a !== undefined && b !== undefined ? `его соседи s${a} и s${b} становятся соседями — проверяем: ${hit ? "<b>пересекаются!</b>" : "нет"}` : "новых соседских пар нет"}.`, draw(x, [a, b].filter((v) => v !== undefined), hit ? [a, b] : [])); if (hit) found = [a, b]; }
      }
      F(found ? `Найдено пересечение s${found[0]} и s${found[1]}. Каждое событие — O(log n), всего O(n log n).` : "Пересечений нет. O(n log n).", draw(null, [], found || []),
        "Чтобы перечислить все k пересечений — алгоритм Бентли–Оттмана: точки пересечения тоже становятся событиями, при них соседи меняются местами. O((n + k) log n).");
    },
  });

  def("manhattan-and-chebyshev-distance", {
    kind: "поворот на 45°", input: "1 1, 4 7, 8 2, 6 5, 2 8, 9 9, 3 4, 7 0, 5 3, 0 6", hint: "точки: наибольшее манхэттенское расстояние",
    run(inp, F) {
      const P = pts(inp, []).slice(0, 10), n = P.length;
      const Q = P.map(([x, y]) => [x + y, x - y]);
      const rQ = bounds(P.concat(Q), 1);
      F("Шар манхэттенской метрики |dx| + |dy| ≤ r — ромб; чебышёвской max(|dx|, |dy|) ≤ r — квадрат.", (g) => { const A = plane(g, [-5, 5], { x: 50, w: 340, h: 340, y: 60 }); I.poly(g, A, [[3, 0], [0, 3], [-3, 0], [0, -3]], { fill: "hatch", sw: 2.4 }); const B = plane(g, [-5, 5], { x: 430, w: 340, h: 340, y: 60 }); I.poly(g, B, [[3, 3], [-3, 3], [-3, -3], [3, -3]], { fill: "dots", sw: 2.4 }); I.text(g, 220, 440, "манхэттен", { size: 14, italic: true, serif: true }); I.text(g, 600, 440, "Чебышёв", { size: 14, italic: true, serif: true }); },
        "Манхэттенское расстояние — путь по сетке улиц. Чебышёвское — ходы короля на шахматной доске. Ромб, повёрнутый на 45° и растянутый в √2, — это квадрат: отсюда связь между метриками.");
      P.forEach((p, i) => F(`Точка ${i} = (${p}) → (x + y, x − y) = (${Q[i]}).`, (g) => { const A = plane(g, rQ, { step: 2 }); P.forEach((q, k) => I.pt(g, A, q[0], q[1], { r: 4, fill: k === i ? "black" : "white", label: k === i ? "" + k : undefined })); Q.slice(0, i + 1).forEach((q, k) => I.pt(g, A, q[0], q[1], { r: 6, fill: k === i ? "black" : "hatch", label: k + "'" })); I.seg(g, A, p[0], p[1], Q[i][0], Q[i][1], { dash: true, sw: 1 }); },
        i === 0 ? "|x₁ − x₂| + |y₁ − y₂| = max(|u₁ − u₂|, |v₁ − v₂|), где u = x + y, v = x − y. Проверка: |a| + |b| = max(|a + b|, |a − b|)." : undefined));
      const su = Q.map((q) => q[0]), df = Q.map((q) => q[1]);
      const ext = [["max(x + y)", su.indexOf(Math.max(...su))], ["min(x + y)", su.indexOf(Math.min(...su))], ["max(x − y)", df.indexOf(Math.max(...df))], ["min(x − y)", df.indexOf(Math.min(...df))]];
      ext.forEach(([nm, k]) => F(`${nm} = ${nm.includes("+") ? su[k] : df[k]} у точки ${k}.`, (g) => { const A = plane(g, rQ, { step: 2 }); Q.forEach((q, j) => I.pt(g, A, q[0], q[1], { r: 6, fill: j === k ? "black" : "white", label: j + "'" })); }));
      const best = Math.max(Math.max(...su) - Math.min(...su), Math.max(...df) - Math.min(...df));
      F(`Наибольшее манхэттенское расстояние = max(${Math.max(...su)} − ${Math.min(...su)}, ${Math.max(...df)} − ${Math.min(...df)}) = <b>${best}</b>. O(n) вместо O(n²).`, (g) => { const A = plane(g, rQ, { step: 2 }); I.poly(g, A, [[Math.min(...su), Math.min(...df)], [Math.max(...su), Math.min(...df)], [Math.max(...su), Math.max(...df)], [Math.min(...su), Math.max(...df)]], { sw: 2, dash: true }); Q.forEach((p, i) => I.pt(g, A, p[0], p[1], { r: 6, fill: "black", label: i + "'" })); });
      let bf = 0, bi = [0, 0]; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = Math.abs(P[i][0] - P[j][0]) + Math.abs(P[i][1] - P[j][1]); if (d > bf) { bf = d; bi = [i, j]; } }
      F(`Проверка перебором: пара ${bi[0]}–${bi[1]}, |dx| + |dy| = ${bf} ✓.`, (g) => { const A = plane(g, bounds(P)); P.forEach((p, i) => I.pt(g, A, p[0], p[1], { r: 6, fill: bi.includes(i) ? "black" : "white", label: "" + i })); const [a, b] = [P[bi[0]], P[bi[1]]]; I.seg(g, A, a[0], a[1], b[0], a[1], { sw: 3 }); I.seg(g, A, b[0], a[1], b[0], b[1], { sw: 3 }); });
      const xs = P.map((p) => p[0]).sort((a, b) => a - b), ys = P.map((p) => p[1]).sort((a, b) => a - b);
      const sumSorted = (v) => v.reduce((s, x, i) => s + x * i - x * (v.length - 1 - i), 0);
      F(`Сумма манхэттенских расстояний по всем парам: x и y независимы. Сортируем x: ${xs.join(" ")}.`, (g) => { I.title(g, "Сумма |xᵢ − xⱼ| по всем парам"); I.array(g, xs, { y: 160 }); }, "В отсортированном массиве элемент x_i стоит правее i элементов и левее n − 1 − i: его вклад x_i·i − x_i·(n − 1 − i). Итого O(n log n).");
      F(`Σ|dx| = Σ x_i·(2i − n + 1) = ${sumSorted(xs)}.`, (g) => { I.title(g, "Вклады: x_i·(2i − n + 1)"); I.array(g, xs.map((x, i) => x * (2 * i - n + 1)), { y: 160 }); });
      F(`Так же по y: ${ys.join(" ")} → Σ|dy| = ${sumSorted(ys)}. Итого ${sumSorted(xs) + sumSorted(ys)}.`, (g) => { I.title(g, "То же для y"); I.array(g, ys, { y: 160 }); });
      F("Манхэттенский MST: для каждой точки достаточно ближайшего соседа в каждом из 8 октантов — O(n log n) рёбер-кандидатов, затем Краскал.", (g) => { const A = plane(g, [-5, 5]); for (let k = 0; k < 4; k++) { const t = (k * Math.PI) / 4; I.seg(g, A, -5 * Math.cos(t), -5 * Math.sin(t), 5 * Math.cos(t), 5 * Math.sin(t), { dash: "4 4", sw: 1 }); } I.pt(g, A, 0, 0, { r: 7, fill: "black" }); },
        "В одном октанте ближайшая по манхэттену точка находится сканированием с деревом Фенвика по x − y. Повторяем для 4 поворотов/отражений.");
    },
  });

  def("geometry-notes", {
    kind: "Вороной / Делоне", input: "2 2, 8 1, 5 5, 1 8, 9 7, 6 9, 3 5, 7 4, 4 1", hint: "точки-центры",
    run(inp, F) {
      const S = pts(inp, []).slice(0, 9); const fills = ["hatch", "dots", "cross", "vert", "gray", "light", "white", "hatch", "dots"];
      const ownerK = (k, x, y) => { let b = 0; for (let i = 1; i < k; i++) if (dist(S[i], [x, y]) < dist(S[b], [x, y])) b = i; return b; };
      const adjOf = (k) => { const adj = new Set(), step = 0.25; for (let x = 0; x < 10; x += step) for (let y = 0; y < 10; y += step) { const o = ownerK(k, x + step / 2, y + step / 2); const o2 = ownerK(k, x + step * 1.5, y + step / 2), o3 = ownerK(k, x + step / 2, y + step * 1.5); if (o2 !== o && x + step < 10) adj.add(Math.min(o, o2) + "," + Math.max(o, o2)); if (o3 !== o && y + step < 10) adj.add(Math.min(o, o3) + "," + Math.max(o, o3)); } return [...adj].map((s) => s.split(",").map(Number)); };
      const cells = (g, A, k, hlEdges, extra) => {
        const step = 0.25;
        for (let x = 0; x < 10; x += step) for (let y = 0; y < 10; y += step) { const o = ownerK(k, x + step / 2, y + step / 2); I.rect(g, A.X(x), A.Y(y + step), A.X(x + step) - A.X(x) + 0.5, A.Y(y) - A.Y(y + step) + 0.5, { fill: fills[o], sw: 0 }); }
        (hlEdges || []).forEach(([a, b, o]) => I.seg(g, A, ...S[a], ...S[b], { sw: o && o.bold ? 4.5 : 2, dash: o && o.dash ? "5 4" : null }));
        S.slice(0, k).forEach((s, i) => I.pt(g, A, s[0], s[1], { r: 6, fill: "black", label: "" + i }));
        if (extra) extra(A);
      };
      F("Диаграмма Вороного: каждой точке-центру — область плоскости, где она ближайшая. Добавляем центры по одному.", (g) => { const A = plane(g, [0, 10]); cells(g, A, 1); },
        "Граница между областями двух центров — серединный перпендикуляр. Область каждого центра — пересечение полуплоскостей «ближе к p, чем к q», поэтому она выпуклая.");
      for (let k = 2; k <= S.length; k++) F(`Центр ${k - 1} = (${S[k - 1]}): отбирает у соседей точки, которые к нему ближе.`, (g) => { const A = plane(g, [0, 10]); cells(g, A, k); });
      const E = adjOf(S.length);
      F(`Триангуляция Делоне — двойственный граф: соединяем центры с соседними областями. Рёбер: ${E.length}.`, (g) => { const A = plane(g, [0, 10]); cells(g, A, S.length, E.map(([a, b]) => [a, b])); },
        "Делоне максимизирует минимальный угол среди всех триангуляций; число рёбер ≤ 3n − 6. Строится за O(n log n) (разделяй и властвуй, или нижние грани 3D-оболочки точек (x, y, x² + y²)).");
      const Es = new Set(E.map(([a, b]) => a + "," + b)); const has = (a, b) => Es.has(Math.min(a, b) + "," + Math.max(a, b));
      const tris = []; for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) for (let k = j + 1; k < S.length; k++) if (has(i, j) && has(j, k) && has(i, k)) tris.push([i, j, k]);
      const cc = (a, b, c) => { const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d; const uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d; return [[ux, uy], dist([ux, uy], a)]; };
      tris.slice(0, 3).forEach((t) => { const [O, R] = cc(...t.map((i) => S[i])); const empty = S.every((p, i) => t.includes(i) || dist(p, O) >= R - 1e-9);
        F(`Треугольник ${t.join("–")}: описанная окружность ${empty ? "пуста — внутри нет других центров ✓" : "содержит другой центр"}.`, (g) => { const A = plane(g, [0, 10]); cells(g, A, S.length, E.map(([a, b]) => [a, b, { dash: !(t.includes(a) && t.includes(b)) }]), (A2) => { I.circle(g, A2.X(O[0]), A2.Y(O[1]), A2.X(O[0] + R) - A2.X(O[0]), { fill: "none", sw: 2.4, dash: true }); I.pt(g, A2, O[0], O[1], { r: 4, fill: "white" }); }); },
          "Свойство пустой окружности определяет Делоне: центр описанной окружности треугольника — вершина диаграммы Вороного (равноудалена от трёх центров)."); });
      const sorted = E.slice().sort((x, y) => dist(S[x[0]], S[x[1]]) - dist(S[y[0]], S[y[1]])); const par = range(S.length); const find = (x) => (par[x] === x ? x : (par[x] = find(par[x]))); const mst = [];
      sorted.forEach(([a, b]) => { const ra = find(a), rb = find(b); if (ra === rb) return; par[ra] = rb; mst.push([a, b]); const M = mst.slice();
        F(`Евклидов MST по рёбрам Делоне (Краскал): берём ${a}–${b}, длина ${f2(dist(S[a], S[b]))}.`, (g) => { const A = plane(g, [0, 10]); cells(g, A, S.length, E.map(([x, y]) => [x, y, { bold: M.some(([p, q]) => (p === x && q === y) || (p === y && q === x)), dash: !M.some(([p, q]) => (p === x && q === y) || (p === y && q === x)) }])); },
          mst.length === 1 ? "Евклидов MST — подграф Делоне. Поэтому вместо n² рёбер достаточно O(n) рёбер триангуляции: MST за O(n log n)." : undefined); });
      F("Заметки: ближайший сосед каждой точки — сосед по Делоне; локализация точки — сканирующая прямая или персистентные деревья; площадь объединения фигур — вертикальная декомпозиция.", (g) => { const A = plane(g, [0, 10]); cells(g, A, S.length, mst.map(([a, b]) => [a, b, { bold: true }])); });
    },
  });
})();

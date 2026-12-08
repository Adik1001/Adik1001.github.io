// Chapter 11: numerical methods, games, scheduling and other topics
(function () {
  const I = Ink, { def, nums, range } = V;
  const f2 = (x) => +(+x).toFixed(3);

  def("ternary-search-and-golden-section-search", {
    kind: "график функции", input: "6.3 0 10", hint: "p lo hi: максимум f(x) = 8 − (x − p)²/3 на [lo, hi]",
    run(inp, F) {
      let [p, lo, hi] = nums(inp, [6.3, 0, 10]); if (!(hi > lo)) hi = lo + 10;
      const f = (x) => 8 - (x - p) ** 2 / 3;
      const yr = [Math.min(0, f(lo), f(hi)) - 1, 9.5];
      const draw = (l, r, m1, m2, cut, note) => (g) => {
        I.title(g, "Тернарный поиск максимума унимодальной функции");
        const A = I.axes(g, { xr: [lo, hi], yr, x: 90, y: 50, w: 640, h: 370 });
        if (cut) I.poly(g, A, [[cut[0], yr[0]], [cut[1], yr[0]], [cut[1], yr[1]], [cut[0], yr[1]]], { fill: "dots", sw: 0.8 });
        I.fn(g, A, f, { sw: 3, label: "f(x)" });
        I.seg(g, A, l, yr[0], l, yr[1], { sw: 2 }); I.seg(g, A, r, yr[0], r, yr[1], { sw: 2 });
        I.pt(g, A, l, yr[0], { r: 4, label: "l", dy: 14 }); I.pt(g, A, r, yr[0], { r: 4, label: "r", dy: 14 });
        if (m1 !== null) { I.seg(g, A, m1, yr[0], m1, f(m1), { dash: true }); I.seg(g, A, m2, yr[0], m2, f(m2), { dash: true }); I.pt(g, A, m1, f(m1), { r: 7, fill: "hatch", label: "m1" }); I.pt(g, A, m2, f(m2), { r: 7, fill: "hatch", label: "m2" }); }
        note && I.caption(g, note);
      };
      let l = lo, r = hi;
      F("Функция возрастает, потом убывает. Держим отрезок [l, r], где точно лежит максимум.", draw(l, r, null, null, null));
      for (let it = 0; it < 7; it++) {
        const m1 = l + (r - l) / 3, m2 = r - (r - l) / 3;
        if (f(m1) < f(m2)) { F(`Шаг ${it + 1}: f(m1) = ${f2(f(m1))} < f(m2) = ${f2(f(m2))} → максимум правее m1, выкидываем [l, m1] (точки).`, draw(l, r, m1, m2, [l, m1])); l = m1; }
        else { F(`Шаг ${it + 1}: f(m1) = ${f2(f(m1))} ≥ f(m2) = ${f2(f(m2))} → максимум левее m2, выкидываем [m2, r] (точки).`, draw(l, r, m1, m2, [m2, r])); r = m2; }
      }
      F(`Отрезок сжимается в 3/2 раза за шаг: x* ≈ ${f2((l + r) / 2)} (точно ${p}). Золотое сечение берёт точки с отношением φ и переиспользует одно значение f — 1 вычисление на шаг вместо 2.`, draw(l, r, null, null, null));
    },
  });

  def("newton-s-method", {
    kind: "касательные", input: "10 6", hint: "a x0: решаем x² − a = 0 (то есть √a) из x0",
    run(inp, F) {
      let [a, x] = nums(inp, [10, 6]); a = Math.max(0.5, a); if (!(x > 0)) x = a;
      const f = (t) => t * t - a, df = (t) => 2 * t, X = Math.max(x, Math.sqrt(a)) * 1.15;
      const draw = (xs, k, note) => (g) => {
        I.title(g, `Метод Ньютона: x ← x − f(x) / f'(x), f(x) = x² − ${a}`);
        const A = I.axes(g, { xr: [0, X], yr: [-a - 1, X * X - a], x: 90, y: 50, w: 640, h: 370 });
        I.fn(g, A, f, { sw: 3, label: "f(x)" });
        xs.slice(0, k + 1).forEach((t, i) => {
          const last = i === k;
          I.seg(g, A, t, 0, t, f(t), { dash: true, sw: 1.2 });
          if (i < xs.length - 1 && (last || i < k)) { const nx = xs[i + 1]; I.fn(g, A, (u) => f(t) + df(t) * (u - t), { dom: [Math.min(nx, t) - 0.3, t + 0.3], sw: last ? 2.4 : 1, dash: last ? null : "4 4" }); }
          I.pt(g, A, t, 0, { r: last ? 7 : 4, fill: last ? "black" : "white", label: last ? "x" + i : undefined, dy: 16 });
        });
        I.pt(g, A, Math.sqrt(a), 0, { r: 4, fill: "hatch" });
        note && I.caption(g, note);
      };
      const xs = [x]; for (let i = 0; i < 5; i++) xs.push(xs[i] - f(xs[i]) / df(xs[i]));
      for (let k = 0; k < xs.length; k++) F(k === 0 ? `Старт x0 = ${f2(x)}. Проводим касательную в точке (x0, f(x0)).` : `Касательная пересекла ось в x${k} = ${f2(xs[k])}; ошибка ${Math.abs(xs[k] - Math.sqrt(a)).toExponential(1)} — число верных знаков примерно удваивается.`, draw(xs, k));
      F(`√${a} ≈ ${xs[xs.length - 1].toFixed(10)}. Квадратичная сходимость вблизи корня; нужен хороший старт и f' ≠ 0.`, draw(xs, xs.length - 1));
    },
  });

  def("numerical-integration", {
    kind: "площадь под графиком", input: "6", hint: "n (чётное): число подотрезков для ∫₀^π (sin x + 0.4x) dx",
    run(inp, F) {
      let n = Math.max(2, Math.min(16, Math.round(nums(inp, [6])[0]))); if (n % 2) n++;
      const a = 0, b = Math.PI, h = (b - a) / n, f = (x) => Math.sin(x) + 0.4 * x, exact = 2 + 0.2 * Math.PI * Math.PI;
      const X = range(n + 1).map((i) => a + i * h);
      const base = (g) => { const A = I.axes(g, { xr: [0, 3.4], yr: [0, 2.4], x: 90, y: 50, w: 640, h: 370 }); I.fn(g, A, f, { sw: 3, label: "f(x)" }); return A; };
      let trap = 0; X.slice(0, -1).forEach((x, i) => (trap += (h * (f(x) + f(X[i + 1]))) / 2));
      F(`Трапеции: ${n} отрезков, площадь ≈ ${f2(trap)} (точно ${f2(exact)}), ошибка O(h²).`, (g) => { I.title(g, "Трапеции"); const A = base(g); X.slice(0, -1).forEach((x, i) => I.poly(g, A, [[x, 0], [X[i + 1], 0], [X[i + 1], f(X[i + 1])], [x, f(x)]], { fill: i % 2 ? "dots" : "hatch", sw: 1.2 })); base(g); });
      let simp = 0;
      for (let k = 0; k < n; k += 2) {
        const x0 = X[k], x1 = X[k + 1], x2 = X[k + 2], y0 = f(x0), y1 = f(x1), y2 = f(x2);
        simp += (h / 3) * (y0 + 4 * y1 + y2);
        const par = (x) => y0 * ((x - x1) * (x - x2)) / ((x0 - x1) * (x0 - x2)) + y1 * ((x - x0) * (x - x2)) / ((x1 - x0) * (x1 - x2)) + y2 * ((x - x0) * (x - x1)) / ((x2 - x0) * (x2 - x1));
        const kk = k;
        F(`Симпсон, пара [x${kk}, x${kk + 2}]: парабола через 3 точки, площадь h/3·(f₀ + 4f₁ + f₂). Сумма пока ${f2(simp)}.`, (g) => {
          I.title(g, "Формула Симпсона: парабола на каждой паре подотрезков");
          const A = base(g);
          for (let j = 0; j <= kk; j += 2) { const pts = range(21).map((t) => { const x = X[j] + (t / 20) * 2 * h; return [x, j === kk ? par(x) : f(x)]; }); I.poly(g, A, [[X[j], 0], ...pts, [X[j + 2], 0]], { fill: j === kk ? "hatch" : "light", sw: 1.2 }); }
          I.fn(g, A, par, { dom: [x0, x2], sw: 2.4, dash: "6 4" });
          [x0, x1, x2].forEach((x, i) => I.pt(g, A, x, f(x), { r: 6, fill: i === 1 ? "black" : "white", label: i === 1 ? "×4" : "×1" }));
        });
      }
      F(`Симпсон: ${f2(simp)} при точном ${f2(exact)} — ошибка ${Math.abs(simp - exact).toExponential(1)}, O(h⁴). Адаптивный вариант делит отрезок, пока оценка половин не совпадёт с оценкой целого.`, (g) => { I.title(g, "Итог"); const A = base(g); I.poly(g, A, [[0, 0], ...range(61).map((t) => [(t / 60) * b, f((t / 60) * b)]), [b, 0]], { fill: "hatch", sw: 1.5 }); base(g); });
    },
  });

  def("simulated-annealing", {
    kind: "случайный спуск", input: "7 24", hint: "seed шаги: минимум f(x) = sin(3x)·1.5 + (x − 6)²/8",
    run(inp, F) {
      const [seed, steps0] = nums(inp, [7, 24]); const steps = Math.max(6, Math.min(40, steps0 | 0));
      const rnd = I.rng(seed | 0), f = (x) => Math.sin(3 * x) * 1.5 + (x - 6) ** 2 / 8;
      let x = 0.6, best = x, T = 3;
      const trail = [x];
      const draw = (cur, cand, acc, T, note) => { const tr = trail.slice(), bx = best; return (g) => {
        I.title(g, "Имитация отжига: иногда принимаем худший шаг, с вероятностью exp(−Δ/T)");
        const A = I.axes(g, { xr: [0, 12], yr: [-2, 7], x: 80, y: 50, w: 560, h: 380 });
        I.fn(g, A, f, { sw: 2.6, label: "f(x)" });
        tr.forEach((t, i) => i && I.seg(g, A, tr[i - 1], f(tr[i - 1]), t, f(t), { sw: 1, color: "#888" }));
        I.pt(g, A, bx, f(bx), { r: 8, fill: "hatch", label: "лучший", dy: 18 });
        if (cand !== null) { I.seg(g, A, cur, f(cur), cand, f(cand), { arrow: true, dash: acc ? null : true, sw: 2 }); I.pt(g, A, cand, f(cand), { r: 6, fill: acc ? "black" : "white" }); }
        I.pt(g, A, cur, f(cur), { r: 8, fill: "black", label: "x" });
        const th = 300 * Math.min(1, T / 3); I.rect(g, 690, 430 - th, 40, th, { fill: "vert" }); I.rect(g, 690, 130, 40, 300, { fill: "none" }); I.text(g, 710, 448, "T = " + f2(T), { size: 13, bold: true });
        note && I.caption(g, note);
      }; };
      F("Старт в x = 0.6 — рядом есть локальные минимумы. Температура T (столбик справа) постепенно падает.", draw(x, null, false, T));
      for (let s = 0; s < steps; s++) {
        const cand = Math.max(0, Math.min(12, x + (rnd() * 2 - 1) * (0.6 + T))), d = f(cand) - f(x), pr = d <= 0 ? 1 : Math.exp(-d / T), acc = rnd() < pr;
        const was = x;
        if (acc) { x = cand; trail.push(x); if (f(x) < f(best)) best = x; }
        F(`Шаг ${s + 1}: кандидат ${f2(cand)}, Δ = ${f2(d)} → ${d <= 0 ? "лучше, принимаем" : `хуже, вероятность ${f2(pr)}: ${acc ? "<b>принимаем</b> (можем выбраться из ямы)" : "отказываемся"}`}.`, draw(was, cand, acc, T));
        T *= 0.86;
      }
      F(`Итог: лучший x ≈ ${f2(best)}, f = ${f2(f(best))}. Практика: T₀ ~ типичный Δ, геометрическое охлаждение, рестарты, проверка по времени (clock()).`, draw(x, null, false, T));
    },
  });

  def("game-theory-nim-sprague-grundy-misere", {
    kind: "ним", input: "3 4 5", hint: "размеры кучек",
    run(inp, F) {
      let P = nums(inp, [3, 4, 5]).map((v) => Math.max(0, Math.min(15, v | 0))).slice(0, 6);
      const bits = Math.max(1, ...P.map((v) => v.toString(2).length));
      const bin = (v) => v.toString(2).padStart(bits, "0").split("");
      const draw = (P, hl, x, note) => (g) => {
        I.title(g, "Ним: кучки камней и их двоичная запись");
        P.forEach((v, i) => { for (let k = 0; k < v; k++) I.node(g, 80 + i * 90, 400 - k * 30, "", { r: 14, fill: i === hl ? "black" : "white", square: true }); I.text(g, 80 + i * 90, 432, v, { size: 16, bold: true }); });
        const rows = P.map(bin).concat([bin(x)]);
        const marks = {}; if (x) { const hb = bits - x.toString(2).length; marks[P.length + "," + hb] = "black"; P.forEach((v, i) => { if ((v >> (bits - 1 - hb)) & 1) marks[i + "," + hb] = "hatch"; }); }
        I.table(g, rows, { x: 470, y: 150, cw: 52, ch: 42, rowHead: P.map((_, i) => "куча " + i).concat(["xor"]), colHead: range(bits).map((b) => "2^" + (bits - 1 - b)), marks });
        note && I.caption(g, note);
      };
      let x = P.reduce((a, b) => a ^ b, 0);
      F(`xor = ${P.join(" ⊕ ")} = <b>${x}</b>. ${x ? "Ненулевой — первый игрок выигрывает." : "Ноль — первый игрок проигрывает при правильной игре второго."}`, draw(P, -1, x));
      for (let r = 0; r < 4 && P.some((v) => v); r++) {
        x = P.reduce((a, b) => a ^ b, 0);
        if (x) {
          const i = P.findIndex((v) => (v ^ x) < v), to = P[i] ^ x;
          F(`Старший бит xor (чёрный) есть у кучи ${i} (штриховка). Делаем её равной ${P[i]} ⊕ ${x} = ${to}: берём ${P[i] - to} камней → xor станет 0.`, draw(P, i, x));
          P = P.slice(); P[i] = to;
          F(`После хода xor = 0: любой ход сопернику снова сделает xor ненулевым.`, draw(P, i, 0));
        } else {
          const i = P.findIndex((v) => v > 0); P = P.slice(); P[i] -= 1;
          F(`Соперник вынужден испортить xor: берёт камень из кучи ${i}.`, draw(P, i, P.reduce((a, b) => a ^ b, 0)));
        }
      }
      F("Шпраг–Гранди: у позиции значение g = mex от значений, куда можно пойти; сумма игр — xor значений. Поддавки: как обычный ним, если не все кучки ≤ 1; иначе выигрыш при чётном числе непустых кучек.", (g) => {
        I.title(g, "Значения Гранди для игры «брать 1, 2 или 3 камня»");
        const G = range(13).map((n) => n % 4);
        I.array(g, G, { y: 200, marks: Object.fromEntries(G.map((v, i) => [i, v ? "white" : "black"])), label: "g(n)" });
        I.text(g, I.W / 2, 300, "g(n) = mex{g(n−1), g(n−2), g(n−3)}; чёрные — проигрышные позиции (g = 0)", { size: 14, serif: true, italic: true });
      });
    },
  });

  def("scheduling", {
    kind: "диаграмма Ганта", input: "3 6, 5 2, 1 2, 6 6, 7 5", hint: "работы a b: время на станке A, затем на B",
    run(inp, F) {
      const J = inp.split(",").map((t) => nums(t)).filter((p) => p.length >= 2).map(([a, b], i) => ({ i, a: Math.max(1, a | 0), b: Math.max(1, b | 0) })).slice(0, 8);
      const first = J.filter((j) => j.a <= j.b).sort((p, q) => p.a - q.a), second = J.filter((j) => j.a > j.b).sort((p, q) => q.b - p.b), ord = first.concat(second);
      const total = J.reduce((s, j) => s + j.a + j.b, 0), sc = 600 / Math.max(10, total);
      const fills = ["hatch", "dots", "cross", "vert", "gray", "light", "white", "black"];
      const gantt = (g, order, k) => {
        I.text(g, 60, 340, "A", { size: 18, bold: true, serif: true }); I.text(g, 60, 400, "B", { size: 18, bold: true, serif: true });
        I.line(g, 80, 440, 700, 440, { arrow: true }); I.text(g, 700, 456, "время", { size: 12, anchor: "end" });
        let ta = 0, tb = 0;
        order.slice(0, k).forEach((j) => { const sa = ta; ta += j.a; const sb = Math.max(ta, tb); tb = sb + j.b; I.box(g, 80 + sa * sc, 320, j.a * sc, 40, "J" + j.i, { fill: fills[j.i % 8], size: 13, bold: true }); I.box(g, 80 + sb * sc, 380, j.b * sc, 40, "J" + j.i, { fill: fills[j.i % 8], size: 13, bold: true }); });
        if (k) I.text(g, 80 + tb * sc + 8, 400, "= " + tb, { size: 15, bold: true, anchor: "start" });
        return tb;
      };
      const list = (g, hl) => { I.table(g, J.map((j) => [j.a, j.b]), { x: 120, y: 70, cw: 50, ch: 30, rowHead: J.map((j) => "J" + j.i), colHead: ["a", "b"], marks: Object.fromEntries(J.flatMap((j, r) => (hl(j) ? [[r + ",0", j.a <= j.b ? "hatch" : "white"], [r + ",1", j.a > j.b ? "hatch" : "white"]] : []))) }); };
      F("Правило Джонсона (два станка, каждая работа сначала на A, потом на B). Делим работы на две группы.", (g) => { I.title(g, "Расписание на двух станках"); list(g, () => true); I.text(g, 420, 90, "a ≤ b: в начало, по возрастанию a", { anchor: "start", size: 14 }); I.text(g, 420, 116, "a > b: в конец, по убыванию b", { anchor: "start", size: 14 }); });
      F(`Порядок: ${ord.map((j) => "J" + j.i).join(" → ")}. Сначала короткие на A (B быстрее начнёт), в конце короткие на B.`, (g) => { I.title(g, "Порядок по Джонсону"); list(g, () => true); });
      for (let k = 1; k <= ord.length; k++) F(`Ставим J${ord[k - 1].i}: на A сразу после предыдущей, на B — когда освободятся и B, и эта работа на A.`, (g) => { I.title(g, "Диаграмма Ганта"); list(g, (j) => ord.slice(0, k).includes(j)); gantt(g, ord, k); });
      const T = (() => { let ta = 0, tb = 0; ord.forEach((j) => { ta += j.a; tb = Math.max(ta, tb) + j.b; }); return tb; })();
      F(`Минимальное общее время <b>${T}</b>. Другие задачи раздела: Мур–Ходжсон (макс. число работ к дедлайну, куча), прибыль с дедлайнами (DSU слотов), Смит (сортировка по t/w).`, (g) => { I.title(g, "Готово"); list(g, () => true); gantt(g, ord, ord.length); });
    },
  });

  def("stern-brocot-tree-and-farey-sequences", {
    kind: "дерево дробей", input: "5/7", hint: "дробь p/q (p, q ≤ 30)",
    run(inp, F) {
      const m = String(inp).match(/(\d+)\s*\/\s*(\d+)/); let p = m ? +m[1] : 5, q = m ? +m[2] : 7; p = Math.max(1, Math.min(30, p)); q = Math.max(1, Math.min(30, q));
      const gcd = (a, b) => (b ? gcd(b, a % b) : a); const gg = gcd(p, q); p /= gg; q /= gg;
      const path = []; { let L = [0, 1], R = [1, 0]; for (let s = 0; s < 12; s++) { const M = [L[0] + R[0], L[1] + R[1]]; path.push({ L, R, M }); if (M[0] === p && M[1] === q) break; if (p * M[1] < q * M[0]) R = M; else L = M; } }
      const depth = Math.min(4, path.length);
      const build = (L, R, d) => { const M = [L[0] + R[0], L[1] + R[1]]; return { f: M, label: M[0] + "/" + M[1], ch: d < depth ? [build(L, M, d + 1), build(M, R, d + 1)] : [] }; };
      const draw = (k, note) => (g) => {
        I.title(g, `Дерево Штерна–Броко: ищем ${p}/${q}`);
        const t = build([0, 1], [1, 0], 1), onPath = new Set(path.slice(0, k + 1).map((s) => s.M.join("/")));
        V.walk(t, (n) => { const key = n.f.join("/"); if (onPath.has(key)) { n.fill = key === path[k].M.join("/") ? "black" : "hatch"; } (n.ch || []).forEach((c) => { if (onPath.has(c.f.join("/"))) c.edgeBold = true; }); });
        I.tree(g, t, { x: 40, y: 70, w: 740, h: 290, boxes: true, bw: 44, r: 15, size: 12 });
        const s = path[k]; I.text(g, I.W / 2, 420, `L = ${s.L[0]}/${s.L[1]}   M = (${s.L[0]}+${s.R[0]})/(${s.L[1]}+${s.R[1]}) = ${s.M[0]}/${s.M[1]}   R = ${s.R[0]}/${s.R[1] || "0 (∞)"}`, { size: 15, bold: true });
        note && I.caption(g, note);
      };
      path.forEach((s, k) => { const M = s.M; const hit = M[0] === p && M[1] === q; F(hit ? `Медианта ${M[0]}/${M[1]} — нашли! Путь длиной ${k + 1}.` : `Медианта ${M[0]}/${M[1]} ${p * M[1] < q * M[0] ? "> " : "< "}${p}/${q} → идём ${p * M[1] < q * M[0] ? "влево (R := M)" : "вправо (L := M)"}.`, draw(k)); });
      F("Каждая несократимая положительная дробь встречается ровно один раз. Путь кодирует цепную дробь; ряд Фарея F_n — дроби со знаменателем ≤ n, соседи a/b, c/d удовлетворяют bc − ad = 1.", draw(path.length - 1));
    },
  });

  def("15-puzzle-solvability-and-permutation-parity", {
    kind: "чётность перестановки", input: "1 2 3 4 5 6 7 8 9 10 11 12 13 15 14 0", hint: "16 чисел построчно, 0 — пустая клетка",
    run(inp, F) {
      let a = nums(inp, []).map((v) => v | 0); if (a.length !== 16 || new Set(a).size !== 16 || a.some((v) => v < 0 || v > 15)) a = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0];
      const grid = range(4).map((r) => a.slice(r * 4, r * 4 + 4).map((v) => (v ? v : "")));
      const seq = a.filter((v) => v);
      let inv = 0;
      const draw = (marks, note, extra) => (g) => {
        I.title(g, "Пятнашки: решаемость по чётности");
        I.table(g, grid, { x: 70, y: 80, cw: 66, ch: 66, marks, size: 22 });
        I.array(g, seq, { x: 380, y: 150, cw: 28, ch: 34, size: 12, idx: false, marks: extra || {} });
        I.text(g, 380, 120, "числа по порядку (без пустой):", { anchor: "start", size: 13 });
        note && I.caption(g, note);
      };
      F("Выписываем числа построчно, пропуская пустую клетку, и считаем инверсии — пары (i < j) с a_i > a_j.", draw({}));
      for (let i = 0; i < seq.length; i++) {
        const c = seq.slice(i + 1).filter((v) => v < seq[i]).length; if (!c) continue;
        inv += c; const ex = { [i]: "black" }; seq.forEach((v, j) => { if (j > i && v < seq[i]) ex[j] = "hatch"; });
        F(`${seq[i]} больше ${c} чисел правее (штриховка) → +${c}. Инверсий: ${inv}.`, draw({}, null, ex));
      }
      const zr = Math.floor(a.indexOf(0) / 4), rowFromBottom = 4 - zr, ok = (inv + rowFromBottom) % 2 === 1;
      F(`Пустая клетка в ряду ${rowFromBottom} снизу. Для поля 4×4 позиция решаема ⇔ инверсии + ряд пустой снизу нечётно: ${inv} + ${rowFromBottom} = ${inv + rowFromBottom} → <b>${ok ? "решаема" : "нерешаема"}</b>.`, draw({ [zr + "," + (a.indexOf(0) % 4)]: "black" }));
      F("Почему: ход по горизонтали не меняет порядок, по вертикали — сдвигает число через 3 других (чётность инверсий меняется) и меняет ряд пустой. Для нечётной ширины достаточно чётности инверсий.", draw({}));
    },
  });

  def("matroids-and-matroid-intersection", {
    kind: "жадность на матроиде", input: "0-1:7 0-2:5 1-2:8 1-3:9 2-3:7 2-4:5 3-4:15 3-5:6 4-5:8 4-6:9 5-6:11", hint: "рёбра u-v:вес (графовый матроид, ищем базу макс. веса)",
    run(inp, F) {
      const E = V.edges(inp).filter((e) => e.u < 12 && e.v < 12).map((e) => ({ ...e, w: e.w ?? 1 }));
      const n = Math.max(2, ...E.map((e) => Math.max(e.u, e.v) + 1));
      const pos = V.circ(n, 300, 250, 180);
      const order = E.map((e, i) => i).sort((a, b) => E[b].w - E[a].w);
      const par = range(n), find = (x) => (par[x] === x ? x : (par[x] = find(par[x])));
      const st = E.map(() => "");
      const draw = (cur, note) => { const s = st.slice(); return (g) => {
        I.title(g, "Графовый матроид: независимые множества — леса");
        I.graph(g, pos.map((p) => ({ ...p })), E.map((e, i) => ({ ...e, bold: s[i] === "in", dash: s[i] === "out", gray: s[i] === "out", label: e.w })), { r: 18 });
        if (cur >= 0) { const e = E[cur]; I.line(g, pos[e.u].x, pos[e.u].y, pos[e.v].x, pos[e.v].y, { sw: 7, color: "#111" }); }
        I.text(g, 560, 80, "по убыванию веса:", { anchor: "start", size: 13, bold: true });
        order.forEach((i, k) => I.text(g, 560 + (k % 2) * 110, 106 + Math.floor(k / 2) * 22, `${E[i].u}-${E[i].v}:${E[i].w} ${s[i] === "in" ? "✓" : s[i] === "out" ? "✗" : ""}`, { anchor: "start", size: 13, bold: i === cur }));
        note && I.caption(g, note);
      }; };
      F("Жадность: перебираем элементы по убыванию веса и берём, если множество остаётся независимым. Для матроидов это всегда даёт базу максимального веса.", draw(-1));
      let tot = 0;
      for (const i of order) {
        const e = E[i], a = find(e.u), b = find(e.v);
        if (a !== b) { par[a] = b; st[i] = "in"; tot += e.w; F(`Ребро ${e.u}-${e.v} (${e.w}) не создаёт цикла — лес остаётся независимым, берём. Вес ${tot}.`, draw(i)); }
        else { st[i] = "out"; F(`Ребро ${e.u}-${e.v} (${e.w}) замкнуло бы цикл — зависимо, пропускаем.`, draw(i)); }
      }
      F(`База максимального веса = ${tot} (это максимальный остов). Пересечение двух матроидов (например, лес + не больше k рёбер каждого цвета) — увеличивающие пути в графе замен, O(r² n) вызовов оракула.`, draw(-1));
    },
  });

  def("randomized-techniques", {
    kind: "случайные веса", input: "3 1 4 1 5 9 2 6 | 0 3 | 1 4", hint: "массив | отрезок 1 | отрезок 2: равны ли как мультимножества",
    run(inp, F) {
      const [s0, s1, s2] = inp.split("|"); const a = nums(s0, [3, 1, 4, 1, 5, 9, 2, 6]).slice(0, 14).map((v) => v | 0), n = a.length;
      let [l1, r1] = nums(s1, [0, 3]).map((v) => Math.max(0, Math.min(n - 1, v | 0))), [l2, r2] = nums(s2, [1, 4]).map((v) => Math.max(0, Math.min(n - 1, v | 0)));
      if (l1 > r1) [l1, r1] = [r1, l1]; if (l2 > r2) [l2, r2] = [r2, l2];
      const rnd = I.rng(2024), vals = [...new Set(a)].sort((x, y) => x - y), Wt = Object.fromEntries(vals.map((v) => [v, 10 + Math.floor(rnd() * 89)]));
      const w = a.map((v) => Wt[v]), P = [0]; w.forEach((x) => P.push(P[P.length - 1] + x));
      const m1 = {}, m2 = {}; for (let i = l1; i <= r1; i++) m1[i] = "hatch"; for (let i = l2; i <= r2; i++) m2[i] = "dots";
      F("Каждому значению — случайный 64-битный вес (здесь двузначный для наглядности).", (g) => { I.title(g, "Хеш мультимножества = сумма весов"); I.array(g, a, { y: 110, label: "a" }); I.table(g, [vals, vals.map((v) => Wt[v])], { x: 140, y: 260, cw: 52, ch: 36, rowHead: ["значение", "вес"] }); });
      F("Заменяем элементы весами и строим префиксные суммы — хеш любого отрезка за O(1).", (g) => { I.title(g, "Хеш мультимножества = сумма весов"); I.array(g, a, { y: 90, label: "a" }); I.array(g, w, { y: 200, label: "w" }); I.array(g, P, { y: 330, label: "pref", base: 0 }); });
      const h1 = P[r1 + 1] - P[l1], h2 = P[r2 + 1] - P[l2];
      const same = JSON.stringify(a.slice(l1, r1 + 1).sort()) === JSON.stringify(a.slice(l2, r2 + 1).sort());
      F(`Отрезок [${l1}, ${r1}] (штриховка): ${h1}. Отрезок [${l2}, ${r2}] (точки): ${h2}. ${h1 === h2 ? "Хеши равны — мультимножества совпадают (с вероятностью ошибки ~1/2⁶⁴)." : "Хеши разные — мультимножества точно различны."}${same === (h1 === h2) ? "" : " (Коллизия на маленьких весах!)"}`, (g) => { I.title(g, "Сравнение отрезков"); I.array(g, a, { y: 110, label: "a", marks: m1, ranges: [[l1, r1, "Σ = " + h1, 0]] }); I.array(g, a, { y: 270, label: "a", marks: m2, ranges: [[l2, r2, "Σ = " + h2, 0]] }); });
      F("Парадокс дней рождения: среди k случайных значений из M коллизия появляется уже при k ≈ √M — поэтому хеши берут 64-битными. Также: Шварц–Зиппель, Фрейвалдс, случайное перемешивание.", (g) => {
        I.title(g, "Вероятность коллизии 1 − exp(−k²/2M), M = 365");
        const A = I.axes(g, { xr: [0, 80], yr: [0, 1], x: 100, y: 60, w: 600, h: 340, stepY: 0.25, xl: "k", yl: "P" });
        I.fn(g, A, (k) => 1 - Math.exp((-k * k) / 730), { sw: 3 });
        I.seg(g, A, 23, 0, 23, 0.5, { dash: true }); I.pt(g, A, 23, 1 - Math.exp(-529 / 730), { r: 7, fill: "hatch", label: "k = 23 → ~50%" });
      });
    },
  });
})();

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
      const draw = (l, r, m1, m2, cut, ttl) => (g) => {
        I.title(g, ttl || "Тернарный поиск максимума унимодальной функции");
        const A = I.axes(g, { xr: [lo, hi], yr, x: 90, y: 50, w: 640, h: 370 });
        if (cut) I.poly(g, A, [[cut[0], yr[0]], [cut[1], yr[0]], [cut[1], yr[1]], [cut[0], yr[1]]], { fill: "dots", sw: 0.8 });
        I.fn(g, A, f, { sw: 3, label: "f(x)" });
        I.seg(g, A, l, yr[0], l, yr[1], { sw: 2 }); I.seg(g, A, r, yr[0], r, yr[1], { sw: 2 });
        I.pt(g, A, l, yr[0], { r: 4, label: "l", dy: 14 }); I.pt(g, A, r, yr[0], { r: 4, label: "r", dy: 14 });
        if (m1 !== null) { I.seg(g, A, m1, yr[0], m1, f(m1), { dash: true }); I.seg(g, A, m2, yr[0], m2, f(m2), { dash: true }); I.pt(g, A, m1, f(m1), { r: 7, fill: "hatch", label: "m1" }); I.pt(g, A, m2, f(m2), { r: 7, fill: "hatch", label: "m2" }); }
      };
      let l = lo, r = hi;
      F("Функция сначала возрастает, потом убывает (унимодальная). Держим отрезок [l, r], в котором точно лежит максимум.", draw(l, r, null, null, null),
        "Бинарный поиск ищет границу монотонного свойства. Здесь монотонности нет, но есть «горка» — поэтому сравниваем значения в двух точках внутри отрезка.");
      for (let it = 0; it < 12; it++) {
        const m1 = l + (r - l) / 3, m2 = r - (r - l) / 3;
        if (f(m1) < f(m2)) { F(`Шаг ${it + 1}: f(m1) = ${f2(f(m1))} < f(m2) = ${f2(f(m2))} → максимум правее m1, выкидываем [l, m1]. Длина ${f2(r - m1)}.`, draw(l, r, m1, m2, [l, m1]), it === 0 ? "Если f(m1) < f(m2), то на [l, m1] функция не может достигать максимума: иначе она убывала бы от m1 к m2, а потом снова росла — это противоречит унимодальности." : undefined); l = m1; }
        else { F(`Шаг ${it + 1}: f(m1) = ${f2(f(m1))} ≥ f(m2) = ${f2(f(m2))} → максимум левее m2, выкидываем [m2, r]. Длина ${f2(m2 - l)}.`, draw(l, r, m1, m2, [m2, r])); r = m2; }
      }
      F(`За 12 шагов отрезок сжался в (3/2)¹² ≈ 130 раз: x* ≈ ${f2((l + r) / 2)} (точно ${p}). На каждом шаге — два вычисления f.`, draw(l, r, null, null, null), "Для целочисленного аргумента — ищем по разности f(m) и f(m + 1) бинарным поиском. Для плато (несколько равных значений) тернарный поиск может ошибиться.");
      const phi = (Math.sqrt(5) - 1) / 2; l = lo; r = hi; let x1 = r - phi * (r - l), x2 = l + phi * (r - l), v1 = f(x1), v2 = f(x2);
      const GT = "Золотое сечение: одно новое вычисление f на шаг";
      F(`Золотое сечение: точки x1 = r − φ(r − l), x2 = l + φ(r − l), φ = ${f2(phi)}.`, draw(l, r, x1, x2, null, GT), "Точки выбраны так, что после отбрасывания части одна из старых точек оказывается ровно на месте новой. Её значение f уже известно.");
      for (let it = 0; it < 6; it++) {
        if (v1 < v2) { F(`Шаг ${it + 1}: f(x1) = ${f2(v1)} < f(x2) = ${f2(v2)} → l := x1. Старая x2 становится новой x1 — f не пересчитываем.`, draw(l, r, x1, x2, [l, x1], GT)); l = x1; x1 = x2; v1 = v2; x2 = l + phi * (r - l); v2 = f(x2); }
        else { F(`Шаг ${it + 1}: f(x1) = ${f2(v1)} ≥ f(x2) = ${f2(v2)} → r := x2. Старая x1 становится новой x2.`, draw(l, r, x1, x2, [x2, r], GT)); r = x2; x2 = x1; v2 = v1; x1 = r - phi * (r - l); v1 = f(x1); }
      }
      F(`Отрезок уменьшается в 1/φ ≈ 1.618 раза за одно вычисление f (у тернарного — в √1.5 ≈ 1.22). Итог ≈ ${f2((l + r) / 2)}.`, draw(l, r, null, null, null, GT));
    },
  });

  def("newton-s-method", {
    kind: "касательные", input: "10 6", hint: "a x0: решаем x² − a = 0 (то есть √a) из x0",
    run(inp, F) {
      let [a, x] = nums(inp, [10, 6]); a = Math.max(0.5, a); if (!(x > 0)) x = a;
      const phase = (title, f, df, xr, yr, x0, root, N, intro, introNote) => {
        const xs = [x0]; for (let i = 0; i < N; i++) xs.push(xs[i] - f(xs[i]) / df(xs[i]));
        const cl = (u) => Math.max(xr[0], Math.min(xr[1], u));
        const draw = (k, showT) => (g) => {
          I.title(g, title); const A = I.axes(g, { xr, yr, x: 90, y: 50, w: 640, h: 370 }); I.fn(g, A, f, { sw: 3, label: "f(x)" });
          for (let i = 0; i <= k; i++) {
            const t = xs[i], last = i === k; I.seg(g, A, t, 0, t, f(t), { dash: true, sw: 1.2 }); I.pt(g, A, t, f(t), { r: last ? 6 : 3, fill: last ? "hatch" : "white" });
            if (i < k || showT) { const nx = xs[i + 1]; I.fn(g, A, (u) => f(t) + df(t) * (u - t), { dom: [cl(Math.min(nx, t) - 0.3), cl(Math.max(nx, t) + 0.3)], sw: last && showT ? 2.4 : 1, dash: last && showT ? null : "4 4" }); }
            I.pt(g, A, t, 0, { r: last ? 7 : 4, fill: last ? "black" : "white", label: last ? "x" + i : undefined, dy: 16 });
          }
          if (showT) I.pt(g, A, xs[k + 1], 0, { r: 7, fill: "hatch", label: "x" + (k + 1), dy: 16 });
          I.pt(g, A, root, 0, { r: 4, fill: "cross" });
        };
        F(intro, draw(-1, false), introNote);
        for (let k = 0; k < N; k++) {
          F(`x${k} = ${f2(xs[k])}: f(x${k}) = ${f2(f(xs[k]))}, f'(x${k}) = ${f2(df(xs[k]))}. Проводим касательную в этой точке.`, draw(k, false), k === 0 ? "Касательная — лучшее линейное приближение функции рядом с точкой. Где она пересекает ось x — там и примерно корень." : undefined);
          F(`Касательная пересекла ось: x${k + 1} = x${k} − f/f' = ${f2(xs[k + 1])}. Ошибка |x − x*| = ${Math.abs(xs[k + 1] - root).toExponential(1)}.`, draw(k, true), k === 1 ? "Ошибка примерно возводится в квадрат: 10⁻² → 10⁻⁴ → 10⁻⁸. Число верных знаков удваивается — квадратичная сходимость." : undefined);
        }
        return xs;
      };
      const X = Math.max(x, Math.sqrt(a)) * 1.15;
      const xs = phase(`Метод Ньютона: f(x) = x² − ${a}`, (t) => t * t - a, (t) => 2 * t, [0, X], [-a - 1, X * X - a], x, Math.sqrt(a), 5, `Ищем корень f(x) = x² − ${a}, то есть √${a}. Старт x0 = ${f2(x)}.`, "Формула шага: x ← x − f(x) / f'(x). Для x² − a она превращается в x ← (x + a/x) / 2 — так и считают квадратный корень.");
      F(`√${a} ≈ ${xs[xs.length - 1].toFixed(10)} за 5 шагов. Для x² − a шаг — это среднее x и a/x (метод Герона).`, (g) => { I.title(g, "Сходимость"); I.table(g, xs.map((v, i) => ["x" + i, v.toFixed(10), Math.abs(v - Math.sqrt(a)).toExponential(1)]), { x: 170, y: 90, cw: 160, ch: 40, colHead: ["шаг", "значение", "ошибка"] }); });
      const g3 = (t) => t ** 3 - 2 * t - 5, d3 = (t) => 3 * t * t - 2;
      phase("Метод Ньютона: f(x) = x³ − 2x − 5", g3, d3, [0, 3.5], [-8, 30], 3, 2.0945514815, 4, "Второй пример — кубическое уравнение x³ − 2x − 5 = 0 (тот самый пример Ньютона). Старт x0 = 3.");
      F("Ограничения: нужен старт близко к корню и f'(x) ≠ 0. Иначе метод может улететь или зациклиться — тогда сначала сужают корень бинарным поиском.", (g) => { I.title(g, "Когда Ньютон ломается"); const A = I.axes(g, { xr: [-3, 3], yr: [-1.6, 1.6], x: 90, y: 50, w: 640, h: 370 }); const f = (t) => Math.atan(t); I.fn(g, A, f, { sw: 3, label: "atan x" }); I.pt(g, A, 1.5, f(1.5), { r: 6, fill: "hatch", label: "x0 = 1.5" }); I.fn(g, A, (u) => f(1.5) + (u - 1.5) / (1 + 2.25), { dom: [-2.5, 2.5], sw: 2, dash: "6 4" }); },
        "Для atan(x) со стартом |x0| > 1.39 итерации раскачиваются и уходят в бесконечность. Ньютон для систем: x ← x − J⁻¹ f(x).");
    },
  });

  def("numerical-integration", {
    kind: "площадь под графиком", input: "8", hint: "n (чётное): число подотрезков для ∫₀^π (sin x + 0.4x) dx",
    run(inp, F) {
      let n = Math.max(2, Math.min(16, Math.round(nums(inp, [8])[0]))); if (n % 2) n++;
      const a = 0, b = Math.PI, h = (b - a) / n, f = (x) => Math.sin(x) + 0.4 * x, exact = 2 + 0.2 * Math.PI * Math.PI;
      const X = range(n + 1).map((i) => a + i * h);
      const base = (g) => { const A = I.axes(g, { xr: [0, 3.4], yr: [0, 2.4], x: 90, y: 50, w: 640, h: 370 }); I.fn(g, A, f, { sw: 3, label: "f(x)" }); return A; };
      const curve = range(61).map((t) => [(t / 60) * b, f((t / 60) * b)]);
      F(`Нужно ∫₀^π (sin x + 0.4x) dx — площадь под графиком. Точное значение 2 + 0.2π² ≈ ${f2(exact)}. Делим [0, π] на ${n} частей, h = ${f2(h)}.`, (g) => { I.title(g, "Площадь под графиком"); const A = base(g); I.poly(g, A, [[0, 0], ...curve, [b, 0]], { fill: "light", sw: 1 }); X.forEach((x) => I.seg(g, A, x, 0, x, f(x), { dash: true, sw: 1 })); base(g); },
        "Когда первообразной нет или функция задана только значениями, интеграл считают приближённо: заменяем функцию на каждом кусочке чем-то простым — прямоугольником, трапецией, параболой.");
      let mid = 0; X.slice(0, -1).forEach((x) => (mid += h * f(x + h / 2)));
      F(`Прямоугольники (по середине): ${f2(mid)}, ошибка ${Math.abs(mid - exact).toExponential(1)}.`, (g) => { I.title(g, "Метод прямоугольников"); const A = base(g); X.slice(0, -1).forEach((x, i) => I.poly(g, A, [[x, 0], [x + h, 0], [x + h, f(x + h / 2)], [x, f(x + h / 2)]], { fill: i % 2 ? "dots" : "hatch", sw: 1.2 })); base(g); });
      let trap = 0;
      X.slice(0, -1).forEach((x, i) => { const s = (h * (f(x) + f(X[i + 1]))) / 2; trap += s; const T = trap, ii = i;
        F(`Трапеция [x${i}, x${i + 1}]: h·(f(x${i}) + f(x${i + 1}))/2 = ${f2(h)}·(${f2(f(x))} + ${f2(f(X[i + 1]))})/2 = ${f2(s)}. Сумма ${f2(T)}.`, (g) => { I.title(g, "Метод трапеций"); const A = base(g); for (let j = 0; j <= ii; j++) I.poly(g, A, [[X[j], 0], [X[j + 1], 0], [X[j + 1], f(X[j + 1])], [X[j], f(X[j])]], { fill: j === ii ? "hatch" : "light", sw: 1.2 }); base(g); },
          i === 0 ? "Соединяем соседние точки графика отрезком — получаем трапецию. Ошибка на кусочке ~ h³·f'', всего ~ h²." : undefined); });
      F(`Трапеции: ${f2(trap)}, ошибка ${Math.abs(trap - exact).toExponential(1)} — O(h²). Удвоение n уменьшает ошибку в 4 раза.`, (g) => { I.title(g, "Метод трапеций"); const A = base(g); X.slice(0, -1).forEach((x, i) => I.poly(g, A, [[x, 0], [X[i + 1], 0], [X[i + 1], f(X[i + 1])], [x, f(x)]], { fill: i % 2 ? "dots" : "hatch", sw: 1.2 })); base(g); });
      let simp = 0;
      for (let k = 0; k < n; k += 2) {
        const x0 = X[k], x1 = X[k + 1], x2 = X[k + 2], y0 = f(x0), y1 = f(x1), y2 = f(x2);
        simp += (h / 3) * (y0 + 4 * y1 + y2);
        const par = (x) => y0 * ((x - x1) * (x - x2)) / ((x0 - x1) * (x0 - x2)) + y1 * ((x - x0) * (x - x2)) / ((x1 - x0) * (x1 - x2)) + y2 * ((x - x0) * (x - x1)) / ((x2 - x0) * (x2 - x1));
        const kk = k, S = simp;
        F(`Симпсон, пара [x${kk}, x${kk + 2}]: парабола через 3 точки, площадь h/3·(f₀ + 4f₁ + f₂). Сумма ${f2(S)}.`, (g) => {
          I.title(g, "Формула Симпсона: парабола на каждой паре подотрезков");
          const A = base(g);
          for (let j = 0; j <= kk; j += 2) { const pp = range(21).map((t) => { const x = X[j] + (t / 20) * 2 * h; return [x, j === kk ? par(x) : f(x)]; }); I.poly(g, A, [[X[j], 0], ...pp, [X[j + 2], 0]], { fill: j === kk ? "hatch" : "light", sw: 1.2 }); }
          I.fn(g, A, par, { dom: [x0, x2], sw: 2.4, dash: "6 4" });
          [x0, x1, x2].forEach((x, i) => I.pt(g, A, x, f(x), { r: 6, fill: i === 1 ? "black" : "white", label: i === 1 ? "×4" : "×1" }));
        }, kk === 0 ? "Через три точки проходит ровно одна парабола; её площадь считается точно. Веса 1, 4, 1 (и множитель h/3) — результат интегрирования этой параболы." : undefined);
      }
      F(`Симпсон: ${f2(simp)} при точном ${f2(exact)} — ошибка ${Math.abs(simp - exact).toExponential(1)}, O(h⁴): удвоение n уменьшает ошибку в 16 раз.`, (g) => { I.title(g, "Итог Симпсона"); const A = base(g); I.poly(g, A, [[0, 0], ...curve, [b, 0]], { fill: "hatch", sw: 1.5 }); base(g); });
      const rows = [];
      [2, 4, 8, 16].forEach((m) => { const hh = b / m; let T = 0, S = 0; for (let i = 0; i < m; i++) T += (hh * (f(i * hh) + f((i + 1) * hh))) / 2; for (let i = 0; i < m; i += 2) S += (hh / 3) * (f(i * hh) + 4 * f((i + 1) * hh) + f((i + 2) * hh));
        rows.push([m, T.toFixed(6), Math.abs(T - exact).toExponential(1), S.toFixed(6), Math.abs(S - exact).toExponential(1)]); const R = rows.slice();
        F(`n = ${m}: трапеции ошибаются на ${R[R.length - 1][2]}, Симпсон — на ${R[R.length - 1][4]}.`, (g) => { I.title(g, "Как падает ошибка при удвоении n"); I.table(g, R, { x: 80, y: 100, cw: 132, ch: 44, colHead: ["n", "трапеции", "ошибка", "Симпсон", "ошибка"] }); }); });
      F("Адаптивный Симпсон: считаем S на [a, b] и на двух половинах; если |S₁ + S₂ − S| < 15·eps — готово, иначе рекурсивно делим. Точность там, где функция «сложная».", (g) => { I.title(g, "Итог"); const A = base(g); I.poly(g, A, [[0, 0], ...curve, [b, 0]], { fill: "hatch", sw: 1.5 }); base(g); });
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
      const draw = (P, hl, x, upto) => (g) => {
        I.title(g, "Ним: кучки камней и их двоичная запись");
        P.forEach((v, i) => { for (let k = 0; k < v; k++) I.node(g, 80 + i * 90, 400 - k * 30, "", { r: 14, fill: i === hl ? "black" : "white", square: true }); I.text(g, 80 + i * 90, 432, v, { size: 16, bold: true }); });
        const shown = upto === undefined ? P.length : upto;
        const rows = P.map((v, i) => (i < shown ? bin(v) : bin(v).map(() => "·"))).concat([bin(x)]);
        const marks = {}; if (x && upto === undefined) { const hb = bits - x.toString(2).length; marks[P.length + "," + hb] = "black"; P.forEach((v, i) => { if ((v >> (bits - 1 - hb)) & 1) marks[i + "," + hb] = "hatch"; }); }
        I.table(g, rows, { x: 470, y: 150, cw: 52, ch: 42, rowHead: P.map((_, i) => "куча " + i).concat(["xor"]), colHead: range(bits).map((b) => "2^" + (bits - 1 - b)), marks });
      };
      F(`Кучки ${P.join(", ")}. Ход — взять сколько угодно камней (≥ 1) из одной кучки. Кто не может ходить — проиграл.`, draw(P, -1, 0, 0),
        "Ответ даёт одна операция — xor (побитовое исключающее или) размеров всех кучек: xor ≠ 0 — выигрывает тот, кто ходит; xor = 0 — проигрывает.");
      let acc = 0;
      P.forEach((v, i) => { acc ^= v; F(`Добавляем кучку ${i} (${v} = ${v.toString(2)}₂): xor = ${acc}. В каждом разряде xor — чётность числа единиц.`, draw(P, i, acc, i + 1)); });
      let x = acc;
      F(`xor = ${P.join(" ⊕ ")} = <b>${x}</b>. ${x ? "Ненулевой — первый игрок выигрывает." : "Ноль — первый игрок проигрывает при правильной игре второго."}`, draw(P, -1, x),
        "Почему: из позиции с xor = 0 любой ход делает xor ≠ 0 (меняется одна кучка). Из xor ≠ 0 всегда есть ход в xor = 0. Конечная позиция (все нули) имеет xor = 0 — она проигрышная.");
      let pl = 0, fr = 0;
      while (P.some((v) => v) && fr < 14) {
        x = P.reduce((a, b) => a ^ b, 0); const who = `Игрок ${pl + 1}`;
        if (x) { const i = P.findIndex((v) => (v ^ x) < v), to = P[i] ^ x;
          F(`${who}: старший бит xor (чёрный) есть у кучи ${i} (штриховка). Делаем её равной ${P[i]} ⊕ ${x} = ${to}: берём ${P[i] - to}.`, draw(P, i, x)); P = P.slice(); P[i] = to;
          F(`После хода ${who.toLowerCase()} xor = 0. Сопернику достаётся проигрышная позиция.`, draw(P, i, 0)); fr += 2; }
        else { const i = P.indexOf(Math.max(...P)); P = P.slice(); P[i] -= 1; F(`${who} в проигрышной позиции: любой ход портит xor. Берёт 1 камень из кучи ${i}.`, draw(P, i, P.reduce((a, b) => a ^ b, 0))); fr++; }
        pl ^= 1;
      }
      if (!P.some((v) => v)) F(`Камней не осталось: игрок ${pl + 1} не может ходить и проигрывает.`, draw(P, -1, 0));
      const S = [1, 3, 4], G = [];
      const gdraw = (n, from) => (g) => { I.title(g, "Значения Гранди для игры «брать 1, 3 или 4 камня»"); const vals = range(11).map((i) => (i <= n ? G[i] : "?")); const marks = {}; range(n + 1).forEach((i) => { if (G[i] === 0) marks[i] = "black"; }); from.forEach((i) => (marks[i] = "dots")); marks[n] = "hatch"; I.array(g, vals, { y: 200, marks, label: "g(n)" }); I.text(g, I.W / 2, 320, "g(n) = mex { g(n − s) : s ∈ {1, 3, 4} };   чёрные — проигрышные (g = 0)", { size: 14, serif: true, italic: true }); };
      for (let n = 0; n <= 10; n++) { const from = S.map((s) => n - s).filter((v) => v >= 0), set = from.map((i) => G[i]); let m = 0; while (set.includes(m)) m++; G.push(m);
        F(`g(${n}) = mex{${set.join(", ")}} = ${m}${m ? "" : " — проигрышная позиция"}.`, gdraw(n, from), n === 0 ? "Шпраг–Гранди: любая игра «без ничьих» эквивалентна кучке нима размера g. mex — наименьшее неотрицательное число, которого нет в множестве. Сумма независимых игр — xor их значений Гранди." : undefined); }
      F("Поддавки (кто взял последний — проиграл): играем как в обычный ним, пока есть кучка > 1; когда все кучки ≤ 1, выигрыш у того, кто оставит сопернику нечётное число кучек по 1.", gdraw(10, []));
    },
  });

  def("scheduling", {
    kind: "диаграмма Ганта", input: "3 6, 5 2, 1 2, 6 6, 7 5", hint: "работы a b: время на станке A, затем на B",
    run(inp, F) {
      const J = inp.split(",").map((t) => nums(t)).filter((p) => p.length >= 2).map(([a, b], i) => ({ i, a: Math.max(1, a | 0), b: Math.max(1, b | 0) })).slice(0, 7);
      const first = J.filter((j) => j.a <= j.b).sort((p, q) => p.a - q.a), second = J.filter((j) => j.a > j.b).sort((p, q) => q.b - p.b), ord = first.concat(second);
      const total = J.reduce((s, j) => s + j.a + j.b, 0), sc = 600 / Math.max(10, total);
      const fills = ["hatch", "dots", "cross", "vert", "gray", "light", "white", "black"];
      const span = (order) => { let ta = 0, tb = 0; order.forEach((j) => { ta += j.a; tb = Math.max(ta, tb) + j.b; }); return tb; };
      const gantt = (g, order, k, halfA) => {
        I.text(g, 60, 340, "A", { size: 18, bold: true, serif: true }); I.text(g, 60, 400, "B", { size: 18, bold: true, serif: true });
        I.line(g, 80, 440, 700, 440, { arrow: true }); I.text(g, 700, 456, "время", { size: 12, anchor: "end" });
        let ta = 0, tb = 0;
        order.slice(0, k + (halfA ? 1 : 0)).forEach((j, idx) => { const sa = ta; ta += j.a; I.box(g, 80 + sa * sc, 320, j.a * sc, 40, "J" + j.i, { fill: fills[j.i % 8], size: 13, bold: true }); if (idx < k) { const sb = Math.max(ta, tb); if (sb > tb && tb > 0) I.rect(g, 80 + tb * sc, 380, (sb - tb) * sc, 40, { fill: "none", dash: "4 3" }); tb = sb + j.b; I.box(g, 80 + sb * sc, 380, j.b * sc, 40, "J" + j.i, { fill: fills[j.i % 8], size: 13, bold: true }); } });
        if (k) I.text(g, 80 + tb * sc + 8, 400, "= " + tb, { size: 15, bold: true, anchor: "start" });
      };
      const list = (g, hl) => { I.table(g, J.map((j) => [j.a, j.b]), { x: 120, y: 70, cw: 50, ch: 30, rowHead: J.map((j) => "J" + j.i), colHead: ["a", "b"], marks: Object.fromEntries(J.flatMap((j, r) => (hl(j) ? [[r + ",0", j.a <= j.b ? "hatch" : "white"], [r + ",1", j.a > j.b ? "hatch" : "white"]] : []))) }); };
      const rules = (g) => { I.text(g, 420, 90, "a ≤ b: в начало, по возрастанию a", { anchor: "start", size: 14 }); I.text(g, 420, 116, "a > b: в конец, по убыванию b", { anchor: "start", size: 14 }); };
      F("Два станка. Каждая работа сначала идёт на A, потом на B. В каком порядке их запустить, чтобы всё закончилось как можно раньше?", (g) => { I.title(g, "Расписание на двух станках"); list(g, () => false); },
        "Правило Джонсона: работы, которые на A короче, чем на B, ставим в начало (B быстрее получит работу); работы, у которых B короче, — в конец (B быстро доделает хвост).");
      J.forEach((j) => F(`J${j.i}: a = ${j.a}, b = ${j.b} → ${j.a <= j.b ? "a ≤ b: первая группа (в начало)" : "a > b: вторая группа (в конец)"}.`, (g) => { I.title(g, "Делим на группы"); list(g, (q) => q === j); rules(g); }));
      F(`Первая группа по возрастанию a: ${first.map((j) => `J${j.i}(${j.a})`).join(", ") || "—"}.`, (g) => { I.title(g, "Сортируем первую группу"); list(g, (q) => first.includes(q)); rules(g); });
      F(`Вторая группа по убыванию b: ${second.map((j) => `J${j.i}(${j.b})`).join(", ") || "—"}.`, (g) => { I.title(g, "Сортируем вторую группу"); list(g, (q) => second.includes(q)); rules(g); });
      F(`Порядок: ${ord.map((j) => "J" + j.i).join(" → ")}.`, (g) => { I.title(g, "Порядок по Джонсону"); list(g, () => true); });
      ord.forEach((j, k) => {
        F(`J${j.i} на станке A: сразу после предыдущей работы, ${j.a} ед. времени.`, (g) => { I.title(g, "Диаграмма Ганта"); list(g, (q) => ord.slice(0, k + 1).includes(q)); gantt(g, ord, k, true); });
        F(`J${j.i} на станке B: начинается, когда освободились и B, и сама работа на A (пунктир — простой B).`, (g) => { I.title(g, "Диаграмма Ганта"); list(g, (q) => ord.slice(0, k + 1).includes(q)); gantt(g, ord, k + 1, false); }, k === 0 ? "Время начала на B = max(окончание на A, окончание предыдущей на B). Простои B — потери; правило Джонсона их минимизирует." : undefined);
      });
      const T = span(ord), T0 = span(J);
      F(`Для сравнения — порядок как во входе: ${T0}. По Джонсону — ${T}.`, (g) => { I.title(g, "Входной порядок"); list(g, () => true); gantt(g, J, J.length, false); });
      F(`Минимальное общее время <b>${T}</b>. Другие задачи: Мур–Ходжсон (макс. число работ к дедлайну, куча), прибыль с дедлайнами (DSU слотов), Смит (сортировка по t/w).`, (g) => { I.title(g, "Готово"); list(g, () => true); gantt(g, ord, ord.length, false); });
    },
  });

  def("stern-brocot-tree-and-farey-sequences", {
    kind: "дерево дробей", input: "5/7", hint: "дробь p/q (p, q ≤ 30)",
    run(inp, F) {
      const m = String(inp).match(/(\d+)\s*\/\s*(\d+)/); let p = m ? +m[1] : 5, q = m ? +m[2] : 7; p = Math.max(1, Math.min(30, p)); q = Math.max(1, Math.min(30, q));
      const gcd = (a, b) => (b ? gcd(b, a % b) : a); const gg = gcd(p, q); p /= gg; q /= gg;
      const path = []; { let L = [0, 1], R = [1, 0]; for (let s = 0; s < 14; s++) { const M = [L[0] + R[0], L[1] + R[1]]; const dir = M[0] === p && M[1] === q ? "" : p * M[1] < q * M[0] ? "L" : "R"; path.push({ L, R, M, dir }); if (!dir) break; if (dir === "L") R = M; else L = M; } }
      const depth = Math.min(4, path.length);
      const build = (L, R, d) => { const M = [L[0] + R[0], L[1] + R[1]]; return { f: M, label: M[0] + "/" + M[1], ch: d < depth ? [build(L, M, d + 1), build(M, R, d + 1)] : [] }; };
      const draw = (k) => (g) => {
        I.title(g, `Дерево Штерна–Броко: ищем ${p}/${q}`);
        const t = build([0, 1], [1, 0], 1), onPath = new Set(path.slice(0, k + 1).map((s) => s.M.join("/")));
        V.walk(t, (n) => { const key = n.f.join("/"); if (onPath.has(key)) { n.fill = k >= 0 && key === path[k].M.join("/") ? "black" : "hatch"; } (n.ch || []).forEach((c) => { if (onPath.has(c.f.join("/"))) c.edgeBold = true; }); });
        I.tree(g, t, { x: 40, y: 70, w: 740, h: 290, boxes: true, bw: 44, r: 15, size: 12 });
        if (k >= 0) { const s = path[k]; I.text(g, I.W / 2, 420, `L = ${s.L[0]}/${s.L[1]}   M = (${s.L[0]}+${s.R[0]})/(${s.L[1]}+${s.R[1]}) = ${s.M[0]}/${s.M[1]}   R = ${s.R[0]}/${s.R[1] || "0 (∞)"}`, { size: 15, bold: true }); }
      };
      F("Начинаем с двух «границ» L = 0/1 и R = 1/0 (бесконечность). Между ними вставляем медианту: (a + c)/(b + d).", draw(-1),
        "Медианта двух дробей всегда лежит между ними. Повторяя вставку медиант бесконечно, получаем дерево, где каждая положительная несократимая дробь встречается ровно один раз.");
      path.forEach((s, k) => { const M = s.M; F(!s.dir ? `Медианта ${M[0]}/${M[1]} — нашли! Путь длиной ${k + 1}.` : `Медианта ${M[0]}/${M[1]} ${s.dir === "L" ? ">" : "<"} ${p}/${q} → идём ${s.dir === "L" ? "влево (R := M)" : "вправо (L := M)"}.`, draw(k), k === 0 ? "Это бинарный поиск по дереву: сравниваем искомую дробь с медиантой через перекрёстное умножение p·M₂ ? q·M₁ — без деления и погрешностей." : undefined); });
      const moves = path.map((s) => s.dir).join(""); const runs = (moves.match(/(L+|R+)/g) || []).map((r) => r.length);
      const cf = []; { let a = p, b = q; while (b) { cf.push(Math.floor(a / b)); [a, b] = [b, a % b]; } }
      F(`Путь: ${moves || "(корень)"}. Длины серий одинаковых букв: ${runs.join(", ") || "—"}. Цепная дробь ${p}/${q} = [${cf.join("; ")}].`, (g) => { I.title(g, "Путь в дереве = цепная дробь"); V.lines(g, 80, 110, [`путь:          ${moves || "—"}`, `серии:         ${runs.join(", ") || "—"}`, `${p}/${q} = [${cf.join("; ")}]`, "", "Серии пути совпадают с элементами цепной дроби", "(последний элемент уменьшен на 1)."], { size: 17 }); },
        "Поэтому путь до дроби можно пройти быстро — сериями по алгоритму Евклида, за O(log) шагов, даже если p и q огромны. Так ищут «самую простую дробь в интервале».");
      const farey = (n) => { const r = []; for (let b = 1; b <= n; b++) for (let a = 0; a <= b; a++) if (gcd(a, b) === 1) r.push([a, b]); return r.sort((x, y) => x[0] * y[1] - y[0] * x[1]); };
      const fdraw = (k, hl) => (g) => { I.title(g, "Ряды Фарея: дроби из [0, 1] со знаменателем ≤ n"); const lab = (R) => R.map(([a, b]) => a + "/" + b); if (k > 1) { const Pv = farey(k - 1); I.array(g, lab(Pv), { y: 130, cw: Math.min(56, 680 / Pv.length), label: "F" + (k - 1), idx: false, size: 11 }); } const C = farey(k), marks = {}; C.forEach(([a, b], i) => { if (b === k && k > 1) marks[i] = "hatch"; if (hl && hl.some(([c, d]) => c === a && d === b)) marks[i] = "black"; }); I.array(g, lab(C), { y: 290, cw: Math.min(56, 680 / C.length), label: "F" + k, idx: false, size: 11, marks }); };
      for (let n = 1; n <= 8; n++) F(n === 1 ? "F₁ = 0/1, 1/1. Каждый следующий ряд получается вставкой медиант соседей, если знаменатель ≤ n." : `F${n}: добавились дроби со знаменателем ${n} (штриховка) — каждая ровно между соседями, чья медианта она есть. |F${n}| = ${farey(n).length}.`, fdraw(n), n === 2 ? "Ряд Фарея — это «срез» дерева Штерна–Броко по знаменателю: тот же механизм медиант." : undefined);
      const F8 = farey(8);
      [[3, 4], [9, 10], [15, 16]].forEach(([i, j]) => { const [a, b] = F8[i], [c, d] = F8[j]; F(`Соседи ${a}/${b} и ${c}/${d}: b·c − a·d = ${b}·${c} − ${a}·${d} = ${b * c - a * d}.`, fdraw(8, [F8[i], F8[j]]), i === 3 ? "Главное свойство: у соседей в ряду Фарея (и у L, R в дереве) bc − ad = 1. Отсюда — несократимость медиант и то, что между соседями нет других дробей с малым знаменателем." : undefined); });
      F(`|Fₙ| = 1 + φ(1) + … + φ(n): для n = 8 это 1 + 1+1+2+2+4+2+6+4 = ${F8.length}. Растёт как 3n²/π².`, fdraw(8), "φ — функция Эйлера: дробей a/n с gcd(a, n) = 1 ровно φ(n). Перечисление Fₙ по соседям: следующий за a/b, c/d — это ((⌊(n + b)/d⌋)·c − a) / ((⌊(n + b)/d⌋)·d − b).");
      F("Итог: дерево Штерна–Броко — бинарный поиск по дробям; ряды Фарея — его срез по знаменателю; путь — цепная дробь.", draw(path.length - 1));
    },
  });

  def("15-puzzle-solvability-and-permutation-parity", {
    kind: "чётность перестановки", input: "5 1 2 4 9 6 3 8 13 10 7 11 0 14 15 12", hint: "16 чисел построчно, 0 — пустая клетка",
    run(inp, F) {
      let a = nums(inp, []).map((v) => v | 0); if (a.length !== 16 || new Set(a).size !== 16 || a.some((v) => v < 0 || v > 15)) a = [5, 1, 2, 4, 9, 6, 3, 8, 13, 10, 7, 11, 0, 14, 15, 12];
      const grid = range(4).map((r) => a.slice(r * 4, r * 4 + 4).map((v) => (v ? v : "")));
      const seq = a.filter((v) => v);
      let inv = 0;
      const draw = (marks, extra, gr) => (g) => {
        I.title(g, "Пятнашки: решаемость по чётности");
        I.table(g, gr || grid, { x: 70, y: 80, cw: 66, ch: 66, marks, size: 22 });
        I.array(g, seq, { x: 380, y: 150, cw: 28, ch: 34, size: 12, idx: false, marks: extra || {} });
        I.text(g, 380, 120, "числа по порядку (без пустой):", { anchor: "start", size: 13 });
        I.text(g, 380, 240, "инверсий: " + inv, { anchor: "start", size: 16, bold: true });
      };
      F("Не каждую расстановку пятнашек можно собрать. Проверка — по чётности. Выписываем числа построчно, пропуская пустую клетку.", draw({}),
        "Инверсия — пара чисел, стоящих «не по порядку»: большее левее меньшего. Чётность числа инверсий + положение пустой клетки — инвариант, который ходы не меняют.");
      for (let i = 0; i < seq.length; i++) {
        const c = seq.slice(i + 1).filter((v) => v < seq[i]).length; inv += c;
        const ex = { [i]: "black" }; seq.forEach((v, j) => { if (j > i && v < seq[i]) ex[j] = "hatch"; });
        const r = Math.floor(a.indexOf(seq[i]) / 4), cc = a.indexOf(seq[i]) % 4;
        F(c ? `${seq[i]} больше ${c} чисел правее себя (штриховка) → +${c}. Инверсий: ${inv}.` : `${seq[i]}: правее нет чисел меньше — +0. Инверсий: ${inv}.`, draw({ [r + "," + cc]: "hatch" }, ex), i === 0 ? "Для каждого числа считаем, сколько меньших стоит правее. На практике для n×n это O(n⁴) или O(n² log n) деревом Фенвика." : undefined);
      }
      const z = a.indexOf(0), zr = Math.floor(z / 4), rowFromBottom = 4 - zr, ok = (inv + rowFromBottom) % 2 === 1;
      F(`Пустая клетка — в ряду ${rowFromBottom}, если считать снизу (с 1).`, draw({ [zr + "," + (z % 4)]: "black" }));
      F(`Для поля 4×4: решаемо ⇔ инверсии + ряд пустой (снизу) нечётно. ${inv} + ${rowFromBottom} = ${inv + rowFromBottom} → <b>${ok ? "решаема" : "нерешаема"}</b>.`, draw({ [zr + "," + (z % 4)]: "black" }), "Для собранной позиции: 0 инверсий, пустая в ряду 1 снизу → 0 + 1 = 1, нечётно. Инвариант должен совпадать с ним.");
      const gh = grid.map((r) => r.slice()); const hc = z % 4 === 3 ? z % 4 - 1 : z % 4 + 1; gh[zr][z % 4] = gh[zr][hc]; gh[zr][hc] = "";
      F("Ход по горизонтали: число просто сдвигается в строке. Порядок чисел (без пустой) не меняется — инверсии те же, ряд пустой тот же.", draw({ [zr + "," + (z % 4)]: "hatch", [zr + "," + hc]: "black" }, {}, gh));
      const vr = zr > 0 ? zr - 1 : zr + 1, gv = grid.map((r) => r.slice()); gv[zr][z % 4] = gv[vr][z % 4]; gv[vr][z % 4] = "";
      F("Ход по вертикали: число «перепрыгивает» через 3 других в порядке обхода → инверсии меняются на ±1 или ±3 (нечётно), и ряд пустой меняется на 1. Сумма сохраняет чётность.", draw({ [zr + "," + (z % 4)]: "hatch", [vr + "," + (z % 4)]: "black" }, {}, gv));
      F("Общее правило n×n: нечётная ширина — решаемо ⇔ инверсий чётно; чётная ширина — учитываем ещё ряд пустой. А любая позиция с правильным инвариантом действительно собирается.", draw({}), "Похожая идея — чётность перестановки: перестановка раскладывается в транспозиции, и чётность их числа фиксирована. Цикл длины k — это k − 1 транспозиция.");
    },
  });

  def("matroids-and-matroid-intersection", {
    kind: "жадность на матроиде", input: "0-1:7 0-2:5 1-2:8 1-3:9 2-3:7 2-4:5 3-4:15 3-5:6 4-5:8 4-6:9 5-6:11 5-7:4 6-7:10 0-7:3 1-6:12 2-5:6", hint: "рёбра u-v:вес (графовый матроид, ищем базу макс. веса)",
    run(inp, F) {
      const E = V.edges(inp).filter((e) => e.u < 12 && e.v < 12).map((e) => ({ ...e, w: e.w ?? 1 })).slice(0, 18);
      const n = Math.max(2, ...E.map((e) => Math.max(e.u, e.v) + 1));
      const pos = V.circ(n, 300, 250, 180);
      const order = E.map((e, i) => i).sort((a, b) => E[b].w - E[a].w);
      const par = range(n), find = (x) => (par[x] === x ? x : (par[x] = find(par[x])));
      const st = E.map(() => "");
      const draw = (cur, hlSet) => { const s = st.slice(); return (g) => {
        I.title(g, "Графовый матроид: независимые множества — леса");
        I.graph(g, pos.map((p) => ({ ...p })), E.map((e, i) => ({ ...e, bold: s[i] === "in" || (hlSet && hlSet.includes(i)), dash: s[i] === "out", gray: s[i] === "out", label: e.w })), { r: 18 });
        if (cur >= 0) { const e = E[cur]; I.line(g, pos[e.u].x, pos[e.u].y, pos[e.v].x, pos[e.v].y, { sw: 7, color: "#111" }); }
        I.text(g, 560, 80, "по убыванию веса:", { anchor: "start", size: 13, bold: true });
        order.forEach((i, k) => I.text(g, 560 + (k % 2) * 110, 106 + Math.floor(k / 2) * 22, `${E[i].u}-${E[i].v}:${E[i].w} ${s[i] === "in" ? "✓" : s[i] === "out" ? "✗" : ""}`, { anchor: "start", size: 13, bold: i === cur }));
      }; };
      F("Матроид — множество элементов и правило «какие подмножества независимы». Здесь элементы — рёбра, независимы — наборы без циклов (леса).", draw(-1),
        "Аксиомы: (1) пустое множество независимо; (2) подмножество независимого независимо; (3) обмен: если |A| < |B| и оба независимы, то в B есть элемент, который можно добавить к A без потери независимости.");
      F("Свойство обмена для лесов: если в лесу B рёбер больше, чем в лесу A, то какое-то ребро из B соединяет разные компоненты A — его можно добавить.", draw(-1, order.slice(0, 3)), "Именно из аксиомы обмена следует, что жадный алгоритм оптимален: все максимальные независимые множества (базы) одного размера, и «обменом» любую базу можно улучшить до жадной.");
      F("Жадность: перебираем элементы по убыванию веса и берём, если множество остаётся независимым.", draw(-1));
      let tot = 0, taken = 0;
      for (const i of order) {
        const e = E[i], a = find(e.u), b = find(e.v);
        if (a !== b) { par[a] = b; st[i] = "in"; tot += e.w; taken++; F(`Ребро ${e.u}-${e.v} (${e.w}) соединяет разные компоненты — лес остаётся лесом, берём. Взято ${taken}, вес ${tot}.`, draw(i), taken === 1 ? "Проверка независимости («оракул») для графового матроида — DSU: ребро создаёт цикл, если концы уже в одной компоненте." : undefined); }
        else { st[i] = "out"; F(`Ребро ${e.u}-${e.v} (${e.w}) замкнуло бы цикл — зависимо, пропускаем.`, draw(i)); }
      }
      F(`База максимального веса = ${tot}: ${taken} рёбер = n − 1 для связного графа (это максимальный остов — Краскал).`, draw(-1));
      F("Другие матроиды: линейный (независимые векторы — базис Гаусса), разбиений (не больше kᵢ элементов из группы i), трансверсальный (паросочетания).", draw(-1));
      F("Пересечение двух матроидов (например, лес, где не больше k рёбер каждого цвета): наибольшее общее независимое множество ищется увеличивающими путями в графе замен, O(r²·n) вызовов оракулов.", draw(-1),
        "Граф замен: из y ∈ S в x ∉ S, если S − y + x независимо в M₁; из x в y — если в M₂. Кратчайший путь от «можно добавить в M₁» до «можно добавить в M₂» увеличивает ответ на 1. Пересечение трёх матроидов — уже NP-трудно.");
    },
  });

  def("randomized-techniques", {
    kind: "случайные веса", input: "3 1 4 1 5 9 2 6 1 4 1 3 | 0 3 | 1 4 | 8 11", hint: "массив | отрезок 1 | отрезок 2 | отрезок 3: равны ли как мультимножества отрезку 1",
    run(inp, F) {
      const [s0, s1, s2, s3] = inp.split("|"); const a = nums(s0, [3, 1, 4, 1, 5, 9, 2, 6, 1, 4, 1, 3]).slice(0, 12).map((v) => v | 0), n = a.length;
      const seg = (s, d) => { let [l, r] = nums(s || "", d).map((v) => Math.max(0, Math.min(n - 1, v | 0))); if (l > r) [l, r] = [r, l]; return [l, r]; };
      const [l1, r1] = seg(s1, [0, 3]), Q = [seg(s2, [1, 4]), seg(s3, [8, 11])];
      const rnd = I.rng(2024), vals = [...new Set(a)].sort((x, y) => x - y), Wt = Object.fromEntries(vals.map((v) => [v, 10 + Math.floor(rnd() * 89)]));
      const w = a.map((v) => Wt[v]), P = [0]; w.forEach((x) => P.push(P[P.length - 1] + x));
      F("Задача: равны ли два отрезка массива как мультимножества (одни и те же числа с теми же количествами, порядок неважен)? Сортировать каждый раз — долго.", (g) => { I.title(g, "Сравнение отрезков как мультимножеств"); I.array(g, a, { y: 160, label: "a" }); },
        "Идея: дать каждому значению случайный большой вес и сравнивать суммы весов. Разные мультимножества почти наверняка дадут разные суммы, а сумму отрезка легко считать префиксными суммами.");
      vals.forEach((v, k) => F(`Значению ${v} — случайный вес ${Wt[v]} (на практике 64-битный).`, (g) => { I.title(g, "Случайный вес для каждого значения"); I.array(g, a, { y: 110, label: "a", marks: Object.fromEntries(a.map((x, i) => [i, x === v ? "hatch" : x < v ? "light" : "white"]).filter(([, m]) => m !== "white")) }); I.table(g, [vals, vals.map((u, j) => (j <= k ? Wt[u] : "?"))], { x: 140, y: 260, cw: 52, ch: 36, rowHead: ["значение", "вес"] }); }, k === 0 ? "Веса выбираются один раз, случайно — противник (или тесты) не может подобрать вход, на котором суммы совпадут." : undefined));
      for (let i = 0; i < n; i++) F(`pref[${i + 1}] = pref[${i}] + w[${i}] = ${P[i]} + ${w[i]} = ${P[i + 1]}.`, (g) => { I.title(g, "Префиксные суммы весов"); I.array(g, a, { y: 90, label: "a", marks: { [i]: "hatch" } }); I.array(g, w, { y: 200, label: "w", marks: { [i]: "hatch" } }); I.array(g, P.map((x, j) => (j <= i + 1 ? x : "?")), { y: 330, label: "pref", base: 0, marks: { [i + 1]: "black" } }); }, i === 0 ? "Сумма на отрезке [l, r] = pref[r + 1] − pref[l] — за O(1) на запрос." : undefined);
      const h1 = P[r1 + 1] - P[l1];
      const m1 = {}; for (let i = l1; i <= r1; i++) m1[i] = "hatch";
      Q.forEach(([l2, r2]) => { const h2 = P[r2 + 1] - P[l2], m2 = {}; for (let i = l2; i <= r2; i++) m2[i] = "dots";
        F(`[${l1}, ${r1}]: ${P[r1 + 1]} − ${P[l1]} = ${h1}.  [${l2}, ${r2}]: ${P[r2 + 1]} − ${P[l2]} = ${h2}. ${h1 === h2 ? "Хеши <b>равны</b> — мультимножества совпадают (ошибка ~1/2⁶⁴)." : "Хеши разные — мультимножества <b>точно</b> различны."}`, (g) => { I.title(g, "Сравнение отрезков"); I.array(g, a, { y: 110, label: "a", marks: m1, ranges: [[l1, r1, "Σ = " + h1, 0]] }); I.array(g, a, { y: 270, label: "a", marks: m2, ranges: [[l2, r2, "Σ = " + h2, 0]] }); });
        const A1 = a.slice(l1, r1 + 1).sort((x, y) => x - y), A2 = a.slice(l2, r2 + 1).sort((x, y) => x - y);
        F(`Проверка сортировкой: {${A1.join(", ")}} и {${A2.join(", ")}} — ${JSON.stringify(A1) === JSON.stringify(A2) ? "совпадают ✓" : "различаются ✓"}.`, (g) => { I.title(g, "Проверка сортировкой"); I.array(g, A1, { y: 140, label: "1" }); I.array(g, A2, { y: 280, label: "2" }); }, "Ошибка возможна только в одну сторону: если хеши разные — ответ «различны» точный. Равенство хешей — «совпадают с высокой вероятностью».");
      });
      F("Парадокс дней рождения: среди k случайных значений из M коллизия появляется уже при k ≈ √M — поэтому хеши берут 64-битными.", (g) => {
        I.title(g, "Вероятность коллизии 1 − exp(−k²/2M), M = 365");
        const A = I.axes(g, { xr: [0, 80], yr: [0, 1], x: 100, y: 60, w: 600, h: 340, stepY: 0.25, xl: "k", yl: "P" });
        I.fn(g, A, (k) => 1 - Math.exp((-k * k) / 730), { sw: 3 });
        I.seg(g, A, 23, 0, 23, 0.5, { dash: true }); I.pt(g, A, 23, 1 - Math.exp(-529 / 730), { r: 7, fill: "hatch", label: "k = 23 → ~50%" });
      }, "Другие приёмы: Шварц–Зиппель (проверка тождества многочленов в случайной точке), Фрейвалдс (A·B = C? — умножаем на случайный вектор за O(n²)), случайное перемешивание против анти-тестов, mt19937 с seed от времени.");
    },
  });
})();

// Chapter 1: basic techniques
(function () {
  const I = Ink, { def, nums, range } = V;

  def("prefix-sums-1d-and-2d", {
    kind: "массив + таблица", input: "3 1 4 1 5 9 2 6 | 2 6", hint: "массив | запрос суммы l r",
    run(inp, F) {
      const [a0, q0] = inp.split("|"); const a = nums(a0).slice(0, 12), n = a.length; let [l, r] = nums(q0, [2, 6]); l = Math.max(0, l); r = Math.min(n - 1, Math.max(l, r));
      const p = [0]; a.forEach((x) => p.push(p[p.length - 1] + x));
      const draw = (k, marks, pm, note) => (g) => {
        I.title(g, "p[i] = a[0] + … + a[i−1], p[0] = 0");
        I.array(g, a, { y: 90, marks, label: "a", x: 120, cw: 50 });
        I.array(g, p.map((v, i) => (i <= k ? v : null)), { y: 200, marks: pm, label: "p", x: 95, cw: 50 });
        note && I.caption(g, note, I.W / 2, 330);
      };
      for (let k = 0; k <= n; k += Math.max(1, Math.floor(n / 4))) F(`p[${k}] = p[${k - 1 < 0 ? 0 : k - 1}] + a[${k - 1 < 0 ? "—" : k - 1}] = ${p[k]}. Считаем один раз за O(n).`, draw(k, k > 0 ? { [k - 1]: "hatch" } : {}, { [k]: "black" }));
      const ms = {}; for (let i = l; i <= r; i++) ms[i] = "hatch";
      F(`Сумма на [${l}, ${r}] = p[${r + 1}] − p[${l}] = ${p[r + 1]} − ${p[l]} = <b>${p[r + 1] - p[l]}</b> за O(1).`, draw(n, ms, { [r + 1]: "black", [l]: "cross" }));
      const M = [[1, 2, 0, 3], [4, 1, 2, 1], [0, 3, 1, 2], [2, 1, 4, 0]], P = range(5).map(() => Array(5).fill(0));
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) P[i + 1][j + 1] = M[i][j] + P[i][j + 1] + P[i + 1][j] - P[i][j];
      const d2 = (marks, pm, note) => (g) => { I.title(g, "2D: P[i][j] = сумма прямоугольника [0, i) × [0, j)"); I.table(g, M, { x: 80, y: 90, cw: 50, ch: 50, marks, rowHead: range(4), colHead: range(4) }); I.table(g, P, { x: 420, y: 90, cw: 50, ch: 50, marks: pm, rowHead: range(5), colHead: range(5) }); note && I.caption(g, note, I.W / 2, 400); };
      F("2D: P[i+1][j+1] = a[i][j] + P[i][j+1] + P[i+1][j] − P[i][j] (общий угол вычли дважды — возвращаем).", d2({ "2,2": "black" }, { "3,3": "black", "2,3": "hatch", "3,2": "hatch", "2,2": "cross" }));
      const sm = {}; for (let i = 1; i <= 2; i++) for (let j = 1; j <= 3; j++) sm[i + "," + j] = "hatch";
      F(`Прямоугольник строк 1..2, столбцов 1..3 = P[3][4] − P[1][4] − P[3][1] + P[1][1] = ${P[3][4]} − ${P[1][4]} − ${P[3][1]} + ${P[1][1]} = <b>${P[3][4] - P[1][4] - P[3][1] + P[1][1]}</b>.`, d2(sm, { "3,4": "black", "1,4": "cross", "3,1": "cross", "1,1": "hatch" }));
    },
  });

  def("difference-arrays", {
    kind: "массив", input: "10 | 1 5 +3, 3 8 +2, 0 2 +1", hint: "длина n | операции l r +x",
    run(inp, F) {
      const [n0, o0] = inp.split("|"); const n = Math.min(14, Math.max(2, nums(n0, [10])[0]));
      const ops = o0.split(",").map((s) => nums(s.replace("+", " "))).filter((o) => o.length === 3);
      const d = Array(n + 1).fill(0);
      const draw = (marks, res, note) => { const dd = d.slice(); return (g) => { I.title(g, "Разностный массив: d[l] += x, d[r+1] −= x"); I.array(g, dd, { y: 100, marks, label: "d" }); if (res) I.array(g, res, { y: 240, label: "a", marks: {} }); note && I.caption(g, note, I.W / 2, 380); }; };
      F("Все прибавления на отрезках накапливаем в d за O(1) каждое.", draw({}, null));
      for (const [l, r, x] of ops) { const L = Math.max(0, l), R = Math.min(n - 1, r); d[L] += x; d[R + 1] -= x; F(`add(${L}, ${R}, +${x}): d[${L}] += ${x}, d[${R + 1}] −= ${x}.`, draw({ [L]: "black", [R + 1]: "hatch" }, null)); }
      const a = []; let s = 0; for (let i = 0; i < n; i++) { s += d[i]; a.push(s); }
      F("Префиксные суммы d восстанавливают итоговый массив за O(n): a[i] = d[0] + … + d[i].", draw({}, a));
    },
  });

  def("maximum-minimum-sum-subarray", {
    kind: "столбики", input: "-2 1 -3 4 -1 2 1 -5 4 3 -2", hint: "массив",
    run(inp, F) {
      const a = nums(inp).slice(0, 14); let cur = 0, best = -Infinity, st = 0, bl = 0, br = -1;
      const draw = (i, note) => { const c = cur, b = best, s = st, L = bl, R = br; return (g) => {
        I.title(g, "Кадане: cur — лучшая сумма, заканчивающаяся в i; best — лучшая вообще");
        const m = {}; for (let k = L; k <= R; k++) m[k] = "hatch"; for (let k = s; k <= i; k++) m[k] = m[k] ? "cross" : "dots"; if (i >= 0) m[i] = "black";
        I.bars(g, a, { y: 60, h: 300, marks: m });
        I.text(g, 60, 420, `cur = ${c}    best = ${b === -Infinity ? "−∞" : b}`, { anchor: "start", size: 16, bold: true });
        I.legend(g, [["dots", "текущий отрезок"], ["hatch", "лучший отрезок"], ["cross", "оба"]], 380, 420);
        note && I.caption(g, note, I.W / 2, 470);
      }; };
      a.forEach((x, i) => {
        const restart = cur < 0; if (restart) { cur = 0; st = i; } cur += x;
        if (cur > best) { best = cur; bl = st; br = i; }
        F(`a[${i}] = ${x}: ${restart ? "сумма до этого была отрицательной — <b>начинаем заново</b>. " : ""}cur = ${cur}${best === cur && bl === st && br === i ? ", новый рекорд best = " + best : ""}.`, draw(i));
      });
      F(`Максимальная сумма подотрезка = <b>${best}</b> на [${bl}, ${br}]. O(n). Для минимума — то же с противоположным знаком.`, draw(-1));
    },
  });

  def("two-pointers", {
    kind: "окно", input: "2 1 3 2 4 1 1 2 5 1 | 7", hint: "массив неотрицательных чисел | S: самый длинный отрезок с суммой ≤ S",
    run(inp, F) {
      const [a0, s0] = inp.split("|"); const a = nums(a0).slice(0, 14).map((x) => Math.max(0, x)), S = nums(s0, [7])[0];
      let l = 0, sum = 0, best = 0, bl = 0;
      const draw = (r, note) => { const L = l, s = sum, b = best, B = bl; return (g) => {
        I.title(g, `Окно [l, r] с суммой ≤ ${S}: r идёт вперёд, l догоняет`);
        const m = {}; for (let k = L; k <= r; k++) m[k] = "hatch"; const A = I.array(g, a, { y: 140, marks: m, ptr: r >= 0 ? (L === r ? { [r]: "l = r" } : { [L]: "l", [r]: "r" }) : {}, ranges: b ? [[B, B + b - 1, "лучшее: " + b, 2]] : [] });
        I.text(g, I.W / 2, 330, `сумма окна = ${s}`, { size: 16, bold: true });
        note && I.caption(g, note, I.W / 2, 420);
      }; };
      a.forEach((x, r) => {
        sum += x; let moved = 0;
        while (sum > S) { sum -= a[l++]; moved++; }
        if (r - l + 1 > best) { best = r - l + 1; bl = l; }
        F(`r = ${r}: добавили ${x}. ${moved ? `Сумма превысила ${S} — сдвигаем l на ${moved}.` : "Сумма в норме."} Длина окна ${r - l + 1}.`, draw(r));
      });
      F(`Ответ: <b>${best}</b>. Каждый указатель проходит массив один раз — O(n). Требование: при сдвиге l условие должно только улучшаться (здесь — числа ≥ 0).`, draw(a.length - 1));
    },
  });

  def("sliding-window-minimum", {
    kind: "дек", input: "4 2 12 3 8 1 7 9 5 6 | 3", hint: "массив | ширина окна k",
    run(inp, F) {
      const [a0, k0] = inp.split("|"); const a = nums(a0).slice(0, 14), k = Math.max(1, nums(k0, [3])[0]);
      const dq = [], mins = [];
      const draw = (i, note) => { const q = dq.slice(), ms = mins.slice(); return (g) => {
        I.title(g, `Минимум в каждом окне длины ${k}; в деке индексы с возрастающими значениями`);
        const m = {}; for (let t = Math.max(0, i - k + 1); t <= i; t++) m[t] = "dots"; q.forEach((t) => (m[t] = "hatch")); if (q.length) m[q[0]] = "black";
        I.array(g, a, { y: 90, marks: m });
        I.text(g, 70, 230, "дек:", { anchor: "start", size: 15, serif: true, italic: true });
        q.forEach((t, j) => I.box(g, 130 + j * 70, 210, 64, 40, `${a[t]} (i${t})`, { fill: j === 0 ? "black" : "white", size: 12 }));
        I.array(g, ms, { y: 330, x: 70 + (k - 1) * Math.min(56, (I.W - 80) / a.length), cw: Math.min(56, (I.W - 80) / a.length), label: "min", idx: false });
        note && I.caption(g, note, I.W / 2, 440);
      }; };
      a.forEach((x, i) => {
        let popped = 0; while (dq.length && a[dq[dq.length - 1]] >= x) { dq.pop(); popped++; } dq.push(i);
        let out = false; if (dq[0] <= i - k) { dq.shift(); out = true; }
        if (i >= k - 1) mins.push(a[dq[0]]);
        F(`i = ${i}, a = ${x}: ${popped ? `выкидываем с конца ${popped} элемент(а) ≥ ${x} — они больше никогда не станут минимумом; ` : ""}кладём в конец.${out ? " Голова вышла из окна — убираем её." : ""}${i >= k - 1 ? ` Минимум окна = голова дека = <b>${a[dq[0]]}</b>.` : ""}`, draw(i));
      });
      F("Каждый индекс входит и выходит из дека один раз — O(n) на все окна.", draw(a.length - 1));
    },
  });

  def("minimum-stack-minimum-queue", {
    kind: "два стека", input: "push 5, push 3, push 7, pop, push 2, push 8, pop, pop, push 1, pop", hint: "операции очереди: push x / pop",
    run(inp, F) {
      const ops = inp.split(",").map((s) => s.trim().split(/\s+/)).filter((o) => o[0]);
      const s1 = [], s2 = []; // [val, min]
      const mn = (s) => (s.length ? s[s.length - 1][1] : Infinity);
      const draw = (note, hl) => { const A = s1.map((x) => `${x[0]} | min ${x[1]}`), B = s2.map((x) => `${x[0]} | min ${x[1]}`); return (g) => {
        I.title(g, "Очередь из двух стеков: push — в правый (вход), pop — из левого (выход)");
        I.stack(g, B, { x: 200, y: 420, w: 150, h: 34, label: "стек выхода", marks: hl === "out" ? { [B.length - 1]: "black" } : {} });
        I.stack(g, A, { x: 470, y: 420, w: 150, h: 34, label: "стек входа", marks: hl === "in" ? { [A.length - 1]: "black" } : {} });
        const m = Math.min(mn(s1), mn(s2)); I.tag(g, I.W / 2 + 0, 60, "min очереди = " + (m === Infinity ? "—" : m), { size: 15 });
        note && I.caption(g, note, I.W / 2, 476);
      }; };
      F("Каждый элемент стека хранит пару (значение, минимум стека до него включительно).", draw());
      for (const [op, v] of ops) {
        if (op === "push") { const x = +v; s1.push([x, Math.min(x, mn(s1))]); F(`push ${x}: кладём во входной стек, его минимум = min(${x}, предыдущий).`, draw(null, "in")); }
        else if (op === "pop") {
          if (!s2.length) { while (s1.length) { const x = s1.pop()[0]; s2.push([x, Math.min(x, mn(s2))]); } F("Выходной стек пуст — переливаем в него весь входной (порядок переворачивается, минимумы пересчитываются).", draw(null, "out")); }
          if (s2.length) { const x = s2.pop()[0]; F(`pop: снимаем ${x} из выходного стека.`, draw()); }
        }
      }
      F("Минимум очереди = min(минимумы двух стеков). Каждый элемент переливается один раз — O(1) амортизированно.", draw());
    },
  });

  def("nearest-smaller-element", {
    kind: "стек", input: "6 3 8 5 9 2 7 4 10 1", hint: "массив: ближайший меньший слева",
    run(inp, F) {
      const a = nums(inp).slice(0, 13), st = [], L = Array(a.length).fill(null);
      const draw = (i, note) => { const s = st.slice(), l = L.slice(); return (g) => {
        I.title(g, "Ближайший слева элемент, меньший a[i]");
        const B = I.bars(g, a, { y: 60, h: 250, marks: Object.fromEntries(s.map((t) => [t, "hatch"]).concat(i >= 0 ? [[i, "black"]] : [])) });
        l.forEach((p, k) => { if (p !== null && p >= 0) { const y1 = B.base - a[k] * B.scale - 22, y2 = B.base - a[p] * B.scale - 22; I.path(g, `M${B.x(k)},${y1} Q${(B.x(k) + B.x(p)) / 2},${Math.min(y1, y2) - 30} ${B.x(p)},${y2}`, { arrow: true, sw: 1.4 }); } });
        I.text(g, 60, 400, "стек: " + (s.map((t) => `${a[t]}(i${t})`).join("  ") || "пусто"), { anchor: "start", size: 15, bold: true });
        I.text(g, 60, 430, "ответ: " + l.map((p) => (p === null ? "·" : p < 0 ? "−" : p)).join(" "), { anchor: "start", size: 14 });
        note && I.caption(g, note, I.W / 2, 475);
      }; };
      a.forEach((x, i) => {
        let k = 0; while (st.length && a[st[st.length - 1]] >= x) { st.pop(); k++; }
        L[i] = st.length ? st[st.length - 1] : -1; st.push(i);
        F(`a[${i}] = ${x}: снимаем со стека ${k} элемент(ов) ≥ ${x}. ${L[i] >= 0 ? `Вершина стека a[${L[i]}] = ${a[L[i]]} — <b>ближайший меньший</b>.` : "Стек пуст — меньшего слева нет."}`, draw(i));
      });
      F("Стек всегда возрастает; каждый индекс кладётся и снимается один раз — O(n).", draw(-1));
    },
  });

  def("binary-search", {
    kind: "массив + предикат", input: "1 3 4 4 7 9 11 15 18 21 25 30 | 11", hint: "отсортированный массив | x: найти lower_bound",
    run(inp, F) {
      const [a0, x0] = inp.split("|"); const a = nums(a0).slice(0, 14).sort((p, q) => p - q), x = nums(x0, [11])[0];
      let lo = -1, hi = a.length;
      const draw = (mid, note) => { const L = lo, H = hi; return (g) => {
        I.title(g, "Инвариант: a[lo] < x (плохо), a[hi] ≥ x (хорошо); lo = −1 и hi = n — «стражи»");
        const m = {}; for (let i = 0; i < a.length; i++) m[i] = i <= L ? "dots" : i >= H ? "hatch" : undefined; if (mid >= 0) m[mid] = "black";
        const ptr = {}; if (L >= 0) ptr[L] = "lo"; if (H < a.length) ptr[H] = H === mid ? "" : "hi"; if (mid >= 0) ptr[mid] = "mid";
        const A = I.array(g, a, { y: 140, marks: m, ptr });
        I.array(g, a.map((v) => (v >= x ? "T" : "F")), { y: 290, idx: false, label: "a ≥ x?", marks: Object.fromEntries(a.map((v, i) => [i, v >= x ? "gray" : "white"])) });
        note && I.caption(g, note, I.W / 2, 420);
      }; };
      F(`Ищем первый элемент ≥ ${x}. Предикат «a[i] ≥ x» монотонен: F…F T…T.`, draw(-1));
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1, ok = a[mid] >= x;
        F(`mid = ${mid}, a[mid] = ${a[mid]} ${ok ? "≥" : "<"} ${x} → ${ok ? "hi = mid" : "lo = mid"}.`, draw(mid));
        if (ok) hi = mid; else lo = mid;
      }
      F(`hi − lo = 1: ответ <b>hi = ${hi}</b>${hi < a.length ? ` (a[${hi}] = ${a[hi]})` : " (все меньше x)"}. ⌈log₂(n+1)⌉ шагов. Так же ищут ответ: ok(x) вместо «a[i] ≥ x».`, draw(-1));
    },
  });

  def("sorting-with-custom-comparators-and-coordinate-c", {
    kind: "сжатие", input: "1000000 -5 42 42 7 1000000 0 -5", hint: "значения",
    run(inp, F) {
      const a = nums(inp).slice(0, 10), u = [...new Set(a)].sort((p, q) => p - q);
      const draw = (k, note) => (g) => {
        I.title(g, "Сжатие координат: значение → его номер среди различных");
        const A = I.array(g, a, { y: 80, label: "a", size: 12 });
        const U = I.array(g, u, { y: 240, label: "uniq", size: 12, cw: 70, x: (I.W - u.length * 70) / 2 });
        if (k >= 0) a.slice(0, k + 1).forEach((v, i) => I.line(g, A.x(i), 124, U.x(u.indexOf(v)), 226, { arrow: true, sw: 1.2, color: i === k ? "#111" : "#999" }));
        if (k >= a.length - 1) I.array(g, a.map((v) => u.indexOf(v)), { y: 380, label: "id", marks: {} });
        note && I.caption(g, note, I.W / 2, 470);
      };
      F("Сортируем и убираем повторы: <code>sort + unique + erase</code>.", draw(-1));
      for (let k = 0; k < a.length; k += 2) F(`id(${a[k]}) = lower_bound(uniq, ${a[k]}) = ${u.indexOf(a[k])}.`, draw(k));
      F(`Готово: значения до ±10⁹ превратились в номера 0..${u.length - 1}, порядок сохранён — можно индексировать массивы и деревья. O(n log n).`, draw(a.length - 1));
    },
  });

  def("greedy-with-sorting", {
    kind: "отрезки", input: "1 4, 2 6, 5 7, 3 9, 8 10, 6 8, 11 13", hint: "отрезки l r: наименьшее число точек, протыкающих все отрезки",
    run(inp, F) {
      const segs = inp.split(",").map((s) => nums(s)).filter((p) => p.length === 2).slice(0, 9).sort((p, q) => p[1] - q[1]);
      const mx = Math.max(...segs.map((s) => s[1])) + 1; const pts = [];
      const draw = (k, note) => { const P = pts.slice(); return (g) => {
        const A = I.axes(g, { xr: [0, mx], yr: [0, segs.length + 1], x: 60, y: 40, w: 700, h: 380, step: 1, grid: true, ticks: true });
        segs.forEach(([l, r], i) => { const hit = P.some((p) => p >= l && p <= r); I.poly(g, A, [[l, i + 0.7], [r, i + 0.7], [r, i + 1.2], [l, i + 1.2]], { fill: i === k ? "black" : hit ? "hatch" : "white", sw: 1.4 }); });
        P.forEach((p) => { I.seg(g, A, p, 0, p, segs.length + 1, { dash: true, sw: 2 }); I.pt(g, A, p, 0, { r: 6, label: "x=" + p }); });
        note && I.caption(g, note, I.W / 2, 476);
      }; };
      F("Сортируем отрезки по правому концу (сверху вниз — по возрастанию r).", draw(-1));
      segs.forEach(([l, r], i) => {
        if (pts.length && pts[pts.length - 1] >= l) F(`[${l}, ${r}] уже проткнут точкой ${pts[pts.length - 1]}.`, draw(i));
        else { pts.push(r); F(`[${l}, ${r}] не проткнут — ставим точку в его <b>правый конец</b> ${r}: она проткнёт как можно больше следующих.`, draw(i)); }
      });
      F(`Ответ: <b>${pts.length}</b> точек. Аргумент обмена: любую точку оптимума можно сдвинуть вправо до ближайшего правого конца. O(n log n).`, draw(-1));
    },
  });

  def("length-of-the-union-of-segments", {
    kind: "сканирующая прямая", input: "1 4, 3 6, 8 10, 9 13, 2 5, 15 16", hint: "отрезки l r",
    run(inp, F) {
      const segs = inp.split(",").map((s) => nums(s)).filter((p) => p.length === 2).slice(0, 9);
      const ev = segs.flatMap(([l, r]) => [[l, 1], [r, -1]]).sort((p, q) => p[0] - q[0] || q[1] - p[1]);
      const mx = Math.max(...segs.map((s) => s[1])) + 1; let cnt = 0, total = 0, prev = ev[0][0]; const covered = [];
      const draw = (x, note) => { const C = covered.slice(), c = cnt, t = total; return (g) => {
        const A = I.axes(g, { xr: [0, mx], yr: [-1, segs.length + 1], x: 60, y: 40, w: 700, h: 360, step: 1 });
        segs.forEach(([l, r], i) => I.poly(g, A, [[l, i + 0.7], [r, i + 0.7], [r, i + 1.2], [l, i + 1.2]], { fill: "white", sw: 1.4 }));
        C.forEach(([a, b]) => I.poly(g, A, [[a, -0.6], [b, -0.6], [b, 0.2], [a, 0.2]], { fill: "black", sw: 1 }));
        if (x !== null) I.seg(g, A, x, -1, x, segs.length + 1, { sw: 3 });
        I.text(g, 60, 440, `открыто отрезков: ${c}     длина объединения: ${t}`, { anchor: "start", size: 15, bold: true });
        note && I.caption(g, note, I.W / 2, 476);
      }; };
      F("События: начало отрезка (+1) и конец (−1), отсортированные по x. Внизу будем закрашивать покрытые места.", draw(null));
      for (const [x, d] of ev) {
        if (cnt > 0 && x > prev) { total += x - prev; covered.push([prev, x]); }
        cnt += d; prev = x;
        F(`x = ${x}: ${d > 0 ? "начало" : "конец"} отрезка. ${cnt > 0 ? "Счётчик > 0 — следующий промежуток покрыт." : "Счётчик 0 — дальше пусто."}`, draw(x));
      }
      F(`Длина объединения = <b>${total}</b>. O(n log n) из-за сортировки.`, draw(null));
    },
  });

  def("priority-queue-tricks", {
    kind: "куча", input: "5 1 9 3 7 2 8 6 4 | 3", hint: "поток чисел | k: держим k наибольших в min-куче",
    run(inp, F) {
      const [a0, k0] = inp.split("|"); const a = nums(a0).slice(0, 12), k = Math.max(1, Math.min(6, nums(k0, [3])[0]));
      const h = [];
      const up = (i) => { while (i && h[(i - 1) >> 1] > h[i]) { [h[i], h[(i - 1) >> 1]] = [h[(i - 1) >> 1], h[i]]; i = (i - 1) >> 1; } };
      const down = (i) => { for (;;) { let m = i; const l = 2 * i + 1, r = l + 1; if (l < h.length && h[l] < h[m]) m = l; if (r < h.length && h[r] < h[m]) m = r; if (m === i) return; [h[i], h[m]] = [h[m], h[i]]; i = m; } };
      const draw = (x, note) => { const H = h.slice(); return (g) => {
        I.title(g, `Min-куча из ${k} элементов: на вершине — наименьший из k наибольших`);
        const mk = (i) => (i < H.length ? { label: H[i], fill: i === 0 ? "black" : undefined, ch: [mk(2 * i + 1), mk(2 * i + 2)].filter(Boolean) } : null);
        if (H.length) I.tree(g, mk(0), { x: 200, y: 80, w: 420, h: 180, r: 20 });
        I.array(g, a, { y: 360, marks: x >= 0 ? { [x]: "black" } : {}, label: "поток", cw: 44 });
        note && I.caption(g, note, I.W / 2, 476);
      }; };
      F("priority_queue по умолчанию — max-куча; для min-кучи нужен greater&lt;T&gt;. Задача: k наибольших в потоке.", draw(-1));
      a.forEach((x, i) => {
        if (h.length < k) { h.push(x); up(h.length - 1); F(`${x}: куча неполная — добавляем.`, draw(i)); }
        else if (x > h[0]) { const old = h[0]; h[0] = x; down(0); F(`${x} > минимума ${old} — выкидываем ${old}, кладём ${x}.`, draw(i)); }
        else F(`${x} ≤ минимума кучи ${h[0]} — не входит в k наибольших.`, draw(i));
      });
      F(`Итог: k наибольших = {${h.slice().sort((p, q) => q - p).join(", ")}}, O(n log k). Ленивое удаление: вторая куча «удалённых», снимаем вершины, пока они совпадают.`, draw(-1));
    },
  });

  def("k-th-order-statistic-in-o-average", {
    kind: "разбиение", input: "7 2 9 4 1 8 3 6 5 | 4", hint: "массив | k (с 0): k-й по величине",
    run(inp, F) {
      const [a0, k0] = inp.split("|"); const a = nums(a0).slice(0, 13), k = Math.max(0, Math.min(a.length - 1, nums(k0, [4])[0]));
      let l = 0, r = a.length - 1; const rnd = I.rng(3);
      const draw = (piv, note) => { const A = a.slice(), L = l, R = r; return (g) => {
        I.title(g, `Ищем элемент, который стоял бы на позиции k = ${k} после сортировки`);
        const m = {}; for (let i = 0; i < A.length; i++) m[i] = i < L || i > R ? "light" : undefined; if (piv >= 0) m[piv] = "black";
        I.bars(g, A, { y: 60, h: 260, marks: m });
        I.text(g, I.W / 2, 400, `рабочий отрезок [${L}, ${R}]`, { size: 15, bold: true });
        note && I.caption(g, note, I.W / 2, 460);
      }; };
      F("Как quicksort, но рекурсия только в ту часть, где лежит k. В среднем O(n).", draw(-1));
      while (l < r) {
        const p = a[l + Math.floor(rnd() * (r - l + 1))];
        const lt = a.slice(l, r + 1).filter((x) => x < p), eq = a.slice(l, r + 1).filter((x) => x === p), gt = a.slice(l, r + 1).filter((x) => x > p);
        const seg = [...lt, ...eq, ...gt]; seg.forEach((x, i) => (a[l + i] = x));
        const e1 = l + lt.length, e2 = e1 + eq.length - 1;
        F(`Опорный ${p} (случайный): меньшие — влево, большие — вправо. Опорный занял позиции ${e1}..${e2}.`, draw(e1));
        if (k < e1) r = e1 - 1; else if (k > e2) l = e2 + 1; else { l = r = k; break; }
        F(`k = ${k} ${k < e1 ? "левее" : "правее"} — продолжаем только в [${l}, ${r}].`, draw(-1));
      }
      F(`k-й элемент = <b>${a[k]}</b>. std::nth_element делает то же. В среднем n + n/2 + … = O(n).`, draw(k));
    },
  });

  def("mex", {
    kind: "присутствие", input: "0 1 3 5 2 7 3 9", hint: "массив",
    run(inp, F) {
      const a = nums(inp).slice(0, 12), n = a.length, seen = Array(n + 1).fill(false);
      const draw = (i, note) => { const s = seen.slice(); return (g) => {
        I.title(g, "MEX — наименьшее неотрицательное число, которого нет в массиве (всегда ≤ n)");
        I.array(g, a, { y: 90, marks: i >= 0 ? { [i]: "black" } : {}, label: "a" });
        I.array(g, s.map((v) => (v ? "✓" : "")), { y: 240, label: "есть?", marks: Object.fromEntries(s.map((v, k) => [k, v ? "hatch" : "white"])) });
        note && I.caption(g, note, I.W / 2, 400);
      }; };
      a.forEach((x, i) => { if (x >= 0 && x <= n) seen[x] = true; F(`a[${i}] = ${x}: ${x <= n ? "отмечаем." : `больше n = ${n} — на MEX не влияет, игнорируем.`}`, draw(i)); });
      const mex = seen.indexOf(false);
      F(`Первое неотмеченное: <b>MEX = ${mex}</b>. O(n). С изменениями — set пропущенных чисел или дерево отрезков по счётчикам.`, draw(-1));
    },
  });

  def("meet-in-the-middle", {
    kind: "две половины", input: "3 34 4 12 5 2 | 30", hint: "числа (до 8) | лучшая сумма подмножества ≤ T",
    run(inp, F) {
      const [a0, t0] = inp.split("|"); const a = nums(a0).slice(0, 8), T = nums(t0, [30])[0], h = a.length >> 1;
      const subs = (b) => { const r = [0]; for (const x of b) { const m = r.length; for (let i = 0; i < m; i++) r.push(r[i] + x); } return r.sort((p, q) => p - q); };
      const A = subs(a.slice(0, h)), B = subs(a.slice(h));
      const draw = (i, j, note, best) => (g) => {
        I.title(g, `Делим на две половины по ${h} и ${a.length - h}: 2^${h} + 2^${a.length - h} сумм вместо 2^${a.length}`);
        I.array(g, a, { y: 70, label: "числа", marks: Object.fromEntries(range(h).map((k) => [k, "dots"])) });
        I.array(g, A, { y: 200, label: "левые", cw: 44, marks: i >= 0 ? { [i]: "black" } : {} });
        I.array(g, B, { y: 310, label: "правые", cw: 44, marks: j >= 0 ? { [j]: "hatch" } : {} });
        if (best !== undefined) I.text(g, I.W / 2, 400, "лучшее ≤ " + T + ": " + best, { size: 16, bold: true });
        note && I.caption(g, note, I.W / 2, 460);
      };
      F("Все суммы подмножеств каждой половины, отсортированные.", draw(-1, -1));
      let j = B.length - 1, best = -1;
      for (let i = 0; i < A.length; i++) {
        while (j >= 0 && A[i] + B[j] > T) j--;
        if (j < 0) break;
        if (A[i] + B[j] > best) best = A[i] + B[j];
        if (i < 6 || i === A.length - 1) F(`Левая сумма ${A[i]}: правый указатель идёт назад до последнего B[j] с ${A[i]} + B[j] ≤ ${T} → ${A[i]} + ${B[j]} = ${A[i] + B[j]}.`, draw(i, j, null, best));
      }
      F(`Ответ: <b>${best}</b>. Время O(2^(n/2) · n) вместо O(2ⁿ).`, draw(-1, -1, null, best));
    },
  });

  def("bit-manipulation-and-submasks", {
    kind: "биты", input: "1011010", hint: "маска (двоичная, до 8 бит)",
    run(inp, F) {
      const s = (inp.trim().match(/[01]+/) || ["1011010"])[0].slice(-8), m = parseInt(s, 2), w = s.length;
      const bits = (x) => x.toString(2).padStart(w, "0").split("");
      const draw = (sub, list, note) => (g) => {
        I.title(g, "Перебор всех подмасок: s = (s − 1) & mask");
        I.array(g, bits(m), { y: 80, label: "mask", idx: false, marks: Object.fromEntries(bits(m).map((b, i) => [i, b === "1" ? "gray" : "white"])) });
        if (sub >= 0) I.array(g, bits(sub), { y: 160, label: "s", idx: false, marks: Object.fromEntries(bits(sub).map((b, i) => [i, b === "1" ? "black" : "white"])) });
        I.text(g, 70, 250, "уже перебрали:", { anchor: "start", size: 13, italic: true, serif: true });
        list.forEach((x, k) => I.text(g, 70 + (k % 6) * 115, 280 + Math.floor(k / 6) * 24, x.toString(2).padStart(w, "0"), { anchor: "start", size: 14 }));
        note && I.caption(g, note, I.W / 2, 476);
      };
      const list = [];
      for (let sub = m; ; sub = (sub - 1) & m) {
        list.push(sub);
        if (list.length <= 6 || sub === 0) F(`s = ${sub.toString(2).padStart(w, "0")} (${sub}). Вычитание 1 снимает младший единичный бит и зажигает все младше; & mask оставляет только биты маски.`, draw(sub, list.slice()));
        if (sub === 0) break;
      }
      F(`Всего 2^popcount = ${list.length} подмасок, в порядке убывания. По всем маскам n бит суммарно O(3ⁿ). Полезное: x & −x — младший бит, __builtin_popcount, __lg.`, draw(-1, list));
    },
  });

  def("gray-code", {
    kind: "код Грея", input: "3", hint: "число бит n (до 4)",
    run(inp, F) {
      const n = Math.max(1, Math.min(4, nums(inp, [3])[0])), N = 1 << n, codes = range(N).map((i) => i ^ (i >> 1));
      const pos = n === 3 ? range(8).map((m) => [20 + (m & 1) * 40 + (m >> 2 & 1) * 22, 80 - (m >> 1 & 1) * 50 - (m >> 2 & 1) * 22]) : null;
      const draw = (k, note) => (g) => {
        I.title(g, "g(i) = i XOR (i >> 1): соседние коды отличаются ровно одним битом");
        const rows = codes.slice(0, k + 1).map((c, i) => [i, c.toString(2).padStart(n, "0")]);
        I.table(g, rows, { x: 60, y: 60, cw: 70, ch: Math.min(26, 380 / N), colHead: ["i", "g(i)"], marks: k >= 0 ? { [k + ",1"]: "black" } : {} });
        if (pos) {
          const nd = V.place(pos, { x: 330, y: 70, w: 420, h: 340 }).map((p, m) => ({ ...p, label: m.toString(2).padStart(3, "0"), r: 24, fill: codes.slice(0, k + 1).includes(m) ? (codes[k] === m ? "black" : "hatch") : "white" }));
          const es = []; for (let m = 0; m < 8; m++) for (let b = 0; b < 3; b++) if (m >> b & 1) es.push({ u: m ^ (1 << b), v: m, thin: true, gray: true });
          for (let i = 1; i <= k; i++) es.push({ u: codes[i - 1], v: codes[i], bold: true, dir: true });
          I.graph(g, nd, es, { r: 24 });
        }
        note && I.caption(g, note, I.W / 2, 476);
      };
      codes.forEach((c, i) => F(i ? `g(${i}) = ${c.toString(2).padStart(n, "0")}: изменился бит ${Math.log2(c ^ codes[i - 1])}. ${n === 3 ? "Это путь по рёбрам куба." : ""}` : "g(0) = 0.", draw(i)));
      F("Код Грея — гамильтонов путь по гиперкубу. Обратное: i = g ^ (g >> 1) ^ (g >> 2) ^ … .", draw(N - 1));
    },
  });

  def("coordinate-patterns-on-grids", {
    kind: "сетка", input: "..#..... .##..#.. ....##.. #......# ..##.... ......#.", hint: "строки сетки: . — пусто, # — стена (заливка из (0,0))",
    run(inp, F) {
      const G = inp.trim().split(/\s+/).map((r) => r.slice(0, 10).split("")).slice(0, 8), n = G.length, m = G[0].length;
      const dist = G.map((r) => r.map(() => -1)); const q = [[0, 0]]; if (G[0][0] !== "#") dist[0][0] = 0;
      const draw = (front, note) => { const D = dist.map((r) => r.slice()); return (g) => {
        I.title(g, "Заливка (BFS) по 4 направлениям: dx = {1, 0, −1, 0}, dy = {0, 1, 0, −1}");
        const cells = G.map((r, i) => r.map((c, j) => (c === "#" ? "" : D[i][j] >= 0 ? D[i][j] : "")));
        const marks = {}; G.forEach((r, i) => r.forEach((c, j) => { if (c === "#") marks[i + "," + j] = "black"; else if (D[i][j] >= 0) marks[i + "," + j] = "dots"; }));
        (front || []).forEach(([i, j]) => (marks[i + "," + j] = "hatch"));
        I.table(g, cells, { y: 60, cw: 52, ch: 46, marks, rowHead: range(n), colHead: range(m) });
        note && I.caption(g, note, I.W / 2, 470);
      }; };
      if (G[0][0] === "#") { F("Старт (0,0) — стена.", draw([])); return; }
      F("Начинаем из (0, 0). Число в клетке — расстояние; заштрихован текущий фронт BFS.", draw([[0, 0]]));
      let frontier = [[0, 0]], d = 0;
      while (frontier.length) {
        const next = [];
        for (const [i, j] of frontier) for (const [di, dj] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < n && b < m && G[a][b] !== "#" && dist[a][b] < 0) { dist[a][b] = d + 1; next.push([a, b]); } }
        d++; frontier = next;
        if (next.length) F(`Волна ${d}: ${next.length} новых клеток. Проверка границ <code>0 ≤ x < n, 0 ≤ y < m</code> — до обращения к массиву.`, draw(next));
      }
      const cnt = dist.flat().filter((x) => x >= 0).length;
      F(`Заполнено ${cnt} клеток компоненты. O(n·m). Для 8 направлений — добавьте диагонали.`, draw([]));
    },
  });

  def("functional-graphs-and-cycle-detection", {
    kind: "ρ-граф", input: "1 2 3 4 5 6 7 3", hint: "f(i) для i = 0..n−1 (старт из 0)",
    run(inp, F) {
      const f = nums(inp).slice(0, 12), n = f.length;
      // path from 0
      const order = [], seen = {}; let x = 0; while (seen[x] === undefined) { seen[x] = order.length; order.push(x); x = f[x] % n; }
      const mu = seen[x], lam = order.length - mu;
      // layout: tail on a line, cycle on a circle
      const posOf = {}; const cx = 560, cy = 240, R = 130;
      order.forEach((v, i) => { if (i < mu) posOf[v] = { x: 60 + i * ((cx - R - 120) / Math.max(1, mu)), y: cy }; else { const t = (i - mu) / lam; posOf[v] = { x: cx + R * Math.cos(Math.PI + 2 * Math.PI * t), y: cy + R * Math.sin(Math.PI + 2 * Math.PI * t) }; } });
      const draw = (tort, hare, note) => (g) => {
        I.title(g, "Путь x → f(x) → f(f(x)) … неизбежно уходит в цикл (форма буквы ρ)");
        const nodes = []; const es = [];
        order.forEach((v) => (nodes[v] = { ...posOf[v], label: v, fill: v === tort && v === hare ? "black" : v === tort ? "hatch" : v === hare ? "cross" : "white" }));
        order.forEach((v) => es.push({ u: v, v: f[v] % n, dir: true }));
        I.graph(g, nodes, es, { r: 18 });
        if (tort >= 0) I.text(g, posOf[tort].x, posOf[tort].y - 34, "черепаха", { size: 12, bold: true, halo: true });
        if (hare >= 0) I.text(g, posOf[hare].x, posOf[hare].y + 36, "заяц", { size: 12, bold: true, halo: true });
        note && I.caption(g, note, I.W / 2, 470);
      };
      F(`Хвост длины μ = ${mu}, цикл длины λ = ${lam}. Найдём их за O(μ + λ) и O(1) памяти (Флойд).`, draw(-1, -1));
      let t = f[0] % n, h = f[f[0] % n] % n, s = 1;
      F("Черепаха делает 1 шаг, заяц — 2.", draw(t, h));
      while (t !== h) { t = f[t] % n; h = f[f[h] % n] % n; s++; F(`Шаг ${s}: черепаха в ${t}, заяц в ${h}.`, draw(t, h)); if (s > 30) break; }
      F("Встретились внутри цикла. Теперь черепаху ставим в начало, и оба идут по 1 шагу — встретятся в начале цикла.", draw(0, h));
      t = 0; while (t !== h) { t = f[t] % n; h = f[h] % n; }
      F(`Начало цикла — вершина <b>${t}</b> (μ = ${mu}). Ещё один круг зайцем даёт λ = ${lam}.`, draw(t, t));
    },
  });

  def("josephus-problem", {
    kind: "круг", input: "9 3", hint: "n k: каждый k-й выбывает",
    run(inp, F) {
      let [n, k] = nums(inp, [9, 3]); n = Math.max(2, Math.min(14, n)); k = Math.max(1, k);
      const alive = range(n), out = []; let idx = 0;
      const nodes = V.circ(n, I.W / 2 - 80, 240, 170);
      const draw = (cur, note) => { const A = new Set(alive), O = out.slice(); return (g) => {
        I.title(g, `n = ${n} по кругу, каждый ${k}-й выбывает`);
        I.graph(g, nodes.map((p, i) => ({ ...p, fill: i === cur ? "black" : A.has(i) ? "white" : "light", sub: A.has(i) ? "" : "#" + (O.indexOf(i) + 1) })), range(n).map((i) => ({ u: i, v: (i + 1) % n, thin: true, gray: true, dir: true })));
        I.text(g, 640, 120, "выбыли:", { anchor: "start", size: 14, bold: true });
        O.forEach((v, j) => I.text(g, 640 + (j % 4) * 40, 150 + Math.floor(j / 4) * 26, v, { anchor: "start", size: 14 }));
        note && I.caption(g, note, I.W / 2, 470);
      }; };
      F("Моделирование — O(n·k) или O(n log n) с деревом; формула даёт O(n).", draw(-1));
      while (alive.length > 1) { idx = (idx + k - 1) % alive.length; const v = alive.splice(idx, 1)[0]; out.push(v); if (out.length <= 6 || alive.length === 1) F(`Отсчитываем ${k} — выбывает ${v}.`, draw(v)); }
      let J = 0; for (let i = 2; i <= n; i++) J = (J + k) % i;
      F(`Остался <b>${alive[0]}</b>. Рекуррентность: J(1) = 0, J(i) = (J(i−1) + k) mod i → J(${n}) = ${J} ✓.`, draw(alive[0]));
    },
  });

  def("fracturing-search", {
    kind: "очередь с приоритетом", input: "1 2 4 7 | 8", hint: "числа ≥ 0 | k: k наименьших сумм подмножеств",
    run(inp, F) {
      const [a0, k0] = inp.split("|"); const a = nums(a0).slice(0, 7).map((x) => Math.max(0, x)).sort((p, q) => p - q), K = Math.min(16, Math.max(1, nums(k0, [8])[0]));
      const pq = [], res = [0];
      const push = (s, i, from) => pq.push({ s, i, from });
      if (a.length) push(a[0], 0, "∅");
      const draw = (popped, note) => { const P = pq.slice().sort((x, y) => x.s - y.s), R = res.slice(); return (g) => {
        I.title(g, "Состояние (сумма, i — индекс наибольшего взятого). Дети: заменить a[i] на a[i+1] или добавить a[i+1]");
        I.array(g, a, { y: 70, label: "a" });
        I.text(g, 70, 160, "очередь (min сверху):", { anchor: "start", size: 13, bold: true });
        P.slice(0, 8).forEach((s, j) => I.box(g, 70, 175 + j * 30, 190, 28, `сумма ${s.s}, i=${s.i}`, { fill: j === 0 ? "hatch" : "white", size: 12 }));
        I.text(g, 330, 160, "выдано по порядку:", { anchor: "start", size: 13, bold: true });
        R.forEach((s, j) => I.box(g, 330 + (j % 8) * 56, 175 + Math.floor(j / 8) * 40, 52, 34, s, { fill: j === R.length - 1 && popped ? "black" : "white", size: 13 }));
        note && I.caption(g, note, I.W / 2, 470);
      }; };
      F("Первая сумма — пустое множество (0). В очереди — {a[0]}.", draw(false));
      while (res.length < K && pq.length) {
        pq.sort((x, y) => x.s - y.s); const { s, i } = pq.shift(); res.push(s);
        const kids = [];
        if (i + 1 < a.length) { push(s - a[i] + a[i + 1], i + 1); push(s + a[i + 1], i + 1); kids.push(s - a[i] + a[i + 1], s + a[i + 1]); }
        F(`Достаём минимум ${s}. Его дети: ${kids.length ? kids.join(" и ") + " — они не меньше родителя, и каждое подмножество получается ровно одним путём." : "нет (i — последний)."}`, draw(true));
      }
      F(`${res.length} наименьших сумм за O(k log k): ${res.join(", ")}.`, draw(false));
    },
  });
})();

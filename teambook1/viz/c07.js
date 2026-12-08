// Chapter 7: strings
(function () {
  const I = Ink, { def, nums, range } = V;
  const str = (s, d, n = 14) => ((s || "").trim() || d).slice(0, n);
  const curveLink = (g, a, b, o = {}) => { const mx = (a._x + b._x) / 2 + (o.bend || 40), my = (a._y + b._y) / 2 - 20; I.path(g, `M${a._x},${a._y} Q${mx},${my} ${b._x},${b._y}`, { dash: "4 4", sw: 1.3, arrow: true, color: o.color || "#555" }); };

  def("polynomial-hashing", {
    kind: "хеши префиксов", input: "abracadabra | 0 4 7 11", hint: "строка | l1 r1 l2 r2 (полуинтервалы) — сравнить подстроки",
    run(inp, F) {
      const [s0, q0] = inp.split("|"); const s = str(s0, "abracadabra"); const [l1, r1, l2, r2] = nums(q0, [0, 4, 7, 11]);
      const M = 1000003, P = 31, h = [0], pw = [1];
      for (const ch of s) { h.push((h[h.length - 1] * P + ch.charCodeAt(0) - 96) % M); pw.push((pw[pw.length - 1] * P) % M); }
      const sub = (l, r) => (((h[r] - h[l] * pw[r - l]) % M) + M) % M;
      const draw = (marks, hm, note) => (g) => {
        I.title(g, `h[i+1] = h[i]·p + s[i] (здесь p = ${P}, mod ${M} для наглядности; в коде — mod 2⁶¹−1)`);
        I.array(g, s.split(""), { y: 80, marks, label: "s" });
        I.array(g, h, { y: 200, x: (I.W - (s.length + 1) * Math.min(56, (I.W - 80) / (s.length + 1))) / 2 - Math.min(56, (I.W - 80) / (s.length + 1)) / 2, marks: hm, label: "h", size: 10 });
        note && I.caption(g, note, I.W / 2, 400);
      };
      F("Хеш строки — число в системе счисления с основанием p по модулю M. Префиксные хеши считаются за O(n).", draw({}, {}));
      const m1 = {}, m2 = {}; for (let i = l1; i < r1; i++) m1[i] = "hatch"; for (let i = l2; i < r2; i++) m1[i] = m1[i] ? "cross" : "dots";
      const a = sub(l1, r1), b = sub(l2, r2);
      F(`hash(s[${l1}, ${r1})) = h[${r1}] − h[${l1}]·p^${r1 - l1} = ${a}; hash(s[${l2}, ${r2})) = ${b}. ${a === b ? "Совпали — подстроки <b>равны</b> (с вероятностью ~1 − n/M)." : "Разные — подстроки <b>различны</b> наверняка."}`, draw(m1, { [r1]: "black", [l1]: "hatch", [r2]: "black", [l2]: "dots" }));
      F("Сравнение подстрок за O(1). Против анти-хеш тестов: случайное основание и модуль 2⁶¹ − 1 (или два модуля). Применения: поиск подстроки, палиндромы, LCP бинпоиском.", draw(m1, {}));
    },
  });

  def("prefix-function-kmp-automaton-periods", {
    kind: "π-функция", input: "abacabab", hint: "строка",
    run(inp, F) {
      const s = str(inp, "abacabab"), n = s.length, pi = Array(n).fill(null); pi[0] = 0;
      const draw = (i, k, note) => { const P = pi.slice(); return (g) => {
        I.title(g, "π[i] — длина наибольшего собственного префикса, равного суффиксу s[0..i]");
        const m = {}; if (i >= 0) { for (let t = 0; t < k; t++) m[t] = "hatch"; for (let t = i - k; t < i; t++) m[t] = m[t] ? "cross" : "dots"; m[i] = "black"; if (k < n) m[k] = m[k] === "black" ? "black" : "gray"; }
        const A = I.array(g, s.split(""), { y: 110, marks: m, label: "s" });
        I.array(g, P.map((v) => (v === null ? "" : v)), { y: 240, label: "π" });
        note && I.caption(g, note, I.W / 2, 400);
      }; };
      F("π[0] = 0.", draw(-1, 0));
      for (let i = 1; i < n; i++) {
        let k = pi[i - 1];
        while (k > 0 && s[i] !== s[k]) { F(`i = ${i}: s[${i}] = «${s[i]}» ≠ s[${k}] = «${s[k]}» — откатываемся: k = π[${k - 1}] = ${pi[k - 1]}.`, draw(i, k)); k = pi[k - 1]; }
        if (s[i] === s[k]) k++;
        pi[i] = k;
        F(`i = ${i}: ${k ? `совпадение — префикс длины <b>${k}</b> (штриховка) равен суффиксу (точки).` : "совпадений нет, π = 0."}`, draw(i, k));
      }
      const per = n - pi[n - 1];
      F(`Готово за O(n) (k растёт на 1 за шаг, откаты оплачены ростом). Период строки: n − π[n−1] = ${per}${n % per === 0 ? " (делит n — строка повторение)" : ""}. Поиск P в T: π для P + '#' + T, совпадения где π = |P|.`, draw(-1, 0));
    },
  });

  def("z-function", {
    kind: "Z-блок", input: "aabcaabxaaz", hint: "строка",
    run(inp, F) {
      const s = str(inp, "aabcaabxaaz"), n = s.length, z = Array(n).fill(null); z[0] = n;
      let l = 0, r = 0;
      const draw = (i, note) => { const Z = z.slice(), L = l, R = r; return (g) => {
        I.title(g, "z[i] — длина наибольшего общего префикса s и s[i..]; [l, r) — самый правый найденный отрезок-совпадение");
        const m = {}; for (let t = L; t < R; t++) m[t] = "hatch"; for (let t = 0; t < R - L; t++) m[t] = m[t] ? "cross" : "dots"; if (i >= 0) m[i] = "black";
        I.array(g, s.split(""), { y: 110, marks: m, label: "s", ranges: R > L ? [[L, R - 1, "[l, r)", 0]] : [] });
        I.array(g, Z.map((v) => (v === null ? "" : v)), { y: 260, label: "z" });
        note && I.caption(g, note, I.W / 2, 400);
      }; };
      for (let i = 1; i < n; i++) {
        let k = 0; const inside = i < r; if (inside) k = Math.min(r - i, z[i - l]);
        while (i + k < n && s[k] === s[i + k]) k++;
        z[i] = k; const ext = i + k > r; if (ext) { l = i; r = i + k; }
        F(`i = ${i}: ${inside ? `внутри [l, r) — начинаем с min(r − i, z[i − l]) = ${Math.min(r - i, z[i - l] ?? 0)}, ` : ""}дорасширяем наивно → z = <b>${k}</b>${ext ? ", отрезок [l, r) сдвигается вправо" : ""}.`, draw(i));
      }
      F("r только растёт, поэтому всё вместе O(n). Поиск P в T: z-функция для P + '#' + T.", draw(-1));
    },
  });

  def("suffix-array-and-lcp-array", {
    kind: "суффиксы", input: "banana", hint: "строка",
    run(inp, F) {
      const s = str(inp, "banana", 12), n = s.length;
      const sa = range(n).sort((a, b) => (s.slice(a) < s.slice(b) ? -1 : 1));
      const lcp = sa.map((p, i) => { if (!i) return ""; const a = s.slice(sa[i - 1]), b = s.slice(p); let k = 0; while (k < a.length && a[k] === b[k]) k++; return k; });
      F("Все суффиксы строки (в порядке начала).", (g) => { I.title(g, "Суффиксы"); I.table(g, range(n).map((i) => [i, s.slice(i)]), { x: 250, y: 60, cw: 160, ch: 32, colHead: ["начало", "суффикс"] }); });
      // doubling ranks
      let rank = range(n).map((i) => s.charCodeAt(i)), k = 1, iter = 0;
      const ranksToStr = (r) => { const u = [...new Set(r)].sort((a, b) => a - b); return r.map((x) => u.indexOf(x)); };
      rank = ranksToStr(rank);
      while (true) {
        const R = rank.slice();
        F(`Удвоение, длина ${k}: класс каждого суффикса по первым ${k} символам. Для длины ${2 * k} сортируем пары (класс[i], класс[i + ${k}]).`, (g) => {
          I.title(g, `Классы эквивалентности для подстрок длины ${k}`);
          I.table(g, range(n).map((i) => [i, s.slice(i, i + k), R[i], R[i + k] ?? "−"]), { x: 200, y: 60, cw: 110, ch: 32, colHead: ["i", `s[i..i+${k})`, "класс", `класс[i+${k}]`] });
        });
        const key = range(n).map((i) => R[i] * (n + 1) + (i + k < n ? R[i + k] + 1 : 0));
        const nr = ranksToStr(key); k *= 2; iter++;
        if (new Set(nr).size === n || k >= n) { rank = nr; break; }
        rank = nr;
      }
      F(`Отсортированные суффиксы: sa = [${sa.join(", ")}]. LCP соседних — алгоритм Касаи за O(n). Построение O(n log n).`, (g) => {
        I.title(g, "Суффиксный массив и LCP соседних");
        I.table(g, sa.map((p, i) => [i, p, s.slice(p), lcp[i]]), { x: 200, y: 60, cw: 110, ch: 32, colHead: ["ранг", "sa", "суффикс", "lcp"], marks: Object.fromEntries(sa.map((_, i) => [i + ",3", lcp[i] ? "hatch" : "white"])) });
      });
      F("Число различных подстрок = Σ (n − sa[i]) − Σ lcp[i]. LCP любых двух суффиксов = min на отрезке lcp (разреженная таблица).", (g) => { I.title(g, "Применения"); V.lines(g, 80, 120, [`различных подстрок: ${n * (n + 1) / 2 - lcp.reduce((a, b) => a + (+b || 0), 0)}`, "поиск подстроки — бинпоиск по sa: O(|P| log n)", "наибольшая повторяющаяся подстрока — max lcp", "LCP(i, j) — RMQ по lcp"], { size: 18, serif: true }); });
    },
  });

  def("suffix-automaton", {
    kind: "автомат", input: "abcbc", hint: "строка (до 8 символов)",
    run(inp, F) {
      const s = str(inp, "abcbc", 8); const st = [{ len: 0, link: -1, next: {} }]; let last = 0;
      const draw = (hlNew, note) => { const S = JSON.parse(JSON.stringify(st)); return (g) => {
        I.title(g, "Состояния — классы подстрок с одинаковыми множествами концов; пунктир — суффиксные ссылки");
        const byLen = {}; S.forEach((q, i) => (byLen[q.len] = byLen[q.len] || []).push(i));
        const maxL = Math.max(...S.map((q) => q.len));
        const pos = S.map((q, i) => { const k = byLen[q.len].indexOf(i); return { x: 60 + (q.len / Math.max(1, maxL)) * 680, y: 150 + k * 120, label: i, sub: "len " + q.len, fill: hlNew.includes(i) ? "black" : undefined }; });
        const es = []; S.forEach((q, i) => Object.entries(q.next).forEach(([c, j]) => es.push({ u: i, v: j, dir: true, label: c, curve: pos[j].y !== pos[i].y || Math.abs(pos[j].x - pos[i].x) > 200 ? 30 : 0 })));
        I.graph(g, pos, es, { r: 18 });
        S.forEach((q, i) => { if (q.link >= 0) { const a = pos[i], b = pos[q.link]; I.path(g, `M${a.x},${a.y + 18} Q${(a.x + b.x) / 2},${Math.max(a.y, b.y) + 90} ${b.x},${b.y + 18}`, { dash: "4 4", sw: 1.2, arrow: true, color: "#666" }); } });
        note && I.caption(g, note, I.W / 2, 482);
      }; };
      F("Начальное состояние 0 — пустая строка.", draw([0]));
      for (const c of s) {
        const cur = st.length; st.push({ len: st[last].len + 1, link: -1, next: {} }); let p = last;
        while (p !== -1 && st[p].next[c] === undefined) { st[p].next[c] = cur; p = st[p].link; }
        let note, nw = [cur];
        if (p === -1) { st[cur].link = 0; note = `от последнего состояния по суффиксным ссылкам ставим переходы «${c}» в новое; дошли до корня — ссылка в 0.`; }
        else { const q = st[p].next[c];
          if (st[p].len + 1 === st[q].len) { st[cur].link = q; note = `переход «${c}» уже есть в состояние ${q} с len = len(p) + 1 — ссылка нового на ${q}.`; }
          else { const cl = st.length; st.push({ len: st[p].len + 1, link: st[q].link, next: { ...st[q].next } }); while (p !== -1 && st[p].next[c] === q) { st[p].next[c] = cl; p = st[p].link; } st[q].link = st[cur].link = cl; nw.push(cl); note = `переход «${c}» ведёт в ${q}, но len не подходит — <b>клонируем</b> ${q} в ${cl} и перенаправляем переходы.`; }
        }
        last = cur;
        F(`Добавляем «${c}»: новое состояние ${cur} (len ${st[cur].len}); ${note}`, draw(nw));
      }
      F(`Готово: ${st.length} состояний (≤ 2n − 1), O(n) переходов. Различных подстрок = Σ (len − len(link)) = ${st.reduce((a, q, i) => a + (i ? q.len - st[q.link].len : 0), 0)}.`, draw([]));
    },
  });

  def("aho-corasick-automaton", {
    kind: "бор + ссылки", input: "he she his hers | ushers", hint: "шаблоны | текст",
    run(inp, F) {
      const [p0, t0] = inp.split("|"); const pats = p0.trim().split(/\s+/).slice(0, 5), text = str(t0, "ushers", 12);
      const T = [{ next: {}, link: 0, out: [], ch: "", par: -1 }];
      pats.forEach((p) => { let v = 0; for (const c of p) { if (T[v].next[c] === undefined) { T[v].next[c] = T.length; T.push({ next: {}, link: 0, out: [], ch: c, par: v }); } v = T[v].next[c]; } T[v].out.push(p); });
      const order = []; const q = [0]; while (q.length) { const v = q.shift(); order.push(v); Object.values(T[v].next).forEach((u) => q.push(u)); }
      const linksDone = new Set();
      const draw = (hl, showLinks, note, cur) => { const LD = new Set(linksDone); return (g) => {
        I.title(g, "Бор шаблонов; пунктир — суффиксные ссылки (длиннейший собственный суффикс, который есть в боре)");
        const mk = (v) => ({ id: v, label: v ? T[v].ch : "∅", fill: hl.includes(v) ? "black" : T[v].out.length ? "hatch" : undefined, sub: T[v].out.join(","), ch: Object.values(T[v].next).map(mk) });
        const root = mk(0); I.tree(g, root, { x: 20, y: 60, w: I.W - 40, h: 300, r: 15 });
        const nodes = {}; V.walk(root, (n) => (nodes[n.id] = n));
        if (showLinks) LD.forEach((v) => { if (v && T[v].link !== undefined) curveLink(g, nodes[v], nodes[T[v].link], { bend: -30 }); });
        if (cur) I.array(g, text.split(""), { y: 420, cw: 40, marks: { [cur[0]]: "black" }, idx: false });
        note && I.caption(g, note, I.W / 2, 486);
      }; };
      F(`Строим бор для шаблонов: ${pats.join(", ")}. Заштрихованы концы шаблонов.`, draw([], false));
      for (const v of order) {
        if (!v) continue; const p = T[v].par, c = T[v].ch;
        if (p === 0) T[v].link = 0; else { let u = T[p].link; while (u && T[u].next[c] === undefined) u = T[u].link; T[v].link = T[u].next[c] !== undefined && T[u].next[c] !== v ? T[u].next[c] : 0; }
        T[v].out = T[v].out.concat(T[T[v].link].out);
        linksDone.add(v);
      }
      F("Ссылки считаем BFS-ом: link(v) = переход по тому же символу из link(родителя), откатываясь по ссылкам. Выходы наследуются по ссылке.", draw([], true));
      let v = 0; const found = [];
      text.split("").forEach((c, i) => {
        while (v && T[v].next[c] === undefined) v = T[v].link;
        v = T[v].next[c] ?? 0;
        T[v].out.forEach((p) => found.push(`${p}@${i - p.length + 1}`));
        F(`Текст[${i}] = «${c}»: состояние ${v}${T[v].out.length ? ` — найдено: <b>${T[v].out.join(", ")}</b>` : ""}.`, draw([v], true, null, [i]));
      });
      F(`Все вхождения: ${found.join(", ") || "нет"}. Построение O(Σ|P|·σ), поиск O(|T| + ответ).`, draw([], true));
    },
  });

  def("manacher-s-algorithm", {
    kind: "радиусы палиндромов", input: "abacabacab", hint: "строка",
    run(inp, F) {
      const s = str(inp, "abacabacab", 14), n = s.length, d1 = Array(n).fill(null);
      let l = 0, r = -1;
      const draw = (i, note) => { const D = d1.slice(), L = l, R = r; return (g) => {
        I.title(g, "d1[i] — число нечётных палиндромов с центром i (радиус); [l, r] — самый правый найденный палиндром");
        const m = {}; for (let t = L; t <= R; t++) m[t] = "hatch"; if (i >= 0) { m[i] = "black"; const j = L + R - i; if (i <= R && j >= 0 && j !== i) m[j] = "cross"; }
        const A = I.array(g, s.split(""), { y: 120, marks: m, label: "s", ranges: R >= L ? [[L, R, "[l, r]", 0]] : [] });
        if (i >= 0 && D[i]) { const k = D[i] - 1; I.path(g, `M${A.left(i - k) + 3},100 Q${A.x(i)},40 ${A.left(i + k + 1) - 3},100`, { sw: 2.4 }); }
        I.array(g, D.map((v) => (v === null ? "" : v)), { y: 270, label: "d1" });
        note && I.caption(g, note, I.W / 2, 410);
      }; };
      for (let i = 0; i < n; i++) {
        let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1); const mir = i <= r;
        while (i - k >= 0 && i + k < n && s[i - k] === s[i + k]) k++;
        d1[i] = k; if (i + k - 1 > r) { l = i - k + 1; r = i + k - 1; }
        F(`i = ${i}: ${mir ? `зеркальная позиция ${l + r - i} (крест) уже даёт радиус как минимум ${Math.min(d1[l + r - i] ?? 1, r - i + 1)}; ` : "вне [l, r] — начинаем с 1; "}дорасширяем → d1 = <b>${k}</b>.`, draw(i));
      }
      F("Как в Z-функции, r только растёт: O(n). Чётные палиндромы — массив d2 (или вставить '#' между символами).", draw(-1));
    },
  });

  def("lyndon-factorization-and-minimal-cyclic-shift", {
    kind: "Дюваль", input: "abaabaabbab", hint: "строка",
    run(inp, F) {
      const s = str(inp, "abaabaabbab", 14), n = s.length, facts = [];
      const draw = (i, j, k, note) => { const fs = facts.slice(); return (g) => {
        I.title(g, "Разложение Линдона: s = w₁ ≥ w₂ ≥ … , каждое wᵢ строго меньше всех своих циклических сдвигов");
        const m = {}; fs.forEach(([a, b], t) => { for (let x = a; x < b; x++) m[x] = t % 2 ? "dots" : "hatch"; });
        const ptr = {}; if (j >= 0 && j < n) ptr[j] = "j"; if (k >= 0 && k < n) ptr[k] = k === j ? "j,k" : "k";
        const A = I.array(g, s.split(""), { y: 130, marks: m, ptr, top: i >= 0 && i < n ? { [i]: "i" } : {} });
        I.text(g, I.W / 2, 330, "слова: " + fs.map(([a, b]) => s.slice(a, b)).join(" | "), { size: 16, bold: true });
        note && I.caption(g, note, I.W / 2, 420);
      }; };
      let i = 0;
      while (i < n) {
        let j = i + 1, k = i;
        while (j < n && s[k] <= s[j]) { F(`s[k=${k}] = «${s[k]}» ${s[k] < s[j] ? "<" : "="} s[j=${j}] = «${s[j]}»: ${s[k] < s[j] ? "текущее слово Линдона продолжается — k = i" : "период продолжается — k++"}.`, draw(i, j, k)); if (s[k] < s[j]) k = i; else k++; j++; }
        while (i <= k) { facts.push([i, i + j - k]); i += j - k; }
        F(`${j < n ? `s[k] > s[j] — ` : "Конец строки — "}фиксируем повторения слова длины j − k = ${j - k}.`, draw(i, -1, -1));
      }
      F("Алгоритм Дюваля — O(n) и O(1) памяти. Минимальный циклический сдвиг: Дюваль для s + s — начало последнего слова, начинающегося в первой половине.", draw(-1, -1, -1));
    },
  });

  def("main-lorentz-all-tandem-repeats", {
    kind: "разделяй и властвуй", input: "acababaee", hint: "строка",
    run(inp, F) {
      const s = str(inp, "acababaee", 14), n = s.length;
      const tandems = (l, r, m) => { const res = []; for (let a = l; a < r; a++) for (let len = 1; a + 2 * len <= r; len++) if (s.slice(a, a + len) === s.slice(a + len, a + 2 * len) && a < m && a + 2 * len > m) res.push([a, len]); return res; };
      const draw = (l, r, m, found, note) => (g) => {
        I.title(g, "Тандемный повтор — подстрока вида uu. Ищем повторы, пересекающие середину отрезка");
        const mk = {}; for (let t = l; t < r; t++) mk[t] = "dots";
        const A = I.array(g, s.split(""), { y: 110, marks: mk });
        if (m >= 0) I.line(g, A.left(m), 80, A.left(m), 170, { sw: 3, dash: true });
        found.slice(0, 7).forEach(([a, len], k) => { const y = 210 + k * 30; I.path(g, `M${A.left(a) + 3},${y} L${A.left(a + len) - 2},${y}`, { sw: 5 }); I.path(g, `M${A.left(a + len) + 2},${y} L${A.left(a + 2 * len) - 3},${y}`, { sw: 5, dash: "4 3" }); I.text(g, A.left(a + 2 * len) + 8, y, s.slice(a, a + len) + "·" + s.slice(a + len, a + 2 * len), { anchor: "start", size: 12, bold: true }); });
        note && I.caption(g, note, I.W / 2, 470);
      };
      let total = 0;
      (function go(l, r, d) {
        if (r - l < 2) return; const m = (l + r) >> 1; const f = tandems(l, r, m); total += f.length;
        if (d < 3) F(`Отрезок [${l}, ${r}), середина ${m}: повторы, пересекающие середину, находятся Z-функциями от левой и правой половин (центр повтора слева или справа от середины). Найдено ${f.length}.`, draw(l, r, m, f));
        go(l, m, d + 1); go(m, r, d + 1);
      })(0, n, 0);
      F(`Всего тандемных повторов: ${total}. Сложность O(n log n); повторы выдаются группами (их может быть O(n²) штук).`, draw(0, n, -1, tandems(0, n, n >> 1).slice(0, 0)));
    },
  });

  def("palindromic-tree", {
    kind: "eertree", input: "abacaba", hint: "строка (до 10)",
    run(inp, F) {
      const s = str(inp, "abacaba", 10);
      const T = [{ len: -1, link: 0, next: {}, lab: "−1" }, { len: 0, link: 0, next: {}, lab: "0" }]; let last = 1;
      const getLink = (v, i) => { while (true) { const L = T[v].len; if (i - L - 1 >= 0 && s[i - L - 1] === s[i]) return v; v = T[v].link; } };
      const draw = (hl, note) => { const S = JSON.parse(JSON.stringify(T)); return (g) => {
        I.title(g, "Вершина — различный палиндром; ребро c: из X в cXc; пунктир — суффиксная ссылка (наибольший палиндромный суффикс)");
        const mk = (v) => ({ id: v, label: v < 2 ? S[v].lab : S[v].pal, fill: v === hl ? "black" : undefined, ch: Object.entries(S[v].next).map(([c, u]) => ({ ...mk(u), edgeLabel: c })), square: v < 2 });
        const root = { label: "", ch: [mk(0), mk(1)], fill: "none" };
        I.tree(g, root, { x: 20, y: 30, w: I.W - 40, h: 360, r: 17, size: 10 });
        const nodes = {}; V.walk(root, (n) => { if (n.id !== undefined) nodes[n.id] = n; });
        S.forEach((q, v) => { if (v > 1) curveLink(g, nodes[v], nodes[q.link], { bend: 30 }); });
        note && I.caption(g, note, I.W / 2, 476);
      }; };
      F("Два корня: «−1» (воображаемый, для нечётных) и «0» (пустой, для чётных). Невидимая вершина сверху только для рисунка.", draw(-1));
      for (let i = 0; i < s.length; i++) {
        const c = s[i], v = getLink(last, i);
        if (T[v].next[c] !== undefined) { last = T[v].next[c]; F(`s[${i}] = «${c}»: палиндром «${T[last].pal}» уже есть — новых вершин нет.`, draw(last)); continue; }
        const u = T.length; const pal = v === 0 ? c : c + (T[v].pal || "") + c;
        T.push({ len: T[v].len + 2, next: {}, pal, link: 1 });
        if (T[u].len > 1) { const w = getLink(T[v].link, i); T[u].link = T[w].next[c]; }
        T[v].next[c] = u; last = u;
        F(`s[${i}] = «${c}»: от последнего палиндрома по ссылкам ищем X с s[i − |X| − 1] = «${c}», добавляем «${pal}». Не больше одной новой вершины за символ.`, draw(u));
      }
      F(`Различных палиндромов: ${T.length - 2}. O(n) амортизированно. Количество вхождений — суммируем по ссылкам с конца.`, draw(-1));
    },
  });

  def("trie-and-binary-trie", {
    kind: "бор", input: "5 9 12 3 | 6", hint: "числа 0..15 для двоичного бора | x: max(x XOR a)",
    run(inp, F) {
      const [a0, x0] = inp.split("|"); const xs = nums(a0).map((v) => Math.max(0, Math.min(15, Math.floor(v)))).slice(0, 6), x = Math.max(0, Math.min(15, nums(x0, [6])[0]));
      const B = 4, root = { ch: {} };
      const draw = (path, note) => { const conv = (n, b, pre) => ({ label: b === undefined ? "∅" : b, fill: path.has(pre) ? "black" : n.end ? "hatch" : undefined, sub: n.end ? "=" + parseInt(pre, 2) : "", ch: ["0", "1"].filter((k) => n.ch[k]).map((k) => conv(n.ch[k], k, pre + k)) }); const t = conv(JSON.parse(JSON.stringify(root)), undefined, ""); return (g) => { I.title(g, "Двоичный бор: путь от старшего бита к младшему"); I.tree(g, t, { x: 30, y: 60, w: I.W - 60, h: 330, r: 16 }); note && I.caption(g, note, I.W / 2, 470); }; };
      for (const v of xs) { let n = root; const b = v.toString(2).padStart(B, "0"); for (const c of b) n = n.ch[c] = n.ch[c] || { ch: {} }; n.end = true; F(`Вставка ${v} = ${b}₂: идём по битам, создавая вершины. O(log C).`, draw(new Set(range(B + 1).map((k) => b.slice(0, k))))); }
      let n = root, pre = "", res = 0; const path = new Set([""]);
      const xb = x.toString(2).padStart(B, "0");
      for (let i = 0; i < B; i++) { const want = xb[i] === "1" ? "0" : "1"; const go = n.ch[want] ? want : Object.keys(n.ch)[0]; if (go === want) res |= 1 << (B - 1 - i); pre += go; path.add(pre); n = n.ch[go]; F(`Бит ${B - 1 - i} у x = ${xb[i]}: хотим противоположный (${want}) — ${go === want ? "есть, XOR получит 1 в этом бите" : "нет, идём по " + go}.`, draw(new Set(path))); }
      F(`max(x XOR a) = <b>${res}</b> (a = ${parseInt(pre, 2)}). Жадность верна: старший бит важнее всех младших. Обычный бор строк — то же с 26 детьми.`, draw(path));
    },
  });

  def("expression-parsing", {
    kind: "два стека", input: "3 + 4 * (2 - 1) ^ 2 / 2", hint: "выражение: + − * / ^ и скобки",
    run(inp, F) {
      const toks = (inp.match(/\d+|[-+*/^()]/g) || []).slice(0, 20);
      const prio = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 }, right = { "^": true };
      const vals = [], ops = [];
      const apply = () => { const o = ops.pop(), b = vals.pop(), a = vals.pop(); vals.push(o === "+" ? a + b : o === "-" ? a - b : o === "*" ? a * b : o === "/" ? Math.trunc(a / b) : Math.pow(a, b)); return `${a} ${o} ${b}`; };
      const draw = (i, note) => { const Vs = vals.slice(), Os = ops.slice(); return (g) => {
        I.title(g, "Сортировочная станция: стек чисел и стек операций");
        I.array(g, toks, { y: 70, cw: 40, marks: i >= 0 ? { [i]: "black" } : {}, idx: false });
        I.stack(g, Vs.map(String), { x: 220, y: 440, w: 110, h: 34, label: "числа" });
        I.stack(g, Os, { x: 490, y: 440, w: 110, h: 34, label: "операции" });
        note && I.caption(g, note, I.W / 2, 486);
      }; };
      toks.forEach((t, i) => {
        if (/\d/.test(t)) { vals.push(+t); F(`Число ${t} — в стек чисел.`, draw(i)); }
        else if (t === "(") { ops.push(t); F("«(» — в стек операций.", draw(i)); }
        else if (t === ")") { const done = []; while (ops.length && ops[ops.length - 1] !== "(") done.push(apply()); ops.pop(); F(`«)»: выполняем операции до «(»: ${done.join(", ")}.`, draw(i)); }
        else { const done = []; while (ops.length && ops[ops.length - 1] !== "(" && (prio[ops[ops.length - 1]] > prio[t] || (prio[ops[ops.length - 1]] === prio[t] && !right[t]))) done.push(apply()); ops.push(t); F(`«${t}»: ${done.length ? "сначала выполняем операции с большим (или равным, для левоассоциативных) приоритетом: " + done.join(", ") + "; " : ""}кладём «${t}».`, draw(i)); }
      });
      const done = []; while (ops.length) done.push(apply());
      F(`Конец: выполняем оставшиеся (${done.join(", ") || "—"}). Результат <b>${vals[0]}</b>. O(n). Унарный минус — отдельная операция с высшим приоритетом.`, draw(-1));
    },
  });
})();

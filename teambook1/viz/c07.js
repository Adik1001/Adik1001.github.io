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
    kind: "π-функция", input: "abacabadabacaba", hint: "строка",
    run(inp, F) {
      const s = str(inp, "abacabadabacaba", 16), n = s.length, pi = Array(n).fill(null); pi[0] = 0;
      const draw = (i, k, extra) => { const P = pi.slice(); return (g) => {
        I.title(g, "π[i] — длина наибольшего собственного префикса, равного суффиксу s[0..i]");
        const m = {}; if (i >= 0) { for (let t = 0; t < k; t++) m[t] = "hatch"; for (let t = i - k + 1; t <= i; t++) if (t >= 0) m[t] = m[t] ? "cross" : "dots"; }
        if (extra) Object.assign(m, extra);
        I.array(g, s.split(""), { y: 110, marks: m, label: "s" });
        I.array(g, P.map((v) => (v === null ? "" : v)), { y: 240, label: "π", marks: i >= 0 ? { [i]: "black" } : {} });
      }; };
      F("π[0] = 0: у строки из одного символа нет собственных префиксов, совпадающих с суффиксом.", draw(-1, 0),
        "Собственный префикс — не вся строка целиком. Для «abab» префикс «ab» совпадает с суффиксом «ab», поэтому π = 2. Вся π-функция считается за один проход слева направо.");
      let first = true;
      for (let i = 1; i < n; i++) {
        let k = pi[i - 1];
        while (k > 0 && s[i] !== s[k]) {
          F(`i = ${i}: кандидат k = ${k}, но s[${i}] = «${s[i]}» ≠ s[${k}] = «${s[k]}». Откат: k = π[${k - 1}] = ${pi[k - 1]}.`, draw(i - 1, k, { [i]: "gray", [k]: "gray" }),
            first ? "Почему π[k − 1]? Нам нужен следующий по длине префикс, который тоже является суффиксом текущей строки. Такой — это граница уже найденной границы, т. е. π[k − 1]. Длинные варианты между ними точно не подходят." : undefined);
          first = false; k = pi[k - 1];
        }
        if (s[i] === s[k]) k++;
        pi[i] = k;
        F(`i = ${i}: ${k ? `s[${i}] = s[${k - 1}] = «${s[i]}» — граница растёт до <b>${k}</b> (штриховка — префикс, точки — суффикс).` : `совпадений нет, π[${i}] = 0.`}`, draw(i, k),
          i === 1 ? "Ключевая идея: π[i] ≤ π[i − 1] + 1. Поэтому начинаем с k = π[i − 1] и пытаемся продлить границу на один символ." : undefined);
      }
      let b = pi[n - 1]; const chain = [];
      while (b > 0) { chain.push(b); b = pi[b - 1]; }
      chain.forEach((len, t) => {
        const m = {}; for (let x = 0; x < len; x++) m[x] = "hatch"; for (let x = n - len; x < n; x++) m[x] = m[x] ? "cross" : "dots";
        F(`Граница №${t + 1} всей строки: длина ${len} — «${s.slice(0, len)}». ${t + 1 < chain.length ? `Следующая: π[${len - 1}] = ${pi[len - 1]}.` : "Дальше π = 0 — других границ нет."}`, draw(-1, 0, m),
          t === 0 ? "Все границы строки — это цепочка n−1 → π[n−1]−1 → … Именно её использует автомат КМП, и по ней считают число вхождений каждого префикса." : undefined);
      });
      const per = n - pi[n - 1];
      F(`Готово за O(n). Период строки: n − π[n−1] = ${n} − ${pi[n - 1]} = <b>${per}</b>${n % per === 0 ? " (делит n — строка является повторением)" : ""}.`, draw(-1, 0),
        "Почему O(n): k растёт максимум на 1 за шаг, а каждый откат уменьшает k. Поиск образца P в тексте T: π-функция для P + '#' + T, вхождения там, где π = |P|. Автомат КМП: переход (состояние, символ) предподсчитывается по той же формуле за O(n·σ).");
    },
  });

  def("z-function", {
    kind: "Z-блок", input: "aabxaabxcaabxaabxay", hint: "строка",
    run(inp, F) {
      const s = str(inp, "aabxaabxcaabxaabxay", 20), n = s.length, z = Array(n).fill(null); z[0] = n;
      let l = 0, r = 0, zn = 0;
      const draw = (i, extra) => { const Z = z.slice(), L = l, R = r; return (g) => {
        I.title(g, "z[i] — длина наибольшего общего префикса s и s[i..]; [l, r) — самый правый найденный Z-блок");
        const m = {}; for (let t = L; t < R; t++) m[t] = "hatch"; for (let t = 0; t < R - L; t++) m[t] = m[t] ? "cross" : "dots"; if (i >= 0) m[i] = "black";
        if (extra) Object.assign(m, extra);
        I.array(g, s.split(""), { y: 110, marks: m, label: "s", ranges: R > L ? [[L, R - 1, "[l, r)", 0]] : [] });
        I.array(g, Z.map((v) => (v === null ? "" : v)), { y: 260, label: "z" });
      }; };
      F(`z[0] по соглашению = n = ${n} (или 0). Идём слева направо, поддерживая самый правый Z-блок [l, r).`, draw(-1),
        "Z-блок — отрезок, который совпадает с префиксом строки. Если i лежит внутри него, то s[i..r) совпадает с s[i−l..r−l), и z[i − l] уже посчитан — это даёт стартовое значение бесплатно.");
      for (let i = 1; i < n; i++) {
        let k = 0; const inside = i < r, start = inside ? Math.min(r - i, z[i - l]) : 0; k = start;
        while (i + k < n && s[k] === s[i + k]) k++;
        z[i] = k; const ext = i + k > r; if (ext) { l = i; r = i + k; }
        F(`i = ${i}: ${inside ? `внутри [l, r) — старт с min(r − i, z[i − l]) = ${start}, ` : "вне блока — старт с 0, "}дорасширяем наивно → z = <b>${k}</b>${ext ? `, новый блок [${l}, ${r})` : ""}.`, draw(i),
          inside && start === r - i && !(zn++) ? "Если z[i − l] ≥ r − i, мы знаем только про символы до r; дальше сравниваем вручную. Каждое такое сравнение двигает r вправо — отсюда O(n)." : undefined);
      }
      const pre = s.slice(0, Math.min(4, n)), occ = range(n).filter((i) => i && z[i] >= pre.length);
      const om = {}; occ.forEach((i) => { for (let t = i; t < i + pre.length; t++) om[t] = "dots"; });
      F(`Где ещё встречается префикс «${pre}»? Там, где z[i] ≥ ${pre.length}: позиции ${occ.join(", ") || "нет"}.`, draw(-1, om));
      F("r только растёт, поэтому всё вместе O(n). Поиск P в T: z-функция для P + '#' + T.", draw(-1),
        "Z-функция и π-функция взаимно выражаются за O(n). Z удобнее, когда нужен LCP каждой позиции с началом: сравнение суффиксов с префиксом, Main–Lorentz, число различных подстрок за O(n²).");
    },
  });

  def("suffix-array-and-lcp-array", {
    kind: "суффиксы", input: "abracadabra", hint: "строка",
    run(inp, F) {
      const s = str(inp, "abracadabra", 12), n = s.length;
      const sa = range(n).sort((a, b) => (s.slice(a) < s.slice(b) ? -1 : 1));
      F("Все суффиксы строки (в порядке начала). Цель — отсортировать их лексикографически.", (g) => { I.title(g, "Суффиксы"); I.table(g, range(n).map((i) => [i, s.slice(i)]), { x: 250, y: 60, cw: 160, ch: 30, colHead: ["начало", "суффикс"] }); },
        "Сортировать суффиксы напрямую — O(n² log n). Удвоение сортирует циклические сдвиги по первым 1, 2, 4, … символам и на каждом шаге использует результат предыдущего.");
      const ranksToStr = (r) => { const u = [...new Set(r)].sort((a, b) => a - b); return r.map((x) => u.indexOf(x)); };
      let rank = ranksToStr(range(n).map((i) => s.charCodeAt(i))), k = 1;
      while (true) {
        const R = rank.slice(), K = k;
        F(`Длина ${K}: класс каждого суффикса по первым ${K} символам (равные подстроки — один класс).`, (g) => {
          I.title(g, `Классы для подстрок длины ${K}`);
          I.table(g, range(n).map((i) => [i, s.slice(i, i + K), R[i]]), { x: 230, y: 60, cw: 120, ch: 30, colHead: ["i", `s[i..i+${K})`, "класс"] });
        }, K === 1 ? "На первом шаге класс — просто код символа (сжатый в 0, 1, 2, …)." : undefined);
        const key = range(n).map((i) => R[i] * (n + 1) + (i + K < n ? R[i + K] + 1 : 0));
        const ord = range(n).sort((a, b) => key[a] - key[b]);
        const nr = ranksToStr(key);
        F(`Для длины ${2 * K} сортируем пары (класс[i], класс[i + ${K}]) — это два уже известных числа.`, (g) => {
          I.title(g, `Сортировка пар → классы длины ${2 * K}`);
          I.table(g, ord.map((i) => [i, R[i], R[i + K] ?? "−", nr[i], s.slice(i, i + 2 * K)]), { x: 130, y: 60, cw: 112, ch: 30, colHead: ["i", "класс", `класс[i+${K}]`, "новый", "подстрока"] });
        }, K === 1 ? "Подстрока длины 2k = две половины длины k. Сравнить их — сравнить пары классов. Сортировка подсчётом пар даёт O(n) на шаг, итого O(n log n)." : undefined);
        rank = nr; k *= 2;
        if (new Set(nr).size === n || k >= n) break;
      }
      const rk = Array(n); sa.forEach((p, i) => (rk[p] = i));
      const lcp = Array(n).fill(null); lcp[0] = "";
      const drawK = (row) => { const L = lcp.slice(); return (g) => {
        I.title(g, "Алгоритм Касаи: lcp[r] = LCP(sa[r−1], sa[r])");
        const mk = {}; if (row >= 0) { mk[row + ",2"] = "black"; mk[row - 1 + ",2"] = "dots"; }
        I.table(g, sa.map((p, i) => [i, p, s.slice(p), L[i] ?? ""]), { x: 180, y: 60, cw: 120, ch: 30, colHead: ["ранг", "sa", "суффикс", "lcp"], marks: mk });
      }; };
      F(`Суффиксный массив готов: sa = [${sa.join(", ")}]. Теперь LCP соседних — алгоритм Касаи.`, drawK(-1),
        "Касаи идёт по суффиксам в порядке начала (0, 1, 2, …). Если у суффикса i с его соседом LCP = h, то у суффикса i+1 будет ≥ h − 1: отрезаем первую букву у обоих. Поэтому h уменьшается не больше чем на 1 за шаг — O(n).");
      let h = 0, firstK = true;
      for (let i = 0; i < n; i++) {
        const r = rk[i];
        if (r === 0) { h = 0; F(`Суффикс ${i} — первый в sa, соседа слева нет. h = 0.`, drawK(-1)); continue; }
        const j = sa[r - 1], st = h;
        while (i + h < n && j + h < n && s[i + h] === s[j + h]) h++;
        lcp[r] = h;
        F(`Суффикс ${i} (ранг ${r}) и сосед ${j}: начинаем с h = ${st}, дорасширяем → lcp[${r}] = <b>${h}</b>. Дальше h = max(h − 1, 0).`, drawK(r), firstK ? "Начинаем сравнение не с нуля, а с h − 1 предыдущего шага — это главное в Касаи." : undefined);
        firstK = false; if (h) h--;
      }
      const tot = lcp.reduce((a, b) => a + (+b || 0), 0);
      F("Число различных подстрок = Σ (n − sa[i]) − Σ lcp[i]. LCP любых двух суффиксов = min на отрезке lcp.", (g) => { I.title(g, "Применения"); V.lines(g, 80, 120, [`различных подстрок: ${n * (n + 1) / 2} − ${tot} = ${n * (n + 1) / 2 - tot}`, "поиск подстроки — бинпоиск по sa: O(|P| log n)", `наибольшая повторяющаяся подстрока — max lcp = ${Math.max(...lcp.map((x) => +x || 0))}`, "LCP(i, j) — RMQ по lcp (разреженная таблица)"], { size: 18, serif: true }); });
    },
  });

  def("suffix-automaton", {
    kind: "автомат", input: "abcbc | bcb", hint: "строка (до 7 символов) | запрос",
    run(inp, F) {
      const [s0, q0] = inp.split("|"); const s = str(s0, "abcbc", 7), qy = str(q0, "bcb", 7);
      const st = [{ len: 0, link: -1, next: {} }]; let last = 0;
      const draw = (hl, hlE) => { const S = JSON.parse(JSON.stringify(st)); return (g) => {
        I.title(g, "Состояния — классы подстрок с одинаковыми множествами концов; пунктир — суффиксные ссылки");
        const byLen = {}; S.forEach((q, i) => (byLen[q.len] = byLen[q.len] || []).push(i));
        const maxL = Math.max(1, ...S.map((q) => q.len));
        const pos = S.map((q, i) => { const k = byLen[q.len].indexOf(i); return { x: 60 + (q.len / maxL) * 680, y: 130 + k * 120, label: i, sub: "len " + q.len, fill: hl.includes(i) ? "black" : undefined }; });
        const es = []; S.forEach((q, i) => Object.entries(q.next).forEach(([c, j]) => es.push({ u: i, v: j, dir: true, label: c, bold: hlE && hlE[0] === i && hlE[1] === c, curve: pos[j].y !== pos[i].y || Math.abs(pos[j].x - pos[i].x) > 200 ? 30 : 0 })));
        I.graph(g, pos, es, { r: 18 });
        S.forEach((q, i) => { if (q.link >= 0) { const a = pos[i], b = pos[q.link]; I.path(g, `M${a.x},${a.y + 18} Q${(a.x + b.x) / 2},${Math.max(a.y, b.y) + 90} ${b.x},${b.y + 18}`, { dash: "4 4", sw: 1.2, arrow: true, color: "#666" }); } });
      }; };
      F("Начальное состояние 0 — пустая строка. Добавляем символы по одному (онлайн).", draw([0]),
        "Суффиксный автомат — минимальный автомат, принимающий все суффиксы. Состояние = множество подстрок с одинаковыми позициями концов (endpos). У состояния есть len — длина самой длинной строки в нём — и ссылка на состояние самого длинного суффикса из другого класса.");
      let ci = 0;
      for (const c of s) {
        const cur = st.length; st.push({ len: st[last].len + 1, link: -1, next: {} }); let p = last;
        F(`Добавляем «${c}» (символ ${ci + 1}): новое состояние ${cur} с len = len(${last}) + 1 = ${st[cur].len} — оно соответствует всей текущей строке.`, draw([cur]));
        const added = [];
        while (p !== -1 && st[p].next[c] === undefined) { st[p].next[c] = cur; added.push(p); p = st[p].link; }
        F(`Идём от ${last} по суффиксным ссылкам и ставим переход «${c}» → ${cur} у состояний без такого перехода: ${added.join(", ")}.`, draw([cur, ...added]),
          ci === 0 ? "Каждый суффикс старой строки, продлённый на «c», — суффикс новой. Пока перехода по «c» нет, такой подстроки раньше не было — она попадает в новое состояние." : undefined);
        if (p === -1) { st[cur].link = 0; F(`Дошли до корня — все суффиксы новые. Ссылка ${cur} → 0.`, draw([cur, 0])); }
        else { const q = st[p].next[c];
          if (st[p].len + 1 === st[q].len) { st[cur].link = q; F(`У состояния ${p} уже есть переход «${c}» → ${q}, и len(${q}) = len(${p}) + 1 — ${q} целиком из суффиксов. Ссылка ${cur} → ${q}.`, draw([cur, q])); }
          else { const cl = st.length; st.push({ len: st[p].len + 1, link: st[q].link, next: { ...st[q].next } });
            F(`Переход «${c}» из ${p} ведёт в ${q}, но len(${q}) = ${st[q].len} ≠ len(${p}) + 1 = ${st[p].len + 1}: в ${q} смешаны строки разных классов. <b>Клонируем</b> ${q} → ${cl} (len ${st[cl].len}).`, draw([q, cl]),
              "Клон забирает короткие строки из q: у них теперь больше концов. Переходы клон копирует у q, ссылку — тоже." );
            const red = []; while (p !== -1 && st[p].next[c] === q) { st[p].next[c] = cl; red.push(p); p = st[p].link; }
            st[q].link = st[cur].link = cl;
            F(`Перенаправляем переходы «${c}» из ${red.join(", ")} на клон ${cl}; ссылки ${q} и ${cur} → ${cl}.`, draw([cl, cur, q]));
          }
        }
        last = cur; ci++;
      }
      const dist = st.reduce((a, q, i) => a + (i ? q.len - st[q.link].len : 0), 0);
      F(`Готово: ${st.length} состояний (≤ 2n − 1). Различных подстрок = Σ (len − len(link)) = ${dist}.`, draw([]),
        "Каждое состояние содержит строки длин (len(link), len] — отсюда формула. Переходов ≤ 3n − 4. Построение O(n) при фиксированном алфавите (или O(n log σ) с map).");
      let v = 0, ok = true;
      for (let i = 0; i < qy.length; i++) {
        const c = qy[i], to = st[v].next[c];
        if (to === undefined) { ok = false; F(`Запрос «${qy}»: из состояния ${v} нет перехода «${c}» — «${qy}» <b>не</b> подстрока.`, draw([v])); break; }
        F(`Запрос «${qy}»: символ «${c}» — переход ${v} → ${to}.`, draw([to], [v, c]));
        v = to;
      }
      if (ok) F(`Прочитали «${qy}» целиком — это подстрока строки «${s}». Проверка за O(|P|).`, draw([v]));
    },
  });

  def("aho-corasick-automaton", {
    kind: "бор + ссылки", input: "he she his hers | ushers", hint: "шаблоны | текст",
    run(inp, F) {
      const [p0, t0] = inp.split("|"); const pats = (p0 || "he she his hers").trim().split(/\s+/).slice(0, 5), text = str(t0, "ushers", 12);
      const T = [{ next: {}, link: 0, out: [], ch: "", par: -1 }];
      const linksDone = new Set();
      const draw = (hl, cur, lnk) => { const S = JSON.parse(JSON.stringify(T)), LD = new Set(linksDone); return (g) => {
        I.title(g, "Бор шаблонов; пунктир — суффиксные ссылки (длиннейший собственный суффикс, который есть в боре)");
        const mk = (v) => ({ id: v, label: v ? S[v].ch : "∅", fill: hl.includes(v) ? "black" : S[v].out.length ? "hatch" : undefined, sub: S[v].out.join(","), ch: Object.values(S[v].next).map(mk) });
        const root = mk(0); I.tree(g, root, { x: 20, y: 60, w: I.W - 40, h: 300, r: 15 });
        const nodes = {}; V.walk(root, (n) => (nodes[n.id] = n));
        LD.forEach((v) => { if (v && nodes[v] && nodes[S[v].link]) curveLink(g, nodes[v], nodes[S[v].link], { bend: -30, color: v === lnk ? "#000" : "#888" }); });
        if (cur) I.array(g, text.split(""), { y: 420, cw: 40, marks: { [cur[0]]: "black" }, idx: false });
      }; };
      F(`Шаблоны: ${pats.join(", ")}. Сначала строим бор — дерево всех префиксов шаблонов.`, draw([0]),
        "Ахо–Корасик — это КМП сразу для многих шаблонов. Бор хранит все префиксы, суффиксная ссылка играет роль π-функции: куда перейти, если следующий символ не подходит.");
      pats.forEach((p, pi) => {
        let v = 0; const path = [0];
        for (const c of p) { if (T[v].next[c] === undefined) { T[v].next[c] = T.length; T.push({ next: {}, link: 0, out: [], ch: c, par: v }); } v = T[v].next[c]; path.push(v); }
        T[v].out.push(p);
        F(`Вставка «${p}»: идём по существующим рёбрам, недостающие создаём. Конец помечаем (штриховка).`, draw(path), pi === 0 ? "Вставка шаблона — O(|P|). Общие префиксы разных шаблонов делят вершины: «he» и «hers» идут по одной ветке." : undefined);
      });
      const order = []; const q = [0]; while (q.length) { const v = q.shift(); order.push(v); Object.values(T[v].next).forEach((u) => q.push(u)); }
      let firstL = true;
      for (const v of order) {
        if (!v) continue; const p = T[v].par, c = T[v].ch;
        if (p === 0) T[v].link = 0; else { let u = T[p].link; while (u && T[u].next[c] === undefined) u = T[u].link; T[v].link = T[u].next[c] !== undefined && T[u].next[c] !== v ? T[u].next[c] : 0; }
        const inh = T[T[v].link].out; T[v].out = T[v].out.concat(inh);
        linksDone.add(v);
        F(`Ссылка вершины ${v} («${c}», родитель ${p}): ${p === 0 ? "дети корня ссылаются на корень" : `из link(${p}) = ${T[p].link} пробуем перейти по «${c}»`} → <b>${T[v].link}</b>${inh.length ? `; наследует выходы: ${inh.join(", ")}` : ""}.`, draw([v, T[v].link], null, v),
          firstL ? "Ссылки считаем BFS-ом — по уровням: ссылка ведёт в вершину меньшей глубины, поэтому она уже посчитана." : undefined);
        firstL = false;
      }
      let v = 0; const found = [];
      text.split("").forEach((c, i) => {
        while (v && T[v].next[c] === undefined) v = T[v].link;
        v = T[v].next[c] ?? 0;
        T[v].out.forEach((p) => found.push(`${p}@${i - p.length + 1}`));
        F(`Текст[${i}] = «${c}»: состояние ${v}${T[v].out.length ? ` — найдено: <b>${T[v].out.join(", ")}</b>` : ""}.`, draw([v], [i]), i === 0 ? "Если перехода нет — идём по ссылкам, пока он не появится (или до корня). Выход вершины — все шаблоны, заканчивающиеся здесь, включая унаследованные по ссылкам." : undefined);
      });
      F(`Все вхождения: ${found.join(", ") || "нет"}. Построение O(Σ|P|·σ), поиск O(|T| + ответ).`, draw([]));
    },
  });

  def("manacher-s-algorithm", {
    kind: "радиусы палиндромов", input: "abacabaacaba", hint: "строка",
    run(inp, F) {
      const s = str(inp, "abacabaacaba", 14), n = s.length;
      const d1 = Array(n).fill(null), d2 = Array(n).fill(null);
      let l = 0, r = -1, mn = 0;
      const draw = (mode, i) => { const D1 = d1.slice(), D2 = d2.slice(), L = l, R = r; return (g) => {
        I.title(g, mode === 1 ? "d1[i] — число нечётных палиндромов с центром i; [l, r] — самый правый найденный" : "d2[i] — число чётных палиндромов с центром между i−1 и i");
        const m = {}; for (let t = L; t <= R; t++) m[t] = "hatch";
        if (i >= 0) { m[i] = "black"; const j = mode === 1 ? L + R - i : L + R - i + 1; if (i <= R && j >= 0 && j < n && j !== i) m[j] = "cross"; }
        const A = I.array(g, s.split(""), { y: 120, marks: m, label: "s", ranges: R >= L ? [[L, R, "[l, r]", 0]] : [] });
        if (i >= 0) { if (mode === 1 && D1[i]) { const k = D1[i] - 1; I.path(g, `M${A.left(i - k) + 3},100 Q${A.x(i)},40 ${A.left(i + k + 1) - 3},100`, { sw: 2.4 }); }
          if (mode === 2 && D2[i]) { const k = D2[i]; I.path(g, `M${A.left(i - k) + 3},100 Q${A.left(i)},40 ${A.left(i + k) - 3},100`, { sw: 2.4 }); } }
        I.array(g, D1.map((v) => (v === null ? "" : v)), { y: 250, label: "d1" });
        I.array(g, D2.map((v) => (v === null ? "" : v)), { y: 330, label: "d2" });
      }; };
      F("Сначала нечётные палиндромы: для каждого центра i ищем наибольший радиус.", draw(1, -1),
        "Наивно — O(n²): расширяемся от каждого центра. Манакер переиспользует уже найденный палиндром [l, r]: внутри него картина симметрична, и радиус в зеркальной точке даёт нижнюю оценку.");
      for (let i = 0; i < n; i++) {
        const mir = i <= r, st = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1); let k = st;
        while (i - k >= 0 && i + k < n && s[i - k] === s[i + k]) k++;
        d1[i] = k; if (i + k - 1 > r) { l = i - k + 1; r = i + k - 1; }
        F(`d1, i = ${i}: ${mir ? `зеркальная позиция (крест) даёт старт ${st}; ` : "вне [l, r] — старт 1; "}дорасширяем → d1 = <b>${k}</b>.`, draw(1, i),
          mir && st === r - i + 1 && !(mn++) ? "Если зеркальный палиндром упирается в край [l, r], дальше r мы ничего не знаем — сравниваем вручную. Каждое такое сравнение сдвигает r." : undefined);
      }
      l = 0; r = -1;
      F("Теперь чётные палиндромы (центр между символами) — то же самое со сдвигом на 1.", draw(2, -1),
        "Можно не писать d2 отдельно: вставить '#' между символами (a#b#a…) — тогда все палиндромы нечётные. Здесь показан классический вариант с двумя массивами.");
      for (let i = 0; i < n; i++) {
        const mir = i <= r, st = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1); let k = st;
        while (i + k < n && i - k - 1 >= 0 && s[i + k] === s[i - k - 1]) k++;
        d2[i] = k; if (i + k - 1 > r) { l = i - k; r = i + k - 1; }
        F(`d2, i = ${i}: ${mir ? `зеркало даёт старт ${st}; ` : "старт 0; "}дорасширяем → d2 = <b>${k}</b>${k ? ` — палиндром «${s.slice(i - k, i + k)}»` : ""}.`, draw(2, i));
      }
      const tot = d1.reduce((a, b) => a + b, 0) + d2.reduce((a, b) => a + b, 0);
      F(`Всего палиндромных подстрок: Σd1 + Σd2 = ${tot}. Как в Z-функции, r только растёт: O(n).`, draw(1, -1));
    },
  });

  def("lyndon-factorization-and-minimal-cyclic-shift", {
    kind: "Дюваль", input: "abaabaabbabaab", hint: "строка",
    run(inp, F) {
      const s = str(inp, "abaabaabbabaab", 14), n = s.length, facts = [];
      const draw = (i, j, k) => { const fs = facts.slice(); return (g) => {
        I.title(g, "Разложение Линдона: s = w₁ ≥ w₂ ≥ … , каждое wᵢ строго меньше всех своих циклических сдвигов");
        const m = {}; fs.forEach(([a, b], t) => { for (let x = a; x < b; x++) m[x] = t % 2 ? "dots" : "hatch"; });
        const ptr = {}; if (j >= 0 && j < n) ptr[j] = "j"; if (k >= 0 && k < n) ptr[k] = k === j ? "j,k" : "k";
        I.array(g, s.split(""), { y: 130, marks: m, ptr, top: i >= 0 && i < n ? { [i]: "i" } : {} });
        I.text(g, I.W / 2, 330, "слова: " + (fs.map(([a, b]) => s.slice(a, b)).join(" | ") || "—"), { size: 16, bold: true });
      }; };
      F("Слово Линдона — строка, которая строго меньше любого своего циклического сдвига. Например, «aab» (сдвиги «aba», «baa» больше), а «aba» — нет.", draw(-1, -1, -1),
        "Теорема: любая строка единственным образом разбивается на невозрастающую последовательность слов Линдона. Алгоритм Дюваля находит это разбиение за O(n) и O(1) памяти.");
      F("Дюваль держит три указателя: i — начало необработанной части, j — следующий символ, k — символ, с которым сравниваем (k = j − длина текущего периода).", draw(0, 1, 0),
        "Часть s[i..j) имеет вид w w … w w', где w — слово Линдона, а w' — его префикс. Сравнивая s[j] с s[k], решаем: продолжить период, начать более длинное слово или зафиксировать копии w.");
      let i = 0, first = true;
      while (i < n) {
        let j = i + 1, k = i;
        while (j < n && s[k] <= s[j]) {
          F(`s[k=${k}] = «${s[k]}» ${s[k] < s[j] ? "<" : "="} s[j=${j}] = «${s[j]}»: ${s[k] < s[j] ? "строка s[i..j] сама стала словом Линдона — k = i" : "период повторяется — k++"}.`, draw(i, j, k),
            first ? "Если s[j] > s[k], то вся s[i..j] — слово Линдона (оно меньше своих сдвигов). Если равно — продолжаем повторять период." : undefined);
          first = false; if (s[k] < s[j]) k = i; else k++; j++;
        }
        const len = j - k, start = i;
        while (i <= k) { facts.push([i, i + len]); i += len; }
        F(`${j < n ? `s[k] = «${s[k]}» > s[j] = «${s[j]}» — ` : "Конец строки — "}фиксируем ${Math.round((i - start) / len)} копи${(i - start) / len === 1 ? "ю" : "и"} слова «${s.slice(start, start + len)}» (длина ${len}).`, draw(i, -1, -1));
      }
      facts.forEach(([a, b], t) => {
        const w = s.slice(a, b), rots = range(w.length).slice(1).map((x) => w.slice(x) + w.slice(0, x));
        F(`Проверка: «${w}» ${rots.length ? `< всех сдвигов (${rots.slice(0, 4).join(", ")}${rots.length > 4 ? ", …" : ""})` : "— один символ, слово Линдона"}${t ? `; и «${s.slice(...facts[t - 1])}» ≥ «${w}»` : ""}.`, draw(-1, -1, -1));
      });
      const ss = s + s; let best = 0;
      for (let x = 1; x < n; x++) if (ss.slice(x, x + n) < ss.slice(best, best + n)) best = x;
      F(`Минимальный циклический сдвиг строки: начинается с позиции ${best} — «${ss.slice(best, best + n)}».`, (g) => {
        I.title(g, "Минимальный циклический сдвиг = Дюваль на s + s");
        I.array(g, ss.split(""), { y: 150, marks: Object.fromEntries(range(n).map((t) => [best + t, "hatch"])), cw: Math.min(34, 760 / ss.length), size: 11 });
      }, "Запускаем Дюваля на s + s и берём начало последнего слова, которое начинается в первой половине. Это O(n) вместо O(n²) перебора всех сдвигов.");
    },
  });

  def("main-lorentz-all-tandem-repeats", {
    kind: "разделяй и властвуй", input: "abaababaabaab", hint: "строка",
    run(inp, F) {
      const s = str(inp, "abaababaabaab", 14), n = s.length;
      const tandems = (l, r, m) => { const res = []; for (let a = l; a < r; a++) for (let len = 1; a + 2 * len <= r; len++) if (s.slice(a, a + len) === s.slice(a + len, a + 2 * len) && a < m && a + 2 * len > m) res.push([a, len]); return res; };
      const draw = (l, r, m, found, hlOne) => (g) => {
        I.title(g, "Тандемный повтор — подстрока вида uu. Ищем повторы, пересекающие середину отрезка");
        const mk = {}; for (let t = l; t < r; t++) mk[t] = "dots";
        if (hlOne) { const [a, len] = hlOne; for (let t = a; t < a + len; t++) mk[t] = "hatch"; for (let t = a + len; t < a + 2 * len; t++) mk[t] = "cross"; }
        const A = I.array(g, s.split(""), { y: 110, marks: mk });
        if (m >= 0) I.line(g, A.left(m), 80, A.left(m), 170, { sw: 3, dash: true });
        found.slice(0, 7).forEach(([a, len], k) => { const y = 210 + k * 30; I.path(g, `M${A.left(a) + 3},${y} L${A.left(a + len) - 2},${y}`, { sw: 5 }); I.path(g, `M${A.left(a + len) + 2},${y} L${A.left(a + 2 * len) - 3},${y}`, { sw: 5, dash: "4 3" }); I.text(g, A.left(a + 2 * len) + 8, y, s.slice(a, a + len) + "·" + s.slice(a + len, a + 2 * len), { anchor: "start", size: 12, bold: true }); });
      };
      F("Тандемный повтор — две одинаковые половинки подряд: «abab» = «ab»·«ab». Их может быть O(n²), поэтому выдают группами.", draw(0, n, -1, []),
        "Main–Lorentz: делим строку пополам, рекурсивно решаем половины, а повторы, пересекающие середину, ищем отдельно. Для них центр (граница между u и u) лежит либо в левой, либо в правой половине; длины совпадений считаются z-функциями.");
      let total = 0, first = true; const all = [];
      (function go(l, r) {
        if (r - l < 2) return; const m = (l + r) >> 1; const f = tandems(l, r, m); total += f.length; all.push(...f);
        F(`Отрезок [${l}, ${r}), середина ${m}: ${f.length ? `повторы через середину: ${f.slice(0, 5).map(([a, len]) => s.slice(a, a + 2 * len)).join(", ")}${f.length > 5 ? ", …" : ""}` : "повторов через середину нет"}.`, draw(l, r, m, f),
          first ? "Для фиксированной длины половины k и центра слева от середины: z-функция правой части даёт, сколько символов совпадает после середины, z-функция развёрнутой левой — до неё. Если сумма ≥ k, есть целая группа повторов — отрезок начал." : undefined);
        first = false;
        if (f.length) { const best = f.reduce((a, b) => (b[1] > a[1] ? b : a)); F(`Самый длинный из них: «${s.slice(best[0], best[0] + best[1])}»·«${s.slice(best[0] + best[1], best[0] + 2 * best[1])}» с позиции ${best[0]}.`, draw(l, r, m, [best], best)); }
        go(l, m); go(m, r);
      })(0, n);
      F("База рекурсии: отрезок длины 1 не содержит повторов. Каждый повтор посчитан ровно один раз — на том уровне, где его впервые разрезала середина.", draw(0, n, -1, []),
        "Повтор uu лежит в каком-то отрезке рекурсии целиком и пересекает его середину — на самом глубоком таком уровне. На более мелких уровнях он уже разрезан, на более крупных — середина в другом месте, поэтому дубликатов нет.");
      F(`Всего тандемных повторов: ${total}. Сложность O(n log n) — log n уровней, на каждом O(n) z-функций.`, draw(0, n, -1, all.sort((a, b) => b[1] - a[1]).slice(0, 7)));
    },
  });

  def("palindromic-tree", {
    kind: "eertree", input: "abacaba", hint: "строка (до 10)",
    run(inp, F) {
      const s = str(inp, "abacaba", 10);
      const T = [{ len: -1, link: 0, next: {}, lab: "−1", cnt: 0 }, { len: 0, link: 0, next: {}, lab: "0", cnt: 0 }]; let last = 1;
      const chainOf = (v, i) => { const tried = []; while (true) { tried.push(v); const L = T[v].len; if (i - L - 1 >= 0 && s[i - L - 1] === s[i]) return [v, tried]; v = T[v].link; } };
      const draw = (hl, showCnt) => { const S = JSON.parse(JSON.stringify(T)); const H = [].concat(hl); return (g) => {
        I.title(g, "Вершина — различный палиндром; ребро c: из X в cXc; пунктир — суффиксная ссылка");
        const mk = (v) => ({ id: v, label: v < 2 ? S[v].lab : S[v].pal, fill: H.includes(v) ? "black" : undefined, sub: showCnt && v > 1 ? "×" + S[v].cnt : "", ch: Object.entries(S[v].next).map(([c, u]) => ({ ...mk(u), edgeLabel: c })), square: v < 2 });
        const root = { label: "", ch: [mk(0), mk(1)], fill: "none" };
        I.tree(g, root, { x: 20, y: 30, w: I.W - 40, h: 360, r: 17, size: 10 });
        const nodes = {}; V.walk(root, (n) => { if (n.id !== undefined) nodes[n.id] = n; });
        S.forEach((q, v) => { if (v > 1) curveLink(g, nodes[v], nodes[q.link], { bend: 30 }); });
      }; };
      F("Два корня: «−1» (воображаемый, для нечётных) и «0» (пустой, для чётных). Невидимая вершина сверху только для рисунка.", draw(-1),
        "У строки длины n не больше n различных палиндромов: каждый новый символ добавляет максимум один новый — самый длинный палиндромный суффикс. Дерево хранит их все.");
      for (let i = 0; i < s.length; i++) {
        const c = s[i], [v, tried] = chainOf(last, i);
        F(`s[${i}] = «${c}»: ищем палиндромный суффикс X, перед которым стоит «${c}». Пробуем по ссылкам: ${tried.map((t) => (t < 2 ? T[t].lab : "«" + T[t].pal + "»")).join(" → ")}.`, draw(tried),
          i === 0 ? "Корень «−1» подходит всегда: «c» + (строка длины −1) + «c» = просто «c». Так одиночные символы получаются без особых случаев." : undefined);
        if (T[v].next[c] !== undefined) { last = T[v].next[c]; T[last].cnt++; F(`Палиндром «${T[last].pal}» уже есть — новых вершин нет.`, draw(last)); continue; }
        const u = T.length; const pal = v === 0 ? c : c + (T[v].pal || "") + c;
        T.push({ len: T[v].len + 2, next: {}, pal, link: 1, cnt: 1 });
        if (T[u].len > 1) { const [w] = chainOf(T[v].link, i); T[u].link = T[w].next[c]; }
        T[v].next[c] = u; last = u;
        F(`Новая вершина «${pal}» (длина ${T[u].len}); её ссылка — на «${T[T[u].link].pal ?? T[T[u].link].lab}» (следующий палиндромный суффикс).`, draw(u));
      }
      F("Число вхождений: сейчас у каждой вершины — сколько раз она была самым длинным палиндромным суффиксом.", draw(-1, true),
        "Каждое вхождение палиндрома — это суффикс какого-то самого длинного палиндромного суффикса. Поэтому проталкиваем счётчики по ссылкам, от длинных к коротким (в порядке, обратном созданию).");
      for (let v = T.length - 1; v > 1; v--) { const L = T[v].link; if (L > 1) { T[L].cnt += T[v].cnt; F(`«${T[v].pal}» ×${T[v].cnt} → добавляем к ссылке «${T[L].pal}»: теперь ×${T[L].cnt}.`, draw([v, L], true)); } }
      F(`Различных палиндромов: ${T.length - 2}. Построение O(n) амортизированно.`, draw(-1, true));
    },
  });

  def("trie-and-binary-trie", {
    kind: "бор", input: "5 9 12 3 14 7 | 6, 10, 1", hint: "числа 0..15 | x через запятую: max(x XOR a)",
    run(inp, F) {
      const [a0, x0] = inp.split("|"); const xs = nums(a0, [5, 9, 12, 3, 14, 7]).map((v) => Math.max(0, Math.min(15, Math.floor(v)))).slice(0, 8);
      const qs = (x0 || "6").split(",").map((t) => nums(t)[0]).filter((v) => v !== undefined).map((v) => Math.max(0, Math.min(15, Math.floor(v)))).slice(0, 3);
      const B = 4, root = { ch: {}, c: 0 };
      const draw = (path) => { const conv = (n, b, pre) => ({ label: b === undefined ? "∅" : b, fill: path.has(pre) ? "black" : n.end ? "hatch" : undefined, sub: n.end ? "=" + parseInt(pre, 2) : "", ch: ["0", "1"].filter((k) => n.ch[k]).map((k) => conv(n.ch[k], k, pre + k)) }); const t = conv(JSON.parse(JSON.stringify(root)), undefined, ""); return (g) => { I.title(g, "Двоичный бор: путь от старшего бита к младшему"); I.tree(g, t, { x: 30, y: 60, w: I.W - 60, h: 330, r: 16 }); }; };
      F(`Будем хранить числа ${xs.join(", ")} в двоичном боре по ${B} бита и отвечать на запросы max(x XOR a).`, draw(new Set()),
        "Бор (trie) — дерево, где путь от корня читает строку по символам. Двоичный бор читает число по битам от старшего. Вставка, поиск и удаление — O(длины).");
      for (const v of xs) { let n = root; const b = v.toString(2).padStart(B, "0"); for (const c of b) n = n.ch[c] = n.ch[c] || { ch: {} }; n.end = true; F(`Вставка ${v} = ${b}₂: идём по битам, создавая недостающие вершины.`, draw(new Set(range(B + 1).map((k) => b.slice(0, k))))); }
      qs.forEach((x, qi) => {
        let n = root, pre = "", res = 0; const path = new Set([""]);
        const xb = x.toString(2).padStart(B, "0");
        for (let i = 0; i < B; i++) { const want = xb[i] === "1" ? "0" : "1"; const go = n.ch[want] ? want : Object.keys(n.ch)[0]; if (go === want) res |= 1 << (B - 1 - i); pre += go; path.add(pre); n = n.ch[go];
          F(`x = ${x} = ${xb}₂, бит ${B - 1 - i} = ${xb[i]}: хотим противоположный (${want}) — ${go === want ? "есть, в XOR будет 1" : "нет, идём по " + go + ", в XOR будет 0"}.`, draw(new Set(path)),
            qi === 0 && i === 0 ? "Жадность верна: 1 в старшем бите дороже, чем все младшие биты вместе (2^k > 2^k − 1). Поэтому на каждом уровне выбираем противоположный бит, если можно." : undefined); }
        F(`max(${x} XOR a) = <b>${res}</b>, лучший a = ${parseInt(pre, 2)}.`, draw(path));
      });
      F("Обычный бор строк устроен так же, только детей до 26. С счётчиками в вершинах — число строк с префиксом, k-я строка, удаление.", draw(new Set()));
    },
  });

  def("expression-parsing", {
    kind: "два стека", input: "(3 + 4) * 2 - 18 / (2 + 1) ^ 2 + 7 * (5 - 2)", hint: "выражение: + − * / ^ и скобки",
    run(inp, F) {
      const toks = (inp.match(/\d+|[-+*/^()]/g) || []).slice(0, 28);
      const prio = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 }, right = { "^": true };
      const vals = [], ops = [];
      const apply = () => { const o = ops.pop(), b = vals.pop(), a = vals.pop(); const r = o === "+" ? a + b : o === "-" ? a - b : o === "*" ? a * b : o === "/" ? Math.trunc(a / b) : Math.pow(a, b); vals.push(r); return `${a} ${o} ${b} = ${r}`; };
      const cw = Math.min(40, 780 / Math.max(1, toks.length));
      const draw = (i) => { const Vs = vals.slice(), Os = ops.slice(); return (g) => {
        I.title(g, "Сортировочная станция: стек чисел и стек операций");
        I.array(g, toks, { y: 70, cw, marks: i >= 0 ? { [i]: "black" } : {}, idx: false, size: 12 });
        I.stack(g, Vs.map(String), { x: 220, y: 440, w: 110, h: 34, label: "числа" });
        I.stack(g, Os, { x: 490, y: 440, w: 110, h: 34, label: "операции" });
      }; };
      F("Читаем выражение слева направо. Числа — в один стек, операции — в другой. Операцию выполняем, когда ясно, что её операнды готовы.", draw(-1),
        "Приоритеты: ^ (3, правоассоциативна) > * / (2) > + − (1). Перед тем как положить операцию, выполняем из стека все с большим приоритетом (и с равным — если новая левоассоциативна).");
      let firstOp = true;
      toks.forEach((t, i) => {
        if (/\d/.test(t)) { vals.push(+t); F(`Число ${t} — в стек чисел.`, draw(i)); }
        else if (t === "(") { ops.push(t); F("«(» — в стек операций: она отгораживает всё, что внутри скобок.", draw(i)); }
        else if (t === ")") { const done = []; while (ops.length && ops[ops.length - 1] !== "(") done.push(apply()); ops.pop(); F(`«)»: выполняем операции до «(»: ${done.join("; ") || "—"}, убираем «(».`, draw(i)); }
        else { const done = []; while (ops.length && ops[ops.length - 1] !== "(" && (prio[ops[ops.length - 1]] > prio[t] || (prio[ops[ops.length - 1]] === prio[t] && !right[t]))) done.push(apply()); ops.push(t);
          F(`«${t}» (приоритет ${prio[t]}): ${done.length ? "сначала выполняем: " + done.join("; ") + "; " : "в стеке нет более сильных операций; "}кладём «${t}».`, draw(i), firstOp && done.length ? "Выполнить операцию = снять два числа, применить, положить результат. Порядок важен: верхнее число — правый операнд." : undefined);
          if (done.length) firstOp = false; }
      });
      while (ops.length) { const d = apply(); F(`Выражение кончилось — выполняем оставшуюся операцию: ${d}.`, draw(-1)); }
      F(`Результат <b>${vals[0]}</b>. Каждый токен кладётся и снимается один раз — O(n).`, draw(-1),
        "Унарный минус — отдельная операция с наивысшим приоритетом (распознаётся, если перед «−» нет числа или стоит «(»). Тот же алгоритм без вычислений даёт обратную польскую запись.");
    },
  });
})();

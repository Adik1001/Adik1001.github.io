// Router, sidebar, section page and the step player.
(function () {
  const TB = window.TB, I = window.Ink;
  const all = [];
  TB.forEach((c, ci) => c.sections.forEach((s, si) => all.push({ ...s, ci, si, ch: c })));
  const byId = Object.fromEntries(all.map((s) => [s.id, s]));
  const $ = (q) => document.querySelector(q);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const chNum = (c) => c.title.match(/^\d+/)?.[0] ?? "";
  const chName = (c) => c.title.replace(/^\d+\.\s*/, "");

  // ---------- sidebar
  const openCh = new Set(); // chapters the reader has expanded; all start collapsed
  function sidebar(filter = "") {
    const f = filter.trim().toLowerCase();
    const cur = location.hash.replace(/^#\/?/, "");
    let h = "";
    TB.forEach((c) => {
      const items = c.sections.filter((s) => !f || s.title.toLowerCase().includes(f) || s.en.toLowerCase().includes(f));
      if (!items.length) return;
      const k = chNum(c), open = f || openCh.has(k);
      h += `<div class="chap${open ? "" : " closed"}" data-ch="${k}"><div class="ch" role="button" tabindex="0" aria-expanded="${open ? "true" : "false"}"><span class="n">${k}</span><span class="cn">${esc(chName(c))}</span><span class="cc">${items.length}</span><span class="car" aria-hidden="true"></span></div><ul>`;
      for (const s of items) h += `<li><a href="#${s.id}" class="${s.id === cur ? "on" : ""}">${esc(s.title)}${V.has(s.id) ? "" : '<span class="nv">текст</span>'}</a></li>`;
      h += "</ul></div>";
    });
    $("#side").innerHTML = h || '<p style="padding:0 18px">Ничего не найдено.</p>';
    $("#side").querySelectorAll(".ch").forEach((e) => {
      const toggle = () => { const box = e.parentElement, k = box.dataset.ch, closed = box.classList.toggle("closed"); e.setAttribute("aria-expanded", closed ? "false" : "true"); if (!f) closed ? openCh.delete(k) : openCh.add(k); };
      e.onclick = toggle; e.onkeydown = (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); toggle(); } };
    });
    const on = $("#side a.on"); if (on && !f) on.scrollIntoView({ block: "nearest" });
  }

  // ---------- home
  // cover art: a segment tree answering range queries, as an isometric scene that changes every few seconds
  const HV = [5, 2, 7, 1, 4, 6, 3, 8], HQ = [[1, 5], [0, 3], [2, 6], [4, 7], [3, 3]];
  function hero(q) {
    const g = I.scene();
    const [ql, qr] = HQ[q % HQ.length];
    const t = V.segTree(0, 7, (l, r) => HV.slice(l, r + 1).reduce((a, b) => a + b, 0));
    V.walk(t, (n) => { if (n.l >= ql && n.r <= qr) n.fill = "hatch"; else if (n.r >= ql && n.l <= qr) n.fill = "dots"; });
    V.walk(t, (n) => { for (const c of n.ch || []) if (c && n.fill === "hatch") c.fill = "light"; });
    V.walk(t, (n) => { if (n.l === ql && n.r >= qr && n.fill === "dots") n.fill = "dots"; });
    I.tree(g, t, { x: 60, y: 40, w: 700, h: 280, r: 26, size: 16 });
    const marks = {}; for (let i = ql; i <= qr; i++) marks[i] = "black";
    I.array(g, HV, { x: 50, y: 400, cw: 90, ch: 52, idx: false, marks });
    I.caption(g, `сумма на [${ql}, ${qr}] = ${HV.slice(ql, qr + 1).reduce((a, b) => a + b, 0)}`);
    return g;
  }
  let heroTimer = null;
  function heroStart() {
    const st = $("#heroStage"); if (!st) return;
    const iso = Iso.create(st);
    iso.load(HQ.map((_, q) => hero(q)));
    let q = 0; iso.show(0, { fresh: true });
    clearInterval(heroTimer);
    heroTimer = setInterval(() => { if (!st.isConnected) return clearInterval(heroTimer); q = (q + 1) % HQ.length; iso.show(q, { ms: 700 }); }, 2800);
  }

  function home() {
    const nVis = all.filter((s) => V.has(s.id)).length;
    const nDeep = all.filter((s) => V.has(s.id) && (V.frames(s.id) || []).some((f) => f.more)).length;
    const pick = ["segment-tree", "dijkstra", "prefix-function-kmp-automaton-periods", "convex-hull-trick-linecontainer-and-monotone-deq", "disjoint-set-union", "knapsack", "maximum-flow-dinic", "suffix-array-and-lcp-array", "lowest-common-ancestor", "fast-fourier-transform", "z-function", "longest-increasing-subsequence"].filter((id) => byId[id]);
    const mq = pick.map((id) => `<span>${esc(byId[id].title.replace(/\s*\(.*$/, ""))}</span>`).join("");
    let h = `<section class="hero"><div>
        <div class="kick">ICPC team notebook · визуальный индекс</div>
        <h1>Алго<span class="r">—</span><br>ритмы<br><span class="o">в движении</span></h1>
        <p>${all.length} разделов: два объяснения — простое и теоретическое, код на C++ и пошаговая изометрическая анимация (не меньше 20 шагов), где каждый важный шаг разобран подробно.</p>
        <div class="cta"><a class="pillgo" href="#segment-tree"><span class="ar">→</span>Начать с дерева отрезков</a><a class="ghost" href="#about">Как читать схемы</a></div></div>
      <div class="heroart"><div class="herostage" id="heroStage"></div></div></section>
      <div class="hstats"><div><b>${TB.length}</b><span>глав</span></div><div><b>${all.length}</b><span>разделов</span></div><div><b>${nVis}</b><span>анимаций</span></div><div><b>${nDeep}</b><span>с разбором шагов</span></div></div>
      <div class="marquee" aria-hidden="true"><div class="mtrack">${mq}${mq}</div></div>
      <div class="idxhead"><div><div class="kick">Индекс</div><h2>Содержание</h2></div><p>Двенадцать глав — от базовых техник до потоков и геометрии. Внутри каждой — разделы с анимацией; «текст» — справочные разделы без пошагового алгоритма.</p></div>`;
    TB.forEach((c) => {
      h += `<div class="chrow"><div class="num">${chNum(c).padStart(2, "0")}</div><div><h3>${esc(chName(c))}</h3><div class="cnt">${c.sections.length} разделов</div></div><ol>`;
      c.sections.forEach((s, k) => (h += `<li><small>${String(k + 1).padStart(2, "0")}</small><a href="#${s.id}">${esc(s.title)}</a></li>`));
      h += "</ol></div>";
    });
    h += `<footer class="foot"><div class="big">TEAMBOOK<i>/01</i></div><small>Алгоритмы для олимпиад и ICPC — по шагам, простыми словами и с формулами.</small></footer>`;
    $("#main").innerHTML = h;
    heroStart();
    document.title = "TEAMBOOK/01 — алгоритмы в движении";
  }

  function about() {
    $("#main").innerHTML = `<div class="about"><div class="kick">02 · О проекте</div><h1>Как читать<br>схемы<i>.</i></h1><div class="prose">
      <p>Над каждым разделом — плашка <b>«Зачем это нужно»</b>: какую проблему решает приём и в каких задачах он встречается. Дальше два объяснения рядом: <b>«для чайников»</b> — на простом языке, с бытовыми аналогиями и без формул, и <b>«теория»</b> — определения, формулы, доказательство идеи и сложность. Ниже — код на C++ и пошаговая изометрическая анимация.</p>
      <p><b>Слева</b> — сцена из брусков: ячейки массивов лежат на подносе с индексами, вершины графов стоят на полу, деревья и графики функций стоят вертикально. Между шагами бруски переезжают, активный поднимается и подсвечивается красным, новые падают сверху, рёбра прорисовываются.</p>
      <p><b>Справа</b> — история шага: короткий заголовок, объяснение и, на важных шагах, блок <b>«Разбор шага»</b> — почему алгоритм делает именно это, какой инвариант держится, где обычно ошибаются. Такие шаги отмечены красной точкой на шкале шагов.</p>
      <p>Обозначения: <b>красный</b> — текущий элемент, <b>штриховка</b> — обрабатывается или входит в ответ, <b>точки</b> — уже обработано, <b>пунктир</b> — удалённое или рассматриваемое.</p>
      <p>Управление: <kbd>←</kbd>/<kbd>→</kbd> — шаг, <kbd>Пробел</kbd> — воспроизведение, <kbd>/</kbd> — поиск. Во многих разделах можно ввести свои данные под шкалой шагов.</p></div></div>`;
    document.title = "О проекте · TEAMBOOK/01";
  }

  // ---------- section page
  let timer = null;
  function page(s) {
    const c = s.ch, idx = all.indexOf(s), prev = all[idx - 1], next = all[idx + 1];
    const spec = V.spec(s.id);
    const codes = s.code.map((code, k) => {
      const ls = code.split("\n").map((l, i) => `<span class="l" data-n="${i + 1}">${l || " "}</span>`).join("");
      return `<div class="card"><h3><span>Код${s.code.length > 1 ? " " + (k + 1) : ""} · C++</span><span class="codehead"><button class="btn" data-copy="${k}">Копировать</button><button class="btn" data-fold="${k}">Свернуть</button></span></h3><pre class="code" id="code${k}">${ls}</pre></div>`;
    }).join("");
    const note = facts(s.html);
    const head = `<div class="lhead"><div><div class="kick">${esc(chName(c))} · ${String(s.si + 1).padStart(2, "0")}/${String(c.sections.length).padStart(2, "0")}</div><h1>${esc(s.title)}</h1><div class="en">${esc(s.en)}</div></div>
        <a class="chip" href="#"><span class="b">${chNum(c).padStart(2, "0")}</span><div><b>${esc(chName(c))}</b><small>раздел ${s.si + 1} из ${c.sections.length}</small></div></a></div>`;
    const ex = (window.EX || {})[s.id] || {};
    const wy = (window.WHY || {})[s.id];
    const why = wy ? `<div class="why"><span class="wl">Зачем<br>это нужно</span><div class="wt"><p>${wy[0]}</p>${wy[1] ? `<div class="wu"><b>Где пригодится:</b> ${wy[1]}</div>` : ""}</div></div>` : "";
    const theory = `<section class="explain">
        <div class="excol easy"><div class="exh"><span class="exn">A</span><div><b>Объяснение для чайников</b><small>простыми словами, без формул</small></div></div><div class="read">${ex.easy || ""}</div></div>
        <div class="excol theo"><div class="exh"><span class="exn">B</span><div><b>Теория</b><small>определения, формулы, сложность</small></div></div><div class="read">${ex.theory || ""}${s.html ? `<div class="notes"><div class="nh">Коротко для контеста</div>${s.html}</div>` : ""}</div></div>
      </section>`;
    const pager = `<div class="pager">${prev ? `<a href="#${prev.id}"><small>← назад</small><span>${esc(prev.title)}</span></a>` : "<span></span>"}
        ${next ? `<a class="next" href="#${next.id}"><small>далее →</small><span>${esc(next.title)}</span></a>` : "<span></span>"}</div>`;
    $("#main").innerHTML = !spec ? `${head}${why}${theory}<div class="textonly">${codes}</div>${pager}` : `
      <div class="lesson">
        <div class="lmain">
          ${head}
          ${why}
          <div class="card stagecard">
            <div class="stage fill" id="stage"></div><div class="corner"></div>

          </div>
          <div class="card stepper"><div class="shead"><span>Шаги алгоритма</span><div class="controls">
              <button class="btn" id="bFirst" title="В начало">⏮</button><button class="btn" id="bPrev" title="Назад (←)">◀</button>
              <button class="btn dark" id="bPlay" title="Пуск (пробел)">▶ Пуск</button><button class="btn" id="bNext" title="Вперёд (→)">▶</button>
              <button class="btn" id="bLast" title="В конец">⏭</button><span class="count" id="cnt"></span>
              <span class="speed">скорость <input type="range" id="spd" min="200" max="2400" step="100" value="1200" style="direction:rtl"></span></div><span class="keys"><kbd>←</kbd><kbd>→</kbd> для перехода · <b id="scount"></b></span></div>
            <div class="srow"><button class="btn sarrow" id="tPrev" aria-label="Предыдущий шаг">‹</button><div class="strack" id="strack"><div class="srail" id="tl"></div></div><button class="btn sarrow" id="tNext" aria-label="Следующий шаг">›</button></div></div>
          ${spec.input ? `<div class="card inputbar"><label for="inp">Свои данные</label><input id="inp" value="${esc(spec.input)}"><button class="btn dark" id="bRun">Применить</button><button class="btn" id="bReset">Сброс</button>${spec.hint ? `<div class="hint">${spec.hint}</div>` : ""}</div>` : ""}
        </div>
        <aside class="lside">
          <div class="card stepcard">
            <div class="sctop"><span id="slab">Шаг</span><span class="pill">${esc(spec.kind || "алгоритм")}</span></div>
            <h2 id="stitle"></h2>
            <div class="txt" id="stxt"></div>
            <div class="deep" id="sdeep"></div>
            ${note ? `<div class="note"><span class="ni">!</span><div><div class="nh">Сложность и требования</div>${note}</div></div>` : ""}
            <div class="nav"><button class="btn" id="sPrev">←</button><button class="pillgo" id="sNext"><span class="ar">→</span><span class="t">Далее</span></button></div>
          </div>
          ${codes.replace('class="card"', 'class="card codecard"')}
          <div class="card legend"><h3><span>Обозначения</span></h3><ul>
            <li><i class="sw red"></i>текущий элемент</li><li><i class="sw hatch"></i>обрабатывается / входит в ответ</li>
            <li><i class="sw dots"></i>уже обработано</li><li><i class="sw white"></i>обычный элемент</li></ul></div>
        </aside>
      </div>${theory}${pager}`;
    document.title = s.title + " · TEAMBOOK/01";
    $("#main").querySelectorAll("[data-copy]").forEach((b) => (b.onclick = () => {
      const el = $("#code" + b.dataset.copy), done = (t) => { b.textContent = t; setTimeout(() => (b.textContent = "Копировать"), 1600); };
      const fallback = () => { const r = document.createRange(); r.selectNodeContents(el); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); done("Выделено — Ctrl+C"); };
      try { navigator.clipboard.writeText(el.innerText).then(() => done("Скопировано"), fallback); } catch (e) { fallback(); }
    }));
    $("#main").querySelectorAll("[data-fold]").forEach((b) => (b.onclick = () => { const e = $("#code" + b.dataset.fold); const h = e.style.display === "none"; e.style.display = h ? "" : "none"; b.textContent = h ? "Свернуть" : "Развернуть"; }));
    if (!spec) { window.scrollTo(0, 0); return; }
    player(s.id, spec);
    window.scrollTo(0, 0);
  }

  // "Время / Память / Требования" lines from the teambook text, shown as a note next to the steps
  function facts(html) {
    const out = [];
    for (const k of ["Время", "Память", "Требования"]) {
      const m = html.match(new RegExp("<strong>" + k + ":?</strong>:?\\s*([\\s\\S]*?)(?:<br\\s*/?>|</p>)"));
      if (m) out.push(`<div><b>${k}:</b> ${m[1].trim()}</div>`);
    }
    return out.join("");
  }

  // short step title for the stepper: the caption up to its first full stop / colon / dash
  function stepLabel(t) {
    const s = String(t).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    const m = s.match(/^(.{6,40}?)[.:;—!?](\s|$)/);
    const l = m ? m[1] : s;
    return l.length > 38 ? l.slice(0, 36).replace(/\s+\S*$/, "") + "…" : l;
  }

  function player(id, spec) {
    let fr = [], i = 0, playing = false;
    const iso = Iso.create($("#stage"));
    function build(f) {
      const g = I.scene();
      try { f.draw(g); } catch (e) { console.error(e); I.caption(g, "ошибка рисования: " + e.message); }
      return g;
    }
    function load(input) {
      try { fr = V.frames(id, input); } catch (e) { console.error(e); fr = [{ t: "Не удалось разобрать ввод: " + esc(e.message) + ". Проверьте формат.", draw: (g) => I.caption(g, "ошибка ввода") }]; }
      if (!fr.length) fr = [{ t: "Пустой ввод.", draw: () => {} }];
      iso.load(fr.map(build));
      $("#tl").innerHTML = fr.map((f, k) => `<button class="sitem${f.more ? " deep" : ""}" data-k="${k}"><span class="snum">${k + 1}</span><span class="slab">${esc(stepLabel(f.t))}</span></button>`).join("");
      $("#tl").querySelectorAll(".sitem").forEach((e) => (e.onclick = () => { stop(); go(+e.dataset.k); }));
      i = 0; stop(); show(true);
    }
    function show(fresh) {
      iso.show(i, { fresh, ms: Math.min(650, Math.max(380, +$("#spd").value * 0.5)) });
      const lab = stepLabel(fr[i].t), plain = fr[i].t.replace(/<[^>]+>/g, "");
      $("#stitle").textContent = lab;
      let rest = fr[i].t;
      if (!lab.endsWith("…") && plain.startsWith(lab)) { let n = 0, j = 0; while (j < rest.length && n < lab.length) { if (rest[j] === "<") j = rest.indexOf(">", j) + 1; else { j++; n++; } } rest = rest.slice(j).replace(/^(<\/[^>]+>)*\s*[.:;—!?]?\s*/, ""); }
      $("#stxt").innerHTML = rest.replace(/^[a-zа-яё]/, (ch) => ch.toUpperCase());
      $("#sdeep").innerHTML = fr[i].more ? `<div class="dh">Разбор шага</div>${fr[i].more}` : "";
      $("#slab").textContent = `шаг ${i + 1} / ${fr.length}`;
      $("#cnt").textContent = `${i + 1} / ${fr.length}`;
      $("#scount").textContent = `шаг ${i + 1} из ${fr.length}`;
      $("#bPrev").disabled = $("#sPrev").disabled = $("#bFirst").disabled = $("#tPrev").disabled = i === 0;
      $("#bNext").disabled = $("#sNext").disabled = $("#bLast").disabled = $("#tNext").disabled = i === fr.length - 1;
      const items = $("#tl").children;
      for (let k = 0; k < items.length; k++) items[k].className = "sitem" + (fr[k].more ? " deep" : "") + (k < i ? " done" : k === i ? " cur" : "");
      const cur = items[i], track = $("#strack");
      if (cur) $("#tl").style.transform = `translateX(${Math.min(0, track.clientWidth / 2 - (cur.offsetLeft + cur.offsetWidth / 2))}px)`;
      $("#sNext").querySelector(".t").textContent = i < fr.length - 1 ? "Далее: " + stepLabel(fr[i + 1].t) : "Готово";
    }
    function go(k) { const n = Math.max(0, Math.min(fr.length - 1, k)); if (n === i) return; i = n; show(false); }
    function stop() { playing = false; clearTimeout(timer); $("#bPlay").textContent = "▶ Пуск"; }
    function tick() { if (!playing) return; if (i >= fr.length - 1) return stop(); go(i + 1); timer = setTimeout(tick, +$("#spd").value); }
    $("#bPlay").onclick = () => { if (playing) return stop(); if (i >= fr.length - 1) { i = 0; show(true); } playing = true; $("#bPlay").textContent = "⏸ Пауза"; timer = setTimeout(tick, 500); };
    $("#bPrev").onclick = $("#sPrev").onclick = $("#tPrev").onclick = () => { stop(); go(i - 1); };
    $("#bNext").onclick = $("#sNext").onclick = $("#tNext").onclick = () => { stop(); go(i + 1); };
    $("#bFirst").onclick = () => { stop(); go(0); };
    $("#bLast").onclick = () => { stop(); go(fr.length - 1); };
    if ($("#bRun")) {
      $("#bRun").onclick = () => load($("#inp").value);
      $("#bReset").onclick = () => { $("#inp").value = spec.input; load(spec.input); };
      $("#inp").onkeydown = (e) => { if (e.key === "Enter") load($("#inp").value); e.stopPropagation(); };
    }
    keyHandler = (e) => {
      if (e.target.tagName === "INPUT") return;
      if (e.key === "ArrowRight") { stop(); go(i + 1); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { stop(); go(i - 1); e.preventDefault(); }
      else if (e.key === " ") { $("#bPlay").click(); e.preventDefault(); }
    };
    load(spec.input);
  }
  let keyHandler = null;
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && e.target.tagName !== "INPUT") { e.preventDefault(); $("#q").focus(); return; }
    keyHandler && keyHandler(e);
  });

  function route() {
    clearTimeout(timer); keyHandler = null;
    const id = location.hash.replace(/^#\/?/, "");
    $("#side").classList.remove("open");
    if (byId[id]) openCh.add(chNum(byId[id].ch));
    if (!id) home(); else if (id === "about") about(); else if (byId[id]) page(byId[id]); else home();
    sidebar($("#q").value);
  }
  $("#q").addEventListener("input", (e) => sidebar(e.target.value));
  $("#q").addEventListener("keydown", (e) => { if (e.key === "Enter") { const a = $("#side li a"); if (a) location.hash = a.getAttribute("href"); } });
  $("#menuBtn").onclick = () => $("#side").classList.toggle("open");
  window.addEventListener("hashchange", route);
  route();
})();

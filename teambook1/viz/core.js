// Registry of visualizations + small helpers shared by the chapter files.
(function () {
  const REG = {};
  const I = window.Ink;

  // spec: { input: "default text", hint: "format", run(input, F) }  F(caption, draw(g))
  function def(id, spec) { REG[id] = typeof spec === "function" ? { run: spec } : spec; }

  function frames(id, input) {
    const spec = REG[id]; if (!spec) return null;
    const out = [];
    const F = (t, draw, more) => out.push({ t, draw, more });
    spec.run(input === undefined ? spec.input : input, F);
    // "Разбор шага": deeper notes attached to the steps that need them (viz/deep.js)
    for (const r of NOTES[id] || []) {
      let used = 0;
      out.forEach((f, i) => {
        if (f.more || (r.once !== false && used)) return;
        const plain = String(f.t).replace(/<[^>]+>/g, "");
        const hit = r.at === "first" ? i === 0 : r.at === "last" ? i === out.length - 1 : typeof r.at === "number" ? i === r.at : r.m ? plain.match(r.m) : null;
        if (!hit) return;
        f.more = typeof r.more === "function" ? r.more(hit, plain, i, out) : r.more;
        used++;
      });
    }
    return out;
  }
  const NOTES = {};
  function note(id, rules) { (NOTES[id] = NOTES[id] || []).push(...rules); }

  // ---- parsing helpers
  const nums = (s, d) => { const a = String(s || "").split(/[\s,;]+/).filter((x) => x !== "").map(Number).filter((x) => !isNaN(x)); return a.length ? a : d || []; };
  const clamp = (a, n) => a.slice(0, n);
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const range = (a, b) => (b === undefined ? Array.from({ length: Math.max(0, a) }, (_, i) => i) : Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i));

  // circle layout of n nodes
  function circ(n, cx = I.W / 2, cy = 240, r = 170, start = -Math.PI / 2) {
    return range(n).map((i) => ({ x: cx + r * Math.cos(start + (2 * Math.PI * i) / n), y: cy + r * Math.sin(start + (2 * Math.PI * i) / n), label: i }));
  }
  // positions from a list of [x,y] in a 0..100 square scaled into the drawing area
  function place(ps, o = {}) {
    const x0 = o.x ?? 70, y0 = o.y ?? 50, w = o.w ?? 520, h = o.h ?? 360;
    return ps.map(([x, y], i) => ({ x: x0 + (x / 100) * w, y: y0 + (y / 100) * h, label: o.labels ? o.labels[i] : i }));
  }
  // parse edges "0-1:4 1-2 ..." -> [{u,v,w}]
  function edges(s) {
    return String(s).split(/[\s,;]+/).filter(Boolean).map((t) => { const m = t.match(/^(\d+)[-\>]+(\d+)(?::(-?\d+))?$/); return m ? { u: +m[1], v: +m[2], w: m[3] !== undefined ? +m[3] : undefined } : null; }).filter(Boolean);
  }
  // build a binary tree object over [l,r] for segment-tree like drawings
  function segTree(l, r, info, depthMax = 99, d = 0) {
    const n = { l, r, label: info(l, r), ch: [] };
    if (l < r && d < depthMax) { const m = (l + r) >> 1; n.ch = [segTree(l, m, info, depthMax, d + 1), segTree(m + 1, r, info, depthMax, d + 1)]; }
    return n;
  }
  function walk(n, f) { f(n); (n.ch || []).forEach((c) => c && walk(c, f)); }
  // a tree given parent array -> nested object
  function fromParent(par, labelFn) {
    const nodes = par.map((_, i) => ({ id: i, label: labelFn ? labelFn(i) : i, ch: [] }));
    let root = null;
    par.forEach((p, i) => { if (p < 0) root = nodes[i]; else nodes[p].ch.push(nodes[i]); });
    return { root, nodes };
  }
  // panel text block (multi-line, left aligned)
  function lines(g, x, y, arr, o = {}) { arr.forEach((s, i) => I.text(g, x, y + i * (o.lh || 22), s, { anchor: o.anchor || "start", size: o.size || 15, bold: o.bold, serif: o.serif, sans: o.sans })); }

  // forest from a parent array (par[i] == i or -1 means root); marks: {i: fill}; draws trees side by side
  function forest(g, par, o = {}) {
    const n = par.length, isRoot = (i) => par[i] === i || par[i] < 0;
    const kids = range(n).map(() => []);
    range(n).forEach((i) => { if (!isRoot(i)) kids[par[i]].push(i); });
    const mk = (i) => ({ id: i, label: o.label ? o.label(i) : i, fill: (o.marks || {})[i], sub: o.sub ? o.sub(i) : undefined, edgeBold: (o.bold || {})[i], ch: kids[i].map(mk) });
    const roots = range(n).filter(isRoot).map(mk);
    const leaves = (t) => (t.ch.length ? t.ch.reduce((a, c) => a + leaves(c), 0) : 1);
    const depth = (t) => 1 + Math.max(0, ...t.ch.map(depth));
    const total = roots.reduce((a, t) => a + leaves(t), 0), D = Math.max(...roots.map(depth));
    const x0 = o.x ?? 30, w = o.w ?? I.W - 60, y0 = o.y ?? 60, h = o.h ?? 300;
    let cx = x0;
    for (const t of roots) {
      const tw = (w * leaves(t)) / total, d = depth(t);
      I.tree(g, t, { x: cx, y: y0, w: tw, h: d > 1 ? (h * (d - 1)) / Math.max(1, D - 1) : 0, r: o.r || 17 });
      cx += tw;
    }
    // arrow heads pointing to parents are implied: edges drawn plain
    return roots;
  }

  window.V = { note, forest, def, frames, has: (id) => !!REG[id], spec: (id) => REG[id], nums, clamp, copy, range, circ, place, edges, segTree, walk, fromParent, lines };
})();

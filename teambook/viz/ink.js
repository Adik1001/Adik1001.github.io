// Ink: the drawing kit every visualization calls. It no longer paints pixels: each call adds
// "actors" (blocks, trays, edges, labels, tags) to a scene, laid out in a flat 820×500 plan.
// viz/iso.js turns scenes into isometric 3D and animates actors from one step to the next.
(function () {
  const W = 820, H = 500;

  function scene() { return { items: [], hud: [], flags: {}, seq: {} }; }
  const gid = (g, kind) => { g.seq[kind] = (g.seq[kind] || 0) + 1; return kind + g.seq[kind]; };
  const add = (g, o) => { g.items.push(o); return o; };
  const fillOf = (f) => (f === undefined || f === null || f === "" ? "white" : f);

  // ---- path data parser (M L H V Q C Z, absolute) → list of sub-polylines
  function parsePath(d) {
    const tk = String(d).match(/[MLQCHVZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
    const subs = []; let cur = null, i = 0, cmd = "", px = 0, py = 0;
    const n = () => +tk[i++];
    while (i < tk.length) {
      if (/[a-z]/i.test(tk[i])) cmd = tk[i++].toUpperCase();
      else if (!cmd || cmd === "Z") { i++; continue; }
      if (cmd === "Z") { if (cur) cur.closed = true; cur = null; continue; }
      if (cmd === "M") { px = n(); py = n(); cur = { p: [[px, py]], closed: false }; subs.push(cur); cmd = "L"; continue; }
      if (!cur) { cur = { p: [[px, py]], closed: false }; subs.push(cur); }
      if (cmd === "L") { px = n(); py = n(); cur.p.push([px, py]); }
      else if (cmd === "H") { px = n(); cur.p.push([px, py]); }
      else if (cmd === "V") { py = n(); cur.p.push([px, py]); }
      else if (cmd === "Q") { const x1 = n(), y1 = n(), x2 = n(), y2 = n(); for (let k = 1; k <= 12; k++) { const t = k / 12, u = 1 - t; cur.p.push([u * u * px + 2 * u * t * x1 + t * t * x2, u * u * py + 2 * u * t * y1 + t * t * y2]); } px = x2; py = y2; }
      else if (cmd === "C") { const x1 = n(), y1 = n(), x2 = n(), y2 = n(), x3 = n(), y3 = n(); for (let k = 1; k <= 14; k++) { const t = k / 14, u = 1 - t; cur.p.push([u * u * u * px + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * py + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3]); } px = x3; py = y3; }
      else i++;
    }
    return subs.filter((s) => s.p.length && s.p.every((q) => isFinite(q[0]) && isFinite(q[1])));
  }

  // clip polylines to a rectangle (Liang–Barsky per segment)
  function clip(subs, [rx, ry, rw, rh]) {
    const out = [];
    for (const s of subs) {
      let cur = null;
      for (let k = 1; k < s.p.length; k++) {
        const [x1, y1] = s.p[k - 1], [x2, y2] = s.p[k], dx = x2 - x1, dy = y2 - y1;
        let t0 = 0, t1 = 1, ok = true;
        for (const [p, q] of [[-dx, x1 - rx], [dx, rx + rw - x1], [-dy, y1 - ry], [dy, ry + rh - y1]]) {
          if (p === 0) { if (q < 0) { ok = false; break; } }
          else { const r = q / p; if (p < 0) { if (r > t1) { ok = false; break; } if (r > t0) t0 = r; } else { if (r < t0) { ok = false; break; } if (r < t1) t1 = r; } }
        }
        if (!ok) { cur = null; continue; }
        const a = [x1 + dx * t0, y1 + dy * t0], b = [x1 + dx * t1, y1 + dy * t1];
        if (!cur || t0 > 0) { cur = { p: [a], closed: false }; out.push(cur); }
        cur.p.push(b);
        if (t1 < 1) cur = null;
      }
    }
    return out;
  }

  // ---- primitives
  function text(g, x, y, s, o = {}) {
    if (s === undefined || s === null || s === "") return null;
    return add(g, {
      k: "text", grp: o._grp || "text", x, y, s: String(s), size: o.size || 15, bold: !!o.bold, italic: !!o.italic,
      font: o.serif ? "serif" : o.sans ? "sans" : "mono", anchor: o.anchor || "middle", color: o.color || "#111", halo: !!o.halo, rotate: o.rotate || 0,
    });
  }
  function rect(g, x, y, w, h, o = {}) {
    if (!(w > 0 && h > 0)) return null;
    const f = o.fill === undefined ? "white" : o.fill;
    if (f === "none") return add(g, { k: "outline", grp: o._grp || "outline", pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], dash: !!o.dash, sw: o.sw ?? 1.4 });
    if (o.sw === 0) { if (f === "white" || f === "#fff") return null; return add(g, { k: "poly", grp: o._grp || "tile", pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill: f, sw: 0 }); }
    return add(g, { k: "plate", grp: o._grp || "plate", x, y, w, h, fill: f, dash: !!o.dash });
  }
  function box(g, x, y, w, h, label, o = {}) {
    if (!(w > 0 && h > 0)) return null;
    return add(g, { k: "cube", role: o._role || "box", grp: o._grp || "box", x, y, w, h, label: label === undefined || label === null ? "" : String(label), fill: fillOf(o.fill), size: o.size, i: o._i });
  }
  function line(g, x1, y1, x2, y2, o = {}) {
    return add(g, { k: "line", grp: o._grp || (o.color && /^#(e|d|c|9|8)/i.test(o.color) ? "faint" : "line"), pts: [[x1, y1], [x2, y2]], sw: o.sw || 1.6, dash: o.dash ? (o.dash === true ? [6, 5] : String(o.dash).split(/[ ,]+/).map(Number)) : null, arrow: !!o.arrow, gray: !!(o.color && o.color !== "#111" && o.color !== "#000") });
  }
  function path(g, d, o = {}) {
    const subs = typeof d === "string" ? parsePath(d) : d;
    if (!subs.length) return null;
    return add(g, { k: "path", grp: o._grp || "path", subs, fill: o.fill && o.fill !== "none" ? o.fill : null, sw: o.sw ?? 1.8, dash: o.dash ? (o.dash === true ? [6, 5] : String(o.dash).split(/[ ,]+/).map(Number)) : null, arrow: !!o.arrow, opacity: o.opacity ?? 1, gray: !!(o.color && o.color !== "#111") });
  }
  function circle(g, x, y, r, o = {}) {
    if (!(r > 0)) return null;
    const f = o.fill === undefined ? "white" : o.fill;
    if (f === "none") return add(g, { k: "ring", grp: o._grp || "ring", cx: x, cy: y, r, dash: !!o.dash, sw: o.sw || 1.8 });
    if (o.sw === 0 && (f === "white" || f === "#fff")) return null;
    if (r <= 12) return add(g, { k: "cube", role: "pt", grp: o._grp || "dot", x: x - r, y: y - r, w: 2 * r, h: 2 * r, label: "", fill: f });
    return add(g, { k: "disc", grp: o._grp || "disc", cx: x, cy: y, r, fill: f });
  }
  function node(g, x, y, label, o = {}) {
    const r = o.r || 18, grp = o._grp || "node";
    if (o.ring) add(g, { k: "ring", grp: grp + "-ring", cx: x, cy: y, r: r * 1.45, dash: true, sw: 1.4 });
    const c = add(g, { k: "cube", role: "node", grp, x: x - r, y: y - r, w: 2 * r, h: 2 * r, label: label === undefined || label === null ? "" : String(label), fill: fillOf(o.fill), size: o.size, i: o._i });
    if (o.top !== undefined && o.top !== null && o.top !== "") add(g, { k: "tag", grp: grp + "-tag", x, y: y - r, s: String(o.top), fill: "white", on: c });
    if (o.sub !== undefined && o.sub !== null && o.sub !== "") text(g, x, y + r + 13, o.sub, { size: 11, color: "#333", _grp: grp + "-sub" });
    return c;
  }
  function tag(g, x, y, s, o = {}) {
    add(g, { k: "tag", grp: o._grp || "tag", x, y, s: String(s), fill: o.fill || "white" });
    return String(s).length * (o.size ? o.size * 0.62 : 8) + 14;
  }
  function title(g, s) { if (s) g.hud.push({ k: "title", s: String(s) }); }
  function caption(g, s) { if (s) g.hud.push({ k: "caption", s: String(s) }); }
  function legend(g, items) { g.hud.push({ k: "legend", items: items.map(([f, s]) => [f, String(s)]) }); }

  // ---- structures
  function array(g, vals, o = {}) {
    const n = vals.length, grp = gid(g, "arr");
    const cw = o.cw || Math.min(56, (W - 80) / Math.max(n, 1)), chh = o.ch || 42;
    const x0 = o.x !== undefined ? o.x : (W - n * cw) / 2, y0 = o.y !== undefined ? o.y : 200;
    const marks = o.marks || {};
    add(g, { k: "tray", grp: grp + "-tray", x: x0 - 5, y: y0, w: n * cw + 10, h: chh, cw, n, x0, idx: o.idx === false ? null : vals.map((_, i) => String((o.base || 0) + i)) });
    for (let i = 0; i < n; i++) {
      const v = vals[i];
      add(g, { k: "cube", role: "cell", grp, i, x: x0 + i * cw + 2, y: y0 + 2, w: cw - 4, h: chh - 4, label: v === null || v === undefined ? "" : String(v), fill: fillOf(marks[i]), size: o.size });
    }
    if (o.label) text(g, x0 - 14, y0 + chh / 2, o.label, { anchor: "end", size: 14, serif: true, italic: true, _grp: grp + "-lab" });
    for (const k in o.ptr || {}) {
      const cx = x0 + +k * cw + cw / 2;
      line(g, cx, y0 + chh + 38, cx, y0 + chh + 8, { arrow: true, sw: 2, _grp: grp + "-ptr" });
      text(g, cx, y0 + chh + 50, o.ptr[k], { size: 13, bold: true, _grp: grp + "-ptrt" });
    }
    for (const k in o.top || {}) {
      const cx = x0 + +k * cw + cw / 2;
      add(g, { k: "tag", grp: grp + "-top", x: cx, y: y0 - 4, s: String(o.top[k]), fill: "black", anchorCell: true });
    }
    for (const r of o.ranges || []) {
      const [l, rr, lab, lvl] = r, yy = y0 + chh + 14 + (lvl || 0) * 18;
      const xa = x0 + l * cw + 3, xb = x0 + (rr + 1) * cw - 3;
      path(g, `M${xa},${yy - 6} L${xa},${yy} L${xb},${yy} L${xb},${yy - 6}`, { sw: 1.8, _grp: grp + "-rng" });
      if (lab) text(g, (xa + xb) / 2, yy + 11, lab, { size: 12, halo: true, _grp: grp + "-rngt" });
    }
    return { x: (i) => x0 + i * cw + cw / 2, x0, y0, cw, ch: chh, left: (i) => x0 + i * cw };
  }

  function bars(g, vals, o = {}) {
    g.flags.bars = true;
    const n = vals.length, x0 = o.x ?? 60, y0 = o.y ?? 60, w = o.w ?? W - 120, h = o.h ?? 300, grp = gid(g, "bars");
    const mx = Math.max(1, ...vals.map((v) => Math.abs(v))), hasNeg = vals.some((v) => v < 0);
    const base = hasNeg ? y0 + h / 2 : y0 + h, scale = (hasNeg ? h / 2 : h) / mx, bw = w / n;
    line(g, x0 - 6, base, x0 + w + 6, base, { sw: 1.4, _grp: grp + "-base" });
    const marks = o.marks || {};
    for (let i = 0; i < n; i++) {
      const v = vals[i], bh = Math.max(2, Math.abs(v) * scale);
      add(g, { k: "cube", role: "bar", grp, i, x: x0 + i * bw + 4, y: v >= 0 ? base - bh : base, w: bw - 8, h: bh, label: "", fill: fillOf(marks[i]) });
      text(g, x0 + i * bw + bw / 2, v >= 0 ? base - bh - 12 : base + bh + 12, v, { size: 12, bold: !!marks[i], _grp: grp + "-v" });
      if (o.idx !== false) text(g, x0 + i * bw + bw / 2, (hasNeg ? y0 + h : base) + 15, i, { size: 11, color: "#666", _grp: grp + "-i" });
    }
    return { x: (i) => x0 + i * bw + bw / 2, bw, x0, base, scale };
  }

  function niceStep(r) { const p = Math.pow(10, Math.floor(Math.log10(r / 6))); const m = r / 6 / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  function fmt(v) { return Math.abs(v) < 1e-9 ? "0" : Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(1); }

  function axes(g, o = {}) {
    g.flags.axes = true;
    const x0 = o.x ?? 60, y0 = o.y ?? 30, w = o.w ?? W - 100, h = o.h ?? H - 80;
    const [xa, xb] = o.xr || [0, 10], [ya, yb] = o.yr || [0, 10];
    const X = (x) => x0 + ((x - xa) / (xb - xa)) * w, Y = (y) => y0 + h - ((y - ya) / (yb - ya)) * h;
    add(g, { k: "panel", grp: gid(g, "panel"), x: x0 - 34, y: y0 - 14, w: w + 50, h: h + 34 });
    if (o.grid !== false) {
      const sx = o.step || niceStep(xb - xa), sy = o.stepY || niceStep(yb - ya);
      for (let x = Math.ceil(xa / sx) * sx; x <= xb + 1e-9; x += sx) line(g, X(x), y0, X(x), y0 + h, { color: "#e2e2e2", sw: 1, _grp: "grid" });
      for (let y = Math.ceil(ya / sy) * sy; y <= yb + 1e-9; y += sy) line(g, x0, Y(y), x0 + w, Y(y), { color: "#e2e2e2", sw: 1, _grp: "grid" });
      if (o.ticks !== false) {
        for (let x = Math.ceil(xa / sx) * sx; x <= xb + 1e-9; x += sx) text(g, X(x), y0 + h + 12, fmt(x), { size: 10, color: "#777", _grp: "tick" });
        for (let y = Math.ceil(ya / sy) * sy; y <= yb + 1e-9; y += sy) text(g, x0 - 6, Y(y), fmt(y), { size: 10, color: "#777", anchor: "end", _grp: "tick" });
      }
    }
    const ax = ya <= 0 && yb >= 0 ? Y(0) : y0 + h, ay = xa <= 0 && xb >= 0 ? X(0) : x0;
    line(g, x0, ax, x0 + w + 8, ax, { arrow: true, sw: 1.5, _grp: "axis" });
    line(g, ay, y0 + h, ay, y0 - 8, { arrow: true, sw: 1.5, _grp: "axis" });
    if (o.xl) text(g, x0 + w + 6, ax - 12, o.xl, { size: 13, italic: true, serif: true, anchor: "end", _grp: "axisl" });
    if (o.yl) text(g, ay + 8, y0 - 6, o.yl, { size: 13, italic: true, serif: true, anchor: "start", _grp: "axisl" });
    return { X, Y, x0, y0, w, h, xr: [xa, xb], yr: [ya, yb] };
  }

  function fn(g, A, f, o = {}) {
    const [a, b] = o.dom || A.xr, n = o.n || 240; const subs = []; let cur = null;
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n, y = f(x);
      if (!isFinite(y) || y < A.yr[0] - (A.yr[1] - A.yr[0]) || y > A.yr[1] + (A.yr[1] - A.yr[0])) { cur = null; continue; }
      if (!cur) { cur = { p: [], closed: false }; subs.push(cur); }
      cur.p.push([A.X(x), A.Y(y)]);
    }
    const cl = clip(subs, [A.x0, A.y0, A.w, A.h]);
    if (cl.length) path(g, cl, { sw: o.sw || 2, dash: o.dash, color: o.color, _grp: o._grp || "fn" });
    if (o.label) { const lx = o.lx !== undefined ? o.lx : b - (b - a) * 0.08, ly = f(lx); if (isFinite(ly)) text(g, A.X(lx), Math.max(A.y0 + 8, Math.min(A.y0 + A.h - 8, A.Y(ly) - 12)), o.label, { size: 12, italic: true, serif: true, halo: true, _grp: "fnlab" }); }
  }
  function pt(g, A, x, y, o = {}) {
    const r = o.r || 5, X = A.X(x), Y = A.Y(y);
    if (!isFinite(X) || !isFinite(Y)) return;
    add(g, { k: "cube", role: "pt", grp: o._grp || "pt", x: X - r, y: Y - r, w: 2 * r, h: 2 * r, label: "", fill: o.fill || "black" });
    if (o.label !== undefined && o.label !== "") text(g, X + (o.dx || 10), Y + (o.dy || -10), o.label, { size: o.size || 12, anchor: "start", halo: true, bold: o.bold, _grp: "ptlab" });
  }
  function seg(g, A, x1, y1, x2, y2, o = {}) { return line(g, A.X(x1), A.Y(y1), A.X(x2), A.Y(y2), o); }
  function poly(g, A, ps, o = {}) {
    const p = ps.map((q) => [A.X(q[0]), A.Y(q[1])]).filter((q) => isFinite(q[0]) && isFinite(q[1]));
    if (p.length < 2) return null;
    return path(g, [{ p, closed: !o.open }], { ...o, _grp: o._grp || "poly" });
  }

  function tree(g, root, o = {}) {
    g.flags.tree = true;
    const grp = gid(g, "tree");
    const x0 = o.x ?? 30, y0 = o.y ?? 50, w = o.w ?? W - 60, h = o.h ?? H - 110;
    let leaves = 0, depth = 0;
    (function walk(n, d) { n._d = d; depth = Math.max(depth, d); const c = (n.ch || []).filter(Boolean); if (!c.length) n._l = leaves++; c.forEach((k) => walk(k, d + 1)); })(root, 0);
    const lx = (i) => x0 + (leaves <= 1 ? w / 2 : (i + 0.5) * (w / leaves));
    (function pos(n) { const c = (n.ch || []).filter(Boolean); if (!c.length) n._x = lx(n._l); else { c.forEach(pos); n._x = (c[0]._x + c[c.length - 1]._x) / 2; } n._y = y0 + (depth ? (n._d * h) / depth : 0); })(root);
    const r = o.r || Math.min(20, Math.max(11, w / leaves / 2.6));
    (function edges(n) { for (const c of (n.ch || []).filter(Boolean)) { line(g, n._x, n._y, c._x, c._y, { sw: c.edgeBold ? 3.4 : 1.6, dash: c.edgeDash, _grp: grp + "-e" }); if (c.edgeLabel !== undefined) text(g, (n._x + c._x) / 2 + 8, (n._y + c._y) / 2, c.edgeLabel, { size: 11, halo: true, anchor: "start", _grp: grp + "-el" }); edges(c); } })(root);
    let k = 0;
    (function nodes(n) {
      if (o.boxes) {
        const bw = o.bw || r * 2.6;
        add(g, { k: "cube", role: "node", grp: grp, i: k++, x: n._x - bw / 2, y: n._y - r, w: bw, h: 2 * r, label: n.label === undefined || n.label === null ? "" : String(n.label), fill: fillOf(n.fill), size: o.size || 12 });
        if (n.sub !== undefined) text(g, n._x, n._y + r + 12, n.sub, { size: 10, color: "#555", _grp: grp + "-sub" });
        if (n.top !== undefined) add(g, { k: "tag", grp: grp + "-tag", x: n._x, y: n._y - r, s: String(n.top), fill: "white" });
      } else node(g, n._x, n._y, n.label, { r, fill: n.fill, sub: n.sub, top: n.top, ring: n.ring, size: o.size, _grp: grp, _i: k++ });
      (n.ch || []).filter(Boolean).forEach(nodes);
    })(root);
    return root;
  }

  function graph(g, nodes, edges, o = {}) {
    g.flags.graph = true;
    const r = o.r || 18, grp = gid(g, "graph");
    for (const e of edges) {
      const a = nodes[e.u], b = nodes[e.v]; if (!a || !b) continue;
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      const sx = a.x + ux * r, sy = a.y + uy * r, ex = b.x - ux * (r + 2), ey = b.y - uy * (r + 2);
      const sw = e.bold ? 3.6 : e.thin ? 1 : 1.7;
      let mx = (sx + ex) / 2, my = (sy + ey) / 2;
      if (e.curve) {
        const cx = mx - uy * e.curve, cy = my + ux * e.curve;
        path(g, `M${sx},${sy} Q${cx},${cy} ${ex},${ey}`, { sw, dash: e.dash, arrow: e.dir, color: e.gray ? "#999" : null, _grp: grp + "-e" });
        mx = (sx + 2 * cx + ex) / 4; my = (sy + 2 * cy + ey) / 4;
      } else line(g, sx, sy, ex, ey, { sw, dash: e.dash, arrow: e.dir, color: e.gray ? "#999" : null, _grp: grp + "-e" });
      const lab = e.label !== undefined ? e.label : e.w;
      if (lab !== undefined && lab !== null && lab !== "") {
        const ox = e.curve ? 0 : -uy * 12, oy = e.curve ? 0 : ux * 12;
        text(g, mx + ox, my + oy, String(lab), { size: 12, bold: e.bold, halo: true, _grp: grp + "-w" });
      }
    }
    nodes.forEach((n, i) => n && node(g, n.x, n.y, n.label !== undefined ? n.label : i, { r: n.r || r, fill: n.fill, sub: n.sub, top: n.top, ring: n.ring, _grp: grp, _i: i }));
  }

  function table(g, cells, o = {}) {
    const R = cells.length, C = R ? cells[0].length : 0, grp = gid(g, "tab");
    const cw = o.cw || Math.min(52, (W - 120) / Math.max(C, 1)), chh = o.ch || Math.min(38, (H - 120) / Math.max(R, 1));
    const x0 = o.x !== undefined ? o.x : (W - C * cw) / 2 + (o.rowHead ? 14 : 0), y0 = o.y !== undefined ? o.y : 70;
    const marks = o.marks || {};
    let k = 0;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const v = cells[r][c], m = marks[r + "," + c];
      add(g, { k: "cube", role: "tile", grp, i: k++, x: x0 + c * cw + 1, y: y0 + r * chh + 1, w: cw - 2, h: chh - 2, label: v === null || v === undefined ? "" : String(v), fill: fillOf(m || o.fillFn?.(r, c, v)), size: o.size });
    }
    (o.colHead || []).forEach((hd, c) => text(g, x0 + c * cw + cw / 2, y0 - 12, hd, { size: 12, color: "#444", bold: true, _grp: grp + "-ch" }));
    (o.rowHead || []).forEach((hd, r) => text(g, x0 - 8, y0 + r * chh + chh / 2, hd, { size: 12, color: "#444", anchor: "end", bold: true, _grp: grp + "-rh" }));
    if (o.corner) text(g, x0 - 8, y0 - 12, o.corner, { size: 11, color: "#777", anchor: "end", italic: true, _grp: grp + "-c" });
    return { x: (c) => x0 + c * cw + cw / 2, y: (r) => y0 + r * chh + chh / 2, x0, y0, cw, ch: chh };
  }

  function stack(g, vals, o = {}) {
    g.flags.stack = true;
    const x = o.x ?? 700, yb = o.y ?? 420, cw = o.w ?? 70, chh = o.h ?? 30, grp = gid(g, "stack");
    add(g, { k: "outline", grp: grp + "-box", pts: [[x - 6, yb + 6], [x - 6, yb - Math.max(vals.length, 1) * chh - 10], [x + cw + 6, yb - Math.max(vals.length, 1) * chh - 10], [x + cw + 6, yb + 6]], dash: true, sw: 1 });
    vals.forEach((v, i) => add(g, { k: "cube", role: "box", grp, i, x, y: yb - (i + 1) * chh, w: cw, h: chh - 2, label: String(v), fill: fillOf((o.marks || {})[i]), size: 13 }));
    if (o.label) text(g, x + cw / 2, yb + 18, o.label, { size: 13, serif: true, italic: true, _grp: grp + "-l" });
  }

  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  window.Ink = { W, H, scene, parsePath, text, rect, box, line, path, circle, node, tag, title, caption, array, bars, axes, fn, pt, seg, poly, tree, graph, table, stack, legend, rng };
})();

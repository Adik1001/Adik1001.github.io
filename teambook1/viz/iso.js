// Iso: renders Ink scenes as isometric black-and-white 3D on a canvas and animates between steps.
// Actors keep their identity from step to step (by group + label or position), so blocks slide to new
// places, rise when they become active, new blocks drop in, edges draw themselves, labels cross-fade.
(function () {
  const W = 820, H = 500;
  const BASIS = {
    floor: { u: [0.93, 0.27], v: [-0.52, 0.5] }, // things lie on a floor, like a board game
    wall: { u: [0.95, 0.27], v: [-0.62, 0.36] }, // trees, bars, stacks stand up; the floor is below them
    board: { u: [0.98, 0.15], v: [-0.55, 0.33] }, // plots: a gentler turn so the numbers stay readable
  };
  // TEAMBOOK/01: Swiss grotesk everywhere ("serif" requests are mapped to the same grotesk), one red accent
  const FONT = { serif: '"Inter Tight", "Helvetica Neue", Arial, sans-serif', sans: '"Inter Tight", "Helvetica Neue", Arial, sans-serif', mono: '"JetBrains Mono", Consolas, monospace' };
  const STY = {
    white: { top: "#ffffff", front: "#f3f3f3", side: "P:hatch", ink: "#111" },
    light: { top: "#f1f1f1", front: "#e9e9e9", side: "P:hatchL", ink: "#777" },
    gray: { top: "#d6d6d6", front: "#c9c9c9", side: "P:hatch", ink: "#111" },
    hatch: { top: "P:hatchT", front: "#ffffff", side: "#1b1b1b", ink: "#111" },
    cross: { top: "P:cross", front: "#ffffff", side: "#1b1b1b", ink: "#111" },
    dots: { top: "P:dots", front: "#f7f7f7", side: "P:hatch", ink: "#111" },
    vert: { top: "P:vert", front: "#ffffff", side: "P:hatch", ink: "#111" },
    black: { top: "#ff3d1f", front: "#e5341a", side: "P:red", ink: "#ffffff" }, // the active element is red
    ink: { top: "#151515", front: "#2b2b2b", side: "P:inv", ink: "#ffffff" },
  };
  const lumOf = (c) => { let h = String(c).replace("#", ""); if (h.length === 3) h = h.split("").map((x) => x + x).join(""); if (!/^[0-9a-f]{6}$/i.test(h)) return 0.9; const n = parseInt(h, 16); return (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255; };
  const styleKey = (f) => (STY[f] ? f : f === "#111" || f === "#000" ? "black" : f === "#fff" ? "white" : lumOf(f) < 0.35 ? "black" : lumOf(f) < 0.88 ? "gray" : "white");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeBack = (t) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

  // ---------- layout: pick floor/wall per visualization and one camera for all of its steps
  function layout(scenes) {
    const f = {};
    for (const s of scenes) Object.assign(f, s.flags);
    const mode = f.tree || f.axes || f.bars || f.stack ? "wall" : "floor";
    let bottom = 0;
    for (const s of scenes) for (const o of s.items) { const b = bottomOf(o); if (isFinite(b)) bottom = Math.max(bottom, b); }
    const L = { mode, B: BASIS[mode === "wall" && f.axes && !f.tree && !f.stack ? "board" : mode], Hb: bottom + 8 };
    const d = viewDir(L.B); L.depth = (U, V, Z) => U * d[0] + V * d[1] + Z * d[2];
    // camera: fit everything any step will show; texts are sized in screen units, so fit twice
    const top = 40, bot = 40, side = 14;
    const fit = (x0, y0, x1, y1) => Math.min(1.45, (W - 2 * side) / (x1 - x0 || 1), (H - top - bot) / (y1 - y0 || 1));
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const grow = (q) => { if (!isFinite(q[0]) || !isFinite(q[1])) return; x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); };
    for (const s of scenes) for (const o of s.items) if (o.k !== "text") for (const p of extentPts(L, o)) grow(proj(L, p));
    if (x0 > x1) { x0 = -100; x1 = 100; y0 = -100; y1 = 100; }
    let k = fit(x0, y0, x1, y1);
    for (let pass = 0; pass < 2; pass++) {
      for (const s of scenes) for (const o of s.items) if (o.k === "text") {
        const q = proj(L, plane(L, o.x, o.y)), px = Math.max(10, o.size * clamp(k, 0.9, 1.25)), w = (String(o.s).length * px * 0.58) / k, h = px / k;
        const a = o.anchor === "start" ? [0, w] : o.anchor === "end" ? [-w, 0] : [-w / 2, w / 2];
        grow([q[0] + a[0], q[1] - h / 2]); grow([q[0] + a[1], q[1] + h / 2]);
      }
      k = fit(x0, y0, x1, y1);
    }
    L.bbox = [x0, y0, x1, y1];
    fitTo(L, W, H);
    return L;
  }
  // place the picture in a viewport of vw × vh logical units (the stage may be wider or taller than 820 × 500)
  function fitTo(L, vw, vh) {
    const [x0, y0, x1, y1] = L.bbox, top = 44, bot = 44, side = 18;
    const k = Math.min(1.6, (vw - 2 * side) / (x1 - x0 || 1), (vh - top - bot) / (y1 - y0 || 1));
    L.vw = vw; L.vh = vh; L.k = k; L.ox = vw / 2 - ((x0 + x1) / 2) * k; L.oy = top + (vh - top - bot) / 2 - ((y0 + y1) / 2) * k;
  }
  function viewDir(B) { const b = -B.u[0] / B.v[0], c = B.u[1] + b * B.v[1]; return [1, b, c]; }
  const proj = (L, [U, V, Z]) => [U * L.B.u[0] + V * L.B.v[0], U * L.B.u[1] + V * L.B.v[1] - Z];
  function bottomOf(o) {
    if (o.k === "cube" || o.k === "tray" || o.k === "plate" || o.k === "panel") return o.y + o.h;
    if (o.pts) return Math.max(...o.pts.map((p) => p[1]));
    if (o.subs) return Math.max(...o.subs.flatMap((s) => s.p.map((p) => p[1])));
    if (o.k === "ring" || o.k === "disc") return o.cy + o.r;
    if (o.k === "text") return o.y + 6;
    return -Infinity;
  }

  // ---------- flat actor → world geometry
  function cubeDims(L, o) {
    const m = Math.min(o.w, o.h), lift = o.lift ?? (o.fill === "black" ? 1 : 0), drop = o.drop || 0;
    if (L.mode === "floor") {
      const ht = o.role === "tile" ? 9 : o.role === "pt" ? Math.max(6, o.w) : clamp(m * 0.8, 12, 44);
      const base = (o.role === "cell" ? 8 : 0) + lift * (o.role === "tile" ? 10 : 16) + drop;
      return { U0: o.x, U1: o.x + o.w, V0: o.y, V1: o.y + o.h, Z0: base, Z1: base + ht * (o.grow ?? 1) };
    }
    const dep = o.role === "tile" ? 10 : o.role === "pt" ? Math.max(6, o.w) : clamp(m * 0.85, 12, 44);
    const V0 = lift * 14;
    return { U0: o.x, U1: o.x + o.w, V0, V1: V0 + dep * (o.grow ?? 1), Z0: L.Hb - (o.y + o.h) + drop, Z1: L.Hb - o.y + drop };
  }
  const plane = (L, x, y, off = 0.6) => (L.mode === "floor" ? [x, y, off] : [x, off, L.Hb - y]);
  function extentPts(L, o) {
    if (o.k === "cube") { const d = cubeDims(L, { ...o, lift: 1 }); return [[d.U0, d.V0, d.Z0], [d.U1, d.V1, d.Z1], [d.U0, d.V1, d.Z0], [d.U1, d.V0, d.Z1], [d.U1, d.V1, d.Z0]]; }
    if (o.k === "tray" || o.k === "plate" || o.k === "panel") return [[o.x, o.y], [o.x + o.w, o.y], [o.x, o.y + o.h], [o.x + o.w, o.y + o.h]].map((p) => plane(L, p[0], p[1]));
    if (o.pts) return o.pts.map((p) => plane(L, p[0], p[1]));
    if (o.subs) return o.subs.flatMap((s) => s.p.map((p) => plane(L, p[0], p[1])));
    if (o.k === "ring" || o.k === "disc") return [[o.cx - o.r, o.cy], [o.cx + o.r, o.cy], [o.cx, o.cy - o.r], [o.cx, o.cy + o.r]].map((p) => plane(L, p[0], p[1]));
    if (o.k === "tag") return [plane(L, o.x, o.y, 0).map((v, i) => v + (i === 2 ? 40 : 0))];
    return [];
  }

  // ---------- matching actors between two steps
  function groups(items) { const m = new Map(); for (const o of items) { if (!m.has(o.grp)) m.set(o.grp, []); m.get(o.grp).push(o); } return m; }
  function match(A, B) {
    const pairs = [];
    const ga = groups(A), gb = groups(B);
    for (const [g, bs] of gb) {
      const as = ga.get(g) || [];
      const isCube = bs[0].k === "cube";
      let done = false;
      if (isCube && as.length) {
        const la = as.map((o) => o.label), lb = bs.map((o) => o.label);
        const uniq = (l) => l.every((x) => x !== "") && new Set(l).size === l.length;
        if (uniq(la) && uniq(lb)) {
          const ia = new Map(as.map((o) => [o.label, o])), over = lb.filter((x) => ia.has(x)).length;
          if (over >= 0.5 * Math.max(as.length, bs.length)) {
            const used = new Set();
            for (const b of bs) { const a = ia.get(b.label); if (a) used.add(a); pairs.push([a || null, b]); }
            for (const a of as) if (!used.has(a)) pairs.push([a, null]);
            done = true;
          }
        }
      }
      if (!done) { for (let i = 0; i < Math.max(as.length, bs.length); i++) pairs.push([as[i] || null, bs[i] || null]); }
    }
    for (const [g, as] of ga) if (!gb.has(g)) for (const a of as) pairs.push([a, null]);
    return pairs;
  }
  const lerpPts = (P, Q, t) => P.map((p, i) => [lerp(p[0], Q[i][0], t), lerp(p[1], Q[i][1], t)]);
  function mix(a, b, t) {
    const out = { ...b };
    if (b.k === "cube" || b.k === "tray" || b.k === "plate" || b.k === "panel") for (const f of ["x", "y", "w", "h"]) out[f] = lerp(a[f], b[f], t);
    if (b.k === "cube") {
      const la = a.fill === "black" ? 1 : 0, lb = b.fill === "black" ? 1 : 0;
      out.lift = lerp(la, lb, t) + (a.fill !== b.fill ? Math.sin(Math.PI * t) * 0.45 : 0);
      out.fill = t < 0.5 ? a.fill : b.fill;
      if (a.label !== b.label) return [{ ...out, label: t < 0.5 ? a.label : b.label, labelAlpha: Math.abs(1 - 2 * t) }];
      return [out];
    }
    if (b.k === "ring" || b.k === "disc") { for (const f of ["cx", "cy", "r"]) out[f] = lerp(a[f], b[f], t); return [out]; }
    if (b.pts) { if (a.pts.length === b.pts.length) { out.pts = lerpPts(a.pts, b.pts, t); return [out]; } return [{ ...a, alpha: 1 - t }, { ...b, alpha: t }]; }
    if (b.subs) {
      if (a.subs.length === b.subs.length && a.subs.every((s, i) => s.p.length === b.subs[i].p.length)) { out.subs = b.subs.map((s, i) => ({ closed: s.closed, p: lerpPts(a.subs[i].p, s.p, t) })); return [out]; }
      return [{ ...a, alpha: 1 - t }, { ...b, alpha: t }];
    }
    if (b.k === "text" || b.k === "tag") {
      if (a.s === b.s) { out.x = lerp(a.x, b.x, t); out.y = lerp(a.y, b.y, t); return [out]; }
      return [{ ...a, alpha: 1 - t }, { ...b, alpha: t, pop: t }];
    }
    return [out];
  }
  function enter(b, t) {
    if (b.k === "cube") return { ...b, alpha: clamp(t * 1.6, 0, 1), drop: (1 - easeOut(t)) * 70 };
    if (b.k === "line" || b.k === "path") return { ...b, draw: easeOut(t), alpha: 1 };
    if (b.k === "tag") return { ...b, alpha: t, pop: easeBack(t) };
    return { ...b, alpha: t };
  }
  const leave = (a, t) => (a.k === "cube" ? { ...a, alpha: 1 - t, grow: Math.max(0.05, 1 - t) } : { ...a, alpha: 1 - t });

  // ---------- canvas renderer
  function patterns(ctx) {
    const mk = (w, bg, fg, f) => { const c = document.createElement("canvas"); c.width = c.height = w; const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, w, w); g.strokeStyle = g.fillStyle = fg; f(g, w); return ctx.createPattern(c, "repeat"); };
    const diag = (lw) => (g, w) => { g.lineWidth = lw; g.beginPath(); for (const o of [-w, 0, w]) { g.moveTo(o, w); g.lineTo(o + w, 0); } g.stroke(); };
    return {
      hatch: mk(6, "#fff", "#111", diag(1.3)), red: mk(6, "#ff3d1f", "#8f1d0b", diag(1.3)), hatchL: mk(6, "#fff", "#bbb", diag(1.1)), inv: mk(6, "#111", "#fff", diag(1)),
      hatchT: mk(7, "#fff", "#111", diag(1.4)),
      cross: mk(7, "#fff", "#111", (g, w) => { diag(1.1)(g, w); g.beginPath(); for (const o of [-w, 0, w]) { g.moveTo(o, 0); g.lineTo(o + w, w); } g.stroke(); }),
      dots: mk(6, "#fff", "#111", (g) => { g.beginPath(); g.arc(3, 3, 1.1, 0, 7); g.fill(); }),
      vert: mk(6, "#fff", "#111", (g) => { g.lineWidth = 1.2; g.beginPath(); g.moveTo(3, 0); g.lineTo(3, 6); g.stroke(); }),
    };
  }

  function render(ctx, pats, dpr, L, items, hud, now) {
    const P = (U, V, Z) => { const q = proj(L, [U, V, Z]); return [q[0] * L.k + L.ox, q[1] * L.k + L.oy]; };
    const paint = (s) => (s && s.startsWith("P:") ? pats[s.slice(2)] : s);
    const poly = (ps) => { ctx.beginPath(); ps.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
    const k = L.k;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, L.vw, L.vh);
    ctx.lineJoin = "round"; ctx.lineCap = "round";

    // floor grid
    {
      const step = 40;
      const corners = [[0, 0], [L.vw, 0], [0, L.vh], [L.vw, L.vh]].map(([X, Y]) => [(X - L.ox) / k, (Y - L.oy) / k]);
      // invert the floor projection to find the U,V range under the picture
      const B = L.B, det = B.u[0] * B.v[1] - B.v[0] * B.u[1];
      const inv = ([X, Y]) => [(X * B.v[1] - Y * B.v[0]) / det, (Y * B.u[0] - X * B.u[1]) / det];
      const zFloor = L.mode === "floor" ? 0 : 0;
      const uv = corners.map(([X, Y]) => inv([X, Y + zFloor]));
      const pad = 40, u0 = Math.min(...uv.map((p) => p[0])) - pad, u1 = Math.max(...uv.map((p) => p[0])) + pad, v0 = Math.min(...uv.map((p) => p[1])) - pad, v1 = Math.max(...uv.map((p) => p[1])) + pad;
      ctx.strokeStyle = "#e6e2da"; ctx.lineWidth = 1; ctx.setLineDash([]);
      ctx.beginPath();
      for (let u = Math.floor(u0 / step) * step; u <= u1; u += step) { const a = P(u, v0, 0), b = P(u, v1, 0); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
      for (let v = Math.floor(v0 / step) * step; v <= v1; v += step) { const a = P(u0, v, 0), b = P(u1, v, 0); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
      ctx.stroke();
    }

    const flats = [], solids = [], texts = [], tags = [];
    for (const o of items) {
      if (o.k === "cube" || o.k === "tray" || o.k === "plate" || o.k === "panel") solids.push(o);
      else if (o.k === "text") texts.push(o);
      else if (o.k === "tag") tags.push(o);
      else flats.push(o);
    }
    // cube geometry (with idle hover for the active block)
    const geo = new Map();
    for (const o of solids) {
      let d;
      if (o.k === "cube") { d = cubeDims(L, o); if (o.fill === "black" && !o.drop && now) { const b = Math.sin(now / 420 + o.x * 0.05) * 2.2; d.Z0 += b; d.Z1 += b; } }
      else if (o.k === "tray") d = L.mode === "floor" ? { U0: o.x, U1: o.x + o.w, V0: o.y - 6, V1: o.y + o.h + 6, Z0: 0, Z1: 8 } : (() => { const dep = clamp(Math.min(o.cw, o.h) * 0.85, 12, 44); return { U0: o.x, U1: o.x + o.w, V0: -4, V1: dep + 10, Z0: L.Hb - (o.y + o.h) - 10, Z1: L.Hb - (o.y + o.h) - 2 }; })();
      else if (o.k === "panel") d = L.mode === "floor" ? { U0: o.x, U1: o.x + o.w, V0: o.y, V1: o.y + o.h, Z0: -4, Z1: 0 } : { U0: o.x, U1: o.x + o.w, V0: -8, V1: 0, Z0: L.Hb - (o.y + o.h), Z1: L.Hb - o.y };
      else d = L.mode === "floor" ? { U0: o.x, U1: o.x + o.w, V0: o.y, V1: o.y + o.h, Z0: 0, Z1: 4 } : { U0: o.x, U1: o.x + o.w, V0: -4, V1: 0, Z0: L.Hb - (o.y + o.h), Z1: L.Hb - o.y };
      geo.set(o, d);
    }
    // panels and plates sit behind everything else
    const back = solids.filter((o) => o.k === "panel" || o.k === "plate");
    for (const o of back) drawBox(o, geo.get(o));

    // shadows of raised blocks
    ctx.save();
    if ("filter" in ctx) ctx.filter = "blur(3px)";
    for (const o of solids) {
      if (o.k !== "cube" || o.role === "tile" || o.role === "pt") continue;
      const d = geo.get(o); if (d.Z0 < 2) continue;
      ctx.globalAlpha = (o.alpha ?? 1) * clamp(0.16 - d.Z0 / 3000, 0.05, 0.16);
      ctx.fillStyle = "#000"; poly([P(d.U0, d.V0, 0), P(d.U1, d.V0, 0), P(d.U1, d.V1, 0), P(d.U0, d.V1, 0)]); ctx.fill();
    }
    ctx.restore();

    // flat things: tiles, polygons, rings, lines, curves (on the floor or the wall)
    for (const o of flats) drawFlat(o);

    // blocks, back to front
    solids.filter((o) => o.k === "cube" || o.k === "tray")
      // a long tray is ordered by its farthest corner, so the blocks resting on it always come after it
      .map((o) => { const d = geo.get(o); const z = o.k === "tray" ? Math.min(L.depth(d.U0, d.V0, d.Z1), L.depth(d.U1, d.V0, d.Z1), L.depth(d.U0, d.V1, d.Z1), L.depth(d.U1, d.V1, d.Z1)) - 1 : L.depth((d.U0 + d.U1) / 2, (d.V0 + d.V1) / 2, (d.Z0 + d.Z1) / 2); return [z, o, d]; })
      .sort((a, b) => a[0] - b[0]).forEach(([, o, d]) => drawBox(o, d));

    // free labels and tags
    for (const t of texts) drawText(t);
    for (const t of tags) drawTag(t);
    ctx.globalAlpha = 1;
    drawHud(hud);

    function drawBox(o, d) {
      const s = STY[styleKey(o.k === "tray" ? "white" : o.k === "panel" ? "white" : o.fill)];
      ctx.globalAlpha = o.alpha ?? 1;
      ctx.setLineDash([]);
      const { U0, U1, V0, V1, Z0, Z1 } = d;
      const front = [P(U0, V1, Z0), P(U1, V1, Z0), P(U1, V1, Z1), P(U0, V1, Z1)];
      const side = [P(U1, V0, Z0), P(U1, V1, Z0), P(U1, V1, Z1), P(U1, V0, Z1)];
      const top = [P(U0, V0, Z1), P(U1, V0, Z1), P(U1, V1, Z1), P(U0, V1, Z1)];
      const lw = Math.max(0.7, 1.15 * Math.min(1.2, k));
      ctx.strokeStyle = "#111"; ctx.lineWidth = lw;
      if (o.k === "plate" && o.dash) ctx.setLineDash([5, 4]);
      poly(front); ctx.fillStyle = paint(o.k === "tray" ? "#f1f1f1" : s.front); ctx.fill(); ctx.stroke();
      poly(side); ctx.fillStyle = paint(o.k === "tray" ? "P:hatch" : s.side); ctx.fill(); ctx.stroke();
      poly(top); ctx.fillStyle = paint(s.top); ctx.fill(); ctx.stroke();
      // labels printed on the block
      if (o.k === "cube" && o.label) {
        const onTop = L.mode === "floor" && Z1 - Z0 < 14;
        const fw = U1 - U0, fh = onTop ? V1 - V0 : Z1 - Z0;
        const fs = Math.min(o.size || 17, fh * 0.62, (fw * 1.75) / Math.max(1, o.label.length));
        if (fs >= 4) {
          const c = onTop ? P((U0 + U1) / 2, (V0 + V1) / 2, Z1) : P((U0 + U1) / 2, V1, (Z0 + Z1) / 2);
          ctx.save();
          ctx.globalAlpha = (o.alpha ?? 1) * (o.labelAlpha ?? 1);
          ctx.translate(c[0], c[1]);
          if (onTop) ctx.transform(L.B.u[0], L.B.u[1], L.B.v[0] * 0.55, L.B.v[1] * 0.55 + 0.45, 0, 0);
          else ctx.transform(L.B.u[0], L.B.u[1], 0, 1, 0, 0);
          ctx.font = `700 ${(fs * k).toFixed(1)}px ${FONT.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillStyle = s.ink; ctx.fillText(o.label, 0, 1);
          ctx.restore();
        }
      }
      if (o.k === "tray" && o.idx) {
        ctx.save(); ctx.fillStyle = "#555";
        o.idx.forEach((s2, i) => {
          const c = L.mode === "floor" ? P(o.x0 + (i + 0.5) * o.cw, V1, (Z0 + Z1) / 2) : P(o.x0 + (i + 0.5) * o.cw, V1, (Z0 + Z1) / 2);
          ctx.save(); ctx.translate(c[0], c[1]); ctx.transform(L.B.u[0], L.B.u[1], 0, 1, 0, 0);
          ctx.font = `600 ${(Math.min(10, (Z1 - Z0) * 0.95) * k).toFixed(1)}px ${FONT.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(s2, 0, 0.5); ctx.restore();
        });
        ctx.restore();
      }
    }

    function strokeStyle(o) {
      ctx.strokeStyle = o.gray ? "#9a9a9a" : o.grp === "grid" || o.grp === "faint" ? "#e4e0d8" : "#111";
      ctx.lineWidth = Math.max(0.6, (o.sw || 1.6) * Math.min(1.25, k));
      ctx.setLineDash(o.dash ? o.dash.map((v) => v * k) : []);
    }
    function partial(ps, f) {
      if (f >= 1 || ps.length < 2) return ps;
      const seg = []; let tot = 0; for (let i = 1; i < ps.length; i++) { const l = Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1]); seg.push(l); tot += l; }
      let left = tot * f; const out = [ps[0]];
      for (let i = 1; i < ps.length; i++) { if (left >= seg[i - 1]) { out.push(ps[i]); left -= seg[i - 1]; } else { const t = seg[i - 1] ? left / seg[i - 1] : 0; out.push([lerp(ps[i - 1][0], ps[i][0], t), lerp(ps[i - 1][1], ps[i][1], t)]); break; } }
      return out;
    }
    function arrowHead(a, b, o) {
      const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m, len = (5 + 2.6 * (o.sw || 1.6)) * Math.min(1.2, k), hw = len * 0.5;
      ctx.setLineDash([]); ctx.fillStyle = o.gray ? "#9a9a9a" : "#111";
      ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - ux * len - uy * hw, b[1] - uy * len + ux * hw); ctx.lineTo(b[0] - ux * len + uy * hw, b[1] - uy * len - ux * hw); ctx.closePath(); ctx.fill();
    }
    function drawFlat(o) {
      ctx.globalAlpha = (o.alpha ?? 1) * (o.opacity ?? 1);
      const lift = o.k === "line" || o.k === "path" ? 1 : 0.5;
      if (o.k === "poly") { const ps = o.pts.map((p) => P(...plane(L, p[0], p[1], 0.3))); poly(ps); ctx.fillStyle = paint(STY[styleKey(o.fill)]?.top || "#ddd"); ctx.fill(); return; }
      if (o.k === "outline") { const ps = o.pts.map((p) => P(...plane(L, p[0], p[1], lift))); strokeStyle(o); if (o.dash) ctx.setLineDash([5 * k, 4 * k]); poly(ps); ctx.stroke(); return; }
      if (o.k === "ring" || o.k === "disc") {
        const ps = Array.from({ length: 48 }, (_, i) => P(...plane(L, o.cx + o.r * Math.cos((i / 48) * 2 * Math.PI), o.cy + o.r * Math.sin((i / 48) * 2 * Math.PI), lift)));
        poly(ps);
        if (o.k === "disc") { ctx.fillStyle = paint(STY[styleKey(o.fill)].top); ctx.fill(); ctx.setLineDash([]); ctx.strokeStyle = "#111"; ctx.lineWidth = 1.4 * Math.min(1.2, k); ctx.stroke(); }
        else { strokeStyle(o); if (o.dash) ctx.setLineDash([5 * k, 4 * k]); ctx.stroke(); }
        return;
      }
      const subs = o.k === "line" ? [{ p: o.pts, closed: false }] : o.subs;
      for (const s of subs) {
        let ps = s.p.map((p) => P(...plane(L, p[0], p[1], lift)));
        if (o.fill && s.closed) { poly(ps); ctx.fillStyle = paint(STY[styleKey(o.fill)].top); ctx.fill(); }
        if (o.draw !== undefined) ps = partial(ps, o.draw);
        if (ps.length < 2) continue;
        if (o.sw > 0) {
          strokeStyle(o); ctx.beginPath(); ps.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
          if (s.closed && (o.draw === undefined || o.draw >= 1)) ctx.closePath();
          ctx.stroke();
        }
        if (o.arrow) arrowHead(ps[ps.length - 2], ps[ps.length - 1], o);
      }
    }
    function anchorOf(x, y) {
      // a label sits on the block under it, if any
      let best = null;
      for (const o of solids) {
        if (o.k !== "cube") continue;
        if (x >= o.x - 1 && x <= o.x + o.w + 1 && y >= o.y - 1 && y <= o.y + o.h + 1) best = geo.get(o);
      }
      if (L.mode === "floor") return P(x, y, best ? best.Z1 + 1 : 1);
      return P(x, best ? best.V1 + 1 : 1, L.Hb - y);
    }
    function drawText(t) {
      const p = anchorOf(t.x, t.y), px = Math.max(10, t.size * clamp(k, 0.9, 1.25));
      ctx.globalAlpha = t.alpha ?? 1;
      ctx.font = `${t.italic ? "italic " : ""}${t.bold ? 700 : 400} ${px.toFixed(1)}px ${FONT[t.font]}`;
      ctx.textAlign = t.anchor === "start" ? "left" : t.anchor === "end" ? "right" : "center"; ctx.textBaseline = "middle";
      ctx.save(); ctx.translate(p[0], p[1]); if (t.rotate) ctx.rotate((t.rotate * Math.PI) / 180);
      if (lumOf(t.color) < 0.5) { ctx.setLineDash([]); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3.5; ctx.strokeText(t.s, 0, 0); }
      ctx.fillStyle = t.color; ctx.fillText(t.s, 0, 0); ctx.restore();
    }
    function drawTag(t) {
      // a pill floating above its anchor, with a thin leader line
      let base, tip;
      if (L.mode === "floor") { let z = 0; for (const o of solids) if (o.k === "cube" && t.x >= o.x && t.x <= o.x + o.w && t.y >= o.y - 2 && t.y <= o.y + o.h) z = Math.max(z, geo.get(o).Z1); const yy = t.anchorCell ? t.y + 20 : t.y + 18; base = P(t.x, yy, z); tip = P(t.x, yy, z + 26); }
      else { base = P(t.x, 6, L.Hb - t.y); tip = P(t.x, 6, L.Hb - t.y + 22); }
      const sc = t.pop ?? 1, fs = 12 * Math.min(1.2, k), w = (t.s.length * fs * 0.62 + 14) * sc, h = (fs + 9) * sc;
      ctx.globalAlpha = t.alpha ?? 1; ctx.setLineDash([]);
      ctx.strokeStyle = "#111"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(base[0], base[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
      ctx.beginPath(); ctx.arc(base[0], base[1], 2.4, 0, 7); ctx.fillStyle = "#111"; ctx.fill();
      const x = tip[0] - w / 2, y = tip[1] - h, r = Math.min(6, h / 2);
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
      const dark = t.fill === "black";
      ctx.fillStyle = dark ? "#111" : "#fff"; ctx.fill(); ctx.lineWidth = 1.4; ctx.stroke();
      ctx.font = `700 ${(fs * sc).toFixed(1)}px ${FONT.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = dark ? "#fff" : "#111";
      ctx.fillText(t.s, tip[0], y + h / 2 + 0.5);
    }
    function drawHud(hud) {
      ctx.setLineDash([]); ctx.globalAlpha = 1;
      const title = hud.find((h) => h.k === "title");
      if (title) { ctx.font = `800 15px ${FONT.sans}`; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = "#ff3d1f"; ctx.fillRect(16, 17, 9, 9); ctx.strokeStyle = "#fbfaf7"; ctx.lineWidth = 5; ctx.strokeText(title.s, 34, 22); ctx.fillStyle = "#111"; ctx.fillText(title.s, 34, 22); }
      const caps = hud.filter((h) => h.k === "caption");
      caps.forEach((c, i) => { ctx.font = `500 14px ${FONT.sans}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; const y = L.vh - 16 - (caps.length - 1 - i) * 19; ctx.strokeStyle = "#fff"; ctx.lineWidth = 5; ctx.strokeText(c.s, L.vw / 2, y); ctx.fillStyle = "#111"; ctx.fillText(c.s, L.vw / 2, y); });
      const lg = hud.find((h) => h.k === "legend");
      if (lg) {
        let x = 16; const y = L.vh - (caps.length ? 40 : 16);
        ctx.font = `12px ${FONT.sans}`; ctx.textAlign = "left";
        for (const [f, s] of lg.items) { ctx.fillStyle = paint(STY[styleKey(f)].top); ctx.fillRect(x, y - 7, 14, 14); ctx.strokeStyle = "#111"; ctx.lineWidth = 1.2; ctx.strokeRect(x, y - 7, 14, 14); ctx.fillStyle = "#111"; ctx.fillText(s, x + 20, y); x += 34 + ctx.measureText(s).width; }
      }
    }
  }

  // ---------- controller
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function create(host) {
    const cv = document.createElement("canvas");
    cv.className = "iso"; cv.setAttribute("role", "img");
    host.appendChild(cv);
    const ctx = cv.getContext("2d"), pats = patterns(ctx);
    let dpr = 1, L = null, scenes = [], cur = null, pairs = [], t0 = 0, dur = 0, fresh = false, raf = 0, last = 0;
    // a host with class "fill" gives the canvas its whole box; otherwise the canvas keeps the 820 × 500 shape
    let vw = W, vh = H;
    function size() {
      const fill = host.classList.contains("fill"), w = host.clientWidth || W, h = fill ? host.clientHeight || (w * H) / W : (w * H) / W;
      const s = Math.min(w / W, h / H);
      vw = w / s; vh = h / s;
      dpr = Math.min(3, (window.devicePixelRatio || 1)) * s;
      const cw = Math.round(vw * dpr), ch = Math.round(vh * dpr);
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; if (!fill) cv.style.height = h + "px"; }
      if (L) fitTo(L, vw, vh);
      kick();
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }
    function frameItems(now) {
      if (!cur) return [];
      const T = now - t0;
      if (T >= dur + (fresh ? 450 : 0)) return cur.items;
      const out = [];
      let order = 0;
      for (const [a, b] of pairs) {
        const delay = fresh && b ? Math.min(450, order++ * 16) : 0;
        const t = clamp((T - delay) / dur, 0, 1), e = easeIO(t);
        if (a && b) out.push(...mix(a, b, e));
        else if (b) out.push(enter(b, t));
        else out.push(leave(a, e));
      }
      return out;
    }
    function loop(now) {
      raf = 0;
      if (!cv.isConnected || !L) return;
      const animating = now - t0 < dur + (fresh ? 450 : 0);
      const hover = !reduced() && cur && cur.items.some((o) => o.k === "cube" && o.fill === "black");
      if (!animating && hover && now - last < 33) { raf = requestAnimationFrame(loop); return; }
      last = now;
      render(ctx, pats, dpr, L, frameItems(now), cur ? cur.hud : [], hover ? now : 0);
      if (animating || hover) raf = requestAnimationFrame(loop);
    }
    function load(list) { scenes = list; L = layout(list); fitTo(L, vw, vh); cur = null; }
    function show(i, o = {}) {
      const next = scenes[i]; if (!next) return;
      const prevItems = cur ? cur.items : [];
      pairs = match(o.fresh ? [] : prevItems, next.items);
      cur = next; fresh = !!o.fresh; t0 = performance.now(); dur = reduced() ? 1 : o.ms || 560;
      kick();
    }
    if (window.ResizeObserver) new ResizeObserver(size).observe(host);
    size();
    return { canvas: cv, load, show, layout: () => L };
  }

  // used by the self-test: resolve every actor in both modes and report non-finite geometry
  function check(scene) {
    const bad = [];
    for (const mode of ["floor", "wall"]) {
      const L = { mode, B: BASIS[mode], Hb: 500 };
      for (const o of scene.items) for (const p of extentPts(L, o)) if (!p.every(isFinite)) bad.push(o);
    }
    return bad;
  }

  window.Iso = { create, layout, check };
})();

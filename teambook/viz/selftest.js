// Dev helper: run in the console as selftest() — builds every step of every visualization and reports problems.
window.selftest = function (only) {
  const out = [], ids = [];
  TB.forEach((c) => c.sections.forEach((s) => ids.push(s.id)));
  const missing = ids.filter((id) => !V.has(id));
  for (const id of ids) {
    if (!V.has(id) || (only && !id.includes(only))) continue;
    let fr;
    try { fr = V.frames(id); } catch (e) { out.push(id + ": frames threw " + e.message); continue; }
    if (!fr.length) out.push(id + ": no frames");
    const scenes = [];
    fr.forEach((f, k) => {
      const g = Ink.scene();
      try { f.draw(g); } catch (e) { out.push(`${id} #${k}: draw threw ${e.message}`); return; }
      scenes.push(g);
      const badText = g.items.concat(g.hud).find((o) => /NaN|undefined|Infinity|\[object/.test(o.s || o.label || ""));
      if (badText) out.push(`${id} #${k}: bad text ${JSON.stringify(badText).slice(0, 120)}`);
      const bad = Iso.check(g);
      if (bad.length) out.push(`${id} #${k}: non-finite geometry ${JSON.stringify(bad[0]).slice(0, 120)}`);
      if (/NaN|undefined|\[object/.test(f.t)) out.push(`${id} #${k}: bad caption ${f.t.slice(0, 80)}`);
    });
    try { const L = Iso.layout(scenes); if (!(L.k > 0.05) || !isFinite(L.ox)) out.push(`${id}: bad camera k=${L.k}`); } catch (e) { out.push(`${id}: layout threw ${e.message}`); }
  }
  return { checked: ids.length - missing.length, missing, problems: out };
};

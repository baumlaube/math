/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const ALLES = /[?&]alles/.test(location.search);
const N = t => String(t).replace(/(\d) (?=(?:cm|m|km|€|%|h|g|hours|euros)(?![a-zäöü]))/g, "$1\u00a0");
const F = (s, ziel) => {
  let t = s.replace(/√\(((?:[^()]|\([^()]*\))*)\)/g, '√<span class="ol">$1</span>');
  if (ziel) t = t.replace(/<[^>]*>|[A-Za-zϱπℓ][₁₂]?/g, z => z === ziel ? `<span class="g">${z}</span>` : z);
  return `<span class="fo">${t}</span>`;
};
const FEST = "\u00a0", fest = t => t.replace(/\S{1,9}(?: [·÷=≈+−] \S{1,9})+/g, k => k.length < 15 ? k.replace(/ /g, FEST) : k.replace(/ ([·÷+−]) /g, FEST + "$1" + FEST).replace(/([=≈]) /g, "$1" + FEST));
function festIn(e) { if (e.nodeType === 3) { if (e.parentNode && !e.parentNode.closest?.("svg")) { const t = fest(e.data); if (t !== e.data) e.data = t; } } else if (e.nodeType === 1 && !e.closest("svg")) for (const k of [...e.childNodes]) festIn(k); }
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(festIn))).observe(document.querySelector("main"), { childList: true, subtree: true });
festIn(document.querySelector("main"));
const blatt = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const BEK = "var(--gross)", GES = "var(--z)", kl = t => /\?/.test(t) ? "t-z" : "t-gross", fa = t => /\?/.test(t) ? GES : BEK;
/* ---------- Zeichnungen ---------- */
function mass(add, P, Q, t, { ueber = false, links = false, ges = false } = {}) {
  if (!t) return; const quer = Math.abs(P[1] - Q[1]) < 1, s = { stroke: ges ? GES : fa(t), "stroke-width": 4 }, k = ges ? "t-z" : kl(t), m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
  add(linie(P, Q, s)); for (const p of [P, Q]) add(quer ? linie([p[0], p[1] - 10], [p[0], p[1] + 10], s) : linie([p[0] - 10, p[1]], [p[0] + 10, p[1]], s));
  add(quer ? schrift([m[0], m[1] + (ueber ? -30 : 32)], N(t), k) : schrift([m[0] + (links ? -20 : 20), m[1]], N(t), k, links ? "end" : "start"));
}
const strichel = (add, P, Q) => add(linie(P, Q, { stroke: "var(--leise)", "stroke-width": 2, "stroke-dasharray": "4 8" }));
const innen = (add, p, t) => t && add(schrift(p, N(t), kl(t)));
const FL = { fill: BEK, "fill-opacity": .13, stroke: "var(--text)", "stroke-width": 4, "stroke-linejoin": "round" };
function rechteckbild(svg, { a, b, text, zaun = false }) { const S = text.summe;
  const m = Math.min(400 / a, 190 / b), w = a * m, h = b * m, x = 300 - w / 2, y = S ? 86 : 24, add = blatt(svg, h + (S ? 216 : 105));
  add(el("rect", { x, y, width: w, height: h, ...FL, ...(zaun ? { stroke: "#9a6a35", "stroke-width": 12, "stroke-dasharray": "14 5" } : {}) }));
  innen(add, [x + w / 2, y + h / 2], text.A); if (text.U) { add(schrift([x + w / 2, y + h / 2 - (text.U2 ? 20 : 0)], N(text.U), kl(text.U))); if (text.U2) add(schrift([x + w / 2, y + h / 2 + 20], N(text.U2), "t-gross")); }
  if (S) { mass(add, [x, y - 26], [x + w, y - 26], "l", { ueber: true, ges: true }); mass(add, [x, y + h + 28], [x + w, y + h + 28], "l", { ges: true }); add(schrift([x + w / 2, y + h + 104], S, "t-z")); }
  else mass(add, [x, y + h + 28], [x + w, y + h + 28], text.a);
  mass(add, [x + w + 28, y], [x + w + 28, y + h], text.b);
}
function dreieckbild(svg, { g, h, text }) {
  const m = Math.min(400 / g, 210 / h), w = g * m, H = h * m, x = 290 - w / 2, y = 20, add = blatt(svg, H + 100), s = [x + w * .4, y];
  strichel(add, s, [x + w + 50, y]); strichel(add, [x + w, y + H], [x + w + 50, y + H]);
  add(el("polygon", { points: punkte([[x, y + H], [x + w, y + H], s]), ...FL }));
  innen(add, [x + w * .47, y + H * .74], text.A); mass(add, [x, y + H + 28], [x + w, y + H + 28], text.g); mass(add, [x + w + 40, y], [x + w + 40, y + H], text.h);
}
function trapezbild(svg, { a, c, h, text }) {
  const m = Math.min(400 / Math.max(a, c), 190 / h), w = a * m, o = c * m, H = h * m, x = 290 - w / 2, x2 = x + (w - o) * .35, y = 76, r = Math.max(x + w, x2 + o), add = blatt(svg, H + 156);
  strichel(add, [x2 + o, y], [r + 50, y]); strichel(add, [x + w, y + H], [r + 50, y + H]);
  add(el("polygon", { points: punkte([[x, y + H], [x + w, y + H], [x2 + o, y], [x2, y]]), ...FL }));
  innen(add, [(x + x + w + x2 + x2 + o) / 4, y + H / 2], text.A);
  mass(add, [x2, y - 20], [x2 + o, y - 20], text.c, { ueber: true }); mass(add, [x, y + H + 28], [x + w, y + H + 28], text.a); mass(add, [r + 40, y], [r + 40, y + H], text.h);
}
function kreisbild(svg, { text, beet = false }) {
  const add = blatt(svg, 300), c = [360, 150], R = 136;
  add(el("circle", { cx: c[0], cy: c[1], r: R, ...FL, ...(beet ? { fill: "#7fae63", "fill-opacity": .3 } : {}) }));
  add(linie(c, [c[0] + R, c[1]], { stroke: fa(text.r), "stroke-width": 6 })); add(el("circle", { cx: c[0], cy: c[1], r: 7, fill: "var(--text)" }));
  add(schrift([c[0] + (text.r.length > 5 ? R - 12 : R / 2 + 4), c[1] - 26], N(text.r), kl(text.r), text.r.length > 5 ? "end" : "middle")); innen(add, [c[0], c[1] + 66], text.A);
}
function rundbild(svg, { r, h, text, spitz = false }) {
  const m = Math.min(150 / r, 230 / h), R = r * m, H = h * m, e = R * .26, cx = 270, y = spitz ? 24 : 58 + e, add = blatt(svg, y + H + e + (spitz ? 62 : 16)), u = y + H;
  strichel(add, [spitz ? cx : cx + R, y], [cx + R + 56, y]); strichel(add, [cx + R, u], [cx + R + 56, u]);
  add(el("path", { d: spitz ? `M${cx} ${y}L${cx - R} ${u}A${R} ${e} 0 0 0 ${cx + R} ${u}Z` : `M${cx - R} ${y}V${u}A${R} ${e} 0 0 0 ${cx + R} ${u}V${y}`, ...FL }));
  if (spitz) add(el("path", { d: `M${cx - R} ${u}A${R} ${e} 0 0 1 ${cx + R} ${u}`, fill: "none", stroke: "var(--leise)", "stroke-width": 2, "stroke-dasharray": "6 7" }));
  else add(el("ellipse", { cx, cy: y, rx: R, ry: e, ...FL }));
  const q = spitz ? u : y; add(linie([cx, q], [cx + R, q], { stroke: fa(text.r), "stroke-width": 6 })); add(el("circle", { cx, cy: q, r: 6, fill: "var(--text)" }));
  add(schrift([cx + R / 2, spitz ? u + e + 30 : y - e - 26], N(text.r), kl(text.r)));
  innen(add, [cx, spitz ? y + H * .7 : y + H * .55 + e / 2], text.V); mass(add, [cx + R + 46, y], [cx + R + 46, u], text.h);
}
function kugelbild(svg, text) {
  const add = blatt(svg, 290), c = [360, 145], R = 130;
  add(el("circle", { cx: c[0], cy: c[1], r: R, ...FL })); add(el("path", { d: `M${c[0] - R} ${c[1]}A${R} 34 0 0 0 ${c[0] + R} ${c[1]}`, fill: "none", stroke: "var(--leise)", "stroke-width": 2 }));
  add(linie(c, [c[0] + R, c[1]], { stroke: fa(text.r), "stroke-width": 6 })); add(el("circle", { cx: c[0], cy: c[1], r: 7, fill: "var(--text)" })); add(schrift([c[0] + R - 14, c[1] - 26], N(text.r), kl(text.r), "end")); innen(add, [c[0], c[1] + 72], text.V);
}
function zettel(svg, zeilen) {
  const add = blatt(svg, zeilen.length * 52 + 48); add(el("rect", { x: 40, y: 12, width: 640, height: zeilen.length * 52 + 24, rx: 10, fill: "var(--tipp)", stroke: "var(--linie)", "stroke-width": 3 }));
  zeilen.forEach((t, i) => add(schrift([70, 50 + i * 52], N(t), /\?/.test(t) ? "t-z" : i || !/=.*[a-zϱ]/i.test(t) ? "" : "t-gross", "start")));
}
function radbild(svg, { s, v, t }) {
  const add = blatt(svg, 290), y = 196, k = { stroke: "var(--text)", "stroke-width": 5, fill: "none", "stroke-linejoin": "round" };
  add(el("rect", { x: 40, y, width: 640, height: 12, fill: "var(--leise)" }));
  for (const x of [130, 212]) add(el("circle", { cx: x, cy: y - 30, r: 28, ...k }));
  add(el("path", { d: `M130 ${y - 30}L152 ${y - 76}H196L168 ${y - 30}ZM168 ${y - 30}L146 ${y - 88}M136 ${y - 88}H158M212 ${y - 30}L192 ${y - 92}H210`, ...k, stroke: "#c22a22" }));
  add(schrift([290, y - 74], N(v), kl(v), "start")); add(el("path", { d: `M290 ${y - 40}h90m-16-12l16 12l-16 12`, ...k, stroke: fa(v) }));
  add(el("circle", { cx: 490, cy: 62, r: 40, ...k, fill: "var(--papier)" })); add(el("path", { d: "M490 36V62L508 74", ...k })); add(schrift([545, 62], N(t), kl(t), "start"));
  add(linie([680, y], [680, y - 86], { stroke: "var(--text)", "stroke-width": 5 })); add(el("path", { d: `M680 ${y - 86}l-44 17l44 17z`, fill: "#2f7d46" }));
  mass(add, [40, y + 36], [680, y + 36], s);
}
function dichtebild(svg, t) {
  const add = blatt(svg, 240), x = 60, y = 74, k = { stroke: "var(--text)", "stroke-width": 4, "stroke-linejoin": "round" };
  add(el("path", { d: `M${x} ${y}h170v120h-170z`, fill: "#aeb6c2", ...k })); add(el("path", { d: `M${x} ${y}l44-40h170l-44 40z`, fill: "#cfd5dd", ...k })); add(el("path", { d: `M${x + 170} ${y}l44-40v120l-44 40z`, fill: "#8f98a6", ...k }));
  t.forEach((z, i) => add(schrift([310, 60 + i * 62], N(z), kl(z), "start")));
}
function wuerfelbild(wert) {
  const add = blatt($("x1"), 250), k = { stroke: "var(--text)", "stroke-width": 4, "stroke-linejoin": "round" };
  const klotz = (x, y, b, h, t) => { add(el("path", { d: `M${x} ${y}h${b}v${h}h${-b}z`, fill: "#aeb6c2", ...k })); add(el("path", { d: `M${x} ${y}l${t}${-t}h${b}l${-t} ${t}z`, fill: "#cfd5dd", ...k })); add(el("path", { d: `M${x + b} ${y}l${t}${-t}v${h}l${-t} ${t}z`, fill: "#8f98a6", ...k })); };
  klotz(120, 100, 56, 56, 24); klotz(380, 60, 180, 96, 40);
  [[160, "1 cm³", "2.7 g"], [490, wert, "27 g"]].forEach(([x, a, b]) => { add(schrift([x, 190], N(a), kl(a))); add(schrift([x, 228], N(b), "t-gross")); });
}
function maschine(svg, { w, hin, rueck = null, ball = null }) {
  const n = w.length, b = 164, y = 150, add = blatt(svg, rueck ? 300 : 206), x = i => b / 2 + 6 + i * (720 - b - 12) / (n - 1), bahn = [];
  const bogen = (i, o, t) => {
    const f = o ? -1 : 1, X = [x(i) + 40, x(i + 1) - 40], mx = (X[0] + X[1]) / 2, sy = y + f * 106, ry = y + f * 42, farbe = /\?/.test(t) ? GES : o ? BEK : "var(--klein)", [von, bis] = o ? X : [X[1], X[0]];
    const p = add(el("path", { d: `M${von} ${ry}Q${von} ${sy} ${mx} ${sy}Q${bis} ${sy} ${bis} ${ry + f * 14}`, fill: "none", stroke: farbe, "stroke-width": 5 })); if (!o) bahn.unshift(p);
    add(el("path", { d: `M${bis} ${ry + f * 2}l-11 ${f * 19}h22z`, fill: farbe }));
    const br = Math.max(t.length * 17 + 26, 74); add(el("rect", { x: mx - br / 2, y: sy - 25, width: br, height: 50, rx: 12, fill: "var(--papier)", stroke: farbe, "stroke-width": 4 })); const e = add(schrift([mx, sy + 1], t)); e.style.fill = farbe;
  };
  for (let i = 0; i < n - 1; i++) { bogen(i, true, hin[i]); if (rueck) bogen(i, false, rueck[i]); }
  w.forEach(([name, wert], i) => { add(el("rect", { x: x(i) - b / 2, y: y - 42, width: b, height: 84, rx: 12, fill: "var(--papier)", stroke: fa(wert), "stroke-width": 4 }));
    if (name) { const e = add(schrift([x(i), y - 20], name)); e.style.fontSize = "27px"; e.style.fontWeight = 400; } add(schrift([x(i), y + (name ? 17 : 1)], N(wert), kl(wert))); });
  if (ball !== null && ball < 1) { const i = Math.min(Math.floor(ball * (n - 1)), n - 2), p = bahn[i], z = p.getPointAtLength(p.getTotalLength() * (ball * (n - 1) - i)); add(el("circle", { cx: z.x, cy: z.y, r: 13, fill: GES })); }
}
function einheitbild(svg) {
  const add = blatt(svg, 240), y = 146, s = { stroke: "var(--text)", "stroke-width": 4, "stroke-linejoin": "round" };
  add(linie([60, y], [170, y], { stroke: BEK, "stroke-width": 7 })); add(el("rect", { x: 300, y: y - 110, width: 110, height: 110, fill: BEK, "fill-opacity": .2, ...s }));
  add(el("path", { d: `M520 ${y - 85}h85v85h-85zM520 ${y - 85}l32-30h85l-32 30zM605 ${y - 85}l32-30v85l-32 30z`, fill: BEK, "fill-opacity": .2, ...s }));
  [[115, "Length", "cm"], [355, "Area", "cm²"], [575, "Volume", "cm³"]].forEach(([x, a, b]) => { add(schrift([x, y + 30], a)); add(schrift([x, y + 68], b, "t-gross")); });
}
const GRUEN = "#2f9e4a", HOF = { m: 85, k: .35, x: 298, y: 246, ex: 660, ey: 318 };
function hof(svg, { r, rot = 1, voll, prof = null, winkel = 0, text = "", soll = 0, m = HOF.m, fuer = 28 }) {
  const { k, x, y, ex, ey } = HOF, add = blatt(svg, 370), R = r * m, P = w => [x + R * Math.cos(w), y + R * k * Math.sin(w)];
  add(el("rect", { width: 720, height: 110, fill: "#f7dfb0" })); for (let i = 0; i < 8; i++) add(el("path", { d: `M${i * 96 - 14} 0h48l${(i - 3.5) * 5} 96h-48z`, fill: "#e98b6d", opacity: .55 })); add(el("rect", { y: 106, width: 720, height: 264, fill: "#ecd2a0" })); add(el("rect", { y: 90, width: 720, height: 20, fill: "#b3261e" })); for (let i = 0; i < 15; i++) add(el("circle", { cx: 24 + i * 48, cy: 100, r: 5, fill: "#f0c04a" }));
  if (rot >= .999) add(el("ellipse", { cx: x, cy: y, rx: R, ry: R * k, fill: GRUEN }));
  else if (rot > 0) { const e = P(-rot * 2 * Math.PI); add(el("path", { d: `M${x} ${y}L${x + R} ${y}A${R} ${R * k} 0 ${rot > .5 ? 1 : 0} 0 ${e}Z`, fill: GRUEN })); }
  if (r) add(el("ellipse", { cx: x, cy: y, rx: R, ry: R * k, fill: "none", stroke: "#fff", "stroke-width": 4, "stroke-dasharray": rot >= .999 ? "none" : "10 8" }));
  const mann = () => { if (!prof) return; const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${prof[1]} ${prof[2]}) scale(${prof[3] ? -.93 : .93} .93)` })); g.innerHTML = profBild(prof[0]); };
  const pfosten = () => { add(linie([x, y], [x, y - 62], { stroke: "#5b3a1e", "stroke-width": 15, "stroke-linecap": "butt" })); add(el("ellipse", { cx: x, cy: y - 62, rx: 7.5, ry: 3.5, fill: "#a8683a" })); };
  if (soll) { const w = 2.5, S = soll * m, q = [x + S * Math.cos(w), y + S * k * Math.sin(w)], z = { stroke: "#8a1660", "stroke-width": 5, "stroke-dasharray": "12 9" };
    add(el("ellipse", { cx: x, cy: y, rx: S, ry: S * k, fill: "none", ...z })); add(linie([x, y - 5], q, z)); const e = add(schrift([q[0] + 8, q[1] + 32], "r = ?")); e.style.fill = "#8a1660"; e.style.stroke = "#fff"; }
  const hinten = prof && prof[2] < y; if (hinten) mann();
  const s = P(winkel); if (r) { add(linie([x, y - 5], s, { stroke: "#24221f", "stroke-width": 8 })); add(linie([x, y - 5], s, { stroke: "#ffe08a", "stroke-width": 4 })); }
  pfosten(); if (prof && !hinten) mann();
  const o = 43, u = 32, h = 74, b = f => u + (o - u) * f, hell = "#e8edf2";
  add(el("ellipse", { cx: ex, cy: ey - h, rx: o, ry: 10, fill: "#9aa4b1", stroke: "#3c4450", "stroke-width": 3 }));
  add(el("path", { d: `M${ex - o} ${ey - h}L${ex - u} ${ey}Q${ex} ${ey + 9} ${ex + u} ${ey}L${ex + o} ${ey - h}Q${ex} ${ey - h + 20} ${ex - o} ${ey - h}Z`, fill: hell, stroke: "#3c4450", "stroke-width": 3 }));
  if (voll > .02) { const f = voll * .84, t = ey - h * f; add(el("path", { d: `M${ex - b(f) + 3} ${t}L${ex - u + 2} ${ey - 1}Q${ex} ${ey + 7} ${ex + u - 2} ${ey - 1}L${ex + b(f) - 3} ${t}Q${ex} ${t + 13} ${ex - b(f) + 3} ${t}Z`, fill: GRUEN })); }
  const t = (X, Y, s, f = "#24221f", an) => { const e = add(schrift([X, Y], s, "", an)); e.style.fill = f; e.style.stroke = "#fff"; };
  if (text) t(x + Math.max(R / 2, 62) + 12, y - 27, text, /\?/.test(text) ? "#8a1660" : "#24221f"); t(713, ey + 31, `full: ${fuer}\u00a0m²`, "#24221f", "end");
}
const REST = 1 - Math.PI * 2.3 ** 2 / 50;
const KINOTEXT = "A circus ring with a full bucket of green paint. The bucket is enough for 28 square meters. Professor Thumb wonders how long the string for the circle has to be. He works backward on the board: first the square root, then divide by pi. He gets 1.7 meters. With this string he paints a circle. The circle is small, and more than two thirds of the paint is still in the bucket. But he thinks the bucket is empty. He puts the bucket on his head like a hat and turns green all over. On the board, the 1.7 meters are crossed out in red: he worked backward in the wrong order. The open question: how long does the string have to be for 28 square meters?";
function kette(id, teile) {
  const ziel = $(id), n = teile.length;
  const los = i => {
    const d = document.createElement("div"); d.id = `${id}-${i + 1}`; d.tabIndex = -1; d.style.outline = "none"; ziel.append(d); if (i && !ALLES) ziel.closest(".seite").querySelector(".rahmen").classList.add("klebt");
    const letzter = i === n - 1, k = { kopf: n > 1 ? `<span class="schritt">Part ${i + 1} of ${n}</span>` : "", letzter,
      weiter() { if (letzter || ALLES) return; const da = los(i + 1); d.classList.add("durch"); inSicht(da); da.focus({ preventScroll: true }); },
      fertig(aus) { d.firstChild.classList.add("geloest"); if (letzter) geloest(d, aus); else k.weiter(); } };
    teile[i](d, k); return d;
  };
  if (ALLES) teile.forEach((_, i) => los(i)); else los(0);
}
function kasten(d, k, frage, innen) {
  d.innerHTML = `<div class="aufgabe"><p>${k.kopf}${frage}</p>${innen}<p class="hilfe-zeile"><button type="button" class="hilfe">${symbol("lightbulb")}<span>Help me</span></button></p><div class="antwort" role="status"></div></div>`;
  const box = d.firstChild, aus = box.querySelector(".antwort"), knopf = box.querySelector(".hilfe");
  return { box, aus, knopf, sag(t, gut) { aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${N(t)}</p>`; inSicht(aus); }, zu() { knopf.parentNode.hidden = true; } };
}
const zahlT = o => (d, k) => {
  o.bild?.(); const f = t => typeof t === "function" ? n => N(t(n)) : N(t);
  aufgabe(d, { ...o, frage: k.kopf + N(o.frage), ok: N(o.ok), sonst: f(o.sonst), fehler: (o.fehler || []).map(([wert, text, tol]) => ({ wert, text: N(text), ...(tol ? { tol } : {}) })), hilfen: o.hilfen.map(N), offen: !k.letzter, dann: () => { o.dann?.(); k.weiter(); } });
  if (o.ende) d.addEventListener("submit", e => {
    const n = liesEn(d.querySelector("input").value), z = o.ende; if (einheitSatz(d.querySelector("input").value, z.einheit) || ALLES || d.querySelector(".geloest") || !nahe(n, z.wert, z.tol ?? .05) || nahe(n, o.wert, o.tol ?? .05)) return;
    e.preventDefault(); e.stopPropagation(); d.innerHTML = `<p class="antwort ok">You are already ahead. ${zahl(n)}\u00a0${z.einheit} belongs to the last part.</p>`; k.weiter();
    const g = d.nextElementSibling.querySelector("form"); g.querySelector("input").value = zahl(n); g.requestSubmit();
  }, true);
};
const wahlT = o => (d, k) => {
  o.bild?.(); const { box, aus, knopf, sag, zu } = kasten(d, k, N(o.frage), '<div class="auswahl"></div>'); if (o.hilfe) knopf.onclick = () => { sag(o.hilfe); zu(); }; else zu();
  for (const [t, stimmt, rueck] of o.antworten) { const b = document.createElement("button"); b.type = "button"; b.innerHTML = N(t); box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; if (!stimmt) return sag(rueck); sag("<strong>Correct.</strong> " + rueck, true); zu(); b.style.borderColor = "var(--gut)"; o.dann?.(); k.fertig(aus); }; }
};
const umfT = o => (d, k) => {
  o.bild?.(); const { box, aus, knopf, sag, zu } = kasten(d, k, N(o.frage), `<div class="um-heft"></div><p class="neben um-text">What do you do to both sides of the equation?</p><div class="ops" role="group" aria-label="What do you do to both sides?"></div>`);
  const heft = box.querySelector(".um-heft"), ops = box.querySelector(".ops"); let stand, op, hilfe = 0;
  const zeile = (n, neu) => { stand = o.z[n]; hilfe = 0; const s = neu ? " neu" : "";
    heft.insertAdjacentHTML("beforeend", `<span class="li${s}">${F(stand.l, o.ziel)}</span><span class="${s}">=</span><span class="${s}">${F(stand.r, o.ziel)}</span><span class="op"></span>`); op = heft.lastChild; ops.replaceChildren();
    if (!stand.w) { if (stand.erg) heft.insertAdjacentHTML("beforeend", `<span class="erg${s}">${F(stand.erg, o.ziel)}</span>`); return true; }
    for (const [t, w, text] of stand.w) { const b = document.createElement("button"); b.type = "button"; b.innerHTML = `| ${F(t)}`; b.setAttribute("aria-label", t.replace(/^÷/, "divided by").replace(/^·/, "times").replace(/^−/, "minus").replace(/^√/, "take the square root")); ops.append(b);
      b.onclick = () => { if (!w) return sag(text); op.innerHTML = `| ${F(t)}`; const ende = zeile(w, true);
        if (ende) { box.querySelector(".um-text").remove(); ops.remove(); zu(); sag(`<strong>Correct.</strong> ${text} ${stand.ok || o.ok}`, true); o.dann?.(); k.fertig(aus); } else { knopf.lastChild.textContent = "Help me"; sag(`<strong>Good.</strong> ${text} Keep going: what comes next?`, true); } }; }
    return false; };
  knopf.onclick = () => { const l = stand.h, r = stand.w.find(w => w[1]); sag(hilfe++ ? `${l} Press |\u00a0${F(r[0])}.` : l); knopf.lastChild.textContent = "One more step"; };
  zeile("s", false);
};
const paareT = o => (d, k) => {
  const { box, aus, knopf, sag, zu } = kasten(d, k, N(o.frage), '<ul class="paare"></ul>'), offen = new Set(o.zeilen.keys()), ul = box.querySelector("ul");
  const reihe = o.zeilen.map(([t, r, text, kn], i) => { const li = document.createElement("li"); li.innerHTML = `<b>${t}</b><span role="group"></span>`; ul.append(li);
    return (kn || o.knoepfe).map((n, j) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = F(n); li.lastChild.append(b);
      b.onclick = () => { if (!offen.has(i)) return; const [ja, nein] = [].concat(text); if (j !== r) return sag(nein || ja); offen.delete(i); b.classList.add("an"); li.classList.add("gut"); o.dann?.(i);
        if (offen.size) return sag("<strong>Correct.</strong> " + ja, true); sag(`<strong>Correct.</strong> ${ja} ${o.ok}`, true); zu(); k.fertig(aus); }; return b; }); });
  knopf.onclick = () => { const i = [...offen][0], [ja, nein] = [].concat(o.zeilen[i][2]); sag(`${o.zeilen[i][4] || o.zeilen[i][0]}: ${nein && !knopf.war ? nein : ja}`); knopf.war = !knopf.war; };
};
const ordnenT = o => (d, k) => {
  const { box, aus, knopf, sag, zu } = kasten(d, k, N(o.frage), '<ol class="heft"></ol><div class="ordnen"></div>'), heft = box.querySelector("ol"), feld = box.querySelector(".ordnen"), html = z => F(z[0], o.ziel) + (z[1] ? `<span class="um">| ${F(z[1])}</span>` : ""); let nr = 0;
  const dazu = () => { const z = o.zeilen[nr++]; heft.insertAdjacentHTML("beforeend", `<li class="dazu"><span>${N(z[2])}</span><b>${html(z)}</b></li>`); };
  dazu();
  for (const i of o.gemischt) { const b = document.createElement("button"); b.type = "button"; b.innerHTML = html(o.zeilen[i]); feld.append(b);
    b.onclick = () => { if (i !== nr) return sag(o.zeilen[i][3]); b.remove(); dazu(); if (nr === o.zeilen.length) { feld.remove(); zu(); sag("<strong>Correct.</strong> " + o.ok, true); o.dann?.(); k.fertig(aus); } else { aus.className = "antwort"; aus.innerHTML = ""; knopf.war = false; } }; }
  knopf.onclick = () => { const v = o.zeilen[nr - 1]; sag(knopf.war ? `The next line is ${F(o.zeilen[nr][0])}.` : v[1] ? `Do what comes after the line: |\u00a0${F(v[1])}. Which line do you get?` : "Next, plug in the numbers. Then calculate."); knopf.war = true; };
};
const tippT = o => (d, k) => {
  const { aus, knopf, sag, zu, box } = kasten(d, k, "<span></span>", '<div class="tipp"></div>'), feld = box.querySelector(".tipp"), kopf = box.querySelector("p span:last-child"); let i = 0;
  const frage = () => { kopf.innerHTML = N(o.fragen[i].frage); };
  o.teile.forEach((t, j) => { if (/[=·]/.test(t)) return void feld.insertAdjacentHTML("beforeend", `<span>${t}</span>`); const b = document.createElement("button"); b.type = "button"; b.innerHTML = t; feld.append(b);
    b.onclick = () => { const f = o.fragen[i]; if (!f) return; if (j !== f.richtig) return sag(f.falsch[j]); b.classList.add("an"); o.dann?.(i); i++; if (i === o.fragen.length) { zu(); sag("<strong>Correct.</strong> " + f.ok, true); k.fertig(aus); } else { sag("<strong>Correct.</strong> " + f.ok + " The next question is at the top.", true); frage(); } }; });
  knopf.onclick = () => sag(o.fragen[i].hilfe); frage();
};
$("schnur").oninput = () => {
  const r = +$("schnur").value, t = $("schnur-text"), genau = Math.abs(r - 3) < .01, soll = Math.PI * r * r / 28;
  hof($("d1"), { r, rot: genau ? 1 : Math.min(1 / soll, 1), voll: genau ? 0 : Math.max(1 - soll, 0), text: "?\u00a0m" }); t.classList.toggle("gut", genau);
  t.textContent = genau ? "That works. The circle is finished and the bucket is empty. How many meters of string is that? You can figure it out from the 28\u00a0m². You’ll soon find out how." : r < 3 ? "Too short. The circle is finished, but there is paint left in the bucket." : "Too long. The bucket is empty, but the circle is not finished.";
  $("schnur").setAttribute("aria-valuetext", genau ? "just right" : r < 3 ? "too short" : "too long"); if (genau) fertigMit($("eimer-1"));
};
$("schnur").oninput();
beimZeigen["eimer-1"] = einmal(filmBuehne($("eimer-1"), szeneFilm("formeln-umstellen-1", KINOTEXT)));
function obenbild(A, r) {
  const svg = $("f1"), add = blatt(svg, 300), c = [360, 150], R = 136, t = (x, y, s, f) => { const e = add(schrift([x, y], s)); e.style.fill = f; e.style.stroke = "#fff"; };
  add(el("rect", { width: 720, height: 300, fill: "#c9ccd1" })); add(el("circle", { cx: c[0], cy: c[1], r: R, fill: "#ea9b8b" })); add(linie(c, [c[0] + R, c[1]], { stroke: "#8a1660", "stroke-width": 6 })); add(el("circle", { cx: c[0], cy: c[1], r: 10, fill: "#5b3a1e" }));
  t(c[0] + 70, c[1] - 26, r, "#8a1660"); t(c[0], c[1] + 66, A, "#1259a8");
}
obenbild("28\u00a0m²", "String ?");
kette("a-f1", [tippT({ teile: ["A", "=", "π", "·", "r²"], dann: i => i ? obenbild("A = 28\u00a0m²", "r = ?") : obenbild("A = 28\u00a0m²", "String ?"), fragen: [
  { frage: "Tap: where is the area, the 28 m²?", richtig: 0, ok: "28 m² is the area of the circle, so A = 28.", hilfe: "28 m² means square meters, so it is an area. Which letter stands for the area? Tap A.", falsch: { 2: "π is not a placeholder. It is always the same number, about 3.14.", 4: "r is the radius, so it is a length in meters. But 28 m² is an area." } },
  { frage: "Tap: where is the string?", richtig: 4, ok: "The string is the radius r. You already know π, it is about 3.14. So only r is unknown: 28 = π · r². It works like x in an equation.", hilfe: "The string is the radius of the circle. Which letter stands for the radius? Tap r².", falsch: { 0: "A is the area, and you already know it: 28 m².", 2: "You know π, it is always about 3.14." } }] })]);
const F2 = b => rechteckbild($("f2"), { a: 7, b: 5, text: { a: "l = 7 m", b, A: "A = 35 m²" } });
F2("w = ?");
kette("a-f2", [
  zahlT({ frage: "How wide is the bed? In other words, what is w?", einheit: "m", wert: 5, dann: () => F2("w = 5 m"), ok: "Divide both sides by 7: 35 ÷ 7 = 5.", fehler: [[245, "You multiplied. But w is already multiplied by 7. You undo that by dividing."], [28, "You worked out 35 − 7. Between 7 and w is a times sign. The opposite of multiplying is dividing."], [42, "You added. 7 times w has to give 35."]], sonst: "Length times width is 35. 7 times which number is 35?", hilfen: ["Plug in A = 35 and l = 7: 35 = 7 · w. w is multiplied by 7.", "The opposite of multiplying by 7 is dividing by 7.", "35 ÷ 7 = 5."] }),
  wahlT({ frage: "And with letters? In A = l · w, you want w alone. Which formula is right?", hilfe: "With numbers it was w = 35 ÷ 7. The 35 is A, and the 7 is l.", antworten: [
    [F("w = A · l", "w"), false, "Plug in the numbers from before: 35 · 7 = 245. But w was 5."], [F("w = A ÷ l", "w"), true, "w = A ÷ l. With the numbers: 35 ÷ 7 = 5. So with letters you do the same as with numbers."], [F("w = A − l", "w"), false, "Plug in the numbers from before: 35 − 7 = 28. But w was 5."], [F("w = l ÷ A", "w"), false, "Plug in the numbers from before: 7 ÷ 35 is less than 1. But w was 5."]] })]);
const M1 = (a, b) => maschine($("m1"), { w: [["Radius r", "4 cm"], ["", a], ["Area A", b]], hin: ["squared", "· π"] });
kette("a-m1", [
  zahlT({ bild: () => M1("?", " "), frage: "What number comes after “squared”?", einheit: "cm²", wert: 16, ok: "4² = 4 · 4 = 16.", dann: () => M1("16", "?"), fehler: [[8, "You worked out 4 · 2. But squared means 4 · 4."], [12.57, "That is 4 · π. Squaring comes first.", .06]], sonst: "Squared means: the number times itself.", hilfen: ["Squared means: the number times itself.", "4 · 4 = 16."], ende: { wert: 50.25, tol: .06, einheit: "cm²" } }),
  zahlT({ bild: () => M1("16", "?"), frage: "What is the area A? Round to one decimal place.", einheit: "cm²", wert: 50.25, tol: .06, ok: "16 · π ≈ 50.3. With 3.14 you get 50.24 and round to 50.2. Both are right.", dann: () => M1("16", "≈ 50.3"), fehler: [[157.9, "You multiplied by π first and then squared. But the ² belongs only to r.", .4], [25.13, "You worked out 8 · π. After “squared” you have 16.", .06], [19.1, "You worked out 16 + 3.14. It says times there.", .1]], sonst: "Take the 16 and multiply by π.", hilfen: ["Take the 16 from the middle.", "16 · 3.14 = 50.24, which rounds to 50.2."] })]);
const M2 = (r, m, zur, ball = null) => maschine($("m2"), { w: [["Radius r", r], ["", m], ["Area A", "314 cm²"]], hin: ["squared", "· π"], rueck: zur, ball });
kette("a-m2", [
  wahlT({ bild: () => M2("?", "?", ["?", "?"]), frage: "You start on the right at 314. What do you do first?", hilfe: "The arrow “· π” leads to 314. Which calculation undoes multiplying by π?", dann: () => M2("?", "100", ["?", "÷ π"]), antworten: [
    ["take the square root", false, "The square root undoes “squared.” But right before the 314 is “· π.”"], ["minus π", false, "Minus only undoes plus. Here it is times π."], ["divide by π", true, "Multiplying by π came last, so it gets undone first. 314 ÷ 3.14 = 100."], ["divide by 2", false, "Nowhere in the machine do you multiply by 2."]] }),
  zahlT({ bild: () => M2("?", "100", ["?", "÷ π"]), frage: "Now there is 100 in the middle. What is the radius r?", einheit: "cm", wert: 10, ok: "√100 = 10, because 10 · 10 = 100. The square root undoes “squared.”", dann: () => bewegung($("m2"), 3000, t => M2(t < 2700 ? "?" : "10 cm", "100", ["√", "÷ π"], weich(t, 400, 2300)), 50), fehler: [[50, "You took half. But “squared” means r times r, not r times 2."], [10000, "You squared again. But you are going backward: which number times itself is 100?"], [31.83, "You have already divided by π. Now undo “squared.”", .1]], sonst: "Which number times itself is 100?", hilfen: ["From r to 100 you went with “squared,” so r · r = 100.", "Which number times itself is 100?", "10 · 10 = 100, so r = 10."] })]);
const M3 = (hin, t, zur) => maschine($("m3"), { w: [["", "x"], ["", t]], hin: [hin], rueck: [zur] });
M3("· 6", "x · 6", "?");
kette("a-m3", [paareT({ frage: "In each row, tap the opposite.", dann: i => M3(...[["· 6", "x · 6", "÷ 6"], ["+ 6", "x + 6", "− 6"], ["÷ 2", "x ÷ 2", "· 2"], ["squared", "x²", "√"]][i]), ok: "Plus and minus go together. So do times and divided by, and squared and square root.", zeilen: [
  ["x · 6", 1, ["Dividing by 6 undoes multiplying by 6.", "Try it with x = 2: 2 · 6 = 12. How do you get from 12 back to 2?"], ["− 6", "÷ 6"]],
  ["x + 6", 0, ["Subtracting 6 undoes adding 6.", "Try it with x = 2: 2 + 6 = 8. How do you get from 8 back to 2?"], ["− 6", "÷ 6"]],
  ["x ÷ 2", 1, ["Multiplying by 2 makes the half whole again.", "Try it with x = 10: 10 ÷ 2 = 5. How do you get from 5 back to 10?"], ["÷ 2", "· 2"]],
  ["x²", 1, ["The square root undoes squaring.", "Try it with x = 5: 5² = 25. How do you get from 25 back to 5?"], ["÷ 2", "√"]]] })]);
const U1 = (a, summe) => rechteckbild($("u1"), { a: 8, b: 5, zaun: true, text: { a, b: "w = 5 m", U: "Fence all around", U2: "P = 26 m", summe } }); rechteckbild($("u2"), { a: 8, b: 5, zaun: true, text: { a: "l = ?", b: "w", U: "Perimeter P " } });
$("u2").querySelectorAll("text")[0].setAttribute("class", "t-gross");
kette("a-u1", [
  zahlT({ bild: () => U1("l", "l + l = ?"), frage: "How many meters are left for the two sides l together?", einheit: "m", wert: 16, ok: "2w = 2 · 5 = 10, and 26 − 10 = 16. So 2l = 16.", fehler: [[21, "You took away only one side w. There are two of them."], [31, "You added 5. The two sides w are already part of the 26 m."], [13, "13 m is l and w together. We want the two sides l."], [10, "10 m is the two sides w. How much is left for the two sides l?"]], sonst: "Take the two sides w away from 26 m.", hilfen: ["The two sides w are 2 · 5 = 10 together.", "26 − 10 = 16."], ende: { wert: 8, einheit: "m" } }),
  zahlT({ bild: () => U1("l = ?"), frage: "How long is l?", einheit: "m", wert: 8, dann: () => U1("l = 8 m"), ok: "16 ÷ 2 = 8. Check: 2 · 8 + 2 · 5 = 26.", fehler: [[14, "You subtracted 2. But 2l means 2 times l."], [32, "You doubled. 16 m is already both sides together."], [16, "16 m is both sides l together."], [4, "You divided by 4. The sides w are already gone, so only two sides l are left."]], sonst: "Two sides of the same length are 16 m together.", hilfen: ["2l = 16. l is multiplied by 2.", "16 ÷ 2 = 8."] })]);
kette("a-u2", [
  umfT({ frage: "Solve for l.", ziel: "l", ok: "With the numbers from before: (26 − 10) ÷ 2 = 8.", z: {
    s: { l: "P", r: "2l + 2w", h: "Only l should be left on the right. The 2w is added. What undoes adding 2w?", w: [["− 2", null, "The 2 is multiplied by l, not added. Minus 2 does not undo times 2."], ["− 2w", "a", "Subtracting 2w undoes adding 2w."], ["− 2l", null, "That is allowed, but then l is on the left with a minus sign in front. We leave l on the right."], ["÷ 2", "b", "Every term on the right is divided by 2: 2l becomes l, and 2w becomes w."]] },
    a: { l: "P − 2w", r: "2l", h: "2l means 2 times l. What undoes multiplying by 2?", w: [["− 2", null, "2l means 2 times l. Minus 2 does not undo times 2."], ["÷ 2", "ae", "The whole left side is divided by 2, so you need parentheses."], ["· 2", null, "Then the right side is 4l. But you want just one l."]] },
    ae: { l: "(P − 2w) ÷ 2", r: "l", erg: "l = (P − 2w) ÷ 2" },
    b: { l: "P ÷ 2", r: "l + w", h: "w is added to l. What undoes adding w?", w: [["÷ w", null, "w is added, not multiplied. Dividing only undoes multiplying."], ["− 2w", null, "You have already divided by 2. There is only one w left on the right."], ["− w", "be", "Subtracting w undoes adding w."]] },
    be: { l: "P ÷ 2 − w", r: "l", erg: "l = P ÷ 2 − w", ok: "With the numbers from before: 26 ÷ 2 − 5 = 8. You divided by 2 first, and that works here, too." } } }),
  paareT({ frage: "<span class=\"vor\">Three students solved P = 2l + 2w for l. Test with P = 26 and w = 5. Then you have to get l = 8.</span>Which formulas are right?", knoepfe: ["works", "does not work"], ok: "When you divide, you have to divide everything on both sides, every term.", zeilen: [
    [F("l = (P − 2w) ÷ 2", "l"), 0, ["(26 − 10) ÷ 2 = 8. That works.", "Check it: parentheses first, 26 − 10 = 16. Then 16 ÷ 2."]],
    [F("l = P ÷ 2 − 2w", "l"), 1, ["26 ÷ 2 − 10 = 3, not 8. Only P was divided here, and 2w was forgotten.", "Check it: 26 ÷ 2 = 13. Then 13 − 10."]],
    [F("l = P ÷ 2 − w", "l"), 0, ["26 ÷ 2 − 5 = 8. Here both were divided, P and 2w.", "Check it: 26 ÷ 2 = 13. Then 13 − 5."]]] })]);
const T1 = t => dreieckbild($("t1"), { g: 5, h: 6, text: t });
kette("a-t1", [
  umfT({ bild: () => T1({ g: "b", A: "A", h: "h = ?" }), frage: "Solve for h.", ziel: "h", ok: "First the half was made whole again.", z: {
    s: { l: "A", r: "b · h ÷ 2", h: "The last step on the right is dividing by 2. What undoes that?", w: [["÷ 2", null, "There is already “÷ 2” on the right. That would take half again. Undoing works with the opposite."], ["· 2", "a", "Multiplying by 2 turns the half back into the whole."], ["− b", null, "b is multiplied by h. Minus only undoes plus."], ["÷ b", "b", "That works, too. b is gone, but h is still cut in half."]] },
    a: { l: "2A", r: "b · h", h: "h is multiplied by b. What undoes that?", w: [["÷ 2", null, "Then you are back at the start."], ["− b", null, "b is multiplied by h. Minus only undoes plus."], ["÷ b", "e", "Dividing by b undoes multiplying by b."]] },
    b: { l: "A ÷ b", r: "h ÷ 2", h: "h is divided by 2. What undoes that?", w: [["÷ 2", null, "Then you take half again."], ["· 2", "be", "Multiplying by 2 turns the half back into the whole."], ["− 2", null, "h is divided by 2. Minus only undoes plus."]] },
    e: { l: "2A ÷ b", r: "h", erg: "h = 2A ÷ b" }, be: { l: "2A ÷ b", r: "h", erg: "h = 2A ÷ b", ok: "(A ÷ b) · 2 is the same as 2A ÷ b." } } }),
  zahlT({ bild: () => T1({ g: "b = 5 cm", A: "15 cm²", h: "h = ?" }), frage: "The triangle has area A = 15 cm² and base b = 5 cm. What is the height h?", einheit: "cm", wert: 6, dann: () => T1({ g: "b = 5 cm", A: "15 cm²", h: "h = 6 cm" }), ok: "2 · 15 ÷ 5 = 30 ÷ 5 = 6. Check: 5 · 6 ÷ 2 = 15.", fehler: [[3, "You forgot the 2. 15 ÷ 5 would be right for a rectangle."], [1.5, "You divided by 2 instead of multiplying by 2."], [150, "You multiplied by 5. It is 2A divided by b."], [37.5, "You worked out 15 · 5 ÷ 2. That is the area formula. We want h."], [30, "30 is 2A. Now divide by b."]], sonst: "Plug A = 15 and b = 5 into h = 2A ÷ b.", hilfen: ["h = 2A ÷ b. Plug in: A = 15 and b = 5.", "2 · 15 = 30.", "30 ÷ 5 = 6."] })]);
dreieckbild($("w1"), { g: 9, h: 6, text: { g: "b = 9 cm", A: "27 cm²", h: "h = ?" } });
const um = (z, u, x = "h") => F(z, x) + (u ? `<span class="um">| ${F(u)}</span>` : "");
$("weg-1").innerHTML = heftSchritte([["Plug in A = 27 and b = 9.", um("27 = 9 · h ÷ 2", "· 2")], ["Times 2: 27 becomes 54.", um("54 = 9 · h", "÷ 9")], ["Divide by 9.", um("6 = h")], ["With the unit:", um("h = 6 cm")]]);
$("weg-2").innerHTML = heftSchritte([["First only letters.", um("A = b · h ÷ 2", "· 2")], ["Times 2.", um("2A = b · h", "÷ b")], ["Divide by b. The formula is rearranged.", um("2A ÷ b = h")], ["Now the numbers: A = 27 and b = 9.", um("h = 2 · 27 ÷ 9 = 6")], ["With the unit:", um("h = 6 cm")]]);
kette("a-w1", [wahlT({ frage: "<span class=\"vor\">You need the height of 10 different triangles.</span>Which way lets you solve for h just once for all 10 triangles?", antworten: [
  ["Way 1: plug in first", false, "Then every equation has different numbers, and you solve for h ten times."], ["Way 2: rearrange first", true, "The formula h = 2A ÷ b works for all ten triangles. For a single problem, way 1 is often easier, because you work with numbers."]] })]);
$("v-satz").innerHTML = `v = d ÷ t &nbsp;or&nbsp; v = ${bruch("d", "t")}`;
const V1 = (s, v, t) => radbild($("v1"), { s, v, t });
kette("a-v1", [
  umfT({ bild: () => V1("d", "v", "t = ?"), frage: "Solve for t.", ziel: "t", ok: "Time is distance divided by speed.", z: {
    s: { l: "v", r: "d ÷ t", h: "t is at the bottom: you divide by t. What undoes that? You know this from rational equations.", w: [["÷ d", null, "That is allowed. Then the right side is 1 ÷ t, and t is still at the bottom. We multiply by t first, so it gets shorter."], ["− t", null, "You divide by t. Minus only undoes plus."], ["· t", "a", "Multiplying by t undoes dividing by t. In this line, d is alone: d = v · t is the formula for distance. But you want t."], ["÷ v", null, "That is allowed. Then the left side is 1, and t is still at the bottom. We multiply by t first, so it gets shorter."]] },
    a: { l: "v · t", r: "d", h: "t is multiplied by v. What undoes that?", w: [["− v", null, "v is multiplied by t. Minus only undoes plus."], ["÷ v", "e", "Dividing by v undoes multiplying by v."], ["÷ t", null, "Then you are back at the start."]] },
    e: { l: "t", r: "d ÷ v" } } }),
  zahlT({ bild: () => V1("d = 45 km", "v = 18 km/h", "t = ?"), frage: "<span class=\"vor\">The tour is 45 km long. The bike goes 18 km/h, which means 18 km every hour.</span>How many hours does the tour take?", einheit: "hours", wert: 2.5, dann: () => V1("d = 45 km", "v = 18 km/h", "t = 2.5 h"), ok: "45 ÷ 18 = 2.5. That is 2 hours and 30 minutes.", fehler: [[810, "You multiplied. Then the tour would take 810 hours."], [.4, "You divided the other way around, 18 ÷ 45. It is t = d ÷ v."], [27, "You subtracted. How many times does 18 km fit into 45 km?"], [2.3, "Almost. 2 hours and 30 minutes is 2.5 hours, because 30 minutes is half an hour.", .001], [150, "Those are minutes. The question asks for hours."]], sonst: "Plug into t = d ÷ v. d is the distance, v is the speed.", hilfen: ["t = d ÷ v. Plug in: d = 45 and v = 18.", "45 ÷ 18 = 2.5."] })]);
const LOHN = n => zettel($("x1"), ["1 hour of work: €13.50", "Money in total: €108", `Hours: ${n}`]);
kette("a-x1", [
  zahlT({ bild: () => wuerfelbild("? cm³"), frage: "<span class=\"vor\">An aluminum cube is 1 cm wide, 1 cm deep and 1 cm tall. That is 1 cm³. It weighs 2.7 g. A bigger piece of aluminum weighs 27 g.</span>How many cm³ is the bigger piece?", einheit: "cm³", wert: 10, dann: () => wuerfelbild("10 cm³"), ok: "27 ÷ 2.7 = 10. That is how many times 2.7 g fits into 27 g.", fehler: [[72.9, "You multiplied. Every cm³ weighs 2.7 g. How many times does 2.7 g fit into 27 g?"], [24.3, "You subtracted. How many times does 2.7 g fit into 27 g?"], [.1, "You divided the other way around.", .006]], sonst: "How many times does 2.7 g fit into 27 g?", hilfen: ["Every cm³ weighs 2.7 g. Together it should be 27 g.", "27 ÷ 2.7 = 10."] }),
  wahlT({ bild: () => dichtebild($("x1"), ["Mass m", "Density D", "Volume V = ?"]), frage: "<span class=\"vor\">Now with letters. Here m is the mass, which means how many grams, not meters. V is the volume in cm³. How many grams 1 cm³ weighs is called the density D. The formula is D = m ÷ V.</span>Which formula gives the volume V?", hilfe: `Just now it was 27 ÷ 2.7. The 27 g is m, and the 2.7 g for 1 cm³ is D. Or rearrange: first ${F("| · V")}, then ${F("| ÷ D")}.`, antworten: [
    [F("V = m · D", "V"), false, "Plug in the numbers from before: 27 · 2.7 = 72.9. But it was 10 cm³."], [F("V = D ÷ m", "V"), false, "Plug in the numbers from before: 2.7 ÷ 27 = 0.1. But it was 10 cm³."], [F("V = m ÷ D", "V"), true, "With the numbers from before: 27 ÷ 2.7 = 10. You rearrange it just like t = d ÷ v."]] }),
  zahlT({ bild: () => LOHN("?"), frage: "<span class=\"vor\">Mia gets €13.50 for every hour of work. In total it is €108.</span>How many hours did she work?", einheit: "hours", wert: 8, dann: () => LOHN("8"), ok: "Money = 13.50 · hours. So hours = 108 ÷ 13.50 = 8.", fehler: [[1458, "You multiplied. No month has that many hours."], [94.5, "You subtracted. How many times does €13.50 fit into €108?"], [.125, "You divided the other way around.", .006]], sonst: "Hours times €13.50 gives €108.", hilfen: ["Money = 13.50 · hours.", "Dividing by 13.50 undoes multiplying by 13.50.", "108 ÷ 13.50 = 8."] })]);
kreisbild($("k1"), { text: { r: "r = ?", A: "A = 200 cm²" } });
kette("a-k1", [ordnenT({ frage: "The first line is already there. Always tap the line that comes next.", ziel: "r", gemischt: [3, 1, 4, 2], dann: () => kreisbild($("k1"), { text: { r: "8.0 cm", A: "A = 200 cm²" } }), ok: "First divide by π, then take the square root. Plug in the numbers last. A radius is a length, so only the positive square root counts.", zeilen: [
  ["A = π · r²", "÷ π", "Write down the formula. Multiplying by π came last, so it gets undone first."],
  ["A ÷ π = r²", "√", "Now r² is alone. The square root undoes squaring.", "This line comes later or has already been used."],
  ["r = √(A ÷ π)", "", "r is alone. Switch the two sides, so r is in front.", "Here the square root is already taken. First r² has to be alone."],
  ["r = √(200 ÷ π)", "", "Plug in the number: A = 200.", "You may calculate that way, too. But here: first finish rearranging the formula, then plug in the 200."],
  ["r ≈ 8.0 cm", "", "Calculate: 200 ÷ π ≈ 63.7 and √63.7 ≈ 8.0.", "That is the result. It comes at the very end."]] })]);
const K2 = r => kreisbild($("k2"), { beet: true, text: { r, A: "A = 20 m²" } });
K2("r = ?");
kette("a-k2", [
  zahlT({ frage: "In between: what is r²? Round to one decimal place.", einheit: "m²", wert: 6.37, tol: .08, ok: "20 ÷ π ≈ 6.4. That is only r², not r yet.", fehler: [[62.8, "You multiplied by π. r² is already multiplied by π. You undo that by dividing.", .2], [4.47, "That is √20. You took the square root first. But multiplying by π came last and has to be undone first.", .05], [16.86, "You subtracted π. Between π and r² is a times sign.", .1], [1.42, "You took the square root first and then divided by π. Undo times π first.", .05], [10, "You divided by 2. Divide by π."]], sonst: "20 = π · r². How do you get rid of π?", hilfen: ["20 = π · r². Divide both sides by π.", "20 ÷ 3.14 ≈ 6.4."], ende: { wert: 2.52, tol: .06, einheit: "m" } }),
  zahlT({ frage: "What is the radius r? Round to one decimal place.", einheit: "m", wert: 2.52, tol: .06, dann: () => K2("r ≈ 2.5 m"), ok: "√6.37 ≈ 2.5. Check: π · 2.5² ≈ 19.6, which is almost 20.", fehler: [[3.2, "You took half. We want the square root: which number times itself is about 6.4?", .06], [1.42, "That is √20 ÷ π. You took the square root too early. Take the square root of 6.4.", .05], [6.37, "That is r². You still need the square root.", .08], [40.8, "You squared. It goes the other way: which number times itself is about 6.4?", 1]], sonst: "Which number times itself is about 6.4?", hilfen: ["r² ≈ 6.4. The square root undoes squaring.", "√6.4 ≈ 2.5."] })]);
einheitbild($("n1"));
const KL = t => `<small>${t}</small>`;
kette("a-n1", [paareT({ frage: "Can this be a length? Calculate with the units only.", knoepfe: ["Length", "not a length"], ok: "If you don’t get a length, the formula is definitely wrong. If you do get one, a number can still be missing, for example the 2.", zeilen: [
  [F("A · b") + KL("area times base"), 1, ["cm² · cm = cm³. That is a volume. The formula is rearranged wrong.", "Put in the units only: cm² · cm."], null, F("A · b")],
  [F("√(A ÷ π)") + KL("for a circle"), 0, ["√cm² = cm. An area under the square root gives a length.", "π has no unit. Under the square root is cm². Which length times itself gives cm²?"], null, F("√(A ÷ π)")],
  [F("V ÷ r") + KL("volume divided by radius"), 1, ["cm³ ÷ cm = cm². That is an area.", "Put in the units only: cm³ ÷ cm."], null, F("V ÷ r")],
  [F("V ÷ (π · r²)") + KL("volume divided by circle area"), 0, ["cm³ ÷ cm² = cm. That fits.", "π has no unit. You are left with cm³ ÷ cm²."], null, F("V ÷ (π · r²)")]] })]);
const Z1 = t => rundbild($("z1"), { r: 5, h: 12.7, text: t });
kette("a-z1", [
  umfT({ bild: () => Z1({ r: "r", V: "V", h: "h = ?" }), frage: "Solve for h.", ziel: "h", ok: "That is volume divided by the base area.", z: {
    s: { l: "V", r: "π · r² · h", h: "h is multiplied by π and by r². What undoes that?", w: [["√", null, "You only need the square root if the letter you want is squared. h has no ²."], ["− π", null, "π is multiplied. Minus only undoes plus."], ["÷ (π · r²)", "e", "You divided by π and r² at once. One at a time works, too: first π, then r²."], ["÷ π", "a", "π is gone."]] },
    a: { l: "V ÷ π", r: "r² · h", h: "h is still multiplied by r². What undoes that?", w: [["√", null, "h has no ². r is known and may keep its ²."], ["− r²", null, "r² is multiplied. Minus only undoes plus."], ["÷ r²", "ae", "r² is gone, too."]] },
    e: { l: "V ÷ (π · r²)", r: "h", erg: "h = V ÷ (π · r²)" }, ae: { l: "V ÷ π ÷ r²", r: "h", erg: "h = V ÷ (π · r²)", ok: "Dividing by π and then by r² is the same as dividing by (π · r²) once." } } }),
  wahlT({ bild: () => Z1({ r: "r = 5 cm", V: "1000 cm³", h: "h = ?" }), frage: "<span class=\"vor\">The can has to hold 1000 cm³, which is 1 liter. The radius is 5 cm.</span>What do you type into the calculator?", hilfe: "The calculator does times and divided by in order from the left. Which numbers do you want to divide by?", antworten: [
    [F("1000 ÷ π · 5²"), false, "This way it divides only by π and then multiplies by 25. You get almost 8000 cm, which is 80 meters. Both π and 5² have to go inside the parentheses."], [F("1000 ÷ (π · 5²)"), true, "The parentheses hold π and 5² together. Without parentheses, 1000 ÷ π ÷ 5² also works."], [F("1000 · π · 5²"), false, "This way you multiply. But you want to divide by π and by 5²."]] }),
  zahlT({ frage: "How tall does the can have to be? Round to one decimal place.", einheit: "cm", wert: 12.73, tol: .06, dann: () => Z1({ r: "r = 5 cm", V: "1000 cm³", h: "h ≈ 12.7 cm" }), ok: "1000 ÷ (π · 25) ≈ 12.7. Unit: cm³ ÷ cm² = cm. That is a length.", fehler: [[7959, "You left out the parentheses. You divided only by π and then multiplied by 25.", 6], [63.66, "You didn’t square the 5. It is π · 5².", .1], [40, "You forgot π."], [31.8, "You worked out 5 · 2. 5² means 5 · 5.", .1], [78.5, "That is the base area π · 5². Now divide 1000 by this number.", .1]], sonst: "Type 1000 ÷ (π · 5²).", hilfen: ["Base area: π · 5² = 3.14 · 25 = 78.5.", "1000 ÷ 78.5 ≈ 12.7."] })]);
const Z2 = t => rundbild($("z2"), { r: 6, h: 8, text: t });
kette("a-z2", [
  umfT({ bild: () => Z2({ r: "r = ?", V: "V", h: "h" }), frage: "Solve for r.", ziel: "r", ok: "First divide by everything next to r². The order doesn’t matter. The square root comes last.", z: {
    s: { l: "V", r: "π · r² · h", h: "π and h are still next to r². They are multiplied and have to go first.", w: [["√", null, "You can take the square root now, but then you need it for everything, including π and h. That gets long. We first divide by what is next to r²."], ["÷ 2", null, "r² means r times r, not 2 times r."], ["÷ h", "h", "h is gone."], ["÷ (π · h)", "q", "π and h are gone at once."], ["÷ π", "p", "π is gone."]] },
    h: { l: "V ÷ h", r: "π · r²", h: "π is still next to r². It is multiplied.", w: [["√", null, "You can take the square root now, but then you need it for everything, including π. That gets long. We divide by π first."], ["− π", null, "π is multiplied. Minus only undoes plus."], ["÷ π", "q", "Dividing by h and by π is the same as dividing by (π · h)."]] },
    p: { l: "V ÷ π", r: "r² · h", h: "h is still next to r². It is multiplied.", w: [["√", null, "You can take the square root now, but then you need it for everything, including h. That gets long. We divide by h first."], ["÷ h", "q", "Dividing by π and by h is the same as dividing by (π · h)."], ["− h", null, "h is multiplied. Minus only undoes plus."]] },
    q: { l: "V ÷ (π · h)", r: "r²", h: "Now r² is alone. What undoes squaring?", w: [["÷ 2", null, "r² means r times r. Dividing by 2 only undoes times 2."], ["√", "e", "The square root undoes squaring."], ["÷ r", null, "Then there is an r on the left, too. But you want r on one side only."]] },
    e: { l: "√(V ÷ (π · h))", r: "r", erg: "r = √(V ÷ (π · h))" } } }),
  zahlT({ bild: () => Z2({ r: "r = ?", V: "905 cm³", h: "h = 8 cm" }), frage: "<span class=\"vor\">The can is 8 cm tall and holds 905 cm³.</span>What is r²? Round to a whole number.", einheit: "cm²", wert: 36, tol: .1, ok: "905 ÷ (π · 8) ≈ 36. That is only r².", fehler: [[2304.6, "You left out the parentheses. You divided by π and then multiplied by 8.", 3], [113, "You forgot π. You have already divided by 8.", .3], [288, "So far you divided only by π. Now divide by 8, too.", .4], [18, "You went too far and took half. The question asks for r².", .1]], sonst: "Type 905 ÷ (π · 8).", hilfen: ["π · 8 ≈ 25.1.", "905 ÷ 25.1 ≈ 36."], ende: { wert: 6, tol: .02, einheit: "cm" } }),
  zahlT({ frage: "What is the radius r? Round to whole centimeters.", einheit: "cm", wert: 6, tol: .02, dann: () => Z2({ r: "r = 6 cm", V: "905 cm³", h: "h = 8 cm" }), ok: "√36 = 6. Check: π · 6² · 8 ≈ 905.", fehler: [[18, "You took half. Which number times itself is 36?"], [36, "36 is r². You still need the square root."]], sonst: "Which number times itself is 36?", hilfen: ["r² = 36.", "√36 = 6."] })]);
kette("a-c1", [
  umfT({ bild: () => { rundbild($("c1"), { r: 5, h: 8, spitz: true, text: { r: "r", V: "V", h: "h = ?" } }); $("c-satz").innerHTML = "V = π · r² · h ÷ 3"; $("kegel").querySelector("h2").textContent = "The cone: divided by 3"; }, frage: "Cone: solve for h.", ziel: "h", ok: "Just like the cylinder, but multiply by 3 first.", z: {
    s: { l: "V", r: "π · r² · h ÷ 3", h: "The last step on the right is dividing by 3. What undoes that?", w: [["÷ 3", null, "There is already “÷ 3” on the right. Undoing works with the opposite."], ["√", null, "h has no ². You don’t need a square root here."], ["· 3", "a", "Multiplying by 3 turns the third back into the whole."], ["÷ (π · r²)", "b", "That works, too. But h is still divided by 3."]] },
    a: { l: "3V", r: "π · r² · h", h: "h is multiplied by π · r². What undoes that?", w: [["− (π · r²)", null, "π · r² is multiplied. Minus only undoes plus."], ["÷ (π · r²)", "e", "π and r² are gone."], ["÷ 3", null, "Then you are back at the start."]] },
    b: { l: "V ÷ (π · r²)", r: "h ÷ 3", h: "h is divided by 3. What undoes that?", w: [["− 3", null, "h is divided by 3. Minus only undoes plus."], ["÷ 3", null, "Then you divide again."], ["· 3", "e", "Multiplying by 3 turns the third back into the whole."]] },
    e: { l: "3V ÷ (π · r²)", r: "h", erg: "h = 3V ÷ (π · r²)" } } }),
  wahlT({ bild: () => { kugelbild($("c1"), { r: "r = ?", V: "V" }); $("c-satz").innerHTML = `V = ${bruch(4, 3)} · π · r³<br>or V = 4 · π · r³ ÷ 3`; $("kegel").querySelector("h2").textContent = "The sphere: r cubed"; }, dann: () => kugelbild($("c1"), { r: "r = 5 cm", V: "V" }), frage: '<span class="vor">The <a href="../volume-and-surface-area-of-a-sphere/">sphere</a> has r³, which means r · r · r. You have already multiplied by 3 and divided by 4 and π. Now you have r³ = 125 cm³.</span>What is r?', hilfe: "Try it: 2 · 2 · 2 = 8 and 4 · 4 · 4 = 64. What comes next?", antworten: [
    ["125 ÷ 3, so about 41.7 cm", false, "r³ means r · r · r, not 3 · r."], ["√125, so about 11.2 cm", false, "The square root goes with squaring: 11.2 · 11.2 ≈ 125. Here you need three equal numbers."], ["5 cm", true, "5 · 5 · 5 = 125. This is called the cube root. On the calculator it is the ∛ key."]] })]);
const P1 = t => trapezbild($("p1"), { a: 10, c: 6, h: 4, text: t });
const TW = "is inside the parentheses. Everything in the parentheses is still multiplied by h. First undo what is outside.";
kette("a-p1", [
  umfT({ bild: () => P1({ a: "b₁", c: "b₂", h: "h = ?", A: "A" }), frage: "Easy: solve for h.", ziel: "h", ok: "The parentheses (b₁ + b₂) stay together the whole time.", z: {
    s: { l: "A", r: "(b₁ + b₂) · h ÷ 2", h: "The last step on the right is dividing by 2. What undoes that?", w: [["− b₁", null, "b₁ " + TW], ["· 2", "a", "Multiplying by 2 turns the half back into the whole."], ["÷ 2", null, "There is already “÷ 2” on the right. Undoing works with the opposite."], ["÷ (b₁ + b₂)", "b", "That works, too. But h is still cut in half."]] },
    a: { l: "2A", r: "(b₁ + b₂) · h", h: "h is multiplied by the whole sum in parentheses.", w: [["− (b₁ + b₂)", null, "The sum in parentheses is multiplied. Minus only undoes plus."], ["÷ b₁", null, "h is multiplied by the whole sum in parentheses, not just by b₁. Divide by the whole sum."], ["÷ (b₁ + b₂)", "e", "You divided by the whole sum in parentheses."]] },
    b: { l: "A ÷ (b₁ + b₂)", r: "h ÷ 2", h: "h is divided by 2. What undoes that?", w: [["÷ 2", null, "Then you take half again."], ["· 2", "e", "Multiplying by 2 turns the half back into the whole."]] },
    e: { l: "2A ÷ (b₁ + b₂)", r: "h", erg: "h = 2A ÷ (b₁ + b₂)" } } }),
  umfT({ bild: () => P1({ a: "b₁ = ?", c: "b₂", h: "h", A: "A" }), frage: "Hard: solve for b₁. You need three steps.", ziel: "b₁", ok: "First undo everything outside. Then you can drop the parentheses, and b₂ comes last.", z: {
    s: { l: "A", r: "(b₁ + b₂) · h ÷ 2", h: "b₁ is inside the parentheses. First clear away what is outside: the last step is dividing by 2.", w: [["− b₂", null, "b₂ " + TW], ["· 2", "a", "Multiplying by 2 turns the half back into the whole."], ["÷ h", "b", "h is gone. But the sum in parentheses is still cut in half."], ["÷ 2", null, "There is already “÷ 2” on the right. Undoing works with the opposite."]] },
    a: { l: "2A", r: "(b₁ + b₂) · h", h: "The sum in parentheses is still multiplied by h.", w: [["− b₂", null, "b₂ " + TW], ["÷ h", "c", "Now nothing is outside anymore, so you don’t need the parentheses."], ["− h", null, "h is multiplied. Minus only undoes plus."]] },
    b: { l: "A ÷ h", r: "(b₁ + b₂) ÷ 2", h: "The sum in parentheses is still divided by 2.", w: [["− b₂", null, "b₂ is still inside the parentheses, and that sum is cut in half. Undo the half first."], ["· 2", "c", "Now nothing is outside anymore, so you don’t need the parentheses."]] },
    c: { l: "2A ÷ h", r: "b₁ + b₂", h: "b₂ is added to b₁. What undoes that?", w: [["÷ b₂", null, "b₂ is added. Dividing only undoes multiplying."], ["− b₂", "e", "Subtracting b₂ undoes adding b₂."], ["− b₁", null, "That is allowed, but then l is on the left with a minus sign in front. We leave l on the right."]] },
    e: { l: "2A ÷ h − b₂", r: "b₁", erg: "b₁ = 2A ÷ h − b₂" } } }),
  zahlT({ bild: () => P1({ a: "b₁ = ?", c: "b₂ = 6 cm", h: "h = 4 cm", A: "32 cm²" }), frage: "A trapezoid has A = 32 cm², h = 4 cm and b₂ = 6 cm. How long is b₁?", einheit: "cm", wert: 10, dann: () => P1({ a: "b₁ = 10 cm", c: "b₂ = 6 cm", h: "h = 4 cm", A: "32 cm²" }), ok: "2 · 32 ÷ 4 − 6 = 16 − 6 = 10. Check: (10 + 6) · 4 ÷ 2 = 32.", fehler: [[2, "You forgot the 2. Start with 2 · 32."], [16, "16 is b₁ + b₂, both bases together. Now subtract b₂."], [22, "You added b₂. Subtract it instead."], [-2, "You took half instead of multiplying by 2."], [5, "You took half again at the end. The 2 is already used up."]], sonst: "Plug into b₁ = 2A ÷ h − b₂.", hilfen: ["b₁ = 2A ÷ h − b₂. Plug in: A = 32, h = 4 and b₂ = 6.", "2 · 32 = 64, and 64 ÷ 4 = 16.", "16 − 6 = 10."] })]);
const Q1 = p => zettel($("q1"), ["Principal P = €800", "Interest I = €24 for one year", `Rate r = ${p} (percent)`]);
kette("a-q1", [
  umfT({ bild: () => Q1("?"), frage: "Solve for r.", ziel: "r", ok: "This is the same order as with the triangle.", z: {
    s: { l: "I", r: "P · r ÷ 100", h: "The last step on the right is dividing by 100. What undoes that?", w: [["− P", null, "P is multiplied by r. Minus only undoes plus."], ["÷ 100", null, "There is already “÷ 100” on the right. Undoing works with the opposite."], ["· 100", "a", "Multiplying by 100 undoes dividing by 100."], ["÷ P", "b", "That works, too. But r is still divided by 100."]] },
    a: { l: "100 · I", r: "P · r", h: "r is multiplied by P. What undoes that?", w: [["÷ P", "e", "Dividing by P undoes multiplying by P."], ["− P", null, "P is multiplied by r. Minus only undoes plus."], ["÷ 100", null, "Then you are back at the start."]] },
    b: { l: "I ÷ P", r: "r ÷ 100", h: "r is divided by 100. What undoes that?", w: [["− 100", null, "r is divided by 100. Minus only undoes plus."], ["· 100", "e", "Multiplying by 100 undoes dividing by 100."]] },
    e: { l: "100 · I ÷ P", r: "r", erg: "r = 100 · I ÷ P" } } }),
  zahlT({ frage: "€800 earned €24 of interest in one year. What percent is that?", einheit: "%", wert: 3, dann: () => Q1("3%"), ok: "100 · 24 ÷ 800 = 2400 ÷ 800 = 3. Check: 800 · 3 ÷ 100 = 24.", fehler: [[.03, "0.03 is I ÷ P. You still have to multiply by 100.", .001], [33.3, "You divided P by I. It is 100 · I ÷ P.", .1], [192, "You worked out 800 · 24 ÷ 100. That would give interest, but we want r."], [3333, "You switched P and I. It is 100 · I ÷ P.", 1]], sonst: "Plug into r = 100 · I ÷ P.", hilfen: ["r = 100 · I ÷ P. Plug in: I = 24 and P = 800.", "100 · 24 = 2400.", "2400 ÷ 800 = 3."] })]);
const zz = n => zahl(n), PI = Math.PI;
const ARTEN = {
  dreieck: () => { const g = wuerfel([4, 6, 8, 10, 12]), h = wuerfel([3, 5, 7, 9].filter(h => h <= g * 1.25)), A = g * h / 2; return { f: "A = b · h ÷ 2", x: "h", key: `${g} ${h}`, wert: h, einheit: "cm", um: "h = 2A ÷ b", r: `2 · ${zz(A)} ÷ ${g} = ${zz(2 * A)} ÷ ${g} = ${h}`, text: `A triangle has area A = ${zz(A)} cm² and base b = ${g} cm.`,
    bild: t => dreieckbild($("s1"), { g, h, text: { g: `b = ${g} cm`, A: `${zz(A)} cm²`, h: t } }), vor: { frage: "What is b · h?", einheit: "cm²", wert: 2 * A, ok: `Times 2 turns the triangle into the whole rectangle: 2 · ${zz(A)} = ${zz(2 * A)}.`, fehler: [[A / 2, "You divided by 2. Multiplying by 2 undoes “÷ 2.”"], [A, `${zz(A)} is only half of b · h.`], [A * g, "You multiplied by b. We want b · h, so you only need times 2."], [A / g, "That is h ÷ 2. That works, too, but here we want b · h. So take A times 2."]], sonst: "A is half of b · h.", hilfen: ["A = b · h ÷ 2. First undo “÷ 2”: multiply by 2.", `2 · ${zz(A)} = ${zz(2 * A)}.`] },
    fehler: [[A / g, "You forgot the 2. h = 2A ÷ b."], [A / 2 / g, "You divided by 2 instead of multiplying by 2."], [2 * A - g, "You subtracted. h is multiplied by b, so divide."], [2 * A * g, "You multiplied by b. h is already multiplied by b, so divide."], [2 * A, "That is b · h. Now divide by b."]] }; },
  umfang: () => { const b = wuerfel([3, 4, 6, 7]), a = b + wuerfel([1, 3, 5]), U = 2 * (a + b); return { f: "P = 2l + 2w", x: "l", key: `${a} ${b}`, wert: a, einheit: "m", um: "l = (P − 2w) ÷ 2", r: `(${U} − ${2 * b}) ÷ 2 = ${2 * a} ÷ 2 = ${a}`, text: `A rectangle has perimeter P = ${U} m. Side w is ${b} m long.`,
    bild: t => rechteckbild($("s1"), { a, b, zaun: true, text: { a: t, b: `w = ${b} m`, U: `P = ${U} m` } }), vor: { frage: "What is 2l, both sides l together?", einheit: "m", wert: 2 * a, ok: `${U} − ${2 * b} = ${2 * a}.`, fehler: [[U - b, "You subtracted only one w. There are two."], [U / 2, "That is l + w. We want 2l."], [U + 2 * b, "You added 2w. Subtract it instead."], [2 * b, "That is 2w. How much is left for 2l?"]], sonst: "P = 2l + 2w. First subtract 2w.", hilfen: [`2w = 2 · ${b} = ${2 * b}.`, `${U} − ${2 * b} = ${2 * a}.`] },
    fehler: [[2 * a, "That is both sides l together."], [U / 2 - 2 * b, "You divided only P by 2. You have to divide 2w, too."], [(U - b) / 2, "You subtracted only one w. There are two."], [U - b, "You subtracted only one w, and there are two sides l."], [U / 2, "That is l + w. You still have to remove w."], [2 * a - 2, "2l means 2 times l. Dividing by 2 undoes that."]] }; },
  zeit: () => { const v = wuerfel([12, 16, 20, 60, 80]), t = wuerfel([1.5, 2.5, 3, 3.5, 4]), s = v * t; return { f: "v = d ÷ t", x: "t", key: `${v} ${t}`, wert: t, einheit: "h", um: "t = d ÷ v", tip: "t is at the bottom. Bring it up with times t.", r: `${zz(s)} ÷ ${v} = ${zz(t)}`, text: `The distance d is ${zz(s)} km and the speed v is ${v} km/h. Find the time t in hours (h).`,
    bild: x => v > 20 ? zettel($("s1"), [`Distance d = ${zz(s)} km`, `Speed v = ${v} km/h`, `Time ${x}`]) : radbild($("s1"), { s: `d = ${zz(s)} km`, v: `v = ${v} km/h`, t: x }), fehler: [[s * v, "You multiplied. Then the time would be huge."], [v / s, "You divided the other way around. t = d ÷ v."], [s - v, "You subtracted. How many times does v fit into d?"], [t * 60, "Those are minutes. The question asks for hours."]] }; },
  volumen: () => { const [d, was] = wuerfel([[2.7, "aluminum"], [7.9, "iron"], [19.3, "gold"], [8.9, "copper"]]), V = wuerfel([10, 20, 50, 100]), m = rund(d * V, 1); return { f: "D = m ÷ V", x: "V", key: `${d} ${V}`, wert: V, einheit: "cm³", um: "V = m ÷ D", tip: "V is at the bottom. Bring it up with times V.", r: `${zz(m)} ÷ ${zz(d)} = ${V}`, text: `A piece of ${was} has mass m = ${zz(m)} g. The density of ${was} is D = ${zz(d)} g per cm³.`,
    bild: x => dichtebild($("s1"), [`m = ${zz(m)} g`, `D = ${zz(d)} g per cm³`, x]), fehler: [[m * d, "You multiplied. V is at the bottom: first times V, then divide by D."], [d / m, "You divided the other way around. V = m ÷ D."], [m - d, "You subtracted. This formula uses division."]] }; },
  kreis: () => { let A; do A = 10 + Math.floor(Math.random() * 190); while ([20, 28, 200].includes(A)); const r = Math.sqrt(A / PI); return { f: "A = π · r²", x: "r", key: `${A}`, wert: r, einheit: "cm", um: "r = √(A ÷ π)", r: `√(${A} ÷ π) ≈ √${zz(rund(A / PI, 1))} ≈ ${zz(rund(r, 1))}`, text: `A circle has area A = ${A} cm².`, bild: t => kreisbild($("s1"), { text: { r: t, A: `A = ${A} cm²` } }),
    fehler: [[Math.sqrt(A) / PI, "You took the square root too early. First divide by π, then take the root."], [A / PI, "That is r². You still need the square root."], [A / PI / 2, "You took half. We want the square root."], [Math.sqrt(A), "You forgot π."], [Math.sqrt(A * PI), "You multiplied by π. Divide by π instead."]] }; },
  zylh: () => { const r = wuerfel([3, 4, 5, 6]), V = wuerfel([300, 400, 500, 600, 700, 800]), h = V / PI / r / r; return { f: "V = π · r² · h", x: "h", key: `${r} ${V}`, gut: h > r && h < 3.2 * r, wert: h, einheit: "cm", um: "h = V ÷ (π · r²)", tip: "Divide by everything next to h. The order doesn’t matter.", r: `${V} ÷ (π · ${r * r}) ≈ ${zz(rund(h, 1))}`, text: `A cylinder has volume V = ${V} cm³ and radius r = ${r} cm.`, bild: t => rundbild($("s1"), { r, h, text: { r: `r = ${r} cm`, V: `${V} cm³`, h: t } }),
    fehler: [[V / PI * r * r, "You left out the parentheses when typing: V ÷ (π · r²)."], [V / PI / r, "You didn’t square r."], [V / r / r, "You forgot π."], [V / PI / 2 / r, "r² means r · r, not 2 · r."], [Math.sqrt(h), "You don’t need a square root here. h has no ²."]] }; },
  zylr: () => { const h = wuerfel([5, 7, 9, 10, 12]), V = wuerfel([200, 300, 400, 500, 700]), r = Math.sqrt(V / PI / h); return { f: "V = π · r² · h", x: "r", key: `${h} ${V}`, gut: h > r && h < 3.2 * r, wert: r, einheit: "cm", um: "r = √(V ÷ (π · h))", tip: "Divide by everything next to r². The square root comes last.", r: `√(${V} ÷ (π · ${h})) ≈ √${zz(rund(r * r, 1))} ≈ ${zz(rund(r, 1))}`, text: `A cylinder has volume V = ${V} cm³ and height h = ${h} cm.`, bild: t => rundbild($("s1"), { r, h, text: { r: t, V: `${V} cm³`, h: `h = ${h} cm` } }),
    fehler: [[r * r, "That is r². You still need the square root."], [r * r / 2, "You took half. We want the square root."], [Math.sqrt(V) / PI / h, "You took the square root too early. It comes last."], [Math.sqrt(V / PI * h), "You left out the parentheses when typing: V ÷ (π · h)."], [Math.sqrt(V / h), "You forgot π."], [V / PI * h, "You left out the parentheses when typing: V ÷ (π · h). And the square root is still missing."]] }; },
  traph: () => { const [a, c] = wuerfel([[9, 5], [8, 4], [10, 6], [7, 5], [11, 7]]), h = wuerfel([3, 4, 5, 6]), A = (a + c) * h / 2; return { f: "A = (b₁ + b₂) · h ÷ 2", x: "h", key: `${a} ${c} ${h}`, wert: h, einheit: "cm", um: "h = 2A ÷ (b₁ + b₂)", r: `2 · ${zz(A)} ÷ ${a + c} = ${h}`, text: `A trapezoid has area A = ${zz(A)} cm². The parallel bases are b₁ = ${a} cm and b₂ = ${c} cm.`, bild: t => trapezbild($("s1"), { a, c, h, text: { a: `b₁ = ${a} cm`, c: `b₂ = ${c} cm`, h: t, A: `${zz(A)} cm²` } }),
    fehler: [[A / (a + c), "You forgot the 2. h = 2A ÷ (b₁ + b₂)."], [A / 2 / (a + c), "You divided by 2 instead of multiplying by 2."], [2 * A / a + c, "You left out the parentheses when typing: 2A ÷ (b₁ + b₂)."], [2 * A / a, "You only divided by b₁. Divide by the whole sum b₁ + b₂."], [2 * A - a - c, "You subtracted the sum in parentheses. It is multiplied by h, so divide."]] }; },
  trapa: () => { const c = wuerfel([3, 4, 5]), h = wuerfel([4, 6]), a = c + wuerfel([2, 4, 5]), A = (a + c) * h / 2; return { f: "A = (b₁ + b₂) · h ÷ 2", x: "b₁", key: `${a} ${c} ${h}`, wert: a, einheit: "cm", um: "b₁ = 2A ÷ h − b₂", r: `2 · ${zz(A)} ÷ ${h} − ${c} = ${a + c} − ${c} = ${a}`, text: `A trapezoid has area A = ${zz(A)} cm² and height h = ${h} cm. The parallel base b₂ is ${c} cm long.`, bild: t => trapezbild($("s1"), { a, c, h, text: { a: t, c: `b₂ = ${c} cm`, h: `h = ${h} cm`, A: `${zz(A)} cm²` } }),
    fehler: [[a + c, "That is b₁ + b₂. Now subtract b₂."], [A / h - c, "You forgot the 2. b₁ = 2A ÷ h − b₂."], [a + 2 * c, "You added b₂. Subtract it instead."], [2 * A - c, "You forgot to divide by h."], [a / 2, "You took half again at the end. The 2 is already used up."]] }; },
  zins: () => { const K = wuerfel([400, 500, 600, 1200, 2000]), p = wuerfel([1.5, 2, 2.5, 4]), Z = K * p / 100; return { f: "I = P · r ÷ 100", x: "r", key: `${K} ${p}`, wert: p, einheit: "%", um: "r = 100 · I ÷ P", r: `100 · ${zz(Z)} ÷ ${K} = ${zz(p)}`, text: `The principal P = €${K} earns I = €${zz(Z)} of interest in one year. Find the rate r in percent.`, bild: t => zettel($("s1"), [`Principal P = €${K}`, `Interest I = €${zz(Z)} per year`, `Rate ${t}`]), ganzfrage: "What percent is it?",
    fehler: [[p / 100, "That is I ÷ P. You still have to multiply by 100."], [K / Z, "You divided P by I. It is 100 · I ÷ P."], [K * Z / 100, "You mixed up r and I. r = 100 · I ÷ P."], [100 * K / Z, "You switched P and I. It is 100 · I ÷ P."]] }; },
  kegel: () => { const r = wuerfel([3, 4, 5]), V = wuerfel([100, 150, 200, 250, 300]), h = 3 * V / PI / r / r; return { f: "V = π · r² · h ÷ 3", x: "h", key: `${r} ${V}`, gut: h > r && h < 3 * r, wert: h, einheit: "cm", um: "h = 3V ÷ (π · r²)", r: `3 · ${V} ÷ (π · ${r * r}) ≈ ${zz(rund(h, 1))}`, text: `A cone has volume V = ${V} cm³ and radius r = ${r} cm.`, bild: t => rundbild($("s1"), { r, h, spitz: true, text: { r: `r = ${r} cm`, V: `${V} cm³`, h: t } }),
    fehler: [[h / 3, "You forgot the 3. Multiplying by 3 undoes “÷ 3.”"], [h / 9, "You divided by 3 instead of multiplying by 3."], [3 * V / PI * r * r, "You left out the parentheses when typing: 3V ÷ (π · r²)."], [3 * V / PI / r, "You didn’t square r."], [3 * V / r / r, "You forgot π."]] }; }
};
const FORMELN = [
  ["P = 4 · s", "s", "Perimeter of a square", ["s = P ÷ 4", "Dividing by 4 undoes multiplying by 4."], ["s = P − 4", "The 4 is multiplied, not added. Divide to undo it."], ["s = P · 4", "s is already multiplied by 4. Undoing works with the opposite."]],
  ["C = 2 · π · r", "r", "Circumference of a circle", ["r = C ÷ (2 · π)", "You divide by both 2 and π."], ["r = C ÷ 2 · π", "This way you only divide by 2 and multiply by π. Both belong inside parentheses."], ["r = √(C ÷ π)", "r has no ² here. You don’t need a square root."]],
  ["V = l · w · h", "h", "Volume of a box", ["h = V ÷ (l · w)", "You divide by both l and w."], ["h = V ÷ l · w", "This way you only divide by l and multiply by w. Both belong inside parentheses."], ["h = V − l · w", "l and w are multiplied. Minus only undoes plus."]],
  ["A = s²", "s", "Area of a square", ["s = √(A)", "The square root undoes squaring."], ["s = A ÷ 2", "s² means s · s, not 2 · s."], ["s = A²", "s is already squared. Undoing works with the opposite."]],
  ["y = m · x + b", "x", "Line", ["x = (y − b) ÷ m", "First subtract b, then divide everything by m."], ["x = y ÷ m − b", "Here b was not divided by m. It is easier to subtract b first."], ["x = (y + b) ÷ m", "b is added. Subtract b to undo that."]],
  ["a² + b² = c²", "a", "Pythagorean theorem", ["a = √(c² − b²)", "First subtract b², then take the square root of everything."], ["a = c − b", "You can’t take the square root of a difference term by term: √(25 − 9) = 4, but 5 − 3 = 2."], ["a = √(c² + b²)", "b² is added. Subtract b² to undo that."]],
  ["LA = π · r · ℓ", "ℓ", "Lateral area of a cone", ["ℓ = LA ÷ (π · r)", "You divide by both π and r."], ["ℓ = LA ÷ π · r", "This way you only divide by π and multiply by r. Both belong inside parentheses."], ["ℓ = √(LA ÷ π)", "ℓ has no ² here. You don’t need a square root."]]
];
const PLAN = ["dreieck", "umfang", "zeit"]; let richtig = 0, nr = 0, letzte = "", stapel = [], fstapel = [], soll = 0;
const mischen = l => l.map(a => [Math.random(), a]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
function gezaehlt(voll) {
  if (voll) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
  richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
}
function ueben() {
  $("ueb-neu").classList.remove("haupt"); const ziel = $("a-ueben"); ziel.replaceChildren(); nr++;
  if (nr > 3 && nr % 3 === 1) {
    if (!fstapel.length) fstapel = mischen(FORMELN); const [f, x, was, ...a] = fstapel.pop(); $("ueb-formel").innerHTML = F(f, x); $("ueb-gegeben").textContent = `${was}. Solve for ${x}.`; zettel($("s1"), [was, F(f).replace(/<[^>]*>/g, ""), `${x} = ?`]); $("s1").setAttribute("aria-label", `A note: ${was}, ${f}. Solve for ${x}.`);
    let falsch = 0; wahlT({ frage: `Which formula is correctly solved for ${x}?`, antworten: mischen(a.map((z, i) => [F(z[0], x), !i, z[1]])) })(ziel, { kopf: "", letzter: false, fertig() { ziel.firstChild.classList.add("geloest"); gezaehlt(false); } });
    return;
  }
  if (!stapel.length) stapel = mischen(Object.keys(ARTEN)).filter(a => a !== letzte.split(" ")[0]);
  const art = PLAN[nr - 1] || stapel.pop(); let A, key; do { A = ARTEN[art](); key = art + " " + A.key; } while (key === letzte || A.gut === false); letzte = key;
  const glatt = Math.abs(A.wert - rund(A.wert, 1)) < 1e-9, l = rund(A.wert, 1), E = A.einheit, name = art === "zins" ? "r = " : A.x + " = ";
  A.bild(name + "?"); $("ueb-formel").innerHTML = F(A.f, A.x); $("ueb-gegeben").textContent = N(A.text); $("s1").setAttribute("aria-label", N(A.text) + " " + A.x + " is unknown.");
  const roh = A.fehler, fehler = roh.filter(([w], j) => Math.abs(w - A.wert) > Math.max(.15, A.wert * .01) && !roh.slice(0, j).some(([v]) => Math.abs(v - w) < .11)).map(([w, t]) => [w, t, Math.max(.055, w * .002)]).map(f => Math.abs(f[0]) < .2 ? [f[0], f[1], .006] : f);
  const tip = A.tip || "Undo the last operation first.", hilfen = [`First solve for ${A.x}. ${tip}`, `Rearranged: ${F(A.um, A.x)}.`, A.r + "."];
  const lang = kopf => { soll = l; zahlT({ frage: kopf + (A.ganzfrage || `What is ${A.x}?`) + (glatt ? "" : " Round to one decimal place."), einheit: E, wert: A.wert, auch: l, tol: glatt ? .011 : .06, fehler, sonst: n => Math.abs(n - A.wert) < .3 && !glatt ? "Almost. Look at your rounding again." : `First solve for ${A.x}. ${tip}`, ok: `${F(A.um, A.x)}. With the numbers: ${A.r}.`, hilfen: kopf ? hilfen.slice(1) : hilfen, dann: () => A.bild((glatt ? name : name.replace("=", "≈")) + zz(l) + " " + E) })(ziel, { kopf: "", letzter: false, weiter() { gezaehlt(ziel.querySelector(".hilfe").dataset.voll === "1"); } });
    const h = ziel.querySelector(".hilfe"), alt = h.onclick, hz = kopf ? 2 : 3; let n = 0; const zaehl = () => { if (++n >= hz) h.dataset.voll = "1"; }; h.onclick = () => { alt(); zaehl(); }; let v = 0; ziel.firstChild.querySelector("form").addEventListener("submit", () => { if (!ziel.querySelector(".geloest") && ++v >= 2) zaehl(); }); };
  if (nr > 2 || !A.vor) return lang("");
  soll = A.vor.wert; zahlT({ ...A.vor, frage: `<span class="schritt">Part 1 of 2</span>In between: ${A.vor.frage}`, tol: .011, fehler: A.vor.fehler.filter(([w]) => Math.abs(w - A.vor.wert) > .1) })(ziel, { kopf: "", letzter: false, weiter() {
    $("ueb-gegeben").innerHTML = N(A.text) + ` <strong>${A.x === "h" ? "b · h" : "2l"} = ${zz(A.vor.wert)}</strong>`; lang('<span class="schritt">Part 2 of 2</span>'); inSicht(ziel); ziel.querySelector("input").focus({ preventScroll: true }); } });
  ziel.firstChild.addEventListener("submit", e => {
    const i = ziel.querySelector("input"), n = liesEn(i.value); if (einheitSatz(i.value, A.einheit) || !nahe(n, A.wert, .011) || nahe(n, A.vor.wert, .011)) return; e.preventDefault(); e.stopPropagation(); i.value = zahl(A.vor.wert); i.form.requestSubmit(); const j = ziel.querySelector("input"); j.value = zahl(n); j.form.requestSubmit();
  }, true);
}
$("ueb-neu").onclick = () => { ueben(); $("s1").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll;
const FELD = { m: 60, fuer: 50 };
hof($("e1"), { ...FELD, r: 2.3, voll: REST, prof: ["stolz", 540, 330], text: "2.3\u00a0m" });
erwisch([["The bucket covers 50\u00a0m². So A = 50.", "This line is right. 50\u00a0m² is the area of the circle."], ["For a circle, A = π · r². So 50 = π · r².", "This line is right. That is the correct formula with A = 50."], ["I take the square root. Then √50 = π · r.", null], ["√50 ≈ 7.1, and 7.1 ÷ π ≈ 2.3. So 2.3\u00a0m of string.", "2.3\u00a0m is wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "I divide by π first: 50 ÷ π = r². Only then do I take the square root.", 4: "" }, tipp: "What was done last in the formula and has to be undone first?", ok: "He took the square root too early. r² turned into r, but π is still there. First π has to go, then comes the square root." });
const E2 = () => hof($("e2"), { ...FELD, r: 2.3, voll: REST, text: "2.3\u00a0m", soll: 4 });
kette("a-e2", [
  zahlT({ bild: E2, frage: "In between: what is r²? Round to one decimal place.", einheit: "m²", wert: 15.92, tol: .08, ok: "50 ÷ π ≈ 15.9.", fehler: [[7.07, "That is √50. That is how the professor started. π has to go first.", .05], [157.08, "You multiplied by π. Divide by π instead.", .3], [2.25, "The professor got that, too. He took the square root too early.", .06], [25, "You divided by 2. Divide by π."], [46.86, "You subtracted π. Between π and r² is a times sign.", .1]], sonst: "50 = π · r². What has to go first?", hilfen: ["50 = π · r². Divide both sides by π.", "50 ÷ 3.14 ≈ 15.9."], ende: { wert: 3.989, tol: .05, einheit: "m" } }),
  zahlT({ frage: "How long does the string have to be? Round to one decimal place.", einheit: "m", wert: 3.989, tol: .05, auch: 4, ok: "√15.9 ≈ 4.0. With 4 m of string, the bucket gets used up.", dann: () => bewegung($("e2"), 4200, t => { const u = weich(t, 600, 3000), r = 2.3 + 1.7 * u; hof($("e2"), { ...FELD, r, voll: u === 1 ? 0 : Math.max(1 - PI * r * r / 50, 0), text: u === 1 ? "r ≈ 4\u00a0m" : "", prof: [t > 600 && t < 3600 ? ["steht", { schritt: -t / 95 }] : t < 700 ? "steht" : "stolz", HOF.x + r * FELD.m + 14, HOF.y + 3] }); }, 6),
    fehler: [[7.96, "You took half. We want the square root: which number times itself is about 15.9?", .06], [15.92, "That is r². You still need the square root.", .06], [2.25, "That is the professor’s result. Then there is paint left over.", .06], [253, "You squared. You need the square root.", 2]], sonst: "Which number times itself is about 15.9?", hilfen: ["r² ≈ 15.9. The square root undoes squaring.", "√15.9 ≈ 4.0."] })]);
hof($("szene-ende").appendChild(el("svg", { class: "hell", role: "img", "aria-label": "Now the green circle is big enough. The string is about 3 meters long, and the bucket is empty. Professor Thumb stands proudly next to the bucket." })), { m: 70, r: 3, voll: 0, text: "r ≈ 3\u00a0m", prof: ["stolz", 562, 330] });
nachAntwort("a-u2", { gesicht: "verlegen", satz: "“I would have divided only the P.”" });
nachHilfe("a-z2", { seite: "links" });
nachAntwort("a-e2", { gesicht: "stolz", satz: "“So my circle was only one third as big.”" });
starten();

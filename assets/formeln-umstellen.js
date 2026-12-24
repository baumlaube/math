"use strict";
/* Lektion Formeln umstellen: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: gesucht lila, bekannt blau. ?alles in der Adresse öffnet alle Teile jeder Seite auf einmal (für tools/pruefen.mjs). */
const ALLES = /[?&]alles/.test(location.search);
const N = t => String(t).replace(/(\d) (?=(?:cm|m|km|€|%|h|g|Stunden|Euro|Personen)(?![a-zäöü]))/g, "$1\u00a0"); // Zahl und Einheit nicht trennen
/* Formel als HTML: √(…) bekommt den Strich darüber, der gesuchte Buchstabe wird lila */
const F = (s, ziel) => {
  let t = s.replace(/√\(((?:[^()]|\([^()]*\))*)\)/g, '√<span class="ol">$1</span>');
  if (ziel) t = t.replace(/<[^>]*>|[A-Za-zϱπ]/g, z => z === ziel ? `<span class="g">${z}</span>` : z);
  return `<span class="fo">${t}</span>`;
};
/* Im Fließtext darf eine Rechnung nur vor „=“ umbrechen, eine kurze gar nicht */
const FEST = "\u00a0", fest = t => t.replace(/\S{1,9}(?: [·:=≈+−] \S{1,9})+/g, k => k.length < 15 ? k.replace(/ /g, FEST) : k.replace(/ ([·:+−]) /g, FEST + "$1" + FEST).replace(/([=≈]) /g, "$1" + FEST));
function festIn(e) { if (e.nodeType === 3) { if (e.parentNode && !e.parentNode.closest?.("svg")) { const t = fest(e.data); if (t !== e.data) e.data = t; } } else if (e.nodeType === 1 && !e.closest("svg")) for (const k of [...e.childNodes]) festIn(k); }
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(festIn))).observe(document.querySelector("main"), { childList: true, subtree: true });
festIn(document.querySelector("main"));
const blatt = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const BEK = "var(--gross)", GES = "var(--z)", kl = t => /\?/.test(t) ? "t-z" : "t-gross", fa = t => /\?/.test(t) ? GES : BEK;

/* ---------- Zeichnungen ---------- */
/* Maßlinie von P nach Q. Text: bei senkrechten Linien rechts daneben, sonst darunter (unten) oder darüber */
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
  if (S) { mass(add, [x, y - 26], [x + w, y - 26], "a", { ueber: true, ges: true }); mass(add, [x, y + h + 28], [x + w, y + h + 28], "a", { ges: true }); add(schrift([x + w / 2, y + h + 104], S, "t-z")); }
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
/* Zylinder oder Kegel (spitz) */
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
/* Notizzettel: Zeilen [Text] mit „?“ sind gesucht */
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
/* 1-cm³-Würfel neben einem größeren Stück */
function wuerfelbild(wert) {
  const add = blatt($("x1"), 250), k = { stroke: "var(--text)", "stroke-width": 4, "stroke-linejoin": "round" };
  const klotz = (x, y, b, h, t) => { add(el("path", { d: `M${x} ${y}h${b}v${h}h${-b}z`, fill: "#aeb6c2", ...k })); add(el("path", { d: `M${x} ${y}l${t}${-t}h${b}l${-t} ${t}z`, fill: "#cfd5dd", ...k })); add(el("path", { d: `M${x + b} ${y}l${t}${-t}v${h}l${-t} ${t}z`, fill: "#8f98a6", ...k })); };
  klotz(120, 100, 56, 56, 24); klotz(380, 60, 180, 96, 40);
  [[160, "1 cm³", "2,7 g"], [490, wert, "27 g"]].forEach(([x, a, b]) => { add(schrift([x, 190], N(a), kl(a))); add(schrift([x, 228], N(b), "t-gross")); });
}
/* Pfeilbild: Werte in Kästen, oben die Rechnung hin, unten zurück. ball: 0 = rechts, 1 = links angekommen */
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
  [[115, "Länge", "cm"], [355, "Fläche", "cm²"], [575, "Volumen", "cm³"]].forEach(([x, a, b]) => { add(schrift([x, y + 30], a)); add(schrift([x, y + 68], b, "t-gross")); });
}

/* ---------- Die Manege: Pfosten, Schnur, Kreis, Eimer, Professor. r in Meter, 85 Punkte sind 1 m ---------- */
const HOF = { m: 85, k: .35, x: 298, y: 246, ex: 660, ey: 318 };
/* rot: gestrichener Anteil vom Kreis (0 bis 1). voll: Farbe im Eimer (0 bis 1). prof: [Haltung, x, y, gespiegelt]. winkel: wo die Schnur hinzeigt. */
function hof(svg, { r, rot = 1, voll, prof = null, winkel = 0, text = "", soll = 0 }) {
  const { m, k, x, y, ex, ey } = HOF, add = blatt(svg, 370), R = r * m, P = w => [x + R * Math.cos(w), y + R * k * Math.sin(w)];
  add(el("rect", { width: 720, height: 110, fill: "#f7dfb0" })); for (let i = 0; i < 8; i++) add(el("path", { d: `M${i * 96 - 14} 0h48l${(i - 3.5) * 5} 96h-48z`, fill: "#e98b6d", opacity: .55 })); add(el("rect", { y: 106, width: 720, height: 264, fill: "#ecd2a0" })); add(el("rect", { y: 90, width: 720, height: 20, fill: "#b3261e" })); for (let i = 0; i < 15; i++) add(el("circle", { cx: 24 + i * 48, cy: 100, r: 5, fill: "#f0c04a" }));
  if (rot >= .999) add(el("ellipse", { cx: x, cy: y, rx: R, ry: R * k, fill: "#d9482f" }));
  else if (rot > 0) { const e = P(-rot * 2 * Math.PI); add(el("path", { d: `M${x} ${y}L${x + R} ${y}A${R} ${R * k} 0 ${rot > .5 ? 1 : 0} 0 ${e}Z`, fill: "#d9482f" })); }
  if (r) add(el("ellipse", { cx: x, cy: y, rx: R, ry: R * k, fill: "none", stroke: "#fff", "stroke-width": 4, "stroke-dasharray": rot >= .999 ? "none" : "10 8" }));
  const mann = () => { if (!prof) return; const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${prof[1]} ${prof[2]}) scale(${prof[3] ? -.93 : .93} .93)` })); g.innerHTML = profBild(prof[0]); };
  const pfosten = () => { add(linie([x, y], [x, y - 62], { stroke: "#5b3a1e", "stroke-width": 15, "stroke-linecap": "butt" })); add(el("ellipse", { cx: x, cy: y - 62, rx: 7.5, ry: 3.5, fill: "#a8683a" })); };
  if (soll) { const w = 2.5, S = soll * m, q = [x + S * Math.cos(w), y + S * k * Math.sin(w)], z = { stroke: "#8a1660", "stroke-width": 5, "stroke-dasharray": "12 9" };
    add(el("ellipse", { cx: x, cy: y, rx: S, ry: S * k, fill: "none", ...z })); add(linie([x, y - 5], q, z)); const e = add(schrift([q[0] + 8, q[1] + 32], "r = ?")); e.style.fill = "#8a1660"; e.style.stroke = "#fff"; }
  const hinten = prof && prof[2] < y; if (hinten) mann();
  const s = P(winkel); if (r) { add(linie([x, y - 5], s, { stroke: "#24221f", "stroke-width": 8 })); add(linie([x, y - 5], s, { stroke: "#ffe08a", "stroke-width": 4 })); }
  pfosten(); if (prof && !hinten) mann();
  /* Eimer: hinten, vorne, Farbe */
  const o = 43, u = 32, h = 74, b = f => u + (o - u) * f, hell = "#e8edf2";
  add(el("ellipse", { cx: ex, cy: ey - h, rx: o, ry: 10, fill: "#9aa4b1", stroke: "#3c4450", "stroke-width": 3 }));
  add(el("path", { d: `M${ex - o} ${ey - h}L${ex - u} ${ey}Q${ex} ${ey + 9} ${ex + u} ${ey}L${ex + o} ${ey - h}Q${ex} ${ey - h + 20} ${ex - o} ${ey - h}Z`, fill: hell, stroke: "#3c4450", "stroke-width": 3 }));
  if (voll > .02) { const f = voll * .84, t = ey - h * f; add(el("path", { d: `M${ex - b(f) + 3} ${t}L${ex - u + 2} ${ey - 1}Q${ex} ${ey + 7} ${ex + u - 2} ${ey - 1}L${ex + b(f) - 3} ${t}Q${ex} ${t + 13} ${ex - b(f) + 3} ${t}Z`, fill: "#d9482f" })); }
  const t = (X, Y, s, f = "#24221f", an) => { const e = add(schrift([X, Y], s, "", an)); e.style.fill = f; e.style.stroke = "#fff"; };
  if (text) t(x + Math.max(R / 2, 62) + 12, y - 27, text, /\?/.test(text) ? "#8a1660" : "#24221f"); t(713, ey + 31, "voll: 28\u00a0m²", "#24221f", "end");
}
const REST = 1 - Math.PI * 1.7 ** 2 / 28; // was nach dem kleinen Kreis im Eimer bleibt
/* ---------- Film: Der Elefant ----------
   Drehbuch: entwurf/drehbuecher/formeln-umstellen.md. Gezeichnet in 390 × 299 Punkten, unten bleiben rund 50 für die Knöpfe frei.
   36 Punkte sind 1 m für Kreis, Schnur und Elefant. Farbe im Eimer = 1 − π · r² : 28, gerechnet. Nie zu sehen: die richtige Länge. */
const zirkus = (() => {
  const RAND = "#3b2c21", D = "#24221f", LILA = "#8a1660", P = 36, EM = P / 40, CX = 276, CY = 184, HEIM = [112, 232], REST = r => 1 - Math.PI * r * r / 28;
  const gruppe = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, flaeche = (d, fill, a = {}) => el("path", { d, fill, ...a }), zug = (d, st = RAND, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const kasten = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), schrift2 = (x, y, t, gr = 16, f = D, anker = "middle") => { const e = el("text", { x, y, "text-anchor": anker, "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
  const mix = (a, b, u) => a + (b - a) * u, rot2 = (a, b, u) => "#" + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), u)).toString(16).padStart(2, "0")).join("");
{ const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, br = d => s(d, "#8f8779", 2.6), a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${R}" stroke-width="1.1"/>`; PROFFIGUR.GESICHT.augenhoch = a(-9.8) + a(3.8) + `<circle cx="-9.6" cy="-119.4" r="2"/><circle cx="4" cy="-119.4" r="2"/>` + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + s("M-6-98H1.6", R, 1.7); }
function professor({ x, y, gr = 160, haltung = "steht", gesicht, greift, greift2, spiegel = false, dreh = 0, um = [0, 0], mehr = {} }) {
  const m = gr / 160, o = { ...(typeof haltung === "string" ? PROFFIGUR.HALTUNG[haltung] : haltung), ...mehr }; if (gesicht) o.gesicht = gesicht;
  const arm = (ziel, sx) => { const r = dreh * Math.PI / 180, px = (ziel[0] - x) / m * (spiegel ? -1 : 1) - um[0], py = (ziel[1] - y) / m - um[1], qx = px * Math.cos(r) + py * Math.sin(r) + um[0], qy = -px * Math.sin(r) + py * Math.cos(r) + um[1], dx = qx - sx, dy = qy + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI; return [w - 6, w + 6, Math.hypot(dx, dy) / 43.8]; };
  if (greift) o.arm = arm(greift, -10); if (greift2) o.arm2 = arm(greift2, 12);
  const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m}) rotate(${dreh} ${um[0]} ${um[1]})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(o); return g;
}
/* ---- Zirkuselefant, Blick nach links, x, y = Boden, m = 1: 40 Punkte je Meter. Er ist immer gleich groß:
   5,8 m mit ausgestrecktem Rüssel, 5,2 m mit eingezogenem, 4,9 m mit eingezogenem Rüssel und Bauch.
   ruessel: aus, ein, pustet. luft: 0 oder 1 (Bauch eingezogen, Backen dick, Zehenspitzen). eng: wie dicht die Beine stehen (1 = normal).
   blick, lid: Augen. backen: wie dick, blau: 0 bis 1, die Backen laufen an. dehn: [breit, hoch]. zitter: Punkte, um die die Beine zittern ---- */
function elefant({ x, y, m = 1, ruessel = "aus", luft = 0, eng = 1, blick = [-.5, 0], lid = .3, mund = "ernst", spiegel = false, backen = 1, blau = 0, dehn = [1, 1], dreh = 0, zitter = 0 }) {
  const L = luft > 0, H = L ? -9 : 0, G = "#a3b3c4", D = "#8696a9", S = "#2f3a47", B = rot2("#a3b3c4", "#8d7fd0", blau), R = { stroke: S, "stroke-width": 2.6, "stroke-linejoin": "round", "stroke-linecap": "round" }, hinten = L ? 92 : 100, kx = L ? -68 : -72;
  const g = el("g", { transform: `translate(${x} ${y}) rotate(${dreh}) scale(${(spiegel ? -m : m) * dehn[0]} ${m * dehn[1]})` });
  const bein = (p, f) => { const X = 14 + (p - 14) * eng + (p % 4 ? zitter : -zitter), d = L ? `M${X - 15} -66L${X - 10} -14L${X - 7} 0H${X + 5}L${X + 10} -14L${X + 15} -66` : `M${X - 15} -52V-4Q${X - 15} 0 ${X - 11} 0H${X + 11}Q${X + 15} 0 ${X + 15} -4V-52`; return gruppe({}, flaeche(d + `Q${X} -84 ${X - 15} ${L ? -66 : -52}Z`, f), zug(d, S, 2.6), ...(L ? [] : [zug(`M${X - 10} -1v-5M${X - 3} -1v-6M${X + 4} -1v-5`, S, 1.6)])); };
  g.append(zug(`M${hinten - 6} ${-104 + H}q6 14-4 30`, S, 6), zug(`M${hinten - 6} ${-104 + H}q6 14-4 30`, G, 2.6), zug(`M${hinten - 10} ${-74 + H}l-3 9M${hinten - 10} ${-74 + H}l3 9`, S, 2.6), bein(-22, D), bein(58, D));
  g.append(flaeche(L ? `M-46 -122Q18 -152 66 -134Q${hinten} -120 ${hinten} -84Q${hinten - 2} -54 ${hinten - 18} -50Q58 -66 20 -67Q-18 -67 -38 -52Q-60 -80 -46 -122Z` : `M-46 -112Q18 -146 70 -126Q${hinten} -112 ${hinten} -72Q${hinten} -42 ${hinten - 14} -36Q40 -20 -34 -38Q-60 -70 -46 -112Z`, G, R), bein(-46, G), bein(80, G));
  if (L) g.append(zug("M0-73q22-6 44 0M8-81q14-4 28 0", S, 1.8));
  g.append(flaeche(`M-8 ${-132 + H}Q22 ${-143 + H} 48 ${-134 + H}L52 ${-88 + H}Q22 ${-78 + H} -10 ${-88 + H}Z`, "#c22a22", { ...R, stroke: "#5e120d" }), zug(`M-9 ${-94 + H}Q22 ${-84 + H} 51 ${-94 + H}`, "#f0c04a", 4)); // Decke
  const k = el("g", { transform: `translate(${kx} ${-94 + H})` });
  const T = { aus: "M-22 8C-48 22-34 52-48 82", ein: L ? "M-24 8C-34 28-31 46-20 49C-9 51-8 40-15 38" : "M-20 12C-28 34-26 50-12 54C2 56 4 38-8 38", pustet: "M-22 4C-40 8-52 0-68-10" }[ruessel];
  k.append(el("circle", { r: 36, fill: G, ...R })); if (L) k.append(el("circle", { cx: -28, cy: 24, r: 11 * backen, fill: B, ...R }), el("circle", { cx: 4, cy: 27, r: 24 * backen, fill: B, ...R }), el("circle", { cx: 5, cy: 29, r: 14 * backen, fill: rot2("#e59aa4", "#6f5fc0", blau), opacity: .75 }), zug("M-6 17q10-8 20 0", "#fff", 3, { opacity: .7 }));
  k.append(zug(T, S, L ? 18 : 23), zug(T, G, L ? 13 : 18)); if (L) k.append(el("circle", { cx: -20, cy: 4, r: 7, fill: G })); k.append(zug({ aus: "M-42 40l9 2M-41 54l9 2M-46 68l9 3", ein: "M-32 32l9-2M-31 44l9-4", pustet: "M-40-4l3 11M-54-9l1 11" }[ruessel], S, 1.7));
  if (!L) k.append(zug(mund === "froh" ? "M-14 22Q-2 34 12 22" : mund === "traurig" ? "M-12 30Q-2 20 10 29" : "M-12 26H8", S, 2.6), flaeche("M-12 14Q-22 20-24 30Q-14 28-6 20Z", "#fffbe9", { ...R, "stroke-width": 1.8 }));
  k.append(flaeche("M14-22Q40-40 50-14Q56 20 34 40Q22 34 16 14Q10-6 14-22Z", "#b8c6d5", R), flaeche("M22-12Q38-22 42-6Q44 14 32 26Q24 12 22-12Z", "#d9a9ae", { opacity: .8 }));
  const er = L ? 10.5 : 7.4; for (const ex of [-21, L ? 1 : -4]) { k.append(el("ellipse", { cx: ex, cy: -10, rx: er * .86, ry: er, fill: "#fff", stroke: S, "stroke-width": 1.8 }), el("circle", { cx: ex + blick[0] * er * .45, cy: -10 + blick[1] * er * .5, r: L ? 3 : 3.1, fill: "#1d1a19" })); if (lid && !L) k.append(flaeche(`M${ex - er} -10Q${ex - er} ${-11 - er} ${ex} ${-11 - er}Q${ex + er} ${-11 - er} ${ex + er} -10L${ex + er} ${-10 - er + 2 * er * lid}H${ex - er}Z`, D, { stroke: S, "stroke-width": 1.4 })); }
  k.append(L ? zug("M-34-23q6-8 14-9M-3-32q9 1 14 9", S, 3) : mund === "traurig" ? zug("M-30-20l12-5M-8-25l12 5", S, 2.6) : zug("M-28-22q6-4 11-1M-9-24q6-2 11 2", S, 2.6));
  k.append(flaeche("M-14-34L0-60L14-33Q0-28-14-34Z", "#c22a22", { ...R, stroke: "#5e120d" }), el("circle", { cx: 0, cy: -61, r: 5, fill: "#f0c04a", stroke: "#5e120d", "stroke-width": 1.6 }), zug("M-9-42q8 5 18 0", "#f0c04a", 3)); // Hütchen
  g.append(k); return g;
}
/* Kreis am Boden von schräg oben, r in Meter, p = Punkte je Meter */
const rotkreis = (x, y, r, p = 40, k = .3) => el("ellipse", { cx: x, cy: y, rx: r * p, ry: r * p * k, fill: "#d9482f", stroke: "#fff", "stroke-width": 3 });
/* Farbeimer mit geraden Wänden, damit die Höhe der Farbe der Menge entspricht. x, y = Mitte am Boden, 60 × 66 bei m = 1. voll: 0 bis 1. fuer: Text auf dem Schild */
function farbeimer({ x, y, m = 1, voll = 1, fuer = "28 m²" }) {
  const g = el("g", { transform: `translate(${x} ${y}) scale(${m})` }), h = 58 * voll, S = { stroke: "#3c4450", "stroke-width": 2.6, "stroke-linejoin": "round" };
  g.append(zug("M-29-60C-26-88 26-88 29-60", "#625d55", 3), flaeche("M-30-62V-3Q0 7 30-3V-62Z", "#eef3f7"), flaeche(`M-30 ${-3 - h}V-3Q0 7 30-3V${-3 - h}Z`, "#d9482f"), el("ellipse", { cx: 0, cy: -3 - h, rx: 30, ry: 6, fill: "#ee7a60", stroke: "#a52f1b", "stroke-width": 1.4 }), flaeche("M-30-62V-3Q0 7 30-3V-62", "none", S), el("ellipse", { cx: 0, cy: -62, rx: 30, ry: 6, fill: "none", ...S }));
  if (fuer) g.append(kasten(-37, 9, 74, 23, "#fff", { rx: 4, stroke: "#24221f", "stroke-width": 2 }), schrift2(0, 21, fuer, 17)); return g;
}
/* Schnur vom Mittelpunkt nach links bis zum Rand, liegt als Maßlinie vor dem Kreis. */
const schnur = (x, y, l, text) => gruppe({}, linie([x, y], [x - l, y], { stroke: "#5b3a1e", "stroke-width": 5 }), linie([x, y], [x - l, y], { stroke: "#f0d9a8", "stroke-width": 2.6, "stroke-dasharray": "5 4" }), linie([x - l, y - 7], [x - l, y + 7], { stroke: "#5b3a1e", "stroke-width": 4 }), el("circle", { cx: x, cy: y, r: 5, fill: "#5b3a1e" }), schrift2(x + 12, y + .5, text, 21, /\?/.test(text) ? LILA : "#24221f", "start"));
  function denkblase({ x, y, b, h, kopf, op = 1 }, ...t) { const g = gruppe({ opacity: op }); gedankenblase(e => g.append(gruppe({ transform: "scale(.5)" }, e)), { x: 2 * x, y: 2 * y, b: 2 * b, h: 2 * h, kopf: kopf.map(v => 2 * v) }); g.append(...t); return g; }
  const manege = () => { const g = gruppe({}, kasten(0, 0, 390, 150, "#f7dfb0")); for (let i = 0; i < 8; i++) g.append(flaeche(`M${i * 52 - 10} 0h26l${(i - 3.5) * 4} 128h-26z`, "#e98b6d", { opacity: .55 })); g.append(kasten(0, 128, 390, 172, "#ecd2a0"), kasten(0, 118, 390, 16, "#b3261e")); for (let i = 0; i < 14; i++) g.append(el("circle", { cx: 14 + i * 28, cy: 126, r: 3.4, fill: "#f0c04a" })); return g; };
  /* Was ein voller Eimer ist, zeigt der Strich am oberen Rand */
  const eimer = voll => gruppe({}, farbeimer({ x: 52, y: 184, voll, fuer: "" }), zug("M88 123H12V193", D, 2.2), kasten(4, 193, 92, 39, "#fff", { rx: 5, stroke: D, "stroke-width": 2 }), schrift2(50, 204, "voller Eimer", 13), schrift2(50, 220.5, "= 28 m²", 16));
  /* voller Eimer → Kreis mit Schnur „? m“ */
  const frage = (x, y, m = 1) => gruppe({ transform: `translate(${x} ${y}) scale(${m})` }, farbeimer({ x: 0, y: 24, m: .7, fuer: "" }), zug("M27 3H42", D, 5), flaeche("M55 3l-15-9v18z", D), el("circle", { cx: 92, cy: 2, r: 31, fill: "#d9482f" }), linie([92, 2], [123, 2], { stroke: "#fff", "stroke-width": 4 }), el("circle", { cx: 92, cy: 2, r: 4, fill: "#fff" }), schrift2(148, 2, "? m", 21, LILA));
  const prof = o => { const g = professor({ gr: 124, spiegel: true, ...o }); g.classList.add("prof-figur"); return g; };
  /* Wie weit er übersteht, zeigt der Boden: sein Schatten und ein Doppelpfeil vom Rand des Kreises bis zum Ende vom Po */
  const VORN = { aus: -132, ein: -108, pustet: -118 }, HINT = 100;
  const schatten = t => { const m = t.m || EM, a = t.x + VORN[t.ruessel || "aus"] * m, b = t.x + (t.luft ? 92 : HINT) * m, y = (t.boden || t.y) - 2 * m; return el("ellipse", { cx: (a + b) / 2, cy: y, rx: (b - a) / 2, ry: 9 * m, fill: "#3a2417", opacity: .42 }); };
  function ueberstand(r, t, op) { const a = CX + r * P, b = t.x + HINT * EM, y = CY + 27, k = Math.min(7, (b - a) / 2.3), l = { stroke: D, "stroke-width": 2, "stroke-dasharray": "4 3" }; return gruppe({ opacity: op }, linie([a, CY], [a, y + 6], l), linie([b, CY - 62], [b, y + 6], l), linie([a + 2, y], [b - 2, y], { stroke: D, "stroke-width": 3 }), flaeche(`M${a} ${y}l${k}-5v10zM${b} ${y}l${-k}-5v10z`, D)); }
  const tropfen = (x, y, m, op) => flaeche("M0-7Q6 1 6 4A6 6 0 0 1-6 4Q-6 1 0-7Z", "#a9dcf5", { stroke: "#3f8fd2", "stroke-width": 1.4, opacity: op, transform: `translate(${x} ${y}) scale(${m})` });
  const lager = {};
  function buehne(svg, nah = 0) { svg.setAttribute("viewBox", "0 0 720 552"); const k = 1 + .25 * nah, g = gruppe({ transform: `scale(${720 / 390}) scale(${k}) translate(${-76 * nah} ${-10 * nah})` }), add = e => (g.append(e), e); svg.replaceChildren(g); add(lager.m ||= manege()); return add; }
  const TIER = { m: EM, x: CX + 6, y: CY + 6 };
  return {
    CX, CY, P, TIER, REST, prof,
    schweiss: t => [0, 1, 2].map(i => { const v = (t / 700 + i / 3) % 1; return tropfen(202 - 14 * v - i * 5, 62 + i * 10 + 44 * v * v, .8, 1 - v * v); }),
    wunsch(svg, op1, op2, t = 0) {
      const add = buehne(svg); add(elefant({ x: 286, y: 226, m: .7, mund: "froh", blick: [-.8, -.2], lid: .15 })); add(eimer(1)); add(prof({ x: 134, y: 232, gesicht: "augenhoch" }));
      add(denkblase({ x: 246, y: 2, b: 138, h: 90, kopf: [246, 114], op: op1 }, el("ellipse", { cx: 315, cy: 66, rx: 54, ry: 13, fill: "#d9482f" }), elefant({ x: 319, y: 68, m: .27, mund: "froh", dreh: 2 * Math.sin(t / 200) }))); if (op2) add(denkblase({ x: 4, y: 2, b: 232, h: 98, kopf: [146, 116], op: op2 }, frage(50, 48)));
    },
    /* r: fertiger Kreis, neu: { r, u } wird gerade gestrichen. tier: Elefant, pfeil: 0 bis 1, zeigt den Überstand. mann: Professor. nah: 0 bis 1 */
    bild(svg, { r = 0, neu = null, tier = {}, pfeil = 0, mann = {}, nah = 0, davor = [], text = "" }) {
      const add = buehne(svg, nah), T = { ...TIER, ...tier }, hinten = T.y < CY - 10, k = .3, E = (R, w) => [CX + R * P * Math.cos(w), CY + R * P * k * Math.sin(w)], voll = neu ? mix(r ? REST(r) : 1, REST(neu.r), neu.u) : r ? REST(r) : 1;
      if (hinten) { add(schatten({ ...T, boden: Math.max(T.y, CY - 32) })); add(elefant(T)); } if (r) add(rotkreis(CX, CY, r, P, k));
      if (neu) { const w = Math.PI + neu.u * 2 * Math.PI, R = neu.r * P, e = E(neu.r, w); if (neu.u > .99) add(rotkreis(CX, CY, neu.r, P, k)); else if (neu.u > 0) add(flaeche(`M${CX} ${CY}L${E(neu.r, Math.PI)}A${R} ${R * k} 0 ${neu.u > .5 ? 1 : 0} 1 ${e}Z`, "#d9482f")); if (r && neu.u < .99) add(rotkreis(CX, CY, r, P, k)); add(linie([CX, CY], e, { stroke: "#5b3a1e", "stroke-width": 5 })); add(linie([CX, CY], e, { stroke: "#f0d9a8", "stroke-width": 2.6 })); add(el("circle", { cx: CX, cy: CY, r: 5, fill: "#5b3a1e" })); }
      add(eimer(voll)); if (!hinten) { add(schatten({ ...T, boden: CY + 6 })); add(elefant(T)); if (pfeil) add(ueberstand(r, T, pfeil)); }
      if (text && nah < .5) add(schnur(CX, 229, (neu || { r }).r * P, text)); if (mann) add(prof({ x: HEIM[0] + 14, y: HEIM[1], ...mann })); for (const e of davor) add(e);
    },
    laufort: (r, u) => { const w = Math.PI + u * 2 * Math.PI; return { x: CX + (r * P + 9) * Math.cos(w), y: CY + (r * P + 9) * .3 * Math.sin(w) + 6, spiegel: Math.sin(w) < 0 }; }, // hinten herum nach rechts, vorn herum nach links
    luft(u) { // Die Luft strömt vom Rüssel nach links
      const g = []; for (let i = 0; i < 9; i++) { const v = (u * 2.2 + i / 9) % 1, x = 160 - v * 175, y = 84 + 62 * v + (i % 3 - 1) * (8 + 26 * v), s = 6 + 16 * v; g.push(el("circle", { cx: x, cy: y, r: s, fill: "#fff", opacity: .95 * (1 - v * v) })); if (i % 2) g.push(zug(`M${x + 40} ${y + 7}h${-26 - 14 * v}`, "#fff", 3.4, { opacity: .95 - .5 * v })); } return g;
    },
    atem: u => [0, 1, 2, 3, 4].map(i => { const v = (u * 1.7 + i * .23) % 1, q = 1 - v; return zug(`M${182 - q * 62} ${112 + (i - 2) * 15 * q}l15 ${-(i - 2) * 3}`, "#fff", 3.2, { opacity: Math.min(1, 3 * v) * .95 }); }),
    schluss(svg, op = 1, t = 480) { // Der Farbrest leuchtet: Da geht noch mehr
      const add = buehne(svg), T = { ...TIER, x: CX + 16, mund: "traurig", blick: [-.8, .8], lid: .2 }, g = Math.sin(Math.PI * Math.min(t, 1440) / 960) ** 2, h = 58 * REST(2.5), y = 181 - h; add(rotkreis(CX, CY, 2.5, P)); add(schatten(T));
      add(eimer(REST(2.5))); add(gruppe({ opacity: g }, flaeche(`M22 ${y}V181Q52 191 82 181V${y}Q52 ${y - 8} 22 ${y}Z`, "#ff8a5c", { stroke: "#ffe14d", "stroke-width": 5, "stroke-linejoin": "round" }), zug(`M91 ${y - 4}l12-7M93 ${y + 9}h14M91 ${y + 20}l12 7`, "#fff", 4))); add(elefant(T)); add(ueberstand(2.5, T, 1));
      add(denkblase({ x: 4, y: 4, b: 190, h: 84, kopf: [186, 104], op }, frage(36, 44, .82)));
    },
    ende(svg) { const add = buehne(svg); svg.setAttribute("viewBox", "0 0 720 450"); add(rotkreis(CX - 6, CY, 3, P)); add(eimer(0)); add(schatten({ ...TIER, x: CX + 8 })); add(elefant({ ...TIER, x: CX + 8, mund: "froh", blick: [-.8, .3], lid: .55 })); add(schnur(CX - 6, 230, 3 * P, "r ≈ 3 m")); add(prof({ x: 128, y: 234, gesicht: "stolz" })); }
  };
})();
async function szeneElefant(ziel, blase, fertig = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf; blase.hidden = true;
  ziel.innerHTML = '<svg class="hell" role="img" aria-label="Zirkusmanege. Ein Elefant möchte einen roten Kreis, auf den er ganz passt. Professor Daumen hat einen vollen Eimer Farbe für 28 Quadratmeter und fragt sich, wie lang die Schnur sein muss. Er probiert 1,7 Meter, 2,1 Meter und 2,5 Meter. Jedes Mal ragt der Elefant über den Rand, und im Eimer bleibt Farbe. Beim dritten Mal hält der Elefant die Luft an und passt gerade so. Dann atmet er aus und pustet den Professor weg. Am Ende steht da: voller Eimer, Pfeil, Kreis mit einer Schnur, Fragezeichen Meter."></svg>'; const svg = ziel.firstChild, Z = zirkus;
  if (ruhig) { Z.schluss(svg); return fertig(); }
  const lauf = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, u * ms); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); }), mix = (a, b, u) => a + (b - a) * u;
  const HINTEN = { y: Z.CY - 32, lid: .1, mund: "froh" };
  await lauf(3100, (u, t) => Z.wunsch(svg, weich(t, 0, 250), weich(t, 900, 250), t)); if (alt()) return;
  /* Ein Versuch: Der Elefant hüpft nach hinten, der Professor läuft mit der Schnur herum, der Elefant hüpft auf den Kreis */
  const versuch = async (r, alter, ms, vorher, nachher) => {
    const text = zahl(r, 1) + " m"; await lauf(ms, (u, t) => { const a = weich(t, 0, 260), l = weich(t, 200, ms - 380), o = Z.laufort(r, l), h = Math.max(weich(t, 0, 200) - weich(t, ms - 180, 180), 0), im = l > 0 && l < 1;
      Z.bild(svg, { r: alter, neu: { r, u: l }, text, tier: { ...HINTEN, x: Z.TIER.x, y: mix(alter ? Z.TIER.y : HINTEN.y, HINTEN.y, a) - (alter ? 26 * Math.sin(Math.PI * a) : 0) }, mann: { x: mix(126, o.x, h), y: mix(232, o.y, h), spiegel: im ? o.spiegel : l === 0, gr: 124 - 22 * h, haltung: im ? { ...PROFFIGUR.HALTUNG.steht, schritt: t / 60 } : "steht", gesicht: "freundlich" } }); }); if (alt()) return;
    await lauf(330, u => { const y = mix(HINTEN.y, Z.TIER.y, u) - 30 * Math.sin(Math.PI * u), q = u > .85 ? .95 : 1; Z.bild(svg, { r, text, tier: { ...HINTEN, x: mix(Z.TIER.x, nachher.x || Z.TIER.x, u), y, dehn: [2 - q, q], eng: nachher.eng }, mann: { gesicht: "stolz" } }); });
  };
  const EINS = { eng: .62, blick: [-.8, .4], lid: .4 }, ZWEI = { x: Z.CX + 20, ruessel: "ein", eng: .62, blick: [.3, .5], lid: .5 }, DREI = { x: Z.CX + 11, ruessel: "ein", eng: .8, blick: [-.6, .3], lid: .3 };
  await versuch(1.7, 0, 1700, {}, EINS); if (alt()) return;
  await lauf(1150, (u, t) => Z.bild(svg, { r: 1.7, text: "1,7 m", tier: EINS, pfeil: weich(t, 100, 200), mann: { gesicht: "stolz" } })); if (alt()) return;
  await versuch(2.1, 1.7, 1200, EINS, ZWEI); if (alt()) return;
  await lauf(1000, (u, t) => Z.bild(svg, { r: 2.1, text: "2,1 m", tier: ZWEI, pfeil: weich(t, 100, 200), mann: { gesicht: "freundlich" } })); if (alt()) return;
  await versuch(2.5, 2.1, 1100, ZWEI, DREI); if (alt()) return;
  await lauf(500, (u, t) => Z.bild(svg, { r: 2.5, text: "2,5 m", tier: { ...DREI, blick: [-.6, .8] }, nah: weich(u, 0, 1), mann: { gesicht: "freundlich" } })); if (alt()) return;
  /* Einatmen, dann schnellt der Bauch nach innen */
  await lauf(650, u => { const e = weich(u, .1, .8); Z.bild(svg, { r: 2.5, nah: 1, tier: { ...DREI, blick: [-.2, -.6], lid: .05, dehn: [1 + .05 * e, 1 + .05 * e] }, mann: { gesicht: "freundlich" }, davor: Z.atem(u) }); }); if (alt()) return;
  await lauf(2700, (u, t) => { const s = Math.exp(-t / 90), w = t > 700 ? 1.6 * Math.sin(t / 45) * weich(t, 700, 1500) : 0, nickt = -6 * (Math.sin(Math.PI * weich(t, 1150, 300)) + Math.sin(Math.PI * weich(t, 1550, 300)));
    Z.bild(svg, { r: 2.5, nah: 1, tier: { ruessel: "ein", luft: 1, eng: .8, backen: Math.min(1, t / 160) + .12 * weich(t, 1300, 1200), dehn: [1 + .1 * s * Math.cos(t / 40), 1 - .12 * s * Math.cos(t / 40)], blau: weich(t, 500, 1500), zitter: t > 700 ? 1.7 * Math.sin(t / 26) * weich(t, 700, 1200) : 0, dreh: .4 * w, blick: t < 900 ? [-.2, -.7] : [-1, .15] }, mann: { gesicht: t > 1100 ? "freundlich" : "steht", dreh: nickt }, davor: t > 900 ? Z.schweiss(t) : [] }); }); if (alt()) return;
  /* Pffff */
  await lauf(1500, (u, t) => { const s = Math.exp(-t / 170), f = weich(t, 260, 620), z = Math.min(t / 260, 1), nah = 1 - weich(t, 0, 260);
    Z.bild(svg, { r: 2.5, nah, text: "2,5 m", tier: { x: Z.CX + 16, ruessel: t < 1150 ? "pustet" : "aus", lid: 1, mund: "froh", dehn: [1 + .16 * s * Math.cos(t / 60), 1 - .1 * s * Math.cos(t / 60)] }, pfeil: weich(t, 800, 200), mann: f < 1 ? { x: 126 - 190 * f, y: 232 - 70 * f, dreh: 12 * z + 75 * f, haltung: "erschrickt" } : null, davor: t < 1150 ? Z.luft(t / 1000) : [] }); }); if (alt()) return;
  await lauf(1800, (u, t) => Z.schluss(svg, weich(u, 0, .15), t)); if (!alt()) fertig();
}

/* ---------- Aufgabenteile ----------
   Eine Seite besteht aus Teilen, die nacheinander erscheinen. Ein Teil ist eine Funktion (ziel, k) und ruft am Ende k.fertig(antwort) auf. */
function kette(id, teile) {
  const ziel = $(id), n = teile.length;
  const los = i => {
    const d = document.createElement("div"); d.id = `${id}-${i + 1}`; d.tabIndex = -1; d.style.outline = "none"; ziel.append(d); if (i && !ALLES) ziel.closest(".seite").querySelector(".rahmen").classList.add("klebt");
    const letzter = i === n - 1, k = { kopf: n > 1 ? `<span class="schritt">Teil ${i + 1} von ${n}</span>` : "", letzter,
      weiter() { if (letzter || ALLES) return; const da = los(i + 1); d.classList.add("durch"); inSicht(da); da.focus({ preventScroll: true }); },
      fertig(aus) { d.firstChild.classList.add("geloest"); if (letzter) geloest(d, aus); else k.weiter(); } };
    teile[i](d, k); return d;
  };
  if (ALLES) teile.forEach((_, i) => los(i)); else los(0);
}
/* Rahmen einer eigenen Aufgabe mit „Hilf mir“. hilfe(): nächster Hilfetext, null = keiner mehr */
function kasten(d, k, frage, innen) {
  d.innerHTML = `<div class="aufgabe"><p>${k.kopf}${frage}</p>${innen}<p class="hilfe-zeile"><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></p><div class="antwort" role="status"></div></div>`;
  const box = d.firstChild, aus = box.querySelector(".antwort"), knopf = box.querySelector(".hilfe");
  return { box, aus, knopf, sag(t, gut) { aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${N(t)}</p>`; inSicht(aus); }, zu() { knopf.parentNode.hidden = true; } };
}
/* Zahl eintippen. ende: { wert, tol, nach } = Ergebnis vom nächsten Teil: Wer es gleich eintippt, liegt nicht falsch. */
const zahlT = o => (d, k) => {
  o.bild?.(); const f = t => typeof t === "function" ? n => N(t(n)) : N(t);
  aufgabe(d, { ...o, frage: k.kopf + N(o.frage), ok: N(o.ok), sonst: f(o.sonst), fehler: (o.fehler || []).map(([wert, text, tol]) => ({ wert, text: N(text), ...(tol ? { tol } : {}) })), hilfen: o.hilfen.map(N), offen: !k.letzter, dann: () => { o.dann?.(); k.weiter(); } });
  if (o.ende) d.addEventListener("submit", e => {
    const n = lies(d.querySelector("input").value), z = o.ende; if (ALLES || d.querySelector(".geloest") || !nahe(n, z.wert, z.tol ?? .05) || nahe(n, o.wert, o.tol ?? .05)) return;
    e.preventDefault(); e.stopPropagation(); d.innerHTML = `<p class="antwort ok">Du bist schon weiter. ${zahl(n)}\u00a0${z.einheit} gehört zum letzten Teil.</p>`; k.weiter();
    const g = d.nextElementSibling.querySelector("form"); g.querySelector("input").value = zahl(n); g.requestSubmit();
  }, true);
};
/* Auswahl mit Formeln: antworten [[HTML, stimmt, Rückmeldung]] */
const wahlT = o => (d, k) => {
  o.bild?.(); const { box, aus, knopf, sag, zu } = kasten(d, k, N(o.frage), '<div class="auswahl"></div>'); if (o.hilfe) knopf.onclick = () => { sag(o.hilfe); zu(); }; else zu();
  for (const [t, stimmt, rueck] of o.antworten) { const b = document.createElement("button"); b.type = "button"; b.innerHTML = N(t); box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; if (!stimmt) return sag(rueck); sag("<strong>Richtig.</strong> " + rueck, true); zu(); b.style.borderColor = "var(--gut)"; o.dann?.(); k.fertig(aus); }; }
};
/* Umformen: z.Name = { l, r, w: [[Knopf, nächster Stand oder null, Text]], h: Hilfe }. Ein Stand ohne w ist das Ende: dort steht erg. */
const umfT = o => (d, k) => {
  o.bild?.(); const { box, aus, knopf, sag, zu } = kasten(d, k, N(o.frage), `<div class="um-heft"></div><p class="neben um-text">Was machst du auf beiden Seiten der Gleichung?</p><div class="ops" role="group" aria-label="Was machst du auf beiden Seiten?"></div>`);
  const heft = box.querySelector(".um-heft"), ops = box.querySelector(".ops"); let stand, op, hilfe = 0;
  const zeile = (n, neu) => { stand = o.z[n]; hilfe = 0; const s = neu ? " neu" : "";
    heft.insertAdjacentHTML("beforeend", `<span class="li${s}">${F(stand.l, o.ziel)}</span><span class="${s}">=</span><span class="${s}">${F(stand.r, o.ziel)}</span><span class="op"></span>`); op = heft.lastChild; ops.replaceChildren();
    if (!stand.w) { if (stand.erg) heft.insertAdjacentHTML("beforeend", `<span class="erg${s}">${F(stand.erg, o.ziel)}</span>`); return true; }
    for (const [t, w, text] of stand.w) { const b = document.createElement("button"); b.type = "button"; b.innerHTML = `| ${F(t)}`; b.setAttribute("aria-label", t.replace(/^:/, "geteilt durch").replace(/^·/, "mal").replace(/^−/, "minus").replace(/^√/, "Wurzel ziehen")); ops.append(b);
      b.onclick = () => { if (!w) return sag(text); op.innerHTML = `| ${F(t)}`; const ende = zeile(w, true);
        if (ende) { box.querySelector(".um-text").remove(); ops.remove(); zu(); sag(`<strong>Richtig.</strong> ${text} ${stand.ok || o.ok}`, true); o.dann?.(); k.fertig(aus); } else { knopf.lastChild.textContent = "Hilf mir"; sag(`<strong>Gut.</strong> ${text} Weiter: Was kommt jetzt?`, true); } }; }
    return false; };
  knopf.onclick = () => { const l = stand.h, r = stand.w.find(w => w[1]); sag(hilfe++ ? `${l} Drück auf |\u00a0${F(r[0])}.` : l); knopf.lastChild.textContent = "Noch ein Schritt"; };
  zeile("s", false);
};
/* Zeilen mit Knöpfen: zeilen [[HTML, Nummer vom richtigen Knopf, Text, eigene Knöpfe]] */
const paareT = o => (d, k) => {
  const { box, aus, knopf, sag, zu } = kasten(d, k, N(o.frage), '<ul class="paare"></ul>'), offen = new Set(o.zeilen.keys()), ul = box.querySelector("ul");
  const reihe = o.zeilen.map(([t, r, text, kn], i) => { const li = document.createElement("li"); li.innerHTML = `<b>${t}</b><span role="group"></span>`; ul.append(li);
    return (kn || o.knoepfe).map((n, j) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = F(n); li.lastChild.append(b);
      b.onclick = () => { if (!offen.has(i)) return; const [ja, nein] = [].concat(text); if (j !== r) return sag(nein || ja); offen.delete(i); b.classList.add("an"); li.classList.add("gut"); o.dann?.(i);
        if (offen.size) return sag("<strong>Richtig.</strong> " + ja, true); sag(`<strong>Richtig.</strong> ${ja} ${o.ok}`, true); zu(); k.fertig(aus); }; return b; }); });
  knopf.onclick = () => { const i = [...offen][0], [ja, nein] = [].concat(o.zeilen[i][2]); sag(`${o.zeilen[i][4] || o.zeilen[i][0]}: ${nein && !knopf.war ? nein : ja}`); knopf.war = !knopf.war; };
};
/* Zeilen in die richtige Reihenfolge tippen. zeilen [[Formel, Umformung, Satz fürs Heft, Hinweis wenn zu früh]], gemischt: Reihenfolge der Knöpfe */
const ordnenT = o => (d, k) => {
  const { box, aus, knopf, sag, zu } = kasten(d, k, N(o.frage), '<ol class="heft"></ol><div class="ordnen"></div>'), heft = box.querySelector("ol"), feld = box.querySelector(".ordnen"), html = z => F(z[0], o.ziel) + (z[1] ? `<span class="um">| ${F(z[1])}</span>` : ""); let nr = 0;
  const dazu = () => { const z = o.zeilen[nr++]; heft.insertAdjacentHTML("beforeend", `<li class="dazu"><span>${N(z[2])}</span><b>${html(z)}</b></li>`); };
  dazu();
  for (const i of o.gemischt) { const b = document.createElement("button"); b.type = "button"; b.innerHTML = html(o.zeilen[i]); feld.append(b);
    b.onclick = () => { if (i !== nr) return sag(o.zeilen[i][3]); b.remove(); dazu(); if (nr === o.zeilen.length) { feld.remove(); zu(); sag("<strong>Richtig.</strong> " + o.ok, true); o.dann?.(); k.fertig(aus); } else { aus.className = "antwort"; aus.innerHTML = ""; knopf.war = false; } }; }
  knopf.onclick = () => { const v = o.zeilen[nr - 1]; sag(knopf.war ? `Die nächste Zeile ist ${F(o.zeilen[nr][0])}.` : v[1] ? `Führe aus, was hinter dem Strich steht: |\u00a0${F(v[1])}. Welche Zeile entsteht?` : "Setz als Nächstes die Zahlen ein. Danach rechnest du aus."); knopf.war = true; };
};
/* Formelteile antippen. teile: Texte, fragen [{ frage, richtig, ok, falsch: { Nummer: Text } }] */
const tippT = o => (d, k) => {
  const { aus, knopf, sag, zu, box } = kasten(d, k, "<span></span>", '<div class="tipp"></div>'), feld = box.querySelector(".tipp"), kopf = box.querySelector("p span:last-child"); let i = 0;
  const frage = () => { kopf.innerHTML = N(o.fragen[i].frage); };
  o.teile.forEach((t, j) => { if (/[=·]/.test(t)) return void feld.insertAdjacentHTML("beforeend", `<span>${t}</span>`); const b = document.createElement("button"); b.type = "button"; b.innerHTML = t; feld.append(b);
    b.onclick = () => { const f = o.fragen[i]; if (!f) return; if (j !== f.richtig) return sag(f.falsch[j]); b.classList.add("an"); o.dann?.(i); i++; if (i === o.fragen.length) { zu(); sag("<strong>Richtig.</strong> " + f.ok, true); k.fertig(aus); } else { sag("<strong>Richtig.</strong> " + f.ok + " Oben steht die nächste Frage.", true); frage(); } }; });
  knopf.onclick = () => sag(o.fragen[i].hilfe); frage();
};

/* ---------- 1 Der Eimer ---------- */
$("schnur").oninput = () => {
  const r = +$("schnur").value, t = $("schnur-text"), genau = Math.abs(r - 3) < .01, soll = Math.PI * r * r / 28;
  hof($("d1"), { r, rot: genau ? 1 : Math.min(1 / soll, 1), voll: genau ? 0 : Math.max(1 - soll, 0), text: "?\u00a0m" }); t.classList.toggle("gut", genau);
  t.textContent = genau ? "Passt. Der Kreis ist fertig und der Eimer leer. Wie viele Meter Schnur sind das? Das kannst du aus den 28\u00a0m² ausrechnen. Gleich findest du heraus, wie." : r < 3 ? "Zu kurz. Der Kreis ist fertig, aber im Eimer bleibt Farbe übrig." : "Zu lang. Der Eimer ist leer, aber der Kreis ist nicht fertig.";
  $("schnur").setAttribute("aria-valuetext", genau ? "passt genau" : r < 3 ? "zu kurz" : "zu lang"); if (genau) fertigMit($("eimer-1"));
};
$("schnur").oninput();
beimZeigen["eimer-1"] = einmal(filmBuehne($("eimer-1"), szeneElefant));

/* ---------- 2 Formeln lesen ---------- */
function obenbild(A, r) { // Farbkreis von oben
  const svg = $("f1"), add = blatt(svg, 300), c = [360, 150], R = 136, t = (x, y, s, f) => { const e = add(schrift([x, y], s)); e.style.fill = f; e.style.stroke = "#fff"; };
  add(el("rect", { width: 720, height: 300, fill: "#c9ccd1" })); add(el("circle", { cx: c[0], cy: c[1], r: R, fill: "#ea9b8b" })); add(linie(c, [c[0] + R, c[1]], { stroke: "#8a1660", "stroke-width": 6 })); add(el("circle", { cx: c[0], cy: c[1], r: 10, fill: "#5b3a1e" }));
  t(c[0] + 70, c[1] - 26, r, "#8a1660"); t(c[0], c[1] + 66, A, "#1259a8");
}
obenbild("28\u00a0m²", "Schnur ?");
kette("a-f1", [tippT({ teile: ["A", "=", "π", "·", "r²"], dann: i => i ? obenbild("A = 28\u00a0m²", "r = ?") : obenbild("A = 28\u00a0m²", "Schnur ?"), fragen: [
  { frage: "Tipp an: Wo steckt die Fläche, also die 28 m²?", richtig: 0, ok: "28 m² ist die Fläche vom Kreis, also A = 28.", hilfe: "28 m² sind Quadratmeter, also eine Fläche. Welcher Buchstabe steht für die Fläche? Tipp auf A.", falsch: { 2: "π ist kein Platzhalter, sondern immer dieselbe Zahl, ungefähr 3,14.", 4: "r ist der Radius, also eine Länge in Metern. 28 m² ist aber eine Fläche." } },
  { frage: "Tipp an: Wo steckt die Schnur?", richtig: 4, ok: "Die Schnur ist der Radius r. π kennst du schon, das ist ungefähr 3,14. Also ist nur r unbekannt: 28 = π · r². So wie sonst x in einer Gleichung.", hilfe: "Die Schnur ist der Radius vom Kreis. Welcher Buchstabe steht für den Radius? Tipp auf r².", falsch: { 0: "A ist die Fläche, die kennst du schon: 28 m².", 2: "π kennst du, das ist immer ungefähr 3,14." } }] })]);

const F2 = b => rechteckbild($("f2"), { a: 7, b: 5, text: { a: "a = 7 m", b, A: "A = 35 m²" } });
F2("b = ?");
kette("a-f2", [
  zahlT({ frage: "Wie breit ist das Beet, also wie groß ist b?", einheit: "m", wert: 5, dann: () => F2("b = 5 m"), ok: "Auf beiden Seiten durch 7: 35 : 7 = 5.", fehler: [[245, "Du hast mal gerechnet. b ist aber schon mit 7 malgenommen. Das machst du mit Teilen rückgängig."], [28, "Du hast 35 − 7 gerechnet. Zwischen 7 und b steht mal. Das Gegenteil von mal ist geteilt."], [42, "Du hast zusammengezählt. 7 mal b soll 35 ergeben."]], sonst: "Länge mal Breite ergibt 35. 7 mal welche Zahl ist 35?", hilfen: ["Setz A = 35 und a = 7 ein: 35 = 7 · b. b ist mit 7 malgenommen.", "Das Gegenteil von mal 7 ist geteilt durch 7.", "35 : 7 = 5."] }),
  wahlT({ frage: "Und mit Buchstaben? In A = a · b soll b allein stehen. Welche Formel stimmt?", hilfe: "Mit Zahlen war es b = 35 : 7. Die 35 ist A, die 7 ist a.", antworten: [
    [F("b = A · a", "b"), false, "Setz die Zahlen von eben ein: 35 · 7 = 245. b war aber 5."], [F("b = A : a", "b"), true, "b = A : a. Mit den Zahlen: 35 : 7 = 5. Mit Buchstaben gehst du also genauso vor wie mit Zahlen."], [F("b = A − a", "b"), false, "Setz die Zahlen von eben ein: 35 − 7 = 28. b war aber 5."], [F("b = a : A", "b"), false, "Setz die Zahlen von eben ein: 7 : 35 ist kleiner als 1. b war aber 5."]] })]);

/* ---------- 3 Rückwärts ---------- */
const M1 = (a, b) => maschine($("m1"), { w: [["Radius r", "4 cm"], ["", a], ["Fläche A", b]], hin: ["hoch 2", "· π"] });
kette("a-m1", [
  zahlT({ bild: () => M1("?", " "), frage: "Welche Zahl steht nach „hoch 2“?", einheit: "cm²", wert: 16, ok: "4² = 4 · 4 = 16.", dann: () => M1("16", "?"), fehler: [[8, "Du hast 4 · 2 gerechnet. Hoch 2 heißt aber 4 · 4."], [12.57, "Das ist 4 · π. Zuerst kommt hoch 2.", .06]], sonst: "Hoch 2 heißt: die Zahl mal sich selbst.", hilfen: ["Hoch 2 heißt: die Zahl mal sich selbst.", "4 · 4 = 16."], ende: { wert: 50.25, tol: .06, einheit: "cm²" } }),
  zahlT({ bild: () => M1("16", "?"), frage: "Wie groß ist die Fläche A? Runde auf eine Stelle nach dem Komma.", einheit: "cm²", wert: 50.25, tol: .06, ok: "16 · π ≈ 50,3. Mit 3,14 bekommst du 50,24 und rundest auf 50,2. Beides ist richtig.", dann: () => M1("16", "≈ 50,3"), fehler: [[157.9, "Du hast erst mal π und dann hoch 2 gerechnet. Das ² gehört aber nur zu r.", .4], [25.13, "Du hast 8 · π gerechnet. Nach „hoch 2“ steht 16.", .06], [19.1, "Du hast 16 + 3,14 gerechnet. Dort steht mal.", .1]], sonst: "Nimm die 16 und rechne mal π.", hilfen: ["Nimm die 16 aus der Mitte.", "16 · 3,14 = 50,24, gerundet 50,2."] })]);

const M2 = (r, m, zur, ball = null) => maschine($("m2"), { w: [["Radius r", r], ["", m], ["Fläche A", "314 cm²"]], hin: ["hoch 2", "· π"], rueck: zur, ball });
kette("a-m2", [
  wahlT({ bild: () => M2("?", "?", ["?", "?"]), frage: "Du startest rechts bei 314. Was machst du zuerst?", hilfe: "Der Pfeil „· π“ führt zu 314. Welche Rechnung macht mal π rückgängig?", dann: () => M2("?", "100", ["?", ": π"]), antworten: [
    ["Wurzel ziehen", false, "Die Wurzel hebt „hoch 2“ auf. Direkt vor der 314 steht aber „· π“."], ["minus π", false, "Minus hebt nur plus auf. Hier steht mal π."], ["durch π teilen", true, "Mal π kam zuletzt dazu, also geht es zuerst weg. 314 : 3,14 = 100."], ["durch 2 teilen", false, "In der Maschine wird nirgends mal 2 gerechnet."]] }),
  zahlT({ bild: () => M2("?", "100", ["?", ": π"]), frage: "In der Mitte steht jetzt 100. Wie groß ist der Radius r?", einheit: "cm", wert: 10, ok: "√100 = 10, denn 10 · 10 = 100. Die Wurzel macht „hoch 2“ rückgängig.", dann: () => bewegung($("m2"), 3000, t => M2(t < 2700 ? "?" : "10 cm", "100", ["√", ": π"], weich(t, 400, 2300)), 50), fehler: [[50, "Du hast halbiert. „Hoch 2“ heißt aber r mal r, nicht r mal 2."], [10000, "Du hast noch einmal hoch 2 gerechnet. Du gehst aber rückwärts: Welche Zahl mal sich selbst ist 100?"], [31.83, "Durch π hast du schon geteilt. Jetzt ist „hoch 2“ dran.", .1]], sonst: "Welche Zahl mal sich selbst ist 100?", hilfen: ["Von r zur 100 ging es mit „hoch 2“, also r · r = 100.", "Welche Zahl mal sich selbst ist 100?", "10 · 10 = 100, also r = 10."] })]);

const M3 = (hin, t, zur) => maschine($("m3"), { w: [["", "x"], ["", t]], hin: [hin], rueck: [zur] });
M3("· 6", "x · 6", "?");
kette("a-m3", [paareT({ frage: "Tipp in jeder Zeile das Gegenteil an.", dann: i => M3(...[["· 6", "x · 6", ": 6"], ["+ 6", "x + 6", "− 6"], [": 2", "x : 2", "· 2"], ["hoch 2", "x²", "√"]][i]), ok: "Plus und minus gehören zusammen, mal und geteilt, hoch 2 und Wurzel.", zeilen: [
  ["x · 6", 1, ["Geteilt durch 6 macht mal 6 rückgängig.", "Probier es mit x = 2: 2 · 6 = 12. Wie kommst du von 12 zurück zu 2?"], ["− 6", ": 6"]],
  ["x + 6", 0, ["Minus 6 macht plus 6 rückgängig.", "Probier es mit x = 2: 2 + 6 = 8. Wie kommst du von 8 zurück zu 2?"], ["− 6", ": 6"]],
  ["x : 2", 1, ["Mal 2 macht die Hälfte wieder ganz.", "Probier es mit x = 10: 10 : 2 = 5. Wie kommst du von 5 zurück zu 10?"], [": 2", "· 2"]],
  ["x²", 1, ["Die Wurzel macht hoch 2 rückgängig.", "Probier es mit x = 5: 5² = 25. Wie kommst du von 25 zurück zu 5?"], [": 2", "√"]]] })]);

/* ---------- 4 Umstellen ---------- */
const U1 = (a, summe) => rechteckbild($("u1"), { a: 8, b: 5, zaun: true, text: { a, b: "b = 5 m", U: "Zaun ringsum", U2: "U = 26 m", summe } }); rechteckbild($("u2"), { a: 8, b: 5, zaun: true, text: { a: "a = ?", b: "b", U: "Umfang U " } });
$("u2").querySelectorAll("text")[0].setAttribute("class", "t-gross");
kette("a-u1", [
  zahlT({ bild: () => U1("a", "a + a = ?"), frage: "Wie viele Meter bleiben für die beiden Seiten a zusammen?", einheit: "m", wert: 16, ok: "2b = 2 · 5 = 10, und 26 − 10 = 16. Also ist 2a = 16.", fehler: [[21, "Du hast nur eine Seite b weggenommen. Es gibt zwei davon."], [31, "Du hast 5 dazugezählt. Die beiden Seiten b gehören schon zu den 26 m."], [13, "13 m sind a und b zusammen. Gefragt sind die beiden Seiten a."], [10, "10 m sind die beiden Seiten b. Wie viel bleibt für die beiden Seiten a?"]], sonst: "Nimm von 26 m die beiden Seiten b weg.", hilfen: ["Die beiden Seiten b sind zusammen 2 · 5 = 10.", "26 − 10 = 16."], ende: { wert: 8, einheit: "m" } }),
  zahlT({ bild: () => U1("a = ?"), frage: "Wie lang ist a?", einheit: "m", wert: 8, dann: () => U1("a = 8 m"), ok: "16 : 2 = 8. Probe: 2 · 8 + 2 · 5 = 26.", fehler: [[14, "Du hast 2 abgezogen. 2a heißt aber 2 mal a."], [32, "Du hast verdoppelt. 16 m sind schon beide Seiten zusammen."], [16, "16 m sind beide Seiten a zusammen."], [4, "Du hast durch 4 geteilt. Die Seiten b sind schon weg, es bleiben nur zwei Seiten a."]], sonst: "Zwei gleich lange Seiten sind zusammen 16 m.", hilfen: ["2a = 16. a ist mit 2 malgenommen.", "16 : 2 = 8."] })]);
kette("a-u2", [
  umfT({ frage: "Stell nach a um.", ziel: "a", ok: "Mit den Zahlen von eben: (26 − 10) : 2 = 8.", z: {
    s: { l: "U", r: "2a + 2b", h: "Rechts soll nur a übrig bleiben. Die 2b sind dazugezählt. Was macht plus 2b rückgängig?", w: [["− 2", null, "Die 2 ist mit a malgenommen, nicht dazugezählt. Minus 2 hebt mal 2 nicht auf."], ["− 2b", "a", "Plus 2b geht mit minus 2b weg."], ["− 2a", null, "Erlaubt, aber dann steht a links mit Minus davor. Wir lassen a rechts."], [": 2", "b", "Rechts wird jedes Glied durch 2 geteilt: aus 2a wird a, aus 2b wird b."]] },
    a: { l: "U − 2b", r: "2a", h: "2a heißt 2 mal a. Was macht mal 2 rückgängig?", w: [["− 2", null, "2a heißt 2 mal a. Minus 2 hebt mal 2 nicht auf."], [": 2", "ae", "Links wird alles durch 2 geteilt, darum die Klammer."], ["· 2", null, "Dann steht rechts 4a. Du willst aber nur ein a."]] },
    ae: { l: "(U − 2b) : 2", r: "a", erg: "a = (U − 2b) : 2" },
    b: { l: "U : 2", r: "a + b", h: "b ist zu a dazugezählt. Was macht plus b rückgängig?", w: [[": b", null, "b ist dazugezählt, nicht malgenommen. Geteilt hebt nur mal auf."], ["− 2b", null, "Du hast schon durch 2 geteilt. Rechts steht nur noch ein b."], ["− b", "be", "Plus b geht mit minus b weg."]] },
    be: { l: "U : 2 − b", r: "a", erg: "a = U : 2 − b", ok: "Mit den Zahlen von eben: 26 : 2 − 5 = 8. Du hast zuerst durch 2 geteilt, das geht hier auch." } } }),
  paareT({ frage: "<span class=\"vor\">Drei Schüler haben U = 2a + 2b nach a umgestellt. Prüf mit U = 26 und b = 5. Dann muss a = 8 herauskommen.</span>Welche Formeln stimmen?", knoepfe: ["stimmt", "falsch"], ok: "Beim Teilen musst du auf beiden Seiten alles teilen, jedes Glied.", zeilen: [
    [F("a = (U − 2b) : 2", "a"), 0, ["(26 − 10) : 2 = 8. Das passt.", "Rechne nach: zuerst die Klammer, 26 − 10 = 16. Dann 16 : 2."]],
    [F("a = U : 2 − 2b", "a"), 1, ["26 : 2 − 10 = 3, nicht 8. Hier wurde nur U geteilt und 2b vergessen.", "Rechne nach: 26 : 2 = 13. Dann 13 − 10."]],
    [F("a = U : 2 − b", "a"), 0, ["26 : 2 − 5 = 8. Hier wurde beides geteilt, U und 2b.", "Rechne nach: 26 : 2 = 13. Dann 13 − 5."]]] })]);

const T1 = t => dreieckbild($("t1"), { g: 5, h: 6, text: t });
kette("a-t1", [
  umfT({ bild: () => T1({ g: "g", A: "A", h: "h = ?" }), frage: "Stell nach h um.", ziel: "h", ok: "Die Hälfte wurde zuerst wieder ganz gemacht.", z: {
    s: { l: "A", r: "g · h : 2", h: "Rechts wird zuletzt durch 2 geteilt. Was macht das rückgängig?", w: [[": 2", null, "Rechts steht schon „: 2“. Dann halbierst du noch einmal. Rückgängig geht es mit dem Gegenteil."], ["· 2", "a", "Mal 2 macht aus der Hälfte wieder das Ganze."], ["− g", null, "g ist mit h malgenommen. Minus hebt nur plus auf."], [": g", "b", "Das geht auch. g ist weg, aber h wird noch halbiert."]] },
    a: { l: "2A", r: "g · h", h: "h ist mit g malgenommen. Was macht das rückgängig?", w: [[": 2", null, "Dann bist du wieder am Anfang."], ["− g", null, "g ist mit h malgenommen. Minus hebt nur plus auf."], [": g", "e", "Mal g geht mit geteilt durch g weg."]] },
    b: { l: "A : g", r: "h : 2", h: "h wird durch 2 geteilt. Was macht das rückgängig?", w: [[": 2", null, "Dann halbierst du noch einmal."], ["· 2", "be", "Mal 2 macht aus der Hälfte wieder das Ganze."], ["− 2", null, "h ist durch 2 geteilt. Minus hebt nur plus auf."]] },
    e: { l: "2A : g", r: "h", erg: "h = 2A : g" }, be: { l: "2A : g", r: "h", erg: "h = 2A : g", ok: "(A : g) · 2 ist dasselbe wie 2A : g." } } }),
  zahlT({ bild: () => T1({ g: "g = 5 cm", A: "15 cm²", h: "h = ?" }), frage: "Das Dreieck hat die Fläche A = 15 cm² und die Grundseite g = 5 cm. Wie groß ist die Höhe h?", einheit: "cm", wert: 6, dann: () => T1({ g: "g = 5 cm", A: "15 cm²", h: "h = 6 cm" }), ok: "2 · 15 : 5 = 30 : 5 = 6. Probe: 5 · 6 : 2 = 15.", fehler: [[3, "Du hast die 2 vergessen. 15 : 5 wäre richtig bei einem Rechteck."], [1.5, "Du hast durch 2 geteilt statt mal 2 zu nehmen."], [150, "Du hast mit 5 malgenommen. Es heißt 2A geteilt durch g."], [37.5, "Du hast 15 · 5 : 2 gerechnet. Das ist die Formel für die Fläche. Gesucht ist h."], [30, "30 ist 2A. Jetzt noch durch g."]], sonst: "Setz in h = 2A : g ein: A = 15 und g = 5.", hilfen: ["h = 2A : g. Setz ein: A = 15 und g = 5.", "2 · 15 = 30.", "30 : 5 = 6."] })]);

dreieckbild($("w1"), { g: 9, h: 6, text: { g: "g = 9 cm", A: "27 cm²", h: "h = ?" } });
const um = (z, u, x = "h") => F(z, x) + (u ? `<span class="um">| ${F(u)}</span>` : "");
$("weg-1").innerHTML = heftSchritte([["Setz A = 27 und g = 9 ein.", um("27 = 9 · h : 2", "· 2")], ["Mal 2: Aus 27 wird 54.", um("54 = 9 · h", ": 9")], ["Durch 9.", um("6 = h")], ["Mit Einheit:", um("h = 6 cm")]]);
$("weg-2").innerHTML = heftSchritte([["Erst nur Buchstaben.", um("A = g · h : 2", "· 2")], ["Mal 2.", um("2A = g · h", ": g")], ["Durch g. Die Formel ist umgestellt.", um("2A : g = h")], ["Jetzt die Zahlen: A = 27 und g = 9.", um("h = 2 · 27 : 9 = 6")], ["Mit Einheit:", um("h = 6 cm")]]);
kette("a-w1", [wahlT({ frage: "<span class=\"vor\">Du sollst für 10 verschiedene Dreiecke die Höhe ausrechnen.</span>Bei welchem Weg musst du nur ein einziges Mal umformen?", antworten: [
  ["Weg 1: erst einsetzen", false, "Dann stehen in jeder Gleichung andere Zahlen, und du formst zehnmal um."], ["Weg 2: erst umstellen", true, "Die Formel h = 2A : g gilt für alle zehn Dreiecke. Bei einer einzigen Aufgabe ist Weg 1 oft bequemer, weil du mit Zahlen rechnest."]] })]);

/* ---------- 5 Unter dem Strich ---------- */
$("v-satz").innerHTML = `v = s : t &nbsp;oder&nbsp; v = ${bruch("s", "t")}`;
const V1 = (s, v, t) => radbild($("v1"), { s, v, t });
kette("a-v1", [
  umfT({ bild: () => V1("s", "v", "t = ?"), frage: "Stell nach t um.", ziel: "t", ok: "Zeit ist Strecke durch Geschwindigkeit.", z: {
    s: { l: "v", r: "s : t", h: "t steht unten, es wird durch t geteilt. Was macht das rückgängig? Das kennst du von den Bruchgleichungen.", w: [[": s", null, "Erlaubt. Rechts steht dann 1 : t, und t ist immer noch unten. Wir nehmen zuerst mal t, dann wird es kürzer."], ["− t", null, "Es wird durch t geteilt. Minus hebt nur plus auf."], ["· t", "a", "Durch t geht mit mal t weg. In dieser Zeile steht s allein: s = v · t ist die Formel für die Strecke. Du suchst aber t."], [": v", null, "Erlaubt. Links steht dann 1, und t ist immer noch unten. Wir nehmen zuerst mal t, dann wird es kürzer."]] },
    a: { l: "v · t", r: "s", h: "t ist mit v malgenommen. Was macht das rückgängig?", w: [["− v", null, "v ist mit t malgenommen. Minus hebt nur plus auf."], [": v", "e", "Mal v geht mit geteilt durch v weg."], [": t", null, "Dann bist du wieder am Anfang."]] },
    e: { l: "t", r: "s : v" } } }),
  zahlT({ bild: () => V1("s = 45 km", "v = 18 km/h", "t = ?"), frage: "<span class=\"vor\">Die Tour ist 45 km lang. Das Rad fährt 18 km/h, das heißt 18 km in jeder Stunde.</span>Wie viele Stunden dauert die Tour?", einheit: "Stunden", wert: 2.5, dann: () => V1("s = 45 km", "v = 18 km/h", "t = 2,5 h"), ok: "45 : 18 = 2,5. Das sind 2 Stunden und 30 Minuten.", fehler: [[810, "Du hast mal gerechnet. Dann würde die Tour 810 Stunden dauern."], [.4, "Du hast andersherum geteilt, 18 : 45. Es heißt t = s : v."], [27, "Du hast abgezogen. Wie oft passen 18 km in 45 km?"], [2.3, "Fast. 2 Stunden und 30 Minuten sind 2,5 Stunden, denn 30 Minuten sind eine halbe Stunde.", .001], [150, "Das sind die Minuten. Gefragt sind Stunden."]], sonst: "Setz in t = s : v ein. s ist die Strecke, v die Geschwindigkeit.", hilfen: ["t = s : v. Setz ein: s = 45 und v = 18.", "45 : 18 = 2,5."] })]);

const LOHN = n => zettel($("x1"), ["1 Stunde Arbeit: 13,50 €", "Geld zusammen: 108 €", `Stunden: ${n}`]);
kette("a-x1", [
  zahlT({ bild: () => wuerfelbild("? cm³"), frage: "<span class=\"vor\">Ein Würfel aus Aluminium ist 1 cm breit, 1 cm tief und 1 cm hoch. Das sind 1 cm³. Er wiegt 2,7 g. Ein größeres Stück Aluminium wiegt 27 g.</span>Wie viele cm³ hat das größere Stück?", einheit: "cm³", wert: 10, dann: () => wuerfelbild("10 cm³"), ok: "27 : 2,7 = 10. So oft passen 2,7 g in 27 g.", fehler: [[72.9, "Du hast mal gerechnet. Jeder cm³ wiegt 2,7 g. Wie oft passen 2,7 g in 27 g?"], [24.3, "Du hast abgezogen. Wie oft passen 2,7 g in 27 g?"], [.1, "Du hast andersherum geteilt.", .006]], sonst: "Wie oft passen 2,7 g in 27 g?", hilfen: ["Jeder cm³ wiegt 2,7 g. Zusammen sollen es 27 g sein.", "27 : 2,7 = 10."] }),
  wahlT({ bild: () => dichtebild($("x1"), ["Masse m", "Dichte ϱ", "Volumen V = ?"]), frage: "<span class=\"vor\">Jetzt mit Buchstaben. m ist hier die Masse, also wie viel Gramm es sind, nicht Meter. V ist das Volumen in cm³. Wie viel Gramm 1 cm³ wiegt, heißt Dichte ϱ (sprich: Rho). Es gilt ϱ = m : V.</span>Welche Formel gibt das Volumen V?", hilfe: `Eben war es 27 : 2,7. Die 27 g sind m, die 2,7 g für 1 cm³ sind ϱ. Oder forme um: erst ${F("| · V")}, dann ${F("| : ϱ")}.`, antworten: [
    [F("V = m · ϱ", "V"), false, "Setz die Zahlen von eben ein: 27 · 2,7 = 72,9. Es waren aber 10 cm³."], [F("V = ϱ : m", "V"), false, "Setz die Zahlen von eben ein: 2,7 : 27 = 0,1. Es waren aber 10 cm³."], [F("V = m : ϱ", "V"), true, "Mit den Zahlen von eben: 27 : 2,7 = 10. Umgeformt wird wie bei t = s : v."]] }),
  zahlT({ bild: () => LOHN("?"), frage: "<span class=\"vor\">Mia bekommt 13,50 € für jede Stunde Arbeit. Zusammen sind es 108 €.</span>Wie viele Stunden hat sie gearbeitet?", einheit: "Stunden", wert: 8, dann: () => LOHN("8"), ok: "Geld = 13,50 · Stunden. Also Stunden = 108 : 13,50 = 8.", fehler: [[1458, "Du hast mal gerechnet. So viele Stunden hat kein Monat."], [94.5, "Du hast abgezogen. Wie oft passen 13,50 € in 108 €?"], [.125, "Du hast andersherum geteilt.", .006]], sonst: "Stunden mal 13,50 € ergibt 108 €.", hilfen: ["Geld = 13,50 · Stunden.", "Mal 13,50 geht mit geteilt durch 13,50 weg.", "108 : 13,50 = 8."] })]);

/* ---------- 6 Kreis ---------- */
kreisbild($("k1"), { text: { r: "r = ?", A: "A = 200 cm²" } });
kette("a-k1", [ordnenT({ frage: "Die erste Zeile steht schon da. Tipp immer die Zeile an, die als Nächstes kommt.", ziel: "r", gemischt: [3, 1, 4, 2], dann: () => kreisbild($("k1"), { text: { r: "8,0 cm", A: "A = 200 cm²" } }), ok: "Erst durch π, dann die Wurzel. Zuletzt die Zahlen. Ein Radius ist eine Länge, darum zählt nur die positive Wurzel.", zeilen: [
  ["A = π · r²", ": π", "Schreib die Formel auf. Mal π kam zuletzt dazu, also geht es zuerst weg."],
  ["A : π = r²", "√", "Jetzt steht r² allein. Die Wurzel macht hoch 2 rückgängig.", "Diese Zeile kommt später oder ist schon dran gewesen."],
  ["r = √(A : π)", "", "r steht allein. Vertausche die beiden Seiten, dann steht r vorne.", "Hier ist die Wurzel schon gezogen. Vorher muss r² allein stehen."],
  ["r = √(200 : π)", "", "Setz die Zahl ein: A = 200.", "So darfst du auch rechnen. Hier gilt aber: Erst die Formel fertig umstellen, dann die 200 einsetzen."],
  ["r ≈ 8,0 cm", "", "Rechne aus: 200 : π ≈ 63,7 und √63,7 ≈ 8,0.", "Das ist das Ergebnis, es kommt ganz zum Schluss."]] })]);
const K2 = r => kreisbild($("k2"), { beet: true, text: { r, A: "A = 20 m²" } });
K2("r = ?");
kette("a-k2", [
  zahlT({ frage: "Zwischenschritt: Wie groß ist r²? Runde auf eine Stelle nach dem Komma.", einheit: "m²", wert: 6.37, tol: .08, ok: "20 : π ≈ 6,4. Das ist erst r², noch nicht r.", fehler: [[62.8, "Du hast mal π gerechnet. r² ist schon mit π malgenommen. Das machst du mit Teilen rückgängig.", .2], [4.47, "Das ist √20. Du hast zuerst die Wurzel gezogen. Mal π kam aber zuletzt dazu und muss zuerst weg.", .05], [16.86, "Du hast π abgezogen. Zwischen π und r² steht mal.", .1], [1.42, "Du hast zuerst die Wurzel gezogen und dann durch π geteilt. Mal π muss zuerst weg.", .05], [10, "Du hast durch 2 geteilt. Teile durch π."]], sonst: "20 = π · r². Wie bekommst du π weg?", hilfen: ["20 = π · r². Teile beide Seiten durch π.", "20 : 3,14 ≈ 6,4."], ende: { wert: 2.52, tol: .06, einheit: "m" } }),
  zahlT({ frage: "Wie groß ist der Radius r? Runde auf eine Stelle nach dem Komma.", einheit: "m", wert: 2.52, tol: .06, dann: () => K2("r ≈ 2,5 m"), ok: "√6,37 ≈ 2,5. Probe: π · 2,5² ≈ 19,6, das sind fast 20.", fehler: [[3.2, "Du hast halbiert. Gesucht ist die Wurzel: Welche Zahl mal sich selbst ist ungefähr 6,4?", .06], [1.42, "Das ist √20 : π. So hast du die Wurzel zu früh gezogen. Zieh sie aus den 6,4.", .05], [6.37, "Das ist r². Jetzt fehlt noch die Wurzel.", .08], [40.8, "Du hast hoch 2 gerechnet. Andersherum: Welche Zahl mal sich selbst ist ungefähr 6,4?", 1]], sonst: "Welche Zahl mal sich selbst ist ungefähr 6,4?", hilfen: ["r² ≈ 6,4. Die Wurzel macht hoch 2 rückgängig.", "√6,4 ≈ 2,5."] })]);
einheitbild($("n1"));
const KL = t => `<small>${t}</small>`;
kette("a-n1", [paareT({ frage: "Kann das eine Länge sein? Rechne nur mit den Einheiten.", knoepfe: ["Länge", "keine Länge"], ok: "Kommt keine Länge heraus, ist die Formel sicher falsch. Kommt eine heraus, kann trotzdem noch eine Zahl fehlen, zum Beispiel die 2.", zeilen: [
  [F("A · g") + KL("Fläche mal Grundseite"), 1, ["cm² · cm = cm³. Das ist ein Volumen. Die Formel ist falsch umgestellt.", "Setz nur die Einheiten ein: cm² · cm."], null, F("A · g")],
  [F("√(A : π)") + KL("beim Kreis"), 0, ["√cm² = cm. Eine Fläche unter der Wurzel ergibt eine Länge.", "π hat keine Einheit. Unter der Wurzel steht cm². Welche Länge mal sich selbst gibt cm²?"], null, F("√(A : π)")],
  [F("V : r") + KL("Volumen durch Radius"), 1, ["cm³ : cm = cm². Das ist eine Fläche.", "Setz nur die Einheiten ein: cm³ : cm."], null, F("V : r")],
  [F("V : (π · r²)") + KL("Volumen durch Kreisfläche"), 0, ["cm³ : cm² = cm. Das passt.", "π hat keine Einheit. Es bleibt cm³ : cm²."], null, F("V : (π · r²)")]] })]);

/* ---------- 7 Körper ---------- */
const Z1 = t => rundbild($("z1"), { r: 5, h: 12.7, text: t });
kette("a-z1", [
  umfT({ bild: () => Z1({ r: "r", V: "V", h: "h = ?" }), frage: "Stell nach h um.", ziel: "h", ok: "Das ist Volumen durch Grundfläche.", z: {
    s: { l: "V", r: "π · r² · h", h: "h ist mit π und mit r² malgenommen. Was macht das rückgängig?", w: [["√", null, "Die Wurzel brauchst du nur, wenn der gesuchte Buchstabe hoch 2 hat. h hat kein ²."], ["− π", null, "π ist malgenommen. Minus hebt nur plus auf."], [": (π · r²)", "e", "Du hast π und r² auf einmal weggeteilt. Einzeln geht es auch, erst π und dann r²."], [": π", "a", "π ist weg."]] },
    a: { l: "V : π", r: "r² · h", h: "h ist noch mit r² malgenommen. Was macht das rückgängig?", w: [["√", null, "h hat kein ². r ist bekannt und darf sein ² behalten."], ["− r²", null, "r² ist malgenommen. Minus hebt nur plus auf."], [": r²", "ae", "r² ist auch weg."]] },
    e: { l: "V : (π · r²)", r: "h", erg: "h = V : (π · r²)" }, ae: { l: "V : π : r²", r: "h", erg: "h = V : (π · r²)", ok: "Erst durch π und dann durch r² ist dasselbe wie einmal durch (π · r²)." } } }),
  wahlT({ bild: () => Z1({ r: "r = 5 cm", V: "1000 cm³", h: "h = ?" }), frage: "<span class=\"vor\">In die Dose sollen 1000 cm³, also 1 Liter. Der Radius ist 5 cm.</span>Was tippst du in den Taschenrechner?", hilfe: "Der Taschenrechner rechnet mal und geteilt der Reihe nach von links. Was soll alles geteilt werden?", antworten: [
    [F("1000 : π · 5²"), false, "So teilt er nur durch π und nimmt danach mal 25. Heraus kommen fast 8000 cm, das sind 80 Meter. Beide, π und 5², müssen in die Klammer."], [F("1000 : (π · 5²)"), true, "Die Klammer hält π und 5² zusammen. Ohne Klammer geht auch 1000 : π : 5²."], [F("1000 · π · 5²"), false, "So nimmst du mal. Du willst π und 5² aber wegteilen."]] }),
  zahlT({ frage: "Wie hoch muss die Dose sein? Runde auf eine Stelle nach dem Komma.", einheit: "cm", wert: 12.73, tol: .06, dann: () => Z1({ r: "r = 5 cm", V: "1000 cm³", h: "h ≈ 12,7 cm" }), ok: "1000 : (π · 25) ≈ 12,7. Einheit: cm³ : cm² = cm. Das ist eine Länge.", fehler: [[7959, "Dir fehlt die Klammer. So hast du nur durch π geteilt und dann mal 25 genommen.", 6], [63.66, "Du hast 5 nicht hoch 2 genommen. Es heißt π · 5².", .1], [40, "Du hast π vergessen."], [31.8, "Du hast 5 · 2 gerechnet. 5² heißt 5 · 5.", .1], [78.5, "Das ist die Grundfläche π · 5². Jetzt noch 1000 durch diese Zahl.", .1]], sonst: "Tipp 1000 : (π · 5²) ein.", hilfen: ["Grundfläche: π · 5² = 3,14 · 25 = 78,5.", "1000 : 78,5 ≈ 12,7."] })]);
const Z2 = t => rundbild($("z2"), { r: 6, h: 8, text: t });
kette("a-z2", [
  umfT({ bild: () => Z2({ r: "r = ?", V: "V", h: "h" }), frage: "Stell nach r um.", ziel: "r", ok: "Erst alles wegteilen, was neben r² steht. Dabei ist die Reihenfolge egal. Die Wurzel kommt zuletzt.", z: {
    s: { l: "V", r: "π · r² · h", h: "Neben r² stehen noch π und h. Sie sind malgenommen und müssen zuerst weg.", w: [["√", null, "Du kannst auch die Wurzel ziehen, aber dann aus allem, auch aus π und h. Das wird lang. Wir teilen zuerst weg, was neben r² steht."], [": 2", null, "r² heißt r mal r, nicht 2 mal r."], [": h", "h", "h ist weg."], [": (π · h)", "q", "π und h sind auf einmal weg."], [": π", "p", "π ist weg."]] },
    h: { l: "V : h", r: "π · r²", h: "Neben r² steht noch π. Es ist malgenommen.", w: [["√", null, "Du kannst auch die Wurzel ziehen, aber dann aus allem, auch aus π. Das wird lang. Wir teilen zuerst durch π."], ["− π", null, "π ist malgenommen. Minus hebt nur plus auf."], [": π", "q", "Durch h und durch π ist zusammen durch (π · h)."]] },
    p: { l: "V : π", r: "r² · h", h: "Neben r² steht noch h. Es ist malgenommen.", w: [["√", null, "Du kannst auch die Wurzel ziehen, aber dann aus allem, auch aus h. Das wird lang. Wir teilen zuerst durch h."], [": h", "q", "Durch π und durch h ist zusammen durch (π · h)."], ["− h", null, "h ist malgenommen. Minus hebt nur plus auf."]] },
    q: { l: "V : (π · h)", r: "r²", h: "Jetzt steht r² allein. Was macht hoch 2 rückgängig?", w: [[": 2", null, "r² heißt r mal r. Geteilt durch 2 hebt nur mal 2 auf."], ["√", "e", "Die Wurzel macht hoch 2 rückgängig."], [": r", null, "Dann steht links auch ein r. Du willst r aber nur auf einer Seite haben."]] },
    e: { l: "√(V : (π · h))", r: "r", erg: "r = √(V : (π · h))" } } }),
  zahlT({ bild: () => Z2({ r: "r = ?", V: "905 cm³", h: "h = 8 cm" }), frage: "<span class=\"vor\">Die Dose ist 8 cm hoch und fasst 905 cm³.</span>Wie groß ist r²? Runde auf ganze Zahlen.", einheit: "cm²", wert: 36, tol: .1, ok: "905 : (π · 8) ≈ 36. Das ist erst r².", fehler: [[2304.6, "Dir fehlt die Klammer. So hast du durch π geteilt und dann mal 8 genommen.", 3], [113, "Du hast π vergessen. Durch 8 hast du schon geteilt.", .3], [288, "Du hast erst durch π geteilt. Jetzt noch durch 8.", .4], [18, "Du bist zu weit und hast halbiert. Gefragt ist r².", .1]], sonst: "Tipp 905 : (π · 8) ein.", hilfen: ["π · 8 ≈ 25,1.", "905 : 25,1 ≈ 36."], ende: { wert: 6, tol: .02, einheit: "cm" } }),
  zahlT({ frage: "Wie groß ist der Radius r? Runde auf ganze Zentimeter.", einheit: "cm", wert: 6, tol: .02, dann: () => Z2({ r: "r = 6 cm", V: "905 cm³", h: "h = 8 cm" }), ok: "√36 = 6. Probe: π · 6² · 8 ≈ 905.", fehler: [[18, "Du hast halbiert. Welche Zahl mal sich selbst ist 36?"], [36, "36 ist r². Jetzt fehlt noch die Wurzel."]], sonst: "Welche Zahl mal sich selbst ist 36?", hilfen: ["r² = 36.", "√36 = 6."] })]);
kette("a-c1", [
  umfT({ bild: () => { rundbild($("c1"), { r: 5, h: 8, spitz: true, text: { r: "r", V: "V", h: "h = ?" } }); $("c-satz").innerHTML = "V = π · r² · h : 3"; $("kegel").querySelector("h2").textContent = "Der Kegel: durch 3"; }, frage: "Kegel: Stell nach h um.", ziel: "h", ok: "Wie beim Zylinder, nur vorher mal 3.", z: {
    s: { l: "V", r: "π · r² · h : 3", h: "Rechts wird zuletzt durch 3 geteilt. Was macht das rückgängig?", w: [[": 3", null, "Rechts steht schon „: 3“. Rückgängig geht es mit dem Gegenteil."], ["√", null, "h hat kein ². Eine Wurzel brauchst du hier nicht."], ["· 3", "a", "Mal 3 macht aus dem Drittel wieder das Ganze."], [": (π · r²)", "b", "Das geht auch. h ist aber noch durch 3 geteilt."]] },
    a: { l: "3V", r: "π · r² · h", h: "h ist mit π · r² malgenommen. Was macht das rückgängig?", w: [["− (π · r²)", null, "π · r² ist malgenommen. Minus hebt nur plus auf."], [": (π · r²)", "e", "π und r² sind weg."], [": 3", null, "Dann bist du wieder am Anfang."]] },
    b: { l: "V : (π · r²)", r: "h : 3", h: "h wird durch 3 geteilt. Was macht das rückgängig?", w: [["− 3", null, "h ist durch 3 geteilt. Minus hebt nur plus auf."], [": 3", null, "Dann teilst du noch einmal."], ["· 3", "e", "Mal 3 macht aus dem Drittel wieder das Ganze."]] },
    e: { l: "3V : (π · r²)", r: "h", erg: "h = 3V : (π · r²)" } } }),
  wahlT({ bild: () => { kugelbild($("c1"), { r: "r = ?", V: "V" }); $("c-satz").innerHTML = `V = ${bruch(4, 3)} · π · r³<br>oder V = 4 · π · r³ : 3`; $("kegel").querySelector("h2").textContent = "Die Kugel: r hoch 3"; }, dann: () => kugelbild($("c1"), { r: "r = 5 cm", V: "V" }), frage: '<span class="vor">Bei der <a href="../kugel/">Kugel</a> steht r³, also r · r · r. Du hast schon mal 3 genommen und durch 4 und π geteilt. Jetzt steht da: r³ = 125 cm³.</span>Wie groß ist r?', hilfe: "Probier es aus: 2 · 2 · 2 = 8 und 4 · 4 · 4 = 64. Wie geht es weiter?", antworten: [
    ["125 : 3, also ungefähr 41,7 cm", false, "r³ heißt r · r · r, nicht 3 · r."], ["√125, also ungefähr 11,2 cm", false, "Die gewöhnliche Wurzel passt zu hoch 2: 11,2 · 11,2 ≈ 125. Hier brauchst du drei gleiche Zahlen."], ["5 cm", true, "5 · 5 · 5 = 125. Das heißt dritte Wurzel. Auf dem Taschenrechner ist es die Taste ∛."]] })]);

/* ---------- 8 Lange Formeln ---------- */
const P1 = t => trapezbild($("p1"), { a: 10, c: 6, h: 4, text: t });
const TW = "steckt in der Klammer. Die ganze Klammer ist noch mit h malgenommen. Zuerst muss weg, was außen steht.";
kette("a-p1", [
  umfT({ bild: () => P1({ a: "a", c: "c", h: "h = ?", A: "A" }), frage: "Leicht: Stell nach h um.", ziel: "h", ok: "Die Klammer (a + c) bleibt die ganze Zeit zusammen.", z: {
    s: { l: "A", r: "(a + c) · h : 2", h: "Rechts wird zuletzt durch 2 geteilt. Was macht das rückgängig?", w: [["− a", null, "a " + TW], ["· 2", "a", "Mal 2 macht aus der Hälfte wieder das Ganze."], [": 2", null, "Rechts steht schon „: 2“. Rückgängig geht es mit dem Gegenteil."], [": (a + c)", "b", "Das geht auch. h wird aber noch halbiert."]] },
    a: { l: "2A", r: "(a + c) · h", h: "h ist mit der ganzen Klammer malgenommen.", w: [["− (a + c)", null, "Die Klammer ist malgenommen. Minus hebt nur plus auf."], [": a", null, "h ist mit der ganzen Klammer malgenommen, nicht nur mit a. Teile durch die ganze Klammer."], [": (a + c)", "e", "Die ganze Klammer ist weggeteilt."]] },
    b: { l: "A : (a + c)", r: "h : 2", h: "h wird durch 2 geteilt. Was macht das rückgängig?", w: [[": 2", null, "Dann halbierst du noch einmal."], ["· 2", "e", "Mal 2 macht aus der Hälfte wieder das Ganze."]] },
    e: { l: "2A : (a + c)", r: "h", erg: "h = 2A : (a + c)" } } }),
  umfT({ bild: () => P1({ a: "a = ?", c: "c", h: "h", A: "A" }), frage: "Schwer: Stell nach a um. Du brauchst drei Umformungen.", ziel: "a", ok: "Erst alles weg, was außen steht. Danach fällt die Klammer weg, und c geht zuletzt.", z: {
    s: { l: "A", r: "(a + c) · h : 2", h: "a steckt in der Klammer. Räum zuerst weg, was außen steht: Zuletzt wird durch 2 geteilt.", w: [["− c", null, "c " + TW], ["· 2", "a", "Mal 2 macht aus der Hälfte wieder das Ganze."], [": h", "b", "h ist weg. Die Klammer wird aber noch halbiert."], [": 2", null, "Rechts steht schon „: 2“. Rückgängig geht es mit dem Gegenteil."]] },
    a: { l: "2A", r: "(a + c) · h", h: "Die Klammer ist noch mit h malgenommen.", w: [["− c", null, "c " + TW], [": h", "c", "Jetzt steht nichts mehr außen, die Klammer ist nicht mehr nötig."], ["− h", null, "h ist malgenommen. Minus hebt nur plus auf."]] },
    b: { l: "A : h", r: "(a + c) : 2", h: "Die Klammer wird noch durch 2 geteilt.", w: [["− c", null, "c steckt noch in der Klammer, und die wird halbiert. Erst muss die Hälfte weg."], ["· 2", "c", "Jetzt steht nichts mehr außen, die Klammer ist nicht mehr nötig."]] },
    c: { l: "2A : h", r: "a + c", h: "c ist zu a dazugezählt. Was macht das rückgängig?", w: [[": c", null, "c ist dazugezählt. Geteilt hebt nur mal auf."], ["− c", "e", "Plus c geht mit minus c weg."], ["− a", null, "Erlaubt, aber dann steht a links mit Minus davor. Wir lassen a rechts."]] },
    e: { l: "2A : h − c", r: "a", erg: "a = 2A : h − c" } } }),
  zahlT({ bild: () => P1({ a: "a = ?", c: "c = 6 cm", h: "h = 4 cm", A: "32 cm²" }), frage: "Ein Trapez hat A = 32 cm², h = 4 cm und c = 6 cm. Wie lang ist a?", einheit: "cm", wert: 10, dann: () => P1({ a: "a = 10 cm", c: "c = 6 cm", h: "h = 4 cm", A: "32 cm²" }), ok: "2 · 32 : 4 − 6 = 16 − 6 = 10. Probe: (10 + 6) · 4 : 2 = 32.", fehler: [[2, "Du hast die 2 vergessen. Nimm zuerst 2 · 32."], [16, "16 ist a + c, beide Seiten zusammen. Jetzt noch c abziehen."], [22, "Du hast c dazugezählt. Weg geht es mit minus."], [-2, "Du hast halbiert statt mal 2 zu nehmen."], [5, "Du hast am Ende noch halbiert. Die 2 ist schon verbraucht."]], sonst: "Setz in a = 2A : h − c ein.", hilfen: ["a = 2A : h − c. Setz ein: A = 32, h = 4 und c = 6.", "2 · 32 = 64, und 64 : 4 = 16.", "16 − 6 = 10."] })]);
const Q1 = p => zettel($("q1"), ["Kapital K = 800 €", "Zinsen Z = 24 € für ein Jahr", `Zinssatz p % = ${p}`]);
kette("a-q1", [
  umfT({ bild: () => Q1("?"), frage: "Stell nach p um.", ziel: "p", ok: "Das ist dieselbe Reihenfolge wie beim Dreieck.", z: {
    s: { l: "Z", r: "K · p : 100", h: "Rechts wird zuletzt durch 100 geteilt. Was macht das rückgängig?", w: [["− K", null, "K ist mit p malgenommen. Minus hebt nur plus auf."], [": 100", null, "Rechts steht schon „: 100“. Rückgängig geht es mit dem Gegenteil."], ["· 100", "a", "Mal 100 hebt geteilt durch 100 auf."], [": K", "b", "Das geht auch. p wird aber noch durch 100 geteilt."]] },
    a: { l: "100 · Z", r: "K · p", h: "p ist mit K malgenommen. Was macht das rückgängig?", w: [[": K", "e", "Mal K geht mit geteilt durch K weg."], ["− K", null, "K ist mit p malgenommen. Minus hebt nur plus auf."], [": 100", null, "Dann bist du wieder am Anfang."]] },
    b: { l: "Z : K", r: "p : 100", h: "p wird durch 100 geteilt. Was macht das rückgängig?", w: [["− 100", null, "p ist durch 100 geteilt. Minus hebt nur plus auf."], ["· 100", "e", "Mal 100 hebt geteilt durch 100 auf."]] },
    e: { l: "100 · Z : K", r: "p", erg: "p = 100 · Z : K" } } }),
  zahlT({ frage: "Für 800 € gab es in einem Jahr 24 € Zinsen. Wie viel Prozent sind das?", einheit: "%", wert: 3, dann: () => Q1("3 %"), ok: "100 · 24 : 800 = 2400 : 800 = 3. Probe: 800 · 3 : 100 = 24.", fehler: [[.03, "0,03 ist Z : K. Mal 100 fehlt noch.", .001], [33.3, "Du hast K durch Z geteilt. Es heißt 100 · Z : K.", .1], [192, "Du hast 800 · 24 : 100 gerechnet. So bekämst du Zinsen, aber p ist gesucht."], [3333, "Du hast K und Z vertauscht. Es heißt 100 · Z : K.", 1]], sonst: "Setz in p = 100 · Z : K ein.", hilfen: ["p = 100 · Z : K. Setz ein: Z = 24 und K = 800.", "100 · 24 = 2400.", "2400 : 800 = 3."] })]);

/* ---------- 9 Üben ---------- */
const zz = n => zahl(n), PI = Math.PI;
/* Jede Art gibt: f Formel, x gesucht, geg Text, wert, einheit, um umgestellte Formel, r Rechnung, fehler [[Wert, Text]], bild(Text für das Gesuchte), glatt */
const ARTEN = {
  dreieck: () => { const g = wuerfel([4, 6, 8, 10, 12]), h = wuerfel([3, 5, 7, 9].filter(h => h <= g * 1.25)), A = g * h / 2; return { f: "A = g · h : 2", x: "h", key: `${g} ${h}`, wert: h, einheit: "cm", um: "h = 2A : g", r: `2 · ${zz(A)} : ${g} = ${zz(2 * A)} : ${g} = ${h}`, text: `Ein Dreieck hat die Fläche A = ${zz(A)} cm² und die Grundseite g = ${g} cm.`,
    bild: t => dreieckbild($("s1"), { g, h, text: { g: `g = ${g} cm`, A: `${zz(A)} cm²`, h: t } }), vor: { frage: "Wie groß ist g · h?", einheit: "cm²", wert: 2 * A, ok: `Mal 2 macht das Dreieck zum ganzen Rechteck: 2 · ${zz(A)} = ${zz(2 * A)}.`, fehler: [[A / 2, "Du hast durch 2 geteilt. „: 2“ geht mit mal 2 weg."], [A, `${zz(A)} ist erst die Hälfte von g · h.`], [A * g, "Du hast mal g gerechnet. Gefragt ist g · h, dafür brauchst du nur mal 2."], [A / g, "Das ist h : 2. So geht es auch, aber gefragt ist hier g · h. Dafür nimmst du A mal 2."]], sonst: "A ist die Hälfte von g · h.", hilfen: ["A = g · h : 2. Zuerst geht „: 2“ weg, also mal 2.", `2 · ${zz(A)} = ${zz(2 * A)}.`] },
    fehler: [[A / g, "Du hast die 2 vergessen. h = 2A : g."], [A / 2 / g, "Du hast durch 2 geteilt statt mal 2 zu nehmen."], [2 * A - g, "Du hast abgezogen. h ist mit g malgenommen, also teilen."], [2 * A * g, "Du hast mal g gerechnet. h ist schon mit g malgenommen, also teilen."], [2 * A, "Das ist g · h. Jetzt noch durch g."]] }; },
  umfang: () => { const b = wuerfel([3, 4, 6, 7]), a = b + wuerfel([1, 3, 5]), U = 2 * (a + b); return { f: "U = 2a + 2b", x: "a", key: `${a} ${b}`, wert: a, einheit: "m", um: "a = (U − 2b) : 2", r: `(${U} − ${2 * b}) : 2 = ${2 * a} : 2 = ${a}`, text: `Ein Rechteck hat den Umfang U = ${U} m. Die Seite b ist ${b} m lang.`,
    bild: t => rechteckbild($("s1"), { a, b, zaun: true, text: { a: t, b: `b = ${b} m`, U: `U = ${U} m` } }), vor: { frage: "Wie groß ist 2a, also beide Seiten a zusammen?", einheit: "m", wert: 2 * a, ok: `${U} − ${2 * b} = ${2 * a}.`, fehler: [[U - b, "Du hast nur ein b abgezogen. Es sind zwei."], [U / 2, "Das ist a + b. Gefragt ist 2a."], [U + 2 * b, "Du hast 2b dazugezählt. Weg geht es mit minus."], [2 * b, "Das ist 2b. Wie viel bleibt für 2a?"]], sonst: "U = 2a + 2b. Zuerst geht 2b weg.", hilfen: [`2b = 2 · ${b} = ${2 * b}.`, `${U} − ${2 * b} = ${2 * a}.`] },
    fehler: [[2 * a, "Das sind beide Seiten a zusammen."], [U / 2 - 2 * b, "Du hast nur U durch 2 geteilt. 2b musst du auch teilen."], [(U - b) / 2, "Du hast nur ein b abgezogen. Es sind zwei."], [U - b, "Du hast nur ein b abgezogen, und a gibt es zweimal."], [U / 2, "Das ist a + b. b muss noch weg."], [2 * a - 2, "2a heißt 2 mal a. Das geht mit geteilt durch 2 weg."]] }; },
  zeit: () => { const v = wuerfel([12, 16, 20, 60, 80]), t = wuerfel([1.5, 2.5, 3, 3.5, 4]), s = v * t; return { f: "v = s : t", x: "t", key: `${v} ${t}`, wert: t, einheit: "h", um: "t = s : v", tip: "t steht unten. Hol es mit mal t nach oben.", r: `${zz(s)} : ${v} = ${zz(t)}`, text: `Die Strecke s ist ${zz(s)} km lang, die Geschwindigkeit v ist ${v} km/h. Gesucht ist die Zeit t in Stunden (h).`,
    bild: x => v > 20 ? zettel($("s1"), [`Strecke s = ${zz(s)} km`, `Geschwindigkeit v = ${v} km/h`, `Zeit ${x}`]) : radbild($("s1"), { s: `s = ${zz(s)} km`, v: `v = ${v} km/h`, t: x }), fehler: [[s * v, "Du hast mal gerechnet. Die Zeit wäre dann riesig."], [v / s, "Du hast andersherum geteilt. t = s : v."], [s - v, "Du hast abgezogen. Wie oft passt v in s?"], [t * 60, "Das sind Minuten. Gefragt sind Stunden."]] }; },
  volumen: () => { const [d, was] = wuerfel([[2.7, "Aluminium"], [7.9, "Eisen"], [19.3, "Gold"], [8.9, "Kupfer"]]), V = wuerfel([10, 20, 50, 100]), m = rund(d * V, 1); return { f: "ϱ = m : V", x: "V", key: `${d} ${V}`, wert: V, einheit: "cm³", um: "V = m : ϱ", tip: "V steht unten. Hol es mit mal V nach oben.", r: `${zz(m)} : ${zz(d)} = ${V}`, text: `Ein Stück ${was} hat die Masse m = ${zz(m)} g. ${was} hat die Dichte ϱ = ${zz(d)} g pro cm³.`,
    bild: x => dichtebild($("s1"), [`m = ${zz(m)} g`, `ϱ = ${zz(d)} g pro cm³`, x]), fehler: [[m * d, "Du hast mal gerechnet. V steht unten: erst mal V, dann durch ϱ."], [d / m, "Du hast andersherum geteilt. V = m : ϱ."], [m - d, "Du hast abgezogen. Es ist eine Geteilt-Formel."]] }; },
  kreis: () => { let A; do A = 10 + Math.floor(Math.random() * 190); while ([20, 28, 200].includes(A)); const r = Math.sqrt(A / PI); return { f: "A = π · r²", x: "r", key: `${A}`, wert: r, einheit: "cm", um: "r = √(A : π)", r: `√(${A} : π) ≈ √${zz(rund(A / PI, 1))} ≈ ${zz(rund(r, 1))}`, text: `Ein Kreis hat die Fläche A = ${A} cm².`, bild: t => kreisbild($("s1"), { text: { r: t, A: `A = ${A} cm²` } }),
    fehler: [[Math.sqrt(A) / PI, "Du hast die Wurzel zu früh gezogen. Erst durch π, dann die Wurzel."], [A / PI, "Das ist r². Jetzt fehlt noch die Wurzel."], [A / PI / 2, "Du hast halbiert. Gesucht ist die Wurzel."], [Math.sqrt(A), "Du hast π vergessen."], [Math.sqrt(A * PI), "Du hast mal π gerechnet. π muss mit geteilt weg."]] }; },
  zylh: () => { const r = wuerfel([3, 4, 5, 6]), V = wuerfel([300, 400, 500, 600, 700, 800]), h = V / PI / r / r; return { f: "V = π · r² · h", x: "h", key: `${r} ${V}`, gut: h > r && h < 3.2 * r, wert: h, einheit: "cm", um: "h = V : (π · r²)", tip: "Teile alles weg, was neben h steht. Die Reihenfolge ist egal.", r: `${V} : (π · ${r * r}) ≈ ${zz(rund(h, 1))}`, text: `Ein Zylinder hat das Volumen V = ${V} cm³ und den Radius r = ${r} cm.`, bild: t => rundbild($("s1"), { r, h, text: { r: `r = ${r} cm`, V: `${V} cm³`, h: t } }),
    fehler: [[V / PI * r * r, "Dir fehlt die Klammer beim Tippen: V : (π · r²)."], [V / PI / r, "Du hast r nicht hoch 2 genommen."], [V / r / r, "Du hast π vergessen."], [V / PI / 2 / r, "r² heißt r · r, nicht 2 · r."], [Math.sqrt(h), "Eine Wurzel brauchst du hier nicht. h hat kein ²."]] }; },
  zylr: () => { const h = wuerfel([5, 7, 9, 10, 12]), V = wuerfel([200, 300, 400, 500, 700]), r = Math.sqrt(V / PI / h); return { f: "V = π · r² · h", x: "r", key: `${h} ${V}`, gut: h > r && h < 3.2 * r, wert: r, einheit: "cm", um: "r = √(V : (π · h))", tip: "Teile alles weg, was neben r² steht. Die Wurzel kommt zuletzt.", r: `√(${V} : (π · ${h})) ≈ √${zz(rund(r * r, 1))} ≈ ${zz(rund(r, 1))}`, text: `Ein Zylinder hat das Volumen V = ${V} cm³ und die Höhe h = ${h} cm.`, bild: t => rundbild($("s1"), { r, h, text: { r: t, V: `${V} cm³`, h: `h = ${h} cm` } }),
    fehler: [[r * r, "Das ist r². Jetzt fehlt noch die Wurzel."], [r * r / 2, "Du hast halbiert. Gesucht ist die Wurzel."], [Math.sqrt(V) / PI / h, "Du hast die Wurzel zu früh gezogen. Sie kommt zuletzt."], [Math.sqrt(V / PI * h), "Dir fehlt die Klammer beim Tippen: V : (π · h)."], [Math.sqrt(V / h), "Du hast π vergessen."], [V / PI * h, "Dir fehlt die Klammer beim Tippen: V : (π · h). Und die Wurzel fehlt noch."]] }; },
  traph: () => { const [a, c] = wuerfel([[9, 5], [8, 4], [10, 6], [7, 5], [11, 7]]), h = wuerfel([3, 4, 5, 6]), A = (a + c) * h / 2; return { f: "A = (a + c) · h : 2", x: "h", key: `${a} ${c} ${h}`, wert: h, einheit: "cm", um: "h = 2A : (a + c)", r: `2 · ${zz(A)} : ${a + c} = ${h}`, text: `Ein Trapez hat die Fläche A = ${zz(A)} cm². Die parallelen Seiten sind a = ${a} cm und c = ${c} cm.`, bild: t => trapezbild($("s1"), { a, c, h, text: { a: `a = ${a} cm`, c: `c = ${c} cm`, h: t, A: `${zz(A)} cm²` } }),
    fehler: [[A / (a + c), "Du hast die 2 vergessen. h = 2A : (a + c)."], [A / 2 / (a + c), "Du hast durch 2 geteilt statt mal 2 zu nehmen."], [2 * A / a + c, "Dir fehlt die Klammer beim Tippen: 2A : (a + c)."], [2 * A / a, "Du hast nur durch a geteilt. Teile durch die ganze Klammer."], [2 * A - a - c, "Du hast die Klammer abgezogen. Sie ist malgenommen, also teilen."]] }; },
  trapa: () => { const c = wuerfel([3, 4, 5]), h = wuerfel([4, 6]), a = c + wuerfel([2, 4, 5]), A = (a + c) * h / 2; return { f: "A = (a + c) · h : 2", x: "a", key: `${a} ${c} ${h}`, wert: a, einheit: "cm", um: "a = 2A : h − c", r: `2 · ${zz(A)} : ${h} − ${c} = ${a + c} − ${c} = ${a}`, text: `Ein Trapez hat die Fläche A = ${zz(A)} cm² und die Höhe h = ${h} cm. Die parallele Seite c ist ${c} cm lang.`, bild: t => trapezbild($("s1"), { a, c, h, text: { a: t, c: `c = ${c} cm`, h: `h = ${h} cm`, A: `${zz(A)} cm²` } }),
    fehler: [[a + c, "Das ist a + c. Jetzt noch c abziehen."], [A / h - c, "Du hast die 2 vergessen. a = 2A : h − c."], [a + 2 * c, "Du hast c dazugezählt. Weg geht es mit minus."], [2 * A - c, "Du hast vergessen, durch h zu teilen."], [a / 2, "Du hast am Ende noch halbiert. Die 2 ist schon verbraucht."]] }; },
  zins: () => { const K = wuerfel([400, 500, 600, 1200, 2000]), p = wuerfel([1.5, 2, 2.5, 4]), Z = K * p / 100; return { f: "Z = K · p : 100", x: "p", key: `${K} ${p}`, wert: p, einheit: "%", um: "p = 100 · Z : K", r: `100 · ${zz(Z)} : ${K} = ${zz(p)}`, text: `Für das Kapital K = ${K} € gibt es in einem Jahr Z = ${zz(Z)} € Zinsen. Gesucht ist der Zinssatz p %.`, bild: t => zettel($("s1"), [`Kapital K = ${K} €`, `Zinsen Z = ${zz(Z)} € im Jahr`, `Zinssatz ${t}`]), ganzfrage: "Wie viel Prozent sind es?",
    fehler: [[p / 100, "Das ist Z : K. Mal 100 fehlt noch."], [K / Z, "Du hast K durch Z geteilt. Es heißt 100 · Z : K."], [K * Z / 100, "Du hast p und Z verwechselt. p = 100 · Z : K."], [100 * K / Z, "Du hast K und Z vertauscht. Es heißt 100 · Z : K."]] }; },
  kegel: () => { const r = wuerfel([3, 4, 5]), V = wuerfel([100, 150, 200, 250, 300]), h = 3 * V / PI / r / r; return { f: "V = π · r² · h : 3", x: "h", key: `${r} ${V}`, gut: h > r && h < 3 * r, wert: h, einheit: "cm", um: "h = 3V : (π · r²)", r: `3 · ${V} : (π · ${r * r}) ≈ ${zz(rund(h, 1))}`, text: `Ein Kegel hat das Volumen V = ${V} cm³ und den Radius r = ${r} cm.`, bild: t => rundbild($("s1"), { r, h, spitz: true, text: { r: `r = ${r} cm`, V: `${V} cm³`, h: t } }),
    fehler: [[h / 3, "Du hast die 3 vergessen. „: 3“ geht mit mal 3 weg."], [h / 9, "Du hast durch 3 geteilt statt mal 3 zu nehmen."], [3 * V / PI * r * r, "Dir fehlt die Klammer beim Tippen: 3V : (π · r²)."], [3 * V / PI / r, "Du hast r nicht hoch 2 genommen."], [3 * V / r / r, "Du hast π vergessen."]] }; }
};
/* Dazwischen: Welche umgestellte Formel stimmt? [Formel, gesucht, was die Buchstaben heißen, richtig mit Weg, falsch, falsch] */
const FORMELN = [
  ["U = 4 · a", "a", "Umfang vom Quadrat", ["a = U : 4", "Mal 4 geht mit geteilt durch 4 weg."], ["a = U − 4", "4 ist malgenommen, nicht dazugezählt. Weg geht es mit geteilt."], ["a = U · 4", "a ist schon mit 4 malgenommen. Rückgängig geht es mit dem Gegenteil."]],
  ["U = 2 · π · r", "r", "Umfang vom Kreis", ["r = U : (2 · π)", "2 und π werden beide weggeteilt."], ["r = U : 2 · π", "So wird nur durch 2 geteilt und mit π malgenommen. Beide gehören in eine Klammer."], ["r = √(U : π)", "r hat hier kein ². Eine Wurzel brauchst du nicht."]],
  ["V = a · b · c", "c", "Volumen vom Quader", ["c = V : (a · b)", "a und b werden beide weggeteilt."], ["c = V : a · b", "So wird nur durch a geteilt und mit b malgenommen. Beide gehören in eine Klammer."], ["c = V − a · b", "a und b sind malgenommen. Minus hebt nur plus auf."]],
  ["A = a²", "a", "Fläche vom Quadrat", ["a = √(A)", "Die Wurzel macht hoch 2 rückgängig."], ["a = A : 2", "a² heißt a · a, nicht 2 · a."], ["a = A²", "a hat schon hoch 2. Rückgängig geht es mit dem Gegenteil."]],
  ["y = m · x + t", "x", "Gerade", ["x = (y − t) : m", "Erst minus t, dann alles durch m."], ["x = y : m − t", "Hier wurde t nicht durch m geteilt. Einfacher ist es, zuerst minus t zu rechnen."], ["x = (y + t) : m", "t ist dazugezählt. Weg geht es mit minus t."]],
  ["a² + b² = c²", "a", "Satz des Pythagoras", ["a = √(c² − b²)", "Erst minus b², dann die Wurzel aus allem."], ["a = c − b", "Aus einer Differenz darfst du die Wurzel nicht einzeln ziehen: √(25 − 9) = 4, aber 5 − 3 = 2."], ["a = √(c² + b²)", "b² ist dazugezählt. Weg geht es mit minus b²."]],
  ["M = π · r · s", "s", "Mantel vom Kegel", ["s = M : (π · r)", "π und r werden beide weggeteilt."], ["s = M : π · r", "So wird nur durch π geteilt und mit r malgenommen. Beide gehören in eine Klammer."], ["s = √(M : π)", "s hat hier kein ². Eine Wurzel brauchst du nicht."]]
];
const PLAN = ["dreieck", "umfang", "zeit"]; let richtig = 0, nr = 0, letzte = "", stapel = [], fstapel = [], soll = 0;
const mischen = l => l.map(a => [Math.random(), a]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
function gezaehlt(voll) {
  if (voll) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
  richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
}
function ueben() {
  $("ueb-neu").classList.remove("haupt"); const ziel = $("a-ueben"); ziel.replaceChildren(); nr++;
  if (nr > 3 && nr % 3 === 1) { // Formel wählen
    if (!fstapel.length) fstapel = mischen(FORMELN); const [f, x, was, ...a] = fstapel.pop(); $("ueb-formel").innerHTML = F(f, x); $("ueb-gegeben").textContent = `${was}. Gesucht ist ${x}.`; zettel($("s1"), [was, F(f).replace(/<[^>]*>/g, ""), `${x} = ?`]); $("s1").setAttribute("aria-label", `Ein Zettel: ${was}, ${f}. Gesucht ist ${x}.`);
    let falsch = 0; wahlT({ frage: `Welche Formel ist richtig nach ${x} umgestellt?`, antworten: mischen(a.map((z, i) => [F(z[0], x), !i, z[1]])) })(ziel, { kopf: "", letzter: false, fertig() { ziel.firstChild.classList.add("geloest"); gezaehlt(false); } });
    return;
  }
  if (!stapel.length) stapel = mischen(Object.keys(ARTEN)).filter(a => a !== letzte.split(" ")[0]);
  const art = PLAN[nr - 1] || stapel.pop(); let A, key; do { A = ARTEN[art](); key = art + " " + A.key; } while (key === letzte || A.gut === false); letzte = key;
  const glatt = Math.abs(A.wert - rund(A.wert, 1)) < 1e-9, l = rund(A.wert, 1), E = A.einheit, name = art === "zins" ? "p % = " : A.x + " = ";
  A.bild(name + "?"); $("ueb-formel").innerHTML = F(A.f, A.x); $("ueb-gegeben").textContent = N(A.text); $("s1").setAttribute("aria-label", N(A.text) + " " + A.x + " ist gesucht.");
  const roh = A.fehler, fehler = roh.filter(([w], j) => Math.abs(w - A.wert) > Math.max(.15, A.wert * .01) && !roh.slice(0, j).some(([v]) => Math.abs(v - w) < .11)).map(([w, t]) => [w, t, Math.max(.055, w * .002)]).map(f => Math.abs(f[0]) < .2 ? [f[0], f[1], .006] : f);
  const tip = A.tip || "Was zuletzt dazukam, geht zuerst weg.", hilfen = [`Stell zuerst nach ${A.x} um. ${tip}`, `Umgestellt: ${F(A.um, A.x)}.`, A.r + "."];
  const lang = kopf => { soll = l; zahlT({ frage: kopf + (A.ganzfrage || `Wie groß ist ${A.x}?`) + (glatt ? "" : " Runde auf eine Stelle nach dem Komma."), einheit: E, wert: A.wert, auch: l, tol: glatt ? .011 : .06, fehler, sonst: n => Math.abs(n - A.wert) < .3 && !glatt ? "Fast. Schau noch einmal auf das Runden." : `Stell zuerst nach ${A.x} um. ${tip}`, ok: `${F(A.um, A.x)}. Mit den Zahlen: ${A.r}.`, hilfen: kopf ? hilfen.slice(1) : hilfen, dann: () => A.bild((glatt ? name : name.replace("=", "≈")) + zz(l) + " " + E) })(ziel, { kopf: "", letzter: false, weiter() { gezaehlt(ziel.querySelector(".hilfe").dataset.voll === "1"); } });
    const h = ziel.querySelector(".hilfe"), alt = h.onclick, hz = kopf ? 2 : 3; let n = 0; const zaehl = () => { if (++n >= hz) h.dataset.voll = "1"; }; h.onclick = () => { alt(); zaehl(); }; let v = 0; ziel.firstChild.querySelector("form").addEventListener("submit", () => { if (!ziel.querySelector(".geloest") && ++v >= 2) zaehl(); }); };
  if (nr > 2 || !A.vor) return lang("");
  soll = A.vor.wert; zahlT({ ...A.vor, frage: `<span class="schritt">Teil 1 von 2</span>Zwischenschritt: ${A.vor.frage}`, tol: .011, fehler: A.vor.fehler.filter(([w]) => Math.abs(w - A.vor.wert) > .1) })(ziel, { kopf: "", letzter: false, weiter() {
    $("ueb-gegeben").innerHTML = N(A.text) + ` <strong>${A.x === "h" ? "g · h" : "2a"} = ${zz(A.vor.wert)}</strong>`; lang('<span class="schritt">Teil 2 von 2</span>'); inSicht(ziel); ziel.querySelector("input").focus({ preventScroll: true }); } });
  ziel.firstChild.addEventListener("submit", e => { // gleich das Endergebnis getippt
    const i = ziel.querySelector("input"), n = lies(i.value); if (!nahe(n, A.wert, .011) || nahe(n, A.vor.wert, .011)) return; e.preventDefault(); e.stopPropagation(); i.value = zahl(A.vor.wert); i.form.requestSubmit(); const j = ziel.querySelector("input"); j.value = zahl(n); j.form.requestSubmit();
  }, true);
}
$("ueb-neu").onclick = () => { ueben(); $("s1").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 10 Erwisch ihn ---------- */
hof($("e1"), { r: 1.7, voll: REST, prof: ["stolz", 540, 330], text: "1,7\u00a0m" });
erwisch([["Der Eimer reicht für 28\u00a0m². Also ist A = 28.", "Diese Zeile stimmt. 28\u00a0m² ist die Fläche vom Kreis."], ["Für den Kreis gilt A = π · r². Also 28 = π · r².", "Diese Zeile stimmt. Das ist die richtige Formel mit A = 28."], ["Ich ziehe die Wurzel. Dann gilt √28 = π · r.", null], ["√28 ≈ 5,3, und 5,3 : π ≈ 1,7. Also 1,7\u00a0m Schnur.", "1,7\u00a0m ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Ich teile zuerst durch π: 28 : π = r². Erst dann ziehe ich die Wurzel.", 4: "" }, tipp: "Was kam in der Formel zuletzt dazu und muss zuerst weg?", ok: "Er hat die Wurzel zu früh gezogen. Aus r² ist r geworden, aber π steht noch ganz da. Zuerst muss π weg, dann kommt die Wurzel." });
const E2 = () => hof($("e2"), { r: 1.7, voll: REST, text: "1,7\u00a0m", soll: 3 });
kette("a-e2", [
  zahlT({ bild: E2, frage: "Zwischenschritt: Wie groß ist r²? Runde auf eine Stelle nach dem Komma.", einheit: "m²", wert: 8.91, tol: .06, ok: "28 : π ≈ 8,9.", fehler: [[5.29, "Das ist √28. So hat der Professor angefangen. Zuerst muss π weg.", .05], [87.96, "Du hast mal π gerechnet. Weg geht es mit geteilt durch π.", .2], [1.7, "Das hat auch der Professor. Er hat die Wurzel zu früh gezogen.", .05], [14, "Du hast durch 2 geteilt. Teile durch π."], [24.86, "Du hast π abgezogen. Zwischen π und r² steht mal.", .1]], sonst: "28 = π · r². Was muss zuerst weg?", hilfen: ["28 = π · r². Teile beide Seiten durch π.", "28 : 3,14 ≈ 8,9."], ende: { wert: 2.985, tol: .05, einheit: "m" } }),
  zahlT({ frage: "Wie lang muss die Schnur sein? Runde auf eine Stelle nach dem Komma.", einheit: "m", wert: 2.985, tol: .05, auch: 3, ok: "√8,9 ≈ 3,0. Mit 3 m Schnur wird der Eimer leer.", dann: () => bewegung($("e2"), 4200, t => { const u = weich(t, 600, 3000), r = 1.7 + 1.3 * u; hof($("e2"), { r, voll: u === 1 ? 0 : Math.max(1 - PI * r * r / 28, 0), text: u === 1 ? "r ≈ 3\u00a0m" : "", prof: [t > 600 && t < 3600 ? ["steht", { schritt: -t / 95 }] : t < 700 ? "steht" : "stolz", HOF.x + r * HOF.m + 14, HOF.y + 3] }); }, 6),
    fehler: [[4.45, "Du hast halbiert. Gesucht ist die Wurzel: Welche Zahl mal sich selbst ist ungefähr 8,9?", .06], [8.91, "Das ist r². Jetzt fehlt noch die Wurzel.", .06], [1.7, "Das ist das Ergebnis vom Professor. Damit bleibt Farbe übrig.", .05], [79.4, "Du hast hoch 2 gerechnet. Du brauchst die Wurzel.", .5]], sonst: "Welche Zahl mal sich selbst ist ungefähr 8,9?", hilfen: ["r² ≈ 8,9. Die Wurzel macht hoch 2 rückgängig.", "√8,9 ≈ 3,0."] })]);
zirkus.ende($("szene-ende").appendChild(el("svg", { class: "hell", role: "img", "aria-label": "Der Elefant steht zufrieden und ganz auf dem roten Kreis. Die Schnur ist rund 3 Meter lang, der Eimer ist leer. Professor Daumen steht stolz daneben." })));
$("blase-ende").textContent = "„Er passt darauf. Und er darf dabei atmen.“"; $("blase-ende").hidden = false;
/* Der Professor schaut als Gast herein */
nachAntwort("a-u2", { gesicht: "verlegen", satz: "„Ich hätte nur das U geteilt.“" });
nachHilfe("a-z2", { seite: "links" });
nachAntwort("a-e2", { gesicht: "stolz", satz: "„Dann war mein Kreis nur ein Drittel so groß.“" });
starten();

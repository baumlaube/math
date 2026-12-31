/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const br = (o, u) => bruch(o, u);
const pz = (p, st = 1) => zahl(p * 100, st) + "%";
const malen = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const gross = (p, t, kl = "", anker) => { const e = schrift(p, t, kl, anker); e.classList.add("gr"); return e; };
const ggt = (x, y) => y ? ggt(y, x % y) : x;
const alles = (o, u) => { const g = ggt(o, u), p = o / u * 100, genau = Math.abs(p - rund(p, 1)) < 1e-9; return `${br(o, u)}${g > 1 ? ` = ${br(o / g, u / g)}` : ""} ${genau ? "=" : "≈"} ${zahl(p, genau ? 1 : 0)}%`; };
const AUGEN = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
function wuerfelBild(add, x, y, s, n, { mark = false, farbe = "var(--klein)" } = {}) {
  add(el("rect", { x: x - s / 2, y: y - s / 2, width: s, height: s, rx: s * .18, fill: "var(--papier)", stroke: mark ? farbe : "var(--text)", "stroke-width": mark ? 9 : 4, ...(n === "?" ? { "stroke-dasharray": "12 9" } : {}) }));
  if (n === "?") { const t = gross([x, y + 17], "?", "t-z"); add(t); return; }
  (AUGEN[n] || []).forEach(([a, b]) => add(el("circle", { cx: x + a * s * .26, cy: y + b * s * .26, r: s * .09, fill: mark ? farbe : "var(--text)" })));
}
function rad(add, x, y, r, felder, { stuecke = 0, dreh = 0 } = {}) {
  const p = (u, k = 1) => { const w = (u + dreh) * 2 * Math.PI; return [x + Math.sin(w) * r * k, y - Math.cos(w) * r * k]; }; let u = 0;
  felder.forEach((f, i) => {
    const a = p(u), b = p(u + f.teil);
    if (f.teil < 1) add(el("path", { d: `M${x} ${y}L${a}A${r} ${r} 0 ${f.teil > .5 ? 1 : 0} 1 ${b}Z`, fill: f.art === "g" ? "var(--klein)" : "var(--leise)", "fill-opacity": f.art === "g" ? .55 : i % 2 ? .12 : .24, stroke: "var(--text)", "stroke-width": 4, "stroke-linejoin": "round" }));
    u += f.teil;
  });
  for (let i = 0; i < stuecke; i++) add(linie([x, y], p(i / stuecke), { stroke: "var(--gross)", "stroke-width": 3, "stroke-dasharray": "9 8" }));
  u = 0; felder.forEach(f => { if (f.text) { const m = p(u + f.teil / 2, .62); add(schrift([m[0], m[1] + 10], f.text, f.art === "g" ? "t-klein" : "")); } u += f.teil; });
  add(el("circle", { cx: x, cy: y, r: 9, fill: "var(--text)" }));
  add(el("path", { d: `M${x - 17} ${y - r - 26}H${x + 17}L${x} ${y - r + 12}Z`, fill: "var(--z)", stroke: "var(--papier)", "stroke-width": 3 }));
}
const FARBE = { R: "#c9361f", B: "#1f62b8", G: "#25804a" }, WORT = { R: "red", B: "blue", G: "green" };
const inWeiss = (p, t, g) => { const e = schrift([p[0], p[1] + g * .06], t); e.classList.add("hellschrift"); e.style.fontSize = g + "px"; return e; };
function kugel(add, x, y, r, f) { add(el("circle", { cx: x, cy: y, r, fill: FARBE[f], stroke: "var(--text)", "stroke-width": Math.max(2, r * .1) })); add(inWeiss([x, y], f, r * 1.15)); }
function bruchBild(add, [x, y], o, u, { kl = ["", ""], deckt = true, o1 = 1 } = {}) {
  const g = add(el("g", { opacity: o1 })), b = Math.max(String(o).length, String(u ?? "").length) * 19 + 14;
  const hh = o === "?" ? 27 : 40; if (deckt) g.append(el("rect", { x: x - b / 2, y: y - hh, width: b, height: 2 * hh, rx: 8, fill: "var(--papier)" }));
  if (o === "?") { g.append(gross([x, y], "?", "t-z")); return g; }
  g.append(schrift([x, y - 20], o, kl[0]), linie([x - b / 2 + 5, y], [x + b / 2 - 5, y], { stroke: "var(--text)", "stroke-width": 3.5 }), schrift([x, y + 22], u, kl[1])); return g;
}
function beutel(add, x, y, w, h, kugeln, ohne = -1) {
  add(el("path", { d: `M${x - w * .2} ${y - h * .5}Q${x - w * .62} ${y - h * .1} ${x - w * .44} ${y + h * .44}Q${x} ${y + h * .56} ${x + w * .44} ${y + h * .44}Q${x + w * .62} ${y - h * .1} ${x + w * .2} ${y - h * .5}Z`, fill: "#efe2c6", stroke: "#7a5a2e", "stroke-width": 5, "stroke-linejoin": "round" }));
  const n = kugeln.length, r = n > 6 ? w * .095 : n > 3 ? w * .115 : w * .14, je = n > 6 ? 4 : n > 3 ? 3 : 2, orte = [];
  kugeln.forEach((f, i) => { const z = Math.floor(i / je), inZ = Math.min(je, n - z * je), p = [x + (i % je - (inZ - 1) / 2) * r * 2.12, y + h * .47 - r - z * r * 2.06]; orte.push([...p, r]); if (i !== ohne) kugel(add, ...p, r, f); });
  return orte;
}
const misch2 = (r, b) => { const n = r + b, a = []; for (let i = 0; i < n; i++) a.push(Math.floor((i + 1) * r / n) > Math.floor(i * r / n) ? "R" : "B"); return a; };
function beutelBild(svg, kugeln, zeilen, prof = false) {
  const add = malen(svg, 270), ab = Math.min(56, 208 / Math.max(1, zeilen.length - 1)); beutel(add, prof ? 125 : 160, 138, prof ? 210 : 240, 225, kugeln);
  if (prof) { const p = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", class: "prof-da", transform: "translate(650,250) scale(1.05)" })); p.innerHTML = profBild("steht"); }
  zeilen.forEach(([t, k], i) => add(schrift([prof ? 262 : 325, 135 + (i - (zeilen.length - 1) / 2) * ab], t, k, "start")));
}
const ENDE = [90, 270, 450, 630], KNOTEN = [180, 540], BAUMTIEFE = 372;
function baum(add, { f = ["R", "B"], eins = [], zwei = [], hell = [], enden = [], o1 = 1 }) {
  const weg = (a, b, an) => add(linie(a, b, { stroke: an ? "var(--klein)" : "var(--leise)", "stroke-width": an ? 10 : 4 }));
  const br1 = (p, b, an) => { if (b) bruchBild(add, p, ...(b === "?" ? ["?", ""] : b), { kl: an ? ["t-klein", "t-klein"] : ["", ""], o1 }); };
  const k1 = i => hell.some(h => h >> 1 === i);
  for (const an of [false, true]) { [0, 1].forEach(i => k1(i) === an && weg([360, 30], [KNOTEN[i], 190], an)); ENDE.forEach((x, i) => hell.includes(i) === an && weg([KNOTEN[i >> 1], 190], [x, BAUMTIEFE], an)); }
  add(el("circle", { cx: 360, cy: 30, r: 10, fill: "var(--text)" }));
  [0, 1].forEach(i => br1([[262, 458][i], 112], eins[i], k1(i))); ENDE.forEach((x, i) => br1([(x + KNOTEN[i >> 1]) / 2 + (i % 2 ? 6 : -6), 288], zwei[i], hell.includes(i)));
  [0, 1].forEach(i => kugel(add, KNOTEN[i], 190, 31, f[i])); ENDE.forEach((x, i) => kugel(add, x, BAUMTIEFE, 31, f[i % 2]));
  add(schrift([12, 70], "draw 1", "", "start")); add(schrift([12, 222], "draw 2", "", "start"));
  enden.forEach((b, i) => br1([ENDE[i], 456], b, hell.includes(i)));
}
const baumBild = (svg, o) => baum(malen(svg, o.enden?.length ? 510 : 412), o);
function baumZahlen(a, b, zurueck) { const n = a + b, m = zurueck ? n : n - 1, w = zurueck ? 0 : 1; return { eins: [[a, n], [b, n]], zwei: [[a - w, m], [b, m], [a, m], [b - w, m]] }; }
function summeBild(svg, o, i, j, summe, t) {
  const add = malen(svg, 610); baum(add, o); const y = 562, wo = [[215, y], [355, y]], or = { kl: ["t-klein", "t-klein"] };
  [i, j].forEach((e, n) => { const u = weich(t, 500 + n * 900, 900); if (t > 500 + n * 900) bruchBild(add, misch([ENDE[e], 456], wo[n], u), ...o.enden[e], or); });
  if (t > 2300) { add(schrift([285, y], "+")); add(schrift([425, y], "=")); bruchBild(add, [500, y], ...summe, { ...or, o1: weich(t, 2300, 600) }); }
}
function zettel(add, x, y, w, h, [a, b], hell = false) {
  add(el("rect", { x, y, width: w, height: h, rx: 6, fill: "#fff6d6", stroke: hell ? "var(--klein)" : "#8a6a3e", "stroke-width": hell ? 9 : 3 }));
  const r = h * .32; kugel(add, x + w * .28, y + h / 2, r, a); kugel(add, x + w * .72, y + h / 2, r, b);
  add(el("path", { d: `M${x + w * .46} ${y + h / 2 - 9}l10 9l-10 9`, fill: "none", stroke: "#5b4522", "stroke-width": 4 }));
}
const VIER = [["R", "R"], ["R", "B"], ["B", "R"], ["B", "B"]];
function zettelBild(svg, t) {
  const add = malen(svg, 290); beutel(add, 140, 150, 220, 230, ["R", "B"]);
  if (t === null) { zettel(add, 330, 60, 180, 84, ["R", "B"]); add(schrift([535, 102], "Example", "", "start")); add(gross([420, 215], "?", "t-z")); add(schrift([450, 215], "slips", "t-z", "start")); return; }
  VIER.forEach((v, i) => { const u = weich(t, 300 + i * 650, 600); if (t > 300 + i * 650) zettel(add, ...misch([80, 100], [290 + (i % 2) * 210, 45 + (i >> 1) * 115], u), 180, 84, v); });
}
function vierZettel(svg, hell = -1) { const add = malen(svg, 250); VIER.forEach((v, i) => zettel(add, 130 + (i % 2) * 250, 20 + (i >> 1) * 112, 210, 96, v, i === hell)); }
const DREI = ["R", "R", "B"];
function tabelle(svg, t = null) {
  const add = malen(svg, 420), X = i => 150 + i * 180, Y = i => 122 + i * 96; let nr = 0;
  add(schrift([420, 26], "draw 2")); add(schrift([12, 82], "draw 1", "", "start"));
  DREI.forEach((f, i) => { kugel(add, X(i) + 90, 82, 26, f); kugel(add, 105, Y(i) + 48, 26, f); });
  DREI.forEach((a, z) => DREI.forEach((b, s) => {
    const passt = a === "R" && b === "R", an = passt && t !== null && t > 300 + nr * 500; if (passt) nr++;
    add(el("rect", { x: X(s), y: Y(z), width: 180, height: 96, fill: an ? "var(--klein)" : "var(--papier)", "fill-opacity": an ? .4 : 1, stroke: "var(--text)", "stroke-width": 3 }));
    kugel(add, X(s) + 58, Y(z) + 48, 24, a); kugel(add, X(s) + 122, Y(z) + 48, 24, b);
  }));
}
const ZEHN = [..."RRRRRRBBBB"], RIESIG = 5200;
function riesentabelle(svg, t) {
  const add = malen(svg, 420), B = 66, H = 37, X = i => 54 + i * B, Y = i => 46 + i * H, da = Math.ceil(100 * Math.min(Math.max((t - 300) / (RIESIG - 700), 0), 1) ** 1.8);
  ZEHN.forEach((f, i) => { kugel(add, X(i) + B / 2, 22, 17, f); kugel(add, 26, Y(i) + H / 2, 16, f); });
  ZEHN.forEach((a, z) => ZEHN.forEach((b, s) => { if (z * 10 + s >= da) return; add(el("rect", { x: X(s), y: Y(z), width: B, height: H, fill: "var(--papier)", stroke: "var(--text)", "stroke-width": 2 })); kugel(add, X(s) + 18, Y(z) + H / 2, 13.5, a); kugel(add, X(s) + 48, Y(z) + H / 2, 13.5, b); }));
}
const WACHSEN = [7600, 3800, 3400];
function wachsen(svg, schritt, t) {
  if (schritt === 2 && t >= WACHSEN[2]) return baumBild(svg, { eins: [[2, 3], [1, 3]], zwei: [null, "?"] });
  if (!schritt && t < 2500) return tabelle(svg);
  const alt = schritt > 0, add = malen(svg, 420), z = alt ? 1 : weich(t, 2500, 2000), a = alt ? 1 : weich(t, 4600, 900), b = alt ? 1 : weich(t, 5600, 900), drittel = alt ? 1 : weich(t, 6700, 700);
  const v = schritt === 1 ? weich(t, 300, 3000) : schritt / 2, w2 = schritt === 2 ? weich(t, 300, 2600) : 0, duenn = { stroke: "var(--leise)", "stroke-width": 4 };
  const X = i => 150 + i * 180, Y = i => 122 + i * 96, zu = (von, nach) => misch(von, nach, z), vv = schritt === 2 ? 1 : v;
  const K = [120, 360, 600].map((x, i) => x + ([180, 180, 540][i] - x) * vv);
  const E = K.map((k, i) => [0, 1, 2].map(j => { const x = k + (j - 1) * 76; return x + (ENDE[(i === 2 ? 2 : 0) + (j === 2 ? 1 : 0)] - x) * w2; }));
  if (z < 1) for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) add(el("rect", { x: X(j), y: Y(i), width: 180, height: 96, fill: "none", stroke: "var(--text)", "stroke-width": 3, opacity: 1 - z })); const k = add(el("g", { opacity: 1 - z })); kugel(e => (k.append(e), e), X(i) + 90, 82, 26, DREI[i]); for (let j = 0; j < 3; j++) kugel(e => (k.append(e), e), ...misch([X(j) + 58, Y(i) + 48], [K[i], 190], z), 24, DREI[i]); }
  K.forEach((x, i) => { if (a) add(linie([360, 30], misch([360, 30], [x, 190], a), duenn)); if (b) E[i].forEach(e => add(linie([x, 190], misch([x, 190], [e, BAUMTIEFE], b), duenn))); });
  if (a) add(el("circle", { cx: 360, cy: 30, r: 10, fill: "var(--text)" }));
  E.forEach((w, i) => w.forEach((e, j) => kugel(add, ...zu([X(j) + 122, Y(i) + 48], [e, BAUMTIEFE]), 24 + 4 * z + 3 * w2, DREI[j]))); K.forEach((x, i) => kugel(add, ...zu([105, Y(i) + 48], [x, 190]), 26 + 5 * z, DREI[i]));
  add(schrift(zu([12, 82], [12, 70]), "draw 1", "", "start")); if (z < 1) add(schrift([420, 26], "draw 2")).setAttribute("opacity", 1 - z); if (b) add(schrift(vv < .5 ? [190, 240] : [12, 222], "draw 2", "", "start")).setAttribute("opacity", b * Math.min(1, Math.abs(vv - .5) * 2.6 - .3 > 0 ? Math.abs(vv - .5) * 2.6 - .3 : 0));
  if (drittel) { const alt3 = drittel * Math.min(1, (1 - vv) * 6), P = [[240, 112], [360, 112], [480, 112]], Q = [[262, 112], [262, 112], [458, 112]];
    [0, 1].forEach(i => alt3 && bruchBild(add, misch(P[i], Q[i], vv), 1, 3, { o1: alt3 })); bruchBild(add, misch(P[2], Q[2], vv), 1, 3, { o1: drittel }); if (alt3 < 1 && vv) bruchBild(add, Q[0], 2, 3, { o1: 1 - alt3 }); }
}
function runden(svg, zahlen, t = null) {
  const add = malen(svg, 390), voll = 660, x = 30, teile = [1, 2 / 3, 4 / 9], y = [58, 186, 314], namen = ["90 rounds", `1st red: ${zahlen[0]} rounds`, `both red: ${zahlen[1]} rounds`];
  teile.forEach((p, i) => {
    if (i && !zahlen[i - 1]) return; const ab = 400 + (i - 1) * 1500, u = i && t !== null ? weich(t, ab, 1000) : 1; if (i && t !== null && t < ab) return;
    const yy = i ? y[i - 1] + (y[i] - y[i - 1]) * u : y[0], offen = i && zahlen[i - 1] === "?";
    if (u === 1) add(schrift([x, y[i] - 26], namen[i], i === 0 ? "t-gross" : offen ? "t-z" : "t-klein", "start"));
    if (offen) { add(el("rect", { x, y: yy, width: voll * teile[i - 1], height: 54, fill: "none", stroke: "var(--z)", "stroke-width": 4, "stroke-dasharray": "12 9" })); return; }
    add(el("rect", { x, y: yy, width: voll * p, height: 54, fill: i ? "var(--klein)" : "var(--gross)", "fill-opacity": i === 2 ? .75 : .4, stroke: "var(--text)", "stroke-width": 4 }));
    if (i < 2 && zahlen[i]) for (const k of [1, 2]) add(linie([x + voll * p * k / 3, yy + 4], [x + voll * p * k / 3, yy + 50], { stroke: "var(--text)", "stroke-width": 3, "stroke-dasharray": "7 8" }));
  });
}
function zeichenBild(svg, t = null) {
  const add = malen(svg, t === null ? 130 : 440), y = 65, dx = t === null ? 100 : 0; bruchBild(add, [120 + dx, y], 2, 3); bruchBild(add, [260 + dx, y], 2, 3); add(schrift([330 + dx, y], "="));
  if (t === null) { bruchBild(add, [500, y], 4, 9); return add(gross([290, y], "?", "t-z")); }
  add(el("circle", { cx: 190, cy: y, r: 9, fill: "var(--z)" })); bruchBild(add, [430, y], "2 · 2", "3 · 3"); add(schrift([530, y], "=")); bruchBild(add, [595, y], 4, 9);
  const X = 110, Y = 150, s = 88, a = weich(t, 500, 900), b = weich(t, 1900, 900);
  add(el("rect", { x: X, y: Y, width: 2 * s * a, height: 3 * s, fill: "var(--gross)", "fill-opacity": .28 })); add(el("rect", { x: X, y: Y, width: 2 * s, height: 2 * s * b, fill: "var(--klein)", "fill-opacity": .6 }));
  for (let i = 0; i <= 3; i++) { add(linie([X + i * s, Y], [X + i * s, Y + 3 * s], { stroke: "var(--text)", "stroke-width": 3 })); if (i % 3 === 0 || b) add(linie([X, Y + i * s], [X + 3 * s, Y + i * s], { stroke: "var(--text)", "stroke-width": 3 })); }
  if (a === 1) { bruchBild(add, [440, 205], 2, 3, { kl: ["t-gross", "t-gross"] }); add(schrift([478, 205], "of the whole", "t-gross", "start")); }
  if (b === 1) { bruchBild(add, [440, 330], 2, 3, { kl: ["t-klein", "t-klein"] }); add(schrift([478, 308], "of those:", "t-klein", "start")); add(schrift([478, 352], "4 out of 9", "t-klein", "start")); }
}
function ohneBild(svg, kugeln, f, t = null) {
  const add = malen(svg, 345), n = kugeln.length, k = kugeln.filter(x => x === f).length, i = kugeln.lastIndexOf(f), u = t === null ? 0 : weich(t, 500, 1300);
  const orte = beutel(add, 150, 160, 240, 250, kugeln, u > 0 ? i : -1), [x, y, r] = orte[i];
  if (u > 0) kugel(add, ...misch([x, y], [312, 266], u).map((v, j) => j ? v - Math.sin(u * Math.PI) * 150 : v), r, f);
  add(schrift([150, 322], u > 0 ? "before draw 2" : "before draw 1"));
  add(schrift([352, 82], `1st draw ${WORT[f]}`, "", "start")); bruchBild(add, [625, 82], k, n);
  add(schrift([352, 212], `2nd draw ${WORT[f]}`, "", "start"));
  if (t === null) return bruchBild(add, [625, 212], "?"); const o = t > 2100 ? k - 1 : k, un = t > 2900 ? n - 1 : n, g = bruchBild(add, [625, 212], o, un);
  const [oben, , unten] = [...g.children].slice(1); for (const [e, ab] of [[oben, 2100], [unten, 2900]]) { const w = (t - ab) / 700; if (w > 0 && w < 1) e.style.fontSize = 33 + 22 * Math.sin(w * Math.PI) + "px"; }
}
function wurfFolge(svg) {
  const add = malen(svg, 330); beutel(add, 160, 130, 230, 225, ["R", "B", "B", "R"]);
  const g = add(el("g", { transform: "rotate(2 520 130)" })); g.append(el("rect", { x: 380, y: 14, width: 270, height: 232, fill: "#fff6d6", stroke: "#8a6a3e", "stroke-width": 4 }));
  ["Draw 1: red", "Draw 2: red", "Draw 3: red", "Draw 4: ?"].forEach((t, i) => { const e = schrift([410, 48 + i * 54], t, "", "start"); e.style.cssText = `fill:${i === 3 ? "#8a1660" : "#24221f"};stroke:none`; g.append(e); });
  const e = add(schrift([360, 296], "with replacement", "t-gross")); e.style.fontSize = "42px";
}
function vierWuerfe(svg, t = null) {
  const add = malen(svg, 330); let nr = 0;
  [[6, 6], [6, 2], [3, 6], [4, 1]].forEach(([p, q], i) => {
    const a = p === 6, b = q === 6;
    const x = 20 + (i % 2) * 350, y = 15 + (i >> 1) * 158, an = (a || b) && t !== null && t > 300 + 500 * nr++, rest = !a && !b && t !== null && t > 1900;
    add(el("rect", { x, y, width: 330, height: 140, rx: 10, fill: an ? "var(--klein)" : "none", "fill-opacity": .2, stroke: an ? "var(--klein)" : rest ? "var(--z)" : "var(--linie)", "stroke-width": an || rest ? 8 : 4 }));
    [p, q].forEach((n, j) => { const cx = x + 90 + j * 150, v = n === 6; wuerfelBild(add, cx, y + 50, 66, n); add(schrift([cx, y + 112], v ? "six" : "no six")); });
  });
}
function gegenBild(svg, a, b) {
  const add = malen(svg, 330);
  [[154, [3, 5], "no six", a, ""], [476, [6, 2], "at least one", b, "t-klein"]].forEach(([x, w, t, v, kl]) => {
    add(el("rect", { x: x - 145, y: 12, width: 290, height: 246, rx: 12, fill: kl ? "var(--klein)" : "var(--leise)", "fill-opacity": .15, stroke: kl ? "var(--klein)" : "var(--leise)", "stroke-width": 4 }));
    w.forEach((n, i) => wuerfelBild(add, x - 42 + i * 84, 56, 62, n)); add(schrift([x, 122], t, kl)); if (v) bruchBild(add, [x, 200], ...(v === "?" ? ["?", ""] : v), { deckt: false });
  });
  add(schrift([315, 135], "+")); add(schrift([636, 135], "= 1", "", "start")); add(schrift([310, 298], "One of the two happens for sure."));
}
function wurfTabelle(svg, t) {
  const add = malen(svg, 440), s = 58, X = 110, Y = 80;
  for (let i = 0; i < 6; i++) { wuerfelBild(add, X + i * s + s / 2, 44, 40, i + 1); wuerfelBild(add, 74, Y + i * s + s / 2, 40, i + 1); }
  for (let z = 0; z < 6; z++) for (let k = 0; k < 6; k++) { const passt = z === 5 || k === 5, nr = z === 5 ? k : 6 + k * 0 + z, an = passt && t > 1300 + nr * 130; add(el("rect", { x: X + k * s, y: Y + z * s, width: s, height: s, fill: an ? "var(--klein)" : !passt && t > 500 ? "var(--leise)" : "var(--papier)", "fill-opacity": an ? .6 : .2, stroke: "var(--text)", "stroke-width": 2.5 })); }
  if (t > 500) { add(schrift([485, 170], "no six:", "", "start")); add(schrift([485, 214], "25 cells", "", "start")); }
  if (t > 2900) { add(schrift([485, 318], "at least", "t-klein", "start")); add(schrift([485, 360], "one six:", "t-klein", "start")); add(schrift([485, 402], "11 cells", "t-klein", "start")); }
}
function ampelBild(svg, t = null) {
  const add = malen(svg, 350), u = t === null ? 0 : weich(t, 900, 2200), an = t !== null && t > 300;
  add(el("rect", { x: 0, y: 292, width: 720, height: 58, fill: "var(--leise)", "fill-opacity": .45 }));
  [[330, "60%"], [590, "50%"]].forEach(([x, p]) => {
    add(linie([x, 200], [x, 292], { stroke: "var(--text)", "stroke-width": 9 })); add(el("rect", { x: x - 27, y: 68, width: 54, height: 140, rx: 10, fill: "#2b2b2b", stroke: "var(--text)", "stroke-width": 3 }));
    [["#5a1a12", 92], ["#5c4a12", 138], [an ? "#3ddc6b" : "#17482a", 184]].forEach(([c, y]) => add(el("circle", { cx: x, cy: y, r: 17, fill: c }))); add(schrift([x, 32], `green: ${p}`));
  });
  add(schrift([360, 322], t !== null && t > 3000 ? "both green: 30%" : "both green: ?", t !== null && t > 3000 ? "t-klein" : "t-z"));
  const r = add(el("g", { transform: `translate(${20 + u * 512},0)`, fill: "none", stroke: "var(--gross)", "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  for (const cx of [40, 140]) r.append(el("circle", { cx, cy: 258, r: 32, stroke: "var(--text)" })); r.append(el("path", { d: "M40 258L68 208H122L88 258ZM40 258H88M68 208L62 192M122 208L140 258M122 208L118 184H134" }), el("path", { d: "M62 188L84 132L118 184M62 188L98 216L90 256", stroke: "var(--klein)", "stroke-width": 11 }), el("circle", { cx: 94, cy: 106, r: 19, fill: "#f2c6a0", stroke: "var(--text)", "stroke-width": 4 }), el("path", { d: "M74 102Q78 80 98 82Q116 86 114 104Z", fill: "var(--z)", stroke: "var(--text)", "stroke-width": 3 }));
}
function socke(add, x, y, f, { s = 1, dreh = 0 } = {}) {
  const g = add(el("g", { transform: `translate(${x},${y}) rotate(${dreh}) scale(${s})` }));
  g.append(el("path", { d: "M-14-31Q-2-34 11-31V-2Q12 6 21 11Q34 17 31 26Q28 35 13 32Q-3 30-11 23Q-17 17-15 5Z", fill: FARBE[f] || "#7d8296", stroke: "#24221f", "stroke-width": 2.5, "stroke-linejoin": "round" }),
    el("path", { d: "M-15 6Q-4 8-3 28Q-17 22-15 6ZM21 11Q17 20 20 33Q29 33 31 26Q34 17 21 11Z", fill: "#fff", "fill-opacity": .4 }), ...(f === "R" ? [el("path", { d: "M-13-27H10M-13-20H10M4 12L-2 30M12 14L6 32", stroke: "#fff", "stroke-width": 3 })] : f === "G" ? [[-8, -27], [0, -23], [7, -28], [6, 11], [1, 20], [10, 22], [-6, 11]].map(([cx, cy]) => el("circle", { cx, cy, r: 2.2, fill: "#fff" })) : []), inWeiss([-1, -6], f, 23)); return g;
}
const SOCKEN = ["R", "G", "R", "R", "G"];
function schublade(svg, paare = null, ziehen = 0, raus = [], weg = 1) {
  const add = malen(svg, paare || ziehen ? 400 : 230), platz = i => [236 + i * 76, 82], DREH = [-8, 5, -4, 9, -6], hoch = weich(weg, 0, .3), quer = weich(weg, .3, .7), nr = paare ? paare.length - 1 : 0;
  const fliegt = (i, n) => { const [x, y] = platz(i), o = [x, y - 32 * hoch]; socke(add, ...misch(o, [14 + nr * 140 + [36, 94][n], 284], quer), SOCKEN[i], { s: 1.45 - .45 * quer, dreh: DREH[i] * (1 - quer) }); };
  SOCKEN.forEach((f, i) => { if (!raus.includes(i)) socke(add, ...platz(i), f, { s: 1.45, dreh: DREH[i] }); }); if (quer === 0) raus.forEach(fliegt);
  add(el("rect", { x: 110, y: 112, width: 500, height: 92, rx: 6, fill: "#b77b45", stroke: "#5b3517", "stroke-width": 5 })); const e = schrift([360, 158], "3 red, 2 green"); e.style.cssText = "fill:#fff;stroke:#5b3517"; add(e);
  if (paare) for (let i = 0; i < 5; i++) {
    const x = 14 + i * 140, p = paare[i], gl = p && p[0] === p[1] && !(i === nr && raus.length && p.neu && weg < 1); add(el("rect", { x, y: 230, width: 132, height: 156, rx: 8, fill: "none", stroke: gl ? "var(--klein)" : "var(--leise)", "stroke-width": gl ? 7 : 3, ...(p ? {} : { "stroke-dasharray": "9 8" }) }));
    if (p) { const da = i === nr && raus.length; if (!da || !p.neu) { const g = add(el("g", { opacity: .4 })); p.forEach((f, n) => socke(e => (g.append(e), e), x + 36 + n * 58, 284, f)); } if (!da || !p.neu || weg === 1) add(schrift([x + 66, 354], gl ? "match" : "different", gl ? "t-klein" : "")); }
  }
  if (quer > 0) raus.forEach(fliegt);
  const paar = (x, f) => { add(el("rect", { x: x - 66, y: 248, width: 132, height: 108, rx: 10, fill: "none", stroke: "var(--klein)", "stroke-width": 4 })); socke(add, x - 36, 302, f, { s: 1.15 }); socke(add, x + 26, 302, f, { s: 1.15 }); };
  if (ziehen === 1) { paar(200, "R"); add(schrift([300, 302], "both red:", "", "start")); add(gross([490, 302], "?", "t-z")); }
  if (ziehen === 2) { paar(90, "R"); add(schrift([202, 302], "or")); paar(314, "G"); add(schrift([400, 302], "total:", "", "start")); add(gross([620, 302], "?", "t-z")); }
}
function zimmer(svg, hell, schild = true) {
  const add = malen(svg, 400); svg.classList.add("zimmer");
  const wand = add(el("rect", { width: 720, height: 330 })), boden = add(el("rect", { y: 330, width: 720, height: 70 })), himmel = add(el("rect", { x: 40, y: 34, width: 120, height: 110, stroke: "#8a6a3e", "stroke-width": 8 })), mond = add(el("circle", { cx: 100, cy: 84, r: 25 }));
  add(el("path", { d: "M100 34V144M40 89H160", stroke: "#8a6a3e", "stroke-width": 5 })); add(el("path", { d: "M360 0V26", stroke: "#24221f", "stroke-width": 4 })); const birne = add(el("path", { d: "M325 58Q330 26 360 26Q390 26 395 58Z", stroke: "#24221f", "stroke-width": 3 }));
  const kasten = add(el("g")); kasten.append(el("rect", { x: 490, y: 190, width: 216, height: 172, rx: 5, stroke: "#5b3517", "stroke-width": 5, class: "holz" }), el("rect", { x: 502, y: 203, width: 192, height: 50, fill: "#3a2210" }));
  const t = (y, s) => { const e = schrift([598, y], s); e.style.cssText = "fill:#fff;stroke:#5b3517;font-size:33px"; add(e); }; if (schild) { t(286, "3 red,"); t(328, "2 green"); }
  const lade = add(el("g")); lade.append(el("path", { d: "M502 206H694L706 220H490Z", fill: "#3a2210" })); [0, 1, 2].forEach(i => socke(e => (lade.append(e), e), 536 + i * 60, 204, "?", { s: .8, dreh: [-20, 14, -8][i] })); lade.append(el("rect", { x: 486, y: 212, width: 224, height: 46, rx: 5, stroke: "#5b3517", "stroke-width": 5, class: "holz" }), el("circle", { cx: 598, cy: 235, r: 7, fill: "#f0c36a" }));
  const p = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" })); p.innerHTML = `<g transform="scale(-1.3,1.3)">${profBild("steht")}</g>`; const lose = add(el("g"));
  const an = {}, fuss = (n, f) => {
    an[n] = f;
    const [, s, sch] = p.querySelectorAll(`.bein${n} path`), X = n === 1 ? -7 : 7; sch.setAttribute("stroke", f ? "none" : "#f2c6a0"); sch.setAttribute("stroke-width", 9);
    if (!f) { s.setAttribute("d", `M${X}-26V-5`); s.setAttribute("stroke", "#f2c6a0"); s.setAttribute("stroke-width", 9); return; }
    s.setAttribute("d", `M${X + 7}-28H${X - 6}V-11Q${X - 7}-7 ${X - 14}-6Q${X - 21}-4 ${X - 19} 0Q${X - 17} 3 ${X - 9} 3Q${X + 9} 5 ${X + 7}-8Z`); s.setAttribute("fill", FARBE[f] || "#7d8296"); s.setAttribute("stroke", "#24221f"); s.setAttribute("stroke-width", 1.6);
  };
  const licht = an => { wand.setAttribute("fill", an ? "#fbe7c2" : "#262f55"); boden.setAttribute("fill", an ? "#c99a68" : "#3a3550"); himmel.setAttribute("fill", "#141a3a"); mond.setAttribute("fill", "#f4e9b0"); birne.setAttribute("fill", an ? "#ffd84a" : "#59607f"); svg.querySelectorAll(".holz").forEach(e => e.setAttribute("fill", an ? "#b77b45" : "#6b5250")); };
  licht(hell); fuss(1); fuss(2); return { p, fuss, wie: h => { profHaltung(p, h); fuss(1, an[1]); fuss(2, an[2]); }, licht, lade, lose, himmel, mond, q: s => p.querySelector(s) };
}
const FILMTEXT = "Professor Thumb thinks: two matching socks or two different ones, that is fifty-fifty. He plans four mornings: match, different, match, different. In the dark he draws two socks without looking. On three mornings it is one red and one green, on Thursday two red ones. The plan is wrong: two kinds does not mean fifty-fifty. At the end there is a tally: match one mark, different three marks. Next to it the drawer with 3 red and 2 green socks and the question: How often?";
function szeneDrei() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "Morning in the bedroom. Professor Thumb is wearing two red socks. He has put the third one, a green one, on his head as a hat." }));
  const z = zimmer(svg, true, false); z.himmel.setAttribute("fill", "#bfe3fa"); z.mond.setAttribute("fill", "#ffd23f"); z.lade.querySelectorAll(":scope > g").forEach(e => e.remove()); [["R", 545, -14], ["G", 640, 10]].forEach(([f, x, d]) => z.lade.prepend(socke(e => (z.lade.append(e), e), x, 196, f, { dreh: d }))); z.wie(["stolz", { hals: "" }]); z.fuss(1, "R"); z.fuss(2, "R"); z.p.style.transform = ort(330, 372); for (const [x, y] of [[320, 344], [342, 349]]) socke(e => (z.lose.append(e), e), x, y, "R", { s: .95 });
  socke(e => (z.lose.append(e), e), 334, 160, "G", { s: 1.5, dreh: 180 });
  $("blase-ende").textContent = "“Drew three. Two match. The third keeps me warm too.”"; $("blase-ende").hidden = false;
}
function leseChance(t) {
  t = glattZahl(t).trim().replace(/^.*=\s*/, ""); const m = t.match(/^(.*?)\s*(%|percent)$/i), v = t.match(/^(\d+)\s*(?:out of|of|in|:|\/|⁄)\s*(\d+)$/i);
  return m ? liesEn(m[1]) / 100 : v && +v[2] ? v[1] / v[2] : liesEn(t);
}
function vorleser(ziel) {
  if (ziel._vor) return; ziel._vor = true; let feld, roh;
  ziel.addEventListener("submit", () => { feld = ziel.querySelector("input"); roh = feld.value; if (ziel._chance) { ziel._prozent = /(%|percent)$/i.test(roh.trim()); const n = leseChance(roh); feld.value = isNaN(n) ? "" : String(+n.toFixed(8)); } ziel._roh = glattZahl(roh); ziel._letzt = liesEn(feld.value); }, true);
  ziel.addEventListener("submit", () => {
    if (!ziel._chanceWar) return; feld.value = roh; if (!feld.isConnected) return;
    if (isNaN(ziel._letzt)) ziel.querySelector(".antwort").innerHTML = /\d\s*[·*×x+]\s*\d/.test(roh) ? "<p>That is a calculation. Type only the result here.</p>" : "<p>I can’t read that. Write a fraction with a slash, a decimal or a percent with %.</p>";
    else if (!feld.readOnly) feld.select();
    const grob = ziel._prozent && ziel.querySelector(".antwort.runden p"); if (grob && /too much/.test(grob.textContent)) grob.textContent = "Almost. That is rounded too much. Round to a whole percent.";
  });
}
const istBruch = t => /\d\s*(out of|of|in|:|\/|⁄)\s*\d+$/i.test(t.trim()), stellenVon = t => (t.match(/[.,](\d+)/)?.[1] || "").length + (/(%|percent)$/i.test(t.trim()) ? 2 : 0);
const streng = (t, n, richtig, fehler) => { if (istBruch(t)) return 1e-7; const k = stellenVon(t), e = .51 * 10 ** -k; return k > 2 && !richtig.some(w => nahe(n, w, 2 * e)) && fehler.some(f => nahe(n, f.wert, e)) ? e : undefined; };
function chance(ziel, { wert, prozent = false, fehler = [], sonst, schreib = "Write a fraction, a decimal or a percent with %. You don’t have to simplify. Rounding is fine too: decimals to two places, percents to a whole percent.", ...rest }) {
  const f = prozent ? fehler.flatMap(x => [{ ...x, wert: x.wert * 100, tol: .6 }, { ...x, tol: .005 }])
    : [...fehler.map(x => ({ tol: .005, ...x })), { wert: wert * 100, tol: .5, text: "Almost done. You probably mean percent. Add the % sign." }];
  vorleser(ziel);
  aufgabe(ziel, { ...(prozent ? {} : { enger: n => streng(ziel._roh, n, [wert, rest.auch ?? wert], fehler) }), einheit: prozent ? "%" : "", wert: prozent ? wert * 100 : wert, auch: wert, tol: prozent ? .05 : .005, fehler: f, ...(prozent ? {} : { stellen: 2, alsText: x => ziel._prozent ? zahl(x * 100) + "%" : zahl(x, 4) }), ...rest,
    sonst: n => !prozent && n > 1 ? "A probability is between 0 and 1. Do you mean percent? Then add the % sign." : !prozent && istBruch(ziel._roh) && Math.abs(n - wert) < .005 && /\D10+$/.test(ziel._roh.trim()) ? "That is rounded. Write the exact fraction." : !prozent && !istBruch(ziel._roh) && n && Math.abs(n - wert) < .999 * 10 ** -Math.min(2, stellenVon(ziel._roh)) && Math.abs(n - wert) < .05 ? "Almost. Write it as a fraction, or round to two decimal places." : typeof sonst === "function" ? sonst(n) : sonst });
  ziel._chance = ziel._chanceWar = !prozent;
  const feld = ziel.querySelector("input"); feld.inputMode = "text"; feld.setAttribute("aria-label", prozent ? "Your answer in percent" : "Your answer as a fraction, decimal or percent");
  if (!prozent) { feld.nextElementSibling.remove(); ziel.querySelector("form").insertAdjacentHTML("afterend", `<p class="schreib">${schreib}</p>`); }
}
function anzahl(ziel, o, auchChance = false) { vorleser(ziel); aufgabe(ziel, { tol: .01, ...o }); ziel._chance = ziel._chanceWar = auchChance; if (auchChance) ziel.querySelector("input").inputMode = "text"; }
function zweiSchritte(ziel, eins, zwei, { zwischen, dann } = {}) {
  const stell = o => (o.zaehl ? anzahl : chance)(ziel, o, true);
  stell({ ...eins, frage: "Step 1 of 2: " + eins.frage, offen: true, auch: zwei.wert, dann: () => {
    if (Math.abs(ziel._letzt - zwei.wert) <= .0061 && Math.abs(ziel._letzt - eins.wert) > .0061) {
      const a = ziel.querySelector(".antwort"); ziel.querySelector(".aufgabe>p").innerHTML = zwei.frage; ziel.querySelector(".eingabe>span")?.remove();
      a.innerHTML = `<p><strong>Correct.</strong> That is already the final result. ${zwei.ok}</p>`; geloest(ziel, a); return dann && dann();
    }
    zwischen && zwischen(); stell({ ...zwei, frage: "Step 2 of 2: " + zwei.frage, dann });
    ziel.querySelector(".aufgabe").insertAdjacentHTML("afterbegin", `<p class="war"><strong>Correct.</strong> ${eins.ok}</p>`); inSicht(ziel); ziel.querySelector("input").focus({ preventScroll: true });
  } });
}
const FREI = { f3: 93.5, b2: 93, b3: 93, b6: 93, p1: 93, m1: 50 };
function pfadeTippen(ziel, svg, zahlen, passt, zwei, { zwischen, dann }) {
  const an = new Set(), namen = ["Red–Red", "Red–Blue", "Blue–Red", "Blue–Blue"], hilfen = ["Follow each path from top to bottom: Red–Red, Red–Blue, Blue–Red, Blue–Blue.", "You get one red and one blue marble with Red–Blue and with Blue–Red. Tap those two."]; let stufe = 0, daneben = 0;
  ziel.innerHTML = `<div class="aufgabe"><p>Step 1 of 2: In the tree, tap all the paths where you draw one red and one blue marble.</p><div class="knoepfe"><button type="button" class="haupt" data-symbol="check">Check</button><button type="button" class="hilfe" data-symbol="lightbulb"><span>Help me</span></button></div><div class="antwort" role="status"></div></div>`; symboleSetzen(ziel);
  const aus = ziel.querySelector(".antwort"), h = ziel.querySelector(".hilfe"), hinweis = t => { aus.className = "antwort hinweis"; aus.innerHTML = t; inSicht(aus); }, hilfe = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step"; };
  const male = () => { baumBild(svg, { ...zahlen, hell: [...an] }); svg.setAttribute("role", "group"); ENDE.forEach((x, i) => {
    const b = el("rect", { x: x - 88, y: 244, width: 176, height: 166, rx: 12, fill: "var(--klein)", "fill-opacity": an.has(i) ? .12 : 0, stroke: an.has(i) ? "var(--klein)" : "var(--leise)", "stroke-width": 3, "stroke-dasharray": an.has(i) ? "none" : "8 9", role: "checkbox", tabindex: 0, "aria-checked": an.has(i), "aria-label": "Path " + namen[i], class: "tippfeld" });
    const um = () => { an.has(i) ? an.delete(i) : an.add(i); male(); }; b.onclick = um; b.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); um(); svg.querySelectorAll(".tippfeld")[i].focus(); } }; svg.append(b); }); };
  h.onclick = () => { mehr(); hinweis(hilfe()); };
  ziel.querySelector(".haupt").onclick = () => {
    const falsch = [...an].find(i => !passt.includes(i));
    if (!an.size) return hinweis("<p>First tap a path in the tree. Tap it again to remove it.</p>");
    if (falsch !== undefined || an.size < passt.length) { if (++daneben >= 2) mehr(); return hinweis(`<p>${falsch !== undefined ? `On ${namen[falsch]}, both marbles have the same color. You want one of each color.` : `${namen[[...an][0]]} works. But there is a second path too. It does not matter which color comes first.`}</p>${hilfe()}`); }
    svg.setAttribute("role", "img"); zwischen(); chance(ziel, { ...zwei, frage: "Step 2 of 2: " + zwei.frage, dann });
    ziel.querySelector(".aufgabe").insertAdjacentHTML("afterbegin", '<p class="war"><strong>Correct.</strong> Red–Blue and Blue–Red both fit. Together, these two outcomes make up the <strong>event</strong> “one of each color.” That is why you need both paths.</p>'); inSicht(ziel); ziel.querySelector("input").focus({ preventScroll: true });
  };
  male();
}
const zeigen = (id, ms, bild) => bewegung($(id), ms, t => bild($(id), t), FREI[id] ?? null);
const zuf = n => Math.floor(Math.random() * n), blind = (kugeln, zurueck) => { const a = [...kugeln], i = zuf(a.length), x = a[i]; if (!zurueck) a.splice(i, 1); return [x, a[zuf(a.length)]]; };
const oft = (n, f) => { let s = 0; for (let i = 0; i < n; i++) if (f()) s++; return s; };
let paare = [], draussen = [], sockenLaufen = false; schublade($("s1"), paare);
const sockenWeg = (ms, bild, dann) => { if (ruhig) { bild(1); return dann(); } const ab = performance.now(); requestAnimationFrame(function s(t) { const u = $("s1").getClientRects().length ? Math.min(Math.max((t - ab) / ms, 0), 1) : 1; bild(u); u < 1 ? requestAnimationFrame(s) : dann(); }); };
$("ziehen").onclick = () => {
  if (sockenLaufen) return; sockenLaufen = true; $("ziehen").setAttribute("aria-disabled", "true");
  const zieh = () => {
    if (paare.length === 5) paare = [];
    const i = zuf(5), j = (i + 1 + zuf(4)) % 5, p = [SOCKEN[i], SOCKEN[j]]; p.neu = true; paare.push(p); draussen = [i, j]; $("ziehen-text").textContent = "Two new socks come out.";
    sockenWeg(1900, u => schublade($("s1"), paare, 0, draussen, u), fertig);
  };
  const fertig = () => {
    const n = paare.length, p = paare[n - 1], gl = paare.filter(([a, b]) => a === b).length; sockenLaufen = false; $("ziehen").removeAttribute("aria-disabled");
    $("ziehen-text").textContent = n < 5 ? `Pair ${n} of 5: ${p[0] === p[1] ? `two ${p[0] === "R" ? "red" : "green"} ones, so they match.` : "one red, one green."} Before the next pair you put both socks back in the drawer.`
      : `The socks matched in ${gl} of 5 pairs. Other people get other pairs. So 5 tries don’t yet tell you how likely it is. You will work that out at the end.`;
    $("ziehen").textContent = n === 5 ? "5 more pairs" : "Draw two socks"; if (n === 5) { fertigMit($("socken-1")); inSicht($("ziehen-text")); }
  };
  if (!draussen.length) return zieh();
  $("ziehen-text").textContent = "The two socks go back into the drawer."; paare[paare.length - 1].neu = false;
  sockenWeg(1500, u => schublade($("s1"), paare, 0, draussen, 1 - u), () => { draussen = []; schublade($("s1"), paare); ruhig ? zieh() : setTimeout(zieh, 400); });
};
beimZeigen["socken-1"] = einmal(filmBuehne($("socken-1"), szeneFilm("mehrmals-ziehen-1", FILMTEXT)));
zettelBild($("f1"), null); vierZettel($("f2")); tabelle($("f3"));
anzahl($("a-f1"), { frage: "How many different slips are possible? The slip “first red, then blue” is one of them.", einheit: "slips", wert: 4,
  ok: "Red–Red, Red–Blue, Blue–Red and Blue–Blue. Red–Blue and Blue–Red are two different slips: it matters which color came first. All 4 together are called the <strong>sample space</strong>.", dann: () => zeigen("f1", 3200, zettelBild),
  fehler: [{ wert: 3, text: "Almost. Did you count “first red, then blue” and “first blue, then red” only once? Those are two different slips." }, { wert: 2, text: "There are 2 colors on each draw. But the slip shows two draws in a row." }, { wert: 1, text: "That is the example slip. What else can come out?" }],
  sonst: "Start like this: red comes first. What can come after it? Then do the same with blue first.", hilfen: ["Red first: then red or blue can come. That is 2 slips.", "Blue first: then red or blue can come too. 2 more slips.", "2 + 2 = 4."] });
chance($("a-f2"), { frage: "How likely is it that both marbles are red?", wert: .25,
  ok: `Only 1 of 4 slips has red twice: ${br(1, 4)} = 25%. The computer played it 1,000 times. Red came up twice ${oft(1000, () => blind(["R", "B"], true).every(f => f === "R"))} times.`, dann: () => zeigen("f2", 900, (s, t) => vierZettel(s, t > 300 ? 0 : -1)),
  fehler: [{ wert: 1, text: "Did you add ½ + ½? 1 means certain. But look at the slips: do you always get red twice?" }, { wert: .5, text: "½ is for one single draw. Here it has to work twice. On how many slips is that so?" }, { wert: 1 / 3, text: "You divide by all the slips, including the one with red twice." }, { wert: .75, text: "3 slips have at least one red marble. The question asks for both red." }],
  sonst: "Count all the slips. On how many of them are both marbles red?", hilfen: ["There are 4 slips. All are equally likely.", "Only one slip has both marbles red.", `1 of 4, so ${br(1, 4)} or 25%.`] });
const F3WENIG = "2 red, 1 blue: 3 · 3 = 9 cells."; $("f3-text").textContent = F3WENIG;
let riesenUhr = 0, f3Gross = false; const F3KLEIN = $("f3").getAttribute("aria-label");
function f3Zeigt(gr) {
  clearTimeout(riesenUhr); f3Gross = gr; $("f3-knopf").textContent = gr ? "Back to 3 marbles" : "Table with 10 marbles"; $("f3-text").textContent = gr ? "6 red, 4 blue: 10 · 10 = 100 cells." : F3WENIG;
  $("f3").setAttribute("aria-label", gr ? "A giant table with 10 rows and 10 columns for 6 red and 4 blue marbles. There is a small pair of marbles in each of the 100 cells." : F3KLEIN);
  gr ? zeigen("f3", RIESIG, riesentabelle) : zeigen("f3", 2400, tabelle); if (gr) $("f3").closest(".rahmen").querySelector(".ecke")?.remove();
}
$("f3-knopf").onclick = () => f3Zeigt(!f3Gross);
anzahl($("a-f3"), { frage: "In how many of the 9 cells are both marbles red?", einheit: "cells", wert: 4, auch: 4 / 9,
  ok: `4 of 9 cells: the probability of red twice is ${br(4, 9)}. With 10 marbles the table would already have 100 cells. So now we look for a shorter way.`, dann: () => { zeigen("f3", 2400, tabelle); $("f3-wahl").hidden = false; if (!ruhig) riesenUhr = setTimeout(() => { if ($("f3").getClientRects().length) f3Zeigt(true); }, 7000); },
  fehler: [{ wert: 1, text: "Each of the red marbles has its own row and column. There is more than one cell." }, { wert: 2, text: "There are 2 red marbles in the bag. We want the cells in the table that show R twice." }, { wert: 8, text: "8 cells have at least one red marble. The question asks for both red." }, { wert: 3, text: "One is still missing. Go through the table row by row." }, { wert: 5, text: "Those are the other cells. The question asks for both red." }],
  sonst: "Go through row by row and count the cells with R and R.", hilfen: ["Row 1: the first two cells have R and R.", "Row 2: two cells again. Row 3: none, because the first marble was blue.", "2 + 2 = 4."] }, true);
const B21 = baumZahlen(2, 1, true);
let baumSchritt = 0, baumLaeuft = false;
const BAUMTEXT = [`Each marble has its own branch: red, red, blue. Each one gets ${br(1, 3)}, because each is 1 of 3 marbles.`,
  `The two red branches become one branch. 2 of 3 marbles are red, so it gets ${br(2, 3)}.`, "The same for the 2nd draw: one branch for each color. A picture like this is called a <strong>tree diagram</strong>."];
const baumText = () => { $("b1-text").innerHTML = BAUMTEXT[baumSchritt]; };
function baumStand() { $("b1-weiter").hidden = baumSchritt === 2; $("b1-weiter").textContent = baumSchritt ? "The same for the 2nd draw" : "Combine the red branches"; if (baumSchritt === 2) $("a-b1").hidden = false; }
function baumLauf() { const n = baumSchritt; baumLaeuft = !ruhig; bewegung($("b1"), WACHSEN[n], t => { if (n !== baumSchritt) return; wachsen($("b1"), n, t); if (t >= WACHSEN[n]) { baumLaeuft = false; baumStand(); } }, 93); $("b1").closest(".rahmen").classList.remove("klebt"); }
$("b1-weiter").onclick = () => { if (baumLaeuft) { laeufe.set($("b1"), (laeufe.get($("b1")) || 0) + 1); wachsen($("b1"), baumSchritt, WACHSEN[baumSchritt]); baumLaeuft = false; return baumStand(); } baumSchritt++; baumText(); baumLauf(); };
wachsen($("b1"), 0, WACHSEN[0]); baumText(); baumStand();
beimZeigen["baum-1"] = einmal(() => { if (baumSchritt === 0) baumLauf(); });
chance($("a-b1"), { frage: "The first marble was red and is back in the bag. Which number goes on the branch with the “?”, the one to blue on the 2nd draw?", wert: 1 / 3, schreib: "Write a fraction with a slash, like 3/4.",
  ok: `The red marble is back in the bag. So again 1 of 3 marbles is blue: ${br(1, 3)}. With replacement, the 2nd draw has the same numbers as the 1st draw.`, dann: () => { laeufe.set($("b1"), (laeufe.get($("b1")) || 0) + 1); $("b1").closest(".rahmen").querySelector(".ecke")?.remove(); baumBild($("b1"), B21); },
  fehler: [{ wert: 2 / 3, text: "2/3 belongs to red. The branch with the question mark leads to blue." }, { wert: .5, text: "How many marbles are in the bag when the red one is back inside?" }, { wert: 2 / 9, text: "That would be the whole path. Only the 2nd draw goes on this branch." }, { wert: 1, text: "1 marble is blue, that is right. But out of how many? Write it as a fraction." }],
  sonst: "How many marbles are in the bag? How many of them are blue?", hilfen: ["The first marble is back in the bag. So there are 3 marbles again.", "1 of them is blue.", `1 of 3, so ${br(1, 3)}.`] });
$("a-b1").hidden = true;
runden($("b2"), ["?", ""]);
zweiSchritte($("a-b2"), { zaehl: true, frage: "In about how many of the 90 rounds is the first marble red?", einheit: "rounds", wert: 60, ok: "In about 60 of 90 rounds the first marble is red. Only these rounds can still work out.",
  fehler: [{ wert: 30, text: "30 is one third of 90. But two thirds are red." }, { wert: 45, text: "45 would be half. But there are more red marbles than blue ones in the bag." }, { wert: 180, text: "There are no more than 90 rounds. We want a part of 90." }, { wert: 135, text: "There are no more than 90 rounds. Divide by 3, then multiply by 2." }], sonst: "One third of 90 is 90 ÷ 3. You need two thirds.", hilfen: ["One third of 90 rounds: 90 ÷ 3 = 30.", "Two thirds is twice as much: 2 · 30 = 60."] },
  { zaehl: true, frage: "In about how many of these 60 rounds is the second marble red too?", einheit: "rounds", wert: 40, auch: 4 / 9, ok: "Of 90 rounds, only some work out at first: 60. Of those, again only some work out: 40. In about 40 of 90 rounds both marbles are red.",
  fehler: [{ wert: 60, text: "In 60 rounds the first marble was red. But sometimes blue still comes next. Take two thirds of 60." }, { wert: 20, text: "20 is one third of 60. But two thirds are red." }, { wert: 30, text: "30 would be half of 60. Two thirds are red." }, { wert: 120, text: "There can’t be more rounds now. Two thirds of 60 is less than 60." }], sonst: "Work it out like before, but now with 60 instead of 90.", hilfen: ["Now it is only about the 60 rounds where the first marble was red.", "One third of that: 60 ÷ 3 = 20.", "Two thirds: 2 · 20 = 40."] },
  { zwischen: () => runden($("b2"), [60, "?"]), dann: () => zeigen("b2", 3400, (s, t) => runden(s, [60, 40], t)) });
zeichenBild($("b3"));
auswahl($("a-b3"), { frage: "Which calculation with 2/3 and 2/3 gives 4/9?", antworten: [
  ["2/3 + 2/3", false, "That is 4/3, so more than 1. Adding makes it bigger. But red twice happens less often than red once."],
  ["2/3 · 2/3", true, `Two thirds <strong>of</strong> two thirds: “of” means multiply here. This is how it works with fractions:<br><strong>top times top:</strong> 2 · 2 = 4<br><strong>bottom times bottom:</strong> 3 · 3 = 9<br>${br(2, 3)} · ${br(2, 3)} = ${br("2 · 2", "3 · 3")} = ${br(4, 9)}`],
  ["2/3 − 2/3", false, "That is 0. But red twice is not impossible."]], dann: () => zeigen("b3", 3000, zeichenBild) });
baumBild($("b4"), { ...B21, hell: [0], enden: [[4, 9]] });
$("heft-1").innerHTML = heftSchritte([
  ["Write down what you are looking for.", "P(red, red) = ?"],
  ["Find the path in the tree. Read the numbers on its branches.", `1st draw: ${br(2, 3)}, 2nd draw: ${br(2, 3)}`],
  ["Multiply them: top times top, bottom times bottom.", `${br(2, 3)} · ${br(2, 3)} = ${br("2 · 2", "3 · 3")} = ${br(4, 9)}`],
  ["Divide the top by the bottom if you need a percent. “≈” means about, because it is rounded.", "4 ÷ 9 ≈ 0.44 = 44%"]]);
const B37 = baumZahlen(3, 7, true), nurPfad = (b, i) => ({ eins: b.eins.map((x, k) => k === i >> 1 ? x : null), zwei: b.zwei.map((x, k) => k === i ? x : null), hell: [i] });
baumBild($("b5"), { ...nurPfad(B37, 1), enden: [null, "?"] });
chance($("a-b5"), { frage: "What is P(red, blue), the probability of red first, then blue?", wert: .21,
  ok: `${br(3, 10)} · ${br(7, 10)} = ${br(21, 100)} = 21%.`, dann: () => baumBild($("b5"), { ...B37, hell: [1], enden: [null, [21, 100]] }),
  fehler: [{ wert: 1, text: "You added. 1 means certain, but red first, then blue does not always happen. Along a path you multiply." }, { wert: .5, text: "Did you add the tops and the bottoms? Along a path you multiply." }, { wert: 2.1, text: "The top is right: 3 · 7 = 21. You have to multiply the bottoms too: 10 · 10." }, { wert: 1.05, text: "The top is right: 3 · 7 = 21. But the bottom is 10 · 10, not 10 + 10." }, { wert: .09, text: "That would be red twice. The question asks for red first, then blue." }, { wert: .49, text: "That would be blue twice. The question asks for red first, then blue." }, { wert: .42, text: "You also counted blue–red. The question here asks only for red first, then blue." }],
  sonst: "Multiply the two numbers on the orange path.", hilfen: [`The path has ${br(3, 10)} and ${br(7, 10)}.`, "Top times top: 3 · 7 = 21. Bottom times bottom: 10 · 10 = 100.", `${br(21, 100)}, which is 0.21 or 21%.`] });
const B31 = baumZahlen(3, 1, true); baumBild($("b6"), B31);
const summeOffen = () => { const add = malen($("b6"), 480); baum(add, { ...B31, hell: [1, 2] }); add(schrift([360, 446], "both paths together: ?", "t-z")); };
pfadeTippen($("a-b6"), $("b6"), B31, [1, 2],
  { frage: "How likely is it to draw one red and one blue marble?", wert: 6 / 16,
  ok: `Red–Blue: ${br(3, 4)} · ${br(1, 4)} = ${br(3, 16)}. Blue–Red: ${br(1, 4)} · ${br(3, 4)} = ${br(3, 16)}. Together ${alles(6, 16)}. Both have 16 on the bottom. Then you add only the tops: 3 + 3.<span class="merksatz">Rule 2: If several paths fit, add their results.</span>`,
  fehler: [{ wert: 3 / 16, text: "3/16 is only one path. The other path fits too. Did you add both and get 6/32? The 16 on the bottom stays the same." }, { wert: 9 / 256, text: "Multiply along each path by itself. Then add the two results, because either path gives you what you want." }, { wert: 9 / 16, text: "That is Red–Red. We want Red–Blue and Blue–Red." }, { wert: 10 / 16, text: "That is Red–Red and Blue–Blue together. We want the other two paths." }, { wert: 1, text: "Did you add 3/4 + 1/4? Along a path you multiply." }, { wert: .5, text: "2 of 4 ends fit, but the ends are not equally likely. Work out each path." }],
  sonst: "First work out each of the two paths. Both fit, so you add them.", hilfen: [`Red–Blue: ${br(3, 4)} · ${br(1, 4)} = ${br(3, 16)}.`, `Blue–Red: ${br(1, 4)} · ${br(3, 4)} = ${br(3, 16)}.`, `Both paths fit, so add them. Both have 16 on the bottom, and it stays: ${br(3, 16)} + ${br(3, 16)} = ${br(6, 16)}.`] },
  { zwischen: summeOffen, dann: () => { const o = { ...B31, hell: [1, 2], enden: [null, [3, 16], [3, 16]] }; zeigen("b6", 3200, (s, t) => summeBild(s, o, 1, 2, [6, 16], t)); } });
const S42 = misch2(4, 2), S33 = misch2(3, 3); ohneBild($("o1"), S42, "R"); ohneBild($("o3"), S33, "B");
chance($("a-o1"), { frage: "How likely is the second marble to be red too?", wert: .6,
  ok: `One red marble is missing. There are still 5 marbles in the bag, 3 of them red: ${br(3, 5)} = 60%. The top and the bottom are each one less now.`, dann: () => zeigen("o1", 3800, (s, t) => ohneBild(s, S42, "R", t)),
  fehler: [{ wert: 4 / 6, tol: .006, text: "That was the first draw. Now one red marble is missing from the bag. Count again." }, { wert: .5, text: "There are still 3 red ones, that is right. But how many marbles are there in total now?" }, { wert: .8, text: "There are still 5 marbles, that is right. But one red one is out. How many red ones are still inside?" }, { wert: .4, tol: .006, text: "That is the probability of blue. Or did you already multiply both draws? The question asks only about red on the second draw." }, { wert: 3, text: "3 red ones are still inside, that is right. But out of how many marbles? Write it as a fraction." }],
  sonst: "One red marble is out. How many marbles are still in the bag? How many of them are red?", hilfen: ["At the start there were 6 marbles. One is out, so 5 are still inside.", "The marble outside is red. Of the 4 red ones, 3 are still inside.", `3 of 5, so ${br(3, 5)} or 60%.`] });
baumBild($("o2"), { ...baumZahlen(4, 2, false), hell: [0], enden: [[12, 30]] });
$("heft-2").innerHTML = heftSchritte([
  ["1st draw: 4 of 6 marbles are red.", `${br(4, 6)}`],
  ["2nd draw: one red one is missing. Now 3 of 5 marbles are red.", `${br(3, 5)}`],
  ["It is one path, so multiply.", `P(red, red) = ${br(4, 6)} · ${br(3, 5)} = ${br(12, 30)}`],
  ["Simplify if you can: here by 6.", `${br(12, 30)} = ${br(2, 5)} = 40%`]]);
zweiSchritte($("a-o3"), { frage: "The first marble was blue. How likely is the second one to be blue too?", wert: .4, ok: `One blue marble is missing. Of 5 marbles, 2 are still blue: ${br(2, 5)}.`,
  fehler: [{ wert: .5, text: "That was the first draw: 3 of 6. Now one blue marble is missing." }, { wert: .6, text: "One blue marble is out. How many blue ones are still inside?" }, { wert: 1 / 3, text: "2 blue ones are still there, that is right. But how many marbles are left in total?" }, { wert: .25, text: "On the second draw there is one fewer marble in the bag. And for now, the question asks only about the second draw." }], sonst: "How many marbles are still in the bag? How many of them are blue?", hilfen: ["There are still 5 marbles in the bag.", "Of the 3 blue ones, one is out. So 2 are still blue.", `2 of 5: ${br(2, 5)}.`] },
  { frage: "What is P(blue, blue), the probability of two blue marbles?", wert: .2, ok: `${br(3, 6)} · ${br(2, 5)} = ${alles(6, 30)}.`,
  fehler: [{ wert: .25, text: "You worked out ½ · ½. That would be with replacement. Here one blue marble is missing on the second draw." }, { wert: .9, text: "You added. But it is one path: first blue and then blue again. So you multiply." }, { wert: .4, text: "That is only the second draw. The first marble has to be blue too." }, { wert: 5 / 11, text: "You can’t add the tops and the bottoms. Multiply top times top and bottom times bottom." }, { wert: .3, text: "On the second draw only 2 blue marbles are left, not 3." }], sonst: "Multiply the number from the first draw by the number from the second draw.", hilfen: [`1st draw: 3 of 6 marbles are blue, so ${br(3, 6)}. 2nd draw: ${br(2, 5)}.`, "Top times top: 3 · 2 = 6. Bottom times bottom: 6 · 5 = 30.", `${br(6, 30)} = ${br(1, 5)} = 20%.`] },
  { zwischen: () => baumBild($("o3"), { ...nurPfad(baumZahlen(3, 3, false), 3), enden: [null, null, null, "?"] }), dann: () => baumBild($("o3"), { ...baumZahlen(3, 3, false), hell: [3], enden: [null, null, null, [6, 30]] }) });
wurfFolge($("o4"));
auswahl($("a-o4"), { frage: "Is blue more likely than red on the 4th draw now?", antworten: [
  ["Yes, blue is due now", false, "How would the marbles know what came before? Look in the bag: what is in it?"],
  ["No, red is more likely, because red is on a streak", false, "What came before changes nothing about the bag. Look inside: how many red ones and how many blue ones are in it?"],
  ["No, both are equally likely", true, `There are still 2 red and 2 blue marbles in the bag: ${br(2, 4)} = 50% for each color. Chance has no memory.<br>Without replacement it is different. Then marbles are missing from the bag, and so the fractions change.`]] });
vierWuerfe($("m1")); gegenBild($("m2"), "?", null);
auswahl($("a-m1"), { frage: "“At least one six” did not happen. What did you roll?", antworten: [
  ["Exactly one six", false, "One six is already enough for “at least one”. We want the case where it did not happen."],
  ["Two sixes", false, "Two sixes are also “at least one”. We want the case where it did not happen."],
  ["No six at all", true, "3 of the 4 cases fit “at least one six”. Only one is left: no six on either roll. That is the <strong>complement</strong>. It is easier to work out, because it is only one path."]], dann: () => zeigen("m1", 2600, vierWuerfe) });
zweiSchritte($("a-m2"), { frage: "How likely is it that <u>neither</u> roll is a six?", wert: 25 / 36, ok: `${br(5, 6)} · ${br(5, 6)} = ${br(25, 36)}. That is how often no six comes up at all.`,
  fehler: [{ wert: 5 / 6, text: "That is only one roll. No six may come up on either roll. So multiply." }, { wert: 1 / 36, text: "That is two sixes. We want no six on either roll." }, { wert: 2 / 3, text: "Did you subtract 1/6 twice? Work out 5/6 · 5/6." }, { wert: 10 / 6, tol: .01, text: "It can’t be more than 1. Along a path you multiply." }, { wert: 1 / 6, text: "That is a six on one roll. On how many of the 6 sides is it not a six?" }], sonst: "On one roll, 5 of 6 sides are not a six. That has to happen twice.", hilfen: [`One roll: 1, 2, 3, 4 and 5 are not a six. That is 5 of 6 sides, so ${br(5, 6)}.`, `That has to happen on both rolls: ${br(5, 6)} · ${br(5, 6)}.`, `5 · 5 = 25 and 6 · 6 = 36, so ${br(25, 36)}.`] },
  { frage: "Then how likely is <u>at least one</u> six?", wert: 11 / 36, ok: `1 − ${br(25, 36)} = ${br(36, 36)} − ${br(25, 36)} = ${br(11, 36)} ≈ 31%.`,
  fehler: [{ wert: 25 / 36, text: "That is the probability of no six. We want what is missing to make 1." }, { wert: 1 / 3, text: "Did you add 1/6 + 1/6? Then a six would be certain in 6 rolls. That is not true. Work out 1 minus “no six”." }, { wert: 1 / 36, text: "That is two sixes. But one is already enough." }, { wert: 10 / 36, text: "That is exactly one six. Two sixes count too." }], sonst: "Both together make 1. Take “no six” away from it.", hilfen: ["No six or at least one: one of the two happens for sure. Together that is 1, so 100%.", `1 is the same as ${br(36, 36)}.`, `${br(36, 36)} − ${br(25, 36)} = ${br(11, 36)}.`] },
  { zwischen: () => gegenBild($("m2"), [25, 36], "?"), dann: () => zeigen("m2", 3400, wurfTabelle) });
const RBG = ["R", "B", "G"], K3 = [132, 360, 588], E3 = [...Array(9)].map((_, i) => 56 + i * 76), GLEICH3 = [0, 4, 8];
function baum3(svg, { eins = [], zwei = [], hell = [], enden = [], nur1 = false } = {}) {
  const add = malen(svg, enden.length ? 548 : nur1 ? 250 : 448), an1 = i => hell.some(h => Math.floor(h / 3) === i), weg = (a, b, an) => add(linie(a, b, { stroke: an ? "var(--klein)" : "var(--leise)", "stroke-width": an ? 10 : 4 }));
  const zahlAn = (p, b, an) => b && bruchBild(add, p, ...(b === "?" ? ["?", ""] : b), { kl: an ? ["t-klein", "t-klein"] : ["", ""] });
  for (const an of [false, true]) { K3.forEach((x, i) => an1(i) === an && weg([360, 26], [x, 190], an)); if (!nur1) E3.forEach((x, i) => hell.includes(i) === an && weg([K3[Math.floor(i / 3)], 190], [x, 414], an)); }
  add(el("circle", { cx: 360, cy: 26, r: 10, fill: "var(--text)" }));
  K3.forEach((x, i) => zahlAn([360 + (x - 360) * .56, 112], eins[i], an1(i))); if (!nur1) E3.forEach((x, i) => { const k = K3[Math.floor(i / 3)]; zahlAn([k + (x - k) * .66, 316], zwei[i], hell.includes(i)); });
  K3.forEach((x, i) => kugel(add, x, 190, 30, RBG[i])); if (!nur1) E3.forEach((x, i) => kugel(add, x, 414, 26, RBG[i % 3]));
  add(schrift([2, 62], "draw 1", "", "start")); if (!nur1) add(schrift([2, 244], "draw 2", "", "start")); enden.forEach((b, i) => zahlAn([E3[i], 494], b, true));
}
function baum3Zahlen(k, zurueck = false) { const n = k[0] + k[1] + k[2], w = zurueck ? 0 : 1; return { eins: k.map(x => [x, n]), zwei: k.flatMap((_, i) => k.map((x, j) => [i === j ? x - w : x, n - w])) }; }
const misch3 = k => { const a = [], da = [...k], n = k[0] + k[1] + k[2]; for (let i = 1; i <= n; i++) { let b = 0; [1, 2].forEach(j => { if (k[j] * i / n - (k[j] - da[j]) > k[b] * i / n - (k[b] - da[b])) b = j; }); da[b]--; a.push(RBG[b]); } return a; };
function kette(ziel, liste, i = 0, war = "") {
  const s = liste[i], ende = i === liste.length - 1, { zaehl, nach, ...o } = s;
  (zaehl ? anzahl : chance)(ziel, { ...o, frage: `Step ${i + 1} of ${liste.length}: ${s.frage}`, offen: !ende, dann: () => { nach && nach(); if (ende) return; kette(ziel, liste, i + 1, s.ok); inSicht(ziel); ziel.querySelector("input").focus({ preventScroll: true }); } });
  if (war) ziel.querySelector(".aufgabe").insertAdjacentHTML("afterbegin", `<p class="war"><strong>Correct.</strong> ${war}</p>`);
}
const D532 = baum3Zahlen([5, 3, 2]), einzeln = i => D532.zwei.map((b, k) => k < i ? null : k === i ? "?" : null);
{ const add = malen($("d1"), 290); beutel(add, 150, 142, 240, 235, misch3([5, 3, 2])); ["5 red", "3 blue", "2 green"].forEach((t, i) => add(schrift([310, 82 + i * 54], t, "", "start"))); add(el("circle", { cx: 580, cy: 54, r: 10, fill: "var(--text)" })); add(schrift([580, 20], "Tree")); add(gross([580, 130], "?", "t-z")); }
kette($("a-d1"), [
  { zaehl: true, frage: "How many branches leave the dot on the 1st draw?", einheit: "branches", wert: 3, ok: "There are three colors, so three branches: red, blue and green.", nach: () => baum3($("d1"), { nur1: true }),
    fehler: [{ wert: 10, text: "10 marbles is right. But all marbles of the same color share one branch." }, { wert: 2, text: "There were two branches with two colors. Count how many colors are in the bag now." }, { wert: 9, text: "The whole tree has 9 ends. First we only want the 1st draw." }], sonst: "Each color gets a branch. How many colors are in the bag?", hilfen: ["There are red, blue and green in the bag.", "Three colors, so 3 branches."] },
  { zaehl: true, frage: "On the 2nd draw, each of the three marbles continues. How many ends does the tree have at the very bottom then?", einheit: "ends", wert: 9, ok: "Each of the 3 marbles gets 3 branches again: 3 · 3 = 9 ends.", nach: () => baum3($("d1")),
    fehler: [{ wert: 6, text: "3 + 3 is 6. But three branches start at <strong>each</strong> of the three marbles." }, { wert: 3, text: "3 branches start at one marble. But there are three marbles." }, { wert: 12, text: "12 is all the branches together, top and bottom. We want only the ends at the very bottom." }, { wert: 4, text: "There were 4 ends with two colors. Now there are three colors." }], sonst: "How many branches start at one marble? How many marbles are there?", hilfen: ["After red, you can get red, blue or green. That is 3 ends.", "After blue and after green it is the same: 3 · 3 = 9."] }]);
baum3($("d2"), { zwei: einzeln(3) });
kette($("a-d2"), [
  { frage: "The first marble was blue. Which fraction goes on the branch from blue to red?", wert: 5 / 9, schreib: "Write a fraction with a slash, like 3/4.", ok: `One blue marble is out. Of the 9 marbles in the bag, all 5 red ones are still there: ${br(5, 9)}.`, nach: () => baum3($("d2"), { zwei: D532.zwei.map((b, k) => k === 3 ? b : k === 8 ? "?" : null) }),
    fehler: [{ wert: .5, tol: .006, text: "That was the 1st draw. Now one marble is out. How many are still in the bag?" }, { wert: 4 / 9, text: "The marble outside is blue, not red. So how many red ones are still there?" }, { wert: .4, text: "A blue marble is out. All the red ones are still there, but there is one fewer marble in total." }, { wert: 3 / 9, text: "The branch goes from blue <strong>to red</strong>. Count the red marbles." }, { wert: 2 / 9, text: "That is the branch from blue to blue. The question asks about red." }, { wert: .3, text: "That is the 1st draw: 3 of 10 marbles are blue. The question asks about the 2nd draw, from blue to red." }, { wert: 5, text: "5 red ones are still there, that is right. But out of how many marbles? Write it as a fraction." }, { wert: 15 / 90, tol: .003, text: "You multiplied both draws. Only the 2nd draw goes on this branch." }],
    sonst: "How many marbles are still in the bag? How many of them are red?", hilfen: ["One blue one is out. There are still 9 marbles.", "All 5 red ones are still there.", `5 of 9: ${br(5, 9)}.`] },
  { frage: "The first marble was green. Which fraction goes on the branch from green to green?", wert: 1 / 9, schreib: "Write a fraction with a slash, like 3/4.", ok: `Of the 2 green ones, one is out: ${br(1, 9)}. Now compare all the fractions with your paper. You can check yourself like this: the three fractions at one marble always add up to 1.`, nach: () => baum3($("d2"), D532),
    fehler: [{ wert: .2, tol: .003, text: "That was the 1st draw. Now one green marble is out." }, { wert: 2 / 90, text: "You multiplied both draws. Only the 2nd draw goes on this branch." }, { wert: 2 / 9, text: "There are only 9 marbles left, that is right. But one green one is already out." }, { wert: .1, tol: .004, text: "One green one is still there, that is right. But how many marbles are there in total?" }, { wert: 1, text: "1 green one is still there, that is right. But out of how many marbles? Write it as a fraction." }],
    sonst: "How many green marbles are still in the bag? How many marbles are there in total?", hilfen: ["One marble is out, so 9 are still there.", "The marble outside is green. Of 2 green ones, 1 is still there.", `1 of 9: ${br(1, 9)}.`] }]);
baum3($("d3"), D532);
kette($("a-d3"), [
  { zaehl: true, frage: "How many of the 9 paths fit?", einheit: "paths", wert: 3, ok: "Three paths fit: Red–Red, Blue–Blue and Green–Green.", nach: () => baum3($("d3"), { ...D532, hell: GLEICH3 }),
    fehler: [{ wert: 1, text: "It does not matter which color it is. Two blue ones or two green ones are fine too." }, { wert: 2, text: "There are three colors. Each one can come up twice." }, { wert: 6, text: "On 6 paths the colors are different. We want the other ones." }, { wert: 9, text: "On Red–Blue the colors are different. Count only paths with two matching colors." }], sonst: "Follow each path from top to bottom. Do both marbles have the same color?", hilfen: ["Red–Red fits. Look at blue and at green too.", "Red–Red, Blue–Blue and Green–Green: 3 paths."] },
  { frage: "How likely are two marbles of the same color?", wert: 28 / 90, ok: `Red–Red: ${br(5, 10)} · ${br(4, 9)} = ${br(20, 90)}<br>Blue–Blue: ${br(3, 10)} · ${br(2, 9)} = ${br(6, 90)}<br>Green–Green: ${br(2, 10)} · ${br(1, 9)} = ${br(2, 90)}<br>Together ${alles(28, 90)}. With three colors, the same rules apply as with two.`, nach: () => baum3($("d3"), { ...D532, hell: GLEICH3, enden: D532.zwei.map((b, i) => i % 4 ? null : [[20, 90], [6, 90], [2, 90]][i / 4]) }),
    fehler: [{ wert: 1 / 3, tol: .004, text: "3 of 9 paths fit, but the paths are not equally likely. Work out each path." }, { wert: 20 / 90, text: "That is only Red–Red. Blue–Blue and Green–Green are still missing." }, { wert: 26 / 90, tol: .003, text: "Green–Green is still missing." }, { wert: .38, tol: .0049, text: "That would be with replacement. Here the first marble stays out." }, { wert: 38 / 90, text: "The bottom is right: 10 · 9 = 90. But on the top, one marble of that color is also missing on the second draw." }, { wert: 16 / 9, tol: .01, text: "You added along the paths. Along a path you multiply. Only then do you add the three paths." }, { wert: 62 / 90, text: "Those are two different colors. We want two matching ones." }, { wert: 28 / 270, text: "All three have 90 on the bottom. When you add, the 90 stays." }],
    sonst: "Work out the three orange paths one by one: multiply each time. Then add the three results.", hilfen: [`Red–Red: ${br(5, 10)} · ${br(4, 9)} = ${br(20, 90)}. Do the same for Blue–Blue and Green–Green.`, `Blue–Blue: ${br(3, 10)} · ${br(2, 9)} = ${br(6, 90)}. Green–Green: ${br(2, 10)} · ${br(1, 9)} = ${br(2, 90)}.`, `The bottom stays 90: ${br(20, 90)} + ${br(6, 90)} + ${br(2, 90)} = ${br(28, 90)}.`] }]);
function wortBaum(svg, { w = ["rain", "dry", "bus", "bike"], eins, zwei, hell = [], enden = [], ganz, gz = "" }) {
  const add = malen(svg, 540), an1 = i => hell.some(h => h >> 1 === i), weg = (a, b, an) => add(linie(a, b, { stroke: an ? "var(--klein)" : "var(--leise)", "stroke-width": an ? 10 : 4 }));
  const tafel = (x, y, t, b) => { add(el("rect", { x: x - b / 2, y: y - 27, width: b, height: 54, rx: 12, fill: "var(--papier)", stroke: "var(--text)", "stroke-width": 3 })); add(schrift([x, y], t)); };
  const am = (x, y, t, an) => { if (!t) return; const b = t.length * 18 + 18; add(el("rect", { x: x - b / 2, y: y - 23, width: b, height: 46, rx: 8, fill: "var(--papier)" })); add(/^[?x]$/.test(t) ? gross([x, y], t, "t-z") : schrift([x, y], t, an ? "t-klein" : "")); };
  for (const an of [false, true]) { [0, 1].forEach(i => an1(i) === an && weg([360, 24], [KNOTEN[i], 180], an)); ENDE.forEach((x, i) => hell.includes(i) === an && weg([KNOTEN[i >> 1], 180], [x, 350], an)); }
  add(el("circle", { cx: 360, cy: 24, r: 10, fill: "var(--text)" })); [0, 1].forEach(i => am([262, 458][i], 96, eins[i], an1(i))); ENDE.forEach((x, i) => am((x + KNOTEN[i >> 1]) / 2, 268, zwei[i], hell.includes(i)));
  [0, 1].forEach(i => tafel(KNOTEN[i], 180, w[i], 170)); ENDE.forEach((x, i) => tafel(x, 350, w[2 + i % 2], 110)); enden.forEach((t, i) => t && add(/\?/.test(t) ? schrift([ENDE[i * 2], 416], t, "t-z") : schrift([ENDE[i * 2], 416], t, "t-klein"))); add(schrift([360, 496], ganz, gz));
}
const LEA = { eins: ["40%", "60%"], zwei: ["75%", "25%", "?", null], hell: [0, 2], ganz: "both ways to the bus: 42%" }, lea = (o = {}) => wortBaum($("d4"), { ...LEA, ...o });
lea({ enden: ["?"] });
kette($("a-d4"), [
  { prozent: true, frage: "How likely is it on a school day that it rains <u>and</u> Lea takes the bus?", wert: .3, ok: "0.4 · 0.75 = 0.3. On 30% of school days it rains and she takes the bus.", nach: () => lea({ enden: ["30%", "?"] }),
    fehler: [{ wert: 1.15, text: "You added. Along a path you multiply." }, { wert: .75, text: "75% counts only for the rainy days. But it does not rain every day." }, { wert: .4, text: "That is how often it rains. On some rainy days she rides her bike." }, { wert: .1, text: "That is rain and bike. The question asks about the bus." }, { wert: .12, text: "That is dry and bus. The question first asks about rain and bus." }, { wert: .2, text: "The question here asks only about the left path first: rain and bus." }], sonst: "Multiply the two numbers on the left orange path.", hilfen: ["The path has 40% and 75%. As decimals: 0.4 and 0.75.", "0.4 · 0.75 = 0.3, which is 30%."] },
  { prozent: true, frage: "Altogether she takes the bus on 42% of the days. How much is left for “dry <u>and</u> bus”?", wert: .12, ok: "42% − 30% = 12%. On 12% of school days it is dry and she takes the bus.", nach: () => lea({ enden: ["30%", "12%"] }),
    fehler: [{ wert: .72, text: "You added. The 42% is already both paths together." }, { wert: .6, text: "That is how often it is dry. But then she usually rides her bike." }, { wert: .58, text: "That is all the days with the bike." }], sonst: "The two ways to the bus add up to 42%. You already know one of them.", hilfen: ["The left path has 30%. Together it is 42%.", "42 − 30 = 12."] },
  { prozent: true, frage: "Which number goes on the branch from “dry” to “bus”?", wert: .2, ok: "0.6 · 0.2 = 0.12. On dry days she takes the bus with probability 20%.", nach: () => lea({ zwei: ["75%", "25%", "20%", "80%"], enden: ["30%", "12%"] }),
    fehler: [{ wert: .12, text: "12% is the whole path. We want the number on the lower branch. 60% times that number gives 12%." }, { wert: .072, tol: .3, text: "You multiplied again. We want the number that gives exactly 0.12 when multiplied by 0.6. So divide." }, { wert: .7, text: "You divided 42% by 60%. But the 42% also includes the rainy days. Take only the 12%." }, { wert: .3, text: "40% belongs to rain. This path has 60% at the top, so you divide by 0.6." }, { wert: .8, text: "That is the branch to the bike. We want the branch to the bus." }, { wert: .02, tol: .1, text: "Check the decimal point: 0.6 · 0.02 is only 0.012." }], sonst: "The top of the path has 0.6. 0.6 times the number you want gives 0.12.", hilfen: ["0.6 · ? = 0.12. Working backward means dividing.", "0.12 ÷ 0.6 = 0.2, which is 20%."] }]);
wortBaum($("d5"), { ...LEA, zwei: ["75%", "25%", "x", null], enden: ["0.4 · 0.75", "0.6 · x"] });
$("heft-3").innerHTML = heftSchritte([
  ["The two ways to the bus add up to 42%.", "0.4 · 0.75 + 0.6 · x = 0.42"],
  ["Work out the path you know.", "0.3 + 0.6 · x = 0.42"],
  ["Subtract it from both sides.", "0.6 · x = 0.12"],
  ["Divide by 0.6.", "x = 0.2 = 20%"],
  ["Check your answer.", "0.3 + 0.6 · 0.2 = 0.42"]]);
ampelBild($("a1"));
{ const z = $("a-a1"), wahlen = [["0.6 + 0.5", "That would be 1.1, so 110%, more than certain. And being lucky twice happens less often than being lucky once."], ["0.6 · 0.5", null], ["0.6 − 0.5", "The difference only tells you which light is green more often. Both should be green, one after the other."]];
  z.innerHTML = '<div class="aufgabe"><p>Step 1 of 2: Which calculation tells you how likely it is that <u>both</u> are green?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>'; const aus = z.querySelector(".antwort");
  wahlen.forEach(([t, r]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; z.querySelector(".auswahl").append(b); b.onclick = () => { if (r) { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${r}</p>`; return inSicht(aus); }
    chance(z, { frage: "Step 2 of 2: How likely is it that both lights are green?", wert: .3, ok: `0.6 · 0.5 = 0.3 = 30%. On 100 school days you get through the first light on about 60 days. On half of those, so on 30, the second one is green too.`, dann: () => zeigen("a1", 3300, ampelBild),
      fehler: [{ wert: 3, text: "3 is more than certain. 6 · 5 = 30, and then two decimal places: 0.30." }, { wert: .03, text: "Almost. 6 · 5 = 30. Then two decimal places: 0.30." }, { wert: 1.1, text: "It can’t be more than 1. Multiply, don’t add." }, { wert: .2, text: "That is both red. The question asks for both green." }, { wert: .55, text: "That is halfway between 60% and 50%. But being lucky twice happens less often than being lucky once." }, { wert: .7, text: "That is: you have to stop at least once. The question asks for both green." }],
      sonst: "Work out 0.6 · 0.5. That is half of 0.6.", hilfen: ["60% is 0.6. 50% is 0.5.", "0.5 means half. So half of 0.6.", "0.6 · 0.5 = 0.3, which is 30%."] });
    z.querySelector(".aufgabe").insertAdjacentHTML("afterbegin", '<p class="war"><strong>Correct.</strong> First one has to be green, then the other one too: one path, so multiply.</p>'); inSicht(z); z.querySelector("input").focus({ preventScroll: true }); }; }); }
const KENNT = "Chance has no memory.", farbig = (r, b) => [[`${r} red`, ""], [`${b} blue`, ""]], ART = z => [z ? "with replacement" : "without replacement", "t-gross"];
const inh = (r, b) => `There are ${r} red and ${b} blue marbles in the bag, all the same size. You draw`;
const ZUR = z => z ? "You put the first marble back." : "You do not put the first marble back.";
function zufBeutel(summen) { const n = wuerfel(summen), r = 2 + zuf(n - 3); return [n, r, n - r]; }
const beutelLabel = (r, b, z) => `A bag with ${r} red and ${b} blue marbles, ${z ? "with" : "without"} replacement.`;
const BEKANNT = ["4-2", "3-3", "6-4", "3-2"];
function neuerBeutel(summen, z) { let a; do a = zufBeutel(summen); while (!z && BEKANNT.includes(a[1] + "-" + a[2])); return a; }
function beide(z) {
  const [n, r, b] = neuerBeutel(z ? [5, 10] : [5, 6, 7, 8, 10], z), rot = Math.random() < .5, k = rot ? r : b, a = n - k, k2 = z ? k : k - 1, n2 = z ? n : n - 1, p = k * k2 / (n * n2), f = rot ? "red" : "blue";
  return { zahl: [n, k, f], bild: (s, eins) => beutelBild(s, misch2(r, b), [...farbig(r, b), ART(z), [eins ? `1st marble ${f}: ?` : `both ${f}: ?`, "t-z"]]), label: beutelLabel(r, b, z), text: `${inh(r, b)} twice without looking. ${ZUR(z)}`, chance: true,
    vor: { chance: true, frage: `Step 1 of 2: How likely is the first marble to be ${f}?`, wert: k / n, ok: `On the first draw, ${k} of ${n} marbles are ${f}: ${br(k, n)}.`, fehler: [{ wert: k / a, text: "You divide by all the marbles, not only by the other color." }, { wert: a / n, text: `That is the other color. The question asks about ${f}.` }, { wert: k, text: `${k} marbles are ${f}. But out of how many? Write it as a fraction.` }], sonst: `How many marbles are ${f}? How many are there in total?`, hilfen: [`There are ${r} + ${b} = ${n} marbles in total.`, `${k} of them are ${f}: ${br(k, n)}.`] },
    frage: `How likely is it that both marbles are ${f}?`, wert: p, ok: `${br(k, n)} · ${br(k2, n2)} = ${alles(k * k2, n * n2)}.`, danach: s => baumBild(s, { ...baumZahlen(r, b, z), hell: [rot ? 0 : 3], enden: rot ? [[k * k2, n * n2]] : [null, null, null, [k * k2, n * n2]] }),
    fehler: [{ wert: z ? k * (k - 1) / (n * (n - 1)) : k * k / (n * n), text: z ? "You worked it out without replacement. But here the first marble goes back into the bag." : "On the second draw one marble is missing. So the numbers on top and on the bottom change." }, { wert: k / n + k2 / n2, text: "You added. Along a path you multiply." }, { wert: k / n, text: "That is only the first draw. The second marble has to fit too." }, { wert: k * k2 / n, text: "You have to multiply the bottoms too." }, ...(z ? [] : [{ wert: k * k / (n * n2), text: `On the second draw there is also one fewer ${f} marble.` }, { wert: k * k2 / (n * n), text: "On the second draw there are also fewer marbles in total." }])],
    sonst: "It is one path: multiply the number from the first draw by the number from the second draw.", hilfen: [`1st draw: ${br(k, n)}.`, z ? `The marble goes back. 2nd draw: ${br(k, n)} again.` : `One ${f} marble is missing. 2nd draw: ${br(k2, n2)}.`, `${br(k, n)} · ${br(k2, n2)} = ${br(k * k2, n * n2)}.`] };
}
const NIMM = {
  mit: () => beide(true), ohne: () => beide(false),
  rueck() {
    const k = wuerfel([2, 3, 4, 6, 7]), q = k * k;
    return { zahl: [k], bild: (s, eins) => { const add = malen(s, 330); rad(add, 170, 178, 125, [...Array(10)].map(() => ({ teil: .1, art: "n" }))); [["10 equal sections", "t-gross"], [`2 wins: ${q}%`, "t-klein"], [eins ? "1 win: ?" : "winning sections: ?", "t-z"]].forEach(([t, c], i) => add(schrift([330, 110 + i * 62], t, c, "start"))); }, label: `A spinner with 10 equal sections. Win twice: ${q} percent. The number of winning sections is missing.`,
      text: `This time it is the other way around: a spinner has 10 equal sections. You spin 2 times. P(win, win) is ${q}%, which is ${q}/100.`,
      vor: { chance: true, frage: "Step 1 of 2: How likely is a win if you spin only once?", wert: k / 10, ok: `${br(k, 10)} · ${br(k, 10)} = ${br(q, 100)}. With one spin it is ${br(k, 10)}.`, fehler: [{ wert: q / 200, text: "It is not half. Along a path you multiply: which number times itself gives this?" }, { wert: q / 100, text: "That is two wins. One win is more likely." }], sonst: `Which fraction times itself gives ${q}/100?`, hilfen: [`The probability is the same on both spins. We want a fraction that gives ${br(q, 100)} when multiplied by itself.`, `Top: ${k} · ${k} = ${q}. Bottom: 10 · 10 = 100.`, `So ${br(k, 10)}.`] },
      frage: "How many of the 10 sections are winning sections?", einheit: "sections", wert: k, ok: `${br(k, 10)} means: ${k} of 10 sections. Check: ${br(k, 10)} · ${br(k, 10)} = ${br(q, 100)} = ${q}%.`, fehler: [{ wert: q, text: "The spinner does not have that many sections, or you would win almost every time. The percent is for two spins." }, { wert: q / 10, text: `${q}% is for two wins. First go back to one spin.` }, { wert: 10 - k, text: "Those are the sections that don’t win." }],
      sonst: "Which number times itself gives the top of the fraction?", hilfen: [`We want a fraction that gives ${br(q, 100)} when multiplied by itself.`, `${k} · ${k} = ${q} and 10 · 10 = 100, so ${br(k, 10)}.`, `${k} of 10 sections.`] };
  },
  egal() {
    const z = Math.random() < .5, [n, r, b] = neuerBeutel([5, 6, 8, 10], z), m = z ? n : n - 1, e = r * b, u = n * m, p = 2 * e / u;
    return { zahl: [n, r, z], bild: s => beutelBild(s, misch2(r, b), [...farbig(r, b), ART(z), ["red and blue: ?", "t-z"]]), label: beutelLabel(r, b, z), text: `${inh(r, b)} twice without looking. ${ZUR(z)} You want one red one and one blue one. It does not matter which comes first.`, chance: true, frage: "How likely is that?", wert: p,
      ok: `Red–Blue: ${br(r, n)} · ${br(b, m)} = ${br(e, u)}. Blue–Red: ${br(b, n)} · ${br(r, m)} = ${br(e, u)}. Together: ${alles(2 * e, u)}.`, danach: s => baumBild(s, { ...baumZahlen(r, b, z), hell: [1, 2], enden: [null, [e, u], [e, u]] }),
      fehler: [{ wert: e / u, text: "That is only one path. Red–Blue and Blue–Red both fit. When you add, the number on the bottom stays the same." }, { wert: 1 - p, text: "Those are two matching colors. We want two different ones." }, { wert: 2 * e / (n * (z ? n - 1 : n)), text: z ? "The first marble goes back. On the second draw there are just as many marbles again." : "The first marble stays out. On the second draw there is one fewer marble." }, { wert: .5, text: "The 4 paths are not equally likely. Work out the two that fit." }, { wert: e * e / (u * u), text: "Different paths are added, not multiplied." }],
      sonst: "Two paths fit: Red–Blue and Blue–Red. Work out both, then add.", hilfen: [`Red–Blue: ${br(r, n)} · ${br(b, m)} = ${br(e, u)}.`, `Blue–Red: ${br(b, n)} · ${br(r, m)} = ${br(e, u)}.`, `${br(e, u)} + ${br(e, u)} = ${br(2 * e, u)}.`] };
  },
  mindestens() {
    const [o, u] = wuerfel([[1, 2], [1, 4], [1, 5], [2, 5], [1, 10], [3, 10], [4, 10]]), g = u - o, p = 1 - g * g / (u * u);
    return { zahl: [o, u], bild: s => { const add = malen(s, 330); rad(add, 170, 178, 125, [...Array(u)].map((_, i) => ({ teil: 1 / u, art: i < o ? "g" : "n" }))); [[`win: ${o} of ${u}`, "t-klein"], ["spin 2 times", "t-gross"], ["at least 1: ?", "t-z"]].forEach(([t, c], i) => add(schrift([330, 110 + i * 62], t, c, "start"))); }, label: `A spinner with ${u} equal sections, ${o} of them winning. It is spun twice.`,
      text: `A spinner has ${u} equal sections. ${o === 1 ? "1 section wins" : `${o} sections win`}. You spin 2 times.`, chance: true, frage: "How likely are you to win at least once?", wert: p, ok: `No win on either spin: ${br(g, u)} · ${br(g, u)} = ${br(g * g, u * u)}. Subtract that from 1: ${alles(u * u - g * g, u * u)}.`,
      fehler: [{ wert: 2 * o / u, text: "Did you add the two wins? Then you count “two wins” twice. Work out 1 minus “no win”." }, { wert: g * g / (u * u), text: "That is: no win on either spin. Now subtract it from 1." }, { wert: o * o / (u * u), text: "That is two wins. But one is already enough." }, { wert: 2 * o * g / (u * u), text: "That is exactly one win. Two wins count too." }, { wert: o / u, text: "That is for one spin. But you spin 2 times." }],
      sonst: "First work out the complement: no win on either spin.", hilfen: [`No win on one spin: ${br(g, u)}.`, `No win on either spin: ${br(g, u)} · ${br(g, u)} = ${br(g * g, u * u)}.`, `1 − ${br(g * g, u * u)} = ${br(u * u - g * g, u * u)}.`] };
  },
  drei() {
    const k = wuerfel([[4, 2, 2], [3, 3, 2], [4, 3, 3], [6, 2, 2], [2, 2, 2], [4, 4, 2], [3, 2, 1], [3, 4, 1]]), n = k[0] + k[1] + k[2], u = n * (n - 1), e = k.map(x => x * (x - 1)), s = e[0] + e[1] + e[2], F = ["Red", "Blue", "Green"], da = [0, 1, 2].filter(i => e[i]);
    const pfad = i => `${F[i]}–${F[i]}: ${br(k[i], n)} · ${br(k[i] - 1, n - 1)} = ${br(e[i], u)}`, plus = da.map(i => br(e[i], u)).join(" + ");
    return { zahl: k, bild: v => beutelBild(v, misch3(k), [[`${k[0]} red`, ""], [`${k[1]} blue`, ""], [`${k[2]} green`, ""], ART(false), ["two matching: ?", "t-z"]]), label: `A bag with ${k[0]} red, ${k[1]} blue and ${k[2]} green marbles, without replacement.`,
      text: `There are ${k[0]} red, ${k[1]} blue and ${k[2]} green ${k[2] === 1 ? "marble" : "marbles"} in the bag, all the same size. You draw twice without looking. ${ZUR(false)} First draw the tree.`, chance: true, frage: "How likely are two marbles of the same color?", wert: s / u,
      ok: `${da.map(pfad).join("<br>")}<br>Together ${alles(s, u)}.`, danach: v => baum3(v, { ...baum3Zahlen(k), hell: da.map(i => i * 4), enden: [...Array(9)].map((_, i) => i % 4 || !e[i / 4] ? null : [e[i / 4], u]) }),
      fehler: [{ wert: 1 / 3, text: "Did you just count the paths? That is not enough, because they are not all equally likely. Work out each path that fits. On the second draw one marble is missing." }, { wert: da.reduce((x, i) => x + k[i] / n + (k[i] - 1) / (n - 1), 0), text: "You added along the paths. Along a path you multiply. Only then do you add the paths." }, { wert: (k[0] ** 2 + k[1] ** 2 + k[2] ** 2) / (n * n), text: "That would be with replacement. Here one marble is missing on the second draw." }, { wert: (k[0] ** 2 + k[1] ** 2 + k[2] ** 2) / u, text: "The bottom is right. But on the top, one marble of that color is also missing on the second draw." }, { wert: 1 - s / u, text: "Those are two different colors. We want two matching ones." }, ...da.map(i => ({ wert: e[i] / u, text: `That is only ${F[i]}–${F[i]}. Other colors can come up twice too.` }))],
      sonst: "Work out each path with two matching colors. Then add the results.", hilfen: [`${pfad(0)}. Do the same for the other colors.${k[2] === 1 ? " Two greens are not possible, there is only one green marble." : ""}`, `${da.slice(1).map(pfad).join(". ")}.`, `${plus} = ${br(s, u)}.`] };
  },
  fehlt() {
    let a, q, p; do { a = wuerfel([2, 3, 4, 5, 6, 8]); q = wuerfel([5, 6, 7, 8, 9]); p = wuerfel([1, 2, 3, 4]); } while (p === 10 - q || a === 4 && p === 2);
    const c = 10 - a, eins = a * q, zwei = c * p, g = eins + zwei, k = x => zahl(x / 10), kk = x => zahl(x / 100), bild = o => v => wortBaum(v, { eins: [`${a}0%`, `${c}0%`], zwei: [`${q}0%`, `${10 - q}0%`, "?", null], hell: [0, 2], ganz: `both ways to the bus: ${g}%`, ...o });
    return { zahl: [a, q, p], bild: bild(), label: `Tree diagram. Rain ${a}0 percent, dry ${c}0 percent. If it rains, bus ${q}0 percent. In dry weather, bus question mark. Both ways to the bus together ${g} percent.`,
      text: `Tom takes the bus or rides his bike. It rains on ${a}0% of school days. When it rains, he takes the bus with probability ${q}0%. Altogether he takes the bus on ${g}% of school days.`, chance: true, frage: "What is the probability that he takes the bus when it is dry?", wert: p / 10,
      ok: `Rain and bus: ${k(a)} · ${k(q)} = ${kk(eins)}. That leaves ${kk(g)} − ${kk(eins)} = ${kk(zwei)} for “dry and bus”. Then ${kk(zwei)} ÷ ${k(c)} = ${k(p)}, so ${p}0%.`, danach: bild({ zwei: [`${q}0%`, `${10 - q}0%`, `${p}0%`, `${10 - p}0%`], enden: [`${eins}%`, `${zwei}%`] }),
      fehler: [{ wert: zwei / (a * 10), text: `${k(a)} belongs to rain. The path “dry and bus” has ${k(c)} at the top. So divide by ${k(c)}.` }, { wert: zwei / 100, text: `That is the whole path “dry and bus”. We want only the lower branch. Divide by ${k(c)} too.` }, { wert: eins / 100, text: "That is the other path: rain and bus. Subtract it from the total and then keep going." }, { wert: 1 - p / 10, text: "That is the branch to the bike. We want the branch to the bus." }, { wert: g / 100 / (c / 10), text: `First subtract the path “rain and bus”. Only then divide by ${k(c)}.` }],
      sonst: "First work out the path “rain and bus”. How much is still missing from the total?", hilfen: [`Rain and bus: ${k(a)} · ${k(q)} = ${kk(eins)}.`, `That leaves ${kk(g)} − ${kk(eins)} = ${kk(zwei)} for “dry and bus”.`, `${k(c)} times the number you want gives ${kk(zwei)}. ${kk(zwei)} ÷ ${k(c)} = ${k(p)}, so ${p}0%.`] };
  },
  gedaechtnis() {
    const [n, r, b] = zufBeutel([5, 8, 10]), k = wuerfel([3, 4, 5]), p = b / n;
    return { zahl: [n, r, k], bild: s => beutelBild(s, misch2(r, b), [...farbig(r, b), [`Red came up ${k} times`, ""], ART(true), ["next blue: ?", "t-z"]]), label: `${beutelLabel(r, b, true)} Red came up ${k} times.`, text: `There are ${r} red and ${b} blue marbles in the bag, all the same size. You draw without looking and put the marble back every time. Red came up ${k} times in a row.`, chance: true, frage: "How likely is blue on the next draw?", wert: p, ok: `${KENNT} All ${n} marbles are in the bag again, ${b} of them blue: ${alles(b, n)}.`,
      fehler: [{ wert: 1, text: `It is not certain. ${KENNT}` }, { wert: r / n, text: "That is red. The question asks about blue." }, { wert: b / r, text: "You divide by all the marbles, not only by the red ones." }, { wert: (r / n) ** k * b / n, text: "That would be the whole series from the start. But the reds have already happened. The question asks only about the next draw." }, ...(n > k ? [{ wert: b / (n - k), text: "The marbles you drew are not missing. They went back every time." }] : [])],
      sonst: "Think only about the next draw. What is in the bag now?", hilfen: [`${KENNT} All that counts is what is in the bag now.`, `All the marbles are back inside: ${n}. ${b} of them are blue.`, `${br(b, n)}.`] };
  },
  welche() {
    const [text, r, kurz] = wuerfel([["You roll the same number cube 2 times. You want two sixes.", 0, "roll"], ["You take two candies from a bag without looking and eat them one after the other. You want two cherry ones.", 1, "take a candy"], ["The names of two students in a class are drawn for cleanup duty. Nobody is picked twice. Both should be girls.", 1, "pick a name"], ["You spin a spinner 2 times. You want to win both times.", 0, "spin"], ["You draw a card from a deck, put it back and shuffle. Then you draw another one. You want two hearts.", 0, "draw a card"], ["You draw two cards one after the other and keep both in your hand. You want two hearts.", 1, "draw a card"]]);
    return { zahl: [text], bild: s => { const add = malen(s, 230); [["1.", 62, kurz], ["2.", 164, kurz]].forEach(([n, y, k]) => { add(gross([60, y], n, "t-gross")); add(schrift([110, y], k, "", "start")); add(el("rect", { x: 440, y: y - 34, width: 230, height: 68, rx: 10, fill: "none", stroke: n === "2." ? "var(--z)" : "var(--gross)", "stroke-width": 4, ...(n === "2." ? { "stroke-dasharray": "11 9" } : {}) })); add(schrift([555, y], n === "2." ? "same?" : "fraction", n === "2." ? "t-z" : "t-gross")); }); }, label: `Twice: ${kurz}. Is the fraction the same the second time?`, text,
      frage: "It worked the first time. Which fraction do you use the second time?", wahl: ["The same fraction as the first time", "A different fraction"], r, ok: r ? "What was drawn the first time is missing now. That works like drawing without replacement." : "The second time everything is as it was at the start. That works like drawing with replacement.", falsch: () => r ? "Is everything still there the second time? Or is something missing?" : "Is something missing the second time? Or is everything as it was at the start?" };
  }
};
const PLAN = ["mit", "rueck", "ohne", "egal", "drei", "mindestens", "fehlt", "gedaechtnis", "welche"];
let richtig = 0, nr = 0, fig = null;
function gezaehlt(zaehlt, warum) {
  if (!zaehlt) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `${warum} Try another one. ${richtig} of 3 problems correct.`; return; }
  richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
  if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
}
function wahlUeben(ziel, a) {
  ziel._chance = ziel._chanceWar = false; let daneben = 0;
  ziel.innerHTML = `<div class="aufgabe"><p>${a.frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.querySelector(".antwort");
  a.wahl.forEach((t, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; const ja = i === a.r; aus.className = "antwort " + (ja ? "ok" : "hinweis"); aus.innerHTML = `<p>${ja ? "<strong>Correct.</strong> " + a.ok : a.falsch(i)}</p>`; inSicht(aus);
      if (!ja) return void daneben++; box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; gezaehlt(!daneben, "This one does not count, because you could have guessed."); }; });
}
function ueben() {
  const art = PLAN[nr] || wuerfel(PLAN), alt = fig && String(fig.zahl), gefuehrt = nr < 2; let a; nr++;
  do a = NIMM[art](); while (String(a.zahl) === alt);
  fig = a; a.jetzt = a.wert; $("ueb-neu").classList.remove("haupt");
  a.bild($("s7"), gefuehrt); $("s7").setAttribute("aria-label", a.label); $("ueb-gegeben").textContent = a.text;
  const ziel = $("a-ueben"); if (a.wahl) return wahlUeben(ziel, a);
  const sauber = (l, w) => l.filter((f, i) => Math.abs(f.wert - w) > 1e-6 && !l.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6)).map(f => Math.abs(f.wert - w) < .0101 ? { ...f, tol: .0006 } : f);
  const danach = () => { if (a.danach) { a.danach($("s7")); inSicht(ziel.querySelector(".antwort")); } };
  const zwei = (vorn = "") => { a.jetzt = a.wert; if (vorn) a.bild($("s7"), false); (a.chance ? chance : anzahl)(ziel, { frage: vorn + a.frage, wert: a.wert, ok: a.ok, fehler: sauber(a.fehler, a.wert), sonst: a.sonst, offen: true, hilfen: vorn ? a.hilfen.slice(1) : a.hilfen, ...(a.einheit ? { einheit: a.einheit } : {}),
    dann: (v, stufe) => { gezaehlt(stufe < (vorn ? a.hilfen.length - 1 : a.hilfen.length), "This one was already shown in the hint."); danach(); } }); };
  if (!gefuehrt) return zwei();
  const { chance: ch, ...v } = a.vor; a.jetzt = v.wert;
  (ch ? chance : anzahl)(ziel, { offen: true, ...v, auch: a.wert, fehler: sauber(v.fehler, v.wert), dann: () => {
    if (Math.abs(ziel._letzt - a.wert) <= .0061 && Math.abs(ziel._letzt - v.wert) > .0061) { ziel.querySelector(".antwort").innerHTML = `<p><strong>Correct.</strong> That is already the final result. ${a.ok}</p>`; ziel.querySelector(".aufgabe>p").textContent = a.frage; gezaehlt(true); return danach(); }
    $("ueb-gegeben").innerHTML = `${a.text}<br><strong>Correct.</strong> ${v.ok}`; zwei("Step 2 of 2: "); ziel.querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.jetzt;
for (const i of ["e1", "e2"]) beutelBild($(i), misch2(6, 4), [["6 red", ""], ["4 blue", ""], ["without replacement", "t-gross"]], true);
erwisch([["There are 10 marbles in the bag. 6 of them are red.", "This line is fine: 6 + 4 = 10."], ["The first marble is red: 6/10.", "This line is fine. On the first draw, 6 of 10 marbles are red."], ["The first one was red. Then the second one is also red with probability 6/10.", null], ["6/10 · 6/10 = 36/100 = 36%.", "36% is wrong, yes. But one line is already wrong before that."]],
  { richtig: { 3: "The first one was red. A red marble is missing. Then the second one is also red with probability 5/9.", 4: 0 }, tipp: "What is still in the bag on the second draw?", ok: "He calculated as if the first marble were back in the bag. But it is outside. On the second draw the numbers are different." });
chance($("a-erwisch"), { frage: "How likely is it that both marbles are red?", wert: 1 / 3,
  ok: `${br(6, 10)} · ${br(5, 9)} = ${br(30, 90)} = ${br(1, 3)} ≈ 33%.`, dann: () => baumBild($("e2"), { ...baumZahlen(6, 4, false), hell: [0], enden: [[30, 90]] }),
  fehler: [{ wert: .36, text: "That is his result. But on the second draw a red marble is missing." }, { wert: 5 / 9, text: "That is only the second draw. The first marble has to be red too." }, { wert: .4, text: "On the second draw a red marble is also missing. There are only 5 red ones left." }, { wert: .3, text: "On the second draw there are also fewer marbles in total: only 9 now." }, { wert: .6, text: "That is only the first draw. The second marble has to be red too." }, { wert: 6 / 10 + 5 / 9, text: "You added. Along a path you multiply." }],
  sonst: "How many red marbles and how many marbles in total are left on the second draw?", hilfen: [`1st draw: 6 of 10 are red, so ${br(6, 10)}.`, `2nd draw: one red one is missing. 5 of 9 are red, so ${br(5, 9)}.`, `${br(6, 10)} · ${br(5, 9)} = ${br(30, 90)} = ${br(1, 3)}.`] });
schublade($("p1"), null, 1);
zweiSchritte($("a-socken"), { frage: "How likely are both socks to be <u>red</u>?", wert: .3, ok: `Both red: ${br(3, 5)} · ${br(2, 4)} = ${br(6, 20)}.`,
  fehler: [{ wert: .36, text: "That would be with replacement. But the first sock is no longer in the drawer." }, { wert: .1, text: "That is both green. The question here asks for both red." }, { wert: .6, text: "That is only the first sock. The second one has to be red too." }, { wert: .5, text: "That is only the second sock. The first one has to be red too." }, { wert: .24, text: "There are also fewer socks in total: only 4 now." }, { wert: .45, text: "The second time there is also one fewer red sock: only 2 now." }, { wert: 1.1, text: "You added. Along a path you multiply." }],
  sonst: "How many red ones are there on the first grab? How many on the second?", hilfen: [`First grab: 3 of 5 socks are red, so ${br(3, 5)}.`, `One red one is out. Second grab: 2 of 4 are red, so ${br(2, 4)}.`, `${br(3, 5)} · ${br(2, 4)} = ${br(6, 20)}.`] },
  { frage: "How likely are two <u>matching</u> socks, in either color?", wert: .4, ok: `Both red: ${br(6, 20)}. Both green: ${br(2, 5)} · ${br(1, 4)} = ${br(2, 20)}. Together ${alles(8, 20)}. So it is not fifty-fifty: a matching pair comes up less often. The computer drew 1,000 pairs: they matched ${oft(1000, () => { const [a, b] = blind(SOCKEN, false); return a === b; })} times.`,
  fehler: [{ wert: .3, text: "Those are only the red ones. Two green ones match too. Work out the second path and add it." }, { wert: .1, text: "Those are only the green ones. Add the red ones." }, { wert: .6, text: "Those are two different socks. We want two matching ones." }, { wert: .5, text: "“Fifty-fifty” is what the professor thought too, and that was wrong. Work it out: both red plus both green." }, { wert: .52, text: "That would be with replacement. But the first sock is out." }, { wert: .03, text: "Different paths are added, not multiplied." }, { wert: .2, text: "The 20 on the bottom stays. Only the tops are added: 6 + 2." }],
  sonst: "Two paths fit: both red or both green. Work out the second one too, then add.", hilfen: [`Both green, first grab: 2 of 5, so ${br(2, 5)}. Second grab: a green one is missing, so ${br(1, 4)}.`, `${br(2, 5)} · ${br(1, 4)} = ${br(2, 20)}.`, `Both paths fit, so add them: ${br(6, 20)} + ${br(2, 20)} = ${br(8, 20)} = 40%.`] },
  { zwischen: () => schublade($("p1"), null, 2), dann: () => { const o = { f: ["R", "G"], ...baumZahlen(3, 2, false), hell: [0, 3], enden: [[6, 20], null, null, [2, 20]] }; zeigen("p1", 3200, (s, t) => summeBild(s, o, 0, 3, [8, 20], t)); } });
szeneDrei();
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/ ([+−·:=]) (?=[\d?])/g, "\u00a0$1\u00a0").replace(/(\d) (?=%|€)/g, "$1\u00a0").replace(/(\d)-mal/g, "$1\u2011mal"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
nachHilfe("a-b5", { seite: "links" });
nachAntwort("a-o1", { satz: "“One fewer red one. With me, it’s always the sock that goes missing.”" });
nachAntwort("a-erwisch", { gesicht: "verlegen" });
starten();

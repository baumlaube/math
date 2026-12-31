"use strict";
/* Lektion Mehrmals ziehen: Zeichnungen, Simulation und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Würfel, Glücksrad und das Feld für Wahrscheinlichkeiten sind aus wahrscheinlichkeit.js übernommen.
   Farben: passender Pfad orange, alle blau, gesucht lila. Kugeln und Socken tragen zusätzlich einen Buchstaben, damit niemand Farben unterscheiden muss. */
const br = (o, u) => bruch(o, u);
const pz = (p, st = 1) => zahl(p * 100, st) + " %";
const malen = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const gross = (p, t, kl = "", anker) => { const e = schrift(p, t, kl, anker); e.classList.add("gr"); return e; };

const ggt = (x, y) => y ? ggt(y, x % y) : x;
/* Bruch, gekürzt und als Prozent: „12/30 = 2/5 = 40 %“, gerundet mit ≈ */
const alles = (o, u) => { const g = ggt(o, u), p = o / u * 100, genau = Math.abs(p - rund(p, 1)) < 1e-9; return `${br(o, u)}${g > 1 ? ` = ${br(o / g, u / g)}` : ""} ${genau ? "=" : "≈"} ${zahl(p, genau ? 1 : 0)} %`; };

/* ---------- Zeichnungen ---------- */
const AUGEN = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
/* Ein Würfel, Mitte (x|y), Kante s. n = Augen, "?" oder "" */
function wuerfelBild(add, x, y, s, n, { mark = false, farbe = "var(--klein)" } = {}) {
  add(el("rect", { x: x - s / 2, y: y - s / 2, width: s, height: s, rx: s * .18, fill: "var(--papier)", stroke: mark ? farbe : "var(--text)", "stroke-width": mark ? 9 : 4, ...(n === "?" ? { "stroke-dasharray": "12 9" } : {}) }));
  if (n === "?") { const t = gross([x, y + 17], "?", "t-z"); add(t); return; }
  (AUGEN[n] || []).forEach(([a, b]) => add(el("circle", { cx: x + a * s * .26, cy: y + b * s * .26, r: s * .09, fill: mark ? farbe : "var(--text)" })));
}
/* Glücksrad. felder: [{ teil, art: "g" | "n", text }] im Uhrzeigersinn ab oben, teil in Summe 1. stuecke: so viele gleiche Stücke einzeichnen */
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

const FARBE = { R: "#c9361f", B: "#1f62b8", G: "#25804a" }, WORT = { R: "rot", B: "blau", G: "grün" };
const inWeiss = (p, t, g) => { const e = schrift([p[0], p[1] + g * .06], t); e.classList.add("hellschrift"); e.style.fontSize = g + "px"; return e; };
function kugel(add, x, y, r, f) { add(el("circle", { cx: x, cy: y, r, fill: FARBE[f], stroke: "var(--text)", "stroke-width": Math.max(2, r * .1) })); add(inWeiss([x, y], f, r * 1.15)); }
/* Bruch im Bild, Mitte (x|y). o "?" allein: ein lila Fragezeichen. kl: Farbklassen für oben und unten */
function bruchBild(add, [x, y], o, u, { kl = ["", ""], deckt = true, o1 = 1 } = {}) {
  const g = add(el("g", { opacity: o1 })), b = Math.max(String(o).length, String(u ?? "").length) * 19 + 14;
  const hh = o === "?" ? 27 : 40; if (deckt) g.append(el("rect", { x: x - b / 2, y: y - hh, width: b, height: 2 * hh, rx: 8, fill: "var(--papier)" }));
  if (o === "?") { g.append(gross([x, y], "?", "t-z")); return g; }
  g.append(schrift([x, y - 20], o, kl[0]), linie([x - b / 2 + 5, y], [x + b / 2 - 5, y], { stroke: "var(--text)", "stroke-width": 3.5 }), schrift([x, y + 22], u, kl[1])); return g;
}
/* Beutel, aufgeschnitten: Man sieht, was drin ist. ohne: Nummer der Kugel, die fehlt. Gibt die Plätze der Kugeln zurück */
function beutel(add, x, y, w, h, kugeln, ohne = -1) {
  add(el("path", { d: `M${x - w * .2} ${y - h * .5}Q${x - w * .62} ${y - h * .1} ${x - w * .44} ${y + h * .44}Q${x} ${y + h * .56} ${x + w * .44} ${y + h * .44}Q${x + w * .62} ${y - h * .1} ${x + w * .2} ${y - h * .5}Z`, fill: "#efe2c6", stroke: "#7a5a2e", "stroke-width": 5, "stroke-linejoin": "round" }));
  const n = kugeln.length, r = n > 6 ? w * .095 : n > 3 ? w * .115 : w * .14, je = n > 6 ? 4 : n > 3 ? 3 : 2, orte = [];
  kugeln.forEach((f, i) => { const z = Math.floor(i / je), inZ = Math.min(je, n - z * je), p = [x + (i % je - (inZ - 1) / 2) * r * 2.12, y + h * .47 - r - z * r * 2.06]; orte.push([...p, r]); if (i !== ohne) kugel(add, ...p, r, f); });
  return orte;
}
/* Kugeln gut gemischt statt nach Farben sortiert */
const misch2 = (r, b) => { const n = r + b, a = []; for (let i = 0; i < n; i++) a.push(Math.floor((i + 1) * r / n) > Math.floor(i * r / n) ? "R" : "B"); return a; };
function beutelBild(svg, kugeln, zeilen, prof = false) {
  const add = malen(svg, 270), ab = Math.min(56, 208 / Math.max(1, zeilen.length - 1)); beutel(add, prof ? 125 : 160, 138, prof ? 210 : 240, 225, kugeln);
  if (prof) { const p = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", class: "prof-da", transform: "translate(650,250) scale(1.05)" })); p.innerHTML = profBild("steht"); }
  zeilen.forEach(([t, k], i) => add(schrift([prof ? 262 : 325, 135 + (i - (zeilen.length - 1) / 2) * ab], t, k, "start")));
}
/* Baumdiagramm für zwei Züge, von oben nach unten. f: die zwei Farben. eins: [Bruch, Bruch]. zwei: vier Brüche in der Reihenfolge der Enden. Bruch = [oben, unten], "?" oder null.
   hell: Nummern der Enden, deren Pfad orange ist. enden: vier Ergebnisse unter den Enden. */
const ENDE = [90, 270, 450, 630], KNOTEN = [180, 540], BAUMTIEFE = 372;
function baum(add, { f = ["R", "B"], eins = [], zwei = [], hell = [], enden = [], o1 = 1 }) {
  const weg = (a, b, an) => add(linie(a, b, { stroke: an ? "var(--klein)" : "var(--leise)", "stroke-width": an ? 10 : 4 }));
  const br1 = (p, b, an) => { if (b) bruchBild(add, p, ...(b === "?" ? ["?", ""] : b), { kl: an ? ["t-klein", "t-klein"] : ["", ""], o1 }); };
  const k1 = i => hell.some(h => h >> 1 === i);
  for (const an of [false, true]) { [0, 1].forEach(i => k1(i) === an && weg([360, 30], [KNOTEN[i], 190], an)); ENDE.forEach((x, i) => hell.includes(i) === an && weg([KNOTEN[i >> 1], 190], [x, BAUMTIEFE], an)); }
  add(el("circle", { cx: 360, cy: 30, r: 10, fill: "var(--text)" }));
  [0, 1].forEach(i => br1([[262, 458][i], 112], eins[i], k1(i))); ENDE.forEach((x, i) => br1([(x + KNOTEN[i >> 1]) / 2 + (i % 2 ? 6 : -6), 288], zwei[i], hell.includes(i)));
  [0, 1].forEach(i => kugel(add, KNOTEN[i], 190, 31, f[i])); ENDE.forEach((x, i) => kugel(add, x, BAUMTIEFE, 31, f[i % 2]));
  add(schrift([12, 70], "1. Zug", "", "start")); add(schrift([12, 222], "2. Zug", "", "start"));
  enden.forEach((b, i) => br1([ENDE[i], 456], b, hell.includes(i)));
}
const baumBild = (svg, o) => baum(malen(svg, o.enden?.length ? 510 : 412), o);
/* Brüche für den ganzen Baum aus der Zahl der Dinge */
function baumZahlen(a, b, zurueck) { const n = a + b, m = zurueck ? n : n - 1, w = zurueck ? 0 : 1; return { eins: [[a, n], [b, n]], zwei: [[a - w, m], [b, m], [a, m], [b - w, m]] }; }
/* Zwei Ergebnisse wandern unter dem Baum zu einer Summe zusammen */
function summeBild(svg, o, i, j, summe, t) {
  const add = malen(svg, 610); baum(add, o); const y = 562, wo = [[215, y], [355, y]], or = { kl: ["t-klein", "t-klein"] };
  [i, j].forEach((e, n) => { const u = weich(t, 500 + n * 900, 900); if (t > 500 + n * 900) bruchBild(add, misch([ENDE[e], 456], wo[n], u), ...o.enden[e], or); });
  if (t > 2300) { add(schrift([285, y], "+")); add(schrift([425, y], "=")); bruchBild(add, [500, y], ...summe, { ...or, o1: weich(t, 2300, 600) }); }
}

/* Zettel mit zwei gezogenen Farben, linke obere Ecke (x|y) */
function zettel(add, x, y, w, h, [a, b], hell = false) {
  add(el("rect", { x, y, width: w, height: h, rx: 6, fill: "#fff6d6", stroke: hell ? "var(--klein)" : "#8a6a3e", "stroke-width": hell ? 9 : 3 }));
  const r = h * .32; kugel(add, x + w * .28, y + h / 2, r, a); kugel(add, x + w * .72, y + h / 2, r, b);
  add(el("path", { d: `M${x + w * .46} ${y + h / 2 - 9}l10 9l-10 9`, fill: "none", stroke: "#5b4522", "stroke-width": 4 }));
}
const VIER = [["R", "R"], ["R", "B"], ["B", "R"], ["B", "B"]];
function zettelBild(svg, t) {
  const add = malen(svg, 290); beutel(add, 140, 150, 220, 230, ["R", "B"]);
  if (t === null) { zettel(add, 330, 60, 180, 84, ["R", "B"]); add(schrift([535, 102], "Beispiel", "", "start")); add(gross([420, 215], "?", "t-z")); add(schrift([450, 215], "Zettel", "t-z", "start")); return; }
  VIER.forEach((v, i) => { const u = weich(t, 300 + i * 650, 600); if (t > 300 + i * 650) zettel(add, ...misch([80, 100], [290 + (i % 2) * 210, 45 + (i >> 1) * 115], u), 180, 84, v); });
}
function vierZettel(svg, hell = -1) { const add = malen(svg, 250); VIER.forEach((v, i) => zettel(add, 130 + (i % 2) * 250, 20 + (i >> 1) * 112, 210, 96, v, i === hell)); }
const DREI = ["R", "R", "B"];
/* Tabelle mit allen 9 Fällen. t: null = nur die Tabelle, sonst leuchten die passenden Felder nacheinander auf */
function tabelle(svg, t = null) {
  const add = malen(svg, 420), X = i => 150 + i * 180, Y = i => 122 + i * 96; let nr = 0;
  add(schrift([420, 26], "2. Zug")); add(schrift([12, 82], "1. Zug", "", "start"));
  DREI.forEach((f, i) => { kugel(add, X(i) + 90, 82, 26, f); kugel(add, 105, Y(i) + 48, 26, f); });
  DREI.forEach((a, z) => DREI.forEach((b, s) => {
    const passt = a === "R" && b === "R", an = passt && t !== null && t > 300 + nr * 500; if (passt) nr++;
    add(el("rect", { x: X(s), y: Y(z), width: 180, height: 96, fill: an ? "var(--klein)" : "var(--papier)", "fill-opacity": an ? .4 : 1, stroke: "var(--text)", "stroke-width": 3 }));
    kugel(add, X(s) + 58, Y(z) + 48, 24, a); kugel(add, X(s) + 122, Y(z) + 48, 24, b);
  }));
}
/* Dieselbe Tabelle mit 10 Kugeln: 100 Felder. Mit Absicht zu viel. Sie füllt sich Feld für Feld, erst langsam, dann immer schneller */
const ZEHN = [..."RRRRRRBBBB"], RIESIG = 5200;
function riesentabelle(svg, t) {
  const add = malen(svg, 420), B = 66, H = 37, X = i => 54 + i * B, Y = i => 46 + i * H, da = Math.ceil(100 * Math.min(Math.max((t - 300) / (RIESIG - 700), 0), 1) ** 1.8);
  ZEHN.forEach((f, i) => { kugel(add, X(i) + B / 2, 22, 17, f); kugel(add, 26, Y(i) + H / 2, 16, f); });
  ZEHN.forEach((a, z) => ZEHN.forEach((b, s) => { if (z * 10 + s >= da) return; add(el("rect", { x: X(s), y: Y(z), width: B, height: H, fill: "var(--papier)", stroke: "var(--text)", "stroke-width": 2 })); kugel(add, X(s) + 18, Y(z) + H / 2, 13.5, a); kugel(add, X(s) + 48, Y(z) + H / 2, 13.5, b); }));
}
/* Die Tabelle wird zum Baum, in drei Schritten. Jeder Schritt bleibt stehen, bis getippt wird.
   0: Die drei Zeilen werden die ersten Kugeln, die neun Felder die Enden. Jede Kugel hat ihren eigenen Ast mit 1/3.
   1: Die zwei roten Äste vom 1. Zug schieben sich zusammen, aus 1/3 und 1/3 wird 2/3.   2: Dasselbe beim 2. Zug, danach steht der fertige Baum da. */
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
  add(schrift(zu([12, 82], [12, 70]), "1. Zug", "", "start")); if (z < 1) add(schrift([420, 26], "2. Zug")).setAttribute("opacity", 1 - z); if (b) add(schrift(vv < .5 ? [190, 240] : [12, 222], "2. Zug", "", "start")).setAttribute("opacity", b * Math.min(1, Math.abs(vv - .5) * 2.6 - .3 > 0 ? Math.abs(vv - .5) * 2.6 - .3 : 0));
  if (drittel) { const alt3 = drittel * Math.min(1, (1 - vv) * 6), P = [[240, 112], [360, 112], [480, 112]], Q = [[262, 112], [262, 112], [458, 112]];
    [0, 1].forEach(i => alt3 && bruchBild(add, misch(P[i], Q[i], vv), 1, 3, { o1: alt3 })); bruchBild(add, misch(P[2], Q[2], vv), 1, 3, { o1: drittel }); if (alt3 < 1 && vv) bruchBild(add, Q[0], 2, 3, { o1: 1 - alt3 }); }
}
/* 90 Runden als Balken. zahlen: was unter dem ganzen Balken schon bekannt ist. t: Die Stücke fallen herunter */
function runden(svg, zahlen, t = null) {
  const add = malen(svg, 390), voll = 660, x = 30, teile = [1, 2 / 3, 4 / 9], y = [58, 186, 314], namen = ["90 Runden", `1. Kugel rot: ${zahlen[0]} Runden`, `beide rot: ${zahlen[1]} Runden`];
  teile.forEach((p, i) => {
    if (i && !zahlen[i - 1]) return; const ab = 400 + (i - 1) * 1500, u = i && t !== null ? weich(t, ab, 1000) : 1; if (i && t !== null && t < ab) return;
    const yy = i ? y[i - 1] + (y[i] - y[i - 1]) * u : y[0], offen = i && zahlen[i - 1] === "?";
    if (u === 1) add(schrift([x, y[i] - 26], namen[i], i === 0 ? "t-gross" : offen ? "t-z" : "t-klein", "start"));
    if (offen) { add(el("rect", { x, y: yy, width: voll * teile[i - 1], height: 54, fill: "none", stroke: "var(--z)", "stroke-width": 4, "stroke-dasharray": "12 9" })); return; }
    add(el("rect", { x, y: yy, width: voll * p, height: 54, fill: i ? "var(--klein)" : "var(--gross)", "fill-opacity": i === 2 ? .75 : .4, stroke: "var(--text)", "stroke-width": 4 }));
    if (i < 2 && zahlen[i]) for (const k of [1, 2]) add(linie([x + voll * p * k / 3, yy + 4], [x + voll * p * k / 3, yy + 50], { stroke: "var(--text)", "stroke-width": 3, "stroke-dasharray": "7 8" }));
  });
}
/* 2/3 ? 2/3 = 4/9, danach als Fläche */
function zeichenBild(svg, t = null) {
  const add = malen(svg, t === null ? 130 : 440), y = 65, dx = t === null ? 100 : 0; bruchBild(add, [120 + dx, y], 2, 3); bruchBild(add, [260 + dx, y], 2, 3); add(schrift([330 + dx, y], "="));
  if (t === null) { bruchBild(add, [500, y], 4, 9); return add(gross([290, y], "?", "t-z")); }
  add(el("circle", { cx: 190, cy: y, r: 9, fill: "var(--z)" })); bruchBild(add, [430, y], "2 · 2", "3 · 3"); add(schrift([530, y], "=")); bruchBild(add, [595, y], 4, 9);
  const X = 110, Y = 150, s = 88, a = weich(t, 500, 900), b = weich(t, 1900, 900);
  add(el("rect", { x: X, y: Y, width: 2 * s * a, height: 3 * s, fill: "var(--gross)", "fill-opacity": .28 })); add(el("rect", { x: X, y: Y, width: 2 * s, height: 2 * s * b, fill: "var(--klein)", "fill-opacity": .6 }));
  for (let i = 0; i <= 3; i++) { add(linie([X + i * s, Y], [X + i * s, Y + 3 * s], { stroke: "var(--text)", "stroke-width": 3 })); if (i % 3 === 0 || b) add(linie([X, Y + i * s], [X + 3 * s, Y + i * s], { stroke: "var(--text)", "stroke-width": 3 })); }
  if (a === 1) { bruchBild(add, [440, 205], 2, 3, { kl: ["t-gross", "t-gross"] }); add(schrift([478, 205], "vom Ganzen", "t-gross", "start")); }
  if (b === 1) { bruchBild(add, [440, 330], 2, 3, { kl: ["t-klein", "t-klein"] }); add(schrift([478, 308], "davon:", "t-klein", "start")); add(schrift([478, 352], "4 von 9", "t-klein", "start")); }
}
/* Ohne Zurücklegen: Eine Kugel verlässt den Beutel, danach stimmen oben und unten nicht mehr. t null = Frage noch offen */
function ohneBild(svg, kugeln, f, t = null) {
  const add = malen(svg, 345), n = kugeln.length, k = kugeln.filter(x => x === f).length, i = kugeln.lastIndexOf(f), u = t === null ? 0 : weich(t, 500, 1300);
  const orte = beutel(add, 150, 160, 240, 250, kugeln, u > 0 ? i : -1), [x, y, r] = orte[i];
  if (u > 0) kugel(add, ...misch([x, y], [312, 266], u).map((v, j) => j ? v - Math.sin(u * Math.PI) * 150 : v), r, f);
  add(schrift([150, 322], u > 0 ? "vor dem 2. Zug" : "vor dem 1. Zug"));
  add(schrift([352, 82], `1. Zug ${WORT[f]}`, "", "start")); bruchBild(add, [625, 82], k, n);
  add(schrift([352, 212], `2. Zug ${WORT[f]}`, "", "start"));
  if (t === null) return bruchBild(add, [625, 212], "?"); const o = t > 2100 ? k - 1 : k, un = t > 2900 ? n - 1 : n, g = bruchBild(add, [625, 212], o, un);
  const [oben, , unten] = [...g.children].slice(1); for (const [e, ab] of [[oben, 2100], [unten, 2900]]) { const w = (t - ab) / 700; if (w > 0 && w < 1) e.style.fontSize = 33 + 22 * Math.sin(w * Math.PI) + "px"; }
}
function wurfFolge(svg) {
  const add = malen(svg, 330); beutel(add, 160, 130, 230, 225, ["R", "B", "B", "R"]);
  const g = add(el("g", { transform: "rotate(2 520 130)" })); g.append(el("rect", { x: 380, y: 14, width: 270, height: 232, fill: "#fff6d6", stroke: "#8a6a3e", "stroke-width": 4 }));
  ["1. Zug: rot", "2. Zug: rot", "3. Zug: rot", "4. Zug: ?"].forEach((t, i) => { const e = schrift([410, 48 + i * 54], t, "", "start"); e.style.cssText = `fill:${i === 3 ? "#8a1660" : "#24221f"};stroke:none`; g.append(e); });
  const e = add(schrift([360, 296], "mit Zurücklegen", "t-gross")); e.style.fontSize = "42px";
}
/* Die vier Fälle beim zweimal Würfeln. t: Die drei passenden bekommen einen Rahmen */
function vierWuerfe(svg, t = null) {
  const add = malen(svg, 330); let nr = 0;
  [[6, 6], [6, 2], [3, 6], [4, 1]].forEach(([p, q], i) => {
    const a = p === 6, b = q === 6;
    const x = 20 + (i % 2) * 350, y = 15 + (i >> 1) * 158, an = (a || b) && t !== null && t > 300 + 500 * nr++, rest = !a && !b && t !== null && t > 1900;
    add(el("rect", { x, y, width: 330, height: 140, rx: 10, fill: an ? "var(--klein)" : "none", "fill-opacity": .2, stroke: an ? "var(--klein)" : rest ? "var(--z)" : "var(--linie)", "stroke-width": an || rest ? 8 : 4 }));
    [p, q].forEach((n, j) => { const cx = x + 90 + j * 150, v = n === 6; wuerfelBild(add, cx, y + 50, 66, n); add(schrift([cx, y + 112], v ? "Sechs" : "keine")); });
  });
}
/* Zwei Kästen, zusammen 1. Die Kästen sind gleich groß, damit ihre Größe nichts verrät */
function gegenBild(svg, a, b) {
  const add = malen(svg, 330);
  [[154, [3, 5], "keine Sechs", a, ""], [476, [6, 2], "mindestens eine", b, "t-klein"]].forEach(([x, w, t, v, kl]) => {
    add(el("rect", { x: x - 145, y: 12, width: 290, height: 246, rx: 12, fill: kl ? "var(--klein)" : "var(--leise)", "fill-opacity": .15, stroke: kl ? "var(--klein)" : "var(--leise)", "stroke-width": 4 }));
    w.forEach((n, i) => wuerfelBild(add, x - 42 + i * 84, 56, 62, n)); add(schrift([x, 122], t, kl)); if (v) bruchBild(add, [x, 200], ...(v === "?" ? ["?", ""] : v), { deckt: false });
  });
  add(schrift([315, 135], "+")); add(schrift([636, 135], "= 1", "", "start")); add(schrift([310, 298], "Eins von beiden passiert sicher."));
}
/* Alle 36 Würfe als Tabelle, die 11 mit mindestens einer Sechs leuchten auf */
function wurfTabelle(svg, t) {
  const add = malen(svg, 440), s = 58, X = 110, Y = 80;
  for (let i = 0; i < 6; i++) { wuerfelBild(add, X + i * s + s / 2, 44, 40, i + 1); wuerfelBild(add, 74, Y + i * s + s / 2, 40, i + 1); }
  for (let z = 0; z < 6; z++) for (let k = 0; k < 6; k++) { const passt = z === 5 || k === 5, nr = z === 5 ? k : 6 + k * 0 + z, an = passt && t > 1300 + nr * 130; add(el("rect", { x: X + k * s, y: Y + z * s, width: s, height: s, fill: an ? "var(--klein)" : !passt && t > 500 ? "var(--leise)" : "var(--papier)", "fill-opacity": an ? .6 : .2, stroke: "var(--text)", "stroke-width": 2.5 })); }
  if (t > 500) { add(schrift([485, 170], "keine Sechs:", "", "start")); add(schrift([485, 214], "25 Felder", "", "start")); }
  if (t > 2900) { add(schrift([485, 318], "mindestens", "t-klein", "start")); add(schrift([485, 360], "eine Sechs:", "t-klein", "start")); add(schrift([485, 402], "11 Felder", "t-klein", "start")); }
}
/* Fahrrad und zwei Ampeln. erg: Text unten, wenn gelöst. t: Das Rad fährt durch */
function ampelBild(svg, t = null) {
  const add = malen(svg, 350), u = t === null ? 0 : weich(t, 900, 2200), an = t !== null && t > 300;
  add(el("rect", { x: 0, y: 292, width: 720, height: 58, fill: "var(--leise)", "fill-opacity": .45 }));
  [[330, "60 %"], [590, "50 %"]].forEach(([x, p]) => {
    add(linie([x, 200], [x, 292], { stroke: "var(--text)", "stroke-width": 9 })); add(el("rect", { x: x - 27, y: 68, width: 54, height: 140, rx: 10, fill: "#2b2b2b", stroke: "var(--text)", "stroke-width": 3 }));
    [["#5a1a12", 92], ["#5c4a12", 138], [an ? "#3ddc6b" : "#17482a", 184]].forEach(([c, y]) => add(el("circle", { cx: x, cy: y, r: 17, fill: c }))); add(schrift([x, 32], `grün: ${p}`));
  });
  add(schrift([360, 322], t !== null && t > 3000 ? "beide grün: 30 %" : "beide grün: ?", t !== null && t > 3000 ? "t-klein" : "t-z"));
  const r = add(el("g", { transform: `translate(${20 + u * 512},0)`, fill: "none", stroke: "var(--gross)", "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  for (const cx of [40, 140]) r.append(el("circle", { cx, cy: 258, r: 32, stroke: "var(--text)" })); r.append(el("path", { d: "M40 258L68 208H122L88 258ZM40 258H88M68 208L62 192M122 208L140 258M122 208L118 184H134" }), el("path", { d: "M62 188L84 132L118 184M62 188L98 216L90 256", stroke: "var(--klein)", "stroke-width": 11 }), el("circle", { cx: 94, cy: 106, r: 19, fill: "#f2c6a0", stroke: "var(--text)", "stroke-width": 4 }), el("path", { d: "M74 102Q78 80 98 82Q116 86 114 104Z", fill: "var(--z)", stroke: "var(--text)", "stroke-width": 3 }));
}

/* ---------- Socken und Professor ---------- */
/* Socke, Mitte (x|y), rund 60 hoch, wie im Film: Rot mit Streifen, Grün mit Punkten. f: R, G oder "?" (im Dunkeln grau) */
function socke(add, x, y, f, { s = 1, dreh = 0 } = {}) {
  const g = add(el("g", { transform: `translate(${x},${y}) rotate(${dreh}) scale(${s})` }));
  g.append(el("path", { d: "M-14-31Q-2-34 11-31V-2Q12 6 21 11Q34 17 31 26Q28 35 13 32Q-3 30-11 23Q-17 17-15 5Z", fill: FARBE[f] || "#7d8296", stroke: "#24221f", "stroke-width": 2.5, "stroke-linejoin": "round" }),
    el("path", { d: "M-15 6Q-4 8-3 28Q-17 22-15 6ZM21 11Q17 20 20 33Q29 33 31 26Q34 17 21 11Z", fill: "#fff", "fill-opacity": .4 }), ...(f === "R" ? [el("path", { d: "M-13-27H10M-13-20H10M4 12L-2 30M12 14L6 32", stroke: "#fff", "stroke-width": 3 })] : f === "G" ? [[-8, -27], [0, -23], [7, -28], [6, 11], [1, 20], [10, 22], [-6, 11]].map(([cx, cy]) => el("circle", { cx, cy, r: 2.2, fill: "#fff" })) : []), inWeiss([-1, -6], f, 23)); return g;
}
const SOCKEN = ["R", "G", "R", "R", "G"];
/* raus: Nummern der Socken, die gerade nicht in der Schublade liegen. weg: So weit sind sie schon im Kasten, 0 bis 1 */
function schublade(svg, paare = null, ziehen = 0, raus = [], weg = 1) {
  const add = malen(svg, paare || ziehen ? 400 : 230), platz = i => [236 + i * 76, 82], DREH = [-8, 5, -4, 9, -6], hoch = weich(weg, 0, .3), quer = weich(weg, .3, .7), nr = paare ? paare.length - 1 : 0;
  const fliegt = (i, n) => { const [x, y] = platz(i), o = [x, y - 32 * hoch]; socke(add, ...misch(o, [14 + nr * 140 + [36, 94][n], 284], quer), SOCKEN[i], { s: 1.45 - .45 * quer, dreh: DREH[i] * (1 - quer) }); };
  SOCKEN.forEach((f, i) => { if (!raus.includes(i)) socke(add, ...platz(i), f, { s: 1.45, dreh: DREH[i] }); }); if (quer === 0) raus.forEach(fliegt); // beim Heraussteigen noch hinter dem Brett
  add(el("rect", { x: 110, y: 112, width: 500, height: 92, rx: 6, fill: "#b77b45", stroke: "#5b3517", "stroke-width": 5 })); const e = schrift([360, 158], "3 rote, 2 grüne"); e.style.cssText = "fill:#fff;stroke:#5b3517"; add(e);
  if (paare) for (let i = 0; i < 5; i++) {
    const x = 14 + i * 140, p = paare[i], gl = p && p[0] === p[1] && !(i === nr && raus.length && p.neu && weg < 1); add(el("rect", { x, y: 230, width: 132, height: 156, rx: 8, fill: "none", stroke: gl ? "var(--klein)" : "var(--leise)", "stroke-width": gl ? 7 : 3, ...(p ? {} : { "stroke-dasharray": "9 8" }) }));
    if (p) { const da = i === nr && raus.length; if (!da || !p.neu) { const g = add(el("g", { opacity: .4 })); p.forEach((f, n) => socke(e => (g.append(e), e), x + 36 + n * 58, 284, f)); } if (!da || !p.neu || weg === 1) add(schrift([x + 66, 354], gl ? "gleich" : "anders", gl ? "t-klein" : "")); }
  }
  if (quer > 0) raus.forEach(fliegt);
  /* ziehen 1: beide rot = ?   ziehen 2: beide rot oder beide grün = ? */
  const paar = (x, f) => { add(el("rect", { x: x - 66, y: 248, width: 132, height: 108, rx: 10, fill: "none", stroke: "var(--klein)", "stroke-width": 4 })); socke(add, x - 36, 302, f, { s: 1.15 }); socke(add, x + 26, 302, f, { s: 1.15 }); };
  if (ziehen === 1) { paar(200, "R"); add(schrift([300, 302], "beide rot:", "", "start")); add(gross([490, 302], "?", "t-z")); }
  if (ziehen === 2) { paar(90, "R"); add(schrift([202, 302], "oder")); paar(314, "G"); add(schrift([400, 302], "zusammen:", "", "start")); add(gross([620, 302], "?", "t-z")); }
}
/* Schlafzimmer. Der Professor ist barfuß, bis er Socken angezogen hat. */
function zimmer(svg, hell, schild = true) {
  const add = malen(svg, 400); svg.classList.add("zimmer");
  const wand = add(el("rect", { width: 720, height: 330 })), boden = add(el("rect", { y: 330, width: 720, height: 70 })), himmel = add(el("rect", { x: 40, y: 34, width: 120, height: 110, stroke: "#8a6a3e", "stroke-width": 8 })), mond = add(el("circle", { cx: 100, cy: 84, r: 25 }));
  add(el("path", { d: "M100 34V144M40 89H160", stroke: "#8a6a3e", "stroke-width": 5 })); add(el("path", { d: "M360 0V26", stroke: "#24221f", "stroke-width": 4 })); const birne = add(el("path", { d: "M325 58Q330 26 360 26Q390 26 395 58Z", stroke: "#24221f", "stroke-width": 3 }));
  const kasten = add(el("g")); kasten.append(el("rect", { x: 490, y: 190, width: 216, height: 172, rx: 5, stroke: "#5b3517", "stroke-width": 5, class: "holz" }), el("rect", { x: 502, y: 203, width: 192, height: 50, fill: "#3a2210" }));
  const t = (y, s) => { const e = schrift([598, y], s); e.style.cssText = "fill:#fff;stroke:#5b3517;font-size:33px"; add(e); }; if (schild) { t(286, "3 rote,"); t(328, "2 grüne"); }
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
const FILMTEXT = "Professor Daumen denkt: Zwei gleiche oder zwei verschiedene Socken, das ist halb, halb. Er plant vier Morgen: gleich, verschieden, gleich, verschieden. Im Dunkeln zieht er blind zwei Socken. An drei Morgen sind es eine rote und eine grüne, am Donnerstag zwei rote. Der Plan stimmt nicht: Zwei Arten heißt nicht halb, halb. Am Ende steht da eine Strichliste: gleich ein Strich, verschieden drei Striche. Daneben die Schublade mit 3 roten und 2 grünen Socken und die Frage: Wie oft?";
function szeneDrei() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "Morgens im Schlafzimmer. Professor Daumen trägt zwei rote Socken. Die dritte, eine grüne, hat er sich als Mütze aufgesetzt." }));
  const z = zimmer(svg, true, false); z.himmel.setAttribute("fill", "#bfe3fa"); z.mond.setAttribute("fill", "#ffd23f"); z.lade.querySelectorAll(":scope > g").forEach(e => e.remove()); [["R", 545, -14], ["G", 640, 10]].forEach(([f, x, d]) => z.lade.prepend(socke(e => (z.lade.append(e), e), x, 196, f, { dreh: d }))); z.wie(["stolz", { hals: "" }]); z.fuss(1, "R"); z.fuss(2, "R"); z.p.style.transform = ort(330, 372); for (const [x, y] of [[320, 344], [342, 349]]) socke(e => (z.lose.append(e), e), x, y, "R", { s: .95 });
  socke(e => (z.lose.append(e), e), 334, 160, "G", { s: 1.5, dreh: 180 });
  $("blase-ende").textContent = "„Drei gezogen. Zwei passen. Die dritte wärmt auch.“"; $("blase-ende").hidden = false;
}

/* ---------- Wahrscheinlichkeit eintippen: Bruch, Kommazahl oder Prozent ---------- */
/* kurs.js liest „25 %“ als 25. Hier wird daraus vor dem Prüfen 0,25, danach steht wieder da, was getippt wurde. Auch „1 von 4“ und „1 : 4“ gehen. */
function leseChance(t) {
  t = glattZahl(t).trim().replace(/^.*=\s*/, ""); const m = t.match(/^(.*?)\s*(%|prozent)$/i), v = t.match(/^(\d+)\s*(?:von|:|\/|⁄)\s*(\d+)$/i);
  return m ? lies(m[1]) / 100 : v && +v[2] ? v[1] / v[2] : lies(t);
}
function vorleser(ziel) {
  if (ziel._vor) return; ziel._vor = true; let feld, roh;
  ziel.addEventListener("submit", () => { feld = ziel.querySelector("input"); roh = feld.value; if (ziel._chance) { ziel._prozent = /(%|prozent)$/i.test(roh.trim()); const n = leseChance(roh); feld.value = isNaN(n) ? "" : String(+n.toFixed(8)).replace(".", ","); } ziel._roh = glattZahl(roh); ziel._letzt = lies(feld.value); }, true);
  ziel.addEventListener("submit", () => {
    if (!ziel._chanceWar) return; feld.value = roh; if (!feld.isConnected) return;
    if (isNaN(ziel._letzt)) ziel.querySelector(".antwort").innerHTML = /\d\s*[·*×x+]\s*\d/.test(roh) ? "<p>Das ist eine Rechnung. Tipp hier nur das Ergebnis ein.</p>" : "<p>Das kann ich nicht lesen. Schreib einen Bruch mit Schrägstrich, eine Kommazahl oder Prozent mit %.</p>";
    else if (!feld.readOnly) feld.select();
    const grob = ziel._prozent && ziel.querySelector(".antwort.runden p"); if (grob && /zu grob/.test(grob.textContent)) grob.textContent = "Fast. Das ist zu grob gerundet. Runde auf ganze Prozent.";
  });
}
/* Ein Bruch muss genau stimmen: 3/47 ist nicht 3/50. Eine Kommazahl darf gerundet sein, außer sie ist mit drei oder mehr Stellen genau ein typischer Fehler. */
const istBruch = t => /\d\s*(von|:|\/|⁄)\s*\d+$/i.test(t.trim()), stellenVon = t => (t.match(/[.,](\d+)/)?.[1] || "").length + (/(%|prozent)$/i.test(t.trim()) ? 2 : 0);
const streng = (t, n, richtig, fehler) => { if (istBruch(t)) return 1e-7; const k = stellenVon(t), e = .51 * 10 ** -k; return k > 2 && !richtig.some(w => nahe(n, w, 2 * e)) && fehler.some(f => nahe(n, f.wert, e)) ? e : undefined; };
/* fehler: wert als Kommazahl. prozent: true, wenn am Feld schon % steht */
function chance(ziel, { wert, prozent = false, fehler = [], sonst, schreib = "Schreib einen Bruch, eine Kommazahl oder Prozent mit %. Du musst nicht kürzen. Runden darfst du auch: Kommazahlen auf zwei Stellen, Prozent auf ganze Prozent.", ...rest }) {
  const f = prozent ? fehler.flatMap(x => [{ ...x, wert: x.wert * 100, tol: .6 }, { ...x, tol: .005 }])
    : [...fehler.map(x => ({ tol: .005, ...x })), { wert: wert * 100, tol: .5, text: "Fast fertig. Du meinst sicher Prozent. Schreib das Zeichen % dazu." }];
  vorleser(ziel);
  aufgabe(ziel, { ...(prozent ? {} : { enger: n => streng(ziel._roh, n, [wert, rest.auch ?? wert], fehler) }), einheit: prozent ? "%" : "", wert: prozent ? wert * 100 : wert, auch: wert, tol: prozent ? .05 : .005, fehler: f, ...(prozent ? {} : { stellen: 2, alsText: x => ziel._prozent ? zahl(x * 100) + " %" : zahl(x, 4) }), ...rest,
    sonst: n => !prozent && n > 1 ? "Eine Wahrscheinlichkeit liegt zwischen 0 und 1. Meinst du Prozent? Dann schreib das Zeichen % dazu." : !prozent && istBruch(ziel._roh) && Math.abs(n - wert) < .005 && /\D10+$/.test(ziel._roh.trim()) ? "Das ist gerundet. Schreib den genauen Bruch." : !prozent && !istBruch(ziel._roh) && n && Math.abs(n - wert) < .999 * 10 ** -Math.min(2, stellenVon(ziel._roh)) && Math.abs(n - wert) < .05 ? "Fast. Schreib es als Bruch, oder runde auf zwei Stellen nach dem Komma." : typeof sonst === "function" ? sonst(n) : sonst });
  ziel._chance = ziel._chanceWar = !prozent;
  const feld = ziel.querySelector("input"); feld.inputMode = "text"; feld.setAttribute("aria-label", prozent ? "Deine Antwort in Prozent" : "Deine Antwort als Bruch, Kommazahl oder Prozent"); // Handy: / und % gibt es nur auf der vollen Tastatur
  if (!prozent) { feld.nextElementSibling.remove(); ziel.querySelector("form").insertAdjacentHTML("afterend", `<p class="schreib">${schreib}</p>`); }
}
/* Ganze Zahl eintippen. Setzt den Vorleser für dieses Feld aus. auchChance: eine Wahrscheinlichkeit wird hier auch verstanden */
function anzahl(ziel, o, auchChance = false) { vorleser(ziel); aufgabe(ziel, { tol: .01, ...o }); ziel._chance = ziel._chanceWar = auchChance; if (auchChance) ziel.querySelector("input").inputMode = "text"; }

/* Zwei Schritte in einem Feld. Jeder Schritt: { zaehl: true für Anzahlen, frage, wert, ok, … }. Wer im ersten Schritt schon das Endergebnis eintippt, ist fertig.
   zwischen(): zeichnet das Bild für Schritt 2. dann(): nach dem Ende. */
function zweiSchritte(ziel, eins, zwei, { zwischen, dann } = {}) {
  const stell = o => (o.zaehl ? anzahl : chance)(ziel, o, true);
  stell({ ...eins, frage: "Schritt 1 von 2: " + eins.frage, offen: true, auch: zwei.wert, dann: () => {
    if (Math.abs(ziel._letzt - zwei.wert) <= .0061 && Math.abs(ziel._letzt - eins.wert) > .0061) {
      const a = ziel.querySelector(".antwort"); ziel.querySelector(".aufgabe>p").innerHTML = zwei.frage; ziel.querySelector(".eingabe>span")?.remove();
      a.innerHTML = `<p><strong>Richtig.</strong> Das ist schon das Endergebnis. ${zwei.ok}</p>`; geloest(ziel, a); return dann && dann();
    }
    zwischen && zwischen(); stell({ ...zwei, frage: "Schritt 2 von 2: " + zwei.frage, dann });
    ziel.querySelector(".aufgabe").insertAdjacentHTML("afterbegin", `<p class="war"><strong>Richtig.</strong> ${eins.ok}</p>`); inSicht(ziel); ziel.querySelector("input").focus({ preventScroll: true });
  } });
}
/* Wiederholknopf dorthin, wo im Bild nichts steht: Mitte in Prozent der Breite, sonst oben links */
const FREI = { f3: 93.5, b2: 93, b3: 93, b6: 93, p1: 93, m1: 50 };
/* Schritt 1: die passenden Pfade im Baum antippen, danach Schritt 2 als Zahl. passt: Nummern der Enden */
function pfadeTippen(ziel, svg, zahlen, passt, zwei, { zwischen, dann }) {
  const an = new Set(), namen = ["Rot–Rot", "Rot–Blau", "Blau–Rot", "Blau–Blau"], hilfen = ["Geh jeden Pfad von oben nach unten: Rot–Rot, Rot–Blau, Blau–Rot, Blau–Blau.", "Eine rote und eine blaue Kugel hast du bei Rot–Blau und bei Blau–Rot. Tipp diese beiden an."]; let stufe = 0, daneben = 0;
  ziel.innerHTML = `<div class="aufgabe"><p>Schritt 1 von 2: Tipp im Baum alle Pfade an, bei denen du eine rote und eine blaue Kugel ziehst.</p><div class="knoepfe"><button type="button" class="haupt" data-symbol="check">Prüfen</button><button type="button" class="hilfe" data-symbol="lightbulb"><span>Hilf mir</span></button></div><div class="antwort" role="status"></div></div>`; symboleSetzen(ziel);
  const aus = ziel.querySelector(".antwort"), h = ziel.querySelector(".hilfe"), hinweis = t => { aus.className = "antwort hinweis"; aus.innerHTML = t; inSicht(aus); }, hilfe = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; };
  const male = () => { baumBild(svg, { ...zahlen, hell: [...an] }); svg.setAttribute("role", "group"); ENDE.forEach((x, i) => {
    const b = el("rect", { x: x - 88, y: 244, width: 176, height: 166, rx: 12, fill: "var(--klein)", "fill-opacity": an.has(i) ? .12 : 0, stroke: an.has(i) ? "var(--klein)" : "var(--leise)", "stroke-width": 3, "stroke-dasharray": an.has(i) ? "none" : "8 9", role: "checkbox", tabindex: 0, "aria-checked": an.has(i), "aria-label": "Pfad " + namen[i], class: "tippfeld" });
    const um = () => { an.has(i) ? an.delete(i) : an.add(i); male(); }; b.onclick = um; b.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); um(); svg.querySelectorAll(".tippfeld")[i].focus(); } }; svg.append(b); }); };
  h.onclick = () => { mehr(); hinweis(hilfe()); };
  ziel.querySelector(".haupt").onclick = () => {
    const falsch = [...an].find(i => !passt.includes(i));
    if (!an.size) return hinweis("<p>Tipp zuerst einen Pfad im Baum an. Nochmal antippen nimmt ihn wieder weg.</p>");
    if (falsch !== undefined || an.size < passt.length) { if (++daneben >= 2) mehr(); return hinweis(`<p>${falsch !== undefined ? `Bei ${namen[falsch]} haben beide Kugeln dieselbe Farbe. Du willst von jeder Farbe eine.` : `${namen[[...an][0]]} passt. Es gibt aber noch einen zweiten Pfad. Welche Farbe zuerst kommt, ist egal.`}</p>${hilfe()}`); }
    svg.setAttribute("role", "img"); zwischen(); chance(ziel, { ...zwei, frage: "Schritt 2 von 2: " + zwei.frage, dann });
    ziel.querySelector(".aufgabe").insertAdjacentHTML("afterbegin", '<p class="war"><strong>Richtig.</strong> Rot–Blau und Blau–Rot passen. Diese zwei Ergebnisse bilden zusammen das <strong>Ereignis</strong> „von jeder Farbe eine“. Darum brauchst du beide Pfade.</p>'); inSicht(ziel); ziel.querySelector("input").focus({ preventScroll: true });
  };
  male();
}
const zeigen = (id, ms, bild) => bewegung($(id), ms, t => bild($(id), t), FREI[id] ?? null);
const zuf = n => Math.floor(Math.random() * n), blind = (kugeln, zurueck) => { const a = [...kugeln], i = zuf(a.length), x = a[i]; if (!zurueck) a.splice(i, 1); return [x, a[zuf(a.length)]]; };
const oft = (n, f) => { let s = 0; for (let i = 0; i < n; i++) if (f()) s++; return s; };

/* ---------- 1 Die Socken ---------- */
/* Erst wandern die zwei Socken vom letzten Mal sichtbar zurück in die Schublade, dann steigen zwei neue heraus. Zum Merken bleibt ein blasses Bild im Kasten.
   Tippen während der Bewegung zählt nicht, sonst würde das Zurücklegen übersprungen. */
let paare = [], draussen = [], sockenLaufen = false; schublade($("s1"), paare);
const sockenWeg = (ms, bild, dann) => { if (ruhig) { bild(1); return dann(); } const ab = performance.now(); requestAnimationFrame(function s(t) { const u = $("s1").getClientRects().length ? Math.min(Math.max((t - ab) / ms, 0), 1) : 1; bild(u); u < 1 ? requestAnimationFrame(s) : dann(); }); };
$("ziehen").onclick = () => {
  if (sockenLaufen) return; sockenLaufen = true; $("ziehen").setAttribute("aria-disabled", "true");
  const zieh = () => {
    if (paare.length === 5) paare = [];
    const i = zuf(5), j = (i + 1 + zuf(4)) % 5, p = [SOCKEN[i], SOCKEN[j]]; p.neu = true; paare.push(p); draussen = [i, j]; $("ziehen-text").textContent = "Zwei neue Socken kommen heraus.";
    sockenWeg(1900, u => schublade($("s1"), paare, 0, draussen, u), fertig);
  };
  const fertig = () => {
    const n = paare.length, p = paare[n - 1], gl = paare.filter(([a, b]) => a === b).length; sockenLaufen = false; $("ziehen").removeAttribute("aria-disabled");
    $("ziehen-text").textContent = n < 5 ? `Paar ${n} von 5: ${p[0] === p[1] ? `zwei ${p[0] === "R" ? "rote" : "grüne"}, also gleich.` : "eine rote, eine grüne."} Vor dem nächsten Paar legst du beide Socken zurück in die Schublade.`
      : `Bei ${gl} von 5 Paaren waren die Socken gleich. Andere bekommen andere Paare. 5 Versuche verraten also noch nicht, wie wahrscheinlich es ist. Das rechnest du am Ende aus.`;
    $("ziehen").textContent = n === 5 ? "Noch einmal 5 Paare" : "Zwei Socken ziehen"; if (n === 5) { fertigMit($("socken-1")); inSicht($("ziehen-text")); }
  };
  if (!draussen.length) return zieh();
  $("ziehen-text").textContent = "Die zwei Socken kommen zurück in die Schublade."; paare[paare.length - 1].neu = false;
  sockenWeg(1500, u => schublade($("s1"), paare, 0, draussen, 1 - u), () => { draussen = []; schublade($("s1"), paare); ruhig ? zieh() : setTimeout(zieh, 400); });
};
beimZeigen["socken-1"] = einmal(filmBuehne($("socken-1"), szeneFilm("mehrmals-ziehen-1", FILMTEXT)));

/* ---------- 2 Alle Fälle ---------- */
zettelBild($("f1"), null); vierZettel($("f2")); tabelle($("f3"));
anzahl($("a-f1"), { frage: "Wie viele verschiedene Zettel sind möglich? Der Zettel „erst rot, dann blau“ ist einer davon.", einheit: "Zettel", wert: 4,
  ok: "Rot–Rot, Rot–Blau, Blau–Rot und Blau–Blau. Rot–Blau und Blau–Rot sind zwei verschiedene Zettel: Es kommt darauf an, was zuerst kam. Alle 4 zusammen heißen <strong>Ergebnismenge</strong>.", dann: () => zeigen("f1", 3200, zettelBild),
  fehler: [{ wert: 3, text: "Fast. Hast du „erst rot, dann blau“ und „erst blau, dann rot“ zusammen nur einmal gezählt? Das sind zwei verschiedene Zettel." }, { wert: 2, text: "2 Farben gibt es bei jedem Zug. Auf dem Zettel stehen aber zwei Züge hintereinander." }, { wert: 1, text: "Das ist der Beispielzettel. Was kann noch herauskommen?" }],
  sonst: "Fang so an: Zuerst kommt Rot. Was kann danach kommen? Dann dasselbe mit Blau zuerst.", hilfen: ["Zuerst Rot: Danach kann Rot oder Blau kommen. Das sind 2 Zettel.", "Zuerst Blau: Danach kann auch Rot oder Blau kommen. Noch 2 Zettel.", "2 + 2 = 4."] });
chance($("a-f2"), { frage: "Wie wahrscheinlich ist es, dass beide Kugeln rot sind?", wert: .25,
  ok: `Nur 1 von 4 Zetteln hat zweimal Rot: ${br(1, 4)} = 25 %. Der Computer hat es 1000-mal gespielt. ${oft(1000, () => blind(["R", "B"], true).every(f => f === "R"))}-mal kam zweimal Rot.`, dann: () => zeigen("f2", 900, (s, t) => vierZettel(s, t > 300 ? 0 : -1)),
  fehler: [{ wert: 1, text: "Hast du ½ + ½ gerechnet? 1 heißt sicher. Aber schau auf die Zettel: Kommt immer zweimal Rot?" }, { wert: .5, text: "½ gilt für einen einzigen Zug. Hier muss es zweimal klappen. Auf wie vielen Zetteln ist das so?" }, { wert: 1 / 3, text: "Geteilt wird durch alle Zettel, auch durch den mit zweimal Rot." }, { wert: .75, text: "Auf 3 Zetteln ist mindestens eine rote Kugel. Gefragt ist: beide rot." }],
  sonst: "Zähl alle Zettel. Auf wie vielen davon sind beide Kugeln rot?", hilfen: ["Es sind 4 Zettel. Alle sind gleich wahrscheinlich.", "Nur auf einem Zettel sind beide Kugeln rot.", `1 von 4, also ${br(1, 4)} oder 25 %.`] });
/* Nach der Antwort: erst die 4 Felder in Ruhe, dann die Riesentabelle. Mit dem Knopf geht es hin und zurück */
const F3WENIG = "2 rote, 1 blaue: 3 · 3 = 9 Felder."; $("f3-text").textContent = F3WENIG;
let riesenUhr = 0, f3Gross = false; const F3KLEIN = $("f3").getAttribute("aria-label");
function f3Zeigt(gr) {
  clearTimeout(riesenUhr); f3Gross = gr; $("f3-knopf").textContent = gr ? "Zurück zu 3 Kugeln" : "Tabelle mit 10 Kugeln"; $("f3-text").textContent = gr ? "6 rote, 4 blaue: 10 · 10 = 100 Felder." : F3WENIG;
  $("f3").setAttribute("aria-label", gr ? "Riesige Tabelle mit 10 Zeilen und 10 Spalten für 6 rote und 4 blaue Kugeln. In allen 100 Feldern liegt ein kleines Kugelpaar." : F3KLEIN);
  gr ? zeigen("f3", RIESIG, riesentabelle) : zeigen("f3", 2400, tabelle); if (gr) $("f3").closest(".rahmen").querySelector(".ecke")?.remove(); // der Knopf darf keine Felder verdecken
}
$("f3-knopf").onclick = () => f3Zeigt(!f3Gross);
anzahl($("a-f3"), { frage: "In wie vielen der 9 Felder sind beide Kugeln rot?", einheit: "Felder", wert: 4, auch: 4 / 9,
  ok: `4 von 9 Feldern: Die Wahrscheinlichkeit für zweimal Rot ist ${br(4, 9)}. Bei 10 Kugeln hätte die Tabelle schon 100 Felder. Darum suchen wir jetzt einen kürzeren Weg.`, dann: () => { zeigen("f3", 2400, tabelle); $("f3-wahl").hidden = false; if (!ruhig) riesenUhr = setTimeout(() => { if ($("f3").getClientRects().length) f3Zeigt(true); }, 7000); },
  fehler: [{ wert: 1, text: "Beide roten Kugeln haben eine eigene Zeile und Spalte. Es gibt mehr als ein Feld." }, { wert: 2, text: "2 rote Kugeln sind im Beutel. Gefragt sind die Felder in der Tabelle, in denen zweimal R steht." }, { wert: 8, text: "In 8 Feldern ist mindestens eine rote Kugel. Gefragt ist: beide rot." }, { wert: 3, text: "Da fehlt noch eins. Geh Zeile für Zeile durch." }, { wert: 5, text: "Das sind die anderen Felder. Gefragt ist: beide rot." }],
  sonst: "Geh Zeile für Zeile durch und zähl die Felder mit R und R.", hilfen: ["1. Zeile: Die ersten zwei Felder haben R und R.", "2. Zeile: wieder zwei Felder. 3. Zeile: keins, da war die erste Kugel blau.", "2 + 2 = 4."] }, true);

/* ---------- 3 Der Baum ---------- */
const B21 = baumZahlen(2, 1, true);
/* Die Frage kommt erst, wenn der fertige Baum mit dem „?“ dasteht */
let baumSchritt = 0, baumLaeuft = false;
const BAUMTEXT = [`Jede Kugel hat ihren eigenen Ast: rot, rot, blau. An jedem steht ${br(1, 3)}, denn jede ist 1 von 3 Kugeln.`,
  `Die zwei roten Äste werden ein Ast. 2 von 3 Kugeln sind rot, darum steht dort ${br(2, 3)}.`, "Beim 2. Zug genauso: für jede Farbe ein Ast. So ein Bild heißt <strong>Baumdiagramm</strong>."];
const baumText = () => { $("b1-text").innerHTML = BAUMTEXT[baumSchritt]; };
function baumStand() { $("b1-weiter").hidden = baumSchritt === 2; $("b1-weiter").textContent = baumSchritt ? "Beim 2. Zug genauso" : "Rote Äste zusammenlegen"; if (baumSchritt === 2) $("a-b1").hidden = false; }
function baumLauf() { const n = baumSchritt; baumLaeuft = !ruhig; bewegung($("b1"), WACHSEN[n], t => { if (n !== baumSchritt) return; wachsen($("b1"), n, t); if (t >= WACHSEN[n]) { baumLaeuft = false; baumStand(); } }, 93); $("b1").closest(".rahmen").classList.remove("klebt"); }
/* Wer schon während der Bewegung tippt, sieht zuerst den Stand, der gerade entsteht */
$("b1-weiter").onclick = () => { if (baumLaeuft) { laeufe.set($("b1"), (laeufe.get($("b1")) || 0) + 1); wachsen($("b1"), baumSchritt, WACHSEN[baumSchritt]); baumLaeuft = false; return baumStand(); } baumSchritt++; baumText(); baumLauf(); };
wachsen($("b1"), 0, WACHSEN[0]); baumText(); baumStand();
beimZeigen["baum-1"] = einmal(() => { if (baumSchritt === 0) baumLauf(); });
chance($("a-b1"), { frage: "Die erste Kugel war rot und liegt wieder im Beutel. Welche Zahl gehört an den Ast mit dem „?“, also zu Blau beim 2. Zug?", wert: 1 / 3, schreib: "Schreib einen Bruch mit Schrägstrich, so wie 3/4.",
  ok: `Die rote Kugel liegt wieder im Beutel. Also ist wieder 1 von 3 Kugeln blau: ${br(1, 3)}. Mit Zurücklegen stehen beim 2. Zug dieselben Zahlen wie beim 1. Zug.`, dann: () => { laeufe.set($("b1"), (laeufe.get($("b1")) || 0) + 1); $("b1").closest(".rahmen").querySelector(".ecke")?.remove(); baumBild($("b1"), B21); },
  fehler: [{ wert: 2 / 3, text: "2/3 gehört zu Rot. Der Ast mit dem Fragezeichen führt zu Blau." }, { wert: .5, text: "Wie viele Kugeln sind im Beutel, wenn die rote wieder drin liegt?" }, { wert: 2 / 9, text: "Das wäre der ganze Weg. An den Ast kommt nur der 2. Zug." }, { wert: 1, text: "1 Kugel ist blau, das stimmt. Aber von wie vielen? Schreib es als Bruch." }],
  sonst: "Wie viele Kugeln liegen im Beutel? Wie viele davon sind blau?", hilfen: ["Die erste Kugel liegt wieder im Beutel. Es sind also wieder 3 Kugeln.", "1 davon ist blau.", `1 von 3, also ${br(1, 3)}.`] });
$("a-b1").hidden = true;
runden($("b2"), ["?", ""]);
zweiSchritte($("a-b2"), { zaehl: true, frage: "In ungefähr wie vielen der 90 Runden ist die erste Kugel rot?", einheit: "Runden", wert: 60, ok: "In ungefähr 60 von 90 Runden ist die erste Kugel rot. Nur diese Runden können noch klappen.",
  fehler: [{ wert: 30, text: "30 ist ein Drittel von 90. Rot sind aber zwei Drittel." }, { wert: 45, text: "45 wäre die Hälfte. Im Beutel sind aber mehr rote als blaue Kugeln." }, { wert: 180, text: "Mehr als 90 Runden gibt es nicht. Gesucht ist ein Teil von 90." }, { wert: 135, text: "Mehr als 90 Runden gibt es nicht. Teile durch 3, dann mal 2." }], sonst: "Ein Drittel von 90 ist 90 : 3. Du brauchst zwei Drittel.", hilfen: ["Ein Drittel von 90 Runden: 90 : 3 = 30.", "Zwei Drittel sind doppelt so viel: 2 · 30 = 60."] },
  { zaehl: true, frage: "In ungefähr wie vielen von diesen 60 Runden ist auch die zweite Kugel rot?", einheit: "Runden", wert: 40, auch: 4 / 9, ok: "Von 90 Runden klappt erst ein Teil: 60. Davon klappt wieder nur ein Teil: 40. In ungefähr 40 von 90 Runden sind beide Kugeln rot.",
  fehler: [{ wert: 60, text: "In 60 Runden war die erste Kugel rot. Danach kommt aber manchmal noch Blau. Nimm zwei Drittel von 60." }, { wert: 20, text: "20 ist ein Drittel von 60. Rot sind aber zwei Drittel." }, { wert: 30, text: "30 wäre die Hälfte von 60. Rot sind zwei Drittel." }, { wert: 120, text: "Es können nicht mehr Runden werden. Zwei Drittel von 60 sind weniger als 60." }], sonst: "Rechne wie eben, aber jetzt mit 60 statt mit 90.", hilfen: ["Es geht jetzt nur um die 60 Runden, in denen die erste Kugel rot war.", "Ein Drittel davon: 60 : 3 = 20.", "Zwei Drittel: 2 · 20 = 40."] },
  { zwischen: () => runden($("b2"), [60, "?"]), dann: () => zeigen("b2", 3400, (s, t) => runden(s, [60, 40], t)) });
zeichenBild($("b3"));
auswahl($("a-b3"), { frage: "Welche Rechnung mit 2/3 und 2/3 ergibt 4/9?", antworten: [
  ["2/3 + 2/3", false, "Das sind 4/3, also mehr als 1. Zusammenzählen macht es größer. Zweimal Rot ist aber seltener als einmal Rot."],
  ["2/3 · 2/3", true, `Zwei Drittel <strong>von</strong> zwei Dritteln: „von“ heißt hier malnehmen. So geht das bei Brüchen:<br><strong>oben mal oben:</strong> 2 · 2 = 4<br><strong>unten mal unten:</strong> 3 · 3 = 9<br>${br(2, 3)} · ${br(2, 3)} = ${br("2 · 2", "3 · 3")} = ${br(4, 9)}`],
  ["2/3 − 2/3", false, "Das ist 0. Zweimal Rot ist aber nicht unmöglich."]], dann: () => zeigen("b3", 3000, zeichenBild) });
baumBild($("b4"), { ...B21, hell: [0], enden: [[4, 9]] });
$("heft-1").innerHTML = heftSchritte([
  ["Schreib auf, was du suchst.", "P(rot, rot) = ?"],
  ["Such den Pfad im Baum. Lies die Zahlen an seinen Ästen ab.", `1. Zug: ${br(2, 3)}, 2. Zug: ${br(2, 3)}`],
  ["Nimm sie mal: oben mal oben, unten mal unten.", `${br(2, 3)} · ${br(2, 3)} = ${br("2 · 2", "3 · 3")} = ${br(4, 9)}`],
  ["Teile oben durch unten, wenn du Prozent brauchst. „≈“ heißt ungefähr, denn es ist gerundet.", "4 : 9 ≈ 0,44 = 44 %"]]);
const B37 = baumZahlen(3, 7, true), nurPfad = (b, i) => ({ eins: b.eins.map((x, k) => k === i >> 1 ? x : null), zwei: b.zwei.map((x, k) => k === i ? x : null), hell: [i] });
baumBild($("b5"), { ...nurPfad(B37, 1), enden: [null, "?"] });
chance($("a-b5"), { frage: "Wie groß ist P(rot, blau), also die Wahrscheinlichkeit für erst rot, dann blau?", wert: .21,
  ok: `${br(3, 10)} · ${br(7, 10)} = ${br(21, 100)} = 21 %.`, dann: () => baumBild($("b5"), { ...B37, hell: [1], enden: [null, [21, 100]] }),
  fehler: [{ wert: 1, text: "Du hast zusammengezählt. 1 heißt sicher, aber erst rot, dann blau kommt nicht immer. Entlang eines Pfades wird malgenommen." }, { wert: .5, text: "Hast du oben und unten zusammengezählt? Entlang eines Pfades wird malgenommen." }, { wert: 2.1, text: "Oben stimmt: 3 · 7 = 21. Unten musst du auch malnehmen: 10 · 10." }, { wert: 1.05, text: "Oben stimmt: 3 · 7 = 21. Unten heißt es aber 10 · 10, nicht 10 + 10." }, { wert: .09, text: "Das wäre zweimal Rot. Gefragt ist: erst rot, dann blau." }, { wert: .49, text: "Das wäre zweimal Blau. Gefragt ist: erst rot, dann blau." }, { wert: .42, text: "Du hast auch blau–rot mitgezählt. Gefragt ist hier nur: erst rot, dann blau." }],
  sonst: "Nimm die zwei Zahlen am orangen Pfad mal.", hilfen: [`Am Pfad stehen ${br(3, 10)} und ${br(7, 10)}.`, "Oben mal oben: 3 · 7 = 21. Unten mal unten: 10 · 10 = 100.", `${br(21, 100)}, also 0,21 oder 21 %.`] });
const B31 = baumZahlen(3, 1, true); baumBild($("b6"), B31);
const summeOffen = () => { const add = malen($("b6"), 480); baum(add, { ...B31, hell: [1, 2] }); add(schrift([360, 446], "beide Pfade zusammen: ?", "t-z")); };
pfadeTippen($("a-b6"), $("b6"), B31, [1, 2],
  { frage: "Wie wahrscheinlich ist es, eine rote und eine blaue Kugel zu ziehen?", wert: 6 / 16,
  ok: `Rot–Blau: ${br(3, 4)} · ${br(1, 4)} = ${br(3, 16)}. Blau–Rot: ${br(1, 4)} · ${br(3, 4)} = ${br(3, 16)}. Zusammen ${alles(6, 16)}. Unten steht zweimal 16. Dann zählst du nur oben zusammen: 3 + 3.<span class="merksatz">2. Pfadregel: Passen mehrere Pfade, zähl ihre Ergebnisse zusammen.</span>`,
  fehler: [{ wert: 3 / 16, text: "3/16 ist nur ein Pfad. Der andere Pfad passt auch. Hast du beide und 6/32 heraus? Unten bleibt die 16 stehen." }, { wert: 9 / 256, text: "Jeder Pfad für sich wird malgenommen. Die beiden Ergebnisse zählst du zusammen, denn beide Pfade sind dir recht." }, { wert: 9 / 16, text: "Das ist Rot–Rot. Gesucht sind Rot–Blau und Blau–Rot." }, { wert: 10 / 16, text: "Das sind Rot–Rot und Blau–Blau zusammen. Gesucht sind die anderen zwei Pfade." }, { wert: 1, text: "Hast du 3/4 + 1/4 gerechnet? Entlang eines Pfades wird malgenommen." }, { wert: .5, text: "2 von 4 Enden passen, aber die Enden sind nicht gleich wahrscheinlich. Rechne jeden Pfad aus." }],
  sonst: "Rechne erst jeden der zwei Pfade aus. Beide passen, darum zählst du sie zusammen.", hilfen: [`Rot–Blau: ${br(3, 4)} · ${br(1, 4)} = ${br(3, 16)}.`, `Blau–Rot: ${br(1, 4)} · ${br(3, 4)} = ${br(3, 16)}.`, `Beide Pfade passen, also zusammenzählen. Unten steht zweimal 16, das bleibt: ${br(3, 16)} + ${br(3, 16)} = ${br(6, 16)}.`] },
  { zwischen: summeOffen, dann: () => { const o = { ...B31, hell: [1, 2], enden: [null, [3, 16], [3, 16]] }; zeigen("b6", 3200, (s, t) => summeBild(s, o, 1, 2, [6, 16], t)); } });

/* ---------- 4 Ohne Zurücklegen ---------- */
const S42 = misch2(4, 2), S33 = misch2(3, 3); ohneBild($("o1"), S42, "R"); ohneBild($("o3"), S33, "B");
chance($("a-o1"), { frage: "Wie wahrscheinlich ist die zweite Kugel auch rot?", wert: .6,
  ok: `Eine rote Kugel fehlt. Im Beutel sind noch 5 Kugeln, davon 3 rote: ${br(3, 5)} = 60 %. Oben und unten steht jetzt eins weniger.`, dann: () => zeigen("o1", 3800, (s, t) => ohneBild(s, S42, "R", t)),
  fehler: [{ wert: 4 / 6, tol: .006, text: "So war es beim ersten Zug. Jetzt fehlt eine rote Kugel im Beutel. Zähl noch einmal." }, { wert: .5, text: "3 rote sind noch da, das stimmt. Aber wie viele Kugeln sind es jetzt insgesamt?" }, { wert: .8, text: "5 Kugeln sind noch da, das stimmt. Aber eine rote ist draußen. Wie viele rote sind noch drin?" }, { wert: .4, tol: .006, text: "Das ist die Wahrscheinlichkeit für Blau. Oder hast du beide Züge schon malgenommen? Gefragt ist nur der zweite Zug auf Rot." }, { wert: 3, text: "3 rote sind noch drin, das stimmt. Aber von wie vielen Kugeln? Schreib es als Bruch." }],
  sonst: "Eine rote Kugel ist draußen. Wie viele Kugeln sind noch im Beutel? Wie viele davon sind rot?", hilfen: ["Am Anfang waren es 6 Kugeln. Eine ist draußen, also sind noch 5 drin.", "Die Kugel draußen ist rot. Von den 4 roten sind noch 3 drin.", `3 von 5, also ${br(3, 5)} oder 60 %.`] });
baumBild($("o2"), { ...baumZahlen(4, 2, false), hell: [0], enden: [[12, 30]] });
$("heft-2").innerHTML = heftSchritte([
  ["1. Zug: 4 von 6 Kugeln sind rot.", `${br(4, 6)}`],
  ["2. Zug: Eine rote fehlt. Jetzt sind noch 3 von 5 Kugeln rot.", `${br(3, 5)}`],
  ["Es ist ein Pfad, also malnehmen.", `P(rot, rot) = ${br(4, 6)} · ${br(3, 5)} = ${br(12, 30)}`],
  ["Kürzen, wenn es geht: hier durch 6.", `${br(12, 30)} = ${br(2, 5)} = 40 %`]]);
zweiSchritte($("a-o3"), { frage: "Die erste Kugel war blau. Wie wahrscheinlich ist die zweite auch blau?", wert: .4, ok: `Eine blaue Kugel fehlt. Von 5 Kugeln sind noch 2 blau: ${br(2, 5)}.`,
  fehler: [{ wert: .5, text: "So war es beim ersten Zug: 3 von 6. Jetzt fehlt eine blaue Kugel." }, { wert: .6, text: "Eine blaue Kugel ist draußen. Wie viele blaue sind dann noch drin?" }, { wert: 1 / 3, text: "2 blaue sind noch da, das stimmt. Aber wie viele Kugeln sind es insgesamt noch?" }, { wert: .25, text: "Beim zweiten Zug ist eine Kugel weniger im Beutel. Und gefragt ist erst nur der zweite Zug." }], sonst: "Wie viele Kugeln sind noch im Beutel? Wie viele davon sind blau?", hilfen: ["Es sind noch 5 Kugeln im Beutel.", "Von den 3 blauen ist eine draußen. Also sind noch 2 blau.", `2 von 5: ${br(2, 5)}.`] },
  { frage: "Wie groß ist P(blau, blau), also die Wahrscheinlichkeit für zwei blaue Kugeln?", wert: .2, ok: `${br(3, 6)} · ${br(2, 5)} = ${alles(6, 30)}.`,
  fehler: [{ wert: .25, text: "Du hast mit ½ · ½ gerechnet. Das wäre mit Zurücklegen. Hier fehlt beim zweiten Zug eine blaue Kugel." }, { wert: .9, text: "Du hast zusammengezählt. Es ist aber ein Pfad: erst blau und dann noch einmal blau. Da wird malgenommen." }, { wert: .4, text: "Das ist nur der zweite Zug. Die erste Kugel muss auch blau sein." }, { wert: 5 / 11, text: "Oben und unten zusammenzählen geht nicht. Nimm oben mal oben und unten mal unten." }, { wert: .3, text: "Beim zweiten Zug sind nur noch 2 blaue Kugeln da, nicht 3." }], sonst: "Nimm die Zahl vom ersten Zug mal die Zahl vom zweiten Zug.", hilfen: [`1. Zug: 3 von 6 Kugeln sind blau, also ${br(3, 6)}. 2. Zug: ${br(2, 5)}.`, "Oben mal oben: 3 · 2 = 6. Unten mal unten: 6 · 5 = 30.", `${br(6, 30)} = ${br(1, 5)} = 20 %.`] },
  { zwischen: () => baumBild($("o3"), { ...nurPfad(baumZahlen(3, 3, false), 3), enden: [null, null, null, "?"] }), dann: () => baumBild($("o3"), { ...baumZahlen(3, 3, false), hell: [3], enden: [null, null, null, [6, 30]] }) });
wurfFolge($("o4"));
auswahl($("a-o4"), { frage: "Kommt Blau beim 4. Zug jetzt eher als Rot?", antworten: [
  ["Ja, Blau ist jetzt dran", false, "Woher sollen die Kugeln wissen, was vorher kam? Schau in den Beutel: Was liegt drin?"],
  ["Nein, Rot kommt eher, denn es läuft gut für Rot", false, "Was vorher kam, ändert nichts am Beutel. Schau hinein: Wie viele rote und wie viele blaue liegen drin?"],
  ["Nein, beide sind gleich wahrscheinlich", true, `Im Beutel sind immer noch 2 rote und 2 blaue: ${br(2, 4)} = 50 % für jede Farbe. Der Zufall hat kein Gedächtnis.<br>Ohne Zurücklegen ist es anders. Dann fehlen Kugeln im Beutel, und darum ändern sich die Brüche.`]] });

/* ---------- 5 Mindestens einmal ---------- */
vierWuerfe($("m1")); gegenBild($("m2"), "?", null);
auswahl($("a-m1"), { frage: "„Mindestens eine Sechs“ hat nicht geklappt. Was hast du gewürfelt?", antworten: [
  ["Genau eine Sechs", false, "Eine Sechs reicht schon für „mindestens eine“. Gesucht ist der Fall, in dem es nicht geklappt hat."],
  ["Zwei Sechsen", false, "Zwei Sechsen sind auch „mindestens eine“. Gesucht ist der Fall, in dem es nicht geklappt hat."],
  ["Gar keine Sechs", true, "3 von den 4 Fällen passen zu „mindestens eine Sechs“. Nur einer bleibt übrig: bei beiden Würfen keine Sechs. Das ist das <strong>Gegenteil</strong>. Es ist leichter zu rechnen, denn es ist nur ein Pfad."]], dann: () => zeigen("m1", 2600, vierWuerfe) });
zweiSchritte($("a-m2"), { frage: "Wie wahrscheinlich ist es, dass bei <u>beiden</u> Würfen keine Sechs kommt?", wert: 25 / 36, ok: `${br(5, 6)} · ${br(5, 6)} = ${br(25, 36)}. So oft kommt gar keine Sechs.`,
  fehler: [{ wert: 5 / 6, text: "Das ist nur ein Wurf. Bei beiden Würfen darf keine Sechs kommen. Also malnehmen." }, { wert: 1 / 36, text: "Das sind zwei Sechsen. Gesucht ist: bei beiden Würfen keine Sechs." }, { wert: 2 / 3, text: "Hast du 1/6 zweimal abgezogen? Rechne 5/6 · 5/6." }, { wert: 10 / 6, tol: .01, text: "Mehr als 1 geht nicht. Entlang eines Pfades wird malgenommen." }, { wert: 1 / 6, text: "Das ist eine Sechs bei einem Wurf. Bei wie vielen von 6 Seiten ist es keine Sechs?" }], sonst: "Bei einem Wurf sind 5 von 6 Seiten keine Sechs. Das muss zweimal passieren.", hilfen: [`Ein Wurf: Die 1, 2, 3, 4 und 5 sind keine Sechs. Das sind 5 von 6 Seiten, also ${br(5, 6)}.`, `Das muss bei beiden Würfen passieren: ${br(5, 6)} · ${br(5, 6)}.`, `5 · 5 = 25 und 6 · 6 = 36, also ${br(25, 36)}.`] },
  { frage: "Wie wahrscheinlich ist dann <u>mindestens eine</u> Sechs?", wert: 11 / 36, ok: `1 − ${br(25, 36)} = ${br(36, 36)} − ${br(25, 36)} = ${br(11, 36)} ≈ 31 %.`,
  fehler: [{ wert: 25 / 36, text: "Das ist: keine Sechs. Gesucht ist der Rest bis 1." }, { wert: 1 / 3, text: "Hast du 1/6 + 1/6 gerechnet? Dann wäre bei 6 Würfen eine Sechs sicher. Das stimmt nicht. Rechne 1 minus „keine Sechs“." }, { wert: 1 / 36, text: "Das sind zwei Sechsen. Eine reicht aber schon." }, { wert: 10 / 36, text: "Das ist genau eine Sechs. Zwei Sechsen gelten auch." }], sonst: "Beides zusammen ist 1. Nimm „keine Sechs“ davon weg.", hilfen: ["Keine Sechs oder mindestens eine: Eins von beiden passiert sicher. Zusammen ist es 1, also 100 %.", `1 ist dasselbe wie ${br(36, 36)}.`, `${br(36, 36)} − ${br(25, 36)} = ${br(11, 36)}.`] },
  { zwischen: () => gegenBild($("m2"), [25, 36], "?"), dann: () => zeigen("m2", 3400, wurfTabelle) });

/* ---------- 5b Drei Farben, und eine Zahl am Ast fehlt ---------- */
/* Baum mit drei Farben und zwei Zügen. eins: drei, zwei: neun Brüche, "?" oder null. hell: Nummern der Enden mit orangem Pfad. enden: neun Ergebnisse. nur1: nur der erste Zug */
const RBG = ["R", "B", "G"], K3 = [132, 360, 588], E3 = [...Array(9)].map((_, i) => 56 + i * 76), GLEICH3 = [0, 4, 8];
function baum3(svg, { eins = [], zwei = [], hell = [], enden = [], nur1 = false } = {}) {
  const add = malen(svg, enden.length ? 548 : nur1 ? 250 : 448), an1 = i => hell.some(h => Math.floor(h / 3) === i), weg = (a, b, an) => add(linie(a, b, { stroke: an ? "var(--klein)" : "var(--leise)", "stroke-width": an ? 10 : 4 }));
  const zahlAn = (p, b, an) => b && bruchBild(add, p, ...(b === "?" ? ["?", ""] : b), { kl: an ? ["t-klein", "t-klein"] : ["", ""] });
  for (const an of [false, true]) { K3.forEach((x, i) => an1(i) === an && weg([360, 26], [x, 190], an)); if (!nur1) E3.forEach((x, i) => hell.includes(i) === an && weg([K3[Math.floor(i / 3)], 190], [x, 414], an)); }
  add(el("circle", { cx: 360, cy: 26, r: 10, fill: "var(--text)" }));
  K3.forEach((x, i) => zahlAn([360 + (x - 360) * .56, 112], eins[i], an1(i))); if (!nur1) E3.forEach((x, i) => { const k = K3[Math.floor(i / 3)]; zahlAn([k + (x - k) * .66, 316], zwei[i], hell.includes(i)); });
  K3.forEach((x, i) => kugel(add, x, 190, 30, RBG[i])); if (!nur1) E3.forEach((x, i) => kugel(add, x, 414, 26, RBG[i % 3]));
  add(schrift([2, 62], "1. Zug", "", "start")); if (!nur1) add(schrift([2, 244], "2. Zug", "", "start")); enden.forEach((b, i) => zahlAn([E3[i], 494], b, true));
}
function baum3Zahlen(k, zurueck = false) { const n = k[0] + k[1] + k[2], w = zurueck ? 0 : 1; return { eins: k.map(x => [x, n]), zwei: k.flatMap((_, i) => k.map((x, j) => [i === j ? x - w : x, n - w])) }; }
/* Kugeln in drei Farben, gemischt */
const misch3 = k => { const a = [], da = [...k], n = k[0] + k[1] + k[2]; for (let i = 1; i <= n; i++) { let b = 0; [1, 2].forEach(j => { if (k[j] * i / n - (k[j] - da[j]) > k[b] * i / n - (k[b] - da[b])) b = j; }); da[b]--; a.push(RBG[b]); } return a; };
/* Beliebig viele Schritte in einem Feld. nach(): Bild nach dem Schritt */
function kette(ziel, liste, i = 0, war = "") {
  const s = liste[i], ende = i === liste.length - 1, { zaehl, nach, ...o } = s;
  (zaehl ? anzahl : chance)(ziel, { ...o, frage: `Schritt ${i + 1} von ${liste.length}: ${s.frage}`, offen: !ende, dann: () => { nach && nach(); if (ende) return; kette(ziel, liste, i + 1, s.ok); inSicht(ziel); ziel.querySelector("input").focus({ preventScroll: true }); } });
  if (war) ziel.querySelector(".aufgabe").insertAdjacentHTML("afterbegin", `<p class="war"><strong>Richtig.</strong> ${war}</p>`);
}
const D532 = baum3Zahlen([5, 3, 2]), einzeln = i => D532.zwei.map((b, k) => k < i ? null : k === i ? "?" : null);
{ const add = malen($("d1"), 290); beutel(add, 150, 142, 240, 235, misch3([5, 3, 2])); ["5 rot", "3 blau", "2 grün"].forEach((t, i) => add(schrift([310, 82 + i * 54], t, "", "start"))); add(el("circle", { cx: 580, cy: 54, r: 10, fill: "var(--text)" })); add(schrift([580, 20], "Baum")); add(gross([580, 130], "?", "t-z")); }
kette($("a-d1"), [
  { zaehl: true, frage: "Wie viele Äste gehen beim 1. Zug vom Punkt los?", einheit: "Äste", wert: 3, ok: "Es gibt drei Farben, also drei Äste: Rot, Blau und Grün.", nach: () => baum3($("d1"), { nur1: true }),
    fehler: [{ wert: 10, text: "10 Kugeln stimmt. Aber alle Kugeln mit derselben Farbe teilen sich einen Ast." }, { wert: 2, text: "Zwei Äste waren es bei zwei Farben. Zähl, wie viele Farben jetzt im Beutel sind." }, { wert: 9, text: "9 Enden hat der ganze Baum. Gefragt ist zuerst nur der 1. Zug." }], sonst: "Jede Farbe bekommt einen Ast. Wie viele Farben sind im Beutel?", hilfen: ["Im Beutel sind Rot, Blau und Grün.", "Drei Farben, also 3 Äste."] },
  { zaehl: true, frage: "Beim 2. Zug geht es an jeder der drei Kugeln weiter. Wie viele Enden hat der Baum dann ganz unten?", einheit: "Enden", wert: 9, ok: "An jeder der 3 Kugeln hängen wieder 3 Äste: 3 · 3 = 9 Enden.", nach: () => baum3($("d1")),
    fehler: [{ wert: 6, text: "3 + 3 sind 6. Aber an <strong>jeder</strong> der drei Kugeln gehen wieder drei Äste los." }, { wert: 3, text: "3 Äste gehen an einer Kugel los. Es sind aber drei Kugeln." }, { wert: 12, text: "12 sind alle Äste zusammen, oben und unten. Gefragt sind nur die Enden ganz unten." }, { wert: 4, text: "4 Enden waren es bei zwei Farben. Jetzt sind es drei Farben." }], sonst: "Wie viele Äste gehen an einer Kugel los? Wie viele Kugeln sind es?", hilfen: ["Nach Rot kann Rot, Blau oder Grün kommen. Das sind 3 Enden.", "Nach Blau und nach Grün ist es genauso: 3 · 3 = 9."] }]);
baum3($("d2"), { zwei: einzeln(3) });
kette($("a-d2"), [
  { frage: "Die erste Kugel war blau. Welcher Bruch gehört an den Ast von Blau nach Rot?", wert: 5 / 9, schreib: "Schreib einen Bruch mit Schrägstrich, so wie 3/4.", ok: `Eine blaue Kugel ist draußen. Von den 9 Kugeln im Beutel sind noch alle 5 roten da: ${br(5, 9)}.`, nach: () => baum3($("d2"), { zwei: D532.zwei.map((b, k) => k === 3 ? b : k === 8 ? "?" : null) }),
    fehler: [{ wert: .5, tol: .006, text: "So war es beim 1. Zug. Jetzt ist eine Kugel draußen. Wie viele sind noch im Beutel?" }, { wert: 4 / 9, text: "Die Kugel draußen ist blau, nicht rot. Wie viele rote sind also noch da?" }, { wert: .4, text: "Draußen ist eine blaue Kugel. Es sind noch alle roten da, aber insgesamt eine Kugel weniger." }, { wert: 3 / 9, text: "Der Ast geht von Blau <strong>nach Rot</strong>. Zähl die roten Kugeln." }, { wert: 2 / 9, text: "Das ist der Ast von Blau nach Blau. Gefragt ist Rot." }, { wert: .3, text: "Das ist der 1. Zug: 3 von 10 Kugeln sind blau. Gefragt ist der 2. Zug, von Blau nach Rot." }, { wert: 5, text: "5 rote sind noch da, das stimmt. Aber von wie vielen Kugeln? Schreib es als Bruch." }, { wert: 15 / 90, tol: .003, text: "Du hast beide Züge malgenommen. An den Ast kommt nur der 2. Zug." }],
    sonst: "Wie viele Kugeln sind noch im Beutel? Wie viele davon sind rot?", hilfen: ["Eine blaue ist draußen. Es sind noch 9 Kugeln.", "Alle 5 roten sind noch da.", `5 von 9: ${br(5, 9)}.`] },
  { frage: "Die erste Kugel war grün. Welcher Bruch gehört an den Ast von Grün nach Grün?", wert: 1 / 9, schreib: "Schreib einen Bruch mit Schrägstrich, so wie 3/4.", ok: `Von den 2 grünen ist eine draußen: ${br(1, 9)}. Vergleiche jetzt alle Brüche mit deinem Heft. So kannst du dich selbst prüfen: Die drei Brüche an einer Kugel ergeben zusammen immer 1.`, nach: () => baum3($("d2"), D532),
    fehler: [{ wert: .2, tol: .003, text: "So war es beim 1. Zug. Jetzt ist eine grüne Kugel draußen." }, { wert: 2 / 90, text: "Du hast beide Züge malgenommen. An den Ast kommt nur der 2. Zug." }, { wert: 2 / 9, text: "Es sind nur noch 9 Kugeln, das stimmt. Aber eine grüne ist schon draußen." }, { wert: .1, tol: .004, text: "Eine grüne ist noch da, das stimmt. Aber wie viele Kugeln sind es insgesamt noch?" }, { wert: 1, text: "1 grüne ist noch da, das stimmt. Aber von wie vielen Kugeln? Schreib es als Bruch." }],
    sonst: "Wie viele grüne Kugeln sind noch im Beutel? Wie viele Kugeln sind es insgesamt?", hilfen: ["Eine Kugel ist draußen, also sind es noch 9.", "Die Kugel draußen ist grün. Von 2 grünen ist noch 1 da.", `1 von 9: ${br(1, 9)}.`] }]);
baum3($("d3"), D532);
kette($("a-d3"), [
  { zaehl: true, frage: "Wie viele der 9 Pfade passen?", einheit: "Pfade", wert: 3, ok: "Es passen drei Pfade: Rot–Rot, Blau–Blau und Grün–Grün.", nach: () => baum3($("d3"), { ...D532, hell: GLEICH3 }),
    fehler: [{ wert: 1, text: "Welche Farbe es ist, ist egal. Es dürfen auch zwei blaue oder zwei grüne sein." }, { wert: 2, text: "Es gibt drei Farben. Jede kann zweimal kommen." }, { wert: 6, text: "Bei 6 Pfaden sind die Farben verschieden. Gesucht sind die anderen." }, { wert: 9, text: "Bei Rot–Blau sind die Farben verschieden. Zähl nur Pfade mit zwei gleichen Farben." }], sonst: "Geh jeden Pfad von oben nach unten. Sind beide Kugeln gleich gefärbt?", hilfen: ["Rot–Rot passt. Such auch bei Blau und bei Grün.", "Rot–Rot, Blau–Blau und Grün–Grün: 3 Pfade."] },
  { frage: "Wie wahrscheinlich sind zwei gleiche Farben?", wert: 28 / 90, ok: `Rot–Rot: ${br(5, 10)} · ${br(4, 9)} = ${br(20, 90)}<br>Blau–Blau: ${br(3, 10)} · ${br(2, 9)} = ${br(6, 90)}<br>Grün–Grün: ${br(2, 10)} · ${br(1, 9)} = ${br(2, 90)}<br>Zusammen ${alles(28, 90)}. Bei drei Farben gelten dieselben Pfadregeln wie bei zwei.`, nach: () => baum3($("d3"), { ...D532, hell: GLEICH3, enden: D532.zwei.map((b, i) => i % 4 ? null : [[20, 90], [6, 90], [2, 90]][i / 4]) }),
    fehler: [{ wert: 1 / 3, tol: .004, text: "3 von 9 Pfaden passen, aber die Pfade sind nicht gleich wahrscheinlich. Rechne jeden Pfad aus." }, { wert: 20 / 90, text: "Das ist nur Rot–Rot. Es fehlen noch Blau–Blau und Grün–Grün." }, { wert: 26 / 90, tol: .003, text: "Grün–Grün fehlt noch." }, { wert: .38, tol: .0049, text: "So wäre es mit Zurücklegen. Hier bleibt die erste Kugel draußen." }, { wert: 38 / 90, text: "Unten stimmt es: 10 · 9 = 90. Oben fehlt beim zweiten Zug aber auch eine Kugel von dieser Farbe." }, { wert: 16 / 9, tol: .01, text: "Du hast entlang der Pfade zusammengezählt. Entlang eines Pfades wird malgenommen. Erst danach zählst du die drei Pfade zusammen." }, { wert: 62 / 90, text: "Das sind zwei verschiedene Farben. Gesucht sind zwei gleiche." }, { wert: 28 / 270, text: "Unten steht dreimal 90. Beim Zusammenzählen bleibt die 90 stehen." }],
    sonst: "Rechne die drei orangen Pfade einzeln aus: jeweils malnehmen. Dann zähl die drei Ergebnisse zusammen.", hilfen: [`Rot–Rot: ${br(5, 10)} · ${br(4, 9)} = ${br(20, 90)}. Mach es bei Blau–Blau und Grün–Grün genauso.`, `Blau–Blau: ${br(3, 10)} · ${br(2, 9)} = ${br(6, 90)}. Grün–Grün: ${br(2, 10)} · ${br(1, 9)} = ${br(2, 90)}.`, `Unten bleibt 90: ${br(20, 90)} + ${br(6, 90)} + ${br(2, 90)} = ${br(28, 90)}.`] }]);
/* Baum mit Wörtern statt Kugeln. eins: zwei, zwei: vier Texte. enden: zwei Texte unter den Wegen zum ersten Wort (Ende 0 und 2). ganz: Text darunter */
function wortBaum(svg, { w = ["Regen", "trocken", "Bus", "Rad"], eins, zwei, hell = [], enden = [], ganz, gz = "" }) {
  const add = malen(svg, 540), an1 = i => hell.some(h => h >> 1 === i), weg = (a, b, an) => add(linie(a, b, { stroke: an ? "var(--klein)" : "var(--leise)", "stroke-width": an ? 10 : 4 }));
  const tafel = (x, y, t, b) => { add(el("rect", { x: x - b / 2, y: y - 27, width: b, height: 54, rx: 12, fill: "var(--papier)", stroke: "var(--text)", "stroke-width": 3 })); add(schrift([x, y], t)); };
  const am = (x, y, t, an) => { if (!t) return; const b = t.length * 18 + 18; add(el("rect", { x: x - b / 2, y: y - 23, width: b, height: 46, rx: 8, fill: "var(--papier)" })); add(/^[?x]$/.test(t) ? gross([x, y], t, "t-z") : schrift([x, y], t, an ? "t-klein" : "")); };
  for (const an of [false, true]) { [0, 1].forEach(i => an1(i) === an && weg([360, 24], [KNOTEN[i], 180], an)); ENDE.forEach((x, i) => hell.includes(i) === an && weg([KNOTEN[i >> 1], 180], [x, 350], an)); }
  add(el("circle", { cx: 360, cy: 24, r: 10, fill: "var(--text)" })); [0, 1].forEach(i => am([262, 458][i], 96, eins[i], an1(i))); ENDE.forEach((x, i) => am((x + KNOTEN[i >> 1]) / 2, 268, zwei[i], hell.includes(i)));
  [0, 1].forEach(i => tafel(KNOTEN[i], 180, w[i], 170)); ENDE.forEach((x, i) => tafel(x, 350, w[2 + i % 2], 110)); enden.forEach((t, i) => t && add(/\?/.test(t) ? schrift([ENDE[i * 2], 416], t, "t-z") : schrift([ENDE[i * 2], 416], t, "t-klein"))); add(schrift([360, 496], ganz, gz));
}
const LEA = { eins: ["40 %", "60 %"], zwei: ["75 %", "25 %", "?", null], hell: [0, 2], ganz: "beide Wege zum Bus: 42 %" }, lea = (o = {}) => wortBaum($("d4"), { ...LEA, ...o });
lea({ enden: ["?"] });
kette($("a-d4"), [
  { prozent: true, frage: "Wie wahrscheinlich ist es an einem Schultag, dass es regnet <u>und</u> Lea den Bus nimmt?", wert: .3, ok: "0,4 · 0,75 = 0,3. An 30 % der Schultage regnet es und sie nimmt den Bus.", nach: () => lea({ enden: ["30 %", "?"] }),
    fehler: [{ wert: 1.15, text: "Du hast zusammengezählt. Entlang eines Pfades wird malgenommen." }, { wert: .75, text: "75 % gilt nur für die Regentage. Es regnet aber nicht jeden Tag." }, { wert: .4, text: "So oft regnet es. An manchen Regentagen nimmt sie aber das Rad." }, { wert: .1, text: "Das ist Regen und Rad. Gefragt ist der Bus." }, { wert: .12, text: "Das ist trocken und Bus. Gefragt ist zuerst Regen und Bus." }, { wert: .2, text: "Gefragt ist hier erst der linke Weg: Regen und Bus." }], sonst: "Nimm die zwei Zahlen am linken orangen Pfad mal.", hilfen: ["Am Pfad stehen 40 % und 75 %. Als Kommazahlen: 0,4 und 0,75.", "0,4 · 0,75 = 0,3, also 30 %."] },
  { prozent: true, frage: "Insgesamt fährt sie an 42 % der Tage mit dem Bus. Wie viel bleibt für „trocken <u>und</u> Bus“ übrig?", wert: .12, ok: "42 % − 30 % = 12 %. An 12 % der Schultage ist es trocken und sie nimmt den Bus.", nach: () => lea({ enden: ["30 %", "12 %"] }),
    fehler: [{ wert: .72, text: "Du hast zusammengezählt. Die 42 % sind schon beide Wege zusammen." }, { wert: .6, text: "So oft ist es trocken. Meistens nimmt sie dann aber das Rad." }, { wert: .58, text: "Das sind alle Tage mit dem Rad." }], sonst: "Beide Wege zum Bus ergeben zusammen 42 %. Einen davon kennst du schon.", hilfen: ["Der linke Weg hat 30 %. Zusammen sind es 42 %.", "42 − 30 = 12."] },
  { prozent: true, frage: "Welche Zahl gehört an den Ast von „trocken“ zu „Bus“?", wert: .2, ok: "0,6 · 0,2 = 0,12. An trockenen Tagen nimmt sie mit 20 % den Bus.", nach: () => lea({ zwei: ["75 %", "25 %", "20 %", "80 %"], enden: ["30 %", "12 %"] }),
    fehler: [{ wert: .12, text: "12 % ist der ganze Weg. Gesucht ist die Zahl am unteren Ast. 60 % mal diese Zahl ergibt 12 %." }, { wert: .072, tol: .3, text: "Du hast noch einmal malgenommen. Gesucht ist die Zahl, die mal 0,6 genau 0,12 ergibt. Also teilen." }, { wert: .7, text: "Du hast 42 % durch 60 % geteilt. In den 42 % stecken aber auch die Regentage. Nimm nur die 12 %." }, { wert: .3, text: "40 % gehört zu Regen. An diesem Weg steht oben 60 %, also teilst du durch 0,6." }, { wert: .8, text: "Das ist der Ast zum Rad. Gesucht ist der Ast zum Bus." }, { wert: .02, tol: .1, text: "Prüf das Komma: 0,6 · 0,02 ist nur 0,012." }], sonst: "Oben am Pfad steht 0,6. 0,6 mal die gesuchte Zahl ergibt 0,12.", hilfen: ["0,6 · ? = 0,12. Rückwärts rechnen heißt teilen.", "0,12 : 0,6 = 0,2, also 20 %."] }]);
wortBaum($("d5"), { ...LEA, zwei: ["75 %", "25 %", "x", null], enden: ["0,4 · 0,75", "0,6 · x"] });
$("heft-3").innerHTML = heftSchritte([
  ["Beide Wege zum Bus zusammen ergeben 42 %.", "0,4 · 0,75 + 0,6 · x = 0,42"],
  ["Rechne den bekannten Weg aus.", "0,3 + 0,6 · x = 0,42"],
  ["Zieh ihn auf beiden Seiten ab.", "0,6 · x = 0,12"],
  ["Teile durch 0,6.", "x = 0,2 = 20 %"],
  ["Mach die Probe.", "0,3 + 0,6 · 0,2 = 0,42"]]);

/* ---------- 6 Im Alltag ---------- */
ampelBild($("a1"));
/* Erst die passende Rechnung aussuchen, dann ausrechnen */
{ const z = $("a-a1"), wahlen = [["0,6 + 0,5", "Das wären 1,1, also 110 %, mehr als sicher. Und zweimal Glück ist seltener als einmal Glück."], ["0,6 · 0,5", null], ["0,6 − 0,5", "Der Unterschied sagt nur, welche Ampel öfter grün ist. Beide sollen grün sein, eine nach der anderen."]];
  z.innerHTML = '<div class="aufgabe"><p>Schritt 1 von 2: Mit welcher Rechnung findest du heraus, wie wahrscheinlich <u>beide</u> grün sind?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>'; const aus = z.querySelector(".antwort");
  wahlen.forEach(([t, r]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; z.querySelector(".auswahl").append(b); b.onclick = () => { if (r) { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${r}</p>`; return inSicht(aus); }
    chance(z, { frage: "Schritt 2 von 2: Wie wahrscheinlich sind beide Ampeln grün?", wert: .3, ok: `0,6 · 0,5 = 0,3 = 30 %. Von 100 Schultagen kommst du an ungefähr 60 Tagen über die erste Ampel. An der Hälfte davon, also an 30, ist auch die zweite grün.`, dann: () => zeigen("a1", 3300, ampelBild),
      fehler: [{ wert: 3, text: "3 ist mehr als sicher. 6 · 5 = 30, und dann zwei Stellen nach dem Komma: 0,30." }, { wert: .03, text: "Fast. 6 · 5 = 30. Dann zwei Stellen nach dem Komma: 0,30." }, { wert: 1.1, text: "Mehr als 1 geht nicht. Nimm mal, nicht plus." }, { wert: .2, text: "Das ist: beide rot. Gefragt ist: beide grün." }, { wert: .55, text: "Das ist die Mitte zwischen 60 % und 50 %. Zweimal Glück ist aber seltener als einmal Glück." }, { wert: .7, text: "Das ist: Du musst mindestens einmal halten. Gefragt ist: beide grün." }],
      sonst: "Rechne 0,6 · 0,5. Das ist die Hälfte von 0,6.", hilfen: ["60 % ist 0,6. 50 % ist 0,5.", "0,5 heißt die Hälfte. Also die Hälfte von 0,6.", "0,6 · 0,5 = 0,3, also 30 %."] });
    z.querySelector(".aufgabe").insertAdjacentHTML("afterbegin", '<p class="war"><strong>Richtig.</strong> Erst muss die eine grün sein, dann auch die andere: ein Pfad, also malnehmen.</p>'); inSicht(z); z.querySelector("input").focus({ preventScroll: true }); }; }); }

/* ---------- 7 Üben ---------- */
const KENNT = "Der Zufall hat kein Gedächtnis.", farbig = (r, b) => [[`${r} rot`, ""], [`${b} blau`, ""]], ART = z => [z ? "mit Zurücklegen" : "ohne Zurücklegen", "t-gross"];
const inh = (r, b) => `Im Beutel sind ${r} rote und ${b} blaue Kugeln, alle gleich groß. Du ziehst blind`;
const ZUR = z => z ? "Die erste Kugel legst du zurück." : "Die erste Kugel legst du nicht zurück.";
function zufBeutel(summen) { const n = wuerfel(summen), r = 2 + zuf(n - 3); return [n, r, n - r]; } // von jeder Farbe mindestens 2
const beutelLabel = (r, b, z) => `Beutel mit ${r} roten und ${b} blauen Kugeln, ${z ? "mit" : "ohne"} Zurücklegen.`;
/* Diese Beutel kommen auf den Seiten vor, ohne Zurücklegen: Beim Üben sind andere dran */
const BEKANNT = ["4,2", "3,3", "6,4", "3,2"];
function neuerBeutel(summen, z) { let a; do a = zufBeutel(summen); while (!z && BEKANNT.includes(a[1] + "," + a[2])); return a; }
function beide(z) {
  const [n, r, b] = neuerBeutel(z ? [5, 10] : [5, 6, 7, 8, 10], z), rot = Math.random() < .5, k = rot ? r : b, a = n - k, k2 = z ? k : k - 1, n2 = z ? n : n - 1, p = k * k2 / (n * n2), f = rot ? "rot" : "blau";
  return { zahl: [n, k, f], bild: (s, eins) => beutelBild(s, misch2(r, b), [...farbig(r, b), ART(z), [eins ? `1. Kugel ${f}: ?` : `beide ${f}: ?`, "t-z"]]), label: beutelLabel(r, b, z), text: `${inh(r, b)} zweimal. ${ZUR(z)}`, chance: true,
    vor: { chance: true, frage: `Schritt 1 von 2: Wie wahrscheinlich ist die erste Kugel ${f}?`, wert: k / n, ok: `Beim ersten Zug sind ${k} von ${n} Kugeln ${f}: ${br(k, n)}.`, fehler: [{ wert: k / a, text: "Geteilt wird durch alle Kugeln, nicht nur durch die andere Farbe." }, { wert: a / n, text: `Das ist die andere Farbe. Gefragt ist: ${f}.` }, { wert: k, text: `${k} Kugeln sind ${f}. Aber von wie vielen? Schreib es als Bruch.` }], sonst: `Wie viele Kugeln sind ${f}? Wie viele sind es insgesamt?`, hilfen: [`Insgesamt sind es ${r} + ${b} = ${n} Kugeln.`, `${k} davon sind ${f}: ${br(k, n)}.`] },
    frage: `Wie wahrscheinlich sind beide Kugeln ${f}?`, wert: p, ok: `${br(k, n)} · ${br(k2, n2)} = ${alles(k * k2, n * n2)}.`, danach: s => baumBild(s, { ...baumZahlen(r, b, z), hell: [rot ? 0 : 3], enden: rot ? [[k * k2, n * n2]] : [null, null, null, [k * k2, n * n2]] }),
    fehler: [{ wert: z ? k * (k - 1) / (n * (n - 1)) : k * k / (n * n), text: z ? "Du hast ohne Zurücklegen gerechnet. Hier kommt die erste Kugel aber zurück in den Beutel." : "Beim zweiten Zug fehlt eine Kugel. Darum ändern sich die Zahlen oben und unten." }, { wert: k / n + k2 / n2, text: "Du hast zusammengezählt. Entlang eines Pfades wird malgenommen." }, { wert: k / n, text: "Das ist nur der erste Zug. Die zweite Kugel muss auch passen." }, { wert: k * k2 / n, text: "Unten musst du auch malnehmen." }, ...(z ? [] : [{ wert: k * k / (n * n2), text: `Beim zweiten Zug ist auch eine ${f}e Kugel weniger da.` }, { wert: k * k2 / (n * n), text: "Beim zweiten Zug sind es insgesamt auch weniger Kugeln." }])],
    sonst: "Es ist ein Pfad: Nimm die Zahl vom ersten Zug mal die Zahl vom zweiten Zug.", hilfen: [`1. Zug: ${br(k, n)}.`, z ? `Die Kugel kommt zurück. 2. Zug: wieder ${br(k, n)}.` : `Eine ${f}e Kugel fehlt. 2. Zug: ${br(k2, n2)}.`, `${br(k, n)} · ${br(k2, n2)} = ${br(k * k2, n * n2)}.`] };
}
const NIMM = {
  mit: () => beide(true), ohne: () => beide(false),
  rueck() {
    const k = wuerfel([2, 3, 4, 6, 7]), q = k * k;
    return { zahl: [k], bild: (s, eins) => { const add = malen(s, 330); rad(add, 170, 178, 125, [...Array(10)].map(() => ({ teil: .1, art: "n" }))); [["10 gleiche Felder", "t-gross"], [`2-mal Gewinn: ${q} %`, "t-klein"], [eins ? "1-mal Gewinn: ?" : "Gewinnfelder: ?", "t-z"]].forEach(([t, c], i) => add(schrift([330, 110 + i * 62], t, c, "start"))); }, label: `Glücksrad mit 10 gleich großen Feldern. Zweimal Gewinn: ${q} Prozent. Die Zahl der Gewinnfelder ist gesucht.`,
      text: `Diesmal andersherum: Ein Glücksrad hat 10 gleich große Felder. Du drehst 2-mal. P(Gewinn, Gewinn) ist ${q} %, also ${q}/100.`,
      vor: { chance: true, frage: "Schritt 1 von 2: Wie wahrscheinlich ist ein Gewinn, wenn du nur einmal drehst?", wert: k / 10, ok: `${br(k, 10)} · ${br(k, 10)} = ${br(q, 100)}. Bei einmal Drehen ist es ${br(k, 10)}.`, fehler: [{ wert: q / 200, text: "Die Hälfte ist es nicht. Beim Pfad wird malgenommen: Welche Zahl mal sich selbst ergibt das?" }, { wert: q / 100, text: "Das ist zweimal Gewinn. Einmal Gewinn ist wahrscheinlicher." }], sonst: `Welcher Bruch mal sich selbst ergibt ${q}/100?`, hilfen: [`Bei beiden Drehungen ist die Wahrscheinlichkeit gleich. Gesucht ist ein Bruch, der mal sich selbst ${br(q, 100)} ergibt.`, `Oben: ${k} · ${k} = ${q}. Unten: 10 · 10 = 100.`, `Also ${br(k, 10)}.`] },
      frage: "Wie viele der 10 Felder sind Gewinnfelder?", einheit: "Felder", wert: k, ok: `${br(k, 10)} heißt: ${k} von 10 Feldern. Probe: ${br(k, 10)} · ${br(k, 10)} = ${br(q, 100)} = ${q} %.`, fehler: [{ wert: q, text: "So viele Felder hat das Rad nicht, oder es wäre fast immer Gewinn. Die Prozent gelten für zwei Drehungen." }, { wert: q / 10, text: `${q} % gilt für zweimal Gewinn. Rechne zuerst zurück auf eine Drehung.` }, { wert: 10 - k, text: "Das sind die Felder ohne Gewinn." }],
      sonst: "Welche Zahl mal sich selbst ergibt den oberen Teil vom Bruch?", hilfen: [`Gesucht ist ein Bruch, der mal sich selbst ${br(q, 100)} ergibt.`, `${k} · ${k} = ${q} und 10 · 10 = 100, also ${br(k, 10)}.`, `${k} von 10 Feldern.`] };
  },
  egal() {
    const z = Math.random() < .5, [n, r, b] = neuerBeutel([5, 6, 8, 10], z), m = z ? n : n - 1, e = r * b, u = n * m, p = 2 * e / u;
    return { zahl: [n, r, z], bild: s => beutelBild(s, misch2(r, b), [...farbig(r, b), ART(z), ["rot und blau: ?", "t-z"]]), label: beutelLabel(r, b, z), text: `${inh(r, b)} zweimal. ${ZUR(z)} Du willst eine rote und eine blaue. Welche zuerst kommt, ist egal.`, chance: true, frage: "Wie wahrscheinlich ist das?", wert: p,
      ok: `Rot–Blau: ${br(r, n)} · ${br(b, m)} = ${br(e, u)}. Blau–Rot: ${br(b, n)} · ${br(r, m)} = ${br(e, u)}. Zusammen: ${alles(2 * e, u)}.`, danach: s => baumBild(s, { ...baumZahlen(r, b, z), hell: [1, 2], enden: [null, [e, u], [e, u]] }),
      fehler: [{ wert: e / u, text: "Das ist nur ein Pfad. Rot–Blau und Blau–Rot passen beide. Unten bleibt beim Zusammenzählen die gleiche Zahl stehen." }, { wert: 1 - p, text: "Das sind zwei gleiche Farben. Gesucht sind zwei verschiedene." }, { wert: 2 * e / (n * (z ? n - 1 : n)), text: z ? "Die erste Kugel kommt zurück. Beim zweiten Zug sind es wieder gleich viele Kugeln." : "Die erste Kugel bleibt draußen. Beim zweiten Zug ist eine Kugel weniger da." }, { wert: .5, text: "Die 4 Pfade sind nicht gleich wahrscheinlich. Rechne die zwei passenden aus." }, { wert: e * e / (u * u), text: "Verschiedene Pfade werden zusammengezählt, nicht malgenommen." }],
      sonst: "Es passen zwei Pfade: Rot–Blau und Blau–Rot. Rechne beide aus, dann zähl zusammen.", hilfen: [`Rot–Blau: ${br(r, n)} · ${br(b, m)} = ${br(e, u)}.`, `Blau–Rot: ${br(b, n)} · ${br(r, m)} = ${br(e, u)}.`, `${br(e, u)} + ${br(e, u)} = ${br(2 * e, u)}.`] };
  },
  mindestens() {
    const [o, u] = wuerfel([[1, 2], [1, 4], [1, 5], [2, 5], [1, 10], [3, 10], [4, 10]]), g = u - o, p = 1 - g * g / (u * u);
    return { zahl: [o, u], bild: s => { const add = malen(s, 330); rad(add, 170, 178, 125, [...Array(u)].map((_, i) => ({ teil: 1 / u, art: i < o ? "g" : "n" }))); [[`Gewinn: ${o} von ${u}`, "t-klein"], ["2-mal drehen", "t-gross"], ["mindestens 1: ?", "t-z"]].forEach(([t, c], i) => add(schrift([330, 110 + i * 62], t, c, "start"))); }, label: `Glücksrad mit ${u} gleich großen Feldern, davon ${o} Gewinn. Es wird zweimal gedreht.`,
      text: `Ein Glücksrad hat ${u} gleich große Felder. ${o === 1 ? "1 Feld ist" : `${o} Felder sind`} Gewinn. Du drehst 2-mal.`, chance: true, frage: "Wie wahrscheinlich gewinnst du mindestens einmal?", wert: p, ok: `Bei beiden Drehungen kein Gewinn: ${br(g, u)} · ${br(g, u)} = ${br(g * g, u * u)}. Der Rest bis 1: ${alles(u * u - g * g, u * u)}.`,
      fehler: [{ wert: 2 * o / u, text: "Hast du die beiden Gewinne zusammengezählt? Dann zählst du „zweimal Gewinn“ doppelt. Rechne 1 minus „kein Gewinn“." }, { wert: g * g / (u * u), text: "Das ist: bei beiden Drehungen kein Gewinn. Nimm es noch von 1 weg." }, { wert: o * o / (u * u), text: "Das ist zweimal Gewinn. Einmal reicht aber schon." }, { wert: 2 * o * g / (u * u), text: "Das ist genau ein Gewinn. Zweimal Gewinn gilt auch." }, { wert: o / u, text: "Das gilt für eine Drehung. Du drehst aber 2-mal." }],
      sonst: "Rechne zuerst das Gegenteil aus: bei beiden Drehungen kein Gewinn.", hilfen: [`Kein Gewinn bei einer Drehung: ${br(g, u)}.`, `Bei beiden Drehungen kein Gewinn: ${br(g, u)} · ${br(g, u)} = ${br(g * g, u * u)}.`, `1 − ${br(g * g, u * u)} = ${br(u * u - g * g, u * u)}.`] };
  },
  drei() {
    const k = wuerfel([[4, 2, 2], [3, 3, 2], [4, 3, 3], [6, 2, 2], [2, 2, 2], [4, 4, 2], [3, 2, 1], [3, 4, 1]]), n = k[0] + k[1] + k[2], u = n * (n - 1), e = k.map(x => x * (x - 1)), s = e[0] + e[1] + e[2], F = ["Rot", "Blau", "Grün"], da = [0, 1, 2].filter(i => e[i]);
    const pfad = i => `${F[i]}–${F[i]}: ${br(k[i], n)} · ${br(k[i] - 1, n - 1)} = ${br(e[i], u)}`, plus = da.map(i => br(e[i], u)).join(" + ");
    return { zahl: k, bild: v => beutelBild(v, misch3(k), [[`${k[0]} rot`, ""], [`${k[1]} blau`, ""], [`${k[2]} grün`, ""], ART(false), ["zwei gleiche: ?", "t-z"]]), label: `Beutel mit ${k[0]} roten, ${k[1]} blauen und ${k[2]} grünen Kugeln, ohne Zurücklegen.`,
      text: `Im Beutel sind ${k[0]} rote, ${k[1]} blaue und ${k[2]} grüne ${k[2] === 1 ? "Kugel" : "Kugeln"}, alle gleich groß. Du ziehst blind zweimal. ${ZUR(false)} Zeichne zuerst den Baum.`, chance: true, frage: "Wie wahrscheinlich sind zwei Kugeln mit derselben Farbe?", wert: s / u,
      ok: `${da.map(pfad).join("<br>")}<br>Zusammen ${alles(s, u)}.`, danach: v => baum3(v, { ...baum3Zahlen(k), hell: da.map(i => i * 4), enden: [...Array(9)].map((_, i) => i % 4 || !e[i / 4] ? null : [e[i / 4], u]) }),
      fehler: [{ wert: 1 / 3, text: "Hast du nur die Pfade gezählt? Das reicht nicht, denn sie sind nicht alle gleich wahrscheinlich. Rechne jeden passenden Pfad aus. Beim zweiten Zug fehlt eine Kugel." }, { wert: da.reduce((x, i) => x + k[i] / n + (k[i] - 1) / (n - 1), 0), text: "Du hast entlang der Pfade zusammengezählt. Entlang eines Pfades wird malgenommen. Erst danach zählst du die Pfade zusammen." }, { wert: (k[0] ** 2 + k[1] ** 2 + k[2] ** 2) / (n * n), text: "So wäre es mit Zurücklegen. Hier fehlt beim zweiten Zug eine Kugel." }, { wert: (k[0] ** 2 + k[1] ** 2 + k[2] ** 2) / u, text: "Unten stimmt es. Oben fehlt beim zweiten Zug aber auch eine Kugel von dieser Farbe." }, { wert: 1 - s / u, text: "Das sind zwei verschiedene Farben. Gesucht sind zwei gleiche." }, ...da.map(i => ({ wert: e[i] / u, text: `Das ist nur ${F[i]}–${F[i]}. Andere Farben können auch zweimal kommen.` }))],
      sonst: "Rechne jeden Pfad mit zwei gleichen Farben aus. Dann zähl die Ergebnisse zusammen.", hilfen: [`${pfad(0)}. Mach es bei den anderen Farben genauso.${k[2] === 1 ? " Zweimal Grün geht nicht, es gibt nur eine grüne Kugel." : ""}`, `${da.slice(1).map(pfad).join(". ")}.`, `${plus} = ${br(s, u)}.`] };
  },
  fehlt() {
    let a, q, p; do { a = wuerfel([2, 3, 4, 5, 6, 8]); q = wuerfel([5, 6, 7, 8, 9]); p = wuerfel([1, 2, 3, 4]); } while (p === 10 - q || a === 4 && p === 2); // von hundert: Regen a0 %, Bus bei Regen q0 %, Bus bei trocken p0 %
    const c = 10 - a, eins = a * q, zwei = c * p, g = eins + zwei, k = x => zahl(x / 10), kk = x => zahl(x / 100), bild = o => v => wortBaum(v, { eins: [`${a}0 %`, `${c}0 %`], zwei: [`${q}0 %`, `${10 - q}0 %`, "?", null], hell: [0, 2], ganz: `beide Wege zum Bus: ${g} %`, ...o });
    return { zahl: [a, q, p], bild: bild(), label: `Baumdiagramm. Regen ${a}0 Prozent, trocken ${c}0 Prozent. Bei Regen Bus ${q}0 Prozent. Bei trockenem Wetter Bus Fragezeichen. Beide Wege zum Bus zusammen ${g} Prozent.`,
      text: `Tom fährt mit dem Bus oder mit dem Rad. An ${a}0 % der Schultage regnet es. Bei Regen nimmt er mit ${q}0 % den Bus. Insgesamt fährt er an ${g} % der Schultage mit dem Bus.`, chance: true, frage: "Mit welcher Wahrscheinlichkeit nimmt er den Bus, wenn es trocken ist?", wert: p / 10,
      ok: `Regen und Bus: ${k(a)} · ${k(q)} = ${kk(eins)}. Für „trocken und Bus“ bleiben ${kk(g)} − ${kk(eins)} = ${kk(zwei)}. Dann ${kk(zwei)} : ${k(c)} = ${k(p)}, also ${p}0 %.`, danach: bild({ zwei: [`${q}0 %`, `${10 - q}0 %`, `${p}0 %`, `${10 - p}0 %`], enden: [`${eins} %`, `${zwei} %`] }),
      fehler: [{ wert: zwei / (a * 10), text: `${k(a)} gehört zu Regen. Am Weg „trocken und Bus“ steht oben ${k(c)}. Teile also durch ${k(c)}.` }, { wert: zwei / 100, text: `Das ist der ganze Weg „trocken und Bus“. Gesucht ist nur der untere Ast. Teile noch durch ${k(c)}.` }, { wert: eins / 100, text: "Das ist der andere Weg: Regen und Bus. Zieh ihn vom Ganzen ab und rechne dann weiter." }, { wert: 1 - p / 10, text: "Das ist der Ast zum Rad. Gesucht ist der Ast zum Bus." }, { wert: g / 100 / (c / 10), text: `Zieh zuerst den Weg „Regen und Bus“ ab. Erst dann teilst du durch ${k(c)}.` }],
      sonst: "Rechne zuerst den Weg „Regen und Bus“ aus. Was fehlt dann noch bis zum Ganzen?", hilfen: [`Regen und Bus: ${k(a)} · ${k(q)} = ${kk(eins)}.`, `Für „trocken und Bus“ bleiben ${kk(g)} − ${kk(eins)} = ${kk(zwei)}.`, `${k(c)} mal die gesuchte Zahl ergibt ${kk(zwei)}. ${kk(zwei)} : ${k(c)} = ${k(p)}, also ${p}0 %.`] };
  },
  gedaechtnis() {
    const [n, r, b] = zufBeutel([5, 8, 10]), k = wuerfel([3, 4, 5]), p = b / n;
    return { zahl: [n, r, k], bild: s => beutelBild(s, misch2(r, b), [...farbig(r, b), [`${k}-mal kam Rot`, ""], ART(true), ["nächste blau: ?", "t-z"]]), label: `${beutelLabel(r, b, true)} ${k}-mal kam Rot.`, text: `Im Beutel sind ${r} rote und ${b} blaue Kugeln, alle gleich groß. Du ziehst blind und legst die Kugel jedes Mal zurück. ${k}-mal hintereinander kam Rot.`, chance: true, frage: "Wie wahrscheinlich ist beim nächsten Zug Blau?", wert: p, ok: `${KENNT} Im Beutel sind wieder alle ${n} Kugeln, davon ${b} blaue: ${alles(b, n)}.`,
      fehler: [{ wert: 1, text: `Sicher ist es nicht. ${KENNT}` }, { wert: r / n, text: "Das ist Rot. Gefragt ist Blau." }, { wert: b / r, text: "Geteilt wird durch alle Kugeln, nicht nur durch die roten." }, { wert: (r / n) ** k * b / n, text: "Das wäre die ganze Reihe von Anfang an. Rot ist aber schon gekommen. Gefragt ist nur der nächste Zug." }, ...(n > k ? [{ wert: b / (n - k), text: "Die gezogenen Kugeln fehlen nicht. Sie kamen jedes Mal zurück." }] : [])],
      sonst: "Denk nur an den nächsten Zug. Was liegt jetzt im Beutel?", hilfen: [`${KENNT} Es zählt nur, was jetzt im Beutel liegt.`, `Alle Kugeln sind wieder drin: ${n}. Davon sind ${b} blau.`, `${br(b, n)}.`] };
  },
  welche() {
    const [text, r, kurz] = wuerfel([["Du würfelst 2-mal mit demselben Würfel. Du willst zwei Sechsen.", 0, "würfeln"], ["Du nimmst blind zwei Bonbons aus einer Tüte und isst sie nacheinander. Du willst zwei mit Kirschgeschmack.", 1, "Bonbon nehmen"], ["Aus einer Klasse werden zwei Kinder für den Tafeldienst gelost. Kein Kind kommt zweimal dran. Es sollen zwei Mädchen sein.", 1, "losen"], ["Du drehst 2-mal an einem Glücksrad. Du willst zweimal Gewinn.", 0, "drehen"], ["Du ziehst eine Karte aus einem Stapel, steckst sie zurück und mischst. Dann ziehst du noch eine. Du willst zwei Herzkarten.", 0, "Karte ziehen"], ["Du ziehst zwei Karten nacheinander und behältst beide in der Hand. Du willst zwei Herzkarten.", 1, "Karte ziehen"]]);
    return { zahl: [text], bild: s => { const add = malen(s, 230); [["1.", 62, kurz], ["2.", 164, kurz]].forEach(([n, y, k]) => { add(gross([60, y], n, "t-gross")); add(schrift([110, y], k, "", "start")); add(el("rect", { x: 440, y: y - 34, width: 230, height: 68, rx: 10, fill: "none", stroke: n === "2." ? "var(--z)" : "var(--gross)", "stroke-width": 4, ...(n === "2." ? { "stroke-dasharray": "11 9" } : {}) })); add(schrift([555, y], n === "2." ? "gleich?" : "Bruch", n === "2." ? "t-z" : "t-gross")); }); }, label: `Zweimal ${kurz}. Ist der Bruch beim zweiten Mal gleich?`, text,
      frage: "Es hat beim ersten Mal geklappt. Mit welchem Bruch rechnest du beim zweiten Mal?", wahl: ["Mit demselben Bruch wie beim ersten Mal", "Mit einem anderen Bruch"], r, ok: r ? "Was beim ersten Mal gezogen wurde, fehlt jetzt. Das ist wie ohne Zurücklegen." : "Beim zweiten Mal ist alles wieder wie am Anfang. Das ist wie mit Zurücklegen.", falsch: () => r ? "Ist beim zweiten Mal noch alles da? Oder fehlt etwas?" : "Fehlt beim zweiten Mal etwas? Oder ist alles wieder wie am Anfang?" };
  }
};
const PLAN = ["mit", "rueck", "ohne", "egal", "drei", "mindestens", "fehlt", "gedaechtnis", "welche"];
let richtig = 0, nr = 0, fig = null;
function gezaehlt(zaehlt, warum) {
  if (!zaehlt) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `${warum} Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
  richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
  if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
}
/* Auswahl beim Üben. Anders als auswahl() in kurs.js macht sie die Seite nicht sofort fertig. */
function wahlUeben(ziel, a) {
  ziel._chance = ziel._chanceWar = false; let daneben = 0;
  ziel.innerHTML = `<div class="aufgabe"><p>${a.frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.querySelector(".antwort");
  a.wahl.forEach((t, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; const ja = i === a.r; aus.className = "antwort " + (ja ? "ok" : "hinweis"); aus.innerHTML = `<p>${ja ? "<strong>Richtig.</strong> " + a.ok : a.falsch(i)}</p>`; inSicht(aus);
      if (!ja) return void daneben++; box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; gezaehlt(!daneben, "Diese zählt nicht, weil du geraten haben könntest."); }; });
}
function ueben() {
  const art = PLAN[nr] || wuerfel(PLAN), alt = fig && String(fig.zahl), gefuehrt = nr < 2; let a; nr++;
  do a = NIMM[art](); while (String(a.zahl) === alt);
  fig = a; a.jetzt = a.wert; $("ueb-neu").classList.remove("haupt");
  a.bild($("s7"), gefuehrt); $("s7").setAttribute("aria-label", a.label); $("ueb-gegeben").textContent = a.text;
  const ziel = $("a-ueben"); if (a.wahl) return wahlUeben(ziel, a);
  const sauber = (l, w) => l.filter((f, i) => Math.abs(f.wert - w) > 1e-6 && !l.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6)).map(f => Math.abs(f.wert - w) < .0101 ? { ...f, tol: .0006 } : f); // nah an der Lösung nur, wenn er genau getroffen ist
  const danach = () => { if (a.danach) { a.danach($("s7")); inSicht(ziel.querySelector(".antwort")); } };
  const zwei = (vorn = "") => { a.jetzt = a.wert; if (vorn) a.bild($("s7"), false); (a.chance ? chance : anzahl)(ziel, { frage: vorn + a.frage, wert: a.wert, ok: a.ok, fehler: sauber(a.fehler, a.wert), sonst: a.sonst, offen: true, hilfen: vorn ? a.hilfen.slice(1) : a.hilfen, ...(a.einheit ? { einheit: a.einheit } : {}),
    dann: (v, stufe) => { gezaehlt(stufe < (vorn ? a.hilfen.length - 1 : a.hilfen.length), "Diese stand schon in der Hilfe."); danach(); } }); };
  if (!gefuehrt) return zwei();
  const { chance: ch, ...v } = a.vor; a.jetzt = v.wert;
  (ch ? chance : anzahl)(ziel, { offen: true, ...v, auch: a.wert, fehler: sauber(v.fehler, v.wert), dann: () => {
    // Wer hier schon das Endergebnis eintippt, ist fertig
    if (Math.abs(ziel._letzt - a.wert) <= .0061 && Math.abs(ziel._letzt - v.wert) > .0061) { ziel.querySelector(".antwort").innerHTML = `<p><strong>Richtig.</strong> Das ist schon das Endergebnis. ${a.ok}</p>`; ziel.querySelector(".aufgabe>p").textContent = a.frage; gezaehlt(true); return danach(); }
    $("ueb-gegeben").innerHTML = `${a.text}<br><strong>Richtig.</strong> ${v.ok}`; zwei("Schritt 2 von 2: "); ziel.querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.jetzt; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn, die Socken vom Anfang ---------- */
for (const i of ["e1", "e2"]) beutelBild($(i), misch2(6, 4), [["6 rot", ""], ["4 blau", ""], ["ohne Zurücklegen", "t-gross"]], true);
erwisch([["Im Beutel sind 10 Kugeln. 6 davon sind rot.", "Diese Zeile stimmt: 6 + 4 = 10."], ["Die erste Kugel ist rot: 6/10.", "Diese Zeile stimmt. Beim ersten Zug sind 6 von 10 Kugeln rot."], ["Die erste war rot. Dann ist die zweite auch rot mit 6/10.", null], ["6/10 · 6/10 = 36/100 = 36 %.", "36 % ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Die erste war rot. Eine rote Kugel fehlt. Dann ist die zweite auch rot mit 5/9.", 4: 0 }, tipp: "Was liegt beim zweiten Zug noch im Beutel?", ok: "Er hat so gerechnet, als läge die erste Kugel wieder im Beutel. Sie ist aber draußen. Beim zweiten Zug sind es andere Zahlen." });
chance($("a-erwisch"), { frage: "Wie wahrscheinlich sind beide Kugeln rot?", wert: 1 / 3,
  ok: `${br(6, 10)} · ${br(5, 9)} = ${br(30, 90)} = ${br(1, 3)} ≈ 33 %.`, dann: () => baumBild($("e2"), { ...baumZahlen(6, 4, false), hell: [0], enden: [[30, 90]] }),
  fehler: [{ wert: .36, text: "Das ist sein Ergebnis. Beim zweiten Zug fehlt aber eine rote Kugel." }, { wert: 5 / 9, text: "Das ist nur der zweite Zug. Die erste Kugel muss auch rot sein." }, { wert: .4, text: "Beim zweiten Zug fehlt auch eine rote Kugel. Es sind nur noch 5 rote." }, { wert: .3, text: "Beim zweiten Zug sind es insgesamt auch weniger Kugeln: nur noch 9." }, { wert: .6, text: "Das ist nur der erste Zug. Die zweite Kugel muss auch rot sein." }, { wert: 6 / 10 + 5 / 9, text: "Du hast zusammengezählt. Entlang eines Pfades wird malgenommen." }],
  sonst: "Wie viele rote und wie viele Kugeln insgesamt sind beim zweiten Zug noch da?", hilfen: [`1. Zug: 6 von 10 sind rot, also ${br(6, 10)}.`, `2. Zug: Eine rote fehlt. 5 von 9 sind rot, also ${br(5, 9)}.`, `${br(6, 10)} · ${br(5, 9)} = ${br(30, 90)} = ${br(1, 3)}.`] });
schublade($("p1"), null, 1);
zweiSchritte($("a-socken"), { frage: "Wie wahrscheinlich sind beide Socken <u>rot</u>?", wert: .3, ok: `Beide rot: ${br(3, 5)} · ${br(2, 4)} = ${br(6, 20)}.`,
  fehler: [{ wert: .36, text: "So wäre es mit Zurücklegen. Die erste Socke liegt aber nicht mehr in der Schublade." }, { wert: .1, text: "Das ist: beide grün. Gefragt ist hier: beide rot." }, { wert: .6, text: "Das ist nur die erste Socke. Die zweite muss auch rot sein." }, { wert: .5, text: "Das ist nur die zweite Socke. Die erste muss auch rot sein." }, { wert: .24, text: "Es sind insgesamt auch weniger Socken: nur noch 4." }, { wert: .45, text: "Beim zweiten Mal ist auch eine rote weniger da: nur noch 2." }, { wert: 1.1, text: "Du hast zusammengezählt. Entlang eines Pfades wird malgenommen." }],
  sonst: "Wie viele rote sind es beim ersten Griff? Wie viele beim zweiten?", hilfen: [`Erster Griff: 3 von 5 Socken sind rot, also ${br(3, 5)}.`, `Eine rote ist draußen. Zweiter Griff: 2 von 4 sind rot, also ${br(2, 4)}.`, `${br(3, 5)} · ${br(2, 4)} = ${br(6, 20)}.`] },
  { frage: "Wie wahrscheinlich sind zwei <u>gleiche</u> Socken, egal in welcher Farbe?", wert: .4, ok: `Beide rot: ${br(6, 20)}. Beide grün: ${br(2, 5)} · ${br(1, 4)} = ${br(2, 20)}. Zusammen ${alles(8, 20)}. Es ist also nicht halb, halb: Zwei gleiche kommen seltener. Der Computer hat 1000 Paare gezogen: ${oft(1000, () => { const [a, b] = blind(SOCKEN, false); return a === b; })}-mal waren sie gleich.`,
  fehler: [{ wert: .3, text: "Das sind nur die roten. Zwei grüne sind auch gleich. Rechne den zweiten Pfad aus und zähl ihn dazu." }, { wert: .1, text: "Das sind nur die grünen. Zähl die roten dazu." }, { wert: .6, text: "Das sind zwei verschiedene Socken. Gefragt sind zwei gleiche." }, { wert: .5, text: "„Halb, halb“ dachte auch der Professor, und das war falsch. Rechne nach: beide rot plus beide grün." }, { wert: .52, text: "So wäre es mit Zurücklegen. Die erste Socke ist aber draußen." }, { wert: .03, text: "Verschiedene Pfade werden zusammengezählt, nicht malgenommen." }, { wert: .2, text: "Unten bleibt die 20 stehen. Nur oben wird zusammengezählt: 6 + 2." }],
  sonst: "Zwei Pfade passen: beide rot oder beide grün. Rechne auch den zweiten aus, dann zähl zusammen.", hilfen: [`Beide grün, erster Griff: 2 von 5, also ${br(2, 5)}. Zweiter Griff: Eine grüne fehlt, also ${br(1, 4)}.`, `${br(2, 5)} · ${br(1, 4)} = ${br(2, 20)}.`, `Beide Pfade passen, also zusammenzählen: ${br(6, 20)} + ${br(2, 20)} = ${br(8, 20)} = 40 %.`] },
  { zwischen: () => schublade($("p1"), null, 2), dann: () => { const o = { f: ["R", "G"], ...baumZahlen(3, 2, false), hell: [0, 3], enden: [[6, 20], null, null, [2, 20]] }; zeigen("p1", 3200, (s, t) => summeBild(s, o, 0, 3, [8, 20], t)); } });
szeneDrei();

/* Rechnungen brechen nicht mitten in der Zeile um */
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/ ([+−·:=]) (?=[\d?])/g, "\u00a0$1\u00a0").replace(/(\d) (?=%|€)/g, "$1\u00a0").replace(/(\d)-mal/g, "$1\u2011mal"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-b5", { seite: "links" });
nachAntwort("a-o1", { satz: "„Eine rote weniger. Bei mir fehlt immer die Socke.“" });
nachAntwort("a-erwisch", { gesicht: "verlegen" });
starten();

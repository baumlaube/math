"use strict";
/* Lektion Wahrscheinlichkeit: Zeichnungen, Simulation und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js.
   Farben durchgehend: günstig / Gewinn orange, alle blau, gesucht lila, Niete grau. */
const W6 = () => 1 + Math.floor(Math.random() * 6);
const br = (o, u) => bruch(o, u);
const pz = (p, st = 1) => zahl(p * 100, st) + " %";
const malen = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const gross = (p, t, kl = "", anker) => { const e = schrift(p, t, kl, anker); e.classList.add("gr"); return e; };

/* ---------- Zeichnungen ---------- */
const AUGEN = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
/* Ein Würfel, Mitte (x|y), Kante s. n = Augen, "?" oder "" */
function wuerfelBild(add, x, y, s, n, { mark = false, farbe = "var(--klein)" } = {}) {
  add(el("rect", { x: x - s / 2, y: y - s / 2, width: s, height: s, rx: s * .18, fill: "var(--papier)", stroke: mark ? farbe : "var(--text)", "stroke-width": mark ? 9 : 4, ...(n === "?" ? { "stroke-dasharray": "12 9" } : {}) }));
  if (n === "?") { const t = gross([x, y + 17], "?", "t-z"); add(t); return; }
  (AUGEN[n] || []).forEach(([a, b]) => add(el("circle", { cx: x + a * s * .26, cy: y + b * s * .26, r: s * .09, fill: mark ? farbe : "var(--text)" })));
}
function seitenBild(svg, mark = []) { const add = malen(svg, 170); for (let i = 1; i <= 6; i++) wuerfelBild(add, 60 + (i - 1) * 120, 85, 96, i, { mark: mark.includes(i) }); }
function reihe(svg, werte) { const add = malen(svg, 170), n = werte.length, a = Math.min(120, 700 / n); werte.forEach((w, i) => wuerfelBild(add, 360 + (i - (n - 1) / 2) * a, 85, a * .8, w, { mark: w === 6 })); }
function muenzen(svg, werte) {
  const add = malen(svg, 170), n = werte.length, a = Math.min(130, 700 / n);
  werte.forEach((w, i) => { const x = 360 + (i - (n - 1) / 2) * a; add(el("circle", { cx: x, cy: 85, r: a * .43, fill: "var(--papier)", stroke: "var(--text)", "stroke-width": 4, ...(w === "?" ? { "stroke-dasharray": "12 9" } : {}) })); add(w === "?" ? gross([x, 102], "?", "t-z") : schrift([x, 96], w)); });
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
/* Lostrommel: Mitte x, Boden y. Die Lose darin sind nur angedeutet, gezählt wird mit der Beschriftung. */
function trommel(add, x, y, b, h, name = "Lose", lose = null) {
  const o = b / 2, u = b * .4;
  if (lose) lose.forEach((g, i) => add(el("rect", { x: x + (i - (lose.length - 1) / 2) * 38 - 15, y: y - h - 34, width: 30, height: 50, rx: 4, fill: g ? "#ff9d3c" : "#f2efe8", stroke: g ? "#5b2714" : "#8b8578", "stroke-width": 3 })));
  else for (let i = 0; i < 9; i++) add(el("rect", { x: x - o * .8 + i * o * .17, y: y - h - 12 - Math.sin(i * .39 + .1) * 15, width: b * .17, height: b * .11, rx: 3, fill: i % 2 ? "#ffe08a" : "#fff6d6", stroke: "#8a6a3e", "stroke-width": 2, transform: `rotate(${(i * 47) % 60 - 30} ${x - o * .8 + i * o * .17 + b * .08} ${y - h})` }));
  add(el("path", { d: `M${x - o} ${y - h}H${x + o}L${x + u} ${y}H${x - u}Z`, fill: "#b5532f", stroke: "#5b2714", "stroke-width": 4, "stroke-linejoin": "round" }));
  for (const t of [.22, .8]) add(linie([x - o + (o - u) * t, y - h * (1 - t)], [x + o - (o - u) * t, y - h * (1 - t)], { stroke: "#f0c36a", "stroke-width": 7 }));
  if (name) { const e = schrift([x, y - h * .38], name); e.style.fill = "#fff"; e.style.stroke = "#5b2714"; add(e); }
}
/* Eine Trommel mit Beschriftung daneben: zeilen [[Text, Klasse]]. lose: genau diese Lose schauen heraus (true = Gewinn). prof: Er steht rechts daneben */
function trommelBild(svg, zeilen, { lose = null, prof = false } = {}) {
  const add = malen(svg, 250); trommel(add, prof ? 140 : 190, 225, 210, 160, "Lose", lose);
  if (prof) { const p = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", class: "prof-da", transform: "translate(640,232) scale(1.15)" })); p.innerHTML = profBild("steht"); }
  zeilen.forEach(([t, k], i) => add(schrift([prof ? 285 : 345, 137 + (i - (zeilen.length - 1) / 2) * 56 + 8], t, k, "start")));
}
const gewNie = (g, n) => [[`${g} ${g === 1 ? "Gewinn" : "Gewinne"}`, "t-klein"], [`${n} Nieten`, "nt"]];
function zweiTrommeln(svg, a, b) {
  const add = malen(svg, 330);
  [[a, 185, "A"], [b, 535, "B"]].forEach(([t, x, n]) => { const k = t.gleich ? 1 : .72 + Math.min(1, t.alle / Math.max(a.alle, b.alle)) * .28; trommel(add, x, 215, 210 * k, 160 * k, n); add(schrift([x, 262], `${t.alle} Lose`, "t-gross")); add(schrift([x, 308], `${t.g} Gewinne`, "t-klein")); });
}
/* Zwei kleine Trommeln, aufgeschnitten, mit je 10 Losen. u von 0 bis 1: Die Lose wandern in die große Trommel, aus jeder kleinen wird eine Reihe. */
function mischBild(svg, u, fertig = false) {
  const add = malen(svg, 490), weich = v => v * v * (3 - 2 * v);
  const topf = (x, y, b, h) => { add(el("path", { d: `M${x - b / 2} ${y - h}H${x + b / 2}L${x + b / 2 - 14} ${y}H${x - b / 2 + 14}Z`, fill: "#b5532f", stroke: "#5b2714", "stroke-width": 5, "stroke-linejoin": "round" })); };
  for (const x of [185, 535]) { topf(x, 118, 262, 106); add(schrift([x, 156], "10 Lose", "t-gross")); add(schrift([x, 193], "3 Gewinne", "t-klein")); }
  topf(260, 408, 470, 112);
  if (u < .02) for (const [d, s] of [["M185 210V276", 185], ["M535 210V240Q535 262 440 280", 0]]) { add(el("path", { d, fill: "none", stroke: "var(--text)", "stroke-width": 5 })); add(el("path", { d: s ? "M173 262L185 278L197 262" : "M459 265L438 281L463 290", fill: "none", stroke: "var(--text)", "stroke-width": 5 })); }
  for (const k of [0, 1]) for (let i = 0; i < 10; i++) {
    const g = [1, 4, 8].includes(i), v = weich(Math.min(1, Math.max(0, u * 2.1 - (k * 10 + i) * .055))), a = [[185, 535][k] - 90 + (i % 5) * 45, i < 5 ? 40 : 86], b = [260 - 189 + i * 42, k ? 380 : 330];
    add(el("rect", { x: a[0] + (b[0] - a[0]) * v - 17, y: a[1] + (b[1] - a[1]) * v - Math.sin(v * Math.PI) * 26 - 16, width: 34, height: 32, rx: 4, fill: g ? "#ff9d3c" : "#f2efe8", stroke: g ? "#5b2714" : "#8b8578", "stroke-width": g ? 4 : 2 }));
  }
  if (u >= 1) for (const y of [341, 391]) add(schrift([512, y], "3 von 10", "t-klein", "start"));
  add(schrift([40, 458], "20 Lose,", "t-gross", "start")); add(schrift([190, 458], fertig ? "davon 6 Gewinne" : "davon ? Gewinne", fertig ? "t-klein" : "t-z", "start"));
}
let mischLauf = 0;
function mischen() {
  const lauf = ++mischLauf; if (ruhig) return mischBild($("t1"), 1, true);
  mischBild($("t1"), 0, true); const t0 = performance.now() + 900;
  (function b(t) { if (lauf !== mischLauf) return; const u = Math.min(Math.max((t - t0) / 3000, 0), 1); mischBild($("t1"), u, true); if (u < 1) requestAnimationFrame(b); })(t0);
}
/* Das ganze Bild in den Blick holen, sonst läuft die Bewegung über dem Bildschirmrand */
const mischenZeigen = () => { mischen(); setTimeout(() => $("t1").closest(".rahmen").scrollIntoView({ block: "start", behavior: ruhig ? "auto" : "smooth" }), 60); };
$("t1-noch").onclick = mischenZeigen;
/* Balken für alle Lose. teil = bekanntes Stück */
function balken(svg, teil, namen, werte) {
  const add = malen(svg, 225), x = 30, b = 660, m = x + b * teil;
  add(el("rect", { x, y: 70, width: b * teil, height: 80, fill: "var(--klein)", "fill-opacity": .55 })); add(el("rect", { x: m, y: 70, width: b * (1 - teil), height: 80, fill: "var(--leise)", "fill-opacity": .2 }));
  add(el("rect", { x, y: 70, width: b, height: 80, fill: "none", stroke: "var(--text)", "stroke-width": 4 })); add(linie([m, 70], [m, 150], { stroke: "var(--text)", "stroke-width": 4 }));
  const links = teil < .3; add(schrift([links ? x : x + b * teil / 2, 50], namen[0], "t-klein", links ? "start" : "middle")); add(schrift([teil > .7 ? x + b : m + b * (1 - teil) / 2, 50], namen[1], "", teil > .7 ? "end" : "middle"));
  add(schrift([links ? x : x + b * teil / 2, 192], werte[0], "t-klein", links ? "start" : "middle")); add((werte[1] === "?" ? gross : schrift)([teil > .7 ? x + b : m + b * (1 - teil) / 2, 195], werte[1], "t-z", teil > .7 ? "end" : "middle"));
}
function skala(svg, drueber) {
  const add = malen(svg, 210), x0 = 105, x = v => x0 + v * 380;
  add(linie([x(0), 110], [x(1), 110], { stroke: "var(--gross)", "stroke-width": 10 }));
  for (const [v, t, u] of [[0, "0", "unmöglich"], [.5, "0,5", "halb-halb"], [1, "1", "sicher"]]) { add(linie([x(v), 90], [x(v), 130], { stroke: "var(--text)", "stroke-width": 5 })); add(schrift([x(v), 70], t, "t-gross")); add(schrift([x(v), 172], u)); }
  if (drueber) { add(linie([x(1), 110], [x(1.4), 110], { stroke: "var(--z)", "stroke-width": 5, "stroke-dasharray": "10 12" })); add(schrift([x(1.4), 121], "✗", "t-z")); add(schrift([x(1.4), 70], "1,4", "t-z")); }
}
/* Rad oder Würfel links, daneben, wie oft und was gesucht ist */
function vieleMale(svg, { p, wurf }, zeilen) {
  const add = malen(svg, 270);
  if (wurf) wuerfelBild(add, 165, 135, 150, 6, { mark: true }); else rad(add, 165, 148, 105, [{ teil: p, art: "g" }, { teil: 1 - p, art: "n" }]);
  zeilen.forEach(([t, k], i) => add(schrift([320, 146 + (i - (zeilen.length - 1) / 2) * 58], t, k, "start")));
}
function feldRad(svg, n, k) {
  const add = malen(svg, 390), start = Math.floor(Math.random() * n), f = [...Array(n)].map((_, i) => ({ teil: 1 / n, art: "n" }));
  for (let i = 0, s = start; i < k; i++) { f[s % n].art = "g"; s += n > 2 * k ? 2 : 1; }
  rad(add, 250, 210, 165, f); add(el("rect", { x: 465, y: 150, width: 36, height: 36, fill: "var(--klein)", "fill-opacity": .55, stroke: "var(--text)", "stroke-width": 3 })); add(schrift([515, 179], "Gewinn", "t-klein", "start"));
  add(el("rect", { x: 465, y: 220, width: 36, height: 36, fill: "var(--leise)", "fill-opacity": .2, stroke: "var(--text)", "stroke-width": 3 })); add(schrift([515, 249], "Niete", "", "start"));
}

/* ---------- Losstand und Professor ---------- */
const HELL = f => { f.classList.add("stand"); return f; };
/* Professor am Losstand. zuege: Werte der gezogenen Lose */
function losstand(svg, { zuege = null } = {}) {
  HELL(svg); const add = malen(svg, 440);
  const t = (x, y, s, f, g = 32, a) => { const e = schrift([x, y], s, "", a); e.style.cssText = `fill:${f};stroke:#fff;font-size:${g}px`; return add(e); };
  add(el("rect", { width: 720, height: 345, fill: "#cdeafc" })); add(el("rect", { y: 345, width: 720, height: 95, fill: "#8cc36c" }));
  for (const x of [452, 700]) add(linie([x, 100], [x, 350], { stroke: "#7a4b2a", "stroke-width": 10 }));
  add(el("rect", { x: 452, y: 270, width: 248, height: 84, fill: "#c98f56", stroke: "#7a4b2a", "stroke-width": 4 }));
  for (let i = 0; i < 6; i++) add(el("path", { d: `M${440 + i * 46} 66H${486 + i * 46}V104Q${463 + i * 46} 126 ${440 + i * 46} 104Z`, fill: i % 2 ? "#fff" : "#d6402b", stroke: "#8d2417", "stroke-width": 2 }));
  add(el("rect", { x: 466, y: 128, width: 220, height: 130, rx: 8, fill: "#fff", stroke: "#24221f", "stroke-width": 3 }));
  t(576, 164, "1 Los: 2 €", "#24221f"); t(576, 203, "100 Lose", "#1259a8"); t(576, 242, "20 Gewinne", "#b84a00");
  const p = add(el("g", { class: "prof-da", "stroke-linecap": "round", "stroke-linejoin": "round" })); p.innerHTML = `<g transform="translate(190,366) scale(-1.45,1.45)">${profBild("steht")}</g>`; losFilm.trommel(add, 340, 280, 66);
  if (zuege) for (let i = 0; i < 10; i++) {
    const x = 9 + i * 71, v = zuege[i], g = v > 0;
    add(el("rect", { x, y: 384, width: 63, height: 46, rx: 4, fill: v === undefined ? "none" : g ? "#ffd27a" : "#f2efe8", stroke: g ? "#b84a00" : "#3d5a2f", "stroke-width": g ? 4 : 2, ...(v === undefined ? { "stroke-dasharray": "6 6" } : {}) }));
    if (v !== undefined) { const e = schrift([x + 31.5, 413], v + " €"); e.style.cssText = `fill:${g ? "#b84a00" : "#625d55"};stroke:none;font-size:27px`; add(e); }
  }
}
/* ---------- Film: Das fünfte Los ----------
   Drehbuch: entwurf/drehbuecher/wahrscheinlichkeit.md. Gezeichnet in 390 × 299 Punkten, unten bleiben rund 50 für die Knöpfe frei.
   15 Lose: 11 öffnet er, alle Nieten. 4 verschenkt er, davon ist eins ein Gewinn, drei bleiben zu. */
const losFilm = (() => {
  const RAND = "#3b2c21", D = "#24221f", LP = "#8a1660", TH = 202;
  const gruppe = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, flaeche = (d, fill, a = {}) => el("path", { d, fill, ...a }), zug = (d, st = RAND, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const kasten = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), schrift2 = (x, y, t, gr = 16, f = D) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, G = "#8f8779";
  return { zuckt: `<ellipse cx="-10.4" cy="-116" rx="6.6" ry="8" fill="#fff" stroke="${R}" stroke-width="1.2"/><circle cx="-11" cy="-115.6" r="1.8" fill="#1d1a19"/><path d="M-1.4-115.4Q4.6-111 10.8-115.8Q9.6-109.6 4.6-109.6Q-.4-109.6-1.4-115.4Z" fill="#fff" stroke="${R}" stroke-width="1"/><circle cx="4" cy="-112.6" r="1.7" fill="#1d1a19"/><path d="M-2-115.4Q4.6-124 11.2-115.8Q4.6-111-2-115.4Z" fill="#e9b48c" stroke="${R}" stroke-width="1.2"/>` + s("M-17-127.6q4-3.6 9-1.4M0-122.4q5-1 10.6-4.4", G, 2.8) + s("M13.4-119l3.4-2M14-115.8h3.8M13.4-112.8l3.2 1.8", "#c22a22", 1.5) + `<path d="M-11.6-101.4Q-2-96.4 10.4-104Q7-90.4-1.8-90.6Q-9.6-91-11.6-101.4Z" fill="#fff" stroke="${R}" stroke-width="1.4"/>` + s("M-10-97.4Q-1.6-93.4 8.8-98.4", R, .9),
    kuss: s("M-13.6-115.6q3.4 3 7 0M0-115.6q3.8 3.2 8 0", R, 2) + s("M-14-122.6q3-2.4 6.4-1M.4-123.6q4-2.6 7.6 0", G, 2.6) + `<path d="M-6.4-100.2q3-2.6 4.6.4q3-1.8 2.8 1.2q-.6 1.6-2 1.6q1.6 1.2.2 3q-2.4 1.6-4.4-.8z" fill="#c9675c" stroke="${R}" stroke-width="1"/>`,
    ratlos: `<ellipse cx="-9.8" cy="-116" rx="4.6" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="-11" cy="-114" r="2" fill="#1d1a19"/><ellipse cx="4" cy="-116" rx="4.6" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="2.6" cy="-114" r="2" fill="#1d1a19"/>` + s("M-15-122.4l7-1.6M.4-128.4q4.4-3 8 .4", G, 2.6) + s("M-8.4-97.4q3-3 5.6-.6t5.6-1.6", R, 1.9) }; })());
{ const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, br = d => s(d, "#8f8779", 2.6), a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${R}" stroke-width="1.1"/>`, G = PROFFIGUR.GESICHT; G.augenhoch = a(-9.8) + a(3.8) + `<circle cx="-9.6" cy="-119.4" r="2"/><circle cx="4" cy="-119.4" r="2"/>` + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + s("M-6-98H1.6", R, 1.7);
  G.zucktzu = G.zuckt.replace("Q4.6-111-2-115.4Z", "Q4.6-107-2-115.4Z").replace("M0-122.4q5-1 10.6-4.4", "M0-120.6q5-.4 10.6-3"); } // zucktzu: Das Lid ist gerade unten
function professor({ x, y, gr = 160, haltung = "steht", gesicht, greift, greift2, spiegel = false, dreh = 0, um = [0, 0], mehr = {} }) {
  const m = gr / 160, o = { ...(typeof haltung === "string" ? PROFFIGUR.HALTUNG[haltung] : haltung), ...mehr }; if (gesicht) o.gesicht = gesicht;
  const arm = (ziel, sx) => { const r = dreh * Math.PI / 180, px = (ziel[0] - x) / m * (spiegel ? -1 : 1) - um[0], py = (ziel[1] - y) / m - um[1], qx = px * Math.cos(r) + py * Math.sin(r) + um[0], qy = -px * Math.sin(r) + py * Math.cos(r) + um[1], dx = qx - sx, dy = qy + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI; return [w - 6, w + 6, Math.hypot(dx, dy) / 43.8]; };
  if (greift) o.arm = arm(greift, -10); if (greift2) o.arm2 = arm(greift2, 12);
  const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m}) rotate(${dreh} ${um[0]} ${um[1]})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(o); return g;
}
/* Los: zu (alle gleich), niete (grau), gewinn (golden) */
const sternBahn = (r, k = .45) => "M" + Array.from({ length: 10 }, (_, i) => { const w = i * Math.PI / 5, q = i % 2 ? r * k : r; return (q * Math.sin(w)).toFixed(1) + " " + (-q * Math.cos(w)).toFixed(1); }).join("L") + "Z";
function los(x, y, art = "zu", m = 1, dreh = 0) {
  const g = el("g", { class: "los", transform: `translate(${x} ${y}) rotate(${dreh}) scale(${m})`, "stroke-linejoin": "round" }), r = f => kasten(-15, -10.5, 30, 21, f, { rx: 2, stroke: art === "gewinn" ? "#8a5a00" : art === "niete" ? "#6f6a60" : "#8a6a3e", "stroke-width": 1.8 });
  if (art === "zu") g.append(flaeche("M-15-10.5H15V-4a3.6 3.6 0 0 0 0 8V10.5H-15V4a3.6 3.6 0 0 0 0-8Z", "#ffe08a", { stroke: "#8a6a3e", "stroke-width": 1.8 }), schrift2(0, .6, "LOS", 10.5, "#8d2417"));
  if (art === "niete") g.append(r("#cfccc4"), el("circle", { cx: -4, cy: -3, r: 1.5, fill: "#4f4a43" }), el("circle", { cx: 4, cy: -3, r: 1.5, fill: "#4f4a43" }), zug("M-5 5.5Q0 .5 5 5.5", "#4f4a43", 1.9));
  if (art === "gewinn") g.append(r("#ffcf3a"), flaeche(sternBahn(8.4), "#fff7d0", { stroke: "#8a5a00", "stroke-width": 1.3 })); return g;
}
/* Lostrommel aus Glas, x, y = Mitte der Kugel, r = Radius. Alle Lose sehen gleich aus und sind nur angedeutet */
function lostrommel(x, y, r = 50) {
  const g = gruppe({}, zug(`M${x - r * .9} ${y + r * 1.35}L${x - r * 1.08} ${y}M${x + r * .9} ${y + r * 1.35}L${x + r * 1.08} ${y}M${x - r * 1.1} ${y + r * 1.35}H${x + r * 1.1}`, "#8d2417", r * .13), el("circle", { cx: x, cy: y, r, fill: "#eef8fd", stroke: "#5d7685", "stroke-width": 3 }));
  for (let i = 0; i < 150; i++) { const a = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, c = Math.abs(Math.sin(i * 78.233) * 12543.7) % 1, X = (a * 2 - 1) * r * .84, Y = -r * .22 + c * r * 1.06; if (Math.hypot(X, Y) < r * .82) g.append(los(x + X, y + Y, "zu", r / 105, (i * 47) % 120 - 60)); }
  g.append(flaeche(`M${x - r * .7} ${y - r * .3}Q${x - r * .5} ${y - r * .75} ${x - r * .1} ${y - r * .8}Q${x - r * .4} ${y - r * .6} ${x - r * .54} ${y - r * .22}Z`, "#fff", { opacity: .9 }), el("circle", { cx: x - r * 1.08, cy: y, r: r * .1, fill: "#f0c36a", stroke: "#5b2714", "stroke-width": 1.5 }), el("circle", { cx: x + r * 1.08, cy: y, r: r * .1, fill: "#f0c36a", stroke: "#5b2714", "stroke-width": 1.5 }), zug(`M${x + r * 1.08} ${y}h${r * .2}v${r * .34}h${r * .16}`, "#5b2714", r * .08)); return g;
}
/* Aufblasbarer Flamingo, Blick nach links, x, y = Boden, 150 breit und 150 hoch bei m = 1. luft: 1 prall, um 0.4 noch schlaff (Hals hängt) */
function flamingo({ x, y, m = 1, luft = 1, spiegel = false, blick = [-.5, .3] }) {
  const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m})`, "stroke-linejoin": "round", "stroke-linecap": "round" }), P = "#ff7fb0", D = "#8f1f52", R = { stroke: D, "stroke-width": 2.6 }, u = Math.max(0, Math.min(1, luft)), mi = (a, b) => a + (b - a) * u;
  const hals = `M-34 ${mi(-14, -26)}C${mi(-60, -84)} ${mi(-30, -52)} ${mi(-66, -8)} ${mi(-46, -84)} ${mi(-78, -38)} ${mi(-24, -116)}`, K = [mi(-80, -44), mi(-20, -122)];
  g.append(flaeche(`M44 ${mi(-20, -34)}Q74 ${mi(-22, -66)} 78 ${mi(-20, -58)}Q80 ${mi(-14, -30)} 52 -12Z`, "#ff5c98", R), el("ellipse", { cx: 6, cy: mi(-11, -25), rx: 62, ry: mi(11, 25), fill: P, ...R }), el("ellipse", { cx: 8, cy: mi(-14, -34), rx: 34, ry: mi(4, 9), fill: "#ffb3d1", stroke: D, "stroke-width": 2 }));
  g.append(zug(hals, D, mi(17, 23)), zug(hals, P, mi(12, 18)), flaeche(`M8 ${mi(-9, -22)}Q30 ${mi(-20, -44)} 54 ${mi(-10, -26)}Q46 -6 22 -8Q8 -10 8 ${mi(-9, -22)}Z`, "#ff5c98", R));
  const k = el("g", { transform: `translate(${K}) rotate(${mi(-70, 0)})` }); k.append(flaeche("M-12-4Q-32-6-36 8Q-37 18-31 21Q-27 12-10 10Z", "#fff3e0", R), flaeche("M-35.4 5Q-38 17-31 21Q-28.6 15-23.6 12.4Q-27 6-35.4 5Z", "#24221f"), el("circle", { r: 17, fill: P, ...R }), el("ellipse", { cx: -5, cy: -4, rx: 6.6, ry: 7.4, fill: "#fff", stroke: D, "stroke-width": 1.6 }), el("circle", { cx: -5 + blick[0] * 3, cy: -4 + blick[1] * 3, r: 2.8, fill: "#1d1a19" }), flaeche("M-12-5Q-11-12-5-12Q1.4-12 2-5Z", "#ff5c98", { stroke: D, "stroke-width": 1.6 }), zug("M2-7l5-3M1-10l3.6-4.6", D, 2)); g.append(k);
  g.append(zug(`M20 ${mi(-15, -38)}q8-6 20 0`, "#fff", 3, { opacity: .8 }), kasten(60, -14, 9, 7, "#fff", { rx: 2, stroke: D, "stroke-width": 1.6 })); return g;
}
/* Goldenes Leuchten hinter etwas, x, y = Mitte */
const leuchten = (x, y, r = 120) => { const id = "gold" + Math.round(x * 7 + y), v = el("radialGradient", { id }); [[0, "#fffbe0", 1], [.35, "#ffdf62", .95], [1, "#ffc21a", 0]].forEach(([o, f, a]) => v.append(el("stop", { offset: o, "stop-color": f, "stop-opacity": a }))); const g = gruppe({}, v, el("circle", { cx: x, cy: y, r, fill: `url(#${id})` })); for (let i = 0; i < 14; i++) { const w = i * Math.PI / 7 + .15, P = (q, a) => `${x + q * Math.cos(w + a)} ${y + q * Math.sin(w + a)}`; g.append(flaeche(`M${P(r * .3, 0)}L${P(r * 1.15, -.06)}L${P(r * 1.15, .06)}Z`, "#fff0a0", { opacity: .75 })); } return g; };
  const weich = (t, ab, dauer) => { const u = Math.min(Math.max((t - ab) / dauer, 0), 1); return u * u * (3 - 2 * u); };
  const mix = (a, b, u) => a + (b - a) * u, mix2 = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)], bahn = (p, m, q, u) => mix2(mix2(p, m, u), mix2(m, q, u), u);
  const karte = (x, y, b, h) => kasten(x, y, b, h, "#fff", { rx: 7, stroke: D, "stroke-width": 2.5 }), platz = i => [20 + i * 21.76 + Math.floor(i / 5) * 9, 226];
  function denkblase({ x, y, b, h, kopf, op = 1 }, ...t) { const g = gruppe({ opacity: op }); gedankenblase(e => g.append(gruppe({ transform: "scale(.5)" }, e)), { x: 2 * x, y: 2 * y, b: 2 * b, h: 2 * h, kopf: kopf.map(v => 2 * v) }); g.append(...t); return g; }
  /* hand, hand2: linke und rechte Hand als Punkt im Bild */
  function kind({ x = 346, y = 262, gr = 108, hand, hand2, mund = "froh" }) {
    const m = gr / 102, P = (p, a, b) => p ? [(p[0] - x) / m, (p[1] - y) / m] : [a, b], g = gruppe({ transform: `translate(${x} ${y}) scale(${m})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: RAND, "stroke-width": 1.6 }, zug("M-7 0V-34M7 0V-34", "#2f4870", 9), flaeche("M-14-36Q-14-68 0-70Q14-68 14-36Z", "#e8730c"), zug(`M-11-60L${P(hand, -24, -42)}M11-60L${P(hand2, 24, -42)}`, "#f2c6a0", 7), el("circle", { cy: -84, r: 15, fill: "#f2c6a0" }), flaeche("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", "#6d431a"));
    for (const q of [-6, 4]) g.append(el("circle", { cx: q, cy: -83, r: 1.7, fill: "#1d1a19", stroke: "none" })); g.append(zug({ froh: "M-6-75.5Q-1-71.5 4-75.5", ernst: "M-5-75H4", offen: "M-3-75.5a2.4 2.6 0 1 0 4 0z" }[mund], RAND, 1.6)); return g;
  }
  /* Die Frau, der die Bude gehört: am linken Rand, mit Strohhut */
  function budenfrau() {
    const g = gruppe({ stroke: RAND, "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" }, flaeche("M-6 210V146Q0 128 22 128Q46 128 50 150V210Z", "#fff")); for (const x of [2, 18, 34]) g.append(kasten(x, x === 18 ? 129 : 133, 8, 78, "#3f8fd2", { stroke: "none" }));
    g.append(el("circle", { cx: 24, cy: 106, r: 20, fill: "#e9b48c" }), flaeche("M4 104Q0 126 8 130Q4 116 8 100ZM44 104Q48 126 40 130Q44 116 40 100Z", "#b5482a"), flaeche("M-6 92Q24 100 54 92Q52 86 42 87L40 68Q24 62 8 68L6 87Q-4 86-6 92Z", "#f1d58a"), flaeche("M6.4 84Q24 90 41.6 84L41 77Q24 82 7 77Z", "#d6402b"), el("circle", { cx: 20, cy: 106, r: 1.9, fill: "#1d1a19", stroke: "none" }), el("circle", { cx: 32, cy: 106, r: 1.9, fill: "#1d1a19", stroke: "none" }), zug("M19 115Q26 120 33 115", RAND, 1.8));
    return g;
  }
  const plakat = () => gruppe({}, karte(302, 24, 76, 82), flamingo({ x: 340, y: 100, m: .44 }), los(360, 40, "gewinn", .85, 6)), schein = (x, y, t, f, d) => gruppe({ transform: `translate(${x} ${y}) rotate(${d})` }, kasten(-19, -10.5, 38, 21, f, { rx: 2, stroke: D, "stroke-width": 1.6 }), schrift2(0, .5, t, 12.5, "#fff"));
  const zweiEuro = (x, y, r) => gruppe({}, el("circle", { cx: x, cy: y, r, fill: "#cdd1d6", stroke: "#5f6368", "stroke-width": 2 }), el("circle", { cx: x, cy: y, r: r * .73, fill: "#f0c64a", stroke: "#a87c1c", "stroke-width": 1.5 }), schrift2(x, y + 1, "2 €", r * .72));
  /* Was sich nicht bewegt, wird nur einmal gezeichnet */
  const lager = {}, einmalig = (name, f) => lager[name] ||= f();
  function buehne(svg, { trommel = true, frauHand = null } = {}) {
    svg.setAttribute("viewBox", "0 0 720 552"); const g = gruppe({ transform: `scale(${720 / 390})` }), add = e => (g.append(e), e); svg.replaceChildren(g);
    add(einmalig("hinten", () => { const h = gruppe({}, kasten(0, 0, 390, 299, "#cdeafc"), kasten(0, 146, 390, 153, "#a5d089")); for (const x of [2, 388]) h.append(kasten(x - 4, 0, 8, 260, "#7a4b2a")); for (let i = 0; i < 10; i++) h.append(flaeche(`M${i * 39} 0h39v10q-19.5 13-39 0z`, i % 2 ? "#fff" : "#d6402b", { stroke: "#8d2417", "stroke-width": 1.5 })); return h; }));
    if (trommel) { add(einmalig("frau", () => budenfrau())); add(einmalig("trommel", () => lostrommel(104, 141, 45))); if (frauHand) { const d = `M42 146Q${mix(42, frauHand[0], .4)} 186 ${frauHand}`; add(zug(d, RAND, 13)); add(zug(d, "#e9b48c", 9.6)); } } return add;
  }
  const theke = (add, lose = "") => { add(kasten(-4, TH, 398, 100, "#c98f56", { stroke: "#7a4b2a", "stroke-width": 2.5 })); add(kasten(0, TH, 390, 7, "#e0ad78")); [...lose].forEach((a, i) => a !== "." && add(los(...platz(i), { n: "niete", g: "gewinn", z: "zu" }[a], .68))); };
  const HAND = [170, 148], IN = [150, 146], ZEIGT = [156, 132];
  return {
    weich, HAND, IN, ZEIGT, bahn, mix2, platz,
    /* zahlt: null oder 0 bis 1 */
    anfang(svg, { op = 1, zahlt = null }) {
      const u = zahlt, holt = u === null ? 0 : weich(u, .5, .4), add = buehne(svg, { frauHand: u === null ? null : [mix(98, 60, holt), mix(194, 182, holt)] }), geld = u === null ? null : u < .5 ? mix2([186, 178], [120, 195], weich(u, .1, .35)) : mix2([120, 195], [74, 182], holt);
      add(einmalig("plakat", plakat)); add(kind({ hand: [320, 158] })); add(professor({ x: 220, y: 290, gr: 190, gesicht: u === null ? "augenhoch" : "freundlich", ...(u === null ? {} : { greift: mix2([190, 180], [158, 190], weich(u, .1, .35) - weich(u, .55, .3)) }) }));
      if (u === null) add(denkblase({ x: 92, y: 8, b: 202, h: 76, kopf: [214, 104], op }, ...[0, 1, 2, 3].map(i => los(124 + i * 32, 46, "niete", .95)), los(260, 46, "gewinn", 1.15)));
      theke(add); add(karte(18, 210, 180, 33)); add(schrift2(44, 227, "100", 19)); add(los(80, 226.5, "zu", .85)); add(zug("M101 226.5H113", D, 4)); add(flaeche("M121 226.5l-11-7v14z", D)); add(schrift2(142, 227, "20", 19, "#b84a00")); add(los(174, 226.5, "gewinn", .85)); add(karte(216, 210, 108, 33)); add(los(242, 226.5, "zu", .85)); add(schrift2(270, 227, "=", 18)); add(schrift2(298, 227, "2 €", 18));
      if (geld) { add(schein(geld[0] + 6, geld[1] - 6, "10 €", "#c8503f", 14)); add(schein(...geld, "20 €", "#2f6fae", -8)); }
    },
    /* hand: vordere Hand. haelt: { art, p, m, dreh }. fliegt: [[Mitte, Drehung]…] offene Nieten in der Luft. huepf: Punkte nach oben */
    zieht(svg, { hand = HAND, haelt, gesicht = "freundlich", lose = "", fliegt = [], huepf = 0, mund = "froh", dreh = 0 }) {
      const add = buehne(svg); add(einmalig("plakat", plakat)); add(kind({ mund })); add(professor({ x: 230, y: 300 - huepf, gr: 230, gesicht, greift: [hand[0], hand[1]], dreh })); theke(add, lose); if (haelt) add(los(...haelt.p, haelt.art, haelt.m || 1.8, haelt.dreh ?? -8)); for (const [p, d] of fliegt) add(los(...p, "niete", 1, d));
    },
    /* Er gibt vier Lose her und winkt ab */
    schenkt(svg, u) {
      const add = buehne(svg), g = weich(u, .08, .3), ab = weich(u, .46, .12), t = Math.max(0, u - .5) * 26, F = u < .4 ? mix2([252, 176], [286, 168], g) : mix2([286, 168], [302, 186], weich(u, .4, .12)), H = ab ? mix2([284, 172], [278 + 11 * Math.sin(t), 112 + 4 * Math.cos(t)], ab) : [F[0] - 4, F[1] + 4];
      add(einmalig("plakat", plakat)); add(kind({ hand: u < .4 ? mix2([318, 210], [298, 174], g) : [F[0] - 4, F[1] + 6], hand2: ab ? [F[0] + 8, F[1] + 14] : null, mund: "offen" })); add(professor({ x: 216, y: 292, gr: 216, spiegel: true, gesicht: "stolz", greift: H, greift2: [192, 176] })); add(los(188, 172, "zu", 1.15, 10));
      for (let i = 0; i < 4; i++) add(los(F[0] - 12 + i * 9, F[1] - 12 + Math.abs(i - 1.5) * 3, "zu", 1.05, -24 + i * 16)); theke(add, "nnnnnnnnnn");
    },
    /* Großaufnahme. licht: 0 bis 1 hinter ihm, lid: 0 ruhig, 1 gezuckt, null: Er lächelt noch ahnungslos. art: sein Los */
    zuckt(svg, { licht = 0, lid = null, art = "niete" }) {
      const add = buehne(svg, { trommel: false }), h = [330, 122]; if (licht) { const g = gruppe({ opacity: licht }, einmalig("licht", () => leuchten(330, 112, 125))); add(g); }
      add(kind({ x: 296, y: 262, gr: 148, hand2: h, hand: [282, 200], mund: licht ? "offen" : "froh" })); for (const i of [0, 1, 2]) add(los(272 + i * 9, 192 + Math.abs(i - 1) * 2, "zu", 1.05, -18 + i * 18)); add(los(h[0] + 4, h[1] - 12, licht ? "gewinn" : "zu", 1.7, 8)); theke(add);
      add(professor({ x: 132, y: 420, gr: 400, gesicht: lid === null ? "stolz" : lid ? "zucktzu" : "zuckt", greift: [58, 216] })); add(los(48, 196, art, 2.6, -8));
    },
    waechst(svg, u) { // Der Flamingo bläst sich auf und schiebt ihn hinaus
      const add = buehne(svg, { trommel: false }), w = weich(u, 0, .75), s = weich(u, .25, .6), z = u > .8 ? 1.5 * Math.sin((u - .8) * 60) : 0; add(einmalig("plakat", plakat)); add(professor({ x: mix(176, 34, s), y: mix(290, 276, s), gr: 190, dreh: -19 * s, gesicht: "zuckt", haltung: { arm: [100, 130], arm2: [-60 * s, -100 * s] } })); add(flamingo({ x: mix(282, 208, w), y: TH + 3, m: mix(.4, 1.24, w), luft: mix(.1, 1, w), blick: [-.9, .2] }));
      add(kind({ x: 350, gr: 104, hand2: [373, 162 + z], hand: [326, 178], mund: "offen" })); add(los(372, 148 + z, "gewinn", 1.05, 8)); theke(add, "nnnnnnnnnnzgzzn");
    },
    frage(svg, op = 1) { // Schlussbild: 2 € gegen ein geschlossenes Los
      const add = buehne(svg, { trommel: false }); add(flamingo({ x: 318, y: TH + 3, m: .78, blick: [-.4, .6] })); add(kind({ x: 364, gr: 104, hand: [340, 176] })); add(professor({ x: 186, y: 292, gr: 184, gesicht: "augenhoch", greift: [166, 178] }));
      add(denkblase({ x: 8, y: 6, b: 244, h: 96, kopf: [174, 112], op }, zweiEuro(62, 54, 30), los(142, 54, "zu", 2.3), schrift2(207, 55, "?", 58, LP))); theke(add, "nnnnnnnnnnzgzzn");
    },
    trommel: (add, x, y, r) => add(lostrommel(x, y, r)), flamingo: (add, o) => add(flamingo(o)), kind: (add, o) => add(kind(o)), professor: (add, o) => { const g = professor(o); g.classList.add("prof-da"); return add(g); }
  };
})();
async function szeneLos(ziel, blase, fertig = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf; blase.hidden = true;
  ziel.innerHTML = '<svg class="stand" role="img" aria-label="Losbude auf dem Schulfest. Ein Kind möchte den Flamingo vom Plakat. Professor Daumen bezahlt und denkt: Nach vier Nieten kommt ein Gewinn. Er zieht fünf Lose, alle sind Nieten. Er zieht noch fünf, wieder nur Nieten. Vier weitere Lose verschenkt er ungeöffnet an das Kind und behält das fünfte. Es ist eine Niete. Hinter ihm leuchtet es golden: Das Kind hat gewonnen. Der Flamingo bläst sich auf und schiebt den Professor zur Seite. Am Ende denkt er an eine 2-Euro-Münze und ein geschlossenes Los mit Fragezeichen."></svg>'; const svg = ziel.firstChild, F = losFilm, { weich, HAND, IN, ZEIGT, mix2, bahn, platz } = F;
  if (ruhig) { F.frage(svg); return fertig(); }
  const lauf = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, u * ms); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  await lauf(2600, u => F.anfang(svg, { op: weich(u, 0, .12) })); if (alt()) return;
  await lauf(1100, u => F.anfang(svg, { zahlt: u })); if (alt()) return;
  /* Vier Nieten nacheinander, er freut sich jedes Mal mehr */
  for (let i = 0; i < 4; i++) { await lauf(590, u => { const w = weich(u, 0, .22) - weich(u, .25, .22), auf = u > .5; F.zieht(svg, { hand: mix2(HAND, IN, w), haelt: u > .25 ? { art: auf ? "niete" : "zu", p: mix2(IN, ZEIGT, weich(u, .25, .22)), m: 1.2 + .8 * weich(u, .3, .25) } : null, fliegt: i && u < .45 ? [[bahn(ZEIGT, [120, 150], platz(i - 1), weich(u, 0, .45)), -8]] : [], lose: "n".repeat(i && u >= .45 ? i : Math.max(0, i - 1)), gesicht: ["augenhoch", "freundlich", "freundlich", "stolz"][auf ? i : Math.max(0, i - 1)], huepf: auf ? 5 * i * Math.sin(Math.PI * (u - .5) * 2) : 0 }); }); if (alt()) return; }
  await lauf(950, u => { const k = weich(u, .4, .2); F.zieht(svg, { hand: mix2(mix2(HAND, IN, weich(u, 0, .14) - weich(u, .15, .16)), [202, 160], k), haelt: u > .15 ? { art: "zu", p: mix2(mix2(IN, ZEIGT, weich(u, .15, .16)), [205, 154], k), m: 1.8 - .5 * k } : null, fliegt: u < .3 ? [[bahn(ZEIGT, [120, 150], platz(3), weich(u, 0, .3)), -8]] : [], lose: u < .3 ? "nnn" : "nnnn", gesicht: u > .42 ? "kuss" : "stolz", dreh: -2 * k }); }); if (alt()) return;
  await lauf(1050, u => { const k = weich(u, 0, .16); F.zieht(svg, { hand: mix2([202, 160], HAND, k), haelt: { art: u > .2 ? "niete" : "zu", p: mix2([205, 154], [152, 128], k), m: 1.3 + 1 * weich(u, .1, .2) }, lose: "nnnn", gesicht: u > .3 ? "ratlos" : "stolz", mund: u > .3 ? "ernst" : "froh" }); }); if (alt()) return;
  /* Die nächsten vier wirft er fast ungelesen weg, sie landen auf der Theke */
  await lauf(1000, (u, t) => { const flug = [], da = []; for (let i = 0; i < 4; i++) { const v = (t - i * 165) / 480; if (v >= 1) da.push(i); else if (v > 0) flug.push([bahn(ZEIGT, [250 + i * 22, -70], platz(5 + i), v), 500 * v]); } const s = Math.min(t, 660) / 165 * 2 * Math.PI; F.zieht(svg, { hand: t < 660 ? mix2(HAND, IN, .5 - .5 * Math.cos(s)) : HAND, fliegt: flug, lose: "nnnnn" + "n".repeat(da.length), gesicht: "stolz", mund: "offen" }); }); if (alt()) return;
  await lauf(950, u => { const w = weich(u, 0, .15) - weich(u, .15, .15); F.zieht(svg, { hand: mix2(HAND, IN, w), haelt: u > .15 ? { art: u > .4 ? "niete" : "zu", p: mix2(IN, [152, 128], weich(u, .15, .15)), m: 1.2 + 1.1 * weich(u, .2, .2) } : null, lose: "nnnnnnnnn", gesicht: u > .45 ? "ratlos" : "stolz", mund: "ernst" }); }); if (alt()) return;
  await lauf(1800, u => F.schenkt(svg, u)); if (alt()) return;
  /* Der Lacher: erst sein Los, dann das Licht, dann nur sein Augenlid */
  await lauf(3000, (u, t) => F.zuckt(svg, { art: t > 350 ? "niete" : "zu", licht: weich(t, 750, 350), lid: t < 1250 ? null : [1450, 1620, 2050, 2170, 2290, 2700].some(z => t > z && t < z + 75) ? 1 : 0 })); if (alt()) return;
  await lauf(1600, u => F.waechst(svg, u)); if (alt()) return;
  await lauf(1500, u => F.frage(svg, weich(u, 0, .15))); if (!alt()) fertig();
}
function szeneEnde() {
  const svg = $("szene-ende").appendChild(el("svg", { class: "stand", role: "img", "aria-label": "Vor der Haustür. Professor Daumen steckt im Flamingo, und der Flamingo steckt in der Tür. Das Kind lacht." })), add = malen(svg, 440), F = losFilm, B = "#7a4b2a";
  add(el("rect", { width: 720, height: 440, fill: "#f0d9b0" })); add(el("rect", { y: 385, width: 720, height: 55, fill: "#b9b2a6" })); add(el("rect", { x: 230, y: 40, width: 200, height: 346, fill: "#5b4636", stroke: B, "stroke-width": 14 })); add(el("path", { d: "M423 47L520 74V404L423 386Z", fill: "#2f7a5a", stroke: B, "stroke-width": 5, "stroke-linejoin": "round" })); add(el("circle", { cx: 503, cy: 236, r: 8, fill: "#f0c36a", stroke: B, "stroke-width": 2 }));
  add(el("rect", { x: 50, y: 90, width: 120, height: 120, fill: "#cdeafc", stroke: B, "stroke-width": 10 })); add(linie([110, 90], [110, 210], { stroke: B, "stroke-width": 7 })); add(linie([50, 150], [170, 150], { stroke: B, "stroke-width": 7 }));
  F.professor(add, { x: 330, y: 402, gr: 300, gesicht: "ratlos", haltung: { arm: [100, 130], arm2: [-100, -130] } }); F.flamingo(add, { x: 326, y: 370, m: 1.95, blick: [-.6, .5] }); F.kind(add, { x: 620, y: 412, gr: 205, hand: [560, 270], mund: "offen" });
  $("blase-ende").textContent = "„Ich wollte nur kurz die Tür aufhalten.“"; $("blase-ende").hidden = false;
}

/* ---------- Wahrscheinlichkeit eintippen: Bruch, Kommazahl oder Prozent ---------- */
/* kurs.js liest „25 %“ als 25. Hier wird daraus vor dem Prüfen 0,25, danach steht wieder da, was getippt wurde. Auch „1 von 4“ und „1 : 4“ gehen. */
function leseChance(t) {
  t = t.trim().replace(/^.*=\s*/, ""); const m = t.match(/^(.*?)\s*(%|prozent)$/i), v = t.match(/^(\d+)\s*(?:von|:|\/|⁄)\s*(\d+)$/i);
  return m ? lies(m[1]) / 100 : v && +v[2] ? v[1] / v[2] : lies(t);
}
function vorleser(ziel) {
  if (ziel._vor) return; ziel._vor = true; let feld, roh;
  ziel.addEventListener("submit", () => { feld = ziel.querySelector("input"); roh = feld.value; if (ziel._chance) { ziel._prozent = /(%|prozent)$/i.test(roh.trim()); const n = leseChance(roh); feld.value = isNaN(n) ? "" : String(+n.toFixed(8)); } ziel._letzt = lies(feld.value); }, true);
  ziel.addEventListener("submit", () => {
    if (!ziel._chanceWar) return; feld.value = roh; if (!feld.isConnected) return;
    if (isNaN(ziel._letzt)) ziel.querySelector(".antwort").innerHTML = "<p>Das kann ich nicht lesen. Schreib zum Beispiel 3/4 oder 0,75 oder 75 %.</p>";
    else if (!feld.readOnly) feld.select();
  });
}
/* fehler: wert als Kommazahl. prozent: true, wenn am Feld schon % steht */
function chance(ziel, { wert, prozent = false, fehler = [], sonst, schreib = "Schreib einen Bruch, eine Kommazahl oder Prozent mit %. Alles gilt.", ...rest }) {
  const f = prozent ? fehler.flatMap(x => [{ ...x, wert: x.wert * 100, tol: .6 }, { ...x, tol: .005 }])
    : [...fehler.map(x => ({ tol: .005, ...x })), { wert: wert * 100, tol: .5, text: "Fast fertig. Du meinst sicher Prozent. Schreib das Zeichen % dazu." }];
  vorleser(ziel);
  aufgabe(ziel, { einheit: prozent ? "%" : "", wert: prozent ? wert * 100 : wert, auch: wert, tol: prozent ? .05 : .005, fehler: f, ...(prozent ? {} : { alsText: x => ziel._prozent ? zahl(x * 100) + " %" : zahl(x, 4) }), ...rest,
    sonst: n => !prozent && n > 1 ? "Eine Wahrscheinlichkeit liegt zwischen 0 und 1. Meinst du Prozent? Dann schreib das Zeichen % dazu." : !prozent && Math.abs(n - wert) < .035 ? "Fast. Schreib es als Bruch, oder nimm zwei Stellen nach dem Komma." : sonst });
  ziel._chance = ziel._chanceWar = !prozent;
  const feld = ziel.querySelector("input"); feld.inputMode = "text"; feld.setAttribute("aria-label", prozent ? "Deine Antwort in Prozent" : "Deine Antwort als Bruch, Kommazahl oder Prozent"); // Handy: / und % gibt es nur auf der vollen Tastatur
  if (!prozent) { feld.nextElementSibling.remove(); ziel.querySelector("form").insertAdjacentHTML("afterend", `<p class="schreib">${schreib}</p>`); }
}
/* Ganze Zahl eintippen. Setzt den Vorleser für dieses Feld aus. auchChance: eine Wahrscheinlichkeit wird hier auch verstanden */
function anzahl(ziel, o, auchChance = false) { vorleser(ziel); aufgabe(ziel, { tol: .01, ...o }); ziel._chance = ziel._chanceWar = auchChance; if (auchChance) ziel.querySelector("input").inputMode = "text"; }

/* ---------- 1 Das Los ---------- */
/* Die Lose von der Tafel am Ende: 1 zu 50 €, 4 zu 10 €, 15 zu 2 €, 80 Nieten. Nach dem Film ist die Trommel neu gefüllt. Gezogen wird ohne Zurücklegen. */
const KASTEN = () => [50, ...Array(4).fill(10), ...Array(15).fill(2), ...Array(80).fill(0)];
let drin = KASTEN(), zuege = [];
const standBild = () => { losstand($("l1"), { zuege }); };
standBild();
$("ziehen").onclick = () => {
  if (zuege.length === 10) { zuege = []; drin = KASTEN(); }
  zuege.push(drin.splice(Math.floor(Math.random() * drin.length), 1)[0]); standBild();
  const n = zuege.length, g = zuege.filter(v => v).length, s = zuege.reduce((a, b) => a + b, 0), v = zuege[n - 1];
  $("ziehen-text").textContent = n < 10 ? `${v ? `Gewinn! Er ist ${v} € wert.` : "Niete."} Das war Los ${n} von 10.`
    : `Bezahlt: 20 €. Du hast ${g === 0 ? "keinen Gewinn" : g === 1 ? `1 Gewinn, er ist ${s} € wert` : `${g} Gewinne, zusammen ${s} € wert`}. Andere ziehen andere Lose. 10 Lose verraten also noch nicht, ob es sich lohnt. Das rechnest du am Ende aus.`;
  $("ziehen").textContent = n === 10 ? "Noch einmal 10 Lose" : "Ein Los ziehen";
  if (n === 10) { fertigMit($("los-1")); inSicht($("ziehen-text")); }
};
beimZeigen["los-1"] = einmal(filmBuehne($("los-1"), szeneLos));

/* ---------- 2 Ausprobieren ---------- */
const runden = []; let letzte = [];
function rundenBild() {
  const add = malen($("w1"), 375), x = v => 45 + v * 63;
  for (let i = 0; i < 10; i++) wuerfelBild(add, 360 + (i - 4.5) * 71, 48, 60, letzte[i] || "", { mark: letzte[i] === 6 });
  add(linie([x(0), 270], [x(10), 270], { stroke: "var(--text)", "stroke-width": 4 }));
  for (let v = 0; v <= 10; v++) { add(linie([x(v), 262], [x(v), 278], { stroke: "var(--text)", "stroke-width": 3 })); add(schrift([x(v), 312], v)); }
  const e = schrift([360, 358], "Zahl der Sechsen", "t-klein"); add(e);
  const hoch = {}; runden.forEach((v, i) => { hoch[v] = (hoch[v] || 0) + 1; add(el("circle", { cx: x(v), cy: 270 - hoch[v] * 27 + 5, r: 12, fill: i === runden.length - 1 ? "var(--klein)" : "var(--gross)" })); });
}
rundenBild();
$("w1-text").textContent = "Jede Runde bekommt einen Punkt auf der Skala.";
$("w1-los").onclick = () => {
  if (runden.length >= 5) runden.length = 0;
  letzte = [...Array(10)].map(W6); const n = letzte.filter(v => v === 6).length; runden.push(n); rundenBild();
  const min = Math.min(...runden), max = Math.max(...runden), voll = runden.length === 5;
  $("w1-text").textContent = `Runde ${runden.length}: ${n === 0 ? "keine Sechs" : n === 1 ? "1 Sechs" : n + " Sechsen"} bei 10 Würfen.` + (voll ? (min === max ? " Zufällig kam 5-mal dasselbe heraus. Das ist selten. Würfle noch einmal." : ` Mal waren es ${min}, mal ${max}. Bei wenigen Würfen schwankt es stark.`) : "");
  if (voll) { $("w1-los").textContent = "Noch 5 Runden"; if (min !== max) { fertigMit($("wurf-1")); } } else $("w1-los").textContent = "10-mal würfeln";
  inSicht($("w1-text"));
};
const kurven = []; let kurvenLauf = 0;
function kurvenBild(bis = 1000, ziel = false) {
  const add = malen($("w2"), 450), x = n => 120 + n * .55, y = p => 350 - p * 310;
  for (const p of [0, .5, 1]) { add(linie([x(0), y(p)], [x(1000), y(p)], { stroke: "var(--linie)", "stroke-width": 3 })); add(schrift([108, y(p) + 11], p * 100 + " %", "", "end")); }
  add(linie([x(0), y(0)], [x(1000), y(0)], { stroke: "var(--text)", "stroke-width": 4 })); add(linie([x(0), y(0)], [x(0), y(1)], { stroke: "var(--text)", "stroke-width": 4 }));
  for (const n of [0, 500]) add(schrift([x(n), 388], n)); add(schrift([x(1000) + 40, 388], "1000", "", "end")); add(schrift([395, 432], "Zahl der Würfe"));
  const e = schrift([x(1000), 62], "Anteil der Sechsen", "", "end"); add(e);
  kurven.forEach((k, i) => { const n = i === kurven.length - 1 ? bis : 1000; let d = ""; for (let j = 1; j <= n; j++) d += (j === 1 ? "M" : "L") + x(j).toFixed(1) + " " + y(k[j]).toFixed(1); if (d) add(el("path", { d, fill: "none", stroke: ["var(--klein)", "var(--gross)", "var(--z)"][i % 3], "stroke-width": 4, "stroke-linejoin": "round" })); });
  if (ziel) add(schrift([x(1000), y(.17) - 38], "ungefähr 17 %", "", "end"));
}
kurvenBild();
let linieFertig = false;
$("w2-los").onclick = () => {
  if (kurven.length >= 3) kurven.length = 0;
  const k = [0]; let s = 0; for (let j = 1; j <= 1000; j++) { if (W6() === 6) s++; k[j] = s / j; } kurven.push(k);
  const lauf = ++kurvenLauf, nr = kurven.length, knopf = $("w2-los"); knopf.disabled = true;
  const ende = () => {
    kurvenBild(1000, linieFertig); knopf.disabled = false;
    $("w2-text").textContent = `Linie ${nr}: ${s} Sechsen bei 1000 Würfen. ${s} : 1000 ist ein Anteil von ${pz(s / 1000)}.` + (nr < 3 && !linieFertig ? ` Noch ${3 - nr}-mal.` : "");
    if (nr === 3 && $("a-linie").hidden) { linienFrage(); $("w2-los").textContent = "Noch einmal 1000 Würfe"; }
  };
  if (ruhig) return ende();
  const t0 = performance.now(); (function b(t) { if (lauf !== kurvenLauf) return; const u = Math.min(Math.max((t - t0) / 1600, 0), 1); kurvenBild(Math.round(1000 * u * u), linieFertig); u < 1 ? requestAnimationFrame(b) : ende(); })(t0);
};
const linienFrage = () => auswahl($("a-linie"), { frage: "Wo landen die drei Linien am Ende?", antworten: [
  ["Jede ganz woanders", false, "Schau an den rechten Rand. Wie weit liegen die Linien dort auseinander?"],
  ["Nah beieinander, weit unter der Hälfte", true, "Am Anfang springen die Linien stark, dann werden sie ruhig. Am Ende liegen sie in der Nähe von 17 %. Aber nur ungefähr, nicht genau. Warum gerade 17 %? Das findest du gleich heraus."],
  ["Bei der Hälfte, also bei 50 %", false, "Such 50 % links am Rand. Liegen die Linien am Ende so hoch?"]],
  dann: () => { linieFertig = true; kurvenBild(1000, true); } });
/* 1000 Fälle suchen, in denen 5 Würfe ohne Sechs vorkamen, und den nächsten Wurf ansehen */
function nachgeprueft() { let faelle = 0, sechs = 0, ohne = 0; while (faelle < 1000) { const w = W6(); if (ohne >= 5) { faelle++; if (w === 6) sechs++; ohne = 0; continue; } ohne = w === 6 ? 0 : ohne + 1; } return sechs; }
reihe($("w3"), [2, 4, 1, 5, 3, "?"]);
auswahl($("a-gedaechtnis"), { frage: "Kommt die Sechs jetzt eher?", antworten: [
  ["Ja, sie ist jetzt dran", false, "Woher soll der Würfel wissen, was vorher war? Er hat jedes Mal dieselben 6 Seiten."],
  ["Nein, sie kommt jetzt sogar seltener", false, "Es ist ein normaler Würfel. 5 Würfe ohne Sechs kommen oft vor."],
  ["Nein, sie kommt genauso leicht wie immer", true, `Der Zufall hat kein Gedächtnis. Der Computer hat es geprüft: 1000-mal kam erst 5-mal keine Sechs. Beim nächsten Wurf kam dann ${nachgeprueft()}-mal eine Sechs. Das sind wieder ungefähr 17 %.<br>Bei der Lostrommel ist es etwas anders: Gezogene Lose kommen nicht zurück, darum ändert sich der Inhalt mit jedem Los.`]] });

/* ---------- 3 Die Regel ---------- */
seitenBild($("g1")); seitenBild($("g2"), [5, 6]);
anzahl($("a-seiten"), { frage: "Du willst eine 5 oder eine 6 würfeln. Bei wie vielen Seiten klappt das?", einheit: "Seiten", wert: 2, auch: 1 / 3,
  ok: "Bei der 5 und bei der 6. Das sind 2 von 6 Seiten.", dann: () => seitenBild($("g1"), [5, 6]),
  fehler: [{ wert: 11, text: "Du hast 5 + 6 gerechnet. Gezählt werden aber die Seiten, nicht die Punkte darauf." }, { wert: 6, text: "6 Seiten hat der ganze Würfel. Bei wie vielen davon hast du eine 5 oder eine 6?" }, { wert: 1, text: "Eine Seite reicht dir. Aber beide passen: die 5 und auch die 6." }],
  sonst: "Geh die Seiten einzeln durch: Passt die 1? Passt die 2? …", hilfen: ["Die Seiten 1, 2, 3 und 4 passen nicht.", "Die Seite mit der 5 passt. Die Seite mit der 6 passt auch.", "Das sind 2 Seiten."] }, true);
const RAD = [{ teil: .1, art: "g" }, { teil: .5, art: "n", text: "Niete" }, { teil: .4, art: "n", text: "Niete" }];
function radBild(svg, stuecke, drittel = false) { const add = malen(svg, 400); rad(add, 330, 215, 168, RAD, { stuecke, dreh: -.02 }); add(schrift([560, 80], "Gewinn", "t-klein")); add(el("path", { d: "M498 70Q430 40 366 90", fill: "none", stroke: "var(--klein)", "stroke-width": 4 })); add(el("circle", { cx: 366, cy: 90, r: 7, fill: "var(--klein)" }));
  if (drittel) { const p = u => [330 + Math.sin(u * 2 * Math.PI) * 180, 215 - Math.cos(u * 2 * Math.PI) * 180]; add(el("path", { d: `M330 215L${p(-.02)}A180 180 0 0 1 ${p(.3133)}Z`, fill: "none", stroke: "var(--z)", "stroke-width": 6, "stroke-dasharray": "14 10" })); add(schrift([528, 226], "ein Drittel", "t-z", "start")); } }
radBild($("g3"), 0); radBild($("g4"), 10);
auswahl($("a-rad3"), { frage: "Wie groß ist die Wahrscheinlichkeit für einen Gewinn?", antworten: [
  ["Genau 1/3, denn es ist 1 von 3 Feldern", false, "Das wäre so, wenn alle 3 Felder gleich groß wären. Schau dir die Größen an."],
  ["Kleiner als 1/3", true, "Das Feld Gewinn ist viel kleiner als die anderen. Die 3 Felder sind nicht gleich wahrscheinlich. Darum darfst du hier nicht einfach 1 durch 3 teilen. Im Bild siehst du gestrichelt, wie groß ein Drittel wäre."],
  ["Größer als 1/3", false, "Dann müsste das Feld Gewinn größer sein als ein Drittel vom Rad."]], dann: () => radBild($("g3"), 0, true) });
let gedreht = 0; for (let i = 0; i < 1000; i++) if (Math.random() < .1) gedreht++;
chance($("a-rad10"), { schreib: "Schreib einen Bruch mit Schrägstrich, so wie 3/4.", frage: "Wie groß ist die Wahrscheinlichkeit für einen Gewinn?", wert: .1,
  ok: `1 von 10 gleich großen Stücken ist Gewinn: ${br(1, 10)}. Der Computer hat das Rad 1000-mal gedreht. ${gedreht}-mal kam der Gewinn, also ungefähr jedes zehnte Mal.`,
  fehler: [{ wert: 1 / 3, text: "Du hast die 3 alten Felder gezählt. Zähl jetzt die gleich großen Stücke." }, { wert: 1 / 9, text: "9 Stücke sind Nieten. Geteilt wird aber durch alle Stücke, auch durch den Gewinn." }, { wert: .9, text: "Das ist die Wahrscheinlichkeit für eine Niete. Gefragt ist der Gewinn." }, { wert: 1, text: "1 Stück ist Gewinn, das stimmt. Aber von wie vielen Stücken? Schreib es als Bruch." }],
  sonst: "Wie viele Stücke gewinnen? Wie viele Stücke sind es insgesamt?", hilfen: ["1 Stück ist Gewinn. Das ist das günstige Ergebnis.", "Zähl alle Stücke, auch den Gewinn: Es sind 10.", `Günstige geteilt durch alle: ${br(1, 10)}.`] });

/* ---------- 4 Rechnen ---------- */
trommelBild($("r1"), gewNie(2, 3), { lose: [true, false, false, true, false] }); trommelBild($("r2"), gewNie(1, 3), { lose: [false, false, true, false] });
$("heft-1").innerHTML = heftSchritte([
  ["Zähl alle Lose, Gewinne und Nieten zusammen. Jedes Los ist gleich wahrscheinlich.", "2 + 3 = 5 Lose"],
  ["Teile die Gewinne durch alle Lose. Das ist der Bruch.", `<span class="t1">Gewinne</span> : <span class="t3">alle</span> = ${bruch('<span class="t1">2</span>', '<span class="t3">5</span>')}`],
  ["Rechne den Bruch aus. Das ist die Kommazahl.", "2 : 5 = 0,4"],
  ["Prozent heißt „von 100“. Nimm die Kommazahl mal 100.", "0,4 = 40 von 100 = 40 %"]]);
chance($("a-r2"), { frage: "In der Trommel sind 1 Gewinn und 3 Nieten. Wie groß ist die Wahrscheinlichkeit für einen Gewinn?", wert: .25,
  ok: `1 + 3 = 4 Lose. 1 davon ist ein Gewinn: ${br(1, 4)} = 0,25 = 25 %.`,
  fehler: [{ wert: 1 / 3, text: "Du hast den Gewinn durch die Nieten geteilt. Geteilt wird aber durch alle Lose. Der Gewinn gehört auch dazu." }, { wert: .75, text: "Das ist die Wahrscheinlichkeit für eine Niete. Gefragt ist der Gewinn." }, { wert: .3, text: "Meinst du 1 : 3? Geteilt wird durch alle Lose. Der Gewinn gehört auch dazu." }, { wert: 4, text: "4 Lose sind es insgesamt, das stimmt. Teile jetzt die Gewinne durch alle Lose." }],
  sonst: "Wie viele Lose sind es insgesamt? Und wie viele davon sind Gewinne?", hilfen: ["Zähl alle Lose: 1 Gewinn und 3 Nieten sind zusammen 4 Lose.", "1 von 4 Losen ist ein Gewinn.", `${br(1, 4)} oder 1 : 4 = 0,25 oder 25 %.`] });
skala($("r3"));
auswahl($("a-r3"), { frage: "Jemand rechnet drei Wahrscheinlichkeiten aus. Bei welcher muss ein Fehler sein?", antworten: [
  ["0,05", false, "0,05 liegt zwischen 0 und 1. Das passiert selten, aber es geht."], ["1", false, "1 heißt sicher. Das gibt es."],
  ["1,4", true, "1,4 wären 140 %. Mehr als sicher geht nicht. Kommt so etwas heraus, hast du dich verrechnet."]], dann: () => skala($("r3"), true) });
balken($("r4"), .15, ["Gewinn", "Niete"], ["15 %", "?"]);
chance($("a-r4"), { frage: "Die Wahrscheinlichkeit für einen Gewinn ist 15 %. Wie groß ist die Wahrscheinlichkeit für eine Niete?", prozent: true, wert: .85,
  ok: "Alle Lose zusammen sind 100 %. Davon sind 15 % Gewinne: 100 % − 15 % = 85 %.", dann: () => balken($("r4"), .15, ["Gewinn", "Niete"], ["15 %", "85 %"]),
  fehler: [{ wert: .15, text: "15 % ist der Gewinn. Gefragt ist der ganze Rest vom Balken." }, { wert: 1, text: "100 % sind alle Lose, auch die Gewinne. Die musst du noch wegnehmen." }, { wert: 1.15, text: "Du hast zusammengezählt. Der ganze Balken hat aber nur 100 %." }, { wert: .95, text: "Rechne noch einmal nach: 100 − 15." }, { wert: .75, text: "Rechne noch einmal nach: 100 − 15." }],
  sonst: "Der ganze Balken sind 100 %. Wie viel bleibt neben dem Gewinn?", hilfen: ["Alle Lose zusammen sind 100 %.", "Die Gewinne sind 15 % davon. Der Rest sind Nieten.", "100 − 15 = 85."] });
seitenBild($("r5"), [6]);
const ohneSechs = () => chance($("a-r5"), { frage: `Schritt 2 von 2: Eine Sechs kommt mit der Wahrscheinlichkeit 1/6. Wie groß ist die Wahrscheinlichkeit für <u>keine</u> Sechs?`, wert: 5 / 6,
  ok: `1 − ${br(1, 6)} = ${br(6, 6)} − ${br(1, 6)} = ${br(5, 6)}. Das passt: 5 von 6 Seiten sind keine Sechs. Gerundet sind das 0,83 oder 83 %.`, schreib: "Schreib einen Bruch, eine Kommazahl oder Prozent mit %. Kommazahlen darfst du auf zwei Stellen runden, Prozent auf ganze Zahlen.",
  fehler: [{ wert: 1 / 6, text: "1/6 ist die Wahrscheinlichkeit für eine Sechs. Gefragt ist: keine Sechs." }, { wert: 5, text: "5 Seiten passen, das stimmt. Aber von wie vielen Seiten? Schreib es als Bruch." }, { wert: 1 / 5, text: "Geteilt wird durch alle 6 Seiten. Und gesucht sind die Seiten ohne Sechs." }, { wert: .5, text: "Es gibt zwar zwei Möglichkeiten, Sechs oder keine Sechs. Sie sind aber nicht gleich wahrscheinlich." }],
  sonst: "Der ganze Würfel ist 1, das sind 6/6. Nimm davon 1/6 weg.", hilfen: ["1 ist dasselbe wie 6/6: alle 6 Seiten.", "Nimm davon 1/6 weg, die Sechs.", "6/6 − 1/6 = 5/6."] });
anzahl($("a-r5"), { offen: true, frage: "Schritt 1 von 2: Bei wie vielen Seiten ist es <u>keine</u> Sechs?", einheit: "Seiten", wert: 5, auch: 5 / 6, ok: "",
  fehler: [{ wert: 1, text: "Die Sechs ist 1 Seite. Gefragt sind alle anderen Seiten." }, { wert: 6, text: "6 Seiten hat der ganze Würfel. Die Sechs zählt hier nicht mit." }], sonst: "Zähl alle Seiten außer der Sechs.", hilfen: ["Der Würfel hat 6 Seiten. Eine davon ist die Sechs.", "Es bleiben die 1, 2, 3, 4 und 5.", "Das sind 5 Seiten."],
  dann: () => { $("nicht").hidden = false; const z = $("a-r5");
    if (z._letzt < 1) { const a = z.querySelector(".antwort"); a.innerHTML = `<p><strong>Richtig.</strong> 5 von 6 Seiten sind keine Sechs: ${br(5, 6)}. Das ist schon die Wahrscheinlichkeit.</p>`; z.querySelector(".eingabe>span").remove(); z.querySelector(".aufgabe>p").textContent = "Wie wahrscheinlich ist keine Sechs?"; return geloest(z, a); }
    ohneSechs(); z.querySelector(".aufgabe").insertAdjacentHTML("afterbegin", "<p class=\"war\"><strong>Richtig.</strong> Bei 5 Seiten ist es keine Sechs.</p>"); inSicht(z); z.querySelector("input").focus({ preventScroll: true }); } }, true);

/* ---------- 5 Vergleichen ---------- */
mischBild($("t1"), 0); const TA = { alle: 10, g: 3 }, TB = { alle: 20, g: 5 }; zweiTrommeln($("t2"), TA, TB);
anzahl($("a-t1"), { frage: "Aus jeder kleinen Trommel kommen 10 Lose in die große, davon 3 Gewinne. Wie viele Gewinne sind in der großen Trommel?", einheit: "Gewinne", wert: 6,
  ok: "3 + 3 = 6. In jeder Reihe sind 3 von 10 Losen Gewinne. Darum gewinnst du aus der kleinen und der großen Trommel gleich leicht:<br><strong>3 von 10 ist genauso gut wie 6 von 20.</strong>", dann: () => { $("t1-wieder").hidden = false; mischenZeigen(); },
  fehler: [{ wert: 3, text: "3 Gewinne sind in einer kleinen Trommel. Du schüttest aber zwei zusammen." }, { wert: 20, text: "20 ist die Zahl aller Lose. Gefragt sind nur die Gewinne." }, { wert: 9, text: "Du hast 3 · 3 gerechnet. Es sind aber nur 2 kleine Trommeln." }],
  sonst: "Wie viele Gewinne kommen aus der linken Trommel? Wie viele aus der rechten?", hilfen: ["Aus der linken Trommel kommen 3 Gewinne.", "Aus der rechten kommen noch einmal 3.", "3 + 3 = 6."] });
auswahl($("a-t2"), { frage: "Aus welcher Trommel gewinnst du eher?", antworten: [
  ["Aus Trommel A", true, "A: 3 von 10 ist wie 6 von 20, also 30 %. B: 5 von 20, also 25 %. Mehr Gewinne heißt nicht bessere Chancen. Es kommt auch auf die Zahl der Lose an."],
  ["Aus Trommel B", false, "In B sind mehr Gewinne, aber auch viel mehr Lose. Verdopple A in Gedanken, dann sind es auch 20 Lose. Wie viele Gewinne wären es dann?"],
  ["Aus beiden gleich leicht", false, "Mach beide gleich groß: Stell dir A doppelt vor, dann hat sie auch 20 Lose. Wie viele Gewinne wären es dann?"]] });

/* ---------- 6 Im Alltag ---------- */
vieleMale($("a1"), { p: .1 }, [["200-mal drehen", "t-gross"], ["Gewinn: 10 %", "t-klein"], ["Gewinne: ?", "t-z"]]);
const probe = (n, p) => { let s = 0; for (let i = 0; i < n; i++) if (Math.random() < p) s++; return s; };
anzahl($("a-a1"), { frage: "Wie viele Gewinne sind ungefähr zu erwarten?", einheit: "Gewinne", wert: 20,
  ok: `10 % von 200 sind 20. Aber nur ungefähr. Der Computer hat es 3-mal ausprobiert und kam auf ${probe(200, .1)}, ${probe(200, .1)} und ${probe(200, .1)} Gewinne.`, dann: () => vieleMale($("a1"), { p: .1 }, [["200-mal drehen", "t-gross"], ["Gewinn: 10 %", "t-klein"], ["ungefähr 20 Gewinne", "t-z"]]),
  fehler: [{ wert: 10, text: "10 % heißt 10 von 100. Das Rad wird aber 200-mal gedreht." }, { wert: 2000, text: "Mehr Gewinne als Drehungen geht nicht. 10 % ist nur ein Teil von 200." }, { wert: 180, text: "Das sind ungefähr die Nieten. Gefragt sind die Gewinne." }, { wert: 190, text: "Du hast 200 − 10 gerechnet. Gesucht sind 10 % von 200." }, { wert: 2, text: "2 sind 1 % von 200. Gesucht sind 10 %." }],
  sonst: "Bei 100 Drehungen sind es ungefähr 10 Gewinne. Und bei 200?", hilfen: ["10 % heißt: Bei 100 Drehungen gibt es ungefähr 10 Gewinne.", "200 ist doppelt so viel wie 100.", "Also ungefähr 2 · 10 = 20 Gewinne. Oder: 200 · 0,1 = 20."] });
function wetter(svg, tage) {
  const add = malen(svg, tage ? 330 : 240);
  add(el("path", { d: "M180 140a42 42 0 0 1 12-82a62 62 0 0 1 116-8a46 46 0 0 1 22 90z", fill: "var(--leise)", "fill-opacity": .35, stroke: "var(--text)", "stroke-width": 4 }));
  for (let i = 0; i < 4; i++) add(linie([200 + i * 36, 160], [188 + i * 36, 196], { stroke: "var(--gross)", "stroke-width": 7 }));
  add(schrift([400, 90], "morgen", "", "start")); add(gross([400, 150], "30 %", "t-gross", "start"));
  if (tage) for (let i = 0; i < 10; i++) { const x = 63 + i * 66, n = [1, 4, 8].includes(i); add(el("rect", { x: x - 27, y: 245, width: 54, height: 64, rx: 6, fill: n ? "var(--gross)" : "var(--papier)", "fill-opacity": n ? .3 : 1, stroke: "var(--text)", "stroke-width": 3 })); if (n) for (const k of [-12, 0, 12]) add(linie([x + k + 4, 262], [x + k - 5, 292], { stroke: "var(--gross)", "stroke-width": 6 })); }
}
wetter($("a2"));
auswahl($("a-a2"), { frage: "Was sagt diese Zahl?", antworten: [
  ["Es regnet morgen 30 % vom Tag", false, "Die Zahl sagt nichts darüber, wie lange es regnet. Sie sagt, wie leicht es überhaupt regnet."],
  ["An ungefähr 3 von 10 Tagen mit dieser Vorhersage regnet es", true, "Ob morgen einer von diesen 3 Tagen ist, weiß niemand sicher."],
  ["Es bleibt morgen sicher trocken", false, "30 % ist weniger als die Hälfte. Aber unmöglich ist Regen damit nicht."]], dann: () => wetter($("a2"), true) });

/* ---------- 7 Üben ---------- */
const ganz = n => Math.abs(n - Math.round(n)) < 1e-9, KENNT = "Der Zufall hat kein Gedächtnis. Was vorher kam, ändert nichts.";
const NIMM = {
  trommel() {
    const alle = wuerfel([10, 20, 25, 50]), g = wuerfel([2, 3, 4, 6, 7, 8, 9].filter(x => x < alle / 2)), n = alle - g, p = g / alle;
    return { zahl: [alle, g], bild: s => trommelBild(s, gewNie(g, n)), label: `Lostrommel mit ${g} Gewinnen und ${n} Nieten.`, text: `In der Trommel sind ${g} Gewinne und ${n} Nieten. Du ziehst ein Los, ohne hinzusehen.`,
      vor: { frage: "Schritt 1 von 2: Wie viele Lose sind in der Trommel?", einheit: "Lose", wert: alle, ok: `${g} + ${n} = ${alle} Lose.`, chance: true, fehler: [{ wert: n, text: "Das sind nur die Nieten. Die Gewinne sind auch Lose." }, { wert: g, text: "Das sind nur die Gewinne. Die Nieten sind auch Lose." }, { wert: n - g, text: "Zähl die beiden zusammen, nicht minus." }], sonst: "Zähl Gewinne und Nieten zusammen.", hilfen: ["Gewinne und Nieten sind beides Lose.", `${g} + ${n} = ${alle}.`] },
      chance: true, frage: "Wie groß ist die Wahrscheinlichkeit für einen Gewinn?", wert: p, ok: `${g} von ${alle} Losen sind Gewinne: ${br(g, alle)} = ${zahl(p)} = ${pz(p)}.`,
      fehler: [{ wert: g / n, text: "Du hast die Gewinne durch die Nieten geteilt. Geteilt wird durch alle Lose, auch durch die Gewinne." }, { wert: n / alle, text: "Das ist die Wahrscheinlichkeit für eine Niete. Gefragt ist der Gewinn." }, { wert: alle / g, text: "Andersherum: Teile die Gewinne durch alle Lose." }],
      sonst: "Teile die Gewinne durch alle Lose.", hilfen: [`Alle Lose: ${g} + ${n} = ${alle}.`, `${g} von ${alle} Losen sind Gewinne.`, `${br(g, alle)} oder ${zahl(p)} oder ${pz(p)}.`] };
  },
  rueck() {
    const alle = wuerfel([20, 30, 40, 50, 60]), z = wuerfel([2, 3, 4, 6, 7]), p = z / 10, w = alle * p;
    return { zahl: [alle, z], bild: s => trommelBild(s, [[`${alle} Lose`, "t-gross"], [`Gewinn: ${z * 10} %`, ""], ["Gewinne: ?", "t-z"]]), label: `Lostrommel mit ${alle} Losen. Wahrscheinlichkeit für einen Gewinn: ${z * 10} Prozent. Die Zahl der Gewinne ist gesucht.`, text: `Diesmal andersherum: In der Trommel sind ${alle} Lose. Die Wahrscheinlichkeit für einen Gewinn ist ${z * 10} %.`,
      vor: { frage: `Schritt 1 von 2: Wie viele Lose sind 10 % von ${alle}?`, einheit: "Lose", wert: alle / 10, auch: w, ok: `${alle} : 10 = ${alle / 10}.`, fehler: [{ wert: 10, text: "10 % heißt: der zehnte Teil von allen Losen." }, { wert: alle - 10, text: "10 % heißt nicht 10 Lose. Es ist der zehnte Teil." }], sonst: "10 % ist der zehnte Teil. Teile durch 10.", hilfen: ["10 % ist der zehnte Teil.", `${alle} : 10 = ${alle / 10}.`] },
      frage: "Wie viele Gewinne sind in der Trommel?", einheit: "Gewinne", wert: w, ok: `10 % sind ${alle / 10} Lose. ${z * 10} % sind ${z}-mal so viele: ${z} · ${alle / 10} = ${w}.`,
      fehler: [{ wert: z * 10, text: `${z * 10} % heißt nicht ${z * 10} Lose. Es ist ein Teil von ${alle}.` }, { wert: alle - w, text: "Das sind die Nieten. Gefragt sind die Gewinne." }, { wert: alle / 10, text: `Das sind erst 10 %. Gesucht sind ${z * 10} %.` }, { wert: alle / z, text: `Du hast durch ${z} geteilt. Rechne erst 10 % aus, dann mal ${z}.` }],
      sonst: "Rechne erst 10 % aus. Wie viele Lose sind das?", hilfen: [`10 % von ${alle} Losen: ${alle} : 10 = ${alle / 10}.`, `${z * 10} % sind ${z}-mal so viel.`, `${z} · ${alle / 10} = ${w}.`] };
  },
  vergleich() {
    let a, b, p, q; do { a = { alle: wuerfel([10, 20, 25]) }; b = { alle: wuerfel([20, 25, 50, 100]) }; a.g = 2 + Math.floor(Math.random() * a.alle * .4); b.g = a.g + 1 + Math.floor(Math.random() * 14); p = a.g / a.alle; q = b.g / b.alle; }
    while (b.alle <= a.alle || q > .6 || (Math.abs(p - q) < .039 && p !== q) || (q > p && Math.random() < .6)); 
    if (Math.random() < .5) { [a, b] = [b, a]; [p, q] = [q, p]; }
    const r = p > q ? 0 : q > p ? 1 : 2, je = `A: ${a.g} von ${a.alle} sind ${pz(p)}. B: ${b.g} von ${b.alle} sind ${pz(q)}.`;
    return { zahl: [a.g, b.g], bild: s => zweiTrommeln(s, a, b), label: `Trommel A: ${a.alle} Lose, davon ${a.g} Gewinne. Trommel B: ${b.alle} Lose, davon ${b.g} Gewinne.`, text: "Du darfst ein einziges Los ziehen, ohne hinzusehen.",
      frage: "Aus welcher Trommel gewinnst du eher?", wahl: ["Aus Trommel A", "Aus Trommel B", "Aus beiden gleich leicht"], r, ok: je,
      falsch: i => i < 2 && (i ? b.g > a.g : a.g > b.g) ? "Dort sind mehr Gewinne, aber auch mehr Lose. Rechne für beide Trommeln: Gewinne durch alle Lose." : "Rechne für beide Trommeln aus: Gewinne durch alle Lose. Dann vergleiche." };
  },
  gedaechtnis() {
    const k = wuerfel([4, 5, 6]), m = Math.random() < .5, w = [...Array(k)].map(() => 1 + Math.floor(Math.random() * 5)), p = m ? .5 : 1 / 6;
    return { zahl: [k, m], bild: s => m ? muenzen(s, [...Array(k).fill("Kopf"), "?"]) : reihe(s, [...w, "?"]), label: m ? `${k} Münzen zeigen Kopf, dann kommt ein Fragezeichen.` : `${k} Würfel ohne Sechs: ${w.join(", ")}. Dann kommt ein Fragezeichen.`,
      text: m ? `Du wirfst eine normale Münze. Sie zeigt entweder Kopf oder Zahl. ${k}-mal kam Kopf.` : `Du würfelst mit einem normalen Würfel. ${k}-mal kam keine Sechs.`,
      chance: true, frage: `Wie groß ist die Wahrscheinlichkeit, dass beim nächsten Wurf ${m ? "Zahl" : "eine Sechs"} kommt?`, wert: p, ok: `${KENNT} Es bleibt bei ${m ? `${br(1, 2)} = 50 %` : `${br(1, 6)}, ungefähr 17 %`}.`,
      fehler: [{ wert: 1, text: `Sicher ist es nicht. ${KENNT}` }, { wert: 0, text: `Unmöglich ist es nicht. ${KENNT}` }, ...(m ? [] : [{ wert: 5 / 6, text: "Das ist die Wahrscheinlichkeit für keine Sechs." }]), { wert: 1 / (k + 1), text: "Du hast die Würfe gezählt. Zähl, was bei einem einzigen Wurf herauskommen kann." }, { wert: k / (k + 1), text: "Du hast die Würfe gezählt. Zähl, was bei einem einzigen Wurf herauskommen kann." }].filter(f => Math.abs(f.wert - p) > .006),
      sonst: "Denk nur an den nächsten Wurf. Was kann dabei alles herauskommen?", hilfen: [KENNT, m ? "Beim nächsten Wurf gibt es 2 Möglichkeiten: Kopf oder Zahl. Beide sind gleich wahrscheinlich." : "Beim nächsten Wurf gibt es 6 Möglichkeiten. Alle sind gleich wahrscheinlich. 1 davon ist die Sechs.", m ? "1 von 2, also 1/2 oder 50 %." : "1 von 6, also 1/6. Das sind ungefähr 17 %."] };
  },
  anzahl() {
    const wurf = Math.random() < .5; let n, z, p; do { n = wuerfel(wurf ? [30, 60, 120, 180, 300] : [50, 100, 150, 200, 300, 400]); z = wuerfel([20, 30, 40]); p = wurf ? 1 / 6 : z / 100; } while (!ganz(rund(n * p, 6)) || Math.abs(n * p - z) < .1);
    const w = Math.round(n * p), was = wurf ? "Sechsen" : "Gewinne";
    return { zahl: [n, w], bild: s => vieleMale(s, { p, wurf }, wurf ? [[`${n}-mal würfeln`, "t-gross"], ["Sechsen: ?", "t-z"]] : [[`${n}-mal drehen`, "t-gross"], [`Gewinn: ${z} %`, "t-klein"], ["Gewinne: ?", "t-z"]]), label: wurf ? `Ein Würfel. Es wird ${n}-mal gewürfelt.` : `Glücksrad mit ${z} Prozent Gewinn. Es wird ${n}-mal gedreht.`,
      text: wurf ? `Du würfelst ${n}-mal mit einem normalen Würfel.` : `Bei einem Glücksrad ist die Wahrscheinlichkeit für einen Gewinn ${z} %. Es wird ${n}-mal gedreht.`,
      frage: `Mit wie vielen ${wurf ? "Sechsen" : "Gewinnen"} rechnest du ungefähr?`, einheit: was, wert: w, ok: wurf ? `Ungefähr jeder sechste Wurf ist eine Sechs: ${n} : 6 = ${w}. Es können auch ein paar mehr oder weniger sein.` : `${n} · ${zahl(p)} = ${w}. Es können auch ein paar mehr oder weniger sein.`,
      fehler: (wurf ? [{ wert: n * 6, text: "Mehr Sechsen als Würfe geht nicht. Teile durch 6." }, { wert: n - w, text: "Das sind ungefähr die Würfe ohne Sechs." }, { wert: n / 2, text: "Eine Sechs kommt nicht bei jedem zweiten Wurf. Der Würfel hat 6 Seiten." }] : [{ wert: z, text: `${z} % heißt ${z} von 100. Hier wird aber ${n}-mal gedreht.` }, { wert: n - w, text: "Das sind ungefähr die Nieten." }, { wert: n * z, text: "Mehr Gewinne als Drehungen geht nicht." }]),
      sonst: wurf ? "Eine von 6 Seiten ist die Sechs. Der wievielte Teil der Würfe ist das ungefähr?" : `${z} % heißt: ungefähr ${z} von 100 Drehungen gewinnen.`,
      hilfen: wurf ? ["Die Wahrscheinlichkeit für eine Sechs ist 1/6.", "Also ist ungefähr jeder sechste Wurf eine Sechs.", `${n} : 6 = ${w}.`] : [`${z} % heißt: ungefähr ${z} von 100 Drehungen gewinnen.`, `${z} % ist als Kommazahl ${zahl(p)}.`, `${n} · ${zahl(p)} = ${w}.`] };
  },
  gegen() {
    const z = wuerfel([5, 20, 35, 40, 45, 60, 70, 85]), [ja, nein, t, f] = wuerfel([["Regen", "kein Regen", `Morgen regnet es mit der Wahrscheinlichkeit ${z} %.`, "dass es morgen nicht regnet"], ["Gewinn", "Niete", `An einem Losstand ist die Wahrscheinlichkeit für einen Gewinn ${z} %.`, "dass du eine Niete ziehst"], ["pünktlich", "zu spät", `Ein Bus ist mit der Wahrscheinlichkeit ${z} % pünktlich.`, "dass er zu spät kommt"]]);
    return { zahl: [z, ja], bild: s => balken(s, z / 100, [ja, nein], [z + " %", "?"]), label: `Balken mit zusammen 100 Prozent. ${ja}: ${z} Prozent. ${nein}: gesucht.`, text: t, chance: true, prozent: true, frage: `Wie groß ist die Wahrscheinlichkeit, ${f}?`, wert: 1 - z / 100, ok: `100 % − ${z} % = ${100 - z} %.`,
      fehler: [{ wert: z / 100, text: `${z} % ist schon bekannt: ${ja}. Gefragt ist der Rest.` }, { wert: 1 + z / 100, text: "Mehr als 100 % geht nicht." }].filter(x => Math.abs(x.wert - 1 + z / 100) > .01), sonst: "Beides zusammen sind 100 %.", hilfen: ["Eins von beiden passiert sicher. Zusammen sind es 100 %.", `Nimm davon ${z} % weg.`, `100 − ${z} = ${100 - z}.`] };
  },
  feld() {
    if (Math.random() < .5) {
      const [was, m] = wuerfel([["eine gerade Zahl", [2, 4, 6]], ["eine Zahl kleiner als 3", [1, 2]], ["eine Zahl größer als 2", [3, 4, 5, 6]], ["eine 1 oder eine 6", [1, 6]], ["eine Zahl kleiner als 6", [1, 2, 3, 4, 5]]]), k = m.length, p = k / 6;
      return { zahl: [6, was], bild: s => seitenBild(s), label: "Die sechs Seiten eines Würfels.", text: `Du würfelst einmal. Du willst ${was}.`, chance: true, frage: "Wie groß ist die Wahrscheinlichkeit dafür?", wert: p, ok: `Es passen ${m.join(", ").replace(/, (\d)$/, " und $1")}. Das sind ${k} von 6 Seiten: ${br(k, 6)}${k === 1 ? "" : `, ungefähr ${pz(p, 0)}`.replace(", ungefähr 50 %", " = 50 %")}.`,
        fehler: [{ wert: k, text: `${k} Seiten passen, das stimmt. Aber von wie vielen? Schreib es als Bruch.` }, { wert: k / (6 - k), text: "Du hast durch die anderen Seiten geteilt. Geteilt wird durch alle 6 Seiten." }, { wert: 1 - p, text: "Das ist die Wahrscheinlichkeit dafür, dass es nicht klappt." }, { wert: 1 / 6, text: "Es passt mehr als eine Seite." }].filter(f => Math.abs(f.wert - p) > .006), sonst: "Geh die Seiten einzeln durch: Welche passen?", hilfen: [`Diese Seiten passen: ${m.join(", ")}.`, `Das sind ${k} von 6 Seiten.`, `${br(k, 6)}.`] };
    }
    const n = wuerfel([4, 5, 8, 10]), k = 1 + Math.floor(Math.random() * (n / 2)), p = k / n;
    return { zahl: [n, k], bild: s => feldRad(s, n, k), label: `Glücksrad mit ${n} gleich großen Feldern. ${k} davon ${k === 1 ? "ist" : "sind"} Gewinn.`, text: "Alle Felder auf diesem Rad sind gleich groß. Du drehst einmal.", chance: true, frage: "Wie groß ist die Wahrscheinlichkeit für einen Gewinn?", wert: p, ok: `${k} von ${n} Feldern ${k === 1 ? "ist" : "sind"} Gewinn: ${br(k, n)} = ${zahl(p, 3)} = ${pz(p)}.`,
      fehler: [{ wert: k / (n - k), text: "Du hast durch die Nieten geteilt. Geteilt wird durch alle Felder." }, { wert: 1 - p, text: "Das ist die Wahrscheinlichkeit für eine Niete." }, { wert: k, text: `Stimmt, ${k} ${k === 1 ? "Feld ist" : "Felder sind"} Gewinn. Aber von wie vielen? Schreib es als Bruch.` }].filter(f => Math.abs(f.wert - p) > .006), sonst: "Zähl die orangen Felder. Dann zähl alle Felder.", hilfen: [`Orange ${k === 1 ? "ist 1 Feld" : `sind ${k} Felder`}.`, `Insgesamt sind es ${n} Felder.`, `${br(k, n)}.`] };
  }
};
const PLAN = ["trommel", "rueck", "vergleich", "gedaechtnis", "anzahl", "gegen", "feld"];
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
  a.bild($("s7")); $("s7").setAttribute("aria-label", a.label); $("ueb-gegeben").textContent = a.text;
  const ziel = $("a-ueben"); if (a.wahl) return wahlUeben(ziel, a);
  const fehler = a.fehler.filter((f, i) => Math.abs(f.wert - a.wert) > .006 && !a.fehler.slice(0, i).some(g => Math.abs(g.wert - f.wert) < .006));
  const zwei = (vorn = "") => { a.jetzt = a.wert; (a.chance ? chance : anzahl)(ziel, { frage: vorn + a.frage, wert: a.wert, ok: a.ok, fehler, sonst: a.sonst, offen: true, hilfen: vorn ? a.hilfen.slice(1) : a.hilfen, ...(a.einheit ? { einheit: a.einheit } : {}), ...(a.prozent ? { prozent: true } : {}),
    dann: (v, stufe) => gezaehlt(stufe < (vorn ? a.hilfen.length - 1 : a.hilfen.length), "Diese stand schon in der Hilfe.") }); };
  if (!gefuehrt) return zwei();
  const { chance: ch, ...v } = a.vor; a.jetzt = v.wert;
  anzahl(ziel, { offen: true, auch: a.wert, ...v, dann: () => {
    // Wer hier schon das Endergebnis eintippt, ist fertig
    if (Math.abs(ziel._letzt - v.wert) > .01) { ziel.querySelector(".antwort").innerHTML = `<p><strong>Richtig.</strong> Das ist schon das Endergebnis. ${a.ok}</p>`; ziel.querySelector(".aufgabe>p").textContent = a.frage; if (a.chance) ziel.querySelector(".eingabe>span").remove(); return gezaehlt(true); }
    $("ueb-gegeben").innerHTML = `${a.text}<br><strong>Richtig.</strong> ${v.ok}`; zwei("Schritt 2 von 2: "); ziel.querySelector("input").focus({ preventScroll: true }); } }, ch);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.jetzt; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn, das Los vom Anfang ---------- */
for (const i of ["e1", "e2"]) trommelBild($(i), gewNie(7, 13), { prof: true });
erwisch([["7 Lose sind Gewinne.", "Diese Zeile stimmt. So steht es an der Trommel."], ["13 Lose sind Nieten.", "Diese Zeile stimmt. So steht es an der Trommel."], ["7 geteilt durch 13 ist die Wahrscheinlichkeit für einen Gewinn.", null], ["7 : 13 ist rund 0,54, also rund 54 %.", "54 % ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { tipp: "Durch welche Zahl muss er teilen?", ok: "Er hat die Gewinne durch die Nieten geteilt. Geteilt wird aber durch alle Lose. Man sieht es auch so: Es gibt mehr Nieten als Gewinne. Dann kann der Gewinn nicht über 50 % haben." });
chance($("a-erwisch"), { frage: "Wie groß ist die Wahrscheinlichkeit für einen Gewinn?", wert: .35,
  ok: `7 + 13 = 20 Lose. 7 davon sind Gewinne: ${br(7, 20)} = 0,35 = 35 %.`,
  fehler: [{ wert: 7 / 13, tol: .006, text: "Das ist sein Ergebnis. Er hat durch die 13 Nieten geteilt. Wie viele Lose sind es insgesamt?" }, { wert: .65, text: "Das ist die Wahrscheinlichkeit für eine Niete. Gefragt ist der Gewinn." }, { wert: 20, text: "20 Lose sind es insgesamt, das stimmt. Teile jetzt die Gewinne durch alle Lose." }],
  sonst: "Wie viele Lose sind es insgesamt? Teile die Gewinne durch diese Zahl.", hilfen: ["Alle Lose: 7 + 13 = 20.", "7 von 20 Losen sind Gewinne.", `${br(7, 20)} oder 7 : 20 = 0,35 oder 35 %.`] });
const TAFEL = [["1", "Flamingo", 50], ["4", "Bälle", 10], ["15", "Stifte", 2], ["80", "Nieten", 0]];
function preistafel(svg) {
  const add = malen(svg, 330); add(schrift([40, 48], "Die 100 Lose", "t-gross", "start")); add(schrift([680, 48], "Wert", "", "end")); add(linie([30, 68], [690, 68], { stroke: "var(--text)", "stroke-width": 4 }));
  losFilm.flamingo(add, { x: 450, y: 312, m: 1.5 });
  TAFEL.forEach(([n, w, e], i) => { const y = 116 + i * 60, k = e ? "t-klein" : "nt"; add(schrift([85, y], n, k, "end")); add(schrift([110, y], w, k, "start")); add(schrift([680, y], (n > 1 ? "je " : "") + e + " €", k, "end")); });
}
function kasse(svg, v) {
  const add = malen(svg, 330), x = 40, m = 3.2;
  add(schrift([x, 48], "bezahlt: 100 Lose, je 2 €", "t-gross", "start")); add(el("rect", { x, y: 66, width: 200 * m, height: 60, fill: "var(--gross)", "fill-opacity": .35, stroke: "var(--gross)", "stroke-width": 4 }));
  if (v) add(schrift([x + 100 * m, 107], "200 €", "t-gross"));
  add(schrift([x, 182], "Wert aller Gewinne", "t-klein", "start")); add(el("rect", { x, y: 200, width: 120 * m, height: 60, fill: "var(--klein)", "fill-opacity": .5, stroke: "var(--klein)", "stroke-width": 4 })); add(schrift([x + 60 * m, 241], "120 €", "t-klein"));
  add(el("rect", { x: x + 120 * m, y: 200, width: 80 * m, height: 60, fill: "none", stroke: "var(--z)", "stroke-width": 4, "stroke-dasharray": "12 9" })); add((v ? schrift : gross)([x + 160 * m, v ? 241 : 244], v || "?", "t-z")); add(schrift([x + 160 * m, 304], "Verlust", "t-z"));
}
preistafel($("p1"));
const verlustOk = "100 Lose kosten 100 · 2 € = 200 €. 200 − 120 = 80. Diese 80 € behält der Losstand.<br><strong>Lohnt es sich? Nein.</strong> 120 € für 100 Lose sind im Schnitt nur 1,20 € je Los. Ein Los kostet aber 2 €.";
const verlust = () => {
  kasse($("p1")); $("p1").setAttribute("aria-label", "Zwei Balken. Oben: bezahlt für 100 Lose, je 2 Euro. Unten: Wert aller Gewinne, 120 Euro. Das fehlende Stück heißt Verlust und ist gesucht.");
  $("lohnt-text").innerHTML = "<strong>Richtig.</strong> 50 + 40 + 30 = 120. Alle Gewinne zusammen sind 120 € wert. Ein Los kostet 2 €.";
  anzahl($("a-lohnt"), { frage: "Schritt 2 von 2: Jemand kauft alle 100 Lose und bekommt alle Gewinne. Wie viel Euro Verlust macht er?", einheit: "€", wert: 80, ok: verlustOk, dann: () => kasse($("p1"), "80 €"),
    fehler: [{ wert: 200, text: "200 € bezahlt er. Dafür bekommt er aber Gewinne für 120 €." }, { wert: 120, text: "120 € sind die Gewinne wert. Wie viel hat er dafür bezahlt?" }, { wert: 118, text: "2 € kostet ein Los. Er kauft aber 100 Lose." }, { wert: 20, text: "Du hast mit 100 € gerechnet. Ein Los kostet aber 2 €." }, { wert: 160, text: "Für 80 Lose bekommt er nichts. Aber die 20 Gewinne sind auch nicht alle 2 € wert. Rechne: bezahlt minus zurückbekommen." }, { wert: 320, text: "Du hast zusammengezählt. Die Gewinne bekommt er aber zurück." }],
    sonst: "Wie viel bezahlt er für 100 Lose? Wie viel sind seine Gewinne wert?", hilfen: ["Er bezahlt 100 · 2 € = 200 €.", "Er bekommt Gewinne für 120 €.", "200 − 120 = 80."] });
};
anzahl($("a-lohnt"), { offen: true, frage: "Schritt 1 von 2: Wie viel Euro sind alle Gewinne zusammen wert?", einheit: "€", wert: 120, auch: 80, ok: "50 + 40 + 30 = 120.", dann: () => { const z = $("a-lohnt");
  if (z._letzt < 100) { const a = z.querySelector(".antwort"); kasse($("p1"), "80 €"); z.querySelector(".aufgabe>p").textContent = "Wie viel Euro Verlust macht jemand, der alle 100 Lose kauft?"; a.innerHTML = `<p><strong>Richtig.</strong> Das ist schon das Endergebnis: der Verlust, wenn jemand alle Lose kauft. Die Gewinne sind 120 € wert. ${verlustOk}</p>`; return geloest(z, a); }
  verlust(); $("a-lohnt").querySelector("input").focus({ preventScroll: true }); },
  fehler: [{ wert: 62, text: "Du hast jeden Preis nur einmal gezählt. Es gibt aber 4 Bälle und 15 Stifte." }, { wert: 20, text: "20 ist die Zahl der Gewinne. Gefragt ist, wie viel Euro sie wert sind." }, { wert: 200, text: "200 € kosten alle Lose. Gefragt ist hier erst, was die Gewinne wert sind." }, { wert: 90, text: "Da fehlen noch die 15 Stifte." }, { wert: 70, text: "Da fehlen noch die 4 Bälle: 4 · 10 €." }],
  sonst: "Rechne jede Zeile aus: Wie viele, und wie viel ist jeder Gewinn wert?", hilfen: ["1 Flamingo: 50 €. 4 Bälle: 4 · 10 € = 40 €.", "15 Stifte: 15 · 2 € = 30 €. Die Nieten sind 0 € wert.", "50 + 40 + 30 = 120."] });
szeneEnde();

/* Rechnungen brechen nicht mitten in der Zeile um */
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/ ([+−·:=]) (?=[\d?])/g, "\u00a0$1\u00a0").replace(/(\d) (?=%|€)/g, "$1\u00a0").replace(/(\d)-mal/g, "$1\u2011mal"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-gedaechtnis", { satz: "„Kein Gedächtnis. Das geht mir mit meiner Brille so.“" });
nachHilfe("a-r5", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„54 %. Ich hatte zu Hause schon Platz gemacht.“" });
starten();

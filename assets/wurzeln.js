"use strict";
/* Lektion Quadratzahlen und Wurzeln: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: Seite (Länge) orange, Fläche blau, gesucht lila. In den Gartenbildern ist der Rasen grün. */
const SEITE = "var(--klein)", FLAECHE = "var(--gross)", LILA = "var(--z)";
const GRAS = "#79b356", GRAS2 = "#5f9a40", MATSCH = "#8f6644", MATSCH2 = "#7a5436";
const leeren = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const rechteck = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };
const fragt = t => /\?|^x/.test(t);
/* Schrift in den Gartenbildern: gleiche Farben im hellen und im dunklen Modus */
const imBild = (p, t, anker = "middle", farbe = "#24221f") => { const e = schrift(p, t, "", anker); e.style.fill = farbe; e.style.stroke = "#fff"; return e; };

/* Maßlinie, waagrecht oder senkrecht. Senkrecht steht der Text links davon */
function mass(add, p, q, t, { farbe = null, garten = false } = {}) {
  const w = p[1] === q[1], f = garten ? "#24221f" : farbe || (fragt(t) ? LILA : SEITE), s = { stroke: f, "stroke-width": 4 };
  add(linie(p, q, s)); for (const r of [p, q]) add(w ? linie([r[0], r[1] - 9], [r[0], r[1] + 9], s) : linie([r[0] - 9, r[1]], [r[0] + 9, r[1]], s));
  const o = w ? [(p[0] + q[0]) / 2, p[1] + 32] : [p[0] - 16, (p[1] + q[1]) / 2], e = garten ? imBild(o, t, w ? "middle" : "end") : schrift(o, t, fragt(t) ? "t-z" : "t-klein", w ? "middle" : "end");
  return add(e);
}
/* Kästchen in einem Feld: reihen × spalten */
function gitter(add, x, y, b, h, spalten, reihen, farbe = FLAECHE, w = 2) {
  for (let i = 1; i < spalten; i++) add(linie([x + b * i / spalten, y], [x + b * i / spalten, y + h], { stroke: farbe, "stroke-width": w, opacity: .75 }));
  for (let i = 1; i < reihen; i++) add(linie([x, y + h * i / reihen], [x + b, y + h * i / reihen], { stroke: farbe, "stroke-width": w, opacity: .75 }));
}
/* Ein Quadrat: fl = Fläche in der Mitte, s = Länge unten, n = Kästchen je Reihe, zaun = Text am Rand rechts */
function quadrat(svg, { fl = "", s = "", n = 0, g = 270, x = 360 - g / 2, zaun = null, blinken = 0 } = {}) {
  const y = 22, add = leeren(svg, y + g + (s ? 66 : 22));
  const e = add(rechteck(x, y, g, g, { fill: FLAECHE, "fill-opacity": .18, stroke: zaun === null ? FLAECHE : "#a5692f", "stroke-width": zaun === null ? 4 : 9 }));
  if (n) gitter(add, x, y, g, g, n, n);
  const f = fl && add(gross(schrift([x + g / 2, y + g / 2], fl, fragt(fl) ? "t-z" : "t-gross"))), m = s && mass(add, [x, y + g + 20], [x + g, y + g + 20], s);
  if (zaun) { add(schrift([x + g + 24, y + g / 2 - 20], "außen herum", "", "start")); add(schrift([x + g + 24, y + g / 2 + 22], zaun, fragt(zaun) ? "t-z" : "t-klein", "start")); }
  return { add, x, y, g, feld: e, text: f, mass: m };
}

/* ---------- Der Garten schräg von oben (Film und Schluss) ---------- */
const TIEF = Y => 1 / (1 + .0337 * Y), ORT = (X, Y) => [360 + (X - 6.25) * 43.2 * TIEF(Y), -404 + 844 * TIEF(Y)];
/* s = Seite vom Quadrat, ab = linke vordere Ecke, bahnen: wie viele Bahnen (je 1 m breit) schon liegen, seil: wie weit das Seil gespannt ist (0 bis 1) */
function garten(svg, { s = 12.5, ab = [0, 0], bahnen = 0, seil = 1, text = "", ganz = false }) {
  const add = leeren(svg, 490), P = (x, y) => ORT(x + ab[0], y + ab[1]);
  add(rechteck(0, 0, 720, 150, { fill: "#cdeafc" })); add(el("circle", { cx: 560, cy: 50, r: 26, fill: "#ffd23f" }));
  for (let i = 0; i < 13; i++) add(el("ellipse", { cx: i * 60, cy: 142, rx: 44, ry: 34 + (i * 7) % 11, fill: i % 2 ? "#3f8a48" : "#4a9852" }));
  add(rechteck(0, 150, 720, 340, { fill: MATSCH }));
  for (const [x, y, r] of [[60, 190, 30], [660, 215, 38], [40, 330, 34], [690, 380, 30], [300, 215, 36], [480, 260, 44], [220, 280, 40], [400, 330, 34]]) add(el("ellipse", { cx: x, cy: y, rx: r, ry: r * .25, fill: MATSCH2 }));
  if (ganz) { add(el("polygon", { points: punkte([P(0, 0), P(s, 0), P(s, s), P(0, s)]), fill: GRAS })); for (let i = 1; i < s; i++) add(linie(P(0, i), P(s, i), { stroke: GRAS2, "stroke-width": 2 })); }
  let rolle = null;
  for (let i = 0; i < bahnen; i++) {
    const u = Math.min(1, bahnen - i), hin = i % 2 === 0, a = hin ? 0 : s, b = hin ? s * u : s * (1 - u);
    add(el("polygon", { points: punkte([P(a, i), P(b, i), P(b, i + 1), P(a, i + 1)]), fill: GRAS, stroke: GRAS2, "stroke-width": 2 }));
    if (u < 1) rolle = { x: b, i, r: 6 + 11 * (1 - u), hin };
  }
  if (rolle) { const r = rolle.r, p = P(rolle.x, rolle.i), q = P(rolle.x, rolle.i + 1); add(linie([p[0], p[1] - r], [q[0], q[1] - r], { stroke: GRAS2, "stroke-width": 2 * r })); add(el("circle", { cx: p[0], cy: p[1] - r, r, fill: MATSCH2, stroke: GRAS2, "stroke-width": 4 })); }
  const E = [P(0, 0), P(s, 0), P(s, s), P(0, s)];
  if (seil) for (let i = 0; i < 4; i++) { const u = Math.min(1, Math.max(0, seil * 4 - i)); if (u) add(linie(E[i], misch(E[i], E[(i + 1) % 4], u), { stroke: "#fff6c9", "stroke-width": 4 })); add(linie(E[i], [E[i][0], E[i][1] - 20], { stroke: "#f7c600", "stroke-width": 7 })); }
  if (text) { add(imBild([360, E[0][1] + 28], text)); const l = P(0, s / 2); add(imBild([l[0] - 12, l[1]], text, "end")); }
  return P;
}
function figur(svg, wie = "steht") { const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(wie); svg.append(g); return g; }
/* Professor an die Stelle p stellen. blick: 1 = nach links, -1 = nach rechts, tiefer = so weit ist er eingesunken */
const stelle = (g, p, gr, blick = 1, tiefer = 0) => g.setAttribute("transform", `translate(${p[0]} ${p[1] + tiefer}) scale(${gr * blick} ${gr})`);
/* ---------- Denkblase im Film: erst die Mathefrage, dann sein Denkfehler ---------- */
/* Die Blase ist auch im Dunkelmodus weiß, darum stehen hier feste Farben. bild(g) zeichnet den Inhalt in die Gruppe g */
const denkText = (g, x, y, t, px = 60, f = "#24221f") => { const e = schrift([x, y], t); e.style.cssText = `font-size:${px}px;font-weight:700;fill:${f};stroke:none`; g.append(e); };
const denkBlase = (svg, kasten, bild) => { const g = gedankenblase(e => svg.append(e), kasten); bild(g); return g; };
const denkBlende = (g, von, nach) => g.animate([{ opacity: von }, { opacity: nach }], { duration: von < nach ? 300 : 200, fill: "both" }).finished;
async function denkAblauf(svg, alt, kasten, frage, irrtum) {
  for (const [bild, ms] of [[frage, 2800], [irrtum, 1700]]) { const g = denkBlase(svg, kasten, bild); await denkBlende(g, 0, 1); await warte(ms); if (alt()) return; await denkBlende(g, 1, 0); g.remove(); }
}
const R_KASTEN = { x: 124, y: -76, b: 486, h: 206 }, seiteVon50 = g => { // Mathefrage: 50 m² als Quadrat. Wie lang ist eine Seite?
  g.append(rechteck(218, -46, 142, 142, { fill: GRAS, stroke: "#24221f", "stroke-width": 5 })); denkText(g, 289, 26, "50 m²", 40);
  const m = { stroke: "#8a1660", "stroke-width": 5 }; g.append(linie([384, -44], [384, 94], m), linie([373, -44], [395, -44], m), linie([373, 94], [395, 94], m)); denkText(g, 430, 27, "?", 84, "#8a1660"); denkText(g, 484, 32, "m", 52, "#8a1660"); };
const durchVier = g => { // sein Denkfehler: Ein Quadrat hat 4 Seiten, also teilt er die Fläche durch 4
  g.append(rechteck(212, -16, 84, 84, { fill: GRAS, stroke: "#8a1660", "stroke-width": 8 })); [[254, -37], [318, 26], [254, 90], [190, 26]].forEach(([x, y], i) => denkText(g, x, y, i + 1, 30, "#8a1660"));
  denkText(g, 446, 2, "50 : 4", 54); denkText(g, 446, 60, "= 12,5 m", 46, "#b84a00"); };
const nurSeite = g => { const m = { stroke: "#8a1660", "stroke-width": 6 }; g.append(rechteck(230, -40, 128, 128, { fill: GRAS, stroke: "#24221f", "stroke-width": 5 }), linie([388, -38], [388, 86], m), linie([376, -38], [400, -38], m), linie([376, 86], [400, 86], m)); denkText(g, 440, 24, "?", 92, "#8a1660"); denkText(g, 500, 32, "m", 56, "#8a1660"); }; // Schluss: nur noch die Frage
const rasenWeg = svg => { const e = imBild([360, 392], "50 m² sind weg"); e.style.fontSize = "44px"; svg.append(e); };
async function szeneRasen(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; };
  blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen hat 50 Quadratmeter Rasen und fragt sich: Wie lang ist eine Seite vom Quadrat? Er rechnet 50 geteilt durch 4 gleich 12,5. Er spannt ein Seil um ein großes Quadrat im Matsch. Er rollt vier Bahnen Rasen aus, dann ist der Rasen zu Ende. Mehr als die Hälfte bleibt Matsch. Er geht einen Schritt weiter und sinkt bis zu den Knien ein. Auf dem Rasen steht: 50 Quadratmeter sind weg. In der Denkblase steht: Wie viel Meter?"><defs></defs><svg></svg><g></g></svg>';
  const svg = ziel.firstChild, hinten = svg.children[1], vorn = svg.lastChild; svg.setAttribute("viewBox", "0 -82 720 572"); svg.style.background = "#cdeafc"; hinten.setAttribute("width", 720); hinten.setAttribute("height", 490);
  const p = figur(vorn), q = s => p.querySelector(s), gr = Y => .62 * TIEF(Y), M = "12,5 m";
  const zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  const sinkt = u => { const o = ORT(5.2, 5.6); svg.firstChild.innerHTML = `<clipPath id="matschkante"><rect width="720" height="${o[1] + 3}"/></clipPath>`; vorn.setAttribute("clip-path", "url(#matschkante)"); stelle(p, o, gr(5.6), 1, 24 * u); };
  const frage = () => denkBlase(svg, { ...R_KASTEN, kopf: [330, 218] }, nurSeite);
  if (ruhig) { garten(hinten, { bahnen: 4, text: M }); profHaltung(p, "verlegen"); sinkt(1); rasenWeg(hinten); frage(); sag("„Der Rasen ist alle. Der Matsch nicht.“"); return fertig(); }
  garten(hinten, { seil: 0 }); stelle(p, ORT(1.2, .3), gr(0), -1);
  await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, { ...R_KASTEN, kopf: [176, 318] }, seiteVon50, durchVier); if (alt()) return;
  sag("„12,5 m auf jeder Seite!“");
  await zeit(1000, u => garten(hinten, { seil: u })); if (alt()) return;
  garten(hinten, { text: M }); await warte(500); if (alt()) return; blase.hidden = true;
  for (let i = 0; i < 4; i++) {
    const hin = i % 2 === 0; if (!i) profHaltung(p, ["steht", { arm: [66, 74], arm2: [48, 66] }]); laufen(q, 620);
    await zeit(620, u => { garten(hinten, { bahnen: i + Math.max(u, .001), text: M }); const x = 12.5 * (hin ? u : 1 - u) + (hin ? -1 : 1); stelle(p, ORT(Math.min(11.7, Math.max(.8, x)), i + .4), gr(i), hin ? -1 : 1); }); if (alt()) return;
  }
  profHaltung(p, "steht"); sag("„Der Rasen ist alle?“"); laufen(q, 700);
  await zeit(700, u => stelle(p, misch(ORT(.8, 3.4), ORT(5.2, 5.6), u), gr(3 + 2.6 * u), -1)); if (alt()) return;
  await warte(200); if (alt()) return;
  profHaltung(p, "erschrickt"); await zeit(700, u => sinkt(u * u)); if (alt()) return;
  profHaltung(p, "verlegen"); sag("„Der Rasen ist alle. Der Matsch nicht.“"); rasenWeg(hinten); await warte(900); if (alt()) return; await denkBlende(frage(), 0, 1); await warte(1700); if (!alt()) fertig();
}
function szeneFertig() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "Das Quadrat ist kleiner und ganz mit Rasen bedeckt. Professor Daumen steht daneben, an einem Fuß hat er nur eine Socke. Unter dem Rasen ist eine Beule, eine Schuhspitze schaut heraus." })), ab = [2.6, 1.6], s = Math.sqrt(50);
  const P = garten(svg, { s, ab, ganz: true }), v = P(s / 2, 0), b = P(5.2, .35);
  svg.append(imBild([v[0], v[1] + 30], "≈ 7,07 m"));
  svg.append(el("path", { d: `M${b[0] - 24} ${b[1] + 14}l-13 0q-5 -11 13 -12z`, fill: "#3a2a1f" }), el("path", { d: `M${b[0] - 30} ${b[1] + 14}q8 -25 34 -23q24 1 30 23z`, fill: GRAS, stroke: GRAS2, "stroke-width": 3 }));
  const p = figur(svg, "verlegen"); p.querySelector(".bein1").lastElementChild.remove(); stelle(p, ORT(11.2, 2.4), .72);
  $("blase-ende").textContent = "Professor Daumen: „Der Rasen passt genau. Nur mein Schuh liegt darunter.“"; $("blase-ende").hidden = false;
}

/* ---------- 1 Der Rasen ---------- */
/* Garten genau von oben, 31 Pixel je Meter. 50 m² Rasen füllen das Quadrat von vorn her, was übrig bleibt, liegt rechts in Stücken zu 1 m² */
function draufsicht(svg, s) {
  const add = leeren(svg, 470), m = 31, x = 206, u = 412, voll = Math.min(s, 50 / s), rest = Math.round(4 * Math.max(0, 50 - s * s)) / 4;
  add(rechteck(0, 0, 720, 470, { fill: MATSCH })); for (const [a, b, r] of [[60, 60, 34], [600, 120, 50], [560, 330, 40], [300, 60, 46], [430, 150, 38], [40, 440, 34]]) add(el("ellipse", { cx: a, cy: b, rx: r, ry: r * .4, fill: MATSCH2 }));
  add(rechteck(x, u - voll * m, s * m, voll * m, { fill: GRAS })); for (let i = 1; i < voll; i++) add(linie([x, u - i * m], [x + s * m, u - i * m], { stroke: GRAS2, "stroke-width": 2 }));
  add(rechteck(x, u - s * m, s * m, s * m, { fill: "none", stroke: "#fff6c9", "stroke-width": 5 }));
  for (let i = 0; i < rest; i++) { const h = Math.min(1, rest - i); add(rechteck(606 + i % 3 * 34, u - (Math.floor(i / 3)) * 34 - m * h, m, m * h, { fill: GRAS, stroke: GRAS2, "stroke-width": 2 })); }
  if (rest) add(imBild([622, 443], "Rest"));
  mass(add, [x, u + 16], [x + s * m, u + 16], zahl(s) + " m", { garten: true }).setAttribute("y", u + 38); add(imBild([x - 10, u - s * m / 2], zahl(s) + " m", "end"));
  const o = 176, k = el("clipPath", { id: "matsch-oben" }), g = el("g", { "clip-path": "url(#matsch-oben)" }); k.append(rechteck(590, 0, 130, o)); add(k); add(el("ellipse", { cx: 652, cy: o, rx: 40, ry: 9, fill: MATSCH2 })); add(g); stelle(figur(g, "verlegen"), [652, o], .6, 1, 23); // er steckt noch im Matsch
}
$("seite").oninput = () => {
  const s = +$("seite").value, t = $("seite-text"), genau = s === 7; draufsicht($("l1"), s);
  $("seite").setAttribute("aria-valuetext", zahl(s) + " Meter"); t.classList.toggle("gut", genau);
  t.textContent = genau ? "7 m: Der Rasen bedeckt das ganze Quadrat. Ein kleiner Rest bleibt übrig. Wie es ganz ohne Rest geht, findest du später heraus." : s > 7 ? `${zahl(s)} m: Der Rasen reicht nicht. Ein Teil bleibt Matsch.` : `${zahl(s)} m: Der Rasen reicht. Aber es bleibt viel übrig. Geht es noch größer?`;
  if (genau) fertigMit($("rasen-1"));
};
$("seite").oninput();
beimZeigen["rasen-1"] = einmal(filmBuehne($("rasen-1"), szeneRasen));

/* Zaun außen herum oder Rasen innen. lauf: 0 bis 1, so weit ist die rote Linie herumgelaufen */
function zaunRasen(svg, lauf = 0) {
  const add = leeren(svg, 372), g = 220, y = 80;
  add(schrift([190, 34], "Bild A")); add(schrift([540, 34], "Bild B"));
  add(rechteck(80, y, g, g, { fill: "none", stroke: "#a5692f", "stroke-width": 9 })); for (let i = 0; i <= 8; i++) for (const o of [y, y + g]) add(linie([80 + i * g / 8, o - 9], [80 + i * g / 8, o + 7], { stroke: "#a5692f", "stroke-width": 6 }));
  add(schrift([190, y + g / 2 - 20], "Zaun")); add(schrift([190, y + g / 2 + 22], "50 m"));
  add(rechteck(430, y, g, g, { fill: GRAS })); add(imBild([540, y + g / 2 - 20], "Rasen")); add(imBild([540, y + g / 2 + 22], "50 m²"));
  if (!lauf) return;
  const E = [[80, y + g], [80 + g, y + g], [80 + g, y], [80, y]], T = [[190, y + g + 36], [80 + g + 12, y + g / 2, "start"], [190, y + 32], [68, y + g / 2, "end"]];
  for (let i = 0; i < 4; i++) { const u = Math.min(1, lauf * 4 - i); if (u <= 0) break; add(linie(E[i], misch(E[i], E[(i + 1) % 4], u), { stroke: SEITE, "stroke-width": 9 })); if (u === 1) { const [a, b, k] = T[i]; add(schrift([a, b], i % 2 ? "12,5" : "12,5 m", "t-klein", k)); } }
}
zaunRasen($("l2"));
auswahl($("a-zaun"), { frage: "Bei welchem Quadrat ist eine Seite 50 : 4 = 12,5 m lang?", dann: () => bewegung($("l2"), 3400, t => zaunRasen($("l2"), Math.min(1, Math.max(0, t - 300) / 2800))), antworten: [
  ["Bei Bild A", true, "Der Zaun verteilt sich auf 4 gleich lange Seiten: 50 : 4 = 12,5. Das ist der Umfang. Der Rasen liegt aber innen. Das ist die Fläche, und dafür brauchst du eine andere Rechnung."],
  ["Bei Bild B", false, "Mach die Probe: Mit 12,5 m langen Seiten wäre das Quadrat 12,5 · 12,5 = 156,25 m² groß. In Bild B sind es aber nur 50 m²."]] });

/* ---------- 2 Quadratzahlen ---------- */
/* A: 3 Reihen mit je 2, B: 3 Reihen mit je 3. an: so viele Kästchen von B sind schon gefüllt */
function dreiHochZwei(svg, an = null) {
  const add = leeren(svg, an === null ? 310 : 352), k = 76, y = 66;
  [[2, 190, "Bild A"], [3, 520, "Bild B"]].forEach(([n, m, t]) => { const x = m - n * k / 2; add(schrift([m, 32], t));
    for (let i = 0; i < 3 * n; i++) add(rechteck(x + i % n * k, y + Math.floor(i / n) * k, k, k, { fill: FLAECHE, "fill-opacity": n === 3 && an > i ? .5 : .12, stroke: FLAECHE, "stroke-width": 3 }));
    if (an !== null && (n === 2 || an >= 9)) add(schrift([m, y + 3 * k + 34], n === 2 ? "3 · 2 = 6" : "3² = 3 · 3 = 9", n === 2 ? "" : "t-gross")); });
}
dreiHochZwei($("q1"));
auswahl($("a-hoch"), { frage: "Welches Bild zeigt 3²?", dann: () => bewegung($("q1"), 2600, t => dreiHochZwei($("q1"), Math.floor(Math.max(0, t - 300) / 220))), antworten: [
  ["Bild A", false, "Bild A hat 3 Reihen mit je 2 Kästchen. Das ist 3 · 2. Gesucht ist 3 · 3."],
  ["Bild B", true, "3² heißt 3 · 3, also 9. Nicht 3 · 2. Die Kästchen ergeben ein Quadrat. Darum heißt 9 eine Quadratzahl."]] });

function wachsen(svg, n, u = 1) {
  const add = leeren(svg, 330), g = Math.min(56, 290 / Math.max(n, 1)), x = 40, y = 310;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const neu = u > 0 && (i === n - 1 || j === n - 1); add(rechteck(x + i * g, y - (j + 1) * g, g, g, { fill: neu ? SEITE : FLAECHE, "fill-opacity": neu ? .18 + .3 * u : .25, stroke: FLAECHE, "stroke-width": n > 9 ? 1.5 : 2.5 })); }
  add(gross(schrift([530, 130], `${n} · ${n}`, "t-klein"))); add(gross(schrift([530, 200], `= ${n * n}`, "t-gross")));
}
wachsen($("q2"), 5, 0);
const LISTE15 = `<ul class="tab15">${Array.from({ length: 15 }, (_, i) => `<li>${i + 1}² = ${(i + 1) ** 2}</li>`).join("")}</ul>`;
/* Felder zum Antippen: alle Quadratzahlen finden */
(() => {
  const ziel = $("a-zahlen"), zahlen = [20, 36, 50, 144, 8, 64, 121, 90, 16], quad = n => Number.isInteger(Math.sqrt(n)), alle = zahlen.filter(quad).length; let da = 0;
  ziel.innerHTML = `<div class="aufgabe"><p>Tipp alle ${alle} Quadratzahlen an.</p><div class="felder"></div><button type="button" class="hilfe" data-symbol="lightbulb">Hilf mir</button><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe");
  h.onclick = () => { aus.className = "antwort hinweis"; aus.innerHTML = `<p>Das sind die ersten 15 Quadratzahlen:</p>${LISTE15}`; inSicht(aus); };
  zahlen.forEach(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; box.querySelector(".felder").append(b);
    b.onclick = () => { if (b.className || box.classList.contains("geloest")) return; const w = Math.floor(Math.sqrt(n));
      if (!quad(n)) { b.className = "nein"; aus.className = "antwort hinweis"; aus.innerHTML = `<p>${n} ist keine Quadratzahl. ${w} · ${w} = ${w * w} ist zu wenig, ${w + 1} · ${w + 1} = ${(w + 1) ** 2} ist zu viel.</p>`; return inSicht(aus); }
      b.className = "ja"; b.innerHTML = `${n}<small>${w} · ${w}</small>`; da++;
      if (da < alle) { aus.className = "antwort ok"; aus.innerHTML = `<p>${n} = ${w} · ${w}. Du hast ${da} von ${alle}.</p>`; return inSicht(aus); }
      box.classList.add("geloest"); h.hidden = true; aus.className = "antwort ok"; aus.innerHTML = `<div><p><strong>Richtig.</strong> Das sind alle ${alle}. Diese 15 solltest du wiedererkennen:</p>${LISTE15}</div>`; geloest(ziel, aus); inSicht(aus);
      bewegung($("q2"), 7000, t => { const x = Math.min(14.99, Math.max(0, t - 300) / 440); wachsen($("q2"), 1 + Math.floor(x), t >= 7000 ? 0 : 1 - x % 1); }, 92); }; });
})();

/* ---------- 3 Die Wurzel ---------- */
/* Die Fläche steht in der Mitte. Ein zweiter Text löst sich daraus und fliegt als Länge an die Seite */
const zurSeite = (svg, bild, s, zusatz = null) => t => {
  const q = quadrat(svg, { ...bild, s: " " }), m = q.mass, y = +m.getAttribute("y"); m.remove();
  const e = q.add(schrift([360, y], s, "t-klein")), l = q.add(linie([q.x, q.y + q.g], [q.x + q.g, q.y + q.g], { stroke: SEITE, "stroke-width": 7 }));
  nameFliegt(e, t, 300, [360, q.y + q.g / 2 + 40], [l]); zusatz && zusatz(q, t);
};
quadrat($("w1"), { fl: "36 m²", s: "?" });
aufgabe($("a-zimmer"), { frage: "Wie lang ist eine Seite?", wert: 6, dann: () => bewegung($("w1"), 2300, zurSeite($("w1"), { fl: "36 m²" }, "√36 = 6, also 6 m")),
  ok: "6 · 6 = 36. Du hast rückwärts gerechnet: Die Fläche war da, die Seite gesucht. Das heißt „Wurzel ziehen“. Man schreibt √36 = 6 und liest „Wurzel aus 36 ist 6“.",
  fehler: [{ wert: 9, text: "Du hast 36 : 4 gerechnet. Das passt, wenn der Weg außen herum 36 m lang ist. 36 m² ist aber die Fläche innen." }, { wert: 18, text: "Du hast halbiert. 18 m mal 18 m wären 324 m². Gesucht ist eine Zahl, die mal sich selbst 36 ergibt." }, { wert: 36, text: "36 m² ist die Fläche. Gesucht ist die Länge einer Seite." }, { wert: 1296, text: "Du hast 36 · 36 gerechnet. Gesucht ist die Zahl, die mal sich selbst 36 ergibt." }],
  sonst: "Mach die Probe: Deine Zahl mal sich selbst muss 36 ergeben.", hilfen: ["Fläche vom Quadrat: Seite mal Seite. Beide sind gleich lang.", "Welche Zahl mal sich selbst ergibt 36? 5 · 5 = 25 ist zu wenig, 7 · 7 = 49 ist zu viel.", "6 · 6 = 36."] });

const hinZurueck = t => { // Der Name und das Zeichen fliegen an den Pfeil zurück
  const add = leeren($("w2"), 330), pf = (x1, x2, y, b, f) => { const r = x2 > x1 ? 1 : -1; add(el("path", { d: `M${x1} ${y}Q${(x1 + x2) / 2} ${y + b} ${x2} ${y}`, fill: "none", stroke: f, "stroke-width": 5, "stroke-linecap": "round" })); add(el("path", { d: `M${x2 - r * 18} ${y + (b < 0 ? -20 : 4)}L${x2} ${y}L${x2 - r * 22} ${y + (b < 0 ? -2 : 22)}`, fill: "none", stroke: f, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" })); };
  mass(add, [40, 165], [200, 165], "8 m"); add(schrift([120, 128], "Seite", "t-klein"));
  add(rechteck(500, 85, 160, 160, { fill: FLAECHE, "fill-opacity": .18, stroke: FLAECHE, "stroke-width": 4 })); add(schrift([580, 145], "Fläche", "t-gross")); add(schrift([580, 185], "64 m²", "t-gross"));
  pf(220, 480, 120, -70, "var(--text)"); pf(480, 220, 220, 70, "var(--text)"); add(schrift([350, 40], "mal sich selbst")); 
  const zurueck = $("w2").querySelectorAll("path")[2], n = add(schrift([310, 300], "Wurzel", "t-z")), z = add(gross(schrift([405, 298], "√", "t-z"), 40));
  nameFliegt(n, t, 400, [350, 165], [zurueck]); nameFliegt(z, t, 1700, [350, 165], [zurueck]);
};
hinZurueck(1e6); beimZeigen["wurzel-2"] = einmal(() => bewegung($("w2"), 3400, hinZurueck, 92));

/* 8 m mal 8 m, darin das Quadrat mit 16 m² */
quadrat($("w3"), { fl: "?", s: "8 m" });
const achtMalAcht = t => {
  const q = quadrat($("w3"), { s: "8 m", fl: t < 900 ? "64 m²" : "" }), k = q.g / 2; if (t < 900) return;
  const u = i => weich(t, 900 + i * 700, 600), zeichne = (a, b, v, txt) => { if (!v) return; q.add(rechteck(q.x + a, q.y + b, k, k, { fill: FLAECHE, "fill-opacity": .3 * v, stroke: FLAECHE, "stroke-width": 4 })); if (v === 1 || txt) q.add(schrift([q.x + a + k / 2, q.y + b + k / 2], "16 m²", "t-gross")); };
  zeichne(0, k, 1, true); if (u(1)) zeichne(k * u(1), k, 1); if (u(2)) zeichne(0, k - k * u(2), 1); if (u(3)) zeichne(k, k - k * u(3), 1);
  if (t > 3600) { q.add(linie([q.x - 18, q.y + k], [q.x - 18, q.y + q.g], { stroke: SEITE, "stroke-width": 4 })); q.add(schrift([q.x - 32, q.y + k * 1.5], "4 m", "t-klein", "end")); }
};
aufgabe($("a-halb"), { frage: "Wie groß ist ein Quadrat, dessen Seiten 8 m lang sind?", einheit: "m²", wert: 64, dann: () => bewegung($("w3"), 4000, achtMalAcht),
  ok: "8 · 8 = 64. Das ist viel mehr als 16 m². Also ist √16 nicht 8. Richtig ist √16 = 4, weil 4 · 4 = 16. Wurzel heißt nicht Hälfte.",
  fehler: [{ wert: 16, text: "Du hast 8 + 8 oder 8 · 2 gerechnet. Die Fläche ist Seite mal Seite." }, { wert: 32, text: "32 m ist der Weg außen herum. Gefragt ist die Fläche innen." }, { wert: 4, text: "4 m wäre die richtige Seite für 16 m². Hier prüfen wir aber die 8 m vom Professor: Wie groß wird sein Quadrat?" }],
  sonst: "Die Fläche ist Seite mal Seite.", hilfen: ["Das Quadrat ist 8 m lang und 8 m breit.", "Fläche: 8 · 8.", "8 · 8 = 64."] });

/* ---------- 4 Wurzel aus 50 ---------- */
/* Rasen 7 m × 7 m, 40 Pixel je Meter. u: so weit ist der Rest in zwei Streifen gelegt. */
function rasenSieben(svg, { rest = "?", u = 0, unten = "7 m", rolle = false, gestrichelt = null, neben = "" }) {
  const add = leeren(svg, 420), m = 40, g = 7 * m, x = 150, y = 340;
  add(rechteck(0, 0, 720, 420, { fill: MATSCH })); for (const [a, b, r] of [[60, 60, 34], [640, 70, 40], [560, 370, 40], [60, 390, 34]]) add(el("ellipse", { cx: a, cy: b, rx: r, ry: r * .4, fill: MATSCH2 }));
  if (gestrichelt) { const G = gestrichelt * m; add(imBild([x + G / 2, y - G - 22], "Quadrat aus 50 m²")); add(imBild([590, 322], "Rand größer")); add(imBild([590, 358], "gezeichnet")); add(rechteck(x, y - G, G, G, { fill: "none", stroke: "#fff6c9", "stroke-width": 4, "stroke-dasharray": "11 9" })); }
  add(rechteck(x, y - g, g, g, { fill: GRAS })); for (let i = 1; i < 7; i++) add(linie([x, y - i * m], [x + g, y - i * m], { stroke: GRAS2, "stroke-width": 2 }));
  if (rolle) { add(linie([545, 190], [605, 190], { stroke: GRAS2, "stroke-width": 44, "stroke-linecap": "butt" })); add(el("circle", { cx: 545, cy: 190, r: 22, fill: GRAS, stroke: GRAS2, "stroke-width": 5 })); add(el("path", { d: "M545 190m-9 0a9 9 0 1 1 9 9", fill: "none", stroke: GRAS2, "stroke-width": 4 })); }
  else { // der Quadratmeter wird halbiert, jede Hälfte wird ein langer dünner Streifen
    const a = [560, 170, m, m / 2], b = [560, 170 + m / 2, m, m / 2], z1 = [x + g, y - g, 14, g], z2 = [x, y - g - 14, g + 14, 14];
    for (const [von, nach] of [[a, z2], [b, z1]]) { const [X, Y, B, H] = misch(von, nach, u); add(rechteck(X, Y, B, H, { fill: "#a4dd77", stroke: u === 1 || !u ? "none" : GRAS2, "stroke-width": 2 })); }
  }
  if (u < .05 && rest) { add(imBild([580, 112], "Rest")); add(imBild([580, 246], rest, "middle", fragt(rest) ? "#8a1660" : "#24221f")); }
  const breit = (gestrichelt || 7) * m; if (gestrichelt && u === 0) add(imBild([x + g / 2, y - g / 2], "7 m mal 7 m")); mass(add, [x, y + 16], [x + breit, y + 16], unten, { garten: true }); if (neben) add(imBild([x - 12, y - g / 2], neben, "end"));
  return add;
}
rasenSieben($("f1"), { rolle: true, neben: "7 m" });
aufgabe($("a-rest"), { frage: "Wie viel Quadratmeter Rasen bleiben übrig?", einheit: "m²", wert: 1, tol: .01, dann: () => rasenSieben($("f1"), { rest: "1 m²", neben: "7 m" }),
  ok: "7 · 7 = 49, und 50 − 49 = 1. Mit 8 m reicht der Rasen nicht: 8 · 8 = 64. Die gesuchte Seite liegt also zwischen 7 m und 8 m.",
  fehler: [{ wert: 49, text: "49 m² liegen schon im Quadrat. Wie viel bleibt von den 50 m² übrig?" }, { wert: 22, text: "Du hast 50 − 28 gerechnet. 28 m ist der Weg außen herum. Rechne mit der Fläche innen." }, { wert: 43, text: "Du hast 50 − 7 gerechnet. Rechne zuerst aus, wie viel Rasen im Quadrat liegt." }, { wert: 36, text: "Du hast 50 − 14 gerechnet. 7² heißt aber 7 · 7." }],
  sonst: "Wie viel Rasen liegt im Quadrat? Der Rest ist übrig.", hilfen: ["Rechne zuerst aus, wie viel Rasen im Quadrat liegt: 7 · 7.", "7 · 7 = 49. Gekauft hat er 50 m².", "50 − 49 = 1."] });

/* Zahlenstrahl mit 10 Schritten. bei lo reicht der Rasen noch, bei hi nicht mehr, dazwischen liegt die Wurzel. */
function strahl(svg, { von, schritt, lo, hi, st, breite = 10 * schritt, fein = 0 }) {
  const add = leeren(svg, 252), X = v => 70 + (v - von) / breite * 580, y = 118, t = v => v.toFixed(st).replace(".", ",");
  add(linie([30, y], [690, y], { stroke: "var(--leise)", "stroke-width": 4 }));
  for (let i = 0; i <= 10; i++) { const x = X(von + i * schritt); if (x > 25 && x < 695) add(linie([x, y - 13], [x, y + 13], { stroke: "var(--text)", "stroke-width": 3 })); }
  if (fein) for (let i = 1; i < 10; i++) { const x = X(lo + i * (hi - lo) / 10); add(linie([x, y - 9], [x, y + 9], { stroke: "var(--text)", "stroke-width": 2, opacity: fein })); }
  const a = X(lo), b = X(hi), m = (a + b) / 2, eng = b - a < 170, tl = Math.max(108, m - 8), tr = Math.max(tl + 16, m + 8);
  add(linie([a, y], [b, y], { stroke: LILA, "stroke-width": 11 }));
  const p = [[a, eng ? tl : a, eng ? "end" : "middle", lo, "reicht"], [b, eng ? tr : b, eng ? "start" : "middle", hi, "reicht nicht"]];
  for (const [x, tx, an, v, w] of p) { add(el("circle", { cx: x, cy: y, r: 10, fill: LILA })); add(schrift([tx, y - 38], t(v), "t-klein", an)); add(schrift([an === "middle" ? Math.min(610, tx) : tx, y - 80], w, "", an)); }
  add(el("path", { d: `M${a} ${y + 24}V${y + 38}H${b}V${y + 24}M${m} ${y + 38}V${y + 54}`, fill: "none", stroke: LILA, "stroke-width": 4 })); // Klammer über das ganze Stück, damit niemand die Mitte für den Wert hält
  add(schrift([Math.min(530, Math.max(190, m)), y + 86], "√50 liegt irgendwo hier", "t-z"));
}
/* Einschachteln: antippen, die Seite rechnet mal sich selbst. Fertig, wenn zwei Nachbarn gefunden sind. */
function schachtel(ziel, svg, { von, st, frage, hilfe, ok }) {
  const schritt = 10 ** -st, wert = i => rund(von + i * schritt, st), text = v => v.toFixed(st).replace(".", ","), getippt = new Set(); let lo = von, hi = wert(10);
  const mal = extra => strahl(svg, { von, schritt, lo, hi, st, ...extra }); mal();
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="felder"></div><button type="button" class="hilfe" data-symbol="lightbulb">Hilf mir</button><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe");
  const nachbarn = () => hi - lo < 1.5 * schritt, fehlt = () => nachbarn() && (getippt.has(lo) ? !getippt.has(hi) && hi : lo), zeig = (html, art = "hinweis") => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); };
  h.onclick = () => { const v = fehlt() || wert(Math.round(((lo + hi) / 2 - von) / schritt)); zeig(`<p>${hilfe} Tipp als Nächstes ${text(v)} an.</p>`); };
  for (let i = 0; i < 11; i++) { const b = document.createElement("button"), v = wert(i); b.type = "button"; b.textContent = text(v); box.querySelector(".felder").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; const q = rund(v * v, 2 * st), klein = q < 50; getippt.add(v);
      if (klein) lo = Math.max(lo, v); else hi = Math.min(hi, v); mal();
      b.className = klein ? "ja" : "nein"; b.innerHTML = `${text(v)}<small>${klein ? "reicht" : "reicht nicht"}</small>`;
      const zeile = `${text(v)} · ${text(v)} = ${zahl(q, 4)}. Das ist ${klein ? "weniger" : "mehr"} als 50, also ${klein ? "reicht der Rasen" : "reicht der Rasen nicht"}.`;
      if (!nachbarn()) return zeig(`<p>${zeile} Such weiter zwischen ${text(lo)} und ${text(hi)}.</p>`);
      if (fehlt()) return zeig(`<p>${zeile} ${fehlt() === lo ? "Jetzt fehlt noch der kleinere Nachbar, bei dem der Rasen reicht." : "Jetzt fehlt noch der größere Nachbar, bei dem der Rasen nicht mehr reicht."}</p>`);
      box.classList.add("geloest"); h.hidden = true; zeig(`<div><p><strong>Gefunden.</strong> ${ok}</p></div>`, "ok"); geloest(ziel, aus);
      bewegung(svg, 2700, t => { const u = weich(t, 700, 1700); mal({ von: von + (lo - von) * u, breite: 10 * schritt * .1 ** u, fein: u, lo, hi }); }, 50); }; }
}
const PAAR = "Bei einer Länge reichen 50 m² noch, bei der nächsten nicht mehr. Tipp diese beiden Längen an.", REICHT = "Kommt weniger als 50 heraus, reicht der Rasen. Kommt mehr heraus, reicht er nicht.";
schachtel($("a-zehntel"), $("f2"), { von: 7, st: 1, frage: PAAR, hilfe: REICHT, ok: "7,0 · 7,0 = 49 ist weniger als 50, 7,1 · 7,1 = 50,41 ist mehr als 50. √50 liegt also zwischen 7,0 und 7,1." });
schachtel($("a-hundertstel"), $("f3"), { von: 7, st: 2, frage: PAAR, hilfe: REICHT, ok: "7,07 · 7,07 = 49,9849 ist knapp weniger als 50, 7,08 · 7,08 = 50,1264 ist mehr als 50. √50 liegt also zwischen 7,07 und 7,08. So kannst du immer weitermachen. Es passt nie ganz genau." });

const FAST = { gestrichelt: 7.35, unten: "?", rest: "1 m²" }, STREIFEN = { gestrichelt: 7.35, rest: "" };
rasenSieben($("f4"), FAST);
aufgabe($("a-taste"), { frage: "Tipp √50 in deinen Taschenrechner. Wie lang ist eine Seite? Runde auf zwei Stellen nach dem Komma.", wert: 7.07, tol: .001,
  dann: () => bewegung($("f4"), 3300, t => { const u = weich(t, 500, 1900); rasenSieben($("f4"), { ...STREIFEN, u, unten: u === 1 ? "≈ 7,07 m" : " " }); }, 92),
  ok: "√50 = 7,071… ≈ 7,07. Die dritte Stelle ist eine 1, also abrunden. Im Bild wird der Rest zu zwei Streifen am Rand. In Wirklichkeit sind sie nur rund 7 cm breit. Jetzt ist der ganze Rasen verbraucht.",
  fehler: [{ wert: 7.1, tol: .004, text: "Das ist auf eine Stelle gerundet. Gefragt sind zwei Stellen nach dem Komma." }, { wert: 7.08, tol: .002, text: "Die dritte Stelle nach dem Komma ist eine 1. Dann wird abgerundet." }, { wert: 7, tol: .001, text: "7 · 7 ist nur 49. Es bleibt 1 m² übrig. Schau auf die Stellen nach dem Komma." }, { wert: 25, text: "25 ist die Hälfte von 50. Gesucht ist die Zahl, die mal sich selbst 50 ergibt." }, { wert: 12.5, text: "So hat der Professor gerechnet: 50 : 4. Das passt nur für den Weg außen herum." }, { wert: 2500, text: "Du hast 50 · 50 gerechnet. Such die Taste mit dem Wurzelzeichen √." }],
  sonst: "Mach die Probe: Deine Zahl mal sich selbst muss ungefähr 50 ergeben.", hilfen: ["Die Seite liegt zwischen 7 m und 7,1 m.", "Der Rechner zeigt 7,0710678…", "Die dritte Stelle nach dem Komma ist eine 1. Du rundest ab: 7,07."] });

quadrat($("h1"), { fl: "30 m²", s: "a", g: 200 });
$("heft-1").innerHTML = heftSchritte([["Die Fläche vom Quadrat ist Seite mal Seite. Schreib auf, was du weißt.", "a² = 30"], ["Die Fläche ist bekannt, die Seite gesucht. Zieh die Wurzel.", "a = √30"], ["Tipp √30 in den Taschenrechner und runde.", "a ≈ 5,48"], ["Probe: Nimm dein Ergebnis mal sich selbst. Es muss ungefähr 30 ergeben.", "5,48² ≈ 30,03"], ["Schreib die Antwort mit Einheit.", "Eine Seite ist rund 5,48 m lang."]]);

/* ---------- 5 Vorsicht ---------- */
/* Ein Quadratmeter in 4 Teilen. u: so weit ist das blaue Viertel nach rechts gerückt */
function viertel(svg, s, u = 0) {
  const add = leeren(svg, 390), g = 260, x = 110, y = 66, k = g / 2, X = x + (430 - x) * u, Y = y + k;
  add(rechteck(x, y, g, g, { fill: "none", stroke: "var(--leise)", "stroke-width": 4 })); gitter(add, x, y, g, g, 2, 2, "var(--leise)", 4);
  mass(add, [x, y - 18], [x + g, y - 18], "", { farbe: "var(--text)" }); add(schrift([x + g / 2, 22], "1 m")); mass(add, [x - 18, y], [x - 18, y + g], "", { farbe: "var(--text)" }); add(schrift([x - 34, y + g / 2], "1 m", "", "end"));
  add(rechteck(X, Y, k, k, { fill: FLAECHE, "fill-opacity": .22, stroke: FLAECHE, "stroke-width": 5 })); add(schrift([X + k / 2, Y + k / 2], "0,25 m²", "t-gross"));
  const m = mass(add, [X, Y + k + 18], [X + k, Y + k + 18], s); return { add, m, mitte: [X + k / 2, Y + k / 2], feld: [X, Y, k] };
}
viertel($("k1"), "√0,25 = ?");
aufgabe($("a-komma"), { frage: "√0,25 ist die Länge der blauen Seite in Metern. Wie viel ist √0,25?", einheit: "", wert: .5, tol: .004, dann: () => bewegung($("k1"), 3000, t => { const v = viertel($("k1"), t > 1500 ? "0,5 m" : " ", weich(t, 300, 1100)); if (t > 1500) { blinkt(v.add(linie([v.feld[0], v.feld[1] + v.feld[2]], [v.feld[0] + v.feld[2], v.feld[1] + v.feld[2]], { stroke: SEITE, "stroke-width": 6 })), t, 1600); v.add(schrift([v.mitte[0], v.feld[1] - 60], "√0,25 = 0,5", "t-klein")); } }, 78),
  ok: "0,5 · 0,5 = 0,25, also √0,25 = 0,5. Die Zahl 0,5 ist größer als 0,25! Das Quadrat ist halb so lang und halb so breit wie ein Quadratmeter. Darum hat es nur ein Viertel der Fläche. So ist es bei allen Zahlen zwischen 0 und 1: Die Wurzel ist größer als die Zahl.",
  fehler: [{ wert: .125, tol: .006, text: "Du hast halbiert. 0,25 m² ist aber eine Fläche. Schau ins Bild: Welcher Teil von 1 m ist die blaue Seite?" }, { wert: .0625, tol: .004, text: "Durch 4 teilen passt nur für den Weg außen herum. Schau ins Bild: Welcher Teil von 1 m ist die blaue Seite?" }, { wert: .25, text: "0,25 m² ist die Fläche. Wie lang ist die Seite? Vergleiche sie im Bild mit 1 m." }, { wert: .05, text: "0,05 · 0,05 = 0,0025. Das ist zu wenig. Vergleiche die Seite im Bild mit 1 m." }, { wert: 5, text: "5 m wären länger als der ganze Quadratmeter. Achte auf das Komma." }, { wert: 50, text: "50 cm stimmt. √0,25 ist aber die Länge in Metern." }],
  sonst: "Vergleiche die blaue Seite im Bild mit 1 m.", hilfen: ["Der ganze Quadratmeter ist 1 m breit. Nebeneinander passen 2 kleine Quadrate.", "Eine Seite ist also die Hälfte von 1 m.", "Das sind 0,5 m. Probe: 0,5 · 0,5 = 0,25."] });

/* Erst nur die Frage, dann (beide = 0 bis 1) die Wege von 5 und −5 zur 25, dann (u) der Weg der Wurzel zurück zur 5 */
function hinauf(svg, beide = 0, u = 0) {
  const add = leeren(svg, 330), y = 250, X = v => 360 + v * 52;
  add(linie([40, y], [680, y], { stroke: "var(--text)", "stroke-width": 4 })); for (let v = -6; v <= 6; v++) add(linie([X(v), y - 9], [X(v), y + 9], { stroke: "var(--text)", "stroke-width": 2.5 }));
  add(schrift([X(0), y + 40], "0")); add(gross(schrift([360, 48], "25", "t-gross")));
  if (!beide) { add(schrift([360, 120], "? · ? = 25", "t-z")); for (const v of [-6, 6]) add(schrift([X(v), y + 40], zahl(v))); return; }
  for (const [v, t] of [[-5, "(−5) · (−5)"], [5, "5 · 5"]]) { add(linie([X(v), y - 16], misch([X(v), y - 16], [360 + Math.sign(v) * 62, 62], beide), { stroke: "var(--leise)", "stroke-width": 4 })); add(el("circle", { cx: X(v), cy: y, r: 10, fill: SEITE })); add(schrift([X(v), y + 40], zahl(v), "t-klein")); add(schrift([v < 0 ? 112 : 590, 116], t)); }
  if (!u) return; const a = [378, 84], z = [X(5) - 26, y - 14], e = misch(a, z, u), n = Math.hypot(z[0] - a[0], z[1] - a[1]), d = [(z[0] - a[0]) / n, (z[1] - a[1]) / n];
  add(linie(a, e, { stroke: LILA, "stroke-width": 7 })); if (u > .1) add(el("polygon", { points: punkte([[e[0] + d[0] * 14, e[1] + d[1] * 14], [e[0] - d[0] * 12 - d[1] * 13, e[1] - d[1] * 12 + d[0] * 13], [e[0] - d[0] * 12 + d[1] * 13, e[1] - d[1] * 12 - d[0] * 13]]), fill: LILA })); if (u === 1) add(schrift([400, 196], "√25 = 5", "t-z"));
}
hinauf($("m1"));
/* Zwei Fragen nacheinander: Die erste schließt die Seite noch nicht ab, darum nicht auswahl() aus kurs.js */
(() => {
  const ziel = $("a-minus"); ziel.innerHTML = '<div class="aufgabe"><p>Schritt 1 von 2: Welche Zahlen ergeben mal sich selbst 25?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>';
  const box = ziel.firstChild, aus = box.querySelector(".antwort"); let zu = false;
  [["Nur 5", "5 · 5 = 25 stimmt. Prüf aber auch die Minuszahlen: Was ist (−5) · (−5)?"], ["Nur −5", "(−5) · (−5) = 25 stimmt. Und was ist 5 · 5?"], ["5 und −5", null]].forEach(([t, r]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (zu) return; if (r) { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${r}</p>`; return inSicht(aus); }
      zu = true; bewegung($("m1"), 1500, t => hinauf($("m1"), Math.max(.01, weich(t, 200, 1100))));
      auswahl(ziel, { frage: '<span style="font-weight:400"><strong>Richtig.</strong> 5 · 5 = 25 und (−5) · (−5) = 25. Damit √ immer nur eine Zahl meint, hat man festgelegt: √ ist die Zahl ab 0.</span><br>Schritt 2 von 2: Wie viel ist √25?', dann: () => bewegung($("m1"), 2200, t => hinauf($("m1"), 1, weich(t, 400, 1400))), antworten: [
        ["5", true, "√25 ist nur die 5. Fragt dagegen jemand nach allen Zahlen mit x² = 25, dann sind es zwei: 5 und −5."], ["−5", false, "−5 liegt unter 0. √ meint immer die Zahl ab 0."], ["5 und −5", false, "Beide ergeben mal sich selbst 25. Das Zeichen √ meint aber nur eine davon: die Zahl ab 0."]] }); inSicht(ziel); }; });
})();

/* Zwei Beete und das neue. u: Funktion, wie weit Kästchen i geflogen ist; null = ohne Kästchen */
function beete(svg, { a, b, texte, s = "?", u = null }) {
  const c = Math.hypot(a, b), m = 560 / (a + b + c), y = 24 + c * m, add = leeren(svg, y + 74), xa = 24, xb = xa + a * m + 52, xc = xb + b * m + 52;
  add(rechteck(xc, y - c * m, c * m, c * m, { fill: "none", stroke: FLAECHE, "stroke-width": 4, "stroke-dasharray": u ? "none" : "12 9" }));
  [[a, xa], [b, xb]].forEach(([n, x]) => add(rechteck(x, y - n * m, n * m, n * m, { fill: FLAECHE, "fill-opacity": u ? .05 : .2, stroke: FLAECHE, "stroke-width": 4 })));
  add(gross(schrift([xb - 26, y - a * m / 2], "+"), 36)); add(gross(schrift([xc - 26, y - a * m / 2], "="), 36));
  if (u) { let i = 0; const zwei = [[], []]; for (let r = 0; r < c; r++) for (let k = 0; k < c; k++) zwei[r < a && k < a ? 0 : 1].push([k, r]);
    [[a, xa], [b, xb]].forEach(([n, x], j) => { for (let q = 0; q < n * n; q++) { const [k, r] = zwei[j][q], p = misch([x + q % n * m, y - (Math.floor(q / n) + 1) * m], [xc + k * m, y - (r + 1) * m], u(i++)); add(rechteck(p[0], p[1], m, m, { fill: j ? FLAECHE : SEITE, "fill-opacity": .4, stroke: j ? FLAECHE : SEITE, "stroke-width": 2 })); } }); }
  [[a, xa, texte[0]], [b, xb, texte[1]]].forEach(([n, x, t]) => add(schrift([x + n * m / 2, u ? y + 34 : y - n * m / 2], t, "t-gross")));
  if (texte[2]) add(schrift([xc + c * m / 2, y - c * m / 2], texte[2], "t-gross")); mass(add, [xc, y + 18], [xc + c * m, y + 18], s);
}
const BEET = { a: 3, b: 4, texte: ["9 m²", "16 m²", ""] };
beete($("s1"), BEET);
aufgabe($("a-summe"), { frage: "Wie lang ist eine Seite vom neuen Beet?", wert: 5, dann: () => bewegung($("s1"), 3900, t => beete($("s1"), { ...BEET, s: t > 3500 ? "5 m" : "?", texte: ["9 m²", "16 m²", t > 3500 ? "25 m²" : ""], u: i => weich(t, 300 + i * 100, 700) })),
  ok: "Zuerst die Flächen: 9 + 16 = 25. Dann die Wurzel: √(9 + 16) = √25 = 5. Einzeln wären es √9 + √16 = 3 + 4 = 7. Das ist zu viel, denn 7 · 7 = 49. Erst zusammenzählen, dann die Wurzel: So rechnest du auch beim Satz des Pythagoras.",
  fehler: [{ wert: 7, text: "Du hast 3 + 4 gerechnet, also die Seiten zusammengezählt. Probe: 7 · 7 = 49 m². Die beiden Beete haben zusammen aber nur 25 m²." }, { wert: 25, text: "25 m² ist die Fläche vom neuen Beet. Wie lang ist eine Seite davon?" }, { wert: 12.5, text: "Du hast 25 halbiert. Gesucht ist die Zahl, die mal sich selbst 25 ergibt." }, { wert: 6.25, tol: .06, text: "Du hast 25 : 4 gerechnet. Das passt nur für den Weg außen herum." }],
  sonst: "Wie groß ist die Fläche vom neuen Beet?", hilfen: ["Das neue Beet hat so viel Fläche wie beide alten zusammen.", "9 + 16 = 25. Das neue Beet ist 25 m² groß.", "5 · 5 = 25. Eine Seite ist 5 m lang."] });

/* ---------- 6 Im Alltag ---------- */
/* n: so viele Reihen sind als Platten zu sehen */
function terrasse(svg, s, reihen = 0) {
  const q = quadrat(svg, { g: 288, s, fl: reihen ? "" : "144 Platten" }), k = q.g / 12; q.feld.setAttribute("stroke", "var(--text)"); if (q.text) gross(q.text, 34);
  if (!reihen) { for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2]]) q.add(rechteck(q.x + i * k + 1, q.y + q.g - (j + 1) * k + 1, k - 2, k - 2, { fill: FLAECHE, "fill-opacity": .5 })); q.add(schrift([q.x + 3.9 * k, q.y + q.g - 14], "…")); }
  for (let i = 0; i < reihen * 12; i++) q.add(rechteck(q.x + i % 12 * k + 1, q.y + q.g - (Math.floor(i / 12) + 1) * k + 1, k - 2, k - 2, { fill: i < 12 ? SEITE : FLAECHE, "fill-opacity": .5 }));
}
terrasse($("t1"), "? Platten");
aufgabe($("a-platten"), { frage: "Wie viele Platten liegen in einer Reihe?", einheit: "Platten", wert: 12, dann: () => bewegung($("t1"), 2900, t => terrasse($("t1"), "12 Platten", Math.min(12, 1 + Math.floor(t / 230)))),
  ok: "√144 = 12. In jeder Reihe liegen 12 Platten, und es sind 12 Reihen: 12 · 12 = 144.",
  fehler: [{ wert: 36, text: "Du hast 144 : 4 gerechnet. Die Platten liegen aber nicht nur am Rand, sondern auf der ganzen Fläche." }, { wert: 72, text: "Du hast halbiert. Dann gäbe es nur 2 Reihen mit je 72 Platten. Das wäre kein Quadrat." }, { wert: 144, text: "144 sind alle Platten zusammen. Wie viele liegen in einer Reihe?" }],
  sonst: "Mach die Probe: Deine Zahl mal sich selbst muss 144 ergeben.", hilfen: ["In einem Quadrat gibt es so viele Reihen, wie Platten in einer Reihe liegen.", "Welche Zahl mal sich selbst ergibt 144?", "12 · 12 = 144."] });

/* Zimmer mit Fußleiste. u: so weit ist die Länge einmal herumgelaufen (0 bis 4 Seiten) */
function zimmer(svg, leiste, { s = "", u = 0 } = {}) {
  const q = quadrat(svg, { fl: "20 m²", s: s || " ", x: 110, g: 260, zaun: leiste }), E = [[0, 1], [1, 1], [1, 0], [0, 0]].map(([a, b]) => [q.x + a * q.g, q.y + b * q.g]);
  if (!s) q.mass.parentNode && [...svg.children].slice(-6).forEach(e => { if (e === q.mass || (e.tagName === "line" && +e.getAttribute("y1") > q.y + q.g + 5)) e.remove(); });
  for (let i = 0; i < u; i++) q.add(linie(E[i], misch(E[i], E[(i + 1) % 4], Math.min(1, u - i)), { stroke: SEITE, "stroke-width": 11 }));
}
zimmer($("t2"), "Leiste: ?"); zimmer($("t3"), "Leiste: ?");
auswahl($("a-leiste1"), { frage: "Mit welcher Rechnung bekommst du die Länge der ganzen Fußleiste?", dann: () => bewegung($("t2"), 3400, t => zimmer($("t2"), "4 · √20", { s: "√20", u: Math.min(4, Math.max(0, t - 400) / 700) })), antworten: [
  ["20 : 4", false, "20 m² ist die Fläche vom Boden. Sie verteilt sich nicht auf die 4 Seiten. Wie bekommst du aus der Fläche zuerst eine Seite?"],
  ["√20", false, "Das ist nur eine Seite vom Zimmer. Die Fußleiste geht aber an allen Wänden entlang."],
  ["4 · √20", true, "Mit √20 bekommst du aus der Fläche eine Seite. Die Fußleiste läuft an 4 gleich langen Seiten entlang. Darum mal 4."],
  ["4 · 20", false, "20 ist die Fläche in m², keine Länge. Wie bekommst du aus der Fläche zuerst eine Seite?"]] });
aufgabe($("a-leiste2"), { frage: "Wie lang ist die ganze Fußleiste? Runde erst am Ende auf ganze Meter.", wert: 18, tol: .13, dann: () => bewegung($("t3"), 3400, t => zimmer($("t3"), "≈ 18 m", { s: "≈ 4,47 m", u: Math.min(4, Math.max(0, t - 400) / 700) })),
  ok: "Eine Seite: √20 ≈ 4,47. Alle vier Seiten: 4 · √20 = 17,88… ≈ 18.",
  fehler: [{ wert: 4.47, tol: .04, text: "Das ist eine Seite. Die Fußleiste geht an allen 4 Wänden entlang." }, { wert: 5, text: "Du hast 20 : 4 gerechnet. 20 m² ist aber die Fläche vom Boden, nicht der Weg außen herum." }, { wert: 16, text: "Du hast die Seite schon auf 4 m gerundet. Dadurch fehlen am Ende fast 2 m. Runde erst ganz am Schluss." }, { wert: 17.6, text: "Du hast zu früh gerundet. Rechne mit dem ganzen Ergebnis vom Taschenrechner weiter." }, { wert: 80, text: "Du hast 4 · 20 gerechnet. 20 m² ist aber die Fläche, nicht eine Seite." }, { wert: 20, text: "Du hast 5 · 4 gerechnet, oder die Fläche genommen. Probe: 5 · 5 = 25, das Zimmer hat aber nur 20 m²." }, { wert: 17, text: "Fast. Runde das genaue Ergebnis: 17,88… liegt näher an der nächsten ganzen Zahl." }],
  sonst: "Rechne zuerst eine Seite aus. Dann alle vier zusammen.", hilfen: ["Zuerst eine Seite. Das Zimmer ist 20 m² groß, also √20.", "√20 ≈ 4,47. Eine Seite ist rund 4,47 m lang.", "4 · √20 = 17,88… Gerundet sind das 18 m."] });

/* ---------- 7 Üben ---------- */
const PLAN = ["seite", "rund", "flaeche"], ARTEN = ["seite", "rund", "rund", "flaeche", "klein", "umfang", "summe"];
let richtig = 0, nr = 0, fig = {};
/* fehler-Liste aufräumen: nichts, was richtig wäre, und nichts doppelt */
const sauber = (alle, l) => alle.filter((f, i) => Math.abs(f.wert - l) > .02 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < .012)).map(f => ({ ...f, tol: .005 }));
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const HALB = "Du hast halbiert. Gesucht ist die Zahl, die mal sich selbst die Fläche ergibt.", VIER = "Du hast durch 4 geteilt. Das passt, wenn du den Weg außen herum kennst. Hier kennst du die Fläche innen.";
function neueAufgabe(art) {
  const svg = $("s7"), z = n => zahl(n, 4), Q = n => `Ein Quadrat ist ${n} m² groß.`, probe = "Mach die Probe: Deine Zahl mal sich selbst muss die Fläche ergeben.";
  if (art === "seite") { const l = zwischen(4, 15), A = l * l; return { l, einheit: "m", geg: Q(A), frage: "Wie lang ist eine Seite?", mal: x => quadrat(svg, { fl: A + " m²", s: x }), ok: `√${A} = ${l}, denn ${l} · ${l} = ${A}.`,
    hilfen: [`Welche Zahl mal sich selbst ergibt ${A}?`, `${l - 1} · ${l - 1} = ${(l - 1) ** 2} ist zu wenig, ${l + 1} · ${l + 1} = ${(l + 1) ** 2} ist zu viel.`, `${l} · ${l} = ${A}.`], fehler: [{ wert: A / 4, text: VIER }, { wert: A / 2, text: HALB }, { wert: A, text: "Das ist die Fläche. Gesucht ist die Länge einer Seite." }], sonst: probe }; }
  if (art === "flaeche") { const s = zwischen(3, 15), l = s * s; return { l, einheit: "m²", geg: `Jede Seite von einem Quadrat ist ${s} m lang.`, frage: "Wie groß ist die Fläche?", mal: x => quadrat(svg, { fl: x, s: s + " m" }), ok: `${s}² = ${s} · ${s} = ${l}.`,
    hilfen: ["Diesmal kennst du die Seite und suchst die Fläche. Also keine Wurzel.", `Fläche: Seite mal Seite, ${s} · ${s}.`, `${s} · ${s} = ${l}.`], fehler: [{ wert: s * 2, text: `Du hast ${s} · 2 gerechnet. ${s}² heißt aber ${s} · ${s}.` }, { wert: s * 4, text: `Du hast ${s} · 4 gerechnet. Das ist der Weg außen herum. Gefragt ist die Fläche innen.` }, { wert: rund(Math.sqrt(s)), text: "Du hast die Wurzel gezogen. Die Seite kennst du aber schon. Gesucht ist die Fläche." }], sonst: "Die Fläche ist Seite mal Seite." }; }
  if (art === "klein") { const s = zwischen(2, 9) / 10, A = rund(s * s); return { l: s, einheit: "m", geg: Q(z(A)), frage: "Wie lang ist eine Seite?", mal: x => quadrat(svg, { fl: z(A) + " m²", s: x }), ok: `√${z(A)} = ${z(s)}, denn ${z(s)} · ${z(s)} = ${z(A)}. Die Wurzel ist hier größer als die Zahl.`,
    hilfen: [`Rechne erst ohne Komma: Welche Zahl mal sich selbst ergibt ${Math.round(A * 100)}?`, `Das ist ${Math.round(s * 10)}. Bei ${z(A)} ist es also ${z(s)}.`, `Probe: ${z(s)} · ${z(s)} = ${z(A)}.`], fehler: [{ wert: s / 10, text: `Das Komma sitzt falsch. Probe: ${z(s / 10)} · ${z(s / 10)} = ${z(s * s / 100)}.` }, { wert: s * 10, text: `Achte auf das Komma. ${z(s * 10)} · ${z(s * 10)} = ${z(s * s * 100)}.` }, { wert: A / 2, text: HALB }, { wert: A / 4, text: VIER }, { wert: A, text: "Das ist die Fläche. Gesucht ist die Länge einer Seite." }], sonst: probe }; }
  if (art === "umfang") { const s = zwischen(3, 12), A = s * s, l = 4 * s; return { l, einheit: "m", geg: `Ein quadratisches Beet ist ${A} m² groß. Ein Zaun geht einmal ganz herum.`, frage: "Wie lang ist der Zaun?", mal: x => quadrat(svg, { fl: A + " m²", x: 90, zaun: x === "?" ? "Zaun: ?" : "Zaun: " + x }), ok: `Eine Seite: √${A} = ${s}. Alle vier Seiten: ${s} · 4 = ${l}.`,
    hilfen: [`Zuerst eine Seite: Welche Zahl mal sich selbst ergibt ${A}?`, `√${A} = ${s}. Eine Seite ist ${s} m lang.`, `Der Zaun geht um 4 Seiten: ${s} · 4 = ${l}.`], fehler: [{ wert: s, text: "Das ist eine Seite. Der Zaun geht aber um alle 4 Seiten." }, { wert: A / 4, text: "Du hast die Fläche durch 4 geteilt. Rechne zuerst mit der Wurzel eine Seite aus." }, { wert: A, text: `${A} m² ist die Fläche innen. Der Zaun geht außen herum.` }, { wert: 4 * A, text: "Du hast die Fläche mal 4 genommen. Rechne zuerst mit der Wurzel eine Seite aus." }, { wert: 2 * s, text: "Das sind nur 2 Seiten. Der Zaun geht um alle 4." }], sonst: "Rechne zuerst eine Seite aus. Wie viele Seiten hat der Zaun?" }; }
  if (art === "summe") { const [a, b, l] = wuerfel([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]), A = a * a, B = b * b, C = l * l; return { l, einheit: "m", geg: `Alle drei Beete sind Quadrate. Das neue Beet ist so groß wie die beiden mit ${A} m² und ${B} m² zusammen.`, frage: "Wie lang ist eine Seite vom neuen Beet?", mal: x => beete(svg, { a, b, s: x, texte: [A + " m²", B + " m²", ""] }), ok: `${A} + ${B} = ${C}. Und √${C} = ${l}.`,
    hilfen: ["Zähl zuerst die beiden Flächen zusammen.", `${A} + ${B} = ${C}. Das neue Beet ist ${C} m² groß.`, `√${C} = ${l}, denn ${l} · ${l} = ${C}.`], fehler: [{ wert: a + b, text: `Du hast ${a} + ${b} gerechnet, also die Seiten zusammengezählt. Zähl zuerst die Flächen zusammen, dann zieh die Wurzel.` }, { wert: C, text: "Das ist die Fläche vom neuen Beet. Wie lang ist eine Seite?" }, { wert: C / 2, text: HALB }, { wert: C / 4, text: VIER }], sonst: "Wie groß ist die Fläche vom neuen Beet?" }; }
  let A; do A = zwischen(6, 200); while (Number.isInteger(Math.sqrt(A))); const g = Math.sqrt(A), l = rund(g), w = Math.floor(g), genau = String(Math.floor(g * 1e5) / 1e5).replace(".", ",") + "…";
  return { l, rund: true, einheit: "m", geg: Q(A), frage: "Wie lang ist eine Seite? Runde auf zwei Stellen nach dem Komma.", mal: x => quadrat(svg, { fl: A + " m²", s: x }), ok: `√${A} = ${genau} ≈ ${z(l)}.`,
    hilfen: [`${w} · ${w} = ${w * w} und ${w + 1} · ${w + 1} = ${(w + 1) ** 2}. Die Seite ist also zwischen ${w} m und ${w + 1} m lang.`, `Tipp √${A} in den Taschenrechner: ${genau}`, `Auf zwei Stellen gerundet: ${z(l)}.`],
    fehler: [{ wert: A / 4, text: VIER }, { wert: A / 2, text: HALB }, { wert: w, text: `${w} · ${w} ist nur ${w * w}. Da fehlen noch die Stellen nach dem Komma.` }, { wert: w + 1, text: `${w + 1} · ${w + 1} ist schon ${(w + 1) ** 2}. Das ist zu viel.` }], sonst: n => Math.abs(n - g) < .06 ? "Fast. Schau noch einmal auf das Runden: zwei Stellen nach dem Komma." : probe,
    vor: { l: w, frage: `Schritt 1 von 2: Eine Seite liegt zwischen zwei ganzen Metern. Welche ganze Zahl ist gerade noch zu klein?`, ok: `${w} · ${w} = ${w * w} ist zu wenig, ${w + 1} · ${w + 1} = ${(w + 1) ** 2} ist zu viel.`,
      hilfen: ["Such die größte Quadratzahl, die noch kleiner als " + A + " ist.", `${w} · ${w} = ${w * w} ist kleiner als ${A}. ${w + 1} · ${w + 1} = ${(w + 1) ** 2} ist größer.`, `Also ist ${w} gerade noch zu klein.`], fehler: [{ wert: w + 1, text: `${w + 1} · ${w + 1} = ${(w + 1) ** 2} ist schon zu viel. Gefragt ist die Zahl davor.` }, { wert: w * w, text: `${w * w} ist die Quadratzahl. Welche Zahl mal sich selbst ergibt ${w * w}?` }, { wert: A / 4, text: VIER }, { wert: A / 2, text: HALB }], sonst: `Nimm deine Zahl mal sich selbst. Es muss knapp weniger als ${A} herauskommen.` } };
}
function ueben() {
  const art = PLAN[nr] || wuerfel(ARTEN), gefuehrt = art === "rund" && nr < 3, vorher = $("s7").getAttribute("aria-label"); let a; nr++;
  do a = neueAufgabe(art); while (a.geg + " " + a.frage === vorher);
  a.mal("?"); $("s7").setAttribute("aria-label", a.geg + " " + a.frage); $("ueb-gegeben").textContent = a.geg; $("ueb-neu").classList.remove("haupt");
  const zaehlen = verraten => {
    a.mal((a.rund ? "≈ " : "") + zahl(a.l) + " " + a.einheit);
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  };
  const lang = (schritt = "") => { const hilfen = schritt ? a.hilfen.slice(1) : a.hilfen; fig = { l: a.l };
    aufgabe($("a-ueben"), { frage: schritt + a.frage, einheit: a.einheit, offen: true, wert: a.l, tol: .001, ok: a.ok, hilfen, fehler: sauber(a.fehler, a.l), sonst: a.sonst, dann: (v, stufe) => zaehlen(stufe >= hilfen.length) }); };
  if (!gefuehrt) return lang();
  const v = a.vor; fig = { l: v.l };
  aufgabe($("a-ueben"), { ...v, einheit: "m", offen: true, wert: v.l, auch: a.l, tol: .001, fehler: sauber(v.fehler, v.l), dann: () => {
    if (Math.abs(lies($("a-ueben").querySelector("input").value) - v.l) > .01) { $("a-ueben").querySelector(".antwort").innerHTML = `<p><strong>Richtig.</strong> Das ist schon das Endergebnis: ${a.ok}</p>`; return zaehlen(false); }
    $("ueb-gegeben").innerHTML = `<strong>Richtig.</strong> ${v.ok} ${a.geg}`; lang("Schritt 2 von 2: "); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.l; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn ---------- */
const E1 = { a: 6, b: 8, texte: ["36 m²", "64 m²", ""] };
for (const i of ["e1", "e2"]) beete($(i), E1);
erwisch([["Das erste Beet ist 36 m² groß. √36 = 6, also ist es 6 m lang.", "Diese Zeile stimmt. 6 · 6 = 36."], ["Das zweite Beet ist 64 m² groß. √64 = 8, also ist es 8 m lang.", "Diese Zeile stimmt. 8 · 8 = 64."], ["Das neue Beet ist 6 + 8 = 14 m lang.", null], ["Der Zaun um das neue Beet ist 14 · 4 = 56 m lang.", "56 m ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Das neue Beet ist 36 + 64 = 100 m² groß. Die Wurzel daraus ist die Länge.", 4: "" }, tipp: "Mach bei jeder Länge die Probe: mal sich selbst.", ok: "Ein Beet mit 14 m langen Seiten hat 14 · 14 = 196 m². Die beiden Beete haben zusammen aber nur 36 + 64 = 100 m²." });
aufgabe($("a-erwisch"), { frage: "Wie lang ist eine Seite vom neuen Beet?", wert: 10, dann: () => bewegung($("e2"), 4200, t => beete($("e2"), { ...E1, s: t > 3900 ? "10 m" : "?", texte: ["36 m²", "64 m²", t > 3900 ? "100 m²" : ""], u: i => weich(t, 300 + i * 28, 700) })),
  ok: "Zuerst die Flächen: 36 + 64 = 100. Dann die Wurzel: √100 = 10.",
  fehler: [{ wert: 14, text: "Das ist sein Ergebnis. Er hat die Seiten zusammengezählt. Zähl zuerst die Flächen zusammen." }, { wert: 100, text: "100 m² ist die Fläche vom neuen Beet. Wie lang ist eine Seite?" }, { wert: 50, text: "Du hast 100 halbiert. Gesucht ist die Zahl, die mal sich selbst 100 ergibt." }, { wert: 25, text: "Du hast 100 : 4 gerechnet. Das passt nur für den Weg außen herum." }],
  sonst: "Wie groß ist die Fläche vom neuen Beet?", hilfen: ["Zähl zuerst die beiden Flächen zusammen.", "36 + 64 = 100. Das neue Beet ist 100 m² groß.", "10 · 10 = 100. Eine Seite ist 10 m lang."] });
szeneFertig();
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-rest", { satz: "„1 m² bleibt übrig. Darauf stelle ich mich, bis der Matsch trocken ist.“" });
nachHilfe("a-komma", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„14 m Beet, aber nur Erde für 10 m. Den Rest habe ich angemalt.“" });
starten();

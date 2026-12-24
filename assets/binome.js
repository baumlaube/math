"use strict";
/* Lektion Binomische Formeln: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend, wie bei Pythagoras: a² orange, b² lila, dazu die beiden Streifen a · b blau. */
const FA = "var(--klein)", FB = "var(--z)", FS = "var(--gross)", TON = { A: "t-klein", E: "t-z", R: "t-gross", T: "t-gross" }, FARBE = { A: FA, E: FB, R: FS, T: FS };
const leeren = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const rechteck = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };
/* Schrift in den Gartenbildern: gleiche Farben im hellen und im dunklen Modus */
const imBild = (p, t, anker = "middle") => { const e = schrift(p, t, "", anker); e.style.fill = "#24221f"; e.style.stroke = "#fff"; return e; };
/* Wiederholknopf rechts oben: Links stehen die Maße */
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 92);
const mitte = ([x, y, b, h]) => [x + b / 2, y + h / 2];

/* Maßlinie, waagrecht (Text darunter) oder senkrecht (Text links davon) */
function mass(add, p, q, t, garten = false) {
  if (!t) return null;
  const w = p[1] === q[1], s = { stroke: garten ? "#24221f" : "var(--leise)", "stroke-width": 3 }, m = garten ? imBild : (o, x, a) => schrift(o, x, "", a);
  add(linie(p, q, s)); for (const r of [p, q]) add(w ? linie([r[0], r[1] - 8], [r[0], r[1] + 8], s) : linie([r[0] - 8, r[1]], [r[0] + 8, r[1]], s));
  return add(w ? m([(p[0] + q[0]) / 2, p[1] + 30], t, "middle") : m([p[0] - 14, (p[1] + q[1]) / 2], t, "end"));
}
/* Dasselbe mit dem Text auf der anderen Seite: über oder rechts von der Linie */
function massAussen(add, p, q, t) {
  const e = mass(add, p, q, t); if (!e) return; const w = p[1] === q[1];
  e.setAttribute(w ? "y" : "x", w ? p[1] - 24 : p[0] + 14); if (!w) e.setAttribute("text-anchor", "start"); return e;
}
/* Ein gefärbtes Feld k = [x, y, Breite, Höhe]. Gibt das Rechteck zurück */
const feld = (add, k, art, op = .22, attr = {}) => add(rechteck(...k, { fill: FARBE[art], "fill-opacity": op, stroke: FARBE[art], "stroke-width": 3, ...attr }));
/* Ein Feld unterwegs: von und nach sind [Mitte x, Mitte y, Größe, Drehung in Grad] */
function unterwegs(add, b, h, von, nach, u, art, op = .22) {
  const [x, y, s, w] = misch(von, nach, u);
  return add(rechteck(-b / 2, -h / 2, b, h, { fill: FARBE[art], "fill-opacity": op, stroke: FARBE[art], "stroke-width": 3 / s, transform: `translate(${x} ${y}) rotate(${w}) scale(${s})` }));
}

/* Rechteck in vier Feldern: A unten links, R rechts, T oben, E Ecke. w = Breiten, h = Höhen (von unten), px = Pixel je Einheit.
   unten/links = Beschriftung der Stücke, txt = Text je Feld, op = Deckkraft je Feld */
function teile(svg, { w, h = w, px, x = 190, y = 16, unten = [], links = unten, txt = {}, op = {}, hoehe = null, linien = true, ganz = "" }) {
  const [a, b] = w.map(v => v * px), [c, d] = h.map(v => v * px), add = leeren(svg, hoehe ?? y + c + d + 66);
  const k = { A: [x, y + d, a, c], R: [x + a, y + d, b, c], T: [x, y, a, d], E: [x + a, y, b, d] }, r = {}, s = {};
  for (const i in k) r[i] = feld(add, k[i], i, op[i] ?? .22, linien ? {} : { stroke: "none" });
  mass(add, [x, y + c + d + 16], [x + a, y + c + d + 16], unten[0]); mass(add, [x + a, y + c + d + 16], [x + a + b, y + c + d + 16], unten[1]);
  mass(add, [x - 16, y + d], [x - 16, y + c + d], links[0]); mass(add, [x - 16, y], [x - 16, y + d], links[1]);
  for (const i in txt) if (txt[i]) s[i] = add(gross(schrift(mitte(k[i]), txt[i], txt[i] === "?" ? "" : TON[i]), txt[i] === "?" ? 44 : Math.min(36, k[i][2] < 90 && txt[i].length > 3 ? 28 : 36)));
  if (ganz) add(gross(schrift([x + (a + b) / 2, y + (c + d) / 2], ganz), 60));
  return { add, k, r, s, x, y, b: a + b, h: c + d };
}
/* Texte fliegen einer nach dem anderen aus der Mitte vom Bild (oder aus von) in ihre Felder, das Feld blinkt */
const hinein = (f, t, folge, ab = 300, von = null, ms = 900) => folge.forEach((i, n) => nameFliegt(f.s[i], t, ab + n * ms, von || [f.x + f.b / 2, f.y + f.h / 2], [f.r[i]]));

/* ---------- Film: das Beet schräg von vorn. X nach rechts, Y nach hinten, in Metern ---------- */
const ORT = (X, Y, hoch = 0) => [64 + X * 58 + Y * 24, 446 - Y * 36 - hoch];
const HUHN = `<path d="M-6-3v-12M6-3v-12" stroke="#d98a12" stroke-width="4"/><path d="M22-34q16-12 14-20q-16 2-22 12z" fill="#e9e2d2" stroke="#8b8272" stroke-width="2"/><ellipse cx="4" cy="-26" rx="22" ry="15" fill="#fff" stroke="#8b8272" stroke-width="2"/><circle cx="-17" cy="-42" r="10" fill="#fff" stroke="#8b8272" stroke-width="2"/><path d="M-24-52q3-8 7-1q4-7 7 2z" fill="#d6402b"/><path d="M-27-43l-10 4l10 3z" fill="#e8930c"/><circle cx="-20" cy="-44" r="2" fill="#222"/>`;
function huhn(add, p, gr = 1, blick = 1) { const g = add(el("g", { transform: `translate(${p[0]} ${p[1]}) scale(${gr * blick} ${gr})`, "stroke-linecap": "round", "stroke-linejoin": "round" })); g.innerHTML = HUHN; return g; }
function salat(add, p, r) { for (const [x, y, s, f] of [[-.45, .1, .6, "#3f8a48"], [.45, .1, .6, "#3f8a48"], [0, -.15, .75, "#62ad4a"], [0, -.2, .4, "#a4dd77"]]) add(el("ellipse", { cx: p[0] + x * r, cy: p[1] + y * r, rx: r * s, ry: r * s * .75, fill: f })); }
const NETZ = { stroke: "#1f4f86", "stroke-width": 1.6 };
function netzSchraeg(add, X, Y, n, hoch) {
  const P = (x, y) => ORT(X + x, Y + y, 12 + hoch); add(el("polygon", { points: punkte([P(0, 0), P(n, 0), P(n, n), P(0, n)]), fill: "#dbe9f7", "fill-opacity": .45, stroke: "#1f4f86", "stroke-width": 4 }));
  for (let i = .5; i < n; i += .5) { add(linie(P(i, 0), P(i, n), NETZ)); add(linie(P(0, i), P(n, i), NETZ)); }
}
const luecke = (i, j) => (i >= 5) !== (j >= 5);
/* netze: [[X, Y, Größe, Höhe über dem Beet], …], weg = so viel Salat ist in den Lücken schon gefressen, huehner: [[X, Y, Blick, Hüpfer], …] */
function acker(svg, { netze = [], weg = 0, huehner = [], masse = true }) {
  const add = leeren(svg, 510); let n = 0;
  add(rechteck(0, 0, 720, 170, { fill: "#cdeafc" })); add(el("circle", { cx: 470, cy: 50, r: 26, fill: "#ffd23f" })); add(rechteck(0, 140, 720, 370, { fill: "#8cc36c" }));
  add(el("polygon", { points: punkte([ORT(-.15, -.15), ORT(7.15, -.15), ORT(7.15, 7.15), ORT(-.15, 7.15)]), fill: "#7a5436" }));
  for (let j = 6; j >= 0; j--) for (let i = 0; i < 7; i++) if (!luecke(i, j) || n++ % 20 * 7 % 20 >= weg) salat(add, ORT(i + .5, j + .5), 19);
  for (const z of netze) netzSchraeg(add, ...z);
  if (masse) { const y = 466; mass(add, [ORT(0, 0)[0], y], [ORT(5, 0)[0], y], "5 m", true); mass(add, [ORT(5, 0)[0], y], [ORT(7, 0)[0], y], "2 m", true); }
  [...huehner].sort((p, q) => q[1] - p[1]).forEach(([X, Y, b, h = 0]) => huhn(add, ORT(X, Y, h), .95, b));
  return add;
}
function figur(svg, wie = "steht") { const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(wie); svg.append(g); return g; }
const stelle = (g, p, gr, blick = 1) => g.setAttribute("transform", `translate(${p[0]} ${p[1]}) scale(${gr * blick} ${gr})`);
const FRISST = [[6.4, 4.3, 1], [2.4, 5.7, -1], [4, 6.2, 1], [6.3, .5, 1]], KOMMT = [[9.6, 4.3], [-2.6, 5.7], [-3.8, 6.2], [9.8, .5]], BEIDE = [[0, 0, 5, 0], [5, 5, 2, 0]];
/* Denkblase: zwei Netze, ein großes Beet. Reicht das? */
const NETZ_BLASE = { x: 62, y: -174, b: 640, h: 286, kopf: [566, 300] }, NETZ_ENDE = { ...NETZ_BLASE, kopf: [470, 238] };
const reichtDas = g => {
  const netz = (x, y, a) => { let d = ""; for (let i = 11; i < a; i += 11) d += `M${x + i} ${y}v${a}M${x} ${y + i}h${a}`; g.append(rechteck(x, y, a, a, { fill: "#dbe9f7" }), el("path", { d, ...NETZ, opacity: .5 }), rechteck(x, y, a, a, { fill: "none", stroke: "#1f4f86", "stroke-width": 5 })); };
  netz(140, -86, 110); denkText(g, 195, -30, "5²", 62); denkText(g, 282, -30, "+", 60); netz(312, -53, 44); denkText(g, 334, 24, "2²", 48);
  denkPfeil(g, [380, -30], [424, -30]); g.append(rechteck(448, -107, 154, 154, { fill: "#7a5436", stroke: "#4c3010", "stroke-width": 4 })); for (let i = 0; i < 49; i++) salat(e => g.append(e), [459 + i % 7 * 22, -94 + Math.floor(i / 7) * 22], 9);
  denkText(g, 640, -30, "?", 96, DENKFRAGE); };
const nurQuadrate = g => denkText(g, 382, -30, "5² + 2² = 29", 84, "#b84a00"); // sein Denkfehler: vergisst die Streifen
async function szeneBeet(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; };
  blase.hidden = true;
  ziel.innerHTML = '<svg viewBox="0 0 720 510" role="img" aria-label="Ein Salatbeet, 7 Meter lang und 7 Meter breit. In der Denkblase von Professor Daumen sind ein großes Netz, 5 hoch 2, und ein kleines, 2 hoch 2. Ein Pfeil zeigt auf das ganze Beet, daneben steht ein Fragezeichen: Reicht das? Dann denkt er: 5 hoch 2 plus 2 hoch 2 gleich 29. Er legt beide Netze auf das Beet. Zwei Streifen bleiben frei. Genau dort fressen Hühner den Salat. Eines setzt sich auf seinen Kopf. In der Denkblase steht wieder die Frage."><svg width="720" height="510"></svg><g></g></svg>';
  const aussen = ziel.firstChild, hinten = aussen.firstChild, vorn = aussen.lastChild, p = figur(vorn), q = s => p.querySelector(s), gr = .66; denkRaum(aussen, 180, "#cdeafc");
  const zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, u * ms); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  const aufKopf = () => { const g = el("g", { transform: "translate(0 -128) scale(1.3)", "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = HUHN; p.append(g); };
  const schluss = "„Woher wissen die, wo kein Netz liegt?“", steht = ORT(6, 1.7), frage = () => denkBlase(aussen, NETZ_ENDE, reichtDas);
  if (ruhig) { acker(hinten, { netze: BEIDE, weg: 16, huehner: FRISST.slice(0, 3) }); stelle(p, steht, gr); profGesicht(p, "verlegen"); aufKopf(); frage(); sag(schluss); return fertig(); }
  acker(hinten, {}); stelle(p, ORT(8.2, .6), gr); profHaltung(p, ["steht", { arm: [40, 150] }]); await warte(700); if (alt()) return;
  await denkAblauf(aussen, alt, NETZ_BLASE, reichtDas, nurQuadrate); if (alt()) return;
  sag("„Ich brauche 29 m² Netz.“"); profHaltung(p, ["steht", { arm: [78, 104], arm2: [66, 98] }]); await zeit(700, u => acker(hinten, { netze: [[0, 0, 5, 170 * (1 - u * u)]] })); if (alt()) return;
  await zeit(500, u => acker(hinten, { netze: [[0, 0, 5, 0], [5, 5, 2, 120 * (1 - u * u)]] })); if (alt()) return;
  profHaltung(p, "stolz"); sag("„Fertig. Kein Huhn kommt an meinen Salat.“"); await warte(700); if (alt()) return;
  await zeit(1100, u => acker(hinten, { netze: BEIDE, huehner: FRISST.map(([X, Y, b], i) => [KOMMT[i][0] + (X - KOMMT[i][0]) * u, Y, b, Math.abs(Math.sin(u * 14 + i)) * 9 * (u < 1)]) })); if (alt()) return; blase.hidden = true;
  profHaltung(p, "erschrickt"); await zeit(1100, u => acker(hinten, { netze: BEIDE, weg: 16 * u, huehner: FRISST.map(([X, Y, b], i) => [X, Y - .12 * Math.max(0, Math.sin(u * 16 + i)), b]) })); if (alt()) return;
  profHaltung(p, ["steht", { gesicht: "erschrocken" }]); laufen(q, 600); await zeit(600, u => stelle(p, misch(ORT(8.2, .6), steht, u), gr)); if (alt()) return;
  await zeit(450, u => { const o = misch(ORT(FRISST[3][0], FRISST[3][1]), [steht[0], steht[1] - 128 * gr], u); acker(hinten, { netze: BEIDE, weg: 16, huehner: FRISST.slice(0, 3) }); huhn(e => (hinten.append(e), e), [o[0], o[1] - 60 * Math.sin(u * Math.PI)], .95); }); if (alt()) return;
  acker(hinten, { netze: BEIDE, weg: 16, huehner: FRISST.slice(0, 3) }); aufKopf(); profGesicht(p, "verlegen"); sag(schluss); await denkBlende(frage(), 0, 1); await warte(1300); if (!alt()) fertig();
}
function szeneNetz() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "Das ganze Beet liegt unter dem Netz. Professor Daumen steht mitten im Beet, auch er ist unter dem Netz. Drei Hühner stehen davor und schauen zu." })), add = acker(svg, { netze: [[0, 0, 7, 0]] });
  const o = ORT(3.6, 2.6), g = .8, k = o[1] - 150 * g, zelt = `M${o[0] - 120} ${o[1] + 6}Q${o[0] - 34} ${o[1] - 30} ${o[0] - 30} ${k + 8}Q${o[0]} ${k - 14} ${o[0] + 30} ${k + 8}Q${o[0] + 34} ${o[1] - 30} ${o[0] + 120} ${o[1] + 6}Z`;
  stelle(figur(svg, ["steht", { gesicht: "verlegen" }]), o, g); add(el("path", { d: zelt, fill: "#dbe9f7", "fill-opacity": .4, stroke: "#1f4f86", "stroke-width": 3 }));
  const c = el("clipPath", { id: "zelt" }), n = el("g", { "clip-path": "url(#zelt)" }); c.append(el("path", { d: zelt })); add(c); add(n);
  for (let i = -120; i <= 120; i += 17) n.append(linie([o[0] + i * .3, k - 10], [o[0] + i, o[1] + 6], NETZ)); for (let y = k + 8; y < o[1]; y += 17) n.append(linie([o[0] - 120, y], [o[0] + 120, y], NETZ));
  huhn(add, [600, 420], 1.1); huhn(add, [668, 380], 1.1); huhn(add, [650, 480], 1.1);
  $("blase-ende").textContent = "Professor Daumen: „Das Netz passt genau. Leider auch über mich.“"; $("blase-ende").hidden = false;
}

/* ---------- 1 Das Beet ---------- */
const zu = { R: 0, T: 0 };
/* Beet genau von oben, 54 Pixel je Meter. In die Lücken tippt man Netze */
function vonOben(svg) {
  const m = 54, x = 230, y = 20, add = leeren(svg, y + 7 * m + 66), K = { A: [x, y + 2 * m, 5 * m, 5 * m], E: [x + 5 * m, y, 2 * m, 2 * m], R: [x + 5 * m, y + 2 * m, 2 * m, 5 * m], T: [x, y, 5 * m, 2 * m] };
  add(rechteck(0, 0, 720, 480, { fill: "#8cc36c" })); add(rechteck(x - 6, y - 6, 7 * m + 12, 7 * m + 12, { fill: "#7a5436" }));
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (!luecke(i, j) || (i * 3 + j) % 4 === 0) salat(add, [x + (i + .5) * m, y + (6.5 - j) * m], 21);
  mass(add, [x, y + 7 * m + 18], [x + 5 * m, y + 7 * m + 18], "5 m", true); mass(add, [x + 5 * m, y + 7 * m + 18], [x + 7 * m, y + 7 * m + 18], "2 m", true); mass(add, [x - 18, y + 2 * m], [x - 18, y + 7 * m], "5 m", true); mass(add, [x - 18, y], [x - 18, y + 2 * m], "2 m", true);
  for (const i in K) {
    const g = add(el("g", { role: "button", tabindex: 0, "aria-label": { A: "Feld unten links", E: "Feld oben rechts", R: "Streifen rechts", T: "Streifen oben" }[i] })), k = K[i], da = i === "A" || i === "E" ? 1 : zu[i];
    g.append(rechteck(...k, { fill: "#dbe9f7", "fill-opacity": .5 * da, stroke: da ? "#1f4f86" : "none", "stroke-width": 4 }));
    if (da) { for (let s = m / 2; s < k[2]; s += m / 2) g.append(linie([k[0] + s, k[1]], [k[0] + s, k[1] + k[3]], NETZ)); for (let s = m / 2; s < k[3]; s += m / 2) g.append(linie([k[0], k[1] + s], [k[0] + k[2], k[1] + s], NETZ)); }
    if (!da) { huhn(e => (g.append(e), e), i === "R" ? [x + 6 * m, y + 3.9 * m] : [x + 1.6 * m, y + 1.4 * m], 1.25, i === "R" ? 1 : -1); huhn(e => (g.append(e), e), i === "R" ? [x + 6.1 * m, y + 6.2 * m] : [x + 3.7 * m, y + 1.6 * m], 1.25, 1); }
    g.onclick = () => tippFeld(i); g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tippFeld(i); } };
  }
}
function tippFeld(i) {
  const t = $("beet-text"); t.classList.remove("gut");
  if (i === "A" || i === "E") t.textContent = `Hier liegt schon ein Netz, ${i === "A" ? "5 m mal 5 m" : "2 m mal 2 m"}. Such eine Lücke mit Hühnern.`;
  else {
    zu[i] = 1; vonOben($("b1"));
    if (zu.R && zu.T) { t.textContent = "Geschafft, kein Huhn frisst mehr. Es fehlten zwei Streifen, jeder 5 m lang und 2 m breit. Mit 5² + 2² hat der Professor nur die zwei Quadrate gerechnet."; t.classList.add("gut"); fertigMit($("beet-1")); }
    else t.textContent = "Der Streifen ist zu. Er ist 5 m lang und 2 m breit. Es gibt noch eine Lücke.";
  }
  inSicht(t);
}
vonOben($("b1"));
beimZeigen["beet-1"] = einmal(filmBuehne($("beet-1"), szeneBeet));

const M52 = { w: [5, 2], px: 44, unten: ["5 m", "2 m"] };
teile($("b2"), { ...M52, op: { A: .1, R: .1, T: .1, E: .1 }, linien: false, ganz: "?" }).add(rechteck(190, 16, 308, 308, { fill: "none", stroke: "var(--text)", "stroke-width": 4 }));
aufgabe($("a-ganz"), { frage: "Wie viel Quadratmeter hat das ganze neue Beet?", einheit: "m²", wert: 49,
  ok: "5 + 2 = 7, und 7 · 7 = 49. Der Professor hatte 5² + 2² = 25 + 4 = 29. Also ist (5 + 2)² nicht 5² + 2². Es fehlen 20 m²: die beiden blauen Streifen.",
  dann: () => spiel($("b2"), 3300, t => { const v = weich(t, 1700, 700), f = teile($("b2"), { ...M52, txt: { A: "25 m²", E: "4 m²", ...(v ? { R: "fehlt", T: "fehlt" } : {}) }, op: { R: .3 * v, T: .3 * v } }); hinein(f, t, ["A", "E"], 200, null, 500); for (const i of "RT") { f.s[i]?.setAttribute("opacity", v); blinkt(f.r[i], t, 2300); } }),
  fehler: [{ wert: 29, text: "So hat der Professor gerechnet: 25 + 4. Aber eine Seite vom neuen Beet ist 5 m + 2 m lang. Rechne zuerst das zusammen." }, { wert: 14, text: "Du hast 7 + 7 oder 7 · 2 gerechnet. Die Fläche ist Seite mal Seite." }, { wert: 28, text: "28 m ist der Weg außen herum. Gefragt ist die Fläche innen." }, { wert: 7, text: "7 m ist die Länge einer Seite. Wie groß ist die Fläche?" }, { wert: 25, text: "25 m² war das alte Beet." }],
  sonst: "Wie lang ist eine ganze Seite? Dann Seite mal Seite.", hilfen: ["Eine Seite besteht aus 5 m und 2 m.", "5 + 2 = 7. Das Beet ist 7 m lang und 7 m breit.", "7 · 7 = 49."] });

teile($("b3"), { ...M52, txt: { A: "25 m²", E: "4 m²", R: "?" } });
aufgabe($("a-streifen"), { frage: "Wie groß ist der rechte Streifen mit dem Fragezeichen?", einheit: "m²", wert: 10,
  ok: "5 · 2 = 10. Der obere Streifen ist genauso groß, er liegt nur quer. Zusammen: 25 + 10 + 10 + 4 = 49.",
  dann: () => spiel($("b3"), 3200, t => { const u = weich(t, 700, 1300), f = teile($("b3"), { ...M52, txt: { A: "25 m²", E: "4 m²", R: "10 m²", ...(u === 1 ? { T: "10 m²" } : {}) }, op: { T: 0 } });
    unterwegs(f.add, f.k.R[2], f.k.R[3], [...mitte(f.k.R), 1, 0], [...mitte(f.k.T), 1, -90], u, "R", .3); if (f.s.T) { f.add(f.s.T); blinkt(f.r.T, t, 2000); blinkt(f.r.R, t, 2000); } }),
  fehler: [{ wert: 7, text: "Du hast 5 + 2 gerechnet. Die Fläche ist Länge mal Breite." }, { wert: 14, text: "14 m ist der Weg um den Streifen herum. Gefragt ist die Fläche innen." }, { wert: 20, text: "20 m² haben beide Streifen zusammen. Gefragt ist nur der rechte." }, { wert: 25, text: "Der Streifen ist 5 m lang, aber nur 2 m breit." }, { wert: 4, text: "4 m² hat das kleine Quadrat in der Ecke." }],
  sonst: "Wie lang und wie breit ist der Streifen?", hilfen: ["Links kannst du ablesen, wie lang er ist: 5 m.", "Unten kannst du ablesen, wie breit er ist: 2 m.", "5 · 2 = 10."] });

/* ---------- 2 Plus ---------- */
const KL = { w: [3, 2], h: [4, 1], px: 64, unten: ["3", "2"], links: ["4", "1"] };
teile($("k1"), KL);
auswahl($("a-klammer"), { frage: "Welche Rechnung ergibt die ganze Fläche?", antworten: [
  ["3 · 4 + 2 · 1", false, "Das sind nur zwei Felder: unten links und oben rechts. Es sind aber vier."],
  ["3 · 4 + 3 · 1 + 2 · 4 + 2 · 1", true, "Jede Zahl aus der ersten Klammer mal jede Zahl aus der zweiten: 12 + 3 + 8 + 2 = 25. Probe: 5 · 5 = 25."],
  ["3 + 2 + 4 + 1", false, "Das sind die Längen am Rand. Für die Fläche von einem Feld rechnest du Breite mal Höhe."]],
  dann: () => spiel($("k1"), 4800, t => { const f = teile($("k1"), { ...KL, txt: { A: "3 · 4", T: "3 · 1", R: "2 · 4", E: "2 · 1" } }); hinein(f, t, ["A", "T", "R", "E"]); }) });

const AB = { w: [5, 2], px: 38, x: 227, unten: ["a", "b"] };
teile($("f1"), { ...AB, txt: { A: "a²", E: "b²", R: "?" } });
/* Die vier Felder fliegen verkleinert in die Formel darunter */
function inFormel(svg, t) {
  const f = teile(svg, { ...AB, txt: { A: "a²", E: "b²", R: "ab", T: "ab" }, hoehe: 530 }), y = 430, s = .4, a = 190, b = 76;
  nameFliegt(f.s.R, t, 100, mitte(f.k.A), [f.r.R]); nameFliegt(f.s.T, t, 700, mitte(f.k.R), [f.r.T]);
  const wort = (x, txt, ab, kl = "") => { const e = f.add(gross(schrift([x, 492], txt, kl), 42)); e.setAttribute("opacity", weich(t, ab, 300)); };
  wort(92, "(a + b)²", 1700); wort(192, "=", 1700);
  for (const [i, x, dreh, ab] of [["A", 268, 0, 1900], ["R", 418, 0, 3000], ["T", 462, 90, 3000], ["E", 610, 0, 4100]]) { const u = weich(t, ab, 900); if (u) unterwegs(f.add, i === "T" || i === "A" ? a : b, i === "R" || i === "A" ? a : b, [...mitte(f.k[i]), 1, 0], [x, y - (i === "E" ? b : a) * s / 2 + 20, s, dreh], u, i, .35); }
  wort(268, "a²", 2700, "t-klein"); wort(350, "+", 3000); wort(440, "2ab", 3800, "t-gross"); wort(530, "+", 4100); wort(610, "b²", 4900, "t-z");
}
auswahl($("a-buchstaben"), { frage: "Der rechte Streifen ist a lang und b breit. Wie groß ist er?", dann: () => spiel($("f1"), 5400, t => inFormel($("f1"), t)), antworten: [
  ["a + b", false, "a + b ist die Länge einer ganzen Seite. Die Fläche ist Länge mal Breite."],
  ["a · b", true, "Man schreibt dafür kurz ab. Beide Streifen sind gleich groß, zusammen also 2ab. Schau, wie die Felder in die Formel fliegen."],
  ["b²", false, "b² ist das kleine Quadrat in der Ecke. Der Streifen ist b breit, aber a lang."]] });

const ALLE = { A: "a²", R: "ab", T: "ab", E: "b²" };
teile($("f2"), { ...AB, txt: ALLE });

/* Dünne Streifen (21 = 20 + 1): Die Zahlen stehen neben dem Bild, ein Strich zeigt hin */
function duenn(svg, { a, b, px, txt = null, t = 1e6, x = 120, mittelText }) {
  const f = teile(svg, { w: [a, b], px, x, y: 56, unten: [a + "", ""] }), g = (a + b) * px, r = x + g; f.add(schrift([x + g - b * px / 2 + 14, f.y + g + 46], b + ""));f.add(schrift([x - 30, f.y + b * px / 2], b + "", "", "end"));
  if (!txt) { f.add(rechteck(x, f.y, g, g, { fill: "none", stroke: "var(--text)", "stroke-width": 4 })); f.add(gross(schrift([x + g / 2, f.y + g / 2], mittelText), 44)); return f; }
  const ziel = { A: [mitte(f.k.A), txt.A, "middle"], T: [[x + g * .4, 24], txt.T, "middle"], R: [[r + 46, f.y + g * .6], txt.R, "start"], E: [[r + 46, 40], txt.E, "start"] };
  if (t > 1200) { f.add(linie([x + g * .4, 42], [x + g * .4, f.y + b * px / 2], { stroke: FS, "stroke-width": 3 })); f.add(linie([r + 38, f.y + g * .6], [r - b * px / 2, f.y + g * .6], { stroke: FS, "stroke-width": 3 })); f.add(linie([r + 38, 44], [r - b * px / 2, f.y + b * px / 2], { stroke: FB, "stroke-width": 3 })); }
  for (const i of ["A", "T", "R", "E"]) f.s[i] = f.add(gross(schrift(ziel[i][0], ziel[i][1], TON[i], ziel[i][2]), 36));
  hinein(f, t, ["A", "T", "R", "E"], 300, [x + g / 2, f.y + g / 2 + 50]); return f;
}
const Q21 = { a: 20, b: 1, px: 16 }; duenn($("c1"), { ...Q21, mittelText: "21² = ?" });
aufgabe($("a-21"), { frage: "Wie viel ist 21²? Rechne mit (20 + 1)².", einheit: "", wert: 441, dann: () => spiel($("c1"), 4800, t => duenn($("c1"), { ...Q21, t, txt: { A: "20² = 400", T: "20 · 1 = 20", R: "20", E: "1² = 1" } })),
  ok: "(20 + 1)² = 400 + 2 · 20 · 1 + 1 = 400 + 40 + 1 = 441. Dafür brauchst du keinen Taschenrechner.",
  fehler: [{ wert: 401, text: "Du hast 20² + 1² gerechnet. Es fehlen die beiden dünnen Streifen, jeder 20 lang und 1 breit." }, { wert: 421, text: "Du hast nur einen Streifen gezählt. Es sind zwei, einer oben und einer rechts." }, { wert: 42, text: "Du hast 21 · 2 gerechnet. 21² heißt aber 21 · 21." }, { wert: 440, text: "Fast. Es fehlt noch die kleine Ecke: 1 · 1." }, { wert: 400, text: "400 ist erst das große Quadrat. Dazu kommen zwei Streifen und die Ecke." }],
  sonst: "Zähl die vier Teile zusammen: großes Quadrat, zwei Streifen, Ecke.", hilfen: ["Das große Quadrat: 20 · 20 = 400.", "Jeder Streifen ist 20 lang und 1 breit: 20 · 1 = 20. Es sind zwei, also 40.", "Die Ecke: 1 · 1 = 1. Zusammen 400 + 40 + 1 = 441."] });

/* ---------- 3 Mit x ---------- */
const kasten = (inhalt, dran) => `<span class="luecke${dran ? " dran" : ""}">${inhalt || "&nbsp;"}</span>`;
/* Mehrere kleine Fragen nacheinander auf einer Seite. zeile(i) zeigt den Ausdruck, wenn i Lücken gefüllt sind. Nur der letzte Schritt schließt die Seite ab. */
function kette(ziel, zeile, wo, schritte) {
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === schritte.length - 1; wo.innerHTML = zeile(i);
    (s.antworten ? auswahl : aufgabe)(ziel, { einheit: "", tol: .004, ...s, offen: !letzt || s.offen, frage: (vorher ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : "") + s.frage,
      dann: (v, h) => { wo.innerHTML = zeile(i + 1); s.dann && s.dann(v, h); if (!letzt) { los(i + 1, s.ok); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel); } } });
    ziel.querySelector("input")?.setAttribute("aria-label", "Deine Antwort");
  };
  los(0);
}
teile($("h1"), { w: [6, 4], px: 28, unten: ["x", "4"], txt: { A: "x²", R: "4x", T: "4x", E: "16" } });
$("heft-1").innerHTML = heftSchritte([
  ["Schreib die 1. binomische Formel ab.", PLUSFORMEL()],
  ["Vergleiche: a ist hier x, und b ist hier 4. Setz das ein.", `(x + 4)² = <span class="t1">x²</span> + <span class="t3">2 · x · 4</span> + <span class="t2">4²</span>`],
  ["Rechne aus: 2 · 4 = 8, also 8x. Und 4 · 4 = 16.", `(x + 4)² = <span class="t1">x²</span> + <span class="t3">8x</span> + <span class="t2">16</span>`],
  ["Mach eine Probe mit einer Zahl, zum Beispiel x = 1. Links steht dann 5², rechts 1 + 8 + 16.", "25 = 25"]]);
function PLUSFORMEL() { return `(a + b)² = <span class="t1">a²</span> + <span class="t3">2ab</span> + <span class="t2">b²</span>`; }

const X3 = { w: [6, 3], px: 32, unten: ["x", "3"] };
const x3 = (txt, op) => teile($("x1"), { ...X3, txt: { A: "x²", ...txt }, op }); x3({ R: "?", T: "?" });
kette($("a-x"), i => `(x + 3)² = <span class="t1">x²</span> + ${kasten(i > 0 && "6", i === 0)}<span class="t3">x</span> + ${kasten(i > 1 && "9", i === 1)}`, $("z-x"), [
  { frage: "Schritt 1 von 2: Welche Zahl steht vor dem x? Zähl beide blauen Streifen zusammen.", wert: 6, ok: "Jeder Streifen ist x lang und 3 breit, also 3x. Zwei davon sind 6x.", dann: () => x3({ R: "3x", T: "3x", E: "?" }),
    fehler: [{ wert: 3, text: "3x hat nur ein Streifen. Es gibt aber zwei." }, { wert: 9, text: "9 ist 3 · 3. Das ist die kleine Ecke, nicht die Streifen." }, { wert: 2, text: "2 Streifen sind es. Aber jeder ist 3 breit, hat also 3x." }], sonst: "Ein Streifen ist x lang und 3 breit. Es sind zwei Streifen.", hilfen: ["Ein Streifen ist x lang und 3 breit: x · 3 = 3x.", "Es sind zwei Streifen: 2 · 3x.", "2 · 3 = 6, also 6x."] },
  { frage: "Schritt 2 von 2: Welche Zahl kommt am Ende dazu, für die lila Ecke?", wert: 9, ok: "3 · 3 = 9. Also (x + 3)² = x² + 6x + 9, und nicht x² + 9.", dann: () => spiel($("x1"), 3900, t => { const f = x3({ R: "3x", T: "3x", E: "9" }); hinein(f, t, ["R", "T", "E"]); }),
    fehler: [{ wert: 6, text: "Du hast 3 · 2 gerechnet. 3² heißt aber 3 · 3." }, { wert: 3, text: "Die Ecke ist 3 lang und 3 breit." }], sonst: "Die Ecke ist 3 lang und 3 breit.", hilfen: ["Die Ecke ist ein Quadrat mit der Seite 3.", "Ihre Fläche ist 3 · 3.", "3 · 3 = 9."] }]);

/* ---------- 4 Minus ---------- */
/* Vom Quadrat a² (orange) werden zwei blaue Streifen weggenommen, beide in voller Länge a. In beiden steckt die lila Ecke b².
   t < 0: nichts bewegt. Danach: erster Streifen weg, zweiter weg, die Ecke fehlt doppelt, eine kommt zurück. konto = die Rechnung unten, sie wächst mit. */
function wegnehmen(svg, t, { a, b, neu = "", S = 270, B = 81, s1 = "", e = "", rest = "", konto = null }) {
  const x = 140, vor = t < 0, y = vor ? 60 : 158, K = S - B, add = leeren(svg, y + S + (vor ? 62 : 128)), u1 = vor ? 0 : weich(t, 500, 1000), u2 = vor ? 0 : weich(t, 2100, 1000), u3 = vor ? 0 : weich(t, 4400, 1100), dx = 115 * u1, dy = 102 * u2, kl = 26;
  mass(add, [x, y + S + 16], [x + K, y + S + 16], neu); mass(add, [x + K, y + S + 16], [x + S, y + S + 16], b); mass(add, [x - 16, y + B], [x - 16, y + S], neu); mass(add, [x - 16, y], [x - 16, y + B], b);
  add(rechteck(x, y, S, S, { fill: FA, "fill-opacity": u1 ? 0 : .22, stroke: FA, "stroke-width": 3, ...(u1 ? { "stroke-dasharray": "9 8" } : {}) }));
  const kern = add(rechteck(x, y + B, K, K, { fill: u1 ? "var(--text)" : "none", "fill-opacity": .07, stroke: u1 ? "var(--text)" : "none", "stroke-width": 3 }));
  if (u1 && !u2) feld(add, [x, y, S - B, B], "T", .12, { stroke: "none" });
  if (u2 === 1 && u3 < 1) { // hier ist die Ecke einmal zu viel weg
    add(rechteck(x + K, y, B, B, { fill: "none", stroke: FB, "stroke-width": 5, "stroke-dasharray": "8 7" })); if (e && u3 < .6) add(gross(schrift([x + K + B / 2, y + B / 2], "− " + e, "t-z"), kl)); }
  const streifen = (k, ecke) => { add(rechteck(...k, { fill: "var(--papier)" })); feld(add, k, "R", .3, { stroke: "none" }); add(rechteck(...ecke, { fill: "var(--papier)" })); feld(add, ecke, "E", .4, { "stroke-width": 2 }); add(rechteck(...k, { fill: "none", stroke: FS, "stroke-width": 5 })); };
  streifen([x, y - dy, S, B], [x + K, y - dy, B, B]); streifen([x + K + dx, y, B, S], [x + K + dx, y, B, B]);
  if (vor || !u1) { massAussen(add, [x, y - 16], [x + S, y - 16], a); massAussen(add, [x + S + 18, y], [x + S + 18, y + S], a); add(schrift([x + K + B / 2, y + B / 2], "Ecke", "t-z")).style.fontSize = "28px"; }
  else { // Länge und Fläche stehen außen am ganzen Streifen, die Ecke gehört dazu
    const flaeche = (p, anker, ab) => { if (s1 && t >= ab) add(gross(schrift(p, "− " + s1, "t-gross", anker), 34)); };
    if (u1 === 1) massAussen(add, [x + S + dx + 16, y], [x + S + dx + 16, y + S], a); flaeche([x + K + dx + B / 2, y + S + 30], "middle", 1500);
    if (u2 === 1) massAussen(add, [x, y - dy - 14], [x + S, y - dy - 14], a); flaeche([x + S + 16, y - dy + B / 2], "start", 3100);
    if (e && u1) { add(gross(schrift([x + K + dx + B / 2, y + B / 2], e, "t-z"), kl)); if (u2) add(gross(schrift([x + K + B / 2, y - dy + B / 2], e, "t-z"), kl)); }
  }
  if (u3 > 0 && u3 < 1) { const q = misch([600, y + S - B], [x + K, y], u3); add(rechteck(...q, B, B, { fill: "var(--papier)" })); feld(add, [...q, B, B], "E", .5); add(gross(schrift([q[0] + B / 2, q[1] + B / 2], "+ " + e, "t-z"), kl)); }
  if (rest) { const o = add(gross(schrift([x + K / 2, y + B + K / 2], rest), 34)); o.setAttribute("opacity", vor ? 0 : weich(t, 5500, 300)); if (!vor) blinkt(kern, t, 5600); }
  if (!vor && konto) { // [Text, Farbe, ab wann]
    const o = add(gross(schrift([360, y + S + 98], ""), 38)); o.setAttribute("xml:space", "preserve"); konto.forEach(([w, f], i) => { const n = el("tspan", { class: f }, w + (i < konto.length - 1 ? " " : "")); if (t < [0, 1500, 3100, 5500, 5800][i]) n.setAttribute("visibility", "hidden"); o.append(n); }); }
  return add;
}
const KONTO = (a, s, e, rest) => [[a, "t-klein"], ["− " + s, "t-gross"], ["− " + s, "t-gross"], ["+ " + e, "t-z"], ...(rest ? [["= " + rest, ""]] : [])], WEG = 6600;
const W10 = { a: "10 m", b: "3 m", neu: "7 m" }; wegnehmen($("m1"), -1, W10);
auswahl($("a-minus"), { frage: "Übrig sind 49 m². Warum kommt der Professor nur auf 40?", dann: () => spiel($("m1"), WEG, t => wegnehmen($("m1"), t, { ...W10, s1: "30 m²", e: "9 m²", rest: "49 m²", konto: KONTO("100", "30", "9", "49") })), antworten: [
  ["Er hätte nur einen Streifen abziehen dürfen.", false, "Das Beet wird kürzer und schmaler. Es fallen also beide Streifen weg."],
  ["Er hat die Ecke zweimal abgezogen.", true, "Die Ecke, 3 m mal 3 m, steckt in beiden Streifen. Im Beet ist sie aber nur einmal da. Darum kommen 9 m² einmal zurück: 100 − 30 − 30 + 9 = 49."],
  ["Er hat die Ecke vergessen und muss sie noch abziehen.", false, "Dann wären es nur 31 m², also noch weniger. Schau, wo die beiden Streifen übereinander liegen."]] });
const WAB = { a: "a", b: "b", neu: "a − b", s1: "ab", e: "b²", rest: "(a − b)²", konto: KONTO("a²", "ab", "b²", "(a − b)²") };
wegnehmen($("m2"), 1e6, WAB); beimZeigen["minus-2"] = einmal(() => spiel($("m2"), WEG, t => wegnehmen($("m2"), t, WAB)));

/* (2x)²: das große Quadrat und ein kleines daneben. u: vier kleine fliegen hinein */
function zweiX(svg, t = -1) {
  const x = 110, y = 16, k = 140, add = leeren(svg, y + 2 * k + 62), von = [520, y + k];
  add(rechteck(x, y, 2 * k, 2 * k, { fill: "none", stroke: FA, "stroke-width": 5 })); mass(add, [x, y + 2 * k + 16], [x + 2 * k, y + 2 * k + 16], "2x"); mass(add, [x - 16, y], [x - 16, y + 2 * k], "2x");
  feld(add, [...von, k, k], "A"); add(gross(schrift([von[0] + k / 2, von[1] + k / 2], "x²", "t-klein"))); mass(add, [von[0], y + 2 * k + 16], [von[0] + k, y + 2 * k + 16], "x");
  if (t < 0) return add(gross(schrift([x + k, y + k], "?"), 60));
  [[0, 1], [1, 1], [0, 0], [1, 0]].forEach(([i, j], n) => { const u = weich(t, 300 + n * 800, 700); if (!u) return; const q = misch(von, [x + i * k, y + j * k], u); feld(add, [...q, k, k], "A", .3); add(gross(schrift([q[0] + k / 2, q[1] + k / 2], "x²", "t-klein"))); });
}
zweiX($("m3"));
aufgabe($("a-zweix"), { frage: "Wie viele kleine Quadrate x² passen in das große Quadrat?", einheit: "", wert: 4, dann: () => spiel($("m3"), 3600, t => zweiX($("m3"), t)),
  ok: "2x · 2x = 4x². Die 2 wird auch quadriert. (2x)² ist also 4x² und nicht 2x².",
  fehler: [{ wert: 2, text: "2 passen nebeneinander. Aber das große Quadrat ist auch doppelt so hoch wie das kleine." }, { wert: 1, text: "Das große Quadrat ist doppelt so breit wie das kleine." }, { wert: 8, text: "Zähl noch einmal: Wie viele passen nebeneinander, und wie viele Reihen gibt es?" }],
  sonst: "Wie viele passen nebeneinander? Wie viele Reihen gibt es?", hilfen: ["2x ist doppelt so lang wie x. Nebeneinander passen also 2 kleine Quadrate.", "Übereinander passen auch 2.", "2 · 2 = 4."] });

const W2X = { a: "2x", b: "5", neu: "2x − 5" }; wegnehmen($("m4"), -1, W2X);
kette($("a-m"), i => `(2x − 5)² = <span class="t1">4x²</span> − ${kasten(i > 1 && "20", i === 1)}<span class="t3">x</span> + ${kasten(i > 2 && "25", i === 2)}`, $("z-m"), [
  { frage: "Schritt 1 von 3: Ein Streifen ist 2x lang und 5 breit. Seine Fläche ist 2x · 5. Welche Zahl steht dann vor dem x?", wert: 10, ok: "2x · 5 = 2 · 5 · x = 10x. So groß ist ein Streifen.",
    fehler: [{ wert: 7, text: "Du hast 2 + 5 gerechnet. Zwischen 2x und 5 steht aber mal." }, { wert: 20, text: "20x haben beide Streifen zusammen. Hier geht es erst um einen." }, { wert: 2, text: "Der Streifen ist 5 breit. 2x wird also noch mal 5 genommen." }, { wert: 5, text: "Der Streifen ist 2x lang, nicht nur x." }, { wert: 25, text: "25 ist die Ecke, 5 · 5. Gefragt ist ein Streifen." }],
    sonst: "2x heißt 2 · x. Rechne 2 · x · 5.", hilfen: ["2x heißt 2 · x. Also ist 2x · 5 = 2 · x · 5.", "Rechne zuerst die Zahlen: 2 · 5 = 10. Das x bleibt stehen.", "2x · 5 = 10x. Vor dem x steht 10."] },
  { frage: "Schritt 2 von 3: Du ziehst zwei solche Streifen ab. Welche Zahl steht im ersten Kästchen vor dem x?", wert: 20, ok: "2 · 10x = 20x.",
    fehler: [{ wert: 10, text: "10x hat nur ein Streifen. Du ziehst aber zwei ab." }, { wert: -20, text: "20 stimmt. Das Minus steht schon da, tipp nur die Zahl ein." }, { wert: 100, text: "Du hast 10 · 10 gerechnet. Es sind aber zwei Streifen, also 2 · 10." }, { wert: 25, text: "25 ist die Ecke, 5 · 5. Gefragt sind die Streifen." }],
    sonst: "Ein Streifen hat 10x. Es sind zwei Streifen.", hilfen: ["Ein Streifen hat 10x. Du ziehst zwei ab.", "2 · 10 = 20, also 20x."] },
  { frage: "Schritt 3 von 3: Die Ecke war in beiden Streifen. Welche Zahl kommt wieder dazu?", wert: 25, dann: () => spiel($("m4"), WEG, t => wegnehmen($("m4"), t, { ...W2X, s1: "10x", e: "25", konto: KONTO("4x²", "10x", "25") })),
    ok: "5 · 5 = 25. Die Ecke wurde zweimal abgezogen, also kommt sie einmal zurück: (2x − 5)² = 4x² − 20x + 25.",
    fehler: [{ wert: -25, text: "Die Ecke ist schon zweimal abgezogen. Noch einmal minus wäre zu viel. Sie kommt wieder dazu: Das Plus steht schon da." }, { wert: 10, text: "Du hast 5 · 2 gerechnet. 5² heißt aber 5 · 5." }, { wert: 5, text: "5 ist die Seite der Ecke. Gefragt ist ihre Fläche." }, { wert: 50, text: "Die Ecke steckt zweimal in den Streifen, aber zurück kommt sie nur einmal." }],
    sonst: "Die Ecke ist 5 lang und 5 breit.", hilfen: ["Die Ecke ist ein Quadrat mit der Seite 5.", "5 · 5 = 25."] }]);

/* ---------- 5 Plus mal Minus ---------- */
/* Quadrat a mal a ohne die Ecke b mal b. Das obere Stück wird abgeschnitten, dreht sich und legt sich rechts an.
   u: 0 = L-Figur, 1 = Rechteck. schnitt = Schnittlinie zeigen. txt: a, b, unten, links, innen; hoch = Beschriftung a ganz links im Endbild */
function umlegen(svg, u, { a, b, px, txt, x = 190, huette = false, ecke = "", schnitt = false }) {
  const S = a * px, B = b * px, K = S - B, y = 62, add = leeren(svg, y + S + 62), da = u === 1;
  if (u > 0) add(rechteck(x, y, S, S, { fill: "none", stroke: "var(--leise)", "stroke-width": 3, "stroke-dasharray": "9 8" }));
  if (!u) { add(el("path", { d: `M${x} ${y}h${K}v${B}h${B}v${K}h${-S}Z`, fill: FA, "fill-opacity": .22, stroke: FA, "stroke-width": 3 })); if (schnitt) add(linie([x - 6, y + B], [x + K, y + B], { stroke: "var(--text)", "stroke-width": 4, "stroke-dasharray": "9 9" })); }
  else { feld(add, [x, y + B, S, K], "A", .22); unterwegs(add, K, B, [x + K / 2, y + B / 2, 1, 0], [x + S + B / 2, y + B + K / 2, 1, 90], u, "A", .42); }
  if (huette) { add(rechteck(x + K, y, B, B, { fill: "#b5532f", stroke: "#7a3519", "stroke-width": 3 })); const h = add(gross(schrift([x + K + B / 2, y + B / 2], "Hütte"), 26)); h.style.fill = "#fff"; h.style.stroke = "none"; }
  else if (ecke) { add(rechteck(x + K, y, B, B, { fill: FB, "fill-opacity": .12, stroke: FB, "stroke-width": 3, "stroke-dasharray": "8 7" })); add(gross(schrift([x + K + B / 2, y + B / 2], ecke, ecke === "?" ? "" : "t-z"), 34)); }
  if (txt.b) { massAussen(add, [x + K, y - 14], [x + S, y - 14], txt.b); if (u < .5 || da) massAussen(add, [x + S + 16, y], [x + S + 16, y + B - (da ? 6 : 0)], txt.b); }
  if (da) { mass(add, [x, y + S + 16], [x + S + B, y + S + 16], txt.unten); mass(add, [x - 16, y + B], [x - 16, y + S], txt.links); if (txt.hoch) mass(add, [x - 84, y], [x - 84, y + S], txt.hoch); }
  else { mass(add, [x, y + S + 16], [x + S, y + S + 16], txt.a); mass(add, [x - 16, y], [x - 16, y + S], txt.a); }
  if (txt.innen) add(gross(schrift([x + (da ? S + B : S) / 2, y + B + K / 2 - (u ? 0 : 20)], txt.innen, txt.innen === "?" ? "" : "t-klein"), txt.innen === "?" ? 60 : 38));
  return add;
}
const BH = { a: 8, b: 2, px: 42, x: 140, huette: true }; umlegen($("d1"), 0, { ...BH, txt: { a: "8 m", b: "2 m", innen: "?" } });
aufgabe($("a-huette"), { frage: "Auf wie viel Quadratmetern kann etwas wachsen?", einheit: "m²", wert: 60, dann: () => spiel($("d1"), 3600, t => umlegen($("d1"), weich(t, 1000, 1700), { ...BH, schnitt: t > 300, txt: { a: "8 m", b: "2 m", unten: "10 m", links: "6 m", innen: "60 m²" } })),
  ok: "8² − 2² = 64 − 4 = 60. Schau ins Bild: Das obere Stück passt genau rechts an. So wird ein Rechteck daraus, 8 + 2 = 10 m lang und 8 − 2 = 6 m hoch. Auch 10 · 6 ist 60.",
  fehler: [{ wert: 64, text: "64 m² ist das ganze Quadrat. Die Hütte musst du noch abziehen." }, { wert: 36, text: "Du hast (8 − 2)² gerechnet. Es fehlt aber nur die Ecke mit der Hütte, kein ganzer Streifen." }, { wert: 62, text: "Die Hütte ist 2 m lang und 2 m breit. Das sind 4 m²." }, { wert: 68, text: "Du hast die Hütte dazugezählt. Sie nimmt aber Platz weg." }, { wert: 12, text: "Du hast mal 2 gerechnet. 8² heißt aber 8 · 8." }],
  sonst: "Rechne das ganze Quadrat aus und zieh die Hütte ab.", hilfen: ["Das ganze Quadrat: 8 · 8 = 64.", "Die Hütte: 2 · 2 = 4.", "64 − 4 = 60."] });
const UAB = { a: 8, b: 2.4, px: 40, ecke: "b²" }, legeUm = (t, links, mehr) => umlegen($("d2"), weich(t, 1700, 1900), { ...UAB, schnitt: t > 700, txt: { a: "a", b: "b", unten: "a + b", links, ...mehr } });
legeUm(1e6, "?", { hoch: "a" }); beimZeigen["diff-2"] = einmal(() => { if (!$("a-breit").querySelector(".geloest")) spiel($("d2"), 4200, t => legeUm(t, "?", { hoch: "a" })); });
auswahl($("a-breit"), { frage: "Wie hoch ist das neue Rechteck?", dann: () => spiel($("d2"), 4200, t => legeUm(t, "a − b", { innen: "a² − b²" })), antworten: [
  ["a", false, "a ist das ganze gestrichelte Quadrat hoch. Das Rechteck reicht nicht bis oben."],
  ["a − b", true, `Das Rechteck ist a + b lang und a − b hoch. Es ist so groß wie a² ohne die Ecke b²:<span class="merke satz">(a + b) · (a − b) = <span class="t1">a²</span> − <span class="t2">b²</span></span>`],
  ["a · b", false, "a · b wäre eine Fläche. Gesucht ist eine Länge: a, und davon fehlt b."]] });

/* 21 · 19: Aus dem Rechteck wird das Quadrat 20 · 20, in dem nur die kleine Ecke fehlt. t < 0: nur das Rechteck */
function fast20(svg, t = -1) {
  const px = 16, x = 128, y = 56, S = 20 * px, u = t < 0 ? 0 : weich(t, 600, 1600), add = leeren(svg, y + S + 62), da = u === 1;
  if (t < 0) feld(add, [x, y + px, S + px, S - px], "A"); else feld(add, [x, y + px, S, S - px], "A"); if (t >= 0) unterwegs(add, px, S - px, [x + S + px / 2, y + px + (S - px) / 2, 1, 0], [x + (S - px) / 2, y + px / 2, 1, -90], u, "A", .5);
  mass(add, [x, y + S + 16], [x + S + (da ? 0 : px), y + S + 16], da ? "20" : "20 + 1"); mass(add, [x - 16, y + (da ? 0 : px)], [x - 16, y + S], da ? "20" : "20 − 1");
  if (da) { add(rechteck(x + S - px, y, px, px, { fill: FB, "fill-opacity": .3, stroke: FB, "stroke-width": 3 })); add(linie([x + S + 4, y + 4], [x + S + 40, y - 8], { stroke: FB, "stroke-width": 3 })); add(schrift([x + S + 48, y - 14], "1 fehlt", "t-z", "start")); }
  add(gross(schrift([x + (S + (t < 0 ? px : 0)) / 2, y + (S + px) / 2], t < 0 ? "19 · 21 = ?" : da ? "400 − 1" : "", t < 0 ? "" : "t-klein"), 38));
}
fast20($("c2"));
aufgabe($("a-1921"), { frage: "Wie viel ist 19 · 21?", einheit: "", wert: 399, dann: () => spiel($("c2"), 3000, t => fast20($("c2"), t)),
  ok: "19 · 21 ist so viel wie 21 · 19, also (20 + 1) · (20 − 1) = 20² − 1² = 400 − 1 = 399.",
  fehler: [{ wert: 400, text: "20 · 20 ist 400. Davon fehlt noch b², also 1 · 1." }, { wert: 401, text: "Bei der 3. binomischen Formel wird b² abgezogen." }, { wert: 361, text: "361 ist 19 · 19. Die andere Seite ist aber 21 lang." }, { wert: 441, text: "441 ist 21 · 21. Die andere Seite ist aber 19 lang." }, { wert: 380, text: "380 ist 20 · 19. Die lange Seite ist aber 21." }],
  sonst: "a ist hier 20, und b ist 1. Rechne a² − b².", hilfen: ["Vergleiche mit der Formel: a ist 20, und b ist 1.", "a² = 20 · 20 = 400 und b² = 1 · 1 = 1.", "400 − 1 = 399."] });

/* ---------- 6 Rückwärts ---------- */
/* x² und daneben ein Rechteck n · x. Es wird halbiert, die eine Hälfte legt sich oben an. X = gezeichnete Länge von x. t < 0: nicht geteilt */
function ergaenzen(svg, t, { n, X = 6, px, halb = n / 2, ecke = null, eckText = "", eckGr = halb, x = 90, streifen = "", oben = 0 }) {
  const S = X * px, B = n * px / 2, y = 20 + oben + B, add = leeren(svg, y + S + 62), u = t < 0 ? 0 : weich(t, 500, 1500), da = u === 1;
  const k = feld(add, [x, y, S, S], "A"); add(gross(schrift([x + S / 2, y + S / 2], "x²", "t-klein"))); mass(add, [x, y + S + 16], [x + S, y + S + 16], "x"); mass(add, [x - 16, y], [x - 16, y + S], "x");
  if (t < 0) { feld(add, [x + S, y, 2 * B, S], "R"); if (n === 10) for (const [p, q] of [[-14, S / 2 - 28], [S / 2 + 28, S + 6]]) add(linie([x + S + B, y + p], [x + S + B, y + q], { stroke: "var(--text)", "stroke-width": 4, "stroke-dasharray": "9 9" })); add(gross(schrift([x + S + B, y + S / 2], n + "x", "t-gross"))); mass(add, [x + S, y + S + 16], [x + S + 2 * B, y + S + 16], n + ""); }
  else {
    feld(add, [x + S, y, B, S], "R", .28); unterwegs(add, B, S, [x + S + 1.5 * B, y + S / 2, 1, 0], [x + S / 2, y - B / 2, 1, -90], u, "R", .28);
    mass(add, [x + S, y + S + 16], [x + S + B, y + S + 16], streifen); if (da) { mass(add, [x - 16, y - B], [x - 16, y], streifen); if (streifen !== "?") for (const p of [[x + S + B / 2, y + S / 2], [x + S / 2, y - B / 2]]) add(gross(schrift(p, streifen + "x", "t-gross"), 34)); }
    if (da) add(rechteck(x + S, y - B, B, B, { fill: "none", stroke: FB, "stroke-width": 4, "stroke-dasharray": "8 7" })); if (da && eckText === "?") add(gross(schrift([x + S + B / 2, y - B / 2], "?")));
  }
  return { add, x: x + S, y, B, k };
}
const R10 = { n: 10, px: 30 }; ergaenzen($("r1"), -1, R10);
kette($("a-r"), i => `<span class="t1">x²</span> + <span class="t3">10x</span> + ${kasten(i > 1 && "25", i === 1)} = (x + ${kasten(i > 0 && "5", i === 0)})²`, $("z-r"), [
  { frage: "Schritt 1 von 2: Wie breit ist jeder der beiden Streifen?", wert: 5, ok: "10 : 2 = 5. Beide Streifen sind 5 breit und x lang. Jetzt fehlt nur noch die lila Ecke.", dann: () => spiel($("r1"), 2400, t => ergaenzen($("r1"), t, { ...R10, streifen: "5", eckText: "?" })),
    fehler: [{ wert: 10, text: "10 ist das ganze Rechteck breit. Es wird in zwei gleiche Streifen geschnitten." }, { wert: 20, text: "Du hast verdoppelt. Beim Schneiden wird das Rechteck halbiert." }, { wert: 25, text: "25 brauchst du gleich. Gefragt ist zuerst, wie breit ein Streifen ist." }], sonst: "10 wird in zwei gleiche Teile geschnitten.", hilfen: ["Das blaue Rechteck ist 10 breit.", "Du schneidest es in zwei gleich breite Streifen: 10 : 2.", "10 : 2 = 5."] },
  { frage: "Schritt 2 von 2: Wie groß ist die Ecke, die zum ganzen Quadrat fehlt?", wert: 25, ok: "5 · 5 = 25. Das große Quadrat hat jetzt die Seite x + 5. Also: x² + 10x + 25 = (x + 5)².",
    dann: () => spiel($("r1"), 2200, t => { const g = ergaenzen($("r1"), 1e6, { ...R10, streifen: "5" }), u = weich(t, 400, 1000), q = misch([540, g.y + 20], [g.x, g.y - g.B], u); const r = feld(g.add, [...q, g.B, g.B], "E", .35); g.add(gross(schrift([q[0] + g.B / 2, q[1] + g.B / 2], "25", "t-z"))); blinkt(r, t, 1300); }),
    fehler: [{ wert: 10, text: "Du hast 5 · 2 gerechnet. Die Ecke ist 5 lang und 5 breit." }, { wert: 5, text: "5 ist die Breite der Ecke. Gefragt ist ihre Fläche." }, { wert: 100, text: "Du hast 10 · 10 gerechnet. Die Ecke ist aber nur so breit wie ein Streifen." }, { wert: 20, text: "20 ist der Weg um die Ecke herum. Gefragt ist die Fläche." }], sonst: "Die Ecke ist so breit wie ein Streifen und genauso hoch.", hilfen: ["Die Ecke ist 5 breit und 5 hoch.", "Ihre Fläche ist 5 · 5.", "5 · 5 = 25."] }]);

const R6 = { n: 6, X: 7.5, px: 30, x: 90, oben: 40 };
const allein = (add, p, s = 4 * 30) => { feld(add, [...p, s, s], "E", .3); add(gross(schrift([p[0] + s / 2, p[1] + s / 2], "16", "t-z"))); };
{ const g = ergaenzen($("r2"), -1, R6); allein(g.add, [560, 110]); }
auswahl($("a-probe"), { frage: "Hat der Professor recht?", dann: () => spiel($("r2"), 4000, t => { const g = ergaenzen($("r2"), t, { ...R6, streifen: "3" }); allein(g.add, misch([560, 110], [g.x, g.y - 4 * 30], weich(t, 2300, 1000))); }), antworten: [
  ["Ja. Am Ende steht 16, und das ist 4².", false, "Das reicht nicht. Mach die Probe mit dem mittleren Stück: Wie viele x hat (x + 4)²?"],
  ["Nein. (x + 4)² hat in der Mitte 8x, nicht 6x.", true, "Die Streifen sind 3 breit, denn 6 : 2 = 3. In die Lücke passt nur 3 · 3 = 9. Die 16 ist zu groß. Zu (x + 3)² gehört x² + 6x + 9."],
  ["Nein. (x + 4)² hat in der Mitte 4x, nicht 6x.", false, "Nein stimmt. Aber es sind zwei Streifen mit je 4x. Wie viele x sind das zusammen?"]] });

/* ---------- 7 Üben ---------- */
const A2 = t => `<span class="t1">${t}</span>`, B2 = t => `<span class="t2">${t}</span>`, S2 = t => `<span class="t3">${t}</span>`, svg7 = $("s7");
const minusBild = (a, b, t, extra = {}) => wegnehmen(svg7, t, { a, b, neu: `${a} − ${b}`, ...extra });
const ARTEN = {
  plus() { // geführt, zwei Schritte
    const n = wuerfel([6, 7, 8, 9]), bild = txt => teile(svg7, { w: [n * 1.5, n], px: 300 / (2.5 * n), unten: ["x", n + ""], txt: { A: "x²", ...txt } });
    return { was: `Schreib (x + ${n})² ohne Klammer. x ist im Bild irgendeine Länge.`, bild: () => bild({ R: "?", T: "?" }), zeile: i => `(x + ${n})² = ${A2("x²")} + ${kasten(i > 0 && 2 * n, i === 0)}${S2("x")} + ${kasten(i > 1 && n * n, i === 1)}`, schritte: [
      { frage: "Schritt 1 von 2: Welche Zahl steht vor dem x? Zähl beide blauen Streifen zusammen.", wert: 2 * n, ok: `2 · ${n} = ${2 * n}, also ${2 * n}x.`, dann: () => bild({ R: n + "x", T: n + "x", E: "?" }), fehler: [{ wert: n, text: `${n}x hat nur ein Streifen. Es sind zwei.` }, { wert: n * n, text: "Das ist die Ecke. Gefragt sind die Streifen." }], sonst: `Ein Streifen ist x lang und ${n} breit. Es sind zwei.`, hilfen: [`Ein Streifen ist x lang und ${n} breit, also ${n}x.`, `Es sind zwei Streifen: 2 · ${n} = ${2 * n}.`] },
      { frage: "Schritt 2 von 2: Welche Zahl steht am Ende?", wert: n * n, ok: `${n} · ${n} = ${n * n}. Also (x + ${n})² = x² + ${2 * n}x + ${n * n}.`, dann: () => bild({ R: n + "x", T: n + "x", E: n * n + "" }), fehler: [{ wert: 2 * n, text: `Du hast ${n} · 2 gerechnet. ${n}² heißt aber ${n} · ${n}.` }, { wert: n, text: `Die Ecke ist ${n} lang und ${n} breit.` }], sonst: `Die Ecke ist ${n} lang und ${n} breit.`, hilfen: [`Die Ecke ist ein Quadrat mit der Seite ${n}.`, `${n} · ${n} = ${n * n}.`] }] };
  },
  rueck() {
    const n = wuerfel([6, 7, 8, 9, 10]), m = 2 * n, q = n * n, gr = { w: [n * 1.5, n], px: 300 / (2.5 * n) }, bild = s => teile(svg7, { ...gr, unten: ["x", s], txt: { A: "x²", E: q + "" } });
    return { was: `Schreib x² + ${m}x + ${q} als Quadrat. Die beiden Streifen haben zusammen ${m}x.`, bild: () => bild("?"), zeile: i => `${A2("x²")} + ${S2(m + "x")} + ${B2(q)} = (x + ${kasten(i > 0 && n, i === 0)})²`, schritte: [
      { frage: "Welche Zahl steht in der Klammer?", wert: n, ok: `${m} : 2 = ${n}, und ${n} · ${n} = ${q}. Beides passt.`, dann: () => bild(n + ""), fehler: [{ wert: m, text: `${m}x haben beide Streifen zusammen. Wie breit ist einer?` }, { wert: q, text: `${q} ist die Fläche der Ecke. Wie lang ist ihre Seite?` }, { wert: q / 2, text: `Du hast ${q} halbiert. Halbiere die Zahl vor dem x.` }], sonst: `Zwei gleiche Streifen haben zusammen ${m}x. Wie breit ist einer?`, hilfen: [`Zwei Streifen haben zusammen ${m}x. Einer hat die Hälfte.`, `${m} : 2 = ${n}.`, `Probe mit der Ecke: ${n} · ${n} = ${q}. Es passt, die Zahl ist ${n}.`] }] };
  },
  kopf() {
    const plus = Math.random() < .5, z = wuerfel([30, 40, 50]), b = wuerfel([1, 2]), a = plus ? z : z, zahlen = plus ? a + b : a - b, w = zahlen ** 2, v = plus ? "+" : "−", px = 300 / (a + (plus ? b : 0));
    const bild = l => plus ? duenn(svg7, { a, b, px, mittelText: l }) : duennMinus(svg7, { a, b, rest: l });
    return { was: `${zahlen} ist ${a} ${v} ${b}. Rechne ohne Taschenrechner.`, bild: () => bild(zahlen + "² = ?"), zeile: i => `${zahlen}² = (${a} ${v} ${b})² = ${kasten(i > 0 && w, i === 0)}`, schritte: [
      { frage: `Wie viel ist ${zahlen}²?`, wert: w, ok: `${a * a} ${v} ${2 * a * b} + ${b * b} = ${w}.`, dann: () => bild(w + ""), fehler: [{ wert: a * a + b * b, text: `Du hast nur ${a}² und ${b}² gerechnet. Es fehlen die beiden Streifen.` }, { wert: a * a - b * b, text: "Die beiden Streifen fehlen, und die Ecke kommt am Ende dazu." }, { wert: plus ? a * a + a * b + b * b : a * a - a * b + b * b, text: "Du hast nur einen Streifen gerechnet. Es sind zwei." }, { wert: a * a - 2 * a * b - b * b, text: `Die Ecke wird nicht abgezogen. Sie steckt in beiden Streifen, also kommt ${b * b} wieder dazu.` }, { wert: 2 * zahlen, text: `${zahlen}² heißt ${zahlen} · ${zahlen}, nicht mal 2.` }],
        sonst: `a ist ${a}, und b ist ${b}. Nimm die ${plus ? 1 : 2}. binomische Formel.`, hilfen: [`${a} · ${a} = ${a * a}.`, `Zwei Streifen: 2 · ${a} · ${b} = ${2 * a * b}. ${plus ? "Sie kommen dazu." : "Sie werden abgezogen."}`, `Die Ecke kommt dazu: ${b} · ${b} = ${b * b}. Also ${a * a} ${v} ${2 * a * b} + ${b * b} = ${w}.`] }] };
  },
  minus() {
    const n = wuerfel([6, 7, 8, 9]);
    return { was: `Schreib (x − ${n})² ohne Klammer. x ist im Bild irgendeine Länge.`, bild: () => minusBild("x", n + "", -1), zeile: i => `(x − ${n})² = ${A2("x²")} − ${kasten(i > 0 && 2 * n, i === 0)}${S2("x")} + ${B2(n * n)}`, schritte: [
      { frage: "Welche Zahl fehlt vor dem x?", wert: 2 * n, ok: `Zwei Streifen mit je ${n}x: 2 · ${n} = ${2 * n}.`, dann: () => minusBild("x", n + "", 1e6, { s1: n + "x", e: n * n + "", konto: KONTO("x²", n + "x", n * n + "") }), fehler: [{ wert: n, text: `${n}x hat nur ein Streifen. Du ziehst zwei ab.` }, { wert: -2 * n, text: `${2 * n} stimmt. Das Minus steht schon da, tipp nur die Zahl ein.` }, { wert: n * n, text: "Das ist die Ecke. Gefragt sind die Streifen." }], sonst: `Ein Streifen ist x lang und ${n} breit. Es sind zwei.`, hilfen: [`Ein Streifen ist x lang und ${n} breit, also ${n}x.`, `Es sind zwei Streifen: 2 · ${n} = ${2 * n}.`] }] };
  },
  ecke() {
    const n = wuerfel([4, 6, 7, 8, 9]), m = 2 * n, gr = { w: [n * 1.5, n], px: 300 / (2.5 * n) }, bild = (s, e) => teile(svg7, { ...gr, unten: ["x", s], txt: { A: "x²", E: e } });
    return { was: `Die beiden Streifen haben zusammen ${m}x. Welche Ecke macht daraus ein ganzes Quadrat?`, bild: () => bild("", "?"), zeile: i => `${A2("x²")} + ${S2(m + "x")} + ${kasten(i > 0 && n * n, i === 0)}`, schritte: [
      { frage: "Welche Zahl fehlt am Ende?", wert: n * n, ok: `${m} : 2 = ${n}, und ${n} · ${n} = ${n * n}. Also x² + ${m}x + ${n * n} = (x + ${n})².`, dann: () => bild(n + "", n * n + ""), fehler: [{ wert: n, text: `${n} ist die Breite der Ecke. Gefragt ist ihre Fläche.` }, { wert: m * m, text: `Du hast ${m} · ${m} gerechnet. Ein Streifen ist aber nur halb so breit.` }, { wert: m, text: `Halbiere ${m} zuerst. Dann mal sich selbst.` }], sonst: `Wie breit ist ein Streifen? Die Ecke ist genauso breit und genauso hoch.`, hilfen: [`Zwei Streifen haben zusammen ${m}x. Jeder ist also ${m} : 2 = ${n} breit.`, `Die Ecke ist ${n} breit und ${n} hoch.`, `${n} · ${n} = ${n * n}.`] }] };
  },
  dritte() {
    const n = wuerfel([3, 4, 5, 6, 7, 8, 9]), bild = (u, i) => umlegen(svg7, u, { a: 8, b: 2.4, px: 40, ecke: i, txt: { unten: `x + ${n}`, links: `x − ${n}` } });
    return { was: `Schreib (x + ${n}) · (x − ${n}) ohne Klammern. Das orange Rechteck ist so groß wie x² ohne die lila Ecke.`, bild: () => bild(1, "?"), zeile: i => `(x + ${n}) · (x − ${n}) = ${A2("x²")} − ${kasten(i > 0 && n * n, i === 0)}`, schritte: [
      { frage: "Welche Zahl fehlt?", wert: n * n, ok: `${n} · ${n} = ${n * n}. In der Mitte bleibt nichts übrig, denn + ${n}x und − ${n}x heben sich auf.`, dann: () => bild(1, n * n + ""), fehler: [{ wert: 2 * n, text: `Du hast ${n} · 2 gerechnet. ${n}² heißt aber ${n} · ${n}.` }, { wert: n, text: `Abgezogen wird das Quadrat: ${n} · ${n}.` }, { wert: -n * n, text: `${n * n} stimmt. Das Minus steht schon da, tipp nur die Zahl ein.` }], sonst: `a ist x, und b ist ${n}. Rechne b².`, hilfen: [`Nimm die 3. binomische Formel: a ist x, und b ist ${n}.`, `Abgezogen wird b²: ${n} · ${n} = ${n * n}.`] }] };
  },
  vielfach() {
    const k = wuerfel([3, 4, 5]), n = wuerfel([2, 3, 4, 6].filter(v => v !== k)), kk = k * k, m = 2 * k * n, bild = txt => teile(svg7, { w: [6, 3], px: 34, unten: [k + "x", n + ""], txt });
    return { was: `Schreib (${k}x + ${n})² ohne Klammer. a ist hier ${k}x. x ist im Bild irgendeine Länge.`, bild: () => bild({ A: "?" }), zeile: i => `(${k}x + ${n})² = ${kasten(i > 0 && kk, i === 0)}${A2("x²")} + ${kasten(i > 1 && m, i === 1)}${S2("x")} + ${B2(n * n)}`, schritte: [
      { frage: `Schritt 1 von 2: Rechne (${k}x)². Welche Zahl steht vor dem x²?`, wert: kk, ok: `${k}x · ${k}x = ${kk}x².`, dann: () => bild({ A: kk + "x²", R: "?", T: "?" }), fehler: [{ wert: k, text: `Die ${k} wird auch quadriert: ${k}x · ${k}x.` }, { wert: 2 * k, text: `Du hast ${k} · 2 gerechnet. Rechne ${k} · ${k}.` }], sonst: `Rechne ${k}x · ${k}x.`, hilfen: [`(${k}x)² heißt ${k}x · ${k}x.`, `${k} · ${k} = ${kk}, also ${kk}x².`] },
      { frage: "Schritt 2 von 2: Welche Zahl steht vor dem x? Zähl beide blauen Streifen zusammen.", wert: m, ok: `Ein Streifen hat ${k}x · ${n} = ${k * n}x, zwei haben ${m}x.`, dann: () => bild({ A: kk + "x²", R: k * n + "x", T: k * n + "x", E: n * n + "" }), fehler: [{ wert: k * n, text: `${k * n}x hat nur ein Streifen. Es sind zwei.` }, { wert: 2 * n, text: `Ein Streifen ist ${k}x lang, nicht nur x.` }], sonst: `Ein Streifen ist ${k}x lang und ${n} breit. Es sind zwei.`, hilfen: [`Ein Streifen ist ${k}x lang und ${n} breit, also ${k * n}x.`, `Es sind zwei Streifen: 2 · ${k * n} = ${m}.`] }] };
  }
};
/* Quadrat mit Seite a (außen), ein dünner Rand b fällt oben und rechts weg, übrig bleibt innen a − b */
function duennMinus(svg, { a, b, rest = "19² = ?", fertig = false }) {
  const S = 300, B = Math.max(6, S * b / a), K = S - B, x = 130, y = 56, add = leeren(svg, y + S + 62), i = `${a - b}`;
  add(rechteck(x, y + B, K, K, { fill: "var(--text)", "fill-opacity": .07, stroke: "var(--text)", "stroke-width": 3 })); feld(add, [x, y, S, B], "T", .3, { "stroke-width": 1.5 }); feld(add, [x + K, y, B, S], "R", .3, { "stroke-width": 1.5 });
  mass(add, [x - 16, y], [x - 16, y + S], a + ""); mass(add, [x, y + S + 16], [x + S, y + S + 16], a + "");
  massAussen(add, [x + 18, y + B + 6], [x + 18, y + S - 34], i).setAttribute("y", y + S * .68); massAussen(add, [x + 34, y + S - 18], [x + K - 6, y + S - 18], i);
  add(linie([x + S + 40, y + S / 2], [x + S - B / 2, y + S / 2], { stroke: FS, "stroke-width": 3 })); add(schrift([x + S + 48, y + S / 2], `${b} weg`, "t-gross", "start")); add(linie([x + S * .4, 40], [x + S * .4, y + B / 2], { stroke: FS, "stroke-width": 3 })); add(schrift([x + S * .4, 22], `${b} weg`, "t-gross"));
  add(gross(schrift([x + K / 2 + 16, y + S * .42], rest), 40));
  if (fertig) { add(linie([x + S + 30, 26], [x + S - B / 2, y + B / 2], { stroke: FB, "stroke-width": 3 })); feld(add, [x + K, y, B, B], "E", .8); add(schrift([x + S + 38, 22], "+ 1", "t-z", "start")); }
  return add;
}
const PLAN = ["plus", "rueck", "kopf", "minus", "ecke", "dritte", "vielfach"];
let richtig = 0, nr = 0, akt = null, soll = 0;
function ueben() {
  let a; do a = ARTEN[PLAN[nr] || wuerfel(PLAN)](); while (akt && a.zeile(0) === akt.zeile(0)); akt = a; nr++;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was; svg7.setAttribute("aria-label", "Zeichnung zur Aufgabe: " + a.was); a.bild();
  let verraten = false;
  const schritte = a.schritte.map((s, i) => ({ ...s, offen: true, fehler: s.fehler.filter((f, k, alle) => f.wert !== s.wert && !alle.slice(0, k).some(g => g.wert === f.wert)),
    dann: (v, stufe) => {
      if (stufe >= s.hilfen.length) verraten = true; s.dann && s.dann(); if (i < a.schritte.length - 1) { soll = a.schritte[i + 1].wert; return; }
      if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
    } }));
  soll = a.schritte[0].wert; kette($("a-ueben"), a.zeile, $("ueb-zeile"), schritte);
}
$("ueb-neu").onclick = () => { ueben(); svg7.scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn ---------- */
const E19 = { a: 20, b: 1 }; duennMinus($("e1"), E19); duennMinus($("e2"), E19);
erwisch([["19 ist 20 − 1. Also ist 19² = (20 − 1)².", "Diese Zeile stimmt. 20 − 1 = 19."], ["Das große Quadrat: 20² = 400.", "Diese Zeile stimmt. 20 · 20 = 400."], ["Zwei Streifen, jeder 20 lang und 1 breit: 2 · 20 · 1 = 40. Die ziehe ich ab.", "Diese Zeile stimmt. Beide Streifen fallen weg."], ["Die Ecke: 1² = 1. Die ziehe ich ab.", null], ["19² = 400 − 40 − 1 = 359.", "Falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 4: "Die Ecke: 1² = 1. Die kommt einmal wieder dazu.", 5: "" }, tipp: "Denk an die Ecke. In wie vielen Streifen steckt sie?", ok: "Die Ecke steckt in beiden Streifen, ist also schon zweimal abgezogen. Sie muss einmal wieder dazukommen." });
aufgabe($("a-erwisch"), { frage: "Wie viel ist 19²?", einheit: "", wert: 361, dann: () => duennMinus($("e2"), { ...E19, rest: "361", fertig: true }), ok: "400 − 40 + 1 = 361.",
  fehler: [{ wert: 359, text: "Das ist sein Ergebnis. Die Ecke kommt am Ende dazu." }, { wert: 360, text: "Fast. Die Ecke fehlt noch: Sie wurde zweimal abgezogen und kommt einmal dazu." }, { wert: 399, text: "Du hast 20² − 1² gerechnet. Es fallen aber zwei ganze Streifen weg." }, { wert: 401, text: "Du hast 20² + 1² gerechnet. Die beiden Streifen musst du noch abziehen." }, { wert: 381, text: "Du hast nur einen Streifen abgezogen. Es sind zwei." }, { wert: 38, text: "Du hast 19 · 2 gerechnet. 19² heißt aber 19 · 19." }],
  sonst: "Rechne: großes Quadrat minus zwei Streifen plus Ecke.", hilfen: ["Das große Quadrat: 20 · 20 = 400.", "Zwei Streifen, 20 lang und 1 breit: 2 · 20 · 1 = 40. Also 400 − 40 = 360.", "Die Ecke kommt wieder dazu: 360 + 1 = 361."] });
szeneNetz();
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-ganz", { satz: "„20 m² ohne Netz. Das haben die Hühner schneller gerechnet als ich.“" });
nachHilfe("a-21", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„Ich habe die Ecke dreimal abgeschnitten. Es gab sie nur einmal.“" });
starten();

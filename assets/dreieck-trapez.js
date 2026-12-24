"use strict";
/* Lektion Dreieck, Parallelogramm, Trapez: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: Grundseite (und a beim Trapez) blau, Höhe rot, zweite parallele Seite c lila, Fläche gelb, das bewegte Stück orange. Alle Zeichnungen sind maßstäblich. */
const GELB = "var(--fl-bild)", HD = "var(--hd)", BLAU = "var(--gross)", LILA = "var(--z)", ORANGE = "var(--klein)", GRAU = "var(--leise)", TEXT = "var(--text)";
const fest = t => t.replace(/\b([A-Zacghx]) = (?=\S)/g, "$1\u00a0=\u00a0").replace(/ ([·:]) (?=\S)/g, "\u00a0$1\u00a0").replace(/(\d) (?=(?:cm|m)(?:²|\b))/g, "$1\u00a0");
const vieleck = (ps, attr) => el("polygon", { points: punkte(ps), "stroke-linejoin": "round", ...attr });
const weg = (d, attr) => el("path", { d, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round", ...attr });
const mitte = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const drehUm = (p, m, grad) => { const w = grad * Math.PI / 180, x = p[0] - m[0], y = p[1] - m[1]; return [m[0] + x * Math.cos(w) - y * Math.sin(w), m[1] + x * Math.sin(w) + y * Math.cos(w)]; };

/* ---------- Zeichenfläche ---------- */
/* Punkte in den Einheiten der Aufgabe, y nach oben. passt: Ecken, die ins Bild müssen. P: Aufgabe → Bild. */
function feld(svg, passt, { dreh = 0, b = 480, h = 240, oben = 50, unten = 76 } = {}) {
  const r = p => drehUm(p, [0, 0], dreh), q = passt.map(r), xs = q.map(p => p[0]), ys = q.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const m = Math.min(b / (x1 - x0), h / (y1 - y0)), H = Math.round(oben + (y1 - y0) * m + unten);
  svg.setAttribute("viewBox", `0 0 720 ${H}`); svg.replaceChildren();
  const P = p => { const s = r(p); return [360 + (s[0] - (x0 + x1) / 2) * m, oben + (y1 - s[1]) * m]; };
  return { add: e => (svg.append(e), e), P, m, H };
}
const flaeche = (add, ps, f = GELB, deck = .4, rand = TEXT, dick = 4) => add(vieleck(ps, { fill: f, "fill-opacity": deck, stroke: rand, "stroke-width": dick }));
const kante = (add, p, q, f, dick = 7) => add(linie(p, q, { stroke: f, "stroke-width": dick }));
function karos(add, P, x0, x1, y0, y1) {
  const s = { stroke: GRAU, "stroke-width": 1.5, opacity: .55 };
  for (let x = x0; x <= x1; x++) add(linie(P([x, y0]), P([x, y1]), s)); for (let y = y0; y <= y1; y++) add(linie(P([x0, y]), P([x1, y]), s));
}
/* Rechter Winkel bei R zwischen den Richtungen nach p und q */
function rechterWinkel(add, R, p, q, r = 24) {
  const e = z => { const l = Math.hypot(z[0] - R[0], z[1] - R[1]); return [(z[0] - R[0]) / l * r, (z[1] - R[1]) / l * r]; }, a = e(p), b = e(q);
  return add(weg(`M${R[0] + a[0]} ${R[1] + a[1]}L${R[0] + a[0] + b[0]} ${R[1] + a[1] + b[1]}L${R[0] + b[0]} ${R[1] + b[1]}`, { stroke: TEXT, "stroke-width": 3 }));
}
/* Text neben einer Strecke, auf der Seite, die von M weg zeigt */
function neben(add, p, q, t, M, kl = "", ab = 26) {
  const o = mitte(p, q), l = Math.hypot(q[0] - p[0], q[1] - p[1]); let n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; if ((o[0] - M[0]) * n[0] + (o[1] - M[1]) * n[1] < 0) n = n.map(v => -v);
  const d = ab + Math.abs(n[0]) * String(t).length * 8; return add(schrift([o[0] + n[0] * d, o[1] + n[1] * d], t, kl));
}
/* Maßlinie, um ab verschoben, der Text steht weiter außen */
function mass(add, p, q, t, ab, kl = "", farbe = TEXT) {
  const l = Math.hypot(...ab), n = [ab[0] / l, ab[1] / l], v = r => [r[0] + ab[0], r[1] + ab[1]], s = { stroke: farbe, "stroke-width": 5 }; p = v(p); q = v(q);
  add(linie(p, q, s)); for (const r of [p, q]) add(linie([r[0] - n[0] * 9, r[1] - n[1] * 9], [r[0] + n[0] * 9, r[1] + n[1] * 9], { ...s, "stroke-width": 3 }));
  return add(schrift([(p[0] + q[0]) / 2 + n[0] * 18, (p[1] + q[1]) / 2 + n[1] * 30], t, kl, n[0] > .4 ? "start" : n[0] < -.4 ? "end" : "middle"));
}
/* Höhe von oben nach fuss, mit rechtem Winkel zur Richtung hin. Der Text steht auf der Seite von hin (seit = 1) oder gegenüber (−1). */
function hoehe(add, oben, fuss, hin, t, { seit = 1, dick = 6, bei = .5 } = {}) {
  // bei: so weit oben steht der Text (0 = am Fuß)
  const e = kante(add, fuss, oben, HD, dick); rechterWinkel(add, fuss, oben, hin);
  if (!t) return { e };
  const l = Math.hypot(hin[0] - fuss[0], hin[1] - fuss[1]), n = [(hin[0] - fuss[0]) / l * seit, (hin[1] - fuss[1]) / l * seit], o = misch(fuss, oben, bei), d = 18 + Math.abs(n[0]) * String(t).length * 8 + Math.abs(n[1]) * 10;
  return { e, text: add(schrift([o[0] + n[0] * d, o[1] + n[1] * d - 4 * Math.abs(n[0])], t, "t-hd")) };
}
const spaet = (e, t, ab) => { e.setAttribute("opacity", weich(t, ab, 400)); return e; };

/* ---------- Aufgaben ---------- */
const frag = (ziel, o) => { const tol = o.tol ?? .01, l = o.fehler || []; aufgabe(ziel, { ...o, tol, frage: fest(o.frage), ok: fest(o.ok || ""), hilfen: o.hilfen.map(fest), sonst: typeof o.sonst === "function" ? n => fest(o.sonst(n)) : fest(o.sonst),
  fehler: l.filter((f, i) => Math.abs(f.wert - o.wert) > 2 * tol && !l.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 2 * tol)).map(f => ({ ...f, text: fest(f.text) })) }); };
/* Aufgabe in Schritten. Wer gleich das Endergebnis eintippt, ist fertig. nach: was nach einem Zwischenschritt passiert */
function schritte(ziel, liste, i = 0) {
  const s = liste[i], ende = liste[liste.length - 1], frage = liste.length > 1 ? `Schritt ${i + 1} von ${liste.length}: ${s.frage}` : s.frage; ziel.dataset.soll = s.wert;
  if (i === liste.length - 1) return frag(ziel, { ...s, frage });
  frag(ziel, { ...s, frage, offen: true, dann: () => { s.nach && s.nach(); schritte(ziel, liste, i + 1); ziel.querySelector("input").focus({ preventScroll: true }); inSicht(ziel); } });
  ziel.querySelector("form").addEventListener("submit", ev => {
    const t = ziel.querySelector("input").value, n = lies(t); if (nahe(n, s.wert, .01) || !nahe(n, ende.wert, .01)) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); for (let j = i; j < liste.length - 1; j++) liste[j].nach && liste[j].nach();
    schritte(ziel, liste, liste.length - 1); ziel.querySelector("input").value = t; ziel.querySelector("form").requestSubmit(); }, true);
}
/* Auswahl vor der Rechnung auf derselben Seite: Danach kommt noch eine Aufgabe, darum gilt die Seite noch nicht als fertig. */
function vorfrage(ziel, { frage, antworten, dann }) {
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`; const aus = ziel.querySelector(".antwort");
  for (const [t, stimmt, rueck] of antworten) { const b = document.createElement("button"); b.type = "button"; b.textContent = fest(t); ziel.querySelector(".auswahl").append(b);
    b.onclick = () => { if (stimmt) return dann(); aus.className = "antwort hinweis"; aus.innerHTML = `<p>${fest(rueck)}</p>`; inSicht(aus); }; }
}
const wahl = (id, frage, antworten, dann) => auswahl($(id), { frage: fest(frage), antworten: antworten.map(([t, s, r]) => [fest(t), s, fest(r)]), dann });
const heft = (id, zeilen) => { $(id).innerHTML = heftSchritte(zeilen.map(z => z.map(fest))); };

/* ---------- Figuren mit Bewegung ---------- */
/* Parallelogramm, Grundseite g, Höhe h, oben um v verschoben. u: so weit ist das linke Dreieck schon gewandert (1 = Rechteck). */
function para(svg, { g, h, v }, { u = 0, schnitt = u > 0, text = {}, karo = false, platz = g + v, hoch = 220, t = 1e6, malen = null } = {}) {
  const { add, P, m, H } = feld(svg, [[0, 0], [platz, h]], { h: hoch, unten: text.g ? 76 : 24, oben: 26 }), x = u * g;
  if (karo) karos(add, P, 0, platz, 0, h);
  if (malen) malen(add, P, m, H);
  if (schnitt) { flaeche(add, [[v, 0], [g, 0], [g + v, h], [v, h]].map(P)); flaeche(add, [[x, 0], [x + v, 0], [x + v, h]].map(P), ORANGE, .45); }
  else flaeche(add, [[0, 0], [g, 0], [g + v, h], [v, h]].map(P));
  let hh = null; if (text.h) hh = hoehe(add, P([v, h]), P([v, 0]), P([g, 0]), text.h);
  if (text.s) neben(add, P([x, 0]), P([x + v, h]), text.s, P([x + v, 0]));
  let gg = null; if (text.g) gg = mass(add, P([u * v, 0]), P([g + u * v, 0]), text.g, [0, 18], "t-gross", BLAU);
  return { add, P, m, H, gg, hh };
}
/* Figur und ihr Zwilling, der um die Mitte einer Seite gedreht ist. ps: Ecken, die Seite geht von ps[i] nach ps[i + 1]. */
const zwilling = (ps, w, i = 1) => { const M = mitte(ps[i], ps[(i + 1) % ps.length]); return ps.map(p => drehUm(p, M, -w)); };

/* ---------- 1 Der Rasen ---------- */
const ERDE = "#a9805a", GRAS = "#5fae45", GRASD = "#3f8a2c", KIES = "#e9dfc6";
/* Die Rasenfläche von oben: a = 12 m, c = 6 m, h = 4 m, schräge Kante 5 m. bahnen: so viele Bahnen (je 1 m breit) liegen schon. rest: grüne Reste vom 60-m²-Rechteck */
const BEET = [[0, 0], [12, 0], [9, 4], [3, 4]];
function rasen(svg, { bahnen = 0, text = {}, kasten = false, rest = 0, ergebnis = null } = {}) {
  const { add, P, m, H } = feld(svg, [[0, 0], [12, kasten ? 5 : 4]], { b: 500, h: 240, oben: kasten ? 100 : 62, unten: 78 });
  svg.insertBefore(el("rect", { width: 720, height: H, fill: KIES }), null); flaeche(add, BEET.map(P), ERDE, 1, "#6d4c31", 4);
  if (bahnen) { const id = svg.id + "-form", c = el("clipPath", { id }); c.append(vieleck(BEET.map(P), {})); add(c); const g = add(el("g", { "clip-path": `url(#${id})` }));
    for (let i = 0; i < 4; i++) { const u = Math.min(Math.max(bahnen - i, 0), 1), o = P([0, i + 1]); if (u) g.append(el("rect", { x: o[0], y: o[1], width: 12 * m * u, height: m + .5, fill: i % 2 ? GRAS : "#6fbd54" })); }
    add(vieleck(BEET.map(P), { fill: "none", stroke: GRASD, "stroke-width": 4 })); }
  if (kasten) { const k = [[0, 0], [12, 0], [12, 5], [0, 5]].map(P);
    if (rest) for (const s of [[[0, 0], [3, 4], [9, 4], [12, 0], [12, 5], [0, 5]]]) add(vieleck(s.map(P), { fill: GRAS, "fill-opacity": .75 * rest }));
    add(vieleck(k, { fill: "none", stroke: "#24221f", "stroke-width": 3, "stroke-dasharray": "12 9" })); }
  if (text.a) mass(add, P([0, 0]), P([12, 0]), text.a, [0, 18], "t-gross", BLAU);
  if (text.s) kasten ? add(schrift(P([.98, 3.05]), text.s)) : neben(add, P([0, 0]), P([3, 4]), text.s, P([4, 0]), "", 22);
  if (text.c) { kante(add, P([3, 4]), P([9, 4]), LILA); add(schrift([P([6, 4])[0], P([6, 4])[1] - 24], text.c, "t-z")); }
  if (text.h) hoehe(add, P([4, 4]), P([4, 0]), P([9, 0]), text.h);
  if (ergebnis) add(schrift(P(kasten ? [6, 2] : [7.6, 2]), ergebnis)); if (rest === 1) add(schrift(P([6, 4.5]), "zu viel"));
  return { add, P };
}
const spricht = (blase, t) => { blase.innerHTML = `<small>Professor Daumen:</small> ${t}`; blase.hidden = false; };
const profBei = (g, x, y, sx, w = 0, gr = 1.5, wie = "steht") => { const p = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) rotate(${w}) scale(${gr * sx} ${gr})` }); p.innerHTML = profBild(wie); g.append(p); return p; };
/* Über jedem Bild ist Platz für die Denkblase */
const RASEN_BLASE = { x: 10, y: -208, b: 600, h: 256, kopf: [560, 196] }, RASEN_ENDE = { ...RASEN_BLASE, kopf: [352, 262] };
const wieVielRasen = g => { const Q = ([a, b]) => [300 + a * 18, -58 - b * 18 * 1.05], add = e => (g.append(e), e); add(el("circle", { cx: 116, cy: -100, r: 42, fill: ERDE, stroke: GRAS, "stroke-width": 11 })); for (const r of [27, 14]) add(el("circle", { cx: 116, cy: -100, r, fill: "none", stroke: GRAS, "stroke-width": 5 })); denkText(g, 120, -28, "? m²", 44, DENKFRAGE); denkPfeil(g, [178, -96], [222, -96]);
  add(vieleck(BEET.map(Q), { fill: ERDE, stroke: "#6d4c31", "stroke-width": 4 })); add(linie(Q([0, 0]), Q([12, 0]), { stroke: "#1259a8", "stroke-width": 7 })); add(linie(Q([0, 0]), Q([3, 4]), { stroke: "#24221f", "stroke-width": 7 })); denkText(g, 408, -28, "12 m", 40, "#1259a8"); denkText(g, 288, -124, "5 m", 40); };
const zuVielRasen = g => { const Q = ([a, b]) => [70 + a * 18, -58 - b * 18 * 1.05], add = e => (g.append(e), e); // sein Denkfehler: das Rechteck um die Fläche herum
  add(vieleck([[0, 0], [12, 0], [12, 5], [0, 5]].map(Q), { fill: GRAS, "fill-opacity": .45, stroke: GRASD, "stroke-width": 4, "stroke-dasharray": "10 7" })); add(vieleck(BEET.map(Q), { fill: ERDE, stroke: "#6d4c31", "stroke-width": 4 })); denkText(g, 430, -92, "60 m²", 62, "#b84a00"); };
/* Film, Bild 1: Der Professor steht neben der Tafel mit seiner Skizze. mess: so viel von der schrägen Kante ist schon gemessen. kipp: Er stellt die schräge Kante in Gedanken gerade hin (0 bis 1). Daraus wird sein Rechteck, 12 m mal 5 m */
function skizze(svg, { mess = 1, kipp = 0, rechnung = false }) {
  svg.setAttribute("viewBox", "0 0 720 470"); svg.replaceChildren(); const add = e => (svg.append(e), e), P = ([x, y]) => [70 + x * 33, 266 - y * 33];
  add(el("rect", { width: 720, height: 390, fill: "#cdeafc" })); add(el("rect", { y: 390, width: 720, height: 80, fill: KIES }));
  for (const x of [130, 400]) add(linie([x, 330], [x + (x < 200 ? -30 : 30), 440], { stroke: "#7a4b2a", "stroke-width": 12 }));
  add(el("rect", { x: 22, y: 70, width: 484, height: 268, rx: 8, fill: "#fff", stroke: "#7a4b2a", "stroke-width": 10 }));
  if (rechnung) add(vieleck([[0, 0], [12, 0], [12, 5], [0, 5]].map(P), { fill: GRAS, "fill-opacity": .45, stroke: GRASD, "stroke-width": 5, "stroke-dasharray": "14 9" }));
  flaeche(add, BEET.map(P), ERDE, .8, "#6d4c31", 4); mass(add, P([0, 0]), P([12, 0]), "12 m", [0, 16], "t-gross", BLAU);
  if (mess) { const w = Math.atan2(4, 3) + (Math.PI / 2 - Math.atan2(4, 3)) * kipp, b = [5 * mess * Math.cos(w), 5 * mess * Math.sin(w)]; kante(add, P([0, 0]), P(b), "#24221f", 9); if (mess === 1) add(schrift([66 + 52 * kipp, (P([0, 0])[1] + P(b)[1]) / 2 - 8], "5 m")); }
  if (rechnung) add(schrift(P([6.4, 1.9]), "12 · 5 = 60"));
  profBei(svg, 610, 436, 1, 0, 1.5, ["steht", { arm: [100, 112] }]); svg.querySelectorAll("text").forEach(e => { e.style.fontSize = "34px"; }); denkRaum(svg, 214, "#cdeafc");
}
/* Film, Bild 2: von der Seite. Der Rasen kommt von der Rolle. x: wo der Professor steht. Fläche bis 640, dann Kies, Teich von 900 bis 1300. */
const TEICH = { m: 1100, r: 200, y: 392 }, BODEN = 380;
function rollen(svg, x, { sinkt = 0, ente = 0, spritz = 0 } = {}) {
  svg.setAttribute("viewBox", "0 0 720 470"); svg.replaceChildren(); const w = el("g", { transform: `translate(${-Math.min(Math.max(x - 260, 0), 740)} 0)` }), add = e => (w.append(e), e);
  svg.append(el("rect", { width: 720, height: 470, fill: "#cdeafc" })); svg.append(w);
  for (const [a, b] of [[60, 90], [330, 60], [760, 80], [1030, 60], [1330, 90]]) add(el("ellipse", { cx: a, cy: BODEN - 30, rx: b, ry: 60, fill: "#a9d3a0" }));
  add(el("rect", { x: -50, y: BODEN, width: 690, height: 100, fill: ERDE })); add(el("rect", { x: 640, y: BODEN, width: 900, height: 100, fill: KIES }));
  add(el("rect", { x: 634, y: BODEN - 16, width: 14, height: 34, rx: 4, fill: "#8b8b8b" }));
  add(el("ellipse", { cx: TEICH.m, cy: TEICH.y, rx: TEICH.r, ry: 26, fill: "#4a9ad0" }));
  const rand = x + 118, R = 74 - 26 * Math.min(Math.max((x - 120) / 960, 0), 1), tief = s => { const d = (s - x) / 130; return s < TEICH.m - TEICH.r + 10 || s > TEICH.m + TEICH.r - 10 ? 0 : 20 * Math.exp(-d * d) * Math.min(1, Math.max(0, (x - 880) / 100)) + 60 * sinkt * Math.exp(-d * d * 6); };
  const bahn = [], ende = sinkt ? 1330 : rand; for (let s = -50; s <= ende; s += 8) bahn.push([s, BODEN - 5 + tief(s)]);
  const male = teil => { if (teil.length < 2) return; add(el("polyline", { points: punkte(teil), fill: "none", stroke: GRAS, "stroke-width": 15 })); for (let i = 0; i < teil.length; i += 2) add(linie([teil[i][0], teil[i][1] - 6], [teil[i][0] + 3, teil[i][1] - 15], { stroke: GRASD, "stroke-width": 3 })); };
  if (sinkt) { male(bahn.filter(p => p[0] < x - 60)); male(bahn.filter(p => p[0] > x + 60)); } else male(bahn);
  const id = "teich-kante"; const c = el("clipPath", { id }); c.append(el("path", { d: `M-100-100H1700V${TEICH.y}H${TEICH.m + TEICH.r}A${TEICH.r} 26 0 0 1 ${TEICH.m - TEICH.r} ${TEICH.y}H-100Z` })); add(c);
  const g = add(el("g", sinkt ? { "clip-path": `url(#${id})` } : {})), er = profBei(g, x, BODEN + 2 + (sinkt ? 112 * sinkt : tief(x)), -1, sinkt ? 0 : Math.sin(x / 18) * 2, 1.5, sinkt ? (sinkt < 1 ? "erschrickt" : ["steht", { gesicht: "verlegen" }]) : ["steht", { arm: [72, 88], arm2: [60, 86, 1.25], ...(x % 100 ? { schritt: x / 16 } : {}) }]); if (ente) er.querySelector(".ente").setAttribute("opacity", 1);
  const rx = sinkt ? 1330 : rand, ry = BODEN - 10 - R + (sinkt ? 0 : tief(rand)); add(el("circle", { cx: rx, cy: ry, r: R, fill: ERDE, stroke: GRAS, "stroke-width": 12 }));
  for (let r = R - 16, i = 0; r > 6; r -= 13, i++) add(el("circle", { cx: rx + (i % 2 ? 2 : -2), cy: ry, r, fill: "none", stroke: GRAS, "stroke-width": 5 }));
  if (spritz) for (const [a, b, r] of [[-110, 60, 9], [-70, 120, 8], [-20, 160, 10], [40, 150, 8], [85, 110, 10], [120, 50, 8]]) add(el("circle", { cx: x + a * spritz, cy: BODEN - b * Math.sin(Math.PI * spritz), r, fill: "#4a9ad0" }));
  denkRaum(svg, 214, "#cdeafc");
}
async function szeneRasen(ziel, blase, fertig = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf, sag = t => spricht(blase, fest(t)); blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen denkt an eine Rolle Rasen und an eine Fläche, unten 12 Meter lang, an der schrägen Kante 5 Meter lang. Wie viele Quadratmeter Rasen braucht er? Auf seiner Skizze stellt er die schräge Kante gerade hin. So wird daraus ein Rechteck, 12 mal 5 gleich 60. Es ist größer als die Fläche. Dann rollt er Rasen aus. Die Fläche ist fertig, aber auf der Rolle ist noch viel. Er rollt weiter, über den Weg und über einen Teich. Dort sinkt er ein. Auf seinem Kopf sitzt eine Ente. In der Denkblase steht 60 Quadratmeter mit dem Schild: falsch. Danach steht in der Denkblase wieder die Frage."></svg>';
  const svg = ziel.firstChild, lauf = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  const ende = () => { rollen(svg, TEICH.m, { sinkt: 1, ente: 1 }); return denkBlase(svg, RASEN_ENDE, wieVielRasen); };
  if (ruhig) { ende(); sag("„Hier ist der Boden etwas weich.“"); return fertig(); }
  skizze(svg, { mess: 0 }); await warte(400); if (alt()) return;
  const g = denkBlase(svg, RASEN_BLASE, wieVielRasen); await denkBlende(g, 0, 1); await warte(2700); if (alt()) return; await denkBlende(g, 1, 0);
  await lauf(700, u => skizze(svg, { mess: u })); if (alt()) return; await warte(400); if (alt()) return;
  sag("„12 m und 5 m. Also 60 m² Rasen.“"); await lauf(800, u => skizze(svg, { kipp: weich(u, 0, 1) })); if (alt()) return; skizze(svg, { kipp: 1, rechnung: true }); await warte(1700); if (alt()) return;
  blase.hidden = true; await lauf(1700, u => rollen(svg, 60 + 440 * u)); if (alt()) return;
  sag("„Fertig. Aber da ist noch Rasen auf der Rolle.“"); await warte(1500); if (alt()) return;
  await lauf(2700, u => rollen(svg, 500 + (TEICH.m - 500) * u)); if (alt()) return;
  blase.hidden = true; await warte(500); if (alt()) return;
  await lauf(650, u => rollen(svg, TEICH.m, { sinkt: Math.max(.01, u * u), spritz: Math.max(.01, u) })); if (alt()) return;
  rollen(svg, TEICH.m, { sinkt: 1 }); await warte(500); if (alt()) return; rollen(svg, TEICH.m, { sinkt: 1, ente: 1 }); await warte(900); if (alt()) return;
  sag("„Hier ist der Boden etwas weich.“"); await denkFalsch(svg, alt, RASEN_ENDE, zuVielRasen, { x: 430, y: -28 }); if (alt()) return; await denkBlende(ende(), 0, 1); await warte(1000); if (!alt()) fertig();
}
beimZeigen["rasen-1"] = einmal(filmBuehne($("rasen-1"), szeneRasen));
rasen($("t1"), { kasten: true, ergebnis: "? m²", text: { a: "12 m", s: "5 m" } });
wahl("a-t1", "Wie viel Rasen braucht er für die braune Fläche?", [
  ["Weniger als 60 m²", true, "Die braune Fläche liegt ganz in dem gestrichelten Rechteck und füllt es nicht aus. Alles Grüne ist zu viel. Wie viel er genau braucht, rechnest du am Ende aus."],
  ["Genau 60 m²", false, "60 m² hat das gestrichelte Rechteck. Füllt die braune Fläche es ganz aus?"], ["Mehr als 60 m²", false, "60 m² hat das gestrichelte Rechteck. Ragt die braune Fläche irgendwo darüber hinaus?"]],
  () => bewegung($("t1"), 1900, t => rasen($("t1"), { kasten: true, ergebnis: "? m²", text: { a: "12 m", s: "5 m" }, rest: t >= 1900 ? 1 : .999 * Math.sin(Math.min(t / 1900, 1) * 2.5 * Math.PI) ** 2 })));

/* Rechteck mit Kästchen, 6 × 4. reihen: so viele Reihen sind schon gezählt */
function kaestchen(svg, reihen = 0) {
  const { add, P, m } = feld(svg, [[0, 0], [6, 4]], { h: 230, oben: 22 }), n = Math.floor(reihen + 1e-9); flaeche(add, [[0, 0], [6, 0], [6, 4], [0, 4]].map(P), GELB, .12);
  for (let i = 0; i < 4; i++) { const u = Math.min(Math.max(reihen - i, 0), 1), o = P([0, i + 1]); if (u) add(el("rect", { x: o[0], y: o[1], width: 6 * m * u, height: m, fill: GELB, "fill-opacity": .55 })); }
  karos(add, P, 0, 6, 0, 4); add(vieleck([[0, 0], [6, 0], [6, 4], [0, 4]].map(P), { fill: "none", stroke: TEXT, "stroke-width": 4 }));
  const da = reihen >= 4; mass(add, P([0, 0]), P([6, 0]), da ? "a = 6 cm" : "6 cm", [0, 18], "t-gross", BLAU); mass(add, P([0, 0]), P([0, 4]), da ? "b = 4 cm" : "4 cm", [-20, 0], "t-hd", HD);
  for (let i = 0; i < n; i++) add(schrift([P([6, 0])[0] + 16, P([0, i + .5])[1]], `${6 * (i + 1)}`, "t-fl", "start"));
  if (n) { const z = add(schrift([360, 340], n === 1 ? "1 Reihe mit 6 Kästchen" : `${n} Reihen mit je 6 Kästchen`)); svg.setAttribute("viewBox", "0 0 720 376"); }
}
kaestchen($("k1"));
frag($("a-k1"), { frage: "Wie groß ist die Fläche von diesem Rechteck?", einheit: "cm²", wert: 24, dann: () => { $("k1-merke").hidden = false; bewegung($("k1"), 3200, t => kaestchen($("k1"), Math.min(t / 750, 4))); },
  ok: "4 Reihen mit je 6 Kästchen: 6 · 4 = 24. Also rechnest du Länge mal Höhe. Längen misst du in cm, Flächen in cm².",
  fehler: [{ wert: 10, text: "Du hast 6 + 4 gerechnet. Es sind aber 4 Reihen, und in jeder liegen 6 Kästchen." }, { wert: 20, text: "20 cm ist der Weg außen herum. Gefragt ist, wie viele Kästchen darin liegen." }],
  sonst: "Wie viele Kästchen liegen in einer Reihe? Wie viele Reihen sind es?", hilfen: ["In einer Reihe liegen 6 Kästchen.", "Es sind 4 Reihen: 6 · 4 = 24."] });

/* ---------- 2 Parallelogramm ---------- */
$("schieb").oninput = () => {
  const s = +$("schieb").value, t = $("schieb-text"), da = s === 6; para($("p1"), { g: 6, h: 4, v: 3 }, { u: s / 6, schnitt: true, karo: true, platz: 11, hoch: 230 });
  t.classList.toggle("gut", da); $("schieb").setAttribute("aria-valuetext", zahl(s) + " Kästchen nach rechts");
  t.textContent = da ? fest("Das ist ein Rechteck: 6 Kästchen lang, 4 hoch, also 24 Kästchen. Nichts ist dazugekommen, nichts ist weg. Also hatte auch das Parallelogramm 24 Kästchen.") : s === 0 ? "" : s < 6 ? "Das Dreieck liegt noch auf dem gelben Teil. Schieb weiter." : "Zu weit. Zwischen den Teilen ist eine Lücke.";
  if (da) fertigMit($("para-1"));
};
$("schieb").oninput();

const P2 = { g: 10, h: 4, v: 3 }, P2T = { g: "10 cm", h: "4 cm", s: "5 cm" };
para($("p2"), P2, { text: P2T });
wahl("a-p2", "Wie lang und wie hoch ist dieses Rechteck?", [
  ["10 cm lang und 4 cm hoch", true, "Die 10 cm heißen Grundseite g, die 4 cm heißen Höhe h. Die Fläche ist 10 · 4 = 40 cm². Die schräge Seite liegt am Ende innen im Rechteck. Ihre 5 cm brauchst du nicht."],
  ["10 cm lang und 5 cm hoch", false, "Die 5 cm gehören zur schrägen Seite. Wo liegt sie, wenn das Dreieck rechts angekommen ist? Außen am Rechteck oder innen?"],
  ["5 cm lang und 4 cm hoch", false, "Die 5 cm gehören zur schrägen Seite. Wie lang ist es unten, wenn du links ein Stück wegnimmst und rechts dasselbe Stück anlegst?"]],
  () => bewegung($("p2"), 4600, t => { const u = weich(t, 500, 1700), r = para($("p2"), P2, { u, schnitt: true, text: { ...P2T, g: t > 2500 ? "g = 10 cm" : "10 cm", h: t > 3400 ? "h = 4 cm" : "4 cm" } });
    if (t > 2500) nameFliegt(r.gg, t, 2500, [470, 110], []); if (t > 3400) { nameFliegt(r.hh.text, t, 3400, [r.hh.text.getAttribute("x") * 1 + 120, 60], [r.hh.e]); } }, 93));

/* Kartenstapel von vorne: 16 Karten, oben um v verschoben */
function stapel(svg, v, { pfeil: pf = false, A = null } = {}) {
  const { add, P, m } = feld(svg, [[0, 0], [12, 4]], { h: 220, oben: 54 }), n = 16;
  add(vieleck([[0, 0], [7, 0], [7, 4], [0, 4]].map(P), { fill: "none", stroke: GRAU, "stroke-width": 3, "stroke-dasharray": "9 8" }));
  for (let i = 0; i < n; i++) { const o = P([v * (i + .5) / n, 4 * (i + 1) / n]); add(el("rect", { x: o[0], y: o[1], width: 7 * m, height: 4 * m / n, fill: i % 2 ? "#f0b400" : "#f7d36a", stroke: "#24221f", "stroke-width": 1.5 })); }
  mass(add, P([0, 0]), P([7, 0]), "7 cm", [0, 18], "t-gross", BLAU); mass(add, P([0, 0]), P([0, 4]), "4 cm", [-20, 0], "t-hd", HD);
  if (pf) { add(vieleck([[0, 0], [7, 0], [12, 4], [5, 4]].map(P), { fill: "none", stroke: TEXT, "stroke-width": 4, "stroke-dasharray": "12 9" })); const a = P([1.5, 4]); add(weg(`M${a[0]} ${a[1] - 26}h150m-16-13l16 13l-16 13`, { stroke: TEXT, "stroke-width": 5 })); }
  if (A) { const s = schrift(P([3.5 + v / 2, 2]), A); s.style.stroke = "#fff"; s.style.fill = "#24221f"; s.style.strokeWidth = "9px"; add(s); }
}
stapel($("p3"), 0, { pfeil: true });
wahl("a-p3", "Du siehst die Vorderseite vom Stapel. Was passiert mit ihrer Fläche?", [
  ["Sie wird größer.", false, "Die schrägen Seiten werden zwar länger. Aber kommt eine Karte dazu?"], ["Sie bleibt gleich groß.", true, "Es sind dieselben Karten, nur verschoben. Die Fläche bleibt 7 · 4 = 28 cm², auch wenn die schräge Seite länger wird. Es zählen nur Grundseite und Höhe."],
  ["Sie wird kleiner.", false, "Der Stapel sieht dünner aus. Aber wird eine Karte weggenommen oder kürzer?"]],
  () => bewegung($("p3"), 4600, t => stapel($("p3"), t < 2600 ? 5 * weich(t, 300, 1700) : t < 3800 ? 5 - 3.5 * weich(t, 2600, 900) : 1.5 + 3.5 * weich(t, 3800, 800), { A: "28 cm²" })));

para($("p4"), { g: 7, h: 3, v: 4 }, { text: { g: "g = 7 cm", h: "h = 3 cm", s: "5 cm" } });
heft("heft-p", [["Such die Grundseite und die Höhe. Die Höhe steht im rechten Winkel zur Grundseite. Die 5 cm sind schräg, du brauchst sie nicht.", "g = 7 cm, h = 3 cm"], ["Rechne Grundseite mal Höhe, wie beim Rechteck.", "A = 7 cm · 3 cm"], ["Rechne aus. Eine Fläche hat cm².", "A = 21 cm²"]]);

const B5 = { g: 8, h: 4, v: 3 }, wege = (add, P, m, H) => { const o = P([0, 4])[1], u = P([0, 0])[1]; add(el("rect", { width: 720, height: H, fill: "#a9d18e" })); for (const y of [o - 30, u]) add(el("rect", { y, width: 720, height: 30, fill: KIES })); };
const blumen = (add, P) => [[2.2, .6, 0], [3.9, .7, 1], [6, .6, 2], [7.2, 1.2, 0], [7.6, 2.5, 1], [9.4, 3.3, 2], [8, 3.4, 0], [6.6, 3.3, 1]].forEach(([x, y, f]) => { const p = P([x, y]); add(el("circle", { cx: p[0], cy: p[1], r: 9, fill: ["#d6402b", "#f7c600", "#fff"][f], stroke: "#2f7d46", "stroke-width": 4 })); });
function beet(u = 0, A = null) {
  const { add, P, m, H } = feld($("p5"), [[0, 0], [11, 4]], { h: 220, oben: 56, unten: 96 }), g = 8, v = 3, x = u * g; wege(add, P, m, H);
  if (u) { flaeche(add, [[v, 0], [g, 0], [g + v, 4], [v, 4]].map(P), "#b98f66", 1, "#6d4c31"); flaeche(add, [[x, 0], [x + v, 0], [x + v, 4]].map(P), "#d9a877", 1, "#6d4c31"); } else { flaeche(add, [[0, 0], [g, 0], [g + v, 4], [v, 4]].map(P), "#b98f66", 1, "#6d4c31"); blumen(add, P); }
  hoehe(add, P([v, 4]), P([v, 0]), P([g, 0]), "4 m"); neben(add, P([x, 0]), P([x + v, 4]), "5 m", P([x + v, 0])); mass(add, P([u * v, 0]), P([g + u * v, 0]), "8 m", [0, 38], "t-gross", BLAU);
  if (A) add(schrift(P([6.6, 2]), A)); for (const [y, t] of [[4, -15], [0, 15]]) { const s = add(schrift([66, P([0, y])[1] + t], "Weg")); s.style.fontSize = "24px"; }
}
beet();
frag($("a-p5"), { frage: "Wie groß ist die Fläche vom Beet?", einheit: "m²", wert: 32, dann: () => bewegung($("p5"), 2600, t => beet(Math.max(.001, weich(t, 400, 1700)), t > 2200 ? "32 m²" : null)),
  ok: "g = 8 m und h = 4 m. A = 8 m · 4 m = 32 m². Die schräge Kante mit 5 m brauchst du nicht.",
  fehler: [{ wert: 40, text: "Du hast 8 · 5 gerechnet. 5 m ist die schräge Kante. Welche Länge steht im rechten Winkel zur Grundseite?" }, { wert: 20, text: "Du hast 5 · 4 gerechnet. Die 5 m sind aber die schräge Kante. Welche Seite ist die Grundseite?" }, { wert: 26, text: "26 m ist der Weg um das Beet herum. Gefragt ist die Fläche." }, { wert: 12, text: "Du hast 8 + 4 gerechnet. Für die Fläche musst du malnehmen." }, { wert: 16, text: "Du hast am Ende halbiert. Das Parallelogramm wird aber ein ganzes Rechteck." }, { wert: 160, text: "Du hast alle drei Zahlen malgenommen. Eine davon brauchst du nicht." }],
  sonst: "Such den rechten Winkel im Bild. Dort treffen sich Grundseite und Höhe.", hilfen: ["Die Grundseite ist die Kante am Weg: g = 8 m.", "Die Höhe steht senkrecht darauf. Das ist der Abstand der Wege: h = 4 m.", "A = g · h = 8 · 4 = 32."] });

/* ---------- 3 Dreieck ---------- */
const D1 = [[0, 0], [6, 0], [2, 5]];
function zweiDreiecke(svg, w, { text = {}, A1 = null, blass = 0, oben = 7.35 } = {}) {
  const { add, P } = feld(svg, [[0, text.g ? 0 : -.75], [8, oben]], { h: text.g ? 230 : 340, oben: 26, unten: text.g ? 76 : 16 }), Z = zwilling(D1, w), M = mitte(D1[1], D1[2]);
  flaeche(add, D1.map(P)); const z = flaeche(add, Z.map(P), ORANGE, .4 * (1 - .8 * blass)); if (blass) z.setAttribute("stroke-opacity", 1 - .75 * blass);
  if (!text.g) add(el("circle", { cx: P(M)[0], cy: P(M)[1], r: 9, fill: TEXT }));
  let hh, gg; if (text.h) hh = hoehe(add, P(D1[2]), P([2, 0]), P([6, 0]), text.h, { bei: .47 }); if (text.g) gg = mass(add, P([0, 0]), P([6, 0]), text.g, [0, 18], "t-gross", BLAU);
  if (A1) add(schrift(P([3.62, .95]), A1, "t-fl")); return { gg, hh };
}
$("dreh").oninput = () => {
  const w = +$("dreh").value, t = $("dreh-text"), da = w === 180; zweiDreiecke($("d1"), w); t.classList.toggle("gut", da); $("dreh").setAttribute("aria-valuetext", w + " Grad gedreht");
  t.textContent = da ? "Das ist ein Parallelogramm. Es besteht aus zwei gleichen Dreiecken." : w === 0 ? "" : w < 180 ? "Noch kein Parallelogramm. Dreh weiter." : "Zu weit. Dreh ein Stück zurück.";
  if (da) fertigMit($("drei-1"));
};
$("dreh").oninput();
const D2T = { g: "6 cm", h: "5 cm" }; zweiDreiecke($("d2"), 180, { text: D2T, oben: 5, A1: "?" });
frag($("a-d2"), { frage: "Wie groß ist das gelbe Dreieck?", einheit: "cm²", wert: 15, ok: "Das Parallelogramm hat 6 · 5 = 30 cm². Beide Dreiecke sind gleich groß, eins ist die Hälfte: 30 : 2 = 15. Beim Dreieck gilt darum: A = g · h : 2.",
  dann: () => bewegung($("d2"), 2200, t => zweiDreiecke($("d2"), 180, { oben: 5, blass: weich(t, 300, 1000), text: D2T, A1: t > 1500 ? "15 cm²" : "?" })),
  sonst: "Wie groß ist das ganze Parallelogramm? Welcher Teil davon ist gelb?", hilfen: ["Das Parallelogramm hat die Fläche Grundseite mal Höhe: 6 · 5 = 30.", "Es besteht aus zwei gleichen Dreiecken.", "Eins ist die Hälfte: 30 : 2 = 15."],
  fehler: [{ wert: 30, text: "30 cm² haben beide Dreiecke zusammen. Gefragt ist nur das gelbe." }, { wert: 60, text: "Du hast verdoppelt. Ein Dreieck ist aber kleiner als das Parallelogramm." }, { wert: 11, text: "Du hast 6 + 5 gerechnet. Für die Fläche musst du malnehmen." }] });

/* Drei Linien zur blauen Seite. seite: diese Seite ist gerade Grundseite, mit ihrer Höhe. p steht im Bild genau senkrecht, ist aber nicht die Höhe. */
const D3 = [[0, 0], [10, 0], [4, 6]], D3W = 25;
const lot = (p, a, b) => { const u = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2); return [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]; };
function dreiLinien(svg, seite = null, name = false) {
  const { add, P } = feld(svg, D3, { dreh: D3W, h: 300, oben: 26, unten: 46 }), M = P([4.7, 2]); flaeche(add, D3.map(P), GELB, .25);
  if (seite === null) { kante(add, P(D3[0]), P(D3[1]), BLAU, 9); [["p", 4 - 6 * Math.tan(D3W * Math.PI / 180)], ["q", 4], ["r", 7]].forEach(([n, x]) => { add(linie(P(D3[2]), P([x, 0]), { stroke: TEXT, "stroke-width": 5, "stroke-dasharray": "12 10" })); const f = P([x, -.75]); add(schrift(f, n)); }); return; }
  const a = D3[seite], b = D3[(seite + 1) % 3], c = D3[(seite + 2) % 3], f = lot(c, a, b); kante(add, P(a), P(b), BLAU, 9); hoehe(add, P(c), P(f), P(b), name ? "h" : null); if (name) neben(add, P(a), P(b), "g", M, "t-gross", 24);
}
/* Vor der Frage: Ein Dreieck dreht sich, Höhe und rechter Winkel drehen sich mit. */
function drehHoehe(w) {
  const { add, P } = feld($("d3a"), [[-4.3, -4], [4.3, 2.7]], { b: 480, h: 270, oben: 12, unten: 14 }), Q = p => P(drehUm([p[0] - 4, p[1] - 1.6], [0, 0], w)), A = Q([0, 0]), B = Q([8, 0]), C = Q([5, 4]);
  flaeche(add, [A, B, C], GELB, .25); kante(add, A, B, BLAU, 9); hoehe(add, C, Q([5, 0]), A, "h"); neben(add, A, B, "g", C, "t-gross", 24);
}
drehHoehe(0); beimZeigen["drei-3"] = einmal(() => { $("d3a").closest(".rahmen").classList.add("vorher"); bewegung($("d3a"), 3000, t => drehHoehe(35 * weich(t, 600, 2000))); });
dreiLinien($("d3"));
wahl("a-d3", "Welche Linie ist die Höhe auf der blauen Seite?", [
  ["p", false, "p geht im Bild gerade nach unten. Aber trifft p die blaue Seite im rechten Winkel?"], ["q", true, "q trifft die blaue Seite im rechten Winkel. Schau ins Bild: Jede Seite kann Grundseite sein. Zu jeder gibt es eine eigene Höhe. Die Fläche ist immer dieselbe."], ["r", false, "r trifft die blaue Seite schräg. Du brauchst den rechten Winkel."]],
  () => mitTipp($("d3"), [0, 1, 2].map(s => [100, () => dreiLinien($("d3"), s, true), s < 2 ? "Nächste Seite als Grundseite" : ""])));

/* Ein Dreieck A(0|0), B(g|0), Spitze (s|h). passt: Platz für das zweite, gestrichelte Dreieck */
function einDreieck(svg, { g, h, s, text = {}, passt = null }) {
  const { add, P } = feld(svg, passt || [[0, 0], [Math.max(g, s), h]], { b: 550, h: 220, oben: 30 }), C = [s, h], M = P([(g + s) / 3, h / 3]); if (passt) add(vieleck([[g, 0], [g + s, h], C].map(P), { fill: "none", stroke: GRAU, "stroke-width": 4, "stroke-dasharray": "11 9" })); flaeche(add, [[0, 0], [g, 0], C].map(P));
  const r = hoehe(add, P(C), P([s, 0]), P([g, 0]), text.h, { bei: .3 }); mass(add, P([0, 0]), P([g, 0]), text.g, [0, 18], "t-gross", BLAU);
  if (text.links) neben(add, P([0, 0]), P(C), text.links, M); return r;
}
einDreieck($("d4"), { g: 9, h: 4, s: 3, passt: [[0, 0], [12, 4]], text: { g: "g = 9 cm", h: "h = 4 cm", links: "5 cm" } });
heft("heft-d", [["Such die Grundseite und die Höhe. Sie stehen im rechten Winkel zueinander. Die 5 cm sind schräg, du brauchst sie nicht.", "g = 9 cm, h = 4 cm"], ["Setz ein: Grundseite mal Höhe, durch 2.", "A = 9 cm · 4 cm : 2"], ["9 · 4 = 36. So groß sind zwei Dreiecke, also das Parallelogramm.", "A = 36 cm² : 2"], ["Ein Dreieck ist die Hälfte.", "A = 18 cm²"]]);
/* Spitze außerhalb der Grundseite. w: so weit ist das zweite Dreieck um die Mitte der langen Seite gedreht, null = noch keins. platz: 0 bis 1, so viel Raum braucht die Drehung */
const D5 = [[0, 0], [7, 0], [10, 4]];
function aussenBild(w = null, platz = 0, A = null) {
  const { add, P } = feld($("d5"), [[0, -2.2 * platz], [10, 4 + 3.6 * platz]], { b: 480, h: 900, oben: 30 }), b = P(D5[1]), c = P(D5[2]);
  if (w !== null) flaeche(add, zwilling(D5, w, 2).map(P), ORANGE, .4); flaeche(add, D5.map(P)); add(linie(b, P([10, 0]), { stroke: TEXT, "stroke-width": 3, "stroke-dasharray": "9 8" }));
  hoehe(add, c, P([10, 0]), P([0, 0]), "4 cm", { seit: -1 }); mass(add, P([0, 0]), b, "7 cm", [0, 18], "t-gross", BLAU);
  const m = mitte(b, c), s = add(schrift([m[0] - 19, m[1] - 14], "5 cm")); s.setAttribute("transform", `rotate(${Math.atan2(c[1] - b[1], c[0] - b[0]) * 180 / Math.PI} ${m[0] - 19} ${m[1] - 14})`); // liegt an der schrägen Seite an
  if (A) add(schrift(P([4.6, .8]), A, "t-fl"));
}
aussenBild();
frag($("a-d5"), { frage: "Wie groß ist die Fläche vom gelben Dreieck?", einheit: "cm²", wert: 14,
  dann: () => bewegung($("d5"), 3600, t => aussenBild(t < 700 ? 0 : 180 * weich(t, 700, 1700), weich(t, 0, 500) * (1 - weich(t, 2500, 400)), t > 3000 ? "14 cm²" : null)),
  ok: "A = 7 · 4 : 2 = 14. Schau ins Bild: Auch hier sind zwei gleiche Dreiecke zusammen ein Parallelogramm mit g = 7 cm und h = 4 cm. Eins ist die Hälfte.",
  fehler: [{ wert: 28, text: "7 · 4 ist das ganze Parallelogramm. Das Dreieck ist die Hälfte." }, { wert: 17.5, text: "Du hast mit 5 cm gerechnet. Das ist die schräge Seite. Welche Länge steht im rechten Winkel zur Grundseite?" }, { wert: 35, text: "Du hast 7 · 5 gerechnet. 5 cm ist die schräge Seite. Und am Ende musst du noch halbieren." }, { wert: 11, text: "Du hast 7 + 4 gerechnet. Für die Fläche musst du malnehmen und dann halbieren." }, { wert: 10, text: "Du hast 5 · 4 : 2 gerechnet. Die Grundseite ist aber die blaue Länge." }],
  sonst: "Such den rechten Winkel. Dort steht die Höhe.", hilfen: ["Die Grundseite ist 7 cm. Die gestrichelte Verlängerung gehört nicht dazu.", "Die Höhe ist 4 cm. Sie steht senkrecht auf der verlängerten Grundseite.", "A = g · h : 2 = 7 · 4 : 2 = 28 : 2 = 14."] });

/* ---------- 4 Trapez ---------- */
const T1 = [[0, 0], [8, 0], [5, 5], [1, 5]];
/* w: so weit ist das zweite Trapez gedreht. nur: null = gestrichelter Umriss an seinem Platz */
function trapezPaar(svg, w, { unten = "?", A = null, eins = null, t = 1e6 } = {}) {
  const hoch = w === null ? 5 : 5 + 4.6 * weich(t, 0, 400) * (1 - weich(t, 2300, 300)), { add, P } = feld(svg, [[0, 0], [13, hoch]], { b: 530, h: 900, oben: 48, unten: 132 });
  flaeche(add, T1.map(P)); if (w === null) add(vieleck(zwilling(T1, 180).map(P), { fill: "none", stroke: GRAU, "stroke-width": 4, "stroke-dasharray": "11 9" }));
  else { const Z = zwilling(T1, w); flaeche(add, Z.map(P), ORANGE, .4); kante(add, P(Z[2]), P(Z[3]), LILA); if (w === 180) add(schrift([P([10, 0])[0], P([0, 0])[1] + 30], "c", "t-z")); }
  kante(add, P([0, 0]), P([8, 0]), BLAU); kante(add, P([1, 5]), P([5, 5]), LILA); add(schrift([P([4, 0])[0], P([0, 0])[1] + 30], "a = 8 cm", "t-gross")); add(schrift([P([3, 5])[0] + 6, P([0, 5])[1] - 26], "c = 4 cm", "t-z"));
  hoehe(add, P([1, 5]), P([1, 0]), P([8, 0]), "h = 5 cm"); mass(add, P([0, 0]), P([12, 0]), unten, [0, 66]); if (A) add(schrift(P([9.6, 2.5]), A)); if (eins) add(schrift(P([4.6, 1.2]), eins, "t-fl"));
}
trapezPaar($("v1"), null); let trapezStand = {};
const drehTrapez = () => bewegung($("v1"), 2600, t => trapezPaar($("v1"), t < 700 ? 0 : 180 * weich(t, 700, 1600), { t, unten: t > 2300 ? "12 cm" : "?", ...(t > 2300 ? trapezStand : {}) }));
schritte($("a-v1"), [{ frage: "Wie lang ist die untere Seite vom ganzen Parallelogramm?", einheit: "cm", wert: 12, nach: drehTrapez, sonst: "Unten liegen zwei Seiten hintereinander. Die erste ist a. Welche Seite vom gedrehten Trapez kommt dahinter?", hilfen: ["Das zweite Trapez steht auf dem Kopf. Bei ihm liegt c unten.", "Unten liegen also a und c hintereinander: 8 + 4 = 12."],
    fehler: [{ wert: 16, text: "Du hast 8 + 8 gerechnet. Das zweite Trapez steht aber auf dem Kopf. Welche Seite liegt bei ihm unten?" }, { wert: 8, text: "8 cm ist nur die Seite a vom ersten Trapez. Das zweite liegt noch daneben." }, { wert: 13, text: "Du hast 8 + 5 gerechnet. 5 cm ist aber die Höhe." }] },
  { frage: "Unten ist das Parallelogramm 12 cm lang, die Höhe ist 5 cm. Wie groß ist es?", einheit: "cm²", wert: 60, nach: () => { trapezStand = { A: "60 cm²" }; trapezPaar($("v1"), 180, { unten: "12 cm", ...trapezStand }); }, sonst: "Ein Parallelogramm hat die Fläche Grundseite mal Höhe.", hilfen: ["A = g · h. Die Grundseite ist 12 cm, die Höhe 5 cm.", "12 · 5 = 60."], fehler: [{ wert: 40, text: "Du hast 8 · 5 gerechnet. Das ganze Parallelogramm ist unten aber 12 cm lang." }, { wert: 17, text: "Du hast 12 + 5 gerechnet. Für die Fläche musst du malnehmen." }] },
  { frage: "Beide Trapeze zusammen sind 60 cm² groß. Wie groß ist eins?", einheit: "cm²", wert: 30, dann: () => { trapezStand = { eins: "30 cm²" }; drehTrapez(); }, ok: "Beide sind gleich groß, also 60 : 2 = 30. Du hast a und c zusammengezählt, mal h gerechnet und halbiert.",
    sonst: "Das Parallelogramm besteht aus zwei gleichen Trapezen.", hilfen: ["Beide Trapeze sind gleich groß.", "60 : 2 = 30."], fehler: [{ wert: 60, text: "60 cm² haben beide zusammen. Gefragt ist nur eins." }, { wert: 120, text: "Du hast verdoppelt. Ein Trapez ist aber kleiner als beide zusammen." }] }]);

/* Heft: das Trapez und sein Zwilling, wie auf der Seite davor */
{ const T2 = [[0, 0], [10, 0], [7, 4], [1, 4]], { add, P } = feld($("v2"), [[0, 0], [17, 4]], { b: 570, h: 240, oben: 56, unten: 60 }), unten = (x, t, k) => add(schrift([P([x, 0])[0], P([x, 0])[1] + 30], t, k));
  add(vieleck(zwilling(T2, 180).map(P), { fill: "none", stroke: GRAU, "stroke-width": 4, "stroke-dasharray": "11 9" })); flaeche(add, T2.map(P)); kante(add, P([0, 0]), P([10, 0]), BLAU); kante(add, P([1, 4]), P([7, 4]), LILA);
  add(linie(P([10, 0]), P([16, 0]), { stroke: LILA, "stroke-width": 5, "stroke-dasharray": "12 11" })); unten(5, "a = 10 cm", "t-gross"); unten(13, "c", "t-z"); add(schrift([P([4, 4])[0], P([4, 4])[1] - 26], "c = 6 cm", "t-z")); hoehe(add, P([1, 4]), P([1, 0]), P([10, 0]), "h = 4 cm"); add(schrift([P([8.5, 2])[0] + 24, P([8.5, 2])[1]], "5 cm", "", "start")); }
heft("heft-t", [["Such die zwei parallelen Seiten und die Höhe. Die 5 cm sind schräg, du brauchst sie nicht.", "a = 10 cm, c = 6 cm, h = 4 cm"], ["Zähl a und c zusammen. So lang ist das Parallelogramm unten.", "10 cm + 6 cm = 16 cm"], ["Setz ein: mal die Höhe, durch 2.", "A = 16 cm · 4 cm : 2"], ["16 · 4 = 64. So groß sind zwei Trapeze, also das Parallelogramm.", "A = 64 cm² : 2"], ["Ein Trapez ist die Hälfte.", "A = 32 cm²"]]);

function tisch(A = null) {
  const { add, P, H } = feld($("v3"), [[0, 0], [120, 52]], { h: 260, oben: 74, unten: 82 }); $("v3").insertBefore(el("rect", { width: 720, height: H, fill: "#e6eef2" }), null);
  for (const [x, y] of [[8, 4], [112, 4], [36, 47], [84, 47]]) add(el("circle", { cx: P([x, y])[0], cy: P([x, y])[1] + 5, r: 13, fill: "#8b8fa0" }));
  flaeche(add, [[0, 0], [120, 0], [90, 52], [30, 52]].map(P), "#e8c48f", 1, "#8a6a3e", 5); if (A) add(schrift(P([73, 31]), A));
  mass(add, P([0, 0]), P([120, 0]), "120 cm", [0, 20], "t-gross", BLAU); mass(add, P([30, 52]), P([90, 52]), "60 cm", [0, -14], "t-z", LILA); hoehe(add, P([42, 52]), P([42, 0]), P([90, 0]), null); add(schrift([P([42, 0])[0] + 16, P([42, 14])[1]], "52 cm", "t-hd", "start"));
}
tisch();
frag($("a-v3"), { frage: "Wie groß ist die Tischplatte?", einheit: "cm²", wert: 4680, tol: .5, dann: () => bewegung($("v3"), 900, t => tisch(t > 400 ? "4680 cm²" : null)),
  ok: "A = (120 + 60) · 52 : 2. Zuerst 180 · 52 = 9360, das sind zwei solche Tische. Einer ist die Hälfte: 4680.",
  fehler: [{ wert: 9360, text: "Das ist doppelt so viel, wie es sein soll. Hast du das Halbieren vergessen?" }, { wert: 6240, text: "Du hast 120 · 52 gerechnet. Hinten ist der Tisch aber nur 60 cm lang." }, { wert: 3120, text: "Du hast 60 · 52 gerechnet. Vorne ist der Tisch aber 120 cm lang." }, { wert: 7200, text: "Du hast 120 · 60 gerechnet. Diese beiden Seiten sind parallel. Zähl sie zusammen." }, { wert: 1680, text: "Du hast die Klammer vergessen. Sie kommt zuerst dran: 120 + 60." }, { wert: 180, text: "180 cm sind beide parallelen Kanten zusammen. Jetzt mal die Höhe und durch 2." }],
  sonst: "Welche zwei Kanten sind parallel? Zähl sie zusammen, dann mal die Höhe und durch 2.", hilfen: ["Die parallelen Seiten sind a = 120 cm und c = 60 cm. Die Höhe ist h = 52 cm.", "120 + 60 = 180. Und 180 · 52 = 9360.", "Davon die Hälfte: 9360 : 2 = 4680. Den Taschenrechner darfst du nehmen."] });

/* ---------- 5 Im Alltag ---------- */
/* Hauswand 10 × 6 mit Giebel 4. auf: so weit ist das Dreieck angehoben */
function haus(svg, { auf = 0, R = null, D = null, ganz = null, teile = false } = {}) {
  const { add, P, H } = feld(svg, [[0, 0], [10, 11]], { h: 370, oben: 18, unten: 80 }), k = [360, 0]; $("w1").insertBefore(el("rect", { width: 720, height: H, fill: "#cdeafc" }), null); add(el("rect", { y: P([0, 0])[1], width: 720, height: 100, fill: "#a9d18e" }));
  const d = [[0, 6 + auf], [10, 6 + auf], [5, 10 + auf]].map(P); if (teile) { flaeche(add, [[0, 0], [10, 0], [10, 6], [0, 6]].map(P), "#f3e3c3", 1, "#8a6a3e"); flaeche(add, d, "#f7cf9d", 1, "#8a6a3e"); }
  else { flaeche(add, [[0, 0], [10, 0], [10, 6], [5, 10], [0, 6]].map(P), "#f3e3c3", 1, "#8a6a3e"); add(linie(d[0], d[1], { stroke: "#8a6a3e", "stroke-width": 3, "stroke-dasharray": "9 8" })); }
  add(el("polyline", { points: punkte([P([-.6, 5.52 + auf]), P([5, 10 + auf]), P([10.6, 5.52 + auf])]), fill: "none", stroke: "#b5532f", "stroke-width": 12, "stroke-linejoin": "round", "stroke-linecap": "round" }));
  mass(add, P([0, 0]), P([10, 0]), "10 m", [0, 18], "t-gross", BLAU); mass(add, P([10, 0]), P([10, 6]), "6 m", [24, 0], "t-hd", HD); rechterWinkel(add, P([0, 0]), P([1, 0]), P([0, 1])); rechterWinkel(add, P([10, 0]), P([9, 0]), P([10, 1]));
  hoehe(add, P([5, 10 + auf]), P([5, 6 + auf]), P([10, 6 + auf]), null); add(schrift([P([5, 0])[0] + 12, P([5, 7.35 + auf])[1]], "4 m", "t-hd", "start"));
  if (R) add(schrift(P([5, 3]), R)); if (D) add(schrift([P([-.6, 9])[0], P([0, 9])[1]], D)); if (ganz) add(schrift(P([5, 3]), ganz));
}
haus($("w1")); let hausStand = {}; const zerlegt = o => haus($("w1"), { teile: true, auf: .9, ...o });
vorfrage($("a-w1"), { frage: "Mit welcher Rechnung bekommst du die ganze Wandfläche?", antworten: [
  ["10 · 6 + 10 · 4 : 2", true, ""], ["10 · 6 + 10 · 4", false, "10 · 6 ist das Rechteck, das stimmt. Aber 10 · 4 wäre noch ein ganzes Rechteck. Oben ist ein Dreieck."], ["10 · 6 · 4", false, "Die Wand besteht aus zwei Teilen. Rechne jeden Teil aus und zähl beide zusammen."]],
  dann: () => { bewegung($("w1"), 1500, t => haus($("w1"), { teile: true, auf: .9 * weich(t, 200, 1000), ...(t >= 1500 ? hausStand : {}) }));
    schritte($("a-w1"), [{ frage: "Richtig, ein Rechteck und ein Dreieck. Wie groß ist das Rechteck unten?", einheit: "m²", wert: 60, nach: () => zerlegt(hausStand = { R: "60 m²" }), sonst: "Das Rechteck ist 10 m breit und 6 m hoch.", hilfen: ["Rechteck: Länge mal Höhe.", "10 · 6 = 60."], fehler: [{ wert: 16, text: "Du hast 10 + 6 gerechnet. Für die Fläche musst du malnehmen." }, { wert: 100, text: "Du hast mit 10 m Höhe gerechnet. So hoch ist die Wand nur an der Spitze." }] },
      { frage: "Wie groß ist das Dreieck oben?", einheit: "m²", wert: 20, nach: () => zerlegt(hausStand = { R: "60 m²", D: "20 m²" }), sonst: "Beim Dreieck gilt A = g · h : 2.", hilfen: ["Die Grundseite ist 10 m, die Höhe 4 m.", "10 · 4 = 40, davon die Hälfte ist 20."], fehler: [{ wert: 40, text: "10 · 4 wäre ein ganzes Rechteck. Das Dreieck ist die Hälfte." }] },
      { frage: "Das Rechteck hat 60 m², das Dreieck 20 m². Wie groß ist die ganze Wand?", einheit: "m²", wert: 80, ok: "60 + 20 = 80. So machst du es bei jeder Figur aus mehreren Teilen: zerlegen, einzeln ausrechnen, zusammenzählen.", dann: () => bewegung($("w1"), 1500, t => haus($("w1"), { teile: t < 1300, auf: .9 * (1 - weich(t, 200, 1000)), ...(t < 1300 ? hausStand : { ganz: "80 m²" }) })),
        sonst: "Zähl beide Teile zusammen.", hilfen: ["60 + 20 = 80."], fehler: [{ wert: 100, text: "Dann hättest du das Dreieck nicht halbiert. Es hat nur 20 m²." }, { wert: 40, text: "Du hast abgezogen. Beide Teile gehören zur Wand." }] }]); } });

function boot({ h = "h = ?", doppelt = 0 } = {}) {
  const { add, P, H } = feld($("w2"), [[-1.4, -1.2], [5, 5]], { h: 390, oben: 24, unten: 34 }); add(el("rect", { width: 720, height: H, fill: "#cdeafc" })); const w = P([0, -1])[1];
  add(el("rect", { y: w, width: 720, height: H - w, fill: "#4a9ad0" })); add(weg(`M${P([-1.4, -.75]).join(" ")}L${P([4.9, -.75]).join(" ")}L${P([4.2, -1.25]).join(" ")}L${P([-.6, -1.25]).join(" ")}Z`, { fill: "#b5532f", stroke: "#6d2f18", "stroke-width": 4 }));
  add(linie(P([0, -.75]), P([0, 5.15]), { stroke: "#7a4b2a", "stroke-width": 11 })); flaeche(add, [[0, 0], [4, 0], [0, 5]].map(P), "#ffffff", 1, "#24221f");
  if (doppelt) { const M = [2, 2.5]; add(vieleck([[0, 0], [4, 0], [0, 5]].map(p => P(drehUm(p, M, -180 * doppelt))), { fill: GELB, "fill-opacity": .45, stroke: TEXT, "stroke-width": 3, "stroke-dasharray": "9 8" })); }
  kante(add, P([0, 0]), P([4, 0]), BLAU); kante(add, P([0, 0]), P([0, 5]), HD); rechterWinkel(add, P([0, 0]), P([4, 0]), P([0, 5])); add(schrift([P([2, 0])[0], P([2, 0])[1] + 27], "4 m", "t-gross")); add(schrift([P([0, 2.6])[0] - 16, P([0, 2.6])[1]], h, "t-hd", "end")); add(schrift(P([1.2, 1.2]), "10 m²", "t-fl"));
}
boot();
schritte($("a-w2"), [{ frage: "Wie viele m² Stoff sind zwei solche Segel zusammen?", einheit: "m²", wert: 20, nach: () => bewegung($("w2"), 1700, t => boot({ doppelt: Math.max(.001, weich(t, 300, 1300)) })), sonst: "Ein Segel hat 10 m². Wie viel haben zwei?", hilfen: ["Ein Segel hat 10 m². Zwei davon ergeben zusammen ein Rechteck. Damit kommst du gleich weiter.", "Zwei Segel haben 2 · 10 = 20."], fehler: [{ wert: 40, text: "Du hast 10 · 4 gerechnet. 10 m² ist aber schon die Fläche von einem Segel." }] },
  { frage: "Zwei Segel sind zusammen das gestrichelte Rechteck. Es ist 20 m² groß und unten 4 m lang. Wie hoch ist es?", einheit: "m", wert: 5, ok: "4 · 5 = 20, also ist h = 5 m. So hoch ist auch das Segel. Probe: 4 · 5 : 2 = 10. Das stimmt.", dann: () => { $("segel-heft").hidden = false; bewegung($("w2"), 1500, t => boot({ doppelt: 1, h: t > 500 ? "h = 5 m" : "h = ?" })); },
    sonst: "4 mal welche Zahl ergibt 20?", hilfen: ["Grundseite mal Höhe ist 20. Die Grundseite ist 4.", "4 · h = 20. Das Gegenteil von mal ist geteilt.", "20 : 4 = 5."], fehler: [{ wert: 80, text: "Du hast malgenommen. Die Fläche kennst du aber schon. Rechne zurück." }, { wert: 2.5, text: "Du hast 10 : 4 gerechnet. Das Rechteck hat aber 20 m²." }, { wert: 16, text: "Du hast 20 − 4 gerechnet. Grundseite und Höhe werden aber malgenommen." }] }]);
heft("heft-r", [["Schreib die Formel auf und setz ein, was du kennst.", "10 m² = 4 m · h : 2"], ["Das „: 2“ muss weg. Rechne beide Seiten der Gleichung mal 2.", "20 m² = 4 m · h"], ["Das „4 m“ muss weg. Teile beide Seiten der Gleichung durch 4 m.", "20 m² : 4 m = h"], ["Rechne aus.", "h = 5 m"]]);

function fahne(h = "1 m", A = "?") {
  const { add, P, H } = feld($("w3"), [[0, 0], [100, 60]], { b: 440, h: 270, oben: 36, unten: 40 }); $("w3").insertBefore(el("rect", { width: 720, height: H, fill: "#cdeafc" }), null); const o = P([0, 60]), u = P([0, 0]);
  add(linie([o[0], 14], [o[0], H], { stroke: "#7a4b2a", "stroke-width": 14 })); flaeche(add, [[0, 0], [0, 60], [100, 30]].map(P), "#f7cf5a", 1, "#24221f"); kante(add, u, o, BLAU, 9);
  hoehe(add, P([100, 30]), P([0, 30]), o, null); add(schrift([P([38, 30])[0], P([38, 30])[1] - 22], h, "t-hd")); add(schrift([o[0] - 18, P([0, 30])[1]], "60 cm", "t-gross", "end")); if (A) add(schrift([P([36, 30])[0], P([36, 30])[1] + 24], A, "t-fl"));
}
fahne();
frag($("a-w3"), { frage: "Wie groß ist die Fahne?", einheit: "cm²", wert: 3000, tol: .5, ok: "1 m = 100 cm. A = 60 cm · 100 cm : 2 = 3000 cm². Beide Längen müssen dieselbe Einheit haben, bevor du malnimmst.", dann: () => bewegung($("w3"), 1700, t => fahne(t > 400 ? "100 cm" : "1 m", t > 1200 ? "3000 cm²" : "?")),
  sonst: "Mach zuerst aus 1 m Zentimeter. Die Fahne ist ein Dreieck: A = g · h : 2.", hilfen: ["1 m sind 100 cm. Die 60 cm passen schon.", "Die Grundseite ist 60 cm, die Höhe 100 cm: 60 · 100 = 6000.", "Das Dreieck ist die Hälfte: 6000 : 2 = 3000."],
  fehler: [{ wert: 6000, text: "60 · 100 ist das ganze Rechteck. Die Fahne ist die Hälfte." }, { wert: 30, text: "Du hast mit 1 gerechnet. Das sind aber Meter. Wie viele Zentimeter sind es?" }, { wert: 60, text: "Du hast 60 · 1 gerechnet. Die 1 sind aber Meter. Mach daraus Zentimeter, und halbiere am Ende." }, { wert: .3, tol: .001, text: "0,3 m² stimmt auch. Gefragt sind hier aber cm²." }, { wert: 300, text: "1 m hat nicht 10 cm, sondern mehr. Denk an ein langes Lineal." }, { wert: 160, text: "Du hast zusammengezählt. Für die Fläche musst du malnehmen." }] });

/* ---------- 6 Üben ---------- */
/* D = Dreieck, P = Parallelogramm, T = Trapez, H = Höhe gesucht, G = Grundseite gesucht. schraeg: [v, h, Länge], damit die schräge Seite wirklich so lang ist */
const PLAN = [["D", true], ["H", true], ["T", true], ["P", false], ["D", false]], SCHRAEG = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13]], WINKEL = [0, 20, 90, 160, 180, 200, 270, 335];
let richtig = 0, nr = 0, zuletzt = "";
const ganzzahl = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
/* Schneidet die Strecke p–q das Rechteck k? */
const trifft = (p, q, k) => { let u = 0, v = 1; for (const [a, d, lo, hi] of [[p[0], q[0] - p[0], k.x, k.x + k.width], [p[1], q[1] - p[1], k.y, k.y + k.height]]) { if (Math.abs(d) < 1e-9) { if (a < lo || a > hi) return false; continue; } const s = [(lo - a) / d, (hi - a) / d].sort((x, y) => x - y); u = Math.max(u, s[0]); v = Math.min(v, s[1]); } return u < v; };
const innen = (p, ps) => ps.reduce((da, a, i) => { const b = ps[(i + 1) % ps.length]; return (a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0] ? !da : da; }, false);
/* Zeichnet die Aufgabe. A: Text in der gelben Figur, w: Text an der gesuchten Länge (oder null), paar: Text am ganzen Parallelogramm aus Figur und Zwilling.
   ganz: Gefragt ist gerade das ganze Parallelogramm, dann ist auch der Zwilling gefüllt. Gibt true zurück, wenn alle Texte gut Platz haben. */
function uebBild(f, { A = "?", w = "?", paar = null, ganz = false } = {}) {
  const { art, g, h, v, s, a, c, dreh, form, aussen, bunt, e } = f, S = form === "T" ? [[0, 0], [a, 0], [v + c, h], [v, h]] : form === "P" ? [[0, 0], [g, 0], [g + v, h], [v, h]] : [[0, 0], [g, 0], [aussen ? g + v : v, h]], Z = bunt ? zwilling(S, 180) : [];
  const top = form === "D" ? S[2] : S[3], fuss = [top[0], 0], svg = $("s7"), { add, P, H } = feld(svg, [...S, ...Z, fuss], { dreh, b: bunt ? 520 : 430, h: 270, oben: 58, unten: 100 }), M = P([S.reduce((x, p) => x + p[0], 0) / S.length, h / 2]), z = n => zahl(n) + "\u00a0" + e, B = S.map(P), kanten = B.map((p, i) => [p, B[(i + 1) % B.length]]);
  if (bunt) add(vieleck(Z.map(P), { fill: ganz ? ORANGE : "none", "fill-opacity": .3, stroke: GRAU, "stroke-width": 4, "stroke-dasharray": "11 9" }));
  flaeche(add, B); if (aussen) { add(linie(P([g, 0]), P(fuss), { stroke: TEXT, "stroke-width": 3, "stroke-dasharray": "9 8" })); kanten.push([P([g, 0]), P(fuss)]); }
  kanten.push([P(top), P(fuss)]); const rechts = form === "D" && !aussen && g - v < v; // Text auf der Seite mit mehr Platz
  hoehe(add, P(top), P(fuss), P(aussen || rechts ? [fuss[0] - 1, 0] : [fuss[0] + 1, 0]), art === "H" ? w : z(h), { seit: aussen ? -1 : 1, bei: form === "D" && !aussen ? .36 : .5 });
  kante(add, P([0, 0]), P(S[1]), BLAU); const gt = art === "G" ? w : z(form === "T" ? a : g); if (gt) neben(add, P([0, 0]), P(S[1]), gt, M, "t-gross"); if (form === "T") { kante(add, P(S[2]), P(S[3]), LILA); neben(add, P(S[2]), P(S[3]), z(c), M, "t-z"); }
  let klar = true;
  if (s && aussen) { // Text dreht sich mit der schrägen Seite und liegt im Dreieck an ihr an, sonst könnte er zur langen Seite gehören
    let p = P(S[1]), q = P(top); if (q[0] < p[0]) [p, q] = [q, p]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]), r = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; let n = [-r[1], r[0]]; const o = mitte(p, q); if ((M[0] - o[0]) * n[0] + (M[1] - o[1]) * n[1] < 0) n = n.map(x => -x);
    const m = [o[0] + n[0] * 26, o[1] + n[1] * 26], t = add(schrift(m, z(s))), b = t.getBBox(); t.setAttribute("transform", `rotate(${Math.atan2(r[1], r[0]) * 180 / Math.PI} ${m[0]} ${m[1]})`);
    klar = [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([x, y]) => innen([m[0] + r[0] * x * b.width / 2 - r[1] * y * 14, m[1] + r[1] * x * b.width / 2 + r[0] * y * 14], B)); }
  else if (s) neben(add, P(S[0]), P(top), z(s), P([Math.max(v, g || a), 0]), "", 22);
  const texte = [...svg.querySelectorAll("text")], frei = texte.every(t => t.hasAttribute("transform") || !kanten.some(([p, q]) => trifft(p, q, rand(t, -5))));
  if (paar) { const m = P(mitte(S[1], S[2])), t = schrift(m, paar); add(t); const k = rand(t, 0), b = Math.max(k.width + 22, 46); svg.insertBefore(el("rect", { x: m[0] - b / 2, y: m[1] - 23, width: b, height: 46, rx: 23, fill: "var(--papier)", stroke: TEXT, "stroke-width": 3 }), t); // Schild auf der gemeinsamen Seite: meint beide zusammen
    if (texte.some(x => { const q = rand(x, 2); return q.x < m[0] + b / 2 && m[0] - b / 2 < q.x + q.width && q.y < m[1] + 23 && m[1] - 23 < q.y + q.height; }) || trifft(P(top), P(fuss), { x: m[0] - b / 2, y: m[1] - 23, width: b, height: 46 })) klar = false; }
  let eng = zuEng(svg);
  if (A) { // freier Platz in der gelben Figur, sonst steht der Text darunter
    const t = add(schrift([0, 0], fest(A), "t-fl")), b = t.getBBox(), belegt = [...svg.querySelectorAll("text")].filter(x => x !== t).map(x => rand(x, x.textContent === paar ? 16 : 6)); let best = null, weit = 0; const xs = B.map(p => p[0]), ys = B.map(p => p[1]);
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 8) for (let y = Math.min(...ys); y < Math.max(...ys); y += 8) { if (!innen([x, y], B)) continue;
      let r = 0; for (; r <= 60; r += 5) { const k = { x: x - b.width / 2 - r, y: y - b.height / 2 - r, width: b.width + 2 * r, height: b.height + 2 * r }; if (kanten.some(([p, q]) => trifft(p, q, k)) || belegt.some(q => k.x < q.x + q.width && q.x < k.x + k.width && k.y < q.y + q.height && q.y < k.y + k.height)) break; } if (r > weit) { weit = r; best = [x, y]; } }
    if (!best) { best = [360, H - 26]; t.textContent = fest(`${{ D: "Dreieck", P: "Parallelogramm", T: "Trapez" }[form]}: ${A}`); } t.setAttribute("x", best[0]); t.setAttribute("y", best[1]); }
  return klar && frei && !eng && !zuEng(svg);
}
const rand = (t, r) => { const b = t.getBBox(); return { x: b.x - r, y: b.y - r, width: b.width + 2 * r, height: b.height + 2 * r }; };
function ueben() {
  const [art, gefuehrt] = PLAN[nr] || [wuerfel(["D", "P", "T", "T", "H", "G"]), false], svg = $("s7"), e = wuerfel(["cm", "m"]), q = e + "²"; let f, neu, A; nr++;
  for (let k = 0; k < 4000; k++) {
    const form = art === "H" || art === "G" ? gefuehrt ? "D" : wuerfel(["D", "P"]) : art, mitS = gefuehrt ? false : Math.random() < .7, [v, h, s] = mitS ? wuerfel(SCHRAEG) : [ganzzahl(1, 6), ganzzahl(3, 10), 0], aussen = form === "D" && !gefuehrt && Math.random() < .35;
    f = { art, form, v, h, s, aussen, e, dreh: gefuehrt ? 0 : wuerfel(WINKEL), bunt: gefuehrt };
    if (form === "T") { f.c = ganzzahl(3, gefuehrt ? 6 : 9); f.a = ganzzahl(f.c + 2, gefuehrt ? 11 : 16); if (v + f.c > f.a || (f.a + f.c) % 2 || f.c === h || f.a === h) continue; } else { f.g = ganzzahl(4, 16); if ((!aussen && v >= f.g) || (form === "P" && f.g - v < 2) || f.g === h || f.g === s || (form === "D" && f.g * h % 2)) continue; }
    const br = form === "T" ? f.a : form === "P" || aussen ? f.g + v : f.g; if (br / h > 2.8 || br / h < .7 || (form !== "D" && f.g - v < 2)) continue;
    if (form === "D" && !aussen && (v < 1 || f.g - v < 1)) continue;
    A = form === "T" ? (f.a + f.c) / 2 * h : form === "P" ? f.g * h : f.g * h / 2; neu = art + br + "-" + h; if (neu === zuletzt) continue;
    const gut = art === "H" || art === "G"; if ((!gefuehrt || uebBild(f, { A: gut ? `${A} ${q}` : null, w: null, paar: "?", ganz: true })) && uebBild(f, gut ? { A: `${A} ${q}`, paar: gefuehrt ? `${2 * A} ${q}` : null } : {}) && uebBild(f, { A: `${A} ${q}`, w: `${art === "G" ? f.g : h} ${e}`, paar: gefuehrt && gut ? `${2 * A} ${q}` : null })) break; // haben die Texte keinen Platz, andere Zahlen nehmen
  }
  zuletzt = neu; const { form, g, h, s, a, c } = f, NAME = { D: "Dreieck", P: "Parallelogramm", T: "Trapez" }[form], x = art === "G" ? h : g, was = art === "G" ? "Grundseite" : "Höhe", dop = form === "D" ? 2 * A : A, L2 = art === "G" ? g : h;
  const geg = art === "H" || art === "G" ? `Dieses ${NAME} ist ${A} ${q} groß. ` : `Das ist ein ${NAME}.` + (form === "T" ? " Die blaue und die lila Seite sind parallel." : ""), rueck = art === "H" || art === "G", vorher = gefuehrt ? { A: rueck ? `${A} ${q}` : null, w: null, paar: "?", ganz: true } : { A: rueck ? `${A} ${q}` : "?" };
  uebBild(f, vorher); $("ueb-gegeben").textContent = fest(geg); svg.setAttribute("aria-label", fest(`${geg} ${form === "T" ? `Die parallelen Seiten sind ${a} und ${c} lang.` : art === "G" ? "Die Grundseite ist gesucht." : `Die Grundseite ist ${g} lang.`} ${art === "H" ? "Die Höhe ist gesucht." : `Die Höhe ist ${h}.`}${s ? ` Eine schräge Seite ist ${s} lang.` : ""}`)); $("ueb-neu").classList.remove("haupt");
  const merk = (t, bild) => () => { uebBild(f, bild); $("ueb-gegeben").innerHTML = `${fest(geg)} <strong>${fest(t)}</strong>`; }, schief = s ? ` Die ${s} ${e} sind eine schräge Seite, du brauchst sie nicht.` : "", ganz = { wert: g + h, text: "Du hast zusammengezählt. Für die Fläche musst du malnehmen." }; let liste;
  if (art === "D") liste = [...(gefuehrt ? [{ frage: "Das gelbe und das gestrichelte Dreieck sind gleich. Wie groß ist das ganze Parallelogramm?", einheit: q, wert: g * h, nach: merk(`Beide Dreiecke zusammen sind ${g * h} ${q} groß.`, {}), sonst: "Grundseite mal Höhe.", hilfen: [`Die Grundseite ist ${g} ${e}, die Höhe ${h} ${e}.`, `${g} · ${h} = ${g * h}.`], fehler: [ganz] }] : []),
    { frage: "Wie groß ist das Dreieck?", einheit: q, wert: A, ok: `A = g · h : 2 = ${g} · ${h} : 2 = ${A}.${schief}`, sonst: "Such den rechten Winkel. Dort treffen sich Grundseite und Höhe. Am Ende durch 2.", hilfen: [`Die Grundseite ist ${g} ${e}, die Höhe ${h} ${e}.${schief}`, `${g} · ${h} = ${g * h}. Das sind zwei Dreiecke.`, `Ein Dreieck ist die Hälfte: ${g * h} : 2 = ${A}.`],
      fehler: [{ wert: g * h, text: `${g} · ${h} ist das ganze Parallelogramm. Das Dreieck ist die Hälfte.` }, ...(s ? [{ wert: g * s / 2, text: `Du hast mit ${s} ${e} gerechnet. Das ist die schräge Seite. Die Höhe steht im rechten Winkel zur Grundseite.` }, { wert: g * s, text: `Du hast ${g} · ${s} gerechnet. Das ist die schräge Seite. Nimm die Höhe, und halbiere am Ende.` }, { wert: h * s / 2, text: `Die ${s} ${e} sind nicht die Grundseite. Welche Seite steht im rechten Winkel zur Höhe?` }] : []), ganz] }];
  else if (art === "P") liste = [{ frage: "Wie groß ist das Parallelogramm?", einheit: q, wert: A, ok: `A = g · h = ${g} · ${h} = ${A}.${schief}`, sonst: "Such den rechten Winkel. Dort treffen sich Grundseite und Höhe.", hilfen: [`Die Grundseite ist ${g} ${e}, die Höhe ${h} ${e}.${schief}`, `A = g · h = ${g} · ${h} = ${A}.`],
    fehler: [{ wert: g * h / 2, text: "Du hast halbiert. Das Parallelogramm wird aber ein ganzes Rechteck." }, ...(s ? [{ wert: g * s, text: `Du hast mit ${s} ${e} gerechnet. Das ist die schräge Seite. Die Höhe steht im rechten Winkel zur Grundseite.` }, { wert: h * s, text: `Die ${s} ${e} sind nicht die Grundseite. Welche Seite steht im rechten Winkel zur Höhe?` }, { wert: 2 * (g + s), text: "Das ist der Weg außen herum. Gefragt ist die Fläche." }] : []), ganz] }];
  else if (art === "T") { const S2 = a + c; liste = [...(gefuehrt ? [{ frage: "Das gelbe und das gestrichelte Trapez sind gleich. Wie groß ist das ganze Parallelogramm?", einheit: q, wert: 2 * A, nach: merk(`Beide Trapeze zusammen sind ${2 * A} ${q} groß.`, {}), sonst: "Wie lang ist das Parallelogramm unten? Dort liegen a und c hintereinander.", hilfen: [`Unten liegen a und c hintereinander: ${a} + ${c} = ${S2}.`, `Mal die Höhe: ${S2} · ${h} = ${2 * A}.`],
      fehler: [{ wert: a * h, text: `Du hast ${a} · ${h} gerechnet. Unten liegt beim zweiten Trapez aber noch die Seite c.` }, { wert: S2, text: "So lang ist das Parallelogramm unten. Jetzt fehlt noch die Höhe." }, { wert: 2 * a * h, text: "Das zweite Trapez steht auf dem Kopf. Bei ihm liegt c unten." }] }] : []),
    { frage: "Wie groß ist das Trapez?", einheit: q, wert: A, ok: `A = (a + c) · h : 2 = (${a} + ${c}) · ${h} : 2 = ${2 * A} : 2 = ${A}.${schief}`, sonst: "Zähl die parallelen Seiten zusammen, dann mal die Höhe und durch 2.", hilfen: [`Die parallelen Seiten sind ${a} ${e} und ${c} ${e}, die Höhe ist ${h} ${e}.${schief}`, `${a} + ${c} = ${S2}. Und ${S2} · ${h} = ${2 * A}. Das sind zwei Trapeze.`, `Eins ist die Hälfte: ${2 * A} : 2 = ${A}.`],
      fehler: [{ wert: 2 * A, text: "Das ist doppelt so viel. Hast du das Halbieren vergessen?" }, { wert: a * h, text: `So groß wäre ein Rechteck mit ${a} ${e} Länge. Die andere parallele Seite ist aber kürzer.` }, { wert: c * h, text: `So groß wäre ein Rechteck mit ${c} ${e} Länge. Die andere parallele Seite ist aber länger.` }, { wert: a * c, text: "Du hast die parallelen Seiten malgenommen. Zähl sie zusammen." }, { wert: a + c * h / 2, text: "Die Klammer kommt zuerst dran: Zähl erst a und c zusammen." }, { wert: S2, text: "Das sind die parallelen Seiten zusammen. Jetzt mal die Höhe und durch 2." }, ...(s ? [{ wert: S2 * s / 2, text: `Du hast mit ${s} ${e} gerechnet. Das ist die schräge Seite. Die Höhe steht im rechten Winkel zu den parallelen Seiten.` }] : [])] }]; }
  else { const zwei = [`${A} · 2 = ${dop}. So groß sind zwei solche Dreiecke, also ein Parallelogramm.`]; liste = [...(gefuehrt ? [{ frage: "Das gelbe und das gestrichelte Dreieck sind gleich. Wie groß ist das ganze Parallelogramm?", einheit: q, wert: dop, nach: merk(`Beide Dreiecke zusammen sind ${dop} ${q} groß.`, { A: `${A} ${q}`, paar: `${dop} ${q}` }), sonst: `Ein Dreieck ist ${A} ${q} groß. Wie viel sind zwei?`, hilfen: [`Ein Dreieck ist ${A} ${q} groß.`, `2 · ${A} = ${dop}.`], fehler: [{ wert: A / 2, text: "Du hast halbiert. Zwei Dreiecke sind aber größer als eins." }, { wert: A * x, text: `Du hast ${A} · ${x} gerechnet. ${A} ${q} ist aber schon die Fläche von einem Dreieck.` }] }] : []),
    { frage: `Wie lang ist die ${was}?`.replace("lang ist die Höhe", "groß ist die Höhe"), einheit: e, wert: L2, ok: `${form === "D" ? `${A} · 2 = ${dop}, und ` : ""}${dop} : ${x} = ${L2}.${schief}`, sonst: "Du kennst die Fläche schon. Rechne zurück.", hilfen: [...(form === "D" ? zwei : []), `Grundseite mal Höhe ergibt ${dop}. ${art === "G" ? "Die Höhe" : "Die Grundseite"} ist ${x} ${e}.${schief}`, `${dop} : ${x} = ${L2}.`],
      fehler: [...(form === "D" ? [{ wert: A / x, text: `Du hast ${A} : ${x} gerechnet. ${A} ${q} ist aber nur ein Dreieck. Nimm zuerst mal 2.` }, { wert: A / 2 / x, text: "Du hast halbiert. Zurück musst du aber verdoppeln." }] : [{ wert: 2 * A / x, text: "Du hast verdoppelt. Das brauchst du nur beim Dreieck." }]), { wert: A * x, text: "Du hast malgenommen. Die Fläche kennst du aber schon. Rechne zurück." }, { wert: A - x, text: "Du hast abgezogen. Grundseite und Höhe werden aber malgenommen. Das Gegenteil ist geteilt." }, ...(s ? [{ wert: dop / s, text: `Du hast durch ${s} geteilt. Das ist die schräge Seite.` }] : [])] }]; }
  const ende = liste[liste.length - 1]; ende.offen = true;
  ende.dann = (versuche, stufe) => { uebBild(f, { A: `${A} ${q}`, w: `${L2} ${e}`, paar: gefuehrt && rueck ? `${dop} ${q}` : null });
    if (stufe >= ende.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); };
  schritte($("a-ueben"), liste);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => +$("a-ueben").dataset.soll; // für tools/pruefen.mjs

/* ---------- 7 Erwisch ihn ---------- */
function giebel(svg, { t = null, A = null } = {}) {
  const { add, P, H } = feld(svg, [[0, 0], [8, 3]], { b: 480, h: 240, oben: 40, unten: 110 }); svg.insertBefore(el("rect", { width: 720, height: H, fill: "#cdeafc" }), null); const u = P([0, 0])[1];
  add(el("rect", { x: P([0, 0])[0], y: u, width: P([8, 0])[0] - P([0, 0])[0], height: H - u, fill: "#f3e3c3" })); flaeche(add, [[0, 0], [8, 0], [4, 3]].map(P), "#e0b27a", 1, "#8a6a3e");
  const r = hoehe(add, P([4, 3]), P([4, 0]), P([8, 0]), "3 m"); neben(add, P([0, 0]), P([4, 3]), "5 m", P([4, 0])); mass(add, P([0, 0]), P([8, 0]), "8 m", [0, 24], "t-gross", BLAU); if (t !== null) { blinkt(r.e, t, 300); blinkt(r.e, t, 1300); } if (A) add(schrift(P([2.75, .6]), A));
}
giebel($("e1")); giebel($("e2"));
erwisch([["Der Giebel ist ein Dreieck. Die Grundseite ist unten: g = 8 m", "Diese Zeile stimmt. Unten ist der Giebel 8 m breit."], ["Die Höhe ist h = 5 m", null], ["g · h = 8 · 5 = 40", "Das ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."], ["Davon die Hälfte: A = 20 m²", "Das Ergebnis ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]].map(z => z.map(x => x && fest(x))),
  { richtig: { 2: fest("Die Höhe ist h = 3 m"), 3: fest("g · h = 8 · 3 = 24"), 4: "" }, tipp: "Such den rechten Winkel im Bild.", ok: fest("5 m ist die schräge Dachkante. Die Höhe steht im rechten Winkel zur Grundseite. Im Bild blinkt sie.") });
$("zeilen").querySelectorAll("button")[1].addEventListener("click", ev => { const b = ev.currentTarget; if (!b.dataset.lief) { b.dataset.lief = 1; bewegung($("e1"), 2300, t => giebel($("e1"), { t })); } });
frag($("a-erwisch"), { frage: "Wie groß ist der Giebel?", einheit: "m²", wert: 12, dann: () => giebel($("e2"), { A: "12 m²" }), ok: "g = 8 m und h = 3 m. A = 8 · 3 : 2 = 12.",
  fehler: [{ wert: 20, text: "20 m² hat auch der Professor. Er hat mit der schrägen Dachkante gerechnet. Wo ist die Höhe?" }, { wert: 24, text: "8 · 3 ist das ganze Rechteck. Das Dreieck ist die Hälfte." }, { wert: 40, text: "Du hast 8 · 5 gerechnet. 5 m ist die schräge Dachkante. Und am Ende musst du noch halbieren." }, { wert: 7.5, text: "Du hast 5 · 3 : 2 gerechnet. Die Grundseite ist aber unten." }, { wert: 6, text: "Das ist nur eine Hälfte vom Giebel. Die Grundseite geht über die ganze Breite." }],
  sonst: "Such den rechten Winkel. Dort treffen sich Grundseite und Höhe.", hilfen: ["Die Grundseite ist 8 m, die Höhe 3 m. Die 5 m brauchst du nicht.", "8 · 3 = 24.", "Das Dreieck ist die Hälfte: 24 : 2 = 12."] });

/* ---------- 8 Zum Schluss ---------- */
const XT = { a: "12 m", c: "6 m", h: "4 m", s: "5 m" }; rasen($("x1"), { text: XT });
function wohnzimmer() {
  const svg = $("szene-ende").appendChild(el("svg", { viewBox: "0 0 720 430", role: "img", "aria-label": "Das Wohnzimmer von Professor Daumen. Auf dem ganzen Boden liegt Rasen. Er steht neben dem Sofa und gießt ihn. Auf seinem Kopf sitzt eine Ente." })), add = e => (svg.append(e), e);
  add(el("rect", { width: 720, height: 290, fill: "#f6e6cf" })); add(el("rect", { y: 280, width: 720, height: 12, fill: "#c9a878" })); add(el("rect", { y: 292, width: 720, height: 138, fill: GRAS }));
  for (let i = 0; i < 70; i++) { const x = (i * 97) % 715 + 3, y = 306 + (i * 53) % 118; add(weg(`M${x} ${y}l-4-12M${x} ${y}l1-15M${x} ${y}l6-11`, { stroke: GRASD, "stroke-width": 3 })); }
  add(el("rect", { x: 70, y: 40, width: 150, height: 120, fill: "#cdeafc", stroke: "#8a6a3e", "stroke-width": 9 })); add(el("rect", { x: 138, y: 128, width: 12, height: 22, fill: "#7a4b2a" })); add(el("path", { d: "M104 132L144 66L184 132Z", fill: "#2f7d46" }));
  add(el("rect", { x: 40, y: 205, width: 270, height: 95, rx: 22, fill: "#8a1660" })); add(el("rect", { x: 30, y: 260, width: 290, height: 72, rx: 16, fill: "#a52a78" })); for (const x of [22, 292]) add(el("rect", { x, y: 238, width: 36, height: 94, rx: 14, fill: "#74104f" }));
  for (const x of [48, 292]) add(el("rect", { x, y: 328, width: 12, height: 22, fill: "#5a3a20" }));
  const p = profBei(svg, 590, 408, 1, 0, 1.75, ["steht", { arm: [107, 107], hand: "faust", gesicht: "stolz" }]); p.querySelector(".ente").setAttribute("opacity", 1);
  add(weg("M508 206q-20-30-46 0", { stroke: "#1259a8", "stroke-width": 8 })); add(el("path", { d: "M452 206H512L506 258H458Z", fill: "#3f86c9", stroke: "#1259a8", "stroke-width": 4 })); add(weg("M456 240L416 214", { stroke: "#1259a8", "stroke-width": 11 })); add(weg("M408 226L424 204", { stroke: "#1259a8", "stroke-width": 8 }));
  for (const [x, y] of [[404, 238], [396, 262], [408, 278], [388, 300], [402, 318], [380, 336]]) { const d = add(el("circle", { cx: x, cy: y, r: 5, fill: "#4a9ad0" })); if (!ruhig) d.animate([{ transform: "translateY(-12px)", opacity: 1 }, { transform: "translateY(26px)", opacity: .2 }], { duration: 700, iterations: 14 }); }
  spricht($("blase-ende"), fest("„Der Rest liegt im Wohnzimmer. 6 m mal 4 m, das hat genau gepasst.“"));
}
frag($("a-ende"), { frage: "Wie viel Rasen braucht er wirklich?", einheit: "m²", wert: 36, ok: "a = 12 m, c = 6 m, h = 4 m. A = (12 + 6) · 4 : 2 = 72 : 2 = 36. Gekauft hat er 60 m². 60 − 36 = 24, also sind 24 m² übrig.",
  dann: () => { $("ende-merke").hidden = false; wohnzimmer(); bewegung($("x1"), 3800, t => rasen($("x1"), { text: XT, bahnen: 4 * Math.min(Math.max((t - 400) / 2800, 0), 1), ergebnis: t > 3300 ? "36 m²" : null })); },
  fehler: [{ wert: 60, text: "60 m² hat der Professor ausgerechnet, mit der schrägen Kante. Die Fläche ist ein Trapez. Welche Höhe hat sie?" }, { wert: 72, text: "Das ist doppelt so viel, wie es sein soll. Hast du das Halbieren vergessen?" }, { wert: 48, text: "Du hast 12 · 4 gerechnet. Oben ist die Fläche aber nur 6 m lang." }, { wert: 24, text: "Du hast 6 · 4 gerechnet. Unten ist die Fläche aber 12 m lang." }, { wert: 45, text: "Du hast mit der schrägen Kante gerechnet. Die Höhe steht im rechten Winkel zu den parallelen Seiten." }, { wert: 18, text: "18 m sind beide parallelen Seiten zusammen. Jetzt mal die Höhe und durch 2." }],
  sonst: "Welche Figur ist das? Welche zwei Seiten sind parallel?", hilfen: ["Die Fläche ist ein Trapez: a = 12 m, c = 6 m, h = 4 m. Die 5 m brauchst du nicht.", "12 + 6 = 18. Und 18 · 4 = 72.", "Davon die Hälfte: 72 : 2 = 36."] });
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-p5", { satz: "„Die 5 m brauche ich nicht? Dabei war das Messen dort am schwersten.“" });
nachHilfe("a-d5", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„8 m² zu viel. Zum Glück war es diesmal kein Rasen.“" });
starten();

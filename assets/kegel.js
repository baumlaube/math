"use strict";
/* Lektion Pyramide und Kegel: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Räumliche Zeichnung und Farben wie bei Prisma und Zylinder: Grundfläche gelb, Körperhöhe h türkis, Radius orange, Mantel lila.
   Rot ist alles, was schräg außen liegt: Seitenlinie s vom Kegel und Höhe hₛ der Seitenfläche. */
const GELB = "var(--fl-bild)", HK = "var(--hk)", HD = "var(--hd)", RAD = "var(--klein)", BLAU = "var(--gross)", LILA = "var(--z)", GRAU = "var(--leise)", TEXT = "var(--text)";
const hellVon = (f, p) => `color-mix(in srgb, ${f} ${p}%, var(--papier))`, GM = hellVon(GELB, 55), MM = hellVon(LILA, 20), KM = hellVon(GRAU, 14), WASSER = "#5aaede";
const leer = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const mix = (p, q, u) => p + (q - p) * u;
const vieleck = (ps, attr) => el("polygon", { points: punkte(ps), "stroke-linejoin": "round", ...attr });
const zug = (ps, attr) => el("polyline", { points: punkte(ps), fill: "none", "stroke-linejoin": "round", "stroke-linecap": "round", ...attr });

/* ---------- Räumlich zeichnen: X nach rechts, Y nach oben, Z nach hinten. Der Blick lässt sich für das Netz bis genau von oben drehen. ---------- */
const GRAD = Math.PI / 180, SN = Math.sin(20 * GRAD), CN = Math.cos(20 * GRAD);
let bn = 20, bs = 30; // Neigung und Seitendrehung in Grad. 30 statt 42 wie beim Prisma, sonst liegt die Körperhöhe genau hinter der vorderen Kante
const blick = ([X, Y, Z]) => { const s = Math.sin(bs * GRAD), c = Math.cos(bs * GRAD), sn = Math.sin(bn * GRAD), cn = Math.cos(bn * GRAD), t = Z * c - X * s; return [X * c + Z * s, Y * cn + t * sn, t * cn - Y * sn]; }; // rechts, hoch, Tiefe
const vonOben = (u, f) => { bn = 20 + 70 * u; bs = 30 * (1 - u); try { f(); } finally { bn = 20; bs = 30; } };
/* Passt alle Ecken in das Feld mit Mitte (x, y), Breite b, Höhe h. Gibt die Abbildung Raum → Bild zurück. */
function raum(ecken, { x = 360, y, b, h }) {
  const q = ecken.map(blick), g = i => [Math.min(...q.map(p => p[i])), Math.max(...q.map(p => p[i]))], [x0, x1] = g(0), [y0, y1] = g(1), m = Math.min(b / (x1 - x0), h / (y1 - y0));
  const P = p => { const r = blick(p); return [x + (r[0] - (x0 + x1) / 2) * m, y - (r[1] - (y0 + y1) / 2) * m]; };
  P.m = m; return P;
}
const minus = (a, b) => a.map((v, i) => v - b[i]), kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mal = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
/* Eckiger Körper. farben[i] = Farbe der Fläche i. Verdeckte Kanten sind gestrichelt. zu: undurchsichtig, ohne verdeckte Kanten */
function koerper(add, P, e, flaechen, { farben = {}, sonst = GRAU, deck = .13, kante = TEXT, dick = 4, zu = false } = {}) {
  const mitte = [0, 1, 2].map(i => e.reduce((s, p) => s + p[i], 0) / e.length), kanten = new Map();
  const vorn = flaechen.map(f => { let n = kreuz(minus(e[f[1]], e[f[0]]), minus(e[f[2]], e[f[0]])); if (mal(n, minus(e[f[0]], mitte)) < 0) n = n.map(v => -v); return blick(n)[2] < -1e-9; });
  flaechen.forEach((f, i) => f.forEach((a, j) => { const b = f[(j + 1) % f.length], k = [Math.min(a, b), Math.max(a, b)].join(); kanten.set(k, kanten.get(k) || vorn[i]); }));
  const male = s => flaechen.forEach((f, i) => { if (vorn[i] !== s) return; const ps = f.map(j => P(e[j])), eigen = farben[i];
    if (zu) add(vieleck(ps, { fill: "var(--papier)" })); add(vieleck(ps, { fill: eigen || sonst, "fill-opacity": eigen ? .5 : zu && sonst !== GRAU ? 1 : deck })); });
  const striche = s => kanten.forEach((v, k) => { if (v !== s) return; const [a, b] = k.split(",").map(i => P(e[i])); add(linie(a, b, { stroke: s ? kante : GRAU, "stroke-width": s ? dick : 2.5, ...(s ? {} : { "stroke-dasharray": "9 8" }) })); });
  if (!zu) { male(false); striche(false); } male(true); striche(true);
}
/* Maßlinie von p nach q, um ab verschoben. Der Text steht auf derselben Seite, weiter außen. */
function mass(add, p, q, t, ab, kl, farbe) {
  const l = Math.hypot(...ab), n = [ab[0] / l, ab[1] / l], v = r => [r[0] + ab[0], r[1] + ab[1]], s = { stroke: farbe, "stroke-width": 5 }; p = v(p); q = v(q);
  add(linie(p, q, s)); for (const r of [p, q]) add(linie([r[0] - n[0] * 9, r[1] - n[1] * 9], [r[0] + n[0] * 9, r[1] + n[1] * 9], { ...s, "stroke-width": 3 }));
  return add(schrift([(p[0] + q[0]) / 2 + n[0] * 18, (p[1] + q[1]) / 2 + n[1] * 30], t, kl, n[0] > .4 ? "start" : n[0] < -.4 ? "end" : "middle"));
}
const HALB = (x, y, R, unten, S = SN) => `M${x - R} ${y}A${R} ${R * S} 0 0 ${unten ? 0 : 1} ${x + R} ${y}`;
const ellipse = (x, y, R, attr, S = SN) => el("ellipse", { cx: x, cy: y, rx: R, ry: Math.abs(R * S), ...attr });
const zuFlach = (R, h) => h - 2 * R * SN < 44; // zwischen Deckel und Boden ist kein Platz für eine Zahl, dann steht sie darunter
function zyl(add, { x, y, R, h, schub = 1, voll = 0, text = {}, glas = false, linkshoehe = false, G = GELB }) {
  const hh = h * schub, o = y - hh;
  if (!glas) add(el("path", { d: `M${x - R} ${o}V${y}A${R} ${R * SN} 0 0 0 ${x + R} ${y}V${o}Z`, fill: GRAU, "fill-opacity": .13 }));
  if (voll > 0) { const w = y - h * voll; add(el("path", { d: `M${x - R} ${w}V${y}A${R} ${R * SN} 0 0 0 ${x + R} ${y}V${w}A${R} ${R * SN} 0 0 0 ${x - R} ${w}Z`, fill: WASSER, "fill-opacity": .55 })); add(ellipse(x, w, R, { fill: "#8fd0f2", "fill-opacity": .9, stroke: WASSER, "stroke-width": 2 })); }
  if (!glas) add(ellipse(x, y, R, { fill: G, "fill-opacity": G === GELB ? .45 : .13 }));
  add(el("path", { d: HALB(x, y, R, false), fill: "none", stroke: GRAU, "stroke-width": 2.5, "stroke-dasharray": "9 8" }));
  add(el("path", { d: HALB(x, y, R, true) + `V${o}M${x - R} ${y}V${o}`, fill: "none", stroke: TEXT, "stroke-width": 4 }));
  add(ellipse(x, o, R, { fill: glas ? "none" : G, "fill-opacity": G !== GELB ? .13 : schub < 1 ? .85 : .45, stroke: TEXT, "stroke-width": 4 }));
  if (text.r) { add(linie([x, o], [x + R, o], { stroke: RAD, "stroke-width": 7 })); add(el("circle", { cx: x, cy: o, r: 6, fill: TEXT })); add(schrift([x + R / 2, o - R * SN - 24], text.r, "t-klein")); }
  if (text.d) { add(linie([x - R, o], [x + R, o], { stroke: BLAU, "stroke-width": 7 })); add(schrift([x, o - R * SN - 24], text.d, "t-gross")); }
  if (text.h) mass(add, [x + (linkshoehe ? -R : R), y], [x + (linkshoehe ? -R : R), o], text.h, [linkshoehe ? -22 : 24, 0], "t-h", HK);
  if (text.V && zuFlach(R, h)) add(schrift([x, y + R * SN + 34], text.V)); else if (text.V) add(text.V.length * 17 > 2 * R ? schrift([x - R - 16, y - h * .42], text.V, "", "end") : schrift([x, y - h * .42], text.V)); // passt es nicht hinein, steht es links daneben
}
/* ---------- Rechnen mit π: 3,14 und π-Taste gelten beide, auch ein gerundeter Zwischenschritt ---------- */
const mitPi = f => { const a = f(3.14), b = f(Math.PI); return { wert: (a + b) / 2, tol: Math.abs(a - b) / 2 + Math.max(Math.min(.5, .01 * b), .0025 * b) }; };
const irr = (f, text) => { const { wert } = mitPi(f); return { wert, tol: .006 * wert + .01, text }; };
const mal3 = v => ({ wert: v, tol: .004 * v + .01, text: "Du hast mit 3 gerechnet. Das ist etwas zu wenig. Nimm 3,14." });
const eins = n => zahl(rund(n, 1), 1), NUR_EINS = " Runde auf eine Stelle nach dem Komma.";
const taste = (f, e) => eins(f(3.14)) === eins(f(Math.PI)) ? "" : ` Mit der π-Taste kommen ${eins(f(Math.PI))} ${e} heraus.`;
const fast = (l, sonst) => n => Math.abs(n - l) < .035 * l ? "Fast. Rechne mit 3,14 und runde erst ganz am Ende." : sonst;
const fast3 = (l, sonst) => n => Math.abs(n - l) < .035 * l ? "Fast. Teile genau durch 3, denn 0,33 ist zu ungenau. Runde erst ganz am Ende." : sonst;
const fest = t => t.replace(/ ([·:]) (?=\S)/g, "\u00a0$1\u00a0").replace(/(\d) (?=(?:cm|m|Liter)\b)/g, "$1\u00a0");
const frag = (ziel, o) => aufgabe(ziel, { ...o, frage: fest(o.frage), ok: fest(o.ok || ""), hilfen: o.hilfen.map(fest), sonst: typeof o.sonst === "function" ? n => fest(o.sonst(n)) : fest(o.sonst), fehler: (o.fehler || []).filter(f => Math.abs(f.wert - o.wert) > (o.tol ?? .05) + (f.tol ?? 0)).map(f => ({ ...f, text: fest(f.text) })) });
/* Aufgabe in mehreren Schritten. Wer gleich das Endergebnis eintippt, ist fertig. nach: was nach einem Zwischenschritt passiert. soll: Antwort der offenen Frage, für tools/pruefen.mjs */
function schritte(ziel, liste, i = 0) {
  const s = liste[i], ende = liste[liste.length - 1], frage = `Schritt ${i + 1} von ${liste.length}: ${s.frage}`; ziel.dataset.soll = s.wert;
  if (i === liste.length - 1) return frag(ziel, { ...s, frage });
  const weiter = () => { s.nach && s.nach(); schritte(ziel, liste, i + 1); };
  frag(ziel, { ...s, frage, offen: true, dann: () => { weiter(); ziel.querySelector("input").focus({ preventScroll: true }); inSicht(ziel); } });
  ziel.querySelector("form").addEventListener("submit", ev => {
    const t = ziel.querySelector("input").value, n = lies(t); if (nahe(n, s.wert, s.tol ?? .05) || !nahe(n, ende.wert, ende.tol ?? .05)) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); for (let j = i; j < liste.length - 1; j++) liste[j].nach && liste[j].nach();
    schritte(ziel, liste, liste.length - 1); ziel.querySelector("input").value = t; ziel.querySelector("form").requestSubmit(); }, true);
}

const heft = zeilen => heftSchritte(zeilen.map(z => z.map(fest)));

/* Bewegung schon vor der Frage: Das Bild klebt dabei nicht am oberen Rand (Klasse vorher, siehe kegel.css) */
const vorfuehren = (id, ms, bild, links) => { $(id).closest(".rahmen").classList.add("vorher"); bewegung($(id), ms, bild, links); };
const danach = (id, ...rest) => { $(id).closest(".rahmen").classList.remove("vorher"); bewegung($(id), ...rest); };
const profDazu = (svg, x, y, sx = 1, w = 0) => { const p = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) rotate(${w}) scale(${1.62 * sx} 1.62)` }); p.innerHTML = profBild("steht"); svg.append(p); return p; };
const spricht = (blase, t) => { blase.innerHTML = `<small>Professor Daumen:</small> ${t}`; blase.hidden = false; };

/* ---------- Kegel. (x, y) = Mitte vom Kreis, R = Radius im Bild, H = Höhe im Bild (schon verkürzt). ab: Die Spitze zeigt nach unten (Eistüte). ---------- */
const WAFFEL = "#e3b778";
function kreisKante(x, y, R, H, ab) { const d = ab ? 1 : -1, c = Math.min(.98, R * SN / H), tx = R * Math.sqrt(1 - c * c), ty = y + d * R * SN * c; return { d, tx, ty, S: [x, y + d * H] }; }
function kegel(add, { x, y, R, H, ab = false, voll = 0, text = {}, farbe = GRAU, deck = .13, grund = GELB, winkel = true, vPlatz = [600, 46] }) {
  const { d, tx, ty, S } = kreisKante(x, y, R, H, ab), ry = R * SN, fern = `M${x - tx} ${ty}A${R} ${ry} 0 1 ${ab ? 1 : 0} ${x + tx} ${ty}`, nah = `M${x - tx} ${ty}A${R} ${ry} 0 0 ${ab ? 0 : 1} ${x + tx} ${ty}`;
  add(el("path", { d: `${fern}L${S[0]} ${S[1]}Z`, fill: farbe, "fill-opacity": deck }));
  if (voll > 0) { const f = Math.cbrt(voll), r = R * f, yw = S[1] - H * f, k = kreisKante(x, yw, r, H * f, true); // nur bei der Eistüte
    add(el("path", { d: `M${x - k.tx} ${k.ty}A${r} ${r * SN} 0 1 1 ${x + k.tx} ${k.ty}L${S[0]} ${S[1]}Z`, fill: WASSER, "fill-opacity": deck === 1 ? .95 : .6 })); add(ellipse(x, yw, r, { fill: "#8fd0f2", "fill-opacity": .9, stroke: WASSER, "stroke-width": 2 })); }
  else if (grund) add(ellipse(x, y, R, { fill: grund, "fill-opacity": .45 }));
  add(el("path", ab ? { d: nah, fill: "none", stroke: TEXT, "stroke-width": 4 } : { d: nah, fill: "none", stroke: GRAU, "stroke-width": 2.5, "stroke-dasharray": "9 8" }));
  add(el("path", { d: `${fern}L${S[0]} ${S[1]}Z`, fill: "none", stroke: TEXT, "stroke-width": 4, "stroke-linejoin": "round" }));
  const M = [x, y], Q = [x + R, y];
  if (text.h && winkel) { const w = 15; add(zug([[x + w, y], [x + w, y + d * w], [x, y + d * w]], { stroke: TEXT, "stroke-width": 2.5 })); }
  if (text.r) { add(linie(M, Q, { stroke: RAD, "stroke-width": 7 })); add(schrift([x + R / 2, y - d * (ry + 25)], text.r, "t-klein")); }
  if (text.h) { const q = Math.max(.42, Math.min(.68, ry / H + .2)), m = [x, y + d * H * q], xl = x - R * (1 - q) * 1.06; add(linie(M, S, { stroke: HK, "stroke-width": 6 })); add(linie(m, [xl - 14, m[1]], { stroke: HK, "stroke-width": 2, "stroke-dasharray": "3 7" })); add(schrift([xl - 22, m[1]], text.h, "t-h", "end")); }
  if (text.s) { const l = Math.hypot(H, R), ab2 = 18 + 16 * R / l; add(linie(Q, S, { stroke: HD, "stroke-width": 7 })); add(schrift([x + R / 2 + H / l * ab2, y + d * H / 2 + d * R / l * ab2 * (ab ? .6 : 1)], text.s, "t-hd", "start")); }
  if (text.r || text.h) add(el("circle", { cx: x, cy: y, r: 6, fill: TEXT }));
  if (text.G) add(schrift([x, y - d * (ry + 25)], text.G, "t-fl"));
  if (text.V) add(schrift(vPlatz, text.V));
  return { S, Q };
}
/* Bild mit einem Kegel, r und h in den Einheiten der Aufgabe */
function kegelbild(svg, { r, h, hoehe = 390, breite = 400, ab = false, ...rest }) {
  const m = Math.min(breite / (2 * r), (hoehe - 105) / (h * CN + r * SN)), R = r * m, H = h * m * CN, oben = (hoehe - H - R * SN - 50) / 2, add = leer(svg, hoehe), o = { x: 345, y: ab ? oben + 50 + R * SN : oben + H, R, H, ab };
  kegel(add, { ...o, ...rest }); return { add, m, ...o };
}
/* Die Seitenlinie s als loser Stab: u = 0 liegt am Kegel an, u = 1 steht senkrecht. Dreht sich um die Spitze (Eistüte) oder um den Fuß (Zelt). */
function stabDreht(add, { x, y, R, H, ab }, u, text) {
  const r = R, h = H / CN, s = Math.hypot(r, h), w = Math.atan2(r, h) * (1 - u), fest = ab ? [x, y + H] : [x + R, y], ende = [fest[0] + (ab ? 1 : -1) * s * Math.sin(w), fest[1] - s * Math.cos(w) * CN];
  add(linie(fest, ende, { stroke: "var(--papier)", "stroke-width": 13 })); add(linie(fest, ende, { stroke: HD, "stroke-width": 8 }));
  if (u === 1 && text) add(schrift([ende[0] + 16, ende[1] + 14], text, "t-hd", "start")); return ende;
}

/* ---------- Quadratische Pyramide, Seite a, Höhe h ---------- */
const PF = [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], pyrEcken = (a, h) => [[0, 0, 0], [a, 0, 0], [a, 0, a], [0, 0, a], [a / 2, h, a / 2]];
/* wand: Haus darunter, so hoch. text: { a, h, hs, G, V } */
function pyramide(add, { a, h, feld, text = {}, wand = 0, farben = { 0: GELB }, deck, vPlatz = [600, 46] }) {
  const e = pyrEcken(a, h), P = raum([...e, ...(wand ? [[0, -wand, 0], [a, -wand, 0], [a, -wand, a]] : [])], feld), M = P([a / 2, 0, a / 2]), S = P(e[4]), F = P([a, 0, a / 2]);
  if (wand) { const g = { stroke: GRAU, "stroke-width": 2.5 };
    for (const w of [[[0, -wand, 0], [a, -wand, 0], [a, 0, 0], [0, 0, 0]], [[a, -wand, 0], [a, -wand, a], [a, 0, a], [a, 0, 0]]]) { add(vieleck(w.map(P), { fill: "var(--papier)" })); add(vieleck(w.map(P), { fill: KM, ...g })); }
    for (const z of [.2, .6]) { add(vieleck([[z, .75], [z + .2, .75], [z + .2, .25], [z, .25]].map(([q, y]) => P([a * q, -wand * y, 0])), { fill: "#bcdcf0", stroke: GRAU, "stroke-width": 2 })); } }
  koerper(add, P, e, PF, { farben, deck });
  if (text.h) { const m = [M[0], M[1] + (S[1] - M[1]) * (h < .7 * a ? .6 : .42)], A = P(e[0]), xl = A[0] + (S[0] - A[0]) * Math.max(0, Math.min(1, (A[1] - m[1]) / (A[1] - S[1]))); add(linie(M, S, { stroke: HK, "stroke-width": 6 })); if (text.h !== " ") { add(linie(m, [xl - 14, m[1]], { stroke: HK, "stroke-width": 2, "stroke-dasharray": "3 7" })); add(schrift([xl - 22, m[1]], text.h, "t-h", "end")); } }
  if (text.hs) { const v = h < .7 * a ? .6 : .45, m = [mix(F[0], S[0], v), mix(F[1], S[1], v)], C = P(e[2]), xr = C[0] + (S[0] - C[0]) * Math.max(0, Math.min(1, (C[1] - m[1]) / (C[1] - S[1]))); add(linie(F, S, { stroke: HD, "stroke-width": 7 })); if (text.hs !== " ") { add(linie(m, [Math.max(xr, m[0]) + 14, m[1]], { stroke: HD, "stroke-width": 2, "stroke-dasharray": "3 7" })); add(schrift([Math.max(xr, m[0]) + 22, m[1]], text.hs, "t-hd", "start")); } }
  if (text.innen) { add(vieleck([M, F, S], { fill: BLAU, "fill-opacity": .3 })); add(linie(M, F, { stroke: BLAU, "stroke-width": 6 })); { const w = (p, q, l) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / d * l, (q[1] - p[1]) / d * l]; }, u = w(M, F, 18), v = w(M, S, 18); add(zug([[M[0] + u[0], M[1] + u[1]], [M[0] + u[0] + v[0], M[1] + u[1] + v[1]], [M[0] + v[0], M[1] + v[1]]], { stroke: TEXT, "stroke-width": 2.5 })); } if (text.h) add(linie(M, S, { stroke: HK, "stroke-width": 6 })); if (text.hs) add(linie(F, S, { stroke: HD, "stroke-width": 7 })); }
  if (text.a) mass(add, P([0, -wand, 0]), P([a, -wand, 0]), text.a, [-9, 20], "", TEXT);
  if (text.a2) mass(add, P([a, -wand, 0]), P([a, -wand, a]), text.a2, [14, 20], "", TEXT);
  if (text.G) { const q = P(text.a ? [a * .3, 0, a * .3] : [a / 2, 0, 0]); add(schrift(text.a ? [q[0], q[1] + 4] : [q[0] - 12, q[1] + 38], text.G, "t-fl")); }
  if (text.V) add(schrift(vPlatz, text.V));
  return { P, M, S, F };
}
/* Pyramide klappt auf. Jedes Dreieck dreht sich um seine Kante am Boden, der Blick wandert nach oben. u = 0 zu, u = 1 flach. */
function netzP(svg, { a, h, u = 1, text = {}, hoehe = 480, boden = true }) {
  const add = leer(svg, hoehe), hs = Math.hypot(a / 2, h), f = Math.atan2(h, -a / 2) * (1 - u), A = a / 2, aus = A + hs * Math.cos(f), hoch = hs * Math.sin(f), B = [[-A, 0, -A], [A, 0, -A], [A, 0, A], [-A, 0, A]];
  vonOben(u, () => {
    const T = [[0, 1, [0, hoch, -aus]], [1, 2, [aus, hoch, 0]], [2, 3, [0, hoch, aus]], [3, 0, [-aus, hoch, 0]]].map(([i, j, s]) => [B[i], B[j], s]);
    const P = raum([...B, ...T.map(t => t[2])], { y: hoehe / 2, b: 640, h: hoehe - 40 }), tief = t => t.reduce((s, p) => s + blick(p)[2], 0);
    add(vieleck(B.map(P), { fill: boden ? GM : "none", stroke: TEXT, "stroke-width": 4, ...(boden ? {} : { "stroke-dasharray": "9 8" }) }));
    for (const t of [...T].sort((p, q) => tief(q) - tief(p))) add(vieleck(t.map(P), { fill: MM, "fill-opacity": .8, stroke: TEXT, "stroke-width": 4 }));
    if (u < 1) return;
    const p = (x, z) => P([x, 0, z]);
    if (text.hs) { add(linie(p(0, -A), p(0, -A - hs), { stroke: HD, "stroke-width": 6 })); const q = p(A * .55, -A - hs * .62); add(schrift([q[0] + 6, q[1]], text.hs, "t-hd", "start")); }
    if (text.a) add(schrift([p(0, -A)[0], p(0, -A)[1] - 22], text.a, ""));
    if (text.G) add(schrift(p(0, text.a ? .12 * a : 0), text.G, "t-fl"));
    if (text.D) for (const [x, z] of [[A + hs * .36, 0], [-A - hs * .36, 0], [0, A + hs * .3], ...(text.hs ? [] : [[0, -A - hs * .3]])]) add(schrift(p(x, z), text.D, "t-z"));
  });
}

/* ---------- Eistüte gießen. lip = [x, y] ist der Rand, über den das Wasser läuft. v = Inhalt. Steht die Tüte gerade, ist w = 0. ---------- */
const drehPunkt = ([x, y], w) => [x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)];
const flaeche = ps => Math.abs(ps.reduce((s, p, i) => { const q = ps[(i + 1) % ps.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
/* Alles unterhalb der Wasserlinie y = 0 */
function unterWasser(ps) { const r = []; ps.forEach((p, i) => { const q = ps[(i + 1) % ps.length]; if (p[1] >= -1e-9) r.push(p); if ((p[1] >= 0) !== (q[1] >= 0)) { const u = p[1] / (p[1] - q[1]); r.push([p[0] + (q[0] - p[0]) * u, 0]); } }); return r; }
/* Wie schräg muss die Tüte sein, damit genau der Anteil v darin bleibt? */
function neigung(R, H, v) { const e = w => [[0, 0], [-2 * R, 0], [-R, H]].map(p => drehPunkt(p, w)), ziel = v ** (2 / 3) * R * H; let a = 0, b = Math.atan2(H, R); for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (flaeche(unterWasser(e(m))) > ziel) a = m; else b = m; } return a; }
function tuete(add, { lip: [x, y], R, H, v, giess = false, farbe = WAFFEL, deck = .55 }) {
  if (!giess) { kegel(add, { x: x - R, y, R, H, ab: true, voll: v, farbe, deck, grund: null }); return 0; }
  const w = neigung(R, H, v), g = add(el("g", { transform: `translate(${x} ${y}) rotate(${w / GRAD})` })); kegel(e => (g.append(e), e), { x: -R, y: 0, R, H, ab: true, farbe, deck, grund: null });
  const n = unterWasser([[0, 0], [-2 * R, 0], [-R, H]].map(p => drehPunkt(p, w))).map(p => [p[0] + x, p[1] + y]); if (n.length > 2) add(vieleck(n, { fill: WASSER, "fill-opacity": deck === 1 ? .95 : .6 })); return w;
}
/* Becher und Eistüte: gleiche Öffnung, gleiche Höhe. r = 4, h = 12. t: Zeit vom Umfüllen, null = noch nichts passiert. mal: wie viele Tüten hineinkommen */
const B1 = { x: 520, y: 372, R: 62, H: 12 * 15.5 * CN }, TAKT = 1900;
function umfuellen(svg, t, { mal: M = 3, vergleich = false, text = {}, teile = null, zaehlen = true } = {}) {
  const add = leer(svg, 440), { x, y, R, H } = B1, TX = 160, ruht = [TX + R, y - H], lip = [x - R + 16, y - H - 32], k = t === null || t < 300 ? 0 : Math.min(M, Math.floor((t - 300) / TAKT)), u = t === null || t < 300 || k >= M ? 0 : ((t - 300) / TAKT) % 1;
  const hin = weich(u, .04, .2) - weich(u, .78, .2), raus = weich(u, .26, .48), da = [0, 1].map(i => mix(ruht[i], lip[i], hin)), giesst = u > .24 && u < .8, v = giesst || u >= .8 ? 1 - raus : t !== null && k >= M ? 0 : 1, stand = (k + (u ? raus : 0)) / 3;
  if (giesst && raus > .01 && raus < .97) add(linie([lip[0] + 5, lip[1] + 2], [lip[0] + 9, y - H * stand + 4], { stroke: WASSER, "stroke-width": 9, opacity: .85 }));
  zyl(add, { x, y, R, h: H, glas: true, voll: Math.min(1, stand) });
  if (teile && k >= M) for (let i = 0; i < 3; i++) { if (i) add(ellipse(x, y - H * i / 3, R, { fill: "none", stroke: "var(--papier)", "stroke-width": 4, "stroke-dasharray": "7 6" })); add(schrift([x - R - 16, y - H * (i + .5) / 3], teile, "", "end")); }
  if (giesst && u > .76) { const g = add(el("g")), w = (1 - weich(u, .76, .04)); const z = Math.atan2(H, R) * w; g.setAttribute("transform", `translate(${da[0]} ${da[1]}) rotate(${z / GRAD})`); kegel(e => (g.append(e), e), { x: -R, y: 0, R, H, ab: true, farbe: WAFFEL, deck: .55, grund: null }); }
  else tuete(add, { lip: da, R, H, v, giess: giesst });
  if (vergleich) { const g = { stroke: HK, "stroke-width": 3, "stroke-dasharray": "9 8" }; for (const q of [y, y - H]) add(linie([q === y ? TX + 16 : TX + R + 8, q], [x - R - 8, q], g)); add(schrift([326, y - H / 2 - 4], "gleich hoch", "t-h")); for (const c of [TX, x]) add(linie([c - R, y - H], [c + R, y - H], { stroke: TEXT, "stroke-width": 6 })); add(schrift([340, y - H - 34], "gleich weit")); }
  if (text.h) { for (const q of [y, y - H]) add(linie([q === y ? TX + 16 : TX + R + 8, q], [x - R - 8, q], { stroke: HK, "stroke-width": 3, "stroke-dasharray": "9 8" })); mass(add, [290, y], [290, y - H], text.h, [24, 0], "t-h", HK); }
  if (text.G) for (const c of [TX, x]) { add(ellipse(c, y - H, R, { fill: GELB, "fill-opacity": .5, stroke: TEXT, "stroke-width": 4 })); add(schrift([c, y - H - 48], text.G, "t-fl")); }
  if (text.V) { add(schrift([x, y - H * .42], text.V[1])); add(schrift([TX, y - H * .66], text.V[0])); }
  add(schrift([TX, 422], "Eistüte")); add(schrift([x, 422], text.becher || "Becher")); if (t !== null && zaehlen) add(schrift([340, 422], (z => z === 1 ? "1 Tüte" : `${z} Tüten`)(k + (raus === 1 ? 1 : 0))));
}
const UMMS = 300 + 3 * TAKT + 300;

/* ---------- 1 Der Riesenbecher: 1 m weit, 1,2 m hoch, 1,5 Bildpunkte je Zentimeter. Der Professor ist 1,6 m groß. ---------- */
const RB = { x: 400, y: 446, R: 75, H: 180 * CN };
/* Letzte Aufgabe wie im Film: 1 m weit, 2,4 m hoch, 1,2 Bildpunkte je Zentimeter */
const RE = { x: 400, y: 446, R: 60, H: 288 * CN, gr: 1.2 };
/* v: Inhalt der Riesentüte, giess: sie ist gekippt, p: Professor [x, y, Drehung], stand: Wasser im Becher (0 bis 1), klar: Becher durchsichtig, spritz: 0 bis 1 */
function riesenbild(svg, { v = 1, giess = false, p = null, stand = 0, klar = false, spritz = 0, nass = false, wie = nass ? "verlegen" : "steht", B = RB }) {
  const add = leer(svg, 500), { x, y, R, H, gr = 1.5 } = B, lip = [x - R + 14, y - H - 26], o = y - H;
  add(el("rect", { width: 720, height: 340, fill: "#e6eef2" })); add(el("rect", { y: 340, width: 720, height: 160, fill: "#cdb48f" }));
  const w = giess ? neigung(R, H, v) : 0, A = drehPunkt([-2 * R, 0], w); for (const q of [A, [0, 0]]) { const a = [lip[0] + q[0], lip[1] + q[1]], b = [a[0], -10]; add(linie(a, b, { stroke: "#7a5c33", "stroke-width": 9 })); add(linie(a, b, { stroke: "#e6cf9f", "stroke-width": 4, "stroke-dasharray": "5 9" })); add(el("circle", { cx: a[0], cy: a[1], r: 9, fill: "#7a5c33" })); } // zwei gerade Seile, sonst sieht es aus wie ein zweiter Kegel
  add(ellipse(x, o, R, { fill: klar ? "#f7fbfd" : "#8f979f" })); if (klar) add(el("path", { d: `M${x - R} ${o}V${y}A${R} ${R * SN} 0 0 0 ${x + R} ${y}V${o}Z`, fill: "#fff", "fill-opacity": .5 }));
  if (p) { const g = profEcht(svg, p, wie, gr); if (p[3]) { const c = el("clipPath", { id: `im-becher-${klar ? 2 : 1}` }), h = el("g", { "clip-path": `url(#${c.id})` }); c.append(el("path", { d: `M0-300H720V${o}H${x + R}V${y}A${R} ${R * SN} 0 0 1 ${x - R} ${y}V${o}H0Z` })); g.before(c, h); h.append(g); } } // im Becher ragt nichts durch die Wand
  if (giess && v > .02 && v < .98) add(linie([lip[0] + 5, lip[1]], [lip[0] + 9, klar ? y - H * stand : o + 14], { stroke: WASSER, "stroke-width": 11 }));
  if (klar) { zyl(add, { x, y, R, h: H, glas: true, voll: stand }); }
  else { add(el("path", { d: `M${x - R} ${o}V${y}A${R} ${R * SN} 0 0 0 ${x + R} ${y}V${o}A${R} ${R * SN} 0 0 1 ${x - R} ${o}Z`, fill: "#d9534a", stroke: "#24221f", "stroke-width": 4, "stroke-linejoin": "round" })); add(el("path", { d: HALB(x, o, R, false), fill: "none", stroke: "#24221f", "stroke-width": 4 }));
    for (const q of [-.6, 0, .6]) add(linie([x + q * R, o + 26 + R * SN * Math.sqrt(1 - q * q)], [x + q * R, y - 14 + R * SN * Math.sqrt(1 - q * q)], { stroke: "#fff", "stroke-width": 13, opacity: .75 })); }
  if (nass) { add(el("ellipse", { cx: x + 118, cy: y + 22, rx: 62, ry: 13, fill: WASSER })); for (const [a, b] of [[-46, -96], [-20, -122], [58, -116], [84, -84], [96, -20], [92, 40]]) add(el("path", { d: `M${x + a} ${o + b}q-9 14 0 18q9 -4 0 -18z`, fill: WASSER, stroke: "#2f7fae", "stroke-width": 2 })); } // Pfütze und Tropfen
  if (spritz) for (const [a, b, r] of [[-60, 70, 7], [-28, 110, 6], [6, 90, 8], [34, 118, 6], [66, 74, 7]]) add(el("circle", { cx: x + a * (.5 + spritz * .7), cy: o - b * Math.sin(Math.PI * spritz), r, fill: WASSER, opacity: spritz < 1 ? 1 : 0 }));
  tuete(add, { lip, R, H, v, giess, deck: 1 });
  return add;
}
const BEUGT = { arm: [110, 140], arm2: [96, 136], bein1: [10, -6], bein2: [-10, -14] }, FALLT = (t = 0) => ["steht", { arm: [150, 172], arm2: [130, 166], bein1: [20 + 14 * Math.sin(t), -16 + 20 * Math.sin(t), -10], bein2: [-6 - 14 * Math.sin(t), -40 - 20 * Math.sin(t), -20], gesicht: "erschrocken" }];
function profEcht(svg, [x, y, w = 0], wie, gr = 1.5) { const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) rotate(${w}) scale(${gr})` }); g.innerHTML = profBild(wie); svg.append(g); return g; }
const DRIN = [RB.x + 16, RB.y + 4, 0, true], DRAUSSEN = [600, 458, 0];
async function szeneBecher(ziel, blase, fertig = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf, sag = t => spricht(blase, t); blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Neben einem riesigen Becher hängt eine genauso hohe und genauso breite Eistüte mit Wasser. Sie wird in den Becher geleert. Professor Daumen beugt sich über den Rand, um zu trinken, und fällt kopfüber hinein. Dann steht er im Becher und kommt nicht mehr heraus."></svg>';
  const svg = ziel.firstChild, lauf = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); }), bild = o => riesenbild(svg, o);
  if (ruhig) { bild({ v: 0, p: DRIN, nass: true }); sag("„Der Becher ist doch nicht voll.“"); return fertig(); }
  bild({ p: DRAUSSEN }); sag("„Die Tüte ist so weit und so hoch wie der Becher. Also macht eine Tüte ihn voll.“"); await warte(3200); if (alt()) return;
  await lauf(2200, u => bild({ v: 1 - weich(u, 0, .95), giess: true, p: DRAUSSEN })); if (alt()) return;
  sag("„Voll! Jetzt trinke ich.“"); await warte(900); if (alt()) return;
  await lauf(900, u => bild({ v: 0, p: [mix(600, 520, u), 458, Math.sin(u * 18) * 3], wie: ["steht", { schritt: u * 11 }] })); if (alt()) return;
  await lauf(900, u => bild({ v: 0, p: [mix(520, 512, u), mix(458, 440, u), -38 * weich(u, 0, 1)], wie: ["steht", BEUGT] })); if (alt()) return;
  await warte(500); if (alt()) return; blase.hidden = true;
  await lauf(650, u => bild({ v: 0, p: [mix(512, 402, u), mix(440, 180, Math.sin(u * Math.PI / 2)), mix(-38, -180, u)], wie: FALLT(u * 9) })); if (alt()) return;
  await lauf(260, u => bild({ v: 0, p: [402, mix(180, 222, u), -180, true], wie: FALLT(9) })); if (alt()) return;
  await lauf(1600, u => bild({ v: 0, p: [402 + Math.sin(u * 26) * 5, 222, -180 + Math.sin(u * 26) * 6, true], wie: FALLT(9 + u * 26), spritz: Math.min(1, u * 2) })); if (alt()) return;
  await lauf(700, u => bild({ v: 0, p: [402, mix(222, 560, u), -180, true], wie: FALLT(35) })); if (alt()) return;
  await lauf(700, u => bild({ v: 0, p: [DRIN[0], mix(690, DRIN[1], weich(u, 0, 1)), 0, true], nass: true })); if (alt()) return;
  sag("„Der Becher ist doch nicht voll.“"); await warte(2200); if (!alt()) fertig();
}
beimZeigen["becher-1"] = einmal(filmBuehne($("becher-1"), szeneFilm("kegel-1", "Eine riesige Glastüte voll Wasser hängt neben einem leeren Glasbecher. Beide sind gleich hoch und oben gleich weit. Die Tüte wird in den Becher geleert. Professor Daumen schaut weg und setzt Badekappe und Schwimmbrille auf. Er springt vom Sprungturm in den Becher. Das Wasser reicht ihm nur bis zur Hüfte. Trotzdem macht er Schwimmzüge. Ein Kind fragt sich, wie viele volle Tüten der Becher braucht.", szeneBecher)));
umfuellen($("t1"), null, { vergleich: true });
/* Schätzen: Jede Schätzung ist in Ordnung, danach zeigt das Umfüllen, wie es ist. */
{ const ziel = $("a-t1"); ziel.innerHTML = '<div class="aufgabe"><p>Schätz zuerst: Wie viele volle Eistüten füllen den Becher genau?</p><div class="auswahl schaetzen"></div><div class="antwort" role="status"></div></div>';
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  ["eineinhalb", "2", "3", "4"].forEach(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; box.classList.add("geloest"); b.setAttribute("aria-pressed", "true"); b.classList.add("gewaehlt"); aus.className = "antwort ok";
      aus.innerHTML = `<p>Du hast ${n} geschätzt. Schau ins Bild: Nach der <strong>dritten</strong> Tüte ist der Becher genau voll.${n === "3" ? " Gut geschätzt!" : " Die Spitze täuscht: Unten passt in die Tüte nur ganz wenig."}</p>`; geloest(ziel, aus); inSicht(aus); bewegung($("t1"), UMMS, t => umfuellen($("t1"), t)); }; }); }

/* ---------- 2 Ein Drittel ---------- */
const T2 = { h: "12 cm", G: "50 cm²" }; umfuellen($("d1"), null, { text: { ...T2, V: ["", "?"] } });
schritte($("a-d1"), [{ frage: "Wie viele Kubikzentimeter passen in den Becher?", einheit: "cm³", wert: 600, nach: () => umfuellen($("d1"), null, { text: { ...T2, V: ["?", ""], becher: "Becher: 600 cm³" } }), sonst: "Der Becher ist ein Zylinder. Volumen ist Grundfläche mal Körperhöhe.", fehler: [{ wert: 62, text: "Du hast 50 + 12 gerechnet. Volumen ist Grundfläche mal Körperhöhe." }], hilfen: ["Der Becher ist ein Zylinder: V = G · h.", "50 · 12 = 600."] },
  { frage: "In den Becher passen 600 cm³. Wie viel passt in eine Eistüte?", einheit: "cm³", wert: 200, sonst: "Drei volle Tüten füllen den Becher genau. Wie viel ist dann in einer?", fehler: [{ wert: 1800, text: "Du hast mal 3 gerechnet. In die Tüte passt aber weniger als in den Becher." }, { wert: 300, text: "Das ist die Hälfte. Es waren aber drei Tüten." }, { wert: 600, text: "600 cm³ passen in den Becher. In die Tüte passt weniger." }],
    hilfen: ["Drei Tüten zusammen sind 600 cm³.", "Eine Tüte ist ein Drittel davon: 600 : 3 = 200."], ok: `600 : 3 = 200. Eine Tüte fasst <strong>ein Drittel</strong> vom Becher. Als Zahl schreibt man dafür ${bruch(1, 3)}.`, dann: () => bewegung($("d1"), UMMS, t => umfuellen($("d1"), t, { teile: "200 cm³" })) }]);

/* Würfel aus drei gleichen Pyramiden. Alle drei haben ihre Spitze in derselben Ecke, vorne rechts oben. weg: wie weit sie auseinandergezogen sind */
const WS = [6, 6, 0], WT = [{ b: [[0, 0, 0], [0, 6, 0], [0, 6, 6], [0, 0, 6]], n: [-1, 0, 0], f: "#e58b3a" }, { b: [[0, 0, 0], [6, 0, 0], [6, 0, 6], [0, 0, 6]], n: [0, -1, 0], f: "#5aaede" }, { b: [[0, 0, 6], [6, 0, 6], [6, 6, 6], [0, 6, 6]], n: [0, 0, 1], f: "#9a7bd0" }];
const plusv = (p, n, k) => p.map((v, i) => v + n[i] * k);
/* Drehung um die Raumdiagonale durch die gemeinsame Spitze. 120 Grad bringt jede Pyramide auf die nächste. */
function umDiagonale(p, w) { const k = [-1, -1, 1].map(v => v / Math.sqrt(3)), q = minus(p, WS), c = Math.cos(w), s = Math.sin(w), x = kreuz(k, q), d = mal(k, q) * (1 - c); return q.map((v, i) => v * c + x[i] * s + k[i] * d + WS[i]); }
function dreiPyramiden(svg, { weg = 3, kopie = null, text = {} }) {
  const add = leer(svg, 440), alle = WT.flatMap(T => [...T.b, WS].map(p => plusv(p, T.n, 3))), P = raum(alle, { x: 370, y: 205, b: 560, h: 350 });
  const teile = WT.map(T => ({ e: [...T.b, WS].map(p => plusv(p, T.n, weg)), f: T.f })).sort((p, q) => q.e.reduce((s, v) => s + blick(v)[2], 0) - p.e.reduce((s, v) => s + blick(v)[2], 0));
  for (const T of teile) koerper(add, P, T.e, PF, { sonst: T.f, zu: true, dick: 3.5 });
  if (kopie !== null) { const e = [...WT[1].b, WS].map(p => umDiagonale(plusv(p, WT[1].n, weg), kopie)); for (const f of PF) add(vieleck(f.map(i => P(e[i])), { fill: "none", stroke: LILA, "stroke-width": 7 })); }
  if (weg < .01 && text.a) { mass(add, P([0, 0, 0]), P([6, 0, 0]), text.a, [-9, 20], "", TEXT); mass(add, P([6, 0, 0]), P([6, 0, 6]), text.a, [14, 20], "", TEXT); mass(add, P([0, 0, 0]), P([0, 6, 0]), text.a, [-20, 0], "t-h", HK); }
  if (text.V) add(schrift([600, 418], text.V)); if (text.K) add(schrift([360, 418], text.K));
}
/* Zuerst der ganze Würfel. Nach Schritt 1 zieht er sich auseinander. */
const wuerfelAuf = t => dreiPyramiden($("w1"), { weg: 3 * weich(t, 700, 1500), text: t < 700 ? { a: "6 cm" } : { K: t > 2200 ? "eine Pyramide: ?" : null } });
wuerfelAuf(0);
function pyrGleich(t) { const D = 120 * GRAD, w = D * (weich(t, 1700, 1500) + weich(t, 3500, 1500)) * DREHSINN; dreiPyramiden($("w1"), { weg: 3 * (1 - weich(t, 200, 500) + weich(t, 900, 500)), kopie: t > 1500 ? w : null, text: t > 5100 ? { V: "je 72 cm³" } : {} }); }
const DREHSINN = 1;
schritte($("a-w1"), [{ frage: "Wie groß ist das Volumen vom ganzen Würfel?", einheit: "cm³", wert: 216, nach: () => bewegung($("w1"), 2300, wuerfelAuf), sonst: "Der Würfel ist 6 cm lang, 6 cm breit und 6 cm hoch.", fehler: [{ wert: 36, text: "36 cm² ist nur eine Seitenfläche. Es fehlt noch die Höhe." }, { wert: 18, text: "Du hast 6 + 6 + 6 gerechnet. Volumen ist Länge mal Breite mal Höhe." }], hilfen: ["Volumen vom Würfel: Länge mal Breite mal Höhe.", "6 · 6 · 6 = 216."] },
  { frage: "Der Würfel hat 216 cm³. Er zerfällt in drei gleiche Pyramiden. Sie liegen nur verschieden. Wie groß ist eine davon?", einheit: "cm³", wert: 72, sonst: "Drei gleiche Pyramiden ergeben zusammen den Würfel.", fehler: [{ wert: 108, text: "Das ist die Hälfte. Der Würfel besteht aber aus drei Pyramiden." }, { wert: 648, text: "Du hast mal 3 gerechnet. Eine Pyramide ist aber kleiner als der Würfel." }], hilfen: ["Der Würfel ist in drei gleiche Teile zerschnitten.", "216 : 3 = 72."],
    ok: "216 : 3 = 72. Schau ins Bild: Der lila Umriss passt genau auf jede der drei Pyramiden. Sie sind wirklich gleich.", dann: () => bewegung($("w1"), 5400, pyrGleich) }]);

const pyrBild = (id, o, hoehe = 390, feld = {}) => pyramide(leer($(id), hoehe), { ...o, feld: { x: 350, y: hoehe / 2 - 24, b: 400, h: hoehe - 100, ...feld } });
pyrBild("r1", { a: 5, h: 6, text: { a: "5 cm", a2: "5 cm", h: "h = 6 cm", G: "G" } });
const DRITTEL = bruch(1, 3); $("satz-p").innerHTML = `V = ${DRITTEL} · <span class="a">G</span> · <span class="h">h</span>`;
$("heft-p").innerHTML = heft([["Die Grundfläche ist ein Quadrat: Seite mal Seite.", "G = 5 cm · 5 cm = 25 cm²"], ["Eine Pyramide ist ein Drittel von der Schachtel mit derselben Grundfläche und derselben Höhe.", `V = ${DRITTEL} · G · h`], ["Setz ein. Ein Drittel nehmen heißt: durch 3 teilen.", "V = 25 cm² · 6 cm : 3"], ["Zuerst mal, dann geteilt. 25 · 6 ist 150, so viel hätte die Schachtel. cm² mal cm gibt cm³.", "V = 150 cm³ : 3"], ["Rechne aus.", "V = 50 cm³"]]);

const dach = (text = {}) => pyrBild("p1", { a: 9, h: 4, wand: 3, text: { a: "9 m", a2: "9 m", h: "4 m", ...text } }, 440); dach();
const DACHV = [{ wert: 324, text: "Das ist die ganze Schachtel, 9 m lang, 9 m breit und 4 m hoch. Das Dach läuft oben spitz zu." }, { wert: 162, text: "Du hast durch 2 geteilt. Beim Dreieck ist es die Hälfte, bei der Pyramide ein Drittel." }];
/* Die Schachtel um das Dach erscheint, dann bleibt ein Drittel. */
function dachSchachtel(t) { dach(t > 1900 ? { V: "108 m³" } : {}); const svg = $("p1"); svg.setAttribute("viewBox", "0 -80 720 520"); if (t < 300 || t > 1900) return; const P = raum([...pyrEcken(9, 4), [0, -3, 0], [9, -3, 0], [9, -3, 9]], { x: 350, y: 196, b: 400, h: 340 }), k = [[0, 0], [9, 0], [9, 9], [0, 9]], e = [...k.map(([x, z]) => [x, 0, z]), ...k.map(([x, z]) => [x, 4, z])], g = el("g", { opacity: weich(t, 300, 400) - weich(t, 1500, 400) }); svg.append(g);
  koerper(q => (g.append(q), q), P, e, [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], { sonst: LILA, kante: LILA, dick: 5 }); }
schritte($("a-p1"), [{ frage: "Wie groß ist die Grundfläche G vom Dach?", einheit: "m²", wert: 81, nach: () => dach({ G: "81 m²" }), sonst: "Die Grundfläche ist das Quadrat unter dem Dach.", fehler: [{ wert: 36, text: "36 wäre 9 + 9 + 9 + 9 oder 9 · 4. Die Grundfläche ist das Quadrat: 9 m lang und 9 m breit." }, { wert: 18, text: "Du hast 9 + 9 gerechnet. Für eine Fläche nimmst du mal." }, ...DACHV], hilfen: ["Die Grundfläche ist ein Quadrat, 9 m lang und 9 m breit.", "9 · 9 = 81."] },
  { frage: "Die Grundfläche ist 81 m² groß, die Körperhöhe 4 m. Wie viele Kubikmeter Luft sind im Dachraum?", einheit: "m³", wert: 108, sonst: n => Math.abs(n - 108) < 3 ? "Fast. Teile genau durch 3, denn 0,33 ist zu ungenau." : "Grundfläche mal Körperhöhe, und davon ein Drittel.", fehler: [...DACHV, { wert: 27, text: "Das ist ein Drittel von 81. Du hast die Höhe vergessen." }],
    hilfen: [`V = ${DRITTEL} · G · h.`, "81 · 4 = 324. So groß wäre die Schachtel mit derselben Grundfläche und Höhe.", "Davon ein Drittel: 324 : 3 = 108."], ok: "81 · 4 = 324, und davon ein Drittel: 324 : 3 = 108.", dann: () => bewegung($("p1"), 2400, dachSchachtel) }]);

/* ---------- 3 Kegel ---------- */
kegelbild($("k1"), { r: 5, h: 6, hoehe: 380, text: { r: "r = 5 cm", h: "h = 6 cm" } });
$("satz-k").innerHTML = `V = ${DRITTEL} · <span class="a">π · r²</span> · <span class="h">h</span>`;
$("heft-k").innerHTML = heft([["Die Grundfläche ist ein Kreis. Ihr Flächeninhalt ist π · r².", `V = ${DRITTEL} · π · r² · h`], ["Zuerst die Grundfläche: 5 · 5 = 25, mal 3,14. Weil π gerundet ist, steht hier ≈.", "G ≈ 3,14 · 25 = 78,5 cm²"], ["Mal die Körperhöhe. So viel hätte der Zylinder mit derselben Grundfläche und Höhe.", "78,5 cm² · 6 cm = 471 cm³"], ["Davon ein Drittel.", "V ≈ 471 cm³ : 3 = 157 cm³"]]);
const eis = (V, voll = 0) => kegelbild($("k2"), { r: 3, h: 12, ab: true, hoehe: 430, voll, farbe: WAFFEL, deck: .4, text: { r: "3 cm", h: "12 cm", V } }); eis("V = ?");
/* Weitere Irrwege beim Kegelvolumen */
const kegelFalsch = (r, h) => [irr(p => p * r * r * h, "Das ist der Zylinder mit derselben Grundfläche und Höhe. In den Kegel passt nur ein Drittel davon."), irr(p => p * r * r * h / 2, "Du hast durch 2 geteilt. Beim Kegel ist es ein Drittel, also durch 3."), irr(p => p * 4 * r * r * h / 3, "Du hast mit dem Durchmesser gerechnet. In π · r² gehört der Radius."), irr(p => p * 2 * r * h / 3, "Du hast r · 2 statt r · r gerechnet. r² heißt: r mal sich selbst."), irr(p => p * r * h / 3, "Du hast nur einmal mit dem Radius malgenommen. r² heißt r · r."), irr(p => p * r * r, "Das ist die Grundfläche. Da fehlen noch die Höhe und das Drittel."), { wert: r * r * h / 3, text: "Da fehlt noch π." }, mal3(r * r * h)];
frag($("a-k2"), { frage: "Wie viele Kubikzentimeter Eis passen hinein?" + NUR_EINS, einheit: "cm³", ...mitPi(p => p * 36), fehler: kegelFalsch(3, 12), sonst: fast3(113, "Grundfläche mal Körperhöhe, und davon ein Drittel."), dann: () => bewegung($("k2"), 2600, t => eis(t < 2400 ? null : "113 cm³", Math.max(.001, weich(t, 300, 2000)))),
  hilfen: ["Die Grundfläche ist der Kreis an der Öffnung: 3,14 · 3² = 3,14 · 9 = 28,26 cm².", "Mal die Körperhöhe: 28,26 · 12 = 339,12. So viel hätte der Zylinder mit derselben Grundfläche und Höhe.", "Davon ein Drittel: 339,12 : 3 = 113,04. Gerundet sind das 113,0."], ok: "3,14 · 3² · 12 : 3 = 113,04, gerundet 113,0." + taste(p => p * 36, "cm³") });

/* ---------- 4 Schräg oder senkrecht ---------- */
const TM = 56; // Bildpunkte je Meter
function tipi(r, { stab = null, namen = null, d = null } = {}) {
  const svg = $("h1"), add = leer(svg, 470), h = Math.sqrt(25 - r * r), o = { x: 350, y: 328, R: r * TM, H: h * TM * CN, ab: false };
  const alleStangen = [40, 115, 160, 200, 250, 305].map(w => w + (d || 0)), vorne = w => Math.sin(w * GRAD) > 0, p = [...alleStangen.filter(vorne), ...alleStangen.filter(w => !vorne(w))].map(w => [o.x + o.R * Math.cos(w * GRAD), o.y + o.R * SN * Math.sin(w * GRAD)]), S = [o.x, o.y - o.H]; const nv = alleStangen.filter(vorne).length; for (const q of p.slice(nv)) add(linie(q, S, { stroke: "#a98a5e", "stroke-width": 3 }));
  if (profAn) { const frei = h * (1 - .75 / r), k = Math.min(1, Math.max(.35, (frei - .05) / 1.65)); const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${o.x - .75 * TM * Math.min(1, r / 2)} ${o.y + 8}) scale(${TM / 100} ${TM / 100 * k})` }); g.innerHTML = profBild("steht"); svg.append(g); }
  for (const q of p.slice(0, nv)) add(linie(q, S, { stroke: "#a98a5e", "stroke-width": 3 }));
  kegel(add, { ...o, farbe: WAFFEL, deck: .25, grund: null, text: { h: namen === null && d === null ? `${zahl(h, 1)} m` : null, s: namen === null && d === null ? "5 m" : null, r: namen === null && d === null ? `${zahl(r, 1)} m` : null } });
  if (d !== null) return tipiMasse(add, o, d);
  if (namen !== null) { const n = kegel(add, { ...o, farbe: "none", deck: 0, grund: null, text: { h: "h = 3 m", s: "s = 5 m", r: "r = 4 m" } }), T = [...svg.querySelectorAll("text")], L = [...svg.querySelectorAll("line")]; const hT = T.find(e => e.textContent[0] === "h"), sT = T.find(e => e.textContent[0] === "s"), dick = w => L.filter(e => e.getAttribute("stroke") === w && +e.getAttribute("stroke-width") > 5);
    nameFliegt(hT, namen, 200, [90, 30], dick(HK)); nameFliegt(sT, namen, 1500, [600, 30], dick(HD)); }
  if (stab !== null) { add(linie([60, S[1]], [690, S[1]], { stroke: HK, "stroke-width": 2.5, "stroke-dasharray": "9 8" })); stabDreht(add, o, stab); }
}
/* r und s laufen beim Drehen mit, h bleibt in der Mitte. Die Schrift steht immer außerhalb vom Kegel, h auf der anderen Seite als s. Beim Seitenwechsel ist sie kurz blass. */
function tipiMasse(add, { x, y, R, H }, d) {
  const B = K3.blick({ x, y, m: 1, drehung: d }), c = Math.cos(d * GRAD), seite = c >= -1e-9 ? 1 : -1, M = [x, y], S = [x, y - H], Q = B.P(R, 0, 0), ry = R * SN, l = Math.hypot(H, R), ab = 18 + 16 * R / l, blass = ruhig ? 1 : Math.max(.25, Math.min(1, Math.abs(c) / .2)), w = 15 / CN, anker = s => s > 0 ? "start" : "end";
  const e = [B.P(15, 0, 0), B.P(15, w, 0), B.P(0, w, 0)], text = (p, t, kl, a) => add(schrift(p, t, kl, a)).setAttribute("opacity", blass), punkt = (p, q, f) => add(linie(p, q, { stroke: f, "stroke-width": 2, "stroke-dasharray": "3 7", opacity: blass }));
  add(zug(e, { stroke: TEXT, "stroke-width": 2.5 })); add(linie(M, Q, { stroke: RAD, "stroke-width": 7 }));
  const q = Math.max(.42, Math.min(.68, ry / H + .2)), hy = y - H * q, hx = x - seite * R * (1 - q) * 1.06; punkt([x, hy], [hx - seite * 14, hy], HK);
  const s = [[x, y - H], Q].reduce((a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), sp = [x + seite * (R / 2 + H / l * ab), y - H / 2 - R / l * ab]; if (Math.abs(sp[0] - s[0]) > 60) punkt(s, [sp[0] - seite * 8, sp[1]], HD);
  const zuerst = Math.sin(d * GRAD) < 0, sl = () => add(linie(Q, S, { stroke: HD, "stroke-width": 7 })); if (zuerst) sl(); add(linie(M, S, { stroke: HK, "stroke-width": 6 })); if (!zuerst) sl(); // was weiter vorne ist, liegt oben
  add(el("circle", { cx: x, cy: y, r: 6, fill: TEXT }));
  text([hx - seite * 22, hy], "h = 3 m", "t-h", anker(-seite)); text(sp, "s = 5 m", "t-hd", anker(seite)); add(schrift([x + R / 2 * c, y + ry + 25], "r = 4 m", "t-klein"));
}
/* Eine Stange richtet sich auf: Sie ragt weit über das Zelt hinaus. Dann kommen die Namen. */
const tipiFertig = t => { if (t < 3900) tipi(4, { stab: weich(t, 400, 1300) - weich(t, 2700, 1000) }); else if (t < 6700) tipi(4, { namen: t - 3900 }); else tipi(4, { d: 0 }); K3.bis($("h1"), t < 6700, { was: "Zelt", zeichne: d => tipi(4, { d }) }); };
{ const reg = $("fuss"), txt = $("h1-text"), aus = $("a-h1"), wert = () => +reg.value, h = r => Math.sqrt(25 - r * r); let zu = false; tipi(wert());
  reg.oninput = () => { tipi(wert()); txt.textContent = `Das Zelt ist jetzt ${zahl(h(wert()), 1)} m hoch.`; };
  reg.onchange = () => { if (zu || Math.abs(h(wert()) - 3) > .07) { if (!zu) txt.textContent = `Das Zelt ist ${zahl(h(wert()), 1)} m hoch. ${h(wert()) > 3 ? "Es soll niedriger werden. Schieb weiter." : "Das ist zu niedrig. Schieb ein Stück zurück."}`; return; }
    zu = true; reg.value = 4; reg.disabled = true; txt.textContent = ""; aus.hidden = false; aus.className = "antwort ok"; aus.innerHTML = fest('<div><p><strong>Richtig.</strong> Die Stangen sind immer noch 5 m lang, aber das Zelt ist nur 3 m hoch. Schräg und senkrecht sind zwei verschiedene Strecken. Darum haben sie zwei Namen:</p><p><strong class="h">Körperhöhe h</strong>: senkrecht von der Spitze zum Boden.<br><strong class="hd">Seitenlinie s</strong>: schräg außen am Kegel, von der Spitze zum Rand. Manche sagen Mantellinie.</p></div>'); geloest(aus, aus); inSicht(aus); bewegung($("h1"), 6700, tipiFertig, 92); }; }

kegelbild($("h2"), { r: 5, h: 12, hoehe: 430, text: { r: "r = 5 cm", h: "h = ?", s: "s = 13 cm" } });
$("heft-h").innerHTML = heft([["h und r bilden einen rechten Winkel. Mit s wird daraus ein rechtwinkliges Dreieck. Die Seitenlinie s liegt dem rechten Winkel gegenüber, sie ist die Hypotenuse.", "h² + r² = s²"], ["Setz ein, was du kennst.", "h² + 5² = 13²"], ["Rechne die Quadrate aus.", "h² + 25 = 169"], ["Die 25 muss weg. Zieh auf beiden Seiten der Gleichung 25 ab.", "h² = 144"], ["Welche Zahl mal sich selbst ist 144? Das ist die Wurzel.", "h = √144 = 12 cm"]]);
const haufen = (id, text) => kegelbild($(id), { r: 8, h: 6, hoehe: 350, breite: 420, farbe: "#d9b35c", deck: .4, text: { r: "8 m", ...text } });
haufen("h3", { h: "?", s: "10 m" }); haufen("h4", { h: "6 m", s: "10 m", V: "V = ?" });
schritte($("a-h3"), [{ frage: "Wie groß ist h², das Quadrat der Körperhöhe?", einheit: "m²", wert: 36, sonst: "h und r liegen am rechten Winkel, s liegt gegenüber: h² + r² = s².", fehler: [{ wert: 164, text: "Du hast 100 + 64 gerechnet. s ist aber die Hypotenuse, also die längste Seite. Du musst abziehen." }, { wert: 2, text: "Du hast 10 − 8 gerechnet. Nimm zuerst die Quadrate." }, { wert: 4, text: "Du hast zuerst 10 − 8 gerechnet. Nimm zuerst von jeder Zahl das Quadrat." }], hilfen: ["Rechter Winkel zwischen h und r. Also h² + r² = s².", "Eingesetzt: h² + 64 = 100.", "100 − 64 = 36."] },
  { frage: "h² ist 36 m². Wie hoch ist der Haufen?", einheit: "m", wert: 6, tol: .01, sonst: "Welche Zahl mal sich selbst ist 36?", fehler: [{ wert: 18, text: "Du hast 36 halbiert. Gesucht ist die Zahl, die mal sich selbst 36 ergibt." }, { wert: 2, text: "Du hast 10 − 8 gerechnet. Bei Pythagoras rechnest du mit den Quadraten." }, { wert: 10, text: "10 m ist die Seitenlinie. Senkrecht ist der Haufen niedriger." }], hilfen: ["Gesucht ist die Wurzel aus 36.", "6 · 6 = 36, also h = 6 m."], ok: "6 · 6 = 36. Schau ins Bild: Das 10 m lange Maßband ragt weit über den Haufen hinaus, wenn du es senkrecht hältst.",
    dann: () => bewegung($("h3"), 3600, t => { const o = haufen("h3", { h: "6 m", s: t < 300 ? "10 m" : null }), S = o.y - o.H; if (t < 300) return; const O = 100; $("h3").setAttribute("viewBox", `0 ${-O} 720 ${350 + O}`); o.add(linie([80, S], [700, S], { stroke: HK, "stroke-width": 2.5, "stroke-dasharray": "9 8" })); stabDreht(o.add, o, weich(t, 700, 1500), "10 m"); }) }]);
frag($("a-h4"), { frage: "Wie viele Kubikmeter Sand sind das?" + NUR_EINS, einheit: "m³", ...mitPi(p => p * 128), fehler: [irr(p => p * 640 / 3, "Du hast mit der Seitenlinie 10 m gerechnet. In die Formel gehört die Körperhöhe, senkrecht gemessen."), irr(p => p * 640, "Du hast mit der Seitenlinie gerechnet, und das Drittel fehlt."), ...kegelFalsch(8, 6)], sonst: fast3(401.9, "Grundfläche mal Körperhöhe, und davon ein Drittel. Welche Zahl ist die Körperhöhe?"),
  hilfen: ["Du brauchst die Körperhöhe h = 6 m. Die Seitenlinie 10 m brauchst du hier nicht.", "Grundfläche: 3,14 · 8² = 3,14 · 64 = 200,96 m².", "200,96 · 6 = 1205,76. Davon ein Drittel: 1205,76 : 3 = 401,92. Gerundet sind das 401,9."],
  ok: "3,14 · 8² · 6 : 3 ≈ 401,9." + taste(p => p * 128, "m³") + " Ein großer Lastwagen lädt etwa 10 m³. Er müsste also rund 40-mal fahren.", dann: () => bewegung($("h4"), 1700, t => haufenWaechst(t)) });
function haufenWaechst(t) { const u = Math.max(.05, Math.cbrt(weich(t, 200, 1300))), { x, y, R, H } = haufen("h4", { h: "6 m", V: t > 1500 ? "401,9 m³" : null }); if (t > 1500) return; const add = leer($("h4"), 350); kegel(add, { x, y, R: R * u, H: H * u, farbe: "#d9b35c", deck: .6, grund: null }); }

/* ---------- 5 Oberfläche ---------- */
/* Links die Pyramide mit dem blauen Hilfsdreieck innen, rechts dasselbe Dreieck allein */
function innenDreieck(hs = "?", t = 9e3) {
  const add = leer($("s1"), 380), { M, F, S } = pyramide(add, { a: 6, h: 4, feld: { x: 200, y: 180, b: 340, h: 250 }, text: { a: "6 cm", innen: true, h: " ", hs: " " } }), m = 46, A = [500, 262], B = [500 + 3 * m, 262], C = [500, 262 - 4 * m], u = weich(t, 500, 1500), q = [M, F, S].map((p, i) => misch(p, [A, B, C][i], u));
  add(vieleck(q, { fill: hellVon(BLAU, 22) })); add(linie(q[0], q[1], { stroke: BLAU, "stroke-width": 7 })); add(linie(q[0], q[2], { stroke: HK, "stroke-width": 7 })); add(linie(q[1], q[2], { stroke: HD, "stroke-width": 7 }));
  if (u === 1) { add(zug([[A[0] + 18, A[1]], [A[0] + 18, A[1] - 18], [A[0], A[1] - 18]], { stroke: TEXT, "stroke-width": 2.5 })); add(schrift([A[0] + 1.5 * m, A[1] + 28], "3 cm", "t-gross")); add(schrift([A[0] - 14, A[1] - 2 * m], "4 cm", "t-h", "end")); add(schrift([A[0] + 1.5 * m + 18, A[1] - 2 * m - 12], hs, "t-hd", "start")); }
}
innenDreieck(); beimZeigen["seite-1"] = einmal(() => vorfuehren("s1", 2200, t => innenDreieck("?", t)));
/* Das rote Stück wandert zurück an die Pyramide und bekommt seinen Namen. */
function hsName(t) { const add = leer($("s1"), 380), { F, S } = pyramide(add, { a: 6, h: 4, feld: { x: 330, y: 180, b: 380, h: 270 }, text: { a: "6 cm", h: "h = 4 cm", hs: t > 1300 ? "hₛ = 5 cm" : " " } });
  if (t <= 1300) { const u = weich(t, 200, 1000), v = [[638, 262], [500, 78]]; add(linie(misch(v[0], F, u), misch(v[1], S, u), { stroke: HD, "stroke-width": 9 })); } else { const T = [...$("s1").querySelectorAll("text")].find(e => e.textContent.startsWith("hₛ")), l = [...$("s1").querySelectorAll("line")].filter(e => e.getAttribute("stroke") === HD && +e.getAttribute("stroke-width") > 5); nameFliegt(T, t, 1400, [600, 30], l); } }
schritte($("a-s1"), [{ frage: "Wie groß ist das Quadrat der roten Strecke?", einheit: "cm²", wert: 25, sonst: "Die rote Strecke liegt dem rechten Winkel gegenüber. Sie ist die Hypotenuse.", fehler: [{ wert: 7, text: "Du hast 3 + 4 gerechnet. Nimm zuerst die Quadrate: 3² und 4²." }, { wert: 49, text: "Du hast erst 3 + 4 gerechnet und dann quadriert. Nimm zuerst von jeder Zahl das Quadrat." }], hilfen: ["Pythagoras: 3² + 4² ist das Quadrat der roten Strecke.", "9 + 16 = 25."] },
  { frage: "Das Quadrat der roten Strecke ist 25 cm² groß. Wie lang ist sie?", einheit: "cm", wert: 5, tol: .01, sonst: "Welche Zahl mal sich selbst ist 25?", fehler: [{ wert: 12.5, text: "Du hast 25 halbiert. Gesucht ist die Zahl, die mal sich selbst 25 ergibt." }], hilfen: ["Gesucht ist die Wurzel aus 25.", "5 · 5 = 25, also 5 cm."], ok: 'Die rote Strecke ist 5 cm lang, die Körperhöhe nur 4 cm. Die rote heißt <strong class="hd">Höhe der Seitenfläche</strong>, kurz <strong class="hd">hₛ</strong>. Seitenfläche heißt jedes der vier Dreiecke außen.', dann: () => danach("s1", 3200, hsName) }]);

const N1 = { a: 6, h: 4 }; /* Rechts eine Seitenfläche allein, darum das Rechteck: Das Dreieck ist halb so groß. */
{ const add = leer($("n1"), 370), m = 36, x = 570, y = 262, a = 3 * m, b = 5 * m; pyramide(add, { ...N1, feld: { x: 190, y: 172, b: 320, h: 240 }, text: { a: "6 cm", hs: "hₛ" } });
  add(el("rect", { x: x - a, y: y - b, width: 2 * a, height: b, fill: "none", stroke: GRAU, "stroke-width": 3, "stroke-dasharray": "9 8" })); add(vieleck([[x - a, y], [x + a, y], [x, y - b]], { fill: MM, stroke: TEXT, "stroke-width": 4 })); add(linie([x, y], [x, y - b], { stroke: HD, "stroke-width": 7 }));
  add(schrift([x + 12, y - b * .18], "5 cm", "t-hd", "start")); mass(add, [x - a, y], [x + a, y], "6 cm", [0, 20], "", TEXT); }
const n1auf = (t, text) => { const u = weich(t, 300, 2200); netzP($("n1"), { ...N1, hoehe: 540, u, text }); };
const N1V = [{ wert: 48, text: "48 ist das Volumen in cm³. Gefragt ist die Fläche außen herum." }, { wert: 84, text: "Du hast für die Dreiecke die Körperhöhe 4 cm genommen. Auf dem Dreieck liegt aber hₛ = 5 cm." }, { wert: 156, text: "Du hast die Dreiecke nicht halbiert. Dreieck: Grundseite mal Höhe, geteilt durch 2." }, { wert: 60, text: "Das sind die vier Dreiecke. Das Quadrat unten fehlt noch." }];
schritte($("a-n1"), [{ frage: "Wie groß ist eines der vier Dreiecke?", einheit: "cm²", wert: 15, sonst: "Dreieck: Grundseite mal Höhe, geteilt durch 2. Welche Höhe liegt auf dem Dreieck?", fehler: [{ wert: 30, text: "Das ist das Rechteck um das Dreieck. Das Dreieck ist halb so groß." }, { wert: 12, text: "Du hast mit 4 cm gerechnet. Auf dem Dreieck liegt hₛ = 5 cm." }, ...N1V], hilfen: ["Das Dreieck ist unten 6 cm breit. Seine Höhe ist hₛ = 5 cm.", "6 · 5 : 2 = 15."], nach: () => { $("n1-allein").hidden = true; bewegung($("n1"), 2700, t => n1auf(t, { hs: "5 cm", a: "6 cm", D: "15 cm²" })); } },
  { frage: "Ein Dreieck hat 15 cm². Wie groß ist die ganze Oberfläche, also das Quadrat und die vier Dreiecke?", einheit: "cm²", wert: 96, sonst: "Schau auf das Netz: Zähl alle Flächen zusammen.", fehler: [...N1V, { wert: 51, text: "Du hast nur ein Dreieck genommen. Es sind vier." }, { wert: 81, text: "Du hast drei Dreiecke genommen. Es sind vier." }, { wert: 36, text: "Das ist nur das Quadrat." }], hilfen: ["Das Quadrat unten: 6 · 6 = 36 cm².", "Vier Dreiecke: 4 · 15 = 60 cm².", "36 + 60 = 96."],
    ok: '36 + 4 · 15 = 96. Die vier Dreiecke zusammen heißen <strong class="u">Mantel M</strong>. Es gilt: <span class="nowrap">O = G + M</span>. Das ist eine Fläche, darum cm² und nicht cm³.', dann: () => bewegung($("n1"), 2700, t => netzP($("n1"), { ...N1, hoehe: 540, u: weich(t, 100, 900) < 1 ? 1 - weich(t, 100, 900) : weich(t, 1100, 1500), text: { G: "36 cm²", D: "15 cm²" } })) }]);

pyrBild("o1", { a: 12, h: 8, text: { a: "a = 12 cm", h: "h = 8 cm", hs: "hₛ = ?", innen: true } }, 370);
$("satz-o").innerHTML = 'O = <span class="a">G</span> + <span class="u">M</span>';
$("heft-o").innerHTML = heft([["Zuerst die Höhe der Seitenfläche. Im gefärbten Dreieck liegen h und die halbe Seite a am rechten Winkel. Die Hälfte von 12 cm ist 6 cm.", "hₛ² = 8² + 6² = 100"], ["Zieh die Wurzel.", "hₛ = √100 = 10 cm"], ["Die Grundfläche ist ein Quadrat.", "G = 12 · 12 = 144 cm²"], ["Der Mantel sind vier gleiche Dreiecke. Jedes ist 12 cm breit und 10 cm hoch.", "M = 4 · 12 · 10 : 2 = 240 cm²"], ["Zähl beides zusammen.", "O = 144 + 240 = 384 cm²"]]);

const turm = (text = {}) => pyrBild("t2", { a: 10, h: 12, wand: 7, text: { a: "10 m", h: "12 m", hs: "?", ...text } }, 500, { b: 420 }); turm();
const TV = [{ wert: 360, text: "Du hast das Quadrat unten mitgezählt. Da ist aber kein Dach, da ist der Turm." }, { wert: 240, text: "Du hast mit der Körperhöhe 12 m gerechnet. Die Dachfläche ist schräg und darum länger." }, { wert: 520, text: "Du hast die Dreiecke nicht halbiert." }, { wert: 400, text: "Das ist das Volumen in m³. Gefragt ist das Blech auf dem Dach." }];
schritte($("a-t2"), [{ frage: "Wie lang ist die rote Strecke hₛ? Sie geht von der Mitte der unteren Dachkante schräg hoch zur Spitze.", einheit: "m", wert: 13, tol: .01, nach: () => turm({ hs: "13 m" }), sonst: "Such das rechtwinklige Dreieck innen: Körperhöhe, halbe Seite und hₛ.", fehler: [{ wert: 15.62, tol: .1, text: "Du hast mit der ganzen Seite 10 m gerechnet. Von der Mitte bis zum Rand ist es nur die Hälfte." }, { wert: 17, text: "Du hast 12 + 5 gerechnet. Nimm zuerst die Quadrate." }, { wert: 169, text: "Das ist hₛ². Zieh noch die Wurzel." }, { wert: 12, text: "12 m ist die Körperhöhe. Die schräge Strecke ist länger." }, ...TV], hilfen: ["Von der Mitte bis zum Rand ist es die halbe Seite: 10 : 2 = 5 m.", "hₛ² = 12² + 5² = 144 + 25 = 169.", "13 · 13 = 169, also hₛ = 13 m."] },
  { frage: "Jedes Dreieck ist unten 10 m breit, und hₛ ist 13 m. Wie viele Quadratmeter Blech braucht das Dach?", einheit: "m²", wert: 260, sonst: "Das Dach besteht aus vier Dreiecken. Rechne zuerst eines aus.", fehler: [...TV, { wert: 65, text: "Das ist ein Dreieck. Das Dach hat vier." }], hilfen: ["Ein Dreieck: 10 · 13 : 2 = 65 m².", "Vier Dreiecke: 4 · 65 = 260."], ok: "4 · 65 = 260. Hier brauchst du nur den Mantel. Unter dem Dach steht der Turm, da ist kein Blech.",
    dann: () => bewegung($("t2"), 2700, t => netzP($("t2"), { a: 10, h: 12, u: weich(t, 300, 2200), text: { D: "65 m²" }, hoehe: 500, boden: false })) }]);

/* Partyhut: r = 6, s = 20. Links bleibt der Hut stehen. Seine Kopie rollt sich rechts ab, dann wandern die schmalen Streifen abwechselnd zu einem Rechteck. */
function mantel(t, M = null) {
  const add = leer($("m1"), 378), m = 12, s = 20 * m, r = 6 * m, W = 2 * Math.PI * r / s, x0 = 130, x1 = 520, y = 44, los = weich(t, 500, 900), x = mix(x0, x1, los), u = weich(t, 1500, 1900), v = weich(t, 4000, 1900), N = 18, tilt = (20 + 70 * u) * GRAD, b0 = Math.asin(r / s), k = Math.sin(mix(b0, Math.PI / 2, u)), kb = Math.sqrt(1 - k * k), hut = { R: r, H: s * Math.cos(b0) * CN, farbe: LILA, deck: .3, grund: null }, yh = y + hut.H;
  kegel(add, { ...hut, x: x0, y: yh, text: { r: "r = 6 cm", s: "s = 20 cm" } }); for (const [a, b] of [[-14, .5], [12, .68], [-34, .8], [-2, .86], [-10, .3]]) add(el("circle", { cx: x0 + a, cy: y + hut.H * b, r: 6, fill: LILA, opacity: .55 })); add(el("circle", { cx: x0, cy: y - 6, r: 13, fill: LILA }));
  if (!los) return;
  if (!u) { kegel(add, { ...hut, x, y: yh }); return; }
  if (!v) { const Q = 54, ort = i => { const w = (-W / 2 + W * i / Q) / k; return [x + s * k * Math.sin(w), y + s * (kb * Math.cos(tilt) + k * Math.cos(w) * Math.sin(tilt)), Math.cos(w)]; }, q = Array.from({ length: Q }, (_, i) => [ort(i), ort(i + 1)]).sort((p, z) => p[0][2] + p[1][2] - z[0][2] - z[1][2]);
    for (const [a, b] of q) { const f = a[2] + b[2] > 0 ? MM : hellVon(LILA, 40); add(vieleck([[x, y], a, b], { fill: f, stroke: f, "stroke-width": 1 })); } const R = Array.from({ length: Q + 1 }, (_, i) => ort(i)); add(zug([[x, y], ...R, [x, y]], { stroke: TEXT, "stroke-width": 4 })); add(linie([x, y], R[Q], { stroke: HD, "stroke-width": 7 })); return; }
  const B = Math.PI * r / N; for (let i = 0; i < N; i++) { const um = i % 2, w0 = -W / 2 + (i + .5) * W / N, w = mix(w0, um ? Math.PI : 0, v), A = [mix(x, x - Math.PI * r / 2 + (i + .5) * B, v), mix(y, um ? y + s + 12 : y + 12, v)], p = [-.5, -.25, 0, .25, .5].map(z => w + z * W / N).map(z => [A[0] + s * Math.sin(z), A[1] + s * Math.cos(z)]); add(vieleck([A, ...p], { fill: um ? hellVon(LILA, 34) : MM, stroke: LILA, "stroke-width": 1.5 })); }
  if (v === 1) { const a = x - Math.PI * r / 2, b = x + Math.PI * r / 2, h = y + 12; nameFliegt(mass(add, [a, h + s], [b, h + s], "π · r", [0, 14], "t-z", LILA), t, 6000, [90, 350]); add(linie([b, h], [b, h + s], { stroke: HD, "stroke-width": 7 })); add(schrift([b + 16, h + s / 2], "s", "t-hd", "start")); if (M) add(schrift([x, h + s / 2], M)); }
}
mantel(0); beimZeigen["mantel-1"] = einmal(() => vorfuehren("m1", 7000, mantel));
$("satz-m").innerHTML = 'M = <span class="u">π · r</span> · <span class="hd">s</span>';
frag($("a-m1"), { frage: "Wie viele Quadratzentimeter Papier braucht der Partyhut ohne Klebelasche?" + NUR_EINS, einheit: "cm²", ...mitPi(p => p * 120), sonst: fast(376.8, "M = π · r · s. Setz den Radius und die Seitenlinie ein."), fehler: [irr(p => p * 240, "Du hast mit dem ganzen Umfang gerechnet. Das Rechteck ist nur halb so breit, denn die andere Hälfte vom Rand liegt oben."), irr(p => p * 156, "Du hast den Kreis unten mitgezählt. Ein Partyhut ist unten offen."), irr(p => p * 240 * 3, "Das wäre r² · s. Beim Mantel steht r nur einmal da."), irr(p => p * 36, "Das ist der Kreis unten. Gesucht ist das Papier außen."), { wert: 120, text: "Da fehlt noch π." }, mal3(360)],
  hilfen: ["M = π · r · s. Der Radius ist 6 cm, die Seitenlinie 20 cm.", "3,14 · 6 = 18,84. Mal 20 gibt 376,8."], ok: "3,14 · 6 · 20 = 376,8." + taste(p => p * 120, "cm²") + " Hier brauchst du die Seitenlinie s, nicht die Körperhöhe.", dann: () => danach("m1", 7000, t => mantel(t, "376,8 cm²")) });

/* ---------- 6 Rückwärts ---------- */
pyrBild("q1", { a: Math.sqrt(20), h: 9, text: { h: "h = ?", G: "G = 20 cm²", V: "V = 60 cm³" }, vPlatz: [560, 60] }, 400);
$("heft-q").innerHTML = heft([["Die Regel bleibt gleich.", `V = ${DRITTEL} · G · h`], ["Setz ein, was du kennst.", `60 = ${DRITTEL} · 20 · h`], ["Das Drittel muss weg. Das Gegenteil von geteilt durch 3 ist mal 3. Nimm beide Seiten der Gleichung mal 3. So groß wäre die Schachtel mit derselben Grundfläche und Höhe.", "180 = 20 · h"], ["Das Gegenteil von mal ist geteilt. Teile beide Seiten der Gleichung durch 20.", "180 : 20 = h"], ["Rechne aus. cm³ geteilt durch cm² gibt cm.", "h = 9 cm"]]);
/* Eistüte und Becher nebeneinander, beide mit 25 cm² Öffnung und 12 cm Höhe */
function tiefe(h, becher = "?", voll = 0) {
  const add = leer($("q2"), 440), m = 21, R = Math.sqrt(25 / Math.PI) * m, H = 12 * m * CN, o = 104, y = o + H, [a, b] = [160, 545];
  for (const q of [o, y]) add(linie([q === y ? a + 16 : a + R + 8, q], [b - R - 8, q], { stroke: HK, "stroke-width": 3, "stroke-dasharray": "9 8" })); mass(add, [300, y], [300, o], h, [24, 0], "t-h", HK);
  kegel(add, { x: a, y: o, R, H, ab: true, voll, farbe: WAFFEL, deck: .4 }); zyl(add, { x: b, y, R, h: H, glas: true }); add(ellipse(b, o, R, { fill: GELB, "fill-opacity": .45, stroke: TEXT, "stroke-width": 4 }));
  for (const x of [a, b]) add(schrift([x, o - 46], "25 cm²", "t-fl")); add(schrift([a, 408], "Tüte: 100 cm³")); add(schrift([b, 408], `Becher: ${becher}`));
}
tiefe("h");
const QV = [{ wert: 4, text: "Du hast 100 : 25 gerechnet. So tief wäre ein Becher. Die Tüte ist nur ein Drittel davon, sie muss tiefer sein." }, { wert: 2500, text: "Du hast malgenommen. 100 cm³ ist aber schon das Volumen. Rechne zurück." }];
schritte($("a-q2"), [{ frage: "Daneben steht ein Becher mit geraden Wänden, derselben Öffnung und derselben Höhe. Wie viel passt in den Becher?", einheit: "cm³", wert: 300, nach: () => tiefe("?", "300 cm³"), sonst: "Wie viele Eistüten füllen so einen Becher?", fehler: [{ wert: 33.3, tol: .4, text: "Du hast durch 3 geteilt. In den Becher passt aber mehr als in die Tüte." }, ...QV], hilfen: ["Drei Tüten füllen den Becher.", "3 · 100 = 300."] },
  { frage: "In den Becher passen 300 cm³, die Öffnung ist 25 cm² groß. Wie tief sind Becher und Eistüte?", einheit: "cm", wert: 12, sonst: "Beim Becher gilt V = G · h. Du kennst V und G.", fehler: [...QV, { wert: 7500, text: "Du hast malgenommen. Das Gegenteil von mal ist geteilt." }], hilfen: ["Beim Becher gilt V = G · h, also 300 = 25 · h.", "300 : 25 = 12."], ok: "300 : 25 = 12. Probe: 25 · 12 : 3 = 100. Das stimmt.", dann: () => bewegung($("q2"), 2500, t => tiefe(t < 2300 ? "?" : "12 cm", "300 cm³", Math.max(.001, weich(t, 300, 1900)))) }]);

/* ---------- 7 Üben ---------- */
/* P = Pyramide, Volumen. R = Höhe gesucht (rückwärts). K = Kegel, Volumen. S = Kegel mit Seitenlinie. O = Oberfläche der Pyramide. M = Mantel vom Kegel */
const PLAN = [["P", true], ["R", true], ["K", false], ["S", true], ["O", false], ["M", false]], TRIPEL = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25]], NETZE = [[24, 16, 20], [8, 3, 5], [10, 12, 13], [16, 6, 10], [18, 12, 15]];
let richtig = 0, nr = 0, zuletzt = "";
function ueben() {
  const [art, gefuehrt] = PLAN[nr] || [wuerfel(["P", "R", "K", "S", "O", "M"]), false], svg = $("s7"); let a, h, r, s, hs, neu; nr++;
  do { if (art === "P" || art === "R") { a = wuerfel([4, 5, 7, 8, 10, 11]); h = wuerfel([6, 9, 12, 15]); neu = `${a} ${h}`; if (h < .8 * a || h > 2.5 * a || (a === 5 && h === 6)) neu = zuletzt; }
    else if (art === "K") { r = wuerfel([2, 4, 5, 6, 7, 9, 10]); h = wuerfel([5, 7, 8, 10, 11, 14]); neu = `${r} ${h}`; if (h === 2 * r || h < .7 * r || h > 3.5 * r) neu = zuletzt; }
    else if (art === "S") { [r, h, s] = wuerfel(TRIPEL); neu = `${r} ${h}`; } else if (art === "O") { [a, h, hs] = wuerfel(NETZE); neu = `${a} ${h}`; } else { r = wuerfel([3, 4, 5, 7, 8]); s = wuerfel([9, 11, 14, 16]); h = Math.sqrt(s * s - r * r); neu = `${r} ${s}`; } } while (neu === zuletzt); zuletzt = neu;
  const z = n => zahl(n, 2), runde = v => eins(v) === zahl(v, 3) ? "" : ` Gerundet: ${eins(v)}.`; let bild, geg, liste;
  const zeichneP = (text, v) => pyramide(leer(svg, 400), { a, h, feld: { x: 350, y: 172, b: 380, h: 280 }, text: { ...text, V: v } }), zeichneK = (text, v) => kegelbild(svg, { r, h, hoehe: 400, breite: 360, text: { ...text, V: v } });
  if (art === "P") { const G = a * a, V = G * h / 3; geg = `Eine Pyramide steht auf einem Quadrat. Das Quadrat hat ${a} cm lange Seiten. Die Körperhöhe ist ${h} cm.`; bild = v => zeichneP({ a: `${a} cm`, h: `${h} cm` }, v);
    const falsch = [{ wert: G * h, text: "Das ist die ganze Schachtel. Die Pyramide ist ein Drittel davon." }, { wert: G * h / 2, text: "Du hast durch 2 geteilt. Bei der Pyramide ist es ein Drittel." }, { wert: a * h / 3, text: "Du hast nur einmal mit der Seite malgenommen. Die Grundfläche ist ein Quadrat." }, { wert: 4 * a * h / 3, text: "Du hast mit dem Umfang vom Quadrat gerechnet. Du brauchst die Fläche: Seite mal Seite." }];
    const hG = `Die Grundfläche ist ein Quadrat: ${a} · ${a} = ${G} cm².`, s1 = { frage: "Wie groß ist die Grundfläche G?", einheit: "cm²", wert: G, tol: .01, nach: () => { stand(`${geg} <strong>Die Grundfläche ist ${G} cm² groß.</strong>`); }, sonst: "Die Grundfläche ist das Quadrat: Seite mal Seite.", fehler: [{ wert: 4 * a, text: "Das ist der Umfang vom Quadrat. Gesucht ist die Fläche." }, { wert: a * h, text: "Du hast mit der Körperhöhe gerechnet. Das Quadrat ist gleich lang und breit." }, ...falsch.slice(0, 1)], hilfen: ["Die Grundfläche ist ein Quadrat: Seite mal Seite.", `${a} · ${a} = ${G}.`] };
    const s2 = { frage: "Wie groß ist das Volumen?", einheit: "cm³", wert: V, tol: .01, zeig: () => bild(`${V} cm³`), sonst: n => Math.abs(n - V) < .035 * V ? "Fast. Teile genau durch 3, denn 0,33 ist zu ungenau." : "Grundfläche mal Körperhöhe, und davon ein Drittel.", fehler: [...falsch, { wert: G, text: "Das ist erst die Grundfläche." }], hilfen: [...(gefuehrt ? [] : [hG]), `Mal die Körperhöhe: ${G} · ${h} = ${G * h}.`, `Davon ein Drittel: ${G * h} : 3 = ${V}.`], ok: `${gefuehrt ? "" : hG + " "}${G} · ${h} : 3 = ${V}.` };
    liste = gefuehrt ? [s1, s2] : [s2];
  } else if (art === "R") { const G = a * a, V = G * h / 3; geg = `Eine Pyramide hat ein Volumen von ${V} cm³. Ihre Grundfläche ist ${G} cm² groß.`; bild = v => zeichneP({ G: `${G} cm²`, h: v || "?" }, `${V} cm³`);
    const falsch = [{ wert: V * G, text: "Du hast malgenommen. Das Volumen kennst du aber schon. Rechne zurück." }, { wert: h / 9, tol: .06, text: "Du hast durch 3 geteilt. Rückwärts musst du mal 3 rechnen." }, { wert: h / 3, tol: .06, text: "Du hast Volumen geteilt durch Grundfläche gerechnet. Das passt zur Schachtel. Bei der Pyramide musst du vorher mal 3 rechnen." }];
    const s1 = { frage: "Eine Schachtel hat dieselbe Grundfläche und dieselbe Höhe. Wie groß ist ihr Volumen?", einheit: "cm³", wert: 3 * V, nach: () => { stand(`${geg} <strong>Die Schachtel hat ${3 * V} cm³.</strong>`); }, sonst: "Die Pyramide ist ein Drittel der Schachtel.", fehler: [{ wert: V / 3, text: "Du hast durch 3 geteilt. Die Schachtel ist aber größer als die Pyramide." }, ...falsch], hilfen: ["Drei Pyramiden füllen die Schachtel.", `3 · ${V} = ${3 * V}.`] };
    const s2 = { frage: "Wie hoch ist die Pyramide?", einheit: "cm", wert: h, zeig: () => bild(`${h} cm`), sonst: "Bei der Schachtel gilt V = G · h. Wie kommst du zurück zu h?", fehler: falsch, hilfen: [...(gefuehrt ? [] : [`Eine Schachtel mit derselben Grundfläche und Höhe ist 3-mal so groß: 3 · ${V} = ${3 * V} cm³.`]), `Bei der Schachtel gilt V = G · h, also ${3 * V} = ${G} · h. Das Gegenteil von mal ist geteilt.`, `${3 * V} : ${G} = ${h}.`], ok: `3 · ${V} = ${3 * V}, und ${3 * V} : ${G} = ${h}.` };
    liste = gefuehrt ? [s1, s2] : [s2];
  } else if (art === "K" || art === "S") { const vol = p => p * r * r * h / 3, G = rund(3.14 * r * r, 2), V = rund(3.14 * r * r * h / 3, 3), S = art === "S"; geg = S ? `Ein Kegel hat einen Radius von ${r} cm. Die Seitenlinie s ist ${s} cm lang.` : `Ein Kegel hat einen Radius von ${r} cm. Die Körperhöhe ist ${h} cm.`;
    bild = (v, hh = false) => zeichneK(S ? { r: `${r} cm`, s: `${s} cm`, h: v || hh ? `${h} cm` : "?" } : { r: `${r} cm`, h: `${h} cm` }, v);
    const hG = `Die Grundfläche ist ein Kreis: 3,14 · ${r * r} = ${z(G)} cm².`, hH = `h² = ${s}² − ${r}² = ${s * s} − ${r * r} = ${h * h}. Also h = ${h} cm.`, zyl3 = zahl(G * h, 2);
    const schief = S ? [irr(p => p * r * r * s / 3, "Du hast mit der Seitenlinie gerechnet. Du brauchst die Körperhöhe, senkrecht gemessen."), irr(p => p * r * r * s, "Du hast mit der Seitenlinie gerechnet, und das Drittel fehlt.")] : [];
    const s1 = { frage: "Wie groß ist die Körperhöhe h?", einheit: "cm", wert: h, nach: () => { bild(null, true); $("ueb-pi").hidden = false; stand(`${geg} <strong>Die Körperhöhe ist ${h} cm.</strong>`); }, sonst: "h und r liegen am rechten Winkel: h² + r² = s².", fehler: [{ wert: h * h, text: "Das ist h². Zieh noch die Wurzel." }, { wert: s - r, text: `Du hast ${s} − ${r} gerechnet. Nimm zuerst die Quadrate.` }, { wert: Math.sqrt(s * s + r * r), tol: .1, text: "Du hast die Quadrate zusammengezählt. s ist aber die längste Seite, also abziehen." }, { wert: s, text: "Das ist die Seitenlinie. Senkrecht ist es kürzer." }, ...schief], hilfen: ["h und r liegen am rechten Winkel, s liegt gegenüber: h² + r² = s².", `h² = ${s * s} − ${r * r} = ${h * h}.`, `${h} · ${h} = ${h * h}, also h = ${h} cm.`] };
    const s2 = { frage: "Wie groß ist das Volumen?" + NUR_EINS, einheit: "cm³", ...mitPi(vol), zeig: () => bild(`${eins(V)} cm³`), sonst: fast3(V, S ? "Grundfläche mal Körperhöhe, davon ein Drittel. Welche Zahl ist die Körperhöhe?" : "Grundfläche mal Körperhöhe, davon ein Drittel."), fehler: [...schief, ...kegelFalsch(r, h)], hilfen: [...(S && !gefuehrt ? [hH] : []), hG, `Mal die Körperhöhe: ${z(G)} · ${h} = ${zyl3}. Davon ein Drittel: ${zyl3} : 3 ≈ ${eins(V)}.`], ok: `${S && !gefuehrt ? hH + " " : ""}${z(G)} · ${h} : 3 ≈ ${eins(V)}.${taste(vol, "cm³")}` };
    liste = S && gefuehrt ? [s1, s2] : [s2];
  } else if (art === "O") { const D = a * hs / 2, O = a * a + 4 * D; geg = `Eine Pyramide steht auf einem Quadrat. Das Quadrat hat ${a} cm lange Seiten. Die Höhe der Seitenfläche ist hₛ = ${hs} cm.`; bild = v => zeichneP({ a: `${a} cm`, hs: `${hs} cm` }, v);
    liste = [{ frage: "Wie groß ist die ganze Oberfläche, mit dem Boden?", einheit: "cm²", wert: O, zeig: () => { netzP(svg, { a, h, hoehe: 480, text: { G: `${a * a}`, D: `${D}` } }); svg.append(schrift([590, 446], "alles in cm²")); }, sonst: "Ein Quadrat und vier Dreiecke. Rechne zuerst ein Dreieck aus.", fehler: [{ wert: 4 * D, text: "Das sind die vier Dreiecke. Der Boden fehlt noch." }, { wert: a * a + D, text: "Du hast nur ein Dreieck genommen. Es sind vier." }, { wert: a * a + 8 * D, text: "Du hast die Dreiecke nicht halbiert." }, { wert: a * a * hs / 3, tol: .5, text: "Du hast ein Volumen gerechnet. Gefragt ist die Fläche außen." }, { wert: a * a, text: "Das ist nur das Quadrat." }], hilfen: [`Das Quadrat: ${a} · ${a} = ${a * a} cm².`, `Ein Dreieck: ${a} · ${hs} : 2 = ${D} cm². Davon gibt es vier: 4 · ${D} = ${4 * D} cm².`, `${a * a} + ${4 * D} = ${O}.`], ok: `${a * a} + 4 · ${D} = ${O}.` }];
  } else { const f = p => p * r * s, M = rund(3.14 * r * s, 2); geg = `Ein Kegel hat einen Radius von ${r} cm. Die Seitenlinie s ist ${s} cm lang.`; bild = v => zeichneK({ r: `${r} cm`, s: `${s} cm` }, v && `M ≈ ${v}`);
    liste = [{ frage: "Wie groß ist der Mantel?" + NUR_EINS, einheit: "cm²", ...mitPi(f), zeig: () => bild(`${eins(M)} cm²`), sonst: fast(M, "M = π · r · s."), fehler: [irr(p => 2 * p * r * s, "Du hast mit dem ganzen Umfang gerechnet. Es ist nur die Hälfte: π · r · s."), irr(p => p * r * (r + s), "Du hast den Kreis unten mitgezählt. Der Mantel ist nur die Fläche außen herum."), irr(p => p * r * r * s / 3, "Du hast ein Volumen gerechnet. Gefragt ist eine Fläche."), irr(p => p * r * r * s, "Beim Mantel steht r nur einmal da: π · r · s."), { wert: r * s, text: "Da fehlt noch π." }, mal3(3 * r * s)], hilfen: ["Der Mantel vom Kegel: M = π · r · s.", `3,14 · ${r} · ${s} = ${z(M)}.${runde(M)}`], ok: `3,14 · ${r} · ${s} = ${z(M)}.${runde(M)}${taste(f, "cm²")}` }];
  }
  const auftrag = { P: "Berechne das Volumen.", R: "Berechne die Höhe.", K: "Berechne das Volumen.", S: "Berechne das Volumen.", O: "Berechne die Oberfläche.", M: "Berechne den Mantel." }[art]; bild(); $("ueb-neu").classList.remove("haupt"); $("ueb-pi").hidden = "PRO".includes(art) || (art === "S" && gefuehrt); stand(geg); svg.setAttribute("aria-label", geg);
  function stand(html) { $("ueb-gegeben").innerHTML = `<strong class="auftrag">${auftrag}</strong> ${fest(html)}`; }
  const ende = liste[liste.length - 1]; ende.offen = true;
  ende.dann = (versuche, stufe) => { ende.zeig();
    if (stufe >= ende.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); };
  if (liste.length > 1) schritte($("a-ueben"), liste); else { $("a-ueben").dataset.soll = ende.wert; frag($("a-ueben"), ende); }
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => rund(+$("a-ueben").dataset.soll, 1);

/* ---------- 8 Erwisch ihn ---------- */
const POP = { r: 8, h: 15, ab: true, hoehe: 430, farbe: "#d9534a", deck: .25 }, pop = (id, text, extra = {}) => kegelbild($(id), { ...POP, ...extra, text: { r: "8 cm", ...text } });
pop("e1", { s: "17 cm" }); pop("e2", { s: "17 cm", h: "?" });
erwisch([["Die Tüte ist ein Kegel: V = G · h : 3", "Diese Zeile stimmt. Geteilt durch 3 ist dasselbe wie ein Drittel davon."], ["Die Grundfläche ist ein Kreis: G ≈ 3,14 · 8² ≈ 201 cm²", "Diese Zeile stimmt. 3,14 · 64 = 200,96."], ["An der Tüte messe ich h = 17 cm.", null], ["V ≈ 201 · 17 : 3 = 1139 cm³", "Das Ergebnis ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]].map(a => a.map(x => x && fest(x))),
  { tipp: "Wo liegen die 17 cm im Bild, schräg oder senkrecht?", ok: "17 cm hat er schräg außen gemessen. Das ist die Seitenlinie s. Schau ins Bild: Senkrecht in der Tüte ragt sein Maßband oben heraus. Die Körperhöhe ist kürzer." });
$("zeilen").querySelectorAll("button")[2].addEventListener("click", ev => { if (ev.currentTarget.dataset.lief) return; ev.currentTarget.dataset.lief = 1;
  bewegung($("e1"), 2600, t => { const o = pop("e1", { r: null }), w = weich(t, 400, 1600); stabDreht(o.add, o, w, "17 cm"); if (w === 1) mass(o.add, [o.x, o.y + o.H], [o.x, o.y], "h", [-18, 0], "t-h", HK); }); });
const EV = [irr(p => p * 64 * 17 / 3, "Das hat auch der Professor. Er hat die Seitenlinie 17 cm statt der Körperhöhe genommen.")];
schritte($("a-erwisch"), [{ frage: "Wie groß ist die Körperhöhe h?", einheit: "cm", wert: 15, nach: () => { pop("e2", { s: "17 cm", h: "15 cm" }); $("pi-erwisch").hidden = false; }, sonst: "h und r liegen am rechten Winkel, s liegt gegenüber: h² + r² = s².", fehler: [{ wert: 17, text: "17 cm ist die Seitenlinie. Die Körperhöhe ist kürzer." }, { wert: 9, text: "Du hast 17 − 8 gerechnet. Nimm zuerst die Quadrate." }, { wert: 225, text: "Das ist h². Zieh noch die Wurzel." }, { wert: 18.79, tol: .1, text: "Du hast die Quadrate zusammengezählt. s ist aber die längste Seite, also abziehen." }, ...EV], hilfen: ["h² + 8² = 17².", "h² = 289 − 64 = 225.", "15 · 15 = 225, also h = 15 cm."] },
  { frage: "Die Körperhöhe ist 15 cm, der Radius 8 cm. Wie viele Kubikzentimeter Popcorn passen hinein?" + NUR_EINS, einheit: "cm³", ...mitPi(p => p * 320), sonst: fast3(1004.8, "Grundfläche mal Körperhöhe, und davon ein Drittel."), fehler: [...EV, ...kegelFalsch(8, 15)], hilfen: ["Grundfläche: 3,14 · 64 = 200,96 cm².", "200,96 · 15 = 3014,4.", "Davon ein Drittel: 3014,4 : 3 = 1004,8."], ok: "200,96 · 15 : 3 = 1004,8." + taste(p => p * 320, "cm³") + " Das ist ungefähr 1 Liter.", dann: () => bewegung($("e2"), 1800, t => popcorn(t)) }]);
/* Die Tüte füllt sich mit Popcorn. */
function popcorn(t) { const o = pop("e2", { h: t > 1600 ? "15 cm" : null, V: t > 1600 ? "1004,8 cm³" : null }, { vPlatz: [600, 390], grund: null }), n = 90 * weich(t, 100, 1400), g = el("g"); $("e2").insertBefore(g, $("e2").firstChild); for (let i = 0; i < n; i++) { const f = Math.cbrt((i + 1) / 90), w = i * 2.4, q = Math.sqrt((i * .618) % 1) * .8; g.append(el("circle", { cx: o.x + Math.cos(w) * q * o.R * f, cy: o.y + o.H * (1 - f) + Math.sin(w) * q * o.R * f * SN + 6, r: 11, fill: "#fff3c4", stroke: "#d9b35c", "stroke-width": 2 })); } }

/* ---------- 9 Der Riesenbecher ---------- */
const rest = (t = null) => { const n = t === null ? 0 : Math.min(2, Math.max(0, Math.floor((t - 400) / 2600))), u = t === null || t < 400 || n >= 2 ? 0 : ((t - 400) / 2600) % 1, raus = weich(u, .12, .7), stand = (1 + n + raus) / 3, hebt = (stand - 1 / 3) * RE.H, aus = t === null ? 0 : weich(t, 6300, 1300);
  const p = aus ? [mix(DRIN[0], 620, aus), mix(DRIN[1] - RE.H * 2 / 3, 462, aus) - 60 * Math.sin(Math.PI * aus), 0] : [DRIN[0], DRIN[1] - hebt, u ? Math.sin(t / 160) * 3 : 0, true];
  riesenbild($("x1"), { B: RE, v: u > .1 ? 1 - raus : u / .1, giess: u > .1 && u < .9, stand, klar: true, p: profAn ? p : null, wie: aus === 1 ? "stolz" : aus ? "erschrickt" : "steht" }); };
rest(); mass(e => ($("x1").append(e), e), [RE.x + RE.R, RE.y], [RE.x + RE.R, RE.y - RE.H], "240 cm", [22, 0], "t-h", HK); { const o = RE.y - RE.H - 26, x = RE.x - 2 * RE.R + 14; $("x1").append(linie([x, o], [x + RE.R, o], { stroke: RAD, "stroke-width": 7 }), schrift([x + RE.R / 2 + 12, o - 46], "50 cm", "t-klein")); }
const XV = [{ wert: 1884, tol: 4, text: "So viel passt in den ganzen Becher. Eine Tüte ist aber schon darin." }];
schritte($("a-ende"), [{ frage: "Wie viele Kubikzentimeter passen in die Riesentüte? Runde auf ganze Kubikzentimeter.", einheit: "cm³", ...mitPi(p => p * 200000), nach: () => {}, sonst: fast3(628000, "Grundfläche mal Körperhöhe, und davon ein Drittel."), fehler: kegelFalsch(50, 240), hilfen: ["Grundfläche: 3,14 · 50² = 3,14 · 2500 = 7850 cm².", "Mal die Körperhöhe: 7850 · 240 = 1884000. So viel passt in den Becher.", "Davon ein Drittel: 1884000 : 3 = 628000."] },
  { frage: "In eine Tüte passen ungefähr 628000 cm³. Wie viele Liter sind das? 1000 cm³ sind 1 Liter. Runde auf ganze Liter.", einheit: "Liter", wert: 628, tol: .6, sonst: "1000 cm³ sind 1 Liter. Teile durch 1000.", fehler: [{ wert: 6280, tol: 2, text: "Du hast durch 100 geteilt. 1 Liter sind 1000 cm³." }, { wert: 62.8, text: "Du hast durch 10000 geteilt. 1 Liter sind 1000 cm³." }, ...XV], hilfen: ["1000 cm³ sind 1 Liter. Also teilst du durch 1000.", "628000 : 1000 = 628."] },
  { frage: "Eine Tüte sind 628 Liter. Eine ist schon im Becher. Wie viele Liter fehlen noch, bis er voll ist?", einheit: "Liter", wert: 1256, tol: 1.5, sonst: "Wie viele Tüten passen in den Becher? Wie viele fehlen dann noch?", fehler: [...XV, { wert: 628, tol: 1, text: "Das ist nur eine Tüte. Wie viele fehlen noch?" }], hilfen: ["Drei Tüten füllen den Becher. Eine ist schon darin, zwei fehlen noch.", "2 · 628 = 1256."], ok: "2 · 628 = 1256. Zwei Tüten fehlen noch.",
    dann: () => { $("ende-merke").hidden = false; bewegung($("x1"), 7700, rest, 90); if (profAn) spricht($("blase-ende"), "„Nächstes Mal warte ich auf die dritte Tüte.“"); } }]);
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-k2", { satz: "„113 cm³ Eis. Davon sind 10 schon auf meiner Jacke.“" });
nachHilfe("a-h4", { seite: "links" });
nachAntwort("zeilen-text", { gesicht: "verlegen" });
starten();

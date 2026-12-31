"use strict";
/* Lektion Prisma und Zylinder: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: Grundfläche gelb, Körperhöhe türkis, Dreieckshöhe rot, Radius orange, Umfang und Mantel lila. */
const GELB = "var(--fl-bild)", HK = "var(--hk)", HD = "var(--hd)", RAD = "var(--klein)", BLAU = "var(--gross)", LILA = "var(--z)", GRAU = "var(--leise)", TEXT = "var(--text)";
const hellVon = (f, p) => `color-mix(in srgb, ${f} ${p}%, var(--papier))`, GM = hellVon(GELB, 55), MM = hellVon(LILA, 20), KM = hellVon(GRAU, 14), WASSER = "#5aaede";
const leer = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const mix = (p, q, u) => p + (q - p) * u;
const vieleck = (ps, attr) => el("polygon", { points: punkte(ps), "stroke-linejoin": "round", ...attr });
const zug = (ps, attr) => el("polyline", { points: punkte(ps), fill: "none", "stroke-linejoin": "round", "stroke-linecap": "round", ...attr });

/* ---------- Räumlich zeichnen: X nach rechts, Y nach oben, Z nach hinten. Blick von vorne links oben, parallel, darum bleiben gleiche Längen in einer Richtung gleich lang. ---------- */
const NEIG = 20 * Math.PI / 180, SN = Math.sin(NEIG), CN = Math.cos(NEIG), SEIT = 42 * Math.PI / 180, SS = Math.sin(SEIT), CS = Math.cos(SEIT);
const blick = ([X, Y, Z]) => { const t = Z * CS - X * SS; return [X * CS + Z * SS, Y * CN + t * SN, t * CN - Y * SN]; }; // rechts, hoch, Tiefe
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
/* Kippt nach vorne auf die Vorderseite: w = 0 liegt, w = 90 steht */
const kippe = (e, w) => { const c = Math.cos(w * Math.PI / 180), s = Math.sin(w * Math.PI / 180); return e.map(([x, y, z]) => [x, y * c + z * s, z * c - y * s]); };
/* Figur (Liste von [x, y]) von z0 bis z1 geschoben. Fläche 0 = vorne, 1 = hinten, danach die Seiten */
function saeule(figur, z0, z1) {
  const n = figur.length, e = [...figur.map(p => [...p, z0]), ...figur.map(p => [...p, z1])];
  return { e, f: [figur.map((_, i) => i), figur.map((_, i) => n + i), ...figur.map((_, i) => [i, (i + 1) % n, n + (i + 1) % n, n + i])] };
}
const dreieck = (b, hd, x = 0) => [[x, 0], [x + b, 0], [x + b / 2, hd]], rechteck = (b, h) => [[0, 0], [b, 0], [b, h], [0, h]];

/* Maßlinie von p nach q, um ab verschoben. Der Text steht auf derselben Seite, weiter außen. */
function mass(add, p, q, t, ab, kl, farbe) {
  const l = Math.hypot(...ab), n = [ab[0] / l, ab[1] / l], v = r => [r[0] + ab[0], r[1] + ab[1]], s = { stroke: farbe, "stroke-width": 5 }; p = v(p); q = v(q);
  add(linie(p, q, s)); for (const r of [p, q]) add(linie([r[0] - n[0] * 9, r[1] - n[1] * 9], [r[0] + n[0] * 9, r[1] + n[1] * 9], { ...s, "stroke-width": 3 }));
  return add(schrift([(p[0] + q[0]) / 2 + n[0] * 18, (p[1] + q[1]) / 2 + n[1] * 30], t, kl, n[0] > .4 ? "start" : n[0] < -.4 ? "end" : "middle"));
}

/* Liegendes Prisma mit Dreieck vorne (Zelt). schub: wie weit das Dreieck schon geschoben ist (0 bis 1). text: { b, hd, l, V, G }. wand: Haus darunter, so hoch.
   feld: Platz im Bild. passt: Ecken, die auch noch ins Feld sollen. */
function zelt(add, { b, hd, l, schub = 1, text = {}, feld, wand = 0, passt = [], farben = { 0: GELB }, deck, kasten = false }) {
  const ganz = saeule(dreieck(b, hd), 0, l), P = raum([...ganz.e, ...passt, ...(wand ? [[0, -wand, 0], [b, -wand, 0], [b, -wand, l]] : [])], feld), A = P([0, 0, 0]), B = P([b, 0, 0]), C = P([b / 2, hd, 0]);
  if (wand) { // nur die beiden sichtbaren Wände. Was vom Dach verdeckt ist, strichelt koerper()
    const g = { stroke: GRAU, "stroke-width": 2.5 }; for (const w of [[[0, -wand, 0], [b, -wand, 0], [b, 0, 0], [0, 0, 0]], [[b, -wand, 0], [b, -wand, l], [b, 0, l], [b, 0, 0]]]) { add(vieleck(w.map(P), { fill: "var(--papier)" })); add(vieleck(w.map(P), { fill: KM, ...g })); }
    if (schub < 1) koerper(add, P, ganz.e, ganz.f, { kante: GRAU, dick: 2, deck: 0 });
    for (const x of [.2, .62]) add(vieleck([[b * x, -wand * .75, 0], [b * (x + .18), -wand * .75, 0], [b * (x + .18), -wand * .25, 0], [b * x, -wand * .25, 0]].map(P), { fill: "#bcdcf0", stroke: GRAU, "stroke-width": 2 })); }
  const k = saeule(dreieck(b, hd), 0, Math.max(.001, l * schub)); koerper(add, P, k.e, k.f, { farben, deck });
  if (schub < 1) add(vieleck(dreieck(b, hd).map(p => P([...p, l * schub])), { fill: GM, "fill-opacity": .75, stroke: TEXT, "stroke-width": 3 }));
  if (kasten) add(vieleck(rechteck(b, hd).map(p => P([...p, 0])), { fill: "none", stroke: GRAU, "stroke-width": 3, "stroke-dasharray": "9 8" }));
  if (text.hd) { const F = P([b / 2, 0, 0]), M = [(F[0] + C[0]) / 2, (F[1] + C[1]) / 2 - 6]; add(linie(F, C, { stroke: HD, "stroke-width": 6 }));
    add(linie(M, [A[0] - 14, M[1]], { stroke: HD, "stroke-width": 2, "stroke-dasharray": "3 7" })); add(schrift([A[0] - 22, M[1]], text.hd, "t-hd", "end")); }
  const u = p => P([p[0], -wand, p[2]]);
  if (text.b) mass(add, u([0, 0, 0]), u([b, 0, 0]), text.b, [-9, 20], "", TEXT);
  if (text.l) mass(add, u([b, 0, 0]), u([b, 0, l]), text.l, [14, 20], "t-h", HK);
  if (text.G) add(schrift([(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3 + 8].map((v, i) => i ? v : v + (text.G.length < 3 ? 24 : 0)), text.G, "t-fl"));
  if (text.V) { const m = [b / 2, hd * .42, l * .6], q = P(m); add(schrift([q[0] + 20, q[1]], text.V)); }
  return P;
}

/* ---------- Runde Körper. x = Mitte, y = Mitte vom Boden, R = Radius im Bild, h = Höhe im Bild (schon verkürzt) ---------- */
const HALB = (x, y, R, unten, S = SN) => `M${x - R} ${y}A${R} ${R * S} 0 0 ${unten ? 0 : 1} ${x + R} ${y}`;
const ellipse = (x, y, R, attr, S = SN) => el("ellipse", { cx: x, cy: y, rx: R, ry: Math.abs(R * S), ...attr });
/* schub: der Kreis ist erst so weit geschoben. voll: Anteil mit Wasser. text: { r, d, h, V } */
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
/* Maßstab, damit ein runder Körper mit Radius r und Höhe h in das Feld passt */
const massstab = (r, h, B, H) => Math.min(B / (2 * r), H / (h * CN + 2 * r * SN));
/* Bild mit einem runden Körper, r und h in den Einheiten der Aufgabe */
function rund3(svg, { r, h, hoehe = 390, ...rest }) { const m = massstab(r, h, 380, hoehe - 100), add = leer(svg, hoehe + (rest.text && "V" in rest.text && zuFlach(r * m, h * m * CN) ? 36 : 0)); zyl(add, { x: 340, y: hoehe - 32 - r * m * SN, R: r * m, h: h * m * CN, ...rest }); return add; }

/* ---------- Hülle um die Dose: L = Breite im Bild, wickel 1 = liegt an, 0 = flach. dreh: Winkel, um den die Dose gedreht ist. ---------- */
const TOMATE = ["#c9321f", "#fff3d8", "#d6402b"];
function huelle(add, { x, y, R, h, L = 2 * Math.PI * R, wickel = 1, dreh = 0, farbe = null, S = SN, rand = false }) {
  const n = Math.max(24, Math.round(L / 5)), K = wickel / R, vorne = y + R * S, tomaten = Math.max(1, Math.round(L / (R * .9))), rT = Math.min(.3 * R, .28 * h);
  const ort2 = s => { const a = s * K + dreh; return K < 1e-6 ? [x + s, vorne, 1, 0] : [x + Math.sin(a) / K, vorne - (1 - Math.cos(a)) / K * S, Math.cos(a), 1 - Math.cos(a)]; };
  const stuecke = Array.from({ length: n }, (_, i) => { const s = -L / 2 + i * L / n, t = s + L / n, a = ort2(s), b = ort2(t); return { a, b, s, t, vorn: a[2] + b[2] >= 0, tief: a[3] + b[3] }; }).sort((p, q) => q.tief - p.tief);
  const band = (q, u1, u2, o1, o2, f) => add(vieleck([[q.a[0], q.a[1] - u1], [q.b[0], q.b[1] - u2], [q.b[0], q.b[1] - o2], [q.a[0], q.a[1] - o1]], { fill: f, stroke: f, "stroke-width": .8 }));
  const male = vorn => { for (const q of stuecke) { if (q.vorn !== vorn) continue;
    if (!vorn) { band(q, 0, 0, h, h, farbe ? hellVon(LILA, 34) : "#e9e2d2"); continue; }
    if (farbe) { band(q, 0, 0, h, h, farbe); continue; }
    band(q, 0, 0, h, h, TOMATE[0]); band(q, h * .16, h * .16, h * .84, h * .84, TOMATE[1]);
    const T = L / tomaten, m = (Math.floor((q.s + L / 2 + 1e-6) / T) + .5) * T - L / 2, hh = v => Math.sqrt(Math.max(0, rT * rT - (v - m) ** 2)), u = hh(q.s), w = hh(q.t);
    if (u + w > 0) { band(q, h / 2 - u, h / 2 - w, h / 2 + u, h / 2 + w, TOMATE[2]); }
    const bl = v => Math.max(0, rT * .42 - Math.abs(v - m)) * .5; if (bl(q.s) + bl(q.t) > 0) band(q, h / 2 + rT * .72, h / 2 + rT * .72, h / 2 + rT * .72 + bl(q.s) * 1.6, h / 2 + rT * .72 + bl(q.t) * 1.6, "#2f7d46");
  } if (rand) { let r = []; const aus = () => { if (r.length > 1) add(zug(r, { stroke: LILA, "stroke-width": 7 })); r = []; };
      for (const q of [...stuecke].sort((p, q) => p.s - q.s)) { if (q.vorn !== vorn) { aus(); continue; } if (!r.length) r.push([q.a[0], q.a[1] - h]); r.push([q.b[0], q.b[1] - h]); } aus(); } };
  return { hinten: () => male(false), vorne: () => male(true) };
}
/* Blechdose, undurchsichtig */
function blech(add, { x, y, R, h }) {
  const o = y - h; add(el("path", { d: `M${x - R} ${o}V${y}A${R} ${R * SN} 0 0 0 ${x + R} ${y}V${o}Z`, fill: "#c3c9d2", stroke: "#6b727d", "stroke-width": 3 }));
  for (const [a, b] of [[-.82, "#dfe4ea"], [-.7, "#eef1f5"], [.72, "#aeb5c0"]]) add(el("rect", { x: x + a * R, y: o, width: R * .1, height: h + R * SN * .6, fill: b }));
  add(ellipse(x, o, R, { fill: "#dce1e8", stroke: "#6b727d", "stroke-width": 3 })); add(ellipse(x, o, R * .84, { fill: "none", stroke: "#a4abb6", "stroke-width": 2 }));
}
function doseMit(add, dose, etikett) { const e = huelle(add, { ...dose, ...etikett }); e.hinten(); blech(add, dose); e.vorne(); }

/* ---------- Rechnen mit π: 3,14 und π-Taste gelten beide, auch ein gerundeter Zwischenschritt ---------- */
const mitPi = f => { const a = f(3.14), b = f(Math.PI); return { wert: (a + b) / 2, tol: Math.abs(a - b) / 2 + Math.max(Math.min(.5, .01 * b), .0015 * b) }; };
const irr = (f, text) => { const { wert } = mitPi(f); return { wert, tol: .006 * wert + .01, text }; };
const mal3 = v => ({ wert: v, tol: .004 * v + .01, text: "Du hast mit 3 gerechnet. Das ist etwas zu wenig. Nimm 3,14." });
const eins = n => zahl(rund(n, 1), 1), NUR_EINS = " Runde auf eine Stelle nach dem Komma.";
const taste = (f, e) => eins(f(3.14)) === eins(f(Math.PI)) ? "" : ` Mit der π-Taste kommen ${eins(f(Math.PI))} ${e} heraus.`;
const fast = (l, sonst) => n => Math.abs(n - l) < .035 * l ? "Fast. Rechne mit 3,14 und runde erst ganz am Ende." : sonst;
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

/* Bewegung schon vor der Frage: Das Bild klebt dabei nicht am oberen Rand (Klasse vorher, siehe zylinder.css) */
const vorfuehren = (id, ms, bild, links) => { $(id).closest(".rahmen").classList.add("vorher"); bewegung($(id), ms, bild, links); };
const danach = (id, ...rest) => { $(id).closest(".rahmen").classList.remove("vorher"); bewegung($(id), ...rest); };

/* ---------- 1 Zwei Rollen voll Popcorn ---------- */
const profDazu = (svg, x, y, sx = 1, w = 0, wie = "steht") => { const p = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) rotate(${w}) scale(${1.62 * sx} 1.62)` }); p.innerHTML = profBild(wie); svg.append(p); return p; };
const spricht = (blase, t) => { blase.innerHTML = `<small>Professor Daumen:</small> ${t}`; blase.hidden = false; };
/* Durchsichtige Rolle ohne Boden. x = Mitte, y = Mitte vom unteren Rand, voll: wie hoch das Popcorn steht (0 bis 1) */
function rolle(add, { x, y, R, h, voll = 0 }) {
  const s = SN * .6, o = y - h, tief = d => R * s * Math.sqrt(Math.max(0, 1 - (d / R) ** 2));
  add(el("path", { d: `M${x - R} ${o}V${y}A${R} ${R * s} 0 0 0 ${x + R} ${y}V${o}Z`, fill: "#dcecf7", "fill-opacity": .7 }));
  if (voll > 0) { const w = y - h * voll, n = Math.max(2, Math.round((2 * R - 4) / 13)), k = (2 * R - 4) / n;
    add(el("path", { d: `M${x - R} ${w}V${y}A${R} ${R * s} 0 0 0 ${x + R} ${y}V${w}Z`, fill: "#f3c95c" }));
    for (let i = 0; y - i * 11 > w + 4; i++) for (let j = 0; j < n - i % 2; j++) { const d = -R + 2 + k * (j + .5 + (i % 2) / 2); add(el("circle", { cx: x + d, cy: y - i * 11 + tief(d) - 6, r: k * .5, fill: (i + j) % 3 ? "#fff3cf" : "#ffd45e", stroke: "#b5852a", "stroke-width": 1.2 })); }
    add(ellipse(x, w, R, { fill: "#fff3cf", stroke: "#b5852a", "stroke-width": 1.5 }, s)); }
  add(el("path", { d: HALB(x, y, R, true, s) + `V${o}M${x - R} ${y}V${o}`, fill: "none", stroke: TEXT, "stroke-width": 4 })); add(ellipse(x, o, R, { fill: "none", stroke: TEXT, "stroke-width": 4 }, s));
}
const theke = (add, y, h) => { add(el("rect", { width: 720, height: y, fill: "#f3e3e6" })); add(el("rect", { y, width: 720, height: h - y, fill: "#d8b184" })); };
/* Einstieg als 3D-Film. Drehbuch: entwurf/drehbuecher/zylinder.md, Szene: entwurf/3d. Lässt er sich nicht abspielen, zeigt szeneFilm das Schlussbild */
const FILMTEXT = "Im Kino stehen zwei gleiche durchsichtige Blätter auf der Theke. Das eine wird zu einer hohen, schmalen Rolle, das andere zu einer niedrigen, breiten Rolle. Professor Daumen denkt: In beide passt gleich viel Popcorn. Die hohe Rolle ist voll Popcorn. Er schüttet das ganze Popcorn in die breite Rolle. Sie wird nicht voll. Dann sieht man eine Karte: Über dem Gleichheitszeichen zwischen den Rollen steht ein rotes Kreuz. In die hohe passt weniger, in die breite mehr. Wie viele Liter passen in die breite Rolle?";
beimZeigen["dose-1"] = einmal(filmBuehne($("dose-1"), szeneFilm("zylinder-1", FILMTEXT)));
/* 3 Punkte sind 1 cm. Hohe Rolle 16 cm breit und 100 cm hoch, breite 32 cm breit und 50 cm hoch */
const zweiRollen = (voll, hohe = 0) => { const add = leer($("t1"), 400); theke(add, 320, 400); rolle(add, { x: 230, y: 338, R: 24, h: 300, voll: hohe }); rolle(add, { x: 480, y: 338, R: 48, h: 150, voll }); add(schrift([230, 376], "hohe Rolle")); add(schrift([480, 376], "breite Rolle")); };
zweiRollen(.5);
/* Das Etikett wächst einmal herum, dann rollt es sich ab und liegt unter der Dose. unten: Text an der Breite, hoehe: Text an der Höhe */
function abrollen(svg, t, d, { hoch, unten, r = null, hoehe = null, wachsen = true }) {
  const u = weich(t, wachsen ? 2400 : 300, 2600), add = leer(svg, mix(d.klein, hoch, weich(t, 0, 500))), L = wachsen ? mix(2 * d.R, 2 * Math.PI * d.R, weich(t, 500, 1600)) : 2 * Math.PI * d.R, dy = weich(t, wachsen ? 2400 : 300, 1400) * (d.h + 2 * d.R * SN + 30);
  const e = huelle(add, { ...d, y: d.y + dy, L, wickel: 1 - u, dreh: wachsen ? -1 * (1 - weich(t, 500, 1600)) : 0, rand: true });
  e.hinten(); blech(add, d); if (dy > 0) add(el("path", { d: HALB(d.x, d.y - d.h, d.R, true) + HALB(d.x, d.y - d.h, d.R, false), fill: "none", stroke: LILA, "stroke-width": 7 }));
  if (r) { add(linie([d.x, d.y - d.h], [d.x + d.R, d.y - d.h], { stroke: RAD, "stroke-width": 7 })); add(el("circle", { cx: d.x, cy: d.y - d.h, r: 7, fill: TEXT })); add(schrift([d.x + d.R / 2, d.y - d.h - d.R * SN - 24], r, "t-klein")); }
  e.vorne();
  if (u === 1) { const yb = d.y + dy + d.R * SN, a = d.x - L / 2, b = d.x + L / 2; nameFliegt(mass(add, [a, yb], [b, yb], unten, [0, 20], "t-z", LILA), t, wachsen ? 5000 : 2900, [d.x + d.R + 130, d.y - d.h], []);
    if (hoehe) mass(add, [b, yb], [b, yb - d.h], hoehe, [20, 0], "t-h", HK); }
  return { add, u, dy };
}
auswahl($("a-t1"), { frage: "Jetzt kommt noch einmal genauso viel Popcorn dazu. Wie voll ist die breite Rolle dann?", antworten: [
  ["Es passt nicht alles hinein", false, "Schau ins Bild: Die obere Hälfte ist noch leer. Dort ist genauso viel Platz wie unten."],
  ["Sie ist genau voll", true, "Eine Hälfte und noch eine Hälfte, das ist genau voll. In die breite Rolle passt also doppelt so viel wie in die hohe. Warum das so ist, siehst du am Ende der Lektion."],
  ["Sie ist immer noch nicht voll", false, "Das Popcorn steht jetzt bis zur Hälfte. Genauso viel kommt noch einmal dazu."]], dann: () => bewegung($("t1"), 2600, t => zweiRollen(.5 + .5 * weich(t, 500, 1700), 1 - weich(t, 500, 1700))) });

/* ---------- 2 Schieben ---------- */
/* Block aus Würfeln mit Gitter auf den drei sichtbaren Flächen */
function block(add, P, [x, y, z], [a, b, c], farbe, dick = 2) {
  const g = { stroke: "var(--text)", "stroke-width": dick, "stroke-opacity": .75 }, f = (ps, deck) => { add(vieleck(ps.map(P), { fill: "var(--papier)" })); add(vieleck(ps.map(P), { fill: farbe, "fill-opacity": deck, stroke: "var(--text)", "stroke-width": dick + 1 })); };
  f([[x, y, z], [x + a, y, z], [x + a, y + b, z], [x, y + b, z]], .5); f([[x + a, y, z], [x + a, y, z + c], [x + a, y + b, z + c], [x + a, y + b, z]], .72); f([[x, y + b, z], [x + a, y + b, z], [x + a, y + b, z + c], [x, y + b, z + c]], .3);
  for (let i = 1; i < a; i++) { add(linie(P([x + i, y, z]), P([x + i, y + b, z]), g)); add(linie(P([x + i, y + b, z]), P([x + i, y + b, z + c]), g)); }
  for (let i = 1; i < c; i++) { add(linie(P([x + a, y, z + i]), P([x + a, y + b, z + i]), g)); add(linie(P([x, y + b, z + i]), P([x + a, y + b, z + i]), g)); }
  for (let i = 1; i < b; i++) { add(linie(P([x, y + i, z]), P([x + a, y + i, z]), g)); add(linie(P([x + a, y + i, z]), P([x + a, y + i, z + c]), g)); }
}
function schachtel(t = 0, schichten = 1, V = null) {
  const add = leer($("w1"), 430), k = saeule(rechteck(5, 4), 0, 3), P = raum(k.e, { x: 370, y: 200, b: 440, h: 330 });
  koerper(add, P, k.e, k.f, { deck: .05, dick: 2.5 });
  for (let i = 0; i < schichten; i++) { const s = 500 + (i - 1) * 800; if (i && t <= s) break; block(add, P, [0, i + (i ? 2.2 * (1 - weich(t, s, 650)) : 0), 0], [5, 1, 3], RAD); }
  mass(add, P([0, 0, 0]), P([5, 0, 0]), "5 cm", [-9, 20], "", TEXT); mass(add, P([5, 0, 0]), P([5, 0, 3]), "3 cm", [14, 20], "", TEXT); mass(add, P([0, 0, 0]), P([0, 4, 0]), "4 cm", [-20, 0], "t-h", HK);
  if (V) add(schrift([110, 50], V));
}
schachtel();
schritte($("a-w1"), [{ frage: "Unten liegt schon eine Schicht. Aus wie vielen Würfeln besteht sie?", einheit: "Würfel", wert: 15, tol: .01, sonst: "Schau von oben auf die Schicht. Wie viele Würfel liegen in einer Reihe, und wie viele Reihen sind es?",
    fehler: [{ wert: 8, text: "Du hast 5 + 3 gerechnet. Es sind aber 3 Reihen, und in jeder liegen 5 Würfel." }, { wert: 5, text: "Das ist nur die vorderste Reihe. Dahinter liegen noch mehr." }], hilfen: ["Vorne liegen 5 Würfel nebeneinander. Dahinter liegen noch 2 solche Reihen.", "3 Reihen mit je 5 Würfeln: 5 · 3 = 15."] },
  { frage: "Eine Schicht sind 15 Würfel. Die Schachtel ist 4 cm hoch. Wie viele Würfel passen in die ganze Schachtel?", einheit: "Würfel", wert: 60, tol: .01, dann: () => bewegung($("w1"), 3400, t => schachtel(t, 4, t > 2900 ? "60 cm³" : null), 88),
    ok: "4 Schichten mit je 15 Würfeln: 15 · 4 = 60. Das Volumen ist V = 60 cm³.", sonst: "Jede Schicht ist 1 cm hoch. Wie viele Schichten passen übereinander?",
    fehler: [{ wert: 19, text: "Du hast 15 + 4 gerechnet. Es kommen aber ganze Schichten dazu, jede mit 15 Würfeln." }, { wert: 12, text: "Du hast die drei Längen zusammengezählt. In jeder Schicht liegen aber schon 15 Würfel." }, { wert: 45, text: "Das sind die 3 Schichten, die noch fehlen. Die unterste gehört auch dazu." }, { wert: 15, text: "Das ist erst eine Schicht." }],
    hilfen: ["Jede Schicht ist 1 cm hoch. In 4 cm Höhe passen also 4 Schichten.", "4-mal 15 Würfel: 15 · 4 = 60."] }]);

/* Vor der Frage: Ein Rechteck wird zur Schachtel. */
function rechteckSchieben(t) {
  const add = leer($("s0"), 270), F = rechteck(5, 3), g = saeule(F, 0, 8), P = raum(g.e, { y: 135, b: 480, h: 220 }), z = 8 * weich(t, 500, 2400), k = saeule(F, 0, Math.max(.001, z)); koerper(add, P, k.e, k.f);
  if (z < 8) add(vieleck(F.map(p => P([...p, z])), { fill: hellVon(LILA, 30), "fill-opacity": .8, stroke: LILA, "stroke-width": 4 }));
}
rechteckSchieben(1e4); beimZeigen["schieben-1"] = einmal(() => vorfuehren("s0", 3200, rechteckSchieben));

/* Drei Körper nebeneinander. Nach der Antwort entstehen Dose und Zelt durch Schieben, die Eistüte passt nicht. */
function dreiKoerper(t = null) {
  const add = leer($("s1"), t === null ? 330 : 370), y = 220, spaeter = t !== null, su = spaeter ? Math.max(.01, weich(t, 300, 1700)) : 1, sz = spaeter ? Math.max(.01, weich(t, 2300, 1700)) : 1;
  zyl(add, { x: 105, y, R: 58, h: 150, schub: su, G: spaeter ? GELB : GRAU }); zelt(add, { b: 6, hd: 4, l: 9, schub: sz, farben: spaeter ? { 0: GELB } : {}, feld: { x: 350, y: 165, b: 270, h: 200 } });
  const x = 615, o = 66, R = 55, sp = y + 30, q = spaeter ? weich(t, 4500, 900) : 0;
  add(el("path", { d: `M${x - R} ${o}L${x} ${sp}L${x + R} ${o}Z`, fill: GRAU, "fill-opacity": .13, stroke: TEXT, "stroke-width": 4, "stroke-linejoin": "round" }));
  for (const v of [-.5, 0, .5]) { add(linie([x + v * R, o + 14], [x + v * R * .5 + 14, o + 92], { stroke: GRAU, "stroke-width": 2 })); add(linie([x + v * R, o + 14], [x + v * R * .5 - 14, o + 92], { stroke: GRAU, "stroke-width": 2 })); }
  add(ellipse(x, o, R, { fill: q ? GM : KM, stroke: TEXT, "stroke-width": 4 }));
  if (q) { const g = add(el("g", { opacity: q })); for (const [w, k] of [[0, 1], [.33, .67], [.66, .34]]) g.append(ellipse(x, o + (sp - o) * w, R * k, { fill: GM, "fill-opacity": .8, stroke: TEXT, "stroke-width": 3 })); }
  [["Dose", 105], ["Zelt", 350], ["Eistüte", 615]].forEach(([n, x]) => add(schrift([x, 298], n)));
  if (spaeter) { nameFliegt(add(schrift([105, 340], "Zylinder", "t-z")), t, 5500, [360, 30]); nameFliegt(add(schrift([350, 340], "Prisma", "t-z")), t, 6600, [360, 30]); }
}
dreiKoerper();
auswahl($("a-s1"), { frage: "Welcher Körper kann durch so ein Schieben nicht entstehen?", antworten: [
  ["Die Dose", false, "Doch. Leg einen Kreis auf den Tisch und schieb ihn gerade nach oben. Das gibt eine Dose."], ["Das Zelt", false, "Doch. Halte ein Dreieck senkrecht vor dich und schieb es gerade nach hinten. Das gibt ein Zelt."],
  ["Die Eistüte", true, "Die Eistüte wird nach unten immer dünner. Dose und Zelt sind überall gleich dick. Wird ein Kreis geschoben, heißt der Körper <strong>Zylinder</strong>. Wird eine Figur mit Ecken geschoben, zum Beispiel ein Dreieck, heißt er <strong>Prisma</strong>."]], dann: () => bewegung($("s1"), 7900, dreiKoerper, 70) });

/* Das liegende Zelt: 6 m breit, Dreieckshöhe 4 m, 10 m lang */
const Z = { b: 6, hd: 4, l: 10, passt: saeule(rechteck(6, 4), 0, 10).e, feld: { x: 360, y: 200, b: 540, h: 310 } };
const S2T = { b: "6 m", hd: "4 m", l: "10 m" };
/* Startbild: undurchsichtiges Zelt, der Boden ist ein Stück nach unten gezogen. So liegt jeder Buchstabe auf seiner eigenen Fläche. */
{ const add = leer($("s2"), 430), T = 2.8, k = saeule(dreieck(6, 4), 0, 10), boden = [[0, -T, 0], [6, -T, 0], [6, -T, 10], [0, -T, 10]], P = raum([...k.e, ...boden], { y: 215, b: 560, h: 390 });
  add(vieleck(boden.map(P), { fill: KM, stroke: TEXT, "stroke-width": 4 }));
  for (const [x, z] of [[0, 0], [6, 10]]) add(linie(P([x, 0, z]), P([x, -T, z]), { stroke: GRAU, "stroke-width": 2.5, "stroke-dasharray": "5 7" }));
  koerper(add, P, k.e, k.f, { zu: true });
  for (const [p, n] of [[[3.65, -T, 2.6], "A"], [[3, 1.35, 0], "B"], [[4.5, 2, 5], "C"]]) { const q = P(p); add(el("circle", { cx: q[0], cy: q[1], r: 24, fill: "var(--papier)", stroke: TEXT, "stroke-width": 3 })); add(schrift([q[0], q[1] + 1], n)); } }
/* Was entsteht, wenn der Boden (A) nach oben oder die Plane (C) zur Seite geschoben wird? */
const umriss = (add, P) => { const k = saeule(dreieck(6, 4), 0, 10); koerper(add, P, k.e, k.f, { deck: .06, dick: 3 }); };
function bodenHoch(svg, t, z = Z, grund = [6, 4, 10], h = 430) { const add = leer(svg, h), P = zelt(add, { ...z, text: {}, farben: {}, deck: .06 }), [b, hd, l] = grund, u = Math.max(.002, weich(t, 300, 2000)), k = saeule([[0, 0], [b, 0], [b, hd * u], [0, hd * u]], 0, l); koerper(add, P, k.e, k.f, { farben: { 4: GELB, 2: GELB } }); return add; }
function planeSeit(t) { const add = leer($("s2"), 430), P = zelt(add, { ...Z, farben: {}, deck: .06 }), v = Math.max(.002, 5 * weich(t, 300, 2000)), k = saeule([[6, 0], [3, 4], [3 - v, 4], [6 - v, 0]], 0, 10); koerper(add, P, k.e, k.f, { farben: { 2: GELB, 4: GELB } }); }
/* Das Dreieck gleitet nach hinten, dann bekommen Grundfläche und Körperhöhe ihre Namen. */
function dreieckHinten(t) {
  const add = leer($("s2"), 430), P = zelt(add, { ...Z, schub: Math.max(.002, weich(t, 300, 2200)) }), q = P([3, 1.3, 0]);
  nameFliegt(add(schrift([q[0], q[1] + 4], "G", "t-fl")), t, 2700, [600, 40]);
  if (t > 3700) { const n = mass(add, P([6, 0, 0]), P([6, 0, 10]), "h", [14, 20], "t-h", HK); nameFliegt(n, t, 3900, [600, 40], [n.previousSibling.previousSibling.previousSibling]); }
}
/* Das Zelt richtet sich auf und steht auf dem Dreieck: Jetzt geht die Körperhöhe wirklich nach oben. */
function aufrichten(t) {
  const add = leer($("s2"), 430), w = 90 * weich(t, 400, 2200), k = saeule(dreieck(6, 4), 0, 10), e = kippe(k.e, w), u = w / 90, P = raum(e, { x: 360, y: mix(200, 212, u), b: 540, h: mix(262, 370, u) });
  koerper(add, P, e, k.f, { farben: { 0: GELB } }); const [a, b] = [e[1], e[4]].map(P), d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); mass(add, a, b, "h = 10 m", [-d[1] / l * 24, d[0] / l * 24], "t-h", HK);
}
{ const ziel = $("a-s2"), zwei = $("a-s2h");
  ziel.innerHTML = '<div class="aufgabe"><p>Schritt 1 von 2: Schiebst du diese Fläche gerade weiter, entsteht genau das Zelt. Welche ist es?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>';
  const aus = ziel.querySelector(".antwort"), sag = (k, t) => { aus.className = "antwort " + k; aus.innerHTML = `<p>${t}</p>`; inSicht(aus); };
  [["A: der Boden", "Schau ins Bild: Schiebst du den Boden nach oben, entsteht ein Quader. Er ragt oben neben dem Zelt hinaus.", t => bodenHoch($("s2"), t), 2400],
   ["B: das Dreieck vorne", null], ["C: die schräge Plane", "Schau ins Bild: Schiebst du die Plane zur Seite, entsteht ein schiefer Kasten. Das ist kein Zelt.", planeSeit, 2400]].forEach(([n, t, bild, ms]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = n; ziel.querySelector(".auswahl").append(b);
    b.onclick = () => { if (ziel.querySelector(".geloest")) return;
      if (t) { sag("hinweis", t); return bewegung($("s2"), ms, bild); }
      ziel.firstChild.classList.add("geloest"); ziel.hidden = true; $("s2-text").innerHTML = ('<strong>Richtig.</strong> Das Dreieck gleitet nach hinten, und das Zelt ist fertig. Die Fläche, die geschoben wird, heißt <strong class="a">Grundfläche G</strong>. Beim liegenden Zelt liegt sie vorne, nicht unten. So weit, wie du sie schiebst, ist die <strong class="h">Körperhöhe h</strong>.');
      zwei.hidden = false; zwei.querySelector("input").focus({ preventScroll: true }); inSicht(zwei); bewegung($("s2"), 5200, u => { dreieckHinten(u); if (u >= 5200) { const add = leer($("s2"), 430); zelt(add, { ...Z, text: { ...S2T, G: "G" } }); } }); }; }); }
frag($("a-s2h"), { frage: "Schritt 2 von 2: Wie groß ist die Körperhöhe h vom liegenden Zelt?", einheit: "m", wert: 10, tol: .01, dann: () => bewegung($("s2"), 2900, aufrichten),
  ok: "10 m weit wurde das Dreieck geschoben. Stell das Zelt auf sein Dreieck: Dann geht die Körperhöhe wirklich nach oben.",
  fehler: [{ wert: 4, text: '4 m geht vom Boden zur Spitze. Das ist die <strong class="hd">Dreieckshöhe</strong>. Sie gehört nur zum Dreieck. Gesucht ist, wie weit das Dreieck geschoben wurde.' }, { wert: 6, text: "6 m ist das Dreieck breit. Gesucht ist, wie weit es geschoben wurde." }], sonst: "Wie weit wurde das Dreieck geschoben? Such die Strecke von vorne nach hinten.",
  hilfen: ["Die Grundfläche ist das Dreieck vorne. Es wurde nach hinten geschoben.", "Von vorne bis hinten sind es 10 m. Also h = 10 m."] });
$("a-s2h").hidden = true;

/* ---------- 3 Volumen ---------- */
/* Dreieck im Rechteck, genau von vorne. Zwei Stücke drehen sich in die Ecken: zusammen zwei gleiche Dreiecke. */
function dreieckFlach(t = 0, F = "?", flug = null) {
  const add = leer($("v1"), 400), m = 66, X = x => 360 + (x - 3) * m, Y = y => 310 - y * m, p = ([x, y]) => [X(x), Y(y)];
  add(vieleck(rechteck(6, 4).map(p), { fill: "none", stroke: GRAU, "stroke-width": 3, "stroke-dasharray": "9 8" })); add(vieleck(dreieck(6, 4).map(p), { fill: GM, stroke: TEXT, "stroke-width": 5 }));
  add(linie(p([3, 0]), p([3, 4]), { stroke: HD, "stroke-width": 7 })); mass(add, p([0, 0]), p([6, 0]), "6 m", [0, 24], "", TEXT); add(schrift([X(3) + 14, Y(2.35)], "4 m", "t-hd", "start")); add(schrift([X(1.95), Y(.8)], F, "t-fl")); const G = add(schrift([X(3.9), Y(.8)], "G", "t-fl")); if (flug !== null) nameFliegt(G, flug, 300, [640, 40]);
  if (t) [[[0, 0], [3, 0], [3, 4], 1.5, 300], [[6, 0], [3, 0], [3, 4], 4.5, 1700]].forEach(([a, b, c, mx, ab], i) => { const u = weich(t, ab, 1200); if (!u) return; const w = (i ? -180 : 180) * u, g = add(el("g", { transform: `rotate(${w} ${X(mx)} ${Y(2)})` })); g.append(vieleck([a, b, c].map(p), { fill: MM, "fill-opacity": .85, stroke: LILA, "stroke-width": 5 })); });
}
dreieckFlach(); beimZeigen["volumen-1"] = einmal(() => vorfuehren("v1", 1600, t => dreieckFlach(0, "?", t)));
frag($("a-v1"), { frage: "Wie viele Quadratmeter ist das Dreieck groß?", einheit: "m²", wert: 12, tol: .01, dann: () => danach("v1", 3300, t => dreieckFlach(t || 1, "12 m²")),
  ok: "Das Rechteck hat 6 · 4 = 24 m². Schau ins Bild: Mit einem zweiten gleichen Dreieck ist es voll. Das Dreieck ist also halb so groß: 24 : 2 = 12.",
  fehler: [{ wert: 24, text: "24 m² hat das ganze Rechteck. Welcher Teil davon ist das Dreieck?" }, { wert: 10, text: "Du hast 6 + 4 gerechnet. Für eine Fläche nimmst du mal." }, { wert: 5, text: "Du hast zusammengezählt und halbiert. Für eine Fläche nimmst du mal." }], sonst: "Rechne zuerst das gestrichelte Rechteck aus. Vergleich dann mit dem Dreieck.",
  hilfen: ["Das gestrichelte Rechteck ist 6 m breit und 4 m hoch. Es hat 6 · 4 = 24 m².", "Das Dreieck ist genau halb so groß wie das Rechteck.", "24 : 2 = 12."] });
/* Zehn Scheiben ohne Lücke. Eine ist nach oben herausgezogen, damit man sieht, was „1 m dick“ heißt. */
function scheiben(t = null) {
  const add = leer($("v2"), 470), HOCH = 6, W = 5, D = dreieck(6, 4), P = raum([...saeule(D, 0, 10).e, ...saeule(D.map(([x, y]) => [x, y + HOCH]), W, W + 1).e], { x: 350, y: 238, b: 540, h: 350 }), da = i => t === null ? 1 : weich(t, 300 + i * 420, 380); let fertig = 0;
  const hebt = t === null ? 1 : 1 - weich(t, 300 + W * 420, 380);
  for (let i = 9; i >= 0; i--) { const u = da(i); if (u === 1) fertig++; if (!u && i !== W) continue; const v = i === W ? 0 : (1 - u) * 5, k = saeule(i === W ? D.map(([x, y]) => [x, y + HOCH * hebt]) : D, i + v, i + v + 1); koerper(add, P, k.e, k.f, { farben: { 0: GM }, zu: true, dick: 2.5 }); }
  if (hebt === 1) mass(add, P([3, HOCH + 4, W]), P([3, HOCH + 4, W + 1]), "1 m", [-6, -15], "", TEXT);
  const q = P([3, 1.3, 0]); add(schrift([q[0] - 12, q[1] + 2], "12 m²", "t-fl")); mass(add, P([6, 0, 0]), P([6, 0, 10]), "10 m", [14, 20], "t-h", HK);
  if (t !== null) add(schrift([165, 448], `${fertig} · 12 m³ = ${fertig * 12} m³`));
}
scheiben();
frag($("a-v2"), { frage: "Wie viele Kubikmeter Luft passen in das ganze Zelt?", einheit: "m³", wert: 120, tol: .1, dann: () => bewegung($("v2"), 4700, scheiben, 88), ok: "Das Zelt ist 10 m lang, das sind 10 Scheiben: 12 · 10 = 120. Also Grundfläche mal Körperhöhe.",
  fehler: [{ wert: 22, text: "Du hast 12 + 10 gerechnet. Jede Scheibe bringt aber wieder 12 m³." }, { wert: 48, text: "Du hast mit der Dreieckshöhe 4 m gerechnet. Die steckt schon in den 12 m². Wie viele Scheiben sind es?" }, { wert: 240, text: "Das wäre ein Quader. Das Dreieck hat nur 12 m²." }, { wert: 12, text: "Das ist eine Scheibe." }], sonst: "Wie viele Scheiben hat das Zelt? In jede passen 12 m³.",
  hilfen: ["Jede Scheibe ist 1 m dick, das Zelt ist 10 m lang. Das sind 10 Scheiben.", "10-mal 12 m³: 12 · 10 = 120."] });
zelt(leer($("v3"), 370), { b: 6, hd: 5, l: 20, kasten: true, text: { b: "6 cm", hd: "5 cm", l: "h = 20 cm", V: "V = ?" }, feld: { x: 385, y: 160, b: 490, h: 250 } });
$("heft-v").innerHTML = heft([["Such die Fläche, die geschoben wurde. Hier ist es das Dreieck vorne. Es ist halb so groß wie das gestrichelte Rechteck, also geteilt durch 2.", "G = 6 cm · 5 cm : 2"], ["Rechne aus. cm mal cm gibt cm².", "G = 15 cm²"], ["Volumen ist Grundfläche mal Körperhöhe.", "V = G · h"], ["Setz ein. Die Körperhöhe ist 20 cm: So weit wurde das Dreieck geschoben.", "V = 15 cm² · 20 cm"], ["Rechne aus. cm² mal cm gibt cm³.", "V = 300 cm³"]]);
const dach = (text = {}, schub = 1) => { const add = leer($("v4"), 450); zelt(add, { b: 10, hd: 3, l: 12, wand: 3, schub, text: { b: "10 m", hd: "3 m", l: "12 m", ...text }, feld: { x: 390, y: 200, b: 500, h: 320 } }); };
dach();
schritte($("a-v4"), [{ frage: "Wie groß ist die Grundfläche G vom Prisma?", einheit: "m²", wert: 15, nach: () => dach({ G: "15 m²" }), sonst: "Welche Fläche wurde geschoben? Such das Dreieck.",
    fehler: [{ wert: 120, text: "120 m² ist der Fußboden. Schiebst du den nach oben, entsteht ein Quader, kein Dach. Welche Fläche wurde beim Dach geschoben?" }, { wert: 30, text: "30 m² hat das Rechteck um das Dreieck. Das Dreieck ist halb so groß." }, { wert: 36, text: "Hier hast du mit der Länge vom Haus gerechnet. Das Dreieck vorne ist 10 m breit und 3 m hoch." }],
    hilfen: ["Das Dreieck vorne wurde nach hinten geschoben. Es ist die Grundfläche.", "Das Rechteck um das Dreieck: 10 · 3 = 30. Das Dreieck ist halb so groß.", "30 : 2 = 15."] },
  { frage: "Die Grundfläche ist 15 m² groß. Wie viele Kubikmeter hat der Dachboden?", einheit: "m³", wert: 180, dann: () => bewegung($("v4"), 2800, t => dach(t < 2500 ? { G: "15 m²" } : { G: "15 m²", V: "180 m³" }, Math.max(.01, weich(t, 300, 2000)))),
    ok: "V = G · h = 15 m² · 12 m = 180 m³. Die Körperhöhe liegt hier waagrecht: Es ist die Länge vom Haus.", sonst: "Volumen ist Grundfläche mal Körperhöhe. Wie weit wurde das Dreieck geschoben?",
    fehler: [{ wert: 45, text: "Du hast noch einmal mit der Dreieckshöhe 3 m gerechnet. Die steckt schon in den 15 m². Gesucht ist die Körperhöhe." }, { wert: 360, text: "Das wäre ein Quader. Das Dreieck ist nur halb so groß." }, { wert: 150, text: "Du hast mal 10 gerechnet. 10 m ist das Dreieck breit. Wie weit wurde es geschoben?" }, { wert: 27, text: "Du hast 15 + 12 gerechnet. Volumen ist Grundfläche mal Körperhöhe." }],
    hilfen: ["V = G · h. G ist 15 m².", "Das Dreieck wurde 12 m weit nach hinten geschoben. Also h = 12 m.", "15 · 12 = 180."] }]);

/* ---------- 4 Zylinder ---------- */
const DZ = { r: 3, h: 10 }, TZ = { r: "3 cm", h: "10 cm" }; rund3($("z1"), { ...DZ, text: { ...TZ, V: "V = ?" } }); rund3($("z2"), { ...DZ, text: { ...TZ, V: "V = ?" } });
auswahl($("a-z1"), { frage: "Welche Rechnung passt zum Volumen der Dose?", antworten: [["3,14 · 6 · 10", false, "3,14 · 6 ist der Umfang, also nur der Rand vom Kreis. Geschoben wird aber die ganze Kreisfläche."], ["3,14 · 3² · 10", true, "Geschoben wird der Kreis. Seine Fläche ist π · r², also 3,14 · 3². Das ist G. Dann kommt mal 10, die Körperhöhe."], ["3,14 · 6² · 10", false, "6 cm ist der Durchmesser. Die Kreisfläche ist aber π · r². Da gehört der Radius hin."]].map(a => a.map(x => typeof x === "string" ? fest(x) : x)),
  dann: () => bewegung($("z1"), 2600, t => rund3($("z1"), { ...DZ, schub: Math.max(.004, weich(t, 300, 2000)), text: t < 2400 ? {} : { ...TZ } })) });
$("heft-z").innerHTML = heft([["Volumen ist Grundfläche mal Körperhöhe. Die Grundfläche ist ein Kreis, also π · r².", "V = π · r² · h"], ["Setz ein: Radius 3 cm, Körperhöhe 10 cm. π ist ungefähr 3,14. Darum steht jetzt ≈, das heißt „ungefähr“.", "V ≈ 3,14 · 3² · 10"], ["Zuerst das Quadrat: 3 · 3 = 9. Mal 3,14 gibt das 28,26. So viele cm² hat die Grundfläche.", "V ≈ 28,26 · 10"], ["Mal die Körperhöhe. cm² mal cm gibt cm³.", "V ≈ 282,6 cm³"]]);
const glas = (V, voll = 0) => rund3($("z3"), { r: 4, h: 12, glas: true, voll, text: { r: "4 cm", h: "12 cm", V } }); glas("?");
frag($("a-z3"), { frage: "Wie viele Kubikzentimeter Wasser passen hinein?" + NUR_EINS, einheit: "cm³", ...mitPi(p => p * 192), dann: () => bewegung($("z3"), 2700, t => glas(t < 2500 ? "" : "602,9 cm³", weich(t, 300, 2100))),
  ok: "V ≈ 3,14 · 4² · 12 = 3,14 · 16 · 12 ≈ 602,9." + taste(p => p * 192, "cm³"),
  fehler: [irr(p => p * 96, "Du hast 4 · 2 statt 4 · 4 gerechnet. r² heißt: r mal sich selbst."), irr(p => p * 768, "Du hast mit dem Durchmesser gerechnet. In π · r² gehört der Radius, also 4 cm."), irr(p => p * 48, "Du hast nur einmal mit 4 malgenommen. r² heißt 4 · 4."), irr(p => p * 16, "Das ist die Grundfläche. Da fehlt noch die Körperhöhe."), { wert: 192, text: "Da fehlt noch π." }, mal3(576)],
  sonst: fast(602.9, "Grundfläche mal Körperhöhe: V = π · r² · h."), hilfen: ["Die Grundfläche ist ein Kreis: V = π · r² · h.", "r² = 4 · 4 = 16. Also G ≈ 3,14 · 16 = 50,24 cm².", "50,24 · 12 = 602,88. Gerundet sind das 602,9."] });
/* Drei Gläser im gleichen Maßstab. Das kleine wird 4-mal in das breite geleert. */
function glaeser(t = null) {
  const add = leer($("d1"), 415), m = 7, y = 295, R = 5 * m, h = 10 * m * CN, G = 990, [K, H, B] = [186, 424, 692], n = t === null ? 0 : Math.max(0, Math.min(4, Math.floor((t - 300) / G))), v = t === null || t < 300 || n >= 4 ? 0 : ((t - 300) / G) % 1, giess = weich(v, .35, .4), hin = weich(v, 0, .3) - weich(v, .78, .2);
  $("d1").setAttribute("viewBox", "0 0 800 415"); // breiter als sonst: drei Gläser mit Maßen nebeneinander
  zyl(add, { x: H, y, R, h: 2 * h, glas: true, voll: 1, linkshoehe: true, text: { r: "5 cm", h: "20 cm" } }); add(linie([H - R + 6, y - h], [H + R - 6, y - h], { stroke: "var(--papier)", "stroke-width": 4, "stroke-dasharray": "7 6" }));
  zyl(add, { x: B, y, R: 2 * R, h, glas: true, voll: t === null ? 0 : Math.min(1, (n + giess) / 4), linkshoehe: true, text: { r: "10 cm", h: "10 cm" } });
  [[K, "klein"], [H, "hoch"], [B, "breit"]].forEach(([x, s]) => add(schrift([x, 348], s))); add(schrift([H, 388], "2-mal")); add(schrift([B, 388], t === null ? "wie oft?" : `${n}-mal`));
  if (!v) return zyl(add, { x: K, y, R, h, glas: true, voll: t !== null && n >= 4 ? 0 : 1, linkshoehe: true, text: { r: "5 cm", h: "10 cm" } });
  const x = mix(K, 560, hin), yy = y - 175 * hin; if (giess > 0 && giess < 1) add(linie([x + 70, yy - 40], [x + 80, y - h * (n + giess) / 4], { stroke: WASSER, "stroke-width": 10, opacity: .8 }));
  const g = add(el("g", { transform: `rotate(${75 * hin} ${x} ${yy - h / 2})` })); zyl(e => (g.append(e), e), { x, y: yy, R, h, glas: true, voll: v > .77 ? 0 : 1 - giess });
}
glaeser();
frag($("a-d1"), { frage: "Wie oft musst du das volle kleine Glas hineingießen, bis das breite Glas voll ist?", einheit: "-mal", wert: 4, tol: .01, dann: () => bewegung($("d1"), 4500, glaeser),
  ok: "Bei r² zählt der Radius zweimal: 2 · 2 = 4. Klein: 3,14 · 5² · 10 = 785 cm³. Breit: 3,14 · 10² · 10 = 3140 cm³. Doppelter Radius heißt vierfaches Volumen. Doppelte Höhe heißt nur doppeltes.",
  fehler: [{ wert: 2, text: "2-mal reicht für das hohe Glas. Das breite wird aber in zwei Richtungen größer: quer und nach hinten. Rechne beide Volumen aus." }, { wert: 8, text: "8-mal wäre es, wenn auch die Höhe doppelt wäre. Das breite Glas ist aber so hoch wie das kleine." }], sonst: "Rechne von beiden Gläsern das Volumen aus. Wie oft passt das kleine in das große?",
  hilfen: ["Das kleine Glas: 3,14 · 5² · 10 = 3,14 · 25 · 10 = 785 cm³.", "Das breite Glas: 3,14 · 10² · 10 = 3,14 · 100 · 10 = 3140 cm³.", "3140 : 785 = 4."] });

/* ---------- 5 Liter ---------- */
function liter(t = 0) {
  const add = leer($("l1"), 450), k = saeule(rechteck(10, 10), 0, 10), P = raum(k.e, { x: 380, y: 200, b: 440, h: 340 }); koerper(add, P, k.e, k.f, { deck: .05, dick: 3 });
  const wasser = weich(t, 5600, 900), reihe = t < 300 ? 1 : Math.min(10, 1 + Math.floor((t - 300) / 110)), tief = t < 1700 ? 1 : Math.min(10, 1 + Math.floor((t - 1700) / 110)), hoch = t < 3200 ? 1 : Math.min(10, 1 + Math.floor((t - 3200) / 170));
  block(add, P, [0, 0, 0], [reihe, hoch, tief], RAD, 1.2); if (wasser) koerper(add, P, k.e, k.f, { sonst: WASSER, deck: .85 * wasser, dick: 3 });
  mass(add, P([0, 0, 0]), P([10, 0, 0]), "10 cm", [-9, 20], "", TEXT); mass(add, P([10, 0, 0]), P([10, 0, 10]), "10 cm", [14, 20], "", TEXT); mass(add, P([0, 0, 0]), P([0, 10, 0]), "10 cm", [-20, 0], "", TEXT);
  if (t >= 6500) add(schrift(P([10, 5, 0]).map((v, i) => i ? v + 20 : v), "1 Liter")); else if (t) add(schrift([600, 40], `${reihe * tief * hoch}`));
}
liter();
frag($("a-l1"), { frage: "Wie viele kleine Würfel mit 1 cm³ passen in den großen Würfel?", einheit: "Würfel", wert: 1000, tol: .1, dann: () => bewegung($("l1"), 6600, t => liter(Math.max(1, t))),
  ok: 'Unten liegen 10 · 10 = 100 Würfel, und das 10-mal übereinander. Also: <span class="nowrap">1000 cm³ = 1 Liter</span>. Weil 10 cm genau 1 dm sind (ein Dezimeter), sagt man auch: <span class="nowrap">1 dm³ = 1 Liter</span>.',
  fehler: [{ wert: 30, text: "Du hast 10 + 10 + 10 gerechnet. Zähl zuerst, wie viele Würfel in einer Schicht liegen." }, { wert: 100, text: "Das ist erst die unterste Schicht. Darauf passen noch mehr." }, { wert: 10, text: "Das ist erst eine Reihe." }, { wert: 600, text: "Das ist die Außenseite vom Würfel in cm². Gefragt ist, wie viel hineinpasst." }], sonst: "Zuerst eine Schicht, dann alle Schichten übereinander.",
  hilfen: ["In einer Schicht liegen 10 Reihen mit je 10 Würfeln: 10 · 10 = 100.", "Es sind 10 Schichten übereinander: 100 · 10 = 1000."] });
rund3($("r1"), { r: 10, h: 8, hoehe: 330, text: { r: "10 cm", h: "h = ?", V: "2512 cm³" } });
$("heft-r").innerHTML = heft([["Die Regel bleibt gleich.", "V = G · h"], ["Rechne zuerst die Grundfläche aus. Sie ist ein Kreis.", "G ≈ 3,14 · 10² = 314 cm²"], ["Setz ein, was du kennst.", "2512 ≈ 314 · h"], ["Vor dem h steht „314 ·“. Das Gegenteil von mal ist geteilt. Teile beide Seiten der Gleichung durch 314.", "2512 : 314 ≈ h"], ["Rechne aus. cm³ geteilt durch cm² gibt cm.", "h ≈ 8 cm"]]);
const kanne = (h, voll = 0) => rund3($("r2"), { r: 5, h: 1000 / 78.5, glas: true, voll, text: { r: "5 cm", h, V: "1000 cm³" } }); kanne("?");
const R2V = [irr(p => 1000 * p * 25, "Du hast malgenommen. 1000 cm³ ist aber schon das ganze Volumen. Du musst zurückrechnen."), irr(p => 1000 / (p * 10), "Du hast mit dem Umfang gerechnet. Du brauchst die Kreisfläche: π · r²."), irr(p => 1000 / p, "Du hast nur durch π geteilt. Die Grundfläche ist π · r².")];
schritte($("a-r2"), [{ frage: "Wie groß ist die Grundfläche G?" + NUR_EINS, einheit: "cm²", ...mitPi(p => p * 25), nach: () => {}, sonst: fast(78.5, "Die Grundfläche ist ein Kreis: π · r²."),
    fehler: [irr(p => p * 10, "Das ist der Umfang. Die Kreisfläche ist π · r²."), irr(p => p * 100, "Du hast mit dem Durchmesser gerechnet. r ist 5 cm."), { wert: 25, text: "25 ist r². Da fehlt noch π." }, mal3(75), ...R2V], hilfen: ["Die Grundfläche ist ein Kreis: G = π · r².", "r² = 5 · 5 = 25.", "3,14 · 25 = 78,5."] },
  { frage: "Die Grundfläche ist ungefähr 78,5 cm² groß. Wie hoch muss die Kanne innen sein?" + NUR_EINS, einheit: "cm", ...mitPi(p => 1000 / (p * 25)), dann: () => bewegung($("r2"), 2600, t => kanne(t < 2400 ? "?" : "12,7 cm", weich(t, 300, 2000))), ok: "V = G · h, also h = V : G. 1000 : 78,5 ≈ 12,7." + " Das stimmt mit 3,14 und mit der π-Taste.",
    fehler: [...R2V, { wert: 40, text: "Du hast durch 25 geteilt. Da fehlt noch π: Die Grundfläche ist 78,5 cm²." }, { wert: 200, text: "Du hast durch den Radius geteilt. Teile durch die Grundfläche." }], sonst: fast(12.7, "V = G · h. Du kennst V und G. Wie kommst du zurück zu h?"),
    hilfen: ["V = G · h. Eingesetzt: 1000 ≈ 78,5 · h.", "Das Gegenteil von mal ist geteilt: 1000 geteilt durch 78,5.", "1000 : 78,5 ≈ 12,74. Gerundet sind das 12,7."] }]);

/* ---------- 6 Oberfläche ---------- */
const M1 = { x: 340, y: 208, R: 74, h: 148 * CN, klein: 262 };
{ const add = leer($("m1"), 262); doseMit(add, M1, {}); add(linie([M1.x, M1.y - M1.h], [M1.x + M1.R, M1.y - M1.h], { stroke: RAD, "stroke-width": 7 })); add(el("circle", { cx: M1.x, cy: M1.y - M1.h, r: 7, fill: TEXT })); add(schrift([M1.x + M1.R / 2, M1.y - M1.h - M1.R * SN - 22], "5 cm", "t-klein")); mass(add, [M1.x + M1.R, M1.y], [M1.x + M1.R, M1.y - M1.h], "10 cm", [24, 0], "t-h", HK); }
const flach = (t, unten, F = null) => { const { add, u, dy } = abrollen($("m1"), t, M1, { hoch: 526, unten, hoehe: "10 cm", r: "5 cm", wachsen: false }); if (F && u === 1) { const q = [M1.x, M1.y + dy + M1.R * SN - M1.h / 2]; add(el("rect", { x: q[0] - 80, y: q[1] - 28, width: 160, height: 56, rx: 12, fill: "#fff", stroke: "#24221f", "stroke-width": 2 })); add(schrift(q, F)); } };
const M1V = [irr(p => p * 250, "Das ist das Volumen der Dose. Gefragt ist das Papier außen herum.")];
schritte($("a-m1"), [{ frage: "Wie breit ist das flache Etikett?" + NUR_EINS, einheit: "cm", ...mitPi(p => p * 10), nach: () => { $("m1-text").innerHTML = '<strong>Richtig.</strong> Der Durchmesser ist 2 · 5 = 10 cm. Einmal um die Dose ist der Umfang: <span class="nowrap">U ≈ 3,14 · 10 = 31,4 cm</span>. So breit ist das flache Etikett.'; bewegung($("m1"), 3900, t => flach(t, "31,4 cm")); }, sonst: fast(31.4, "Das Etikett geht einmal um die Dose. Wie lang ist der Rand vom Kreis?"),
    fehler: [{ wert: 10, text: "10 cm ist die Dose breit, quer durch die Mitte. Das Etikett geht aber außen herum." }, irr(p => p * 5, "Du hast mit dem Radius gerechnet. Der Umfang ist π mal Durchmesser."), irr(p => p * 25, "Das ist die Kreisfläche. Gesucht ist der Rand vom Kreis."), { wert: 20, text: "Hin und zurück durch die Dose sind 20 cm. Außen herum ist es weiter." }, mal3(30), ...M1V],
    hilfen: ["Das Etikett geht einmal außen herum. Seine Breite ist der Umfang: U = π · d.", "Der Radius ist 5 cm, der Durchmesser also 10 cm.", "3,14 · 10 = 31,4."] },
  { frage: "Wie groß ist die Fläche vom Etikett?" + " Runde auf ganze Quadratzentimeter.", einheit: "cm²", ...mitPi(p => p * 100), dann: () => bewegung($("m1"), 3900, t => flach(t, "31,4 cm", "314 cm²")), ok: "Rechteck: Breite mal Höhe. 31,4 cm · 10 cm = 314 cm²." + ' Dieses Rechteck um die Dose heißt <strong class="u">Mantel M</strong>. Es gilt: <span class="nowrap">M = U · h</span>.',
    fehler: [...M1V, irr(p => p * 50, "Du hast die Hälfte. Das Rechteck wird nicht halbiert: Breite mal Höhe."), { wert: 100, text: "Du hast 10 · 10 gerechnet. Das Etikett ist aber 31,4 cm breit." }, irr(p => p * 10 + 10, "Du hast zusammengezählt. Für eine Fläche nimmst du mal."), mal3(300)], sonst: fast(314, "Das Etikett ist ein Rechteck. Es ist 31,4 cm breit und 10 cm hoch."), hilfen: ["Das Etikett ist jetzt ein Rechteck: 31,4 cm breit und 10 cm hoch.", "Breite mal Höhe: 31,4 · 10 = 314."] }]);
/* Zylinder klappt auf: Der Mantel rollt sich ab, Deckel und Boden klappen an ihrer vordersten Stelle nach außen. u = 0 zu, u = 1 flach. */
function netz(svg, { r, h, u = 1, text = {}, hoehe = 430 }) {
  const m = Math.min(560 / (2 * Math.PI * r), (hoehe - 40) / (h + 4 * r)), add = leer(svg, hoehe), R = r * m, H = h * m * mix(CN, 1, u), x = 330, mitte = hoehe / 2, v = mitte + H / 2, S = mix(SN, 1, u), T = mix(SN, -1, u);
  const e = huelle(add, { x, y: v - R * SN, R, h: H, wickel: 1 - u, farbe: MM }); e.hinten();
  add(ellipse(x, v - R * T, R, { fill: GM, stroke: TEXT, "stroke-width": 4 }, T)); e.vorne();
  const kante = { stroke: TEXT, "stroke-width": 4 }, L = Math.PI * R;
  if (u === 1) add(el("rect", { x: x - L, y: v - H, width: 2 * L, height: H, fill: "none", ...kante })); else if (!u) add(el("path", { d: HALB(x, v - R * SN, R, true) + `V${v - R * SN - H}M${x - R} ${v - R * SN}V${v - R * SN - H}`, fill: "none", ...kante }));
  add(ellipse(x, v - H - R * S, R, { fill: GM, ...kante }, S)); if (text.r) { add(linie([x, v - H - R * S], [x + R, v - H - R * S], { stroke: RAD, "stroke-width": 7 })); add(schrift(R > 70 && u === 1 ? [x + R / 2, v - H - R * S + 26] : [x + R + 14, v - H - R * S - (u === 1 ? 0 : R * S + 14)], text.r, "t-klein", R > 70 && u === 1 ? "middle" : "start")); }
  if (u === 1) { if (text.U) { add(linie([x - L, v - H], [x + L, v - H], { stroke: LILA, "stroke-width": 8 })); add(ellipse(x, v - H - R, R, { fill: "none", stroke: LILA, "stroke-width": 8 }, 1)); add(schrift([x - L - 40, v - H - 28], text.U, "t-z", "start")); } // Rand vom Kreis und Breite vom Mantel sind gleich lang if (text.h) mass(add, [x + L, v], [x + L, v - H], text.h, [22, 0], "t-h", HK);
    if (text.G) { const dy = text.r && R > 70 ? -24 : text.r ? 22 : 0; add(schrift([x - (dy > 0 ? 0 : 0), v - H - R + dy], text.G, "t-fl")); add(schrift([x, v + R], text.G, "t-fl")); } if (text.M) add(schrift([x, v - H / 2], text.M, "t-z")); }
  else if (text.h && !u) mass(add, [x + R, v - R * SN], [x + R, v - R * SN - H], text.h, [24, 0], "t-h", HK);
}
netz($("o1"), { r: 3, h: 10, text: { r: "r = 3 cm", h: "h = 10 cm", G: "G", M: "M", U: "Umfang" }, hoehe: 440 });
$("heft-o").innerHTML = heft([["Boden und Deckel sind zwei gleiche Kreise. Dazu kommt der Mantel.", "O = 2 · G + M"], ["Zuerst ein Kreis. Der Radius ist 3 cm.", "G ≈ 3,14 · 3² = 28,26 cm²"], ["Der Mantel ist so breit wie der Umfang. U = 2 · π · r ist dasselbe wie π · d, denn 2 · r ist der Durchmesser.", "U ≈ 2 · 3,14 · 3 = 18,84 cm"], ["Der Mantel ist ein Rechteck: Umfang mal Körperhöhe.", "M ≈ 18,84 · 10 = 188,4 cm²"], ["Setz beides ein. Zwei Kreise und ein Mantel.", "O ≈ 2 · 28,26 + 188,4"], ["Zusammenzählen und runden. Alles sind Flächen, darum cm² und nicht cm³.", "O ≈ 244,9 cm²"]]);
const keks = (u, text = {}) => netz($("o2"), { r: 10, h: 8, u, hoehe: 450, text: { r: "10 cm", h: "8 cm", ...text } });
rund3($("o2"), { r: 10, h: 8, hoehe: 330, text: { r: "10 cm", h: "8 cm" } });
const stand = (t, bild) => { $("o2-text").innerHTML = `Eine runde Keksdose hat Boden, Deckel und Mantel aus Blech. Der Radius ist 10 cm, die Körperhöhe 8 cm. <strong>${fest(t)}</strong>`; };
const O2V = [irr(p => p * 260, "Du hast nur einen Kreis genommen. Die Dose hat Boden und Deckel."), irr(p => p * 800, "Das ist das Volumen. Gefragt ist das Blech außen.")];
schritte($("a-o2"), [{ frage: "Wie groß ist ein Kreis, also der Deckel?" + " Runde auf ganze Quadratzentimeter.", einheit: "cm²", ...mitPi(p => p * 100), nach: () => stand("Ein Kreis: G ≈ 314 cm²."), sonst: fast(314, "Kreisfläche: π · r²."), hilfen: ["Kreisfläche: G = π · r². r² = 10 · 10 = 100.", "3,14 · 100 = 314."],
    fehler: [irr(p => p * 20, "Das ist der Umfang. Gesucht ist die Kreisfläche: π · r²."), irr(p => p * 400, "Du hast mit dem Durchmesser gerechnet. Der Radius ist 10 cm."), irr(p => p * 200, "Das sind schon beide Kreise. Gefragt ist erst einer."), mal3(300), ...O2V] },
  { frage: "Wie groß ist der Mantel?" + NUR_EINS, einheit: "cm²", ...mitPi(p => p * 160), nach: () => stand("Ein Kreis: G ≈ 314 cm². Der Mantel: M ≈ 502,4 cm²."), sonst: fast(502.4, "Der Mantel ist ein Rechteck: Umfang mal Körperhöhe."), hilfen: ["Der Mantel ist ein Rechteck. Seine Breite ist der Umfang: 3,14 · 20 = 62,8 cm.", "Mal die Körperhöhe 8 cm: 62,8 · 8 = 502,4."],
    fehler: [irr(p => p * 80, "Du hast mit dem Radius gerechnet. Der Umfang ist π mal Durchmesser, der ist 20 cm."), { wert: 160, text: "Du hast 20 · 8 gerechnet. Der Mantel geht aber außen herum. Da fehlt noch π." }, mal3(480), ...O2V, irr(p => p * 20, "Das ist der Umfang. Da fehlt noch mal die Körperhöhe.")] },
  { frage: "Ein Kreis hat ungefähr 314 cm², der Mantel 502,4 cm². Wie viel Blech braucht die ganze Dose?" + NUR_EINS, einheit: "cm²", ...mitPi(p => p * 360), sonst: fast(1130.4, "Boden, Deckel und Mantel: Zähl alle Teile zusammen."), hilfen: ["O = 2 · G + M. Zwei Kreise und ein Mantel.", "2 · 314 = 628.", "628 + 502,4 = 1130,4."],
    dann: () => bewegung($("o2"), 3600, t => { const u = weich(t, 500, 2400); keks(u, u === 1 ? { r: null, G: "314 cm²", M: "502,4 cm²", h: "8 cm" } : { h: u ? null : "8 cm", r: u ? null : "10 cm" }); }), ok: "O ≈ 2 · 314 + 502,4 = 1130,4." + taste(p => p * 360, "cm²") + " Schau ins Bild: Aufgeklappt sind es zwei Kreise und ein Rechteck.",
    fehler: [...O2V, { wert: 1318.8, tol: 3, text: "Du hast den Mantel zweimal genommen. Zweimal gibt es nur den Kreis." }] }]);

/* Tortenschachtel: Dreieck mit 10, 13 und 13 cm, 12 cm hoch, Körperhöhe 8 cm. x nach rechts, y nach oben, z zum Betrachter.
   auf: 0 = flaches Netz, 1 = zugeklappt. Die Dreiecke klappen an der 10-cm-Kante nach vorn, die äußeren Rechtecke auch, bis sie sich vorne treffen. */
const TORTE = { b: 10, hd: 12, s: 13, h: 8 };
function torte(add, auf, x, y, m) {
  const { b, hd, s, h } = TORTE, w = auf * Math.PI / 2, v = auf * (Math.PI - Math.acos(b / 2 / s)), c = Math.cos(w), d = Math.sin(w), C = s * Math.cos(v), D = s * Math.sin(v), az = -.5 * auf, he = .5 * auf;
  const sicht = ([X, Y, Z]) => { X -= b / 2; Y -= h / 2; Z -= hd / 2 * auf; const r = X * Math.cos(az) + Z * Math.sin(az), q = Z * Math.cos(az) - X * Math.sin(az); return [x + r * m, y - (Y * Math.cos(he) - q * Math.sin(he)) * m, q * Math.cos(he) + Y * Math.sin(he)]; };
  const F = [[[[0, h, 0], [b, h, 0], [b / 2, h + hd * c, hd * d]], GM], [[[0, 0, 0], [b, 0, 0], [b / 2, -hd * c, hd * d]], GM], [[[0, 0, 0], [b, 0, 0], [b, h, 0], [0, h, 0]], MM], [[[b, 0, 0], [b + C, 0, D], [b + C, h, D], [b, h, 0]], MM], [[[0, 0, 0], [-C, 0, D], [-C, h, D], [0, h, 0]], MM]].map(([ps, f]) => ({ ps: ps.map(sicht), f })), tief = q => q.ps.reduce((a, p) => a + p[2], 0) / q.ps.length;
  for (const q of F.sort((a, e) => tief(a) - tief(e))) add(vieleck(q.ps, { fill: q.f, stroke: TEXT, "stroke-width": 4 }));
}
/* st: so viele Schritte sind gelöst */
function tortenNetz(st, auf = 0) {
  const add = leer($("o3"), 530), m = 15, x = 398, y = 268, b = 5 * m, h = 4 * m, k = 13 * m, z = (p, t, kl = "", anker) => add(schrift(p, t, kl, anker));
  if (auf) return torte(add, auf, 360, 268, m * (1 + .5 * auf));
  torte(add, 1, 140, 104, 11); torte(add, 0, x, y, m);
  add(linie([x, y - h], [x, y - h - 12 * m], { stroke: HD, "stroke-width": 6 })); add(zug([[x + 22, y - h], [x + 22, y - h - 22], [x, y - h - 22]], { stroke: TEXT, "stroke-width": 3 })); add(linie([x + 7, y - h - 74], [x + 78, y - h - 112], { stroke: HD, "stroke-width": 2.5 })); z([x + 86, y - h - 118], "12 cm", "t-hd", "start");
  mass(add, [x - b - k, y + h], [x - b - k, y - h], "8 cm", [-16, 0], "t-h", HK);
  for (const [dx, t] of [[-b - k / 2, "13 cm"], [0, "10 cm"], [b + k / 2, "13 cm"]]) z([x + dx, y + h - 24], t);
  z([x + 112, y - h - 62], "Deckel:", "", "start"); z([x + 112, y - h - 26], st ? "60 cm²" : "? cm²", st ? "t-fl" : "t-z", "start"); z([x + 66, y + h + 74], st ? "Boden: 60 cm²" : "Boden", st ? "t-fl" : "", "start");
  if (st === 1) { add(el("rect", { x: x - b - k, y: y - h, width: 2 * (b + k), height: 2 * h, fill: "none", stroke: LILA, "stroke-width": 9, "stroke-linejoin": "round" })); z([30, y + h + 74], "alle drei: ? cm²", "t-z", "start"); } if (st > 1) [-b - k / 2, 0, b + k / 2].forEach((dx, i) => z([x + dx, y - 18], i === 1 ? "80 cm²" : "104 cm²", "t-z"));
  if (st > 1) z([30, y + h + 74], "O = " + (st > 2 ? "408 cm²" : "? cm²"), st > 2 ? "" : "t-z", "start");
}
const TN = ["Gesucht ist die Fläche von einem Dreieck.", "Ein Dreieck hat 60 Quadratzentimeter. Gesucht ist die Fläche der drei Rechtecke zusammen.", "Die Rechtecke haben 104, 80 und 104 Quadratzentimeter. Gesucht ist die ganze Oberfläche.", "Die ganze Oberfläche ist 408 Quadratzentimeter."], tortenStand = i => { tortenNetz(i); $("o3").setAttribute("aria-label", `Eine Schachtel für ein Stück Torte und ihr Netz. In der Mitte liegen drei Rechtecke nebeneinander, 13, 10 und 13 Zentimeter breit und 8 Zentimeter hoch. Oben und unten hängt am mittleren Rechteck ein Dreieck, 12 Zentimeter hoch. ${TN[i]}`); };
const O3V = [{ wert: 480, text: "Du hast 60 · 8 gerechnet. Das ist das Volumen, also wie viel hineinpasst. Für die Pappe zählst du die Flächen zusammen." }];
tortenStand(0);
schritte($("a-o3"), [{ frage: "Wie groß ist ein Dreieck, zum Beispiel der Deckel?", einheit: "cm²", wert: 60, tol: .01, nach: () => tortenStand(1), sonst: "Fläche vom Dreieck: Grundseite mal Höhe, geteilt durch 2. Die Grundseite ist die Kante am mittleren Rechteck.", hilfen: ["Die Grundseite ist 10 cm lang. Die Höhe ist die rote Linie, 12 cm.", "10 · 12 = 120. Davon die Hälfte: 60."],
    fehler: [{ wert: 120, text: "120 cm² hat das ganze Rechteck mit 10 cm und 12 cm. Das Dreieck ist die Hälfte davon." }, { wert: 65, text: "Du hast mit 13 cm gerechnet. Das ist eine schräge Seite. Nimm die Höhe, die rote Linie." }, { wert: 78, text: "Du hast mit 13 cm gerechnet. Die rote Höhe steht auf der Kante mit 10 cm." }, { wert: 40, text: "8 cm ist die Höhe der Schachtel. Nimm die Höhe vom Dreieck, die rote Linie." }, { wert: 22, text: "Du hast 10 + 12 gerechnet. Für die Fläche nimmst du mal und teilst durch 2." }, ...O3V] },
  { frage: "Außen herum sind drei Rechtecke. Wie groß sind alle drei zusammen?", einheit: "cm²", wert: 288, tol: .01, nach: () => tortenStand(2), sonst: "Rechne jedes Rechteck aus: Breite mal 8 cm. Zähl dann alle drei zusammen.", hilfen: ["Alle drei Rechtecke sind 8 cm hoch. Sie sind 13 cm, 10 cm und 13 cm breit.", "13 · 8 = 104, 10 · 8 = 80 und noch einmal 13 · 8 = 104.", "104 + 80 + 104 = 288."],
    fehler: [{ wert: 104, text: "104 cm² hat ein äußeres Rechteck. Es kommen noch zwei dazu." }, { wert: 80, text: "80 cm² hat nur das mittlere Rechteck. Links und rechts ist noch je eins." }, { wert: 184, text: "Das sind erst zwei Rechtecke. Links und rechts ist je eins mit 13 cm Breite." }, { wert: 240, text: "Du hast dreimal 10 cm genommen. Die äußeren Rechtecke sind aber 13 cm breit." }, { wert: 312, text: "Du hast dreimal 13 cm genommen. Das mittlere Rechteck ist aber nur 10 cm breit." }, { wert: 36, text: "36 cm sind alle drei Breiten zusammen. Jetzt noch mal 8 cm Höhe." }, { wert: 208, text: "Das sind nur die zwei äußeren. Das mittlere Rechteck fehlt noch." }, ...O3V] },
  { frage: "Wie viel Pappe braucht die ganze Schachtel?", einheit: "cm²", wert: 408, tol: .01, sonst: "Zähl alle fünf Flächen im Netz zusammen: Boden, Deckel und drei Rechtecke.", hilfen: ["Boden und Deckel sind zwei gleiche Dreiecke: 2 · 60 = 120.", "Dazu die drei Rechtecke: 120 + 288 = 408."],
    dann: () => danach("o3", 7600, t => { const u = weich(t, 1000, 2000) - weich(t, 5200, 2000); if (u > 0) tortenNetz(3, u); else tortenStand(3); }, 94), ok: "O = 2 · G + M = 2 · 60 + 288 = 408 cm². Das sind zwei Dreiecke und drei Rechtecke.",
    fehler: [{ wert: 348, text: "Du hast nur ein Dreieck gezählt. Die Schachtel hat aber Boden und Deckel." }, { wert: 120, text: "120 cm² sind Boden und Deckel. Die drei Rechtecke fehlen noch." }, { wert: 528, text: "120 cm² haben schon beide Dreiecke zusammen. Du hast sie zweimal genommen." }, { wert: 696, text: "Du hast die drei Rechtecke zweimal genommen. Zweimal gibt es nur das Dreieck." }, { wert: 636, text: "Du hast die drei Rechtecke zweimal genommen. Zweimal gibt es nur das Dreieck." }, ...O3V] }]);

/* ---------- 7 Üben ---------- */
/* P = Prisma, Volumen. Z = Zylinder mit Radius, D = mit Durchmesser. H = Höhe gesucht (rückwärts). M = Etikett, O = Oberfläche */
const PLAN = [["P", true], ["H", true], ["Z", false], ["M", true], ["D", false]], DREI = [[4, 5], [6, 3], [6, 5], [8, 5], [6, 7], [10, 3], [8, 3], [10, 7], [12, 5]];
let richtig = 0, nr = 0, zuletzt = "";
function ueben() {
  const [art, gefuehrt] = PLAN[nr] || [wuerfel(["P", "P", "Z", "D", "H", "M", "O"]), false], svg = $("s7"); let b, hd, l, r, h, neu; nr++;
  do { [b, hd] = wuerfel(DREI); l = wuerfel([9, 11, 13, 14, 16]); r = wuerfel([3, 4, 5, 6, 7, 8, 10]); h = wuerfel([7, 9, 10, 12, 15, 20]); neu = art === "P" ? `${b} ${hd} ${l}` : `${r} ${h}`; } while (neu === zuletzt || (art === "P" ? l === b * hd / 2 || l === b : h === r || h === 2 * r || h < .7 * r || h > 4 * r)); zuletzt = neu;
  const z = n => zahl(n), z1 = eins; let bild, geg, liste;
  if (art === "P") {
    const e = wuerfel(["cm", "m"]), G = b * hd / 2, V = G * l, steht = nr > 1 && Math.random() < .4; // die erste liegt immer, wie das Zelt
    geg = steht ? `Ein Prisma steht auf einem Dreieck. Das Dreieck ist ${b} ${e} breit, die Dreieckshöhe ist ${hd} ${e}. Das Prisma ist ${l} ${e} hoch.` : `Ein Prisma liegt. Vorne ist ein Dreieck, ${b} ${e} breit. Die Dreieckshöhe ist ${hd} ${e}. Das Prisma ist ${l} ${e} lang.`;
    bild = (v = "?", g = null) => { const add = leer(svg, 400); if (!steht) return void zelt(add, { b, hd, l, text: { b: `${b} ${e}`, hd: `${hd} ${e}`, l: `${l} ${e}`, V: v === "?" ? null : v, G: g }, feld: { x: 385, y: 170, b: 470, h: 270 } });
      const k = saeule(dreieck(b, hd), 0, l), ec = k.e.map(([x, y, q]) => [x, q, y]), P = raum(ec, { x: 350, y: 205, b: 440, h: 265 }); koerper(add, P, ec, k.f, { farben: { 0: GELB, 1: GELB } });
      const A = P([b / 2, l, 0]), C = P([b / 2, l, hd]), m = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2]; add(linie(A, C, { stroke: HD, "stroke-width": 6 })); add(linie(m, [m[0] - 14, 52], { stroke: HD, "stroke-width": 2, "stroke-dasharray": "3 7" })); add(schrift([m[0] - 14, 30], `${hd} ${e}`, "t-hd"));
      mass(add, P([0, 0, 0]), P([b, 0, 0]), `${b} ${e}`, [-9, 20], "", TEXT); mass(add, P([0, 0, 0]), P([0, l, 0]), `${l} ${e}`, [-22, 0], "t-h", HK); if (v !== "?") add(schrift([600, 210], v)); };
    const boden = [{ wert: b * l * hd, text: steht ? "Das wäre ein Quader. Das Dreieck ist nur halb so groß wie sein Rechteck." : "Das wäre ein Quader: der Boden, nach oben geschoben. Die Grundfläche ist hier das Dreieck vorne." }, { wert: G * hd, text: `Du hast noch einmal mit der Dreieckshöhe gerechnet. Die steckt schon in der Grundfläche. Die Körperhöhe ist ${l} ${e}.` }, { wert: G * b, text: `${b} ${e} ist das Dreieck breit. Gesucht ist, wie weit es geschoben wurde.` }, { wert: G + l, text: "Du hast zusammengezählt. Volumen ist Grundfläche mal Körperhöhe." }];
    const hG = `Das Rechteck um das Dreieck: ${b} · ${hd} = ${b * hd}. Davon die Hälfte: G = ${G} ${e}².`;
    const s1 = { frage: "Wie groß ist die Grundfläche G?", einheit: e + "²", wert: G, tol: .01, nach: () => { bild("?", `${G} ${e}²`); $("ueb-gegeben").innerHTML = `${geg} <strong>Die Grundfläche ist ${G} ${e}² groß.</strong>`; }, sonst: "Die Grundfläche ist das Dreieck. Rechne zuerst das Rechteck darum aus.", hilfen: ["Geschoben wurde das Dreieck. Es ist die Grundfläche.", hG],
      fehler: [{ wert: b * hd, text: "Das ist das Rechteck um das Dreieck. Das Dreieck ist halb so groß." }, { wert: b * l, text: steht ? "Das ist eine Seitenfläche. Geschoben wurde das Dreieck, auf dem das Prisma steht." : "Das ist der Boden. Schiebst du ihn nach oben, entsteht ein Quader. Grundfläche heißt die Fläche, die geschoben wurde. Hier ist es das Dreieck vorne." }, ...boden.slice(0, 1)] };
    const s2 = { frage: "Wie groß ist das Volumen?", einheit: e + "³", wert: V, tol: .01, zeig: () => bild(`${V} ${e}³`, `${G} ${e}²`), sonst: "Volumen ist Grundfläche mal Körperhöhe. Wie weit wurde das Dreieck geschoben?", fehler: [...boden, { wert: G, text: "Das ist erst die Grundfläche." }, { wert: b * l, text: steht ? "Das ist nur eine Seitenfläche. Die Grundfläche ist das Dreieck." : "Das ist nur der Boden. Die Grundfläche ist hier das Dreieck vorne. Dann kommt noch mal die Körperhöhe." }], hilfen: [...(gefuehrt ? [`V = G · h. Die Körperhöhe ist ${l} ${e}: So weit wurde das Dreieck geschoben.`] : ["Geschoben wurde das Dreieck. Es ist die Grundfläche.", hG]), `V = G · h = ${G} · ${l} = ${V}.`], ok: `${gefuehrt ? "" : hG + " "}V = G · h = ${G} · ${l} = ${V}.` };
    liste = gefuehrt ? [s1, s2] : [s2];
  } else {
    const V = rund(3.14 * r * r * h, 2), d = 2 * r, G = rund(3.14 * r * r, 2), U = rund(3.14 * d, 2), M = rund(U * h, 2), etikett = art === "M";
    const vorn = art === "D" ? `Ein Zylinder hat einen Durchmesser von ${d} cm.` : etikett ? `Um eine Dose geht ein Etikett, genau einmal herum und so hoch wie die Dose. Die Dose hat einen Radius von ${r} cm.` : `Ein Zylinder hat einen Radius von ${r} cm.`;
    geg = art === "H" ? `${vorn} Sein Volumen ist ${z(V)} cm³.` : `${vorn} Die Körperhöhe ist ${h} cm.`;
    bild = (v = "?") => { const add = rund3(svg, { r, h, text: { [art === "D" ? "d" : "r"]: art === "D" ? `${d} cm` : `${r} cm`, h: art === "H" ? (v === "?" ? "?" : v) : `${h} cm`, V: art === "H" ? `${z(V)} cm³` : v === "?" ? null : v } }); if (etikett) { const m = massstab(r, h, 380, 290), R = r * m, y = 358 - R * SN; svg.insertBefore(el("path", { d: `M${340 - R} ${y - h * m * CN}V${y}A${R} ${R * SN} 0 0 0 ${340 + R} ${y}V${y - h * m * CN}Z`, fill: MM }), svg.firstChild); } return add; };
    const hG = `Die Grundfläche ist ein Kreis: G = π · r² ≈ 3,14 · ${r * r} = ${z(G)} cm².`, halb = art === "D" ? [`Der Radius ist halb so lang wie der Durchmesser: ${d} : 2 = ${r} cm.`] : [], hU = `Der Umfang ist π mal Durchmesser: 3,14 · ${d} = ${z(U)} cm.`, runde = v => eins(v) === zahl(v, 3) ? "" : ` Gerundet: ${eins(v)}.`;
    const vol = p => p * r * r * h, falschV = [irr(p => p * d * d * h, "Du hast mit dem Durchmesser gerechnet. In π · r² gehört der Radius."), irr(p => p * d * h, "Du hast r · 2 statt r · r gerechnet. Das ergibt den Mantel. Fürs Volumen brauchst du π · r²."), irr(p => p * r * h, "Du hast nur einmal mit dem Radius malgenommen. r² heißt r · r."), irr(p => p * r * r, "Das ist die Grundfläche. Da fehlt noch die Körperhöhe."), { wert: r * r * h, text: "Da fehlt noch π." }, mal3(3 * r * r * h)];
    if (art === "Z" || art === "D") liste = [{ frage: "Wie groß ist das Volumen?" + NUR_EINS, einheit: "cm³", ...mitPi(vol), zeig: () => bild(`${z1(V)} cm³`), sonst: fast(V, "Volumen ist Grundfläche mal Körperhöhe: V = π · r² · h."), fehler: falschV, hilfen: [...halb, hG, `V = G · h ≈ ${z(G)} · ${h} = ${zahl(V, 3)}.${runde(V)}`], ok: `${[...halb, hG].join(" ")} V ≈ ${z(G)} · ${h} = ${zahl(V, 3)}.${runde(V)}${taste(vol, "cm³")}` }];
    else if (art === "H") {
      const s1 = { frage: "Wie groß ist die Grundfläche G?" + NUR_EINS, einheit: "cm²", ...mitPi(p => p * r * r), nach: () => { $("ueb-gegeben").innerHTML = `${geg} <strong>Die Grundfläche ist ungefähr ${z(G)} cm² groß.</strong>`; }, sonst: fast(G, "Die Grundfläche ist ein Kreis: π · r²."), hilfen: ["Die Grundfläche ist ein Kreis: G = π · r².", `r² = ${r} · ${r} = ${r * r}. Also 3,14 · ${r * r} = ${z(G)}.`], fehler: [irr(p => p * d, "Das ist der Umfang. Die Kreisfläche ist π · r²."), irr(p => p * d * d, "Du hast mit dem Durchmesser gerechnet."), { wert: r * r, text: "Das ist r². Da fehlt noch π." }, mal3(3 * r * r)] };
      const s2 = { frage: "Wie groß ist die Körperhöhe? Runde auf ganze Zentimeter.", einheit: "cm", ...mitPi(p => V / (p * r * r)), zeig: () => bild(`${h} cm`), sonst: fast(h, "V = G · h. Du kennst V und G. Wie kommst du zurück?"), hilfen: [...(gefuehrt ? [] : [hG]), `V = G · h. Eingesetzt: ${z(V)} ≈ ${z(G)} · h. Das Gegenteil von mal ist geteilt.`, `${z(V)} : ${z(G)} ≈ ${h}.`], ok: `h = V : G ≈ ${z(V)} : ${z(G)} ≈ ${h}.`,
        fehler: [irr(p => V * p * r * r, "Du hast malgenommen. Das Volumen kennst du aber schon. Rechne zurück."), irr(p => V / (p * d), "Du hast durch den Umfang geteilt. Du brauchst die Kreisfläche."), irr(p => V / (r * r), "Du hast durch r² geteilt. Da fehlt noch π."), irr(p => V / p, "Du hast nur durch π geteilt. Die Grundfläche ist π · r².")] };
      liste = gefuehrt ? [s1, s2] : [s2];
    } else if (art === "M") {
      const s1 = { frage: "Wie breit ist das Etikett, wenn es flach liegt?" + NUR_EINS, einheit: "cm", ...mitPi(p => p * d), nach: () => { $("ueb-gegeben").innerHTML = `${geg} <strong>Das flache Etikett ist ungefähr ${z1(U)} cm breit.</strong>`; }, sonst: fast(U, "Das Etikett geht einmal außen herum. Das ist der Umfang."), hilfen: [`Einmal außen herum ist der Umfang. Der Durchmesser ist 2 · ${r} = ${d} cm.`, `3,14 · ${d} = ${z(U)}.`], fehler: [{ wert: d, text: "Das ist der Durchmesser. Das Etikett geht außen herum." }, irr(p => p * r, "Du hast mit dem Radius gerechnet. U = π · d."), irr(p => p * r * r, "Das ist die Kreisfläche. Gesucht ist der Rand."), mal3(3 * d)] };
      const s2 = { frage: "Wie groß ist die Fläche vom Etikett?" + NUR_EINS, einheit: "cm²", ...mitPi(p => p * d * h), zeig: () => bild(`${z1(M)} cm²`), sonst: fast(M, "Das Etikett ist ein Rechteck: Umfang mal Körperhöhe."), hilfen: [...(gefuehrt ? [] : [hU]), `Rechteck, Breite mal Höhe: ${z(U)} · ${h} = ${zahl(M, 3)}.${runde(M)}`], ok: `${hU} M = U · h ≈ ${z(U)} · ${h} = ${zahl(M, 3)}.${runde(M)}${taste(p => p * d * h, "cm²")}`, fehler: [irr(vol, "Das ist das Volumen. Gefragt ist das Papier außen herum."), irr(p => p * r * h, "Du hast mit dem Radius gerechnet. Der Umfang ist π mal Durchmesser."), { wert: d * h, text: "Du hast mit dem Durchmesser gerechnet. Das Etikett geht außen herum. Da fehlt noch π." }, mal3(3 * d * h)] };
      liste = gefuehrt ? [s1, s2] : [s2];
    } else { const O = rund(2 * G + M, 2), f = p => p * (2 * r * r + d * h);
      liste = [{ frage: "Wie groß ist die ganze Oberfläche, mit Boden und Deckel?" + NUR_EINS, einheit: "cm²", ...mitPi(f), zeig: () => bild(`O ≈ ${z1(O)} cm²`), sonst: fast(O, "O = 2 · G + M. Rechne zuerst einen Kreis und den Mantel aus."), hilfen: [hG, `${hU} Mantel: ${z(U)} · ${h} = ${z(M)} cm².`, `O = 2 · G + M ≈ 2 · ${z(G)} + ${z(M)} = ${zahl(O, 3)}.${runde(O)}`], ok: `O = 2 · G + M ≈ 2 · ${z(G)} + ${z(M)} = ${zahl(O, 3)}.${runde(O)}${taste(f, "cm²")}`,
        fehler: [irr(p => p * (r * r + d * h), "Du hast nur einen Kreis genommen. Boden und Deckel sind zwei."), irr(p => p * d * h, "Das ist nur der Mantel. Boden und Deckel fehlen noch."), irr(p => p * 2 * r * r, "Das sind Boden und Deckel. Der Mantel fehlt noch."), irr(vol, "Das ist das Volumen. Gefragt ist die Haut außen.")] }]; }
  }
  geg = fest(geg); bild(); $("ueb-neu").classList.remove("haupt"); $("ueb-pi").hidden = art === "P"; $("ueb-gegeben").textContent = geg; svg.setAttribute("aria-label", geg);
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
const EZ = { b: 4, hd: 3, l: 5, passt: saeule(rechteck(4, 3), 0, 5).e, text: { b: "4 m", hd: "3 m", l: "5 m" }, feld: { x: 380, y: 185, b: 440, h: 290 } };
for (const i of ["e1", "e2"]) zelt(leer($(i), 410), { ...EZ, farben: {} });
erwisch([["Dieses Zelt ist ein Prisma: V = G · h", "Diese Zeile stimmt. Ein Dreieck wurde geschoben, also ist es ein Prisma."], ["Die Grundfläche ist der Boden: G = 4 m · 5 m = 20 m²", null], ["Die Körperhöhe ist 3 m.", "Das ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."], ["V = 20 m² · 3 m = 60 m³", "Das Ergebnis ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]].map(a => a.map(x => x && fest(x))),
  { richtig: { 2: fest("Die Grundfläche ist das Dreieck: G = 4 m · 3 m : 2"), 3: fest("Die Körperhöhe ist die Länge vom Zelt: 5 m."), 4: "" }, tipp: "Welche Fläche wurde beim Zelt geschoben?", ok: "Er hat den Boden als Grundfläche genommen. Schau ins Bild: Schiebst du den Boden nach oben, entsteht ein Quader. Der ist zu groß." });
$("zeilen").querySelectorAll("button")[1].addEventListener("click", ev => { if (!ev.currentTarget.dataset.lief) { ev.currentTarget.dataset.lief = 1; bewegung($("e1"), 2400, t => bodenHoch($("e1"), t, EZ, [4, 3, 5], 410)); } });
const e2 = (t, V) => zelt(leer($("e2"), 410), { ...EZ, schub: Math.max(.01, weich(t, 300, 2000)), text: { ...EZ.text, G: "6 m²", V: t >= 2400 ? "30 m³" : null } });
frag($("a-erwisch"), { frage: "Wie viele Kubikmeter Luft passen in das Zelt?", einheit: "m³", wert: 30, tol: .01, dann: () => bewegung($("e2"), 2500, e2), ok: "Grundfläche ist das Dreieck: 4 · 3 : 2 = 6 m². Es wurde 5 m weit geschoben. V = 6 m² · 5 m = 30 m³.",
  fehler: [{ wert: 60, text: "60 m³ hat auch der Professor. Das ist der Quader. Welche Fläche wurde beim Zelt geschoben?" }, { wert: 18, text: "Du hast zweimal mit der Dreieckshöhe 3 m gerechnet. Wie weit wurde das Dreieck geschoben?" }, { wert: 6, text: "Das ist die Grundfläche. Da fehlt noch die Körperhöhe." }, { wert: 24, text: "Du hast mal 4 gerechnet. 4 m ist das Dreieck breit. Wie weit wurde es geschoben?" }], sonst: "Zuerst das Dreieck vorne ausrechnen. Dann mal die Körperhöhe.",
  hilfen: ["Die Grundfläche ist das Dreieck vorne, nicht der Boden.", "Das Dreieck: 4 · 3 = 12, davon die Hälfte. G = 6 m².", "Das Dreieck wurde 5 m weit geschoben: 6 · 5 = 30."] });

/* ---------- 9 Die breite Rolle ---------- */
/* 6 Punkte sind 1 cm. Nach der Antwort füllt sich die Rolle, der Professor kommt dazu */
function breiteRolle(voll = 0, liter = "? Liter") {
  const add = leer($("x1"), 440), R = 96, h = 300, x = 300, y = 378; theke(add, 350, 440); rolle(add, { x, y, R, h, voll });
  add(linie([x - R, y - h], [x + R, y - h], { stroke: BLAU, "stroke-width": 7 })); add(schrift([x, y - h - 42], "32 cm", "t-gross")); mass(add, [x + R, y], [x + R, y - h], "50 cm", [24, 0], "t-h", HK);
  const m = y - h / 2 + 10; add(el("rect", { x: x - 84, y: m - 28, width: 168, height: 56, rx: 12, fill: "#fff", stroke: "#24221f", "stroke-width": 2 })); add(schrift([x, m], liter));
}
breiteRolle();
const schluss = t => { breiteRolle(Math.max(.02, weich(t, 400, 2400)), t > 2800 ? "40 Liter" : "? Liter"); if (profAn) profDazu($("x1"), 618, 420, 1, 0, "stolz"); };
frag($("a-ende"), { frage: "Die breite Rolle ist 50 cm hoch und 32 cm breit. Wie viele Liter passen hinein? Runde auf ganze Liter.", einheit: "Liter", ...mitPi(p => p * 12.8), ok: "Der Radius ist 32 : 2 = 16 cm. V ≈ 3,14 · 16 · 16 · 50 = 40192 cm³. Das sind rund 40 Liter.",
  fehler: [irr(p => p * 51.2, "Du hast mit 32 cm gerechnet. Das ist der Durchmesser. Halbiere ihn zuerst: Der Radius ist 16 cm."), irr(p => p * 51200, "Du hast mit 32 cm gerechnet. Das ist der Durchmesser, der Radius ist 16 cm. Und das Ergebnis sind cm³, noch keine Liter."), irr(p => p * 12800, "Das sind Kubikzentimeter, richtig gerechnet. Gefragt sind Liter: 1000 cm³ sind 1 Liter."), irr(p => p * .8, "Der Radius zählt zweimal: 16 · 16, nicht nur 16."), irr(p => p * 800, "Der Radius zählt zweimal: 16 · 16. Danach rechnest du noch in Liter um."), irr(p => p * 1600, "Das ist der Mantel, also das Blatt außen herum. Gefragt ist, wie viel hineinpasst: V = π · r² · h."), irr(p => p * 128, "Beim Umrechnen verrutscht: 1000 cm³ sind 1 Liter."), irr(p => p * 1.28, "Beim Umrechnen verrutscht: 1000 cm³ sind 1 Liter."), mal3(38.4)],
  sonst: "Rechne zuerst V = π · r² · h in cm³. Danach rechnest du in Liter um.", hilfen: ["Der Durchmesser ist 32 cm, der Radius also 16 cm.", "V ≈ 3,14 · 16 · 16 · 50 = 40192 cm³.", "1000 cm³ sind 1 Liter: 40192 : 1000 ≈ 40."],
  dann: () => { $("ende-merke").hidden = false; bewegung($("x1"), 3300, schluss); if (profAn) spricht($("blase-ende"), "„In die hohe Rolle passen nur rund 20 Liter. Es hat also gar nichts gefehlt.“"); } });
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-v1", { seite: "links" });
nachAntwort("a-d1", { satz: "„4-mal eingießen. Beim fünften Mal wurde mein Schuh nass.“" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„60 m³ Luft. Die Hälfte davon war draußen.“" });
starten();

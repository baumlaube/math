"use strict";
/* Lektion Teile vom Kreis: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben wie beim Kreis: Durchmesser blau, Radius orange, Rand lila, Fläche gelb. Der Winkel ist türkis. */
const GELB = "var(--fl-bild)", RAD = "var(--klein)", BLAU = "var(--gross)", LILA = "var(--z)", WK = "var(--wk)", GRAU = "var(--leise)", TEXT = "var(--text)", WASSER = "#5aaede", GRAD = Math.PI / 180;
const leer = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const mix = (p, q, u) => p + (q - p) * u;
const vieleck = (ps, attr) => el("polygon", { points: punkte(ps), "stroke-linejoin": "round", ...attr });
const zug = (ps, attr) => el("polyline", { points: punkte(ps), fill: "none", "stroke-linejoin": "round", "stroke-linecap": "butt", ...attr });
const rechteck = (x, y, width, height, attr) => el("rect", { x, y, width, height, ...attr });
const scheibe = (cx, cy, r, attr) => el("circle", { cx, cy, r, ...attr });

/* ---------- Rechnen mit π: 3,14 und π-Taste gelten beide, auch ein gerundeter Zwischenschritt ---------- */
const mitPi = f => { const a = f(3.14), b = f(Math.PI); return { wert: (a + b) / 2, tol: Math.abs(a - b) / 2 + Math.max(Math.min(.5, .05 + .01 * b), .0025 * b) }; };
const irr = (f, text) => { const { wert } = mitPi(f); return { wert, tol: .006 * wert + .01, text }; };
const mal3 = v => ({ wert: v, tol: .004 * v + .01, text: "Du hast mit 3 gerechnet. Das ist etwas zu wenig. Nimm 3,14." });
const eins = n => zahl(rund(n, 1), 1), NUR_EINS = " Runde auf eine Stelle nach dem Komma.";
const taste = (f, e) => eins(f(3.14)) === eins(f(Math.PI)) ? "" : ` Mit der π-Taste kommen ${eins(f(Math.PI))} ${e} heraus.`;
const fast = (l, sonst) => n => Math.abs(n - l) < .035 * l ? "Fast. Rechne mit 3,14 und runde erst ganz am Ende." : sonst;
const fest = t => t.replace(/(\d)-mal/g, "$1\u2011mal").replace(/π-Taste/g, "π\u2011Taste").replace(/ ([·:]) (?=\S)/g, "\u00a0$1\u00a0").replace(/(\d) (?=(?:cm|m)\b)/g, "$1\u00a0");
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
    schritte(ziel, [...liste.slice(0, -1), { ...ende, ok: "Das ist schon das Endergebnis. " + (ende.ok || "") }], liste.length - 1); ziel.querySelector("input").value = t; ziel.querySelector("form").requestSubmit(); }, true);
}
const heft = zeilen => heftSchritte(zeilen.map(z => z.map(fest)));
/* Der Wiederholknopf sitzt oben rechts (93 % der Bildbreite), links stehen Kreis und Radius. Bewegung schon vor der Frage: Das Bild klebt dabei nicht am oberen Rand (Klasse vorher, siehe kreisteile.css) */
const vorfuehren = (id, ms, bild) => { $(id).closest(".rahmen").classList.add("vorher"); bewegung($(id), ms, bild, 93); };
const danach = (id, ms, bild) => { $(id).closest(".rahmen").classList.remove("vorher"); bewegung($(id), ms, bild, 93); };

/* ---------- Kreisausschnitt ---------- */
/* Punkt auf dem Kreis: Winkel in Grad, 0 = rechts, gegen den Uhrzeiger */
const P = (x, y, r, w) => [x + r * Math.cos(w * GRAD), y - r * Math.sin(w * GRAD)];
const bogen = (x, y, r, a, b) => { const n = Math.max(2, Math.ceil(Math.abs(b - a) / 3)); return Array.from({ length: n + 1 }, (_, i) => P(x, y, r, a + (b - a) * i / n)); };
const keil = (x, y, r, a, w) => w >= 360 ? bogen(x, y, r, 0, 360) : [[x, y], ...bogen(x, y, r, a, a + w)];
/* Verstreute, aber immer gleiche Stellen: Zahl zwischen 0 und 1 */
const streu = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
/* Pizzastück mit Rand, Käse und Salami. Schmale Stücke haben zwei Scheiben, dazwischen ist Platz für die Beschriftung. */
function pizza(add, x, y, R, a = 0, w = 360, opacity = 1) {
  const g = add(el("g", { opacity })), s = q => (g.append(q), q);
  s(vieleck(keil(x, y, R, a, w), { fill: "#d99b4e" })); s(vieleck(keil(x, y, R * .88, a, w), { fill: "#ffd777" }));
  for (const [r, je] of [[.7, 33], [.4, 62]]) { const n = w < 100 ? (je === 33 ? 2 : 0) : Math.floor(w / je); for (let i = 0; i < n; i++) s(scheibe(...P(x, y, r * R, a + w * (i + .5) / n), R * .075, { fill: "#c4402b", opacity: .85 })); }
}
/* Ein Teil vom Kreis mit Maßen. w = Winkel in Grad, von = wo er beginnt. text: r Radius, d Durchmesser, w Winkel, b Bogen, A Fläche.
   ganz: der übrige Kreis gestrichelt. Kurze Texte stehen innen, lange Flächen außen mit einem Strich. innen: auch lange Flächen innen. */
function teil(add, { x = 215, y = 200, R = 165, w, von = -w / 2, text = {}, ganz = true, belag = false, fuell = GELB, deck = .5, rand = text.b != null, innen = false, bAb = 22, kante = TEXT }) {
  const m = von + w / 2, ecke = w >= 60 ? .2 * R : .26 * R;
  if (ganz) { if (belag) pizza(add, x, y, R, von + w, 360 - w, .3); add(scheibe(x, y, R, { fill: belag ? "none" : GRAU, "fill-opacity": .07, stroke: GRAU, "stroke-width": 3, "stroke-dasharray": "9 8" })); }
  if (belag) pizza(add, x, y, R, von, w); else if (fuell) add(vieleck(keil(x, y, R, von, w), { fill: fuell, "fill-opacity": deck }));
  if (kante) add(zug([P(x, y, R, von), [x, y], P(x, y, R, von + w)], { stroke: kante, "stroke-width": 4 }));
  add(zug(bogen(x, y, R, von, von + w), { stroke: rand ? LILA : kante || TEXT, "stroke-width": rand ? 11 : 4 }));
  if (text.d) { add(linie([x, y - R], [x, y + R], { stroke: BLAU, "stroke-width": 7 })); add(schrift([x - 14, y - R * .45], text.d, "t-gross", "end")); }
  if (text.r) { const n = [Math.cos((von - 90) * GRAD), -Math.sin((von - 90) * GRAD)], q = P(x, y, R * .55, von); add(linie([x, y], P(x, y, R, von), { stroke: RAD, "stroke-width": 8 })); add(schrift([q[0] + n[0] * 20, q[1] + n[1] * 32], text.r, "t-klein", n[0] < -.35 ? "end" : n[0] > .35 ? "start" : "middle")); }
  if (text.w) { add(zug(bogen(x, y, ecke, von, von + w), { stroke: WK, "stroke-width": 5 })); const c = Math.cos(m * GRAD); add(schrift(P(x, y, ecke + (Math.abs(c) > .5 ? 14 : 28), m), text.w, "t-w", c > .5 ? "start" : c < -.5 ? "end" : "middle")); }
  add(scheibe(x, y, 7, { fill: TEXT }));
  if (text.b) { const q = P(x, y, R + bAb, text.A && text.A !== "?" ? m + w * .3 : m), c = Math.cos(m * GRAD); add(schrift(q, text.b, "t-z", c > .3 ? "start" : c < -.3 ? "end" : "middle")); }
  if (text.A === "?" || (text.A && innen)) add(schrift(P(x, y, R * (Math.abs(Math.cos(m * GRAD)) > .5 ? .76 : .68), m), text.A, "t-fl"));
  else if (text.A) { const a = text.b ? m - w * .22 : m, p = P(x, y, R * .8, a), q = [x + R + 26, p[1]]; add(linie(p, q, { stroke: "var(--fl)", "stroke-width": 3 })); add(scheibe(...p, 6, { fill: "var(--fl)" })); add(schrift([q[0] + 8, q[1]], text.A, "t-fl", "start")); }
}
function kuchen(id, o, unten = null, h = null) { const add = leer($(id), h || (unten ? 440 : 400)); teil(add, o); if (unten) add(schrift([20, 412], unten, "", "start")); return add; }
/* Das Stück legt sich n-mal in den Kreis, eine Kopie nach der anderen. rand: nur der Bogen zählt */
function rundum(id, o, n, unten, t, ms = 520) {
  const { x = 215, y = 200, R = 165, w } = o, von = o.von ?? -w / 2, add = leer($(id), unten ? 440 : 400); let da = 1;
  teil(add, { ...o, text: {}, kante: TEXT });
  for (let i = 1; i < n; i++) { const u = weich(t, 300 + (i - 1) * ms, ms * .8); if (t <= 300 + (i - 1) * ms) break; const a = von + w * (i - 1 + u);
    if (o.rand) add(zug(bogen(x, y, R, a + 1.5, a + w - 1.5), { stroke: i % 2 ? BLAU : LILA, "stroke-width": 13 })); else { if (o.belag) pizza(add, x, y, R, a, w); else add(vieleck(keil(x, y, R, a, w), { fill: GELB, "fill-opacity": .5 })); add(vieleck(keil(x, y, R, a, w), { fill: "none", stroke: TEXT, "stroke-width": 4 })); }
    if (u === 1) da++; }
  for (let i = 0; i < da; i++) add(schrift(P(x, y, o.rand ? R * .78 : R * .62, von + w * (i + .5)), String(i + 1), o.rand ? "t-z" : ""));
  if (unten) add(schrift([20, 412], unten, "", "start"));
  return add;
}
const rundumMs = (n, ms = 520) => 300 + (n - 1) * ms + 300;
/* Einmal um das Stück herum: Weg vom Mittelpunkt aus, u von 0 bis 1. Gibt die Stelle zurück, an der man gerade ist. */
function umriss(add, { x, y, R, von, w }, u, attr = {}) {
  const ps = [[x, y], ...bogen(x, y, R, von, von + w), [x, y]], l = ps.map((p, i) => i ? Math.hypot(p[0] - ps[i - 1][0], p[1] - ps[i - 1][1]) : 0), ganz = l.reduce((a, b) => a + b); let rest = ganz * u; const weg = [ps[0]];
  for (let i = 1; i < ps.length && rest > 0; i++) { const q = Math.min(1, rest / l[i]); weg.push([mix(ps[i - 1][0], ps[i][0], q), mix(ps[i - 1][1], ps[i][1], q)]); rest -= l[i]; }
  if (weg.length > 1) add(zug(weg, { stroke: LILA, "stroke-width": 11, "stroke-linecap": "round", ...attr }));
  return weg[weg.length - 1];
}

/* ---------- 1 Der Käse ---------- */
/* Pizza von oben, nur mit Soße. kaese = Winkel, den der Käse bedeckt. Das gestrichelte Stück hat 60°. */
function kaeseOben(svg, { kaese, A = null, x = 200, prof = false, h = 400 }) {
  const add = leer(svg, h), y = 200, R = 165; add(rechteck(0, 0, 720, h, { fill: "#f7f1e6" }));
  add(scheibe(x, y, R, { fill: "#d99b4e" })); add(scheibe(x, y, R * .9, { fill: "#d9573a" }));
  add(vieleck(keil(x, y, R - 3, -30, 60), { fill: "#f6c9a8" }));
  if (kaese > 0) { add(vieleck(keil(x, y, R - 3, -30, Math.min(kaese, 60)), { fill: "#ffd257" })); if (kaese > 60) add(vieleck(keil(x, y, R - 3, 30, kaese - 60), { fill: "#e79a1c" }));
    for (let i = 0; i < 260; i++) { const w = streu(i) * 180, r = R * .92 * Math.sqrt(streu(i + 700)); if (w < kaese - 4 && w > 4 && r > 40) { const q = P(x, y, r, w - 30), a = i * 2.1; add(linie(q, [q[0] + 11 * Math.cos(a), q[1] + 11 * Math.sin(a)], { stroke: w < 60 ? "#c98f0c" : "#a35f05", "stroke-width": 4 })); } } }
  add(vieleck(keil(x, y, R - 3, -30, 60), { fill: "none", stroke: "#24221f", "stroke-width": 5, "stroke-dasharray": "13 9" }));
  teil(add, { x, y, R: R - 3, w: 60, ganz: false, fuell: null, kante: "none", rand: false, text: { r: "30 cm", w: "60°", A } });
  return add;
}
$("kaese").oninput = () => {
  const v = +$("kaese").value, t = $("kaese-text"), genau = v === 60; kaeseOben($("k1"), { kaese: v, x: 320 });
  t.classList.toggle("gut", genau); t.textContent = genau ? "Passt! Wie viele Quadratzentimeter das sind, rechnest du am Ende selbst aus. Ganz ohne Probieren." : v < 60 ? "Zu wenig. Ein Teil vom Stück ist noch ohne Käse." : "Zu viel. Der Käse liegt auch neben dem Stück.";
  $("kaese").setAttribute("aria-valuetext", t.textContent); if (genau) fertigMit($("kaese-1"));
};
$("kaese").oninput();

const spricht = (blase, t) => { blase.innerHTML = `<small>Professor Daumen:</small> ${t}`; blase.hidden = false; };
/* ---------- Film: Der Käsefaden ----------
   Drehbuch: entwurf/drehbuecher/kreisteile.md. Gezeichnet in 390 × 314 Punkten, unten bleiben rund 58 für die Knöpfe frei.
   Pizza mit 30 cm Radius: 2826 cm². 2826 · 60 = 169560 cm² sind rund 17 m², so groß wie der Küchenboden. 471 und „: 360“ kommen nie vor. */
const kaeseFilm = (() => {
  const R = "#3b2c21", D = "#24221f", LI = "#8a1660", m0 = 720 / 390, mix = (a, b, u) => a + (b - a) * u;
  const G = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, F = (d, fill, a = {}) => el("path", { d, fill, ...a }), Z = (d, st = R, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const K = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), C = (cx, cy, r, fill, a = {}) => el("circle", { cx, cy, r, fill, ...a }), T = (x, y, t, gr, f = D, an = "middle") => { const e = el("text", { x, y, "text-anchor": an, "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
  /* Was sich nicht ändert, wird nur einmal gezeichnet. Das schont langsame Handys */
  const lager = new Map(), einmalig = (k, f) => { if (!lager.has(k)) lager.set(k, f()); return lager.get(k); };
  const wolke = ({ x, y, b, h, kopf }, op, ...inhalt) => { const g = G({ opacity: op }); gedankenblase(e => g.append(G({ transform: "scale(.5)" }, e)), { x: 2 * x, y: 2 * y, b: 2 * b, h: 2 * h, kopf: kopf.map(v => 2 * v) }); g.append(...inhalt); return g; };
  /* Professor: hand, hand2 = Punkte für die vordere und hintere Hand, dreh um die Füße */
  function prof({ x, y, gr = 150, spiegel = false, haltung = "steht", ge, hand, hand2, dreh = 0, schritt }) {
    const m = gr / 160, o = { ...PROFFIGUR.HALTUNG[haltung] }; if (ge) { PROFFIGUR.GESICHT.film = PROFFIGUR.GESICHT[ge] || GE[ge]; o.gesicht = "film"; } if (schritt !== undefined) o.schritt = schritt;
    const arm = (z, sx) => { const r = dreh * Math.PI / 180, p = z[0] - x, q = z[1] - y, dx = (p * Math.cos(r) + q * Math.sin(r)) / m * (spiegel ? -1 : 1) - sx, dy = (q * Math.cos(r) - p * Math.sin(r)) / m + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI, l = Math.hypot(dx, dy) / 44, k = Math.acos(Math.min(1, l)) * 180 / Math.PI, s = sx < 0 ? 1 : -1; return [w - k * s, w + k * s, Math.max(1, l)]; };
    if (hand) o.arm = arm(hand, -10); if (hand2) o.arm2 = arm(hand2, 12); const g = G({ class: "prof-figur", transform: `translate(${x} ${y}) rotate(${dreh}) scale(${spiegel ? -m : m} ${m})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(o); return g;
  }
  function kind({ x, y, gr = 104, blick = [0, 0], mund = "ernst", hand, hand2, schritt = 0, vor = -1 }) {
    const m = gr / 102, p = (z, w) => z ? [(z[0] - x) / m, (z[1] - y) / m] : w, g = G({ transform: `translate(${x} ${y}) scale(${m})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: R, "stroke-width": 1.6 });
    g.append(Z(`M-6-34L${-7 - schritt} 0M6-34L${7 + schritt} 0`, "#2f4870", 9), Z(`M${-7 - schritt}-2h${6 * vor}M${7 + schritt}-2h${6 * vor}`, "#37312e", 7), F("M-14-36Q-14-68 0-70Q14-68 14-36Z", HEMD), C(0, -84, 15, "#f2c6a0"), F("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", HAAR));
    for (const q of [-5.6, 5.6]) g.append(C(q, -83, 4.3, "#fff", { "stroke-width": 1 }), C(q + blick[0] * 2.2, -83 + blick[1] * 2.2, 2, "#1d1a19", { stroke: "none" }));
    g.append(Z({ froh: "M-5-75.5Q0-71 5-75.5", ernst: "M-4-75H5", offen: "M-2-75.5a2.2 2.4 0 1 0 4 0z" }[mund], R, 1.6), Z(`M-11-60L${p(hand, [-24, -42])}M11-60L${p(hand2, [24, -42])}`, "#f2c6a0", 7)); return g;
  }
  const HEMD = "#3f8fd2", HAAR = "#8b3a1c", KA = "#ffd257", KR = "#c98f12", E = 252;
  const GE = (() => { const r = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, g = "#8f8779", a = (x, dx, dy, k = 1) => `<ellipse cx="${x}" cy="-116" rx="${5 * k}" ry="${6 * k}" fill="#fff" stroke="${r}" stroke-width="1.2"/><circle cx="${x + dx}" cy="${-116 + dy}" r="2.1" fill="#1d1a19"/>`;
    return { denkt: a(-9.8, .4, -3.2) + a(3.8, .4, -3.2) + s("M-13.6-125.6q3-2 6-.8M.6-126.2q4-2.4 7.2.4", g, 2.6) + s("M-6-98H1.6", r, 1.7),
      nickt: `<path d="M-16-115.6h11.4a5.7 6.4 0 0 1-11.4 0zM-1-115.6h11.4a5.7 6.4 0 0 1-11.4 0z" fill="#fff" stroke="${r}" stroke-width="1.1"/><circle cx="-10.8" cy="-112.8" r="2.1" fill="#1d1a19"/><circle cx="4.2" cy="-112.8" r="2.1" fill="#1d1a19"/>` + s("M-16.6-115.6H-4M-1.6-115.6H11", r, 2.6) + s("M-16.6-122.6q5-3.4 10.4-.8M-.4-123.8q5.6-3.4 11 .8", g, 3) + s("M-8.6-99.4Q-2.6-95.2 4.4-100.4", r, 2),
      staunt: a(-10.2, -.6, 0, 1.2) + a(4.4, -.6, 0, 1.2) + s("M-16-128q4-3.4 8-1.4M.4-129.4q4-3 8.4 0", g, 2.6) + `<ellipse cx="-2.6" cy="-96.8" rx="2.8" ry="3" fill="#6b1d1d" stroke="${r}" stroke-width="1.1"/>`,
      hoeflich: a(-10.2, -3.4, .6, 1.25) + a(4.6, -3.4, .6, 1.25) + s("M-17.4-124.6L-8-129M1.6-129.4L11-125", g, 2.8) + s("M-7.4-99Q-3-95.4 1.8-99.2M-8.6-100.2l1.6 1.4M2.8-100.4l-1.4 1.4", r, 1.9) }; })();
  /* Stück mit 60°, Spitze bei x, y. k: Stauchung */
  const keilbahn = (x, y, r, k = 1) => { const P = w => `${(x + r * Math.cos(w * Math.PI / 180)).toFixed(1)} ${(y + r * k * Math.sin(w * Math.PI / 180)).toFixed(1)}`; return `M${x} ${y}L${P(60)}A${r} ${r * k} 0 0 1 ${P(120)}Z`; };
  const strichel = (x, y, r, k, w = 3) => G({}, Z(keilbahn(x, y, r, k), "#fff", w * 1.8), Z(keilbahn(x, y, r, k), D, w, { "stroke-dasharray": "7 5", "stroke-linecap": "butt" }));
  /* kaese: 0 bis 1 auf der ganzen Pizza, ohne: das Stück fehlt */
  function pizzaBild(x, y, r, k, { kaese = 0, ohne = false } = {}) { const e = (q, f, s) => el("ellipse", { cx: x, cy: y, rx: r * q, ry: r * q * k, fill: f, stroke: s, "stroke-width": Math.max(.8, r * .03) }), g = G({}, e(1, "#d99b4e", "#9a5f1f"), e(.88, "#d9573a", "#b8432a"));
    for (let i = 0; i < 11; i++) { const w = i * 2.4 + .4, q = .22 + .52 * ((i * 7) % 10) / 10; g.append(el("ellipse", { cx: x + r * q * Math.cos(w), cy: y + r * q * k * Math.sin(w), rx: r * .09, ry: r * .09 * k, fill: "#a8322a" })); } if (kaese) g.append(e(.95 * kaese, KA, KR)); if (ohne) g.append(F(keilbahn(x, y, r * 1.03, k), "#a87142")); return g; }
  /* Loses Stück von oben, x, y = Spitze. dreh um die Spitze */
  const stueck = (x, y, r, { kaese = false, dreh = 0, strich = false } = {}) => { const g = G({ transform: `translate(${x} ${y}) rotate(${dreh})` }, F(keilbahn(0, 0, r), "#d99b4e", { stroke: "#9a5f1f", "stroke-width": 1.6 }), F(keilbahn(0, 0, r * .87), kaese ? KA : "#d9573a")); if (strich) g.append(Z(keilbahn(0, 0, r), D, 2.6, { "stroke-dasharray": "6 5", "stroke-linecap": "butt" })); return g; };
  const kueche = (y = 180) => einmalig("kueche" + y, () => { const g = G({}, K(0, 0, 390, 316, "#fbe9d2")); for (let i = 0; i < 14; i++) g.append(K(i * 28, 0, 27, 27, i % 2 ? "#f3dcc0" : "#f8e4cb")); g.append(K(0, y, 390, 316 - y, "#d3a777"), Z(`M0 ${y}H390`, "#9a7248", 3)); return g; });
  const tisch = (x, y, l, h) => G({}, ...[-l / 2 + 8, l / 2 - 8].map(d => K(x + d - 4, y - h, 8, h, "#8a5a34")), F(`M${x - l / 2 + 14} ${y - h - 26}H${x + l / 2 - 14}L${x + l / 2} ${y - h}H${x - l / 2}Z`, "#bd8450", { stroke: "#7a5230", "stroke-width": 1.8 }), K(x - l / 2, y - h, l, 7, "#a87142", { stroke: "#7a5230", "stroke-width": 1.8 }));
  /* Automat, x = Mitte, y = Boden. z1: ganze Pizza, z2: ein Stück, weg: 0 bis 1, so weit ist die falsche Zahl durchgestrichen */
  function automat(x, y, m, z1 = "", z2 = "", { taste = -1, weg = 0 } = {}) {
    const g = G({ transform: `translate(${x} ${y}) scale(${m})` }, K(-68, -190, 136, 190, "#c3ccd6", { rx: 9, stroke: "#5d6470", "stroke-width": 3 }), T(0, -174, "Fläche in cm²", 16.5), K(-62, -160, 124, 72, "#1f2a24", { rx: 5 }), pizzaBild(-46, -142, 12, 1)); if (z1) g.append(T(56, -142, z1, 21, "#8ef0a0", "end")); g.append(stueck(-46, -117, 20)); if (z2) g.append(T(56, -107, z2, 21, "#8ef0a0", "end"));
    if (weg) g.append(Z(`M-22-98L${mix(-22, 58, weg)} ${mix(-98, -116, weg)}`, "#ff8fd0", 4)); for (let i = 0; i < 9; i++) g.append(K(-28 + i % 3 * 20, -78 + Math.floor(i / 3) * 17, 16, 13, i === taste ? "#ffd84a" : "#f4f6f8", { rx: 2, stroke: "#5d6470", "stroke-width": 1.4 }));
    g.append(K(-24, -22, 48, 13, "#4a5360", { rx: 3 }), F("M-9-11l12-7l8 7z", KA)); return g;
  }
  /* Käsefäden auf einer Fläche, xs und ys = Bereich */
  const raspel = (a, b, c, e, n) => G({}, ...Array.from({ length: n }, (_, i) => { const X = a + (i * .7549 + .3) % 1 * (b - a), Y = c + (i * .5698 + .4) % 1 * (e - c); return Z(`M${X.toFixed(1)} ${Y.toFixed(1)}l${(9 * Math.cos(i * 1.7)).toFixed(1)} ${(4 * Math.sin(i * 1.7)).toFixed(1)}`, i % 3 ? "#e0a818" : "#fff0b0", 2.6); }));
  const weichbahn = p => { const q = p.map((v, i) => { const w = p[(i + 1) % p.length]; return [(v[0] + w[0]) / 2, (v[1] + w[1]) / 2]; }); return `M${q[p.length - 1]}` + p.map((v, i) => `Q${v} ${q[i]}`).join("") + "Z"; };
  /* Käse auf Tisch und Pizza, hängt in Zungen herunter. Mitte x, Tischkante y, l = Breite, tief: wie weit die Zungen reichen (0 bis 1) */
  const TUCH = [[-.5, -22], [-.32, -32], [0, -36], [.34, -32], [.5, -22], [.55, 4], [.51, 42], [.45, 10], [.3, 6], [.22, 34], [.15, 6], [-.1, 8], [-.2, 6], [-.27, 46], [-.34, 6], [-.45, 8], [-.52, 30], [-.56, 2]];
  const tuch = (x, y, l, tief, breit = 1) => F(weichbahn(TUCH.map(([a, b]) => [x + a * l * breit, y + (b > 10 ? mix(8, b, tief) : b)])), KA, { stroke: KR, "stroke-width": 2.4 });
  const fuss = (x, y, m = 1) => F(`M${x - 26 * m} ${y + 3}q6-11 13-6q6-7 13-1q7-6 12 0q8-3 13 6l-7 6h-37z`, KA, { stroke: KR, "stroke-width": 1.6 });
  const frage = (x, y, m = 1) => G({ transform: `translate(${x} ${y}) scale(${m})` }, stueck(-46, -28, 62, { strich: true }), T(-46, 8, "60°", 15, "#fff"), T(-4, 2, "=", 28), T(24, 2, "?", 38, LI), T(64, 4, "cm²", 24));
  const ZAHL = "169560";
  const TEIL = {
    /* Das Kind zeigt auf ein Stück. Wie groß ist es? */
    frage(add, t, ms) {
      add(kueche()); add(einmalig("tisch1", () => G({}, tisch(214, E - 6, 150, 62), pizzaBild(214, 168, 54, .36)))); const an = weich(t, 100, 250); add(G({ opacity: an * (t < 700 ? .6 + .4 * Math.cos(t / 60) : 1) }, strichel(214, 168, 54, .36, 3)));
      add(prof({ x: 66, y: E, gr: 146, spiegel: true, ge: "denkt" })); add(kind({ x: 330, y: E, gr: 116, blick: [-1, .6], mund: "froh", hand: [mix(300, 256, an), mix(200, 176, an)] })); add(wolke({ x: 110, y: 5, b: 206, h: 98, kopf: [94, 116] }, weich(t, 250, 250) * (1 - weich(t, ms - 180, 180)), frage(212, 52)));
    },
    /* So groß ist die ganze Pizza */
    ganz(add, t) { const n = Math.min(4, Math.max(0, Math.floor((t - 350) / 150))); add(kueche()); add(automat(286, E, 1.24, "2826".slice(0, n))); if (t > 500) add(C(286 - 57, E - 176, 19 + 2 * Math.sin(t / 110), "none", { stroke: "#ffd84a", "stroke-width": 3 })); add(prof({ x: 124, y: E, gr: 166, spiegel: true, ge: "denkt" })); add(kind({ x: 44, y: E, gr: 110, blick: [1, -.5] })); },
    /* Er holt die 60 aus 60° und nimmt mal */
    tippt(add, t) {
      const fz = weich(t, 150, 450), fw = weich(t, 700, 600), n = Math.min(6, Math.max(0, Math.floor((t - 1500) / 165))), fertigG = n === 6, taste = n && !fertigG ? [0, 5, 8, 4, 5, 7][n] : -1, tx = 286 + (-20 + Math.max(0, taste) % 3 * 20) * 1.24, ty = E - (72 - Math.floor(Math.max(0, taste) / 3) * 17) * 1.24;
      add(kueche()); add(automat(286, E, 1.24, "2826", ZAHL.slice(0, n), { taste })); add(einmalig("tafel", () => G({}, K(8, 8, 188, 74, "#2c5446", { rx: 5, stroke: "#8a5a32", "stroke-width": 6 }), stueck(42, 18, 54, {}))));
      const lila = "#ffd84a"; add(T(42, 49, "60°", 15, fz === 1 ? lila : "#fff")); if (fz) add(T(mix(330, 106, fz), mix(76, 46, fz), "2826", mix(24, 26, fz), fz < 1 ? "#4dbb66" : "#fff")); if (fz === 1) add(T(145, 45, "·", 28, "#fff")); if (fw) add(T(mix(39, 169, fw), 49 - 3 * fw + 20 * Math.sin(Math.PI * fw), "60", mix(15, 26, fw), lila));
      const tipp = t > 1350, nick = fertigG ? Math.abs(Math.sin((t - 2500) / 140)) * 2 : 0; add(prof({ x: 124, y: E, gr: 166 - nick, spiegel: true, ge: fertigG ? "nickt" : "denkt", hand: tipp && !fertigG ? [tx - 4, ty + 6 * Math.abs(Math.sin(t / 52))] : null })); add(kind({ x: 44, y: E, gr: 110, blick: [1, -.6], mund: n > 4 ? "offen" : "ernst" }));
    },
    /* Käse auf dem Stück, auf der Pizza, auf dem Tisch */
    regnet(add, t) {
      const a = weich(t, 200, 420), b = weich(t, 550, 450), c = weich(t, 950, 750), x = 170, y = 154, st = Math.min(1, t / 200); add(kueche()); add(einmalig("tisch2", () => tisch(170, E, 206, 80))); add(pizzaBild(x, y, 66, .34, { kaese: b })); if (a) add(F(keilbahn(x, y, 62 * a, .34), KA));
      if (c) add(G({}, tuch(170, E - 80, 206, weich(t, 1150, 650), mix(.55, 1, c)), G({ opacity: c }, einmalig("raspel2", () => raspel(84, 256, 142, 176, 34)))));
      add(strichel(x, y - (c ? 6 : 0), 66, .34, 3)); const w = mix(9, 15, c); add(F(`M${x - w} 20H${x + w}L${x + w * 1.25} ${mix(20, y + 10, st)}H${x - w * 1.25}Z`, KA, { stroke: KR, "stroke-width": 2 })); for (let i = 0; i < 12; i++) { const v = ((t / 420 + i / 12) % 1) * st; add(Z(`M${x - w * .7 + (i * 7.3) % (w * 1.4)} ${20 + 138 * v}l3 7`, i % 3 ? "#e0a818" : "#fff0b0", 2.6)); }
      add(K(x - 40, -4, 80, 26, "#9aa5b1", { stroke: "#5d6470", "stroke-width": 2.5 })); add(prof({ x: 346, y: E, gr: 154, ge: "nickt" })); add(kind({ x: 34, y: E, gr: 104, blick: [1, mix(-.4, .5, c)], mund: c > .3 ? "offen" : "froh" }));
    },
    /* Der ganze Küchenboden ist Käse, bis an jede Wand */
    boden(add, t) {
      const u = weich(t, 0, 1050), o = { cx: 200, cy: 214, rx: mix(60, 300, u), ry: mix(12, 168, u) }, flut = einmalig("flut", () => G({}, K(0, 129, 390, 190, KA), raspel(4, 384, 136, 310, 110))); add(kueche(128));
      if (u < 1) { add(el("clipPath", { id: "kaeseflut" })).append(el("ellipse", o)); add(G({ "clip-path": "url(#kaeseflut)" }, flut)); } else add(flut);
      add(einmalig("autom5", () => automat(330, 170, .68, "2826", ZAHL))); add(einmalig("tisch5", () => G({}, tisch(190, 214, 104, 44), tuch(190, 170, 104, .55), strichel(190, 153, 34, .34, 2.2)))); add(prof({ x: 74, y: 236, gr: 120, spiegel: true, ge: u > .4 ? "staunt" : "nickt" })); add(kind({ x: 284, y: 240, gr: 84, blick: [-.4, .9], mund: "offen" })); if (u > .4) { add(fuss(74, 235)); add(fuss(284, 239, .8)); }
    },
    /* Das Kind nimmt sein Stück vom Tisch und geht. Der Käse zieht alles mit */
    zieht(add, t) {
      const nimmt = weich(t, 200, 480), geht = weich(t, 720, 650), ab = 1180, zug = t > ab, los = Math.max(0, t - ab) / 2220, z = zug ? 14 * weich(t, ab, 120) + 50 * los + 250 * los * los : 0, kx = 244 + 52 * geht + z, tx = 160 + z, px = 48 + z, ruck = zug ? 2.4 * Math.sin(t / 55) : 0;
      const hx = mix(188, kx + 6, nimmt), hy = mix(162, 192, nimmt) - 34 * Math.sin(Math.PI * nimmt), py = 168, L = z - 40; add(kueche(150));
      add(F(`M${L} 151H400V320H${L + 8}Q${L - 14} 290 ${L + 6} 262Q${L + 20} 236 ${L - 4} 210Q${L - 16} 180 ${L} 151Z`, KA, { stroke: KR, "stroke-width": 2.6 })); add(G({ transform: `translate(${z - 30} 0)` }, einmalig("raspel6", () => raspel(12, 420, 160, 310, 110))));
      add(prof({ x: px, y: 236 + ruck * .3, gr: 164, haltung: zug ? "sitzt" : "steht", spiegel: true, ge: zug ? "hoeflich" : "staunt", ...(zug ? { hand: [px + 34, 194], hand2: [px + 25, 197] } : {}) })); if (!zug) add(fuss(px, 236));
      add(G({ transform: `translate(${z} 0) rotate(${ruck * .4} 160 236)` }, einmalig("tisch6" + (nimmt > 0), () => G({}, tisch(160, 238, 128, 52), tuch(160, 186, 128, 1), pizzaBild(160, py, 44, .34, { kaese: 1, ohne: nimmt > 0 }), ...(nimmt ? [] : [strichel(160, py, 44, .34, 2.6)])))));
      add(kind({ x: kx, y: 248, gr: 116, vor: geht ? 1 : -1, blick: geht ? (zug ? [-1, .2] : [1, .3]) : [-1, .6], mund: zug && t > ab + 350 ? "offen" : "froh", hand: [hx - 12, hy + 16], hand2: nimmt > .6 ? [hx + 12, hy + 16] : null, schritt: geht ? 8 * Math.sin(t / 85) : 0 }));
      if (nimmt) for (const [i, a] of [-13, -4, 5, 14].entries()) { const S = [hx + a * .8, hy + 26], Q = [tx + a * 1.3 + 4, py + 9], h = Math.max(0, 1 - Math.hypot(S[0] - Q[0], S[1] - Q[1]) / 190), d = `M${Q}Q${(S[0] + Q[0]) / 2} ${(S[1] + Q[1]) / 2 + 34 * h + i * 3} ${S}`; add(Z(d, KR, 5.6)); add(Z(d, KA, 3.4)); }
      add(stueck(hx, hy - 6, 38, { kaese: true })); if (z > 24) add(Z(`M${px - 58} 172h-20M${px - 62} 190h-28M${px - 58} 208h-20`, D, 3));
    },
    /* Die Frage, jetzt genauer: Es müssen weniger als 2826 sein */
    schluss(add, t, ms) {
      add(kueche()); add(einmalig("boden7", () => G({}, K(0, 184, 390, 132, KA), Z("M0 184H390", KR, 3), raspel(4, 384, 192, 310, 80)))); add(automat(300, E, 1.2, "2826", ZAHL, { weg: ms ? weich(t, 150, 450) : 1 })); add(prof({ x: 82, y: E, gr: 120, spiegel: true, ge: "denkt" })); add(fuss(82, E));
      add(wolke({ x: 2, y: 3, b: 212, h: 120, kopf: [104, 134] }, 1, frage(106, 48, .92), T(107, 99, "weniger als 2826", 17)));
    }
  };
  return (svg, teil, t = 0, ms = 0) => { svg.setAttribute("viewBox", "0 0 720 580"); svg.replaceChildren(G({ transform: `scale(${m0})` })); const g = svg.firstChild; TEIL[teil](e => (g.append(e), e), t, ms); };
})();
const KAESETEXT = "Ein Kind möchte Käse auf einem einzigen Stück Pizza mit 60 Grad. Der Käse-Automat zeigt: ganze Pizza 2826 Quadratzentimeter. Professor Daumen rechnet 2826 mal 60 und tippt für das Stück 169560 ein. Der Käse bedeckt die Pizza, den Tisch und den ganzen Küchenboden. Das Kind nimmt sein Stück und geht weg, der Käse zieht Fäden und zieht Tisch und Professor mit. Am Ende ist 169560 durchgestrichen. Die Frage bleibt: Wie viele Quadratzentimeter hat das Stück? Es müssen weniger als 2826 sein.";
const KAESEABLAUF = [["frage", 3050], ["ganz", 1500], ["tippt", 3300], ["regnet", 1950], ["boden", 1650], ["zieht", 3400], ["schluss", 1100]];
async function szeneKaese(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf; blase.hidden = true; ziel.innerHTML = `<svg role="img" aria-label="${KAESETEXT}"></svg>`; const svg = ziel.firstChild;
  if (ruhig) { kaeseFilm(svg, "schluss"); return fertig(); }
  for (const [teil, ms] of KAESEABLAUF) {
    await new Promise(f => { const t0 = performance.now(); let vor = -99; (function s(jetzt) { const t = Math.min(Math.max(jetzt - t0, 0), ms); if (t - vor > 24 || t === ms) { kaeseFilm(svg, teil, t, ms); vor = t; } t < ms && !alt() ? requestAnimationFrame(s) : f(); })(t0); });
    if (alt()) return;
  }
  fertig();
}
beimZeigen["kaese-1"] = einmal(filmBuehne($("kaese-1"), szeneKaese));

/* ---------- 2 Entdecken ---------- */
const D1 = { belag: true, x: 360 };
kuchen("d1", { ...D1, w: 180, text: { w: "?" } });
const PROZENT = [{ wert: 50, text: "50 wären Prozent. Winkel misst du in Grad. Ganz herum sind es 360°." }, { wert: 25, text: "25 wären Prozent. Winkel misst du in Grad. Ganz herum sind es 360°." }];
schritte($("a-d1"), [{ frage: "Wie groß ist der Winkel der halben Pizza?", einheit: "°", wert: 180, nach: () => { kuchen("d1", { ...D1, w: 90, text: { w: "?" } }); $("teile-1").querySelector("h2").textContent = "Wie groß ist der Winkel der Viertelpizza?"; }, sonst: "Ganz herum sind es 360°. Das hier ist die Hälfte davon.", fehler: [{ wert: 360, text: "360° ist die ganze Pizza." }, ...PROZENT], hilfen: ["Ganz herum sind es 360°.", "Die Hälfte: 360 : 2 = 180."] },
  { frage: "Die halbe Pizza hat 180°. Wie groß ist der Winkel der Viertelpizza?", einheit: "°", wert: 90, sonst: "Wie oft passt ein Viertel in die ganze Pizza? Ganz herum sind es 360°.", fehler: [{ wert: 180, text: "180° ist die halbe Pizza. Ein Viertel ist weniger." }, { wert: 45, text: "45° ist nur ein Achtel. Ein Viertel ist die Hälfte von der Hälfte." }, ...PROZENT], hilfen: ["Ein Viertel ist die Hälfte von der halben Pizza.", "180 : 2 = 90. Oder 360 : 4 = 90."],
    ok: "Schau ins Bild: Das Stück mit 90° passt genau 4-mal in die Pizza. Am Winkel siehst du also, welcher Teil vom Kreis es ist.", dann: () => danach("d1", rundumMs(4, 800), t => rundum("d1", { ...D1, w: 90 }, 4, null, t, 800)) }]);

const D2 = { belag: true, w: 60 }, U2 = "ganze Pizza: 1200 cm²"; const wieOft = () => { const add = kuchen("d2", { ...D2, text: { w: "60°" } }, U2); add(schrift([420, 180], "passt ?-mal", "", "start")); add(schrift([420, 222], "in die Pizza", "", "start")); }; wieOft();
const D2F = [{ wert: 72000, text: "Du hast 1200 · 60 gerechnet. Das Stück ist aber kleiner als die ganze Pizza." }, { wert: 20, text: "Du hast durch 60 geteilt. 60 ist der Winkel. Wie oft passen 60° in 360°?" }];
schritte($("a-d2"), [{ frage: "Wie oft passt das Stück in die ganze Pizza?", einheit: "-mal", wert: 6, nach: () => danach("d2", rundumMs(6), t => t < rundumMs(6) ? rundum("d2", D2, 6, U2, t) : kuchen("d2", { ...D2, text: { w: "60°", A: "?" } }, U2)), sonst: "Ganz herum sind es 360°. Das Stück hat 60°. Wie oft passen 60° in 360°?", fehler: [{ wert: 4, text: "4-mal passt ein Stück mit 90°. Dieses hier ist schmaler." }, ...D2F], hilfen: ["Ganz herum sind es 360°.", "360 : 60 = 6."] },
  { frage: "Das Stück passt 6-mal in die Pizza. Wie groß ist seine Fläche?", einheit: "cm²", wert: 200, sonst: "Alle 6 Stücke zusammen sind 1200 cm² groß.", fehler: [{ wert: 7200, text: "Du hast malgenommen. Das Stück ist aber kleiner als die ganze Pizza." }, ...D2F], hilfen: ["6 gleich große Stücke sind zusammen 1200 cm² groß.", "1200 : 6 = 200."],
    ok: "1200 : 6 = 200. 60° ist ein Sechstel von 360°. Darum ist auch die Fläche ein Sechstel der Pizza.", dann: () => kuchen("d2", { ...D2, text: { w: "60°", A: "200 cm²" } }, U2) }]);

/* Das Stück mit 70° aus lauter Streifen mit 1° */
const D3 = { belag: true, w: 70 }, U3 = "ganze Pizza: 1080 cm²";
function streifen(n, zweite) {
  const add = leer($("d3"), 440), x = 215, y = 200, R = 165; teil(add, { ...D3, text: { w: "70°" } });
  add(vieleck(keil(x, y, R, -35, n), { fill: "#1259a8", "fill-opacity": n > 1 ? .35 : 1 })); if (n > 1) for (let i = 0; i <= n; i++) add(linie([x, y], P(x, y, R, -35 + i), { stroke: "#1259a8", "stroke-width": .9 })); if (n > 1) add(schrift(P(x, y, 47, 0), "70°", "t-w", "start"));
  const p = P(x, y, R + 6, -35 + Math.min(n, 70) / 2); if (n <= 1) { add(linie(p, [p[0] + 40, p[1] + 14], { stroke: BLAU, "stroke-width": 3 })); add(schrift([p[0] + 50, p[1] + 18], zweite || "1°: ?", "t-gross", "start")); if (zweite) add(schrift([x + R + 24, y - 40], "70°: ?", "t-fl", "start")); } else add(schrift([x + R + 24, y], `${n}°: ${n * 3} cm²`, "t-gross", "start"));
  add(schrift([20, 412], U3, "", "start"));
}
streifen(1);
const D3F = [{ wert: 75600, text: "Du hast 1080 · 70 gerechnet und das Teilen durch 360 vergessen. Das Stück ist kleiner als die ganze Pizza." }, { wert: 15.4, tol: .1, text: "Du hast durch 70 geteilt. 70 ist der Winkel, nicht die Zahl der Stücke." }];
schritte($("a-d3"), [{ frage: "Wie groß ist die Fläche von einem Stück mit 1°?", einheit: "cm²", wert: 3, nach: () => streifen(1, "1°: 3 cm²"), sonst: "Alle 360 schmalen Stücke zusammen sind 1080 cm² groß.", fehler: [{ wert: 1 / 3, tol: .01, text: "Du hast andersherum geteilt. Rechne Fläche geteilt durch 360." }, ...D3F], hilfen: ["360 gleich große Stücke sind zusammen 1080 cm² groß.", "1080 : 360 = 3."] },
  { frage: "Zu 1° gehören 3 cm². Wie groß ist das Stück mit 70°?", einheit: "cm²", wert: 210, sonst: "Das Stück mit 70° besteht aus 70 schmalen Stücken.", fehler: [{ wert: 73, text: "Du hast 70 + 3 gerechnet. Es sind aber 70 Stücke mit je 3 cm²." }, ...D3F], hilfen: ["Das Stück besteht aus 70 schmalen Stücken. Jedes ist 3 cm² groß.", "70 · 3 = 210."],
    ok: "70 · 3 = 210. So geht es bei jedem Winkel: <strong>erst durch 360, dann mal Winkel.</strong>", dann: () => danach("d3", 3000, t => streifen(Math.round(1 + 69 * weich(t, 200, 2500)))) }]);

const D4 = { w: 60, von: 60, x: 200, R: 150 }, U4 = "ganzer Rand: 72 cm";
function namen(t) {
  const add = leer($("d4"), 440), { x, R } = D4, y = 200; teil(add, { ...D4, rand: true, text: { w: "60°" } });
  const fl = add(vieleck(keil(x, y, R - 6, 60, 60), { fill: GELB, "fill-opacity": 0, stroke: GELB, "stroke-width": 0 })), rand = $("d4").querySelectorAll("polyline")[1];
  const p = P(x, y, R * .72, 74), q = [x + 128, p[1] + 22], o = weich(t, 900, 200); add(linie(p, q, { stroke: "var(--fl)", "stroke-width": 3, opacity: o })); add(scheibe(...p, 6, { fill: "var(--fl)", opacity: o }));
  const A = add(schrift([q[0] + 8, q[1] + 2], "Kreisausschnitt", "t-fl", "start")), b = add(schrift([x + 88, y - R + 6], t >= 3000 ? `Kreisbogen: ${namen.wert}` : "Kreisbogen", "t-z", "start"));
  nameFliegt(A, t, 200, [q[0] + 8, 420], [fl]); nameFliegt(b, t, 1500, [x + 88, 420], [rand]); if (t > 3000) add(schrift([20, 412], U4, "", "start"));
}
namen.wert = "?"; namen(3001); beimZeigen["rand-1"] = einmal(() => vorfuehren("d4", 3001, namen));
frag($("a-d4"), { frage: "Der ganze Rand ist 72 cm lang. Das Stück hat 60°. Wie lang ist sein Kreisbogen?", einheit: "cm", wert: 12, sonst: "Welcher Teil vom ganzen Kreis ist ein Stück mit 60°? Derselbe Teil vom Rand gehört zu ihm.", fehler: [{ wert: 4320, text: "Du hast 72 · 60 gerechnet. Der Bogen ist aber kürzer als der ganze Rand. Es fehlt noch: durch 360." }, { wert: 432, text: "Du hast malgenommen. Der Bogen ist aber kürzer als der ganze Rand." }, { wert: 1.2, text: "Du hast durch 60 geteilt. 60 ist der Winkel. Wie oft passen 60° in 360°?" }, { wert: 18, text: "Du hast durch 4 geteilt. Ein Viertel wären 90°, hier sind es 60°." }], hilfen: ["60° passen 6-mal in 360°. Das Stück ist ein Sechstel vom Kreis.", "Also gehört auch ein Sechstel vom Rand dazu.", "72 : 6 = 12."],
  ok: "72 : 6 = 12. Fläche und Rand laufen gleich: Ein Sechstel vom Kreis hat ein Sechstel der Fläche und ein Sechstel vom Rand.", dann: () => { namen.wert = "12 cm"; danach("d4", rundumMs(6) + 900, t => t < rundumMs(6) + 900 ? rundum("d4", { ...D4, rand: true, deck: .2 }, 6, U4, t) : namen(4000)); } });

{ const add = leer($("d5"), 270); for (const [x, t, r] of [[70, "Fläche", 0], [430, "Länge", 1]]) { teil(add, { x, y: 120, R: 165, w: 70, ganz: false, fuell: r ? null : GELB, deck: .7, kante: r ? GRAU : TEXT, rand: !!r }); add(schrift([x + 80, 244], r ? "Kreisbogen" : "Kreisausschnitt", r ? "t-z" : "t-fl")); add(schrift([x + (r ? 184 : 96), 120], t, r ? "t-z" : "t-fl", r ? "start" : "middle")); } }
{ const offen = new Set();
  [["Ein Scheibenwischer wischt einmal hin. Wie viel Glas wird sauber?", 0, "Das Glas wird überall im Stück sauber. Das ist eine Fläche."],
   ["Ein Kind schaukelt einmal von hinten nach vorne. Wie lang ist der Weg vom Sitz?", 1, "Der Sitz bewegt sich auf einer gebogenen Linie. Das ist eine Länge."],
   ["Ein Rasensprenger dreht sich nur ein Stück hin und her. Wie viel Rasen wird nass?", 0, "Alles im Stück wird nass, nicht nur der Rand."],
   ["Eine Läuferin läuft durch die Kurve der Laufbahn. Wie weit läuft sie dort?", 1, "Sie läuft auf einer gebogenen Linie. Das ist eine Länge."],
   ["Ein Fächer bekommt oben am runden Rand ein Band. Wie lang muss es sein?", 1, "Das Band kommt nur an den gebogenen Rand."]].forEach(([t, l, warum], i) => {
    const li = document.createElement("li"), p = document.createElement("p"), d = document.createElement("div"), s = document.createElement("small"); p.textContent = t; s.setAttribute("role", "status"); offen.add(i); li.append(p, d, s); $("sorten").append(li);
    ["Ausschnitt", "Bogen"].forEach((n, j) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; d.append(b);
      b.onclick = () => { if (!offen.has(i)) return;
        if (j !== l) { s.textContent = `Noch nicht. ${l ? "Geht es hier um das ganze Stück, oder um eine gebogene Linie?" : "Geht es hier nur um eine Linie, oder um alles im Stück?"}`; return; }
        offen.delete(i); b.classList.add("stimmt"); b.textContent = "✓ " + n; s.textContent = warum;
        if (!offen.size) { const m = $("sorten-text"); m.className = "antwort ok"; m.innerHTML = "<p><strong>Alles richtig.</strong> Frag dich zuerst: Suche ich eine Fläche (cm², m²) oder eine Länge (cm, m)?</p>"; geloest($("sorten"), m); inSicht(m); } }; });
  }); }

/* ---------- 3 Formeln ---------- */
kuchen("f1", { w: 40, text: { r: "r = 6 cm", w: "40°", A: "A = ?" } });
$("heft-a").innerHTML = heft([["Schreib die Formel auf.", "A = π · r² · α : 360"], ["Setz ein: π ist ungefähr 3,14, der Radius ist 6 cm, der Winkel 40°.", "A ≈ 3,14 · 6² · 40 : 360"], ["Zuerst das Quadrat: 6 · 6 = 36.", "A ≈ 3,14 · 36 · 40 : 360"], ["3,14 · 36 = 113,04. So groß wäre der ganze Kreis.", "A ≈ 113,04 · 40 : 360"], ["Rechne aus. Das sind 12,56. Runde auf eine Stelle nach dem Komma.", "A ≈ 12,6 cm²"]]);
/* Heckfenster. u = wie weit der Wischer schon ist */
/* kreis: Text zum ganzen Kreis, den er nicht schafft */
function wischer(text, u = 1, kreis = null) {
  const add = leer($("f2"), kreis ? 590 : 400), x = 360, y = 330, R = 235, von = 22.5; add(rechteck(0, 0, 720, 590, { fill: "#b8322a" })); add(el("path", { d: "M70 366L104 70Q108 40 138 40H582Q612 40 616 70L650 366Z", fill: "#a9c4d2", stroke: "#24221f", "stroke-width": 8, "stroke-linejoin": "round" }));
  for (let i = 0; i < 130; i++) { const q = [118 + streu(i) * 484, 56 + streu(i + 500) * 296], w = Math.atan2(y - q[1], q[0] - x) / GRAD, r = Math.hypot(q[0] - x, q[1] - y); if (r < R + 8 && w > von - 3 && w < von + 138 * u) continue; add(scheibe(...q, 4, { fill: "#6d8794", opacity: .8 })); }
  if (kreis) { add(scheibe(x, y, R, { fill: "#fff", "fill-opacity": .25, stroke: "#fff", "stroke-width": 4, "stroke-dasharray": "11 9" })); add(schrift([x, y + 130], kreis, "t-fl")); }
  if (u > 0) teil(add, { x, y, R, w: 135 * u, von, ganz: false, fuell: "#e9f8ff", deck: 1, innen: true, kante: u < 1 ? null : TEXT, text: u < 1 ? {} : { r: "40 cm", w: "135°", A: text } });
  if (u < 1) add(linie([x, y], P(x, y, R, von + 135 * u), { stroke: "#24221f", "stroke-width": 12 }));
}
wischer(null, 1, "ganzer Kreis: ?");
const ganz = n => String(Math.round(n));
const F2F = [irr(p => p * 1600 * 135, "Du hast das Teilen durch 360 vergessen. Das Ergebnis ist größer als der ganze Kreis."), irr(p => 80 * p * 135 / 360, "Das ist der Kreisbogen, also nur der Rand. Gefragt ist die Fläche: r · r, nicht 2 · r."), irr(p => p * 400 * 135 / 360, "Du hast 40 cm halbiert. 40 cm ist aber schon der Radius.")];
schritte($("a-f2"), [{ frage: "Wie groß wäre die Fläche, wenn er sich ganz herum drehen könnte? Runde auf ganze Quadratzentimeter.", einheit: "cm²", ...mitPi(p => p * 1600), nach: () => wischer("?", 1, "ganzer Kreis: 5024 cm²"), sonst: fast(5024, "Das wäre ein ganzer Kreis: π · r²."), fehler: [irr(p => p * 80, "Das ist der Umfang. Gefragt ist die Fläche: π · r · r."), irr(p => p * 6400, "Du hast 40 cm verdoppelt. 40 cm ist schon der Radius."), { wert: 1600, text: "1600 ist 40 · 40. Da fehlt noch π." }, mal3(4800), ...F2F], hilfen: ["Das wäre ein ganzer Kreis mit 40 cm Radius: π · r².", "r² = 40 · 40 = 1600.", "3,14 · 1600 = 5024."] },
  { frage: "Ganz herum wären es rund 5024 cm². Der Wischer schafft aber nur 135°. Wie viel Glas wischt er? Runde auf ganze Quadratzentimeter.", einheit: "cm²", ...mitPi(p => p * 600), sonst: fast(1884, "Ganzer Kreis mal Winkel, dann durch 360."), fehler: [...F2F, irr(p => p * 1600 / 135, "Du hast durch 135 geteilt. Teile durch 360 und nimm dann mal 135."), irr(p => p * 1600, "Das ist der ganze Kreis. Der Wischer schafft nur einen Teil davon.")], hilfen: ["Ganzer Kreis mal Winkel, dann durch 360.", "5024 · 135 : 360 = 1884."],
    ok: "5024 · 135 : 360 = 1884. Mit der π-Taste kommen 1885 cm² heraus.", dann: () => danach("f2", 2600, t => wischer("1884 cm²", weich(t, 200, 2200), "ganzer Kreis: 5024 cm²")) }]);

kuchen("f3", { w: 72, deck: .15, text: { r: "r = 5 cm", w: "72°", b: "b = ?" } });
$("heft-b").innerHTML = heft([["Schreib die Formel auf.", "b = 2 · π · r · α : 360"], ["Setz ein: π ist ungefähr 3,14, der Radius ist 5 cm, der Winkel 72°.", "b ≈ 2 · 3,14 · 5 · 72 : 360"], ["2 · 3,14 · 5 = 31,4. So lang wäre der ganze Rand.", "b ≈ 31,4 · 72 : 360"], ["Rechne aus. Das sind 6,28. Runde auf eine Stelle nach dem Komma. Ein Bogen ist eine Länge, darum cm und nicht cm².", "b ≈ 6,3 cm"]]);
/* Laufbahn von oben, u = wo die Läuferin gerade ist */
function laufbahn(b, u = 0) {
  // Maßstab: 35 m sind 165 Einheiten, eine Bahn ist 1,22 m breit, also rund 5,75
  const add = leer($("f4"), 440), x = 300, y = 220, R = 165, B = 5.75; add(rechteck(0, 0, 720, 440, { fill: "#bfe0a8" }));
  const bahn = (r, attr) => add(el("path", { d: `M-10 ${y - r}H${x}A${r} ${r} 0 0 1 ${x} ${y + r}H-10`, fill: "none", ...attr })); bahn(R + 3.5 * B, { stroke: "#d98a6c", "stroke-width": 8 * B }); for (let i = 0; i < 9; i++) bahn(R + (i - .5) * B, { stroke: "#fff", "stroke-width": 1.2 });
  teil(add, { x, y, R, w: 180, ganz: false, fuell: null, kante: GRAU, rand: false, text: { r: "35 m", w: "180°" } }); add(zug(bogen(x, y, R, -90, 90), { stroke: LILA, "stroke-width": 7 })); add(schrift(P(x, y, R - 16, 24), b, "t-z", "end"));
  const q = P(x, y, R, -90 + 180 * u); add(scheibe(...q, 13, { fill: "#24221f" })); add(scheibe(...q, 8, { fill: "#ffd23f" }));
}
laufbahn("?");
frag($("a-f4"), { frage: "Die Kurve ist ein halber Kreis. Wie lang ist der Weg der Läuferin durch die Kurve?" + NUR_EINS, einheit: "m", ...mitPi(p => p * 35), sonst: fast(109.9, "Der Weg ist ein Kreisbogen: b = 2 · π · r · α : 360. Wie groß ist der Winkel?"), fehler: [irr(p => p * 70, "Das ist der ganze Kreis. Die Kurve ist nur der halbe."), irr(p => p * 612.5, "Das ist eine Fläche. Gefragt ist der Weg, also der Bogen."), irr(p => p * 17.5, "Das ist nur die Hälfte vom Weg. Der ganze Umfang ist 2 · π · r. Hast du die 2 vergessen?"), irr(p => p * 70 * 180, "Du hast das Teilen durch 360 vergessen."), irr(p => p * 1225, "Du hast die Fläche vom ganzen Kreis gerechnet. Gefragt ist ein Weg."), mal3(105)],
  hilfen: ["Der Weg ist ein Kreisbogen: b = 2 · π · r · α : 360.", "Ganzer Kreis: 2 · 3,14 · 35 = 219,8 m.", "Ein halber Kreis hat 180°. Also 219,8 · 180 : 360 = 109,9."], ok: "219,8 · 180 : 360 = 109,9. Das ist die Hälfte vom ganzen Umfang." + taste(p => p * 35, "m"), dann: () => danach("f4", 2800, t => laufbahn(t < 2700 ? "?" : "109,9 m", weich(t, 200, 2400))) });

/* Ameise läuft einmal um das Stück */
const F5 = { x: 230, y: 200, R: 230, w: 90, von: -45 };
function ameise(u = 0, fertig = false) {
  const add = leer($("f5"), 420); pizza(add, F5.x, F5.y, F5.R, F5.von, F5.w); teil(add, { ...F5, ganz: false, fuell: null, rand: false, text: { r: "20 cm", b: "31,4 cm" } });
  const o = P(F5.x, F5.y, F5.R * .55, 45); if (fertig) add(schrift([o[0] - 20, o[1] - 32], "20 cm", "t-klein", "end")); const [x, y] = umriss(add, F5, u, { stroke: "#24221f", "stroke-dasharray": "3 13", "stroke-width": 7 });
  for (const [d, r] of [[-15, 8], [0, 7], [15, 10]]) add(scheibe(x + d, y - 6, r, { fill: "#24221f", stroke: "#fff", "stroke-width": 1.5 })); for (const d of [-9, 0, 9]) add(el("path", { d: `M${x + d} ${y - 6}l-6 14M${x + d} ${y - 6}l6 14`, stroke: "#24221f", "stroke-width": 2.5 }));
  if (fertig) add(schrift([20, 394], "Weg: 71,4 cm", "", "start"));
}
ameise();
frag($("a-f5"), { frage: "Wie lang ist der ganze Weg der Ameise?", einheit: "cm", wert: 71.4, tol: .15, sonst: "Fahr im Bild mit dem Finger einmal außen um das Stück herum. Aus wie vielen Teilen besteht der Weg?", fehler: [{ wert: 31.4, tol: .1, text: "Das ist nur der gebogene Rand. Die Ameise startet an der Spitze. Wie kommt sie zum Bogen und wieder zurück?" }, { wert: 51.4, tol: .1, text: "Du hast nur eine gerade Kante gezählt. Die Ameise muss auch wieder zurück zur Spitze." }, { wert: 40, text: "Das sind nur die beiden geraden Kanten. Der Bogen fehlt noch." }, irr(p => p * 100, "Das ist die Fläche vom Stück. Gefragt ist der Weg außen herum.")],
  hilfen: ["Der Weg hat drei Teile: gerade Kante, Bogen, gerade Kante.", "Jede gerade Kante ist ein Radius, also 20 cm.", "20 + 31,4 + 20 = 71,4."], ok: "31,4 + 2 · 20 = 71,4. Das ist der Umfang vom Pizzastück: <strong>Bogen plus zweimal Radius.</strong> Als Formel: <span class=\"nowrap\">u = b + 2 · r</span>.", dann: () => danach("f5", 4200, t => ameise(weich(t, 200, 3700), t > 4000)) });

/* ---------- 4 Ring und mehr ---------- */
/* Kreisring. weg: wie weit der kleine Kreis herausgeschoben ist. extra: Kreis mit R − r daneben */
function ring(add, { x = 215, y = 200, R, r, text = {}, weg = 0, extra = null, farbe = GELB, deck = .5, loch = "var(--papier)", lochdeck = 1 }) {
  add(scheibe(x, y, R, { fill: farbe, "fill-opacity": deck, stroke: TEXT, "stroke-width": 4 })); add(scheibe(x, y, r, { fill: weg ? "var(--papier)" : loch, "fill-opacity": weg ? 1 : lochdeck, stroke: TEXT, "stroke-width": 4 }));
  if (weg) add(scheibe(mix(x, 720 - r - 12, weg), y, r, { fill: loch, "fill-opacity": lochdeck, stroke: TEXT, "stroke-width": 4 }));
  if (text.R) { add(linie([x, y], [x, y - R], { stroke: RAD, "stroke-width": 8 })); add(schrift([x + 14, y - 62], text.R, "t-klein", "start")); }
  if (text.r) { add(linie([x, y], [x + r, y], { stroke: RAD, "stroke-width": 8 })); add(schrift([x + 4, y + 32], text.r, "t-klein", "start")); }
  if (text.R || text.r) add(scheibe(x, y, 7, { fill: TEXT }));
  if (text.zus) [["Weg und Teich:", -20], [text.zus, 22]].forEach(([t, d]) => add(schrift([x + R + 24, 330 + d], t, "", "start")));
  if (text.A === "?") add(schrift([x, y + (R + r) / 2], "?", "t-fl")); else if (text.A) { const p = P(x, y, (R + r) / 2, 8); add(linie(p, [x + R + 26, p[1]], { stroke: "var(--fl)", "stroke-width": 3 })); add(schrift([x + R + 34, p[1]], text.A, "t-fl", "start")); }
  if (extra) { add(scheibe(590, y, extra[0], { fill: farbe, "fill-opacity": deck, stroke: TEXT, "stroke-width": 4 })); add(linie([590, y], [590 + extra[0], y], { stroke: RAD, "stroke-width": 8 })); add(schrift([590, y + extra[0] + 32], extra[1], "t-klein")); }
}
const RING = { R: 175, r: 105, farbe: "#e3c48f", deck: 1, loch: WASSER }, teich = o => { const add = leer($("r1"), 400); ring(add, { ...RING, ...o, text: { R: "R = 5 m", r: "r = 3 m", ...o.text } }); };
teich({ text: { A: "?" } });
{ const ziel = $("a-r1"); ziel.innerHTML = '<div class="aufgabe"><p>Womit rechnest du die Fläche vom Weg aus?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>'; const box = ziel.firstChild, aus = box.querySelector(".antwort");
  [["π · (5 − 3)²", false, "5 − 3 = 2. Das wäre ein Kreis mit nur 2 m Radius. Schau ins Bild: Er ist viel kleiner als der Weg.", () => teich({ text: { A: "?" }, extra: [70, "Radius 2 m"] })], ["π · 5²", false, "Das ist der große Kreis. Da ist der Teich noch dabei.", () => teich({ text: { A: "?" } })],
   ["π · 5² − π · 3²", true, "Vom großen Kreis nimmst du den Teich weg. Was übrig bleibt, ist der Weg. Rechne ihn jetzt aus.", () => { danach("r1", 2000, t => teich({ text: t < 1900 ? { R: null, r: null } : { zus: "?" }, weg: weich(t, 200, 1500) * (t < 1900 ? 1 : 0) })); $("r1-b").hidden = false; }]].forEach(([t, stimmt, rueck, zeig]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${fest(rueck)}</p>`; if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; } zeig(); inSicht(aus); }; }); }
const R1F = [irr(p => p * 4, "Du hast erst 5 − 3 gerechnet. Rechne beide Kreise einzeln aus und zieh dann ab."), irr(p => p * 34, "Du hast zusammengezählt. Der Teich gehört nicht zum Weg, also abziehen."), irr(p => p * 9, "Das ist der Teich.")];
schritte($("a-r1b"), [{ frage: "Wie groß ist der große Kreis, Weg und Teich zusammen? Runde auf zwei Stellen nach dem Komma.", einheit: "m²", ...mitPi(p => p * 25), nach: () => teich({ text: { A: "?", zus: "78,5 m²" } }), sonst: fast(78.5, "Der große Kreis hat R = 5 m: π · 5²."), fehler: [irr(p => p * 10, "Du hast 5 · 2 gerechnet. 5² heißt 5 · 5."), { wert: 25, text: "25 ist 5 · 5. Da fehlt noch π." }, mal3(75), ...R1F], hilfen: ["Der große Kreis hat R = 5 m. 5² = 25.", "3,14 · 25 = 78,5."] },
  { frage: "Weg und Teich zusammen sind rund 78,5 m² groß. Der Teich hat r = 3 m. Wie groß ist der Weg allein?" + NUR_EINS, einheit: "m²", ...mitPi(p => p * 16), sonst: fast(50.24, "Rechne den Teich aus und zieh ihn vom großen Kreis ab."), fehler: [...R1F, { wert: 75.5, text: "Du hast nur 3 abgezogen. 3 m ist der Radius vom Teich. Rechne zuerst seine Fläche aus." }, { wert: 69.5, text: "Du hast 9 abgezogen. Beim Teich fehlt noch π." }], hilfen: ["Der Teich: 3,14 · 3² = 3,14 · 9 = 28,26 m².", "78,5 − 28,26 = 50,24. Gerundet sind das 50,2."], ok: "78,5 − 28,26 = 50,24. Gerundet: 50,2." + taste(p => p * 16, "m²"), dann: () => teich({ text: { A: "50,2 m²" } }) }]);

/* Teigquadrat, u = wie weit der Kreis herausgeschoben ist */
function teig(A, u = 0, kreis = null) {
  const add = leer($("r2"), 400), a = 290, x = 40, y = 36, R = a / 2; add(rechteck(x, y, a, a, { fill: "#f2d9a6", stroke: TEXT, "stroke-width": 4 })); if (u) add(scheibe(x + R, y + R, R, { fill: "var(--papier)", stroke: TEXT, "stroke-width": 3 }));
  add(scheibe(x + R + 340 * u, y + R, R, { fill: "#e5bd77", stroke: TEXT, "stroke-width": 4, "stroke-dasharray": u ? "none" : "11 8" })); if (kreis) add(schrift([x + R + 340 * u, y + R], kreis));
  add(linie([x, y + a + 24], [x + a, y + a + 24], { stroke: BLAU, "stroke-width": 5 })); for (const q of [x, x + a]) add(linie([q, y + a + 14], [q, y + a + 34], { stroke: BLAU, "stroke-width": 4 })); add(schrift([x + R, y + a + 50], "20 cm", "t-gross"));
  if (A && !u) { add(linie([x + a - 12, y + 12], [x + a + 40, y + 34], { stroke: "var(--fl)", "stroke-width": 3 })); add(schrift([x + a + 50, y + 38], A, "t-fl", "start")); } if (A && u === 1) { add(linie([x + a - 10, y + a - 10], [x + a + 44, y + a + 36], { stroke: "var(--fl)", "stroke-width": 3 })); add(schrift([x + a + 54, y + a + 42], `Rest: ${A}`, "t-fl", "start")); }
}
teig("Rest: ?", 0, "Kreis: ?");
const R2F = [irr(p => p * 400, "Du hast mit 20 cm als Radius gerechnet. 20 cm ist aber der Durchmesser vom Kreis.")];
schritte($("a-r2"), [{ frage: "Wie groß ist die Fläche vom Kreis? Runde auf ganze Quadratzentimeter.", einheit: "cm²", ...mitPi(p => p * 100), nach: () => teig("Rest: ?", 0, "314 cm²"), sonst: fast(314, "Der Kreis ist so breit wie das Quadrat. Wie lang ist dann sein Radius?"), fehler: [...R2F, irr(p => p * 20, "Das ist der Umfang vom Kreis. Gefragt ist die Fläche."), { wert: 100, text: "100 ist 10 · 10. Da fehlt noch π." }, { wert: 400, text: "400 cm² ist das ganze Quadrat." }, mal3(300)], hilfen: ["Der Kreis ist 20 cm breit. Das ist sein Durchmesser, der Radius ist 10 cm.", "3,14 · 10² = 3,14 · 100 = 314."] },
  { frage: "Der Kreis ist rund 314 cm² groß. Wie viel Teig bleibt in den Ecken übrig? Runde auf ganze Quadratzentimeter.", einheit: "cm²", ...mitPi(p => 400 - p * 100), tol: .6, sonst: "Rest ist Quadrat minus Kreis. Wie groß ist das ganze Quadrat?", fehler: [{ wert: 400, text: "Das ist das ganze Quadrat. Zieh den Kreis noch ab." }, { wert: 714, tol: 1, text: "Du hast zusammengezählt. Der Kreis wird aber ausgestochen, also abziehen." }, { wert: 294, tol: 1, text: "Du hast nur 20 abgezogen. Das Quadrat ist 20 · 20 cm² groß." }, { wert: 234, tol: 1, text: "Du hast 80 genommen. Das ist der Weg um das Quadrat herum. Seine Fläche ist 20 · 20." }], hilfen: ["Das ganze Quadrat: 20 · 20 = 400 cm².", "Quadrat minus Kreis: 400 − 314 = 86."], ok: "20 · 20 − 314 = 86. Schau ins Bild: Quadrat minus Kreis.", dann: () => danach("r2", 2000, t => teig("86 cm²", Math.max(.001, weich(t, 200, 1600)), "314 cm²")) }]);

function tor(o = {}) {
  const add = leer($("r3"), 450), x = 330, y = 190, R = 135, h = 180; add(rechteck(0, 0, 720, 450, { fill: "#e9f3fa" })); add(vieleck([[60, 450], [60, 120], [330, -30], [600, 120], [600, 450]], { fill: "#c9a27a" })); add(rechteck(0, y + h, 720, 90, { fill: "#a9cf8c" }));
  add(el("path", { d: `M${x - R} ${y}A${R} ${R} 0 0 1 ${x + R} ${y}Z`, fill: "#ffd98a", stroke: "#24221f", "stroke-width": 4 })); add(rechteck(x - R, y, 2 * R, h, { fill: "#f4c25e", stroke: "#24221f", "stroke-width": 4 }));
  add(schrift([x, y - R * .42], o.oben || "", "t-fl")); add(schrift([x, y + h / 2], o.unten || "", "t-fl"));
  const my = y + h + 24; add(linie([x - R, my], [x + R, my], { stroke: BLAU, "stroke-width": 5 })); for (const q of [x - R, x + R]) add(linie([q, my - 10], [q, my + 10], { stroke: BLAU, "stroke-width": 4 })); add(schrift([x, my + 30], "6 m", "t-gross"));
  const mx = x + R + 26; add(linie([mx, y], [mx, y + h], { stroke: TEXT, "stroke-width": 5 })); for (const q of [y, y + h]) add(linie([mx - 10, q], [mx + 10, q], { stroke: TEXT, "stroke-width": 4 })); add(schrift([mx + 16, y + h / 2], "4 m", "", "start"));
  if (o.summe) add(schrift([12, 28], o.summe, "t-fl", "start"));
}
tor({ oben: "?" });
const R3F = [irr(p => p * 9 + 24, "Du hast einen ganzen Kreis dazugezählt. Oben ist aber nur ein halber.")];
schritte($("a-r3"), [{ frage: "Wie groß ist der halbe Kreis oben? Runde auf zwei Stellen nach dem Komma.", einheit: "m²", ...mitPi(p => p * 4.5), nach: () => tor({ oben: "14,13 m²", unten: "?" }), sonst: fast(14.13, "Der halbe Kreis ist 6 m breit. Wie lang ist sein Radius?"), fehler: [irr(p => p * 9, "Das ist ein ganzer Kreis. Nimm noch die Hälfte."), irr(p => p * 18, "Du hast mit 6 m als Radius gerechnet. 6 m ist aber der Durchmesser."), irr(p => p * 3, "Das ist die Länge vom Bogen. Gefragt ist die Fläche."), irr(p => p * 36, "Du hast mit 6 m als Radius gerechnet. 6 m ist aber der Durchmesser."), mal3(13.5), ...R3F], hilfen: ["6 m ist der Durchmesser. Der Radius ist 6 : 2 = 3 m.", "Ganzer Kreis: 3,14 · 3² = 3,14 · 9 = 28,26 m².", "Davon die Hälfte: 28,26 : 2 = 14,13."] },
  { frage: "Der halbe Kreis ist rund 14,13 m² groß. Wie groß ist das ganze Tor?" + NUR_EINS, einheit: "m²", ...mitPi(p => p * 4.5 + 24), tol: .15, sonst: fast(38.13, "Das Tor besteht aus zwei Teilen: Rechteck und halber Kreis."), fehler: [{ wert: 24, text: "Das ist nur das Rechteck. Oben kommt noch der halbe Kreis dazu." }, { wert: 9.87, tol: .1, text: "Du hast abgezogen. Der halbe Kreis sitzt aber oben darauf, er kommt dazu." }, { wert: 24.13, tol: .02, text: "Du hast 6 + 4 gerechnet. Die Fläche vom Rechteck ist 6 · 4." }, ...R3F], hilfen: ["Das Rechteck: 6 · 4 = 24 m².", "24 + 14,13 = 38,13. Gerundet sind das 38,1."], ok: "24 + 14,13 = 38,13. Gerundet: 38,1.", dann: () => tor({ oben: "14,13 m²", unten: "24 m²", summe: "zusammen 38,1 m²" }) }]);

/* ---------- 5 Rückwärts ---------- */
function sprenger(o, u = 1) {
  const add = leer($("u1"), 440), x = 215, y = 200, R = 165; add(rechteck(0, 0, 720, 440, { fill: "#d9efc9" })); add(scheibe(x, y, R, { fill: "#c6e6b1", stroke: "#4c7a34", "stroke-width": 3, "stroke-dasharray": "9 8" }));
  teil(add, { x, y, R, w: 80 * u, von: -40, ganz: false, fuell: WASSER, deck: .75, kante: null, text: u < 1 ? {} : { w: o.w, A: o.A } }); if (u < 1) for (let i = 1; i < 9; i++) add(scheibe(...P(x, y, R * i / 9, -40 + 80 * u + (i % 2 ? 1.5 : -1.5)), 5, { fill: "#1d7fc0" }));
  if (o.eins) { const p = P(x, y, R + 5, -39.5); add(linie([x, y], P(x, y, R, -39.5), { stroke: BLAU, "stroke-width": 6 })); add(linie(p, [p[0] + 40, p[1] + 14], { stroke: BLAU, "stroke-width": 3 })); add(schrift([p[0] + 50, p[1] + 18], `1°: ${o.eins}`, "t-gross", "start")); }
  add(scheibe(x, y, 13, { fill: "#24221f" })); add(schrift([20, 412], "ganzer Kreis: 720 m²", "", "start"));
}
sprenger({ w: "?", eins: "?", A: "160 m²" });
const U1F = [{ wert: 4.5, text: "720 : 160 = 4,5. So oft passt das Stück in den Kreis. Gefragt ist der Winkel." }, { wert: 22.2, tol: .3, text: "Das wären Prozent. Gefragt ist der Winkel in Grad." }, { wert: 320, text: "Du hast 160 · 2 gerechnet. Zu 1° gehören 2 m². Wie viele Grad gehören dann zu 160 m²?" }];
schritte($("a-u1"), [{ frage: "Wie viele Quadratmeter werden nass, wenn er sich nur um 1° dreht?", einheit: "m²", wert: 2, nach: () => sprenger({ w: "?", eins: "2 m²", A: "160 m²" }), sonst: "Bei 360° werden 720 m² nass.", fehler: [{ wert: .5, text: "Du hast 360 : 720 gerechnet. Andersherum: Die Fläche wird auf 360 Teile verteilt." }, ...U1F], hilfen: ["Bei 360° werden 720 m² nass. Bei 1° ist es der 360. Teil davon.", "720 : 360 = 2."] },
  { frage: "Bei 1° werden 2 m² nass. Bei welchem Winkel werden 160 m² nass?", einheit: "°", wert: 80, sonst: "Wie oft passen 2 m² in 160 m²?", fehler: [{ wert: 360, text: "Bei 360° wird der ganze Kreis nass." }, ...U1F], hilfen: ["Für je 2 m² brauchst du 1°. Wie oft passen 2 m² in 160 m²?", "160 : 2 = 80."], ok: "160 : 2 = 80. Probe: 720 : 360 · 80 = 160. Das stimmt.", dann: () => danach("u1", 2400, t => sprenger({ w: "80°", A: "160 m²" }, Math.max(.01, weich(t, 200, 2000)))) }]);

function faecher() { const add = leer($("u2"), 340), x = 330, y = 300, R = 215; add(vieleck(keil(x, y, R, 60, 60), { fill: "#f7c1cd" })); add(vieleck(keil(x, y, R * .3, 60, 60), { fill: "#c98a5a" })); teil(add, { x, y, R, w: 60, von: 60, ganz: false, fuell: null, text: { r: "r = ?", w: "60°", b: "31,4 cm" } }); }
faecher();
$("heft-r").innerHTML = heft([["Gegeben ist der Bogen. Such zuerst den ganzen Kreis. 60° passen 6-mal in 360°.", "360 : 60 = 6"], ["Also ist der ganze Rand 6-mal so lang wie der Bogen.", "U = 6 · 31,4 = 188,4 cm"], ["Für den ganzen Rand kennst du die Formel.", "U = 2 · π · r"], ["Setz ein. 2 · 3,14 = 6,28.", "188,4 ≈ 6,28 · r"], ["Das Gegenteil von mal ist geteilt. Teile beide Seiten der Gleichung durch 6,28.", "r ≈ 188,4 : 6,28"], ["Rechne aus.", "r ≈ 30 cm"]]);
function rampe(o, u = null) {
  const add = leer($("u3"), 440), x = 250, y = 190, R = 165, b = y + R; add(rechteck(0, 0, 720, 440, { fill: "#e4f1fa" })); add(rechteck(0, b, 720, 100, { fill: "#b9b6ae" }));
  add(el("path", { d: `M${x} ${b}${bogen(x, y, R, -90, 0).map(p => "L" + p.map(v => v.toFixed(1)).join(" ")).join("")}H${x + R + 90}V${b}Z`, fill: "#e6c79a", stroke: "#8a5a34", "stroke-width": 3 }));
  if (o.kreis) { add(scheibe(x, y, R, { fill: "none", stroke: LILA, "stroke-width": 4, "stroke-dasharray": "11 9" })); add(schrift([x + 180, 44], "ganzer Rand:", "t-z", "start")); add(schrift([x + 180, 86], o.kreis, "t-z", "start")); }
  teil(add, { x, y, R, w: 90, von: -90, ganz: false, fuell: "#fff", deck: .5, kante: GRAU, text: { w: "90°" } }); add(linie([x, y], [x, b], { stroke: RAD, "stroke-width": 8 })); add(schrift([x - 16, y + 44], o.r, "t-klein", "end")); add(zug(bogen(x, y, R, -90, 0), { stroke: LILA, "stroke-width": 11 })); add(schrift([x + R - 26, b - 28], "4,71 m", "t-z", "start"));
  const w = u === null ? -72 : -90 + 78 * Math.abs(Math.sin(u * .92 * Math.PI)), p = P(x, y, R - 8, w), k = -(w + 90), g = add(el("g", { transform: `translate(${p[0]} ${p[1]}) rotate(${k})`, fill: "none", stroke: "#24221f", "stroke-width": 6, "stroke-linecap": "round" })); g.innerHTML = '<path d="M-24-9H24" stroke="#d6402b" stroke-width="7"/><path d="M-10-12L-3-30L8-14M-3-30L2-54M2-50L-14-38M2-50L18-42"/><circle cx="4" cy="-64" r="8" fill="#f2c6a0" stroke-width="3"/><circle cx="-14" cy="-3" r="3"/><circle cx="14" cy="-3" r="3"/>';
}
rampe({ r: "Höhe: ?", kreis: "?" });
const U3F = [irr(p => 4.71 / (2 * p), "Du hast den Bogen direkt durch 6,28 geteilt. Der Bogen ist aber nur ein Viertel vom ganzen Rand."), irr(p => 18.84 / p, "Das ist der Durchmesser. Gefragt ist der Radius.")];
schritte($("a-u3"), [{ frage: "Wie lang wäre der Rand vom ganzen Kreis?", einheit: "m", wert: 18.84, tol: .06, nach: () => { rampe({ r: "Höhe: ?", kreis: "18,84 m" }); $("pi-u3").hidden = false; }, sonst: "4,71 m ist ein Viertel vom ganzen Rand.", fehler: [{ wert: 1.18, tol: .02, text: "Du hast durch 4 geteilt. Der ganze Rand ist aber länger als ein Viertel davon." }, { wert: 9.42, text: "Das ist ein halber Kreis. Wie viele Viertel hat ein ganzer?" }, { wert: 1695.6, tol: 1, text: "Du hast mal 360 gerechnet. Teile noch durch 90." }, ...U3F], hilfen: ["90° passen 4-mal in 360°.", "4 · 4,71 = 18,84."] },
  { frage: "Der Rand vom ganzen Kreis ist 18,84 m lang. Wie lang ist der Radius, also wie hoch ist die Rampe? Runde auf ganze Meter.", einheit: "m", wert: 3, tol: .02, sonst: "Es gilt U = 2 · π · r. Du kennst U und suchst r.", fehler: [...U3F, irr(p => 18.84 * p * 2, "Du hast malgenommen. Der Radius ist aber kürzer als der Rand. Rechne zurück."), { wert: 9.42, text: "Du hast nur durch 2 geteilt. Es fehlt noch: durch π." }], hilfen: ["U = 2 · π · r, also 18,84 ≈ 6,28 · r.", "18,84 : 6,28 = 3."], ok: "18,84 : 6,28 = 3. Die Rampe ist 3 m hoch.", dann: () => danach("u3", 3600, t => rampe({ r: "Höhe: 3 m" }, t / 3600)) }]);

/* ---------- 6 Im Alltag ---------- */
/* u = wie weit das kleine Stück schon auf dem großen liegt */
function zwei(k, g, u = 0) {
  const add = leer($("s1"), 480), m = 8.6, r = 12 * m, R = 20 * m, A = [142, 210], B = [490, 190]; add(rechteck(0, 0, 720, 480, { fill: "#f7f1e6" }));
  for (const [[x, y], q, w, t, d] of [[A, r, 90, "90°", "24 cm"], [B, R, 45, "45°", "40 cm"]]) { pizza(add, x, y, q, 0, 360, .3); add(linie([x, y - q], [x, y + q], { stroke: BLAU, "stroke-width": 5 })); if (q === R || !u) teil(add, { x, y, R: q, w, ganz: false, belag: true, text: q === R && u ? {} : { w: t } }); add(schrift([x, y + q + 28], d, "t-gross")); }
  if (u) { const x = mix(A[0], B[0], u), y = mix(A[1], B[1], u); add(vieleck(keil(x, y, r, -45, 90), { fill: "#1259a8", "fill-opacity": .45, stroke: "#1259a8", "stroke-width": 4 })); }
  add(schrift([A[0], 440], `Viertel: ${k}`, "", "middle")); if (g) add(schrift([B[0], 440], `Achtel: ${g}`, "", "middle"));
}
zwei("?", "");
const S1F = [irr(p => p * 144, "Du hast mit dem Durchmesser gerechnet. In die Formel gehört der Radius. Halbiere 24 cm zuerst."), irr(p => p * 144, "Das ist die ganze kleine Pizza.")];
schritte($("a-s1"), [{ frage: "Wie groß ist ein Viertel der kleinen Pizza? Runde auf ganze Quadratzentimeter.", einheit: "cm²", ...mitPi(p => p * 36), nach: () => zwei("113 cm²", "?"), sonst: fast(113.04, "Der Durchmesser ist 24 cm. Wie lang ist der Radius? Davon ein Viertel vom Kreis."), fehler: [{ ...S1F[1], text: "Entweder ist das die ganze Pizza, oder du hast 24 cm als Radius genommen. Der Radius ist 12 cm, und du brauchst nur ein Viertel." }, irr(p => p * 6, "Das ist der Kreisbogen, also nur der Rand. Gefragt ist die Fläche."), mal3(108)], hilfen: ["Der Radius ist 24 : 2 = 12 cm. 12² = 144.", "Ganze Pizza: 3,14 · 144 = 452,16 cm².", "Ein Viertel davon: 452,16 : 4 = 113,04. Gerundet sind das 113."] },
  { frage: "Wie groß ist ein Achtel der großen Pizza? Runde auf ganze Quadratzentimeter.", einheit: "cm²", ...mitPi(p => p * 50), nach: () => zwei("113 cm²", "157 cm²"), sonst: fast(157, "Der Durchmesser ist 40 cm. Wie lang ist der Radius? Davon ein Achtel vom Kreis."), fehler: [irr(p => p * 200, "Du hast 40 cm als Radius genommen. 40 cm ist aber der Durchmesser."), irr(p => p * 400, "Das ist die ganze große Pizza. Du brauchst nur ein Achtel."), irr(p => p * 100, "Das ist ein Viertel. Gefragt ist ein Achtel."), irr(p => p * 5, "Das ist der Kreisbogen, also nur der Rand. Gefragt ist die Fläche."), mal3(150)], hilfen: ["Der Radius ist 40 : 2 = 20 cm. 20² = 400.", "Ganze Pizza: 3,14 · 400 = 1256 cm².", "Ein Achtel davon: 1256 : 8 = 157."] },
  { frage: "Das Viertel der kleinen Pizza hat rund 113 cm², das Achtel der großen 157 cm². Um wie viele Quadratzentimeter ist das Achtel größer?", einheit: "cm²", wert: 44, tol: .3, sonst: "Zieh die kleinere Fläche von der größeren ab.", fehler: [{ wert: 270, text: "Du hast zusammengezählt. Gefragt ist der Unterschied." }], hilfen: ["Unterschied heißt minus.", "157 − 113 = 44."], ok: "157 − 113 = 44. Ja, das Achtel der großen Pizza ist mehr. Der Winkel ist nur halb so groß, aber der Radius ist länger, und der zählt in r² zweimal.", dann: () => danach("s1", 2200, t => zwei("113 cm²", "157 cm²", Math.max(.001, weich(t, 200, 1800)))) }]);

/* ---------- 7 Üben ---------- */
/* A = Fläche vom Ausschnitt, B = Bogen, W = Winkel gesucht, X = Radius gesucht, U = einmal rundherum, D = Fläche mit Durchmesser, R = Kreisring, Q = Quadrat minus Kreis oder Viertelkreis, H = Rechteck mit halbem Kreis */
const PLAN = [["A", true], ["W", true], ["B", false], ["U", false], ["R", false], ["Q", false], ["D", false]], RADIEN = [3, 5, 7, 8, 9, 10, 12, 15], WINKEL = [40, 45, 60, 72, 80, 90, 100, 108, 120, 135, 150, 160, 200, 240];
/* Zahlen aus Heft und Lektion: nicht noch einmal */
const VERGEBEN = ["6 40", "5 72", "20 90", "30 60", "3 90", "12 90"];
let richtig = 0, nr = 0, zuletzt = "";
function ueben() {
  const [art, gefuehrt] = PLAN[nr] || [wuerfel([..."ABWXUDRQH"]), false], svg = $("s7"), e = wuerfel(["cm", "m"]); let r, w, k, viertel, h, neu; nr++;
  do { r = wuerfel(RADIEN); w = wuerfel(WINKEL); k = wuerfel([3, 4, 5]); viertel = Math.random() < .5; h = wuerfel([3, 4, 5, 7]); neu = art === "W" ? `${k} ${w}` : art === "R" ? `${r} ${h}` : art === "Q" || art === "H" ? `${r} ${viertel} ${h}` : `${r} ${w}`;
    if (VERGEBEN.includes(`${r} ${w}`) || (art === "D" && w > 120) || (art === "X" && (w > 120 || r === 3)) || (art === "X" && w === 90) || (art === "R" && (h >= r || r - h < 2)) || (art === "H" && (r > 7 || r === 3))) neu = zuletzt; } while (neu === zuletzt); zuletzt = neu;
  const z = n => zahl(n, 3), E = e + "²", gl = v => eins(v) === zahl(v, 4) ? `= ${eins(v)}` : `≈ ${eins(v)}`, kr = 3.14 * r * r, um = 6.28 * r; let bild, geg, liste, auftrag, pi = true;
  const zeichne = o => { teil(leer(svg, 400), { w, ...o }); };
  if (art === "A" || art === "D") { const f = p => p * r * r * w / 360, v = f(3.14); auftrag = "Ziel: die Fläche vom Kreisausschnitt."; geg = `Der ${art === "A" ? `Radius ist ${r}` : `Durchmesser vom ganzen Kreis ist ${2 * r}`} ${e} lang. Der Winkel ist ${w}°.`;
    const T = { ...(art === "A" ? { r: `${r} ${e}` } : { d: `${2 * r} ${e}` }), w: `${w}°` }; bild = A => zeichne({ text: { ...T, A: A || "?" } });
    const F = [irr(p => p * 4 * r * r * w / 360, "Du hast mit dem Durchmesser gerechnet. In r² gehört der Radius."), irr(p => p * r * r * w, "Du hast das Teilen durch 360 vergessen."), irr(p => p * 2 * r * w / 360, "Das ist der Kreisbogen, also nur der Rand. Gefragt ist die Fläche."), irr(p => p * r * w / 360, `Du hast nur einmal mit ${r} malgenommen. r² heißt ${r} · ${r}.`), irr(p => p * r * r / w, "Du hast durch den Winkel geteilt. Teile durch 360 und nimm dann mal Winkel."), irr(p => p * r * r / 360, "Das ist erst das Stück mit 1°. Nimm noch mal Winkel."), { wert: r * r * w / 360, text: "Da fehlt noch π." }, mal3(3 * r * r * w / 360)];
    const h1 = `Der ganze Kreis: 3,14 · ${r}² = 3,14 · ${r * r} = ${z(kr)} ${E}.`, h2 = `${z(kr)} · ${w} : 360 ${gl(v)}.`;
    const s2 = { frage: "Wie groß ist die Fläche vom Kreisausschnitt?" + NUR_EINS, einheit: E, ...mitPi(f), zeig: () => bild(`${eins(v)} ${E}`), sonst: fast(v, "Ganzer Kreis mal Winkel, dann durch 360."), fehler: [...F, irr(p => p * r * r, "Das ist der ganze Kreis. Gefragt ist nur ein Teil davon.")], hilfen: [...(art === "D" ? [`Der Radius ist die Hälfte vom Durchmesser: ${2 * r} : 2 = ${r} ${e}.`] : []), ...(gefuehrt ? ["Ganzer Kreis mal Winkel, dann durch 360."] : [h1]), h2], ok: `${gefuehrt ? "" : h1 + " "}${h2}${taste(f, E)}` };
    const s1 = { frage: `Wie groß ist die Fläche vom ganzen Kreis?${eins(kr) === z(kr) ? NUR_EINS : " Runde auf zwei Stellen nach dem Komma."}`, einheit: E, ...mitPi(p => p * r * r), nach: () => { stand(`${geg} <strong>Der ganze Kreis hat rund ${z(kr)} ${E}.</strong>`); bild(); svg.setAttribute("viewBox", "0 0 720 440"); svg.append(schrift([20, 412], `ganzer Kreis: ${z(kr)} ${E}`, "", "start")); }, sonst: fast(kr, "Der ganze Kreis: π · r²."), fehler: [irr(p => p * 2 * r, "Das ist der Umfang. Gefragt ist die Fläche."), irr(p => p * 4 * r * r, "Du hast mit dem Durchmesser gerechnet. In r² gehört der Radius."), { wert: r * r, text: `${r * r} ist r². Da fehlt noch π.` }, irr(p => p * r, `Du hast nur einmal mit ${r} malgenommen. r² heißt ${r} · ${r}.`), mal3(3 * r * r), ...F], hilfen: [`Der ganze Kreis ist π · r². ${r}² = ${r * r}.`, `3,14 · ${r * r} = ${z(kr)}.`] };
    liste = gefuehrt ? [s1, s2] : [s2];
  } else if (art === "B" || art === "U") { const b = p => 2 * p * r * w / 360, f = art === "B" ? b : p => b(p) + 2 * r, v = f(3.14), vb = b(3.14); auftrag = art === "B" ? "Ziel: die Länge vom Kreisbogen." : "Ziel: der Umfang vom Kreisausschnitt, also einmal außen herum."; geg = `Der Radius ist ${r} ${e} lang. Der Winkel ist ${w}°.`;
    bild = b2 => art === "B" ? zeichne({ deck: .15, text: { r: `${r} ${e}`, w: `${w}°`, b: b2 || "?" } }) : (() => { const add = leer(svg, 440), o = { x: 215, y: 200, R: 165, w, von: -w / 2 }; teil(add, { ...o, deck: .15, text: { w: `${w}°` } }); umriss(add, o, 1); const q = P(215, 200, 90, -w / 2), n = [Math.cos((-w / 2 - 90) * GRAD), -Math.sin((-w / 2 - 90) * GRAD)]; add(schrift([q[0] + n[0] * 20, q[1] + n[1] * 32], `${r} ${e}`, "t-klein", n[0] < -.35 ? "end" : n[0] > .35 ? "start" : "middle")); add(schrift([20, 412], `einmal herum: ${b2 || "?"}`, "t-z", "start")); })();
    const F = [irr(p => 2 * p * r, "Das ist der Rand vom ganzen Kreis. Gefragt ist nur ein Teil davon."), irr(p => p * r * r * w / 360, "Das ist die Fläche. Gefragt ist eine Länge: 2 · r, nicht r · r."), irr(p => 2 * p * r * w, "Du hast das Teilen durch 360 vergessen."), irr(p => p * r * w / 360, "Das ist die Hälfte vom Bogen. Der ganze Umfang ist 2 · π · r. Hast du die 2 vergessen?"), irr(p => 4 * p * r * w / 360, "Das ist doppelt so viel wie der Bogen. In 2 · π · r gehört der Radius, nicht der Durchmesser."), irr(p => 2 * p * r / w, "Du hast durch den Winkel geteilt. Teile durch 360 und nimm dann mal Winkel."), mal3(6 * r * w / 360)];
    const FU = [irr(b, "Das ist nur der Bogen. Zum Umfang gehören auch die beiden geraden Kanten."), irr(p => b(p) + r, "Du hast nur eine gerade Kante gezählt. Es sind zwei."), { wert: 2 * r, text: "Das sind nur die beiden geraden Kanten. Der Bogen fehlt." }, ...F];
    const h1 = `Der ganze Rand: 2 · 3,14 · ${r} = ${z(um)} ${e}.`, h2 = `${art === "U" ? "Der Bogen: " : ""}${z(um)} · ${w} : 360 ${gl(vb)}.`, h3 = `Dazu zweimal der Radius: ${zahl(vb, 2)} + 2 · ${r} ≈ ${eins(v)}.`;
    liste = [{ frage: (art === "B" ? "Wie lang ist der Kreisbogen?" : "Wie lang ist der Umfang vom Kreisausschnitt?") + NUR_EINS, einheit: e, ...mitPi(f), zeig: () => bild(`${eins(v)} ${e}`), sonst: fast(v, art === "B" ? "Ganzer Rand mal Winkel, dann durch 360." : "Rechne zuerst den Bogen aus. Dann kommen die geraden Kanten dazu."), fehler: art === "B" ? F : FU, hilfen: [...(art === "U" ? ["Umfang vom Kreisausschnitt: Bogen plus zweimal Radius."] : []), h1, h2, ...(art === "U" ? [h3] : [])], ok: `${h1} ${h2}${art === "U" ? " " + h3 : ""}${taste(f, e)}` }];
  } else if (art === "W") { const G = 360 * k, S = k * w; pi = false; auftrag = "Ziel: der Winkel."; geg = `Der ganze Kreis ist ${G} cm² groß. Der Kreisausschnitt ist ${S} cm² groß.`;
    bild = (a, grad) => { const add = leer(svg, 440); teil(add, { w, text: { w: a || "?", A: `${S} cm²` } });
      if (grad) { const g = Math.min(w / 2, 60), p = P(215, 200, 165, g), q = P(215, 200, 205, g); add(linie([215, 200], p, { stroke: BLAU, "stroke-width": 5 })); add(linie(p, q, { stroke: BLAU, "stroke-width": 3 })); add(schrift([q[0] + 8, Math.max(26, q[1])], `1°: ${grad}`, "t-gross", "start")); } add(schrift([20, 412], `ganzer Kreis: ${G} cm²`, "", "start")); };
    const F = [{ wert: G / S, tol: .03, text: "So oft passt das Stück in den Kreis. Gefragt ist der Winkel." }, { wert: S / G * 100, tol: .5, text: "Das wären Prozent. Gefragt ist der Winkel in Grad." }, { wert: S / G, tol: .01, text: "Das ist der Teil vom Kreis. Nimm ihn noch mal 360." }, { wert: S * k, text: "Du hast malgenommen. Rechne rückwärts: Wie viele Grad gehören zu dieser Fläche?" }];
    const h1 = `Zu 1° gehören ${G} : 360 = ${k} cm².`, h2 = `${S} : ${k} = ${w}.`, s2 = { frage: "Wie groß ist der Winkel?", einheit: "°", wert: w, zeig: () => bild(`${w}°`), sonst: `Wie viele Quadratzentimeter gehören zu 1°? Wie oft passt das in ${S} cm²?`, fehler: [...F, { wert: k, text: "Das ist die Fläche zu 1°. Gefragt ist der ganze Winkel." }], hilfen: [...(gefuehrt ? [`Wie oft passen ${k} cm² in ${S} cm²?`] : [h1]), h2], ok: `${gefuehrt ? "" : h1 + " "}${h2} Probe: ${k} · ${w} = ${S}. Das stimmt.` };
    liste = gefuehrt ? [{ frage: "Wie viele Quadratzentimeter gehören zu 1°?", einheit: "cm²", wert: k, nach: () => { bild("", `${k} cm²`); stand(`${geg} <strong>Zu 1° gehören ${k} cm².</strong>`); }, sonst: `Zu 360° gehören ${G} cm².`, fehler: [{ wert: 1 / k, tol: .01, text: "Du hast andersherum geteilt. Rechne Fläche geteilt durch 360." }, ...F], hilfen: [`Zu 360° gehören ${G} cm².`, `${G} : 360 = ${k}.`] }, s2] : [s2];
  } else if (art === "X") { const b = rund(um * w / 360, 2), n = z(360 / w); auftrag = "Ziel: der Radius."; geg = `Der Kreisbogen ist ${z(b)} ${e} lang. Der Winkel ist ${w}°.`; bild = a => zeichne({ deck: .15, text: { r: a || "?", w: `${w}°`, b: `${z(b)} ${e}` } });
    const h1 = `Der ganze Rand: ${z(b)} · 360 : ${w} = ${z(rund(um, 2))} ${e}.`, h2 = `U = 2 · π · r, also ${z(rund(um, 2))} : 6,28 = ${r}.`;
    liste = [{ frage: "Wie lang ist der Radius? Runde auf eine ganze Zahl.", einheit: e, wert: r, tol: .012 * r, zeig: () => bild(`${r} ${e}`), sonst: "Rechne zuerst aus, wie lang der Rand vom ganzen Kreis ist.", fehler: [{ wert: 2 * r, tol: .02 * r, text: "Das ist der Durchmesser. Gefragt ist der Radius." }, { wert: b / 6.28, tol: .02 * b / 6.28, text: "Du hast den Bogen direkt durch 6,28 geteilt. Such zuerst den ganzen Rand." }, { wert: um, tol: .3, text: "Das ist der ganze Rand. Wie kommst du von dort zum Radius?" }, { wert: um / 2, tol: .1, text: "Du hast nur durch 2 geteilt. Es fehlt noch: durch π." }], hilfen: ["Such zuerst den ganzen Kreis: durch den Winkel, mal 360.", h1, h2], ok: `${h1} ${h2}` }];
  } else if (art === "R") { const f = p => p * (r * r - h * h), v = f(3.14), kl = 3.14 * h * h; auftrag = "Ziel: die Fläche vom Kreisring."; geg = `Von der Mitte bis zum äußeren Rand sind es R = ${r} ${e}, von der Mitte bis zum inneren Rand r = ${h} ${e}.`;
    bild = A => { const add = leer(svg, 400), i = 175 * h / r; ring(add, { R: 175, r: i, text: { R: `R = ${r} ${e}`, A: A || "?" } }); add(linie([215, 200], [215 + i, 200], { stroke: RAD, "stroke-width": 8 })); add(linie([215 + i / 2, 200], [405, 312], { stroke: RAD, "stroke-width": 3 })); add(schrift([412, 322], `r = ${h} ${e}`, "t-klein", "start")); };
    const h1 = `Großer Kreis: 3,14 · ${r * r} = ${z(kr)} ${E}.`, h2 = `Kleiner Kreis: 3,14 · ${h * h} = ${z(kl)} ${E}.`, h3 = `${z(kr)} − ${z(kl)} = ${z(v)}.${eins(v) === z(v) ? "" : ` Gerundet: ${eins(v)}.`}`;
    liste = [{ frage: "Wie groß ist die Fläche vom Kreisring?" + NUR_EINS, einheit: E, ...mitPi(f), zeig: () => bild(`${eins(v)} ${E}`), sonst: fast(v, "Großer Kreis minus kleiner Kreis."), fehler: [irr(p => p * (r - h) ** 2, `Du hast erst ${r} − ${h} gerechnet. Rechne beide Kreise einzeln aus und zieh dann ab.`), irr(p => p * (r * r + h * h), "Du hast zusammengezählt. Der kleine Kreis ist das Loch, also abziehen."), irr(p => p * r * r, "Das ist der ganze große Kreis. Das Loch muss noch weg."), irr(p => p * h * h, "Das ist das Loch. Gefragt ist der Ring."), irr(p => p * 2 * (r - h), "Du hast die Umfänge genommen. Gefragt ist eine Fläche."), { wert: r * r - h * h, text: "Da fehlt noch π." }], hilfen: ["Großer Kreis minus kleiner Kreis.", h1, h2, h3], ok: `${h1} ${h2} ${h3}${taste(f, E)}` }];
  } else if (art === "Q") { const a = viertel ? r : 2 * r, f = p => a * a - (viertel ? p * r * r / 4 : p * r * r), v = f(3.14), K = viertel ? kr / 4 : kr; auftrag = "Ziel: die Fläche, die übrig bleibt."; geg = `Ein Quadrat ist ${a} ${e} breit. ${viertel ? `An einer Ecke wird ein Viertelkreis herausgeschnitten. Sein Radius ist auch ${r} ${e}.` : "Der größte Kreis, der hineinpasst, wird herausgeschnitten."}`;
    bild = A => { const add = leer(svg, 400), x = 60, y = 26, s = 290; add(rechteck(x, y, s, s, { fill: GELB, "fill-opacity": .5, stroke: TEXT, "stroke-width": 4 })); if (viertel) add(vieleck(keil(x, y + s, s, 0, 90), { fill: "var(--papier)", stroke: TEXT, "stroke-width": 4 })); else add(scheibe(x + s / 2, y + s / 2, s / 2, { fill: "var(--papier)", stroke: TEXT, "stroke-width": 4 }));
      add(linie([x, y + s + 24], [x + s, y + s + 24], { stroke: BLAU, "stroke-width": 5 })); for (const q of [x, x + s]) add(linie([q, y + s + 14], [q, y + s + 34], { stroke: BLAU, "stroke-width": 4 })); add(schrift([x + s / 2, y + s + 54], `${a} ${e}`, "t-gross")); add(linie([x + s - 14, y + 14], [x + s + 40, y + 40], { stroke: "var(--fl)", "stroke-width": 3 })); add(schrift([x + s + 50, y + 44], A || "?", "t-fl", "start")); };
    const h1 = `Quadrat: ${a} · ${a} = ${a * a} ${E}.`, h2 = viertel ? `Viertelkreis: 3,14 · ${r * r} : 4 = ${z(K)} ${E}.` : `Der Radius ist ${a} : 2 = ${r} ${e}. Kreis: 3,14 · ${r * r} = ${z(K)} ${E}.`, h3 = `${a * a} − ${z(K)} = ${z(v)}.${eins(v) === z(v) ? "" : ` Gerundet: ${eins(v)}.`}`;
    liste = [{ frage: "Wie groß ist der Rest vom Quadrat?" + NUR_EINS, einheit: E, ...mitPi(f), tol: Math.max(.06, .0025 * a * a), zeig: () => bild(`${eins(v)} ${E}`), sonst: `Quadrat minus ${viertel ? "Viertelkreis" : "Kreis"}. Rechne beide Flächen einzeln aus.`, fehler: [irr(p => viertel ? p * r * r / 4 : p * r * r, "Das ist der Teil, der herausgeschnitten wird. Gefragt ist der Rest."), { wert: a * a, text: "Das ist das ganze Quadrat. Zieh noch etwas ab." }, irr(p => a * a + (viertel ? p * r * r / 4 : p * r * r), "Du hast zusammengezählt. Es wird aber etwas herausgeschnitten."), ...(viertel ? [] : [irr(p => p * a * a, "Du hast die ganze Breite als Radius genommen. Sie ist der Durchmesser.")])], hilfen: [h1, h2, h3], ok: `${h1} ${h2} ${h3}${taste(f, E)}` }];
  } else { const f = p => 2 * r * h + p * r * r / 2, v = f(3.14); auftrag = "Ziel: die Fläche der ganzen Figur."; geg = `Ein Rechteck ist ${2 * r} ${e} breit und ${h} ${e} hoch. Darauf sitzt ein halber Kreis, genauso breit wie das Rechteck.`;
    bild = A => { const m = Math.min(105 / r * 1, 300 / (r + h)), R = r * m, H = h * m, x = 230, y = 20 + R, add = leer(svg, y + H + 80); add(el("path", { d: `M${x - R} ${y}A${R} ${R} 0 0 1 ${x + R} ${y}V${y + H}H${x - R}Z`, fill: GELB, "fill-opacity": .5, stroke: TEXT, "stroke-width": 4 })); add(linie([x - R, y], [x + R, y], { stroke: TEXT, "stroke-width": 3, "stroke-dasharray": "9 8" })); const b = y + H + 22; add(linie([x - R, b], [x + R, b], { stroke: BLAU, "stroke-width": 5 })); for (const q of [x - R, x + R]) add(linie([q, b - 9], [q, b + 9], { stroke: BLAU, "stroke-width": 4 })); add(schrift([x, b + 32], `${2 * r} ${e}`, "t-gross")); const mx = x + R + 24; add(linie([mx, y], [mx, y + H], { stroke: TEXT, "stroke-width": 5 })); for (const q of [y, y + H]) add(linie([mx - 9, q], [mx + 9, q], { stroke: TEXT, "stroke-width": 4 })); add(schrift([mx + 16, y + H / 2], `${h} ${e}`, "", "start")); add(linie([x + 40, 74], [mx + 8, 46], { stroke: "var(--fl)", "stroke-width": 3 })); add(scheibe(x + 40, 74, 6, { fill: "var(--fl)" })); add(schrift([mx + 16, 44], A || "Fläche: ?", "t-fl", "start")); };
    const h1 = `Rechteck: ${2 * r} · ${h} = ${2 * r * h} ${E}.`, h2 = `Der Radius ist ${2 * r} : 2 = ${r} ${e}. Halber Kreis: 3,14 · ${r * r} : 2 = ${z(kr / 2)} ${E}.`, h3 = `${2 * r * h} + ${z(kr / 2)} = ${z(v)}.${eins(v) === z(v) ? "" : ` Gerundet: ${eins(v)}.`}`;
    liste = [{ frage: "Wie groß ist die ganze Fläche?" + NUR_EINS, einheit: E, ...mitPi(f), zeig: () => bild(`${eins(v)} ${E}`), sonst: fast(v, "Die Figur besteht aus zwei Teilen: Rechteck und halber Kreis."), fehler: [irr(p => 2 * r * h + p * r * r, "Du hast einen ganzen Kreis dazugezählt. Es ist nur ein halber."), irr(p => 2 * r * h + p * 2 * r * r, "Du hast die ganze Breite als Radius genommen. Sie ist der Durchmesser."), { wert: 2 * r * h, text: "Das ist nur das Rechteck. Der halbe Kreis fehlt." }, irr(p => p * r * r / 2, "Das ist nur der halbe Kreis. Das Rechteck fehlt.")], hilfen: [h1, h2, h3], ok: `${h1} ${h2} ${h3}${taste(f, E)}` }];
  }
  function stand(html) { $("ueb-gegeben").innerHTML = `<strong class="auftrag">${auftrag}</strong> ${fest(html)}`; }
  bild(); stand(geg); svg.setAttribute("aria-label", geg); $("ueb-pi").hidden = !pi; $("ueb-neu").classList.remove("haupt");
  if (gefuehrt && art === "A") { const add = leer(svg, 440); teil(add, { w, text: { r: `${r} ${e}`, w: `${w}°` } }); add(schrift([20, 412], "ganzer Kreis: ?", "", "start")); }
  if (gefuehrt && art === "W") bild("", "?");
  const ende = liste[liste.length - 1]; ende.offen = true;
  ende.dann = (versuche, stufe) => { ende.zeig();
    if (stufe >= ende.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); };
  if (liste.length > 1) schritte($("a-ueben"), liste); else { $("a-ueben").dataset.soll = ende.wert; frag($("a-ueben"), ende); }
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => rund(+$("a-ueben").dataset.soll, 2); // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn ---------- */
const BEET = { x: 180, y: 350, R: 300, von: 0, w: 90 };
/* zaun: 0 bis 1, wie weit der Zaun schon steht. wo: "alles" oder nur "bogen" */
function beet(id, zaun = 0, text = "Zaun: ?", nurBogen = false) {
  const add = leer($(id), 420), { x, y, R } = BEET; add(rechteck(0, 0, 720, 420, { fill: "#d9efc9" })); add(vieleck(keil(x, y, R, 0, 90), { fill: "#a8794f" }));
  for (let i = 0; i < 26; i++) { const q = P(x, y, R * (.45 + .46 * streu(i)), 7 + 76 * ((i * .618) % 1)); if (i) { add(scheibe(...q, 9, { fill: "#4f9a3c" })); add(scheibe(q[0], q[1], 4, { fill: "#f4e04d" })); } }
  teil(add, { ...BEET, ganz: false, fuell: null, rand: false, text: { r: "6 m", w: "90°" } }); add(schrift([x - 20, y - R / 2], "6 m", "t-klein", "end"));
  const latten = (ps) => ps.forEach(p => add(linie([p[0], p[1] + 8], [p[0], p[1] - 16], { stroke: "#fff", "stroke-width": 8 })) && add(linie([p[0], p[1] + 8], [p[0], p[1] - 16], { stroke: "#7a4b2a", "stroke-width": 5 })));
  const rund0 = bogen(x, y, R, 0, 90), alle = nurBogen ? rund0 : [...Array.from({ length: 20 }, (_, i) => [x + R * i / 20, y]), ...rund0, ...Array.from({ length: 20 }, (_, i) => [x, y - R + R * (i + 1) / 20])]; if (zaun) latten(alle.slice(0, Math.round(alle.length * zaun)));
  add(schrift([x + R * .78, 74], text, "t-z", "start"));
}
beet("e1"); beet("e2");
erwisch([["Das Beet ist ein Viertelkreis: 90° von 360°.", "Diese Zeile stimmt. 90° ist ein Viertel von 360°."], ["Rand vom ganzen Kreis: 2 · 3,14 · 6 = 37,68 m", "Diese Zeile stimmt. 2 · π · r ist der ganze Rand."], ["Davon ein Viertel: 37,68 : 4 = 9,42 m", "Diese Zeile stimmt. Ein Viertel vom ganzen Rand sind 9,42 m."], ["Zaun rund um das ganze Beet: 9,42 m", null], ["Im Baumarkt kaufe ich 9,5 m Zaun.", "Das reicht nicht, ja. Aber schon vorher stimmt eine Zeile nicht."]].map(a => a.map(q => q && fest(q))),
  { tipp: "Fahr im Bild mit dem Finger einmal außen um das Beet herum. Wo überall muss Zaun stehen?", ok: "9,42 m ist nur der Kreisbogen. Schau ins Bild: An den beiden geraden Kanten steht kein Zaun. Dort kommt der Hase hinein." });
$("zeilen").querySelectorAll("button")[3].addEventListener("click", ev => { if (ev.currentTarget.dataset.lief) return; ev.currentTarget.dataset.lief = 1; danach("e1", 2000, t => { beet("e1", weich(t, 200, 1200), "9,42 m", true); if (t > 1500) hase($("e1"), 420, mix(400, 356, weich(t, 1500, 450))); }); });
function hase(svg, x, y) { const g = el("g", { transform: `translate(${x} ${y})`, fill: "#b9a58c", stroke: "#24221f", "stroke-width": 2 }); g.innerHTML = '<ellipse cx="-10" cy="-52" rx="6" ry="22"/><ellipse cx="8" cy="-52" rx="6" ry="22"/><ellipse cx="0" cy="-2" rx="26" ry="20"/><circle cx="0" cy="-24" r="17"/><circle cx="-6" cy="-27" r="2" fill="#24221f"/><circle cx="6" cy="-27" r="2" fill="#24221f"/><circle cx="0" cy="-20" r="2.5" fill="#d67a8a"/>'; svg.append(g); }
frag($("a-erwisch"), { frage: "Wie viele Meter Zaun braucht er rund um das ganze Beet?" + NUR_EINS, einheit: "m", ...mitPi(p => p * 3 + 12), sonst: fast(21.42, "Der Zaun steht am Bogen und an den beiden geraden Kanten."), fehler: [irr(p => p * 3, "Das hat auch der Professor. Die beiden geraden Kanten fehlen."), irr(p => p * 3 + 6, "Du hast nur eine gerade Kante gezählt. Es sind zwei."), irr(p => p * 9, "Das ist die Fläche vom Beet. Gefragt ist der Zaun am Rand."), irr(p => p * 12 + 12, "Du hast den ganzen Kreis genommen. Das Beet ist nur ein Viertel davon."), { wert: 12, text: "Das sind nur die beiden geraden Kanten. Der Bogen fehlt." }],
  hilfen: ["Der Bogen ist 9,42 m lang. Das hat der Professor richtig ausgerechnet.", "Dazu kommen die beiden geraden Kanten. Jede ist ein Radius, also 6 m.", "9,42 + 6 + 6 = 21,42. Gerundet sind das 21,4."], ok: "9,42 + 2 · 6 = 21,42. Gerundet: 21,4.", dann: () => danach("e2", 2600, t => beet("e2", weich(t, 200, 2200), "21,4 m")) });

/* ---------- 9 Das Stück ---------- */
kaeseOben($("x1"), { kaese: 0, A: "Fläche: ?" });
/* Der Käse passt genau. Der Professor steht noch bis zu den Knien im Rest. */
function schluss(t) {
  const u = weich(t, 200, 2000), add = kaeseOben($("x1"), { kaese: 60 * u, A: u === 1 ? "471 cm²" : "Fläche: ?" }); if (!profAn) return;
  const p = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: "translate(632 386) scale(1.25)" }); p.innerHTML = profBild(u === 1 ? "stolz" : "steht"); add(p);
  const o = x => 402 - 62 * Math.sin(Math.min(1, Math.max(0, (x - 470) / 250)) * Math.PI * .6), xs = Array.from({ length: 43 }, (_, i) => 468 + i * 6); add(vieleck([[468, 402], ...xs.map(x => [x, o(x)]), [720, 402]], { fill: "#ffd257" }));
  for (let i = 0; i < 90; i++) { const x = 480 + (i * 53.3) % 236, y = 335 + (i * 23.7) % 64; if (y > o(x) + 5) add(linie([x, y], [x + 11 * Math.cos(i * 1.7), y + 11 * Math.sin(i * 1.7)], { stroke: i % 3 ? "#e0a818" : "#fff0b0", "stroke-width": 5 })); }
}
frag($("a-ende"), { frage: "Wie viele Quadratzentimeter ist das Stück groß? Runde auf ganze Quadratzentimeter.", einheit: "cm²", ...mitPi(p => p * 150), sonst: fast(471, "Gesucht ist die Fläche vom Kreisausschnitt: ganzer Kreis mal Winkel, dann durch 360."), fehler: [irr(p => p * 900 * 60, "Genau das hat der Professor eingetippt. Du musst noch durch 360 teilen."), irr(p => p * 900, "Das ist die ganze Pizza. Gefragt ist nur ein Stück."), irr(p => p * 10, "Das ist der Kreisbogen, also nur der Rand. Der Käse liegt auf der ganzen Fläche."), irr(p => p * 600, "Du hast den Radius verdoppelt. 30 cm ist schon der Radius."), irr(p => p * 37.5, "Du hast 30 cm halbiert. 30 cm ist aber schon der Radius."), irr(p => p * 15, "Du hast durch 60 geteilt. Teile durch 360 und nimm dann mal 60."), irr(p => p * 5, "Du hast nur einmal mit 30 malgenommen. r² heißt 30 · 30."), mal3(450)],
  hilfen: ["Gesucht ist eine Fläche: A = π · r² · α : 360.", "Die ganze Pizza: 3,14 · 30² = 3,14 · 900 = 2826 cm².", "2826 · 60 : 360 = 471."], ok: "2826 · 60 : 360 = 471. Der Käse bedeckt genau das eine Stück.",
  dann: () => { $("ende-merke").hidden = false; danach("x1", 2300, schluss); if (profAn) spricht($("blase-ende"), "„Passt. Und wohin mit dem Rest?“"); } });
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-d4", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„Der Hase kam durch die gerade Kante. Er hat sich bedankt.“" });
starten();

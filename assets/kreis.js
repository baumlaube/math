"use strict";
/* Lektion Kreis: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js.
   Farben durchgehend: Durchmesser blau, Radius orange, Umfang lila, Fläche gelb. */
const TAU = 2 * Math.PI, BLAU = "var(--gross)", ORANGE = "var(--klein)", LILA = "var(--z)", GELB = "var(--fl-bild)", BAND = "#d6402b";
const sanft = u => u * u * (3 - 2 * u);
const leer = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
/* Lässt f mit u von 0 bis 1 laufen. Ein neuer Lauf auf demselben Bild beendet den alten. */
const laeufe = new WeakMap();
function lauf(svg, ms, f, start = 0) {
  const nr = (laeufe.get(svg) || 0) + 1; laeufe.set(svg, nr);
  if (ruhig) { f(1); return; }
  f(0); const t0 = performance.now() + start;
  (function s(t) { if (laeufe.get(svg) !== nr) return; const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); if (u < 1) requestAnimationFrame(s); })(t0);
}
const bogen = (cx, cy, r, a, b) => { const n = Math.max(2, Math.ceil(Math.abs(b - a) / .05)); return Array.from({ length: n + 1 }, (_, i) => { const w = a + (b - a) * i / n; return [cx + r * Math.cos(w), cy + r * Math.sin(w)]; }); };
const zug = (ps, attr) => el("polyline", { points: punkte(ps), fill: "none", "stroke-linecap": "butt", "stroke-linejoin": "round", ...attr });

/* ---------- Zeichnungen ---------- */
/* Ein Kreis. radius, durch, rand, flaeche, quadrat: Text am jeweiligen Teil (Liste = mehrere Zeilen), null = nicht zeigen. */
const KULISSE = {
  teller: (add, x, y, R) => add(el("circle", { cx: x, cy: y, r: R, fill: "#eef3f7" })),
  topf: (add, x, y, R) => { for (const s of [-1, 1]) add(el("rect", { x: x + s * (R + 16) - 20, y: y - 34, width: 40, height: 68, rx: 14, fill: "#5d6470" })); add(el("circle", { cx: x, cy: y, r: R, fill: "#f7dfb0" })); },
  manege: (add, x, y, R) => add(el("circle", { cx: x, cy: y, r: R, fill: "#f3dfb0" })),
  eimer: (add, x, y, R) => add(el("circle", { cx: x, cy: y, r: R, fill: "#d5ebf7" })),
  saeule: (add, x, y, R) => add(el("circle", { cx: x, cy: y, r: R, fill: "#dcd8d0" })),
  rasen: (add, x, y, R) => { add(el("rect", { width: 720, height: 600, fill: "#d9efc9" })); add(el("circle", { cx: x, cy: y, r: R, fill: "#9fd0ea" })); },
  tanz: (add, x, y, R) => add(el("circle", { cx: x, cy: y, r: R, fill: "#f8e7ae" }))
};
function kreis(svg, { R = 140, hoehe = 340, art = null, radius = null, durch = null, rand = null, flaeche = null, quadrat = null, raster = 0 }) {
  const add = leer(svg, hoehe), x = 360, y = hoehe / 2;
  const worte = (px, py, t, kl, anker) => [t].flat().forEach((s, i, a) => add(schrift([px, py + (i - (a.length - 1) / 2) * 36], s, kl, anker)));
  if (art) KULISSE[art](add, x, y, R);
  if (flaeche !== null && !art) add(el("circle", { cx: x, cy: y, r: R, fill: GELB, opacity: .28 }));
  if (quadrat !== null) add(el("rect", { x, y: y - R, width: R, height: R, fill: ORANGE, "fill-opacity": .2, stroke: ORANGE, "stroke-width": 4 }));
  for (let i = 1; i < raster; i++) { const k = i * R / raster, g = { stroke: ORANGE, "stroke-width": 1.5, opacity: .75 }; add(linie([x + k, y], [x + k, y - R], g)); add(linie([x, y - k], [x + R, y - k], g)); }
  add(el("circle", { cx: x, cy: y, r: R, fill: "none", stroke: rand !== null ? LILA : "var(--text)", "stroke-width": rand !== null ? 9 : 4 }));
  if (durch !== null) { add(linie([x - R, y], [x + R, y], { stroke: BLAU, "stroke-width": 7 })); worte(x, y + (Array.isArray(durch) ? 50 : 30), durch, "t-gross"); }
  if (radius !== null) {
    if (durch !== null) { add(linie([x, y], [x, y - R], { stroke: ORANGE, "stroke-width": 7 })); worte(x + 16, y - R * (Array.isArray(radius) ? .36 : .5), radius, "t-klein", "start"); }
    else { add(linie([x, y], [x + R, y], { stroke: ORANGE, "stroke-width": 7 })); worte(x + R / 2, y + 30, radius, "t-klein"); }
  }
  if (flaeche !== null) quadrat !== null ? worte(x - R * .42, y + R * .4, flaeche, "t-fl") : worte(x, durch !== null ? y - R / 2 : y - R * .45, flaeche, "t-fl");
  if (quadrat !== null) worte(x + R * .45, y - R * .45, quadrat, "t-klein");
  if (rand) { const p = [x + R * .77, y - R * .64]; add(linie(p, [p[0] + 34, p[1] - 12], { stroke: LILA, "stroke-width": 3 })); worte(p[0] + 44, p[1] - 14, rand, "t-z", "start"); }
  add(el("circle", { cx: x, cy: y, r: 8, fill: "var(--text)" }));
}

/* Rollender Kreis: D = Durchmesser im Bild, u = wie weit gerollt, k = wie viele Durchmesser darunter liegen (4 = mit Rest). Gibt nur Zeichen zurück, damit zwei Kreise in ein Bild passen. */
function rolle(add, { D, x0, boden, u, k }) {
  const R = D / 2, w = u * TAU, cx = x0 + R * w, cy = boden - R, unten = Math.PI / 2;
  add(linie([14, boden + 6], [706, boden + 6], { stroke: "var(--leise)", "stroke-width": 2 }));
  add(el("circle", { cx, cy, r: R, fill: "var(--papier)", stroke: LILA, "stroke-opacity": .3, "stroke-width": 9 }));
  if (u > .02) { add(el("circle", { cx: x0, cy, r: R, fill: "none", stroke: LILA, "stroke-opacity": .55, "stroke-width": 4, "stroke-dasharray": "10 9" })); if (R > 60) add(schrift([x0, cy], "Start", "t-z")); }
  add(linie([cx - R * Math.cos(w), cy - R * Math.sin(w)], [cx + R * Math.cos(w), cy + R * Math.sin(w)], { stroke: BLAU, "stroke-width": 6 }));
  if (u < .999) add(zug(bogen(cx, cy, R, unten + w, unten + TAU), { stroke: LILA, "stroke-width": 9 }));
  if (u > .001) add(linie([x0, boden], [cx, boden], { stroke: LILA, "stroke-width": 9, "stroke-linecap": "butt" }));
  const y = boden + 34;
  for (let i = 0; i < Math.min(k, 3); i++) {
    const a = x0 + i * D, b = a + D; add(linie([a + 3, y], [b - 3, y], { stroke: BLAU, "stroke-width": 7, "stroke-linecap": "butt" }));
    for (const z of [a, b]) add(linie([z, y - 13], [z, y + 13], { stroke: "var(--text)", "stroke-width": 3 }));
  }
  if (k > 3) { const a = x0 + 3 * D, b = x0 + Math.PI * D; add(linie([a + 2, y], [b, y], { stroke: "var(--leise)", "stroke-width": 9, "stroke-linecap": "butt" })); add(linie([b, y - 13], [b, y + 13], { stroke: "var(--text)", "stroke-width": 3 })); add(schrift([b + 10, y + 4], "Rest", "", "start")); }
}
const phasen = (u, roll = .6) => ({ u: sanft(Math.min(u / roll, 1)), k: u <= roll ? 0 : Math.min(4, Math.floor((u - roll) / (1 - roll) * 4.4)) });

/* Zwischenstand: p von a bis b, danach weich */
const teil = (u, a, b) => sanft(Math.min(Math.max((u - a) / (b - a), 0), 1)), mix = (p, q, t) => p + (q - p) * t;
/* Kreis in n Stücken, Mitte (cx, cy). Erst wandert die untere Hälfte (u1), dann die obere (u2) in das Rechteck mit Mitte mx und Oberkante oben. */
function scheiben(add, { cx, cy, R, mx, oben, n, u1, u2, farbe = GELB, deck = .3, raender = [LILA, "var(--gut)"], dick = 7 }) {
  const a = TAU / n, h = n / 2, sx = R * Math.sin(a / 2), sy = R * Math.cos(a / 2), l = mx - h * sx;
  for (let i = 0; i < n; i++) {
    const ob = i >= h, j = ob ? i - h : i, t = ob ? u2 : u1; // j zählt von links nach rechts
    const w = mix(ob ? Math.PI + (j + .5) * a : Math.PI - (j + .5) * a, ob ? 1.5 * Math.PI : .5 * Math.PI, t);
    const px = mix(cx, l + (2 * j + (ob ? 2 : 1)) * sx, t), py = mix(cy, ob ? oben + sy : oben, t), b = bogen(px, py, R, w - a / 2, w + a / 2);
    add(el("polygon", { points: punkte([[px, py], ...b]), fill: "var(--papier)" })); add(el("polygon", { points: punkte([[px, py], ...b]), fill: farbe, "fill-opacity": deck, stroke: "var(--text)", "stroke-width": n > 16 ? 1.2 : 2, "stroke-linejoin": "round" }));
    add(zug(b, { stroke: raender[ob ? 1 : 0], "stroke-width": dick }));
  }
  return { l, r: l + 2 * h * sx, t: oben, b: oben + sy, sx };
}
const SR = 120, SX = 360, SY = 134, SO = 292; // Radius, Kreismitte und Oberkante vom Rechteck: Kreis und Rechteck im gleichen Maßstab
/* Oben der Kreis, darunter das Rechteck aus seinen Stücken. hoehe, unten: Text an den beiden Seiten ("?" bleibt neutral). radius: Text am Radius im Kreis */
function stuecke(svg, { n, u, hoehe = null, unten = null, radius = null }) {
  const add = leer(svg, unten !== null ? 500 : 430), a = TAU / n;
  add(el("circle", { cx: SX, cy: SY, r: SR, fill: GELB, "fill-opacity": .12 }));
  for (let i = 0; i < n; i++) add(linie([SX, SY], [SX + SR * Math.cos(i * a), SY + SR * Math.sin(i * a)], { stroke: "var(--text)", "stroke-width": 1, opacity: .45 }));
  add(zug(bogen(SX, SY, SR, 0, Math.PI), { stroke: LILA, "stroke-width": 7 })); add(zug(bogen(SX, SY, SR, Math.PI, TAU), { stroke: "var(--gut)", "stroke-width": 7 }));
  const k = scheiben(add, { cx: SX, cy: SY, R: SR, mx: SX, oben: SO, n, u1: teil(u, 0, .5), u2: teil(u, .5, 1) });
  if (radius !== null) { add(linie([SX, SY], [SX + SR, SY], { stroke: ORANGE, "stroke-width": 7 })); add(schrift([SX + SR + 16, SY], radius, "t-klein", "start")); }
  if (u < 1) return { add, ...k };
  if (hoehe !== null) { const x = k.l - 24, f = hoehe === "?" ? "var(--text)" : ORANGE; add(linie([x, k.t], [x, k.b], { stroke: f, "stroke-width": 6 })); for (const y of [k.t, k.b]) add(linie([x - 11, y], [x + 11, y], { stroke: f, "stroke-width": 4 })); if (hoehe) add(schrift([x - 20, (k.t + k.b) / 2], hoehe, hoehe === "?" ? "" : "t-klein", "end")); }
  if (unten !== null) { const y = k.b + 30, f = unten === "?" ? "var(--text)" : LILA; add(linie([k.l, y], [k.r, y], { stroke: f, "stroke-width": 6 })); for (const x of [k.l, k.r]) add(linie([x, y - 11], [x, y + 11], { stroke: f, "stroke-width": 4 })); if (unten) add(schrift([SX, y + 34], unten, unten === "?" ? "" : "t-z")); }
  return { add, ...k };
}
/* Der Radius löst sich aus dem Kreis und stellt sich neben das Rechteck. */
function radiusWandert(svg, u) {
  if (u >= 1) return void stuecke(svg, { n: 12, u: 1, radius: "Radius", hoehe: "Radius" });
  const { add, l, t, b } = stuecke(svg, { n: 12, u: 1, radius: "Radius" }), p = teil(u, .1, .9), w = -p * Math.PI / 2, x = mix(SX + SR / 2, l - 24, p), y = mix(SY, (t + b) / 2, p), r = SR / 2;
  add(linie([x - r * Math.cos(w), y - r * Math.sin(w)], [x + r * Math.cos(w), y + r * Math.sin(w)], { stroke: ORANGE, "stroke-width": 9 }));
}
/* Der lila halbe Rand biegt sich gerade und legt sich unter das Rechteck. Die Länge bleibt dabei gleich. */
function randWandert(svg, u) {
  if (u >= 1) return void stuecke(svg, { n: 24, u: 1, unten: "halber Umfang" });
  const { add, b } = stuecke(svg, { n: 24, u: 1, unten: null }); svg.setAttribute("viewBox", "0 0 720 500");
  const p = teil(u, .1, .9), kr = (1 - p) / SR, mx = SX, my = mix(SY + SR, b + 30, p), L = Math.PI * SR;
  add(zug(Array.from({ length: 41 }, (_, i) => { const q = (i / 40 - .5) * L; return kr < 1e-5 ? [mx + q, my] : [mx + Math.sin(q * kr) / kr, my - (1 - Math.cos(q * kr)) / kr]; }), { stroke: LILA, "stroke-width": 12 }));
}
/* Das Quadrat auf dem Radius legt sich 3-mal auf die Kreisstücke, ein Rest bleibt. */
function quadratPasst(svg, u) {
  const { add, l, r, t, b, sx } = stuecke(svg, { n: 40, u: Math.min(u / .4, 1), radius: "5 cm" }); svg.setAttribute("viewBox", "0 0 720 480");
  const q = (x, y, o = .35) => add(el("rect", { x, y, width: SR, height: SR, fill: ORANGE, "fill-opacity": o, stroke: ORANGE, "stroke-width": 5 }));
  q(SX, SY - SR, .25); add(schrift([SX + SR / 2, SY - SR / 2], "25 cm²", "t-klein"));
  for (let i = 0; i < 3; i++) { const p = teil(u, .42 + i * .17, .58 + i * .17); if (p > 0) { q(mix(SX, l + sx / 2 + i * SR, p), mix(SY - SR, t, p)); if (p === 1) add(schrift([l + sx / 2 + (i + .5) * SR, (t + b) / 2], String(i + 1), "t-klein")); } }
  if (u >= 1) { add(schrift([r + 24, (t + b) / 2], "Rest", "", "start")); }
}

/* Torte von oben, Durchmesser 2 m. laenge = Band in Metern, der Umfang ist rund 6,28. */
function torteOben(svg, { laenge = TAU, text = "2 m", bandText = null }) {
  const add = leer(svg, 380), x = 360, y = 190, R = 145, w = laenge / 2, s = -Math.PI / 2;
  add(el("rect", { width: 720, height: 380, fill: "#f3e3c3" })); add(el("circle", { cx: x, cy: y, r: R, fill: "#fff8ea", stroke: "#e7c98f", "stroke-width": 4 }));
  for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + .22; add(el("circle", { cx: x + 116 * Math.cos(a), cy: y + 116 * Math.sin(a), r: 11, fill: "#c81e3a" })); }
  // zu lang: Das überstehende Ende läuft außen weiter
  const r = v => R + 10 + (Math.abs(v) > Math.PI ? 16 : 0), voll = Math.min(w, Math.PI);
  add(zug(bogen(x, y, R + 10, s - voll, s + voll), { stroke: BAND, "stroke-width": 17 }));
  if (w > Math.PI + .02) add(zug(bogen(x, y, r(9), s + Math.PI, s + 2 * w - Math.PI), { stroke: "#9c2417", "stroke-width": 15 }));
  add(linie([x - R, y], [x + R, y], { stroke: BLAU, "stroke-width": 6 })); add(schrift([x, y + 30], text, "t-gross"));
  if (bandText) { add(linie([x + 118, y - 102], [x + 158, y - 122], { stroke: BAND, "stroke-width": 3 })); const e = add(schrift([x + 168, y - 124], bandText, "", "start")); e.style.fill = "#a3240f"; }
}

/* Torte von vorn, leicht von oben. luecke = halber Winkel ohne Band, 0 = zu. */
const TORTE = { x: 330, y: 270, rx: 175, ry: 42, h: 120 };
function torteVorn(svg, { luecke = 1.14, loch = false, schleife = false }) {
  const add = leer(svg, 470), { x, y, rx, ry, h } = TORTE;
  add(el("rect", { width: 720, height: 370, fill: "#fbe9d2" })); add(el("rect", { y: 370, width: 720, height: 100, fill: "#c99b6a" }));
  add(el("ellipse", { cx: x, cy: y + h + 6, rx: rx + 34, ry: ry + 12, fill: "#fff", stroke: "#cfc6b6", "stroke-width": 3 }));
  add(el("path", { d: `M${x - rx} ${y}V${y + h}A${rx} ${ry} 0 0 0 ${x + rx} ${y + h}V${y}Z`, fill: "#f6d9b0" }));
  const band = (a, b) => { const ps = Array.from({ length: 21 }, (_, i) => { const w = a + (b - a) * i / 20; return [x + rx * Math.sin(w), y + 48 + ry * Math.cos(w)]; }); add(el("polygon", { points: punkte([...ps, ...ps.map(p => [p[0], p[1] + 30]).reverse()]), fill: BAND })); };
  if (luecke < 1.56) { band(luecke, 1.5708); band(-1.5708, -luecke); }
  add(el("ellipse", { cx: x, cy: y, rx, ry, fill: "#fff8ea", stroke: "#e7c98f", "stroke-width": 3 }));
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .26; add(el("circle", { cx: x + rx * .85 * Math.cos(a), cy: y + ry * .82 * Math.sin(a) - 5, r: 9, fill: "#c81e3a" })); }
  if (loch) add(el("ellipse", { cx: x, cy: y, rx: 52, ry: 14, fill: "#b9834a" }));
  if (schleife) { const b = y + 48 + ry + 15; add(el("path", { d: `M${x} ${b}l-44-24v48zM${x} ${b}l44-24v48z`, fill: BAND, stroke: "#9c2417", "stroke-width": 3, "stroke-linejoin": "round" })); add(el("circle", { cx: x, cy: b, r: 10, fill: "#9c2417" })); }
  return add;
}

/* ---------- Professor ---------- */
const PROF_GR = 1.35;
const profDazu = (svg, wie = "steht") => { const p = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); p.innerHTML = `<g transform="scale(${PROF_GR})">${profBild(wie)}</g>`; svg.append(p); return p; };
/* Sprechblase: Es steht immer dabei, wer spricht */
const spricht = (blase, t) => { blase.innerHTML = `<small>Professor Daumen:</small> ${t}`; blase.hidden = false; };
const sahne = (add, s = 1) => [[-74, -14, 15], [-46, -26, 19], [48, -24, 18], [76, -10, 14], [-22, 4, 20], [24, 5, 20]].forEach(([a, b, r]) => add(el("circle", { cx: TORTE.x + a * s, cy: TORTE.y + b * s, r, fill: "#fff", stroke: "#eadfc8", "stroke-width": 2 })));
/* ---------- Denkblase im Film: erst die Mathefrage, dann sein Denkfehler ---------- */
/* Die Blase ist auch im Dunkelmodus weiß, darum stehen hier feste Farben. bild(g) zeichnet den Inhalt in die Gruppe g */
const denkText = (g, x, y, t, px = 60, f = "#24221f") => { const e = schrift([x, y], t); e.style.cssText = `font-size:${px}px;font-weight:700;fill:${f};stroke:none`; g.append(e); };
const denkBlase = (svg, kasten, bild) => { const g = gedankenblase(e => svg.append(e), kasten); bild(g); return g; };
const denkBlende = (g, von, nach) => g.animate([{ opacity: von }, { opacity: nach }], { duration: von < nach ? 300 : 200, fill: "both" }).finished;
async function denkAblauf(svg, alt, kasten, frage, irrtum) {
  for (const [bild, ms] of [[frage, 2800], [irrtum, 1700]]) { const g = denkBlase(svg, kasten, bild); await denkBlende(g, 0, 1); await warte(ms); if (alt()) return; await denkBlende(g, 1, 0); g.remove(); }
}
const denkPfeil = (g, x1, x2, y, beide = true) => { const f = { stroke: "#1259a8", "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" }, r = Math.sign(x2 - x1) * 12; g.append(el("path", { d: `M${x1} ${y}H${x2}m${-r} -10l${r} 10l${-r} 10${beide ? `M${x1 + r} ${y - 10}l${-r} 10l${r} 10` : ""}`, ...f })); };
const denkTorte = (g, y = 0) => g.append(el("circle", { cx: 158, cy: 95, r: 55, fill: "#fff8ea", stroke: BAND, "stroke-width": 11 }));
const bandLang = g => { // Mathefrage: Wie lang ist das rote Band, das außen herum passt?
  denkTorte(g); denkPfeil(g, 111, 205, 112); denkText(g, 158, 83, "2 m", 38, "#1259a8");
  g.append(el("rect", { x: 270, y: 120, width: 210, height: 18, fill: BAND })); denkText(g, 375, 78, "?", 76, "#8a1660"); };
const hinHer = g => { denkTorte(g); denkPfeil(g, 114, 202, 80, false); denkPfeil(g, 202, 114, 110, false); denkText(g, 376, 97, "2 m + 2 m", 48, "#1259a8"); }; // sein Denkfehler: einmal hin, einmal zurück
/* Schlussbild: die Torte von oben. 4 m Band sind drauf, wie viel fehlt? */
const luecke = g => { const [X, Y, R] = [262, 92, 60], w = Math.PI - 2, p = a => `${X + R * Math.cos(a)} ${Y + R * Math.sin(a)}`, bogen = (a, b, gr, f) => g.append(el("path", { d: `M${p(a)}A${R} ${R} 0 ${gr} 1 ${p(b)}`, fill: "none", stroke: f, "stroke-width": 15 }));
  g.append(el("circle", { cx: X, cy: Y, r: R - 9, fill: "#fff8ea", stroke: "#e7c98f", "stroke-width": 3 })); bogen(w, TAU - w, 1, BAND); denkPfeil(g, X - 47, X + 47, Y + 18); denkText(g, X, Y - 12, "2 m", 38, "#1259a8"); denkText(g, 138, Y, "4 m", 48, BAND); denkText(g, 384, Y, "?", 100, "#8a1660"); denkPfeil(g, 352, 326, Y, false); g.lastChild.style.stroke = "#8a1660"; };
const T_KASTEN = { x: 40, y: 5, b: 500, h: 170 };
/* Er zieht das zu kurze Band zusammen. Es reißt ihm aus der Hand, er landet kopfüber in der Torte. */
async function szeneTorte(ziel, blase, fertig = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf, sag = t => spricht(blase, t);
  blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen steht neben einer großen runden Torte. Sie ist 2 Meter breit. Er fragt sich: Wie lang muss das rote Band außen herum sein? Er denkt: 2 Meter hin und 2 Meter zurück. Vorne bleibt eine breite Lücke. Er zieht die Enden zusammen, das Band schnellt zurück, und er landet kopfüber in der Torte. Nur seine Beine schauen heraus. In der Denkblase steht 2 Meter plus 2 Meter mit dem Schild: falsch. Jetzt sieht man die Torte von oben: 4 Meter Band liegen darum, ein großes Stück fehlt. Dort steht ein Fragezeichen."></svg>';
  const svg = ziel.firstChild, { x, y, rx, ry } = TORTE, WEIT = Math.PI - 2; // 4 m von 6,28 m, die Lücke liegt vorne
  const schritt = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  const steckt = (wackel = 0) => {
    const add = torteVorn(svg, { luecke: WEIT });
    const c = el("clipPath", { id: "torten-rand" }); c.append(el("path", { d: `M0-200H720V${y}H${x + 60}Q${x} ${y + 26} ${x - 60} ${y}H0Z` })); svg.append(c);
    const g = el("g", { "clip-path": "url(#torten-rand)" }); svg.append(g); const z = Math.min(Math.abs(wackel), 8) * 3, p = profDazu(g, ["steht", { bein1: [30 - z, -4 - z, 10], bein2: [-14 + z, -52 + z, -20], gesicht: "erschrocken" }]); p.style.transform = ort(x, y - 88, 180 + wackel); sahne(add);
  };
  /* zieht: Lücke g, Enden hängen an seinen Händen */
  const zieht = (g, px, w = 0) => {
    const add = torteVorn(svg, { luecke: g }), hand = [[px - 68, 300], [px + 24, 356]];
    [-1, 1].forEach((s, i) => { const e = [x + s * rx * Math.sin(g), y + 63 + ry * Math.cos(g)]; add(linie(e, hand[i], { stroke: BAND, "stroke-width": 15 })); });
    const p = profDazu(svg, ["peilt", { arm: [107, 107], hand: "faust", bein1: [26, 6], bein2: [-20, -30, -10] }]); p.style.transform = ort(px, 440, w); return p;
  };
  const frage = () => denkBlase(svg, { ...T_KASTEN, kopf: [246, 238] }, luecke);
  if (ruhig) { steckt(); frage(); sag("„Mmpf. Zu kurz.“"); return fertig(); }
  torteVorn(svg, { luecke: WEIT }); let p = profDazu(svg, ["steht", { arm: [40, 150] }]); p.style.transform = ort(610, 440); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, { ...T_KASTEN, kopf: [596, 218] }, bandLang, hinHer); if (alt()) return;
  sag("„Vorne fehlt noch etwas.“");
  laufen(s => p.querySelector(s), 1200);
  await schritt(1200, u => { p.style.transform = ort(610 - 250 * sanft(u), 440 - Math.abs(Math.sin(u * 16)) * 5); }); if (alt()) return;
  await warte(600); if (alt()) return;
  sag("„Dann ziehe ich eben.“");
  await schritt(1700, u => zieht(WEIT - .72 * sanft(u), 360, Math.sin(u * 50) * 2.5 * u)); if (alt()) return;
  blase.hidden = true;
  await schritt(620, u => { // Bogen: hoch über die Torte, dabei einmal auf den Kopf
    torteVorn(svg, { luecke: WEIT }); p = profDazu(svg, "erschrickt");
    p.style.transform = ort(360 + (x - 360) * u, 440 + (y - 88 - 440) * u - 190 * Math.sin(Math.PI * u), 180 * u);
  }); if (alt()) return;
  await schritt(1200, u => steckt(Math.sin(u * 22) * 13 * (1 - u))); if (alt()) return; await warte(600); if (alt()) return; await schritt(500, u => steckt(5 * Math.sin(u * 2 * Math.PI))); if (alt()) return; await warte(500); if (alt()) return;
  sag("„Mmpf. Zu kurz.“"); await denkFalsch(svg, alt, { ...T_KASTEN, kopf: [246, 238] }, hinHer); if (alt()) return; await denkBlende(frage(), 0, 1); await warte(1500); if (!alt()) fertig();
}
function szeneFest(u) {
  const z = $("szene-ende"); let svg = z.firstChild;
  if (!svg) { svg = el("svg", { role: "img", "aria-label": "Das rote Band legt sich einmal ganz um die Torte und bekommt eine Schleife. Oben in der Torte ist ein Loch. Professor Daumen steht daneben und hat Sahne auf dem Kopf." }); z.append(svg); }
  const add = torteVorn(svg, { luecke: 1.5708 * (1 - teil(u, .1, .8)), loch: true, schleife: u >= .85 }), p = profDazu(svg, "stolz"); p.style.transform = ort(605, 440);
  for (const [a, b, r] of [[-22, -178, 15], [2, -188, 20], [25, -176, 14], [-30, -140, 7]]) add(el("circle", { cx: 605 + a, cy: 440 + b, r, fill: "#fff", stroke: "#d8cdb6", "stroke-width": 2 }));
}

/* ---------- Rechnen mit π: 3,14 und π-Taste gelten beide ---------- */
/* f rechnet mit dem übergebenen π. Erlaubt ist der Bereich zwischen beiden Ergebnissen, dazu großzügiges Runden. */
const mitPi = f => { const a = f(3.14), b = f(Math.PI); return { wert: (a + b) / 2, tol: Math.abs(a - b) / 2 + Math.min(.5, .01 * b) }; };
const irr = (f, text) => { const { wert } = mitPi(f); return { wert, tol: .011 * wert + .01, text }; };
const mal3 = (v, text = "Du hast mit 3 gerechnet. Das ist etwas zu wenig. Nimm 3,14.") => ({ wert: v, tol: .004 * v + .01, text });
const eins = n => zahl(rund(n, 1), 1);
/* Knopf „Noch mal ansehen“ oben im Bild. Ohne Bewegung steht gleich das Endbild da, dann fehlt er. */
const noch = (id, f) => { const b = $(id + "-noch"); b.hidden = ruhig; b.onclick = f; };
const zeigBewegt = (id, ms, f, start) => { const los = () => lauf($(id), ms, f, start);
  // Nach der Antwort bleibt das Bild oben am Bildschirm stehen, sonst liefe die Bewegung am Handy ungesehen ab
  if ($(id).closest(".seite").querySelector(".geloest")) $(id).closest(".rahmen").classList.add("klebt");
  los(); noch(id, los); };
/* Aufgabe in zwei Schritten. Wer gleich das Endergebnis eintippt, ist fertig. s1.nach: was nach Schritt 1 passiert */
function zweiSchritte(ziel, s1, s2) {
  const zwei = () => { s1.nach(); frag(ziel, { ...s2, frage: "Schritt 2 von 2: " + s2.frage }); };
  frag(ziel, { ...s1, ok: "", offen: true, frage: "Schritt 1 von 2: " + s1.frage, dann: () => { zwei(); ziel.querySelector("input").focus({ preventScroll: true }); } });
  ziel.querySelector("form").addEventListener("submit", ev => {
    const t = ziel.querySelector("input").value; if (!nahe(lies(t), s2.wert, s2.tol)) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); zwei(); ziel.querySelector("input").value = t; ziel.querySelector("form").requestSubmit(); }, true);
}
/* Weicht das Ergebnis mit der π-Taste sichtbar ab, steht es dabei */
const taste = (f, e) => eins(f(3.14)) === eins(f(Math.PI)) ? "" : ` Mit der π-Taste kommen ${eins(f(Math.PI))} ${e} heraus.`;
/* Mal und geteilt nie am Zeilenende trennen */
const fest = t => t.replace(/ ([·:]) (?=\S)/g, "\u00a0$1\u00a0");
const frag = (ziel, o) => aufgabe(ziel, { ...o, ok: fest(o.ok), hilfen: o.hilfen.map(fest), fehler: o.fehler.map(f => ({ ...f, text: fest(f.text) })) });
const NUR_EINS = " Runde auf eine Stelle nach dem Komma.";
const fast = (l, sonst) => n => Math.abs(n - l) < .035 * l ? "Fast. Rechne mit 3,14 und runde erst ganz am Ende." : sonst;

/* ---------- 1 Die Torte ---------- */
$("band").oninput = () => {
  const l = +$("band").value, t = $("band-text"), genau = Math.abs(l - TAU) < .06;
  torteOben($("t1"), { laenge: genau ? TAU : l });
  t.classList.toggle("gut", genau);
  t.textContent = genau ? "Passt! Wie viele Meter das sind, rechnest du am Ende selbst aus. Ganz ohne Probieren." : l < TAU ? "Zu kurz. Unten ist noch eine Lücke." : "Zu lang. Ein Stück steht über.";
  $("band").setAttribute("aria-valuetext", t.textContent);
  if (genau) fertigMit($("torte-1"));
};
$("band").oninput();
beimZeigen["torte-1"] = einmal(filmBuehne($("torte-1"), szeneTorte));
const T2 = { R: 165, hoehe: 370, durch: ["Durchmesser", "18 cm"] };
kreis($("t2"), { ...T2, radius: ["Radius", "?"] });
/* Der Radius klappt nach links und nach rechts auf den Durchmesser: Er passt 2-mal hinein. */
const t2 = u => { kreis($("t2"), { ...T2, radius: ["Radius", "9 cm"] }); const R = T2.R;
  [[teil(u, .05, .45), -1], [teil(u, .55, .95), 1]].forEach(([p, s]) => { if (!p) return; const w = -Math.PI / 2 + s * p * Math.PI / 2; $("t2").append(linie([360, 185], [360 + R * Math.cos(w), 185 + R * Math.sin(w)], { stroke: ORANGE, "stroke-width": 13, opacity: .8 })); });
  if (u >= 1) for (const x of [-1, 1]) $("t2").append(schrift([360 + x * R * .55, 160], x < 0 ? "9 cm" : "", "t-klein")); };
frag($("a-t2"), { frage: "Der Durchmesser ist 18 cm lang. Wie lang ist der Radius?", einheit: "cm", wert: 9,
  ok: "Der Radius geht nur bis zur Mitte. Schau ins Bild: Er passt genau 2-mal in den Durchmesser. Also 18 : 2 = 9.", dann: () => zeigBewegt("t2", 3200, t2, 500),
  fehler: [{ wert: 36, text: "Du hast verdoppelt. Schau ins Bild: Ist der Radius länger oder kürzer als der Durchmesser?" }, { wert: 18, text: "18 cm ist der Durchmesser, also von Rand zu Rand. Der Radius geht nur von der Mitte bis zum Rand." }],
  sonst: "Vergleich die beiden Strecken im Bild. Wie oft passt der Radius in den Durchmesser?", hilfen: ["Der Durchmesser geht genau durch die Mitte.", "Von der Mitte bis zum Rand ist es die Hälfte davon.", "18 : 2 = 9."] });

/* ---------- 2 Abrollen ---------- */
const w1 = u => { const add = leer($("w1"), 285); rolle(add, { D: 168, x0: 95, boden: 195, ...phasen(u) }); };
w1(1); beimZeigen["rollen-1"] = () => zeigBewegt("w1", 7500, w1, 500);
frag($("a-w1"), { frage: "Unter der lila Strecke liegt der blaue Durchmesser, immer wieder hintereinander. Wie oft passt er ganz hinein?", einheit: "-mal", wert: 3,
  ok: "3-mal passt er ganz hinein. Dann bleibt noch ein kleiner Rest.",
  fehler: [{ wert: 4, text: "Der Rest ist viel kürzer als der Durchmesser. Zähl nur die blauen Stücke." }, { wert: 3.14, tol: .03, text: "So genau brauchst du es noch nicht. Zähl nur die ganzen blauen Stücke." }],
  sonst: "Zähl die blauen Stücke unter der lila Strecke.", hilfen: ["Jedes blaue Stück ist ein Durchmesser.", "Der Rest ist kürzer. Er zählt nicht mit.", "Es sind 3 blaue Stücke."] });
const w2 = u => { const add = leer($("w2"), 420), g = phasen(u);
  rolle(add, { D: 82, x0: 62, boden: 105, u: 1, k: 4 });
  rolle(add, { D: 164, x0: 103, boden: 335, ...g }); if (u === 0) add(schrift([430, 270], "?", "t-gross")).style.fontSize = "60px"; };
w2(0);
auswahl($("a-w2"), { frage: "Der untere Kreis ist doppelt so breit. Er rollt auch einmal herum. Wie oft passt sein eigener Durchmesser in seinen Umfang?", antworten: [
  ["Gut 6-mal", false, "Der Umfang ist zwar doppelt so lang. Aber auch der Durchmesser, den du hineinlegst, ist doppelt so lang."],
  ["Gut 3-mal", true, "Umfang und Durchmesser sind beide doppelt so lang. Darum passt der Durchmesser wieder gut 3-mal hinein. Das ist bei jedem Kreis so."],
  ["Gut 1-mal", false, "Der große Durchmesser ist länger, das stimmt. Aber auch der große Kreis rollt eine längere Strecke."]], dann: () => zeigBewegt("w2", 6500, w2, 400) });
const W3 = { art: "teller", durch: "25 cm", rand: "78,5 cm" }; kreis($("w3"), W3);
frag($("a-w3"), { frage: "Wie oft passt der Durchmesser in den Umfang? Rechne es genauer aus als „gut 3-mal“. Runde auf zwei Stellen nach dem Komma.", einheit: "-mal", wert: 3.14, tol: .011,
  ok: "78,5 : 25 = 3,14. Ungefähr 3,14 kommt bei jedem Kreis heraus, egal wie groß er ist.",
  fehler: [{ wert: 3, tol: .04, text: "Ja, 3-mal ganz. Hier wollen wir es genauer wissen, mit zwei Stellen nach dem Komma." }, { wert: 3.15, tol: .051, text: "Fast. Schreib zwei Stellen nach dem Komma auf." }, { wert: 1962.5, tol: 1, text: "Du hast malgenommen. „Wie oft passt es hinein?“ rechnest du mit geteilt." }, { wert: .318, tol: .01, text: "Du hast andersherum geteilt. Rechne Umfang geteilt durch Durchmesser." }],
  sonst: "Es muss etwas mehr als 3 sein. Mit welcher Rechenart findest du heraus, wie oft etwas hineinpasst?", hilfen: ["3-mal 25 cm sind 75 cm. Es bleiben noch 3,5 cm übrig. Es ist also etwas mehr als 3-mal.", "„Wie oft passt es hinein?“ rechnest du mit geteilt: Umfang geteilt durch Durchmesser.", "78,5 : 25 = 3,14."] });

/* ---------- 3 Umfang ---------- */
kreis($("u1"), { durch: "10 cm", rand: "U = ?", hoehe: 310, R: 125 });
$("heft-u").innerHTML = heftSchritte([["Der Durchmesser passt π-mal in den Umfang. Darum malnehmen.", "U = π · d"], ["Setz ein: π ist ungefähr 3,14. Der Durchmesser d ist 10 cm. Das Zeichen ≈ heißt „ungefähr“.", "U ≈ 3,14 · 10"], ["Rechne aus.", "U ≈ 31,4 cm"]]);
const ZEIG = (id, o) => () => kreis($(id), o);
const U2 = { art: "topf", durch: "20 cm" }; kreis($("u2"), { ...U2, rand: "?" });
frag($("a-u2"), { frage: "Der Topf hat einen Durchmesser von 20 cm. Wie lang ist sein Rand, einmal außen herum?" + NUR_EINS, einheit: "cm", ...mitPi(p => p * 20),
  ok: "U ≈ 3,14 · 20 = 62,8.", dann: ZEIG("u2", { ...U2, rand: "62,8 cm" }),
  fehler: [irr(p => p * 40, "Du hast den Durchmesser verdoppelt. 20 cm ist aber schon der ganze Durchmesser."), irr(p => p * 10, "Du hast mit dem Radius gerechnet. Der Umfang ist π mal Durchmesser."), irr(p => p * 100, "Das ist die Fläche innen im Topf. Gefragt ist der Rand."), irr(p => p * 400, "Du hast 20 · 20 gerechnet. Für den Rand brauchst du nur π · 20."), mal3(60), { wert: 40, text: "40 cm ist 2-mal der Durchmesser. Er passt aber π-mal in den Umfang." }],
  sonst: fast(62.8, "Der Durchmesser passt π-mal in den Umfang. Also π mal Durchmesser."), hilfen: ["Gesucht ist der Rand, also der Umfang: U = π · d.", "d ist der Durchmesser, hier 20 cm. Für π nimmst du 3,14.", "3,14 · 20 = 62,8."] });
const U3 = { art: "manege", radius: "6 m", R: 145 }; kreis($("u3"), { ...U3, durch: "?", rand: "" });
const U3_FALSCH = [irr(p => p * 6, "Du hast 3,14 · 6 gerechnet. 6 m geht aber nur von der Mitte bis zum Rand. Das ist der Radius. In U = π · d gehört der Durchmesser."), irr(p => p * 36, "Das ist die Fläche der Manege. Das Pferd läuft aber am Rand entlang."), mal3(36)];
zweiSchritte($("a-u3"), { frage: "Wie lang ist der Durchmesser?", einheit: "m", wert: 12, nach: () => { kreis($("u3"), { ...U3, durch: "12 m", rand: "?" }); $("u3-stand").innerHTML = "<strong>Richtig.</strong> Der Radius ist 6 m lang, der Durchmesser 2 · 6 = 12 m."; },
    fehler: [{ wert: 6, text: "6 m ist der Radius. Der Durchmesser geht von Rand zu Rand." }, { wert: 3, text: "Du hast halbiert. Der Durchmesser ist aber länger als der Radius." }, ...U3_FALSCH],
    sonst: "Der Durchmesser geht von Rand zu Rand, durch die Mitte. Wie oft passt der Radius hinein?", hilfen: ["Der Radius geht nur bis zur Mitte. Bis zum anderen Rand ist es noch einmal so weit.", "2 · 6 = 12."] },
  { frage: "Wie weit läuft das Pferd?" + NUR_EINS, einheit: "m", ...mitPi(p => p * 12),
    ok: "U ≈ 3,14 · 12 ≈ 37,7. Oft steht auch da: U = 2 · π · r. Das ist dasselbe, denn 2 · r ist der Durchmesser.", dann: ZEIG("u3", { ...U3, durch: "12 m", rand: "37,7 m" }),
    fehler: [...U3_FALSCH, { wert: 12, text: "12 m ist der Durchmesser. Das Pferd läuft aber außen herum. Da fehlt noch π." }],
    sonst: fast(37.7, "Das Pferd läuft am Rand. Gesucht ist der Umfang: U = π · d."), hilfen: ["Das Pferd läuft am Rand entlang. Gesucht ist der Umfang: U = π · d.", "3,14 · 12 = 37,68. Gerundet sind das 37,7."] });
kreis($("u4"), { art: "eimer", durch: "d = ?", rand: "94,2 cm", hoehe: 310, R: 125 });
$("heft-d").innerHTML = heftSchritte([["Die Regel bleibt gleich: Umfang ist π mal Durchmesser.", "U = π · d"], ["Setz ein, was du kennst. Der Umfang ist 94,2 cm, π ist ungefähr 3,14.", "94,2 ≈ 3,14 · d"], ["Vor dem d steht „3,14 ·“. Das Gegenteil von mal ist geteilt. Teile beide Seiten der Gleichung durch 3,14.", "94,2 : 3,14 ≈ d"], ["Rechne aus.", "d ≈ 30 cm"]]);
const U5 = { art: "saeule", rand: "314 cm" }; kreis($("u5"), { ...U5, durch: "?" });
frag($("a-u5"), { frage: "Der Umfang der Säule ist 314 cm. Wie lang ist ihr Durchmesser? Runde auf ganze Zentimeter.", einheit: "cm", ...mitPi(p => 314 / p),
  ok: "314 : 3,14 = 100. Die Säule ist also 1 m dick.", dann: ZEIG("u5", { ...U5, durch: "100 cm" }),
  fehler: [irr(p => 314 * p, "Du hast malgenommen. Der Durchmesser muss aber viel kürzer sein als der Umfang."), irr(p => 157 / p, "Das ist der Radius. Gefragt ist der Durchmesser, also von Rand zu Rand."), { wert: 157, text: "Du hast halbiert. Der Durchmesser passt aber nicht 2-mal in den Umfang, sondern π-mal." }, mal3(104.67)],
  sonst: n => n > 314 ? "Der Durchmesser muss kürzer sein als der Umfang." : fast(100, "Der Durchmesser passt π-mal in den Umfang. Wie kommst du vom Umfang zurück?")(n), hilfen: ["U = π · d. Du kennst U und suchst d.", "Das Gegenteil von mal ist geteilt: 314 geteilt durch 3,14.", "314 : 3,14 = 100."] });

/* ---------- 4 Fläche ---------- */
const f1 = u => stuecke($("f1"), { n: 12, u, hoehe: "?", radius: "Radius" }), f2 = u => stuecke($("f2"), { n: 24, u, unten: "?" });
f1(1); f2(1); beimZeigen["flaeche-1"] = einmal(() => zeigBewegt("f1", 5600, f1, 900)); beimZeigen["flaeche-2"] = einmal(() => zeigBewegt("f2", 5600, f2, 900));
auswahl($("a-f1"), { frage: "Wie hoch ist das Rechteck unten im Bild?", antworten: [
  ["So lang wie der Durchmesser", false, "Der Durchmesser geht durch den ganzen Kreis. Ein Stück reicht aber nur von der Mitte bis zum Rand."],
  ["So lang wie der Radius", true, "Die Spitze von jedem Stück war die Mitte vom Kreis. Von dort bis zum Rand ist es ein Radius. Schau ins Bild: Er passt genau."],
  ["So lang wie der Umfang", false, "Der Umfang ist der Rand, einmal herum. Gefragt ist die Strecke von der Spitze bis zum Rand."]],
  dann: () => zeigBewegt("f1", 2600, u => radiusWandert($("f1"), u)) });
auswahl($("a-f2"), { frage: "Wie lang ist die untere Seite vom Rechteck?", antworten: [
  ["So lang wie der ganze Umfang", false, "Unten liegt nur der lila Teil. Der grüne Teil vom Rand liegt oben."],
  ["So lang wie der Durchmesser", false, "Unten liegen Stücke vom Rand, nicht der Weg quer durch den Kreis."],
  ["So lang wie der halbe Umfang", true, "Die eine Hälfte vom Rand liegt unten, die andere Hälfte oben. Schau ins Bild: Der halbe Rand wird gerade und passt darunter."]],
  dann: () => zeigBewegt("f2", 3000, u => randWandert($("f2"), u)) });
stuecke($("f3"), { n: 40, u: 1, radius: "r", hoehe: "r", unten: "halber Umfang" });
$("heft-f").innerHTML = heftSchritte([["Rechteck: Länge mal Breite. Hier ist das halber Umfang mal Radius.", "A = halber U · r"], ["Der ganze Umfang ist π · d. Davon nimmst du die Hälfte.", "halber U = π · d : 2"], ["d : 2 ist der halbe Durchmesser, also der Radius r.", "halber U = π · r"], ["Setz das oben ein.", "A = π · r · r"], ["Für r · r schreibt man kurz r².", "A = π · r²"]]);
const F4 = { R: 150, hoehe: 340, radius: "5 cm", raster: 5 }; kreis($("f4"), { ...F4, quadrat: "?" });
frag($("a-f4"), { frage: "Wie groß ist die Fläche vom orangen Quadrat?", einheit: "cm²", wert: 25,
  ok: "r² = 5 · 5 = 25. Schau ins Bild: Auf die Kreisstücke passt das Quadrat gut 3-mal, genauer π-mal. Darum rechnest du π · r².", dann: () => zeigBewegt("f4", 7000, u => quadratPasst($("f4"), u), 1200),
  fehler: [{ wert: 10, text: "Du hast 5 · 2 gerechnet. Die kleine 2 heißt aber: 5 mal sich selbst, also 5 · 5." }, { wert: 20, text: "20 cm ist der Weg um das Quadrat herum. Gefragt ist, wie viele Kästchen darin liegen." }, irr(p => p * 25, "Das ist schon die Fläche vom ganzen Kreis. Gefragt ist hier nur das orange Quadrat.")],
  sonst: "Wie viele Kästchen liegen in einer Reihe? Wie viele Reihen sind es?", hilfen: ["In einer Reihe liegen 5 Kästchen. Es sind 5 Reihen.", "Also 5 · 5, nicht 5 · 2.", "5 · 5 = 25."] });
kreis($("f5"), { radius: "3 cm", flaeche: "A = ?", hoehe: 310, R: 130 });
$("heft-a").innerHTML = heftSchritte([["Schreib die Regel auf.", "A = π · r²"], ["Setz ein: π ist ungefähr 3,14. Der Radius ist 3 cm.", "A ≈ 3,14 · 3²"], ["Zuerst das Quadrat: 3 · 3 = 9.", "A ≈ 3,14 · 9"], ["Dann mal 3,14. Das sind 28,26. Runde auf eine Stelle nach dem Komma.", "A ≈ 28,3 cm²"]]);

/* ---------- 5 Im Alltag ---------- */
{ const add = leer($("s1"), 250);
  [[190, "Rand", "Umfang"], [530, "Inneres", "Fläche"]].forEach(([x, a, b], i) => { add(el("circle", { cx: x, cy: 98, r: 84, fill: i ? GELB : "none", "fill-opacity": .35, stroke: i ? "var(--leise)" : LILA, "stroke-width": i ? 2 : 11 })); add(schrift([x, 98], a, i ? "t-fl" : "t-z")); add(schrift([x, 218], b)); }); }
{ const offen = new Set();
  [["Um ein rundes Beet kommt ein Zaun. Wie lang wird er?", 0, "Der Zaun steht nur am Rand."],
   ["Eine runde Tischplatte wird oben angemalt. Wie viel Farbe brauchst du?", 1, "Die Farbe kommt auf die ganze Platte."],
   ["Ein Rad dreht sich einmal. Wie weit rollt es dabei?", 0, "Beim Rollen wickelt sich der Rand ab."],
   ["Ein Rasensprenger spritzt rundherum. Wie viel Rasen wird nass?", 1, "Alles im Kreis wird nass, nicht nur der Rand."],
   ["An eine runde Tischdecke wird außen eine Borte genäht. Wie viel Borte brauchst du?", 0, "Eine Borte ist ein Zierband. Sie kommt nur an den Rand."]].forEach(([t, l, warum], i) => {
    const li = document.createElement("li"), p = document.createElement("p"), d = document.createElement("div"), s = document.createElement("small"); p.textContent = t; s.setAttribute("role", "status"); offen.add(i); li.append(p, d, s); $("sorten").append(li);
    ["Umfang", "Fläche"].forEach((n, j) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; d.append(b);
      b.onclick = () => { if (!offen.has(i)) return;
        if (j !== l) { s.textContent = `Noch nicht. ${l ? "Geht es hier nur um den Rand, oder um alles innen?" : "Geht es hier um alles innen, oder nur um den Rand?"}`; return; }
        offen.delete(i); b.classList.add("stimmt"); b.textContent = "✓ " + n; s.textContent = warum;
        if (!offen.size) { const m = $("sorten-text"); m.className = "antwort ok"; m.innerHTML = "<p><strong>Alles richtig.</strong> Frag dich zuerst: Geht es um den Rand oder um alles innen? Rand: Umfang. Innen: Fläche.</p>"; geloest($("sorten"), m); inSicht(m); } }; });
  }); }
const S2 = { art: "rasen", radius: "7 m", hoehe: 360, R: 150 }; kreis($("s2"), { ...S2, flaeche: "?" });
frag($("a-s2"), { frage: "Wie viele Quadratmeter Rasen werden nass?" + NUR_EINS, einheit: "m²", ...mitPi(p => p * 49),
  ok: "7 m ist der Radius. A ≈ 3,14 · 7 · 7 = 3,14 · 49 ≈ 153,9.", dann: ZEIG("s2", { ...S2, flaeche: "153,9 m²" }),
  fehler: [irr(p => p * 14, "Du hast 3,14 · 7 · 2 gerechnet. Das ist der Umfang, also nur der Rand. Für die Fläche brauchst du 7 · 7."), irr(p => p * 196, "Du hast mit dem Durchmesser gerechnet. In A = π · r² gehört der Radius, hier 7 m."), { wert: 49, text: "49 ist 7 · 7. Da fehlt noch π." }, irr(p => p * 7, "Du hast nur einmal mit 7 malgenommen. r² heißt 7 · 7."), irr(p => (p * 7) ** 2, "Du hast π mit quadriert. Rechne erst 7 · 7 und dann mal 3,14."), mal3(147)],
  sonst: fast(153.9, "Gesucht ist die Fläche: A = π · r²."), hilfen: ["Alles im Kreis wird nass. Gesucht ist also die Fläche: A = π · r².", "7 m geht von der Mitte bis zum Rand. Das ist der Radius. r² = 7 · 7 = 49.", "3,14 · 49 = 153,86. Gerundet sind das 153,9."] });
/* Kleine Pizza 5, große 20 Salamischeiben: 4-mal so viel, wie die Fläche. */
function pizza(add, x, y, R, ringe) {
  add(el("circle", { cx: x, cy: y, r: R, fill: "#e0a458" })); add(el("circle", { cx: x, cy: y, r: R * .9, fill: "#ffd777" }));
  for (const [m, r, dreh] of ringe) for (let i = 0; i < m; i++) { const a = (i + dreh) * TAU / m; add(el("circle", { cx: x + r * R * Math.cos(a), cy: y + r * R * Math.sin(a), r: 11, fill: "#c4402b", opacity: .8 })); }
  add(linie([x, y], [x + R, y], { stroke: ORANGE, "stroke-width": 6 })); add(el("circle", { cx: x, cy: y, r: 6, fill: "#24221f" }));
}
const KLEIN = [[5, .6, .5]], GROSS = [[7, .38, .5], [13, .74, .5]];
const pizzaBoden = add => add(el("rect", { width: 720, height: 420, fill: "#f7f1e6" }));
function pizzen() {
  const add = leer($("s3"), 420); pizzaBoden(add); pizza(add, 140, 190, 80, KLEIN); pizza(add, 500, 175, 160, GROSS);
  add(schrift([140, 380], "Radius 10 cm", "t-klein")); add(schrift([500, 380], "Radius 20 cm", "t-klein"));
}
/* Aus beiden Pizzen wird wie beim Kreis ein Rechteck. Das kleine passt genau 4-mal in das große. */
function pizzaPasst(u) {
  if (u === 0) return pizzen();
  const add = leer($("s3"), 420), R = 52, KX = 158, GX = 490, y = 118, t = 256, O = { farbe: "#ffc94d", deck: .9, raender: ["#c98a3c", "#c98a3c"], dick: 5, n: 24 }, p = teil(u, .05, .4);
  pizzaBoden(add); pizza(add, KX, y, R, KLEIN); pizza(add, GX, y, 2 * R, GROSS);
  if (p < 1) { if (p > 0) { scheiben(add, { ...O, cx: KX, cy: y, R, mx: KX, oben: t + R, u1: p, u2: p }); scheiben(add, { ...O, cx: GX, cy: y, R: 2 * R, mx: GX, oben: t, u1: p, u2: p }); } return; }
  const k = scheiben(add, { ...O, cx: 0, cy: 0, R, mx: KX, oben: t + R, u1: 1, u2: 1 }), g = scheiben(add, { ...O, cx: 0, cy: 0, R: 2 * R, mx: GX, oben: t, u1: 1, u2: 1 }), b = k.r - k.l, h = k.b - k.t;
  const umriss = (x, yy, attr) => add(el("polygon", { points: punkte([[x + k.sx, yy], [x + b + k.sx, yy], [x + b, yy + h], [x, yy + h]]), "stroke-linejoin": "round", ...attr }));
  umriss(k.l, k.t, { fill: "none", stroke: BLAU, "stroke-width": 4 });
  [[0, 1], [1, 1], [0, 0], [1, 0]].forEach(([s, z], i) => { const q = teil(u, .44 + i * .13, .56 + i * .13); if (!q) return;
    const x = mix(k.l, g.l + s * b + (z ? 0 : k.sx), q), yy = mix(k.t, g.t + z * h, q); umriss(x, yy, { fill: "#9cc6f0", "fill-opacity": .75, stroke: BLAU, "stroke-width": 4 }); if (q === 1) add(schrift([x + b / 2, yy + h / 2], String(i + 1), "t-gross")); });
  add(schrift([KX, 392], "314 cm²")); add(schrift([GX, 392], "1256 cm²"));
}
pizzen();
frag($("a-s3"), { frage: "Wie viele kleine Pizzen haben zusammen genauso viel Fläche wie die große?", einheit: "kleine", wert: 4,
  ok: "Klein: 3,14 · 10 · 10 = 314 cm². Groß: 3,14 · 20 · 20 = 1256 cm². Schau ins Bild: Aus beiden Pizzen wird fast ein Rechteck. Das kleine passt genau 4-mal in das große. Doppelter Radius heißt vierfache Fläche.", dann: () => zeigBewegt("s3", 7500, pizzaPasst, 1000),
  fehler: [{ wert: 2, text: "Der Radius ist doppelt so lang. Aber die Pizza wird in beide Richtungen größer, quer und längs. Rechne beide Flächen aus." }, { wert: 3.14, tol: .15, text: "π sagt, wie oft der Durchmesser in den Umfang passt. Hier vergleichst du zwei Flächen. Rechne beide aus." }],
  sonst: "Rechne von beiden Pizzen die Fläche aus. Wie oft passt die kleine Fläche in die große?", hilfen: ["Die kleine Pizza: 3,14 · 10 · 10 = 314 cm².", "Die große Pizza: 3,14 · 20 · 20 = 1256 cm².", "Wie oft passen 314 in 1256? 1256 : 314 = 4."] });

/* ---------- 6 Üben ---------- */
/* Art: erster Buchstabe = gesucht (U, A, d), zweiter = gegeben (r, d, U) */
/* Radius 4 fehlt mit Absicht: Dort sind „verdoppelt“ und „Fläche statt Umfang“ dieselbe Zahl. */
const RECHNE = { Ur: (p, r) => p * 2 * r, Ud: (p, r) => p * 2 * r, Ar: (p, r) => p * r * r, Ad: (p, r) => p * r * r };
const PLAN = [["Ur", true], ["dU", false], ["Ar", true], ["Ad", false], ["Ud", false]], GANZ = [3, 5, 6, 7, 8, 9, 11, 12, 15], KOMMA = [1.5, 2.5, 3.5, 4.5];
let richtig = 0, nr = 0, ub = null;
function irrwege(art, r, umf) {
  const d = 2 * r, z = n => zahl(n), alle = {
    Ur: [irr(p => p * r, `Du hast ${z(r)} als Durchmesser genommen. Das ist aber der Radius. Verdopple zuerst.`), irr(p => p * r * r, "Das ist die Fläche. Gefragt ist der Rand."), { wert: d, text: `${z(d)} ist der Durchmesser. Da fehlt noch π.` }, irr(p => p * d * d, "Für den Umfang brauchst du den Durchmesser nur einmal: π · d."), mal3(3 * d)],
    Ud: [irr(p => p * r, "Du hast mit dem Radius gerechnet. Der Umfang ist π mal Durchmesser."), irr(p => p * 2 * d, `Du hast verdoppelt. ${z(d)} ist aber schon der Durchmesser.`), irr(p => p * r * r, "Das ist die Fläche. Gefragt ist der Rand."), irr(p => p * d * d, "Für den Umfang brauchst du den Durchmesser nur einmal: π · d."), mal3(3 * d)],
    Ar: [irr(p => p * d, `Du hast ${z(r)} mal 2 gerechnet. Das ergibt den Umfang. r² heißt aber ${z(r)} · ${z(r)}.`), irr(p => p * d * d, "Du hast mit dem Durchmesser gerechnet. In A = π · r² gehört der Radius."), { wert: r * r, text: `${z(r * r)} ist r². Da fehlt noch π.` }, irr(p => p * r, `Du hast nur einmal mit ${z(r)} malgenommen. r² heißt ${z(r)} · ${z(r)}.`), irr(p => (p * r) ** 2, "Du hast π mit quadriert. Rechne erst r · r und dann mal 3,14."), mal3(3 * r * r)],
    Ad: [irr(p => p * d * d, `Du hast mit dem Durchmesser gerechnet. In A = π · r² gehört der Radius. Halbiere ${z(d)} zuerst.`), irr(p => p * d, "Das ist der Umfang, also der Rand. Gefragt ist die Fläche innen: π · r · r."), { wert: r * r, text: `${z(r * r)} ist r². Da fehlt noch π.` }, irr(p => p * r, `Du hast nur einmal mit ${z(r)} malgenommen. r² heißt ${z(r)} · ${z(r)}.`), mal3(3 * r * r)],
    dU: [irr(p => umf * p, "Du hast malgenommen. Der Durchmesser muss aber kürzer sein als der Umfang."), { wert: r, tol: .02 * r, text: "Das ist der Radius. Gefragt ist der Durchmesser, von Rand zu Rand." }, { wert: umf / 2, text: "Du hast halbiert. Der Durchmesser passt aber π-mal in den Umfang, nicht 2-mal." }, mal3(umf / 3)]
  }[art];
  return alle;
}
function loesung() { const { art, r, umf } = ub; return art === "dU" ? mitPi(p => umf / p) : mitPi(p => RECHNE[art](p, r)); }
function ueben() {
  const [art, gefuehrt] = PLAN[nr] || [wuerfel(["Ur", "Ud", "dU", "Ar", "Ad"]), false], e = wuerfel(["cm", "m"]), alt = ub?.r; let r;
  do r = wuerfel(nr >= 5 && Math.random() < .35 && art !== "dU" ? KOMMA : GANZ); while (r === alt); nr++;
  const d = 2 * r, umf = rund(3.14 * d, 2), z = n => zahl(n), f = RECHNE[art], fl = art[0] === "A", E = fl ? e + "²" : e; ub = { art, r, umf };
  /* zwischen: Text am gesuchten Zwischenschritt (Durchmesser oder r²), nur bei geführten Aufgaben */
  const bild = (x, zwischen = null) => kreis($("s7"), { R: 135, hoehe: 330, radius: art[1] === "r" ? `${z(r)} ${e}` : null, durch: art[1] === "d" ? `${z(d)} ${e}` : art === "dU" ? x : art === "Ur" ? zwischen : null, rand: art[0] === "U" ? x : art === "dU" ? `${z(umf)} ${e}` : null, flaeche: fl ? x : null, quadrat: art === "Ar" ? zwischen : null });
  gefuehrt ? bild("", "?") : bild("?"); $("ueb-neu").classList.remove("haupt");
  const ges = fl ? "Gesucht ist die Fläche." : art === "dU" ? "Gesucht ist der Durchmesser." : "Gesucht ist der Umfang.";
  const geg = { r: `Der Radius ist ${z(r)} ${e} lang.`, d: `Der Durchmesser ist ${z(d)} ${e} lang.`, U: `Der Umfang ist ${z(umf)} ${e} lang.` }[art[1]] + " " + ges;
  $("ueb-gegeben").textContent = geg; $("s7").setAttribute("aria-label", "Ein Kreis. " + geg);
  const v314 = art === "dU" ? d : f(3.14, r), genau = zahl(v314, 3), ger = eins(v314), runden = genau === ger ? "" : ` Gerundet: ${ger}.`;
  const zeile = art === "dU" ? `${z(umf)} : 3,14 ≈ ${z(d)}.` : fl ? `3,14 · ${z(r * r)} = ${genau}.${runden}` : `3,14 · ${z(d)} = ${genau}.${runden}`;
  const vor = { Ur: [`Der Durchmesser ist doppelt so lang wie der Radius: 2 · ${z(r)} = ${z(d)}.`], Ud: ["Umfang ist π mal Durchmesser: U = π · d."], Ar: [`Zuerst r²: ${z(r)} · ${z(r)} = ${z(r * r)}.`],
    Ad: [`In der Regel A = π · r² brauchst du den Radius. Er ist halb so lang wie der Durchmesser: ${z(d)} : 2 = ${z(r)}.`, `r² = ${z(r)} · ${z(r)} = ${z(r * r)}.`], dU: ["U = π · d. Du kennst U und suchst d.", `Das Gegenteil von mal ist geteilt: ${z(umf)} geteilt durch 3,14.`] }[art];
  const hilfen = [...(art === "Ur" ? ["U = π · d. d ist der Durchmesser."] : art === "Ar" ? ["Die Fläche ist A = π · r²."] : []), ...(gefuehrt ? [] : vor), zeile];
  const { wert, tol } = loesung(), was = fl ? "Wie groß ist die Fläche?" : art === "dU" ? "Wie lang ist der Durchmesser?" : "Wie lang ist der Umfang?";
  const okText = (gefuehrt || art === "Ud" || art === "dU" ? "" : vor.join(" ") + " ") + zeile + (art === "dU" ? "" : taste(p => f(p, r), E));
  const irrw = irrwege(art, r, umf).filter(i => Math.abs(i.wert - wert) > tol + .01);
  const letzte = { offen: true, frage: was + (art === "dU" || genau === ger ? "" : NUR_EINS), einheit: E, wert, tol, ok: okText, hilfen, fehler: irrw,
    sonst: fast(wert, fl ? "Fläche ist π mal r²." : art === "dU" ? "Der Durchmesser passt π-mal in den Umfang. Wie kommst du zurück?" : "Umfang ist π mal Durchmesser."),
    dann: (versuche, stufe) => {
      bild((art === "dU" ? z(d) : ger) + " " + E, gefuehrt ? (art === "Ur" ? `${z(d)} ${e}` : `${z(r * r)} ${E}`) : null);
      if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
    } };
  if (!gefuehrt) return frag($("a-ueben"), letzte);
  const s1 = art === "Ur" ? { frage: "Wie lang ist der Durchmesser?", einheit: e, wert: d, ok: "", hilfen: ["Der Radius geht nur bis zur Mitte.", vor[0]], sonst: "Der Durchmesser ist doppelt so lang wie der Radius.",
      fehler: [{ wert: r, text: "Das ist der Radius. Der Durchmesser geht von Rand zu Rand." }, { wert: r / 2, text: "Du hast halbiert. Der Durchmesser ist aber länger als der Radius." }] }
    : { frage: "Wie groß ist r², also das orange Quadrat?", einheit: E, wert: r * r, ok: "", hilfen: ["r² heißt r mal r.", vor[0]], sonst: "r² heißt r mal r.", fehler: [{ wert: d, text: `Du hast ${z(r)} · 2 gerechnet. r² heißt aber ${z(r)} · ${z(r)}.` }] };
  zweiSchritte($("a-ueben"), { ...s1, fehler: [...s1.fehler, ...irrw.filter(i => !s1.fehler.some(j => Math.abs(i.wert - j.wert) < .1) && Math.abs(i.wert - s1.wert) > .1)], nach: () => { bild("?", art === "Ur" ? `${z(d)} ${e}` : `${z(r * r)} ${E}`);
    $("ueb-gegeben").innerHTML = `${geg} <strong>${art === "Ur" ? `Der Durchmesser ist ${z(d)} ${e} lang.` : `r² = ${z(r)} · ${z(r)} = ${z(r * r)}.`}</strong>`; } }, letzte);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => { const t = $("a-ueben").querySelector(".aufgabe>p").textContent; return /^Schritt 1/.test(t) ? (ub.art === "Ur" ? 2 * ub.r : ub.r ** 2) : rund(loesung().wert, 1); }; // für tools/pruefen.mjs

/* ---------- 7 Erwisch ihn ---------- */
const E1 = { art: "tanz", durch: "8 m" }; for (const i of ["e1", "e2"]) kreis($(i), { ...E1, flaeche: "?" });
erwisch([["Gesucht ist die Fläche: A = π · r².", "Diese Zeile stimmt. Quadratmeter sind eine Fläche."], ["Der Radius ist 8 m : 2 = 4 m.", "Diese Zeile stimmt. Der Radius ist halb so lang wie der Durchmesser."], ["r² = (4 m)² = 8 m²", null], ["A ≈ 3,14 · 8 m² ≈ 25,1 m²", "Das Ergebnis ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "r² = 4 m · 4 m = 16 m²", 4: "" }, tipp: "Was heißt die kleine 2?", ok: "Er hat 4 · 2 gerechnet. Die kleine 2 heißt aber: 4 mal sich selbst." });
frag($("a-erwisch"), { frage: "Wie viele Quadratmeter hat die Tanzfläche?" + NUR_EINS, einheit: "m²", ...mitPi(p => p * 16),
  ok: "r² = 4 · 4 = 16. A ≈ 3,14 · 16 ≈ 50,2." + taste(p => p * 16, "m²"), dann: ZEIG("e2", { ...E1, flaeche: "50,2 m²" }),
  fehler: [irr(p => p * 8, "Das ist sein Ergebnis. Er hat 4 · 2 statt 4 · 4 gerechnet."), irr(p => p * 64, "Du hast mit dem Durchmesser gerechnet. In A = π · r² gehört der Radius, also 4 m."), { wert: 16, text: "16 ist 4 · 4. Da fehlt noch π." }, mal3(48)],
  sonst: fast(50.2, "Zuerst der Radius, dann r mal r, dann mal π."), hilfen: ["Der Radius ist halb so lang wie der Durchmesser: 8 : 2 = 4 m.", "r² heißt r mal r: 4 · 4 = 16.", "3,14 · 16 = 50,24. Gerundet sind das 50,2."] });

/* ---------- 8 Das Band ---------- */
torteOben($("z1"), { bandText: "?" });
frag($("a-ende"), { frage: "Wie lang ist der Rand der Torte, einmal außen herum? Runde auf zwei Stellen nach dem Komma.", ...mitPi(p => p * 2),
  ok: "U ≈ 3,14 · 2 = 6,28. Mit 4 m Band konnte es nicht reichen.",
  fehler: [{ wert: 4, text: "4 m hatte der Professor: einmal quer hin und zurück. Der Rand ist länger." }, irr(p => p * 4, "Du hast verdoppelt. 2 m ist aber schon der Durchmesser."), irr(p => p, "Du hast mit dem Radius gerechnet. Der Umfang ist π mal Durchmesser."), mal3(6)],
  sonst: fast(6.28, "Das Band liegt am Rand. Gesucht ist also der Umfang."), hilfen: ["Das Band liegt am Rand. Gesucht ist der Umfang: U = π · d.", "Der Durchmesser ist 2 m. Also 3,14 · 2.", "3,14 · 2 = 6,28."],
  dann: () => { $("ende-merke").hidden = false;
    if (profAn) { $("z1").style.display = "none"; $("szene-ende").hidden = false; zeigBewegt("z1", 3000, szeneFest, 400); spricht($("blase-ende"), "„Das Band passt. Nur die Torte hat jetzt ein Loch.“"); }
    else zeigBewegt("z1", 3000, u => torteOben($("z1"), { laenge: TAU * Math.max(.01, teil(u, .05, .9)), bandText: u < 1 ? null : "6,28 m" }), 400); } });

woerterAntippen({ pi: ["π geht nach dem Komma endlos weiter: 3,14159… Zum Rechnen reicht 3,14. Der Taschenrechner nimmt mit der π-Taste mehr Stellen. Darum können sich die Ergebnisse ein kleines bisschen unterscheiden.", ""] });
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-u5", { satz: "„Ich habe sie umarmt. Meine Arme reichen nicht herum.“" });
nachHilfe("a-f4", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„25 m². Die Hälfte der Gäste hätte draußen getanzt.“" });
starten();

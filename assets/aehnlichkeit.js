"use strict";
/* Lektion Vergrößern und Ähnlichkeit: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js.
   Farben durchgehend: vorher orange, nachher blau, gesucht und Z lila. */
const ALT = "var(--klein)", NEU = "var(--gross)", LILA = "var(--z)";
const leeren = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const lauf = (ms, alt, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u * u * (3 - 2 * u)); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });

/* Maßlinie von p nach q. wo: "unten", "rechts", "links" = Lage vom Text; "drauf" = Text auf der Linie */
function mass(add, p, q, t, { farbe = "var(--text)", kl = "", wo = "unten", fest = null } = {}) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l * 9, (q[0] - p[0]) / l * 9], s = { stroke: fest || farbe, "stroke-width": 3 };
  add(linie(p, q, s)); for (const r of [p, q]) add(linie([r[0] - n[0], r[1] - n[1]], [r[0] + n[0], r[1] + n[1]], s));
  const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const e = wo === "drauf" ? aufLinie(m, t, kl) : wo === "rechts" ? schrift([m[0] + 14, m[1]], t, kl, "start") : wo === "links" ? schrift([m[0] - 14, m[1]], t, kl, "end") : schrift([m[0], m[1] + 28], t, kl);
  if (fest) { e.style.fill = fest; e.style.stroke = "#fff"; }
  add(e);
}

/* ---------- Türen ---------- */
/* Alle Teile der Tür sind Anteile von Breite und Höhe. So sieht man sofort, wenn sie verzerrt ist. x = Mitte, y = Boden */
function tuer(x, y, b, h, farbe, op = 1) {
  const g = el("g", { opacity: op }), l = x - b / 2, o = y - h, dunkel = "#00000038";
  g.append(el("rect", { x: l, y: o, width: b, height: h, fill: farbe, stroke: "#24221f", "stroke-width": 2 }));
  for (const [u, v] of [[.08, .38], [.54, .38]]) g.append(el("rect", { x: l + b * .16, y: o + h * u, width: b * .68, height: h * v, fill: "none", stroke: dunkel, "stroke-width": Math.max(2, b * .03) }));
  g.append(el("ellipse", { cx: l + b * .9, cy: o + h * .5, rx: b * .045, ry: h * .02, fill: "#ffd34d" }));
  return g;
}
const ORANGE = "#e07a2c", BLAU = "#3f7fc4";
const WAND = { m: 1.3, boden: 400, hund: 110, neu: 300 }; // Pixel je cm, Boden, Mitte Hundetür, Mitte Öffnung
/* Hauswand mit Hundetür und Öffnung (90 × 210 cm) */
function hauswand(svg, luecke = true) {
  const { m, boden, hund, neu } = WAND, add = leeren(svg, 470);
  add(el("rect", { width: 720, height: 470, fill: "#cdeafc" })); add(el("rect", { y: boden, width: 720, height: 70, fill: "#8cc36c" }));
  add(el("rect", { x: 25, y: 85, width: 670, height: boden - 85, fill: "#f3e3c3" })); add(el("path", { d: "M5 88L60 20H660L715 88Z", fill: "#b5532f" }));
  if (luecke) add(el("rect", { x: neu - 45 * m, y: boden - 210 * m, width: 90 * m, height: 210 * m, fill: "#34323f" }));
  add(tuer(hund, boden, 30 * m, 70 * m, ORANGE));
  return add;
}
/* Seite 1: Die blaue Tür steht vor der Öffnung, der Rand der Öffnung bleibt gestrichelt zu sehen */
function tuerprobe(svg, b) {
  const { m, boden, hund, neu } = WAND, add = hauswand(svg), o = boden - 210 * m;
  add(tuer(neu, boden, b * m, 210 * m, BLAU, .93));
  add(el("rect", { x: neu - 45 * m, y: o, width: 90 * m, height: 210 * m, fill: "none", stroke: "#fff", "stroke-width": 4, "stroke-dasharray": "10 8" }));
  mass(add, [hund - 15 * m, 416], [hund + 15 * m, 416], "30 cm", { fest: "#b84a00" }); mass(add, [hund + 15 * m + 14, boden - 70 * m], [hund + 15 * m + 14, boden], "", { fest: "#b84a00" });
  const t = schrift([hund + 6, boden - 70 * m - 24], "70 cm"); t.style.fill = "#b84a00"; t.style.stroke = "#fff"; add(t);
  mass(add, [neu - b / 2 * m, 416], [neu + b / 2 * m, 416], b + " cm", { fest: "#1259a8" });
  mass(add, [neu + 85 * m + 24, o], [neu + 85 * m + 24, boden], "210 cm", { fest: "#1259a8", wo: "rechts" });
}
/* Zwei Balken: An die Höhe und an die Breite kommt gleich viel dran. fertig: in Stücke der alten Länge geteilt */
function balken(svg, fertig) {
  const add = leeren(svg, 430), m = 2.9, x0 = 55;
  [["Höhe", 70, "210 cm"], ["Breite", 30, fertig ? "170 cm" : "?"]].forEach(([name, a, ganz], i) => {
    const y = 110 + i * 215, X = c => x0 + c * m;
    add(schrift([x0, y - 82], name, "", "start"));
    mass(add, [X(0), y - 34], [X(a + 140), y - 34], ganz, i ? { wo: "drauf", farbe: LILA, kl: "t-z" } : { wo: "drauf", farbe: NEU, kl: "t-gross" });
    add(el("rect", { x: X(a), y, width: 140 * m, height: 44, fill: NEU, "fill-opacity": .25, stroke: NEU, "stroke-width": 3 }));
    add(el("rect", { x: X(0), y, width: a * m, height: 44, fill: ORANGE, stroke: ALT, "stroke-width": 3 }));
    if (fertig) for (let s = 2 * a; s < a + 140; s += a) add(linie([X(s), y + 3], [X(s), y + 41], { stroke: ALT, "stroke-width": 4, "stroke-dasharray": "7 7" }));
    add(schrift([X(a / 2), y + 70], a + " cm", "t-klein")); add(schrift([X(a + 70), y + 70], "140 cm dazu", "t-gross"));
  });
}
/* Links die Hundetür, rechts der Umriss der neuen Tür, gefüllt mit Hundetüren. kacheln: [Spalte, Reihe] von unten links */
function raster(svg, { kacheln = [], text = {} }) {
  const m = 1.55, y = 385, xk = 150, xg = 400, add = leeren(svg, 445), f = t => t === "?" ? { farbe: LILA, kl: "t-z" } : { farbe: NEU, kl: "t-gross" };
  add(schrift([xk, y - 70 * m - 28], "Hundetür", "t-klein")); add(schrift([xg + 45 * m, y - 210 * m - 28], "neue Tür", "t-gross"));
  add(tuer(xk, y, 30 * m, 70 * m, ORANGE));
  add(el("rect", { x: xg, y: y - 210 * m, width: 90 * m, height: 210 * m, fill: NEU, "fill-opacity": .12 }));
  for (const [s, r] of kacheln) add(tuer(xg + (s + .5) * 30 * m, y - r * 70 * m, 30 * m, 70 * m, ORANGE));
  add(el("rect", { x: xg, y: y - 210 * m, width: 90 * m, height: 210 * m, fill: "none", stroke: NEU, "stroke-width": 6 }));
  if (text.b) mass(add, [xk - 15 * m, y + 16], [xk + 15 * m, y + 16], text.b, { farbe: ALT, kl: "t-klein" });
  if (text.h) mass(add, [xk + 15 * m + 18, y - 70 * m], [xk + 15 * m + 18, y], text.h, { farbe: ALT, kl: "t-klein", wo: "rechts" });
  if (text.B) mass(add, [xg, y + 16], [xg + 90 * m, y + 16], text.B, f(text.B));
  if (text.H) mass(add, [xg + 90 * m + 20, y - 210 * m], [xg + 90 * m + 20, y], text.H, { ...f(text.H), wo: "rechts" });
}
/* Pfeil von x0 nach x1, darf auch nach links zeigen */
const pfeilchen = (add, x0, x1, y, oben, unten) => {
  const r = Math.sign(x1 - x0);
  add(linie([x0, y], [x1 - 6 * r, y], { stroke: "var(--text)", "stroke-width": 4 })); add(el("path", { d: `M${x1 - 16 * r} ${y - 11}L${x1} ${y}L${x1 - 16 * r} ${y + 11}`, fill: "none", stroke: "var(--text)", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  if (oben) add(schrift([(x0 + x1) / 2, y - 28], oben, oben.includes("?") ? "t-z" : "")); if (unten) add(schrift([(x0 + x1) / 2, y + 30], unten));
};
function vergleich(svg) {
  const add = leeren(svg, 790), m = 1.2;
  [[90, "mal 3", "ähnlich: alle Längen mal 3"], [170, "+ 140 cm", "nicht ähnlich: überall 140 cm dazu"]].forEach(([b, p, u], i) => {
    const y = 268 + i * 400, x = 352, o = { farbe: ALT, kl: "t-klein" }, n = { farbe: NEU, kl: "t-gross" };
    add(tuer(70, y, 30 * m, 70 * m, ORANGE)); mass(add, [70 - 15 * m, y + 16], [70 + 15 * m, y + 16], "30 cm", o); mass(add, [104, y - 70 * m], [104, y], "70 cm", { ...o, wo: "rechts" });
    pfeilchen(add, 200, 336, y - 125, p); add(tuer(x + b * m / 2, y, b * m, 210 * m, BLAU));
    mass(add, [x, y + 16], [x + b * m, y + 16], b + " cm", n); mass(add, [x + b * m + 16, y - 210 * m], [x + b * m + 16, y], "210 cm", { ...n, wo: "rechts" });
    const e = schrift([360, y + 82], u, i ? "t-z" : ""); add(e); if (!i) e.style.fill = "var(--gut)";
  });
  add(linie([20, 382], [700, 382], { stroke: "var(--linie)", "stroke-width": 3 }));
}
/* Fläche bei k = 2: erst doppelt so breit, dann auch doppelt so hoch */
const kachel = (x, y, b, h) => el("rect", { x, y, width: b, height: h, fill: ALT, "fill-opacity": .22, stroke: ALT, "stroke-width": 4 });
function flaechenregel(svg) {
  const add = leeren(svg, 290), b = 78, h = 58, y = 225; let x = 34;
  [[1, 1, "1 Stück"], [2, 1, "2 Stück"], [2, 2, "4 Stück"]].forEach(([s, z, t], i) => {
    for (let c = 0; c < s; c++) for (let r = 0; r < z; r++) add(kachel(x + c * b, y - (r + 1) * h, b, h));
    add(schrift([x + Math.max(s * b / 2, 46), y + 34], t, "t-klein")); x += s * b;
    if (i < 2) { pfeilchen(add, x + 22, x + 116, y - 31, "mal 2"); x += 136; }
  });
}
const VIER = `<svg viewBox="0 0 220 150" role="img" aria-label="Vier alte Schilder füllen das neue Schild genau." style="display:block;width:12rem;margin:.5rem 0">${[0, 1, 2, 3].map(i => `<rect x="${6 + i % 2 * 104}" y="${5 + (i >> 1) * 70}" width="104" height="70" fill="var(--klein)" fill-opacity=".22" stroke="var(--klein)" stroke-width="4"/>`).join("")}</svg>`;

/* ---------- Hund, Foto, Paare ---------- */
/* Sitzender Hund, 60 breit und 90 hoch, Mitte unten bei 0, 0 */
const HUND = `<path d="M20-12q22-2 16-26" fill="none" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/><ellipse cx="0" cy="-26" rx="21" ry="27" fill="#a8713a"/><ellipse cx="0" cy="-24" rx="10" ry="19" fill="#f1dcbc"/>
<path d="M-11-24V-3M11-24V-3" stroke="#a8713a" stroke-width="9" stroke-linecap="round"/><ellipse cx="-13" cy="-3" rx="8" ry="4.5" fill="#f1dcbc"/><ellipse cx="13" cy="-3" rx="8" ry="4.5" fill="#f1dcbc"/>
<circle cx="0" cy="-64" r="20" fill="#a8713a"/><path d="M-17-76q-14 6-9 28q10-2 11-18zM17-76q14 6 9 28q-10-2-11-18z" fill="#6e431d"/><circle cx="0" cy="-56" r="10" fill="#f1dcbc"/>
<circle cx="-7" cy="-68" r="3"/><circle cx="7" cy="-68" r="3"/><ellipse cx="0" cy="-60" rx="4.5" ry="3.2"/><path d="M0-57v4m-5-1q5 5 10 0" fill="none" stroke="#24221f" stroke-width="1.6"/>`;
const hundBei = (x, y, s) => { const g = el("g", { transform: `translate(${x} ${y}) scale(${s})` }); g.innerHTML = HUND; return g; };
/* Foto w0 × h0, gezeichnet als b × h Pixel. Ist es verzerrt, wird der Hund mit verzerrt. */
function foto(x, y, b, h, w0, h0, rand) {
  const W = 100 * w0 / h0, g = el("g", { transform: `translate(${x} ${y}) scale(${b / W} ${h / 100})` });
  g.append(el("rect", { width: W, height: 100, fill: "#cdeafc" }), el("rect", { y: 68, width: W, height: 32, fill: "#8cc36c" }));
  if (W > 90) g.append(el("circle", { cx: W - 18, cy: 18, r: 9, fill: "#ffd23f" }));
  g.append(hundBei(W < 60 ? W / 2 - 3 : W / 2, 92, W < 60 ? .54 : .9));
  const a = el("g"); a.append(g, el("rect", { x, y, width: b, height: h, fill: "none", stroke: rand, "stroke-width": 5 })); return a;
}
const FORMEN = { rechteck: [[0, 0], [1, 0], [1, 1], [0, 1]], dreieck: [[0, 1], [1, 1], [1, 0]], haus: [[0, 1], [0, .4], [.5, 0], [1, .4], [1, 1]], pfeil: [[0, .3], [.55, .3], [.55, 0], [1, .5], [.55, 1], [.55, .7], [0, .7]], fahne: [[0, 0], [1, .3], [.14, .6], [.14, 1], [0, 1]] };
/* Vorher und nachher nebeneinander, maßstäblich. text: { b, h, B, H }, p: [über dem Pfeil, unter dem Pfeil], flaeche: nur Text darunter */
function paar(svg, { b, h, k, form = "foto", text = {}, p = [], flaeche = false, hoch = 300, zurueck = null, viertel = false }) {
  const platz = s => s ? 30 + String(s).length * 19 : 12, ph = platz(text.h), pH = platz(text.H), pp = 60 + Math.max(60, ...[...p, zurueck].filter(Boolean).map(s => s.length * 19)), kl = t => t === "?" || t === "x" || /^\?/.test(t) ? "t-z" : null;
  // Jede Figur bekommt mindestens 126 Platz, damit „vorher“ und „nachher“ darüber passen
  const frei = 700 - ph - pH - pp, gr = Math.max(b, b * k), kl2 = Math.min(b, b * k), eng = frei / (gr + kl2), m = Math.min(kl2 * eng < 126 ? (frei - 126) / gr : eng, hoch / Math.max(h, h * k)), spalte = f => Math.max(126, b * f * m), y = 54 + m * Math.max(h, h * k);
  let x = (720 - spalte(1) - spalte(k) - ph - pH - pp) / 2; const add = leeren(svg, y + 62);
  const eine = (f, tb, th, farbe, tkl, name) => {
    const w = b * f * m, c = h * f * m, o = y - c, rand = (spalte(f) - w) / 2; x += rand;
    if (form === "foto") add(foto(x, o, w, c, b, h, farbe)); else add(el("polygon", { points: punkte(FORMEN[form].map(q => [x + q[0] * w, o + q[1] * c])), fill: farbe, "fill-opacity": .22, stroke: farbe, "stroke-width": 5, "stroke-linejoin": "round" }));
    add(schrift([x + w / 2, o - 26], name, tkl));
    if (tb) flaeche ? add(schrift([x + w / 2, y + 34], tb, kl(tb) || tkl)) : mass(add, [x, y + 18], [x + w, y + 18], tb, { farbe: kl(tb) ? LILA : farbe, kl: kl(tb) || tkl });
    if (th) mass(add, [x + w + 18, o], [x + w + 18, y], th, { farbe: kl(th) ? LILA : farbe, kl: kl(th) || tkl, wo: "rechts" });
    if (viertel && f > 1) for (const s of [linie([x + w / 2, o], [x + w / 2, y], {}), linie([x, o + c / 2], [x + w, o + c / 2], {})]) { s.setAttribute("stroke", ALT); s.setAttribute("stroke-width", 4); s.setAttribute("stroke-dasharray", "9 8"); add(s); }
    x += w + rand;
  };
  eine(1, text.b, text.h, ALT, "t-klein", "vorher"); x += ph;
  pfeilchen(add, x + 20, x + pp - 20, y - Math.min(90, m * Math.max(h, h * k) / 2), p[0], p[1]);
  if (zurueck) { const yz = y - 38; pfeilchen(add, x + pp - 20, x + 20, yz, null, null); add(schrift([x + pp / 2, yz + 30], zurueck, "t-z")); }
  x += pp;
  eine(k, text.B, text.H, NEU, "t-gross", "nachher");
}
/* Altes Foto 4 × 10, Bild A überall 10 dazu, Bild B alles mal 2 */
function dreiFotos(svg) {
  const m = 15, y = 360, add = leeren(svg, 425); let x = 125;
  for (const [n, b, h, rand, kl] of [["vorher", 4, 10, ALT, "t-klein"], ["Bild A", 14, 20, NEU, "t-gross"], ["Bild B", 8, 20, NEU, "t-gross"]]) {
    add(foto(x, y - h * m, b * m, h * m, 4, 10, rand)); add(schrift([x + b * m / 2, y - h * m - 26], n, kl));
    mass(add, [x, y + 18], [x + b * m, y + 18], b + " cm", { farbe: rand, kl });
    if (n !== "Bild B") { mass(add, [x - 16, y - h * m], [x - 16, y], "", { farbe: rand }); add(schrift([x - 30, y - h * m + (n === "vorher" ? 75 : 40)], h + " cm", kl, "end")); }
    x += b * m + (n === "vorher" ? 130 : 30);
  }
}
/* Dreieck mit 50° links unten, einmal klein, einmal doppelt so lang. drin: das kleine liegt in der Ecke vom großen */
function winkelbild(svg, antwort, drin) {
  const add = leeren(svg, 360), y = 320, b = 165, w = 50 * Math.PI / 180, s = 150;
  const eck = (x, f) => [[x, y], [x + b * f, y], [x + s * f * Math.cos(w), y - s * f * Math.sin(w)]], bogen = (x, r, f) => el("path", { d: `M${x + r} ${y}A${r} ${r} 0 0 0 ${x + r * Math.cos(w)} ${y - r * Math.sin(w)}`, fill: "none", stroke: f, "stroke-width": 4 });
  add(el("polygon", { points: punkte(eck(330, 2)), fill: NEU, "fill-opacity": .15, stroke: NEU, "stroke-width": 6, "stroke-linejoin": "round" }));
  if (drin) add(el("polygon", { points: punkte(eck(330, 1)), fill: ALT, "fill-opacity": .25, stroke: ALT, "stroke-width": 4, "stroke-dasharray": "9 8", "stroke-linejoin": "round" }));
  add(el("polygon", { points: punkte(eck(60, 1)), fill: ALT, "fill-opacity": .22, stroke: ALT, "stroke-width": 6, "stroke-linejoin": "round" }));
  add(bogen(60, 88, ALT)); add(schrift([113, y - 24], "50°", "t-klein")); add(bogen(330, 88, LILA)); add(schrift([383, y - 24], antwort, "t-z"));
}
/* Zentrische Streckung mit Linien ab Z. A liegt waagrecht rechts von Z. ecken: weitere Punkte [x, y] in cm, y nach oben.
   text: { ZA, AA, ZA2 } unter der Linie, { ZB, ZB2 } über der Linie durch B. gross: neue Figur zeigen */
function strecken(svg, { za, ecken, k, text = {}, gross = true }) {
  const alle = [[za, 0], ...ecken], xm = Math.max(...alle.map(p => p[0])) * k, ym = Math.max(...alle.map(p => p[1])) * k;
  const oben = text.ZB2 ? 100 : 48, m = Math.min(570 / xm, 330 / ym), y0 = ym * m + oben, X = p => [70 + p[0] * m, y0 - p[1] * m], add = leeren(svg, y0 + (text.ZA2 ? 150 : 92) + (ecken.length > 1 ? 34 : 0));
  const Z = X([0, 0]), P = alle.map(X), Q = alle.map(p => X(p.map(v => v * k))), namen = ["A", "B", "C"];
  P.forEach((p, i) => { const l = Math.hypot(Q[i][0] - Z[0], Q[i][1] - Z[1]), e = [(Q[i][0] - Z[0]) / l * 26, (Q[i][1] - Z[1]) / l * 26]; add(linie(Z, [Q[i][0] + e[0], Q[i][1] + e[1]], { stroke: "var(--leise)", "stroke-width": 3 })); });
  const form = (ps, f, op) => add(ps.length > 2 ? el("polygon", { points: punkte(ps), fill: f, "fill-opacity": op, stroke: f, "stroke-width": 6, "stroke-linejoin": "round" }) : linie(ps[0], ps[1], { stroke: f, "stroke-width": 7 }));
  if (gross) form(Q, NEU, .13); form(P, ALT, .25);
  const punkt = (p, n, f, kl, u) => { add(el("circle", { cx: p[0], cy: p[1], r: 7, fill: f })); add(schrift([p[0] + u[0], p[1] + u[1]], n, kl)); };
  punkt(Z, "Z", LILA, "t-z", [-32, 2]);
  const mitB = alle.length === 2;
  P.forEach((p, i) => punkt(p, namen[i], ALT, "t-klein", i ? (mitB ? [28, 10] : i === 1 ? [24, -26] : [-14, -26]) : mitB ? [30, -16] : [0, 30]));
  Q.forEach((p, i) => { if (gross || !i) punkt(p, namen[i] + "′", NEU, "t-gross", i ? (mitB ? [34, 10] : i === 1 ? [26, -30] : [-14, -26]) : mitB ? [36, -16] : [4, 30]); });
  const A = P[0], A2 = Q[0], u = (p, d) => [p[0], p[1] + d], f = t => t === "?" || t === "x" ? { farbe: LILA, kl: "t-z" } : null;
  const tief = mitB ? 0 : 34; svg._ecken = { Z, P, Q };
  if (text.ZA) mass(add, u(Z, 30 + tief), u(A, 30 + tief), text.ZA, f(text.ZA) || { farbe: ALT, kl: "t-klein" });
  if (text.AA) mass(add, u(A, 30 + tief), u(A2, 30 + tief), text.AA, f(text.AA) || {});
  if (text.ZA2) mass(add, u(Z, 105 + tief), u(A2, 105 + tief), text.ZA2, { wo: "drauf", ...(f(text.ZA2) || { farbe: NEU, kl: "t-gross" }) });
  if (text.ZB) {
    const l = Math.hypot(Q[1][0] - Z[0], Q[1][1] - Z[1]), n = [(Q[1][1] - Z[1]) / l, -(Q[1][0] - Z[0]) / l], v = (p, d) => [p[0] + n[0] * d, p[1] + n[1] * d];
    mass(add, v(Z, 34), v(P[1], 34), text.ZB, { wo: "drauf", ...(f(text.ZB) || { farbe: ALT, kl: "t-klein" }) });
    mass(add, v(Z, 86), v(Q[1], 86), text.ZB2, { wo: "drauf", ...(f(text.ZB2) || { farbe: NEU, kl: "t-gross" }) });
  }
}
function zimmerplan(svg, echt) {
  const add = leeren(svg, 470), w = { stroke: "var(--text)", "stroke-width": 9, "stroke-linecap": "square" }, d = { fill: "none", stroke: "var(--leise)", "stroke-width": 3 };
  add(el("path", { d: "M150 330V40H570V330H150", fill: "none", ...w }));
  add(el("rect", { x: 166, y: 56, width: 120, height: 240, rx: 6, ...d })); add(el("rect", { x: 180, y: 66, width: 92, height: 44, rx: 8, ...d })); add(el("rect", { x: 440, y: 56, width: 114, height: 66, ...d })); add(el("circle", { cx: 497, cy: 150, r: 20, ...d }));
  add(schrift([400, 215], "Zimmer"));
  mass(add, [150, 366], [570, 366], "im Plan: 7 cm", { wo: "drauf", farbe: ALT, kl: "t-klein" }); mass(add, [150, 425], [570, 425], "in echt: " + echt, { wo: "drauf", farbe: LILA, kl: "t-z" });
}

/* ---------- Professor ---------- */
const profIn = (ziel, s) => { const p = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); p.innerHTML = `<g transform="scale(${s})">${profBild("steht")}</g>`; ziel.append(p); return p; };
/* Denkblase: Die Hundetür wird größer. Wie breit ist die neue Tür? Danach sein Denkfehler: überall gleich viel dazu */
const TUER_BLASE = { x: 14, y: -238, b: 600, h: 262, kopf: [214, 176] }, TUER_ENDE = { ...TUER_BLASE, kopf: [128, 270] };
const wieBreit = g => { g.append(tuer(222, -66, 22, 50, ORANGE)); denkText(g, 146, -92, "70 cm", 36); denkText(g, 222, -40, "30 cm", 36); denkPfeil(g, [262, -110], [318, -110]); g.append(tuer(382, -66, 64, 150, BLAU)); denkText(g, 480, -140, "210 cm", 36); denkText(g, 382, -38, "? cm", 46, DENKFRAGE); };
const gleichVielDazu = g => { denkText(g, 314, -146, "70 + 140 = 210", 50); denkText(g, 314, -76, "30 + 140 = 170", 50, "#b84a00"); };
const zuBreit = g => { g.append(tuer(190, -66, 22, 50, ORANGE)); denkText(g, 114, -92, "70 cm", 36); denkText(g, 190, -40, "30 cm", 36); denkPfeil(g, [230, -110], [286, -110]); g.append(tuer(372, -66, 121, 150, BLAU)); denkText(g, 502, -140, "210 cm", 36); denkText(g, 372, -42, "170 cm", 42, "#b84a00"); };
async function szeneTuer(ziel, blase, fertig = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = false; };
  blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen steht vor einem Haus mit einer kleinen Hundetür und einer großen Öffnung. In seiner Denkblase wird aus der Hundetür, 30 Zentimeter breit und 70 Zentimeter hoch, eine Tür mit 210 Zentimeter Höhe. Bei der Breite steht ein Fragezeichen. Dann denkt er: 70 plus 140 gleich 210, also auch 30 plus 140 gleich 170. Er geht hinein und zieht die neue Tür zu. Sie ist viel breiter als die Öffnung und klemmt. Er steckt den Kopf durch die Hundetür. Der Hund sieht ihn an. In der Denkblase steht 170 Zentimeter mit dem Schild: falsch. Danach steht dort wieder die Frage nach der Breite."></svg>';
  const svg = ziel.firstChild, add = hauswand(svg), { m, boden, hund, neu } = WAND, id = "oeffnung-film", oben = boden - 210 * m; denkRaum(svg, 246, "#cdeafc");
  const c = el("clipPath", { id }); c.append(el("rect", { x: neu - 45 * m, y: oben, width: 90 * m, height: 210 * m })); add(c);
  const innen = add(el("g", { "clip-path": `url(#${id})` })), platte = add(el("g")), vorn = add(el("g"));
  const wau = add(hundBei(45, boden + 34, .95));
  const stell = (x, b, h) => platte.replaceChildren(tuer(x, boden, b * m, h * m, BLAU));
  const plus = (x, y, t = "+ 140") => { const e = schrift([x, y], t); e.style.cssText = "font-size:38px;font-weight:700;fill:#b84a00;stroke:#fff"; return e; };
  const kopf = u => { const g = el("g", { transform: `translate(${hund} ${boden - 40}) scale(${1.25 * u}) translate(0 114)` }); g.innerHTML = profBild(["steht", { gesicht: "verlegen" }]); g.querySelectorAll(".koerper > :not(.kopf)").forEach(e => e.remove()); vorn.replaceChildren(g); };
  // Schluss: Die Öffnung ist gestrichelt auf der Tür zu sehen, darunter steht seine Breite
  const ende = () => { stell(neu, 170, 210); kopf(1); platte.append(el("rect", { x: neu - 45 * m, y: oben, width: 90 * m, height: 210 * m, fill: "none", stroke: "#fff", "stroke-width": 5, "stroke-dasharray": "12 9" })); mass(e => (platte.append(e), e), [neu - 85 * m, 416], [neu + 85 * m, 416], "170 cm", { fest: "#1259a8" }); platte.lastChild.style.fontSize = "36px"; return denkBlase(svg, TUER_ENDE, wieBreit); };
  if (ruhig) { ende(); sag("„Zu breit. Jetzt klemmt sie.“"); return fertig(); }
  let p = profIn(vorn, 1.4); p.style.transform = ort(205, 406); await warte(600); if (alt()) return;
  await denkAblauf(svg, alt, TUER_BLASE, wieBreit, gleichVielDazu); if (alt()) return;
  sag("„140 cm höher. Dann auch 140 cm breiter.“");
  await lauf(1900, alt, u => { stell(545, 30 + 140 * u, 70 + 140 * u); platte.append(plus(545, boden - (70 + 140 * u) * m - 26), plus(545, boden + 34)); }); if (alt()) return;
  await warte(700); if (alt()) return; stell(545, 170, 210); blase.hidden = true; laufen(s => p.querySelector(s), 900);
  await lauf(900, alt, u => { p.style.transform = ort(205 + 95 * u, 406 - 6 * u); }); if (alt()) return;
  innen.append(p); profHaltung(p, ["steht", { arm: [70, 88], arm2: [50, 80] }]); await warte(300); if (alt()) return;
  await lauf(800, alt, u => stell(545 - (545 - neu) * u, 170, 210)); if (alt()) return; p.remove();
  await lauf(900, alt, u => stell(neu + Math.sin(u * 30) * 9 * (1 - u), 170, 210)); if (alt()) return; await warte(500); if (alt()) return;
  await lauf(420, alt, kopf); if (alt()) return;
  // Der Hund rückt heran und schaut ihn still an
  await warte(500); if (alt()) return; await lauf(350, alt, u => wau.setAttribute("transform", `translate(${45 - 12 * u} ${boden + 34 - 18 * Math.sin(Math.PI * u)}) scale(.95)`)); if (alt()) return; await warte(1300); if (alt()) return;
  sag("„Zu breit. Jetzt klemmt sie.“"); ende().remove(); await denkFalsch(svg, alt, TUER_ENDE, zuBreit, { x: 372, y: 6 }); if (alt()) return; await denkBlende(ende(), 0, 1); await warte(1000); if (!alt()) fertig();
}
function szeneOffen() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "Die neue Tür steht offen neben der Öffnung und ist genauso breit wie sie. Der Hund sitzt in der großen Öffnung. Professor Daumen steckt mit dem Kopf in der Hundetür." }));
  const add = hauswand(svg), { m, boden, hund, neu } = WAND; add(tuer(neu + 95 * m, boden, 90 * m, 210 * m, BLAU)); add(hundBei(neu, boden + 2, 1.15));
  const g = el("g", { transform: `translate(${hund} ${boden - 40}) scale(1.25) translate(0 114)` }); g.innerHTML = profBild("steht"); g.querySelectorAll(".koerper > :not(.kopf)").forEach(e => e.remove()); add(g);
  mass(add, [neu + 50 * m, 416], [neu + 140 * m, 416], "90 cm", { fest: "#1259a8" });
  $("blase-ende").textContent = "„Passt genau. Nur sitzt jetzt der Hund in meiner Tür.“"; $("blase-ende").hidden = false;
}

/* ---------- 1 Die Tür ---------- */
$("breite").oninput = () => {
  const b = +$("breite").value, t = $("breite-text"), genau = b === 90;
  tuerprobe($("t1"), b); t.classList.toggle("gut", genau); $("breite").setAttribute("aria-valuetext", b + " Zentimeter");
  t.textContent = genau ? "90 cm. Sie passt, und sie sieht aus wie die Hundetür, nur größer." : b > 90 ? `${b} cm sind zu breit. Die Tür geht nicht in die Öffnung.` : `${b} cm sind zu schmal. Neben der Tür bleibt ein Spalt.`;
  if (genau) fertigMit($("tuer-1"));
};
$("breite").oninput();
beimZeigen["tuer-1"] = einmal(filmBuehne($("tuer-1"), szeneTuer));
balken($("t2"), false);
aufgabe($("a-plus"), { frage: "Wie breit wird die Tür, wenn der Professor so rechnet?", einheit: "cm", wert: 170, dann: () => balken($("t2"), true),
  ok: '30 + 140 = 170.<br><b class="urteil">✗ 170 cm ist falsch:</b> So breit wird seine Tür, und sie klemmt. In die neue Höhe passt die alte genau 3‑mal, in die neue Breite aber mehr als 5‑mal.<br><b class="urteil gut-so">✓ richtig:</b> Die Höhe ist 3‑mal so groß, also muss auch die Breite 3‑mal so groß sein: 30 · 3.',
  fehler: [{ wert: 90, text: "90 cm wäre richtig. Gefragt ist hier aber, was bei der Rechnung vom Professor herauskommt." }, { wert: 110, text: "Du hast abgezogen. Er zählt aber 140 cm dazu." }, { wert: 210, text: "210 cm ist die Höhe. Gefragt ist die Breite." }, { wert: 140, text: "140 cm kommen dazu. Die alten 30 cm sind auch noch da." }],
  sonst: "Schau auf den unteren Balken. Aus welchen zwei Stücken besteht er?", hilfen: ["Die Hundetür ist 30 cm breit.", "Der Professor zählt 140 cm dazu.", "30 + 140 = 170."] });
raster($("t3"), { text: { h: "70 cm", H: "210 cm" } });
aufgabe($("a-hoch"), { frage: "Du stellst Hundetüren übereinander. Wie viele brauchst du, bis sie so hoch sind wie die neue Tür?", einheit: "Stück", wert: 3,
  ok: "70 + 70 + 70 = 210. Die neue Höhe ist 3‑mal so lang wie die alte.", dann: () => raster($("t3"), { kacheln: [[0, 0], [0, 1], [0, 2]], text: { h: "70 cm", H: "210 cm" } }),
  fehler: [{ wert: 2, text: "Zwei Hundetüren sind 140 cm hoch. Es fehlt noch etwas bis 210 cm." }, { wert: 140, text: "140 cm ist der Unterschied. Gefragt ist die Anzahl der Hundetüren." }],
  sonst: "Zähl in Schritten von 70 bis 210.", hilfen: ["Eine Hundetür ist 70 cm hoch.", "Zwei sind 140 cm hoch.", "Drei sind 210 cm hoch."] });
const STAPEL = [[0, 0], [0, 1], [0, 2]];
raster($("t4"), { kacheln: STAPEL, text: { b: "30 cm", B: "?" } });
aufgabe($("a-breit"), { frage: "Wie breit muss die neue Tür sein, damit sie genauso aussieht wie die Hundetür, nur größer?", einheit: "cm", wert: 90,
  ok: "30 · 3 = 90. Höhe mal 3 und Breite mal 3: Darum sieht diese Tür aus wie die Hundetür. Es kommt nicht überall gleich viel dazu. Es wird alles mit derselben Zahl malgenommen.", dann: () => raster($("t4"), { kacheln: [...STAPEL, [1, 0], [2, 0]], text: { b: "30 cm", B: "90 cm" } }),
  fehler: [{ wert: 170, text: "Du hast 140 cm dazugezählt, wie der Professor. Seine Tür ist zu breit geworden. Bei der Höhe passen 3 Hundetüren übereinander. Wie viele müssen nebeneinander passen?" }, { wert: 3, text: "3 Hundetüren nebeneinander, das stimmt. Wie viele Zentimeter sind das zusammen?" }, { wert: 33, text: "Du hast 3 dazugezählt. Die Höhe wurde aber mal 3 genommen." }, { wert: 30, text: "30 cm ist die Breite der Hundetür. Dann wäre die neue Tür so schmal wie der orange Stapel." }, { wert: 60, text: "Das sind 2 Hundetüren nebeneinander. Übereinander sind es aber 3." }, { wert: 210, text: "210 cm ist die Höhe. Gefragt ist die Breite." }],
  sonst: "Übereinander passen 3 Hundetüren. Wie viele müssen nebeneinander passen?", hilfen: ["Übereinander passen 3 Hundetüren in die neue Tür. Damit sie gleich aussieht, müssen es nebeneinander auch 3 sein.", "Eine Hundetür ist 30 cm breit. Du brauchst also 3‑mal 30 cm.", "30 · 3 = 90."] });

/* ---------- 2 Die Regel ---------- */
dreiFotos($("g1")); winkelbild($("g2"), "?", false); vergleich($("g3"));
auswahl($("a-foto"), { frage: "Auf welchem Bild sieht der Hund genauso aus wie vorher, nur größer?", antworten: [
  ["Bild A", false, "Schau dir den Hund an: Er ist breit geworden. Vergleiche die Breite mit vorher: aus 4 cm wurden 14 cm."],
  ["Bild B", true, "Hier wurde beides mal 2 genommen: 4 · 2 = 8 und 10 · 2 = 20. Bei Bild A kamen überall 10 cm dazu: 4 + 10 = 14 und 10 + 10 = 20. Das verzerrt."]] });
aufgabe($("a-winkel"), { frage: "Im orangen Dreieck ist der Winkel links unten 50° groß. Wie groß ist der Winkel links unten im blauen Dreieck?", einheit: "Grad", wert: 50,
  ok: "Das orange Dreieck passt genau in die Ecke vom blauen. Die Seiten werden länger, aber der Winkel bleibt gleich.", dann: () => bewegung($("g2"), 2600, t => {
    const u = weich(t, 400, 1700); winkelbild($("g2"), u < 1 ? "?" : "50°", u === 1); if (u === 1) return;
    const g = el("g", { transform: `translate(${270 * u} 0)` }), w = 50 * Math.PI / 180, f = { stroke: ALT, "stroke-width": 4 }; // dieselben Maße wie in winkelbild
    g.append(el("polygon", { points: punkte([[60, 320], [225, 320], [60 + 150 * Math.cos(w), 320 - 150 * Math.sin(w)]]), fill: ALT, "fill-opacity": .25, ...f, "stroke-dasharray": "9 8", "stroke-linejoin": "round" }), el("path", { d: `M148 320A88 88 0 0 0 ${60 + 88 * Math.cos(w)} ${320 - 88 * Math.sin(w)}`, fill: "none", ...f }));
    $("g2").append(g);
  }),
  fehler: [{ wert: 100, text: "Du hast den Winkel mal 2 genommen. Mal 2 gilt aber nur für die Längen. Bei 100° wäre die Ecke viel weiter offen. Vergleiche die Ecken im Bild." }, { wert: 25, text: "Du hast halbiert. Dann wäre die Ecke viel spitzer. Vergleiche die Ecken im Bild." }, { wert: 52, text: "Du hast 2 dazugezählt. Vergleiche die Ecken im Bild: Ist die blaue weiter offen?" }],
  sonst: "Vergleiche die beiden Ecken im Bild. Welche ist weiter offen?", hilfen: ["Stell dir vor, du schiebst das orange Dreieck in die linke Ecke vom blauen.", "Es passt genau hinein. Keine Ecke ist weiter offen als die andere.", "Also sind es auch im blauen Dreieck 50°."] });

/* ---------- 3 Rechnen ---------- */
const F0 = { b: 5, h: 3.5, k: 4 }, F1 = { b: 6, h: 4, k: 2.5 }, F2 = { b: 7, h: 9, k: 4 }, F3 = { b: 20, h: 14, k: .25 };
const rechnung = (...t) => `<span class="teile">${t.map(([z, w, kl = ""]) => w ? `<span class="teil ${kl}"><b>${z}</b><small>${w}</small></span>` : `<span class="op">${z}</span>`).join("")}</span>`;
paar($("r1"), { ...F0, text: { b: "5 cm", B: "20 cm" }, p: ["mal ?"] }); paar($("r2"), { b: 8, h: 6, k: 1.5, text: { b: "8 cm", h: "6 cm", B: "12 cm", H: "x" }, p: ["· k"], hoch: 230 });
paar($("r3"), { ...F1, text: { b: "6 cm", h: "4 cm", B: "15 cm", H: "?" }, p: ["· k"] }); paar($("r4"), { ...F2, text: { h: "?", H: "36 cm" }, p: ["· 4"], zurueck: "zurück" }); paar($("r5"), { ...F3, text: { b: "20 cm", B: "5 cm" }, p: ["· ?"] });
/* Die alte Breite passt 4-mal unter das neue Foto, dann bekommt die Zahl am Pfeil ihren Namen. */
function streckfaktor(t) {
  const svg = $("r1"), da = t >= 2800; paar(svg, { ...F0, text: { b: "5 cm", B: "20 cm" }, p: da ? ["· 4", "k = 4"] : ["mal ?"] });
  const [a, n] = ["var(--klein)", "var(--gross)"].map(f => { const r = svg.querySelector(`rect[stroke="${f}"]`), z = k => +r.getAttribute(k); return { x: z("x"), y: z("y") + z("height"), b: z("width") }; });
  for (let i = 0; i < 4; i++) { const u = weich(t, 300 + i * 600, 580); if (!u) continue; const [x, y] = misch([a.x, a.y], [n.x + i * a.b, n.y], u); svg.append(linie([x, y], [x + a.b, y], { stroke: ALT, "stroke-width": 11, "stroke-linecap": "butt" })); if (i && u === 1) naht(e => svg.append(e), [x, y], [0, 1]); }
  if (!da) return;
  const zahl = [...svg.querySelectorAll("text")].find(e => e.textContent === "· 4"), name = schrift([135, +zahl.getAttribute("y") - 62], "Streckfaktor", "t-z"); zahl.setAttribute("class", "t-z"); svg.append(name);
  nameFliegt(name, t, 2900, [135, 60]); [...svg.querySelectorAll('line[stroke="var(--text)"], path[stroke="var(--text)"]')].forEach(e => blinkt(e, t, 3700));
}
aufgabe($("a-k"), { frage: "Wie viel Mal so lang ist die neue Breite wie die alte?", einheit: "mal", wert: 4, tol: .01, dann: () => bewegung($("r1"), 4700, streckfaktor),
  ok: `5 cm passen 4‑mal in 20 cm. Das findest du mit Teilen, neu durch alt: ${rechnung(["20 cm", "neu", "t-gross"], [":"], ["5 cm", "alt", "t-klein"], ["="], ["4", "Streckfaktor", "t-z"])} Die Zahl am Pfeil heißt Streckfaktor, kurz k. Hier ist k = 4.`,
  fehler: [{ wert: 15, text: "15 cm ist der Unterschied. Gefragt ist: Wie oft passen 5 cm in 20 cm?" }, { wert: .25, text: "Du hast 5 : 20 gerechnet, also alt durch neu. Teile neu durch alt." }, { wert: 100, text: "Du hast malgenommen. Gefragt ist: Wie oft passen 5 cm in 20 cm?" }],
  sonst: "Wie oft passen 5 cm in 20 cm?", hilfen: ["2‑mal 5 cm sind 10 cm. Das reicht noch nicht bis 20 cm.", "Wie oft passen 5 cm in 20 cm? Das findest du mit Teilen.", "20 : 5 = 4."] });
aufgabe($("a-neu"), { frage: "Wie hoch ist das Foto nachher?", einheit: "cm", wert: 10, dann: () => paar($("r3"), { ...F1, text: { b: "6 cm", h: "4 cm", B: "15 cm", H: "10 cm" }, p: ["· 2,5"] }),
  ok: "k = 15 : 6 = 2,5. Und 4 · 2,5 = 10. Die Höhe nimmst du mal dieselbe Zahl wie die Breite.",
  fehler: [{ wert: 13, text: "Du hast 9 cm dazugezählt, so wie bei der Breite. Dann wird der Hund verzerrt. Rechne zuerst aus, wie oft 6 cm in 15 cm passen." }, { wert: 2.5, text: "2,5 ist der Streckfaktor k. Jetzt fehlt noch die Höhe: 4 cm mal k." }, { wert: 6.5, text: "Du hast 2,5 dazugezählt. Der Streckfaktor sagt aber: mal 2,5." }, { wert: 1.6, text: "Du hast geteilt. Das Foto wird aber größer." }, { wert: 8, text: "Du hast mal 2 genommen. 2‑mal 6 cm sind aber erst 12 cm, nicht 15 cm." }, { wert: 12, text: "Du hast mal 3 genommen. 3‑mal 6 cm sind aber schon 18 cm, nicht 15 cm." }],
  sonst: "Rechne zuerst den Streckfaktor aus. Von der Breite kennst du beide Längen.", hilfen: ["Zuerst k. Von der Breite kennst du beide Längen: neu 15 cm, alt 6 cm.", "6 cm passen 2‑mal in 15 cm, dann bleiben 3 cm. Das ist noch ein halbes Mal. Also k = 15 : 6 = 2,5.", "Die Höhe nimmst du mal dieselbe Zahl: 4 cm mal 2,5. Das sind zweimal 4 cm und noch die Hälfte von 4 cm.", "4 · 2,5 = 10."] });
aufgabe($("a-alt"), { frage: "Wie hoch war das Foto vorher?", einheit: "cm", wert: 9, dann: () => paar($("r4"), { ...F2, text: { h: "9 cm", H: "36 cm" }, p: ["· 4"], zurueck: ": 4" }),
  ok: "Vorwärts nimmst du mal 4. Rückwärts teilst du durch 4: 36 : 4 = 9. Probe: 9 · 4 = 36.",
  fehler: [{ wert: 144, text: "Du hast mal 4 gerechnet. Dann wäre das alte Foto höher als das Poster. Gesucht ist die Höhe von vorher." }, { wert: 32, text: "Du hast 4 abgezogen. Der Streckfaktor bedeutet aber mal 4. Wie machst du das rückgängig?" }, { wert: 40, text: "Du hast 4 dazugezählt. Das alte Foto war aber kleiner." }],
  sonst: "Welche Zahl mal 4 ergibt 36?", hilfen: ["Vorher war das Foto kleiner. Die Höhe wurde mal 4 genommen.", "Welche Zahl mal 4 ergibt 36? Das findest du mit Teilen.", "36 : 4 = 9."] });
aufgabe($("a-klein"), { frage: "Mit welcher Zahl k wird hier malgenommen?", einheit: "", wert: .25, tol: .001, dann: () => paar($("r5"), { ...F3, text: { b: "20 cm", B: "5 cm" }, p: ["· 0,25"] }),
  ok: `Wieder teilst du neu durch alt. ${rechnung(["5 cm", "neu", "t-gross"], [":"], ["20 cm", "alt", "t-klein"], ["="], ["0,25", "Streckfaktor", "t-z"])} 0,25 ist ein Viertel. Probe: 20 · 0,25 = 5.`,
  fehler: [{ wert: 4, text: "Das Bild wird auf ein Viertel verkleinert, die 4 steckt also darin. Aber 20 mal 4 sind 80 cm, dann wäre es größer. Gesucht ist die Zahl zum Malnehmen: 20 · ? = 5. Teile neu durch alt." }, { wert: 15, text: "15 cm ist der Unterschied. Gesucht ist eine Zahl zum Malnehmen: 20 · ? = 5." }, { wert: -15, text: "Du hast abgezogen. Gesucht ist eine Zahl zum Malnehmen: 20 · ? = 5." }, { wert: -4, text: "Kleiner werden heißt nicht minus. Gesucht ist eine Zahl zwischen 0 und 1: 20 · ? = 5." }, { wert: .5, text: "Mal 0,5 macht aus 20 cm die Hälfte, also 10 cm. Nachher sind es aber nur 5 cm." }],
  sonst: "Welche Zahl passt: 20 · ? = 5?", hilfen: ["Der Streckfaktor ist immer: neue Länge geteilt durch alte Länge.", "Neu sind 5 cm, alt sind 20 cm. Also 5 : 20.", "5 cm sind ein Viertel von 20 cm. 5 : 20 = 0,25."] });
$("heft-1").innerHTML = heftSchritte([
  ["Von der Breite kennst du beide Längen. Teile neu durch alt. So bekommst du den Streckfaktor k.", "k = 12 : 8 = 1,5"],
  ["Die Höhe wird mit derselben Zahl malgenommen. Schreib: neue Höhe = alte Höhe mal k.", "x = 6 · 1,5"], ["Rechne aus.", "x = 9"],
  ["Prüfe: Das Foto wurde größer. Also muss x größer sein als 6.", "9 > 6 ✓"], ["Schreib die Antwort mit Einheit.", "Die neue Höhe ist 9 cm."]]);

/* ---------- 4 Zeichnen ---------- */
const Z1 = { za: 4, ecken: [[6.4, .9], [4.2, 3]], k: 3 }, Z3 = { za: 2, ecken: [[3.3, .45], [2.1, 1.5]], k: 4 };
strecken($("z1"), { ...Z1, text: { ZA: "4 cm", ZA2: "?" }, gross: false }); strecken($("z3"), { ...Z3, text: { ZA: "2 cm", AA: "6 cm" } });
aufgabe($("a-z1"), { frage: "Z und A sind 4 cm voneinander entfernt. Du vergrößerst mit k = 3. Wie weit ist A′ von Z entfernt?", einheit: "cm", wert: 12, dann: () => bewegung($("z1"), 4400, t => { // Das Dreieck wächst auf den Linien von Z aus, dann bekommt Z seinen Namen
    const svg = $("z1"), u = weich(t, 400, 2200); strecken(svg, { ...Z1, text: { ZA: "4 cm", ZA2: "12 cm" }, gross: u === 1 }); const { Z, P, Q } = svg._ecken;
    if (u < 1) return svg.append(el("polygon", { points: punkte(P.map((p, i) => misch(p, Q[i], u))), fill: NEU, "fill-opacity": .13, stroke: NEU, "stroke-width": 6, "stroke-linejoin": "round" }));
    const name = schrift([14, Z[1] - 190], "Streckzentrum", "t-z", "start"), strich = linie([Z[0] - 8, Z[1] - 164], [Z[0] - 1, Z[1] - 18], { stroke: LILA, "stroke-width": 3, opacity: weich(t, 3500, 300) }); svg.append(strich, name);
    nameFliegt(name, t, 2700, [400, 60], [svg.querySelector(`circle[fill="${LILA}"]`)]);
  }),
  ok: "4 · 3 = 12. Gemessen wird ab Z, nicht ab A. Mit B und C machst du es genauso. Dann ist das ganze Dreieck vergrößert. Das heißt „zentrische Streckung“, und Z heißt Streckzentrum.",
  fehler: [{ wert: 7, text: "Du hast 3 dazugezählt. Der Streckfaktor sagt aber: mal 3." }, { wert: 16, text: "Du hast 12 cm ab A gemessen. Miss die 12 cm schon ab Z." }, { wert: 8, text: "8 cm sind es von A bis A′. Gefragt ist die ganze Strecke ab Z." }],
  sonst: "Bei k = 3 nimmst du den Abstand von Z mal 3.", hilfen: ["Von Z bis A sind es 4 cm.", "Jeden Abstand von Z nimmst du mal 3.", "4 · 3 = 12."] });
aufgabe($("a-z3"), { frage: "Von Z bis A sind es 2 cm. Von A bis A′ sind es 6 cm. Wie groß ist der Streckfaktor k?", einheit: "", wert: 4, dann: () => strecken($("z3"), { ...Z3, text: { ZA: "2 cm", AA: "6 cm", ZA2: "8 cm" } }),
  ok: "Von Z bis A′ sind es 2 + 6 = 8 cm. Also k = 8 : 2 = 4. Gemessen wird immer ab Z, auch bei der neuen Länge.",
  fehler: [{ wert: 3, text: "Du hast 6 : 2 gerechnet. Die 6 cm sind aber nur das Stück von A bis A′. Beim Zeichnen hast du jede Länge ab Z gemessen, auch die neue. Wie weit ist es von Z bis A′?" }, { wert: 8, text: "8 cm ist die Strecke von Z bis A′. Wie viel Mal so lang ist sie wie die Strecke von Z bis A?" }, { wert: .25, text: "Du hast alt durch neu geteilt. Es wird größer, also muss k größer als 1 sein." }, { wert: 12, text: "Du hast malgenommen. Gesucht ist, wie viel Mal so lang ZA′ ist wie ZA." }],
  sonst: "Wie weit ist es von Z bis A′? Und wie weit von Z bis A?", hilfen: ["Beide Längen misst du ab Z. Von Z bis A sind es 2 cm.", "Von Z bis A′ sind es 2 + 6 = 8 cm.", "8 : 2 = 4."] });
/* Bauanleitung: Punkte in Kästchen ab Z, k = 2 */
const BAU = [
  ["Zeichne Z und ein Dreieck.", "Nimm Karopapier. Setz Z unten links auf eine Kreuzung. Lass rechts und oben Platz: 15 Kästchen nach rechts, 9 nach oben. Geh von Z 4 Kästchen nach rechts und 1 nach oben: Das ist A. B liegt 3 Kästchen rechts von A, C liegt 3 Kästchen über A. Verbinde A, B und C."],
  ["Zieh eine lange Linie von Z durch A.", "Die Linie muss weit über A hinausgehen. Der neue Punkt A′ liegt später darauf."],
  ["Miss von Z bis A. Nimm die Länge mal 2.", "Wir vergrößern mit k = 2. Leg das Lineal bei Z an, nicht bei A. Markiere A′ auf der Linie, doppelt so weit von Z weg wie A."],
  ["Mach es bei B und C genauso.", "Linie von Z durch den Punkt, ab Z messen, mal 2 nehmen, markieren."],
  ["Verbinde A′, B′ und C′.", "Fertig ist das große Dreieck. Vergleiche: Die Seite A′B′ läuft in dieselbe Richtung wie AB. Beide sind parallel."]];
let bau = 0;
function bauBild(s) {
  const c = 42, P = (x, y) => [48 + x * c, 412 - y * c], add = leeren($("z2"), 460), D = [[4, 1], [7, 1], [4, 4]], N = ["A", "B", "C"], u = [[-24, -20], [26, 18], [-28, -8]];
  for (let i = -1; i < 17; i++) add(linie([P(i, 0)[0], 0], [P(i, 0)[0], 460], { stroke: "var(--karo)", "stroke-width": 2 })); for (let i = -1; i < 10; i++) add(linie([0, P(0, i)[1]], [720, P(0, i)[1]], { stroke: "var(--karo)", "stroke-width": 2 }));
  D.forEach(([x, y], i) => { if (s >= (i ? 3 : 1)) add(linie(P(0, 0), P(x * 2.12, y * 2.12), { stroke: "var(--leise)", "stroke-width": 3 })); });
  if (s >= 4) add(el("polygon", { points: punkte(D.map(([x, y]) => P(2 * x, 2 * y))), fill: NEU, "fill-opacity": .15, stroke: NEU, "stroke-width": 6, "stroke-linejoin": "round" }));
  add(el("polygon", { points: punkte(D.map(q => P(...q))), fill: ALT, "fill-opacity": .22, stroke: ALT, "stroke-width": 5, "stroke-linejoin": "round" }));
  const pt = (p, n, f, kl, d) => { add(el("circle", { cx: p[0], cy: p[1], r: 7, fill: f })); add(schrift([p[0] + d[0], p[1] + d[1]], n, kl)); };
  pt(P(0, 0), "Z", LILA, "t-z", [-24, 20]);
  D.forEach(([x, y], i) => { pt(P(x, y), N[i], ALT, "t-klein", u[i]); if (s >= (i ? 3 : 2)) pt(P(2 * x, 2 * y), N[i] + "′", NEU, "t-gross", [[-30, -20], [26, 26], [-34, -4]][i]); });
}
function bauen(n) {
  bau = n; bauBild(n); $("bau-titel").textContent = `${n + 1}. ${BAU[n][0]}`; $("bau-text").textContent = BAU[n][1];
  $("bau-zurueck").disabled = n === 0; $("bau-weiter").hidden = n === BAU.length - 1; $("a-bau").hidden = n < BAU.length - 1;
}
$("bau-weiter").onclick = () => bauen(bau + 1); $("bau-zurueck").onclick = () => bauen(bau - 1);
aufgabe($("a-bau"), { frage: "Miss in deiner Zeichnung nach: Wie lang ist die Strecke A′B′?", einheit: "cm", wert: 3, tol: .2,
  ok: "AB ist 3 Kästchen lang, also 1,5 cm. A′B′ ist doppelt so lang: 3 cm. Gemessen hast du nur ab Z, trotzdem ist auch diese Seite mal 2 gewachsen.",
  fehler: [{ wert: 1.5, tol: .15, text: "1,5 cm ist die alte Strecke AB. Gefragt ist die neue Strecke A′B′." }, { wert: 6, tol: .15, text: "6 Kästchen stimmen. Ein Kästchen ist aber nur einen halben Zentimeter breit." }, { wert: 4.5, tol: .15, text: "Kann es sein, dass du beim Markieren ab A gemessen hast? Miss immer ab Z." }],
  sonst: "Prüfe A′: Es liegt 8 Kästchen rechts und 2 Kästchen über Z.", hilfen: ["Keine Zeichnung da? Dann zähl im Bild. AB ist 3 Kästchen lang. Zwei Kästchen sind 1 cm.", "3 Kästchen sind 1,5 cm. Mit k = 2 wird die Strecke doppelt so lang.", "1,5 · 2 = 3."] });
bauen(0);

/* ---------- 5 Fläche ---------- */
const TM = { b: "30 cm", h: "70 cm", B: "90 cm", H: "210 cm" }, S2 = { b: 5, h: 3.4, k: 2, form: "rechteck", flaeche: true, hoch: 260 };
raster($("f1"), { text: TM }); paar($("f2"), { ...S2, text: { b: "3 Tuben", B: "? Tuben" }, p: ["Längen", "· 2"] }); flaechenregel($("f3"));
aufgabe($("a-f1"), { frage: "Du willst die neue Tür ganz mit Hundetüren bedecken. Wie viele brauchst du?", einheit: "Stück", wert: 9, dann: () => bewegung($("f1"), 3900, t => { // neun Hundetüren fliegen einzeln an ihren Platz, Maße wie in raster
    const alle = [0, 1, 2].flatMap(r => [0, 1, 2].map(s => [s, r])), f = i => weich(t, 400 + i * 340, 700); raster($("f1"), { kacheln: alle.filter((_, i) => f(i) === 1), text: TM });
    alle.forEach(([s, r], i) => { const u = f(i); if (!u || u === 1) return; const [x, y] = misch([150, 385], [400 + (s + .5) * 46.5, 385 - r * 108.5], u); $("f1").append(tuer(x, y, 46.5, 108.5, ORANGE)); });
  }),
  ok: "3 nebeneinander und 3 übereinander: 3 · 3 = 9. Die Höhe ist nur 3‑mal so lang. Die Fläche ist aber 9‑mal so groß, denn sie wächst in zwei Richtungen. ",
  fehler: [{ wert: 3, text: "3 Hundetüren sind erst eine Reihe. Wie viele Reihen brauchst du?" }, { wert: 6, text: "Du hast 3 + 3 gerechnet. Es sind aber 3 Reihen mit je 3 Hundetüren." }],
  sonst: "Wie viele passen nebeneinander? Und wie viele Reihen brauchst du übereinander?", hilfen: ["Nebeneinander passen 3 Hundetüren, denn 3 · 30 cm = 90 cm.", "Übereinander sind es 3 Reihen, denn 3 · 70 cm = 210 cm.", "3 Reihen mit je 3 Hundetüren: 3 · 3 = 9."] });
aufgabe($("a-f2"), { frage: "Wie viele Tuben brauchst du für das neue Schild?", einheit: "Tuben", wert: 12, dann: () => paar($("f2"), { ...S2, viertel: true, text: { b: "3 Tuben", B: "12 Tuben" }, p: ["Längen", "· 2"] }),
  ok: "Das alte Schild passt 2‑mal nebeneinander und 2‑mal übereinander, also 4‑mal hinein. 3 · 4 = 12.",
  fehler: [{ wert: 6, text: "Du hast mal 2 genommen. Das gilt für die Längen. Die Farbe hängt aber von der Fläche ab. Wie oft passt das alte Schild in das neue?" }, { wert: 4, text: "4‑mal passt das alte Schild hinein. Für jedes davon brauchst du 3 Tuben." }, { wert: 5, text: "Du hast 2 dazugezählt. Wie oft passt das alte Schild in das neue?" }, { wert: 36, text: "Quadriert wird nur der Streckfaktor: 2 · 2. Die 3 Tuben nimmst du nur einmal." }],
  sonst: "Wie oft passt das alte Schild in das neue?", hilfen: ["So liegen die alten Schilder im neuen:" + VIER + "2 nebeneinander und 2 übereinander.", "2 · 2 = 4. Die Fläche ist 4‑mal so groß.", "Für jedes Stück 3 Tuben: 3 · 4 = 12."] });

/* ---------- 6 Maßstab ---------- */
zimmerplan($("m1"), "?");
aufgabe($("a-m1"), { frage: "Im Plan ist die untere Wand 7 cm lang. Wie viele Zentimeter ist sie in echt lang?", einheit: "cm", wert: 350, dann: () => zimmerplan($("m1"), "350 cm"),
  ok: "7 · 50 = 350. Das sind 3,5 m. Das echte Zimmer ist also der Plan, vergrößert mit k = 50.",
  fehler: [{ wert: 3.5, text: "3,5 m stimmt. Gefragt sind hier aber Zentimeter." }, { wert: 57, text: "Du hast 50 dazugezählt. Jeder einzelne Zentimeter im Plan sind 50 cm in echt." }, { wert: .14, tol: .005, text: "Du hast geteilt. In echt ist die Wand aber viel länger als im Plan." }, { wert: 50, text: "50 cm gehören zu 1 cm im Plan. Die Wand ist dort aber 7 cm lang." }],
  sonst: "1 cm im Plan sind 50 cm in echt. Wie viel sind dann 7 cm im Plan?", hilfen: ["1 cm im Plan sind 50 cm in echt.", "2 cm im Plan sind 100 cm in echt.", "7 cm im Plan: 7 · 50 = 350."] });

/* ---------- 7 Üben ---------- */
const PLAN = [["vor", true], ["rueck", true], ["klein"], ["ab"], ["flaeche"]], GROSS = [1.5, 2, 2.5, 3, 4];
let richtig = 0, nr = 0, fig = {};
/* fehler-Liste aufräumen: nichts, was richtig wäre, und nichts doppelt */
const sauber = (alle, l) => alle.filter((f, i) => Math.abs(f.wert - l) > .02 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6)).map(f => ({ ...f, tol: .006 }));
function neueAufgabe(art) {
  const z = n => zahl(n, 3), w = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  if (art === "ab") {
    const k = wuerfel([2, 3, 4]), za = w(2, 6); let zb; do zb = w(3, 8); while (zb === za || zb > za * 1.7 || zb < za * .8);
    const l = zb * k, aa = za * (k - 1), g = 33 * Math.PI / 180;
    return { l, einheit: "cm", frage: "Wie lang ist die Strecke von Z bis B′?", geg: "Die blaue Strecke ist die orange, vergrößert ab dem Punkt Z. Alle Längen in cm.", alt: `Zentrische Streckung ab Z. Von Z bis A sind es ${z(za)}, von A bis A Strich ${z(aa)}, von Z bis B ${z(zb)}. Gesucht ist die Länge von Z bis B Strich.`,
      mal: x => strecken($("s7"), { za, ecken: [[zb * Math.cos(g), zb * Math.sin(g)]], k, text: { ZA: z(za), AA: z(aa), ZB: z(zb), ZB2: x } }), ok: `Von Z bis A′ sind es ${z(za)} + ${z(aa)} = ${z(za * k)}. Also k = ${z(za * k)} : ${z(za)} = ${z(k)}. Und ${z(zb)} · ${z(k)} = ${z(l)}.`,
      hilfen: [`Zuerst k. Miss beide Längen ab Z: Von Z bis A′ sind es ${z(za)} + ${z(aa)} = ${z(za * k)}.`, `k = ${z(za * k)} : ${z(za)} = ${z(k)}.`, `${z(zb)} · ${z(k)} = ${z(l)}.`],
      fehler: [{ wert: zb * (k - 1), text: `Du hast mit ${z(aa)} : ${z(za)} gerechnet. Die ${z(aa)} cm beginnen aber erst bei A. Miss beide Längen ab Z.` }, { wert: zb + aa, text: `Du hast ${z(aa)} dazugezählt. Rechne zuerst den Streckfaktor aus und nimm dann mal.` }, { wert: k, text: "Das ist der Streckfaktor. Gesucht ist die Länge von Z bis B′." }], sonst: "Rechne zuerst den Streckfaktor aus. Miss dafür beide Längen ab Z." };
  }
  const form = wuerfel(Object.keys(FORMEN));
  if (art === "flaeche") {
    const k = wuerfel([2, 3, 4, 5]), f = w(2, 12), l = f * k * k;
    return { l, einheit: "cm²", frage: "Wie groß ist die Fläche nachher?", geg: `Alle Längen werden mal ${z(k)} genommen. Vorher ist die Fläche ${z(f)} cm² groß.`, alt: `Eine Figur wird vergrößert, alle Längen mal ${z(k)}. Vorher ist die Fläche ${z(f)} Quadratzentimeter groß. Nachher ist sie gesucht.`,
      mal: x => paar($("s7"), { b: 5, h: 4, k, form, flaeche: true, text: { b: z(f) + " cm²", B: x === "x" ? "?" : x + " cm²" }, p: ["Längen", "· " + z(k)] }), ok: `Die Fläche wächst mit k²: ${z(k)} · ${z(k)} = ${z(k * k)}. Und ${z(f)} · ${z(k * k)} = ${z(l)}.`,
      hilfen: ["Die Fläche wächst in zwei Richtungen. Darum nimmst du zweimal mal k.", `${z(k)} · ${z(k)} = ${z(k * k)}. Die Fläche ist ${z(k * k)}‑mal so groß.`, `${z(f)} · ${z(k * k)} = ${z(l)}.`],
      fehler: [{ wert: f * k, text: `Du hast nur einmal mal ${z(k)} genommen. Das gilt für Längen. Die Fläche wächst in zwei Richtungen.` }, { wert: k * k, text: `${z(k * k)}‑mal so groß stimmt. Wie viele cm² sind das?` }, { wert: f * 2 * k, text: `Du hast ${z(k)} + ${z(k)} gerechnet. Gemeint ist ${z(k)} · ${z(k)}.` }, { wert: f * f * k * k, text: "Quadriert wird nur der Streckfaktor, nicht die Fläche." }, { wert: f + k * k, text: `Die Fläche wird ${z(k * k)}‑mal so groß. Also malnehmen, nicht dazuzählen.` }], sonst: "Wie oft passt die alte Figur nebeneinander und wie oft übereinander?" };
  }
  const k = art === "klein" ? wuerfel([.5, .25, .2]) : wuerfel(GROSS), teiler = art === "klein" ? 1 / k : k % 1 ? 2 : 1; let b, h;
  do { b = teiler * w(1, art === "klein" ? 5 : 5) ; h = teiler * w(1, 5); if (teiler === 1) { b++; h++; } } while (b === h || b / h > 2.2 || h / b > 2.2 || b < 2 || h < 2);
  const B = b * k, H = h * k, rueck = art === "rueck", l = rueck ? h : H, groesser = k > 1;
  return { l, einheit: "cm", frage: rueck ? "Wie hoch ist die Figur vorher? (x)" : "Wie hoch ist die Figur nachher? (x)", geg: `Die Figur wird ${groesser ? "vergrößert" : "verkleinert"} und nicht verzerrt. Alle Längen in cm.`,
    alt: `Eine Figur vorher und nachher. Breite vorher ${z(b)}, nachher ${z(B)}. ` + (rueck ? `Höhe nachher ${z(H)}. Die Höhe vorher heißt x.` : `Höhe vorher ${z(h)}. Die Höhe nachher heißt x.`),
    mal: x => paar($("s7"), { b, h, k, form, text: { b: z(b), B: z(B), h: rueck ? x : z(h), H: rueck ? z(H) : x } }),
    malK: () => paar($("s7"), { b, h, k, form, text: { b: z(b), B: z(B) }, p: ["· ?"] }), // erster Schritt: nur die Breiten, gefragt ist der Faktor
    malX: x => paar($("s7"), { b, h, k, form, text: { b: z(b), B: z(B), h: rueck ? x : z(h), H: rueck ? z(H) : x }, p: ["· " + z(k)] }),
    kOk: `${z(B)} : ${z(b)} = ${z(k)}.`, k, kHilfen: ["Die Breite kennst du vorher und nachher. Teile neu durch alt.", `Neu sind ${z(B)} cm, alt sind ${z(b)} cm.`, `${z(B)} : ${z(b)} = ${z(k)}.`],
    kFehler: sauber([{ wert: B - b, text: `${z(Math.abs(B - b))} cm ist der Unterschied. Gefragt ist: Wie viel Mal so lang?` }, { wert: b / B, text: "Du hast alt durch neu geteilt. Teile neu durch alt." }], k),
    ok: `k = ${z(B)} : ${z(b)} = ${z(k)}. Und ` + (rueck ? `rückwärts geteilt: ${z(H)} : ${z(k)} = ${z(h)}.` : `${z(h)} · ${z(k)} = ${z(H)}.`),
    ok2: rueck ? `Rückwärts teilst du: ${z(H)} : ${z(k)} = ${z(h)}.` : `${z(h)} · ${z(k)} = ${z(H)}.`,
    hilfen2: rueck ? [`Gesucht ist die Höhe von vorher. Sie wurde mal ${z(k)} genommen. Rückwärts teilst du.`, `${z(H)} : ${z(k)} = ${z(h)}.`] : [`Alle Längen nimmst du mal ${z(k)}, auch die Höhe.`, `${z(h)} · ${z(k)} = ${z(H)}.`],
    hilfen: [`Zuerst k. Von der Breite kennst du beide Längen: neu ${z(B)}, alt ${z(b)}.`, `k = ${z(B)} : ${z(b)} = ${z(k)}.`, rueck ? `Rückwärts teilst du: ${z(H)} : ${z(k)} = ${z(h)}.` : `${z(h)} · ${z(k)} = ${z(H)}.`],
    fehler: rueck ? [{ wert: H - (B - b), text: `Du hast ${z(B - b)} abgezogen. Dann wäre die Figur vorher anders geformt. Teile durch den Streckfaktor.` }, { wert: H * k, text: "Du hast malgenommen. Vorher war die Figur aber kleiner. Rückwärts teilst du." }, { wert: k, text: "Das ist der Streckfaktor. Gesucht ist die Höhe." }]
      : [{ wert: h + B - b, text: groesser ? `Du hast ${z(B - b)} dazugezählt. Dann wird die Figur verzerrt. Nimm mal, mit derselben Zahl wie bei der Breite.` : `Du hast ${z(b - B)} abgezogen. Dann wird die Figur verzerrt. Nimm mal, mit derselben Zahl wie bei der Breite.` }, { wert: h / k, text: groesser ? "Du hast geteilt. Die Figur wird aber größer." : `Dann wäre die Figur höher als vorher. Sie wird aber kleiner. Teile bei k neu durch alt: ${z(B)} : ${z(b)}.` }, { wert: k, text: "Das ist der Streckfaktor. Gesucht ist die Höhe." }],
    sonst: "Rechne zuerst den Streckfaktor aus: neue Breite geteilt durch alte Breite." };
}
function ueben() {
  const [art, gefuehrt] = PLAN[nr] || [wuerfel(["vor", "rueck", "klein", "ab", "flaeche"])], vorher = $("s7").getAttribute("aria-label"); let a; nr++;
  do a = neueAufgabe(art); while (a.alt === vorher);
  gefuehrt ? a.malK() : a.mal("x"); $("s7").setAttribute("aria-label", a.alt); $("ueb-gegeben").textContent = a.geg; $("ueb-neu").classList.remove("haupt");
  const lang = () => {
    const hilfen = gefuehrt ? a.hilfen2 : a.hilfen; fig = { l: a.l };
    aufgabe($("a-ueben"), { frage: a.frage, einheit: a.einheit, offen: true, wert: a.l, tol: .006, ok: gefuehrt ? a.ok2 : a.ok, hilfen, fehler: sauber(a.fehler, a.l), sonst: a.sonst, dann: (versuche, stufe) => {
      (gefuehrt ? a.malX : a.mal)(zahl(a.l, 3));
      if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
    } });
  };
  if (!gefuehrt) return lang();
  fig = { l: a.k };
  aufgabe($("a-ueben"), { offen: true, frage: "Zuerst: Wie viel Mal so lang ist die neue Breite wie die alte?", einheit: "mal", wert: a.k, tol: .006, ok: a.kOk, hilfen: a.kHilfen, fehler: a.kFehler, sonst: "Teile die neue Breite durch die alte.",
    dann: () => { $("ueb-gegeben").innerHTML = `<strong>Richtig.</strong> Der Streckfaktor ist k = ${zahl(a.k)}. ${a.geg}`; a.malX("x"); lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.l; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn ---------- */
const E1 = { b: 60, h: 80, k: .25 };
for (const i of ["e1", "e2"]) paar($(i), { ...E1, text: { b: "60 cm", h: "80 cm", B: "15 cm", H: "?" }, hoch: 260 });
erwisch([["Das Poster ist 60 cm breit. Das kleine Bild soll 15 cm breit werden.", "Diese Zeile stimmt. So steht es auch im Bild."], ["15 cm sind 45 cm weniger als 60 cm.", "Diese Zeile stimmt: 60 − 45 = 15. Schau, was er danach damit macht."], ["Also muss auch die Höhe um 45 cm kleiner werden.", null], ["80 − 45 = 35. Das kleine Bild wird 35 cm hoch.", "35 cm ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Also muss ich auch die Höhe mal 0,25 nehmen, denn 60 · 0,25 = 15.", 4: "" }, tipp: "Wann bleibt eine Figur gleich und wird nicht verzerrt?", ok: "Überall 45 cm abziehen verzerrt das Bild, genauso wie überall gleich viel dazuzählen. Der Hund wäre ganz schmal." });
aufgabe($("a-erwisch"), { frage: "So hoch wird das kleine Bild:", einheit: "cm", wert: 20, dann: () => paar($("e2"), { ...E1, text: { b: "60 cm", h: "80 cm", B: "15 cm", H: "20 cm" }, p: ["· 0,25"], hoch: 260 }),
  ok: "k = 15 : 60 = 0,25. Und 80 · 0,25 = 20.",
  fehler: [{ wert: 35, text: "Das ist sein Ergebnis. Er hat überall 45 cm abgezogen. Nimm stattdessen mal dieselbe Zahl." }, { wert: 320, text: "Du hast mal 4 gerechnet. Das Bild wird aber kleiner." }, { wert: .25, text: "Das ist der Streckfaktor. Gesucht ist die Höhe." }, { wert: 11.25, tol: .06, text: "Du hast 60 und 80 vertauscht. Teile die beiden Breiten: 15 : 60." }],
  sonst: "Rechne zuerst den Streckfaktor aus: neue Breite geteilt durch alte Breite.", hilfen: ["Die Breite kennst du zweimal: neu 15 cm, alt 60 cm.", "k = 15 : 60 = 0,25. Das ist ein Viertel.", "80 · 0,25 = 20."] });
szeneOffen();
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-neu", { seite: "links" });
nachAntwort("a-f1", { satz: "„9 Hundetüren. Dann kann ich mir aussuchen, wo ich stecken bleibe.“" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„Auf meinem Bild war der Hund so dünn wie seine Leine.“" });
starten();

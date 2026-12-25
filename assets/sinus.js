"use strict";
/* Lektion Sinus, Kosinus, Tangens (Seiten). Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js.
   Farben durchgehend vom markierten Winkel aus: Gegenkathete orange, Ankathete lila, Hypotenuse blau, Winkel und Strahl rot. */
const FARBE = { gegen: "var(--klein)", an: "var(--z)", hyp: "var(--gross)" }, TON = { gegen: "t-klein", an: "t-z", hyp: "t-gross" };
const FEST = { gegen: "#b84a00", an: "#8a1660", hyp: "#1259a8", winkel: "#c2261a" }; // draußen ist es immer hell
const RAD = Math.PI / 180, F = { sin: w => Math.sin(w * RAD), cos: w => Math.cos(w * RAD), tan: w => Math.tan(w * RAD) };

/* ---------- Zeichnungen ---------- */
const bunt = (p, t, f, anker) => { const e = schrift(p, t, "", anker); e.style.fill = f; e.style.stroke = "#fff"; return e; };
/* Winkelbogen bei P zwischen den Richtungen nach A und B, Zahl auf der Mitte */
function bogen(add, P, A, B, { r = 60, text = "", farbe = "var(--rot,#c2261a)", weit = 0, hell = false } = {}) {
  const ri = q => { const l = Math.hypot(q[0] - P[0], q[1] - P[1]); return [(q[0] - P[0]) / l, (q[1] - P[1]) / l]; }, a = ri(A), b = ri(B), s = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0;
  const d = `M${P[0] + a[0] * r} ${P[1] + a[1] * r}A${r} ${r} 0 0 ${s} ${P[0] + b[0] * r} ${P[1] + b[1] * r}`;
  add(el("path", { d: d + `L${P[0]} ${P[1]}Z`, fill: "#e8483b", "fill-opacity": .3 })); add(el("path", { d, fill: "none", stroke: "#d6382b", "stroke-width": 4 }));
  if (!text) return;
  const m = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...m), h = Math.asin(Math.min(1, Math.abs(a[0] * b[1] - a[1] * b[0]))) / 2, w = weit || Math.max(r + 34, 34 / Math.sin(Math.max(h, .2)));
  const p = [P[0] + m[0] / l * w, P[1] + m[1] / l * w]; add(hell ? bunt(p, text, FEST.winkel) : schrift(p, text));
}
function rechtsZeichen(add, R, P, Q, farbe = "var(--text)", r = 26) {
  const e = p => { const l = Math.hypot(p[0] - R[0], p[1] - R[1]); return [(p[0] - R[0]) / l * r, (p[1] - R[1]) / l * r]; }, a = e(P), b = e(Q);
  add(el("path", { d: `M${R[0] + a[0]} ${R[1] + a[1]}L${R[0] + a[0] + b[0]} ${R[1] + a[1] + b[1]}L${R[0] + b[0]} ${R[1] + b[1]}`, fill: "none", stroke: farbe, "stroke-width": 3 }));
  add(el("circle", { cx: R[0] + (a[0] + b[0]) / 2, cy: R[1] + (a[1] + b[1]) / 2, r: 3.2, fill: farbe }));
}

/* Rechtwinkliges Dreieck auf Papier. Der Winkel w liegt bei P, der rechte bei R, oben ist Q. ecken: Namen an [P, R, Q].
   rand: Platz für die Schrift. Mit kasten [x, y, breite, hoehe] passt es in einen Teil vom Bild, sonst füllt es das Bild. */
function dreieck(svg, { w, dreh = 0, spiegel = false, text = {}, ecken = [], farbig = true, winkelText = w + "°", hoehe = 380, kasten = null, dazu = false, rand = Object.values(text).some(t => String(t).length > 7) ? 270 : 190 }) {
  const g = dreh * RAD, um = ([x, y]) => { if (spiegel) x = -x; return [x * Math.cos(g) - y * Math.sin(g), x * Math.sin(g) + y * Math.cos(g)]; };
  const roh = [[0, 0], [F.cos(w), 0], [F.cos(w), -F.sin(w)]].map(um), xs = roh.map(p => p[0]), ys = roh.map(p => p[1]), [kx, ky, kb, kh] = kasten || [0, 0, 720, hoehe];
  const m = Math.min((kb - rand) / (Math.max(...xs) - Math.min(...xs)), (kh - 120) / (Math.max(...ys) - Math.min(...ys))), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
  const [P, R, Q] = roh.map(p => [kx + kb / 2 + (p[0] - mx) * m, ky + kh / 2 + (p[1] - my) * m]), M = [(P[0] + R[0] + Q[0]) / 3, (P[1] + R[1] + Q[1]) / 3];
  if (!dazu) { svg.setAttribute("viewBox", `0 0 720 ${hoehe}`); svg.replaceChildren(); } const add = e => svg.append(e);
  add(el("polygon", { points: punkte([P, R, Q]), fill: "var(--gross)", opacity: .07 }));
  bogen(add, P, R, Q, { r: Math.min(58, m * F.cos(w) * .4), text: winkelText }); rechtsZeichen(add, R, P, Q);
  for (const [n, a, b] of [["gegen", R, Q], ["an", P, R], ["hyp", P, Q]]) {
    add(linie(a, b, { stroke: farbig ? FARBE[n] : "var(--text)", "stroke-width": 6 }));
    if (!text[n]) continue;
    const o = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let v = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    if ((o[0] - M[0]) * v[0] + (o[1] - M[1]) * v[1] < 0) v = v.map(z => -z);
    const d = 28 + Math.abs(v[0]) * Math.max(0, String(text[n]).length - 1) * 9.5; add(schrift([o[0] + v[0] * d, o[1] + v[1] * d], text[n], farbig ? TON[n] : ""));
  }
  [P, R, Q].forEach((p, i) => { if (!ecken[i]) return; const l = Math.hypot(p[0] - M[0], p[1] - M[1]); add(schrift([p[0] + (p[0] - M[0]) / l * 32, p[1] + (p[1] - M[1]) / l * 32], ecken[i])); });
}

/* Zwei Papierdreiecke nebeneinander, gleicher Winkel: 2 cm und 5 cm Abstand */
function modelle(svg, antwort, versatz = 16) {
  svg.setAttribute("viewBox", "0 0 720 430"); svg.replaceChildren(); const add = e => svg.append(e), m = 33, b = 365;
  for (const [x, a, h, t] of [[70, 2, 4, "4 cm"], [370, 5, 10, antwort || "?"]]) {
    const P = [x, b], R = [x + a * m, b], Q = [x + a * m, b - h * m];
    add(el("polygon", { points: punkte([P, R, Q]), fill: "var(--gross)", opacity: .07 })); bogen(add, P, R, Q, { r: 34 }); rechtsZeichen(add, R, P, Q, "var(--text)", 20);
    add(linie(P, Q, { stroke: "var(--gross)", "stroke-width": 5 })); add(linie(P, R, { stroke: FARBE.an, "stroke-width": 6 })); add(linie(R, Q, { stroke: FARBE.gegen, "stroke-width": 6 }));
    add(schrift([x + a * m / 2, b + 36], a + " cm", TON.an)); add(schrift([R[0] + versatz, b - h * m / 2], t, TON.gegen, "start"));
  }
}
/* Der Abstand klappt hoch und passt genau 2-mal in die Höhe, in beiden Dreiecken gleichzeitig. Maße wie in modelle. */
function abstandHoch(svg, t) {
  modelle(svg, "10 cm", 30); const u = weich(t, 400, 1300), v = weich(t, 1900, 900), neben = 13;
  for (const [x, a] of [[70, 2], [370, 5]]) {
    const R = [x + a * 33, 365], l = a * 33, s = { stroke: FARBE.an, "stroke-width": 9, "stroke-linecap": "butt" };
    if (u) svg.append(el("g", { transform: `translate(${neben * u} 0) rotate(${90 * u} ${R[0]} ${R[1]})` })), svg.lastChild.append(linie(R, [R[0] - l, R[1]], s));
    if (v) svg.append(linie([R[0] + neben, R[1] - l * v], [R[0] + neben, R[1] - l * v - l], s)); if (v === 1) svg.append(linie([R[0] + neben - 6, R[1] - l], [R[0] + neben + 6, R[1] - l], { stroke: "var(--papier)", "stroke-width": 3 }));
  }
}
/* Wachsendes Dreieck, 31° */
function wachsen(svg, a) {
  const m = 34, P = [75, 340], R = [75 + a * m, 340], Q = [R[0], 340 - a * .6009 * m]; svg.setAttribute("viewBox", "0 0 720 400"); svg.replaceChildren(); const add = e => svg.append(e);
  add(el("polygon", { points: punkte([P, R, Q]), fill: "var(--gross)", opacity: .07 })); bogen(add, P, R, Q, { r: 52, text: a > 6 ? "31°" : "", weit: 112 }); if (a <= 6) add(schrift([38, 318], "31°"));
  rechtsZeichen(add, R, P, Q, "var(--text)", 22);
  add(linie(P, Q, { stroke: "var(--gross)", "stroke-width": 5 })); add(linie(P, R, { stroke: FARBE.an, "stroke-width": 6 })); add(linie(R, Q, { stroke: FARBE.gegen, "stroke-width": 6 }));
  add(schrift([(P[0] + R[0]) / 2, 374], a + " m", TON.an)); add(schrift([R[0] + 12, (R[1] + Q[1]) / 2], zahl(rund(a * .6009, 1)) + " m", TON.gegen, "start"));
}

/* Draußen, von der Seite. Der Winkel liegt links bei M, rechts steht das Ding. px = Abstand in Pixeln, auge = Augenhöhe in Pixeln. */
function gelaende(svg, { w, px = 420, x0 = 90, ding, text = {}, auge = 0, oben = 40, unten = 72, boden: wo = "gras", hypText = [0, 0], voll = false }) {
  const g = px * F.tan(w), boden = oben + g + auge, M = [x0, boden - auge], R = [x0 + px, boden - auge], T = [x0 + px, oben], H = Math.round(boden + unten);
  svg.setAttribute("viewBox", `0 0 720 ${H}`); svg.replaceChildren(); const add = e => (svg.append(e), e);
  add(el("rect", { width: 720, height: H, fill: "#cdeafc" })); if (ding !== "berg") add(el("rect", { y: boden, width: 720, height: unten + 2, fill: wo === "wasser" ? "#5aa5d6" : "#8cc36c" }));
  DINGE[ding](add, { M, R, T, boden, auge, H });
  if (auge) add(linie(M, R, { stroke: FEST.an, "stroke-width": 5 })); else add(linie(M, R, { stroke: FEST.an, "stroke-width": 6 }));
  add(linie(R, T, { stroke: FEST.gegen, "stroke-width": 6, ...(/drachen|mia/.test(ding) ? { "stroke-dasharray": "14 12" } : {}) })); add(linie(M, T, { stroke: text.hyp ? FEST.hyp : FEST.winkel, "stroke-width": text.hyp ? 5 : 4, ...(text.hyp ? {} : { "stroke-dasharray": "12 8" }) }));
  bogen(add, M, R, T, { r: 66, text: w + "°", hell: true, weit: w < 36 ? 124 : 104 }); rechtsZeichen(add, R, M, T, "#24221f", 24);
  if (ding === "mia") { add(bunt([M[0] - 26, boden + 36], "Pflock", "#24221f", "start")); mensch(add, R[0] + 30, boden + 4, 76); add(bunt([R[0] + 54, boden - 32], "Mia", "#24221f", "start")); }
  if (!auge && !/drachen|mia|berg/.test(ding)) add(el("rect", { x: M[0] - 26, y: boden - 14, width: 30, height: 14, rx: 3, fill: "#24221f" }));
  if (/drachen|mia/.test(ding)) add(el("path", { d: `M${M[0]} ${boden - 12}v26`, stroke: "#5b3a1e", "stroke-width": 9 }));
  if (text.an) add(bunt([(M[0] + R[0]) / 2, M[1] + 36], text.an, FEST.an));
  if (text.gegen) add(bunt([R[0] + (ding === "leuchtturm" ? 76 : 18), ding === "drachen" ? boden - g * .42 : (R[1] + T[1]) / 2], text.gegen, FEST.gegen, "start"));
  if (text.hyp) add(bunt([(M[0] + T[0]) / 2 - 30 + hypText[0], (M[1] + T[1]) / 2 - 28 + hypText[1]], text.hyp, FEST.hyp));
}
const kasten = (add, x, y, b, h, f) => add(el("rect", { x, y, width: b, height: h, fill: f }));
function zinnen(add, x, y, b, h, f = "#c9b79a") { kasten(add, x, y, b, h, f); const n = Math.max(3, Math.round(b / 22) | 1), s = b / n; for (let i = 1; i < n; i += 2) kasten(add, x + i * s, y - .5, s, s * .7, "#cdeafc"); for (let j = y + 34, k = 0; j < y + h - 12; j += 26, k++) for (let i = x + (k % 2 ? 8 : 26); i < x + b - 14; i += 36) kasten(add, i, j, 14, 5, "#b09c7c"); }
const mensch = (add, x, boden, h, f = "#2f7d46") => { const r = h * .11; add(el("path", { d: `M${x - r} ${boden}V${boden - h * .45}M${x + r} ${boden}V${boden - h * .45}`, stroke: "#33405a", "stroke-width": r * 1.2 })); add(el("rect", { x: x - r * 1.7, y: boden - h * .78, width: r * 3.4, height: h * .4, rx: r, fill: f })); add(el("circle", { cx: x, cy: boden - h * .88, r: r * 1.15, fill: "#d9a071" })); };
const DINGE = {
  mast: (add, { R, T, boden }) => { kasten(add, R[0], T[1], 9, boden - T[1], "#8d939c"); add(el("path", { d: `M${R[0] + 9} ${T[1] + 6}h78q-14 22 0 44h-78z`, fill: "#f7c600" })); add(el("circle", { cx: R[0] + 4, cy: T[1], r: 7, fill: "#8d939c" })); },
  drachen: (add, { R, T, boden }) => {
    const [x, y] = T; add(el("path", { d: `M${x} ${y - 46}L${x + 32} ${y - 12}L${x} ${y + 34}L${x - 32} ${y - 12}Z`, fill: "#d6402b", stroke: "#fff", "stroke-width": 3 })); add(el("path", { d: `M${x} ${y - 46}V${y + 34}M${x - 32} ${y - 12}h64`, stroke: "#fff", "stroke-width": 3 }));
  },
  mia: (add, o) => DINGE.drachen(add, o),
  haus: (add, { R, T, boden }) => { kasten(add, R[0], T[1], 170, boden - T[1], "#b8c4d4"); for (let y = T[1] + 22; y < boden - 30; y += 42) for (const x of [96, 134]) kasten(add, R[0] + x, y, 22, 24, "#fff7c9"); },
  leuchtturm: (add, { R, T, boden, H }) => {
    const x = R[0], h = boden - T[1]; add(el("path", { d: `M${x - 24} ${H}V${boden + 8}Q${x + 40} ${boden - 14} 720 ${boden - 8}V${H}Z`, fill: "#8d8a80" }));
    kasten(add, x, T[1], 64, h, "#fff"); for (let i = 0; i < 3; i++) kasten(add, x, T[1] + h * (.2 + i * .28), 64, h * .13, "#d6402b"); kasten(add, x, T[1], 64, 24, "#ffe27a"); add(el("rect", { x, y: T[1], width: 64, height: h, fill: "none", stroke: "#24221f", "stroke-width": 2 }));
  },
  berg: (add, { M, R, T, H }) => {
    add(el("path", { d: `M0 ${H}V${M[1] + 34}L${M[0]} ${M[1] + 30}Q${(M[0] + R[0]) / 2 + 60} ${M[1] + 10} ${T[0] - 50} ${T[1] + 80}L${T[0] - 26} ${T[1] + 32}H720V${H}Z`, fill: "#8cc36c" }));
    kasten(add, M[0] - 40, M[1] - 22, 40, 54, "#7a4b2a"); kasten(add, T[0], T[1] - 22, 40, 54, "#7a4b2a");
    const g = [M[0] + (T[0] - M[0]) * .74, M[1] + (T[1] - M[1]) * .74]; add(linie(g, [g[0], g[1] + 26], { stroke: "#24221f", "stroke-width": 4 })); add(el("rect", { x: g[0] - 24, y: g[1] + 24, width: 48, height: 32, rx: 7, fill: "#d6402b" }));
  }
};
/* Zwei Türme an einem Strahl */
function zweiTuerme(svg) {
  const boden = 400, x0 = 60, t = F.tan(40); svg.setAttribute("viewBox", "0 0 720 460"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  kasten(add, 0, 0, 720, 460, "#cdeafc"); kasten(add, 0, boden, 720, 62, "#8cc36c");
  for (const [d, b, n] of [[140, 44, "klein"], [420, 96, "groß"]]) { zinnen(add, x0 + d, boden - d * t, b, d * t, n === "groß" ? "#c9b79a" : "#dcb59a"); add(bunt([x0 + d + b / 2, boden + 34], n, "#24221f")); }
  add(linie([x0, boden], [x0 + 440, boden - 440 * t], { stroke: FEST.winkel, "stroke-width": 5 })); for (const d of [140, 420]) add(el("circle", { cx: x0 + d, cy: boden - d * t, r: 8, fill: FEST.winkel }));
  bogen(add, [x0, boden], [x0 + 9, boden], [x0 + 10, boden - 10 * t], { r: 66, text: "40°", hell: true, weit: 98 }); kasten(add, x0 - 26, boden - 14, 30, 14, "#24221f");
}
/* Die zwei Messungen rücken zusammen: beide Messgeräte an dieselbe Stelle, beide Türme gleich stark vergrößert. u: 0 = getrennt, 1 = wie zweiTuerme */
function zusammenstellen(svg, u) {
  if (u === 1) return zweiTuerme(svg);
  const boden = 400, t = F.tan(40), k = .6 + .4 * u; svg.setAttribute("viewBox", "0 0 720 460"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  kasten(add, 0, 0, 720, 460, "#cdeafc"); kasten(add, 0, boden, 720, 62, "#8cc36c"); add(linie([352, 0], [352, 460], { stroke: "#fff", "stroke-width": 8, opacity: Math.max(0, 1 - 3 * u) }));
  for (const [x, d, b, n, f, wx, wy] of [[46, 140, 44, "klein", "#dcb59a", 6, -62], [398, 420, 96, "groß", "#c9b79a", 72, -20]]) {
    const x0 = x + (60 - x) * u, g = add(el("g", { transform: `translate(${x0} ${boden}) scale(${k})` })), E = [x0 + d * k, boden - d * k * t]; zinnen(e => g.append(e), d, -d * t, b, d * t, f);
    add(bunt([x0 + (d + b / 2) * k, boden + 34], n, "#24221f")); add(linie([x0, boden], E, { stroke: FEST.winkel, "stroke-width": 5 })); add(el("circle", { cx: E[0], cy: E[1], r: 8, fill: FEST.winkel }));
    bogen(add, [x0, boden], [x0 + 9, boden], [x0 + 10, boden - 10 * t], { r: 42 + 24 * u }); add(bunt([x0 + wx + (92 - wx) * u, boden + wy + (-34 - wy) * u], "40°", FEST.winkel, u < .5 ? "start" : "middle")); kasten(add, x0 - 26, boden - 14, 30, 14, "#24221f");
  }
}

/* Dieselben zwei Türme, aber getrennt gemessen */
function zweiMessungen(svg) {
  const boden = 260, t = F.tan(40), k = .6; svg.setAttribute("viewBox", "0 0 720 330"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  kasten(add, 0, 0, 720, 330, "#cdeafc"); kasten(add, 0, boden, 720, 72, "#8cc36c");
  for (const [x0, d, b, f, w, n] of [[46, 140 * k, 26, "#dcb59a", "40°", "1. Messung"], [398, 420 * k, 58, "#c9b79a", "?", "2. Messung"]]) {
    zinnen(add, x0 + d, boden - d * t, b, d * t, f); add(linie([x0, boden], [x0 + d, boden - d * t], { stroke: FEST.winkel, "stroke-width": 5 })); add(el("circle", { cx: x0 + d, cy: boden - d * t, r: 7, fill: FEST.winkel }));
    bogen(add, [x0, boden], [x0 + 9, boden], [x0 + 10, boden - 10 * t], { r: 42 }); add(bunt([x0 + (w === "?" ? 72 : 6), boden - (w === "?" ? 20 : 62)], w, FEST.winkel)); kasten(add, x0 - 26, boden - 14, 30, 14, "#24221f"); add(bunt([x0 + 130, boden + 38], n, "#24221f"));
  }
  add(linie([352, 0], [352, 330], { stroke: "#fff", "stroke-width": 8 }));
}

/* ---------- Turm, Hebebühne, Wetterhahn ---------- */
const TURM = { m: 10.5, boden: 440, x0: 110, vorn: 320, breite: 72, lift: 505 };
const HAHN = `<path d="M0 0V-20" stroke="#24221f" stroke-width="4"/><path d="M-15-24q-3-14 5-18q-2-8 5-8q6 1 5 9q8 6 13-2q3-13 13-10q-4 5-1 10q-1 17-17 20q-14 5-23-1z" fill="#d99a00" stroke="#7a5200" stroke-width="2"/><path d="M-11-45l-8 3l8 3z" fill="#e8730c"/><path d="M-9-49q1-7 4-3q3-5 5 1" fill="#d6402b"/><circle cx="-6" cy="-44" r="1.8"/>`;
/* hoch: Höhe vom Turm in m; lift: Höhe der Plattform in m; strahl: Winkel vom roten Strahl; anzeige: Zahl am Lift; hahn: "hand" oder "turm" */
function turmSzene(svg, { hoch = 14, lift = 0, strahl = null, winkelText = "", anzeige = null, hahn = "hand", prof = true, kippel = 0, text = {}, lx = TURM.lift, gesicht = hahn === "turm" ? "verlegen" : "freundlich" }) {
  const { m, boden, x0, vorn, breite } = TURM, oben = boden - hoch * m, py = boden - Math.max(30, lift * m);
  svg.setAttribute("viewBox", "0 150 720 352"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  kasten(add, 0, 150, 720, 352, "#cdeafc"); for (const [x, y] of [[190, 215], [610, 235]]) add(el("path", { d: `M${x} ${y}q4-24 28-20q12-20 36-8q24-4 24 28z`, fill: "#fff" })); kasten(add, 0, boden, 720, 62, "#8cc36c");
  zinnen(add, vorn, oben, breite, hoch * m); kasten(add, vorn + breite / 2 - 11, boden - 40, 22, 40, "#7a4b2a");
  if (prof) {
    const h = boden - 26 - py, n = 7, s = h / n; // Schere
    if (h > 6) for (let i = 0; i < n; i++) { const y = boden - 26 - i * s; add(linie([lx - 34, y], [lx + 34, y - s], { stroke: "#e08a00", "stroke-width": 5 })); add(linie([lx + 34, y], [lx - 34, y - s], { stroke: "#b86f00", "stroke-width": 5 })); }
    add(el("rect", { x: lx - 48, y: boden - 26, width: 96, height: 18, rx: 4, fill: "#e08a00" })); for (const x of [-30, 30]) add(el("circle", { cx: lx + x, cy: boden - 6, r: 9, fill: "#24221f" }));
    add(el("rect", { x: lx - 46, y: py, width: 92, height: 8, fill: "#24221f" }));
    const p = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${lx + 8} ${py}) rotate(${kippel}) scale(.42)` })); p.innerHTML = profBild(["steht", hahn === "hand" ? { arm: [107, 107], hand: "faust", gesicht } : { gesicht }]);
    if (hahn === "turm") p.querySelectorAll('g[fill="#cfe8ff88"]').forEach(e => e.remove());
    if (hahn === "hand") { const g = add(el("g", { transform: `translate(${lx - 14} ${py - 46}) rotate(${kippel})` })); g.innerHTML = HAHN; }
  }
  if (hahn === "turm") { const g = add(el("g", { transform: `translate(${vorn + breite / 2} ${oben}) scale(1.3)` })); g.innerHTML = '<path d="M0 15V0" stroke="#24221f" stroke-width="4"/>' + HAHN + '<g fill="#cfe8ffaa" stroke="#222" stroke-width="1.8"><circle cx="-10" cy="-43" r="4.5"/><circle cx="0" cy="-43" r="4.5"/></g>'; }
  if (anzeige !== null) { add(el("rect", { x: 572, y: 366, width: 136, height: 60, rx: 8, fill: "#24221f" })); const e = schrift([640, 397], anzeige); e.style.fill = "#9dff9d"; e.style.stroke = "none"; add(e); add(linie([572, 420], [lx + 48, boden - 16], { stroke: "#24221f", "stroke-width": 4 })); }
  if (strahl !== null) {
    const t = F.tan(strahl), trifft = 210 * t <= hoch * m + .8, d = trifft ? 210 : 420, E = [x0 + d, boden - d * t], k = E[1] < 154 ? (boden - 154) / (d * t) : 1;
    if (text.an) { add(linie([x0, boden], [vorn, boden], { stroke: FEST.an, "stroke-width": 6 })); add(linie([vorn, boden], [vorn, oben], { stroke: FEST.gegen, "stroke-width": 6 })); rechtsZeichen(add, [vorn, boden], [x0, boden], [vorn, oben], "#24221f", 22); add(bunt([215, boden + 34], text.an, FEST.an)); }
    add(linie([x0, boden], [x0 + d * k, boden - d * k * t], { stroke: FEST.winkel, "stroke-width": 4 })); if (trifft) add(el("circle", { cx: E[0], cy: E[1], r: 7, fill: FEST.winkel }));
    bogen(add, [x0, boden], [vorn, boden], [x0 + 10, boden - 10 * t], { r: 48, text: winkelText, hell: true, weit: strahl < 30 ? 118 : 98 });
  }
  if (text.gegen) add(bunt([vorn + breite + 12, boden - 74], text.gegen, FEST.gegen, "start"));
  kasten(add, x0 - 26, boden - 14, 30, 14, "#24221f");
}
const gleiten = (ms, f, alt = () => false) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u * u * (3 - 2 * u)); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
async function szeneHahn() {
  $("szene-ende").innerHTML = '<svg role="img" aria-label="Die Hebebühne ist 14 Meter hoch gefahren, genau neben der Oberkante vom Turm. Der Wetterhahn sitzt auf dem Turm und trägt die Brille vom Professor."></svg>';
  const svg = $("szene-ende").firstChild, spruch = () => { $("blase-ende").textContent = "„Der Hahn sitzt. Wo ist meine Brille?“"; $("blase-ende").hidden = false; };
  $("blase-ende").hidden = true;
  if (!ruhig) { turmSzene(svg, { lift: 0, anzeige: "14 m" }); await warte(600); await gleiten(2200, u => turmSzene(svg, { lift: 14 * u, anzeige: "14 m" })); await warte(500); }
  turmSzene(svg, { lift: 14, anzeige: "14 m", hahn: "turm" }); spruch();
}

/* ---------- Werten: Der gerundete Wert von der Seite und der genaue vom Taschenrechner zählen beide ---------- */
const spanne = (mitWert, genau) => ({ wert: (mitWert + genau) / 2, tol: Math.abs(mitWert - genau) / 2 + .06 });
/* Auswahl, nach der auf derselben Seite noch gerechnet wird (auswahl aus kurs.js gibt sofort den Pfeil) */
function waehle(ziel, { frage, antworten, dann }) {
  ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  antworten.forEach(([t, stimmt, rueck]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t;
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${rueck}</p>`; inSicht(aus);
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; dann(); }
    };
    box.querySelector(".auswahl").append(b);
  });
}

/* ---------- 1 Das Licht, der Turm ---------- */
$("peil").oninput = () => {
  const w = +$("peil").value, t = $("peil-text"), genau = w === 40;
  turmSzene($("t1"), { hoch: 20 * F.tan(40), strahl: w, winkelText: w + "°", prof: false }); t.classList.toggle("gut", genau); $("peil").setAttribute("aria-valuetext", w + " Grad");
  t.textContent = genau ? "Getroffen. Der Winkel ist 40°. Das sagt, wie steil der Strahl ist. Wie viele Meter hoch der Turm ist, sagt es nicht." : w < 40 ? `${w}°: zu flach. Der Strahl trifft die Wand.` : `${w}°: zu steil. Der Strahl geht über den Turm.`;
  if (genau) fertigMit($("turm-1"));
};
$("peil").oninput();
const FILMTEXT = "Abend vor einer kleinen Bühne. Eine Lampe am Boden zeigt mit 35 Grad schräg nach oben. Ein Kind schaltet sie ein. Professor Daumen steht auf der Bühne, 3 Meter weit weg. Das Licht trifft genau sein Gesicht. Zwei Kinder setzen sich als Zuschauer dazwischen. Die Lampe wird zurückgeschoben, bis sie 6 Meter weit weg steht. Der Winkel bleibt 35 Grad. Der Professor denkt: Wieder 35 Grad, also trifft es mich wieder. Er singt mit geschlossenen Augen. Das Licht geht über ihn hinweg und trifft den Hahn auf dem Dach. Der Hahn kräht. Die Kinder werfen Blumen zum Hahn hinauf. Der Professor breitet die Arme aus und verbeugt sich, der Hahn genau gleichzeitig auch. In einer Denkblase wird das Bild vom Professor im Licht rot durchgestrichen. Am Schluss steht neben der Bühne eine Maßlinie vom Boden bis zum Licht am Hahn, daran Fragezeichen Meter. Die Lampe steht 6 Meter weit weg und zeigt 35 Grad nach oben.";
beimZeigen["turm-1"] = einmal(filmBuehne($("turm-1"), szeneFilm("sinus-1", FILMTEXT)));
zweiMessungen($("t2"));
auswahl($("a-t2"), { frage: "Welchen Winkel zeigt das Messgerät beim großen Turm?", antworten: [
  ["Weniger als 40°", false, "Vergleiche die beiden roten Strahlen. Ist der rechte flacher?"],
  ["Auch 40°", true, "Beide Strahlen sind gleich steil. Stellt man beide Türme zusammen auf, liegen ihre oberen Ecken sogar auf einem Strahl. Gleicher Winkel, aber verschiedene Höhen: Der Winkel allein verrät die Höhe also nicht. Du brauchst noch eine Länge, zum Beispiel den Abstand."],
  ["Mehr als 40°", false, "Der große Turm ist dreimal so hoch, aber auch dreimal so weit weg. Vergleiche die beiden roten Strahlen. Ist der rechte steiler?"]], dann: () => bewegung($("t2"), 3000, t => zusammenstellen($("t2"), weich(t, 700, 2000))) });

/* ---------- 2 Entdecken ---------- */
modelle($("d1"));
aufgabe($("a-d1"), { frage: "Wie hoch ist das große Dreieck?", einheit: "cm", wert: 10, dann: () => bewegung($("d1"), 3000, t => abstandHoch($("d1"), t)),
  ok: "Die Höhe ist beide Male doppelt so lang wie der Abstand: 4 : 2 = 2 und 10 : 5 = 2. Bei gleichem Winkel sind die Dreiecke ähnlich, also gleich geformt.",
  fehler: [{ wert: 7, text: "5 cm ist 3 cm mehr als 2 cm. Darum hast du wohl auch bei der Höhe 3 cm dazugezählt. Dann wäre der Winkel aber kleiner. Schau ins kleine Dreieck: Wie viel mal so lang wie der Abstand ist dort die Höhe?" }, { wert: 2.5, text: "Du hast halbiert. Die Höhe ist hier aber länger als der Abstand." }, { wert: 8, text: "Du hast die 4 cm verdoppelt. Der große Abstand ist aber mehr als doppelt so lang: 5 cm statt 2 cm." }, { wert: 20, text: "Du hast 4 · 5 gerechnet. Schau zuerst beim kleinen Dreieck: Wie passen 2 cm und 4 cm zusammen?" }],
  sonst: "Schau zuerst beim kleinen Dreieck: Wie viel mal so lang wie der Abstand ist die Höhe?", hilfen: ["Beim kleinen Dreieck: Der Abstand ist 2 cm, die Höhe 4 cm. Die Höhe ist doppelt so lang.", "Das große Dreieck hat denselben Winkel, ist also gleich geformt. Auch dort ist die Höhe doppelt so lang wie der Abstand.", "5 · 2 = 10."] });
$("groesse").oninput = () => {
  const a = +$("groesse").value; wachsen($("d2"), a); $("groesse").setAttribute("aria-valuetext", `Abstand ${a} Meter`);
  $("d2-rechnung").innerHTML = `<span class="teil t-klein"><b>${zahl(rund(a * .6009, 1))} m</b><small>Höhe</small></span><span>:</span><span class="teil t-z"><b>${a} m</b><small>Abstand</small></span><span>=</span><span class="teil"><b>${(rund(a * .6009, 1) / a).toFixed(2).replace(".", ",")}</b></span>`;
};
$("groesse").oninput();
auswahl($("a-d2"), { frage: "Mach das Dreieck mit dem Regler größer. Was passiert mit dem Ergebnis von Höhe : Abstand?", antworten: [
  ["Es wird größer.", false, "Höhe und Abstand werden größer. Schau aber auf das Ergebnis hinter dem Gleichheitszeichen."],
  ["Es bleibt gleich.", true, "Alle diese Dreiecke haben einen rechten Winkel und 31°. Darum sind sie ähnlich. Wird der Abstand doppelt so lang, dann auch die Höhe. Geteilt kommt immer 0,60 heraus. Das heißt: Zu 1 m Abstand gehören 0,60 m Höhe."],
  ["Es wird kleiner.", false, "Schieb den Regler ganz nach rechts und schau auf das Ergebnis hinter dem Gleichheitszeichen."]] });
$("winkel").oninput = () => {
  const w = +$("winkel").value, h = rund(10 * F.tan(w), 1), ist = w === 45, t = $("winkel-text"), svg = $("d3");
  const m = 21, x0 = 110, b = 400, R = [x0 + 10 * m, b], T = [R[0], b - 10 * m * F.tan(w)]; svg.setAttribute("viewBox", "0 0 720 460"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  kasten(add, 0, 0, 720, 460, "#cdeafc"); kasten(add, 0, b, 720, 62, "#8cc36c"); zinnen(add, R[0], T[1], 76, b - T[1]);
  add(linie([x0, b], R, { stroke: FEST.an, "stroke-width": 6 })); add(linie(R, T, { stroke: FEST.gegen, "stroke-width": 6 })); add(linie([x0, b], T, { stroke: FEST.winkel, "stroke-width": 4 }));
  bogen(add, [x0, b], R, T, { r: 48, text: w + "°", hell: true, weit: w < 30 ? 118 : 98 }); rechtsZeichen(add, R, [x0, b], T, "#24221f", 20); kasten(add, x0 - 26, b - 14, 30, 14, "#24221f");
  add(bunt([x0 + 5 * m, b + 34], "10 m", FEST.an)); add(bunt([R[0] + 92, (b + T[1]) / 2], zahl(h) + " m", FEST.gegen, "start"));
  $("winkel").setAttribute("aria-valuetext", w + " Grad"); t.classList.toggle("gut", ist);
  t.textContent = `tan ${w}° ${ist ? "=" : "≈"} ${zahl(h)} : 10 ${ist ? "= 1. Genau gleich lang, darum kommt 1 heraus. Bei weniger als 45° ist die Zahl kleiner als 1, bei mehr als 45° größer. Vorsicht: Doppelter Winkel heißt nicht doppelte Höhe. Stell 30° und 60° ein: Aus rund 5,8 m werden rund 17,3 m." : `= ${zahl(h / 10)}. Der Turm ist ${w < 45 ? "niedriger, als er weit weg ist." : "höher, als er weit weg ist."}`}`;
  if (ist) fertigMit($("entdecken-3"));
};
$("winkel").oninput();

/* ---------- 3 Tangens ---------- */
const N1 = { w: 36, dreh: 155, winkelText: "", hoehe: 400, rand: 270 };
/* Namen finden: die Texte und Seiten eines Dreiecks in der Reihenfolge gegen, an, hyp */
const textVon = (svg, t) => [...svg.querySelectorAll("text")].filter(e => e.textContent === t), seiteVon = (svg, n) => [...svg.querySelectorAll(`line[stroke="${FARBE[n]}"]`)];
dreieck($("n1"), { ...N1, farbig: false, ecken: ["A", "C", "B"] });
auswahl($("a-n1"), { frage: "Bei A ist der Winkel rot markiert. Welche Seite liegt ihm gegenüber?", antworten: [
  ["AB", false, "AB beginnt bei A. Sie liegt am roten Winkel, nicht gegenüber."], ["AC", false, "AC beginnt bei A. Sie liegt am roten Winkel, nicht gegenüber."],
  ["BC", true, "BC berührt den Winkel bei A nicht. Diese Seite heißt Gegenkathete, weil sie dem Winkel gegenüberliegt. AC liegt zwischen dem roten und dem rechten Winkel. Diese Seite heißt Ankathete."]],
  dann: () => bewegung($("n1"), 3000, t => {
    const s = $("n1"); dreieck(s, { ...N1, ecken: ["A", "C", "B"], text: { gegen: "Gegenkathete", an: "Ankathete" } });
    nameFliegt(textVon(s, "Gegenkathete")[0], t, 300, [360, 210], seiteVon(s, "gegen")); nameFliegt(textVon(s, "Ankathete")[0], t, 1400, [360, 210], seiteVon(s, "an"));
  }) });
function vonBeiden(fertig) {
  const s = $("n2"), o = { hoehe: 780, winkelText: "", farbig: true }, namen = { gegen: "Gegenkathete", an: "Ankathete", hyp: "Hypotenuse" };
  dreieck(s, { ...o, w: 34, kasten: [-85, 35, 720, 335], text: namen, ecken: ["A", "C", "B"] });
  s.append(schrift([30, 28], "Von A aus:", "", "start"), linie([30, 384], [690, 384], { stroke: "var(--linie)", "stroke-width": 3 }), schrift([30, 416], fertig ? "Von B aus:" : "Von B aus: Gegenkathete?", "", "start"));
  dreieck(s, { ...o, w: 56, dreh: -90, spiegel: true, kasten: [-85, 435, 720, 335], dazu: true, farbig: fertig, text: fertig ? namen : {}, rand: 270, ecken: ["B", "C", "A"] });
}
/* Die Namen ziehen vom oberen Dreieck ins untere um. Gegenkathete und Ankathete landen dabei auf der anderen Seite. */
function umziehen(t) {
  const s = $("n2"); vonBeiden(true);
  [["gegen", "Gegenkathete"], ["an", "Ankathete"], ["hyp", "Hypotenuse"]].forEach(([n, name], i) => {
    const [oben, unten] = textVon(s, name), seite = seiteVon(s, n)[1], ab = 400 + i * 1200; if (t < ab + 800) seite.setAttribute("stroke", "var(--text)");
    nameFliegt(unten, t, ab, [+oben.getAttribute("x"), +oben.getAttribute("y")], [seite]);
  });
}
vonBeiden(false);
auswahl($("a-n2"), { frage: "Unten ist der Winkel bei B rot markiert. Welche Seite ist jetzt die Gegenkathete?", antworten: [
  ["BC", false, "BC liegt zwischen dem roten Winkel bei B und dem rechten Winkel. Von B aus ist sie die Ankathete."], ["AC", true, "Von B aus liegt AC gegenüber. Anderer Winkel, also haben die beiden Katheten ihre Namen getauscht. Die Hypotenuse bleibt AB."],
  ["AB", false, "AB liegt gegenüber vom rechten Winkel. Sie ist die Hypotenuse, egal von wo du schaust."]], dann: () => bewegung($("n2"), 4500, umziehen, 92) });
dreieck($("h1"), { w: 50, text: { gegen: "x", an: "20 cm" }, hoehe: 420 });
$("heft-1").innerHTML = heftSchritte([
  ["x liegt gegenüber vom Winkel: Gegenkathete. 20 cm liegt zwischen dem Winkel und dem rechten Winkel: Ankathete. Zu diesen beiden passt der Tangens.", `tan 50° = ${bruch("x", "20")}`],
  ["Setz für tan 50° die Zahl 1,19 ein.", `1,19 ≈ ${bruch("x", "20")}`],
  ["x wird durch 20 geteilt. Nimm darum beide Seiten der Gleichung mal 20.", `1,19 · 20 ≈ ${bruch("x", "20")} · 20`],
  ["Durch 20 und dann mal 20: Das hebt sich auf. Rechts bleibt x.", "1,19 · 20 ≈ x"], ["Rechne aus.", "x ≈ 23,8 cm"]]) + `<p class="neben">Die 1,19 kommt aus dem Taschenrechner. Wie du ihn einstellst, lernst du später in dieser Lektion. Bis dahin steht der Wert immer dabei.</p>`;
const mast = t => gelaende($("m1"), { w: 31, px: 450, ding: "mast", text: { an: "30 m", gegen: t } }); mast("?");
aufgabe($("a-m1"), { frage: "Wie hoch ist der Fahnenmast?", ...spanne(18, 30 * F.tan(31)), dann: () => mast("18 m"),
  ok: "30 · 0,60 = 18. Zu jedem Meter Abstand gehören 0,60 m Höhe, und das 30-mal.",
  fehler: [{ wert: 50, tol: .2, text: "Du hast 30 : 0,60 gerechnet. Zu 1 m Abstand gehören 0,60 m Höhe. Wie viel ist das bei 30 m?" }, { wert: 30.6, text: "Du hast 0,60 dazugezählt. Die 0,60 gehört aber zu jedem einzelnen Meter Abstand." }, { wert: 930, text: "Du hast mit 31 gerechnet. Das ist der Winkel. Rechne mit dem Tangens davon: 0,60." }],
  sonst: "Die Höhe ist die Gegenkathete, die 30 m sind die Ankathete. Setz beide in tan 31° ein.", hilfen: ["Die Höhe liegt gegenüber vom Winkel, die 30 m liegen zwischen dem Winkel und dem rechten Winkel. Also: 0,60 ≈ Höhe : 30.", "Die Höhe wurde durch 30 geteilt. Nimm beide Seiten der Gleichung mal 30.", "0,60 · 30 = 18."] });

/* Das Licht vom Film: 6 m weit weg, 35°. 70 Pixel sind 1 m. Die Höhe geht bis zur Mitte vom Licht, dort steht der Hahn */
function licht(t) {
  const svg = $("l1"), boden = 400, x0 = 90, X = 510, h = 420 * F.tan(35), dach = boden - h + 28; svg.setAttribute("viewBox", "0 0 720 470"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  kasten(add, 0, 0, 720, 470, "#cdeafc"); kasten(add, 0, boden, 720, 70, "#8cc36c");
  kasten(add, 640, 30, 80, 370, "#c9b79a"); kasten(add, X + 6, dach + 12, 134, boden - dach - 12, "#5468a8"); kasten(add, X - 18, boden - 34, 158, 34, "#7a4b2a"); kasten(add, X - 18, dach, 158, 12, "#7a4b2a");
  add(el("path", { d: `M${x0} ${boden}L${X + 24} ${boden - 444 * F.tan(38)}V${boden - 444 * F.tan(32)}Z`, fill: "#ffe27a", "fill-opacity": .75 }));
  if (profAn) { const p = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${X + 78} ${boden - 34}) scale(1.2)` })); p.innerHTML = profBild(["steht", { gesicht: "freundlich" }]); }
  const g = add(el("g", { transform: `translate(${X + 22} ${dach}) scale(1.35)` })); g.innerHTML = '<path d="M-5 0V-14M4 0V-14" stroke="#c4620a" stroke-width="3"/><g transform="translate(0 11)">' + HAHN.replace(/^<path[^>]*>/, "") + "</g>";
  add(linie([x0, boden], [X, boden], { stroke: FEST.an, "stroke-width": 6 })); add(linie([X, boden], [X, boden - h], { stroke: FEST.gegen, "stroke-width": 6 })); add(linie([x0, boden], [X, boden - h], { stroke: FEST.winkel, "stroke-width": 4 })); rechtsZeichen(add, [X, boden], [x0, boden], [X, boden - h], "#24221f", 22);
  bogen(add, [x0, boden], [X, boden], [X, boden - h], { r: 62, text: "35°", hell: true, weit: 112 }); kasten(add, x0 - 26, boden - 14, 30, 14, "#24221f");
  add(bunt([(x0 + X) / 2, boden + 38], "6 m", FEST.an)); add(bunt([X - 14, boden - 120], t, FEST.gegen, "end"));
}
let lichtText = "?"; licht(lichtText); beimZeigen["tangens-5"] = () => licht(lichtText);
aufgabe($("a-l1"), { frage: "Wie hoch trifft das Licht?", ...spanne(4.2, 6 * F.tan(35)), dann: () => licht(lichtText = "4,2 m"),
  ok: "6 · 0,70 = 4,2. So hoch steht der Hahn auf dem Dach. Am Anfang war die Lampe nur 3 m weit weg. Da waren es 3 · 0,70 = 2,1 m, genau in das Gesicht vom Professor.",
  fehler: [{ ...spanne(6 / .7, 6 / F.tan(35)), text: `Du hast 6 : 0,70 gerechnet. Die Höhe steht aber über dem Bruchstrich: 0,70 ≈ ${bruch("Höhe", "6")}.` }, { ...spanne(2.1, 3 * F.tan(35)), text: "Das ist die Höhe bei 3 m, dort ist das Gesicht vom Professor. Jetzt steht die Lampe 6 m weit weg." }, { ...spanne(3.42, 6 * F.sin(35)), tol: .1, text: "Du hast mit dem Sinus gerechnet. Die 6 m liegen aber am Boden, zwischen dem Winkel und dem rechten Winkel. Hier passt der Tangens." }, { wert: 35, text: "35 ist der Winkel in Grad. Gesucht sind Meter." }],
  sonst: "0,70 ≈ Höhe : 6. Wie bekommst du die Höhe allein?", hilfen: ["Zu 1 m Abstand gehören 0,70 m Höhe.", "Es sind 6 m Abstand. Also 6-mal so viel.", "6 · 0,70 = 4,2."] });

/* ---------- 4 Sinus und Kosinus ---------- */
const drachen = (id, w, text, px, ding = "drachen") => gelaende($(id), { w, px, x0: 80, ding, oben: 60, text, hypText: [-10, 0] });
const s1 = t => drachen("s1", 30, { hyp: "40 m", gegen: t }, 460), s2 = t => drachen("s2", 37, { hyp: "50 m", an: t }, 420, "mia"), r1 = t => drachen("r1", 30, { hyp: t, gegen: "15 m" }, 460);
s1("?"); s2("?"); r1("?");
aufgabe($("a-s1"), { frage: "Wie hoch fliegt der Drachen?", wert: 20, dann: () => s1("20 m"),
  ok: "Bei 30° ist die Höhe immer halb so lang wie die Schnur: 40 · 0,5 = 20.",
  fehler: [{ wert: 80, text: "Du hast geteilt. Dann wäre der Drachen höher, als die Schnur lang ist. Das geht nicht." }, { wert: 40.5, text: "Du hast 0,5 dazugezählt. Höhe : Schnur = 0,5 heißt: Die Höhe ist halb so lang wie die Schnur." }, { ...spanne(23.2, 40 * F.tan(30)), text: "Du hast mit dem Tangens gerechnet. Gegeben ist aber die Schnur, also die Hypotenuse. Da passt der Sinus." }, { ...spanne(34.8, 40 * F.cos(30)), text: "Du hast mit dem Kosinus gerechnet. Der gehört zur Ankathete, das wäre der Abstand am Boden." }],
  sonst: "Höhe : Schnur = 0,5. Die Höhe ist also nur ein Teil der Schnurlänge. Welcher?", hilfen: ["Höhe : 40 = 0,5. Die Höhe ist also halb so lang wie die Schnur.", "Nimm beide Seiten der Gleichung mal 40: Höhe = 40 · 0,5.", "40 · 0,5 = 20."] });
aufgabe($("a-s2"), { frage: "Wie weit steht Mia vom Pflock entfernt?", ...spanne(40, 50 * F.cos(37)), dann: () => s2("40 m"),
  ok: "50 · 0,80 = 40. Mit dem Taschenrechner kommt 39,9 heraus. Auch das ist richtig, denn 0,80 ist gerundet.",
  fehler: [{ ...spanne(62.5, 50 / F.cos(37)), text: "Du hast geteilt. Der Weg am Boden kann aber nicht länger sein als die schräge Schnur." }, { ...spanne(30, 50 * F.sin(37)), text: "30 m ist die Höhe vom Drachen. Gefragt ist der Abstand am Boden. Das ist die Ankathete, dazu passt der Kosinus." }, { ...spanne(37.5, 50 * F.tan(37)), text: "Du hast mit dem Tangens gerechnet. Gegeben ist aber die Schnur, also die Hypotenuse. Da passt der Kosinus." }],
  sonst: "Abstand : Schnur ≈ 0,80. Die Schnur ist 50 m lang.", hilfen: ["Abstand : 50 ≈ 0,80.", "Der Abstand wurde durch 50 geteilt. Nimm beide Seiten der Gleichung mal 50.", "50 · 0,80 = 40."] });
dreieck($("u1"), { w: 35, winkelText: "", text: { gegen: "Gegenkathete", an: "Ankathete", hyp: "Hypotenuse" }, kasten: [-85, 0, 720, 370], hoehe: 370 });
/* Kleiner Taschenrechner: erst falsch eingestellt, danach frei zum Nachschlagen */
{
  const MODI = [["RAD", 1], ["GRA", Math.PI / 200], ["DEG", RAD]], box = $("rechner"); let modus = 0, f = "sin", w = 30, frei = false;
  box.innerHTML = `<div class="anzeige" role="status"><small></small><span></span><b></b></div><div class="tasten"></div><button type="button">MODUS</button><label hidden>Winkel in Grad <input type="text" inputmode="decimal" autocomplete="off" value="30"></label>`;
  const zeig = () => {
    const x = w * MODI[modus][1], v = isNaN(w) || (f === "tan" && Math.abs(Math.cos(x)) < 1e-9) ? null : Math[f](x), r = v === null ? 0 : rund(v, 4);
    box.querySelector("small").textContent = MODI[modus][0]; box.querySelector(".anzeige span").textContent = `${f}(${isNaN(w) ? "?" : zahl(w)})`; box.querySelector("b").textContent = v === null ? "Fehler" : zahl(r, 4);
    box.querySelectorAll(".tasten button").forEach(b => b.setAttribute("aria-pressed", b.textContent === f));
  };
  for (const n of ["sin", "cos", "tan"]) { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.disabled = n !== "sin"; b.onclick = () => { f = n; zeig(); }; box.querySelector(".tasten").append(b); }
  box.children[2].onclick = () => {
    if (frei) return; modus++; zeig(); const t = $("rechner-text");
    if (modus < 2) { t.textContent = "Noch nicht 0,5. Tipp noch einmal auf MODUS."; return; }
    frei = true; box.children[2].hidden = true; box.querySelector("label").hidden = false; box.querySelectorAll(".tasten button").forEach(b => { b.disabled = false; });
    t.className = "meldung gut"; t.textContent = "Jetzt stimmt es: Oben steht DEG. Mach die Probe mit sin 30° auch bei deinem Taschenrechner. Rechne mit allen Stellen weiter und runde erst am Schluss. In dieser Lektion zählt beides: der gerundete Wert von der Seite und der genaue."; fertigMit($("sinus-4")); inSicht(t);
  };
  box.querySelector("input").oninput = e => { w = lies(e.target.value); zeig(); };
  zeig();
}
const bahn = t => gelaende($("b1"), { w: 32, px: 420, x0: 90, ding: "berg", oben: 60, text: { hyp: "300 m", gegen: t }, hypText: [-26, -8] }); bahn("?");
waehle($("a-b1"), { frage: "Schritt 1 von 2: Gesucht ist, wie viel höher die Bergstation liegt als die Talstation. Welches Verhältnis passt?", antworten: [
  ["Sinus = Gegenkathete : Hypotenuse", true, "Der Höhenunterschied liegt gegenüber vom Winkel, ist also die Gegenkathete. Das Seil liegt gegenüber vom rechten Winkel, ist also die Hypotenuse. sin 32° ≈ 0,53."],
  ["Kosinus = Ankathete : Hypotenuse", false, "Das Seil ist die Hypotenuse, das stimmt. Der Höhenunterschied ist aber nicht die Ankathete. Er liegt gegenüber vom Winkel."],
  ["Tangens = Gegenkathete : Ankathete", false, "Der Höhenunterschied ist die Gegenkathete, das stimmt. Das Seil ist aber nicht die Ankathete."]],
  dann: () => { aufgabe($("a-b2"), { frage: "Schritt 2 von 2: Wie viele Meter höher liegt die Bergstation?", ...spanne(159, 300 * F.sin(32)), dann: () => bahn("159 m"),
    ok: "300 · 0,53 = 159.",
    fehler: [{ ...spanne(300 / .53, 300 / F.sin(32)), text: "Du hast geteilt. Der Höhenunterschied kann aber nicht größer sein als die Länge vom Seil." }, { ...spanne(255, 300 * F.cos(32)), text: "Du hast mit dem Kosinus gerechnet. Gesucht ist aber die Seite gegenüber vom Winkel." }, { ...spanne(186, 300 * F.tan(32)), tol: 1.6, text: "Du hast mit dem Tangens gerechnet. Das Seil ist aber die Hypotenuse." }],
    sonst: "Setz ein: 0,53 ≈ Höhenunterschied : 300.", hilfen: ["0,53 ≈ Höhenunterschied : 300.", "Nimm beide Seiten der Gleichung mal 300.", "300 · 0,53 = 159."] }); inSicht($("a-b2")); } });

/* ---------- 5 Rückwärts ---------- */
aufgabe($("a-r1"), { frage: "Wie lang ist die Schnur?", wert: 30, dann: () => r1("30 m"),
  ok: "Die Höhe ist halb so lang wie die Schnur. Also ist die Schnur doppelt so lang wie die Höhe: 30 m. Als Rechnung: 15 : 0,5 = 30.",
  fehler: [{ wert: 7.5, text: "Du hast 15 · 0,5 gerechnet. Dann wäre die Schnur kürzer, als der Drachen hoch ist. Das reicht nicht bis nach oben." }, { wert: 15.5, text: "Du hast 0,5 dazugezählt. Höhe : Schnur = 0,5 heißt: Die Höhe ist halb so lang wie die Schnur." }],
  sonst: "Die 15 m sind halb so lang wie die Schnur.", hilfen: ["Höhe : Schnur = 0,5 heißt: Die Höhe ist halb so lang wie die Schnur.", "15 m sind also die Hälfte der Schnur.", "2 · 15 = 30."] });
dreieck($("h2"), { w: 64, text: { gegen: "27 cm", hyp: "x" }, hoehe: 400 });
$("heft-2").innerHTML = heftSchritte([
  ["27 cm liegt gegenüber vom Winkel: Gegenkathete. x liegt gegenüber vom rechten Winkel: Hypotenuse. Zu diesen beiden passt der Sinus.", `sin 64° = ${bruch("27", "x")}`],
  ["Setz für sin 64° die Zahl 0,90 ein.", `0,90 ≈ ${bruch("27", "x")}`],
  ["x steht unter dem Bruchstrich. Nimm beide Seiten der Gleichung mal x.", `0,90 · x ≈ ${bruch("27", "x")} · x`],
  ["Durch x und dann mal x: Das hebt sich auf. Rechts bleibt 27.", "0,90 · x ≈ 27"], ["x wird mal 0,90 genommen. Teile darum beide Seiten der Gleichung durch 0,90.", "x ≈ 27 : 0,90"], ["Rechne aus. Probe: Die Hypotenuse muss die längste Seite sein. 30 cm ist länger als 27 cm, das passt.", "x ≈ 30 cm"]]);

/* ---------- 5b Besondere Winkel: gefaltetes Papier ---------- */
/* Fragen nacheinander im selben Kasten, damit das Bild in Sicht bleibt. Erst die letzte Antwort gibt den Pfeil frei. */
function folge(ziel, fragen, i = 0) {
  const { vor, nach, ...a } = fragen[i], fest = t => t.replace(/ (?=[:=−] ?\d)|(?<=[:=−]) (?=\d)|(?<=sin|cos|tan) (?=\d)|(?<=\d) (?=cm)/g, "\u00a0"); vor && vor(); // Rechnungen bleiben in einer Zeile
  a.ok = fest(a.ok); a.hilfen = a.hilfen.map(fest);
  aufgabe(ziel, { tol: .001, ...a, offen: true, dann: () => { nach && nach(); const aus = ziel.querySelector(".antwort");
    if (i === fragen.length - 1) return geloest(ziel, aus);
    const b = document.createElement("button"); b.type = "button"; b.className = "haupt naechste"; b.dataset.symbol = "arrow-right"; b.textContent = "Nächste Frage"; aus.append(b); symboleSetzen(aus); inSicht(b);
    b.onclick = () => { folge(ziel, fragen, i + 1); ziel.querySelector("input").focus({ preventScroll: true }); inSicht(ziel.closest(".seite").querySelector(".rahmen")); }; } });
}
const blatt = (add, ps, a = .16) => add(el("polygon", { points: punkte(ps), fill: "var(--gross)", "fill-opacity": a, stroke: "var(--text)", "stroke-width": 5, "stroke-linejoin": "round" }));
/* Umklappen um die Linie A–B: grad 0 = liegt noch rechts, 180 = liegt auf der anderen Hälfte. Beim Hochklappen kommt die Ecke etwas näher. */
const klapp = (p, A, B, grad) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], s = (p[0] - A[0]) * u[0] + (p[1] - A[1]) * u[1], f = [A[0] + u[0] * s, A[1] + u[1] * s], c = Math.cos(grad * RAD), h = Math.sin(grad * RAD) * 34; return [f[0] + (p[0] - f[0]) * c, f[1] + (p[1] - f[1]) * c - h]; };
/* Papierdreieck mit drei gleich langen Seiten. t: Beschriftung vom gefalteten Dreieck { unten, oben, links } */
function halb1(grad, t = null) {
  const s = $("hb1"), A = [170, 400], B = [570, 400], C = [370, 400 - 200 * Math.sqrt(3)], M = [370, 400]; s.setAttribute("viewBox", "0 0 720 460"); s.replaceChildren(); const add = e => (s.append(e), e);
  if (grad < 180) {
    blatt(add, [A, M, C]); blatt(add, [M, klapp(B, M, C, grad), C], grad > 90 ? .4 : .16); add(linie(M, C, { stroke: "var(--papier)", "stroke-width": 9 })); add(linie(M, C, { stroke: FARBE.an, "stroke-width": 5, "stroke-dasharray": "14 12" }));
    if (!grad) { bogen(add, A, M, C, { r: 50, text: "60°", weit: 92 }); bogen(add, B, M, C, { r: 50, text: "60°", weit: 92 }); add(schrift([370, 434], "10 cm")); add(schrift([252, 210], "10 cm", "", "end")); add(schrift([488, 210], "10 cm", "", "start")); }
    return;
  }
  const f = !!t.farbig; add(el("polygon", { points: punkte([M, B, C]), fill: "none", stroke: "var(--linie)", "stroke-width": 3, "stroke-dasharray": "10 10" })); blatt(add, [A, M, C], .28);
  if (t.oben) bogen(add, C, A, M, { r: 86, text: t.oben, weit: 140 }); if (t.links) bogen(add, A, M, C, { r: 50, text: t.links, weit: 92 }); rechtsZeichen(add, M, A, C);
  const kurz = f === false ? "var(--text)" : t.links ? FARBE.an : FARBE.gegen; add(linie(A, M, { stroke: kurz, "stroke-width": 7 })); add(linie(A, C, { stroke: f ? FARBE.hyp : "var(--text)", "stroke-width": 7 }));
  add(schrift([270, 434], t.unten, f ? (t.links ? TON.an : TON.gegen) : "")); add(schrift([252, 210], "10 cm", f ? TON.hyp : "", "end"));
}
/* Quadrat, schräg gefaltet: Die Ecke links oben klappt auf die Ecke rechts unten */
function halb2(grad, t = null) {
  const s = $("hb2"), P = [200, 390], R = [520, 390], Q = [520, 70], S = [200, 70]; s.setAttribute("viewBox", "0 0 720 460"); s.replaceChildren(); const add = e => (s.append(e), e);
  if (grad < 180) {
    blatt(add, [P, R, Q]); blatt(add, [P, klapp(S, P, Q, grad), Q], grad > 90 ? .4 : .16); add(linie(P, Q, { stroke: "var(--papier)", "stroke-width": 9 })); add(linie(P, Q, { stroke: FARBE.an, "stroke-width": 5, "stroke-dasharray": "14 12" }));
    if (!grad) { rechtsZeichen(add, P, R, S); rechtsZeichen(add, R, P, Q); rechtsZeichen(add, Q, R, S); rechtsZeichen(add, S, P, Q); add(schrift([360, 426], "8 cm")); add(schrift([540, 230], "8 cm", "", "start")); }
    return;
  }
  add(el("polygon", { points: punkte([P, S, Q]), fill: "none", stroke: "var(--linie)", "stroke-width": 3, "stroke-dasharray": "10 10" })); blatt(add, [P, R, Q], .28); bogen(add, P, R, Q, { r: 62, text: t.winkel, weit: 112 }); rechtsZeichen(add, R, P, Q);
  add(linie(P, R, { stroke: FARBE.an, "stroke-width": 7 })); add(linie(R, Q, { stroke: FARBE.gegen, "stroke-width": 7 })); add(schrift([360, 426], "8 cm", TON.an)); add(schrift([540, 230], "8 cm", TON.gegen, "start"));
}
function falten(nr, zeichne, danach) {
  const r = $("falte-" + nr); zeichne(0);
  r.oninput = () => { const g = +r.value; r.setAttribute("aria-valuetext", g >= 172 ? "ganz umgeklappt" : Math.round(g / 1.8) + " Prozent umgeklappt"); if (g < 172) return zeichne(g); $(`hb${nr}-falten`).hidden = true; danach(); };
}
falten(1, halb1, () => {
  $("hb1-text").textContent = "Die beiden Hälften liegen genau aufeinander. Darum ist an der Faltlinie ein rechter Winkel. Die gestrichelte Hälfte war vorher rechts.";
  const bild = (o, sag) => { halb1(180, o); $("hb1").setAttribute("aria-label", "Das halbe Papierdreieck mit einem rechten Winkel. Die schräge Seite ist 10 Zentimeter lang. " + sag); };
  folge($("a-hb1"), [
    { vor: () => bild({ unten: "?" }, "Die untere Seite ist gesucht."), frage: "Wie lang ist die untere Seite jetzt?", einheit: "cm", wert: 5, nach: () => bild({ unten: "5 cm" }, "Die untere Seite ist 5 Zentimeter lang."), ok: "Vorher waren es 10 cm, die Faltlinie geht durch die Mitte.",
      fehler: [{ wert: 10, text: "10 cm war die Seite vor dem Falten. Jetzt siehst du nur noch einen Teil davon." }], sonst: "Vor dem Falten war die untere Seite 10 cm lang. Welcher Teil davon ist noch übrig?", hilfen: ["Vor dem Falten war die untere Seite 10 cm lang.", "Die Faltlinie teilt sie in zwei gleiche Teile.", "10 : 2 = 5."] },
    { vor: () => bild({ unten: "5 cm", oben: "?" }, "Der Winkel oben ist gesucht."), frage: "Wie groß ist der Winkel oben jetzt?", einheit: "°", wert: 30, nach: () => bild({ unten: "5 cm", oben: "30°", farbig: true }, "Der Winkel oben ist 30 Grad groß, gegenüber liegt die Seite mit 5 Zentimetern."), ok: "Von 60° bleibt die Hälfte. Gegenüber von 30° liegt die Seite mit 5 cm, die Hypotenuse hat 10 cm. Also: sin 30° = 5 : 10 = 0,5.",
      fehler: [{ wert: 60, text: "60° waren es vor dem Falten. Die Faltlinie teilt auch diesen Winkel." }, { wert: 45, text: "45° wäre die Hälfte von 90°. Vor dem Falten waren hier aber 60°." }, { wert: 90, text: "Den rechten Winkel siehst du unten an der Faltlinie. Gesucht ist der Winkel oben." }], sonst: "Vor dem Falten war der Winkel oben 60° groß. Was macht die Faltlinie mit ihm?", hilfen: ["Vor dem Falten war der Winkel oben 60° groß.", "Die Faltlinie teilt ihn in zwei gleiche Teile.", "60° : 2 = 30°."] },
    { vor: () => bild({ unten: "5 cm", links: "60°", farbig: true }, "Der Winkel links unten ist 60 Grad groß, daneben liegt die Seite mit 5 Zentimetern."), frage: "Links unten sind es immer noch 60°. Wie groß ist cos 60°?", einheit: "", wert: .5, ok: "Neben den 60° liegt die Seite mit 5 cm: cos 60° = 5 : 10 = 0,5. Es sind dieselben zwei Seiten wie bei sin 30°, nur von der anderen Ecke aus.",
      fehler: [{ wert: 2, text: "Du hast 10 : 5 gerechnet. Beim Kosinus steht die Hypotenuse unten." }, { wert: 5, text: "5 cm ist die Ankathete. Teile sie noch durch die Hypotenuse." }], sonst: "Kosinus heißt Ankathete : Hypotenuse. Welche Seite liegt neben den 60°?", hilfen: ["cos 60° = Ankathete : Hypotenuse.", "Neben den 60° liegt die Seite mit 5 cm. Die Hypotenuse ist 10 cm lang.", "5 : 10 = 0,5."] }]); });
falten(2, halb2, () => {
  $("hb2-text").textContent = "Vom Quadrat bleibt die Hälfte. Der rechte Winkel rechts unten ist noch ganz.";
  const bild = w => { halb2(180, { winkel: w }); $("hb2").setAttribute("aria-label", `Das halbe Quadrat: ein Dreieck mit einem rechten Winkel. Beide Katheten sind 8 Zentimeter lang. Der Winkel links unten ${w === "?" ? "ist gesucht." : "ist 45 Grad groß."}`); };
  folge($("a-hb2"), [
    { vor: () => bild("?"), frage: "Wie groß ist der Winkel links unten jetzt?", einheit: "°", wert: 45, nach: () => bild("45°"), ok: "Vorher waren es 90°. Die Faltlinie hat den Winkel halbiert.",
      fehler: [{ wert: 90, text: "90° waren es vor dem Falten. Die Faltlinie teilt diesen Winkel." }, { wert: 30, text: "30° war es beim halben Dreieck, dort wurden 60° geteilt. Eine Ecke vom Quadrat hat 90°." }], sonst: "Eine Ecke vom Quadrat hat 90°. Was macht die Faltlinie mit ihr?", hilfen: ["Eine Ecke vom Quadrat hat 90°.", "Die Faltlinie teilt sie in zwei gleiche Teile.", "90° : 2 = 45°."] },
    { frage: "Wie groß ist tan 45°?", einheit: "", wert: 1, ok: "8 : 8 = 1. Bei jedem Quadrat sind beide Seiten gleich lang. Darum ist tan 45° immer genau 1.",
      fehler: [{ wert: 8, text: "8 cm ist die Gegenkathete. Teile sie noch durch die Ankathete." }, { wert: 0, text: "8 − 8 wäre 0. Beim Tangens wird aber geteilt." }], sonst: "Tangens heißt Gegenkathete : Ankathete. Beide stehen im Bild.", hilfen: ["tan 45° = Gegenkathete : Ankathete.", "Beide sind 8 cm lang.", "8 : 8 = 1."] }]); });
{
  const bild = (w, text, wt, sag, mehr = {}) => { dreieck($("hb3"), { w, text, winkelText: wt, hoehe: 400, ...mehr }); $("hb3").setAttribute("aria-label", "Rechtwinkliges Dreieck. " + sag); };
  const d = [[30, { gegen: "4 cm", hyp: "8 cm" }, { spiegel: true }], [45, { gegen: "7 cm", an: "7 cm" }, { dreh: 90 }], [60, { an: "3 cm", hyp: "6 cm" }, {}]];
  const winkel = ([w, text, mehr], sag, rest) => ({ vor: () => bild(w, text, "?", sag + " Der markierte Winkel ist gesucht.", mehr), nach: () => bild(w, text, w + "°", sag + ` Der markierte Winkel ist ${w} Grad groß.`, mehr), frage: "Wie groß ist der markierte Winkel?", einheit: "°", wert: w, ...rest });
  folge($("a-hb3"), [
    winkel(d[0], "Gegenüber vom markierten Winkel liegen 4 Zentimeter, die Hypotenuse ist 8 Zentimeter lang.", { ok: "4 cm ist halb so lang wie die Hypotenuse, und diese Seite liegt gegenüber: sin 30° = 0,5.",
      fehler: [{ wert: 60, text: "Eine Kathete ist halb so lang wie die Hypotenuse, das stimmt. Sie liegt aber gegenüber vom markierten Winkel, nicht daneben." }, { wert: 45, text: "45° gibt es, wenn beide Katheten gleich lang sind. Hier ist eine Kathete halb so lang wie die Hypotenuse." }, { wert: .5, text: "4 : 8 = 0,5 stimmt. Das ist der Sinus. Zu welchem Winkel gehört er?" }],
      sonst: "Vergleiche 4 cm und 8 cm. In welchem gefalteten Papier gab es das auch?", hilfen: ["4 cm ist halb so lang wie 8 cm. Das passt zum halben Dreieck mit den drei gleich langen Seiten.", "Die kurze Seite lag dort gegenüber vom Winkel an der Spitze.", "An der Spitze waren es 60° : 2 = 30°."] }),
    winkel(d[1], "Beide Katheten sind 7 Zentimeter lang.", { ok: "Beide Katheten sind gleich lang. Das ist ein halbes Quadrat: tan 45° = 1.",
      fehler: [{ wert: 1, text: "7 : 7 = 1 stimmt. Das ist der Tangens. Zu welchem Winkel gehört er?" }, { wert: 30, text: "30° gibt es, wenn eine Kathete halb so lang ist wie die Hypotenuse. Hier kennst du beide Katheten." }, { wert: 60, text: "60° gibt es, wenn eine Kathete halb so lang ist wie die Hypotenuse. Hier kennst du beide Katheten." }, { wert: 90, text: "Der rechte Winkel ist der mit dem Punkt. Gesucht ist der rot markierte." }],
      sonst: "Vergleiche die beiden Katheten. In welchem gefalteten Papier gab es das auch?", hilfen: ["Beide Katheten sind 7 cm lang. Das passt zum halben Quadrat.", "Beim Falten wurde die Ecke mit 90° geteilt.", "90° : 2 = 45°."] }),
    winkel(d[2], "Zwischen dem markierten und dem rechten Winkel liegen 3 Zentimeter, die Hypotenuse ist 6 Zentimeter lang.", { ok: "3 cm ist halb so lang wie die Hypotenuse, und diese Seite liegt neben dem Winkel: cos 60° = 0,5.",
      fehler: [{ wert: 30, text: "Eine Kathete ist halb so lang wie die Hypotenuse, das stimmt. Diesmal liegt sie aber neben dem markierten Winkel, nicht gegenüber." }, { wert: 45, text: "45° gibt es, wenn beide Katheten gleich lang sind. Hier ist eine Kathete halb so lang wie die Hypotenuse." }, { wert: .5, text: "3 : 6 = 0,5 stimmt. Das ist der Kosinus. Zu welchem Winkel gehört er?" }],
      sonst: "Vergleiche 3 cm und 6 cm. Liegt die kurze Seite gegenüber vom Winkel oder daneben?", hilfen: ["3 cm ist halb so lang wie 6 cm. Das passt wieder zum halben Dreieck mit den drei gleich langen Seiten.", "Die kurze Seite liegt diesmal neben dem markierten Winkel.", "Diese Ecke blieb beim Falten ganz: 60°."] }),
    { vor: () => bild(30, { gegen: "?", hyp: "14 cm" }, "30°", "Ein Winkel ist 30 Grad groß. Die Hypotenuse ist 14 Zentimeter lang. Die Seite gegenüber vom Winkel ist gesucht.", { dreh: 180 }), nach: () => { $("hb-merke").hidden = $("hb-wurzel").hidden = false; bild(30, { gegen: "7 cm", hyp: "14 cm" }, "30°", "Ein Winkel ist 30 Grad groß. Die Hypotenuse ist 14 Zentimeter lang, die Seite gegenüber 7 Zentimeter.", { dreh: 180 }); },
      frage: "Jetzt andersherum: Wie lang ist die Seite mit dem Fragezeichen?", einheit: "cm", wert: 7, ok: "Gegenüber von 30° liegt die Seite, die halb so lang ist wie die Hypotenuse: 14 : 2 = 7.",
      fehler: [{ wert: 28, text: "Du hast verdoppelt. Die Hypotenuse ist aber schon die längste Seite." }, { wert: 14, text: "So lang ist die Hypotenuse. Die gesuchte Seite ist kürzer." }], sonst: "Die Seite liegt gegenüber von 30°. Wie lang ist sie im Vergleich zur Hypotenuse?", hilfen: ["Die gesuchte Seite liegt gegenüber von 30°, und sin 30° = 0,5.", "Sie ist also halb so lang wie die Hypotenuse.", "14 : 2 = 7."],
    }]);
}

/* ---------- 6 Im Alltag ---------- */
const boot = t => gelaende($("w1"), { w: 33, px: 470, x0: 80, ding: "leuchtturm", boden: "wasser", text: { an: t, gegen: "39 m" } });
DINGE.leuchtturm = (alt => (add, o) => { alt(add, o); add(el("path", { d: `M${o.M[0] - 62} ${o.boden - 14}h70l-14 26h-44z`, fill: "#7a4b2a" })); })(DINGE.leuchtturm);
boot("?");
aufgabe($("a-w1"), { frage: "Wie weit ist das Boot vom Leuchtturm entfernt?", ...spanne(60, 39 / F.tan(33)), dann: () => boot("60 m"),
  ok: `0,65 ≈ ${bruch("39", "Abstand")}. Der gesuchte Abstand steht unter dem Bruchstrich, also teilst du: 39 : 0,65 = 60.`,
  fehler: [{ ...spanne(39 * .65, 39 * F.tan(33)), text: `Du hast 39 · 0,65 gerechnet. Der gesuchte Abstand steht aber unter dem Bruchstrich: 0,65 ≈ ${bruch("39", "Abstand")}.` }, { ...spanne(39 / .54, 39 / F.sin(33)), tol: .8, text: "Du hast mit dem Sinus gerechnet. Das wäre die schräge Strecke zur Turmspitze. Gesucht ist der Abstand auf dem Wasser." }],
  sonst: "Welche Seite ist die Gegenkathete, welche die Ankathete? Setz beide in den Tangens ein.", hilfen: [`39 m liegt gegenüber vom Winkel, der Abstand ist die Ankathete: 0,65 ≈ ${bruch("39", "Abstand")}.`, "Der Abstand steht unter dem Bruchstrich. Nimm beide Seiten der Gleichung mal Abstand: 0,65 · Abstand ≈ 39.", "Teile durch 0,65: 39 : 0,65 = 60."] });
/* Hochhaus mit Augenhöhe: rechts neben dem orangen Stück die ganze Höhe */
function hochhaus(stueck, ganz) {
  const s = $("w2"); gelaende(s, { w: 42, px: 400, x0: 100, ding: "haus", auge: 46, text: { an: "40 m", gegen: stueck }, oben: 30, unten: 40 }); const add = e => (s.append(e), e), boden = 30 + 400 * F.tan(42) + 46;
  mensch(add, 92, boden, 54); add(el("rect", { x: 98, y: boden - 52, width: 16, height: 10, rx: 2, fill: "#24221f" })); add(bunt([8, boden - 86], "1,50 m", "#24221f", "start")); add(linie([66, boden], [66, boden - 46], { stroke: "#24221f", "stroke-width": 3 }));
  if (ganz) { add(linie([690, 30], [690, boden], { stroke: "#24221f", "stroke-width": 3 })); for (const y of [30, boden]) add(linie([680, y], [700, y], { stroke: "#24221f", "stroke-width": 3 })); add(bunt([676, 80], ganz, "#24221f", "end")); }
}
hochhaus("?");
aufgabe($("a-w2"), { frage: "Schritt 1 von 2, nur das orange Stück: Wie viele Meter ragt das Haus über deine Augenhöhe hinaus?", offen: true, auch: 37.5, ...spanne(36, 40 * F.tan(42)),
  ok: "40 · 0,90 = 36. Das ist noch nicht das ganze Haus.",
  fehler: [{ ...spanne(40 / .9, 40 / F.tan(42)), text: `Du hast geteilt. Das orange Stück steht aber über dem Bruchstrich: 0,90 ≈ ${bruch("oranges Stück", "40")}.` }, { ...spanne(37.5, 40 * F.tan(42) + 1.5), text: "Gut gerechnet, das ist schon das ganze Haus. Trag hier nur das orange Stück ein, also ohne die 1,50 m." }],
  sonst: "Das orange Stück ist die Gegenkathete, die 40 m sind die Ankathete.", hilfen: ["0,90 ≈ oranges Stück : 40.", "Nimm beide Seiten der Gleichung mal 40.", "40 · 0,90 = 36."],
  dann: () => { hochhaus("36 m", "?"); aufgabe($("a-w3"), { frage: "Schritt 2 von 2, das ganze Haus: Wie hoch ist es vom Boden bis zum Dach?", ...spanne(37.5, 40 * F.tan(42) + 1.5), dann: () => hochhaus("36 m", "37,5 m"),
    ok: "36 + 1,5 = 37,5. Misst du im Stehen, kommt am Ende immer deine Augenhöhe dazu.",
    fehler: [{ wert: 36, text: "36 m sind es nur ab deiner Augenhöhe. Welches Stück fehlt darunter?" }, { wert: 34.5, text: "Du hast 1,5 abgezogen. Unter deiner Augenhöhe geht das Haus aber noch weiter." }, { wert: 186, text: "1,50 m sind 1,5 und nicht 150. Zähl 1,5 dazu." }], sonst: "Das orange Stück beginnt erst in Augenhöhe. Was fehlt darunter?", hilfen: ["Das orange Stück geht von deiner Augenhöhe bis zum Dach: 36 m.", "Darunter fehlt das Stück vom Boden bis zu deinem Auge: 1,50 m.", "36 + 1,5 = 37,5."] }); inSicht($("a-w3"));
    if (lies($("a-w2").querySelector("input").value) === 37.5) { // schon weitergedacht: zählt für beide Schritte
      $("a-w2").querySelector(".antwort").innerHTML = "<p><strong>Richtig gerechnet.</strong> 37,5 m ist schon das ganze Haus. Das orange Stück allein ist 40 · 0,90 = 36 m lang.</p>";
      $("a-w3").querySelector("input").value = "37,5"; $("a-w3").querySelector("form").requestSubmit();
    } } });

/* ---------- 7 Üben ---------- */
const NAME = { sin: "Sinus", cos: "Kosinus", tan: "Tangens" }, SEITE = { gegen: "Gegenkathete", an: "Ankathete", hyp: "Hypotenuse" }, OBEN = { sin: "gegen", cos: "an", tan: "gegen" }, UNTEN = { sin: "hyp", cos: "hyp", tan: "an" };
const LAGE = { gegen: "gegenüber vom markierten Winkel", an: "zwischen dem markierten und dem rechten Winkel", hyp: "gegenüber vom rechten Winkel" };
const PLAN = [["tan", true], ["sin", true], ["sin", false], ["cos", true]]; // [Verhältnis, x steht oben]; die ersten zwei geführt, die dritte rückwärts
let richtig = 0, nr = 0, fig = null;
/* Käme bei diesen Zahlen ein Denkfehler der Lösung so nah, dass er als richtig gilt oder sein Hinweis fehlt? Dann wird neu ausgelost. */
const verwechselbar = (f, oben, w, k) => {
  const mal = n => spanne(k * rund(F[n](w)), k * F[n](w)), durch = n => spanne(k / rund(F[n](w)), k / F[n](w)), l = (oben ? mal : durch)(f);
  return [(oben ? durch : mal)(f), ...["sin", "cos", "tan"].filter(n => n !== f).flatMap(n => [mal(n), durch(n)]), spanne(k + rund(F[f](w)), k + rund(F[f](w))), spanne(k * w, k * w)].some(i => Math.abs(i.wert - l.wert) <= i.tol + l.tol + .02);
};
function ueben() {
  const [f, oben] = PLAN[nr] || [wuerfel(["sin", "cos", "tan"]), Math.random() < .5], gefuehrt = nr < 2; nr++; let w, k; const alt = fig?.w;
  do { w = 25 + Math.floor(Math.random() * 41); k = wuerfel([5, 6, 8, 10, 12, 15, 20, 25, 30, 40]); } while (w === alt || w === 45 || Math.abs(rund(F[f](w)) / F[f](w) - 1) > .004 || verwechselbar(f, oben, w, k));
  const v = { sin: rund(F.sin(w)), cos: rund(F.cos(w)), tan: rund(F.tan(w)) }, x = oben ? k * v[f] : k / v[f], genau = oben ? k * F[f](w) : k / F[f](w), l = spanne(x, genau), sx = oben ? OBEN[f] : UNTEN[f], sk = oben ? UNTEN[f] : OBEN[f], z2 = n => n.toFixed(2).replace(".", ",");
  fig = { f, w, k, x, sx, sk };
  dreieck($("s7"), { w, dreh: gefuehrt ? 0 : wuerfel([0, 25, 90, 140, 180, 205, 270, 320]), spiegel: Math.random() < .5, farbig: gefuehrt, text: { [sx]: "x", [sk]: k + " cm" }, hoehe: 430 });
  $("s7").setAttribute("aria-label", `Rechtwinkliges Dreieck mit einem Winkel von ${w} Grad. Die Seite ${LAGE[sk]} ist ${k} Zentimeter lang. Die Seite ${LAGE[sx]} heißt x.`); $("ueb-neu").classList.remove("haupt");
  $("ueb-gegeben").innerHTML = `<span class="werte3">${["sin", "cos", "tan"].map(n => `<span>${n} ${w}° ≈ ${z2(v[n])}</span>`).join("")}</span>`;
  const xz = zahl(rund(x, 1)), satz = `x liegt ${LAGE[sx]}: ${SEITE[sx]}. ${k} cm liegt ${LAGE[sk]}: ${SEITE[sk]}. Dazu passt der ${NAME[f]}`, gl = `${z2(v[f])} ≈ ${oben ? bruch("x", k) : bruch(k, "x")}`, re = oben ? `${k} · ${z2(v[f])}` : `${k} : ${z2(v[f])}`, zeichen = Math.abs(rund(x, 1) - x) < 1e-9 ? "=" : "≈";
  const hilfen = [satz + ".", gl + ".", oben ? `x steht über dem Bruchstrich und wird durch ${k} geteilt. Nimm beide Seiten der Gleichung mal ${k}.` : `x steht unter dem Bruchstrich. Nimm beide Seiten der Gleichung mal x, dann teile beide durch ${z2(v[f])}.`, `${re} ${zeichen} ${xz}.`];
  const irr = [{ e: oben ? k / F[f](w) : k * F[f](w), m: oben ? k / v[f] : k * v[f], text: oben ? `Du hast geteilt. x steht hier aber über dem Bruchstrich: ${gl}.` : `Du hast malgenommen. x steht hier aber unter dem Bruchstrich: ${gl}.` },
    ...["sin", "cos", "tan"].filter(n => n !== f).flatMap(n => { const t = `Du hast mit dem ${NAME[n]} gerechnet. x ist die ${SEITE[sx]}, ${k} cm ist die ${SEITE[sk]}. Welches Verhältnis passt zu diesen beiden?`; return [{ e: k * F[n](w), m: k * v[n], text: t }, { e: k / F[n](w), m: k / v[n], text: t }]; }),
    { e: k + v[f], m: k + v[f], text: "Du hast zusammengezählt. Das Verhältnis entsteht aber durch Teilen, also rechnest du mit mal oder geteilt." }, { e: k * w, m: k * w, text: `Du hast mit ${w} gerechnet. Das ist der Winkel. Rechne mit dem Wert vom ${NAME[f]}.` }]
    .map(i => ({ ...spanne(i.m, i.e), text: i.text })).filter(i => Math.abs(i.wert - l.wert) > i.tol + l.tol);
  const rechnen = () => aufgabe($("a-ueben"), { frage: "Wie lang ist x? Runde auf eine Stelle nach dem Komma.", einheit: "cm", offen: true, ...l, ok: `${gl}, also x ≈ ${re} ${zeichen} ${xz}.`, hilfen, fehler: irr,
    sonst: n => sx === "hyp" && n <= k ? "x ist die Hypotenuse. Sie muss länger sein als die andere Seite." : sk === "hyp" && n >= k ? `${k} cm ist die Hypotenuse, also die längste Seite. x muss kürzer sein.` : Math.abs(n - l.wert) < .6 ? "Fast. Schau noch einmal auf das Runden." : "Wo liegt x vom Winkel aus gesehen? Und wo liegt die andere Seite?",
    dann: (versuche, stufe) => {
      if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
    } });
  if (!gefuehrt) return rechnen();
  waehle($("a-ueben"), { frage: "Zuerst: Welches Verhältnis passt zu x und zur anderen Länge?", antworten: ["sin", "cos", "tan"].map(n => [`${NAME[n]} = ${SEITE[OBEN[n]]} : ${SEITE[UNTEN[n]]}`, n === f, n === f ? "" : `Du brauchst ein Verhältnis mit x und ${k} cm. x liegt ${LAGE[sx]}, ${k} cm liegt ${LAGE[sk]}. Wie heißen diese Seiten?`]),
    dann: () => { $("ueb-gegeben").innerHTML = `<strong>Richtig.</strong> ${satz}: ${f}\u00a0${w}° ≈ ${z2(v[f])}.`; rechnen(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => rund(fig.x, 1); // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn ---------- */
const hoehe = { e1: "?", e2: "?" }, turm = (id, t = hoehe[id]) => { hoehe[id] = t; turmSzene($(id), { lift: 0, lx: 560, strahl: 35, winkelText: "35°", prof: profAn, text: { an: "20 m", gegen: t } }); };
beimZeigen["erwisch-1"] = () => turm("e1"); beimZeigen["erwisch-2"] = () => turm("e2");
erwisch([["Die Höhe liegt gegenüber vom Winkel. Die 20\u00a0m liegen zwischen dem Winkel und dem rechten Winkel.", "Diese Zeile stimmt. Die Höhe ist die Gegenkathete, die 20 m sind die Ankathete."], ["Also passt der Tangens: 0,70 ≈ Höhe\u00a0:\u00a020.", "Diese Zeile stimmt. Tangens ist Gegenkathete geteilt durch Ankathete."], ["Dann ist die Höhe ≈ 20 : 0,70.", null], ["Der Turm ist rund 28,6 m hoch.", "Falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Dann ist die Höhe ≈ 20 · 0,70.", 4: "" }, tipp: "In Zeile 2 wird die Höhe durch 20 geteilt. Wie macht man das rückgängig?", ok: "In Zeile 2 wird die Höhe durch 20 geteilt. Zurück geht es darum mit mal, nicht mit geteilt. Man sieht es auch am Ergebnis: 35° ist weniger als 45°. Dann ist der Turm niedriger, als er weit weg ist, also unter 20 m." });
aufgabe($("a-erwisch"), { frage: "Wie hoch ist der Turm?", ...spanne(14, 20 * F.tan(35)), dann: () => turm("e2", "14 m"),
  ok: "20 · 0,70 = 14. Der Professor muss die Hebebühne 14 m hoch fahren.",
  fehler: [{ wert: 28.6, tol: .1, text: `Das ist sein Ergebnis. Er hat 20 : 0,70 gerechnet. Die Höhe steht aber über dem Bruchstrich: 0,70 ≈ ${bruch("Höhe", "20")}.` }, { wert: 35, text: "35 ist der Winkel in Grad. Grad sind keine Meter: Der Winkel sagt nur, wie steil der Strahl ist." }, { ...spanne(11.4, 20 * F.sin(35)), text: "Du hast mit dem Sinus gerechnet. Die 20 m sind aber nicht die Hypotenuse, sondern die Ankathete." }],
  sonst: "0,70 ≈ Höhe : 20. Wie bekommst du die Höhe allein?", hilfen: ["Zu 1 m Abstand gehören 0,70 m Höhe.", "Es sind 20 m Abstand. Also 20-mal so viel.", "20 · 0,70 = 14."] });
beimZeigen.ende = szeneHahn;
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-m1", { seite: "links" });
nachAntwort("a-w3", { satz: "„Ohne die 1,5 m hätte ich im Liegen gemessen.“" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„Mit 28,6 m wäre ich viel zu hoch gefahren.“" });
starten();

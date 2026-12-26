/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const FARBE = { gegen: "var(--klein)", an: "var(--z)", hyp: "var(--gross)" }, TON = { gegen: "t-klein", an: "t-z", hyp: "t-gross" };
const FEST = { gegen: "#b84a00", an: "#8a1660", hyp: "#1259a8", winkel: "#c2261a" };
const RAD = Math.PI / 180, F = { sin: w => Math.sin(w * RAD), cos: w => Math.cos(w * RAD), tan: w => Math.tan(w * RAD) };
const bunt = (p, t, f, anker) => { const e = schrift(p, t, "", anker); e.style.fill = f; e.style.stroke = "#fff"; return e; };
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
function modelle(svg, antwort, versatz = 16) {
  svg.setAttribute("viewBox", "0 0 720 430"); svg.replaceChildren(); const add = e => svg.append(e), m = 33, b = 365;
  for (const [x, a, h, t] of [[70, 2, 4, "4 cm"], [370, 5, 10, antwort || "?"]]) {
    const P = [x, b], R = [x + a * m, b], Q = [x + a * m, b - h * m];
    add(el("polygon", { points: punkte([P, R, Q]), fill: "var(--gross)", opacity: .07 })); bogen(add, P, R, Q, { r: 34 }); rechtsZeichen(add, R, P, Q, "var(--text)", 20);
    add(linie(P, Q, { stroke: "var(--gross)", "stroke-width": 5 })); add(linie(P, R, { stroke: FARBE.an, "stroke-width": 6 })); add(linie(R, Q, { stroke: FARBE.gegen, "stroke-width": 6 }));
    add(schrift([x + a * m / 2, b + 36], a + " cm", TON.an)); add(schrift([R[0] + versatz, b - h * m / 2], t, TON.gegen, "start"));
  }
}
function abstandHoch(svg, t) {
  modelle(svg, "10 cm", 30); const u = weich(t, 400, 1300), v = weich(t, 1900, 900), neben = 13;
  for (const [x, a] of [[70, 2], [370, 5]]) {
    const R = [x + a * 33, 365], l = a * 33, s = { stroke: FARBE.an, "stroke-width": 9, "stroke-linecap": "butt" };
    if (u) svg.append(el("g", { transform: `translate(${neben * u} 0) rotate(${90 * u} ${R[0]} ${R[1]})` })), svg.lastChild.append(linie(R, [R[0] - l, R[1]], s));
    if (v) svg.append(linie([R[0] + neben, R[1] - l * v], [R[0] + neben, R[1] - l * v - l], s)); if (v === 1) svg.append(linie([R[0] + neben - 6, R[1] - l], [R[0] + neben + 6, R[1] - l], { stroke: "var(--papier)", "stroke-width": 3 }));
  }
}
function wachsen(svg, a) {
  const m = 34, P = [75, 340], R = [75 + a * m, 340], Q = [R[0], 340 - a * .6009 * m]; svg.setAttribute("viewBox", "0 0 720 400"); svg.replaceChildren(); const add = e => svg.append(e);
  add(el("polygon", { points: punkte([P, R, Q]), fill: "var(--gross)", opacity: .07 })); bogen(add, P, R, Q, { r: 52, text: a > 6 ? "31°" : "", weit: 112 }); if (a <= 6) add(schrift([38, 318], "31°"));
  rechtsZeichen(add, R, P, Q, "var(--text)", 22);
  add(linie(P, Q, { stroke: "var(--gross)", "stroke-width": 5 })); add(linie(P, R, { stroke: FARBE.an, "stroke-width": 6 })); add(linie(R, Q, { stroke: FARBE.gegen, "stroke-width": 6 }));
  add(schrift([(P[0] + R[0]) / 2, 374], a + " m", TON.an)); add(schrift([R[0] + 12, (R[1] + Q[1]) / 2], zahl(rund(a * .6009, 1)) + " m", TON.gegen, "start"));
}
function gelaende(svg, { w, px = 420, x0 = 90, ding, text = {}, auge = 0, oben = 40, unten = 72, boden: wo = "gras", hypText = [0, 0], voll = false }) {
  const g = px * F.tan(w), boden = oben + g + auge, M = [x0, boden - auge], R = [x0 + px, boden - auge], T = [x0 + px, oben], H = Math.round(boden + unten);
  svg.setAttribute("viewBox", `0 0 720 ${H}`); svg.replaceChildren(); const add = e => (svg.append(e), e);
  add(el("rect", { width: 720, height: H, fill: "#cdeafc" })); if (ding !== "berg") add(el("rect", { y: boden, width: 720, height: unten + 2, fill: wo === "wasser" ? "#5aa5d6" : "#8cc36c" }));
  DINGE[ding](add, { M, R, T, boden, auge, H });
  if (auge) add(linie(M, R, { stroke: FEST.an, "stroke-width": 5 })); else add(linie(M, R, { stroke: FEST.an, "stroke-width": 6 }));
  add(linie(R, T, { stroke: FEST.gegen, "stroke-width": 6, ...(/drachen|mia/.test(ding) ? { "stroke-dasharray": "14 12" } : {}) })); add(linie(M, T, { stroke: text.hyp ? FEST.hyp : FEST.winkel, "stroke-width": text.hyp ? 5 : 4, ...(text.hyp ? {} : { "stroke-dasharray": "12 8" }) }));
  bogen(add, M, R, T, { r: 66, text: w + "°", hell: true, weit: w < 36 ? 124 : 104 }); rechtsZeichen(add, R, M, T, "#24221f", 24);
  if (ding === "mia") { add(bunt([M[0] - 26, boden + 36], "stake", "#24221f", "start")); mensch(add, R[0] + 30, boden + 4, 76); add(bunt([R[0] + 54, boden - 32], "Mia", "#24221f", "start")); }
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
function zweiTuerme(svg) {
  const boden = 400, x0 = 60, t = F.tan(40); svg.setAttribute("viewBox", "0 0 720 460"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  kasten(add, 0, 0, 720, 460, "#cdeafc"); kasten(add, 0, boden, 720, 62, "#8cc36c");
  for (const [d, b, n] of [[140, 44, "small"], [420, 96, "big"]]) { zinnen(add, x0 + d, boden - d * t, b, d * t, n === "big" ? "#c9b79a" : "#dcb59a"); add(bunt([x0 + d + b / 2, boden + 34], n, "#24221f")); }
  add(linie([x0, boden], [x0 + 440, boden - 440 * t], { stroke: FEST.winkel, "stroke-width": 5 })); for (const d of [140, 420]) add(el("circle", { cx: x0 + d, cy: boden - d * t, r: 8, fill: FEST.winkel }));
  bogen(add, [x0, boden], [x0 + 9, boden], [x0 + 10, boden - 10 * t], { r: 66, text: "40°", hell: true, weit: 98 }); kasten(add, x0 - 26, boden - 14, 30, 14, "#24221f");
}
function zusammenstellen(svg, u) {
  if (u === 1) return zweiTuerme(svg);
  const boden = 400, t = F.tan(40), k = .6 + .4 * u; svg.setAttribute("viewBox", "0 0 720 460"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  kasten(add, 0, 0, 720, 460, "#cdeafc"); kasten(add, 0, boden, 720, 62, "#8cc36c"); add(linie([352, 0], [352, 460], { stroke: "#fff", "stroke-width": 8, opacity: Math.max(0, 1 - 3 * u) }));
  for (const [x, d, b, n, f, wx, wy] of [[46, 140, 44, "klein", "#dcb59a", 6, -62], [398, 420, 96, "big", "#c9b79a", 72, -20]]) {
    const x0 = x + (60 - x) * u, g = add(el("g", { transform: `translate(${x0} ${boden}) scale(${k})` })), E = [x0 + d * k, boden - d * k * t]; zinnen(e => g.append(e), d, -d * t, b, d * t, f);
    add(bunt([x0 + (d + b / 2) * k, boden + 34], n, "#24221f")); add(linie([x0, boden], E, { stroke: FEST.winkel, "stroke-width": 5 })); add(el("circle", { cx: E[0], cy: E[1], r: 8, fill: FEST.winkel }));
    bogen(add, [x0, boden], [x0 + 9, boden], [x0 + 10, boden - 10 * t], { r: 42 + 24 * u }); add(bunt([x0 + wx + (92 - wx) * u, boden + wy + (-34 - wy) * u], "40°", FEST.winkel, u < .5 ? "start" : "middle")); kasten(add, x0 - 26, boden - 14, 30, 14, "#24221f");
  }
}
function zweiMessungen(svg) {
  const boden = 260, t = F.tan(40), k = .6; svg.setAttribute("viewBox", "0 0 720 330"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  kasten(add, 0, 0, 720, 330, "#cdeafc"); kasten(add, 0, boden, 720, 72, "#8cc36c");
  for (const [x0, d, b, f, w, n] of [[46, 140 * k, 26, "#dcb59a", "40°", "1st reading"], [398, 420 * k, 58, "#c9b79a", "?", "2nd reading"]]) {
    zinnen(add, x0 + d, boden - d * t, b, d * t, f); add(linie([x0, boden], [x0 + d, boden - d * t], { stroke: FEST.winkel, "stroke-width": 5 })); add(el("circle", { cx: x0 + d, cy: boden - d * t, r: 7, fill: FEST.winkel }));
    bogen(add, [x0, boden], [x0 + 9, boden], [x0 + 10, boden - 10 * t], { r: 42 }); add(bunt([x0 + (w === "?" ? 72 : 6), boden - (w === "?" ? 20 : 62)], w, FEST.winkel)); kasten(add, x0 - 26, boden - 14, 30, 14, "#24221f"); add(bunt([x0 + 130, boden + 38], n, "#24221f"));
  }
  add(linie([352, 0], [352, 330], { stroke: "#fff", "stroke-width": 8 }));
}
const TURM = { m: 10.5, boden: 440, x0: 110, vorn: 320, breite: 72, lift: 505 };
const HAHN = `<path d="M0 0V-20" stroke="#24221f" stroke-width="4"/><path d="M-15-24q-3-14 5-18q-2-8 5-8q6 1 5 9q8 6 13-2q3-13 13-10q-4 5-1 10q-1 17-17 20q-14 5-23-1z" fill="#d99a00" stroke="#7a5200" stroke-width="2"/><path d="M-11-45l-8 3l8 3z" fill="#e8730c"/><path d="M-9-49q1-7 4-3q3-5 5 1" fill="#d6402b"/><circle cx="-6" cy="-44" r="1.8"/>`;
function turmSzene(svg, { hoch = 14, lift = 0, strahl = null, winkelText = "", anzeige = null, hahn = "hand", prof = true, kippel = 0, text = {}, lx = TURM.lift, gesicht = hahn === "turm" ? "verlegen" : "freundlich" }) {
  const { m, boden, x0, vorn, breite } = TURM, oben = boden - hoch * m, py = boden - Math.max(30, lift * m);
  svg.setAttribute("viewBox", "0 150 720 352"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  kasten(add, 0, 150, 720, 352, "#cdeafc"); for (const [x, y] of [[190, 215], [610, 235]]) add(el("path", { d: `M${x} ${y}q4-24 28-20q12-20 36-8q24-4 24 28z`, fill: "#fff" })); kasten(add, 0, boden, 720, 62, "#8cc36c");
  zinnen(add, vorn, oben, breite, hoch * m); kasten(add, vorn + breite / 2 - 11, boden - 40, 22, 40, "#7a4b2a");
  if (prof) {
    const h = boden - 26 - py, n = 7, s = h / n;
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
  $("szene-ende").innerHTML = '<svg role="img" aria-label="The lift has gone up 14 meters, right next to the top of the tower. The rooster weathervane sits on the tower, wearing the professor’s glasses."></svg>';
  const svg = $("szene-ende").firstChild, spruch = () => { $("blase-ende").textContent = "“The rooster is in place. Where are my glasses?”"; $("blase-ende").hidden = false; };
  $("blase-ende").hidden = true;
  if (!ruhig) { turmSzene(svg, { lift: 0, anzeige: "14 m" }); await warte(600); await gleiten(2200, u => turmSzene(svg, { lift: 14 * u, anzeige: "14 m" })); await warte(500); }
  turmSzene(svg, { lift: 14, anzeige: "14 m", hahn: "turm" }); spruch();
}
const spanne = (mitWert, genau) => ({ wert: (mitWert + genau) / 2, tol: Math.abs(mitWert - genau) / 2 + .06 });
function waehle(ziel, { frage, antworten, dann }) {
  ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  antworten.forEach(([t, stimmt, rueck]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t;
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Correct.</strong> " : ""}${rueck}</p>`; inSicht(aus);
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; dann(); }
    };
    box.querySelector(".auswahl").append(b);
  });
}
$("peil").oninput = () => {
  const w = +$("peil").value, t = $("peil-text"), genau = w === 40;
  turmSzene($("t1"), { hoch: 20 * F.tan(40), strahl: w, winkelText: w + "°", prof: false }); t.classList.toggle("gut", genau); $("peil").setAttribute("aria-valuetext", w + " degrees");
  t.textContent = genau ? "You hit it. The angle is 40°. That tells you how steep the ray is. It does not tell you how many meters tall the tower is." : w < 40 ? `${w}°: too flat. The ray hits the wall.` : `${w}°: too steep. The ray goes over the tower.`;
  if (genau) fertigMit($("turm-1"));
};
$("peil").oninput();
const FILMTEXT = "Evening in front of a small stage. A lamp on the ground points up at 35 degrees. A child switches it on. Professor Thumb stands on the stage, 3 meters away. The light hits him right in the face. Two children sit down in between to watch. The lamp is pushed back until it is 6 meters away. The angle stays 35 degrees. The professor thinks: 35 degrees again, so it will hit me again. He sings with his eyes closed. The light goes over him and hits the rooster on the roof. The rooster crows. The children throw flowers up to the rooster. The professor spreads his arms and bows, and the rooster does it at exactly the same time. In a thought bubble the picture of the professor in the light is crossed out in red. At the end, a measuring line next to the stage goes from the ground to the light on the rooster, labeled with a question mark and meters. The lamp is 6 meters away and points up at 35 degrees.";
beimZeigen["turm-1"] = einmal(filmBuehne($("turm-1"), szeneFilm("sinus-1", FILMTEXT)));
zweiMessungen($("t2"));
auswahl($("a-t2"), { frage: "What angle does the angle finder show at the big tower?", antworten: [
  ["Less than 40°", false, "Compare the two red rays. Is the right one flatter?"],
  ["40° too", true, "Both rays are equally steep. If you put the two towers together, their top corners even lie on the same ray. Same angle, but different heights: so the angle alone does not tell you the height. You also need a length, for example the distance."],
  ["More than 40°", false, "The big tower is three times as tall, but also three times as far away. Compare the two red rays. Is the right one steeper?"]], dann: () => bewegung($("t2"), 3000, t => zusammenstellen($("t2"), weich(t, 700, 2000))) });
modelle($("d1"));
aufgabe($("a-d1"), { frage: "How tall is the big triangle?", einheit: "cm", wert: 10, dann: () => bewegung($("d1"), 3000, t => abstandHoch($("d1"), t)),
  ok: "Both times the height is twice the distance: 4 ÷ 2 = 2 and 10 ÷ 5 = 2. With the same angle, the triangles are similar, so they have the same shape.",
  fehler: [{ wert: 7, text: "5 cm is 3 cm more than 2 cm. So you probably added 3 cm to the height too. But then the angle would be smaller. Look at the small triangle: how many times as long as the distance is the height there?" }, { wert: 2.5, text: "You cut it in half. But here the height is longer than the distance." }, { wert: 8, text: "You doubled the 4 cm. But the big distance is more than twice as long: 5 cm instead of 2 cm." }, { wert: 20, text: "You multiplied 4 · 5. Look at the small triangle first: how are 2 cm and 4 cm related?" }],
  sonst: "Look at the small triangle first: how many times as long as the distance is the height?", hilfen: ["In the small triangle the distance is 2 cm and the height is 4 cm. The height is twice as long.", "The big triangle has the same angle, so it has the same shape. There too, the height is twice the distance.", "5 · 2 = 10."] });
$("groesse").oninput = () => {
  const a = +$("groesse").value; wachsen($("d2"), a); $("groesse").setAttribute("aria-valuetext", `Distance ${a} meters`);
  $("d2-rechnung").innerHTML = `<span class="teil t-klein"><b>${zahl(rund(a * .6009, 1))} m</b><small>height</small></span><span>÷</span><span class="teil t-z"><b>${a} m</b><small>distance</small></span><span>=</span><span class="teil"><b>${(rund(a * .6009, 1) / a).toFixed(2)}</b></span>`;
};
$("groesse").oninput();
auswahl($("a-d2"), { frage: "Make the triangle bigger with the slider. What happens to the result of height ÷ distance?", antworten: [
  ["It gets bigger.", false, "The height and the distance get bigger. But look at the result after the equals sign."],
  ["It stays the same.", true, "All of these triangles have a right angle and 31°. So they are similar. If the distance doubles, the height doubles too. Dividing always gives 0.60. That means: for every 1 m of distance there is 0.60 m of height."],
  ["It gets smaller.", false, "Push the slider all the way to the right and look at the result after the equals sign."]] });
$("winkel").oninput = () => {
  const w = +$("winkel").value, h = rund(10 * F.tan(w), 1), ist = w === 45, t = $("winkel-text"), svg = $("d3");
  const m = 21, x0 = 110, b = 400, R = [x0 + 10 * m, b], T = [R[0], b - 10 * m * F.tan(w)]; svg.setAttribute("viewBox", "0 0 720 460"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  kasten(add, 0, 0, 720, 460, "#cdeafc"); kasten(add, 0, b, 720, 62, "#8cc36c"); zinnen(add, R[0], T[1], 76, b - T[1]);
  add(linie([x0, b], R, { stroke: FEST.an, "stroke-width": 6 })); add(linie(R, T, { stroke: FEST.gegen, "stroke-width": 6 })); add(linie([x0, b], T, { stroke: FEST.winkel, "stroke-width": 4 }));
  bogen(add, [x0, b], R, T, { r: 48, text: w + "°", hell: true, weit: w < 30 ? 118 : 98 }); rechtsZeichen(add, R, [x0, b], T, "#24221f", 20); kasten(add, x0 - 26, b - 14, 30, 14, "#24221f");
  add(bunt([x0 + 5 * m, b + 34], "10 m", FEST.an)); add(bunt([R[0] + 92, (b + T[1]) / 2], zahl(h) + " m", FEST.gegen, "start"));
  $("winkel").setAttribute("aria-valuetext", w + " degrees"); t.classList.toggle("gut", ist);
  t.textContent = `tan ${w}° ${ist ? "=" : "≈"} ${zahl(h)} ÷ 10 ${ist ? "= 1. They are exactly the same length, so you get 1. Below 45° the number is less than 1, above 45° it is greater. Careful: twice the angle does not mean twice the height. Try 30° and 60°: about 5.8 m becomes about 17.3 m." : `= ${zahl(h / 10)}. The tower is ${w < 45 ? "not as tall as it is far away." : "taller than it is far away."}`}`;
  if (ist) fertigMit($("entdecken-3"));
};
$("winkel").oninput();
const N1 = { w: 36, dreh: 155, winkelText: "", hoehe: 400, rand: 270 };
const textVon = (svg, t) => [...svg.querySelectorAll("text")].filter(e => e.textContent === t), seiteVon = (svg, n) => [...svg.querySelectorAll(`line[stroke="${FARBE[n]}"]`)];
dreieck($("n1"), { ...N1, farbig: false, ecken: ["A", "C", "B"] });
auswahl($("a-n1"), { frage: "The angle at A is marked in red. Which side is opposite it?", antworten: [
  ["AB", false, "AB starts at A. It is next to the red angle, not across from it."], ["AC", false, "AC starts at A. It is next to the red angle, not across from it."],
  ["BC", true, "BC does not touch the angle at A. This side is called the opposite side, because it is across from the angle. AC is between the red angle and the right angle. This side is called the adjacent side."]],
  dann: () => bewegung($("n1"), 3000, t => {
    const s = $("n1"); dreieck(s, { ...N1, ecken: ["A", "C", "B"], text: { gegen: "opposite", an: "adjacent" } });
    nameFliegt(textVon(s, "opposite")[0], t, 300, [360, 210], seiteVon(s, "gegen")); nameFliegt(textVon(s, "adjacent")[0], t, 1400, [360, 210], seiteVon(s, "an"));
  }) });
function vonBeiden(fertig) {
  const s = $("n2"), o = { hoehe: 780, winkelText: "", farbig: true }, namen = { gegen: "opposite", an: "adjacent", hyp: "hypotenuse" };
  dreieck(s, { ...o, w: 34, kasten: [-85, 35, 720, 335], text: namen, ecken: ["A", "C", "B"] });
  s.append(schrift([30, 28], "From A:", "", "start"), linie([30, 384], [690, 384], { stroke: "var(--linie)", "stroke-width": 3 }), schrift([30, 416], fertig ? "From B:" : "From B: which is opposite?", "", "start"));
  dreieck(s, { ...o, w: 56, dreh: -90, spiegel: true, kasten: [-85, 435, 720, 335], dazu: true, farbig: fertig, text: fertig ? namen : {}, rand: 270, ecken: ["B", "C", "A"] });
}
function umziehen(t) {
  const s = $("n2"); vonBeiden(true);
  [["gegen", "opposite"], ["an", "adjacent"], ["hyp", "hypotenuse"]].forEach(([n, name], i) => {
    const [oben, unten] = textVon(s, name), seite = seiteVon(s, n)[1], ab = 400 + i * 1200; if (t < ab + 800) seite.setAttribute("stroke", "var(--text)");
    nameFliegt(unten, t, ab, [+oben.getAttribute("x"), +oben.getAttribute("y")], [seite]);
  });
}
vonBeiden(false);
auswahl($("a-n2"), { frage: "At the bottom the angle at B is marked in red. Which side is the opposite side now?", antworten: [
  ["BC", false, "BC is between the red angle at B and the right angle. From B it is the adjacent side."], ["AC", true, "From B, AC is across. A different angle, so the two legs swapped their names. The hypotenuse is still AB."],
  ["AB", false, "AB is across from the right angle. It is the hypotenuse, no matter where you look from."]], dann: () => bewegung($("n2"), 4500, umziehen, 92) });
dreieck($("h1"), { w: 50, text: { gegen: "x", an: "20 cm" }, hoehe: 420 });
$("heft-1").innerHTML = heftSchritte([
  ["x is across from the angle: opposite. The 20 cm side is between the angle and the right angle: adjacent. Tangent goes with these two.", `tan 50° = ${bruch("x", "20")}`],
  ["Put in 1.19 for tan 50°.", `1.19 ≈ ${bruch("x", "20")}`],
  ["x is divided by 20. So multiply both sides of the equation by 20.", `1.19 · 20 ≈ ${bruch("x", "20")} · 20`],
  ["Dividing by 20 and then multiplying by 20 cancels out. Only x is left on the right.", "1.19 · 20 ≈ x"], ["Work it out.", "x ≈ 23.8 cm"]]) + `<p class="neben">The 1.19 comes from a calculator. You will learn how to set it later in this lesson. Until then the value is always given.</p>`;
const mast = t => gelaende($("m1"), { w: 31, px: 450, ding: "mast", text: { an: "30 m", gegen: t } }); mast("?");
aufgabe($("a-m1"), { frage: "How tall is the flagpole?", ...spanne(18, 30 * F.tan(31)), dann: () => mast("18 m"),
  ok: "30 · 0.60 = 18. For every meter of distance there is 0.60 m of height, so you take that 30 times.",
  fehler: [{ wert: 50, tol: .2, text: "You divided 30 by 0.60. For 1 m of distance there is 0.60 m of height. How much is that for 30 m?" }, { wert: 30.6, text: "You added 0.60. But the 0.60 belongs to every single meter of distance." }, { wert: 930, text: "You used 31. That is the angle. Use its tangent: 0.60." }],
  sonst: "The height is the opposite side, the 30 m is the adjacent side. Put both into tan 31°.", hilfen: ["The height is across from the angle, and the 30 m is between the angle and the right angle. So: 0.60 ≈ height ÷ 30.", "The height was divided by 30. Multiply both sides of the equation by 30.", "0.60 · 30 = 18."] });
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
aufgabe($("a-l1"), { frage: "How high does the light hit?", ...spanne(4.2, 6 * F.tan(35)), dann: () => licht(lichtText = "4.2 m"),
  ok: "6 · 0.70 = 4.2. That is how high the rooster sits on the roof. At the start the lamp was only 3 m away. Then it was 3 · 0.70 = 2.1 m, right at the professor’s face.",
  fehler: [{ ...spanne(6 / .7, 6 / F.tan(35)), text: `You divided 6 by 0.70. But the height is above the fraction bar: 0.70 ≈ ${bruch("height", "6")}.` }, { ...spanne(2.1, 3 * F.tan(35)), text: "That is the height at 3 m, where the professor’s face is. Now the lamp is 6 m away." }, { ...spanne(3.42, 6 * F.sin(35)), tol: .1, text: "You used sine. But the 6 m is on the ground, between the angle and the right angle. Tangent is the one that fits." }, { wert: 35, text: "35 is the angle in degrees. We want meters." }],
  sonst: "0.70 ≈ height ÷ 6. How do you get the height by itself?", hilfen: ["For 1 m of distance there is 0.70 m of height.", "The distance is 6 m. So it is 6 times as much.", "6 · 0.70 = 4.2."] });
const drachen = (id, w, text, px, ding = "drachen") => gelaende($(id), { w, px, x0: 80, ding, oben: 60, text, hypText: [-10, 0] });
const s1 = t => drachen("s1", 30, { hyp: "40 m", gegen: t }, 460), s2 = t => drachen("s2", 37, { hyp: "50 m", an: t }, 420, "mia"), r1 = t => drachen("r1", 30, { hyp: t, gegen: "15 m" }, 460);
s1("?"); s2("?"); r1("?");
aufgabe($("a-s1"), { frage: "How high is the kite flying?", wert: 20, dann: () => s1("20 m"),
  ok: "At 30° the height is always half as long as the string: 40 · 0.5 = 20.",
  fehler: [{ wert: 80, text: "You divided. Then the kite would be higher than the string is long. That is not possible." }, { wert: 40.5, text: "You added 0.5. Height ÷ string = 0.5 means: the height is half as long as the string." }, { ...spanne(23.2, 40 * F.tan(30)), text: "You used tangent. But you are given the string, which is the hypotenuse. That calls for sine." }, { ...spanne(34.8, 40 * F.cos(30)), text: "You used cosine. That goes with the adjacent side, which would be the distance along the ground." }],
  sonst: "Height ÷ string = 0.5. So the height is only a part of the string’s length. Which part?", hilfen: ["Height ÷ 40 = 0.5. So the height is half as long as the string.", "Multiply both sides of the equation by 40: height = 40 · 0.5.", "40 · 0.5 = 20."] });
aufgabe($("a-s2"), { frage: "How far is Mia from the stake?", ...spanne(40, 50 * F.cos(37)), dann: () => s2("40 m"),
  ok: "50 · 0.80 = 40. A calculator gives 39.9. That is right too, because 0.80 is rounded.",
  fehler: [{ ...spanne(62.5, 50 / F.cos(37)), text: "You divided. But the distance on the ground can’t be longer than the slanted string." }, { ...spanne(30, 50 * F.sin(37)), text: "30 m is how high the kite is. The question asks for the distance on the ground. That is the adjacent side, and it goes with cosine." }, { ...spanne(37.5, 50 * F.tan(37)), text: "You used tangent. But you are given the string, which is the hypotenuse. That calls for cosine." }],
  sonst: "Distance ÷ string ≈ 0.80. The string is 50 m long.", hilfen: ["Distance ÷ 50 ≈ 0.80.", "The distance was divided by 50. Multiply both sides of the equation by 50.", "50 · 0.80 = 40."] });
dreieck($("u1"), { w: 35, winkelText: "", text: { gegen: "opposite", an: "adjacent", hyp: "hypotenuse" }, kasten: [-85, 0, 720, 370], hoehe: 370 });
{
  const MODI = [["RAD", 1], ["GRA", Math.PI / 200], ["DEG", RAD]], box = $("rechner"); let modus = 0, f = "sin", w = 30, frei = false;
  box.innerHTML = `<div class="anzeige" role="status"><small></small><span></span><b></b></div><div class="tasten"></div><button type="button">MODE</button><label hidden>Angle in degrees <input type="text" inputmode="decimal" autocomplete="off" value="30"></label>`;
  const zeig = () => {
    const x = w * MODI[modus][1], v = isNaN(w) || (f === "tan" && Math.abs(Math.cos(x)) < 1e-9) ? null : Math[f](x), r = v === null ? 0 : rund(v, 4);
    box.querySelector("small").textContent = MODI[modus][0]; box.querySelector(".anzeige span").textContent = `${f}(${isNaN(w) ? "?" : zahl(w)})`; box.querySelector("b").textContent = v === null ? "Error" : zahl(r, 4);
    box.querySelectorAll(".tasten button").forEach(b => b.setAttribute("aria-pressed", b.textContent === f));
  };
  for (const n of ["sin", "cos", "tan"]) { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.disabled = n !== "sin"; b.onclick = () => { f = n; zeig(); }; box.querySelector(".tasten").append(b); }
  box.children[2].onclick = () => {
    if (frei) return; modus++; zeig(); const t = $("rechner-text");
    if (modus < 2) { t.textContent = "Still not 0.5. Tap MODE one more time."; return; }
    frei = true; box.children[2].hidden = true; box.querySelector("label").hidden = false; box.querySelectorAll(".tasten button").forEach(b => { b.disabled = false; });
    t.className = "meldung gut"; t.textContent = "Now it is right: it says DEG at the top. Try sin 30° on your own calculator too. Keep all the decimals and only round at the end. In this lesson both count: the rounded value on the page and the exact one."; fertigMit($("sinus-4")); inSicht(t);
  };
  box.querySelector("input").oninput = e => { w = liesEn(e.target.value); zeig(); };
  zeig();
}
const bahn = t => gelaende($("b1"), { w: 32, px: 420, x0: 90, ding: "berg", oben: 60, text: { hyp: "300 m", gegen: t }, hypText: [-26, -8] }); bahn("?");
waehle($("a-b1"), { frage: "Step 1 of 2: We want how much higher the top station is than the bottom station. Which ratio fits?", antworten: [
  ["sine = opposite ÷ hypotenuse", true, "The height difference is across from the angle, so it is the opposite side. The cable is across from the right angle, so it is the hypotenuse. sin 32° ≈ 0.53."],
  ["cosine = adjacent ÷ hypotenuse", false, "Yes, the cable is the hypotenuse. But the height difference is not the adjacent side. It is across from the angle."],
  ["tangent = opposite ÷ adjacent", false, "Yes, the height difference is the opposite side. But the cable is not the adjacent side."]],
  dann: () => { aufgabe($("a-b2"), { frage: "Step 2 of 2: How many meters higher is the top station?", ...spanne(159, 300 * F.sin(32)), dann: () => bahn("159 m"),
    ok: "300 · 0.53 = 159.",
    fehler: [{ ...spanne(300 / .53, 300 / F.sin(32)), text: "You divided. But the height difference can’t be bigger than the length of the cable." }, { ...spanne(255, 300 * F.cos(32)), text: "You used cosine. But we want the side across from the angle." }, { ...spanne(186, 300 * F.tan(32)), tol: 1.6, text: "You used tangent. But the cable is the hypotenuse." }],
    sonst: "Put in the numbers: 0.53 ≈ height difference ÷ 300.", hilfen: ["0.53 ≈ height difference ÷ 300.", "Multiply both sides of the equation by 300.", "300 · 0.53 = 159."] }); inSicht($("a-b2")); } });
aufgabe($("a-r1"), { frage: "How long is the string?", wert: 30, dann: () => r1("30 m"),
  ok: "The height is half as long as the string. So the string is twice as long as the height: 30 m. As a calculation: 15 ÷ 0.5 = 30.",
  fehler: [{ wert: 7.5, text: "You multiplied 15 · 0.5. Then the string would be shorter than the kite is high. It would not reach the top." }, { wert: 15.5, text: "You added 0.5. Height ÷ string = 0.5 means: the height is half as long as the string." }],
  sonst: "The 15 m is half as long as the string.", hilfen: ["Height ÷ string = 0.5 means: the height is half as long as the string.", "So 15 m is half of the string.", "2 · 15 = 30."] });
dreieck($("h2"), { w: 64, text: { gegen: "27 cm", hyp: "x" }, hoehe: 400 });
$("heft-2").innerHTML = heftSchritte([
  ["The 27 cm side is across from the angle: opposite. x is across from the right angle: hypotenuse. Sine goes with these two.", `sin 64° = ${bruch("27", "x")}`],
  ["Put in 0.90 for sin 64°.", `0.90 ≈ ${bruch("27", "x")}`],
  ["x is below the fraction bar. Multiply both sides of the equation by x.", `0.90 · x ≈ ${bruch("27", "x")} · x`],
  ["Dividing by x and then multiplying by x cancels out. Only 27 is left on the right.", "0.90 · x ≈ 27"], ["x is multiplied by 0.90. So divide both sides of the equation by 0.90.", "x ≈ 27 ÷ 0.90"], ["Work it out. Check: the hypotenuse has to be the longest side. 30 cm is longer than 27 cm, so it fits.", "x ≈ 30 cm"]]);
function folge(ziel, fragen, i = 0) {
  const { vor, nach, ...a } = fragen[i], fest = t => t.replace(/ (?=[÷×=−] ?\d)|(?<=[÷×=−]) (?=\d)|(?<=sin|cos|tan) (?=\d)|(?<=\d) (?=cm)/g, "\u00a0"); vor && vor();
  a.ok = fest(a.ok); a.hilfen = a.hilfen.map(fest);
  aufgabe(ziel, { tol: .001, ...a, offen: true, dann: () => { nach && nach(); const aus = ziel.querySelector(".antwort");
    if (i === fragen.length - 1) return geloest(ziel, aus);
    const b = document.createElement("button"); b.type = "button"; b.className = "haupt naechste"; b.dataset.symbol = "arrow-right"; b.textContent = "Next question"; aus.append(b); symboleSetzen(aus); inSicht(b);
    b.onclick = () => { folge(ziel, fragen, i + 1); ziel.querySelector("input").focus({ preventScroll: true }); inSicht(ziel.closest(".seite").querySelector(".rahmen")); }; } });
}
const blatt = (add, ps, a = .16) => add(el("polygon", { points: punkte(ps), fill: "var(--gross)", "fill-opacity": a, stroke: "var(--text)", "stroke-width": 5, "stroke-linejoin": "round" }));
const klapp = (p, A, B, grad) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], s = (p[0] - A[0]) * u[0] + (p[1] - A[1]) * u[1], f = [A[0] + u[0] * s, A[1] + u[1] * s], c = Math.cos(grad * RAD), h = Math.sin(grad * RAD) * 34; return [f[0] + (p[0] - f[0]) * c, f[1] + (p[1] - f[1]) * c - h]; };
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
  r.oninput = () => { const g = +r.value; r.setAttribute("aria-valuetext", g >= 172 ? "folded all the way" : Math.round(g / 1.8) + " percent folded"); if (g < 172) return zeichne(g); $(`hb${nr}-falten`).hidden = true; danach(); };
}
falten(1, halb1, () => {
  $("hb1-text").textContent = "The two halves lie exactly on top of each other. So there is a right angle at the fold line. The dashed half was on the right before.";
  const bild = (o, sag) => { halb1(180, o); $("hb1").setAttribute("aria-label", "The half paper triangle with a right angle. The slanted side is 10 centimeters long. " + sag); };
  folge($("a-hb1"), [
    { vor: () => bild({ unten: "?" }, "We want the bottom side."), frage: "How long is the bottom side now?", einheit: "cm", wert: 5, nach: () => bild({ unten: "5 cm" }, "The bottom side is 5 centimeters long."), ok: "Before it was 10 cm, and the fold line goes through the middle.",
      fehler: [{ wert: 10, text: "10 cm was the side before folding. Now you only see part of it." }], sonst: "Before folding, the bottom side was 10 cm long. How much of it is left?", hilfen: ["Before folding, the bottom side was 10 cm long.", "The fold line splits it into two equal parts.", "10 ÷ 2 = 5."] },
    { vor: () => bild({ unten: "5 cm", oben: "?" }, "We want the angle at the top."), frage: "How big is the angle at the top now?", einheit: "°", wert: 30, nach: () => bild({ unten: "5 cm", oben: "30°", farbig: true }, "The angle at the top is 30 degrees, and the 5 centimeter side is across from it."), ok: "Half of 60° is left. Across from 30° is the 5 cm side, and the hypotenuse is 10 cm. So: sin 30° = 5 ÷ 10 = 0.5.",
      fehler: [{ wert: 60, text: "It was 60° before folding. The fold line splits this angle too." }, { wert: 45, text: "45° would be half of 90°. But before folding, this angle was 60°." }, { wert: 90, text: "You see the right angle at the bottom by the fold line. We want the angle at the top." }], sonst: "Before folding, the angle at the top was 60°. What does the fold line do to it?", hilfen: ["Before folding, the angle at the top was 60°.", "The fold line splits it into two equal parts.", "60° : 2 = 30°."] },
    { vor: () => bild({ unten: "5 cm", links: "60°", farbig: true }, "The angle at the bottom left is 60 degrees, and the 5 centimeter side is next to it."), frage: "At the bottom left it is still 60°. What is cos 60°?", einheit: "", wert: .5, ok: "The 5 cm side is next to the 60° angle: cos 60° = 5 ÷ 10 = 0.5. These are the same two sides as for sin 30°, just seen from the other corner.",
      fehler: [{ wert: 2, text: "You divided 10 by 5. For cosine, the hypotenuse goes on the bottom." }, { wert: 5, text: "5 cm is the adjacent side. You still have to divide it by the hypotenuse." }], sonst: "Cosine means adjacent ÷ hypotenuse. Which side is next to the 60° angle?", hilfen: ["cos 60° = adjacent ÷ hypotenuse.", "The 5 cm side is next to the 60° angle. The hypotenuse is 10 cm long.", "5 ÷ 10 = 0.5."] }]); });
falten(2, halb2, () => {
  $("hb2-text").textContent = "Half of the square is left. The right angle at the bottom right is still whole.";
  const bild = w => { halb2(180, { winkel: w }); $("hb2").setAttribute("aria-label", `The half square: a triangle with a right angle. Both legs are 8 centimeters long. The angle at the bottom left ${w === "?" ? "is unknown." : "is 45 degrees."}`); };
  folge($("a-hb2"), [
    { vor: () => bild("?"), frage: "How big is the angle at the bottom left now?", einheit: "°", wert: 45, nach: () => bild("45°"), ok: "Before it was 90°. The fold line cut the angle in half.",
      fehler: [{ wert: 90, text: "It was 90° before folding. The fold line splits this angle." }, { wert: 30, text: "30° was in the half triangle, where 60° was split. A corner of a square has 90°." }], sonst: "A corner of a square has 90°. What does the fold line do to it?", hilfen: ["A corner of a square has 90°.", "The fold line splits it into two equal parts.", "90° : 2 = 45°."] },
    { frage: "What is tan 45°?", einheit: "", wert: 1, ok: "8 ÷ 8 = 1. In every square both sides are the same length. So tan 45° is always exactly 1.",
      fehler: [{ wert: 8, text: "8 cm is the opposite side. You still have to divide it by the adjacent side." }, { wert: 0, text: "8 − 8 would be 0. But for tangent you divide." }], sonst: "Tangent means opposite ÷ adjacent. Both are in the picture.", hilfen: ["tan 45° = opposite ÷ adjacent.", "Both are 8 cm long.", "8 ÷ 8 = 1."] }]); });
{
  const bild = (w, text, wt, sag, mehr = {}) => { dreieck($("hb3"), { w, text, winkelText: wt, hoehe: 400, ...mehr }); $("hb3").setAttribute("aria-label", "Right triangle. " + sag); };
  const d = [[30, { gegen: "4 cm", hyp: "8 cm" }, { spiegel: true }], [45, { gegen: "7 cm", an: "7 cm" }, { dreh: 90 }], [60, { an: "3 cm", hyp: "6 cm" }, {}]];
  const winkel = ([w, text, mehr], sag, rest) => ({ vor: () => bild(w, text, "?", sag + " We want the marked angle.", mehr), nach: () => bild(w, text, w + "°", sag + ` The marked angle is ${w} degrees.`, mehr), frage: "How big is the marked angle?", einheit: "°", wert: w, ...rest });
  folge($("a-hb3"), [
    winkel(d[0], "The side across from the marked angle is 4 centimeters and the hypotenuse is 8 centimeters long.", { ok: "4 cm is half as long as the hypotenuse, and this side is opposite: sin 30° = 0.5.",
      fehler: [{ wert: 60, text: "Yes, one leg is half as long as the hypotenuse. But it is across from the marked angle, not next to it." }, { wert: 45, text: "You get 45° when both legs are the same length. Here one leg is half as long as the hypotenuse." }, { wert: .5, text: "4 ÷ 8 = 0.5 is right. That is the sine. Which angle does it belong to?" }],
      sonst: "Compare 4 cm and 8 cm. Which folded paper had that too?", hilfen: ["4 cm is half as long as 8 cm. That fits the half triangle with three equal sides.", "There, the short side was across from the angle at the top.", "At the top it was 60° ÷ 2 = 30°."] }),
    winkel(d[1], "Both legs are 7 centimeters long.", { ok: "Both legs are the same length. This is half a square: tan 45° = 1.",
      fehler: [{ wert: 1, text: "7 ÷ 7 = 1 is right. That is the tangent. Which angle does it belong to?" }, { wert: 30, text: "You get 30° when one leg is half as long as the hypotenuse. Here you know both legs." }, { wert: 60, text: "You get 60° when one leg is half as long as the hypotenuse. Here you know both legs." }, { wert: 90, text: "The right angle is the one with the dot. We want the one marked in red." }],
      sonst: "Compare the two legs. Which folded paper had that too?", hilfen: ["Both legs are 7 cm long. That fits half a square.", "Folding split the 90° corner.", "90° : 2 = 45°."] }),
    winkel(d[2], "The side between the marked angle and the right angle is 3 centimeters and the hypotenuse is 6 centimeters long.", { ok: "3 cm is half as long as the hypotenuse, and this side is next to the angle: cos 60° = 0.5.",
      fehler: [{ wert: 30, text: "Yes, one leg is half as long as the hypotenuse. But this time it is next to the marked angle, not across from it." }, { wert: 45, text: "You get 45° when both legs are the same length. Here one leg is half as long as the hypotenuse." }, { wert: .5, text: "3 ÷ 6 = 0.5 is right. That is the cosine. Which angle does it belong to?" }],
      sonst: "Compare 3 cm and 6 cm. Is the short side across from the angle or next to it?", hilfen: ["3 cm is half as long as 6 cm. That fits the half triangle with three equal sides again.", "This time the short side is next to the marked angle.", "This corner stayed whole when folding: 60°."] }),
    { vor: () => bild(30, { gegen: "?", hyp: "14 cm" }, "30°", "One angle is 30 degrees. The hypotenuse is 14 centimeters long. We want the side across from the angle.", { dreh: 180 }), nach: () => { $("hb-merke").hidden = $("hb-wurzel").hidden = false; bild(30, { gegen: "7 cm", hyp: "14 cm" }, "30°", "One angle is 30 degrees. The hypotenuse is 14 centimeters long and the side across from it is 7 centimeters.", { dreh: 180 }); },
      frage: "Now the other way around: how long is the side with the question mark?", einheit: "cm", wert: 7, ok: "Across from 30° is the side that is half as long as the hypotenuse: 14 ÷ 2 = 7.",
      fehler: [{ wert: 28, text: "You doubled it. But the hypotenuse is already the longest side." }, { wert: 14, text: "That is the length of the hypotenuse. The side you want is shorter." }], sonst: "The side is across from 30°. How long is it compared with the hypotenuse?", hilfen: ["The side you want is across from 30°, and sin 30° = 0.5.", "So it is half as long as the hypotenuse.", "14 ÷ 2 = 7."],
    }]);
}
const boot = t => gelaende($("w1"), { w: 33, px: 470, x0: 80, ding: "leuchtturm", boden: "wasser", text: { an: t, gegen: "39 m" } });
DINGE.leuchtturm = (alt => (add, o) => { alt(add, o); add(el("path", { d: `M${o.M[0] - 62} ${o.boden - 14}h70l-14 26h-44z`, fill: "#7a4b2a" })); })(DINGE.leuchtturm);
boot("?");
aufgabe($("a-w1"), { frage: "How far is the boat from the lighthouse?", ...spanne(60, 39 / F.tan(33)), dann: () => boot("60 m"),
  ok: `0.65 ≈ ${bruch("39", "distance")}. The distance you want is below the fraction bar, so you divide: 39 ÷ 0.65 = 60.`,
  fehler: [{ ...spanne(39 * .65, 39 * F.tan(33)), text: `You multiplied 39 · 0.65. But the distance you want is below the fraction bar: 0.65 ≈ ${bruch("39", "distance")}.` }, { ...spanne(39 / .54, 39 / F.sin(33)), tol: .8, text: "You used sine. That would give the slanted line to the top of the lighthouse. We want the distance on the water." }],
  sonst: "Which side is opposite and which is adjacent? Put both into tangent.", hilfen: [`39 m is across from the angle, and the distance is the adjacent side: 0.65 ≈ ${bruch("39", "distance")}.`, "The distance is below the fraction bar. Multiply both sides of the equation by the distance: 0.65 · distance ≈ 39.", "Divide by 0.65: 39 ÷ 0.65 = 60."] });
function hochhaus(stueck, ganz) {
  const s = $("w2"); gelaende(s, { w: 42, px: 400, x0: 100, ding: "haus", auge: 46, text: { an: "40 m", gegen: stueck }, oben: 30, unten: 40 }); const add = e => (s.append(e), e), boden = 30 + 400 * F.tan(42) + 46;
  mensch(add, 92, boden, 54); add(el("rect", { x: 98, y: boden - 52, width: 16, height: 10, rx: 2, fill: "#24221f" })); add(bunt([8, boden - 86], "1.50 m", "#24221f", "start")); add(linie([66, boden], [66, boden - 46], { stroke: "#24221f", "stroke-width": 3 }));
  if (ganz) { add(linie([690, 30], [690, boden], { stroke: "#24221f", "stroke-width": 3 })); for (const y of [30, boden]) add(linie([680, y], [700, y], { stroke: "#24221f", "stroke-width": 3 })); add(bunt([676, 80], ganz, "#24221f", "end")); }
}
hochhaus("?");
aufgabe($("a-w2"), { frage: "Step 1 of 2, only the orange part: how many meters does the building rise above your eye level?", offen: true, auch: 37.5, ...spanne(36, 40 * F.tan(42)),
  ok: "40 · 0.90 = 36. That is not the whole building yet.",
  fehler: [{ ...spanne(40 / .9, 40 / F.tan(42)), text: `You divided. But the orange part is above the fraction bar: 0.90 ≈ ${bruch("orange part", "40")}.` }, { ...spanne(37.5, 40 * F.tan(42) + 1.5), text: "Nice work, that is already the whole building. Here, type only the orange part, without the 1.50 m." }],
  sonst: "The orange part is the opposite side, the 40 m is the adjacent side.", hilfen: ["0.90 ≈ orange part ÷ 40.", "Multiply both sides of the equation by 40.", "40 · 0.90 = 36."],
  dann: () => { hochhaus("36 m", "?"); aufgabe($("a-w3"), { frage: "Step 2 of 2, the whole building: how tall is it from the ground to the roof?", ...spanne(37.5, 40 * F.tan(42) + 1.5), dann: () => hochhaus("36 m", "37.5 m"),
    ok: "36 + 1.5 = 37.5. If you measure standing up, you always add your eye height at the end.",
    fehler: [{ wert: 36, text: "36 m is only from your eye level up. Which part is missing below that?" }, { wert: 34.5, text: "You subtracted 1.5. But the building goes on below your eye level." }, { wert: 186, text: "1.50 m is 1.5, not 150. Add 1.5." }], sonst: "The orange part only starts at eye level. What is missing below it?", hilfen: ["The orange part goes from your eye level to the roof: 36 m.", "Below it, the part from the ground to your eye is missing: 1.50 m.", "36 + 1.5 = 37.5."] }); inSicht($("a-w3"));
    if (liesEn($("a-w2").querySelector("input").value) === 37.5) {
      $("a-w2").querySelector(".antwort").innerHTML = "<p><strong>Your calculation is right.</strong> 37.5 m is already the whole building. The orange part alone is 40 · 0.90 = 36 m.</p>";
      $("a-w3").querySelector("input").value = "37.5"; $("a-w3").querySelector("form").requestSubmit();
    } } });
const NAME = { sin: "sine", cos: "cosine", tan: "tangent" }, SEITE = { gegen: "opposite", an: "adjacent", hyp: "hypotenuse" }, OBEN = { sin: "gegen", cos: "an", tan: "gegen" }, UNTEN = { sin: "hyp", cos: "hyp", tan: "an" };
const LAGE = { gegen: "across from the marked angle", an: "between the marked angle and the right angle", hyp: "across from the right angle" };
const PLAN = [["tan", true], ["sin", true], ["sin", false], ["cos", true]];
let richtig = 0, nr = 0, fig = null;
const verwechselbar = (f, oben, w, k) => {
  const mal = n => spanne(k * rund(F[n](w)), k * F[n](w)), durch = n => spanne(k / rund(F[n](w)), k / F[n](w)), l = (oben ? mal : durch)(f);
  return [(oben ? durch : mal)(f), ...["sin", "cos", "tan"].filter(n => n !== f).flatMap(n => [mal(n), durch(n)]), spanne(k + rund(F[f](w)), k + rund(F[f](w))), spanne(k * w, k * w)].some(i => Math.abs(i.wert - l.wert) <= i.tol + l.tol + .02);
};
function ueben() {
  const [f, oben] = PLAN[nr] || [wuerfel(["sin", "cos", "tan"]), Math.random() < .5], gefuehrt = nr < 2; nr++; let w, k; const alt = fig?.w;
  do { w = 25 + Math.floor(Math.random() * 41); k = wuerfel([5, 6, 8, 10, 12, 15, 20, 25, 30, 40]); } while (w === alt || w === 45 || Math.abs(rund(F[f](w)) / F[f](w) - 1) > .004 || verwechselbar(f, oben, w, k));
  const v = { sin: rund(F.sin(w)), cos: rund(F.cos(w)), tan: rund(F.tan(w)) }, x = oben ? k * v[f] : k / v[f], genau = oben ? k * F[f](w) : k / F[f](w), l = spanne(x, genau), sx = oben ? OBEN[f] : UNTEN[f], sk = oben ? UNTEN[f] : OBEN[f], z2 = n => n.toFixed(2);
  fig = { f, w, k, x, sx, sk };
  dreieck($("s7"), { w, dreh: gefuehrt ? 0 : wuerfel([0, 25, 90, 140, 180, 205, 270, 320]), spiegel: Math.random() < .5, farbig: gefuehrt, text: { [sx]: "x", [sk]: k + " cm" }, hoehe: 430 });
  $("s7").setAttribute("aria-label", `Right triangle with a ${w} degree angle. The side ${LAGE[sk]} is ${k} centimeters long. The side ${LAGE[sx]} is called x.`); $("ueb-neu").classList.remove("haupt");
  $("ueb-gegeben").innerHTML = `<span class="werte3">${["sin", "cos", "tan"].map(n => `<span>${n} ${w}° ≈ ${z2(v[n])}</span>`).join("")}</span>`;
  const xz = zahl(rund(x, 1)), satz = `x is ${LAGE[sx]}: the ${SEITE[sx]}. ${k} cm is ${LAGE[sk]}: the ${SEITE[sk]}. That calls for ${NAME[f]}`, gl = `${z2(v[f])} ≈ ${oben ? bruch("x", k) : bruch(k, "x")}`, re = oben ? `${k} · ${z2(v[f])}` : `${k} ÷ ${z2(v[f])}`, zeichen = Math.abs(rund(x, 1) - x) < 1e-9 ? "=" : "≈";
  const hilfen = [satz + ".", gl + ".", oben ? `x is above the fraction bar and is divided by ${k}. Multiply both sides of the equation by ${k}.` : `x is below the fraction bar. Multiply both sides of the equation by x, then divide both by ${z2(v[f])}.`, `${re} ${zeichen} ${xz}.`];
  const irr = [{ e: oben ? k / F[f](w) : k * F[f](w), m: oben ? k / v[f] : k * v[f], text: oben ? `You divided. But here x is above the fraction bar: ${gl}.` : `You multiplied. But here x is below the fraction bar: ${gl}.` },
    ...["sin", "cos", "tan"].filter(n => n !== f).flatMap(n => { const t = `You used ${NAME[n]}. x is the ${SEITE[sx]} and ${k} cm is the ${SEITE[sk]}. Which ratio fits these two?`; return [{ e: k * F[n](w), m: k * v[n], text: t }, { e: k / F[n](w), m: k / v[n], text: t }]; }),
    { e: k + v[f], m: k + v[f], text: "You added. But a ratio comes from dividing, so you need to multiply or divide." }, { e: k * w, m: k * w, text: `You used ${w}. That is the angle. Use the value of the ${NAME[f]}.` }]
    .map(i => ({ ...spanne(i.m, i.e), text: i.text })).filter(i => Math.abs(i.wert - l.wert) > i.tol + l.tol);
  const rechnen = () => aufgabe($("a-ueben"), { frage: "How long is x? Round to one decimal place.", einheit: "cm", offen: true, ...l, ok: `${gl}, so x ≈ ${re} ${zeichen} ${xz}.`, hilfen, fehler: irr,
    sonst: n => sx === "hyp" && n <= k ? "x is the hypotenuse. It has to be longer than the other side." : sk === "hyp" && n >= k ? `${k} cm is the hypotenuse, so it is the longest side. x has to be shorter.` : Math.abs(n - l.wert) < .6 ? "Almost. Check your rounding again." : "Where is x as seen from the angle? And where is the other side?",
    dann: (versuche, stufe) => {
      if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
    } });
  if (!gefuehrt) return rechnen();
  waehle($("a-ueben"), { frage: "First: which ratio fits x and the other length?", antworten: ["sin", "cos", "tan"].map(n => [`${NAME[n]} = ${SEITE[OBEN[n]]} ÷ ${SEITE[UNTEN[n]]}`, n === f, n === f ? "" : `You need a ratio with x and ${k} cm. x is ${LAGE[sx]}, ${k} cm is ${LAGE[sk]}. What are these sides called?`]),
    dann: () => { $("ueb-gegeben").innerHTML = `<strong>Correct.</strong> ${satz}: ${f}\u00a0${w}° ≈ ${z2(v[f])}.`; rechnen(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => rund(fig.x, 1);
const hoehe = { e1: "?", e2: "?" }, turm = (id, t = hoehe[id]) => { hoehe[id] = t; turmSzene($(id), { lift: 0, lx: 560, strahl: 35, winkelText: "35°", prof: profAn, text: { an: "20 m", gegen: t } }); };
beimZeigen["erwisch-1"] = () => turm("e1"); beimZeigen["erwisch-2"] = () => turm("e2");
erwisch([["The height is across from the angle. The 20\u00a0m side is between the angle and the right angle.", "This line is right. The height is the opposite side, the 20 m is the adjacent side."], ["So tangent is the one: 0.70 ≈ height\u00a0÷\u00a020.", "This line is right. Tangent is the opposite side divided by the adjacent side."], ["Then the height is ≈ 20 ÷ 0.70.", null], ["The tower is about 28.6 m tall.", "Wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "Then the height is ≈ 20 · 0.70.", 4: "" }, tipp: "In line 2 the height is divided by 20. How do you undo that?", ok: "In line 2 the height is divided by 20. To undo it you multiply, you don’t divide. You can also see it from the result: 35° is less than 45°. So the tower is not as tall as it is far away. It has to be under 20 m." });
aufgabe($("a-erwisch"), { frage: "How tall is the tower?", ...spanne(14, 20 * F.tan(35)), dann: () => turm("e2", "14 m"),
  ok: "20 · 0.70 = 14. The professor has to raise the lift 14 m.",
  fehler: [{ wert: 28.6, tol: .1, text: `That is his result. He divided 20 by 0.70. But the height is above the fraction bar: 0.70 ≈ ${bruch("height", "20")}.` }, { wert: 35, text: "35 is the angle in degrees. Degrees are not meters: the angle only tells you how steep the ray is." }, { ...spanne(11.4, 20 * F.sin(35)), text: "You used sine. But the 20 m is not the hypotenuse, it is the adjacent side." }],
  sonst: "0.70 ≈ height ÷ 20. How do you get the height by itself?", hilfen: ["For 1 m of distance there is 0.70 m of height.", "The distance is 20 m. So it is 20 times as much.", "20 · 0.70 = 14."] });
beimZeigen.ende = szeneHahn;
nachHilfe("a-m1", { seite: "links" });
nachAntwort("a-w3", { satz: "“Without the 1.5 m, I would have been measuring lying down.”" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“With 28.6 m, I would have gone way too high.”" });
starten();

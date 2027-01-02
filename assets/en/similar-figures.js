/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const ALT = "var(--klein)", NEU = "var(--gross)", LILA = "var(--z)";
const leeren = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const lauf = (ms, alt, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u * u * (3 - 2 * u)); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
function mass(add, p, q, t, { farbe = "var(--text)", kl = "", wo = "unten", fest = null } = {}) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l * 9, (q[0] - p[0]) / l * 9], s = { stroke: fest || farbe, "stroke-width": 3 };
  add(linie(p, q, s)); for (const r of [p, q]) add(linie([r[0] - n[0], r[1] - n[1]], [r[0] + n[0], r[1] + n[1]], s));
  const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const e = wo === "drauf" ? aufLinie(m, t, kl) : wo === "rechts" ? schrift([m[0] + 14, m[1]], t, kl, "start") : wo === "links" ? schrift([m[0] - 14, m[1]], t, kl, "end") : schrift([m[0], m[1] + 28], t, kl);
  if (fest) { e.style.fill = fest; e.style.stroke = "#fff"; }
  add(e);
}
function tuer(x, y, b, h, farbe, op = 1) {
  const g = el("g", { opacity: op }), l = x - b / 2, o = y - h, dunkel = "#00000038";
  g.append(el("rect", { x: l, y: o, width: b, height: h, fill: farbe, stroke: "#24221f", "stroke-width": 2 }));
  for (const [u, v] of [[.08, .38], [.54, .38]]) g.append(el("rect", { x: l + b * .16, y: o + h * u, width: b * .68, height: h * v, fill: "none", stroke: dunkel, "stroke-width": Math.max(2, b * .03) }));
  g.append(el("ellipse", { cx: l + b * .9, cy: o + h * .5, rx: b * .045, ry: h * .02, fill: "#ffd34d" }));
  return g;
}
const ORANGE = "#e07a2c", BLAU = "#3f7fc4";
const WAND = { m: 1.3, boden: 400, hund: 110, neu: 300 };
function hauswand(svg, luecke = true) {
  const { m, boden, hund, neu } = WAND, add = leeren(svg, 470);
  add(el("rect", { width: 720, height: 470, fill: "#cdeafc" })); add(el("rect", { y: boden, width: 720, height: 70, fill: "#8cc36c" }));
  add(el("rect", { x: 25, y: 85, width: 670, height: boden - 85, fill: "#f3e3c3" })); add(el("path", { d: "M5 88L60 20H660L715 88Z", fill: "#b5532f" }));
  if (luecke) add(el("rect", { x: neu - 45 * m, y: boden - 210 * m, width: 90 * m, height: 210 * m, fill: "#34323f" }));
  add(tuer(hund, boden, 30 * m, 70 * m, ORANGE));
  return add;
}
function tuerprobe(svg, b) {
  const { m, boden, hund, neu } = WAND, add = hauswand(svg), o = boden - 210 * m;
  add(tuer(neu, boden, b * m, 210 * m, BLAU, .93));
  add(el("rect", { x: neu - 45 * m, y: o, width: 90 * m, height: 210 * m, fill: "none", stroke: "#fff", "stroke-width": 4, "stroke-dasharray": "10 8" }));
  mass(add, [hund - 15 * m, 416], [hund + 15 * m, 416], "30 cm", { fest: "#b84a00" }); mass(add, [hund + 15 * m + 14, boden - 70 * m], [hund + 15 * m + 14, boden], "", { fest: "#b84a00" });
  const t = schrift([hund + 6, boden - 70 * m - 24], "70 cm"); t.style.fill = "#b84a00"; t.style.stroke = "#fff"; add(t);
  mass(add, [neu - b / 2 * m, 416], [neu + b / 2 * m, 416], b + " cm", { fest: "#1259a8" });
  mass(add, [neu + 85 * m + 24, o], [neu + 85 * m + 24, boden], "210 cm", { fest: "#1259a8", wo: "rechts" });
}
function balken(svg, fertig) {
  const add = leeren(svg, 430), m = 2.9, x0 = 55;
  [["Height", 70, "210 cm"], ["Width", 30, fertig ? "170 cm" : "?"]].forEach(([name, a, ganz], i) => {
    const y = 110 + i * 215, X = c => x0 + c * m;
    add(schrift([x0, y - 82], name, "", "start"));
    mass(add, [X(0), y - 34], [X(a + 140), y - 34], ganz, i ? { wo: "drauf", farbe: LILA, kl: "t-z" } : { wo: "drauf", farbe: NEU, kl: "t-gross" });
    add(el("rect", { x: X(a), y, width: 140 * m, height: 44, fill: NEU, "fill-opacity": .25, stroke: NEU, "stroke-width": 3 }));
    add(el("rect", { x: X(0), y, width: a * m, height: 44, fill: ORANGE, stroke: ALT, "stroke-width": 3 }));
    if (fertig) for (let s = 2 * a; s < a + 140; s += a) add(linie([X(s), y + 3], [X(s), y + 41], { stroke: ALT, "stroke-width": 4, "stroke-dasharray": "7 7" }));
    add(schrift([X(a / 2), y + 70], a + " cm", "t-klein")); add(schrift([X(a + 70), y + 70], "140 cm more", "t-gross"));
  });
}
function raster(svg, { kacheln = [], text = {} }) {
  const m = 1.55, y = 385, xk = 150, xg = 400, add = leeren(svg, 445), f = t => t === "?" ? { farbe: LILA, kl: "t-z" } : { farbe: NEU, kl: "t-gross" };
  add(schrift([xk, y - 70 * m - 28], "dog door", "t-klein")); add(schrift([xg + 45 * m, y - 210 * m - 28], "new door", "t-gross"));
  add(tuer(xk, y, 30 * m, 70 * m, ORANGE));
  add(el("rect", { x: xg, y: y - 210 * m, width: 90 * m, height: 210 * m, fill: NEU, "fill-opacity": .12 }));
  for (const [s, r] of kacheln) add(tuer(xg + (s + .5) * 30 * m, y - r * 70 * m, 30 * m, 70 * m, ORANGE));
  add(el("rect", { x: xg, y: y - 210 * m, width: 90 * m, height: 210 * m, fill: "none", stroke: NEU, "stroke-width": 6 }));
  if (text.b) mass(add, [xk - 15 * m, y + 16], [xk + 15 * m, y + 16], text.b, { farbe: ALT, kl: "t-klein" });
  if (text.h) mass(add, [xk + 15 * m + 18, y - 70 * m], [xk + 15 * m + 18, y], text.h, { farbe: ALT, kl: "t-klein", wo: "rechts" });
  if (text.B) mass(add, [xg, y + 16], [xg + 90 * m, y + 16], text.B, f(text.B));
  if (text.H) mass(add, [xg + 90 * m + 20, y - 210 * m], [xg + 90 * m + 20, y], text.H, { ...f(text.H), wo: "rechts" });
}
const pfeilchen = (add, x0, x1, y, oben, unten) => {
  const r = Math.sign(x1 - x0);
  add(linie([x0, y], [x1 - 6 * r, y], { stroke: "var(--text)", "stroke-width": 4 })); add(el("path", { d: `M${x1 - 16 * r} ${y - 11}L${x1} ${y}L${x1 - 16 * r} ${y + 11}`, fill: "none", stroke: "var(--text)", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  if (oben) add(schrift([(x0 + x1) / 2, y - 28], oben, oben.includes("?") ? "t-z" : "")); if (unten) add(schrift([(x0 + x1) / 2, y + 30], unten));
};
function vergleich(svg) {
  const add = leeren(svg, 790), m = 1.2;
  [[90, "times 3", "similar: all lengths times 3"], [170, "+ 140 cm", "not similar: 140 cm added to all"]].forEach(([b, p, u], i) => {
    const y = 268 + i * 400, x = 352, o = { farbe: ALT, kl: "t-klein" }, n = { farbe: NEU, kl: "t-gross" };
    add(tuer(70, y, 30 * m, 70 * m, ORANGE)); mass(add, [70 - 15 * m, y + 16], [70 + 15 * m, y + 16], "30 cm", o); mass(add, [104, y - 70 * m], [104, y], "70 cm", { ...o, wo: "rechts" });
    pfeilchen(add, 200, 336, y - 125, p); add(tuer(x + b * m / 2, y, b * m, 210 * m, BLAU));
    mass(add, [x, y + 16], [x + b * m, y + 16], b + " cm", n); mass(add, [x + b * m + 16, y - 210 * m], [x + b * m + 16, y], "210 cm", { ...n, wo: "rechts" });
    const e = schrift([360, y + 82], u, i ? "t-z" : ""); add(e); if (!i) e.style.fill = "var(--gut)";
  });
  add(linie([20, 382], [700, 382], { stroke: "var(--linie)", "stroke-width": 3 }));
}
const kachel = (x, y, b, h) => el("rect", { x, y, width: b, height: h, fill: ALT, "fill-opacity": .22, stroke: ALT, "stroke-width": 4 });
function flaechenregel(svg) {
  const add = leeren(svg, 290), b = 78, h = 58, y = 225; let x = 34;
  [[1, 1, "1 sign"], [2, 1, "2 signs"], [2, 2, "4 signs"]].forEach(([s, z, t], i) => {
    for (let c = 0; c < s; c++) for (let r = 0; r < z; r++) add(kachel(x + c * b, y - (r + 1) * h, b, h));
    add(schrift([x + Math.max(s * b / 2, 46), y + 34], t, "t-klein")); x += s * b;
    if (i < 2) { pfeilchen(add, x + 22, x + 116, y - 31, "times 2"); x += 136; }
  });
}
const VIER = `<svg viewBox="0 0 220 150" role="img" aria-label="Four old signs fill the new sign exactly." style="display:block;width:12rem;margin:.5rem 0">${[0, 1, 2, 3].map(i => `<rect x="${6 + i % 2 * 104}" y="${5 + (i >> 1) * 70}" width="104" height="70" fill="var(--klein)" fill-opacity=".22" stroke="var(--klein)" stroke-width="4"/>`).join("")}</svg>`;
const HUND = `<path d="M20-12q22-2 16-26" fill="none" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/><ellipse cx="0" cy="-26" rx="21" ry="27" fill="#a8713a"/><ellipse cx="0" cy="-24" rx="10" ry="19" fill="#f1dcbc"/>
<path d="M-11-24V-3M11-24V-3" stroke="#a8713a" stroke-width="9" stroke-linecap="round"/><ellipse cx="-13" cy="-3" rx="8" ry="4.5" fill="#f1dcbc"/><ellipse cx="13" cy="-3" rx="8" ry="4.5" fill="#f1dcbc"/>
<circle cx="0" cy="-64" r="20" fill="#a8713a"/><path d="M-17-76q-14 6-9 28q10-2 11-18zM17-76q14 6 9 28q-10-2-11-18z" fill="#6e431d"/><circle cx="0" cy="-56" r="10" fill="#f1dcbc"/>
<circle cx="-7" cy="-68" r="3"/><circle cx="7" cy="-68" r="3"/><ellipse cx="0" cy="-60" rx="4.5" ry="3.2"/><path d="M0-57v4m-5-1q5 5 10 0" fill="none" stroke="#24221f" stroke-width="1.6"/>`;
const hundBei = (x, y, s) => { const g = el("g", { transform: `translate(${x} ${y}) scale(${s})` }); g.innerHTML = HUND; return g; };
function foto(x, y, b, h, w0, h0, rand) {
  const W = 100 * w0 / h0, g = el("g", { transform: `translate(${x} ${y}) scale(${b / W} ${h / 100})` });
  g.append(el("rect", { width: W, height: 100, fill: "#cdeafc" }), el("rect", { y: 68, width: W, height: 32, fill: "#8cc36c" }));
  if (W > 90) g.append(el("circle", { cx: W - 18, cy: 18, r: 9, fill: "#ffd23f" }));
  g.append(hundBei(W < 60 ? W / 2 - 3 : W / 2, 92, W < 60 ? .54 : .9));
  const a = el("g"); a.append(g, el("rect", { x, y, width: b, height: h, fill: "none", stroke: rand, "stroke-width": 5 })); return a;
}
const FORMEN = { rechteck: [[0, 0], [1, 0], [1, 1], [0, 1]], dreieck: [[0, 1], [1, 1], [1, 0]], haus: [[0, 1], [0, .4], [.5, 0], [1, .4], [1, 1]], pfeil: [[0, .3], [.55, .3], [.55, 0], [1, .5], [.55, 1], [.55, .7], [0, .7]], fahne: [[0, 0], [1, .3], [.14, .6], [.14, 1], [0, 1]] };
function paar(svg, { b, h, k, form = "foto", text = {}, p = [], flaeche = false, hoch = 300, zurueck = null, viertel = false }) {
  const platz = s => s ? 30 + String(s).length * 19 : 12, ph = platz(text.h), pH = platz(text.H), pp = 60 + Math.max(60, ...[...p, zurueck].filter(Boolean).map(s => s.length * 19)), kl = t => t === "?" || t === "x" || /^\?/.test(t) ? "t-z" : null;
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
  eine(1, text.b, text.h, ALT, "t-klein", "before"); x += ph;
  pfeilchen(add, x + 20, x + pp - 20, y - Math.min(90, m * Math.max(h, h * k) / 2), p[0], p[1]);
  if (zurueck) { const yz = y - 38; pfeilchen(add, x + pp - 20, x + 20, yz, null, null); add(schrift([x + pp / 2, yz + 30], zurueck, "t-z")); }
  x += pp;
  eine(k, text.B, text.H, NEU, "t-gross", "after");
}
function dreiFotos(svg) {
  const m = 15, y = 360, add = leeren(svg, 425); let x = 125;
  for (const [n, b, h, rand, kl] of [["before", 4, 10, ALT, "t-klein"], ["Picture A", 14, 20, NEU, "t-gross"], ["Picture B", 8, 20, NEU, "t-gross"]]) {
    add(foto(x, y - h * m, b * m, h * m, 4, 10, rand)); add(schrift([x + b * m / 2, y - h * m - 26], n, kl));
    mass(add, [x, y + 18], [x + b * m, y + 18], b + " cm", { farbe: rand, kl });
    if (n !== "Picture B") { mass(add, [x - 16, y - h * m], [x - 16, y], "", { farbe: rand }); add(schrift([x - 30, y - h * m + (n === "before" ? 75 : 40)], h + " cm", kl, "end")); }
    x += b * m + (n === "before" ? 130 : 30);
  }
}
function winkelbild(svg, antwort, drin) {
  const add = leeren(svg, 360), y = 320, b = 165, w = 50 * Math.PI / 180, s = 150;
  const eck = (x, f) => [[x, y], [x + b * f, y], [x + s * f * Math.cos(w), y - s * f * Math.sin(w)]], bogen = (x, r, f) => el("path", { d: `M${x + r} ${y}A${r} ${r} 0 0 0 ${x + r * Math.cos(w)} ${y - r * Math.sin(w)}`, fill: "none", stroke: f, "stroke-width": 4 });
  add(el("polygon", { points: punkte(eck(330, 2)), fill: NEU, "fill-opacity": .15, stroke: NEU, "stroke-width": 6, "stroke-linejoin": "round" }));
  if (drin) add(el("polygon", { points: punkte(eck(330, 1)), fill: ALT, "fill-opacity": .25, stroke: ALT, "stroke-width": 4, "stroke-dasharray": "9 8", "stroke-linejoin": "round" }));
  add(el("polygon", { points: punkte(eck(60, 1)), fill: ALT, "fill-opacity": .22, stroke: ALT, "stroke-width": 6, "stroke-linejoin": "round" }));
  add(bogen(60, 88, ALT)); add(schrift([113, y - 24], "50°", "t-klein")); add(bogen(330, 88, LILA)); add(schrift([383, y - 24], antwort, "t-z"));
}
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
  add(schrift([400, 215], "Room"));
  mass(add, [150, 366], [570, 366], "on plan: 7 cm", { wo: "drauf", farbe: ALT, kl: "t-klein" }); mass(add, [150, 425], [570, 425], "real life: " + echt, { wo: "drauf", farbe: LILA, kl: "t-z" });
}
const FILMTEXT = "The wall of a house with a small dog door, 70 centimeters tall and 30 centimeters wide. Next to it is a big opening. Professor Thumb wants the same door, only big, 210 centimeters tall. There is a question mark for the width. He calculates: height 70 plus 140, width 30 plus 140. Then he slides in a blue door. Next to the entrance you can see it: the door is almost twice as wide. He slides it in front of the entrance and pushes with both hands, but it does not fit. The dog walks through its little door into the house, and the professor watches it go. Plus 140 centimeters is crossed out. At the end he asks: How wide should the door be if it is supposed to look the same?";
function szeneOffen() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "The new door stands open next to the opening and is exactly as wide as the opening. The dog sits in the big opening. Professor Thumb is stuck with his head in the dog door." }));
  const add = hauswand(svg), { m, boden, hund, neu } = WAND; add(tuer(neu + 95 * m, boden, 90 * m, 210 * m, BLAU)); add(hundBei(neu, boden + 2, 1.15));
  const g = el("g", { transform: `translate(${hund} ${boden - 40}) scale(1.25) translate(0 114)` }); g.innerHTML = profBild("steht"); g.querySelectorAll(".koerper > :not(.kopf)").forEach(e => e.remove()); add(g);
  mass(add, [neu + 50 * m, 416], [neu + 140 * m, 416], "90 cm", { fest: "#1259a8" });
  $("blase-ende").textContent = "“It fits perfectly. Only now the dog is sitting in my door.”"; $("blase-ende").hidden = false;
}
$("breite").oninput = () => {
  const b = +$("breite").value, t = $("breite-text"), genau = b === 90;
  tuerprobe($("t1"), b); t.classList.toggle("gut", genau); $("breite").setAttribute("aria-valuetext", b + " centimeters");
  t.textContent = genau ? "90 cm. It fits, and it looks like the dog door, only bigger." : b > 90 ? `${b} cm is too wide. The door does not fit into the opening.` : `${b} cm is too narrow. A gap is left next to the door.`;
  if (genau) fertigMit($("tuer-1"));
};
$("breite").oninput();
beimZeigen["tuer-1"] = einmal(filmBuehne($("tuer-1"), szeneFilm("aehnlichkeit-1", FILMTEXT)));
balken($("t2"), false);
aufgabe($("a-plus"), { frage: "How wide will the door be if the professor calculates like this?", einheit: "cm", wert: 170, dann: () => balken($("t2"), true),
  ok: '30 + 140 = 170.<br><b class="urteil">✗ 170 cm is wrong:</b> That is how wide his door gets, much too wide for the opening. The old height fits into the new height exactly 3 times, but the old width fits into the new width more than 5 times.<br><b class="urteil gut-so">✓ Correct:</b> The height is 3 times as big, so the width must be 3 times as big, too: 30 · 3.',
  fehler: [{ wert: 90, text: "90 cm would be correct. But this question asks what comes out of the professor’s method." }, { wert: 110, text: "You subtracted. But he adds 140 cm." }, { wert: 210, text: "210 cm is the height. We want the width." }, { wert: 140, text: "140 cm gets added. The old 30 cm is still there, too." }],
  sonst: "Look at the bottom bar. Which two pieces is it made of?", hilfen: ["The dog door is 30 cm wide.", "The professor adds 140 cm.", "30 + 140 = 170."] });
raster($("t3"), { text: { h: "70 cm", H: "210 cm" } });
aufgabe($("a-hoch"), { frage: "You are stacking dog doors. How many do you need until they are as tall as the new door?", einheit: "doors", wert: 3,
  ok: "70 + 70 + 70 = 210. The new height is 3 times as long as the old one.", dann: () => raster($("t3"), { kacheln: [[0, 0], [0, 1], [0, 2]], text: { h: "70 cm", H: "210 cm" } }),
  fehler: [{ wert: 2, text: "Two dog doors are 140 cm tall. That is still short of 210 cm." }, { wert: 140, text: "140 cm is the difference. We want the number of dog doors." }],
  sonst: "Count by 70s up to 210.", hilfen: ["One dog door is 70 cm tall.", "Two are 140 cm tall.", "Three are 210 cm tall."] });
const STAPEL = [[0, 0], [0, 1], [0, 2]];
raster($("t4"), { kacheln: STAPEL, text: { b: "30 cm", B: "?" } });
aufgabe($("a-breit"), { frage: "How wide does the new door have to be so that it looks exactly like the dog door, only bigger?", einheit: "cm", wert: 90,
  ok: "30 · 3 = 90. Height times 3 and width times 3: that is why this door looks like the dog door. You don’t add the same amount to everything. You multiply everything by the same number.", dann: () => raster($("t4"), { kacheln: [...STAPEL, [1, 0], [2, 0]], text: { b: "30 cm", B: "90 cm" } }),
  fehler: [{ wert: 170, text: "You added 140 cm, like the professor. His door turned out too wide. In the height, 3 dog doors fit on top of each other. How many have to fit side by side?" }, { wert: 3, text: "3 dog doors side by side is right. How many centimeters is that in all?" }, { wert: 33, text: "You added 3. But the height was multiplied by 3." }, { wert: 30, text: "30 cm is the width of the dog door. Then the new door would be as narrow as the orange stack." }, { wert: 60, text: "That is 2 dog doors side by side. But 3 fit on top of each other." }, { wert: 210, text: "210 cm is the height. We want the width." }],
  sonst: "3 dog doors fit on top of each other. How many have to fit side by side?", hilfen: ["3 dog doors fit on top of each other in the new door. To look the same, 3 must also fit side by side.", "One dog door is 30 cm wide. So you need 3 times 30 cm.", "30 · 3 = 90."] });
dreiFotos($("g1")); winkelbild($("g2"), "?", false); vergleich($("g3"));
auswahl($("a-foto"), { frage: "In which picture does the dog look exactly as before, only bigger?", antworten: [
  ["Picture A", false, "Look at the dog: he got wide. Compare the width with before: 4 cm became 14 cm."],
  ["Picture B", true, "Here both were multiplied by 2: 4 · 2 = 8 and 10 · 2 = 20. In Picture A, 10 cm was added to both: 4 + 10 = 14 and 10 + 10 = 20. That distorts the picture."]] });
aufgabe($("a-winkel"), { frage: "In the orange triangle, the angle at the bottom left is 50°. How big is the angle at the bottom left in the blue triangle?", einheit: "degrees", wert: 50,
  ok: "The orange triangle fits exactly into the corner of the blue one. The sides get longer, but the angle stays the same.", dann: () => bewegung($("g2"), 2600, t => {
    const u = weich(t, 400, 1700); winkelbild($("g2"), u < 1 ? "?" : "50°", u === 1); if (u === 1) return;
    const g = el("g", { transform: `translate(${270 * u} 0)` }), w = 50 * Math.PI / 180, f = { stroke: ALT, "stroke-width": 4 };
    g.append(el("polygon", { points: punkte([[60, 320], [225, 320], [60 + 150 * Math.cos(w), 320 - 150 * Math.sin(w)]]), fill: ALT, "fill-opacity": .25, ...f, "stroke-dasharray": "9 8", "stroke-linejoin": "round" }), el("path", { d: `M148 320A88 88 0 0 0 ${60 + 88 * Math.cos(w)} ${320 - 88 * Math.sin(w)}`, fill: "none", ...f }));
    $("g2").append(g);
  }),
  fehler: [{ wert: 100, text: "You multiplied the angle by 2. But times 2 is only for the lengths. With 100°, the corner would be open much wider. Compare the corners in the picture." }, { wert: 25, text: "You cut it in half. Then the corner would be much sharper. Compare the corners in the picture." }, { wert: 52, text: "You added 2. Compare the corners in the picture: is the blue one open any wider?" }],
  sonst: "Compare the two corners in the picture. Which one is open wider?", hilfen: ["Imagine sliding the orange triangle into the left corner of the blue one.", "It fits exactly. Neither corner is open wider than the other.", "So the angle in the blue triangle is 50°, too."] });
const F0 = { b: 5, h: 3.5, k: 4 }, F1 = { b: 6, h: 4, k: 2.5 }, F2 = { b: 7, h: 9, k: 4 }, F3 = { b: 20, h: 14, k: .25 };
const rechnung = (...t) => `<span class="teile">${t.map(([z, w, kl = ""]) => w ? `<span class="teil ${kl}"><b>${z}</b><small>${w}</small></span>` : `<span class="op">${z}</span>`).join("")}</span>`;
paar($("r1"), { ...F0, text: { b: "5 cm", B: "20 cm" }, p: ["times ?"] }); paar($("r2"), { b: 8, h: 6, k: 1.5, text: { b: "8 cm", h: "6 cm", B: "12 cm", H: "x" }, p: ["· k"], hoch: 230 });
paar($("r3"), { ...F1, text: { b: "6 cm", h: "4 cm", B: "15 cm", H: "?" }, p: ["· k"] }); paar($("r4"), { ...F2, text: { h: "?", H: "36 cm" }, p: ["· 4"], zurueck: "back" }); paar($("r5"), { ...F3, text: { b: "20 cm", B: "5 cm" }, p: ["· ?"] });
function streckfaktor(t) {
  const svg = $("r1"), da = t >= 2800; paar(svg, { ...F0, text: { b: "5 cm", B: "20 cm" }, p: da ? ["· 4", "k = 4"] : ["times ?"] });
  const [a, n] = ["var(--klein)", "var(--gross)"].map(f => { const r = svg.querySelector(`rect[stroke="${f}"]`), z = k => +r.getAttribute(k); return { x: z("x"), y: z("y") + z("height"), b: z("width") }; });
  for (let i = 0; i < 4; i++) { const u = weich(t, 300 + i * 600, 580); if (!u) continue; const [x, y] = misch([a.x, a.y], [n.x + i * a.b, n.y], u); svg.append(linie([x, y], [x + a.b, y], { stroke: ALT, "stroke-width": 11, "stroke-linecap": "butt" })); if (i && u === 1) naht(e => svg.append(e), [x, y], [0, 1]); }
  if (!da) return;
  const zahl = [...svg.querySelectorAll("text")].find(e => e.textContent === "· 4"), name = schrift([135, +zahl.getAttribute("y") - 62], "scale factor", "t-z"); zahl.setAttribute("class", "t-z"); svg.append(name);
  nameFliegt(name, t, 2900, [135, 60]); [...svg.querySelectorAll('line[stroke="var(--text)"], path[stroke="var(--text)"]')].forEach(e => blinkt(e, t, 3700));
}
aufgabe($("a-k"), { frage: "The new width is how many times as long as the old one?", einheit: "times", wert: 4, tol: .01, dann: () => bewegung($("r1"), 4700, streckfaktor),
  ok: `5 cm fits into 20 cm 4 times. You find that by dividing, new by old: ${rechnung(["20 cm", "new", "t-gross"], ["÷"], ["5 cm", "old", "t-klein"], ["="], ["4", "scale factor", "t-z"])} The number on the arrow is called the scale factor, k for short. Here, k = 4.`,
  fehler: [{ wert: 15, text: "15 cm is the difference. The question is: how many times does 5 cm fit into 20 cm?" }, { wert: .25, text: "You worked out 5 ÷ 20, which is old divided by new. Divide new by old." }, { wert: 100, text: "You multiplied. The question is: how many times does 5 cm fit into 20 cm?" }],
  sonst: "How many times does 5 cm fit into 20 cm?", hilfen: ["2 times 5 cm is 10 cm. That does not reach 20 cm yet.", "How many times does 5 cm fit into 20 cm? You find that by dividing.", "20 ÷ 5 = 4."] });
aufgabe($("a-neu"), { frage: "How tall is the photo after enlarging?", einheit: "cm", wert: 10, dann: () => paar($("r3"), { ...F1, text: { b: "6 cm", h: "4 cm", B: "15 cm", H: "10 cm" }, p: ["· 2.5"] }),
  ok: "k = 15 ÷ 6 = 2.5. And 4 · 2.5 = 10. You multiply the height by the same number as the width.",
  fehler: [{ wert: 13, text: "You added 9 cm, like for the width. That distorts the dog. First find how many times 6 cm fits into 15 cm." }, { wert: 2.5, text: "2.5 is the scale factor k. Now you still need the height: 4 cm times k." }, { wert: 6.5, text: "You added 2.5. But the scale factor says: times 2.5." }, { wert: 1.6, text: "You divided. But the photo gets bigger." }, { wert: 8, text: "You multiplied by 2. But 2 times 6 cm is only 12 cm, not 15 cm." }, { wert: 12, text: "You multiplied by 3. But 3 times 6 cm is already 18 cm, not 15 cm." }],
  sonst: "Find the scale factor first. You know both lengths for the width.", hilfen: ["Start with k. You know both lengths for the width: new 15 cm, old 6 cm.", "6 cm fits into 15 cm 2 times, with 3 cm left over. That is another half. So k = 15 ÷ 6 = 2.5.", "Multiply the height by the same number: 4 cm times 2.5. That is 4 cm two times plus half of 4 cm.", "4 · 2.5 = 10."] });
aufgabe($("a-alt"), { frage: "How tall was the photo before?", einheit: "cm", wert: 9, dann: () => paar($("r4"), { ...F2, text: { h: "9 cm", H: "36 cm" }, p: ["· 4"], zurueck: "÷ 4" }),
  ok: "Going forward you multiply by 4. Going backward you divide by 4: 36 ÷ 4 = 9. Check: 9 · 4 = 36.",
  fehler: [{ wert: 144, text: "You multiplied by 4. Then the old photo would be taller than the poster. We want the height from before." }, { wert: 32, text: "You subtracted 4. But the scale factor means times 4. How do you undo that?" }, { wert: 40, text: "You added 4. But the old photo was smaller." }],
  sonst: "What number times 4 gives 36?", hilfen: ["Before, the photo was smaller. The height was multiplied by 4.", "What number times 4 gives 36? You find that by dividing.", "36 ÷ 4 = 9."] });
aufgabe($("a-klein"), { frage: "What number k is used to multiply here?", einheit: "", wert: .25, tol: .001, dann: () => paar($("r5"), { ...F3, text: { b: "20 cm", B: "5 cm" }, p: ["· 0.25"] }),
  ok: `Again you divide new by old. ${rechnung(["5 cm", "new", "t-gross"], ["÷"], ["20 cm", "old", "t-klein"], ["="], ["0.25", "scale factor", "t-z"])} 0.25 is one fourth. Check: 20 · 0.25 = 5.`,
  fehler: [{ wert: 4, text: "The picture shrinks to one fourth, so the 4 is in there. But 20 times 4 is 80 cm, and then it would be bigger. We want the number to multiply by: 20 · ? = 5. Divide new by old." }, { wert: 15, text: "15 cm is the difference. We want a number to multiply by: 20 · ? = 5." }, { wert: -15, text: "You subtracted. We want a number to multiply by: 20 · ? = 5." }, { wert: -4, text: "Getting smaller does not mean minus. We want a number between 0 and 1: 20 · ? = 5." }, { wert: .5, text: "Times 0.5 cuts 20 cm in half, which gives 10 cm. But after shrinking it is only 5 cm." }],
  sonst: "Which number works: 20 · ? = 5?", hilfen: ["The scale factor is always the new length divided by the old length.", "The new length is 5 cm, the old one is 20 cm. So 5 ÷ 20.", "5 cm is one fourth of 20 cm. 5 ÷ 20 = 0.25."] });
$("heft-1").innerHTML = heftSchritte([
  ["You know both lengths for the width. Divide new by old. That gives you the scale factor k.", "k = 12 ÷ 8 = 1.5"],
  ["The height is multiplied by the same number. Write: new height = old height times k.", "x = 6 · 1.5"], ["Work it out.", "x = 9"],
  ["Check: the photo got bigger. So x has to be greater than 6.", "9 > 6 ✓"], ["Write the answer with its unit.", "The new height is 9 cm."]]);
const Z1 = { za: 4, ecken: [[6.4, .9], [4.2, 3]], k: 3 }, Z3 = { za: 2, ecken: [[3.3, .45], [2.1, 1.5]], k: 4 };
strecken($("z1"), { ...Z1, text: { ZA: "4 cm", ZA2: "?" }, gross: false }); strecken($("z3"), { ...Z3, text: { ZA: "2 cm", AA: "6 cm" } });
aufgabe($("a-z1"), { frage: "Z and A are 4 cm apart. You enlarge with k = 3. How far is A′ from Z?", einheit: "cm", wert: 12, dann: () => bewegung($("z1"), 4400, t => {
    const svg = $("z1"), u = weich(t, 400, 2200); strecken(svg, { ...Z1, text: { ZA: "4 cm", ZA2: "12 cm" }, gross: u === 1 }); const { Z, P, Q } = svg._ecken;
    if (u < 1) return svg.append(el("polygon", { points: punkte(P.map((p, i) => misch(p, Q[i], u))), fill: NEU, "fill-opacity": .13, stroke: NEU, "stroke-width": 6, "stroke-linejoin": "round" }));
    const name = schrift([14, Z[1] - 190], "center of dilation", "t-z", "start"), strich = linie([Z[0] - 8, Z[1] - 164], [Z[0] - 1, Z[1] - 18], { stroke: LILA, "stroke-width": 3, opacity: weich(t, 3500, 300) }); svg.append(strich, name);
    nameFliegt(name, t, 2700, [400, 60], [svg.querySelector(`circle[fill="${LILA}"]`)]);
  }),
  ok: "4 · 3 = 12. You measure from Z, not from A. Do the same with B and C. Then the whole triangle is enlarged. This is called a “dilation,” and Z is called the center of dilation.",
  fehler: [{ wert: 7, text: "You added 3. But the scale factor says: times 3." }, { wert: 16, text: "You measured 12 cm starting at A. Measure the 12 cm starting at Z." }, { wert: 8, text: "8 cm is the distance from A to A′. We want the whole distance from Z." }],
  sonst: "For k = 3, you multiply the distance from Z by 3.", hilfen: ["From Z to A it is 4 cm.", "You multiply every distance from Z by 3.", "4 · 3 = 12."] });
aufgabe($("a-z3"), { frage: "From Z to A it is 2 cm. From A to A′ it is 6 cm. What is the scale factor k?", einheit: "", wert: 4, dann: () => strecken($("z3"), { ...Z3, text: { ZA: "2 cm", AA: "6 cm", ZA2: "8 cm" } }),
  ok: "From Z to A′ it is 2 + 6 = 8 cm. So k = 8 ÷ 2 = 4. You always measure from Z, for the new length too.",
  fehler: [{ wert: 3, text: "You worked out 6 ÷ 2. But the 6 cm is only the piece from A to A′. When you drew dilations, you measured every length from Z, the new one too. How far is it from Z to A′?" }, { wert: 8, text: "8 cm is the distance from Z to A′. How many times as long is it as the distance from Z to A?" }, { wert: .25, text: "You divided old by new. The figure gets bigger, so k has to be greater than 1." }, { wert: 12, text: "You multiplied. We want to know how many times as long ZA′ is as ZA." }],
  sonst: "How far is it from Z to A′? And how far from Z to A?", hilfen: ["You measure both lengths from Z. From Z to A it is 2 cm.", "From Z to A′ it is 2 + 6 = 8 cm.", "8 ÷ 2 = 4."] });
const BAU = [
  ["Draw Z and a triangle.", "Take graph paper. Put Z on a grid crossing near the bottom left. Leave room to the right and above: 15 squares to the right, 9 up. From Z go 4 squares right and 1 up: that is A. B is 3 squares to the right of A, C is 3 squares above A. Connect A, B and C."],
  ["Draw a long line from Z through A.", "The line has to go far past A. The new point A′ will be on it later."],
  ["Measure from Z to A. Multiply the length by 2.", "We are enlarging with k = 2. Put the ruler at Z, not at A. Mark A′ on the line, twice as far from Z as A is."],
  ["Do the same for B and C.", "Draw a line from Z through the point, measure from Z, multiply by 2, mark it."],
  ["Connect A′, B′ and C′.", "The big triangle is done. We write △ABC ~ △A′B′C′. The sign ~ means “is similar to,” and matching corners come in the same order. Now compare: side A′B′ goes in the same direction as AB. They are parallel."]];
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
aufgabe($("a-bau"), { frage: "Check your drawing, counting 2 squares as 1 cm: how long is line segment A′B′?", einheit: "cm", wert: 3, tol: .2,
  ok: "AB is 3 squares long, which counts as 1.5 cm. A′B′ is twice as long: 3 cm. You only measured from Z, and still this side got multiplied by 2.",
  fehler: [{ wert: 1.5, tol: .15, text: "1.5 cm is the old line segment AB. We want the new line segment A′B′." }, { wert: 6, tol: .15, text: "6 squares is right. But here one square counts as only half a centimeter." }, { wert: 4.5, tol: .15, text: "Could it be that you measured from A when you marked the points? Always measure from Z." }],
  sonst: "Check A′: it is 8 squares to the right of Z and 2 squares above it.", hilfen: ["No drawing? Count in the picture. AB is 3 squares long. Two squares count as 1 cm.", "3 squares count as 1.5 cm. With k = 2 the segment gets twice as long.", "1.5 · 2 = 3."] });
bauen(0);
const TM = { b: "30 cm", h: "70 cm", B: "90 cm", H: "210 cm" }, S2 = { b: 5, h: 3.4, k: 2, form: "rechteck", flaeche: true, hoch: 260 };
raster($("f1"), { text: TM }); paar($("f2"), { ...S2, text: { b: "3 tubes", B: "? tubes" }, p: ["Lengths", "· 2"] }); flaechenregel($("f3"));
aufgabe($("a-f1"), { frage: "You want to cover the whole new door with dog doors. How many do you need?", einheit: "doors", wert: 9, dann: () => bewegung($("f1"), 3900, t => {
    const alle = [0, 1, 2].flatMap(r => [0, 1, 2].map(s => [s, r])), f = i => weich(t, 400 + i * 340, 700); raster($("f1"), { kacheln: alle.filter((_, i) => f(i) === 1), text: TM });
    alle.forEach(([s, r], i) => { const u = f(i); if (!u || u === 1) return; const [x, y] = misch([150, 385], [400 + (s + .5) * 46.5, 385 - r * 108.5], u); $("f1").append(tuer(x, y, 46.5, 108.5, ORANGE)); });
  }),
  ok: "3 side by side and 3 on top of each other: 3 · 3 = 9. The height is only 3 times as long. But the area is 9 times as big, because it grows in two directions. ",
  fehler: [{ wert: 3, text: "3 dog doors make only one row. How many rows do you need?" }, { wert: 6, text: "You worked out 3 + 3. But there are 3 rows with 3 dog doors each." }],
  sonst: "How many fit side by side? And how many rows do you need on top of each other?", hilfen: ["3 dog doors fit side by side, because 3 · 30 cm = 90 cm.", "There are 3 rows on top of each other, because 3 · 70 cm = 210 cm.", "3 rows with 3 dog doors each: 3 · 3 = 9."] });
aufgabe($("a-f2"), { frage: "How many tubes do you need for the new sign?", einheit: "tubes", wert: 12, dann: () => paar($("f2"), { ...S2, viertel: true, text: { b: "3 tubes", B: "12 tubes" }, p: ["Lengths", "· 2"] }),
  ok: "The old sign fits 2 times side by side and 2 times on top of each other, so 4 times in all. 3 · 4 = 12.",
  fehler: [{ wert: 6, text: "You multiplied by 2. That works for lengths. But the paint depends on the area. How many times does the old sign fit into the new one?" }, { wert: 4, text: "The old sign fits in 4 times. For each of those you need 3 tubes." }, { wert: 5, text: "You added 2. How many times does the old sign fit into the new one?" }, { wert: 36, text: "Only the scale factor gets squared: 2 · 2. You count the 3 tubes only once." }],
  sonst: "How many times does the old sign fit into the new one?", hilfen: ["This is how the old signs fit into the new one:" + VIER + "2 side by side and 2 on top of each other.", "2 · 2 = 4. The area is 4 times as big.", "3 tubes for each one: 3 · 4 = 12."] });
function futter(n = 0, L = "? liters") {
  const add = leeren($("f4"), 404), m = 62, y0 = 334, kiste = (x0, a, b, c, l, f, deck = 1) => {
    const P = (x, y, z) => [x0 + (a + x * l + (c + z * l) * .36) * m, y0 - (b + y * l + (c + z * l) * .36) * m], F = (ps, i) => add(el("polygon", { points: punkte(ps.map(p => P(...p))), fill: f ? f[i] : "none", "fill-opacity": deck, stroke: f && deck === 1 ? "#24221f" : NEU, "stroke-width": f && deck === 1 ? 3 : 5, "stroke-linejoin": "round" }));
    if (deck < 1) for (const e of [[0, 0, 0], [1, 0, 1], [0, 1, 1]]) add(linie(P(0, 0, 1), P(...e), { stroke: NEU, "stroke-width": 3, "stroke-dasharray": "9 8" }));
    F([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], 0); F([[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], 1); F([[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]], 2); };
  const HOLZ = ["#e8a262", "#f6d3b0", "#c97a38"]; kiste(56, 0, 0, 0, 1, HOLZ); add(schrift([100, y0 + 36], "2 liters", "t-klein")); pfeilchen(add, 190, 330, 240, "Lengths", "times 3");
  if (n < 27) kiste(390, 0, 0, 0, 3, [NEU, NEU, NEU], .08); let i = 0; for (let b = 0; b < 3; b++) for (let c = 2; c >= 0; c--) for (let a = 0; a < 3; a++) if (i++ < n) kiste(390, a, b, c, 1, HOLZ);
  if (n) kiste(390, 0, 0, 0, 3, null); add(schrift([486, y0 + 36], L, /\?/.test(L) ? "t-z" : "t-gross")); if (n) add(schrift([190, 142], n === 1 ? "1 small box" : `${n} small boxes`, "t-klein"));
}
futter();
aufgabe($("a-f4"), { frage: "Step 1 of 2: How many small boxes together are as big as the big one?", einheit: "boxes", wert: 27, offen: true, dann: () => { bewegung($("f4"), 4300, t => futter(Math.min(27, Math.max(0, Math.floor((t - 200) / 140))))); weiterFutter(); },
  ok: "3 side by side, 3 from front to back and 3 on top of each other: 3 · 3 · 3 = 27.",
  fehler: [{ wert: 3, text: "3 small boxes are only one row. There are more behind them and on top of them." }, { wert: 9, text: "9 small boxes are only one layer. How many layers are there on top of each other?" }, { wert: 6, text: "You worked out 3 + 3. One layer has 3 rows of 3 boxes. Then there are the layers on top." }, { wert: 18, text: "That is only 2 layers. But the big box is 3 layers tall." }, { wert: 54, text: "54 is already the number of liters. This step asks for the number of small boxes first." }],
  sonst: "How many small boxes are in the bottom layer? And how many layers are there?", hilfen: ["There are 3 small boxes in one row.", "3 rows, one behind the other, make one layer: 3 · 3 = 9.", "3 layers on top of each other: 9 · 3 = 27."] });
function weiterFutter() {
  aufgabe($("a-f5"), { frage: "Step 2 of 2: Each small box holds 2 liters. How many liters does the big one hold?", einheit: "liters", wert: 54, dann: () => { futter(27, "54 liters"); $("volumen-merke").hidden = false; },
    ok: "27 · 2 = 54. The lengths are only 3 times as long. But the box holds 27 times as much, because it grows in three directions.",
    fehler: [{ wert: 6, text: "You multiplied by 3. That works for lengths. But 27 small boxes fit in the big one." }, { wert: 18, text: "You multiplied by 9. That is only one layer. There are 27 small boxes." }, { wert: 27, text: "27 is the number of small boxes. Each one holds 2 liters." }, { wert: 29, text: "You added 2. Each of the 27 boxes holds 2 liters, so multiply by 2." }, { wert: 216, text: "Only the scale factor is used three times: 3 · 3 · 3. You multiply by the 2 liters just once." }],
    sonst: "Each of the 27 small boxes holds 2 liters.", hilfen: ["27 small boxes with 2 liters each.", "27 · 2 = 54."] });
}
zimmerplan($("m1"), "?");
aufgabe($("a-m1"), { frage: "On the plan, the bottom wall is 7 cm long. How many centimeters long is it in real life?", einheit: "cm", wert: 350, dann: () => zimmerplan($("m1"), "350 cm"),
  ok: "7 · 50 = 350. That is 3.5 m. So the real room is the plan enlarged with k = 50.",
  fehler: [{ wert: 3.5, text: "3.5 m is right. But this question asks for centimeters." }, { wert: 57, text: "You added 50. Every single centimeter on the plan is 50 cm in real life." }, { wert: .14, tol: .005, text: "You divided. But in real life the wall is much longer than on the plan." }, { wert: 50, text: "50 cm goes with 1 cm on the plan. But the wall is 7 cm long there." }],
  sonst: "1 cm on the plan is 50 cm in real life. So how much is 7 cm on the plan?", hilfen: ["1 cm on the plan is 50 cm in real life.", "2 cm on the plan is 100 cm in real life.", "7 cm on the plan: 7 · 50 = 350."] });
const PLAN = [["vor", true], ["rueck", true], ["klein"], ["ab"], ["flaeche"]], GROSS = [1.5, 2, 2.5, 3, 4];
let richtig = 0, nr = 0, fig = {};
const sauber = (alle, l) => alle.filter((f, i) => Math.abs(f.wert - l) > .02 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6)).map(f => ({ ...f, tol: .006 }));
function neueAufgabe(art) {
  const z = n => zahl(n, 3), w = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  if (art === "ab") {
    const k = wuerfel([2, 3, 4]), za = w(2, 6); let zb; do zb = w(3, 8); while (zb === za || zb > za * 1.7 || zb < za * .8);
    const l = zb * k, aa = za * (k - 1), g = 33 * Math.PI / 180;
    return { l, einheit: "cm", frage: "How long is line segment ZB′?", geg: "The blue segment is the orange one, enlarged from the point Z. All lengths are in cm.", alt: `Dilation from Z. From Z to A it is ${z(za)}, from A to A prime ${z(aa)}, from Z to B ${z(zb)}. We want the length from Z to B prime.`,
      mal: x => strecken($("s7"), { za, ecken: [[zb * Math.cos(g), zb * Math.sin(g)]], k, text: { ZA: z(za), AA: z(aa), ZB: z(zb), ZB2: x } }), ok: `From Z to A′ it is ${z(za)} + ${z(aa)} = ${z(za * k)}. So k = ${z(za * k)} ÷ ${z(za)} = ${z(k)}. And ${z(zb)} · ${z(k)} = ${z(l)}.`,
      hilfen: [`Start with k. Measure both lengths from Z: from Z to A′ it is ${z(za)} + ${z(aa)} = ${z(za * k)}.`, `k = ${z(za * k)} ÷ ${z(za)} = ${z(k)}.`, `${z(zb)} · ${z(k)} = ${z(l)}.`],
      fehler: [{ wert: zb * (k - 1), text: `You calculated with ${z(aa)} ÷ ${z(za)}. But the ${z(aa)} cm only starts at A. Measure both lengths from Z.` }, { wert: zb + aa, text: `You added ${z(aa)}. Find the scale factor first and then multiply.` }, { wert: k, text: "That is the scale factor. We want the length from Z to B′." }], sonst: "Find the scale factor first. To do that, measure both lengths from Z." };
  }
  const form = wuerfel(Object.keys(FORMEN));
  if (art === "flaeche") {
    const k = wuerfel([3, 4, 5]), f = w(2, 12), l = f * k * k;
    return { l, einheit: "cm²", frage: "What is the area of the new figure?", geg: `All lengths are multiplied by ${z(k)}. Before, the area is ${z(f)} cm².`, alt: `A figure is enlarged, with all lengths times ${z(k)}. Before, the area is ${z(f)} square centimeters. We want the new area.`,
      mal: x => paar($("s7"), { b: 5, h: 4, k, form, flaeche: true, text: { b: z(f) + " cm²", B: x === "x" ? "?" : x + " cm²" }, p: ["Lengths", "· " + z(k)] }), ok: `Area grows by a factor of k²: ${z(k)} · ${z(k)} = ${z(k * k)}. And ${z(f)} · ${z(k * k)} = ${z(l)}.`,
      hilfen: ["Area grows in two directions. That is why you multiply by k twice.", `${z(k)} · ${z(k)} = ${z(k * k)}. The area is ${z(k * k)} times as big.`, `${z(f)} · ${z(k * k)} = ${z(l)}.`],
      fehler: [{ wert: f * k, text: `You multiplied by ${z(k)} only once. That works for lengths. Area grows in two directions.` }, { wert: k * k, text: `${z(k * k)} times as big is right. How many cm² is that?` }, { wert: f * 2 * k, text: `You worked out ${z(k)} + ${z(k)}. What you need is ${z(k)} · ${z(k)}.` }, { wert: f * f * k * k, text: "Only the scale factor gets squared, not the area." }, { wert: f + k * k, text: `The area gets ${z(k * k)} times as big. So multiply, don’t add.` }], sonst: "How many times does the old figure fit side by side and how many times on top of each other?" };
  }
  const k = art === "klein" ? wuerfel([.5, .25, .2]) : wuerfel(GROSS), teiler = art === "klein" ? 1 / k : k % 1 ? 2 : 1; let b, h;
  do { b = teiler * w(1, art === "klein" ? 5 : 5) ; h = teiler * w(1, 5); if (teiler === 1) { b++; h++; } } while (b === h || b / h > 2.2 || h / b > 2.2 || b < 2 || h < 2 || (art === "rueck" && h === k) || b * k - b === k);
  const B = b * k, H = h * k, rueck = art === "rueck", l = rueck ? h : H, groesser = k > 1;
  return { l, einheit: "cm", frage: rueck ? "How tall is the figure before? (x)" : "How tall is the figure after? (x)", geg: `The figure is ${groesser ? "enlarged" : "shrunk"} and not distorted. All lengths are in cm.`,
    alt: `A figure before and after. Width before ${z(b)}, after ${z(B)}. ` + (rueck ? `Height after ${z(H)}. The height before is called x.` : `Height before ${z(h)}. The height after is called x.`),
    mal: x => paar($("s7"), { b, h, k, form, text: { b: z(b), B: z(B), h: rueck ? x : z(h), H: rueck ? z(H) : x } }),
    malK: () => paar($("s7"), { b, h, k, form, text: { b: z(b), B: z(B) }, p: ["· ?"] }),
    malX: x => paar($("s7"), { b, h, k, form, text: { b: z(b), B: z(B), h: rueck ? x : z(h), H: rueck ? z(H) : x }, p: ["· " + z(k)] }),
    kOk: `${z(B)} ÷ ${z(b)} = ${z(k)}.`, k, kHilfen: ["You know the width before and after. Divide new by old.", `The new width is ${z(B)} cm, the old one is ${z(b)} cm.`, `${z(B)} ÷ ${z(b)} = ${z(k)}.`],
    kFehler: sauber([{ wert: B - b, text: `${z(Math.abs(B - b))} cm is the difference. The question is: how many times as long?` }, { wert: b / B, text: "You divided old by new. Divide new by old." }], k),
    ok: `k = ${z(B)} ÷ ${z(b)} = ${z(k)}. And ` + (rueck ? `dividing to go backward: ${z(H)} ÷ ${z(k)} = ${z(h)}.` : `${z(h)} · ${z(k)} = ${z(H)}.`),
    ok2: rueck ? `To go backward, you divide: ${z(H)} ÷ ${z(k)} = ${z(h)}.` : `${z(h)} · ${z(k)} = ${z(H)}.`,
    hilfen2: rueck ? [`We want the height from before. It was multiplied by ${z(k)}. To go backward, you divide.`, `${z(H)} ÷ ${z(k)} = ${z(h)}.`] : [`You multiply all lengths by ${z(k)}, the height too.`, `${z(h)} · ${z(k)} = ${z(H)}.`],
    hilfen: [`Start with k. You know both lengths for the width: new ${z(B)}, old ${z(b)}.`, `k = ${z(B)} ÷ ${z(b)} = ${z(k)}.`, rueck ? `To go backward, you divide: ${z(H)} ÷ ${z(k)} = ${z(h)}.` : `${z(h)} · ${z(k)} = ${z(H)}.`],
    fehler: rueck ? [{ wert: H - (B - b), text: `You subtracted ${z(B - b)}. Then the old figure would have a different shape. Divide by the scale factor.` }, { wert: H * k, text: "You multiplied. But the figure was smaller before. To go backward, you divide." }, { wert: k, text: "That is the scale factor. We want the height." }]
      : [{ wert: h + B - b, text: groesser ? `You added ${z(B - b)}. That distorts the figure. Multiply, using the same number as for the width.` : `You subtracted ${z(b - B)}. That distorts the figure. Multiply, using the same number as for the width.` }, { wert: h / k, text: groesser ? "You divided. But the figure gets bigger." : `Then the figure would be taller than before. But it gets smaller. For k, divide new by old: ${z(B)} ÷ ${z(b)}.` }, { wert: k, text: "That is the scale factor. We want the height." }],
    sonst: "Find the scale factor first: new width divided by old width." };
}
function ueben() {
  const [art, gefuehrt] = PLAN[nr] || [wuerfel(["vor", "rueck", "klein", "ab", "flaeche"])], vorher = $("s7").getAttribute("aria-label"); let a; nr++;
  do a = neueAufgabe(art); while (a.alt === vorher);
  gefuehrt ? a.malK() : a.mal("x"); $("s7").setAttribute("aria-label", a.alt); $("ueb-gegeben").textContent = a.geg; $("ueb-neu").classList.remove("haupt");
  const lang = () => {
    const hilfen = gefuehrt ? a.hilfen2 : a.hilfen; fig = { l: a.l };
    aufgabe($("a-ueben"), { frage: a.frage, einheit: a.einheit, offen: true, wert: a.l, tol: .006, ok: gefuehrt ? a.ok2 : a.ok, hilfen, fehler: sauber(a.fehler, a.l), sonst: a.sonst, dann: (versuche, stufe) => {
      (gefuehrt ? a.malX : a.mal)(zahl(a.l, 3));
      if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
    } });
  };
  if (!gefuehrt) return lang();
  fig = { l: a.k };
  aufgabe($("a-ueben"), { offen: true, frage: "First: the new width is how many times as long as the old one?", einheit: "times", wert: a.k, tol: .006, ok: a.kOk, hilfen: a.kHilfen, fehler: a.kFehler, sonst: "Divide the new width by the old one.",
    dann: () => { $("ueb-gegeben").innerHTML = `<strong>Correct.</strong> The scale factor is k = ${zahl(a.k)}. ${a.geg}`; a.malX("x"); lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.l;
const E1 = { b: 60, h: 80, k: .25 };
for (const i of ["e1", "e2"]) paar($(i), { ...E1, text: { b: "60 cm", h: "80 cm", B: "15 cm", H: "?" }, hoch: 260 });
erwisch([["The poster is 60 cm wide. The small picture should be 15 cm wide.", "This line is right. The picture shows it, too."], ["15 cm is 45 cm less than 60 cm.", "This line is right: 60 − 45 = 15. Look at what he does with it next."], ["So the height has to be 45 cm smaller, too.", null], ["80 − 45 = 35. The small picture will be 35 cm tall.", "35 cm is wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "So I also have to multiply the height by 0.25, because 60 · 0.25 = 15.", 4: "" }, tipp: "When does a figure keep its shape without getting distorted?", ok: "Subtracting 45 cm from both sides distorts the picture, just like adding the same amount to both. The dog would be very skinny." });
aufgabe($("a-erwisch"), { frage: "The height of the small picture:", einheit: "cm", wert: 20, dann: () => paar($("e2"), { ...E1, text: { b: "60 cm", h: "80 cm", B: "15 cm", H: "20 cm" }, p: ["· 0.25"], hoch: 260 }),
  ok: "k = 15 ÷ 60 = 0.25. And 80 · 0.25 = 20.",
  fehler: [{ wert: 35, text: "That is his answer. He subtracted 45 cm from both. Multiply by the same number instead." }, { wert: 320, text: "You multiplied by 4. But the picture gets smaller." }, { wert: .25, text: "That is the scale factor. We want the height." }, { wert: 11.25, tol: .06, text: "You mixed up 60 and 80. Divide the two widths: 15 ÷ 60." }],
  sonst: "Find the scale factor first: new width divided by old width.", hilfen: ["You know the width both times: new 15 cm, old 60 cm.", "k = 15 ÷ 60 = 0.25. That is one fourth.", "80 · 0.25 = 20."] });
szeneOffen();
nachHilfe("a-neu", { seite: "links" });
nachAntwort("a-f1", { satz: "“9 dog doors. Then I can pick which one I get stuck in.”" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“In my picture the dog was as skinny as his leash.”" });
starten();

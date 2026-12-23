"use strict";
/* Lektion Pythagoras: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js.
   Farben durchgehend: Boden orange, Wand lila, Leiter (Hypotenuse) blau. */
const FARBE = ["var(--klein)", "var(--z)", "var(--gross)"], TON = ["t-klein", "t-z", "t-gross"];

/* ---------- Zeichnungen ---------- */
/* Haus mit Dachrinne in 4 m Höhe. fuss = Abstand der Leiter von der Wand, laenge = Leiter. text: { boden, wand, leiter } */
const HAUS = { m: 68, wand: 470, boden: 385 };
function haus(svg, { fuss = 3, laenge = 4, text = {}, liegt = false }) {
  const { m, wand, boden } = HAUS, rinne = boden - 4 * m;
  svg.setAttribute("viewBox", "0 0 720 470"); svg.replaceChildren();
  const add = e => (svg.append(e), e);
  add(el("rect", { width: 720, height: boden, fill: "#cdeafc" })); add(el("rect", { y: boden, width: 720, height: 90, fill: "#8cc36c" }));
  add(el("rect", { x: wand, y: rinne, width: 250, height: 4 * m, fill: "#f3e3c3" }));
  add(el("path", { d: `M${wand - 6} ${rinne}L${wand + 60} 30H720V${rinne}Z`, fill: "#b5532f" }));
  add(el("rect", { x: wand + 90, y: rinne + 60, width: 70, height: 70, fill: "#7fb2d6", stroke: "#fff", "stroke-width": 6 }));
  add(el("rect", { x: wand - 9, y: rinne - 5, width: 16, height: 12, rx: 5, fill: "#5d6470" }));
  add(el("ellipse", { cx: wand - 88, cy: boden + 2, rx: 84, ry: 11, fill: "#7a4b2a" }));
  [["#d6402b", 0], ["#f7c600", 1], ["#d6402b", 2], ["#ffffff", 3], ["#f7c600", 4]].forEach(([f, i]) => { const x = wand - 156 + i * 34; add(linie([x, boden], [x, boden - 20], { stroke: "#2f7d46", "stroke-width": 4 })); add(el("circle", { cx: x, cy: boden - 24, r: 8, fill: f })); });
  const F = [wand - fuss * m, boden]; let S;
  if (liegt) S = [F[0] - laenge * m * .62, boden - 6];
  else if (laenge * laenge <= fuss * fuss + 16.001) S = [wand, boden - Math.sqrt(Math.max(0, laenge * laenge - fuss * fuss)) * m];
  else { const c = Math.hypot(fuss, 4); S = [F[0] + fuss / c * laenge * m, boden - 4 / c * laenge * m]; }
  const l = Math.hypot(S[0] - F[0], S[1] - F[1]), r = [(S[0] - F[0]) / l, (S[1] - F[1]) / l], n = [-r[1] * 9, r[0] * 9];
  const g = add(el("g", { stroke: "#1259a8", "stroke-width": 6 }));
  for (const v of [1, -1]) g.append(linie([F[0] + n[0] * v, F[1] + n[1] * v], [S[0] + n[0] * v, S[1] + n[1] * v], {}));
  for (let d = 20; d < l - 8; d += 24) g.append(linie([F[0] + r[0] * d + n[0], F[1] + r[1] * d + n[1]], [F[0] + r[0] * d - n[0], F[1] + r[1] * d - n[1]], { "stroke-width": 4 }));
  const t = (x, y, s, f, a) => { const e = schrift([x, y], s, "", a); e.style.fill = f; e.style.stroke = "#fff"; add(e); };
  if (text.boden) { add(linie([F[0], 415], [wand, 415], { stroke: "#24221f", "stroke-width": 2 })); for (const x of [F[0], wand]) add(linie([x, 405], [x, 425], { stroke: "#24221f", "stroke-width": 2 })); t((F[0] + wand) / 2, 452, text.boden, "#b84a00"); }
  if (text.wand) { add(linie([wand + 26, rinne], [wand + 26, boden], { stroke: "#24221f", "stroke-width": 2 })); for (const y of [rinne, boden]) add(linie([wand + 16, y], [wand + 36, y], { stroke: "#24221f", "stroke-width": 2 })); t(wand + 74, boden - 60, text.wand, "#8a1660"); }
  if (text.leiter) t((F[0] + S[0]) / 2 - 58, (F[1] + S[1]) / 2 - 22, text.leiter, "#1259a8");
  return { F, S };
}

/* Dreieck mit Quadraten an den Seiten. a = Boden, b = Wand, winkel zwischen beiden. zeig: Text je Quadrat, null = Quadrat fehlt */
function quadrate(svg, { a = 3, b = 4, winkel = 90, zeig = ["", "", ""], fest = false, seiten: sText = [] }) {
  const w = winkel * Math.PI / 180, R = [0, 0], F = [-a, 0], T = [b * Math.cos(Math.PI - w), b * Math.sin(Math.PI - w)];
  const quad = (p, q) => { const d = [q[0] - p[0], q[1] - p[1]], n = [-d[1], d[0]]; return [p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]]; };
  const Q = [quad(R, F), quad(T, R), quad(F, T)];
  const alle = fest ? [[-7.1, -3.1], [5.6, 8.6]] : [F, T, R, ...Q.flat()], u = fest ? 38 : 42;
  const x0 = Math.min(...alle.map(p => p[0])), x1 = Math.max(...alle.map(p => p[0])), y0 = Math.min(...alle.map(p => p[1])), y1 = Math.max(...alle.map(p => p[1]));
  const H = (y1 - y0) * u + 24, px = p => [360 + (p[0] - (x0 + x1) / 2) * u, H / 2 - (p[1] - (y0 + y1) / 2) * u];
  svg.setAttribute("viewBox", `0 0 720 ${Math.round(H)}`); svg.replaceChildren();
  const add = e => (svg.append(e), e), misch = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  Q.forEach((q, i) => {
    if (zeig[i] === null) return;
    const e = q.map(px), k = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
    add(el("polygon", { points: punkte(e), fill: FARBE[i], "fill-opacity": .18, stroke: FARBE[i], "stroke-width": 4 }));
    if (Math.abs(k - Math.round(k)) < .001) for (let j = 1; j < k - .5; j++) {
      add(linie(misch(e[0], e[1], j / k), misch(e[3], e[2], j / k), { stroke: FARBE[i], "stroke-width": 1.5, opacity: .7 })); add(linie(misch(e[0], e[3], j / k), misch(e[1], e[2], j / k), { stroke: FARBE[i], "stroke-width": 1.5, opacity: .7 }));
    }
  });
  add(el("polygon", { points: punkte([R, F, T].map(px)), fill: "var(--papier)", stroke: "var(--text)", "stroke-width": 5, "stroke-linejoin": "round" }));
  winkelzeichen(add, px(R), px(F), px(T), winkel === 90);
  Q.forEach((q, i) => { if (zeig[i]) { const e = schrift(misch(px(q[0]), px(q[2]), .5), zeig[i], TON[i]); e.style.fontSize = "44px"; add(e); } });
  const M = px([(F[0] + T[0]) / 3, T[1] / 3]);
  [[R, F], [T, R], [F, T]].forEach(([p, q], i) => { if (sText[i]) { const o = misch(px(p), px(q), .5), s = misch(o, M, i === 2 ? .2 : .36); add(schrift(s, sText[i], TON[i])); } });
  return Q.map(q => q.map(px));
}

/* Die Kästchen der beiden kleinen Quadrate wandern in das blaue und füllen es genau aus. */
let fuellLauf = 0;
function fuellen(svg) {
  const lauf = ++fuellLauf, E = quadrate(svg, { zeig: ["9", "16", null], seiten: LEITER }), blau = E[2], n = 5; const fuenf = svg.lastElementChild;
  const add = e => (svg.append(e), e);
  add(el("polygon", { points: punkte(blau), fill: "var(--papier)", stroke: FARBE[2], "stroke-width": 4 }));
  const feld = (e, k, s, z) => { const u = [(e[1][0] - e[0][0]) / k, (e[1][1] - e[0][1]) / k], v = [(e[3][0] - e[0][0]) / k, (e[3][1] - e[0][1]) / k];
    return { x: e[0][0] + (s + .5) * u[0] + (z + .5) * v[0], y: e[0][1] + (s + .5) * u[1] + (z + .5) * v[1], w: Math.atan2(u[1], u[0]) * 180 / Math.PI, g: Math.hypot(...u) }; };
  const ziele = [[], []]; for (let z = 0; z < n; z++) for (let s = 0; s < n; s++) ziele[z < 3 && s < 3 ? 0 : 1].push([s, z]);
  const steine = [];
  [3, 4].forEach((k, i) => { for (let j = 0; j < k * k; j++) {
    const von = feld(E[i], k, j % k, Math.floor(j / k)), nach = feld(blau, n, ...ziele[i][j]), d = ((nach.w - von.w + 45) % 90 + 90) % 90 - 45;
    steine.push({ von, nach, d, start: i ? 1700 + j * 95 : 500 + j * 95, e: add(el("rect", { x: -von.g / 2, y: -von.g / 2, width: von.g, height: von.g, fill: FARBE[i], "fill-opacity": .42, stroke: FARBE[i], "stroke-width": 2 })) });
  } });
  const mitte = [(blau[0][0] + blau[2][0]) / 2, (blau[0][1] + blau[2][1]) / 2], summe = add(schrift(mitte, "", TON[2])); summe.style.fontSize = "44px"; svg.append(fuenf);
  const zeichne = t => { let da = 0; for (const s of steine) {
    const r = Math.min(Math.max((t - s.start) / 750, 0), 1), u = r * r * (3 - 2 * r); if (r === 1) da++;
    s.e.setAttribute("transform", `translate(${s.von.x + (s.nach.x - s.von.x) * u} ${s.von.y + (s.nach.y - s.von.y) * u}) rotate(${s.von.w + s.d * u})`);
  } summe.textContent = da || ""; return da === steine.length; };
  if (ruhig) return void zeichne(1e6);
  zeichne(0); const t0 = performance.now(); (function s(t) { if (lauf === fuellLauf && !zeichne(t - t0)) requestAnimationFrame(s); })(t0);
}
function winkelzeichen(add, R, P, Q, recht, r = 30) {
  const e = p => { const l = Math.hypot(p[0] - R[0], p[1] - R[1]); return [(p[0] - R[0]) / l * r, (p[1] - R[1]) / l * r]; }, a = e(P), b = e(Q);
  if (recht) { add(el("path", { d: `M${R[0] + a[0]} ${R[1] + a[1]}L${R[0] + a[0] + b[0]} ${R[1] + a[1] + b[1]}L${R[0] + b[0]} ${R[1] + b[1]}`, fill: "none", stroke: "var(--text)", "stroke-width": 3 })); return; }
  const s = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0;
  add(el("path", { d: `M${R[0] + a[0]} ${R[1] + a[1]}A${r} ${r} 0 0 ${s} ${R[0] + b[0]} ${R[1] + b[1]}`, fill: "none", stroke: "var(--text)", "stroke-width": 3 }));
}

/* Vier gleiche Dreiecke im Rahmen 7 × 7. Links bleiben sie in den Ecken, rechts rutschen sie (u von 0 bis 1). */
function umlegen(svg, u) {
  const s = 43, o = 8; svg.setAttribute("viewBox", "0 0 720 362"); svg.replaceChildren();
  const add = e => svg.append(e);
  [[24, 0], [395, u]].forEach(([x, v], j) => {
    const p = q => [x + q[0] * s, o + q[1] * s], poly = (ps, f, op) => add(el("polygon", { points: punkte(ps.map(p)), fill: f, "fill-opacity": op }));
    add(el("rect", { x, y: o, width: 7 * s, height: 7 * s, fill: "var(--papier)" }));
    if (v < .02) poly([[3, 0], [7, 3], [4, 7], [0, 4]], "var(--gross)", .35);
    if (v > .98) { poly([[3, 0], [7, 0], [7, 4], [3, 4]], "var(--z)", .35); poly([[0, 4], [3, 4], [3, 7], [0, 7]], "var(--klein)", .4); }
    for (const [d, [vx, vy]] of [[[[0, 0], [3, 0], [0, 4]], [0, 0]], [[[7, 0], [7, 3], [3, 0]], [0, 4]], [[[7, 7], [4, 7], [7, 3]], [-4, -3]], [[[0, 7], [0, 4], [4, 7]], [3, 0]]])
      add(el("polygon", { points: punkte(d.map(q => p([q[0] + vx * v, q[1] + vy * v]))), fill: "var(--linie)", stroke: "var(--text)", "stroke-width": 3, "stroke-linejoin": "round" }));
    add(el("rect", { x, y: o, width: 7 * s, height: 7 * s, fill: "none", stroke: "var(--text)", "stroke-width": 5 }));
    add(schrift([x + 3.5 * s, 345], j ? "nachher" : "vorher"));
  });
}

/* Ein rechtwinkliges Dreieck, beliebig gedreht. text: [Kathete a, Kathete b, Hypotenuse]; ecken: Namen an [rechter Winkel, Ende a, Ende b] */
function dreieck(svg, { a, b, dreh = 0, spiegel = false, winkel = 90, zeichen = true, text = [], ecken = [], farbig = true, quad = null, quadText = "", hoehe = 380 }) {
  const g = dreh * Math.PI / 180, w = winkel * Math.PI / 180, um = (x, y) => { if (spiegel) x = -x; return [x * Math.cos(g) - y * Math.sin(g), x * Math.sin(g) + y * Math.cos(g)]; };
  const roh = [um(0, 0), um(a, 0), um(b * Math.cos(w), -b * Math.sin(w))];
  // quad: Quadrat an Seite 0, 1 oder 2, nach außen
  let q4 = null; if (quad !== null) { const [p, q, o] = [[0, 1, 2], [0, 2, 1], [1, 2, 0]][quad].map(i => roh[i]), v = [q[0] - p[0], q[1] - p[1]]; let n = [-v[1], v[0]]; if ((o[0] - p[0]) * n[0] + (o[1] - p[1]) * n[1] > 0) n = n.map(z => -z); q4 = [p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]]; }
  const alle = [...roh, ...(q4 || [])], xs = alle.map(p => p[0]), ys = alle.map(p => p[1]);
  const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, m = Math.min(430 / (Math.max(...xs) - Math.min(...xs)), (hoehe - 130) / (Math.max(...ys) - Math.min(...ys)));
  const px = p => [360 + (p[0] - mx) * m, hoehe / 2 + (p[1] - my) * m], [R, A, B] = roh.map(px), M = [(R[0] + A[0] + B[0]) / 3, (R[1] + A[1] + B[1]) / 3];
  svg.setAttribute("viewBox", `0 0 720 ${hoehe}`); svg.replaceChildren(); const add = e => svg.append(e);
  add(el("polygon", { points: punkte([R, A, B]), fill: "var(--gross)", opacity: .08 }));
  if (q4) { const e = q4.map(px), f = farbig ? FARBE[quad] : "var(--gross)"; add(el("polygon", { points: punkte(e), fill: f, "fill-opacity": .12, stroke: f, "stroke-width": 3, "stroke-dasharray": "9 8" })); if (quadText) add(schrift([(e[0][0] + e[2][0]) / 2, (e[0][1] + e[2][1]) / 2], quadText, farbig ? TON[quad] : "t-gross")); }
  if (zeichen) winkelzeichen(add, R, A, B, winkel === 90, Math.min(34, Math.hypot(A[0] - R[0], A[1] - R[1]) / 3, Math.hypot(B[0] - R[0], B[1] - R[1]) / 3));
  [[R, A], [R, B], [A, B]].forEach(([p, q], i) => {
    add(linie(p, q, { class: "kante", stroke: farbig ? FARBE[i] : "var(--text)", "stroke-width": 6 }));
    if (!text[i]) return;
    const o = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], l = Math.hypot(q[0] - p[0], q[1] - p[1]); let n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
    if ((o[0] - M[0]) * n[0] + (o[1] - M[1]) * n[1] < 0) n = n.map(v => -v);
    const d = 30 + Math.abs(n[0]) * Math.max(0, String(text[i]).length - 1) * 9; const s = schrift([o[0] + n[0] * d, o[1] + n[1] * d], text[i], farbig ? TON[i] : ""); s.dataset.kante = i; add(s);
  });
  [R, A, B].forEach((p, i) => { if (!ecken[i]) return; const l = Math.hypot(p[0] - M[0], p[1] - M[1]); add(schrift([p[0] + (p[0] - M[0]) / l * 32, p[1] + (p[1] - M[1]) / l * 32], ecken[i])); });
}
/* Rechteckige Wiese von oben. Außen herum oder quer hinüber. */
function wiese(svg, { quer = "?", spar = false }) {
  svg.setAttribute("viewBox", "0 0 720 420"); svg.replaceChildren(); const add = e => svg.append(e), A = [150, 335], C = [570, 335], B = [570, 20];
  add(el("rect", { x: 150, y: 20, width: 420, height: 315, fill: "#8cc36c" })); add(el("path", { d: "M150 20V335H570V20Z", fill: "none", stroke: "#b9a98a", "stroke-width": 16, "stroke-linejoin": "round" }));
  add(linie(A, C, { stroke: "var(--klein)", "stroke-width": 7 })); add(linie(C, B, { stroke: "var(--z)", "stroke-width": 7 })); add(linie(A, B, { stroke: "#1259a8", "stroke-width": 7, "stroke-dasharray": "16 13" }));
  winkelzeichen(add, C, A, B, true, 34);
  const q = schrift([330, 150], quer); q.style.fill = "#1259a8"; q.style.stroke = "#fff"; add(q);
  add(schrift([360, 380], "120 m", "t-klein")); add(schrift([640, 180], "90 m", "t-z")); add(schrift([98, 340], "Start")); add(schrift([632, 32], "Ziel"));
}

/* ---------- Professor ---------- */
const profAnLeiter = (svg, wie = "steht") => { const p = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); p.innerHTML = `<g transform="scale(-.75,.75)">${profBild(wie)}</g>`; svg.append(p); return p; };
/* ---------- Denkblase im Film: erst die Mathefrage, dann sein Denkfehler ---------- */
/* Die Blase ist auch im Dunkelmodus weiß, darum stehen hier feste Farben. bild(g) zeichnet den Inhalt in die Gruppe g */
const denkText = (g, x, y, t, px = 60, f = "#24221f") => { const e = schrift([x, y], t); e.style.cssText = `font-size:${px}px;font-weight:700;fill:${f};stroke:none`; g.append(e); };
const denkBlase = (svg, kasten, bild) => { const g = gedankenblase(e => svg.append(e), kasten); bild(g); return g; };
const denkBlende = (g, von, nach) => g.animate([{ opacity: von }, { opacity: nach }], { duration: von < nach ? 300 : 200, fill: "both" }).finished;
async function denkAblauf(svg, alt, kasten, frage, irrtum) {
  for (const [bild, ms] of [[frage, 2800], [irrtum, 1700]]) { const g = denkBlase(svg, kasten, bild); await denkBlende(g, 0, 1); await warte(ms); if (alt()) return; await denkBlende(g, 1, 0); g.remove(); }
}
const L_KASTEN = { x: 4, y: 6, b: 376, h: 222 }, denkLeiter = (g, a, b) => { // kleine Leiter von a nach b
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), r = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-r[1] * 8, r[0] * 8], q = (d, s) => [a[0] + r[0] * d + n[0] * s, a[1] + r[1] * d + n[1] * s];
  for (const s of [1, -1]) g.append(linie(q(0, s), q(l, s), { stroke: "#1259a8", "stroke-width": 5 })); for (let d = 14; d < l - 5; d += 18) g.append(linie(q(d, 1), q(d, -1), { stroke: "#1259a8", "stroke-width": 4 }));
};
const wieLang = g => { // Mathefrage: 3 m weg von der Wand, 4 m hinauf. Wie lang muss die Leiter sein?
  g.append(linie([150, 168], [240, 168], { stroke: "#b84a00", "stroke-width": 8 }), linie([240, 168], [240, 48], { stroke: "#8a1660", "stroke-width": 8 })); denkLeiter(g, [150, 164], [234, 52]);
  denkText(g, 195, 194, "3 m", 38, "#b84a00"); denkText(g, 294, 110, "4 m", 44, "#8a1660"); denkText(g, 134, 94, "?", 80, "#1259a8");
};
const gleichLang = g => { // sein Denkfehler: Leiter so lang wie die Wand hoch
  denkLeiter(g, [148, 180], [148, 60]); g.append(linie([246, 180], [246, 60], { stroke: "#8a1660", "stroke-width": 10 })); denkText(g, 92, 118, "4 m", 44, "#1259a8"); denkText(g, 197, 118, "=", 60); denkText(g, 298, 118, "4 m", 44, "#8a1660");
};
async function szeneLeiter(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = false; };
  blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen überlegt: Unten steht die Leiter 3 Meter von der Wand weg, oben soll sie 4 Meter hoch reichen. Wie lang muss sie sein? Er denkt: Die Wand ist 4 Meter hoch, also reichen 4 Meter. Ganz an der Wand reicht sie bis zur Dachrinne. Er zieht sie unten aus dem Blumenbeet, da rutscht die Spitze nach unten. Er klettert hinauf, springt und hängt an der Dachrinne. Die Leiter fällt um. Er denkt wieder an seine Frage."></svg>';
  const svg = ziel.firstChild, HAENGT = ort(445, 233), EINARMIG = ["haengt", { arm2: [-150, -110, 1.1] }]; let p; // die Hand an der Rinne ist der Drehpunkt
  const bild = (o, wie) => { const r = haus(svg, o); p = profAnLeiter(svg, wie); return r; };
  const frage = () => denkBlase(svg, { ...L_KASTEN, kopf: [408, 128] }, wieLang);
  if (ruhig) { bild({ fuss: 3, laenge: 4, liegt: true }, EINARMIG); p.style.transform = HAENGT; frage(); sag("„Rechne du bitte. Aber zügig.“"); return fertig(); }
  const lauf2 = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u * u * (3 - 2 * u)); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  bild({ fuss: .12, laenge: 4 }, ["steht", { arm: [40, 150] }]); p.style.transform = ort(400, 388); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, { ...L_KASTEN, kopf: [372, 262] }, wieLang, gleichLang); if (alt()) return;
  sag("„Nur noch raus aus dem Beet …“");
  await lauf2(1300, u => { bild({ fuss: .12 + 2.88 * u, laenge: 4 }, ["steht", { arm: [62, 96], arm2: [40, 88], schritt: -22 * u }]); p.style.transform = ort(400 - 185 * u, 388); }); if (alt()) return;
  await warte(200); if (alt()) return; blase.hidden = true;
  const r = haus(svg, { fuss: 3, laenge: 4 }); p = profAnLeiter(svg);
  await lauf2(1300, u => { profHaltung(p, ["steht", { arm: [80, 118 + 18 * Math.sin(u * 20)], arm2: [76, 118 - 18 * Math.sin(u * 20)], bein1: [40 + 28 * Math.sin(u * 20), -20], bein2: [40 - 28 * Math.sin(u * 20), -20] }]); p.style.transform = ort(r.F[0] - 26 + (r.S[0] - r.F[0] - 30) * u, r.F[1] + (r.S[1] - r.F[1] + 40) * u + Math.sin(u * 40) * 3); }); if (alt()) return;
  profHaltung(p, ["steht", { arm: [150, 176, 1.3], bein1: [34, -14], bein2: [12, -8] }]); sag("„Ein kleines Stück fehlt. Ich hüpfe.“"); await warte(900); if (alt()) return;
  await lauf2(380, u => { p.style.transform = ort(414 + 31 * u, 245 - 12 * u - 26 * Math.sin(Math.PI * u)); }); if (alt()) return;
  bild({ fuss: 3, laenge: 4, liegt: true }, EINARMIG); p.style.transformOrigin = "0 0"; p.style.transform = HAENGT;
  await lauf2(900, u => { const w = Math.sin(u * 14) * 12 * (1 - u), g = w * Math.PI / 180; p.style.transform = ort(463 - 18 * Math.cos(g) - 120 * Math.sin(g), 113 - 18 * Math.sin(g) + 120 * Math.cos(g), w); }); if (alt()) return;
  sag("„Rechne du bitte. Aber zügig.“"); await denkBlende(frage(), 0, 1); await warte(1500); if (!alt()) fertig();
}
function szeneBeet() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "Die 5 Meter lange Leiter reicht bis zur Dachrinne. Professor Daumen ist heruntergeklettert und steht mitten im Blumenbeet." }));
  haus(svg, { fuss: 3, laenge: 5, text: { leiter: "5 m" } }); const p = profAnLeiter(svg, "stolz"); p.style.transform = ort(385, 390);
  $("blase-ende").textContent = "„Die Leiter war richtig. Nur das Beet habe ich vergessen.“"; $("blase-ende").hidden = false;
}

/* ---------- 1 Die Leiter ---------- */
$("laenge").oninput = () => {
  const l = +$("laenge").value, t = $("laenge-text"), genau = Math.abs(l - 5) < .01;
  haus($("l1"), { laenge: l, text: { boden: "3 m", wand: "4 m", leiter: zahl(l) + " m" } });
  t.classList.toggle("gut", genau); $("laenge").setAttribute("aria-valuetext", zahl(l) + " Meter");
  t.textContent = genau ? "5 m. Die Leiter ist länger als die Wand hoch ist, weil sie schräg steht." : l < 5 ? "Zu kurz. Die Leiter kommt nicht bis zur Dachrinne." : "Zu lang. Die Leiter ragt über die Dachrinne hinaus.";
  if (genau) fertigMit($("leiter-1"));
};
$("laenge").oninput();
beimZeigen["leiter-1"] = einmal(filmBuehne($("leiter-1"), szeneLeiter));
haus($("l2"), { laenge: 5, text: { boden: "3 m", wand: "4 m", leiter: "5 m" } });
aufgabe($("a-weg"), { frage: "Eine Ameise startet unten an der Leiter. Sie krabbelt am Boden bis zur Wand und dann die Wand hinauf bis zur Dachrinne. Wie weit krabbelt sie?", wert: 7,
  ok: "3 + 4 = 7. Außen herum sind es 7 m, an der Leiter entlang nur 5 m. Mit Zusammenzählen bekommst du die Leiter also nicht heraus. Wie dann?",
  fehler: [{ wert: 5, text: "5 m ist der Weg an der Leiter entlang. Die Ameise geht aber außen herum." }, { wert: 12, text: "Hier musst du nicht malnehmen. Die Ameise geht erst das eine Stück, dann das andere." }, { wert: 1, text: "Du hast minus gerechnet. Die Ameise geht aber beide Stücke." }],
  sonst: "Welche zwei Stücke geht die Ameise?", hilfen: ["Am Boden sind es 3 m.", "An der Wand sind es noch einmal 4 m.", "3 + 4 = 7."] });

/* ---------- 2 Quadrate ---------- */
const KATH = ["3", "4", ""], LEITER = ["", "", "5"];
quadrate($("q1"), { zeig: ["9", "?", null], seiten: KATH }); quadrate($("q2"), { zeig: ["9", "16", "?"], seiten: LEITER });
aufgabe($("a-q1"), { frage: "Das orange Quadrat am Boden hat 9 Kästchen. Wie viele Kästchen hat das lila Quadrat an der Wand?", einheit: "Kästchen", wert: 16,
  ok: "4 · 4 = 16. Man sagt auch: 4 hoch 2, geschrieben 4².", dann: () => quadrate($("q1"), { zeig: ["9", "16", null], seiten: KATH }),
  fehler: [{ wert: 8, text: "Du hast 4 + 4 oder 4 · 2 gerechnet. Es sind aber 4 Reihen mit je 4 Kästchen." }, { wert: 12, text: "Du hast 3 · 4 gerechnet. Das lila Quadrat ist aber 4 breit und 4 hoch." }],
  sonst: "Zähl die Reihen und die Kästchen in einer Reihe.", hilfen: ["Wie viele Kästchen liegen in einer Reihe?", "Es sind 4 Reihen mit je 4 Kästchen.", "4 · 4 = 16."] });
aufgabe($("a-q2"), { frage: "Die schräge Seite ist die Leiter. Sie ist 5 Kästchen lang. An ihr liegt das blaue Quadrat. Wie viele Kästchen hat es?", einheit: "Kästchen", wert: 25,
  ok: "5 · 5 = 25. Schau ins Bild: Die 9 und die 16 Kästchen füllen das blaue Quadrat genau aus. 9 + 16 = 25.", dann: () => { $("q2").parentNode.classList.add("klebt"); fuellen($("q2")); $("q2-nochmal").hidden = false; },
  fehler: [{ wert: 10, text: "Du hast 5 + 5 gerechnet. Es sind aber 5 Reihen mit je 5 Kästchen." }, { wert: 20, text: "20 ist der Weg einmal außen herum. Gefragt sind die Kästchen darin." }],
  sonst: "Es sind 5 Reihen. Wie viele Kästchen hat jede?", hilfen: ["Wie viele Kästchen liegen in einer Reihe?", "Es sind 5 Reihen mit je 5 Kästchen.", "5 · 5 = 25."] });

let umLauf = 0;
$("q2-nochmal").onclick = () => fuellen($("q2"));
beimZeigen["quadrate-3"] = async () => {
  const lauf = ++umLauf; if (ruhig) return umlegen($("q3"), 1);
  umlegen($("q3"), 0); await warte(1100);
  const t0 = performance.now(); (function s(t) { if (lauf !== umLauf) return; const u = Math.min(Math.max((t - t0) / 2600, 0), 1); umlegen($("q3"), u * u * (3 - 2 * u)); if (u < 1) requestAnimationFrame(s); })(t0);
};
umlegen($("q3"), 1);
auswahl($("a-um"), { frage: "Vorher ist das blaue Quadrat frei. Nachher sind das orange und das lila Quadrat frei. Wo ist insgesamt mehr Fläche frei?", antworten: [
  ["Vorher", false, "Der Rahmen ist gleich groß geblieben. Und es sind dieselben vier Dreiecke. Kann dann Platz verschwinden?"],
  ["Nachher", false, "Der Rahmen ist gleich groß geblieben. Und es sind dieselben vier Dreiecke. Kann dann Platz dazukommen?"],
  ["Beide Male gleich viel", true, "Der Rahmen ist gleich, die Dreiecke sind gleich. Also ist auch der freie Platz gleich: Blau ist so groß wie Orange und Lila zusammen."]] });

$("winkel").oninput = () => {
  const w = +$("winkel").value, gr = 25 - 24 * Math.cos(w * Math.PI / 180), g90 = w === 90, t = $("winkel-text");
  quadrate($("q4"), { winkel: w, fest: true, zeig: ["9", "16", (g90 ? "" : "≈ ") + zahl(gr, 0)] });
  $("winkel").setAttribute("aria-valuetext", w + " Grad"); t.classList.toggle("gut", g90);
  t.textContent = `Winkel ${w}°: ` + (g90 ? "9 + 16 = 25. Es passt genau, und zwar nur bei 90°, also beim rechten Winkel." : `Orange und Lila haben zusammen 25 Kästchen. Blau hat ungefähr ${zahl(gr, 0)}, also ${w < 90 ? "weniger" : "mehr"}.`);
  if (g90) fertigMit($("quadrate-4"));
};
$("winkel").oninput();

/* ---------- 3 Namen und Regel ---------- */
const NAMEN = { a: 5, b: 3.4, dreh: 205, ecken: ["P", "Q", "R"], farbig: false };
dreieck($("n1"), NAMEN); dreieck($("n2"), { a: 4, b: 3, text: ["Kathete", "Kathete", "Hypotenuse"], hoehe: 420 }); $("n2").setAttribute("viewBox", "0 30 720 425");
// groß der Buchstabe aus dem Satz, klein darunter der Fachname
$("n2").querySelectorAll("[data-kante]").forEach((s, i) => { const x = +s.getAttribute("x") + (i === 2 ? 34 : 0), name = s.textContent, y = +s.getAttribute("y") + [2, -14, -28][i];
  s.setAttribute("y", y); s.replaceChildren(el("tspan", { x }, "abc"[i]), el("tspan", { x, dy: 34 }, name)); s.firstChild.style.fontSize = "44px"; });
/* Nach der Antwort: Die Namen fliegen aus der Mitte an ihre Seite, die Seite blinkt dabei. Erst die Hypotenuse, dann die Katheten. */
function benennen(svg) {
  dreieck(svg, { ...NAMEN, farbig: true, text: ["Kathete", "Kathete", "Hypotenuse"] }); if (ruhig) return;
  const kanten = svg.querySelectorAll(".kante"), m = [360, 190];
  svg.querySelectorAll("[data-kante]").forEach(s => {
    const i = +s.dataset.kante, delay = i === 2 ? 300 : 1900 + i * 1000, von = `translate(${m[0] - s.getAttribute("x")}px, ${m[1] - s.getAttribute("y")}px)`;
    s.animate([{ transform: von, opacity: 0 }, { transform: von, opacity: 1, offset: .25 }, { transform: "none", opacity: 1 }], { duration: 900, delay, easing: "ease-in-out", fill: "backwards" });
    kanten[i].animate([{ stroke: "var(--text)" }, { stroke: "var(--text)" }], { duration: delay, fill: "none" });
    kanten[i].animate([{ strokeWidth: 6 }, { strokeWidth: 16 }, { strokeWidth: 6 }], { duration: 480, delay: delay + 500, iterations: 2, easing: "ease-in-out" });
  });
}
$("n1-nochmal").onclick = () => benennen($("n1"));
auswahl($("a-namen"), { dann: () => { $("n1").parentNode.classList.add("klebt"); benennen($("n1")); $("n1-nochmal").hidden = false; }, frage: "Bei P ist der rechte Winkel. Welche Seite liegt ihm gegenüber?", antworten: [
  ["PQ", false, "PQ beginnt bei P. Sie berührt den rechten Winkel."], ["PR", false, "PR beginnt bei P. Sie berührt den rechten Winkel."],
  ["QR", true, "Diese Seite heißt Hypotenuse. Sie ist immer die längste. Die beiden Seiten am rechten Winkel heißen Katheten."]] });

/* Dreieck mit vertauschten Buchstaben: Nach der Antwort bekommt die längste Seite das c, dann folgen a und b. Klein darunter steht, wie die Seite vorher hieß. */
const TAUSCH = { a: 8, b: 6, dreh: 180, hoehe: 440 }, ALT = ["b", "c", "a"], CM = [8, 6, 10], RAND = "50 -40 760 440"; // Platz für die langen Beschriftungen
dreieck($("n3"), { ...TAUSCH, farbig: false, text: CM.map((n, i) => `${ALT[i]} = ${n} cm`) }); $("n3").setAttribute("viewBox", RAND);
function umbenennen(svg) {
  dreieck(svg, { ...TAUSCH, text: CM.map((n, i) => `${"abc"[i]} = ${n} cm`) }); svg.setAttribute("viewBox", RAND);
  const kanten = svg.querySelectorAll(".kante");
  svg.querySelectorAll("[data-kante]").forEach(s => {
    const i = +s.dataset.kante, delay = i === 2 ? 400 : 1600 + i * 700, x = s.getAttribute("x"), y = +s.getAttribute("y"), oben = [-34, -4, 0][i];
    s.setAttribute("y", y + oben); const alt = schrift([+x, y + oben + 32], `vorher ${ALT[i]}`); alt.style.fontSize = "25px"; svg.append(alt);
    if (ruhig) return;
    [s, alt].forEach(e => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay, fill: "backwards" }));
    kanten[i].animate([{ strokeWidth: 6 }, { strokeWidth: 16 }, { strokeWidth: 6 }], { duration: 480, delay, iterations: 2, easing: "ease-in-out" });
  });
}
$("n3-nochmal").onclick = () => umbenennen($("n3"));
auswahl($("a-tausch"), { dann: () => { $("n3").parentNode.classList.add("klebt"); umbenennen($("n3")); $("n3-nochmal").hidden = false; }, frage: "Welche Rechnung stimmt für dieses Dreieck?", antworten: [
  ["10² + 8² = 6²", false, "Du hast die Buchstaben aus dem Bild genommen. Dann wären 100 + 64 dasselbe wie 36. Das kann nicht stimmen. Welche Seite ist die längste?"],
  ["8² + 6² = 10²", true, "Die längste Seite setzt du immer für c ein, egal welcher Buchstabe daran steht. Hier sind das die 10 cm: 64 + 36 = 100."],
  ["10² + 6² = 8²", false, "Dann wären 100 + 36 dasselbe wie 64. Das kann nicht stimmen. Welche Seite ist die längste?"]] });

/* ---------- 4 Rechnen ---------- */
const R1 = { a: 8, b: 6 }, R2 = { a: 5, b: 12, dreh: 90 };
const QX = { quad: 2, hoehe: 480 }, QY = { quad: 1, hoehe: 480 };
dreieck($("r1"), { ...R1, ...QX, quadText: "?", text: ["8 cm", "6 cm", "x"] }); dreieck($("r2"), { ...R1, ...QX, quadText: "100 cm²", text: ["", "", "x"] });
dreieck($("r3"), { ...R2, ...QY, quadText: "?", text: ["5 cm", "x", "13 cm"] }); dreieck($("r4"), { ...R2, ...QY, quadText: "144 cm²", text: ["", "x", ""] });
aufgabe($("a-r1"), { frage: "Wie viele cm² hat das Quadrat an x?", einheit: "cm²", wert: 100,
  ok: "8² + 6² = 64 + 36 = 100. Das Quadrat an x ist 100 cm² groß.",
  fehler: [{ wert: 14, text: "Du hast 8 + 6 gerechnet. Zähl nicht die Seiten zusammen, sondern ihre Quadrate: 8 · 8 und 6 · 6." }, { wert: 28, text: "Du hast mal 2 gerechnet. 8² heißt aber 8 · 8." }, { wert: 196, text: "Du hast erst zusammengezählt und dann quadriert. Rechne zuerst jedes Quadrat einzeln aus." }, { wert: 48, text: "Du hast 8 · 6 gerechnet. Gesucht sind 8 · 8 und 6 · 6, dann zusammen." }, { wert: 10, text: "10 cm ist schon die Länge von x. Gefragt ist hier noch das Quadrat daran." }, { wert: 28, text: "Du hast minus gerechnet." }],
  sonst: "Rechne zuerst 8 · 8 und 6 · 6 aus.", hilfen: ["Das Quadrat an der Seite mit 8 cm: 8 · 8 = 64.", "Das Quadrat an der Seite mit 6 cm: 6 · 6 = 36.", "64 + 36 = 100."] });
aufgabe($("a-r2"), { frage: "Wie lang ist x?", einheit: "cm", wert: 10,
  ok: "10 · 10 = 100. Man schreibt: √100 = 10. Das liest man „Wurzel aus 100“.", dann: () => dreieck($("r2"), { ...R1, ...QX, quadText: "100 cm²", text: ["", "", "10 cm"] }),
  fehler: [{ wert: 50, text: "Du hast halbiert. Gesucht ist aber eine Zahl, die mal sich selbst 100 ergibt." }, { wert: 25, text: "Du hast durch 4 geteilt. Gesucht ist aber eine Zahl, die mal sich selbst 100 ergibt." }, { wert: 100, text: "100 cm² ist die Fläche vom Quadrat. Wie lang ist eine Seite davon?" }],
  sonst: "Probier aus: Deine Zahl mal sich selbst muss 100 ergeben.", hilfen: ["Welche Zahl mal sich selbst ergibt 100?", "9 · 9 = 81, das ist zu wenig. 11 · 11 = 121, das ist zu viel.", "10 · 10 = 100."] });
aufgabe($("a-r3"), { frage: "Wie viele cm² hat das Quadrat an x?", einheit: "cm²", wert: 144,
  ok: "169 ist das ganze große Quadrat. Davon gehören 25 zur anderen Kathete: 169 − 25 = 144.",
  fehler: [{ wert: 194, text: "Du hast zusammengezählt. 13 cm ist aber die längste Seite. Ihr Quadrat ist schon das große, die anderen beiden stecken darin." }, { wert: 8, text: "Du hast 13 − 5 gerechnet. Rechne mit den Quadraten: 13 · 13 und 5 · 5." }, { wert: 64, text: "Du hast erst abgezogen und dann quadriert. Rechne zuerst jedes Quadrat einzeln aus." }, { wert: 12, text: "12 cm ist schon die Länge von x. Gefragt ist hier noch das Quadrat daran." }, { wert: 16, text: "Du hast mal 2 gerechnet. 13² heißt aber 13 · 13." }],
  sonst: "Welche Seite ist die Hypotenuse? Ihr Quadrat ist so groß wie die beiden anderen zusammen.", hilfen: ["13 cm liegt gegenüber vom rechten Winkel. Das ist die Hypotenuse. Ihr Quadrat: 13 · 13 = 169.", "Das Quadrat an der Kathete mit 5 cm: 5 · 5 = 25.", "25 und das gesuchte Quadrat sind zusammen 169. Also 169 − 25 = 144."] });
aufgabe($("a-r4"), { frage: "Wie lang ist x?", einheit: "cm", wert: 12,
  ok: "√144 = 12, denn 12 · 12 = 144. Und 12 cm ist kürzer als die Hypotenuse mit 13 cm. Das passt.", dann: () => dreieck($("r4"), { ...R2, ...QY, quadText: "144 cm²", text: ["", "12 cm", ""] }),
  fehler: [{ wert: 72, text: "Du hast halbiert. Gesucht ist aber eine Zahl, die mal sich selbst 144 ergibt." }, { wert: 144, text: "144 cm² ist die Fläche vom Quadrat. Wie lang ist eine Seite davon?" }, { wert: 36, text: "Du hast durch 4 geteilt. Gesucht ist aber eine Zahl, die mal sich selbst 144 ergibt." }],
  sonst: "Probier aus: Deine Zahl mal sich selbst muss 144 ergeben.", hilfen: ["Welche Zahl mal sich selbst ergibt 144?", "11 · 11 = 121, das ist zu wenig. 13 · 13 = 169, das ist zu viel.", "12 · 12 = 144."] });
dreieck($("r5"), { ...R1, text: ["8 cm", "6 cm", "x"], hoehe: 320 }); dreieck($("r6"), { ...R2, text: ["5 cm", "x", "13 cm"], hoehe: 320 });
$("heft-1").innerHTML = heftSchritte([
  ["x liegt gegenüber vom rechten Winkel, ist also die Hypotenuse. x² steht darum allein.", "8² + 6² = x²"],
  ["Rechne die Quadrate aus: 8 · 8 und 6 · 6.", "64 + 36 = x²"], ["Zähl zusammen.", "100 = x²"], ["Welche Zahl mal sich selbst ergibt 100? Das ist die Wurzel.", "x = √100 = 10"]]);
$("heft-2").innerHTML = heftSchritte([
  ["13 cm liegt gegenüber vom rechten Winkel, ist also die Hypotenuse. 13² steht darum allein.", "5² + x² = 13²"],
  ["Rechne die Quadrate aus: 13 · 13 und 5 · 5.", "25 + x² = 169"], ["Bei x² steht noch „25 +“. Zieh links und rechts vom Gleichheitszeichen 25 ab.", "x² = 144"], ["Welche Zahl mal sich selbst ergibt 144? Das ist die Wurzel.", "x = √144 = 12"]]);

/* ---------- 5 Im Alltag ---------- */
wiese($("w1"), {}); wiese($("w2"), { quer: "150 m" });
aufgabe($("a-w1"), { frage: "Wie lang ist der gestrichelte Weg quer über die Wiese?", wert: 150,
  ok: "120² + 90² = 14 400 + 8 100 = 22 500. Und √22 500 = 150.", dann: () => wiese($("w1"), { quer: "150 m" }),
  fehler: [{ wert: 210, text: "210 m ist der Weg außen herum. Gesucht ist der Weg quer hinüber." }, { wert: 22500, text: "Das ist das Quadrat am Weg. Jetzt fehlt noch die Wurzel." }, { wert: 30, text: "Du hast 120 − 90 gerechnet. Rechne mit den Quadraten." }, { wert: 79.4, tol: .1, text: "Du hast die Quadrate abgezogen. Der Weg quer hinüber ist aber die Hypotenuse, also zusammenzählen." }],
  sonst: "Such das rechtwinklige Dreieck. Welche Seite ist die Hypotenuse?", hilfen: ["Der gestrichelte Weg liegt gegenüber vom rechten Winkel. Er ist die Hypotenuse.", "120 · 120 = 14 400 und 90 · 90 = 8 100. Zusammen sind es 22 500.", "√22 500 = 150. Den Taschenrechner darfst du nehmen."] });
aufgabe($("a-w2"), { frage: "Wie viele Meter sparst du, wenn du nicht erst 120 m und dann 90 m gehst, sondern quer?", wert: 60,
  ok: "Außen herum: 120 + 90 = 210. Quer: 150. Also 210 − 150 = 60.",
  fehler: [{ wert: 210, text: "210 m ist der ganze Weg außen herum. Wie viel kürzer sind 150 m?" }, { wert: 30, text: "Du hast nur eine Seite verglichen. Außen herum gehst du beide: 120 m und 90 m." }],
  sonst: "Wie lang ist der Weg außen herum?", hilfen: ["Außen herum gehst du 120 m und dann 90 m.", "120 + 90 = 210.", "210 − 150 = 60."] });
dreieck($("w3"), { a: 80, b: 60, winkel: Math.acos((3600 + 6400 - 98 * 98) / 9600) * 180 / Math.PI, text: ["80 cm", "60 cm", "98 cm"], zeichen: false, ecken: ["?"] });
aufgabe($("a-ecke"), { frage: "Wie lang müsste es quer sein, wenn die Ecke genau rechtwinklig ist?", einheit: "cm", wert: 100,
  ok: "80² + 60² = 10 000, und √10 000 = 100. Gemessen hast du aber nur 98 cm. Die Ecke ist also nicht genau rechtwinklig. So prüfen es auch Handwerker.",
  fehler: [{ wert: 98, text: "98 cm hast du gemessen. Rechne aus, wie viel es bei einem rechten Winkel wären." }, { wert: 140, text: "140 cm ist der Weg an den Wänden entlang. Gesucht ist die Seite quer." }, { wert: 10000, text: "Das ist das Quadrat an der Seite quer. Jetzt fehlt noch die Wurzel." }],
  sonst: "Bei einem rechten Winkel wären 80 cm und 60 cm die Katheten.", hilfen: ["Bei einem rechten Winkel wären 80 cm und 60 cm die Katheten. Quer ist die Hypotenuse.", "80 · 80 = 6 400 und 60 · 60 = 3 600. Zusammen sind es 10 000.", "√10 000 = 100."] });

/* ---------- 6 Üben ---------- */
const TRIPEL = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [1.5, 2, 2.5], [10, 24, 26], [4.5, 6, 7.5]];
const WINKEL_UEB = [0, 25, 90, 140, 180, 205, 270, 320];
const LOESUNG = { hyp: a => a.c, kat: a => a.b };
function irrwege(art, { a, b, c }) {
  const alle = art === "hyp" ? [
    { wert: a + b, text: "Du hast die Seiten zusammengezählt. Das ist der Weg außen herum. Zähl die Quadrate zusammen." }, { wert: a * a + b * b, text: "Das ist das Quadrat an x. Jetzt fehlt noch die Wurzel." },
    { wert: (a * a + b * b) / 2, text: "Du hast am Ende halbiert. Gesucht ist die Wurzel: Welche Zahl mal sich selbst ergibt das?" }, { wert: Math.sqrt(Math.abs(b * b - a * a)), text: "Du hast die Quadrate abgezogen. x liegt aber gegenüber vom rechten Winkel, ist also die Hypotenuse: zusammenzählen." }, { wert: Math.sqrt(2 * (a + b)), text: "Du hast mal 2 gerechnet. „Hoch 2“ heißt aber: mal sich selbst." }]
    : [{ wert: c - a, text: "Du hast die Seiten voneinander abgezogen. Rechne mit den Quadraten." }, { wert: c * c - a * a, text: "Das ist das Quadrat an x. Jetzt fehlt noch die Wurzel." }, { wert: (c * c - a * a) / 2, text: "Du hast am Ende halbiert. Gesucht ist die Wurzel: Welche Zahl mal sich selbst ergibt das?" },
      { wert: Math.sqrt(c * c + a * a), text: "Du hast die Quadrate zusammengezählt. x ist aber eine Kathete und muss kürzer sein als die Hypotenuse." }, { wert: c + a, text: "Du hast die Seiten zusammengezählt. x ist aber eine Kathete und muss kürzer sein als die Hypotenuse." }];
  const l = LOESUNG[art]({ a, b, c });
  return alle.filter((f, i) => Math.abs(f.wert - l) > .15 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < .11));
}
const PLAN = [["hyp", true], ["kat", true], ["hyp", false], ["kat", false]];
let richtig = 0, nr = 0, fig = null;
function ueben() {
  const [art, glatt] = PLAN[nr] || [wuerfel(["hyp", "kat"]), Math.random() < .4], gefuehrt = nr < 2, z = n => zahl(n, 2); let a, b, c, alt = fig?.a.a; nr++;
  do {
    if (glatt) { [a, b, c] = wuerfel(TRIPEL.slice(gefuehrt ? 0 : 3)); if (Math.random() < .5) [a, b] = [b, a]; }
    else if (art === "hyp") { a = wuerfel([2, 3, 4, 5, 6, 7, 8, 9]); b = wuerfel([2, 3, 4, 5, 6, 7, 8, 9]); c = Math.hypot(a, b); }
    else { c = wuerfel([6, 7, 8, 9, 10, 11, 12]); a = wuerfel([3, 4, 5, 6, 7, 8]); b = Math.sqrt(c * c - a * a); }
  } while (a === alt || !(b > 0) || a / b > 2.6 || b / a > 2.6 || (!glatt && Number.isInteger(rund(art === "hyp" ? c : b, 6))));
  fig = { art, a: { a, b, c } };
  const q = n => zahl(n * n, 2), l = LOESUNG[art](fig.a), l1 = rund(l, 1), qu = art === "hyp" ? a * a + b * b : c * c - a * a, wurzel = `√${zahl(qu)} ${glatt ? "=" : "≈"} ${zahl(l1, 1)}`;
  dreieck($("s7"), { a, b, dreh: gefuehrt ? 0 : wuerfel(WINKEL_UEB), spiegel: Math.random() < .5, text: art === "hyp" ? [z(a), z(b), "x"] : [z(a), "x", z(c)], farbig: false, ...(gefuehrt ? { quad: art === "hyp" ? 2 : 1, quadText: "?" } : {}), hoehe: gefuehrt ? 500 : 420 });
  const geg = art === "hyp" ? `Die Seiten am rechten Winkel sind ${z(a)} cm und ${z(b)} cm lang.` : `Eine Seite am rechten Winkel ist ${z(a)} cm lang. Die Seite gegenüber vom rechten Winkel ist ${z(c)} cm lang.`;
  $("ueb-gegeben").textContent = "Alle Längen in cm."; $("s7").setAttribute("aria-label", "Rechtwinkliges Dreieck. " + geg + " Die dritte Seite heißt x."); $("ueb-neu").classList.remove("haupt");
  const S1 = art === "hyp" ? { ok: `${q(a)} + ${q(b)} = ${zahl(qu)}.`, h: ["x liegt gegenüber vom rechten Winkel. x ist also die Hypotenuse. Plus oder minus?", `${z(a)}² = ${q(a)} und ${z(b)}² = ${q(b)}.`, `${q(a)} + ${q(b)} = ${zahl(qu)}.`] }
    : { ok: `${q(c)} − ${q(a)} = ${zahl(qu)}.`, h: ["x liegt am rechten Winkel. x ist also eine Kathete. Plus oder minus?", `${z(c)}² = ${q(c)} und ${z(a)}² = ${q(a)}.`, `${q(c)} − ${q(a)} = ${zahl(qu)}.`] };
  const hilfen = gefuehrt ? [`Welche Zahl mal sich selbst ergibt ${zahl(qu)}?`, wurzel + "."] : [...S1.h, wurzel + "."];
  const lang = () => aufgabe($("a-ueben"), { frage: "Wie lang ist x?" + (glatt ? "" : " Runde auf eine Stelle nach dem Komma."), einheit: "cm", offen: true, wert: l1, auch: l, tol: .011, ok: `${S1.ok} Und ${wurzel}.`, hilfen,
    fehler: irrwege(art, fig.a).map(f => ({ ...f, tol: .055 })), sonst: n => art === "kat" && n >= c ? "x ist eine Kathete. Sie muss kürzer sein als die Hypotenuse." : art === "hyp" && n <= Math.max(a, b) ? "x ist die Hypotenuse. Sie muss länger sein als die beiden anderen Seiten." : Math.abs(n - l) < .11 ? "Fast. Schau noch einmal auf das Runden." : "Liegt x am rechten Winkel oder gegenüber?",
    dann: (versuche, stufe) => {
      if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
    } });
  if (!gefuehrt) return lang();
  aufgabe($("a-ueben"), { offen: true, frage: "Zuerst: Wie viele cm² hat das Quadrat an x?", einheit: "cm²", wert: qu, tol: .006, ok: S1.ok, hilfen: S1.h,
    fehler: [{ wert: l, text: "Das ist schon die Länge von x. Gefragt ist zuerst das Quadrat daran." }, art === "hyp" ? { wert: a + b, text: "Zähl nicht die Seiten zusammen, sondern ihre Quadrate." } : { wert: c * c + a * a, text: "Du hast zusammengezählt. Das Quadrat an der Hypotenuse ist aber schon das große." }],
    sonst: "Liegt x am rechten Winkel oder gegenüber?", dann: () => { $("ueb-gegeben").innerHTML = `<strong>Richtig.</strong> Das Quadrat an x ist ${zahl(qu)} cm² groß.`; lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => { const { art, a: { a, b, c } } = fig, frage = $("a-ueben").querySelector(".aufgabe>p").textContent; return /cm²/.test(frage) ? (art === "hyp" ? a * a + b * b : c * c - a * a) : rund(LOESUNG[art](fig.a), 1); }; // für tools/pruefen.mjs

/* ---------- 7 Erwisch ihn ---------- */
for (const i of ["e1", "e2"]) dreieck($(i), { a: 7, b: 24, text: ["7 m", "?", "25 m"], hoehe: 460 });
erwisch([["Die Feuerwehrleiter ist 25 m lang. Das Quadrat daran ist 625 m² groß.", "Diese Zeile stimmt. 25 · 25 = 625."], ["Unten sind es 7 m bis zur Wand. Das Quadrat daran ist 49 m² groß.", "Diese Zeile stimmt. 7 · 7 = 49."], ["Das Quadrat an der Wand ist 625 + 49 = 674 m² groß.", null], ["Die Leiter reicht rund 26 m hoch.", "Falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { tipp: "Welche Seite ist die Hypotenuse?", ok: "Die Leiter ist die Hypotenuse. Ihr Quadrat ist das größte. Und eine 25 m lange Leiter kann nicht 26 m hoch reichen." });
aufgabe($("a-erwisch"), { frage: "So hoch reicht die Leiter an der Wand:", wert: 24,
  ok: "625 − 49 = 576. Und √576 = 24.",
  fehler: [{ wert: 26, tol: .06, text: "Das ist sein Ergebnis. Die Höhe muss kleiner sein als die Länge der Leiter." }, { wert: 18, text: "Du hast 25 − 7 gerechnet. Rechne mit den Quadraten." }, { wert: 576, text: "Das ist das Quadrat an der Wand. Jetzt fehlt noch die Wurzel." }],
  sonst: "625 gehört zur Leiter, 49 zum Boden. Wie viel bleibt für die Wand?", hilfen: ["Das Quadrat an der Leiter ist das größte. Die anderen beiden sind zusammen so groß.", "625 − 49 = 576.", "√576 = 24. Den Taschenrechner darfst du nehmen."] });
szeneBeet();

woerterAntippen({
  Wurzel: ["√100 fragt: Welche Zahl mal sich selbst ergibt 100? Das ist 10, denn 10 · 10 = 100. Auf dem Taschenrechner ist es die Taste √.", ""],
  hoch2: ["6² heißt 6 · 6, also 36. Es heißt nicht 6 · 2.", ""]
});
/* Der Professor schaut als Gast herein: zweimal nach einer richtigen Antwort, einmal nach „Hilf mir“ */
nachAntwort("a-weg", { satz: "„An der Leiter entlang hätte sie 2 m gespart.“" });
nachHilfe("a-r4", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„Bei mir reichte die Leiter höher, als sie lang ist.“" });
starten();

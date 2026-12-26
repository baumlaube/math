/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const GELB = "var(--fl-bild)", HK = "var(--hk)", HD = "var(--hd)", RAD = "var(--klein)", BLAU = "var(--gross)", LILA = "var(--z)", GRAU = "var(--leise)", TEXT = "var(--text)";
const hellVon = (f, p) => `color-mix(in srgb, ${f} ${p}%, var(--papier))`, GM = hellVon(GELB, 55), MM = hellVon(LILA, 20), KM = hellVon(GRAU, 14), WASSER = "#5aaede";
const leer = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const mix = (p, q, u) => p + (q - p) * u;
const vieleck = (ps, attr) => el("polygon", { points: punkte(ps), "stroke-linejoin": "round", ...attr });
const zug = (ps, attr) => el("polyline", { points: punkte(ps), fill: "none", "stroke-linejoin": "round", "stroke-linecap": "round", ...attr });
const GRAD = Math.PI / 180, SN = Math.sin(20 * GRAD), CN = Math.cos(20 * GRAD);
let bn = 20, bs = 30;
const blick = ([X, Y, Z]) => { const s = Math.sin(bs * GRAD), c = Math.cos(bs * GRAD), sn = Math.sin(bn * GRAD), cn = Math.cos(bn * GRAD), t = Z * c - X * s; return [X * c + Z * s, Y * cn + t * sn, t * cn - Y * sn]; };
const vonOben = (u, f) => { bn = 20 + 70 * u; bs = 30 * (1 - u); try { f(); } finally { bn = 20; bs = 30; } };
function raum(ecken, { x = 360, y, b, h }) {
  const q = ecken.map(blick), g = i => [Math.min(...q.map(p => p[i])), Math.max(...q.map(p => p[i]))], [x0, x1] = g(0), [y0, y1] = g(1), m = Math.min(b / (x1 - x0), h / (y1 - y0));
  const P = p => { const r = blick(p); return [x + (r[0] - (x0 + x1) / 2) * m, y - (r[1] - (y0 + y1) / 2) * m]; };
  P.m = m; return P;
}
const minus = (a, b) => a.map((v, i) => v - b[i]), kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mal = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
function koerper(add, P, e, flaechen, { farben = {}, sonst = GRAU, deck = .13, kante = TEXT, dick = 4, zu = false } = {}) {
  const mitte = [0, 1, 2].map(i => e.reduce((s, p) => s + p[i], 0) / e.length), kanten = new Map();
  const vorn = flaechen.map(f => { let n = kreuz(minus(e[f[1]], e[f[0]]), minus(e[f[2]], e[f[0]])); if (mal(n, minus(e[f[0]], mitte)) < 0) n = n.map(v => -v); return blick(n)[2] < -1e-9; });
  flaechen.forEach((f, i) => f.forEach((a, j) => { const b = f[(j + 1) % f.length], k = [Math.min(a, b), Math.max(a, b)].join(); kanten.set(k, kanten.get(k) || vorn[i]); }));
  const male = s => flaechen.forEach((f, i) => { if (vorn[i] !== s) return; const ps = f.map(j => P(e[j])), eigen = farben[i];
    if (zu) add(vieleck(ps, { fill: "var(--papier)" })); add(vieleck(ps, { fill: eigen || sonst, "fill-opacity": eigen ? .5 : zu && sonst !== GRAU ? 1 : deck })); });
  const striche = s => kanten.forEach((v, k) => { if (v !== s) return; const [a, b] = k.split(",").map(i => P(e[i])); add(linie(a, b, { stroke: s ? kante : GRAU, "stroke-width": s ? dick : 2.5, ...(s ? {} : { "stroke-dasharray": "9 8" }) })); });
  if (!zu) { male(false); striche(false); } male(true); striche(true);
}
function mass(add, p, q, t, ab, kl, farbe) {
  const l = Math.hypot(...ab), n = [ab[0] / l, ab[1] / l], v = r => [r[0] + ab[0], r[1] + ab[1]], s = { stroke: farbe, "stroke-width": 5 }; p = v(p); q = v(q);
  add(linie(p, q, s)); for (const r of [p, q]) add(linie([r[0] - n[0] * 9, r[1] - n[1] * 9], [r[0] + n[0] * 9, r[1] + n[1] * 9], { ...s, "stroke-width": 3 }));
  return add(schrift([(p[0] + q[0]) / 2 + n[0] * 18, (p[1] + q[1]) / 2 + n[1] * 30], t, kl, n[0] > .4 ? "start" : n[0] < -.4 ? "end" : "middle"));
}
const HALB = (x, y, R, unten, S = SN) => `M${x - R} ${y}A${R} ${R * S} 0 0 ${unten ? 0 : 1} ${x + R} ${y}`;
const ellipse = (x, y, R, attr, S = SN) => el("ellipse", { cx: x, cy: y, rx: R, ry: Math.abs(R * S), ...attr });
const zuFlach = (R, h) => h - 2 * R * SN < 44;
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
  if (text.V && zuFlach(R, h)) add(schrift([x, y + R * SN + 34], text.V)); else if (text.V) add(text.V.length * 17 > 2 * R ? schrift([x - R - 16, y - h * .42], text.V, "", "end") : schrift([x, y - h * .42], text.V));
}
const mitPi = f => { const a = f(3.14), b = f(Math.PI); return { wert: (a + b) / 2, tol: Math.abs(a - b) / 2 + Math.max(Math.min(.5, .01 * b), .0025 * b) }; };
const irr = (f, text) => { const { wert } = mitPi(f); return { wert, tol: .006 * wert + .01, text }; };
const mal3 = v => ({ wert: v, tol: .004 * v + .01, text: "You used 3 for π. That is a little too small. Use 3.14." });
const eins = n => zahl(rund(n, 1), 1), NUR_EINS = " Round to one decimal place.";
const taste = (f, e) => eins(f(3.14)) === eins(f(Math.PI)) ? "" : ` With the π key you get ${eins(f(Math.PI))} ${e}.`;
const fast = (l, sonst) => n => Math.abs(n - l) < .035 * l ? "Almost. Use 3.14 and only round at the very end." : sonst;
const fast3 = (l, sonst) => n => Math.abs(n - l) < .035 * l ? Math.abs(n / l - .99) < .004 ? "Almost. Divide by exactly 3, because 0.33 is not exact enough. Don’t round until the very end." : "Almost. Keep all the decimals and only round at the end." : sonst;
const fest = t => t.replace(/ ([×÷]) (?=\S)/g, "\u00a0$1\u00a0").replace(/(\d) (?=(?:cm|m|liters?)\b)/g, "$1\u00a0");
const frag = (ziel, o) => aufgabe(ziel, { ...o, frage: fest(o.frage), ok: fest(o.ok || ""), hilfen: o.hilfen.map(fest), sonst: typeof o.sonst === "function" ? n => fest(o.sonst(n)) : fest(o.sonst), fehler: (o.fehler || []).filter(f => Math.abs(f.wert - o.wert) > (o.tol ?? .05) + (f.tol ?? 0)).map(f => ({ ...f, text: fest(f.text) })) });
function schritte(ziel, liste, i = 0) {
  const s = liste[i], ende = liste[liste.length - 1], frage = `Step ${i + 1} of ${liste.length}: ${s.frage}`; ziel.dataset.soll = s.wert;
  if (i === liste.length - 1) return frag(ziel, { ...s, frage });
  const weiter = () => { s.nach && s.nach(); schritte(ziel, liste, i + 1); };
  frag(ziel, { ...s, frage, offen: true, dann: () => { weiter(); ziel.querySelector("input").focus({ preventScroll: true }); inSicht(ziel); } });
  ziel.querySelector("form").addEventListener("submit", ev => {
    const t = ziel.querySelector("input").value, n = liesEn(t); if (nahe(n, s.wert, s.tol ?? .05) || !nahe(n, ende.wert, ende.tol ?? .05)) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); for (let j = i; j < liste.length - 1; j++) liste[j].nach && liste[j].nach();
    schritte(ziel, liste, liste.length - 1); ziel.querySelector("input").value = t; ziel.querySelector("form").requestSubmit(); }, true);
}
const heft = zeilen => heftSchritte(zeilen.map(z => z.map(fest)));
const vorfuehren = (id, ms, bild, links) => { $(id).closest(".rahmen").classList.add("vorher"); bewegung($(id), ms, bild, links); };
const danach = (id, ...rest) => { $(id).closest(".rahmen").classList.remove("vorher"); bewegung($(id), ...rest); };
const profDazu = (svg, x, y, sx = 1, w = 0) => { const p = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) rotate(${w}) scale(${1.62 * sx} 1.62)` }); p.innerHTML = profBild("steht"); svg.append(p); return p; };
const spricht = (blase, t) => { blase.innerHTML = `<small>Professor Thumb:</small> ${t}`; blase.hidden = false; };
const WAFFEL = "#e3b778";
function kreisKante(x, y, R, H, ab) { const d = ab ? 1 : -1, c = Math.min(.98, R * SN / H), tx = R * Math.sqrt(1 - c * c), ty = y + d * R * SN * c; return { d, tx, ty, S: [x, y + d * H] }; }
function kegel(add, { x, y, R, H, ab = false, voll = 0, text = {}, farbe = GRAU, deck = .13, grund = GELB, winkel = true, vPlatz = [600, 46] }) {
  const { d, tx, ty, S } = kreisKante(x, y, R, H, ab), ry = R * SN, fern = `M${x - tx} ${ty}A${R} ${ry} 0 1 ${ab ? 1 : 0} ${x + tx} ${ty}`, nah = `M${x - tx} ${ty}A${R} ${ry} 0 0 ${ab ? 0 : 1} ${x + tx} ${ty}`;
  add(el("path", { d: `${fern}L${S[0]} ${S[1]}Z`, fill: farbe, "fill-opacity": deck }));
  if (voll > 0) { const f = Math.cbrt(voll), r = R * f, yw = S[1] - H * f, k = kreisKante(x, yw, r, H * f, true);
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
function kegelbild(svg, { r, h, hoehe = 390, breite = 400, ab = false, ...rest }) {
  const m = Math.min(breite / (2 * r), (hoehe - 105) / (h * CN + r * SN)), R = r * m, H = h * m * CN, oben = (hoehe - H - R * SN - 50) / 2, add = leer(svg, hoehe), o = { x: 345, y: ab ? oben + 50 + R * SN : oben + H, R, H, ab };
  kegel(add, { ...o, ...rest }); return { add, m, ...o };
}
function stabDreht(add, { x, y, R, H, ab }, u, text) {
  const r = R, h = H / CN, s = Math.hypot(r, h), w = Math.atan2(r, h) * (1 - u), fest = ab ? [x, y + H] : [x + R, y], ende = [fest[0] + (ab ? 1 : -1) * s * Math.sin(w), fest[1] - s * Math.cos(w) * CN];
  add(linie(fest, ende, { stroke: "var(--papier)", "stroke-width": 13 })); add(linie(fest, ende, { stroke: HD, "stroke-width": 8 }));
  if (u === 1 && text) add(schrift([ende[0] + 16, ende[1] + 14], text, "t-hd", "start")); return ende;
}
const PF = [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], pyrEcken = (a, h) => [[0, 0, 0], [a, 0, 0], [a, 0, a], [0, 0, a], [a / 2, h, a / 2]];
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
const drehPunkt = ([x, y], w) => [x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)];
const flaeche = ps => Math.abs(ps.reduce((s, p, i) => { const q = ps[(i + 1) % ps.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
function unterWasser(ps) { const r = []; ps.forEach((p, i) => { const q = ps[(i + 1) % ps.length]; if (p[1] >= -1e-9) r.push(p); if ((p[1] >= 0) !== (q[1] >= 0)) { const u = p[1] / (p[1] - q[1]); r.push([p[0] + (q[0] - p[0]) * u, 0]); } }); return r; }
function neigung(R, H, v) { const e = w => [[0, 0], [-2 * R, 0], [-R, H]].map(p => drehPunkt(p, w)), ziel = v ** (2 / 3) * R * H; let a = 0, b = Math.atan2(H, R); for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (flaeche(unterWasser(e(m))) > ziel) a = m; else b = m; } return a; }
function tuete(add, { lip: [x, y], R, H, v, giess = false, farbe = WAFFEL, deck = .55 }) {
  if (!giess) { kegel(add, { x: x - R, y, R, H, ab: true, voll: v, farbe, deck, grund: null }); return 0; }
  const w = neigung(R, H, v), g = add(el("g", { transform: `translate(${x} ${y}) rotate(${w / GRAD})` })); kegel(e => (g.append(e), e), { x: -R, y: 0, R, H, ab: true, farbe, deck, grund: null });
  const n = unterWasser([[0, 0], [-2 * R, 0], [-R, H]].map(p => drehPunkt(p, w))).map(p => [p[0] + x, p[1] + y]); if (n.length > 2) add(vieleck(n, { fill: WASSER, "fill-opacity": deck === 1 ? .95 : .6 })); return w;
}
const B1 = { x: 520, y: 372, R: 62, H: 12 * 15.5 * CN }, TAKT = 1900;
function umfuellen(svg, t, { mal: M = 3, vergleich = false, text = {}, teile = null, zaehlen = true } = {}) {
  const add = leer(svg, 440), { x, y, R, H } = B1, TX = 160, ruht = [TX + R, y - H], lip = [x - R + 16, y - H - 32], k = t === null || t < 300 ? 0 : Math.min(M, Math.floor((t - 300) / TAKT)), u = t === null || t < 300 || k >= M ? 0 : ((t - 300) / TAKT) % 1;
  const hin = weich(u, .04, .2) - weich(u, .78, .2), raus = weich(u, .26, .48), da = [0, 1].map(i => mix(ruht[i], lip[i], hin)), giesst = u > .24 && u < .8, v = giesst || u >= .8 ? 1 - raus : t !== null && k >= M ? 0 : 1, stand = (k + (u ? raus : 0)) / 3;
  if (giesst && raus > .01 && raus < .97) add(linie([lip[0] + 5, lip[1] + 2], [lip[0] + 9, y - H * stand + 4], { stroke: WASSER, "stroke-width": 9, opacity: .85 }));
  zyl(add, { x, y, R, h: H, glas: true, voll: Math.min(1, stand) });
  if (teile && k >= M) for (let i = 0; i < 3; i++) { if (i) add(ellipse(x, y - H * i / 3, R, { fill: "none", stroke: "var(--papier)", "stroke-width": 4, "stroke-dasharray": "7 6" })); add(schrift([x - R - 16, y - H * (i + .5) / 3], teile, "", "end")); }
  if (giesst && u > .76) { const g = add(el("g")), w = (1 - weich(u, .76, .04)); const z = Math.atan2(H, R) * w; g.setAttribute("transform", `translate(${da[0]} ${da[1]}) rotate(${z / GRAD})`); kegel(e => (g.append(e), e), { x: -R, y: 0, R, H, ab: true, farbe: WAFFEL, deck: .55, grund: null }); }
  else tuete(add, { lip: da, R, H, v, giess: giesst });
  if (vergleich) { const g = { stroke: HK, "stroke-width": 3, "stroke-dasharray": "9 8" }; for (const q of [y, y - H]) add(linie([q === y ? TX + 16 : TX + R + 8, q], [x - R - 8, q], g)); add(schrift([326, y - H / 2 - 4], "same height", "t-h")); for (const c of [TX, x]) add(linie([c - R, y - H], [c + R, y - H], { stroke: TEXT, "stroke-width": 6 })); add(schrift([340, y - H - 34], "same width")); }
  if (text.h) { for (const q of [y, y - H]) add(linie([q === y ? TX + 16 : TX + R + 8, q], [x - R - 8, q], { stroke: HK, "stroke-width": 3, "stroke-dasharray": "9 8" })); mass(add, [290, y], [290, y - H], text.h, [24, 0], "t-h", HK); }
  if (text.G) for (const c of [TX, x]) { add(ellipse(c, y - H, R, { fill: GELB, "fill-opacity": .5, stroke: TEXT, "stroke-width": 4 })); add(schrift([c, y - H - 48], text.G, "t-fl")); }
  if (text.V) { add(schrift([x, y - H * .42], text.V[1])); add(schrift([TX, y - H * .66], text.V[0])); }
  add(schrift([TX, 422], "Cone")); add(schrift([x, 422], text.becher || "Cup")); if (t !== null && zaehlen) add(schrift([340, 422], (z => z === 1 ? "1 cone" : `${z} cones`)(k + (raus === 1 ? 1 : 0))));
}
const UMMS = 300 + 3 * TAKT + 300;
const RB = { x: 400, y: 446, R: 75, H: 180 * CN };
const RE = { x: 400, y: 446, R: 60, H: 288 * CN, gr: 1.2 };
function riesenbild(svg, { v = 1, giess = false, p = null, stand = 0, wie = "steht", B = RB }) {
  const add = leer(svg, 500), { x, y, R, H, gr = 1.5 } = B, lip = [x - R + 14, y - H - 26], o = y - H;
  add(el("rect", { width: 720, height: 340, fill: "#e6eef2" })); add(el("rect", { y: 340, width: 720, height: 160, fill: "#cdb48f" }));
  const w = giess ? neigung(R, H, v) : 0, A = drehPunkt([-2 * R, 0], w); for (const q of [A, [0, 0]]) { const a = [lip[0] + q[0], lip[1] + q[1]], b = [a[0], -10]; add(linie(a, b, { stroke: "#7a5c33", "stroke-width": 9 })); add(linie(a, b, { stroke: "#e6cf9f", "stroke-width": 4, "stroke-dasharray": "5 9" })); add(el("circle", { cx: a[0], cy: a[1], r: 9, fill: "#7a5c33" })); }
  add(ellipse(x, o, R, { fill: "#f7fbfd" })); add(el("path", { d: `M${x - R} ${o}V${y}A${R} ${R * SN} 0 0 0 ${x + R} ${y}V${o}Z`, fill: "#fff", "fill-opacity": .5 }));
  if (p) { const g = profEcht(svg, p, wie, gr); if (p[3]) { const c = el("clipPath", { id: "im-becher" }), h = el("g", { "clip-path": `url(#${c.id})` }); c.append(el("path", { d: `M0-300H720V${o}H${x + R}V${y}A${R} ${R * SN} 0 0 1 ${x - R} ${y}V${o}H0Z` })); g.before(c, h); h.append(g); } }
  if (giess && v > .02 && v < .98) add(linie([lip[0] + 5, lip[1]], [lip[0] + 9, y - H * stand], { stroke: WASSER, "stroke-width": 11 }));
  zyl(add, { x, y, R, h: H, glas: true, voll: stand });
  tuete(add, { lip, R, H, v, giess, deck: 1 });
  return add;
}
function profEcht(svg, [x, y, w = 0], wie, gr = 1.5) { const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) rotate(${w}) scale(${gr})` }); g.innerHTML = profBild(wie); svg.append(g); return g; }
const DRIN = [RB.x + 16, RB.y + 4, 0, true];
beimZeigen["becher-1"] = einmal(filmBuehne($("becher-1"), szeneFilm("kegel-1", "A giant glass cone full of water hangs next to an empty glass cup. Both have the same height and the same width at the top. The cone is emptied into the cup. Professor Thumb looks away and puts on a swim cap and goggles. He jumps off the diving board into the cup. The water only comes up to his hips. He makes swimming strokes anyway. A child wonders how many full cones the cup needs.")));
umfuellen($("t1"), null, { vergleich: true });
{ const ziel = $("a-t1"); ziel.innerHTML = '<div class="aufgabe"><p>Guess first: how many full ice cream cones will fill the cup exactly?</p><div class="auswahl schaetzen"></div><div class="antwort" role="status"></div></div>';
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  ["one and a half", "2", "3", "4"].forEach(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; box.classList.add("geloest"); b.setAttribute("aria-pressed", "true"); b.classList.add("gewaehlt"); aus.className = "antwort ok";
      aus.innerHTML = `<p>You guessed ${n}. Look at the picture: after the <strong>third</strong> cone, the cup is exactly full.${n === "3" ? " Great guess!" : " The point fools you: only a little fits into the bottom of the cone."}</p>`; geloest(ziel, aus); inSicht(aus); bewegung($("t1"), UMMS, t => umfuellen($("t1"), t)); }; }); }
const T2 = { h: "12 cm", G: "50 cm²" }; umfuellen($("d1"), null, { text: { ...T2, V: ["", "?"] } });
schritte($("a-d1"), [{ frage: "How many cubic centimeters fit into the cup?", einheit: "cm³", wert: 600, nach: () => umfuellen($("d1"), null, { text: { ...T2, V: ["?", ""], becher: "Cup: 600 cm³" } }), sonst: "The cup is a cylinder. Volume is the area of the base times the height.", fehler: [{ wert: 62, text: "You worked out 50 + 12. Volume is the area of the base times the height." }], hilfen: ["The cup is a cylinder: V = Bh.", "50 × 12 = 600."] },
  { frage: "The cup holds 600 cm³. How much fits into one ice cream cone?", einheit: "cm³", wert: 200, sonst: "Three full cones fill the cup exactly. So how much is in one?", fehler: [{ wert: 1800, text: "You multiplied by 3. But the cone holds less than the cup." }, { wert: 300, text: "That is half. But there were three cones." }, { wert: 600, text: "The cup holds 600 cm³. The cone holds less." }],
    hilfen: ["Three cones together are 600 cm³.", "One cone is one third of that: 600 ÷ 3 = 200."], ok: `600 ÷ 3 = 200. One cone holds <strong>one third</strong> of what the cup holds. As a number, we write that ${bruch(1, 3)}.`, dann: () => bewegung($("d1"), UMMS, t => umfuellen($("d1"), t, { teile: "200 cm³" })) }]);
const WS = [6, 6, 0], WT = [{ b: [[0, 0, 0], [0, 6, 0], [0, 6, 6], [0, 0, 6]], n: [-1, 0, 0], f: "#e58b3a" }, { b: [[0, 0, 0], [6, 0, 0], [6, 0, 6], [0, 0, 6]], n: [0, -1, 0], f: "#5aaede" }, { b: [[0, 0, 6], [6, 0, 6], [6, 6, 6], [0, 6, 6]], n: [0, 0, 1], f: "#9a7bd0" }];
const plusv = (p, n, k) => p.map((v, i) => v + n[i] * k);
function umDiagonale(p, w) { const k = [-1, -1, 1].map(v => v / Math.sqrt(3)), q = minus(p, WS), c = Math.cos(w), s = Math.sin(w), x = kreuz(k, q), d = mal(k, q) * (1 - c); return q.map((v, i) => v * c + x[i] * s + k[i] * d + WS[i]); }
function dreiPyramiden(svg, { weg = 3, kopie = null, text = {} }) {
  const add = leer(svg, 440), alle = WT.flatMap(T => [...T.b, WS].map(p => plusv(p, T.n, 3))), P = raum(alle, { x: 370, y: 205, b: 560, h: 350 });
  const teile = WT.map(T => ({ e: [...T.b, WS].map(p => plusv(p, T.n, weg)), f: T.f })).sort((p, q) => q.e.reduce((s, v) => s + blick(v)[2], 0) - p.e.reduce((s, v) => s + blick(v)[2], 0));
  for (const T of teile) koerper(add, P, T.e, PF, { sonst: T.f, zu: true, dick: 3.5 });
  if (kopie !== null) { const e = [...WT[1].b, WS].map(p => umDiagonale(plusv(p, WT[1].n, weg), kopie)); for (const f of PF) add(vieleck(f.map(i => P(e[i])), { fill: "none", stroke: LILA, "stroke-width": 7 })); }
  if (weg < .01 && text.a) { mass(add, P([0, 0, 0]), P([6, 0, 0]), text.a, [-9, 20], "", TEXT); mass(add, P([6, 0, 0]), P([6, 0, 6]), text.a, [14, 20], "", TEXT); mass(add, P([0, 0, 0]), P([0, 6, 0]), text.a, [-20, 0], "t-h", HK); }
  if (text.V) add(schrift([600, 418], text.V)); if (text.K) add(schrift([360, 418], text.K));
}
const wuerfelAuf = t => dreiPyramiden($("w1"), { weg: 3 * weich(t, 700, 1500), text: t < 700 ? { a: "6 cm" } : { K: t > 2200 ? "one pyramid: ?" : null } });
wuerfelAuf(0);
function pyrGleich(t) { const D = 120 * GRAD, w = D * (weich(t, 1700, 1500) + weich(t, 3500, 1500)) * DREHSINN; dreiPyramiden($("w1"), { weg: 3 * (1 - weich(t, 200, 500) + weich(t, 900, 500)), kopie: t > 1500 ? w : null, text: t > 5100 ? { V: "72 cm³ each" } : {} }); }
const DREHSINN = 1;
schritte($("a-w1"), [{ frage: "What is the volume of the whole cube?", einheit: "cm³", wert: 216, nach: () => bewegung($("w1"), 2300, wuerfelAuf), sonst: "The cube is 6 cm long, 6 cm wide and 6 cm tall.", fehler: [{ wert: 36, text: "36 cm² is just one face. You still need the height." }, { wert: 18, text: "You worked out 6 + 6 + 6. Volume is length times width times height." }], hilfen: ["Volume of a cube: length times width times height.", "6 × 6 × 6 = 216."] },
  { frage: "The cube is 216 cm³. It splits into three identical pyramids. They are just turned different ways. What is the volume of one of them?", einheit: "cm³", wert: 72, sonst: "Three identical pyramids make up the cube.", fehler: [{ wert: 108, text: "That is half. But the cube is made of three pyramids." }, { wert: 648, text: "You multiplied by 3. But one pyramid is smaller than the cube." }], hilfen: ["The cube is cut into three equal parts.", "216 ÷ 3 = 72."],
    ok: "216 ÷ 3 = 72. Look at the picture: the purple outline fits exactly on each of the three pyramids. They really are identical.", dann: () => mitTipp($("w1"), [[1700, pyrGleich, "Move the outline to the second one"], [1500, t => pyrGleich(1700 + t), "Move the outline to the third one"], [1900, t => pyrGleich(3500 + t)]]) }]);
const pyrBild = (id, o, hoehe = 390, feld = {}) => pyramide(leer($(id), hoehe), { ...o, feld: { x: 350, y: hoehe / 2 - 24, b: 400, h: hoehe - 100, ...feld } });
pyrBild("r1", { a: 5, h: 6, text: { a: "5 cm", a2: "5 cm", h: "h = 6 cm", G: "B" } });
const DRITTEL = bruch(1, 3); $("satz-p").innerHTML = `V = ${DRITTEL}<span class="a">B</span><span class="h">h</span>`;
$("heft-p").innerHTML = heft([["The base is a square: side times side.", "B = 5 cm × 5 cm = 25 cm²"], ["A pyramid is one third of the box with the same base and the same height.", `V = ${DRITTEL}Bh`], ["Plug in. Taking one third means dividing by 3.", "V = 25 cm² × 6 cm ÷ 3"], ["First multiply, then divide. 25 × 6 is 150, which is what the box would hold. cm² times cm gives cm³.", "V = 150 cm³ ÷ 3"], ["Work it out.", "V = 50 cm³"]]);
const dach = (text = {}) => pyrBild("p1", { a: 9, h: 4, wand: 3, text: { a: "9 m", a2: "9 m", h: "4 m", ...text } }, 440); dach();
const DACHV = [{ wert: 324, text: "That is the whole box, 9 m long, 9 m wide and 4 m tall. The roof comes to a point at the top." }, { wert: 162, text: "You divided by 2. For a triangle it is one half, for a pyramid it is one third." }];
function dachSchachtel(t) { dach(t > 1900 ? { V: "108 m³" } : {}); const svg = $("p1"); svg.setAttribute("viewBox", "0 -80 720 520"); if (t < 300 || t > 1900) return; const P = raum([...pyrEcken(9, 4), [0, -3, 0], [9, -3, 0], [9, -3, 9]], { x: 350, y: 196, b: 400, h: 340 }), k = [[0, 0], [9, 0], [9, 9], [0, 9]], e = [...k.map(([x, z]) => [x, 0, z]), ...k.map(([x, z]) => [x, 4, z])], g = el("g", { opacity: weich(t, 300, 400) - weich(t, 1500, 400) }); svg.append(g);
  koerper(q => (g.append(q), q), P, e, [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], { sonst: LILA, kante: LILA, dick: 5 }); }
schritte($("a-p1"), [{ frage: "What is the area B of the base of the roof?", einheit: "m²", wert: 81, nach: () => dach({ G: "81 m²" }), sonst: "The base is the square under the roof.", fehler: [{ wert: 36, text: "36 would be 9 + 9 + 9 + 9 or 9 × 4. The base is the square: 9 m long and 9 m wide." }, { wert: 18, text: "You worked out 9 + 9. To find an area, you multiply." }, ...DACHV], hilfen: ["The base is a square, 9 m long and 9 m wide.", "9 × 9 = 81."] },
  { frage: "The area of the base is 81 m², and the height is 4 m. How many cubic meters of air are under the roof?", einheit: "m³", wert: 108, sonst: n => Math.abs(n - 106.92) < .1 || n === 107 ? "Almost. Divide by exactly 3, because 0.33 is not exact enough." : "Area of the base times height, then take one third of that.", fehler: [...DACHV, { wert: 27, text: "That is one third of 81. You forgot the height." }],
    hilfen: [`V = ${DRITTEL}Bh.`, "81 × 4 = 324. That is how big the box with the same base and height would be.", "One third of that: 324 ÷ 3 = 108."], ok: "81 × 4 = 324, and one third of that is 324 ÷ 3 = 108.", dann: () => bewegung($("p1"), 2400, dachSchachtel) }]);
kegelbild($("k1"), { r: 5, h: 6, hoehe: 380, text: { r: "r = 5 cm", h: "h = 6 cm" } });
$("satz-k").innerHTML = `V = ${DRITTEL}<span class="a">πr²</span><span class="h">h</span>`;
$("heft-k").innerHTML = heft([["The base is a circle. Its area is πr².", `V = ${DRITTEL}πr²h`], ["First the base: 5 × 5 = 25, times 3.14. π is rounded, so we write ≈ here.", "B ≈ 3.14 × 25 = 78.5 cm²"], ["Multiply by the height. That is what a cylinder with the same base and height would hold.", "78.5 cm² × 6 cm = 471 cm³"], ["Take one third of that.", "V ≈ 471 cm³ ÷ 3 = 157 cm³"]]);
const eis = (V, voll = 0) => kegelbild($("k2"), { r: 3, h: 12, ab: true, hoehe: 430, voll, farbe: WAFFEL, deck: .4, text: { r: "3 cm", h: "12 cm", V } }); eis("V = ?");
const kegelFalsch = (r, h) => [irr(p => p * r * r * h, "That is the cylinder with the same base and height. Only one third of that fits into the cone."), irr(p => p * r * r * h / 2, "You divided by 2. For a cone it is one third, so divide by 3."), irr(p => p * 4 * r * r * h / 3, "You used the diameter. In πr² you need the radius."), irr(p => p * 2 * r * h / 3, "You worked out r × 2 instead of r × r. r² means r times itself."), irr(p => p * r * h / 3, "You only multiplied by the radius once. r² means r × r."), irr(p => p * r * r, "That is the area of the base. You still need the height and the one third."), { wert: r * r * h / 3, text: "The π is still missing." }, mal3(r * r * h)];
frag($("a-k2"), { frage: "How many cubic centimeters of ice cream fit inside?" + NUR_EINS, einheit: "cm³", ...mitPi(p => p * 36), fehler: kegelFalsch(3, 12), sonst: fast3(113, "Area of the base times height, then take one third of that."), dann: () => bewegung($("k2"), 2600, t => eis(t < 2400 ? null : "113 cm³", Math.max(.001, weich(t, 300, 2000)))),
  hilfen: ["The base is the circle at the opening: 3.14 × 3² = 3.14 × 9 = 28.26 cm².", "Multiply by the height: 28.26 × 12 = 339.12. That is what a cylinder with the same base and height would hold.", "One third of that: 339.12 ÷ 3 = 113.04. Rounded, that is 113.0."], ok: "3.14 × 3² × 12 ÷ 3 = 113.04, which rounds to 113.0." + taste(p => p * 36, "cm³") });
const TM = 56;
function tipi(r, { stab = null, namen = null, d = null } = {}) {
  const svg = $("h1"), add = leer(svg, 470), h = Math.sqrt(25 - r * r), o = { x: 350, y: 328, R: r * TM, H: h * TM * CN, ab: false };
  const alleStangen = [40, 115, 160, 200, 250, 305].map(w => w + (d || 0)), vorne = w => Math.sin(w * GRAD) > 0, p = [...alleStangen.filter(vorne), ...alleStangen.filter(w => !vorne(w))].map(w => [o.x + o.R * Math.cos(w * GRAD), o.y + o.R * SN * Math.sin(w * GRAD)]), S = [o.x, o.y - o.H]; const nv = alleStangen.filter(vorne).length; for (const q of p.slice(nv)) add(linie(q, S, { stroke: "#a98a5e", "stroke-width": 3 }));
  if (profAn) { const frei = h * (1 - .75 / r), k = Math.min(1, Math.max(.35, (frei - .05) / 1.65)); const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${o.x - .75 * TM * Math.min(1, r / 2)} ${o.y + 8}) scale(${TM / 100} ${TM / 100 * k})` }); g.innerHTML = profBild("steht"); svg.append(g); }
  for (const q of p.slice(0, nv)) add(linie(q, S, { stroke: "#a98a5e", "stroke-width": 3 }));
  kegel(add, { ...o, farbe: WAFFEL, deck: .25, grund: null, text: { h: namen === null && d === null ? `${zahl(h, 1)} m` : null, s: namen === null && d === null ? "5 m" : null, r: namen === null && d === null ? `${zahl(r, 1)} m` : null } });
  if (d !== null) return tipiMasse(add, o, d);
  if (namen !== null) { const n = kegel(add, { ...o, farbe: "none", deck: 0, grund: null, text: { h: "h = 3 m", s: "ℓ = 5 m", r: "r = 4 m" } }), T = [...svg.querySelectorAll("text")], L = [...svg.querySelectorAll("line")]; const hT = T.find(e => e.textContent[0] === "h"), sT = T.find(e => e.textContent[0] === "ℓ"), dick = w => L.filter(e => e.getAttribute("stroke") === w && +e.getAttribute("stroke-width") > 5);
    nameFliegt(hT, namen, 200, [90, 30], dick(HK)); nameFliegt(sT, namen, 1500, [600, 30], dick(HD)); }
  if (stab !== null) { add(linie([60, S[1]], [690, S[1]], { stroke: HK, "stroke-width": 2.5, "stroke-dasharray": "9 8" })); stabDreht(add, o, stab); }
}
function tipiMasse(add, { x, y, R, H }, d) {
  const B = K3.blick({ x, y, m: 1, drehung: d }), c = Math.cos(d * GRAD), seite = c >= -1e-9 ? 1 : -1, M = [x, y], S = [x, y - H], Q = B.P(R, 0, 0), ry = R * SN, l = Math.hypot(H, R), ab = 18 + 16 * R / l, blass = ruhig ? 1 : Math.max(.25, Math.min(1, Math.abs(c) / .2)), w = 15 / CN, anker = s => s > 0 ? "start" : "end";
  const e = [B.P(15, 0, 0), B.P(15, w, 0), B.P(0, w, 0)], text = (p, t, kl, a) => add(schrift(p, t, kl, a)).setAttribute("opacity", blass), punkt = (p, q, f) => add(linie(p, q, { stroke: f, "stroke-width": 2, "stroke-dasharray": "3 7", opacity: blass }));
  add(zug(e, { stroke: TEXT, "stroke-width": 2.5 })); add(linie(M, Q, { stroke: RAD, "stroke-width": 7 }));
  const q = Math.max(.42, Math.min(.68, ry / H + .2)), hy = y - H * q, hx = x - seite * R * (1 - q) * 1.06; punkt([x, hy], [hx - seite * 14, hy], HK);
  const s = [[x, y - H], Q].reduce((a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), sp = [x + seite * (R / 2 + H / l * ab), y - H / 2 - R / l * ab]; if (Math.abs(sp[0] - s[0]) > 60) punkt(s, [sp[0] - seite * 8, sp[1]], HD);
  const zuerst = Math.sin(d * GRAD) < 0, sl = () => add(linie(Q, S, { stroke: HD, "stroke-width": 7 })); if (zuerst) sl(); add(linie(M, S, { stroke: HK, "stroke-width": 6 })); if (!zuerst) sl();
  add(el("circle", { cx: x, cy: y, r: 6, fill: TEXT }));
  text([hx - seite * 22, hy], "h = 3 m", "t-h", anker(-seite)); text(sp, "ℓ = 5 m", "t-hd", anker(seite)); add(schrift([x + R / 2 * c, y + ry + 25], "r = 4 m", "t-klein"));
}
const tipiFertig = t => { if (t < 3900) tipi(4, { stab: weich(t, 400, 1300) - weich(t, 2700, 1000) }); else if (t < 6700) tipi(4, { namen: t - 3900 }); else tipi(4, { d: 0 }); K3.bis($("h1"), t < 6700, { was: "Tent", zeichne: d => tipi(4, { d }) }); };
{ const reg = $("fuss"), txt = $("h1-text"), aus = $("a-h1"), wert = () => +reg.value, h = r => Math.sqrt(25 - r * r); let zu = false; tipi(wert());
  reg.oninput = () => { tipi(wert()); txt.textContent = `The tent is now ${zahl(h(wert()), 1)} m tall.`; };
  reg.onchange = () => { if (zu || Math.abs(h(wert()) - 3) > .07) { if (!zu) txt.textContent = `The tent is ${zahl(h(wert()), 1)} m tall. ${h(wert()) > 3 ? "It needs to be lower. Keep sliding." : "That is too low. Slide back a little."}`; return; }
    zu = true; reg.value = 4; reg.disabled = true; txt.textContent = ""; aus.hidden = false; aus.className = "antwort ok"; aus.innerHTML = fest('<div><p><strong>That’s right.</strong> The poles are still 5 m long, but the tent is only 3 m tall. Slanted and straight up are two different lengths. So they have two names:</p><p><strong class="h">Height h</strong>: straight down from the tip to the ground.<br><strong class="hd">Slant height ℓ</strong>: along the slanted side of the cone, from the tip to the edge. Some books write s.</p></div>'); geloest(aus, aus); inSicht(aus); bewegung($("h1"), 6700, tipiFertig, 92); }; }
kegelbild($("h2"), { r: 5, h: 12, hoehe: 430, text: { r: "r = 5 cm", h: "h = ?", s: "ℓ = 13 cm" } });
$("heft-h").innerHTML = heft([["h and r form a right angle. Together with ℓ they make a right triangle. The slant height ℓ is across from the right angle, so it is the hypotenuse.", "h² + r² = ℓ²"], ["Plug in what you know.", "h² + 5² = 13²"], ["Work out the squares.", "h² + 25 = 169"], ["The 25 has to go. Subtract 25 from both sides of the equation.", "h² = 144"], ["What number times itself is 144? That is the square root.", "h = √144 = 12 cm"]]);
const haufen = (id, text) => kegelbild($(id), { r: 8, h: 6, hoehe: 350, breite: 420, farbe: "#d9b35c", deck: .4, text: { r: "8 m", ...text } });
haufen("h3", { h: "?", s: "10 m" }); haufen("h4", { h: "6 m", s: "10 m", V: "V = ?" });
schritte($("a-h3"), [{ frage: "What is h², the square of the height?", einheit: "m²", wert: 36, sonst: "h and r are the legs next to the right angle, and ℓ is across from it: h² + r² = s².", fehler: [{ wert: 164, text: "You worked out 100 + 64. But ℓ is the hypotenuse, the longest side. You have to subtract." }, { wert: 2, text: "You worked out 10 − 8. Square the numbers first." }, { wert: 4, text: "You worked out 10 − 8 first. Square each number first." }], hilfen: ["There is a right angle between h and r. So h² + r² = s².", "Plug in: h² + 64 = 100.", "100 − 64 = 36."] },
  { frage: "h² is 36 m². How tall is the pile?", einheit: "m", wert: 6, tol: .01, sonst: "What number times itself is 36?", fehler: [{ wert: 18, text: "You cut 36 in half. We want the number that gives 36 when you multiply it by itself." }, { wert: 2, text: "You worked out 10 − 8. With the Pythagorean theorem, you work with the squares." }, { wert: 10, text: "10 m is the slant height. Straight up, the pile is not as tall." }], hilfen: ["We want the square root of 36.", "6 × 6 = 36, so h = 6 m."], ok: "6 × 6 = 36. Look at the picture: the 10 m tape measure sticks far out above the pile when you hold it straight up.",
    dann: () => bewegung($("h3"), 3600, t => { const o = haufen("h3", { h: "6 m", s: t < 300 ? "10 m" : null }), S = o.y - o.H; if (t < 300) return; const O = 100; $("h3").setAttribute("viewBox", `0 ${-O} 720 ${350 + O}`); o.add(linie([80, S], [700, S], { stroke: HK, "stroke-width": 2.5, "stroke-dasharray": "9 8" })); stabDreht(o.add, o, weich(t, 700, 1500), "10 m"); }) }]);
frag($("a-h4"), { frage: "How many cubic meters of sand is that?" + NUR_EINS, einheit: "m³", ...mitPi(p => p * 128), fehler: [irr(p => p * 640 / 3, "You used the slant height of 10 m. The formula needs the height, measured straight up."), irr(p => p * 640, "You used the slant height, and the one third is missing."), ...kegelFalsch(8, 6)], sonst: fast3(401.9, "Area of the base times height, then take one third of that. Which number is the height?"),
  hilfen: ["You need the height h = 6 m. You don’t need the slant height of 10 m here.", "Base: 3.14 × 8² = 3.14 × 64 = 200.96 m².", "200.96 × 6 = 1,205.76. One third of that: 1,205.76 ÷ 3 = 401.92. Rounded, that is 401.9."],
  ok: "3.14 × 8² × 6 ÷ 3 ≈ 401.9." + taste(p => p * 128, "m³") + " A large truck carries about 10 m³. So it would have to make about 40 trips.", dann: () => bewegung($("h4"), 1700, t => haufenWaechst(t)) });
function haufenWaechst(t) { const u = Math.max(.05, Math.cbrt(weich(t, 200, 1300))), { x, y, R, H } = haufen("h4", { h: "6 m", V: t > 1500 ? "401.9 m³" : null }); if (t > 1500) return; const add = leer($("h4"), 350); kegel(add, { x, y, R: R * u, H: H * u, farbe: "#d9b35c", deck: .6, grund: null }); }
function innenDreieck(hs = "?", t = 9e3) {
  const add = leer($("s1"), 380), { M, F, S } = pyramide(add, { a: 6, h: 4, feld: { x: 200, y: 180, b: 340, h: 250 }, text: { a: "6 cm", innen: true, h: " ", hs: " " } }), m = 46, A = [500, 262], B = [500 + 3 * m, 262], C = [500, 262 - 4 * m], u = weich(t, 500, 1500), q = [M, F, S].map((p, i) => misch(p, [A, B, C][i], u));
  add(vieleck(q, { fill: hellVon(BLAU, 22) })); add(linie(q[0], q[1], { stroke: BLAU, "stroke-width": 7 })); add(linie(q[0], q[2], { stroke: HK, "stroke-width": 7 })); add(linie(q[1], q[2], { stroke: HD, "stroke-width": 7 }));
  if (u === 1) { add(zug([[A[0] + 18, A[1]], [A[0] + 18, A[1] - 18], [A[0], A[1] - 18]], { stroke: TEXT, "stroke-width": 2.5 })); add(schrift([A[0] + 1.5 * m, A[1] + 28], "3 cm", "t-gross")); add(schrift([A[0] - 14, A[1] - 2 * m], "4 cm", "t-h", "end")); add(schrift([A[0] + 1.5 * m + 18, A[1] - 2 * m - 12], hs, "t-hd", "start")); }
}
innenDreieck(); beimZeigen["seite-1"] = einmal(() => vorfuehren("s1", 2200, t => innenDreieck("?", t)));
function hsName(t) { const add = leer($("s1"), 380), { F, S } = pyramide(add, { a: 6, h: 4, feld: { x: 330, y: 180, b: 380, h: 270 }, text: { a: "6 cm", h: "h = 4 cm", hs: t > 1300 ? "ℓ = 5 cm" : " " } });
  if (t <= 1300) { const u = weich(t, 200, 1000), v = [[638, 262], [500, 78]]; add(linie(misch(v[0], F, u), misch(v[1], S, u), { stroke: HD, "stroke-width": 9 })); } else { const T = [...$("s1").querySelectorAll("text")].find(e => e.textContent.startsWith("ℓ =")), l = [...$("s1").querySelectorAll("line")].filter(e => e.getAttribute("stroke") === HD && +e.getAttribute("stroke-width") > 5); nameFliegt(T, t, 1400, [600, 30], l); } }
schritte($("a-s1"), [{ frage: "What is the square of the length of the red line segment?", einheit: "cm²", wert: 25, sonst: "The red segment is across from the right angle. It is the hypotenuse.", fehler: [{ wert: 7, text: "You worked out 3 + 4. Square the numbers first: 3² and 4²." }, { wert: 49, text: "You added 3 + 4 first and then squared. Square each number first." }], hilfen: ["Pythagorean theorem: 3² + 4² is the square of the red segment.", "9 + 16 = 25."] },
  { frage: "The square of the red segment is 25 cm². How long is it?", einheit: "cm", wert: 5, tol: .01, sonst: "What number times itself is 25?", fehler: [{ wert: 12.5, text: "You cut 25 in half. We want the number that gives 25 when you multiply it by itself." }], hilfen: ["We want the square root of 25.", "5 × 5 = 25, so 5 cm."], ok: 'The red segment is 5 cm long, but the height is only 4 cm. The red one is called the <strong class="hd">slant height</strong>, <strong class="hd">ℓ</strong> for short. It is the height of a lateral face, one of the four triangles on the outside.', dann: () => danach("s1", 3200, hsName) }]);
const N1 = { a: 6, h: 4 };
{ const add = leer($("n1"), 370), m = 36, x = 570, y = 262, a = 3 * m, b = 5 * m; pyramide(add, { ...N1, feld: { x: 190, y: 172, b: 320, h: 240 }, text: { a: "6 cm", hs: "ℓ" } });
  add(el("rect", { x: x - a, y: y - b, width: 2 * a, height: b, fill: "none", stroke: GRAU, "stroke-width": 3, "stroke-dasharray": "9 8" })); add(vieleck([[x - a, y], [x + a, y], [x, y - b]], { fill: MM, stroke: TEXT, "stroke-width": 4 })); add(linie([x, y], [x, y - b], { stroke: HD, "stroke-width": 7 }));
  add(schrift([x + 12, y - b * .18], "5 cm", "t-hd", "start")); mass(add, [x - a, y], [x + a, y], "6 cm", [0, 20], "", TEXT); }
const n1auf = (t, text) => { const u = weich(t, 300, 2200); netzP($("n1"), { ...N1, hoehe: 540, u, text }); };
const N1V = [{ wert: 48, text: "48 is the volume in cm³. The question asks for the area on the outside." }, { wert: 84, text: "You used the height of 4 cm for the triangles. But the height of each triangle is the slant height, ℓ = 5 cm." }, { wert: 156, text: "You didn’t cut the triangles in half. Triangle: base times height, divided by 2." }, { wert: 60, text: "Those are the four triangles. The square at the bottom is still missing." }];
schritte($("a-n1"), [{ frage: "What is the area of one of the four triangles?", einheit: "cm²", wert: 15, sonst: "Triangle: base times height, divided by 2. Which height is on the triangle itself?", fehler: [{ wert: 30, text: "That is the rectangle around the triangle. The triangle is half as big." }, { wert: 12, text: "You used 4 cm. The height of the triangle is ℓ = 5 cm." }, ...N1V], hilfen: ["The triangle is 6 cm wide at the bottom. Its height is ℓ = 5 cm.", "6 × 5 ÷ 2 = 15."], nach: () => { $("n1-allein").hidden = true; bewegung($("n1"), 2700, t => n1auf(t, { hs: "5 cm", a: "6 cm", D: "15 cm²" })); } },
  { frage: "One triangle is 15 cm². What is the total surface area, meaning the square and the four triangles?", einheit: "cm²", wert: 96, sonst: "Look at the net: add up all the faces.", fehler: [...N1V, { wert: 51, text: "You only took one triangle. There are four." }, { wert: 81, text: "You took three triangles. There are four." }, { wert: 36, text: "That is just the square." }], hilfen: ["The square at the bottom: 6 × 6 = 36 cm².", "Four triangles: 4 × 15 = 60 cm².", "36 + 60 = 96."],
    ok: '36 + 4 × 15 = 96. The area of the four triangles together is called the <strong class="u">lateral area LA</strong>. The formula is <span class="nowrap">SA = B + LA</span>. This is an area, so use cm², not cm³.', dann: () => bewegung($("n1"), 2700, t => netzP($("n1"), { ...N1, hoehe: 540, u: weich(t, 100, 900) < 1 ? 1 - weich(t, 100, 900) : weich(t, 1100, 1500), text: { G: "36 cm²", D: "15 cm²" } })) }]);
pyrBild("o1", { a: 12, h: 8, text: { a: "a = 12 cm", h: "h = 8 cm", hs: "ℓ = ?", innen: true } }, 370);
$("satz-o").innerHTML = 'SA = <span class="a">B</span> + <span class="u">LA</span>';
$("heft-o").innerHTML = heft([["First find the slant height. In the shaded triangle, h and half of side a are next to the right angle. Half of 12 cm is 6 cm.", "ℓ² = 8² + 6² = 100"], ["Take the square root.", "ℓ = √100 = 10 cm"], ["The base is a square.", "B = 12 × 12 = 144 cm²"], ["The lateral area is made up of four matching triangles. Each one is 12 cm wide and 10 cm tall.", "LA = 4 × 12 × 10 ÷ 2 = 240 cm²"], ["Add the two together.", "SA = 144 + 240 = 384 cm²"]]);
const turm = (text = {}) => pyrBild("t2", { a: 10, h: 12, wand: 7, text: { a: "10 m", h: "12 m", hs: "?", ...text } }, 500, { b: 420 }); turm();
const TV = [{ wert: 360, text: "You counted the square at the bottom too. But there is no roof there, that is where the tower is." }, { wert: 240, text: "You used the height of 12 m. The faces of the roof are slanted, so they are longer." }, { wert: 520, text: "You didn’t cut the triangles in half." }, { wert: 400, text: "That is the volume in m³. The question asks about the metal on the roof." }];
schritte($("a-t2"), [{ frage: "How long is the red segment, the slant height ℓ? It goes from the middle of a bottom edge of the roof up to the tip.", einheit: "m", wert: 13, tol: .01, nach: () => turm({ hs: "13 m" }), sonst: "Look for the right triangle inside: height, half a side and ℓ.", fehler: [{ wert: 15.62, tol: .1, text: "You used the whole side, 10 m. From the middle to the edge is only half of that." }, { wert: 17, text: "You worked out 12 + 5. Square the numbers first." }, { wert: 169, text: "That is s². You still need the square root." }, { wert: 12, text: "12 m is the height. The slanted segment is longer." }, ...TV], hilfen: ["From the middle to the edge is half a side: 10 ÷ 2 = 5 m.", "ℓ² = 12² + 5² = 144 + 25 = 169.", "13 × 13 = 169, so ℓ = 13 m."] },
  { frage: "Each triangle is 10 m wide at the bottom, and ℓ is 13 m. How many square meters of metal does the roof need?", einheit: "m²", wert: 260, sonst: "The roof is made of four triangles. First find the area of one.", fehler: [...TV, { wert: 65, text: "That is one triangle. The roof has four." }], hilfen: ["One triangle: 10 × 13 ÷ 2 = 65 m².", "Four triangles: 4 × 65 = 260."], ok: "4 × 65 = 260. Here you only need the lateral area. The tower is under the roof, so there is no metal there.",
    dann: () => bewegung($("t2"), 2700, t => netzP($("t2"), { a: 10, h: 12, u: weich(t, 300, 2200), text: { D: "65 m²" }, hoehe: 500, boden: false })) }]);
function mantel(t, M = null) {
  const add = leer($("m1"), 378), m = 12, s = 20 * m, r = 6 * m, W = 2 * Math.PI * r / s, x0 = 130, x1 = 520, y = 44, los = weich(t, 500, 900), x = mix(x0, x1, los), u = weich(t, 1500, 1900), v = weich(t, 4000, 1900), N = 18, tilt = (20 + 70 * u) * GRAD, b0 = Math.asin(r / s), k = Math.sin(mix(b0, Math.PI / 2, u)), kb = Math.sqrt(1 - k * k), hut = { R: r, H: s * Math.cos(b0) * CN, farbe: LILA, deck: .3, grund: null }, yh = y + hut.H;
  kegel(add, { ...hut, x: x0, y: yh, text: { r: "r = 6 cm", s: "ℓ = 20 cm" } }); for (const [a, b] of [[-14, .5], [12, .68], [-34, .8], [-2, .86], [-10, .3]]) add(el("circle", { cx: x0 + a, cy: y + hut.H * b, r: 6, fill: LILA, opacity: .55 })); add(el("circle", { cx: x0, cy: y - 6, r: 13, fill: LILA }));
  if (!los) return;
  if (!u) { kegel(add, { ...hut, x, y: yh }); return; }
  if (!v) { const Q = 54, ort = i => { const w = (-W / 2 + W * i / Q) / k; return [x + s * k * Math.sin(w), y + s * (kb * Math.cos(tilt) + k * Math.cos(w) * Math.sin(tilt)), Math.cos(w)]; }, q = Array.from({ length: Q }, (_, i) => [ort(i), ort(i + 1)]).sort((p, z) => p[0][2] + p[1][2] - z[0][2] - z[1][2]);
    for (const [a, b] of q) { const f = a[2] + b[2] > 0 ? MM : hellVon(LILA, 40); add(vieleck([[x, y], a, b], { fill: f, stroke: f, "stroke-width": 1 })); } const R = Array.from({ length: Q + 1 }, (_, i) => ort(i)); add(zug([[x, y], ...R, [x, y]], { stroke: TEXT, "stroke-width": 4 })); add(linie([x, y], R[Q], { stroke: HD, "stroke-width": 7 })); return; }
  const B = Math.PI * r / N; for (let i = 0; i < N; i++) { const um = i % 2, w0 = -W / 2 + (i + .5) * W / N, w = mix(w0, um ? Math.PI : 0, v), A = [mix(x, x - Math.PI * r / 2 + (i + .5) * B, v), mix(y, um ? y + s + 12 : y + 12, v)], p = [-.5, -.25, 0, .25, .5].map(z => w + z * W / N).map(z => [A[0] + s * Math.sin(z), A[1] + s * Math.cos(z)]); add(vieleck([A, ...p], { fill: um ? hellVon(LILA, 34) : MM, stroke: LILA, "stroke-width": 1.5 })); }
  if (v === 1) { const a = x - Math.PI * r / 2, b = x + Math.PI * r / 2, h = y + 12; nameFliegt(mass(add, [a, h + s], [b, h + s], "πr", [0, 14], "t-z", LILA), t, 6000, [90, 350]); add(linie([b, h], [b, h + s], { stroke: HD, "stroke-width": 7 })); add(schrift([b + 16, h + s / 2], "ℓ", "t-hd", "start")); if (M) add(schrift([x, h + s / 2], M)); }
}
mantel(0); beimZeigen["mantel-1"] = einmal(() => vorfuehren("m1", 7000, mantel));
$("satz-m").innerHTML = 'LA = <span class="u">πr</span><span class="hd">ℓ</span>';
frag($("a-m1"), { frage: "How many square centimeters of paper does the party hat need, without a tab for gluing?" + NUR_EINS, einheit: "cm²", ...mitPi(p => p * 120), sonst: fast(376.8, "LA = πrℓ. Plug in the radius and the slant height."), fehler: [irr(p => p * 240, "You used the whole circumference. The rectangle is only half as wide, because the other half of the edge is on top."), irr(p => p * 156, "You counted the circle at the bottom. A party hat is open at the bottom."), irr(p => p * 240 * 3, "That would be r²ℓ. In the lateral area, r appears only once."), irr(p => p * 36, "That is the circle at the bottom. We want the paper on the outside."), { wert: 120, text: "The π is still missing." }, mal3(360)],
  hilfen: ["LA = πrℓ. The radius is 6 cm and the slant height is 20 cm.", "3.14 × 6 = 18.84. Times 20 gives 376.8."], ok: "3.14 × 6 × 20 = 376.8." + taste(p => p * 120, "cm²") + " Here you need the slant height ℓ, not the height.", dann: () => danach("m1", 7000, t => mantel(t, "376.8 cm²")) });
pyrBild("q1", { a: Math.sqrt(20), h: 9, text: { h: "h = ?", G: "B = 20 cm²", V: "V = 60 cm³" }, vPlatz: [560, 60] }, 400);
$("heft-q").innerHTML = heft([["The rule stays the same.", `V = ${DRITTEL}Bh`], ["Plug in what you know.", `60 = ${DRITTEL} × 20h`], ["The one third has to go. The opposite of dividing by 3 is multiplying by 3. Multiply both sides of the equation by 3. That is how big the box with the same base and height would be.", "180 = 20h"], ["The opposite of multiplying is dividing. Divide both sides of the equation by 20.", "180 ÷ 20 = h"], ["Calculate. cm³ divided by cm² gives cm.", "h = 9 cm"]]);
function tiefe(h, becher = "?", voll = 0) {
  const add = leer($("q2"), 440), m = 21, R = Math.sqrt(25 / Math.PI) * m, H = 12 * m * CN, o = 104, y = o + H, [a, b] = [160, 545];
  for (const q of [o, y]) add(linie([q === y ? a + 16 : a + R + 8, q], [b - R - 8, q], { stroke: HK, "stroke-width": 3, "stroke-dasharray": "9 8" })); mass(add, [300, y], [300, o], h, [24, 0], "t-h", HK);
  kegel(add, { x: a, y: o, R, H, ab: true, voll, farbe: WAFFEL, deck: .4 }); zyl(add, { x: b, y, R, h: H, glas: true }); add(ellipse(b, o, R, { fill: GELB, "fill-opacity": .45, stroke: TEXT, "stroke-width": 4 }));
  for (const x of [a, b]) add(schrift([x, o - 46], "25 cm²", "t-fl")); add(schrift([a, 408], "Cone: 100 cm³")); add(schrift([b, 408], `Cup: ${becher}`));
}
tiefe("h");
const QV = [{ wert: 4, text: "You worked out 100 ÷ 25. That is how deep a cup would be. A cone is only one third of that, so it has to be deeper." }, { wert: 2500, text: "You multiplied. But 100 cm³ is already the volume. Work backward." }];
schritte($("a-q2"), [{ frage: "Next to it is a cup with straight sides, the same opening and the same height. How much fits into the cup?", einheit: "cm³", wert: 300, nach: () => tiefe("?", "300 cm³"), sonst: "How many ice cream cones fill a cup like this?", fehler: [{ wert: 33.3, tol: .4, text: "You divided by 3. But the cup holds more than the cone." }, ...QV], hilfen: ["Three cones fill the cup.", "3 × 100 = 300."] },
  { frage: "The cup holds 300 cm³, and the area of the opening is 25 cm². How deep are the cup and the cone?", einheit: "cm", wert: 12, sonst: "For the cup, V = Bh. You know V and B.", fehler: [...QV, { wert: 7500, text: "You multiplied. The opposite of multiplying is dividing." }], hilfen: ["For the cup, V = Bh, so 300 = 25 × h.", "300 ÷ 25 = 12."], ok: "300 ÷ 25 = 12. Check: 25 × 12 ÷ 3 = 100. That works.", dann: () => bewegung($("q2"), 2500, t => tiefe(t < 2300 ? "?" : "12 cm", "300 cm³", Math.max(.001, weich(t, 300, 1900)))) }]);
const PLAN = [["P", true], ["R", true], ["K", false], ["S", true], ["O", false], ["M", false]], TRIPEL = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25]], NETZE = [[24, 16, 20], [8, 3, 5], [10, 12, 13], [16, 6, 10], [18, 12, 15]];
let richtig = 0, nr = 0, zuletzt = "";
function ueben() {
  const [art, gefuehrt] = PLAN[nr] || [wuerfel(["P", "R", "K", "S", "O", "M"]), false], svg = $("s7"); let a, h, r, s, hs, neu; nr++;
  do { if (art === "P" || art === "R") { a = wuerfel([4, 5, 7, 8, 10, 11]); h = wuerfel([6, 9, 12, 15]); neu = `${a} ${h}`; if (h < .8 * a || h > 2.5 * a || (a === 5 && h === 6)) neu = zuletzt; }
    else if (art === "K") { r = wuerfel([2, 4, 5, 6, 7, 9, 10]); h = wuerfel([5, 7, 8, 10, 11, 14]); neu = `${r} ${h}`; if (h === 2 * r || h < .7 * r || h > 3.5 * r) neu = zuletzt; }
    else if (art === "S") { [r, h, s] = wuerfel(TRIPEL); neu = `${r} ${h}`; } else if (art === "O") { [a, h, hs] = wuerfel(NETZE); neu = `${a} ${h}`; } else { r = wuerfel([3, 4, 5, 7, 8]); s = wuerfel([9, 11, 14, 16]); h = Math.sqrt(s * s - r * r); neu = `${r} ${s}`; } } while (neu === zuletzt); zuletzt = neu;
  const z = n => zahl(n, 2), runde = v => eins(v) === zahl(v, 3) ? "" : ` Rounded: ${eins(v)}.`; let bild, geg, liste;
  const zeichneP = (text, v) => pyramide(leer(svg, 400), { a, h, feld: { x: 350, y: 172, b: 380, h: 280 }, text: { ...text, V: v } }), zeichneK = (text, v) => kegelbild(svg, { r, h, hoehe: 400, breite: 360, text: { ...text, V: v } });
  if (art === "P") { const G = a * a, V = G * h / 3; geg = `A pyramid has a square base. The sides of the square are ${a} cm long. The height is ${h} cm.`; bild = v => zeichneP({ a: `${a} cm`, h: `${h} cm` }, v);
    const falsch = [{ wert: G * h, text: "That is the whole box. The pyramid is one third of it." }, { wert: G * h / 2, text: "You divided by 2. For a pyramid it is one third." }, { wert: a * h / 3, text: "You only multiplied by the side once. The base is a square." }, { wert: 4 * a * h / 3, text: "You used the perimeter of the square. You need its area: side times side." }];
    const hG = `The base is a square: ${a} × ${a} = ${G} cm².`, s1 = { frage: "What is the area B of the base?", einheit: "cm²", wert: G, tol: .01, nach: () => { stand(`${geg} <strong>The area of the base is ${G} cm².</strong>`); }, sonst: "The base is the square: side times side.", fehler: [{ wert: 4 * a, text: "That is the perimeter of the square. We want the area." }, { wert: a * h, text: "You used the height. The square is as long as it is wide." }, ...falsch.slice(0, 1)], hilfen: ["The base is a square: side times side.", `${a} × ${a} = ${G}.`] };
    const s2 = { frage: "What is the volume?", einheit: "cm³", wert: V, tol: .01, zeig: () => bild(`${V} cm³`), sonst: n => Math.abs(n - V) < .035 * V ? "Almost. Divide by exactly 3, because 0.33 is not exact enough." : "Area of the base times height, then take one third of that.", fehler: [...falsch, { wert: G, text: "That is only the area of the base." }], hilfen: [...(gefuehrt ? [] : [hG]), `Multiply by the height: ${G} × ${h} = ${G * h}.`, `One third of that: ${G * h} ÷ 3 = ${V}.`], ok: `${gefuehrt ? "" : hG + " "}${G} × ${h} ÷ 3 = ${V}.` };
    liste = gefuehrt ? [s1, s2] : [s2];
  } else if (art === "R") { const G = a * a, V = G * h / 3; geg = `A pyramid has a volume of ${V} cm³. The area of its base is ${G} cm².`; bild = v => zeichneP({ G: `${G} cm²`, h: v || "?" }, `${V} cm³`);
    const falsch = [{ wert: V * G, text: "You multiplied. But you already know the volume. Work backward." }, { wert: h / 9, tol: .06, text: "You divided by 3. Working backward, you have to multiply by 3." }, { wert: h / 3, tol: .06, text: "You divided the volume by the area of the base. That works for a box. For a pyramid, you have to multiply by 3 first." }];
    const s1 = { frage: "A box has the same base and the same height. What is its volume?", einheit: "cm³", wert: 3 * V, nach: () => { stand(`${geg} <strong>The box has a volume of ${3 * V} cm³.</strong>`); }, sonst: "The pyramid is one third of the box.", fehler: [{ wert: V / 3, text: "You divided by 3. But the box is bigger than the pyramid." }, ...falsch], hilfen: ["Three pyramids fill the box.", `3 × ${V} = ${3 * V}.`] };
    const s2 = { frage: "How tall is the pyramid?", einheit: "cm", wert: h, zeig: () => bild(`${h} cm`), sonst: "For the box, V = Bh. How do you get back to h?", fehler: falsch, hilfen: [...(gefuehrt ? [] : [`A box with the same base and height is 3 times as big: 3 × ${V} = ${3 * V} cm³.`]), `For the box, V = Bh, so ${3 * V} = ${G} × h. The opposite of multiplying is dividing.`, `${3 * V} ÷ ${G} = ${h}.`], ok: `3 × ${V} = ${3 * V}, and ${3 * V} ÷ ${G} = ${h}.` };
    liste = gefuehrt ? [s1, s2] : [s2];
  } else if (art === "K" || art === "S") { const vol = p => p * r * r * h / 3, G = rund(3.14 * r * r, 2), V = rund(3.14 * r * r * h / 3, 3), S = art === "S"; geg = S ? `A cone has a radius of ${r} cm. The slant height ℓ is ${s} cm.` : `A cone has a radius of ${r} cm. The height is ${h} cm.`;
    bild = (v, hh = false) => zeichneK(S ? { r: `${r} cm`, s: `${s} cm`, h: v || hh ? `${h} cm` : "?" } : { r: `${r} cm`, h: `${h} cm` }, v);
    const hG = `The base is a circle: 3.14 × ${r * r} = ${z(G)} cm².`, hH = `h² = ${s}² − ${r}² = ${s * s} − ${r * r} = ${h * h}. So h = ${h} cm.`, zyl3 = zahl(G * h, 2);
    const schief = S ? [irr(p => p * r * r * s / 3, "You used the slant height. You need the height, measured straight up."), irr(p => p * r * r * s, "You used the slant height, and the one third is missing.")] : [];
    const s1 = { frage: "What is the height h?", einheit: "cm", wert: h, nach: () => { bild(null, true); $("ueb-pi").hidden = false; stand(`${geg} <strong>The height is ${h} cm.</strong>`); }, sonst: "h and r are next to the right angle: h² + r² = s².", fehler: [{ wert: h * h, text: "That is h². You still need the square root." }, { wert: s - r, text: `You worked out ${s} − ${r}. Square the numbers first.` }, { wert: Math.sqrt(s * s + r * r), tol: .1, text: "You added the squares. But ℓ is the longest side, so subtract." }, { wert: s, text: "That is the slant height. Straight up it is shorter." }, ...schief], hilfen: ["h and r are the legs next to the right angle, and ℓ is across from it: h² + r² = s².", `h² = ${s * s} − ${r * r} = ${h * h}.`, `${h} × ${h} = ${h * h}, so h = ${h} cm.`] };
    const s2 = { frage: "What is the volume?" + NUR_EINS, einheit: "cm³", ...mitPi(vol), zeig: () => bild(`${eins(V)} cm³`), sonst: fast3(V, S ? "Area of the base times height, then one third of that. Which number is the height?" : "Area of the base times height, then one third of that."), fehler: [...schief, ...kegelFalsch(r, h)], hilfen: [...(S && !gefuehrt ? [hH] : []), hG, `Multiply by the height: ${z(G)} × ${h} = ${zyl3}. One third of that: ${zyl3} ÷ 3 ≈ ${eins(V)}.`], ok: `${S && !gefuehrt ? hH + " " : ""}${z(G)} × ${h} ÷ 3 ≈ ${eins(V)}.${taste(vol, "cm³")}` };
    liste = S && gefuehrt ? [s1, s2] : [s2];
  } else if (art === "O") { const D = a * hs / 2, O = a * a + 4 * D; geg = `A pyramid has a square base. The sides of the square are ${a} cm long. The slant height is ℓ = ${hs} cm.`; bild = v => zeichneP({ a: `${a} cm`, hs: `${hs} cm` }, v);
    liste = [{ frage: "What is the total surface area, including the bottom?", einheit: "cm²", wert: O, zeig: () => { netzP(svg, { a, h, hoehe: 480, text: { G: `${a * a}`, D: `${D}` } }); svg.append(schrift([590, 446], "all in cm²")); }, sonst: "One square and four triangles. First find the area of one triangle.", fehler: [{ wert: 4 * D, text: "Those are the four triangles. The bottom is still missing." }, { wert: a * a + D, text: "You only took one triangle. There are four." }, { wert: a * a + 8 * D, text: "You didn’t cut the triangles in half." }, { wert: a * a * hs / 3, tol: .5, text: "You calculated a volume. The question asks for the area on the outside." }, { wert: a * a, text: "That is just the square." }], hilfen: [`The square: ${a} × ${a} = ${a * a} cm².`, `One triangle: ${a} × ${hs} ÷ 2 = ${D} cm². There are four of them: 4 × ${D} = ${4 * D} cm².`, `${a * a} + ${4 * D} = ${O}.`], ok: `${a * a} + 4 × ${D} = ${O}.` }];
  } else { const f = p => p * r * s, M = rund(3.14 * r * s, 2); geg = `A cone has a radius of ${r} cm. The slant height ℓ is ${s} cm.`; bild = v => zeichneK({ r: `${r} cm`, s: `${s} cm` }, v && `LA ≈ ${v}`);
    liste = [{ frage: "What is the lateral area?" + NUR_EINS, einheit: "cm²", ...mitPi(f), zeig: () => bild(`${eins(M)} cm²`), sonst: fast(M, "LA = πrℓ."), fehler: [irr(p => 2 * p * r * s, "You used the whole circumference. It is only half of that: πrℓ."), irr(p => p * r * (r + s), "You counted the circle at the bottom. The lateral area is only the part that goes around."), irr(p => p * r * r * s / 3, "You calculated a volume. The question asks for an area."), irr(p => p * r * r * s, "In the lateral area, r appears only once: πrℓ."), { wert: r * s, text: "The π is still missing." }, mal3(3 * r * s)], hilfen: ["The lateral area of a cone: LA = πrℓ.", `3.14 × ${r} × ${s} = ${z(M)}.${runde(M)}`], ok: `3.14 × ${r} × ${s} = ${z(M)}.${runde(M)}${taste(f, "cm²")}` }];
  }
  const auftrag = { P: "Find the volume.", R: "Find the height.", K: "Find the volume.", S: "Find the volume.", O: "Find the surface area.", M: "Find the lateral area." }[art]; bild(); $("ueb-neu").classList.remove("haupt"); $("ueb-pi").hidden = "PRO".includes(art) || (art === "S" && gefuehrt); stand(geg); svg.setAttribute("aria-label", geg);
  function stand(html) { $("ueb-gegeben").innerHTML = `<strong class="auftrag">${auftrag}</strong> ${fest(html)}`; }
  const ende = liste[liste.length - 1]; ende.offen = true;
  ende.dann = (versuche, stufe) => { ende.zeig();
    if (stufe >= ende.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); };
  if (liste.length > 1) schritte($("a-ueben"), liste); else { $("a-ueben").dataset.soll = ende.wert; frag($("a-ueben"), ende); }
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => rund(+$("a-ueben").dataset.soll, 1);
const POP = { r: 8, h: 15, ab: true, hoehe: 430, farbe: "#d9534a", deck: .25 }, pop = (id, text, extra = {}) => kegelbild($(id), { ...POP, ...extra, text: { r: "8 cm", ...text } });
pop("e1", { s: "17 cm" }); pop("e2", { s: "17 cm", h: "?" });
erwisch([["The holder is a cone: V = Bh ÷ 3", "This line is correct. Dividing by 3 is the same as taking one third."], ["The base is a circle: B ≈ 3.14 × 8² ≈ 201 cm²", "This line is correct. 3.14 × 64 = 200.96."], ["On the popcorn holder I measure h = 17 cm.", null], ["V ≈ 201 × 17 ÷ 3 = 1,139 cm³", "The answer is wrong, yes. But there is a mistake in an earlier line."]].map(a => a.map(x => x && fest(x))),
  { richtig: { 3: fest("17 cm is the slant height ℓ. I calculate the height: h² = 17² − 8²"), 4: "" }, tipp: "Where are the 17 cm in the picture, along the slant or straight up?", ok: "He measured the 17 cm along the slanted outside. That is the slant height ℓ. Look at the picture: held straight up inside the holder, his tape measure sticks out the top. The height is shorter." });
$("zeilen").querySelectorAll("button")[2].addEventListener("click", ev => { if (ev.currentTarget.dataset.lief) return; ev.currentTarget.dataset.lief = 1;
  bewegung($("e1"), 2600, t => { const o = pop("e1", { r: null }), w = weich(t, 400, 1600); stabDreht(o.add, o, w, "17 cm"); if (w === 1) mass(o.add, [o.x, o.y + o.H], [o.x, o.y], "h", [-18, 0], "t-h", HK); }); });
const EV = [irr(p => p * 64 * 17 / 3, "That is what the professor got too. He used the slant height of 17 cm instead of the height.")];
schritte($("a-erwisch"), [{ frage: "What is the height h?", einheit: "cm", wert: 15, nach: () => { pop("e2", { s: "17 cm", h: "15 cm" }); $("pi-erwisch").hidden = false; }, sonst: "h and r are the legs next to the right angle, and ℓ is across from it: h² + r² = s².", fehler: [{ wert: 17, text: "17 cm is the slant height. The height is shorter." }, { wert: 9, text: "You worked out 17 − 8. Square the numbers first." }, { wert: 225, text: "That is h². You still need the square root." }, { wert: 18.79, tol: .1, text: "You added the squares. But ℓ is the longest side, so subtract." }, ...EV], hilfen: ["h² + 8² = 17².", "h² = 289 − 64 = 225.", "15 × 15 = 225, so h = 15 cm."] },
  { frage: "The height is 15 cm and the radius is 8 cm. How many cubic centimeters of popcorn fit inside?" + NUR_EINS, einheit: "cm³", ...mitPi(p => p * 320), sonst: fast3(1004.8, "Area of the base times height, then take one third of that."), fehler: [...EV, ...kegelFalsch(8, 15)], hilfen: ["Base: 3.14 × 64 = 200.96 cm².", "200.96 × 15 = 3,014.4.", "One third of that: 3,014.4 ÷ 3 = 1,004.8."], ok: "200.96 × 15 ÷ 3 = 1,004.8." + taste(p => p * 320, "cm³") + " That is about 1 liter.", dann: () => bewegung($("e2"), 1800, t => popcorn(t)) }]);
function popcorn(t) { const o = pop("e2", { h: t > 1600 ? "15 cm" : null, V: t > 1600 ? "1,004.8 cm³" : null }, { vPlatz: [600, 390], grund: null }), n = 90 * weich(t, 100, 1400), g = el("g"); $("e2").insertBefore(g, $("e2").firstChild); for (let i = 0; i < n; i++) { const f = Math.cbrt((i + 1) / 90), w = i * 2.4, q = Math.sqrt((i * .618) % 1) * .8; g.append(el("circle", { cx: o.x + Math.cos(w) * q * o.R * f, cy: o.y + o.H * (1 - f) + Math.sin(w) * q * o.R * f * SN + 6, r: 11, fill: "#fff3c4", stroke: "#d9b35c", "stroke-width": 2 })); } }
const rest = (t = null) => { const n = t === null ? 0 : Math.min(2, Math.max(0, Math.floor((t - 400) / 2600))), u = t === null || t < 400 || n >= 2 ? 0 : ((t - 400) / 2600) % 1, raus = weich(u, .12, .7), stand = (1 + n + raus) / 3, hebt = (stand - 1 / 3) * RE.H, aus = t === null ? 0 : weich(t, 6300, 1300);
  const p = aus ? [mix(DRIN[0], 620, aus), mix(DRIN[1] - RE.H * 2 / 3, 462, aus) - 60 * Math.sin(Math.PI * aus), 0] : [DRIN[0], DRIN[1] - hebt, u ? Math.sin(t / 160) * 3 : 0, true];
  riesenbild($("x1"), { B: RE, v: u > .1 ? 1 - raus : u / .1, giess: u > .1 && u < .9, stand, p: profAn ? p : null, wie: aus === 1 ? "stolz" : aus ? "erschrickt" : "steht" }); };
rest(); mass(e => ($("x1").append(e), e), [RE.x + RE.R, RE.y], [RE.x + RE.R, RE.y - RE.H], "240 cm", [22, 0], "t-h", HK); { const o = RE.y - RE.H - 26, x = RE.x - 2 * RE.R + 14; $("x1").append(linie([x, o], [x + RE.R, o], { stroke: RAD, "stroke-width": 7 }), schrift([x + RE.R / 2 + 12, o - 46], "50 cm", "t-klein")); }
const XV = [{ wert: 1884, tol: 4, text: "That is what fits into the whole cup. But one cone of water is already in it." }];
schritte($("a-ende"), [{ frage: "How many cubic centimeters fit into the giant cone? Round to the nearest cubic centimeter.", einheit: "cm³", ...mitPi(p => p * 200000), nach: () => {}, sonst: fast3(628000, "Area of the base times height, then take one third of that."), fehler: kegelFalsch(50, 240), hilfen: ["Base: 3.14 × 50² = 3.14 × 2,500 = 7,850 cm².", "Multiply by the height: 7,850 × 240 = 1,884,000. That is what fits into the cup.", "One third of that: 1,884,000 ÷ 3 = 628,000."] },
  { frage: "One cone holds about 628,000 cm³. How many liters is that? 1,000 cm³ is 1 liter. Round to the nearest liter.", einheit: "liters", wert: 628, tol: .6, sonst: "1,000 cm³ is 1 liter. Divide by 1,000.", fehler: [{ wert: 6280, tol: 2, text: "You divided by 100. 1 liter is 1,000 cm³." }, { wert: 62.8, text: "You divided by 10,000. 1 liter is 1,000 cm³." }, ...XV], hilfen: ["1,000 cm³ is 1 liter. So you divide by 1,000.", "628,000 ÷ 1,000 = 628."] },
  { frage: "One cone is 628 liters. One is already in the cup. How many more liters does it take to fill it?", einheit: "liters", wert: 1256, tol: 1.5, sonst: "How many cones fit into the cup? How many are still missing?", fehler: [...XV, { wert: 628, tol: 1, text: "That is just one cone. How many are still missing?" }], hilfen: ["Three cones fill the cup. One is already in it, so two are missing.", "2 × 628 = 1,256."], ok: "2 × 628 = 1,256. Two cones are still missing.",
    dann: () => { $("ende-merke").hidden = false; bewegung($("x1"), 7700, rest, 90); if (profAn) spricht($("blase-ende"), "“Next time I’ll wait for the third cone.”"); } }]);
nachAntwort("a-k2", { satz: "“113 cm³ of ice cream. 10 cm³ of it is already on my jacket.”" });
nachHilfe("a-h4", { seite: "links" });
nachAntwort("zeilen-text", { gesicht: "verlegen" });
starten();

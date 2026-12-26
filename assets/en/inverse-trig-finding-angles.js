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
function dreieck(svg, { w, dreh = 0, spiegel = false, text = {}, ecken = [], farbig = true, winkelText = "A", hoehe = 380, kasten = null, dazu = false }) {
  const g = dreh * RAD, um = ([x, y]) => { if (spiegel) x = -x; return [x * Math.cos(g) - y * Math.sin(g), x * Math.sin(g) + y * Math.cos(g)]; };
  const roh = [[0, 0], [F.cos(w), 0], [F.cos(w), -F.sin(w)]].map(um), xs = roh.map(p => p[0]), ys = roh.map(p => p[1]), [kx, ky, kb, kh] = kasten || [0, 0, 720, hoehe], rand = Object.values(text).some(t => String(t).length > 7) ? 270 : 190;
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
const kasten = (add, x, y, b, h, f) => add(el("rect", { x, y, width: b, height: h, fill: f }));
const mensch = (add, x, boden, h, f = "#2f7d46") => { const r = h * .11; add(el("path", { d: `M${x - r} ${boden}V${boden - h * .45}M${x + r} ${boden}V${boden - h * .45}`, stroke: "#33405a", "stroke-width": r * 1.2 })); add(el("rect", { x: x - r * 1.7, y: boden - h * .78, width: r * 3.4, height: h * .4, rx: r, fill: f })); add(el("circle", { cx: x, cy: boden - h * .88, r: r * 1.15, fill: "#d9a071" })); };
const gleiten = (ms, f, alt = () => false) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u * u * (3 - 2 * u)); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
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
const INV = { sin: x => Math.asin(x) / RAD, cos: x => Math.acos(x) / RAD, tan: x => Math.atan(x) / RAD };
const NAME = { sin: "sine", cos: "cosine", tan: "tangent" }, SEITE = { gegen: "opposite side", an: "adjacent side", hyp: "hypotenuse" }, OBEN = { sin: "gegen", cos: "an", tan: "gegen" }, UNTEN = { sin: "hyp", cos: "hyp", tan: "an" };
const grad = (g, st = 0) => { const r = rund(g, st); return { wert: (r + g) / 2, tol: Math.abs(r - g) / 2 + .006 }; };
function irrwege(f, z, n, st = 0, namen = [SEITE[OBEN[f]], SEITE[UNTEN[f]]]) {
  const v = z / n, g = INV[f](v), ist = grad(g, st), eng = x => ({ wert: x, tol: Math.max(.0006, Math.abs(x) * .006) }), andere = ["sin", "cos", "tan"].filter(k => k !== f);
  const falsch = k => `That is what ${k}⁻¹ gives. But you are given the ${namen[0]} (${zahl(z)}) and the ${namen[1]} (${zahl(n)}). Which key goes with those two?`;
  return [
    { ...eng(v), text: `${zahl(z)} ÷ ${zahl(n)} is only the ratio. To get the angle from it, use ${f}⁻¹.` },
    { wert: g * RAD, tol: .01, text: "Your calculator is in RAD mode. Set it to degrees, DEG or D. Check: sin 30° = 0.5." },
    { ...eng(F[f](v)), text: `You used ${f}, not ${f}⁻¹. Press 2nd or SHIFT first.` },
    { ...eng(1 / F[f](v)), text: `The little ⁻¹ does not mean “1 divided by” here. Use the ${f}⁻¹ key, usually with 2nd or SHIFT.` },
    ...andere.filter(k => k === "tan" || v <= 1).map(k => ({ ...grad(INV[k](v), st), text: falsch(k) })),
    ...(f === "tan" ? [{ ...grad(INV.tan(n / z), st), text: `You calculated ${zahl(n)} ÷ ${zahl(z)}. That gives the other acute angle. The ${namen[0]} has to go first: ${zahl(z)} ÷ ${zahl(n)}.` }] : []),
    { ...grad(g * 10 / 9, st), text: "Your calculator is probably set to GRA or G. Set it to degrees, DEG or D. Check: sin 30° = 0.5." }
  ].filter(i => Math.abs(i.wert - ist.wert) > i.tol + ist.tol);
}
const LAGE = { gegen: "across from the marked angle", an: "between the marked angle and the right angle", hyp: "across from the right angle" };
const ROT = 'path[stroke="#d6382b"]';
const ergebnis = (id, zeichne, wert, { von = [360, 40], ding = ROT, links = null } = {}) => bewegung($(id), 1900, t => { zeichne(); nameFliegt([...$(id).querySelectorAll("text")].filter(e => e.textContent === wert).pop(), t, 100, von, [...$(id).querySelectorAll(ding)]); }, links);
const T0 = "#24221f", himmel = (add, b, h, boden, erde = "#8cc36c", luft = "#cdeafc") => { kasten(add, 0, 0, b, h, luft); kasten(add, 0, boden, b, h - boden + 2, erde); };
function schild(add, x, y, g, text, fuss, keil = .12) {
  const kb = keil === 1 ? .17 : .52, ku = y + g * .6;
  add(linie([x, y + g * .3], [x, fuss], { stroke: "#8d939c", "stroke-width": 8 }));
  add(el("path", { d: `M${x} ${y - g * .8}L${x + g} ${y + g * .75}H${x - g}Z`, fill: "#fff", stroke: "#d6292b", "stroke-width": g * .17, "stroke-linejoin": "round" }));
  if (keil) add(el("path", { d: `M${x - g * kb} ${ku}H${x + g * kb}V${ku - 2 * g * kb * keil}Z`, fill: T0 }));
  const t = add(schrift([x, y + g * (keil === 1 ? .08 : .26)], text)); t.style.cssText = `font-size:${g * (keil === 1 ? .26 : text.length > 4 ? .31 : .38)}px;fill:${T0};stroke:none;font-weight:800`;
}
const DINGE = {
  rutsche: (add, { M, R, T, boden, m }) => {
    for (const x of [R[0] + 6, R[0] + 44]) add(linie([x, boden], [x, T[1]], { stroke: "#8a5a2b", "stroke-width": 9 })); for (let y = T[1] + 26; y < boden - 8; y += 30) add(linie([R[0] + 6, y], [R[0] + 44, y], { stroke: "#8a5a2b", "stroke-width": 6 }));
    add(linie([M[0], M[1] - 5], [T[0], T[1] - 5], { stroke: "#f2b600", "stroke-width": 16 })); mensch(add, R[0] + 135, boden, 1.25 * m, "#d6402b");
  },
  rolltreppe: (add, { M, R, T, boden, H, m }) => {
    kasten(add, T[0], T[1], 720 - T[0], 12, "#7d8794"); const n = 24, dx = (T[0] - M[0]) / n, dy = (T[1] - M[1]) / n; let d = `M${M[0]} ${M[1]}`; for (let i = 0; i < n; i++) d += `v${dy}h${dx}`;
    add(el("path", { d: d + `V${boden}Z`, fill: "#c3cad3" })); add(el("path", { d, fill: "none", stroke: "#5d6672", "stroke-width": 3 }));
    for (const [i, f] of [[8, "#2f7d46"], [17, "#d6402b"]]) mensch(add, M[0] + (i + .5) * dx, M[1] + (i + 1) * dy, 1.7 * m, f); mensch(add, T[0] + 90, T[1], 1.7 * m, "#1259a8");
  },
  leiter: (add, { M, R, T, boden }) => {
    kasten(add, R[0], 0, 720 - R[0], boden, "#dcc3a5"); for (let y = 24; y < boden - 60; y += 130) kasten(add, R[0] + 130, y, 84, 88, "#fff7c9");
    const l = Math.hypot(T[0] - M[0], T[1] - M[1]), v = [-(T[1] - M[1]) / l * 14, (T[0] - M[0]) / l * 14]; for (const s of [0, -1]) add(linie([M[0] + v[0] * s, M[1] + v[1] * s], [T[0] + v[0] * s, T[1] + v[1] * s], { stroke: "#a8641e", "stroke-width": 6 }));
    for (let i = 1; i < 15; i++) { const p = [M[0] + (T[0] - M[0]) * i / 15, M[1] + (T[1] - M[1]) * i / 15]; add(linie(p, [p[0] - v[0], p[1] - v[1]], { stroke: "#a8641e", "stroke-width": 5 })); }
  },
  strasse: (add, { M, R, T, boden, H }) => {
    add(el("path", { d: `M${M[0]} ${M[1]}L${T[0]} ${T[1]}H720V${H}H${M[0]}Z`, fill: "#8cc36c" })); add(linie([0, M[1] - 5], [M[0], M[1] - 5], { stroke: "#6b6f76", "stroke-width": 10 })); add(linie([M[0], M[1] - 5], [T[0], T[1] - 5], { stroke: "#6b6f76", "stroke-width": 10 })); add(linie([T[0], T[1] - 5], [720, T[1] - 5], { stroke: "#6b6f76", "stroke-width": 10 }));
    const a = Math.atan2(T[1] - M[1], T[0] - M[0]) / RAD, g = add(el("g", { transform: `translate(${M[0] + (T[0] - M[0]) * .7} ${M[1] + (T[1] - M[1]) * .7 - 9}) rotate(${a})` })); g.innerHTML = '<rect x="-17" y="-13" width="34" height="9" rx="3" fill="#d6402b"/><path d="M-9-13l4-7h10l5 7z" fill="#a92b1f"/><circle cx="-9" cy="-4" r="4"/><circle cx="9" cy="-4" r="4"/>';
  },
  nichts: () => {}
};
function gelaende(svg, { an, gegen, m, x0 = 70, oben = 40, unten = 72, ding = "nichts", wt = "?", wo = null, r = 60, text = {}, tp = {}, luft, erde, extra }) {
  const boden = oben + gegen * m, M = [x0, boden], R = [x0 + an * m, boden], T = [R[0], oben], H = Math.round(boden + unten), w = INV.tan(gegen / an);
  svg.setAttribute("viewBox", `0 0 720 ${H}`); svg.replaceChildren(); const add = e => (svg.append(e), e); himmel(add, 720, H, boden, erde, luft);
  DINGE[ding](add, { M, R, T, boden, H, m }); extra && extra(add, { M, R, T, boden, H });
  add(linie(M, R, { stroke: FEST.an, "stroke-width": 6 })); add(linie(R, T, { stroke: FEST.gegen, "stroke-width": 6 })); add(linie(M, T, { stroke: text.hyp ? FEST.hyp : T0, "stroke-width": text.hyp ? 6 : 4 }));
  if (wo && w < 40) hell(add, M, w, r);
  if (wt !== null) bogen(add, M, R, T, { r, text: wo ? "" : wt, hell: true, weit: r + 40 }); rechtsZeichen(add, R, M, T, T0, Math.min(22, gegen * m * .5));
  if (wo && w < 40) zeiger(add, [M[0] + wo[0], M[1] + wo[1] + 22], M, w, r);
  if (wo) add(bunt([M[0] + wo[0], M[1] + wo[1]], wt, FEST.winkel));
  if (text.an) add(bunt([(M[0] + R[0]) / 2 + (tp.an?.[0] || 0), boden + 38 + (tp.an?.[1] || 0)], text.an, FEST.an));
  if (text.gegen) add(bunt([R[0] + 14 + (tp.gegen?.[0] || 0), (boden + oben) / 2 + (tp.gegen?.[1] || 0)], text.gegen, FEST.gegen, "start"));
  if (text.hyp) add(bunt([(M[0] + T[0]) / 2 + (tp.hyp?.[0] || 0), (M[1] + T[1]) / 2 + (tp.hyp?.[1] || 0)], text.hyp, FEST.hyp));
  return { w };
}
const zeiger = (add, von, M, w, r) => { const p = [M[0] + r * .62 * F.cos(w / 2), M[1] - r * .62 * F.sin(w / 2)]; add(linie(von, p, { stroke: FEST.winkel, "stroke-width": 3 })); add(el("circle", { cx: p[0], cy: p[1], r: 5, fill: FEST.winkel })); };
const hell = (add, M, w, r) => add(el("path", { d: `M${M[0]} ${M[1]}h${r}A${r} ${r} 0 0 0 ${M[0] + r * F.cos(w)} ${M[1] - r * F.sin(w)}Z`, fill: "#fff" }));
const TUER = .6;
function haus(add, kante, boden, m, H) {
  const p = boden - TUER * m; kasten(add, kante + .35 * m, 0, 720, p, "#dcc3a5");
  kasten(add, kante + .7 * m, p - 2.05 * m, .95 * m, 2.05 * m, "#7a4b2a"); add(el("circle", { cx: kante + .82 * m, cy: p - 1 * m, r: Math.max(3, m * .045), fill: "#f2c94c" }));
  kasten(add, kante, p, 720 - kante + 2, TUER * m, "#a9a49a"); add(linie([kante, p], [720, p], { stroke: "#6f6a60", "stroke-width": 4 }));
}
const brett = (add, A, B) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [(B[1] - A[1]) / l * -7, (B[0] - A[0]) / l * 7]; add(el("polygon", { points: punkte([A, B, [B[0] + n[0], B[1] + n[1]], [A[0] + 12, A[1]]]), fill: "#b9793a", stroke: "#6f431b", "stroke-width": 2, "stroke-linejoin": "round" })); };
const WAGEN = `<path d="M-14-100H4L16-46H84" fill="none" stroke="#5d6672" stroke-width="5"/><path d="M6-88L88-76L80-38H18Z" fill="#dfe5ec" fill-opacity=".55" stroke="#5d6672" stroke-width="4"/><path d="M26-85l4 46M46-82l2 43M66-79v40M10-72l76 5M14-56l70 3" stroke="#5d6672" stroke-width="2"/><path d="M16-46L4-20H70" fill="none" stroke="#5d6672" stroke-width="5"/><path d="M-14-100h14" stroke="#d6402b" stroke-width="8"/><circle cx="4" cy="-8" r="8" fill="#24221f"/><circle cx="66" cy="-8" r="8" fill="#24221f"/>`;
const BUCH = `<g transform="translate(44 -84) rotate(-8)"><rect x="-22" y="-34" width="44" height="50" rx="3" fill="#8a1660"/><rect x="-14" y="-24" width="28" height="12" fill="#fff"/></g>`;
const AYLIN = `<path d="M6-52H34L44-14" fill="none" stroke="#2b3a67" stroke-width="13"/><path d="M40-10h18" stroke="#24221f" stroke-width="8"/><path d="M-4-54V-94" stroke="#1f8a8a" stroke-width="26"/><circle cx="0" cy="-120" r="14" fill="#b97a4e"/><path d="M-13-116q-6-24 13-24t14 14q-12-4-18 0t-9 24z" fill="#2a1a12"/><path d="M0-88L16-62L6-50" fill="none" stroke="#1f8a8a" stroke-width="9"/><path d="M-22-92V-46H26L38-8" fill="none" stroke="#5d6672" stroke-width="5"/><circle cx="0" cy="-30" r="28" fill="none" stroke="#24221f" stroke-width="5"/><path d="M0-58V-2M-28-30H28M-20-50L20-10M20-50L-20-10" stroke="#8d939c" stroke-width="1.5"/><circle cx="42" cy="-8" r="7" fill="none" stroke="#24221f" stroke-width="4"/>`;
const setz = (add, innen, x, y, s, w = 0, spiegel = 1) => { const g = add(el("g", { transform: `translate(${x} ${y}) rotate(${w}) scale(${s * spiegel} ${s})`, "stroke-linecap": "round", "stroke-linejoin": "round" })); g.innerHTML = innen; return g; };
const vorn = (h, x, b) => { let f = x + b; for (let i = 0; i < 12; i++) f = x + Math.sqrt(Math.max(0, b * b - (h(f) - h(x)) ** 2)); return [f, h(f)]; };
function wagen(add, h, x, m) { const [fx, fy] = vorn(h, x, .62 * m), w = Math.atan2(fy - h(x), fx - x) / RAD; return setz(add, WAGEN + BUCH, x, h(x), m / 100, w); }
const schiebt = (w, gesicht = "freundlich") => ["steht", { arm: [107, 107], arm2: [102, 102, 1.43], hand: "faust", schritt: w, gesicht }];
const FILMTEXT = "In the park, Professor Thumb’s monument leans against a post. The post is 1 meter tall and stands 1 meter from the base. The monument is at 45 degrees. The professor imagines a straight monument at 90 degrees. He thinks: a height of 1 meter gives 45 degrees, so a height of 2 meters gives 90 degrees. Now there is a 2 meter post. The monument is steeper, but still leaning. Two children and a dog are watching. The professor gets a small stick and leans just as crooked next to it. Then the children and the dog lean just as crooked too, each on a stick of their own. A card shows the monument as a slanted line next to a dashed vertical line. The 90 degrees get crossed out. At the end the professor stands up straight again. The post is 2 meters tall and stands 1 meter from the base. A question mark stands at the angle between the ground and the monument.";
const ZIEL = { m: 48, x0: 36, boden: 226 };
function rampenEnde(svg, { a, p, w, profBleibt = false }) {
  const { m, x0, boden } = ZIEL, S = [[-9, 0], [0, 0], [5, .3], [6.5, .3], [11.5, .6], [16, .6]], P = S.map(([x, y]) => [x0 + x * m, boden - y * m]);
  const h = q => { for (let i = 1; i < P.length; i++) if (q <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (q - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[5][1]; };
  svg.setAttribute("viewBox", "0 0 720 270"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  himmel(add, 720, 270, boden); haus(add, P[4][0], boden, m);
  add(el("polygon", { points: punkte([P[1], P[2], P[3], P[4], [P[4][0], boden]]), fill: "#a9a49a", stroke: "#6f6a60", "stroke-width": 2 }));
  if (w != null) wagen(add, h, w, m); setz(add, profBild(w != null && Math.abs(w - p) < 40 && !profBleibt ? schiebt(p / 7) : ["steht", { gesicht: profBleibt && w < 380 ? "verlegen" : "freundlich", ...(profBleibt ? {} : { schritt: p / 7 }) }]), p, h(p), m / 100, 0, profBleibt ? 1 : -1); if (a != null) setz(add, AYLIN, a, h(a), m / 100, h(a + 1) - h(a) < 0 ? -3.4 : 0);
}
async function szeneOben() {
  $("szene-ende").innerHTML = '<svg role="img" aria-label="A long, gentle ramp with a flat landing in the middle. Aylin is at the top in her wheelchair, in front of the door. The professor stands at the top and points down: his shopping cart has rolled back down by itself."></svg>';
  const svg = $("szene-ende").firstChild, bl = $("blase-ende"); bl.hidden = true; const oben = 636, pr = 560;
  if (!ruhig) {
    await gleiten(3200, u => rampenEnde(svg, { a: 150 + (oben - 150) * u, w: 40 + 480 * u, p: 40 + 480 * u - 26 })); await warte(400);
    await gleiten(700, u => rampenEnde(svg, { a: oben, w: 520 - 30 * u, p: 494 + (pr - 494) * u, profBleibt: u > .9 }));
    await gleiten(2600, u => rampenEnde(svg, { a: oben, w: 490 - 470 * u, p: pr, profBleibt: true }));
  }
  rampenEnde(svg, { a: oben, w: 20, p: pr, profBleibt: true }); bl.textContent = "Professor Thumb: “The cart wanted to go again.”"; bl.hidden = false;
}
$("brett").oninput = () => {
  const w = +$("brett").value, t = $("brett-text"), genau = w === 63, svg = $("r1"), m = 122, A = [350, 384], X = A[0] + m, oben = A[1] - 2 * m, B = [A[0] + 3.05 * m * F.cos(w), A[1] - 3.05 * m * F.sin(w)];
  svg.setAttribute("viewBox", "0 0 720 430"); svg.replaceChildren(); const add = e => (svg.append(e), e); himmel(add, 720, 430, A[1]);
  const d = add(el("g", { transform: `translate(${A[0]} ${A[1]}) rotate(${90 - w})` })); d.innerHTML = `<g transform="translate(-52 -22) scale(${2.8 * m / 160})" stroke-linecap="round" stroke-linejoin="round" style="filter:sepia(1) saturate(.5) hue-rotate(75deg) brightness(.85)">${profBild("stolz")}</g><rect x="-104" y="-24" width="104" height="24" fill="#9aa3a8" stroke="#5d6672" stroke-width="3"/>`;
  add(linie([X, A[1]], [X, oben], { stroke: "#5c3a18", "stroke-width": 18 })); add(linie([X, A[1]], [X, oben], { stroke: "#d6a25e", "stroke-width": 12 }));
  add(linie(A, B, { stroke: "#fff", "stroke-width": 8 })); add(linie(A, B, { stroke: FEST.winkel, "stroke-width": 4 })); bogen(add, A, [X, A[1]], B, { r: 58 }); add(linie(A, [X, A[1]], { stroke: FEST.an, "stroke-width": 6 }));
  add(bunt([A[0] + 86, A[1] - 34], w + "°", FEST.winkel)); add(bunt([A[0] + m / 2, A[1] + 32], "1 m", FEST.an)); add(bunt([X + 22, A[1] - .7 * m], "2 m", FEST.gegen, "start"));
  $("brett").setAttribute("aria-valuetext", w + " degrees"); t.classList.toggle("gut", genau);
  t.textContent = genau ? "That fits. The monument stands at about 63°. That is closer to 45° than to 90°. Here you could try out the angle. But you can also calculate it from the 2 m and the 1 m." : w < 63 ? `${w}°: too flat. The post is in the way.` : `${w}°: too steep. The monument is not resting on the post.`;
  if (genau) fertigMit($("rampe-1"));
};
$("brett").oninput();
beimZeigen["rampe-1"] = einmal(filmBuehne($("rampe-1"), szeneFilm("winkel-1", FILMTEXT)));
function zweiRampen(u) {
  const s = $("r2"), m = 38, b = 170; s.setAttribute("viewBox", "0 0 720 250"); s.replaceChildren(); const add = e => (s.append(e), e); himmel(add, 720, 250, b);
  const R = (x, an, h, f, n, zahlen) => { add(el("polygon", { points: punkte([[x, b], [x + an * m, b], [x + an * m, b - h * m]]), fill: f, "fill-opacity": .85, stroke: T0, "stroke-width": 3 })); add(bunt([x + an * m * .72, b - h * m * (n === "A" ? 1.75 : 1.3)], n, T0));
    if (zahlen) { add(bunt([x + an * m / 2, b + 34], an + " m", FEST.an)); add(bunt([x + an * m + 10, b - h * m / 2], h + " m", FEST.gegen, "start")); } };
  R(262, 10, 2, "#c9b79a", "B", u === 0); R(16 + 246 * u, 4, 1, "#e8a05a", "A", u === 0);
}
zweiRampen(0);
auswahl($("a-r2"), { frage: "Which ramp is steeper?", antworten: [
  ["Ramp A", true, "For every meter horizontally, A rises 1 ÷ 4 = 0.25 m. B rises only 2 ÷ 10 = 0.2 m. In the picture A is placed on B, both starting at the same point: A sticks out above B. So what counts for steepness is height divided by horizontal length."],
  ["Ramp B", false, "B is higher. But it is also much longer. How much does each ramp rise per 1 m horizontally?"],
  ["They are equally steep.", false, "Work out for each ramp: How much does it rise per 1 m horizontally?"]], dann: () => bewegung($("r2"), 2100, t => zweiRampen(weich(t, 500, 1500))) });
$("winkel").oninput = () => {
  const w = +$("winkel").value, m = 78, P = [120, 410], g = 4 * F.tan(w), R = [P[0] + 4 * m, P[1]], Q = [R[0], P[1] - g * m], z = P[1] - 3 * m, ist = w === 37, t = $("winkel-text"), s = $("d1"), v = zahl(rund(F.tan(w)));
  s.setAttribute("viewBox", "0 0 720 465"); s.replaceChildren(); const add = e => (s.append(e), e);
  add(el("polygon", { points: punkte([P, R, Q]), fill: "var(--gross)", opacity: .07 })); bogen(add, P, R, Q, { r: 62 }); add(schrift([P[0] - 52, P[1] - 26], w + "°", "")); rechtsZeichen(add, R, P, Q);
  const mx = R[0] + 66, mass = { stroke: "var(--klein)", "stroke-width": 4 }; add(linie([R[0] - 40, z], [mx + 14, z], { ...mass, "stroke-dasharray": "10 9" })); add(linie([mx, P[1]], [mx, z], mass)); for (const [y, d] of [[P[1], -1], [z, 1]]) add(el("path", { d: `M${mx - 10} ${y + 15 * d}L${mx} ${y}L${mx + 10} ${y + 15 * d}`, fill: "none", ...mass })); add(schrift([mx + 18, (P[1] + z) / 2], "Goal: 3 cm", "t-klein", "start"));
  add(linie(P, Q, { stroke: FARBE.hyp, "stroke-width": 6 })); add(linie(P, R, { stroke: FARBE.an, "stroke-width": 6 })); add(linie(R, Q, { stroke: FARBE.gegen, "stroke-width": 6 })); add(schrift([(P[0] + R[0]) / 2, P[1] + 34], "4 cm", "t-z"));
  $("d1-rechnung").innerHTML = `<span class="teil t-klein"><b>${zahl(rund(g, 1))} cm</b><small>opposite</small></span><span>÷</span><span class="teil t-z"><b>4 cm</b><small>adjacent</small></span><span>≈</span><span class="teil"><b>${v}</b><small>tan ${w}°</small></span>`;
  $("winkel").setAttribute("aria-valuetext", w + " degrees"); t.classList.toggle("gut", ist);
  t.textContent = ist ? "Found it: tan 37° ≈ 0.75. So the angle is about 37°. You went backwards: from the ratio to the angle." : w < 37 ? `tan ${w}° ≈ ${v}. That is less than 0.75. The angle has to get bigger.` : `tan ${w}° ≈ ${v}. That is more than 0.75. The angle has to get smaller.`;
  if (ist) fertigMit($("entdecken-1"));
};
$("winkel").oninput();
const papier = (id, f, z, n, einheit, wt, mehr = {}) => dreieck($(id), { w: INV[f](z / n), text: { [OBEN[f]]: zahl(z) + einheit, [UNTEN[f]]: zahl(n) + einheit }, winkelText: wt, hoehe: 400, ...mehr });
papier("d2", "tan", 7, 10, " cm", "?");
aufgabe($("a-d2"), { frage: "Find the angle in the table. How big is it?", einheit: "°", wert: 35, auch: INV.tan(.7), dann: () => ergebnis("d2", () => papier("d2", "tan", 7, 10, " cm", "35°"), "35°"),
  ok: "7 ÷ 10 = 0.70. In the table, 0.70 is under 35°. First divide, then go backwards to find the angle.",
  fehler: [{ wert: .7, text: "0.7 is the ratio 7 ÷ 10. Find this number in the “tan” row of the table. Which angle is above it?" }, { wert: 50, text: "Did you calculate 10 ÷ 7? For the tangent, the opposite side goes first: 7 ÷ 10." }, { wert: 55, text: "That is the other acute angle. The question asks for the red one, at the bottom." }, { wert: .61, tol: .01, text: "Your calculator is in RAD mode. You don’t need it yet: find 7 ÷ 10 = 0.70 in the table." }, { wert: 1.43, tol: .02, text: "You calculated 10 ÷ 7. For the tangent, the opposite side goes first: 7 ÷ 10." }],
  sonst: "First divide the opposite side by the adjacent side. Then find the result in the table.", hilfen: ["7 cm is across from the angle: opposite. 10 cm is the adjacent side.", "tan(angle) = 7 ÷ 10 = 0.70.", "Find 0.70 in the “tan” row. Above it is 35°."] });
auswahl($("a-c1"), { frage: "What does your calculator show for sin 30? Tap what you really see. Then you’ll know whether you need to change a setting.", antworten: [
  ["0.5 or 1/2", true, "Your calculator works in degrees, so you don’t need to change anything. Remember the check: sin 30° = 0.5. Do it before every test."],
  ["−0.988…", false, "Good thing you looked. Your calculator isn’t broken, it is set to RAD or R. That is a different unit for angles. Set it to DEG or D: usually with MODE, SETUP or a key labeled DEG or RAD. Then type sin 30 again and choose what it shows now."],
  ["0.454…", false, "Good thing you looked. Your calculator isn’t broken, it is set to GRA or G. That is a different unit for angles. Set it to DEG or D: usually with MODE or SETUP. Then type sin 30 again and choose what it shows now."],
  ["Something else", false, "Clear everything and type: sin, 3, 0, =. On some phones it’s the other way around: 30 first, then sin. In degree mode you must get 0.5."]] });
function hinUndZurueck(s, links, rechts, unten = links) {
  s.setAttribute("viewBox", "0 0 720 330"); s.replaceChildren(); const add = e => (s.append(e), e), gross = (p, t, k) => { const e = add(schrift(p, t, k)); e.style.fontSize = "46px"; return e; };
  const pf = (x1, x2, y, f) => { const d = x2 > x1 ? -1 : 1; add(linie([x1, y], [x2, y], { stroke: f, "stroke-width": 6 })); add(el("path", { d: `M${x2 + d * 22} ${y - 16}L${x2} ${y}L${x2 + d * 22} ${y + 16}`, fill: "none", stroke: f, "stroke-width": 6, "stroke-linecap": "round" })); };
  add(schrift([110, 34], "Angle")); add(schrift([610, 34], "Ratio"));
  gross([110, 122], links); gross([610, 122], rechts); pf(205, 520, 122, "var(--text)"); gross([360, 88], "tan").style.fontSize = "40px";
  gross([610, 252], rechts); gross([110, 252], unten); pf(520, 205, 252, "var(--rot,#d6382b)"); gross([360, 212], "tan⁻¹").style.fontSize = "40px";
}
hinUndZurueck($("c2"), "35°", "0.70"); hinUndZurueck($("c3"), "45°", "1", "?");
aufgabe($("a-c2"), { frage: "Now your calculator: How many degrees is tan⁻¹(0.75)? Round to the nearest degree.", einheit: "°", ...grad(INV.tan(.75)), dann: () => ergebnis("c2", () => hinUndZurueck($("c2"), "37°", "0.75"), "37°", { von: [610, 252], ding: "none", links: 33 }),
  ok: "Your calculator shows 36.869…, which rounds to 37°. That is the angle you found with the slider before.", fehler: irrwege("tan", 3, 4),
  sonst: "First press 2nd or SHIFT, then tan. Then 0.75 and =.", hilfen: ["Check first: Does sin 30 give 0.5? If not, set it to DEG or D.", "Press 2nd or SHIFT, then tan. The screen shows tan⁻¹. Type 0.75 and then =.", "You get 36.869… The first digit after the decimal point is 8, so round up: 37."] });
auswahl($("a-c3"), { frage: "What does tan⁻¹ turn the 1 into?", antworten: [
  ["It goes backwards: the ratio 1 turns back into the angle.", true, "tan⁻¹(1) = 45°. tan⁻¹ is not “1 divided by tan.” With numbers, the power −1 does mean “1 divided by,” for example 2⁻¹ = 1 ÷ 2. With sin⁻¹, cos⁻¹ and tan⁻¹ it means “backwards.”"],
  ["It calculates 1 divided by the tangent.", false, "That is how it works with numbers: 2⁻¹ = 1 ÷ 2. With tan⁻¹ it’s different. Follow the red arrow in the picture: Where does it lead back to?"],
  ["It subtracts 1.", false, "The little ⁻¹ is not a minus to calculate with here. Follow the red arrow in the picture: Where does it lead back to?"]],
  dann: () => ergebnis("c3", () => { hinUndZurueck($("c3"), "45°", "1"); }, "45°", { von: [610, 252], ding: "none", links: 33 }) });
papier("h1", "tan", 5, 8, " cm", "A");
$("heft-1").innerHTML = heftSchritte([
  ["5 cm is across from angle A: opposite. 8 cm is between A and the right angle: adjacent. These two go with tangent (tan).", `tan A = ${bruch("5", "8")}`],
  ["Now you know the tangent of A, and you want A. Go backwards with the tan⁻¹ key.", `A = tan⁻¹(${bruch("5", "8")})`],
  ["Type it in all at once, with parentheses: tan⁻¹(5 ÷ 8). Round to the nearest degree.", "A ≈ 32°"],
  ["Sanity check: 5 cm is shorter than 8 cm. So A has to be less than 45°.", "32° < 45° ✓"]]);
const m1 = t => gelaende($("m1"), { an: 2.5, gegen: 2, m: 142, x0: 80, oben: 50, ding: "rutsche", wt: t, text: { an: "2.5 m", gegen: "2 m" }, tp: { gegen: [48, -88] } }); m1("?");
aufgabe($("a-m1"), { frage: "How big is the angle between the ground and the slide? Round to the nearest degree.", einheit: "°", ...grad(INV.tan(.8)), dann: () => ergebnis("m1", () => m1("39°"), "39°"),
  ok: "tan⁻¹(2 ÷ 2.5) = 38.65…, which rounds to 39°. The height is the opposite side, and the 2.5 m on the ground is the adjacent side.", fehler: irrwege("tan", 2, 2.5),
  sonst: "Seen from the angle, where are the 2 m? And the 2.5 m? Look again at your notes on the page before.", hilfen: ["2 m is across from the angle: opposite. 2.5 m lies on the ground between the angle and the right angle: adjacent. That calls for tangent.", "Angle = tan⁻¹(2 ÷ 2.5). That is the same as tan⁻¹(0.8).", "The calculator shows 38.65…, which rounds to 39."] });
const passt = (f, zt, nt, was) => ["sin", "cos", "tan"].map(k => [`${NAME[k]} = ${SEITE[OBEN[k]]} ÷ ${SEITE[UNTEN[k]]}`, k === f, k === f ? was : `You need a ratio made of exactly these two: ${zt} and ${nt}. Where are they, seen from the angle?`]);
const m2 = t => gelaende($("m2"), { an: Math.sqrt(108), gegen: 6, m: 46, x0: 56, oben: 100, ding: "rolltreppe", wt: t, r: 66, text: { hyp: "12 m", gegen: "6 m" }, tp: { hyp: [-60, -90] }, luft: "#eef2f6", erde: "#aeb7c2" }); m2("?");
waehle($("a-m2"), { frage: "Step 1 of 2: Which ratio goes with the two known lengths?", antworten: passt("sin", "the 6 m height", "the 12 m slant", "The 6 m is across from the angle: opposite. The 12 m is across from the right angle: hypotenuse."),
  dann: () => { aufgabe($("a-m2b"), { frage: "sin and cos also have a key for going backwards: sin⁻¹ and cos⁻¹. Step 2 of 2: How big is the angle?", einheit: "°", wert: 30, dann: () => ergebnis("m2", () => m2("30°"), "30°"),
    ok: "6 ÷ 12 = 0.5 and sin⁻¹(0.5) = 30°. You already know this from the check: sin 30° = 0.5.", fehler: irrwege("sin", 6, 12),
    sonst: "First divide 6 by 12. You know this number from the calculator check.", hilfen: ["sin(angle) = 6 ÷ 12 = 0.5.", "Go backwards: angle = sin⁻¹(0.5). You know: sin 30° = 0.5.", "The angle is 30°."] }); inSicht($("a-m2b")); } });
const m3 = t => gelaende($("m3"), { an: 1.5, gegen: Math.sqrt(22.75), m: 78, x0: 270, oben: 44, ding: "leiter", wt: t, wo: [74, -66], r: 40, text: { hyp: "5 m", an: "1.5 m" }, tp: { hyp: [-62, 0] } }); m3("?");
waehle($("a-m3"), { frage: "Step 1 of 2: Which ratio goes with the two known lengths?", antworten: passt("cos", "the 1.5 m on the ground", "the 5 m ladder", "The 1.5 m is between the angle and the right angle: adjacent. The ladder is across from the right angle: hypotenuse."),
  dann: () => { aufgabe($("a-m3b"), { frage: "Step 2 of 2: How big is the angle between the ground and the ladder? Round to the nearest degree.", einheit: "°", ...grad(INV.cos(.3)), dann: () => ergebnis("m3", () => m3("73°"), "73°", { von: [120, 60] }),
    ok: "cos⁻¹(1.5 ÷ 5) = 72.54…, which rounds to 73°. That is between 65° and 75°. The ladder is set up well.", fehler: irrwege("cos", 1.5, 5),
    sonst: "Plug in: cos(angle) = 1.5 ÷ 5. Then go backwards with cos⁻¹.", hilfen: ["cos(angle) = 1.5 ÷ 5 = 0.3.", "Angle = cos⁻¹(1.5 ÷ 5). cos⁻¹ also uses 2nd or SHIFT.", "The calculator shows 72.54…, which rounds to 73."] }); inSicht($("a-m3b")); } });
function buchstaben() {
  const s = $("u1"), n = { gegen: "opposite a", an: "adjacent b", hyp: "hypotenuse c" }; dreieck(s, { w: 35, text: n, kasten: [-142, 0, 720, 390], hoehe: 390 }); if (ruhig) return;
  ["gegen", "an", "hyp"].forEach((k, i) => { const t = [...s.querySelectorAll("text")].find(e => e.textContent === n[k]), l = [...s.querySelectorAll("line")].find(e => e.getAttribute("stroke") === FARBE[k]), delay = 400 + i * 1000, von = `translate(${330 - t.getAttribute("x")}px, ${60 - t.getAttribute("y")}px)`;
    t.animate([{ transform: von, opacity: 0 }, { transform: von, opacity: 1, offset: .25 }, { transform: "none", opacity: 1 }], { duration: 900, delay, easing: "ease-in-out", fill: "backwards" });
    l.animate([{ strokeWidth: 6 }, { strokeWidth: 16 }, { strokeWidth: 6 }], { duration: 480, delay: delay + 500, iterations: 2, easing: "ease-in-out" }); });
}
beimZeigen.uebersicht = buchstaben; $("u1-nochmal").onclick = buchstaben;
{
  const LISTE = [["sin", 9, 15, { dreh: 0 }], ["tan", 8, 10, { dreh: 140 }], ["cos", 12, 20, { dreh: 250, spiegel: true }]]; let i = 0;
  const los = () => {
    const [f, z, n, lage] = LISTE[i], ziel = $("a-t1"); papier("t1", f, z, n, " cm", "A", { ...lage, farbig: false, hoehe: 420 });
    $("t1").setAttribute("aria-label", `A right triangle with the unknown angle A. ${zahl(z)} centimeters is ${LAGE[OBEN[f]]}, ${zahl(n)} centimeters is ${LAGE[UNTEN[f]]}.`);
    ziel.innerHTML = `<div class="aufgabe"><p>Triangle ${i + 1} of 3: Which key directly fits ${zahl(z)} cm and ${zahl(n)} cm?</p><div class="tasten"></div><div class="antwort" role="status"></div></div>`;
    const box = ziel.firstChild, aus = box.querySelector(".antwort");
    for (const k of ["sin", "cos", "tan"]) { const b = document.createElement("button"); b.type = "button"; b.textContent = k + "⁻¹"; box.querySelector(".tasten").append(b); b.onclick = () => {
      if (box.classList.contains("geloest")) return; const ja = k === f, lage2 = `${zahl(z)} cm is ${LAGE[OBEN[f]]}, ${zahl(n)} cm is ${LAGE[UNTEN[f]]}.`;
      aus.className = "antwort " + (ja ? "ok" : "hinweis");
      aus.innerHTML = `<p>${ja ? `<strong>Correct.</strong> ${zahl(z)} cm is the ${SEITE[OBEN[f]]}, ${zahl(n)} cm is the ${SEITE[UNTEN[f]]}. So A = ${f}⁻¹(${zahl(z)} ÷ ${zahl(n)}).` : `${lage2} What are these two sides called?`}</p>`;
      if (ja) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; papier("t1", f, z, n, " cm", "A", { ...lage, hoehe: 420 });
        if (++i < 3) { const w = document.createElement("button"); w.type = "button"; w.className = "haupt"; w.textContent = "Next triangle"; w.onclick = () => { los(); $("t1").scrollIntoView({ block: "center" }); }; aus.append(w); } else geloest(ziel, aus); }
      inSicht(aus); }; }
  };
  los();
}
function zweiter(u, bt = "?") {
  const s = $("z1"), m = 52, an = 8, g = 5, P = [120, 330], R = [P[0] + an * m, P[1]], Q = [R[0], P[1] - g * m], w = INV.tan(g / an), M = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
  s.setAttribute("viewBox", u === null ? "0 20 720 370" : "0 -60 720 510"); s.replaceChildren(); const add = e => (s.append(e), e);
  const eins = a => { a(el("polygon", { points: punkte([P, R, Q]), fill: "var(--gross)", "fill-opacity": .1, stroke: "var(--text)", "stroke-width": 5, "stroke-linejoin": "round" })); bogen(a, P, R, Q, { r: 74 }); rechtsZeichen(a, R, P, Q);
    const r = 56, z = [Q[0] - r * F.cos(w), Q[1] + r * F.sin(w)]; a(el("path", { d: `M${Q[0]} ${Q[1] + r}A${r} ${r} 0 0 1 ${z[0]} ${z[1]}L${Q[0]} ${Q[1]}Z`, fill: "var(--gross)", "fill-opacity": .35, stroke: "var(--gross)", "stroke-width": 4 })); };
  if (u !== null) { const k = add(el("g", { transform: `rotate(${180 * u} ${M[0]} ${M[1]})` })); eins(e => k.append(e)); }
  eins(add); const nah = u === null ? 0 : u;
  add(schrift([P[0] + 86, P[1] - 24], "A ≈ 32°", "", "start")); add(schrift([(P[0] + R[0]) / 2, P[1] + 34], "8 cm")); add(schrift([R[0] + 14, (R[1] + Q[1]) / 2], "5 cm", "", "start")); add(schrift([Q[0] - 36, Q[1] + 92], bt === "?" ? "B ≈ ?" : "", "", "end")); if (bt !== "?") add(schrift([Q[0] - 30, Q[1] + 88], bt, "t-gross", "end"));
  if (nah === 1) add(schrift([P[0] + 38, P[1] - 104], bt, "t-gross", "start"));
}
zweiter(null);
const drehen = () => bewegung($("z1"), 2800, t => { const u = weich(t, 600, 2000); zweiter(u < 1 ? Math.min(u, .999) : 1, "58°"); });
aufgabe($("a-z1"), { frage: "About how big is B? Use 32°.", einheit: "°", wert: 58, auch: 90 - INV.tan(5 / 8), dann: drehen,
  ok: "90° − 32° = 58°, so B ≈ 58°. In the picture a copy of the triangle moves into place: at the bottom left, 32° and 58° sit side by side and make a right angle together. This works in every right triangle.",
  fehler: [{ wert: 148, text: "You calculated 180 − 32. The right angle with its 90° has to come off too." }, { wert: 32, text: "32° is angle A. The two would only be equal if both legs were equally long." }, { wert: 122, text: "You added 90. But the angle has to be less than 90°." }],
  sonst: "What do all three angles of a triangle add up to? You know two of them: 32° and 90°.", hilfen: ["All three angles of a triangle add up to 180°. The right angle is 90°. That leaves 90° for A and B together.", "A is 32°. That leaves 90° − 32° for B.", "90 − 32 = 58."] });
function strasse12(u1, u2) {
  const s = $("s1"), m = 4.4, M = [180, 250], R = [620, 250], T = [620, 250 - 12 * m]; s.setAttribute("viewBox", "0 0 720 320"); s.replaceChildren(); const add = e => (s.append(e), e); himmel(add, 720, 320, 252);
  DINGE.strasse(add, { M, R, T, boden: 250, H: 320 }); schild(add, 88, 96, 72, "12%", 250);
  if (u1) add(linie(M, [M[0] + 440 * u1, 250], { stroke: FEST.an, "stroke-width": 6 })); if (u1 === 1) { add(bunt([400, 288], "100 m", FEST.an)); if (u2) add(linie(R, [620, 250 - 12 * m * u2], { stroke: FEST.gegen, "stroke-width": 6 })); }
  if (u2 === 1) { add(bunt([632, 226], "12 m", FEST.gegen, "start")); rechtsZeichen(add, R, M, T, T0, 20); }
}
strasse12(0, 0);
auswahl($("a-s1"), { frage: "What does the sign say?", antworten: [
  ["The road climbs at an angle of 12°.", false, "The sign shows a percent sign, not a degree sign. Percent means “out of one hundred.”"],
  ["For every 100 m horizontally, it goes up 12 m.", true, "Percent means “out of one hundred”: 12 m of height for every 100 m horizontally. That is a ratio again: 12 ÷ 100 = 0.12. You will work out the angle in a moment."],
  ["The road goes on for another 12 m.", false, "Then the sign would say “12 m.” Percent means “out of one hundred.”"]], dann: () => bewegung($("s1"), 2900, t => strasse12(weich(t, 300, 1500), weich(t, 2000, 900)), 50) });
const s2 = t => gelaende($("s2"), { an: 100, gegen: 12, m: 5.3, x0: 70, oben: 110, ding: "strasse", wt: t, wo: [96, -84], r: 240, text: { an: "100 m", gegen: "12 m" } }); s2("?");
aufgabe($("a-s2"), { frage: "How big is the angle between the horizontal and the road? Round to the nearest degree.", einheit: "°", ...grad(INV.tan(.12)), dann: () => ergebnis("s2", () => s2("7°"), "7°"),
  ok: "tan⁻¹(12 ÷ 100) = 6.84…, which rounds to 7°. So 12% is not 12°. It looks flat. On a bike you feel it right away.",
  fehler: [{ wert: 12, text: "12 is the percent. It says: 12 m up for every 100 m horizontally. Calculate the angle from that." }, ...irrwege("tan", 12, 100).filter(i => i.wert > 7.5 || i.wert < 6)],
  sonst: "The 12 m is the opposite side, the 100 m the adjacent side. Which key fits?", hilfen: ["12 m is across from the angle: opposite. 100 m is the adjacent side. That calls for tangent.", "Angle = tan⁻¹(12 ÷ 100), that is, tan⁻¹(0.12).", "The calculator shows 6.84…, which rounds to 7."] });
const hang = fertig => gelaende($("s3"), { an: 100, gegen: 100, m: 3.2, x0: 160, oben: 50, wt: fertig ? "45°" : "?", r: 66, text: fertig ? { an: "100 m", gegen: "100 m" } : {}, extra: (add, { M, T }) => { add(el("polygon", { points: punkte([M, T, [720, T[1]], [720, M[1]], M]), fill: "#eef4fb" })); schild(add, 96, 130, 74, "100%", M[1], fertig ? 1 : 0); } });
hang(false);
aufgabe($("a-s3"), { frage: "How big is the angle? You can find it without a calculator, too.", einheit: "°", wert: 45, dann: () => ergebnis("s3", () => hang(true), "45°", { links: 88 }),
  ok: "For every 100 m horizontally, it goes up 100 m. Both legs are equally long, 100 ÷ 100 = 1, and tan⁻¹(1) = 45°. There are grades over 100%, too: then the slope is steeper than 45°.",
  fehler: [{ wert: 90, text: "90° would be a vertical wall. But 100% only means: for every 100 m horizontally, it also goes up 100 m." }, { wert: 100, text: "100 is the percent. How many meters do you go up, and how many horizontally?" }, { wert: 1, text: "1 is the ratio 100 ÷ 100. Which angle has a tangent of 1?" }, { wert: 50, text: "Your calculator is probably set to GRA or G. Set it to DEG or D." }, { wert: .785, tol: .01, text: "Your calculator is in RAD mode. Set it to DEG or D." }],
  sonst: "How many meters do you go up for every 100 m horizontally? Compare the two lengths.", hilfen: ["100% means: 100 m up for every 100 m horizontally.", "The ratio is 100 ÷ 100 = 1. You want tan⁻¹(1).", "tan 45° = 1, so the angle is 45°."] });
let richtig = 0, nr = 0, fig = null; const PLAN = ["tan", "sin", "prozent", "cos"];
function ueben() {
  const art = PLAN[nr] || wuerfel(["sin", "cos", "tan", "sin", "cos", "tan", "prozent"]), gefuehrt = nr < 2; nr++; $("ueb-neu").classList.remove("haupt");
  const ende = letzte => (versuche, stufe) => {
    if (stufe >= letzte) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  };
  if (art === "prozent") {
    let w; do w = 8 + Math.floor(Math.random() * 18); while (w === fig?.w || Math.abs((100 * F.tan(w)) % 1 - .5) < .06); const p = 100 * F.tan(w), r = Math.round(p), zeig = t => gelaende($("s7"), { an: 100, gegen: p, m: 5, x0: 70, oben: 50 + Math.max(0, 80 - 2 * p), ding: "strasse", wt: w + "°", wo: [100, -76 - 100 * F.tan(w) * .7], r: 170, text: { an: "100 m", gegen: t } });
    fig = { w, l: r }; zeig("?"); $("s7").setAttribute("aria-label", `A road climbs at ${w} degrees. The horizontal distance is 100 meters. You want the height.`);
    $("ueb-gegeben").textContent = "Backwards: this time you know the angle and want the grade in percent. It says how many meters you go up for every 100 m horizontally.";
    const h = [`tan ${w}° = height ÷ 100. Here you need tan, not tan⁻¹.`, `Multiply both sides of the equation by 100: height = 100 · tan ${w}°.`, `100 · tan ${w}° ≈ ${zahl(rund(p, 1))}, which rounds to ${r}.`];
    return aufgabe($("a-ueben"), { frage: "What is the road’s grade in percent? Round to the nearest percent.", einheit: "%", offen: true, ...grad(p), dann: (v, s) => { zeig(r + " m"); ende(3)(v, s); }, ok: `100 · tan ${w}° ≈ ${zahl(rund(p, 1))}. For every 100 m horizontally, the road rises about ${r} m: ${r}%.`, hilfen: h,
      fehler: [{ wert: w, text: `${w} is the angle in degrees. You want the height for every 100 m horizontally.` }, { wert: rund(p / 100, 4), tol: .006, text: `That is tan ${w}°, the height for 1 m horizontally. Percent means the height for 100 m.` }, { ...grad(100 * F.sin(w)), text: "You used the sine. But the 100 m is the adjacent side, not the hypotenuse." }, { wert: 100 * Math.tan(w), tol: .6, text: "Your calculator is in RAD mode. Set it to degrees, DEG or D. Check: sin 30° = 0.5." }].filter(i => Math.abs(i.wert - p) > i.tol + .55 || i.wert === w), sonst: `You want the opposite side, and the 100 m is the adjacent side. Put both into tan ${w}°.` });
  }
  const f = art; let z, n, g;
  const gut = () => { const v = z / n; if (v >= 1 && f !== "tan") return false; g = INV[f](v); const k = g % 1; return g > 21 && g < 69 && Math.abs(g - 45) > 2 && Math.abs(k - .5) > .08 && Math.round(INV[f](rund(v))) === Math.round(g) && Math.round(g) !== fig?.w; };
  do { z = 3 + Math.floor(Math.random() * 16); n = 4 + Math.floor(Math.random() * 17); } while (z === n || !gut());
  const r = Math.round(g), lage = { dreh: gefuehrt ? 0 : wuerfel([0, 25, 90, 140, 180, 205, 270, 320]), spiegel: Math.random() < .5, hoehe: 430 }; fig = { w: r, l: r, f, z, n };
  const zeig = (t, farbig) => papier("s7", f, z, n, " cm", t, { ...lage, farbig }); zeig("A", gefuehrt);
  $("s7").setAttribute("aria-label", `A right triangle. The side ${LAGE[OBEN[f]]} is ${z} centimeters long. The side ${LAGE[UNTEN[f]]} is ${n} centimeters long. The marked angle A is unknown.`);
  $("ueb-gegeben").textContent = "Find angle A. Use your calculator.";
  const satz = `${z} cm is ${LAGE[OBEN[f]]}: that is the ${SEITE[OBEN[f]]}. ${n} cm is ${LAGE[UNTEN[f]]}: that is the ${SEITE[UNTEN[f]]}. That calls for ${NAME[f]}.`, hilfen = [satz, `${f} A = ${bruch(z, n)}, so A = ${f}⁻¹(${z} ÷ ${n}).`, `The calculator shows ${zahl(Math.floor(g * 100) / 100)}…, which rounds to ${r}.`];
  const rechnen = schritt => aufgabe($("a-ueben"), { frage: `${schritt}How big is A? Round to the nearest degree.`, einheit: "°", offen: true, ...grad(g), ok: `A = ${f}⁻¹(${z} ÷ ${n}) ≈ ${r}°.`, hilfen, fehler: irrwege(f, z, n),
    sonst: x => Math.abs(x - r) <= 1.5 ? [1, 2].some(d => Math.round(INV[f](rund(z / n, d))) === Math.round(x)) ? "Almost. Use the fraction in the parentheses, not a rounded number." : "Almost. Keep all the decimals and only round at the end." : "Seen from A, where are the two sides? Which key goes with that?", dann: (v, s) => { zeig(r + "°", true); ende(hilfen.length)(v, s); } });
  if (!gefuehrt) return rechnen("");
  waehle($("a-ueben"), { frage: "Step 1 of 2: Which key goes with these two sides?", antworten: ["sin", "cos", "tan"].map(k => [`${k}⁻¹(${SEITE[OBEN[k]]} ÷ ${SEITE[UNTEN[k]]})`, k === f, k === f ? "" : `${z} cm is ${LAGE[OBEN[f]]}, ${n} cm is ${LAGE[UNTEN[f]]}. What are these sides called?`]),
    dann: () => { $("ueb-gegeben").innerHTML = `<strong>Correct.</strong> ${satz}`; rechnen("Step 2 of 2: "); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.l;
function vorDerTuer(id, { an, m, wt, text = {}, wo }) {
  const s = $(id), boden = 250, kante = 80 + an * m; s.setAttribute("viewBox", "0 0 720 320"); s.replaceChildren(); const add = e => (s.append(e), e), A = [80, boden], K = [kante, boden], T = [kante, boden - TUER * m];
  himmel(add, 720, 320, boden); haus(add, kante, boden, m); add(el("polygon", { points: punkte([A, K, T]), fill: "#b9793a" })); add(linie(A, T, { stroke: "#6f431b", "stroke-width": 5 })); if (text.an) add(linie(A, K, { stroke: FEST.an, "stroke-width": 6 })); add(linie(K, T, { stroke: FEST.gegen, "stroke-width": 6 })); if (wt) { hell(add, A, INV.tan(TUER / an), 230); bogen(add, A, K, T, { r: 230 }); zeiger(add, [A[0] + wo[0], boden + wo[1] + 22], A, INV.tan(TUER / an), 230); } else { const e = add(schrift([A[0] + 200, boden - 74], "6% grade")); e.style.cssText = `fill:${T0};stroke:#fff`; }
  if (wt) add(bunt([A[0] + wo[0], boden + wo[1]], wt, FEST.winkel)); if (text.an) add(bunt([(80 + kante) / 2, boden + 38], text.an, FEST.an)); add(bunt([kante - 14, T[1] - 28], "0.6 m", FEST.gegen, "end"));
}
const e1 = () => vorDerTuer("e1", { an: TUER / F.tan(5), m: 72, wt: "5°", wo: [80, -86]}); 
beimZeigen["erwisch-1"] = () => { e1(); if (profAn) setz(e => ($("e1").append(e), e), profBild("steht"), 390, 250 - 310 * F.tan(5), .72, 0, -1); };
erwisch([["The ramp may have at most a 6% grade.", "This line is correct. That is the German rule for wheelchair ramps."], ["6% means: 6 m up for every 100 m horizontally.", "This line is correct. Percent means “out of one hundred.”"], ["So the angle may be at most 6°.", null], ["My ramp is at 5°. It is flat enough.", "This sentence is wrong too. But the mistake happens earlier."]],
  { richtig: { 3: "6% is not 6°. I calculate the angle: tan A = 6 ÷ 100.", 4: "" }, tipp: "Think of the sign with 12%. Was that 12°?", ok: "6% is a ratio: 6 m up for every 100 m horizontally. An angle in degrees is something else. You will find out on the next page how big it really is." });
const e2 = t => gelaende($("e2"), { an: 100, gegen: 6, m: 5.3, x0: 70, oben: 110, wt: t, wo: [96, -84], r: 260, text: { an: "100 m", gegen: "6 m" }, extra: (add, { M, R, T }) => add(el("polygon", { points: punkte([M, R, T]), fill: "#b9793a" })) }); e2("?");
aufgabe($("a-e2"), { frage: "How big is the angle for a 6% grade? Round to one decimal place.", einheit: "°", ...grad(INV.tan(.06), 1), dann: () => ergebnis("e2", () => e2("3.4°"), "3.4°"),
  ok: "tan⁻¹(6 ÷ 100) = 3.43…, which rounds to 3.4°. The professor’s ramp is at 5°. So it is too steep.",
  fehler: [{ wert: 6, text: "That is the professor’s mistake. 6 is the percent, so 6 m up for every 100 m horizontally. Calculate the angle from that." }, { wert: 3, text: "3° is right to the nearest degree. With angles this small you want to be more exact: one decimal place." }, ...irrwege("tan", 6, 100, 1).filter(i => i.wert < 3 || i.wert > 3.7)],
  sonst: "The 6 m is the opposite side, the 100 m the adjacent side.", hilfen: ["It works like the sign with 12%: height divided by horizontal length, then tan⁻¹.", "Angle = tan⁻¹(6 ÷ 100), that is, tan⁻¹(0.06).", "The calculator shows 3.43…, which rounds to 3.4."] });
const e3 = t => vorDerTuer("e3", { an: 10, m: 52, text: { an: t } }); e3("?");
aufgabe($("a-e3"), { frage: "How far does the ramp reach along the ground?", wert: 10.05, tol: .06, dann: () => ergebnis("e3", () => e3("10 m"), "10 m", { ding: `line[stroke="${FEST.an}"]` }),
  ok: "A height of 6 m needs 100 m. 0.6 m is one tenth of that, so 10 m is enough. As a calculation: 0.6 ÷ 0.06 = 10. With the, which rounds to 3.4° you get 10.1, and that counts too.",
  fehler: [{ wert: .036, tol: .002, text: "You calculated 0.6 · 0.06. Then the ramp would be only 3.6 cm long. Think about the 100 m: a height of 6 m needs 100 m." }, { wert: 1, text: "With 1 m the ramp would be much too steep. Did you misplace the decimal point? A height of 6 m needs 100 m. How much does 0.6 m need?" }, { wert: 100, text: "You need 100 m for a height of 6 m. Here it is only 0.6 m." }, { wert: 3.6, text: "You calculated 0.6 times 6. 6% means: a height of 6 m needs 100 m." }, { wert: .1, tol: .01, text: "You calculated 0.6 ÷ 6. That shows: 0.6 m is one tenth of 6 m. Now take one tenth of the 100 m too." }],
  sonst: "A height of 6 m needs 100 m horizontally. What part of 6 m is 0.6 m?", hilfen: ["A height of 6 m needs 100 m horizontally.", "0.6 m is one tenth of 6 m. So you only need one tenth of 100 m.", "100 ÷ 10 = 10."] });
beimZeigen.ende = szeneOben;
nachHilfe("a-m1", { seite: "links" });
nachAntwort("a-m3b", { satz: "“73° is good. I still stayed on the ground.”" });
nachAntwort("a-e2", { gesicht: "verlegen", satz: "“My ramp is at 5°. The cart noticed before I did.”" });
starten();

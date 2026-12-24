"use strict";
/* Lektion Winkel (sin⁻¹, cos⁻¹, tan⁻¹). Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js.
   Farben wie in sinus.js, vom markierten Winkel aus: Gegenkathete orange, Ankathete lila, Hypotenuse blau, Winkel rot.
   Alle Winkel in den Bildern werden aus den Längen der Aufgabe berechnet, nie von Hand gesetzt. */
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
   Mit kasten [x, y, breite, hoehe] passt es in einen Teil vom Bild, sonst füllt es das Bild. */
function dreieck(svg, { w, dreh = 0, spiegel = false, text = {}, ecken = [], farbig = true, winkelText = "α", hoehe = 380, kasten = null, dazu = false }) {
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

const INV = { sin: x => Math.asin(x) / RAD, cos: x => Math.acos(x) / RAD, tan: x => Math.atan(x) / RAD };
const NAME = { sin: "Sinus", cos: "Kosinus", tan: "Tangens" }, SEITE = { gegen: "Gegenkathete", an: "Ankathete", hyp: "Hypotenuse" }, OBEN = { sin: "gegen", cos: "an", tan: "gegen" }, UNTEN = { sin: "hyp", cos: "hyp", tan: "an" };
/* Der gerundete Winkel und der genaue vom Taschenrechner zählen beide */
const grad = (g, st = 0) => { const r = rund(g, st); return { wert: (r + g) / 2, tol: Math.abs(r - g) / 2 + .006 }; };
/* Typische Irrwege, wenn aus z : n mit der Taste f der Winkel wird. Alles, was zu nah an der Lösung liegt, fliegt raus. */
function irrwege(f, z, n, st = 0, namen = [SEITE[OBEN[f]], SEITE[UNTEN[f]]]) {
  const v = z / n, g = INV[f](v), ist = grad(g, st), eng = x => ({ wert: x, tol: Math.max(.0006, Math.abs(x) * .006) }), andere = ["sin", "cos", "tan"].filter(k => k !== f);
  const falsch = k => `Das kommt mit ${k}⁻¹ heraus. Gegeben sind aber ${namen[0]} (${zahl(z)}) und ${namen[1]} (${zahl(n)}). Welche Taste gehört zu diesen beiden?`;
  return [
    { ...eng(v), text: `${zahl(z)} : ${zahl(n)} ist erst das Verhältnis. Den Winkel bekommst du daraus mit ${f}⁻¹.` },
    { wert: g * RAD, tol: .01, text: "Dein Rechner steht auf RAD. Stell ihn auf Grad, also DEG oder D. Probe: sin 30° = 0,5." },
    { ...eng(F[f](v)), text: `Du hast ${f} genommen, nicht ${f}⁻¹. Drück vorher SHIFT oder 2nd.` },
    { ...eng(1 / F[f](v)), text: `Das kleine ⁻¹ heißt hier nicht „1 geteilt durch“. Nimm die Taste ${f}⁻¹, meist über SHIFT oder 2nd.` },
    ...andere.filter(k => k === "tan" || v <= 1).map(k => ({ ...grad(INV[k](v), st), text: falsch(k) })),
    ...(f === "tan" ? [{ ...grad(INV.tan(n / z), st), text: `Du hast ${zahl(n)} : ${zahl(z)} geteilt. Das ergibt den anderen spitzen Winkel. Die ${namen[0]} muss vorn stehen: ${zahl(z)} : ${zahl(n)}.` }] : []),
    { ...grad(g * 10 / 9, st), text: "Dein Rechner steht wohl auf GRA oder G. Stell ihn auf Grad, also DEG oder D. Probe: sin 30° = 0,5." }
  ].filter(i => Math.abs(i.wert - ist.wert) > i.tol + ist.tol);
}
const LAGE = { gegen: "gegenüber vom markierten Winkel", an: "zwischen dem markierten und dem rechten Winkel", hyp: "gegenüber vom rechten Winkel" };
/* Das Ergebnis fliegt an seinen Platz im Bild, das Ding dazu blinkt */
const ROT = 'path[stroke="#d6382b"]';
const ergebnis = (id, zeichne, wert, { von = [360, 40], ding = ROT, links = null } = {}) => bewegung($(id), 1900, t => { zeichne(); nameFliegt([...$(id).querySelectorAll("text")].filter(e => e.textContent === wert).pop(), t, 100, von, [...$(id).querySelectorAll(ding)]); }, links);

/* ---------- Zeichnungen ---------- */
const T0 = "#24221f", himmel = (add, b, h, boden, erde = "#8cc36c", luft = "#cdeafc") => { kasten(add, 0, 0, b, h, luft); kasten(add, 0, boden, b, h - boden + 2, erde); };
/* keil: Steigung vom schwarzen Keil, passend zur Zahl. 0 = ohne Keil */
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
/* Draußen, von der Seite. Links bei M liegt der Winkel, rechts die Höhe. an und gegen in Metern, m = Pixel je Meter. */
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

/* Flacher Winkel: Die Zahl steht über der Schräge, eine Linie führt von ihr in den Winkel */
const zeiger = (add, von, M, w, r) => { const p = [M[0] + r * .62 * F.cos(w / 2), M[1] - r * .62 * F.sin(w / 2)]; add(linie(von, p, { stroke: FEST.winkel, "stroke-width": 3 })); add(el("circle", { cx: p[0], cy: p[1], r: 5, fill: FEST.winkel })); };
const hell = (add, M, w, r) => add(el("path", { d: `M${M[0]} ${M[1]}h${r}A${r} ${r} 0 0 0 ${M[0] + r * F.cos(w)} ${M[1] - r * F.sin(w)}Z`, fill: "#fff" }));

/* Haus mit Podest: Kante der Tür bei x = kante, 0,6 m über dem Boden. m = Pixel je Meter */
const TUER = .6;
function haus(add, kante, boden, m, H) {
  const p = boden - TUER * m; kasten(add, kante + .35 * m, 0, 720, p, "#dcc3a5");
  kasten(add, kante + .7 * m, p - 2.05 * m, .95 * m, 2.05 * m, "#7a4b2a"); add(el("circle", { cx: kante + .82 * m, cy: p - 1 * m, r: Math.max(3, m * .045), fill: "#f2c94c" }));
  kasten(add, kante, p, 720 - kante + 2, TUER * m, "#a9a49a"); add(linie([kante, p], [720, p], { stroke: "#6f6a60", "stroke-width": 4 }));
}
const brett = (add, A, B) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [(B[1] - A[1]) / l * -7, (B[0] - A[0]) / l * 7]; add(el("polygon", { points: punkte([A, B, [B[0] + n[0], B[1] + n[1]], [A[0] + 12, A[1]]]), fill: "#b9793a", stroke: "#6f431b", "stroke-width": 2, "stroke-linejoin": "round" })); };
/* Einkaufswagen, 0,9 m lang und 1 m hoch, fährt nach rechts. Nullpunkt: Hinterrad am Boden. In Hundertstelmetern gezeichnet. */
const WAGEN = `<path d="M-14-100H4L16-46H84" fill="none" stroke="#5d6672" stroke-width="5"/><path d="M6-88L88-76L80-38H18Z" fill="#dfe5ec" fill-opacity=".55" stroke="#5d6672" stroke-width="4"/><path d="M26-85l4 46M46-82l2 43M66-79v40M10-72l76 5M14-56l70 3" stroke="#5d6672" stroke-width="2"/><path d="M16-46L4-20H70" fill="none" stroke="#5d6672" stroke-width="5"/><path d="M-14-100h14" stroke="#d6402b" stroke-width="8"/><circle cx="4" cy="-8" r="8" fill="#24221f"/><circle cx="66" cy="-8" r="8" fill="#24221f"/>`;
const BUCH = `<g transform="translate(44 -84) rotate(-8)"><rect x="-22" y="-34" width="44" height="50" rx="3" fill="#8a1660"/><rect x="-14" y="-24" width="28" height="12" fill="#fff"/></g>`;
/* Aylin im Rollstuhl, fährt nach rechts. Nullpunkt: Mitte vom großen Rad am Boden. */
const AYLIN = `<path d="M6-52H34L44-14" fill="none" stroke="#2b3a67" stroke-width="13"/><path d="M40-10h18" stroke="#24221f" stroke-width="8"/><path d="M-4-54V-94" stroke="#1f8a8a" stroke-width="26"/><circle cx="0" cy="-120" r="14" fill="#b97a4e"/><path d="M-13-116q-6-24 13-24t14 14q-12-4-18 0t-9 24z" fill="#2a1a12"/><path d="M0-88L16-62L6-50" fill="none" stroke="#1f8a8a" stroke-width="9"/><path d="M-22-92V-46H26L38-8" fill="none" stroke="#5d6672" stroke-width="5"/><circle cx="0" cy="-30" r="28" fill="none" stroke="#24221f" stroke-width="5"/><path d="M0-58V-2M-28-30H28M-20-50L20-10M20-50L-20-10" stroke="#8d939c" stroke-width="1.5"/><circle cx="42" cy="-8" r="7" fill="none" stroke="#24221f" stroke-width="4"/>`;
const setz = (add, innen, x, y, s, w = 0, spiegel = 1) => { const g = add(el("g", { transform: `translate(${x} ${y}) rotate(${w}) scale(${s * spiegel} ${s})`, "stroke-linecap": "round", "stroke-linejoin": "round" })); g.innerHTML = innen; return g; };
/* Punkt, der von (x, h(x)) genau b Pixel weiter auf dem Gelände steht: Vorderrad zum Hinterrad */
const vorn = (h, x, b) => { let f = x + b; for (let i = 0; i < 12; i++) f = x + Math.sqrt(Math.max(0, b * b - (h(f) - h(x)) ** 2)); return [f, h(f)]; };
function wagen(add, h, x, m) { const [fx, fy] = vorn(h, x, .62 * m), w = Math.atan2(fy - h(x), fx - x) / RAD; return setz(add, WAGEN + BUCH, x, h(x), m / 100, w); }

/* ---------- Film: Der Wagen kommt zurück ---------- */
/* x: Hinterrad in px, prof: "schiebt" | "drin", busch: ob der Wagen im Busch steckt */
/* Beide Hände am Griff vom Wagen. w: Stelle im Schritt */
const schiebt = (w, gesicht = "freundlich") => ["steht", { arm: [107, 107], arm2: [102, 102, 1.43], hand: "faust", schritt: w, gesicht }];
const FILM = { m: 112, fuss: 420, boden: 372 };
/* Denkblase: zwei Längen, gesucht ist der Winkel. Danach sein Denkfehler: Kurz ist gut, da ist man schnell oben */
const RAMPE_BLASE = { x: 10, y: -208, b: 560, h: 256, kopf: [196, 148] }, RAMPE_ENDE = { ...RAMPE_BLASE, kopf: [112, 214] };
const kleineRampe = g => g.append(el("path", { d: "M170 -50H370V-170Z", fill: "#e9c79b", stroke: "none" }), linie([170, -50], [370, -50], { stroke: FEST.an, "stroke-width": 8 }), linie([370, -50], [370, -170], { stroke: FEST.gegen, "stroke-width": 8 }), linie([170, -50], [370, -170], { stroke: "#6f431b", "stroke-width": 10, "stroke-linecap": "round" }));
const wieSteil = g => { kleineRampe(g); g.append(el("path", { d: `M248 -50A78 78 0 0 0 ${170 + 78 * F.cos(31)} ${-50 - 78 * F.sin(31)}`, fill: "none", stroke: DENKFRAGE, "stroke-width": 6 })); denkText(g, 140, -100, "? °", 60, DENKFRAGE); denkText(g, 270, -20, "1 m", 40, FEST.an); denkText(g, 432, -104, "0,6 m", 40, FEST.gegen); };
const kurzUndGut = g => { // Gleich hoch, zwei Wege: Der kurze gefällt ihm, der lange ist blass
  const weg = (x, b, farbe, breit, deck) => { const w = Math.atan2(100, b) * 180 / Math.PI, l = Math.hypot(b, 100), t = el("g", { opacity: deck }); g.append(t);
    t.append(el("path", { d: `M${x} -40H${x + b}V-140Z`, fill: "#e9c79b", stroke: "#6f431b", "stroke-width": 6, "stroke-linejoin": "round" }), el("path", { transform: `translate(${x} -40) rotate(${-w})`, d: `M4 -20H${l - 6}m-20 -14l20 14l-20 14`, fill: "none", stroke: farbe, "stroke-width": breit, "stroke-linecap": "round", "stroke-linejoin": "round" })); };
  weg(110, 90, "#1d6b34", 12, 1); weg(236, 224, "#6b655c", 7, .5); };
/* aylin: [x, Neigung]. Sie wartet unten vor dem Haus und schaut nach links zu ihm */
function rampenFilm(svg, { x, prof = "schiebt", schief = 0, blatt = 0, aylin = 610, nick = 0 }) {
  const { m, fuss, boden } = FILM, kante = fuss + m, h = q => q <= fuss ? boden : q >= kante ? boden - TUER * m : boden - (q - fuss) * TUER;
  svg.setAttribute("viewBox", "0 0 720 430"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  himmel(add, 720, 430, boden); haus(add, kante, boden, m); kasten(add, kante + .2 * m, -6, 720, 16, "#8f4d35"); brett(add, [fuss, boden], [kante, boden - TUER * m]);
  add(el("path", { d: `M-10 ${boden + 4}V${boden - 110}q30-40 62-18q40-6 44 36q30 22 10 54q8 24-8 38z`, fill: "#2f7d46" }));
  if (prof === "schiebt") { wagen(add, h, x, m); setz(add, profBild(schiebt(x / 13, schief > 9 ? "erschrocken" : "freundlich")), x - .5 * m, h(x - .5 * m), m / 100, schief, -1); }
  else { const g = setz(add, profBild(["erschrickt", { gesicht: blatt ? "verlegen" : "erschrocken" }]), x + .42 * m, h(x) - .3 * m, m / 100, schief, -1); g.querySelectorAll(".bein1,.bein2").forEach(b => b.remove()); wagen(add, h, x, m); }
  if (blatt) { add(el("path", { d: `M-10 ${boden + 6}V${boden - 60}q26-20 50-4q30 4 28 30q16 16 4 34z`, fill: "#3b9254" })); for (const [a, b] of [[60, 150], [130, 175], [170, 120], [95, 205]]) add(el("ellipse", { cx: a, cy: boden - b + (1 - blatt) * -20, rx: 9, ry: 5, fill: "#3b9254", transform: `rotate(${a} ${a} ${boden - b})` })); }
  setz(add, AYLIN, aylin, boden + 50, m / 100, nick, -1); denkRaum(svg, 214, "#cdeafc");
}
/* wo: Mitte vom Professor in Pixeln, dorthin zeigt die Spitze der Sprechblase */
async function szeneRampe(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = (t, wo) => { blase.textContent = "Professor Daumen: " + t; blase.style.setProperty("--spitze", wo / 720); blase.hidden = false; };
  blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Aylin wartet im Rollstuhl unten vor einer Tür. Professor Daumen steht mit einem Einkaufswagen vor einer kurzen Rampe. In seiner Denkblase ist die Rampe 1 Meter lang am Boden und 0,6 Meter hoch. Am Winkel steht ein Fragezeichen. Dann denkt er: kurz heißt schnell oben. Er schiebt den Wagen hinauf. Kurz vor dem Ziel rollt der Wagen zurück. Der Professor landet darin und rollt mit ihm in einen Busch. Aylin rollt zur Rampe und schaut still zu ihm. In der Denkblase steht wieder die Frage nach dem Winkel."></svg>';
  const svg = ziel.firstChild, bild = o => rampenFilm(svg, o), start = 252, hoch = FILM.fuss + 24, busch = 62, IM_BUSCH = { x: busch, prof: "drin", schief: -8, blatt: 1 };
  const ende = () => { bild({ ...IM_BUSCH, aylin: 400 }); return denkBlase(svg, RAMPE_ENDE, wieSteil); };
  if (ruhig) { ende(); sag("„Die Rampe ist etwas steil.“", 109); return fertig(); }
  bild({ x: start }); await warte(600); if (alt()) return;
  await denkAblauf(svg, alt, RAMPE_BLASE, wieSteil, kurzUndGut); if (alt()) return;
  await gleiten(1500, u => bild({ x: start + (hoch - start) * u, schief: 8 * u + Math.sin(u * 30) * 1.5 }), alt); if (alt()) return;
  sag("„Gleich bin ich oben!“", 388); await gleiten(1700, u => bild({ x: hoch + Math.sin(u * 40) * 2, schief: 10 + 4 * u }), alt); if (alt()) return; blase.hidden = true;
  await gleiten(500, u => bild({ x: hoch - 55 * u, schief: 14 - 14 * u }), alt); if (alt()) return;
  { const t0 = hoch - 55; await gleiten(1400, u => bild({ x: t0 + (busch - t0) * u, prof: "drin", schief: -14 * Math.sin(u * Math.PI) - 8 * u, blatt: u > .93 ? 1 : 0 }), alt); } if (alt()) return;
  // Stille. Aylin rollt heran und schaut zum Busch
  await warte(700); if (alt()) return; await gleiten(1300, u => bild({ ...IM_BUSCH, aylin: 610 - 210 * u }), alt); if (alt()) return; await warte(1100); if (alt()) return;
  sag("„Die Rampe ist etwas steil.“", 109); await denkBlende(ende(), 0, 1); await warte(1000); if (!alt()) { fertig(); inSicht($("zwischen")); }
}
/* Schluss: zwei Stücke zu 5 m, je 0,3 m hoch, dazwischen 1,5 m eben. */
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
  $("szene-ende").innerHTML = '<svg role="img" aria-label="Eine lange, flache Rampe mit einem ebenen Stück in der Mitte. Aylin steht mit ihrem Rollstuhl oben vor der Tür. Der Professor steht oben und zeigt nach unten: Sein Einkaufswagen ist allein wieder hinuntergerollt."></svg>';
  const svg = $("szene-ende").firstChild, bl = $("blase-ende"); bl.hidden = true; const oben = 636, pr = 560;
  if (!ruhig) {
    await gleiten(3200, u => rampenEnde(svg, { a: 150 + (oben - 150) * u, w: 40 + 480 * u, p: 40 + 480 * u - 26 })); await warte(400);
    await gleiten(700, u => rampenEnde(svg, { a: oben, w: 520 - 30 * u, p: 494 + (pr - 494) * u, profBleibt: u > .9 }));
    await gleiten(2600, u => rampenEnde(svg, { a: oben, w: 490 - 470 * u, p: pr, profBleibt: true }));
  }
  rampenEnde(svg, { a: oben, w: 20, p: pr, profBleibt: true }); bl.textContent = "Professor Daumen: „Der Wagen wollte noch einmal.“"; bl.hidden = false;
}

/* ---------- 1 Die Rampe ---------- */
$("brett").oninput = () => {
  const w = +$("brett").value, t = $("brett-text"), genau = w === 31, svg = $("r1"), m = 215, A = [235, 370], kante = A[0] + m, L = Math.hypot(1, TUER) * m, d = Math.min(L, m / F.cos(w)), B = [A[0] + d * F.cos(w), A[1] - d * F.sin(w)];
  svg.setAttribute("viewBox", "0 0 720 430"); svg.replaceChildren(); const add = e => (svg.append(e), e); himmel(add, 720, 430, A[1]); haus(add, kante, A[1], m);
  add(linie(A, [kante, A[1]], { stroke: FEST.an, "stroke-width": 6 })); add(linie([kante, A[1]], [kante, A[1] - TUER * m], { stroke: FEST.gegen, "stroke-width": 6 })); brett(add, A, B); add(linie(A, B, { stroke: FEST.winkel, "stroke-width": 4 }));
  bogen(add, A, [kante, A[1]], B, { r: 70 }); add(bunt([A[0] - 52, A[1] - 40], w + "°", FEST.winkel)); add(bunt([A[0] + m / 2, A[1] + 34], "1 m", FEST.an)); add(bunt([kante + 14, A[1] - TUER * m / 2], "0,6 m", FEST.gegen, "start"));
  $("brett").setAttribute("aria-valuetext", w + " Grad"); t.classList.toggle("gut", genau);
  t.textContent = genau ? "Passt. Die Rampe ist rund 31° steil, viel zu steil für einen Rollstuhl. Hier konntest du den Winkel ausprobieren. Man kann ihn aber auch aus den 0,6 m und dem 1 m ausrechnen." : w < 31 ? `${w}°: zu flach. Das Brett stößt gegen die Mauer.` : `${w}°: zu steil. Das Brett endet über der Kante.`;
  if (genau) fertigMit($("rampe-1"));
};
$("brett").oninput();
beimZeigen["rampe-1"] = einmal(filmBuehne($("rampe-1"), szeneRampe));

/* u: 0 = nebeneinander, 1 = Rampe A liegt auf Rampe B, gleicher Anfang */
function zweiRampen(u) {
  const s = $("r2"), m = 38, b = 170; s.setAttribute("viewBox", "0 0 720 250"); s.replaceChildren(); const add = e => (s.append(e), e); himmel(add, 720, 250, b);
  const R = (x, an, h, f, n, zahlen) => { add(el("polygon", { points: punkte([[x, b], [x + an * m, b], [x + an * m, b - h * m]]), fill: f, "fill-opacity": .85, stroke: T0, "stroke-width": 3 })); add(bunt([x + an * m * .72, b - h * m * (n === "A" ? 1.75 : 1.3)], n, T0));
    if (zahlen) { add(bunt([x + an * m / 2, b + 34], an + " m", FEST.an)); add(bunt([x + an * m + 10, b - h * m / 2], h + " m", FEST.gegen, "start")); } };
  R(262, 10, 2, "#c9b79a", "B", u === 0); R(16 + 246 * u, 4, 1, "#e8a05a", "A", u === 0);
}
zweiRampen(0);
auswahl($("a-r2"), { frage: "Welche Rampe ist steiler?", antworten: [
  ["Rampe A", true, "A steigt auf jedem Meter waagrecht um 1 : 4 = 0,25 m. B steigt nur um 2 : 10 = 0,2 m. Im Bild liegt A auf B, beide fangen am selben Punkt an: A ragt über B hinaus. Für die Steilheit zählt also Höhe geteilt durch waagrechte Länge."],
  ["Rampe B", false, "B ist höher. Sie ist aber auch viel länger. Wie viel steigt jede Rampe auf 1 m waagrecht?"],
  ["Beide sind gleich steil.", false, "Rechne für jede Rampe aus: Wie viel steigt sie auf 1 m waagrecht?"]], dann: () => bewegung($("r2"), 2100, t => zweiRampen(weich(t, 500, 1500))) });

/* ---------- 2 Entdecken ---------- */
$("winkel").oninput = () => {
  const w = +$("winkel").value, m = 78, P = [120, 410], g = 4 * F.tan(w), R = [P[0] + 4 * m, P[1]], Q = [R[0], P[1] - g * m], z = P[1] - 3 * m, ist = w === 37, t = $("winkel-text"), s = $("d1"), v = zahl(rund(F.tan(w)));
  s.setAttribute("viewBox", "0 0 720 465"); s.replaceChildren(); const add = e => (s.append(e), e);
  add(el("polygon", { points: punkte([P, R, Q]), fill: "var(--gross)", opacity: .07 })); bogen(add, P, R, Q, { r: 62 }); add(schrift([P[0] - 52, P[1] - 26], w + "°", "")); rechtsZeichen(add, R, P, Q);
  const mx = R[0] + 66, mass = { stroke: "var(--klein)", "stroke-width": 4 }; add(linie([R[0] - 40, z], [mx + 14, z], { ...mass, "stroke-dasharray": "10 9" })); add(linie([mx, P[1]], [mx, z], mass)); for (const [y, d] of [[P[1], -1], [z, 1]]) add(el("path", { d: `M${mx - 10} ${y + 15 * d}L${mx} ${y}L${mx + 10} ${y + 15 * d}`, fill: "none", ...mass })); add(schrift([mx + 18, (P[1] + z) / 2], "Ziel: 3 cm", "t-klein", "start"));
  add(linie(P, Q, { stroke: FARBE.hyp, "stroke-width": 6 })); add(linie(P, R, { stroke: FARBE.an, "stroke-width": 6 })); add(linie(R, Q, { stroke: FARBE.gegen, "stroke-width": 6 })); add(schrift([(P[0] + R[0]) / 2, P[1] + 34], "4 cm", "t-z"));
  $("d1-rechnung").innerHTML = `<span class="teil t-klein"><b>${zahl(rund(g, 1))} cm</b><small>Gegenkathete</small></span><span>:</span><span class="teil t-z"><b>4 cm</b><small>Ankathete</small></span><span>≈</span><span class="teil"><b>${v}</b><small>tan ${w}°</small></span>`;
  $("winkel").setAttribute("aria-valuetext", w + " Grad"); t.classList.toggle("gut", ist);
  t.textContent = ist ? "Gefunden: tan 37° ≈ 0,75. Also ist der Winkel rund 37°. Du bist rückwärts gegangen: vom Verhältnis zum Winkel." : w < 37 ? `tan ${w}° ≈ ${v}. Das ist weniger als 0,75. Der Winkel muss größer werden.` : `tan ${w}° ≈ ${v}. Das ist mehr als 0,75. Der Winkel muss kleiner werden.`;
  if (ist) fertigMit($("entdecken-1"));
};
$("winkel").oninput();
/* Papierdreieck aus zwei Seiten: Der gezeichnete Winkel kommt aus den Zahlen */
const papier = (id, f, z, n, einheit, wt, mehr = {}) => dreieck($(id), { w: INV[f](z / n), text: { [OBEN[f]]: zahl(z) + einheit, [UNTEN[f]]: zahl(n) + einheit }, winkelText: wt, hoehe: 400, ...mehr });
papier("d2", "tan", 7, 10, " cm", "?");
aufgabe($("a-d2"), { frage: "Such den Winkel in der Tabelle. Wie groß ist er?", einheit: "°", wert: 35, auch: INV.tan(.7), dann: () => ergebnis("d2", () => papier("d2", "tan", 7, 10, " cm", "35°"), "35°"),
  ok: "7 : 10 = 0,70. In der Tabelle steht 0,70 unter 35°. Erst teilen, dann rückwärts den Winkel suchen.",
  fehler: [{ wert: .7, text: "0,7 ist das Verhältnis 7 : 10. Such diese Zahl in der Tabelle in der Zeile „tan“. Welcher Winkel steht darüber?" }, { wert: 50, text: "Hast du 10 : 7 gerechnet? Beim Tangens steht die Gegenkathete vorn: 7 : 10." }, { wert: 55, text: "Das ist der andere spitze Winkel. Gefragt ist der rote, unten." }, { wert: .61, tol: .01, text: "Dein Rechner steht auf RAD. Hier brauchst du ihn noch nicht: Such 7 : 10 = 0,70 in der Tabelle." }, { wert: 1.43, tol: .02, text: "Du hast 10 : 7 gerechnet. Beim Tangens steht die Gegenkathete vorn: 7 : 10." }],
  sonst: "Teile zuerst die Gegenkathete durch die Ankathete. Dann such das Ergebnis in der Tabelle.", hilfen: ["7 cm liegt gegenüber vom Winkel: Gegenkathete. 10 cm ist die Ankathete.", "tan Winkel = 7 : 10 = 0,70.", "Such 0,70 in der Zeile „tan“. Darüber steht 35°."] });

/* ---------- 3 Taschenrechner ---------- */
auswahl($("a-c1"), { frage: "Was zeigt dein Taschenrechner bei sin 30? Tipp an, was wirklich dasteht. Danach weißt du, ob du etwas umstellen musst.", antworten: [
  ["0,5 oder 1/2", true, "Dein Rechner rechnet in Grad, du musst nichts umstellen. Merk dir die Probe: sin 30° = 0,5. Mach sie vor jeder Arbeit."],
  ["−0,988…", false, "Gut, dass du nachgesehen hast. Dein Rechner ist nicht kaputt, er steht auf RAD oder R. Das ist eine andere Einheit für Winkel. Stell ihn auf DEG oder D: meist über MODE, SETUP oder eine Taste, auf der DEG oder RAD steht. Tipp dann noch einmal sin 30 ein und wähl, was er jetzt zeigt."],
  ["0,454…", false, "Gut, dass du nachgesehen hast. Dein Rechner ist nicht kaputt, er steht auf GRA oder G. Das ist eine andere Einheit für Winkel. Stell ihn auf DEG oder D: meist über MODE oder SETUP. Tipp dann noch einmal sin 30 ein und wähl, was er jetzt zeigt."],
  ["Etwas anderes", false, "Lösch alles und tipp: sin, 3, 0, =. Auf manchen Handys ist es umgekehrt: erst 30, dann sin. Bei der Einstellung Grad muss 0,5 herauskommen."]] });
/* Hin und zurück: oben tan, unten tan⁻¹ */
function hinUndZurueck(s, links, rechts, unten = links) {
  s.setAttribute("viewBox", "0 0 720 330"); s.replaceChildren(); const add = e => (s.append(e), e), gross = (p, t, k) => { const e = add(schrift(p, t, k)); e.style.fontSize = "46px"; return e; };
  const pf = (x1, x2, y, f) => { const d = x2 > x1 ? -1 : 1; add(linie([x1, y], [x2, y], { stroke: f, "stroke-width": 6 })); add(el("path", { d: `M${x2 + d * 22} ${y - 16}L${x2} ${y}L${x2 + d * 22} ${y + 16}`, fill: "none", stroke: f, "stroke-width": 6, "stroke-linecap": "round" })); };
  add(schrift([110, 34], "Winkel")); add(schrift([610, 34], "Verhältnis"));
  gross([110, 122], links); gross([610, 122], rechts); pf(205, 520, 122, "var(--text)"); gross([360, 88], "tan").style.fontSize = "40px";
  gross([610, 252], rechts); gross([110, 252], unten); pf(520, 205, 252, "var(--rot,#d6382b)"); gross([360, 212], "tan⁻¹").style.fontSize = "40px";
}
hinUndZurueck($("c2"), "35°", "0,70"); hinUndZurueck($("c3"), "45°", "1", "?");
aufgabe($("a-c2"), { frage: "Jetzt dein Rechner: Wie viel Grad ist tan⁻¹(0,75)? Runde auf ganze Grad.", einheit: "°", ...grad(INV.tan(.75)), dann: () => ergebnis("c2", () => hinUndZurueck($("c2"), "37°", "0,75"), "37°", { von: [610, 252], ding: "none", links: 33 }),
  ok: "Dein Rechner zeigt 36,869…, gerundet 37°. Das ist der Winkel, den du vorhin mit dem Regler gefunden hast.", fehler: irrwege("tan", 3, 4),
  sonst: "Drück erst SHIFT oder 2nd, dann tan. Dann 0,75 und =.", hilfen: ["Probe zuerst: Zeigt sin 30 bei dir 0,5? Sonst stell auf DEG oder D.", "Drück SHIFT oder 2nd, dann tan. In der Anzeige steht tan⁻¹. Tipp 0,75 ein und dann =.", "Es kommt 36,869… heraus. Nach dem Komma steht eine 8, also aufrunden: 37."] });
auswahl($("a-c3"), { frage: "Was macht tan⁻¹ aus der 1?", antworten: [
  ["Es geht rückwärts: Aus dem Verhältnis 1 wird wieder der Winkel.", true, "tan⁻¹(1) = 45°. tan⁻¹ ist nicht „1 geteilt durch tan“. Bei Zahlen heißt hoch −1 zwar „1 geteilt durch“, zum Beispiel 2⁻¹ = 1 : 2. Bei sin⁻¹, cos⁻¹ und tan⁻¹ heißt es aber „rückwärts“."],
  ["Es rechnet 1 geteilt durch den Tangens.", false, "So ist es bei Zahlen: 2⁻¹ = 1 : 2. Bei tan⁻¹ ist es anders. Folge im Bild dem roten Pfeil: Wohin führt er zurück?"],
  ["Es zieht 1 ab.", false, "Das kleine ⁻¹ ist hier kein Minus zum Rechnen. Folge im Bild dem roten Pfeil: Wohin führt er zurück?"]],
  dann: () => ergebnis("c3", () => { hinUndZurueck($("c3"), "45°", "1"); }, "45°", { von: [610, 252], ding: "none", links: 33 }) });

/* ---------- 4 Winkel ausrechnen ---------- */
papier("h1", "tan", 5, 8, " cm", "α");
$("heft-1").innerHTML = heftSchritte([
  ["5 cm liegt gegenüber von α: Gegenkathete. 8 cm liegt zwischen α und dem rechten Winkel: Ankathete. Zu diesen beiden passt der Tangens (tan).", `tan α = ${bruch("5", "8")}`],
  ["Du kennst jetzt den Tangens von α und suchst α. Geh rückwärts mit der Taste tan⁻¹.", `α = tan⁻¹(${bruch("5", "8")})`],
  ["Tipp es in einem Stück ein, mit Klammern: tan⁻¹(5 : 8). Runde auf ganze Grad.", "α ≈ 32°"],
  ["Probe mit Augenmaß: 5 cm ist kürzer als 8 cm. Dann muss α kleiner als 45° sein.", "32° < 45° ✓"]]);
const m1 = t => gelaende($("m1"), { an: 2.5, gegen: 2, m: 142, x0: 80, oben: 50, ding: "rutsche", wt: t, text: { an: "2,5 m", gegen: "2 m" }, tp: { gegen: [48, -88] } }); m1("?");
aufgabe($("a-m1"), { frage: "Wie groß ist der Winkel zwischen Boden und Rutsche? Runde auf ganze Grad.", einheit: "°", ...grad(INV.tan(.8)), dann: () => ergebnis("m1", () => m1("39°"), "39°"),
  ok: "tan⁻¹(2 : 2,5) = 38,65…, gerundet 39°. Die Höhe ist die Gegenkathete, die 2,5 m am Boden sind die Ankathete.", fehler: irrwege("tan", 2, 2.5),
  sonst: "Wo liegen die 2 m vom Winkel aus? Und wo die 2,5 m? Schau noch einmal ins Heft auf der Seite davor.", hilfen: ["2 m liegt gegenüber vom Winkel: Gegenkathete. 2,5 m liegt am Boden zwischen dem Winkel und dem rechten Winkel: Ankathete. Dazu passt der Tangens.", "Winkel = tan⁻¹(2 : 2,5). Das ist dasselbe wie tan⁻¹(0,8).", "Der Rechner zeigt 38,65…, gerundet 39."] });

const passt = (f, zt, nt, was) => ["sin", "cos", "tan"].map(k => [`${NAME[k]} = ${SEITE[OBEN[k]]} : ${SEITE[UNTEN[k]]}`, k === f, k === f ? was : `Du brauchst ein Verhältnis aus genau diesen beiden: ${zt} und ${nt}. Wo liegen sie vom Winkel aus?`]);
const m2 = t => gelaende($("m2"), { an: Math.sqrt(108), gegen: 6, m: 46, x0: 56, oben: 100, ding: "rolltreppe", wt: t, r: 66, text: { hyp: "12 m", gegen: "6 m" }, tp: { hyp: [-60, -90] }, luft: "#eef2f6", erde: "#aeb7c2" }); m2("?");
waehle($("a-m2"), { frage: "Schritt 1 von 2: Welches Verhältnis passt zu den beiden bekannten Längen?", antworten: passt("sin", "die 6 m Höhe", "die 12 m Schräge", "Die 6 m liegen gegenüber vom Winkel: Gegenkathete. Die 12 m liegen gegenüber vom rechten Winkel: Hypotenuse."),
  dann: () => { aufgabe($("a-m2b"), { frage: "Auch sin und cos haben eine Taste für rückwärts: sin⁻¹ und cos⁻¹. Schritt 2 von 2: Wie groß ist der Winkel?", einheit: "°", wert: 30, dann: () => ergebnis("m2", () => m2("30°"), "30°"),
    ok: "6 : 12 = 0,5 und sin⁻¹(0,5) = 30°. Das kennst du schon von der Probe: sin 30° = 0,5.", fehler: irrwege("sin", 6, 12),
    sonst: "Teile zuerst 6 durch 12. Diese Zahl kennst du von der Probe mit dem Taschenrechner.", hilfen: ["sin Winkel = 6 : 12 = 0,5.", "Geh rückwärts: Winkel = sin⁻¹(0,5). Du weißt: sin 30° = 0,5.", "Der Winkel ist 30° groß."] }); inSicht($("a-m2b")); } });
const m3 = t => gelaende($("m3"), { an: 1.5, gegen: Math.sqrt(22.75), m: 78, x0: 270, oben: 44, ding: "leiter", wt: t, wo: [74, -66], r: 40, text: { hyp: "5 m", an: "1,5 m" }, tp: { hyp: [-62, 0] } }); m3("?");
waehle($("a-m3"), { frage: "Schritt 1 von 2: Welches Verhältnis passt zu den beiden bekannten Längen?", antworten: passt("cos", "die 1,5 m am Boden", "die 5 m lange Leiter", "Die 1,5 m liegen zwischen dem Winkel und dem rechten Winkel: Ankathete. Die Leiter liegt gegenüber vom rechten Winkel: Hypotenuse."),
  dann: () => { aufgabe($("a-m3b"), { frage: "Schritt 2 von 2: Wie groß ist der Winkel zwischen Boden und Leiter? Runde auf ganze Grad.", einheit: "°", ...grad(INV.cos(.3)), dann: () => ergebnis("m3", () => m3("73°"), "73°", { von: [120, 60] }),
    ok: "cos⁻¹(1,5 : 5) = 72,54…, gerundet 73°. Das liegt zwischen 65° und 75°. Die Leiter steht gut.", fehler: irrwege("cos", 1.5, 5),
    sonst: "Setz ein: cos Winkel = 1,5 : 5. Dann geh rückwärts mit cos⁻¹.", hilfen: ["cos Winkel = 1,5 : 5 = 0,3.", "Winkel = cos⁻¹(1,5 : 5). Auch cos⁻¹ geht über SHIFT oder 2nd.", "Der Rechner zeigt 72,54…, gerundet 73."] }); inSicht($("a-m3b")); } });

/* ---------- 5 Welche Taste ---------- */
/* Name und Buchstabe fliegen an ihre Seite, die Seite blinkt. Danach stehen a, b, c in der Formel. */
function buchstaben() {
  const s = $("u1"), n = { gegen: "Gegenkathete a", an: "Ankathete b", hyp: "Hypotenuse c" }; dreieck(s, { w: 35, text: n, kasten: [-142, 0, 720, 390], hoehe: 390 }); if (ruhig) return;
  ["gegen", "an", "hyp"].forEach((k, i) => { const t = [...s.querySelectorAll("text")].find(e => e.textContent === n[k]), l = [...s.querySelectorAll("line")].find(e => e.getAttribute("stroke") === FARBE[k]), delay = 400 + i * 1000, von = `translate(${330 - t.getAttribute("x")}px, ${60 - t.getAttribute("y")}px)`;
    t.animate([{ transform: von, opacity: 0 }, { transform: von, opacity: 1, offset: .25 }, { transform: "none", opacity: 1 }], { duration: 900, delay, easing: "ease-in-out", fill: "backwards" });
    l.animate([{ strokeWidth: 6 }, { strokeWidth: 16 }, { strokeWidth: 6 }], { duration: 480, delay: delay + 500, iterations: 2, easing: "ease-in-out" }); });
}
beimZeigen.uebersicht = buchstaben; $("u1-nochmal").onclick = buchstaben;
{
  const LISTE = [["sin", 9, 15, { dreh: 0 }], ["tan", 8, 10, { dreh: 140 }], ["cos", 12, 20, { dreh: 250, spiegel: true }]]; let i = 0;
  const los = () => {
    const [f, z, n, lage] = LISTE[i], ziel = $("a-t1"); papier("t1", f, z, n, " cm", "α", { ...lage, farbig: false, hoehe: 420 });
    $("t1").setAttribute("aria-label", `Rechtwinkliges Dreieck mit dem gesuchten Winkel Alpha. ${zahl(z)} Zentimeter liegt ${LAGE[OBEN[f]]}, ${zahl(n)} Zentimeter liegt ${LAGE[UNTEN[f]]}.`);
    ziel.innerHTML = `<div class="aufgabe"><p>Dreieck ${i + 1} von 3: Welche Taste passt direkt zu ${zahl(z)} cm und ${zahl(n)} cm?</p><div class="tasten"></div><div class="antwort" role="status"></div></div>`;
    const box = ziel.firstChild, aus = box.querySelector(".antwort");
    for (const k of ["sin", "cos", "tan"]) { const b = document.createElement("button"); b.type = "button"; b.textContent = k + "⁻¹"; box.querySelector(".tasten").append(b); b.onclick = () => {
      if (box.classList.contains("geloest")) return; const ja = k === f, lage2 = `${zahl(z)} cm liegt ${LAGE[OBEN[f]]}, ${zahl(n)} cm liegt ${LAGE[UNTEN[f]]}.`;
      aus.className = "antwort " + (ja ? "ok" : "hinweis");
      aus.innerHTML = `<p>${ja ? `<strong>Richtig.</strong> ${zahl(z)} cm ist die ${SEITE[OBEN[f]]}, ${zahl(n)} cm ist die ${SEITE[UNTEN[f]]}. Also α = ${f}⁻¹(${zahl(z)} : ${zahl(n)}).` : `${lage2} Wie heißen diese beiden Seiten?`}</p>`;
      if (ja) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; papier("t1", f, z, n, " cm", "α", { ...lage, hoehe: 420 });
        if (++i < 3) { const w = document.createElement("button"); w.type = "button"; w.className = "haupt"; w.textContent = "Nächstes Dreieck"; w.onclick = () => { los(); $("t1").scrollIntoView({ block: "center" }); }; aus.append(w); } else geloest(ziel, aus); }
      inSicht(aus); }; }
  };
  los();
}
/* Eine Kopie vom Dreieck dreht sich um die Mitte der schrägen Seite. Dann liegen α und β in einer Ecke nebeneinander. */
function zweiter(u, bt = "?") {
  const s = $("z1"), m = 52, an = 8, g = 5, P = [120, 330], R = [P[0] + an * m, P[1]], Q = [R[0], P[1] - g * m], w = INV.tan(g / an), M = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
  s.setAttribute("viewBox", u === null ? "0 20 720 370" : "0 -60 720 510"); s.replaceChildren(); const add = e => (s.append(e), e);
  const eins = a => { a(el("polygon", { points: punkte([P, R, Q]), fill: "var(--gross)", "fill-opacity": .1, stroke: "var(--text)", "stroke-width": 5, "stroke-linejoin": "round" })); bogen(a, P, R, Q, { r: 74 }); rechtsZeichen(a, R, P, Q);
    const r = 56, z = [Q[0] - r * F.cos(w), Q[1] + r * F.sin(w)]; a(el("path", { d: `M${Q[0]} ${Q[1] + r}A${r} ${r} 0 0 1 ${z[0]} ${z[1]}L${Q[0]} ${Q[1]}Z`, fill: "var(--gross)", "fill-opacity": .35, stroke: "var(--gross)", "stroke-width": 4 })); };
  if (u !== null) { const k = add(el("g", { transform: `rotate(${180 * u} ${M[0]} ${M[1]})` })); eins(e => k.append(e)); }
  eins(add); const nah = u === null ? 0 : u;
  add(schrift([P[0] + 86, P[1] - 24], "α ≈ 32°", "", "start")); add(schrift([(P[0] + R[0]) / 2, P[1] + 34], "8 cm")); add(schrift([R[0] + 14, (R[1] + Q[1]) / 2], "5 cm", "", "start")); add(schrift([Q[0] - 36, Q[1] + 92], bt === "?" ? "β ≈ ?" : "", "", "end")); if (bt !== "?") add(schrift([Q[0] - 30, Q[1] + 88], bt, "t-gross", "end"));
  if (nah === 1) add(schrift([P[0] + 38, P[1] - 104], bt, "t-gross", "start"));
}
zweiter(null);
const drehen = () => bewegung($("z1"), 2800, t => { const u = weich(t, 600, 2000); zweiter(u < 1 ? Math.min(u, .999) : 1, "58°"); });
aufgabe($("a-z1"), { frage: "Wie groß ist β ungefähr? Rechne mit 32°.", einheit: "°", wert: 58, auch: 90 - INV.tan(5 / 8), dann: drehen,
  ok: "90° − 32° = 58°, also β ≈ 58°. Im Bild legt sich eine Kopie vom Dreieck an: Links unten liegen 32° und 58° nebeneinander und ergeben zusammen einen rechten Winkel. Das klappt in jedem rechtwinkligen Dreieck.",
  fehler: [{ wert: 148, text: "Du hast 180 − 32 gerechnet. Der rechte Winkel mit 90° geht auch noch weg." }, { wert: 32, text: "32° ist α. Beide wären nur gleich, wenn beide Katheten gleich lang wären." }, { wert: 122, text: "Du hast 90 dazugezählt. Der Winkel muss aber kleiner als 90° sein." }],
  sonst: "Wie viel Grad haben alle drei Winkel in einem Dreieck zusammen? Zwei davon kennst du: 32° und 90°.", hilfen: ["Alle drei Winkel in einem Dreieck ergeben zusammen 180°. Der rechte Winkel hat 90°. Es bleiben noch 90° für α und β zusammen.", "α hat 32°. Für β bleiben 90° − 32°.", "90 − 32 = 58."] });

/* ---------- 6 Im Alltag ---------- */
/* Straße mit 12 %: u1 = wie weit die 100 m gezogen sind, u2 = wie weit die 12 m */
function strasse12(u1, u2) {
  const s = $("s1"), m = 4.4, M = [180, 250], R = [620, 250], T = [620, 250 - 12 * m]; s.setAttribute("viewBox", "0 0 720 320"); s.replaceChildren(); const add = e => (s.append(e), e); himmel(add, 720, 320, 252);
  DINGE.strasse(add, { M, R, T, boden: 250, H: 320 }); schild(add, 88, 96, 72, "12 %", 250);
  if (u1) add(linie(M, [M[0] + 440 * u1, 250], { stroke: FEST.an, "stroke-width": 6 })); if (u1 === 1) { add(bunt([400, 288], "100 m", FEST.an)); if (u2) add(linie(R, [620, 250 - 12 * m * u2], { stroke: FEST.gegen, "stroke-width": 6 })); }
  if (u2 === 1) { add(bunt([632, 226], "12 m", FEST.gegen, "start")); rechtsZeichen(add, R, M, T, T0, 20); }
}
strasse12(0, 0);
auswahl($("a-s1"), { frage: "Was sagt das Schild?", antworten: [
  ["Die Straße steigt mit einem Winkel von 12°.", false, "Auf dem Schild steht ein Prozentzeichen, kein Gradzeichen. Prozent heißt „von hundert“."],
  ["Auf 100 m waagrecht geht es 12 m nach oben.", true, "Prozent heißt „von hundert“: 12 m Höhe auf 100 m waagrecht. Das ist wieder ein Verhältnis: 12 : 100 = 0,12. Wie groß der Winkel ist, rechnest du gleich aus."],
  ["Die Straße ist noch 12 m lang.", false, "Dann stünde „12 m“ auf dem Schild. Prozent heißt „von hundert“."]], dann: () => bewegung($("s1"), 2900, t => strasse12(weich(t, 300, 1500), weich(t, 2000, 900)), 50) });
const s2 = t => gelaende($("s2"), { an: 100, gegen: 12, m: 5.3, x0: 70, oben: 110, ding: "strasse", wt: t, wo: [96, -84], r: 240, text: { an: "100 m", gegen: "12 m" } }); s2("?");
aufgabe($("a-s2"), { frage: "Wie groß ist der Winkel zwischen der Waagrechten und der Straße? Runde auf ganze Grad.", einheit: "°", ...grad(INV.tan(.12)), dann: () => ergebnis("s2", () => s2("7°"), "7°"),
  ok: "tan⁻¹(12 : 100) = 6,84…, gerundet 7°. 12 % sind also nicht 12°. Es sieht flach aus. Mit dem Fahrrad merkst du es trotzdem sofort.",
  fehler: [{ wert: 12, text: "12 ist die Prozentzahl. Sie sagt: 12 m hoch auf 100 m waagrecht. Rechne daraus den Winkel." }, ...irrwege("tan", 12, 100).filter(i => i.wert > 7.5 || i.wert < 6)],
  sonst: "Die 12 m sind die Gegenkathete, die 100 m die Ankathete. Welche Taste passt?", hilfen: ["12 m liegt gegenüber vom Winkel: Gegenkathete. 100 m ist die Ankathete. Dazu passt der Tangens.", "Winkel = tan⁻¹(12 : 100), also tan⁻¹(0,12).", "Der Rechner zeigt 6,84…, gerundet 7."] });
const hang = fertig => gelaende($("s3"), { an: 100, gegen: 100, m: 3.2, x0: 160, oben: 50, wt: fertig ? "45°" : "?", r: 66, text: fertig ? { an: "100 m", gegen: "100 m" } : {}, extra: (add, { M, T }) => { add(el("polygon", { points: punkte([M, T, [720, T[1]], [720, M[1]], M]), fill: "#eef4fb" })); schild(add, 96, 130, 74, "100 %", M[1], fertig ? 1 : 0); } });
hang(false);
aufgabe($("a-s3"), { frage: "Wie groß ist der Winkel? Du kannst ihn auch ohne Taschenrechner finden.", einheit: "°", wert: 45, dann: () => ergebnis("s3", () => hang(true), "45°", { links: 88 }),
  ok: "Auf 100 m waagrecht geht es 100 m hoch. Beide Katheten sind gleich lang, 100 : 100 = 1, und tan⁻¹(1) = 45°. Mehr als 100 % gibt es auch: Dann ist der Hang steiler als 45°.",
  fehler: [{ wert: 90, text: "90° wäre eine senkrechte Wand. 100 % heißt aber nur: Es geht auf 100 m waagrecht auch 100 m hoch." }, { wert: 100, text: "100 ist die Prozentzahl. Wie viele Meter geht es hoch, wie viele waagrecht?" }, { wert: 1, text: "1 ist das Verhältnis 100 : 100. Welcher Winkel hat den Tangens 1?" }, { wert: 50, text: "Dein Rechner steht wohl auf GRA oder G. Stell ihn auf DEG oder D." }, { wert: .785, tol: .01, text: "Dein Rechner steht auf RAD. Stell ihn auf DEG oder D." }],
  sonst: "Wie viele Meter geht es auf 100 m waagrecht hoch? Vergleiche die beiden Längen.", hilfen: ["100 % heißt: 100 m hoch auf 100 m waagrecht.", "Das Verhältnis ist 100 : 100 = 1. Gesucht ist tan⁻¹(1).", "tan 45° = 1, also ist der Winkel 45°."] });

/* ---------- 7 Üben ---------- */
let richtig = 0, nr = 0, fig = null; const PLAN = ["tan", "sin", "prozent", "cos"]; // die ersten zwei geführt, die dritte rückwärts: vom Winkel zur Steigung
function ueben() {
  const art = PLAN[nr] || wuerfel(["sin", "cos", "tan", "sin", "cos", "tan", "prozent"]), gefuehrt = nr < 2; nr++; $("ueb-neu").classList.remove("haupt");
  const ende = letzte => (versuche, stufe) => {
    if (stufe >= letzte) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  };
  if (art === "prozent") {
    let w; do w = 8 + Math.floor(Math.random() * 18); while (w === fig?.w || Math.abs((100 * F.tan(w)) % 1 - .5) < .06); const p = 100 * F.tan(w), r = Math.round(p), zeig = t => gelaende($("s7"), { an: 100, gegen: p, m: 5, x0: 70, oben: 50 + Math.max(0, 80 - 2 * p), ding: "strasse", wt: w + "°", wo: [100, -76 - 100 * F.tan(w) * .7], r: 170, text: { an: "100 m", gegen: t } });
    fig = { w, l: r }; zeig("?"); $("s7").setAttribute("aria-label", `Eine Straße steigt mit ${w} Grad an. Waagrecht sind es 100 Meter. Gesucht ist die Höhe.`);
    $("ueb-gegeben").textContent = "Rückwärts: Diesmal kennst du den Winkel und suchst die Steigung in Prozent. Sie sagt, wie viele Meter es auf 100 m waagrecht hochgeht.";
    const h = [`tan ${w}° = Höhe : 100. Hier brauchst du tan, nicht tan⁻¹.`, `Nimm beide Seiten der Gleichung mal 100: Höhe = 100 · tan ${w}°.`, `100 · tan ${w}° ≈ ${zahl(rund(p, 1))}, gerundet ${r}.`];
    return aufgabe($("a-ueben"), { frage: "Wie viel Prozent Steigung hat die Straße? Runde auf ganze Prozent.", einheit: "%", offen: true, ...grad(p), dann: (v, s) => { zeig(r + " m"); ende(3)(v, s); }, ok: `100 · tan ${w}° ≈ ${zahl(rund(p, 1))}. Auf 100 m waagrecht geht es rund ${r} m hoch: ${r} %.`, hilfen: h,
      fehler: [{ wert: w, text: `${w} ist der Winkel in Grad. Gesucht ist die Höhe auf 100 m waagrecht.` }, { wert: rund(p / 100, 4), tol: .006, text: `Das ist tan ${w}°, also die Höhe auf 1 m waagrecht. Prozent meint die Höhe auf 100 m.` }, { ...grad(100 * F.sin(w)), text: "Du hast mit dem Sinus gerechnet. Die 100 m sind aber die Ankathete, nicht die Hypotenuse." }, { wert: 100 * Math.tan(w), tol: .6, text: "Dein Rechner steht auf RAD. Stell ihn auf Grad, also DEG oder D. Probe: sin 30° = 0,5." }].filter(i => Math.abs(i.wert - p) > i.tol + .55 || i.wert === w), sonst: `Gesucht ist die Gegenkathete, die 100 m sind die Ankathete. Setz beide in tan ${w}° ein.` });
  }
  const f = art; let z, n, g;
  const gut = () => { const v = z / n; if (v >= 1 && f !== "tan") return false; g = INV[f](v); const k = g % 1; return g > 21 && g < 69 && Math.abs(g - 45) > 2 && Math.abs(k - .5) > .08 && Math.round(INV[f](rund(v))) === Math.round(g) && Math.round(g) !== fig?.w; };
  do { z = 3 + Math.floor(Math.random() * 16); n = 4 + Math.floor(Math.random() * 17); } while (z === n || !gut());
  const r = Math.round(g), lage = { dreh: gefuehrt ? 0 : wuerfel([0, 25, 90, 140, 180, 205, 270, 320]), spiegel: Math.random() < .5, hoehe: 430 }; fig = { w: r, l: r, f, z, n };
  const zeig = (t, farbig) => papier("s7", f, z, n, " cm", t, { ...lage, farbig }); zeig("α", gefuehrt);
  $("s7").setAttribute("aria-label", `Rechtwinkliges Dreieck. Die Seite ${LAGE[OBEN[f]]} ist ${z} Zentimeter lang. Die Seite ${LAGE[UNTEN[f]]} ist ${n} Zentimeter lang. Gesucht ist der markierte Winkel Alpha.`);
  $("ueb-gegeben").textContent = "Gesucht ist der Winkel α. Nimm deinen Taschenrechner.";
  const satz = `${z} cm liegt ${LAGE[OBEN[f]]}: ${SEITE[OBEN[f]]}. ${n} cm liegt ${LAGE[UNTEN[f]]}: ${SEITE[UNTEN[f]]}. Dazu passt der ${NAME[f]}.`, hilfen = [satz, `${f} α = ${bruch(z, n)}, also α = ${f}⁻¹(${z} : ${n}).`, `Der Rechner zeigt ${zahl(Math.floor(g * 100) / 100)}…, gerundet ${r}.`];
  const rechnen = schritt => aufgabe($("a-ueben"), { frage: `${schritt}Wie groß ist α? Runde auf ganze Grad.`, einheit: "°", offen: true, ...grad(g), ok: `α = ${f}⁻¹(${z} : ${n}) ≈ ${r}°.`, hilfen, fehler: irrwege(f, z, n),
    sonst: x => Math.abs(x - r) <= 1.5 ? [1, 2].some(d => Math.round(INV[f](rund(z / n, d))) === Math.round(x)) ? "Fast. Rechne mit dem Bruch in der Klammer, nicht mit einer gerundeten Zahl." : "Fast. Rechne mit allen Stellen weiter und runde erst am Ende." : "Wo liegen die beiden Seiten von α aus? Welche Taste passt dazu?", dann: (v, s) => { zeig(r + "°", true); ende(hilfen.length)(v, s); } });
  if (!gefuehrt) return rechnen("");
  waehle($("a-ueben"), { frage: "Schritt 1 von 2: Welche Taste passt zu diesen beiden Seiten?", antworten: ["sin", "cos", "tan"].map(k => [`${k}⁻¹(${SEITE[OBEN[k]]} : ${SEITE[UNTEN[k]]})`, k === f, k === f ? "" : `${z} cm liegt ${LAGE[OBEN[f]]}, ${n} cm liegt ${LAGE[UNTEN[f]]}. Wie heißen diese Seiten?`]),
    dann: () => { $("ueb-gegeben").innerHTML = `<strong>Richtig.</strong> ${satz}`; rechnen("Schritt 2 von 2: "); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.l; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn ---------- */
/* Rampe vor dem Haus im richtigen Maßstab: an = waagrechte Länge in m */
function vorDerTuer(id, { an, m, wt, text = {}, wo }) {
  const s = $(id), boden = 250, kante = 80 + an * m; s.setAttribute("viewBox", "0 0 720 320"); s.replaceChildren(); const add = e => (s.append(e), e), A = [80, boden], K = [kante, boden], T = [kante, boden - TUER * m];
  himmel(add, 720, 320, boden); haus(add, kante, boden, m); add(el("polygon", { points: punkte([A, K, T]), fill: "#b9793a" })); add(linie(A, T, { stroke: "#6f431b", "stroke-width": 5 })); if (text.an) add(linie(A, K, { stroke: FEST.an, "stroke-width": 6 })); add(linie(K, T, { stroke: FEST.gegen, "stroke-width": 6 })); if (wt) { hell(add, A, INV.tan(TUER / an), 230); bogen(add, A, K, T, { r: 230 }); zeiger(add, [A[0] + wo[0], boden + wo[1] + 22], A, INV.tan(TUER / an), 230); } else { const e = add(schrift([A[0] + 200, boden - 74], "6 % Steigung")); e.style.cssText = `fill:${T0};stroke:#fff`; }
  if (wt) add(bunt([A[0] + wo[0], boden + wo[1]], wt, FEST.winkel)); if (text.an) add(bunt([(80 + kante) / 2, boden + 38], text.an, FEST.an)); add(bunt([kante - 14, T[1] - 28], "0,6 m", FEST.gegen, "end"));
}
const e1 = () => vorDerTuer("e1", { an: TUER / F.tan(5), m: 72, wt: "5°", wo: [80, -86]}); 
beimZeigen["erwisch-1"] = () => { e1(); if (profAn) setz(e => ($("e1").append(e), e), profBild("steht"), 390, 250 - 310 * F.tan(5), .72, 0, -1); };
erwisch([["Die Rampe darf höchstens 6 % Steigung haben.", "Diese Zeile stimmt. Das ist die Regel für Rollstuhlrampen."], ["6 % heißt: 6 m hoch auf 100 m waagrecht.", "Diese Zeile stimmt. Prozent heißt „von hundert“."], ["Also darf der Winkel höchstens 6° groß sein.", null], ["Meine Rampe hat 5°. Sie ist flach genug.", "Dieser Satz stimmt auch nicht. Der Fehler passiert aber schon vorher."]],
  { richtig: { 3: "6 % sind keine 6°. Den Winkel rechne ich aus: tan α = 6 : 100.", 4: "" }, tipp: "Denk an das Schild mit 12 %. Waren das 12°?", ok: "6 % ist ein Verhältnis: 6 m hoch auf 100 m waagrecht. Ein Winkel in Grad ist etwas anderes. Wie groß er wirklich ist, rechnest du auf der nächsten Seite aus." });
const e2 = t => gelaende($("e2"), { an: 100, gegen: 6, m: 5.3, x0: 70, oben: 110, wt: t, wo: [96, -84], r: 260, text: { an: "100 m", gegen: "6 m" }, extra: (add, { M, R, T }) => add(el("polygon", { points: punkte([M, R, T]), fill: "#b9793a" })) }); e2("?");
aufgabe($("a-e2"), { frage: "Wie groß ist der Winkel bei 6 % Steigung? Runde auf eine Stelle nach dem Komma.", einheit: "°", ...grad(INV.tan(.06), 1), dann: () => ergebnis("e2", () => e2("3,4°"), "3,4°"),
  ok: "tan⁻¹(6 : 100) = 3,43…, gerundet 3,4°. Die Rampe vom Professor hat 5°. Sie ist also immer noch zu steil.",
  fehler: [{ wert: 6, text: "Das ist der Fehler vom Professor. 6 ist die Prozentzahl, also 6 m hoch auf 100 m waagrecht. Rechne daraus den Winkel." }, { wert: 3, text: "3° stimmt auf ganze Grad. Bei so kleinen Winkeln willst du es genauer wissen: eine Stelle nach dem Komma." }, ...irrwege("tan", 6, 100, 1).filter(i => i.wert < 3 || i.wert > 3.7)],
  sonst: "Die 6 m sind die Gegenkathete, die 100 m die Ankathete.", hilfen: ["Es ist wie beim Schild mit 12 %: Höhe geteilt durch waagrechte Länge, dann tan⁻¹.", "Winkel = tan⁻¹(6 : 100), also tan⁻¹(0,06).", "Der Rechner zeigt 3,43…, gerundet 3,4."] });
const e3 = t => vorDerTuer("e3", { an: 10, m: 52, text: { an: t } }); e3("?");
aufgabe($("a-e3"), { frage: "Wie weit reicht die Rampe am Boden?", wert: 10.05, tol: .06, dann: () => ergebnis("e3", () => e3("10 m"), "10 m", { ding: `line[stroke="${FEST.an}"]` }),
  ok: "6 m Höhe brauchen 100 m. 0,6 m ist ein Zehntel davon, also reichen 10 m. Als Rechnung: 0,6 : 0,06 = 10. Mit den gerundeten 3,4° kommt 10,1 heraus, das zählt auch. Beim ersten Versuch hatte der Professor nur 1 m.",
  fehler: [{ wert: .036, tol: .002, text: "Du hast 0,6 · 0,06 gerechnet. Dann wäre die Rampe nur 3,6 cm lang. Überleg mit den 100 m: 6 m Höhe brauchen 100 m." }, { wert: 1, text: "1 m war die erste Rampe, die war 31° steil. Oder ist dir das Komma verrutscht? 6 m Höhe brauchen 100 m. Wie viel brauchen 0,6 m?" }, { wert: 100, text: "100 m brauchst du für 6 m Höhe. Hier sind es nur 0,6 m." }, { wert: 3.6, text: "Du hast 0,6 mal 6 gerechnet. 6 % heißt: 6 m Höhe brauchen 100 m." }, { wert: .1, tol: .01, text: "Du hast 0,6 : 6 gerechnet. Das zeigt: 0,6 m ist ein Zehntel von 6 m. Nimm jetzt auch von den 100 m ein Zehntel." }],
  sonst: "6 m Höhe brauchen 100 m waagrecht. Welcher Teil von 6 m sind 0,6 m?", hilfen: ["6 m Höhe brauchen 100 m waagrecht.", "0,6 m ist ein Zehntel von 6 m. Also brauchst du auch nur ein Zehntel von 100 m.", "100 : 10 = 10."] });
beimZeigen.ende = szeneOben;
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-m1", { seite: "links" });
nachAntwort("a-m3b", { satz: "„73° ist gut. Ich bin trotzdem unten geblieben.“" });
nachAntwort("a-e2", { gesicht: "verlegen", satz: "„Meine Rampe hat 5°. Der Wagen hat es vor mir gemerkt.“" });
starten();

/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const FARBE = ["var(--klein)", "var(--z)", "var(--gross)"], TON = ["t-klein", "t-z", "t-gross"];
const HAUS = { m: 68, wand: 470, boden: 385 };
function haus(svg, { fuss = 3, laenge = 4, text = {} }) {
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
  if (laenge * laenge <= fuss * fuss + 16.001) S = [wand, boden - Math.sqrt(Math.max(0, laenge * laenge - fuss * fuss)) * m];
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
    add(schrift([x + 3.5 * s, 345], j ? "after" : "before"));
  });
}
function dreieck(svg, { a, b, dreh = 0, spiegel = false, winkel = 90, zeichen = true, text = [], ecken = [], farbig = true, quad = null, quadText = "", hoehe = 380 }) {
  const g = dreh * Math.PI / 180, w = winkel * Math.PI / 180, um = (x, y) => { if (spiegel) x = -x; return [x * Math.cos(g) - y * Math.sin(g), x * Math.sin(g) + y * Math.cos(g)]; };
  const roh = [um(0, 0), um(a, 0), um(b * Math.cos(w), -b * Math.sin(w))];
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
function wiese(svg, { quer = "?", spar = false }) {
  svg.setAttribute("viewBox", "0 0 720 420"); svg.replaceChildren(); const add = e => svg.append(e), A = [150, 335], C = [570, 335], B = [570, 20];
  add(el("rect", { x: 150, y: 20, width: 420, height: 315, fill: "#8cc36c" })); add(el("path", { d: "M150 20V335H570V20Z", fill: "none", stroke: "#b9a98a", "stroke-width": 16, "stroke-linejoin": "round" }));
  add(linie(A, C, { stroke: "var(--klein)", "stroke-width": 7 })); add(linie(C, B, { stroke: "var(--z)", "stroke-width": 7 })); add(linie(A, B, { stroke: "#1259a8", "stroke-width": 7, "stroke-dasharray": "16 13" }));
  winkelzeichen(add, C, A, B, true, 34);
  const q = schrift([330, 150], quer); q.style.fill = "#1259a8"; q.style.stroke = "#fff"; add(q);
  add(schrift([360, 380], "120 m", "t-klein")); add(schrift([640, 180], "90 m", "t-z")); add(schrift([98, 340], "Start")); add(schrift([632, 32], "Finish"));
}
const profAnLeiter = (svg, wie = "steht") => { const p = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); p.innerHTML = `<g transform="scale(-.75,.75)">${profBild(wie)}</g>`; svg.append(p); return p; };
const ball = (svg, x, y, r = 11) => svg.append(el("circle", { cx: x, cy: y, r, fill: "#e2453b", stroke: "#24221f", "stroke-width": 2 }), el("path", { d: `M${x - r * .9} ${y - r * .2}Q${x} ${y + r * .5} ${x + r * .9} ${y - r * .2}`, fill: "none", stroke: "#fff", "stroke-width": 3 }));
function szeneBeet() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "The 5-meter ladder reaches the gutter. Professor Thumb has the ball and is standing right in the middle of the flower bed." }));
  haus(svg, { fuss: 3, laenge: 5, text: { leiter: "5 m" } }); const p = profAnLeiter(svg, "stolz"); p.style.transform = ort(385, 390); ball(svg, 414, 322, 12);
  $("blase-ende").textContent = "“The ladder was right. I just forgot about the flower bed.”"; $("blase-ende").hidden = false;
}
$("laenge").oninput = () => {
  const l = +$("laenge").value, t = $("laenge-text"), genau = Math.abs(l - 5) < .01;
  haus($("l1"), { laenge: l, text: { boden: "3 m", wand: "4 m", leiter: zahl(l) + " m" } });
  if (l < 4.99) ball($("l1"), HAUS.wand - 1, HAUS.boden - 4 * HAUS.m - 14);
  t.classList.toggle("gut", genau); $("laenge").setAttribute("aria-valuetext", zahl(l) + " meters");
  t.textContent = genau ? "5 m. The ladder is longer than the wall is high, because it leans." : l < 5 ? "Too short. The ladder does not reach the gutter." : "Too long. The ladder sticks out above the gutter.";
  if (genau) fertigMit($("leiter-1"));
};
$("laenge").oninput();
beimZeigen["leiter-1"] = einmal(filmBuehne($("leiter-1"), szeneFilm("pythagoras-1", "There is a flower bed in front of a wooden house wall. A ball is in the gutter, 4 meters up. A child points at it. Professor Thumb thinks: 3 meters along the ground, 4 meters up, how long does the ladder have to be? His 4-meter ladder reaches exactly up to the gutter when it stands straight up. He pulls its foot 3 meters away from the wall, and now it is too short. He pulls the wall down with a rope. The open window passes right over him. The ladder lies next to the fallen wall, and both are the same length. The question is still open.")));
haus($("l2"), { laenge: 5, text: { boden: "3 m", wand: "4 m", leiter: "5 m" } });
aufgabe($("a-weg"), { frage: "An ant starts at the foot of the ladder. It crawls along the ground to the wall and then up the wall to the gutter. How far does it crawl?", wert: 7,
  ok: "3 + 4 = 7. The long way around is 7 m, but along the ladder it is only 5 m. So adding does not give you the length of the ladder. What does?",
  fehler: [{ wert: 5, text: "5 m is the way along the ladder. But the ant goes the long way around." }, { wert: 12, text: "No need to multiply here. The ant walks one part first, then the other." }, { wert: 1, text: "You subtracted. But the ant walks both parts." }],
  sonst: "Which two parts does the ant walk?", hilfen: ["Along the ground it is 3 m.", "Up the wall it is another 4 m.", "3 + 4 = 7."] });
const KATH = ["3", "4", ""], LEITER = ["", "", "5"];
quadrate($("q1"), { zeig: ["9", "?", null], seiten: KATH }); quadrate($("q2"), { zeig: ["9", "16", "?"], seiten: LEITER });
aufgabe($("a-q1"), { frage: "The orange square on the ground side is made of 9 small squares. How many small squares are in the purple square on the wall side?", einheit: "small squares", wert: 16,
  ok: "4 × 4 = 16. You can also say “4 squared”. We write it as 4².", dann: () => quadrate($("q1"), { zeig: ["9", "16", null], seiten: KATH }),
  fehler: [{ wert: 8, text: "You worked out 4 + 4 or 4 × 2. But there are 4 rows with 4 small squares each." }, { wert: 12, text: "You worked out 3 × 4. But the purple square is 4 wide and 4 high." }],
  sonst: "Count the rows and the small squares in one row.", hilfen: ["How many small squares are in one row?", "There are 4 rows with 4 small squares each.", "4 × 4 = 16."] });
aufgabe($("a-q2"), { frage: "The slanted side is the ladder. It is 5 small squares long. The blue square sits on it. How many small squares does it have?", einheit: "small squares", wert: 25,
  ok: "5 × 5 = 25. Look at the picture: the 9 and the 16 small squares fill the blue square exactly. 9 + 16 = 25.", dann: () => { $("q2").parentNode.classList.add("klebt"); fuellen($("q2")); $("q2-nochmal").hidden = false; },
  fehler: [{ wert: 10, text: "You worked out 5 + 5. But there are 5 rows with 5 small squares each." }, { wert: 20, text: "20 is the distance once around the outside. We want the small squares inside." }],
  sonst: "There are 5 rows. How many small squares are in each?", hilfen: ["How many small squares are in one row?", "There are 5 rows with 5 small squares each.", "5 × 5 = 25."] });
let umLauf = 0;
$("q2-nochmal").onclick = () => fuellen($("q2"));
beimZeigen["quadrate-3"] = async () => {
  const lauf = ++umLauf; if (ruhig) return umlegen($("q3"), 1);
  umlegen($("q3"), 0); await warte(1100);
  const t0 = performance.now(); (function s(t) { if (lauf !== umLauf) return; const u = Math.min(Math.max((t - t0) / 2600, 0), 1); umlegen($("q3"), u * u * (3 - 2 * u)); if (u < 1) requestAnimationFrame(s); })(t0);
};
umlegen($("q3"), 1);
auswahl($("a-um"), { frage: "Before, the blue square is empty. After, the orange and the purple squares are empty. When is more area empty in total?", antworten: [
  ["Before", false, "The frame is still the same size, and it holds the same four triangles. Could any space disappear?"],
  ["After", false, "The frame is still the same size, and it holds the same four triangles. Could any space be added?"],
  ["The same both times", true, "Same frame, same triangles. So the empty space is the same too: blue is as big as orange and purple together."]] });
$("winkel").oninput = () => {
  const w = +$("winkel").value, gr = 25 - 24 * Math.cos(w * Math.PI / 180), g90 = w === 90, t = $("winkel-text");
  quadrate($("q4"), { winkel: w, fest: true, zeig: ["9", "16", (g90 ? "" : "≈ ") + zahl(gr, 0)] });
  $("winkel").setAttribute("aria-valuetext", w + " degrees"); t.classList.toggle("gut", g90);
  t.textContent = `Angle ${w}°: ` + (g90 ? "9 + 16 = 25. It fits exactly, but only at 90°, a right angle." : `Orange and purple together have 25 small squares. Blue has about ${zahl(gr, 0)}, which is ${w < 90 ? "less" : "more"}.`);
  if (g90) fertigMit($("quadrate-4"));
};
$("winkel").oninput();
const NAMEN = { a: 5, b: 3.4, dreh: 205, ecken: ["P", "Q", "R"], farbig: false };
dreieck($("n1"), NAMEN); dreieck($("n2"), { a: 4, b: 3, text: ["leg", "leg", "hypotenuse"], hoehe: 420 }); $("n2").setAttribute("viewBox", "0 30 720 425");
$("n2").querySelectorAll("[data-kante]").forEach((s, i) => { const x = +s.getAttribute("x") + (i === 2 ? 34 : 0), name = s.textContent, y = +s.getAttribute("y") + [2, -14, -28][i];
  s.setAttribute("y", y); s.replaceChildren(el("tspan", { x }, "abc"[i]), el("tspan", { x, dy: 34 }, name)); s.firstChild.style.fontSize = "44px"; });
function benennen(svg) {
  dreieck(svg, { ...NAMEN, farbig: true, text: ["leg", "leg", "hypotenuse"] }); if (ruhig) return;
  const kanten = svg.querySelectorAll(".kante"), m = [360, 190];
  svg.querySelectorAll("[data-kante]").forEach(s => {
    const i = +s.dataset.kante, delay = i === 2 ? 300 : 1900 + i * 1000, von = `translate(${m[0] - s.getAttribute("x")}px, ${m[1] - s.getAttribute("y")}px)`;
    s.animate([{ transform: von, opacity: 0 }, { transform: von, opacity: 1, offset: .25 }, { transform: "none", opacity: 1 }], { duration: 900, delay, easing: "ease-in-out", fill: "backwards" });
    kanten[i].animate([{ stroke: "var(--text)" }, { stroke: "var(--text)" }], { duration: delay, fill: "none" });
    kanten[i].animate([{ strokeWidth: 6 }, { strokeWidth: 16 }, { strokeWidth: 6 }], { duration: 480, delay: delay + 500, iterations: 2, easing: "ease-in-out" });
  });
}
$("n1-nochmal").onclick = () => benennen($("n1"));
auswahl($("a-namen"), { dann: () => { $("n1").parentNode.classList.add("klebt"); benennen($("n1")); $("n1-nochmal").hidden = false; }, frage: "The right angle is at P. Which side is opposite it?", antworten: [
  ["PQ", false, "PQ starts at P. It touches the right angle."], ["PR", false, "PR starts at P. It touches the right angle."],
  ["QR", true, "This side is called the hypotenuse. It is always the longest. The two sides that form the right angle are called legs."]] });
const TAUSCH = { a: 8, b: 6, dreh: 180, hoehe: 440 }, ALT = ["b", "c", "a"], CM = [8, 6, 10], RAND = "50 -40 760 440",
  andersBenannt = farbig => { dreieck($("n3"), { ...TAUSCH, farbig, text: CM.map((n, i) => `${ALT[i]} = ${n} cm`) }); $("n3").setAttribute("viewBox", RAND); };
andersBenannt(false);
function zuordnen() {
  andersBenannt(true); if (ruhig) return;
  $("n3").querySelectorAll(".kante").forEach((k, i) => k.animate([{ strokeWidth: 6 }, { strokeWidth: 16 }, { strokeWidth: 6 }], { duration: 480, delay: i === 2 ? 400 : 1600 + i * 700, iterations: 2, easing: "ease-in-out" }));
}
$("n3-nochmal").onclick = () => zuordnen();
auswahl($("a-tausch"), { dann: () => { $("n3").parentNode.classList.add("klebt"); zuordnen(); $("n3-nochmal").hidden = false; }, frage: "Which equation is correct for this triangle?", antworten: [
  ["10² + 8² = 6²", false, "You used the letters from the picture. Then 100 + 64 would be the same as 36. That can’t be right. Which side is the longest?"],
  ["8² + 6² = 10²", true, "The longest side stands alone. In the picture it is called a. So with these letters the theorem reads b² + c² = a²: 64 + 36 = 100."],
  ["10² + 6² = 8²", false, "Then 100 + 36 would be the same as 64. That can’t be right. Which side is the longest?"]] });
const R1 = { a: 8, b: 6 }, R2 = { a: 5, b: 12, dreh: 90 };
const QX = { quad: 2, hoehe: 480 }, QY = { quad: 1, hoehe: 480 };
dreieck($("r1"), { ...R1, ...QX, quadText: "?", text: ["8 cm", "6 cm", "x"] }); dreieck($("r2"), { ...R1, ...QX, quadText: "100 cm²", text: ["", "", "x"] });
dreieck($("r3"), { ...R2, ...QY, quadText: "?", text: ["5 cm", "x", "13 cm"] }); dreieck($("r4"), { ...R2, ...QY, quadText: "144 cm²", text: ["", "x", ""] });
aufgabe($("a-r1"), { frage: "What is the area of the square on x?", einheit: "cm²", wert: 100,
  ok: "8² + 6² = 64 + 36 = 100. The square on x has an area of 100 cm².",
  fehler: [{ wert: 14, text: "You worked out 8 + 6. Don’t add the sides, add their squares: 8 × 8 and 6 × 6." }, { wert: 28, text: "You need 8 × 8 and 6 × 6, added together. 8² does not mean 8 × 2, and nothing is subtracted here." }, { wert: 196, text: "You added first and then squared. Work out each square separately first." }, { wert: 48, text: "You worked out 8 × 6. You need 8 × 8 and 6 × 6, then add them." }, { wert: 10, text: "10 cm is already the length of x. Here we still want the area of the square on it." }],
  sonst: "First work out 8 × 8 and 6 × 6.", hilfen: ["The square on the 8 cm side: 8 × 8 = 64.", "The square on the 6 cm side: 6 × 6 = 36.", "64 + 36 = 100."] });
aufgabe($("a-r2"), { frage: "How long is x?", einheit: "cm", wert: 10,
  ok: "10 × 10 = 100. We write √100 = 10 and say “the square root of 100 is 10”.", dann: () => dreieck($("r2"), { ...R1, ...QX, quadText: "100 cm²", text: ["", "", "10 cm"] }),
  fehler: [{ wert: 50, text: "You divided by 2. But we need a number that gives 100 when multiplied by itself." }, { wert: 25, text: "You divided by 4. But we need a number that gives 100 when multiplied by itself." }, { wert: 100, text: "100 cm² is the area of the square. How long is one of its sides?" }],
  sonst: "Try some numbers: your number times itself has to be 100.", hilfen: ["Which number times itself is 100?", "9 × 9 = 81, too small. 11 × 11 = 121, too big.", "10 × 10 = 100."] });
aufgabe($("a-r3"), { frage: "What is the area of the square on x?", einheit: "cm²", wert: 144,
  ok: "169 is the whole big square. 25 of it belongs to the other leg: 169 − 25 = 144.",
  fehler: [{ wert: 194, text: "You added. But 13 cm is the longest side. Its square is already the big one, and the other two fit inside it." }, { wert: 8, text: "You worked out 13 − 5. Use the squares: 13 × 13 and 5 × 5." }, { wert: 64, text: "You subtracted first and then squared. Work out each square separately first." }, { wert: 12, text: "12 cm is already the length of x. Here we still want the area of the square on it." }, { wert: 16, text: "You multiplied by 2. But 13² means 13 × 13." }],
  sonst: "Which side is the hypotenuse? Its square is as big as the other two together.", hilfen: ["13 cm is opposite the right angle. That is the hypotenuse. Its square: 13 × 13 = 169.", "The square on the 5 cm leg: 5 × 5 = 25.", "25 and the square we want add up to 169. So 169 − 25 = 144."] });
aufgabe($("a-r4"), { frage: "How long is x?", einheit: "cm", wert: 12,
  ok: "√144 = 12, because 12 × 12 = 144. And 12 cm is shorter than the 13 cm hypotenuse. That makes sense.", dann: () => dreieck($("r4"), { ...R2, ...QY, quadText: "144 cm²", text: ["", "12 cm", ""] }),
  fehler: [{ wert: 72, text: "You divided by 2. But we need a number that gives 144 when multiplied by itself." }, { wert: 144, text: "144 cm² is the area of the square. How long is one of its sides?" }, { wert: 36, text: "You divided by 4. But we need a number that gives 144 when multiplied by itself." }],
  sonst: "Try some numbers: your number times itself has to be 144.", hilfen: ["Which number times itself is 144?", "11 × 11 = 121, too small. 13 × 13 = 169, too big.", "12 × 12 = 144."] });
dreieck($("r5"), { ...R1, text: ["8 cm", "6 cm", "x"], hoehe: 320 }); dreieck($("r6"), { ...R2, text: ["5 cm", "x", "13 cm"], hoehe: 320 });
$("heft-1").innerHTML = heftSchritte([
  ["x is opposite the right angle, so it is the hypotenuse. That is why x² stands alone.", "8² + 6² = x²"],
  ["Work out the squares: 8 × 8 and 6 × 6.", "64 + 36 = x²"], ["Add them.", "100 = x²"], ["Which number times itself is 100? That is the square root.", "x = √100 = 10"]]);
$("heft-2").innerHTML = heftSchritte([
  ["13 cm is opposite the right angle, so it is the hypotenuse. That is why 13² stands alone.", "5² + x² = 13²"],
  ["Work out the squares: 13 × 13 and 5 × 5.", "25 + x² = 169"], ["There is still a “25 +” in front of x². Subtract 25 from both sides of the equation.", "x² = 144"], ["Which number times itself is 144? That is the square root.", "x = √144 = 12"]]);
wiese($("w1"), {}); wiese($("w2"), { quer: "150 m" });
aufgabe($("a-w1"), { frage: "How long is the dashed path across the field?", wert: 150,
  ok: "120² + 90² = 14,400 + 8,100 = 22,500. And √22,500 = 150.", dann: () => wiese($("w1"), { quer: "150 m" }),
  fehler: [{ wert: 210, text: "210 m is the long way around. We want the path straight across." }, { wert: 22500, text: "That is the area of the square on the path. You still need the square root." }, { wert: 30, text: "You worked out 120 − 90. Use the squares." }, { wert: 79.4, tol: .1, text: "You subtracted the squares. But the path across is the hypotenuse, so add them." }],
  sonst: "Find the right triangle. Which side is the hypotenuse?", hilfen: ["The dashed path is opposite the right angle. It is the hypotenuse.", "120 × 120 = 14,400 and 90 × 90 = 8,100. Together that is 22,500.", "√22,500 = 150. You can use a calculator."] });
aufgabe($("a-w2"), { frage: "How many meters do you save by going straight across instead of walking 120 m and then 90 m?", wert: 60,
  ok: "The long way: 120 + 90 = 210. Across: 150. So 210 − 150 = 60.",
  fehler: [{ wert: 210, text: "210 m is the whole long way around. How much shorter is 150 m?" }, { wert: 30, text: "You compared only one side. The long way around has both: 120 m and 90 m." }],
  sonst: "How long is the long way around?", hilfen: ["The long way around is 120 m and then 90 m.", "120 + 90 = 210.", "210 − 150 = 60."] });
dreieck($("w3"), { a: 80, b: 60, winkel: Math.acos((3600 + 6400 - 98 * 98) / 9600) * 180 / Math.PI, text: ["80 cm", "60 cm", "98 cm"], zeichen: false, ecken: ["?"] });
aufgabe($("a-ecke"), { frage: "How long would it be straight across if the corner were exactly 90°?", einheit: "cm", wert: 100,
  ok: "80² + 60² = 10,000, and √10,000 = 100. But you measured only 98 cm. So the corner is not exactly 90°. Builders check corners the same way.",
  fehler: [{ wert: 98, text: "98 cm is what you measured. Work out what it would be with a right angle." }, { wert: 140, text: "140 cm is the way along the walls. We want the side straight across." }, { wert: 10000, text: "That is the area of the square on the side across. You still need the square root." }],
  sonst: "With a right angle, 80 cm and 60 cm would be the legs.", hilfen: ["With a right angle, 80 cm and 60 cm would be the legs. Straight across is the hypotenuse.", "80 × 80 = 6,400 and 60 × 60 = 3,600. Together that is 10,000.", "√10,000 = 100."] });
const TRIPEL = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [1.5, 2, 2.5], [10, 24, 26], [4.5, 6, 7.5]];
const WINKEL_UEB = [0, 25, 90, 140, 180, 205, 270, 320];
const LOESUNG = { hyp: a => a.c, kat: a => a.b };
function irrwege(art, { a, b, c }) {
  const alle = art === "hyp" ? [
    { wert: a + b, text: "You added the sides. That is the long way around. Add the squares instead." }, { wert: a * a + b * b, text: "That is the area of the square on x. You still need the square root." },
    { wert: (a * a + b * b) / 2, text: "You divided by 2 at the end. We want the square root: which number times itself gives this?" }, { wert: Math.sqrt(Math.abs(b * b - a * a)), text: "You subtracted the squares. But x is opposite the right angle, so it is the hypotenuse: add." }, { wert: Math.sqrt(2 * (a + b)), text: "You multiplied by 2. But “squared” means: times itself." }]
    : [{ wert: c - a, text: "You subtracted the sides. Use their squares." }, { wert: c * c - a * a, text: "That is the area of the square on x. You still need the square root." }, { wert: (c * c - a * a) / 2, text: "You divided by 2 at the end. We want the square root: which number times itself gives this?" },
      { wert: Math.sqrt(c * c + a * a), text: "You added the squares. But x is a leg, so it has to be shorter than the hypotenuse." }, { wert: c + a, text: "You added the sides. But x is a leg, so it has to be shorter than the hypotenuse." }];
  const l = LOESUNG[art]({ a, b, c });
  return alle.filter((f, i) => Math.abs(f.wert - l) > .15 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6));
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
  const geg = art === "hyp" ? `The sides that form the right angle are ${z(a)} cm and ${z(b)} cm long.` : `One of the sides that form the right angle is ${z(a)} cm long. The side opposite the right angle is ${z(c)} cm long.`;
  $("ueb-gegeben").textContent = "All lengths are in cm."; $("s7").setAttribute("aria-label", "Right triangle. " + geg + " The third side is called x."); $("ueb-neu").classList.remove("haupt");
  const S1 = art === "hyp" ? { ok: `${q(a)} + ${q(b)} = ${zahl(qu)}.`, h: ["x is opposite the right angle, so x is the hypotenuse. Add or subtract?", `${z(a)}² = ${q(a)} and ${z(b)}² = ${q(b)}.`, `${q(a)} + ${q(b)} = ${zahl(qu)}.`] }
    : { ok: `${q(c)} − ${q(a)} = ${zahl(qu)}.`, h: ["x is next to the right angle, so x is a leg. Add or subtract?", `${z(c)}² = ${q(c)} and ${z(a)}² = ${q(a)}.`, `${q(c)} − ${q(a)} = ${zahl(qu)}.`] };
  const hilfen = gefuehrt ? [`Which number times itself is ${zahl(qu)}?`, wurzel + "."] : [...S1.h, wurzel + "."];
  const lang = () => aufgabe($("a-ueben"), { frage: "How long is x?" + (glatt ? "" : " Round to one decimal place."), einheit: "cm", offen: true, wert: l1, auch: l, tol: .011, ok: `${S1.ok} And ${wurzel}.`, hilfen,
    fehler: irrwege(art, fig.a).map(f => ({ ...f, tol: .055 })), sonst: n => art === "kat" && n >= c ? "x is a leg. It has to be shorter than the hypotenuse." : art === "hyp" && n <= Math.max(a, b) ? "x is the hypotenuse. It has to be longer than the other two sides." : Math.abs(n - l) < .11 ? "Almost. Check your rounding again." : "Is x next to the right angle or opposite it?",
    dann: (versuche, stufe) => {
      if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
    } });
  if (!gefuehrt) return lang();
  aufgabe($("a-ueben"), { offen: true, frage: "First: what is the area of the square on x?", einheit: "cm²", wert: qu, tol: .006, ok: S1.ok, hilfen: S1.h,
    fehler: [{ wert: l, text: "That is already the length of x. First we want the area of the square on it." }, art === "hyp" ? { wert: a + b, text: "Don’t add the sides, add their squares." } : { wert: c * c + a * a, text: "You added. But the square on the hypotenuse is already the sum of the other two squares. So subtract." }],
    sonst: "Is x next to the right angle or opposite it?", dann: () => { $("ueb-gegeben").innerHTML = `<strong>Correct.</strong> The square on x has an area of ${zahl(qu)} cm².`; lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => { const { art, a: { a, b, c } } = fig, frage = $("a-ueben").querySelector(".aufgabe>p").textContent; return /area/.test(frage) ? (art === "hyp" ? a * a + b * b : c * c - a * a) : rund(LOESUNG[art](fig.a), 1); };
for (const i of ["e1", "e2"]) dreieck($(i), { a: 7, b: 24, text: ["7 m", "?", "25 m"], hoehe: 460 });
erwisch([["The ladder is 25 m long. The square on it has an area of 625 m².", "This line is correct. 25 × 25 = 625."], ["It is 7 m along the ground to the wall. The square on it has an area of 49 m².", "This line is correct. 7 × 7 = 49."], ["The square on the wall side has an area of 625 + 49 = 674 m².", null], ["The ladder reaches about 26 m up.", "Wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "The square on the wall side has an area of 625 − 49 = 576 m².", 4: "" }, tipp: "Which side is the hypotenuse?", ok: "The ladder is the hypotenuse. Its square is the biggest. And a 25 m ladder cannot reach 26 m up." });
aufgabe($("a-erwisch"), { frage: "The ladder reaches this high up the wall:", wert: 24,
  ok: "625 − 49 = 576. And √576 = 24.",
  fehler: [{ wert: 26, tol: .06, text: "That is his answer. The height has to be less than the length of the ladder." }, { wert: 18, text: "You worked out 25 − 7. Use the squares." }, { wert: 576, text: "That is the area of the square on the wall side. You still need the square root." }],
  sonst: "625 belongs to the ladder, 49 to the ground. How much is left for the wall?", hilfen: ["The square on the ladder is the biggest. The other two together are just as big.", "625 − 49 = 576.", "√576 = 24. You can use a calculator."] });
szeneBeet();
woerterAntippen({
  Wurzel: ["√100 asks: which number times itself is 100? That is 10, because 10 × 10 = 100. On a calculator it is the √ key.", ""],
  hoch2: ["6² means 6 × 6, which is 36. It does not mean 6 × 2.", ""]
});
nachAntwort("a-weg", { satz: "“Going straight up the ladder would have saved it 2 m.”" });
nachHilfe("a-r4", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“My ladder reached higher than it is long.”" });
starten();

/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const FA = "var(--klein)", FB = "var(--z)", FS = "var(--gross)", TON = { A: "t-klein", E: "t-z", R: "t-gross", T: "t-gross" }, FARBE = { A: FA, E: FB, R: FS, T: FS };
const leeren = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const rechteck = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };
const imBild = (p, t, anker = "middle") => { const e = schrift(p, t, "", anker); e.style.fill = "#24221f"; e.style.stroke = "#fff"; return e; };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 92);
const mitte = ([x, y, b, h]) => [x + b / 2, y + h / 2];
function mass(add, p, q, t, garten = false) {
  if (!t) return null;
  const w = p[1] === q[1], s = { stroke: garten ? "#24221f" : "var(--leise)", "stroke-width": 3 }, m = garten ? imBild : (o, x, a) => schrift(o, x, "", a);
  add(linie(p, q, s)); for (const r of [p, q]) add(w ? linie([r[0], r[1] - 8], [r[0], r[1] + 8], s) : linie([r[0] - 8, r[1]], [r[0] + 8, r[1]], s));
  return add(w ? m([(p[0] + q[0]) / 2, p[1] + 30], t, "middle") : m([p[0] - 14, (p[1] + q[1]) / 2], t, "end"));
}
function massAussen(add, p, q, t) {
  const e = mass(add, p, q, t); if (!e) return; const w = p[1] === q[1];
  e.setAttribute(w ? "y" : "x", w ? p[1] - 24 : p[0] + 14); if (!w) e.setAttribute("text-anchor", "start"); return e;
}
const feld = (add, k, art, op = .22, attr = {}) => add(rechteck(...k, { fill: FARBE[art], "fill-opacity": op, stroke: FARBE[art], "stroke-width": 3, ...attr }));
function unterwegs(add, b, h, von, nach, u, art, op = .22) {
  const [x, y, s, w] = misch(von, nach, u);
  return add(rechteck(-b / 2, -h / 2, b, h, { fill: FARBE[art], "fill-opacity": op, stroke: FARBE[art], "stroke-width": 3 / s, transform: `translate(${x} ${y}) rotate(${w}) scale(${s})` }));
}
function teile(svg, { w, h = w, px, x = 190, y = 16, unten = [], links = unten, txt = {}, op = {}, hoehe = null, linien = true, ganz = "" }) {
  const [a, b] = w.map(v => v * px), [c, d] = h.map(v => v * px), add = leeren(svg, hoehe ?? y + c + d + 66);
  const k = { A: [x, y + d, a, c], R: [x + a, y + d, b, c], T: [x, y, a, d], E: [x + a, y, b, d] }, r = {}, s = {};
  for (const i in k) r[i] = feld(add, k[i], i, op[i] ?? .22, linien ? {} : { stroke: "none" });
  mass(add, [x, y + c + d + 16], [x + a, y + c + d + 16], unten[0]); mass(add, [x + a, y + c + d + 16], [x + a + b, y + c + d + 16], unten[1]);
  mass(add, [x - 16, y + d], [x - 16, y + c + d], links[0]); mass(add, [x - 16, y], [x - 16, y + d], links[1]);
  for (const i in txt) if (txt[i]) s[i] = add(gross(schrift(mitte(k[i]), txt[i], txt[i] === "?" ? "" : TON[i]), txt[i] === "?" ? 44 : Math.min(36, k[i][2] < 90 && txt[i].length > 3 ? 28 : 36)));
  if (ganz) add(gross(schrift([x + (a + b) / 2, y + (c + d) / 2], ganz), 60));
  return { add, k, r, s, x, y, b: a + b, h: c + d };
}
const hinein = (f, t, folge, ab = 300, von = null, ms = 900) => folge.forEach((i, n) => nameFliegt(f.s[i], t, ab + n * ms, von || [f.x + f.b / 2, f.y + f.h / 2], [f.r[i]]));
const ORT = (X, Y, hoch = 0) => [64 + X * 58 + Y * 24, 446 - Y * 36 - hoch];
const HUHN = `<path d="M-6-3v-12M6-3v-12" stroke="#d98a12" stroke-width="4"/><path d="M22-34q16-12 14-20q-16 2-22 12z" fill="#e9e2d2" stroke="#8b8272" stroke-width="2"/><ellipse cx="4" cy="-26" rx="22" ry="15" fill="#fff" stroke="#8b8272" stroke-width="2"/><circle cx="-17" cy="-42" r="10" fill="#fff" stroke="#8b8272" stroke-width="2"/><path d="M-24-52q3-8 7-1q4-7 7 2z" fill="#d6402b"/><path d="M-27-43l-10 4l10 3z" fill="#e8930c"/><circle cx="-20" cy="-44" r="2" fill="#222"/>`;
function huhn(add, p, gr = 1, blick = 1) { const g = add(el("g", { transform: `translate(${p[0]} ${p[1]}) scale(${gr * blick} ${gr})`, "stroke-linecap": "round", "stroke-linejoin": "round" })); g.innerHTML = HUHN; return g; }
function salat(add, p, r) { for (const [x, y, s, f] of [[-.45, .1, .6, "#3f8a48"], [.45, .1, .6, "#3f8a48"], [0, -.15, .75, "#62ad4a"], [0, -.2, .4, "#a4dd77"]]) add(el("ellipse", { cx: p[0] + x * r, cy: p[1] + y * r, rx: r * s, ry: r * s * .75, fill: f })); }
const NETZ = { stroke: "#1f4f86", "stroke-width": 1.6 };
function netzSchraeg(add, X, Y, n, hoch) {
  const P = (x, y) => ORT(X + x, Y + y, 12 + hoch); add(el("polygon", { points: punkte([P(0, 0), P(n, 0), P(n, n), P(0, n)]), fill: "#dbe9f7", "fill-opacity": .45, stroke: "#1f4f86", "stroke-width": 4 }));
  for (let i = .5; i < n; i += .5) { add(linie(P(i, 0), P(i, n), NETZ)); add(linie(P(0, i), P(n, i), NETZ)); }
}
const luecke = (i, j) => (i >= 5) !== (j >= 5);
function acker(svg, { netze = [], weg = 0, huehner = [], masse = true }) {
  const add = leeren(svg, 510); let n = 0;
  add(rechteck(0, 0, 720, 170, { fill: "#cdeafc" })); add(el("circle", { cx: 470, cy: 50, r: 26, fill: "#ffd23f" })); add(rechteck(0, 140, 720, 370, { fill: "#8cc36c" }));
  add(el("polygon", { points: punkte([ORT(-.15, -.15), ORT(7.15, -.15), ORT(7.15, 7.15), ORT(-.15, 7.15)]), fill: "#7a5436" }));
  for (let j = 6; j >= 0; j--) for (let i = 0; i < 7; i++) if (!luecke(i, j) || n++ % 20 * 7 % 20 >= weg) salat(add, ORT(i + .5, j + .5), 19);
  for (const z of netze) netzSchraeg(add, ...z);
  if (masse) { const y = 466; mass(add, [ORT(0, 0)[0], y], [ORT(5, 0)[0], y], "5 m", true); mass(add, [ORT(5, 0)[0], y], [ORT(7, 0)[0], y], "2 m", true); }
  [...huehner].sort((p, q) => q[1] - p[1]).forEach(([X, Y, b, h = 0]) => huhn(add, ORT(X, Y, h), .95, b));
  return add;
}
function figur(svg, wie = "steht") { const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(wie); svg.append(g); return g; }
const stelle = (g, p, gr, blick = 1) => g.setAttribute("transform", `translate(${p[0]} ${p[1]}) scale(${gr * blick} ${gr})`);
function szeneNetz() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "The whole bed is under the net. Professor Thumb stands in the middle of the bed, and he is under the net too. Three chickens stand in front and watch." })), add = acker(svg, { netze: [[0, 0, 7, 0]] });
  const o = ORT(3.6, 2.6), g = .8, k = o[1] - 150 * g, zelt = `M${o[0] - 120} ${o[1] + 6}Q${o[0] - 34} ${o[1] - 30} ${o[0] - 30} ${k + 8}Q${o[0]} ${k - 14} ${o[0] + 30} ${k + 8}Q${o[0] + 34} ${o[1] - 30} ${o[0] + 120} ${o[1] + 6}Z`;
  stelle(figur(svg, ["steht", { gesicht: "verlegen" }]), o, g); add(el("path", { d: zelt, fill: "#dbe9f7", "fill-opacity": .4, stroke: "#1f4f86", "stroke-width": 3 }));
  const c = el("clipPath", { id: "zelt" }), n = el("g", { "clip-path": "url(#zelt)" }); c.append(el("path", { d: zelt })); add(c); add(n);
  for (let i = -120; i <= 120; i += 17) n.append(linie([o[0] + i * .3, k - 10], [o[0] + i, o[1] + 6], NETZ)); for (let y = k + 8; y < o[1]; y += 17) n.append(linie([o[0] - 120, y], [o[0] + 120, y], NETZ));
  huhn(add, [600, 420], 1.1); huhn(add, [668, 380], 1.1); huhn(add, [650, 480], 1.1);
  $("blase-ende").textContent = "Professor Thumb: “The net fits exactly. Unfortunately, over me too.”"; $("blase-ende").hidden = false;
}
const zu = { R: 0, T: 0 };
function vonOben(svg) {
  const m = 54, x = 230, y = 20, add = leeren(svg, y + 7 * m + 66), K = { A: [x, y + 2 * m, 5 * m, 5 * m], E: [x + 5 * m, y, 2 * m, 2 * m], R: [x + 5 * m, y + 2 * m, 2 * m, 5 * m], T: [x, y, 5 * m, 2 * m] };
  add(rechteck(0, 0, 720, 480, { fill: "#8cc36c" })); add(rechteck(x - 6, y - 6, 7 * m + 12, 7 * m + 12, { fill: "#7a5436" }));
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (!luecke(i, j) || (i * 3 + j) % 4 === 0) salat(add, [x + (i + .5) * m, y + (6.5 - j) * m], 21);
  mass(add, [x, y + 7 * m + 18], [x + 5 * m, y + 7 * m + 18], "5 m", true); mass(add, [x + 5 * m, y + 7 * m + 18], [x + 7 * m, y + 7 * m + 18], "2 m", true); mass(add, [x - 18, y + 2 * m], [x - 18, y + 7 * m], "5 m", true); mass(add, [x - 18, y], [x - 18, y + 2 * m], "2 m", true);
  for (const i in K) {
    const g = add(el("g", { role: "button", tabindex: 0, "aria-label": { A: "Bottom left part", E: "Top right part", R: "Right strip", T: "Top strip" }[i] })), k = K[i], da = i === "A" || i === "E" ? 1 : zu[i];
    g.append(rechteck(...k, { fill: "#dbe9f7", "fill-opacity": .5 * da, stroke: da ? "#1f4f86" : "none", "stroke-width": 4 }));
    if (da) { for (let s = m / 2; s < k[2]; s += m / 2) g.append(linie([k[0] + s, k[1]], [k[0] + s, k[1] + k[3]], NETZ)); for (let s = m / 2; s < k[3]; s += m / 2) g.append(linie([k[0], k[1] + s], [k[0] + k[2], k[1] + s], NETZ)); }
    if (!da) { huhn(e => (g.append(e), e), i === "R" ? [x + 6 * m, y + 3.9 * m] : [x + 1.6 * m, y + 1.4 * m], 1.25, i === "R" ? 1 : -1); huhn(e => (g.append(e), e), i === "R" ? [x + 6.1 * m, y + 6.2 * m] : [x + 3.7 * m, y + 1.6 * m], 1.25, 1); }
    g.onclick = () => tippFeld(i); g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tippFeld(i); } };
  }
}
function tippFeld(i) {
  const t = $("beet-text"); t.classList.remove("gut");
  if (i === "A" || i === "E") t.textContent = `There is already a net here, ${i === "A" ? "5 m by 5 m" : "2 m by 2 m"}. Look for a gap with chickens.`;
  else {
    zu[i] = 1; vonOben($("b1"));
    if (zu.R && zu.T) { t.textContent = "Done, no chicken is eating anymore. Two strips were missing, each 5 m long and 2 m wide. With 5² + 2² the professor only counted the two squares."; t.classList.add("gut"); fertigMit($("beet-1")); }
    else t.textContent = "This strip is covered. It is 5 m long and 2 m wide. There is one more gap.";
  }
  inSicht(t);
}
vonOben($("b1"));
const FILMTEXT = "A lettuce bed, 5 meters and 2 meters long, and just as wide. Professor Thumb wonders how many square meters of net the whole bed needs. He works out 5 squared plus 2 squared equals 29 and gets a big net and a small one. In the evening he puts both on the bed, corner to corner. Two strips stay uncovered. In the morning, chickens are sitting exactly there, and the lettuce is almost gone. The professor comes yawning with a basket. He is still half asleep, thinks of a head of lettuce and puts two chickens into the basket. Two maps show the bed from above. Whole bed equals 5 squared plus 2 squared is wrong, because two strips are missing. The question is still open.";
beimZeigen["beet-1"] = einmal(filmBuehne($("beet-1"), szeneFilm("binome-1", FILMTEXT)));
const M52 = { w: [5, 2], px: 44, unten: ["5 m", "2 m"] };
teile($("b2"), { ...M52, op: { A: .1, R: .1, T: .1, E: .1 }, linien: false, ganz: "?" }).add(rechteck(190, 16, 308, 308, { fill: "none", stroke: "var(--text)", "stroke-width": 4 }));
aufgabe($("a-ganz"), { frage: "How many square meters is the whole new bed?", einheit: "m²", wert: 49,
  ok: "5 + 2 = 7, and 7 · 7 = 49. The professor had 5² + 2² = 25 + 4 = 29. So (5 + 2)² is not 5² + 2². 20 m² are missing: the two blue strips.",
  dann: () => spiel($("b2"), 3300, t => { const v = weich(t, 1700, 700), f = teile($("b2"), { ...M52, txt: { A: "25 m²", E: "4 m²", ...(v ? { R: "missing", T: "missing" } : {}) }, op: { R: .3 * v, T: .3 * v } }); hinein(f, t, ["A", "E"], 200, null, 500); for (const i of "RT") { f.s[i]?.setAttribute("opacity", v); blinkt(f.r[i], t, 2300); } }),
  fehler: [{ wert: 29, text: "That is what the professor did: 25 + 4. But one side of the new bed is 5 m + 2 m long. Add that up first." }, { wert: 14, text: "You worked out 7 + 7 or 7 · 2. The area is side times side." }, { wert: 28, text: "28 m is the way around the outside. The question asks for the area inside." }, { wert: 7, text: "7 m is the length of one side. How big is the area?" }, { wert: 25, text: "25 m² was the old bed." }],
  sonst: "How long is a whole side? Then side times side.", hilfen: ["One side is made of 5 m and 2 m.", "5 + 2 = 7. The bed is 7 m long and 7 m wide.", "7 · 7 = 49."] });
teile($("b3"), { ...M52, txt: { A: "25 m²", E: "4 m²", R: "?" } });
aufgabe($("a-streifen"), { frage: "How big is the right strip with the question mark?", einheit: "m²", wert: 10,
  ok: "5 · 2 = 10. The top strip is just as big, it only lies the other way. Together: 25 + 10 + 10 + 4 = 49.",
  dann: () => spiel($("b3"), 3200, t => { const u = weich(t, 700, 1300), f = teile($("b3"), { ...M52, txt: { A: "25 m²", E: "4 m²", R: "10 m²", ...(u === 1 ? { T: "10 m²" } : {}) }, op: { T: 0 } });
    unterwegs(f.add, f.k.R[2], f.k.R[3], [...mitte(f.k.R), 1, 0], [...mitte(f.k.T), 1, -90], u, "R", .3); if (f.s.T) { f.add(f.s.T); blinkt(f.r.T, t, 2000); blinkt(f.r.R, t, 2000); } }),
  fehler: [{ wert: 7, text: "You added 5 + 2. The area is length times width." }, { wert: 14, text: "14 m is the way around the strip. The question asks for the area inside." }, { wert: 20, text: "20 m² is both strips together. The question is only about the right one." }, { wert: 25, text: "The strip is 5 m long, but only 2 m wide." }, { wert: 4, text: "4 m² is the small square in the corner." }],
  sonst: "How long and how wide is the strip?", hilfen: ["On the left you can read how long it is: 5 m.", "At the bottom you can read how wide it is: 2 m.", "5 · 2 = 10."] });
const KL = { w: [3, 2], h: [4, 1], px: 64, unten: ["3", "2"], links: ["4", "1"] };
teile($("k1"), KL);
auswahl($("a-klammer"), { frage: "Which calculation gives the whole area?", antworten: [
  ["3 · 4 + 2 · 1", false, "Those are only two parts: bottom left and top right. But there are four."],
  ["3 · 4 + 3 · 1 + 2 · 4 + 2 · 1", true, "Each number in the first set of parentheses times each number in the second: 12 + 3 + 8 + 2 = 25. Check: 5 · 5 = 25."],
  ["3 + 2 + 4 + 1", false, "Those are the lengths along the edge. For the area of one part, you multiply width by height."]],
  dann: () => spiel($("k1"), 4800, t => { const f = teile($("k1"), { ...KL, txt: { A: "3 · 4", T: "3 · 1", R: "2 · 4", E: "2 · 1" } }); hinein(f, t, ["A", "T", "R", "E"]); }) });
const AB = { w: [5, 2], px: 38, x: 227, unten: ["a", "b"] };
teile($("f1"), { ...AB, txt: { A: "a²", E: "b²", R: "?" } });
function inFormel(svg, t) {
  const f = teile(svg, { ...AB, txt: { A: "a²", E: "b²", R: "ab", T: "ab" }, hoehe: 530 }), y = 430, s = .4, a = 190, b = 76;
  nameFliegt(f.s.R, t, 100, mitte(f.k.A), [f.r.R]); nameFliegt(f.s.T, t, 700, mitte(f.k.R), [f.r.T]);
  const wort = (x, txt, ab, kl = "") => { const e = f.add(gross(schrift([x, 492], txt, kl), 42)); e.setAttribute("opacity", weich(t, ab, 300)); };
  wort(92, "(a + b)²", 1700); wort(192, "=", 1700);
  for (const [i, x, dreh, ab] of [["A", 268, 0, 1900], ["R", 418, 0, 3000], ["T", 462, 90, 3000], ["E", 610, 0, 4100]]) { const u = weich(t, ab, 900); if (u) unterwegs(f.add, i === "T" || i === "A" ? a : b, i === "R" || i === "A" ? a : b, [...mitte(f.k[i]), 1, 0], [x, y - (i === "E" ? b : a) * s / 2 + 20, s, dreh], u, i, .35); }
  wort(268, "a²", 2700, "t-klein"); wort(350, "+", 3000); wort(440, "2ab", 3800, "t-gross"); wort(530, "+", 4100); wort(610, "b²", 4900, "t-z");
}
auswahl($("a-buchstaben"), { frage: "The right strip is a long and b wide. How big is it?", dann: () => spiel($("f1"), 5400, t => inFormel($("f1"), t)), antworten: [
  ["a + b", false, "a + b is the length of a whole side. The area is length times width."],
  ["a · b", true, "We write this in short form. Both strips are the same size, so together they are 2ab. Watch the parts fly into the formula."],
  ["b²", false, "b² is the small square in the corner. The strip is b wide, but a long."]] });
const ALLE = { A: "a²", R: "ab", T: "ab", E: "b²" };
teile($("f2"), { ...AB, txt: ALLE });
function duenn(svg, { a, b, px, txt = null, t = 1e6, x = 120, mittelText }) {
  const f = teile(svg, { w: [a, b], px, x, y: 56, unten: [a + "", ""] }), g = (a + b) * px, r = x + g; f.add(schrift([x + g - b * px / 2 + 14, f.y + g + 46], b + ""));f.add(schrift([x - 30, f.y + b * px / 2], b + "", "", "end"));
  if (!txt) { f.add(rechteck(x, f.y, g, g, { fill: "none", stroke: "var(--text)", "stroke-width": 4 })); f.add(gross(schrift([x + g / 2, f.y + g / 2], mittelText), 44)); return f; }
  const ziel = { A: [mitte(f.k.A), txt.A, "middle"], T: [[x + g * .4, 24], txt.T, "middle"], R: [[r + 46, f.y + g * .6], txt.R, "start"], E: [[r + 46, 40], txt.E, "start"] };
  if (t > 1200) { f.add(linie([x + g * .4, 42], [x + g * .4, f.y + b * px / 2], { stroke: FS, "stroke-width": 3 })); f.add(linie([r + 38, f.y + g * .6], [r - b * px / 2, f.y + g * .6], { stroke: FS, "stroke-width": 3 })); f.add(linie([r + 38, 44], [r - b * px / 2, f.y + b * px / 2], { stroke: FB, "stroke-width": 3 })); }
  for (const i of ["A", "T", "R", "E"]) f.s[i] = f.add(gross(schrift(ziel[i][0], ziel[i][1], TON[i], ziel[i][2]), 36));
  hinein(f, t, ["A", "T", "R", "E"], 300, [x + g / 2, f.y + g / 2 + 50]); return f;
}
const Q21 = { a: 20, b: 1, px: 16 }; duenn($("c1"), { ...Q21, mittelText: "21² = ?" });
aufgabe($("a-21"), { frage: "What is 21²? Work it out with (20 + 1)².", einheit: "", wert: 441, dann: () => spiel($("c1"), 4800, t => duenn($("c1"), { ...Q21, t, txt: { A: "20² = 400", T: "20 · 1 = 20", R: "20", E: "1² = 1" } })),
  ok: "(20 + 1)² = 400 + 2 · 20 · 1 + 1 = 400 + 40 + 1 = 441. You do not need a calculator for that.",
  fehler: [{ wert: 401, text: "You worked out 20² + 1². The two thin strips are missing, each 20 long and 1 wide." }, { wert: 421, text: "You counted only one strip. There are two, one at the top and one on the right." }, { wert: 42, text: "You worked out 21 · 2. But 21² means 21 · 21." }, { wert: 440, text: "Almost. The small corner is still missing: 1 · 1." }, { wert: 400, text: "400 is only the big square. Add the two strips and the corner." }],
  sonst: "Add up the four parts: big square, two strips, corner.", hilfen: ["The big square: 20 · 20 = 400.", "Each strip is 20 long and 1 wide: 20 · 1 = 20. There are two, so 40.", "The corner: 1 · 1 = 1. Together 400 + 40 + 1 = 441."] });
const kasten = (inhalt, dran) => `<span class="luecke${dran ? " dran" : ""}">${inhalt || "&nbsp;"}</span>`;
function kette(ziel, zeile, wo, schritte) {
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === schritte.length - 1; wo.innerHTML = zeile(i);
    (s.antworten ? auswahl : aufgabe)(ziel, { einheit: "", tol: .004, ...s, offen: !letzt || s.offen, frage: (vorher ? `<span class="schon"><strong>Correct.</strong> ${vorher}</span>` : "") + s.frage,
      dann: (v, h) => { wo.innerHTML = zeile(i + 1); s.dann && s.dann(v, h); if (!letzt) { los(i + 1, s.ok); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel); } } });
    ziel.querySelector("input")?.setAttribute("aria-label", "Your answer");
  };
  los(0);
}
teile($("h1"), { w: [6, 4], px: 28, unten: ["x", "4"], txt: { A: "x²", R: "4x", T: "4x", E: "16" } });
$("heft-1").innerHTML = heftSchritte([
  ["Copy the square of a sum formula.", PLUSFORMEL()],
  ["Compare: here a is x, and b is 4. Plug that in.", `(x + 4)² = <span class="t1">x²</span> + <span class="t3">2 · x · 4</span> + <span class="t2">4²</span>`],
  ["Work it out: 2 · 4 = 8, so 8x. And 4 · 4 = 16.", `(x + 4)² = <span class="t1">x²</span> + <span class="t3">8x</span> + <span class="t2">16</span>`],
  ["Check with a number, for example x = 1. Then the left side is 5², the right side is 1 + 8 + 16.", "25 = 25"]]);
function PLUSFORMEL() { return `(a + b)² = <span class="t1">a²</span> + <span class="t3">2ab</span> + <span class="t2">b²</span>`; }
const X3 = { w: [6, 3], px: 32, unten: ["x", "3"] };
const x3 = (txt, op) => teile($("x1"), { ...X3, txt: { A: "x²", ...txt }, op }); x3({ R: "?", T: "?" });
kette($("a-x"), i => `(x + 3)² = <span class="t1">x²</span> + ${kasten(i > 0 && "6", i === 0)}<span class="t3">x</span> + ${kasten(i > 1 && "9", i === 1)}`, $("z-x"), [
  { frage: "Step 1 of 2: Which number goes in front of the x? Add up both blue strips.", wert: 6, ok: "Each strip is x long and 3 wide, so 3x. Two of them are 6x.", dann: () => x3({ R: "3x", T: "3x", E: "?" }),
    fehler: [{ wert: 3, text: "3x is only one strip. But there are two." }, { wert: 9, text: "9 is 3 · 3. That is the small corner, not the strips." }, { wert: 2, text: "There are 2 strips. But each one is 3 wide, so it is 3x." }], sonst: "One strip is x long and 3 wide. There are two strips.", hilfen: ["One strip is x long and 3 wide: x · 3 = 3x.", "There are two strips: 2 · 3x.", "2 · 3 = 6, so 6x."] },
  { frage: "Step 2 of 2: Which number is added at the end, for the purple corner?", wert: 9, ok: "3 · 3 = 9. So (x + 3)² = x² + 6x + 9, and not x² + 9.", dann: () => spiel($("x1"), 3900, t => { const f = x3({ R: "3x", T: "3x", E: "9" }); hinein(f, t, ["R", "T", "E"]); }),
    fehler: [{ wert: 6, text: "You worked out 3 · 2. But 3² means 3 · 3." }, { wert: 3, text: "The corner is 3 long and 3 wide." }], sonst: "The corner is 3 long and 3 wide.", hilfen: ["The corner is a square with side 3.", "Its area is 3 · 3.", "3 · 3 = 9."] }]);
function wegnehmen(svg, t, { a, b, neu = "", S = 270, B = 81, s1 = "", e = "", rest = "", konto = null }) {
  const x = 140, vor = t < 0, y = vor ? 60 : 158, K = S - B, add = leeren(svg, y + S + (vor ? 62 : 128)), u1 = vor ? 0 : weich(t, 500, 1000), u2 = vor ? 0 : weich(t, 2100, 1000), u3 = vor ? 0 : weich(t, 4400, 1100), dx = 115 * u1, dy = 102 * u2, kl = 26;
  mass(add, [x, y + S + 16], [x + K, y + S + 16], neu); mass(add, [x + K, y + S + 16], [x + S, y + S + 16], b); mass(add, [x - 16, y + B], [x - 16, y + S], neu); mass(add, [x - 16, y], [x - 16, y + B], b);
  add(rechteck(x, y, S, S, { fill: FA, "fill-opacity": u1 ? 0 : .22, stroke: FA, "stroke-width": 3, ...(u1 ? { "stroke-dasharray": "9 8" } : {}) }));
  const kern = add(rechteck(x, y + B, K, K, { fill: u1 ? "var(--text)" : "none", "fill-opacity": .07, stroke: u1 ? "var(--text)" : "none", "stroke-width": 3 }));
  if (u1 && !u2) feld(add, [x, y, S - B, B], "T", .12, { stroke: "none" });
  if (u2 === 1 && u3 < 1) {
    add(rechteck(x + K, y, B, B, { fill: "none", stroke: FB, "stroke-width": 5, "stroke-dasharray": "8 7" })); if (e && u3 < .6) add(gross(schrift([x + K + B / 2, y + B / 2], "− " + e, "t-z"), kl)); }
  const streifen = (k, ecke) => { add(rechteck(...k, { fill: "var(--papier)" })); feld(add, k, "R", .3, { stroke: "none" }); add(rechteck(...ecke, { fill: "var(--papier)" })); feld(add, ecke, "E", .4, { "stroke-width": 2 }); add(rechteck(...k, { fill: "none", stroke: FS, "stroke-width": 5 })); };
  streifen([x, y - dy, S, B], [x + K, y - dy, B, B]); streifen([x + K + dx, y, B, S], [x + K + dx, y, B, B]);
  if (vor || !u1) { massAussen(add, [x, y - 16], [x + S, y - 16], a); massAussen(add, [x + S + 18, y], [x + S + 18, y + S], a); add(schrift([x + K + B / 2, y + B / 2], "Corner", "t-z")).style.fontSize = "28px"; }
  else {
    const flaeche = (p, anker, ab) => { if (s1 && t >= ab) add(gross(schrift(p, "− " + s1, "t-gross", anker), 34)); };
    if (u1 === 1) massAussen(add, [x + S + dx + 16, y], [x + S + dx + 16, y + S], a); flaeche([x + K + dx + B / 2, y + S + 30], "middle", 1500);
    if (u2 === 1) massAussen(add, [x, y - dy - 14], [x + S, y - dy - 14], a); flaeche([x + S + 16, y - dy + B / 2], "start", 3100);
    if (e && u1) { add(gross(schrift([x + K + dx + B / 2, y + B / 2], e, "t-z"), kl)); if (u2) add(gross(schrift([x + K + B / 2, y - dy + B / 2], e, "t-z"), kl)); }
  }
  if (u3 > 0 && u3 < 1) { const q = misch([600, y + S - B], [x + K, y], u3); add(rechteck(...q, B, B, { fill: "var(--papier)" })); feld(add, [...q, B, B], "E", .5); add(gross(schrift([q[0] + B / 2, q[1] + B / 2], "+ " + e, "t-z"), kl)); }
  if (rest) { const o = add(gross(schrift([x + K / 2, y + B + K / 2], rest), 34)); o.setAttribute("opacity", vor ? 0 : weich(t, 5500, 300)); if (!vor) blinkt(kern, t, 5600); }
  if (!vor && konto) {
    const o = add(gross(schrift([360, y + S + 98], ""), 38)); o.setAttribute("xml:space", "preserve"); konto.forEach(([w, f], i) => { const n = el("tspan", { class: f }, w + (i < konto.length - 1 ? " " : "")); if (t < [0, 1500, 3100, 5500, 5800][i]) n.setAttribute("visibility", "hidden"); o.append(n); }); }
  return add;
}
const KONTO = (a, s, e, rest) => [[a, "t-klein"], ["− " + s, "t-gross"], ["− " + s, "t-gross"], ["+ " + e, "t-z"], ...(rest ? [["= " + rest, ""]] : [])], wegSchritte = (id, o) => { const w = t => wegnehmen($(id), t, o); mitTipp($(id), [[1600, w, "Take away the second strip"], [1400, t => w(1900 + t), "Put one corner back"], [2400, t => w(4200 + t)]], 92); };
const W10 = { a: "10 m", b: "3 m", neu: "7 m" }; wegnehmen($("m1"), -1, W10);
auswahl($("a-minus"), { frage: "49 m² is left. Why does the professor get only 40?", dann: () => wegSchritte("m1", { ...W10, s1: "30 m²", e: "9 m²", rest: "49 m²", konto: KONTO("100", "30", "9", "49") }), antworten: [
  ["He should have subtracted only one strip.", false, "The bed gets shorter and narrower. So both strips go away."],
  ["He subtracted the corner twice.", true, "The 3 m by 3 m corner is part of both strips. But in the bed it is there only once. So 9 m² come back once: 100 − 30 − 30 + 9 = 49."],
  ["He forgot the corner and still has to subtract it.", false, "Then it would be only 31 m², which is even less. Look where the two strips overlap."]] });
const WAB = { a: "a", b: "b", neu: "a − b", s1: "ab", e: "b²", rest: "(a − b)²", konto: KONTO("a²", "ab", "b²", "(a − b)²") };
wegnehmen($("m2"), 1e6, WAB); beimZeigen["minus-2"] = einmal(() => wegSchritte("m2", WAB));
function zweiX(svg, t = -1) {
  const x = 110, y = 16, k = 140, add = leeren(svg, y + 2 * k + 62), von = [520, y + k];
  add(rechteck(x, y, 2 * k, 2 * k, { fill: "none", stroke: FA, "stroke-width": 5 })); mass(add, [x, y + 2 * k + 16], [x + 2 * k, y + 2 * k + 16], "2x"); mass(add, [x - 16, y], [x - 16, y + 2 * k], "2x");
  feld(add, [...von, k, k], "A"); add(gross(schrift([von[0] + k / 2, von[1] + k / 2], "x²", "t-klein"))); mass(add, [von[0], y + 2 * k + 16], [von[0] + k, y + 2 * k + 16], "x");
  if (t < 0) return add(gross(schrift([x + k, y + k], "?"), 60));
  [[0, 1], [1, 1], [0, 0], [1, 0]].forEach(([i, j], n) => { const u = weich(t, 300 + n * 800, 700); if (!u) return; const q = misch(von, [x + i * k, y + j * k], u); feld(add, [...q, k, k], "A", .3); add(gross(schrift([q[0] + k / 2, q[1] + k / 2], "x²", "t-klein"))); });
}
zweiX($("m3"));
aufgabe($("a-zweix"), { frage: "How many small squares x² fit into the big square?", einheit: "", wert: 4, dann: () => spiel($("m3"), 3600, t => zweiX($("m3"), t)),
  ok: "2x · 2x = 4x². The 2 gets squared too. So (2x)² is 4x² and not 2x².",
  fehler: [{ wert: 2, text: "2 fit side by side. But the big square is also twice as high as the small one." }, { wert: 1, text: "The big square is twice as wide as the small one." }, { wert: 8, text: "Count again: how many fit side by side, and how many rows are there?" }],
  sonst: "How many fit side by side? How many rows are there?", hilfen: ["2x is twice as long as x. So 2 small squares fit side by side.", "2 also fit on top of each other.", "2 · 2 = 4."] });
const W2X = { a: "2x", b: "5", neu: "2x − 5" }; wegnehmen($("m4"), -1, W2X);
kette($("a-m"), i => `(2x − 5)² = <span class="t1">4x²</span> − ${kasten(i > 1 && "20", i === 1)}<span class="t3">x</span> + ${kasten(i > 2 && "25", i === 2)}`, $("z-m"), [
  { frage: "Step 1 of 3: One strip is 2x long and 5 wide. Its area is 2x · 5. Which number then goes in front of the x?", wert: 10, ok: "2x · 5 = 2 · 5 · x = 10x. That is how big one strip is.",
    fehler: [{ wert: 7, text: "You added 2 + 5. But here 2x is multiplied by 5." }, { wert: 20, text: "20x is both strips together. Here we want only one." }, { wert: 2, text: "The strip is 5 wide. So multiply 2x by 5." }, { wert: 5, text: "The strip is 2x long, not just x." }, { wert: 25, text: "25 is the corner, 5 · 5. The question asks for one strip." }],
    sonst: "2x means 2 · x. Work out 2 · x · 5.", hilfen: ["2x means 2 · x. So 2x · 5 = 2 · x · 5.", "Multiply the numbers first: 2 · 5 = 10. The x stays.", "2x · 5 = 10x. The number in front of x is 10."] },
  { frage: "Step 2 of 3: You take away two of these strips. Which number goes in the first box in front of the x?", wert: 20, ok: "2 · 10x = 20x.",
    fehler: [{ wert: 10, text: "10x is only one strip. But you take away two." }, { wert: -20, text: "20 is right. The minus is already there, so type only the number." }, { wert: 100, text: "You worked out 10 · 10. But there are two strips, so 2 · 10." }, { wert: 25, text: "25 is the corner, 5 · 5. The question asks for the strips." }],
    sonst: "One strip is 10x. There are two strips.", hilfen: ["One strip is 10x. You take away two.", "2 · 10 = 20, so 20x."] },
  { frage: "Step 3 of 3: The corner was in both strips. Which number gets added back?", wert: 25, dann: () => wegSchritte("m4", { ...W2X, s1: "10x", e: "25", konto: KONTO("4x²", "10x", "25") }),
    ok: "5 · 5 = 25. The corner was subtracted twice, so it comes back once: (2x − 5)² = 4x² − 20x + 25.",
    fehler: [{ wert: -25, text: "The corner has already been subtracted twice. Another minus would be too much. It gets added back: the plus is already there." }, { wert: 10, text: "You worked out 5 · 2. But 5² means 5 · 5." }, { wert: 5, text: "5 is the side of the corner. The question asks for its area." }, { wert: 50, text: "The corner is in the strips twice, but it comes back only once." }],
    sonst: "The corner is 5 long and 5 wide.", hilfen: ["The corner is a square with side 5.", "5 · 5 = 25."] }]);
function umlegen(svg, u, { a, b, px, txt, x = 190, huette = false, ecke = "", schnitt = false }) {
  const S = a * px, B = b * px, K = S - B, y = 62, add = leeren(svg, y + S + 62), da = u === 1;
  if (u > 0) add(rechteck(x, y, S, S, { fill: "none", stroke: "var(--leise)", "stroke-width": 3, "stroke-dasharray": "9 8" }));
  if (!u) { add(el("path", { d: `M${x} ${y}h${K}v${B}h${B}v${K}h${-S}Z`, fill: FA, "fill-opacity": .22, stroke: FA, "stroke-width": 3 })); if (schnitt) add(linie([x - 6, y + B], [x + K, y + B], { stroke: "var(--text)", "stroke-width": 4, "stroke-dasharray": "9 9" })); }
  else { feld(add, [x, y + B, S, K], "A", .22); unterwegs(add, K, B, [x + K / 2, y + B / 2, 1, 0], [x + S + B / 2, y + B + K / 2, 1, 90], u, "A", .42); }
  if (huette) { add(rechteck(x + K, y, B, B, { fill: "#b5532f", stroke: "#7a3519", "stroke-width": 3 })); const h = add(gross(schrift([x + K + B / 2, y + B / 2], "Shed"), 26)); h.style.fill = "#fff"; h.style.stroke = "none"; }
  else if (ecke) { add(rechteck(x + K, y, B, B, { fill: FB, "fill-opacity": .12, stroke: FB, "stroke-width": 3, "stroke-dasharray": "8 7" })); add(gross(schrift([x + K + B / 2, y + B / 2], ecke, ecke === "?" ? "" : "t-z"), 34)); }
  if (txt.b) { massAussen(add, [x + K, y - 14], [x + S, y - 14], txt.b); if (u < .5 || da) massAussen(add, [x + S + 16, y], [x + S + 16, y + B - (da ? 6 : 0)], txt.b); }
  if (da) { mass(add, [x, y + S + 16], [x + S + B, y + S + 16], txt.unten); mass(add, [x - 16, y + B], [x - 16, y + S], txt.links); if (txt.hoch) mass(add, [x - 84, y], [x - 84, y + S], txt.hoch); }
  else { mass(add, [x, y + S + 16], [x + S, y + S + 16], txt.a); mass(add, [x - 16, y], [x - 16, y + S], txt.a); }
  if (txt.innen) add(gross(schrift([x + (da ? S + B : S) / 2, y + B + K / 2 - (u ? 0 : 20)], txt.innen, txt.innen === "?" ? "" : "t-klein"), txt.innen === "?" ? 60 : 38));
  return add;
}
const BH = { a: 8, b: 2, px: 42, x: 140, huette: true }; umlegen($("d1"), 0, { ...BH, txt: { a: "8 m", b: "2 m", innen: "?" } });
aufgabe($("a-huette"), { frage: "On how many square meters can something grow?", einheit: "m²", wert: 60, dann: () => spiel($("d1"), 3600, t => umlegen($("d1"), weich(t, 1000, 1700), { ...BH, schnitt: t > 300, txt: { a: "8 m", b: "2 m", unten: "10 m", links: "6 m", innen: "60 m²" } })),
  ok: "8² − 2² = 64 − 4 = 60. Look at the picture: the top piece fits exactly on the right. That makes a rectangle, 8 + 2 = 10 m long and 8 − 2 = 6 m high. 10 · 6 is also 60.",
  fehler: [{ wert: 64, text: "64 m² is the whole square. You still have to subtract the shed." }, { wert: 36, text: "You worked out (8 − 2)². But only the corner with the shed is missing, not a whole strip." }, { wert: 62, text: "The shed is 2 m long and 2 m wide. That is 4 m²." }, { wert: 68, text: "You added the shed. But it takes up space." }, { wert: 12, text: "You multiplied by 2. But 8² means 8 · 8." }],
  sonst: "Work out the whole square and subtract the shed.", hilfen: ["The whole square: 8 · 8 = 64.", "The shed: 2 · 2 = 4.", "64 − 4 = 60."] });
const UAB = { a: 8, b: 2.4, px: 40, ecke: "b²" }, legeUm = (t, links, mehr) => umlegen($("d2"), weich(t, 1700, 1900), { ...UAB, schnitt: t > 700, txt: { a: "a", b: "b", unten: "a + b", links, ...mehr } });
legeUm(1e6, "?", { hoch: "a" }); beimZeigen["diff-2"] = einmal(() => { if (!$("a-breit").querySelector(".geloest")) spiel($("d2"), 4200, t => legeUm(t, "?", { hoch: "a" })); });
auswahl($("a-breit"), { frage: "How high is the new rectangle?", dann: () => spiel($("d2"), 4200, t => legeUm(t, "a − b", { innen: "a² − b²" })), antworten: [
  ["a", false, "a is the height of the whole dashed square. The rectangle does not reach to the top."],
  ["a − b", true, `The rectangle is a + b long and a − b high. It is as big as a² without the corner b²:<span class="merke satz">(a + b) · (a − b) = <span class="t1">a²</span> − <span class="t2">b²</span></span>`],
  ["a · b", false, "a · b would be an area. You need a length: a, with b missing."]] });
function fast20(svg, t = -1) {
  const px = 16, x = 128, y = 56, S = 20 * px, u = t < 0 ? 0 : weich(t, 600, 1600), add = leeren(svg, y + S + 62), da = u === 1;
  if (t < 0) feld(add, [x, y + px, S + px, S - px], "A"); else feld(add, [x, y + px, S, S - px], "A"); if (t >= 0) unterwegs(add, px, S - px, [x + S + px / 2, y + px + (S - px) / 2, 1, 0], [x + (S - px) / 2, y + px / 2, 1, -90], u, "A", .5);
  mass(add, [x, y + S + 16], [x + S + (da ? 0 : px), y + S + 16], da ? "20" : "20 + 1"); mass(add, [x - 16, y + (da ? 0 : px)], [x - 16, y + S], da ? "20" : "20 − 1");
  if (da) { add(rechteck(x + S - px, y, px, px, { fill: FB, "fill-opacity": .3, stroke: FB, "stroke-width": 3 })); add(linie([x + S + 4, y + 4], [x + S + 40, y - 8], { stroke: FB, "stroke-width": 3 })); add(schrift([x + S + 48, y - 14], "1 missing", "t-z", "start")); }
  add(gross(schrift([x + (S + (t < 0 ? px : 0)) / 2, y + (S + px) / 2], t < 0 ? "19 · 21 = ?" : da ? "400 − 1" : "", t < 0 ? "" : "t-klein"), 38));
}
fast20($("c2"));
aufgabe($("a-1921"), { frage: "What is 19 · 21?", einheit: "", wert: 399, dann: () => spiel($("c2"), 3000, t => fast20($("c2"), t)),
  ok: "19 · 21 is the same as 21 · 19, so (20 + 1) · (20 − 1) = 20² − 1² = 400 − 1 = 399.",
  fehler: [{ wert: 400, text: "20 · 20 is 400. You still need to take away b², which is 1 · 1." }, { wert: 401, text: "In the difference of squares, b² is subtracted." }, { wert: 361, text: "361 is 19 · 19. But the other side is 21 long." }, { wert: 441, text: "441 is 21 · 21. But the other side is 19 long." }, { wert: 380, text: "380 is 20 · 19. But the long side is 21." }],
  sonst: "Here a is 20 and b is 1. Work out a² − b².", hilfen: ["Compare with the formula: a is 20, and b is 1.", "a² = 20 · 20 = 400 and b² = 1 · 1 = 1.", "400 − 1 = 399."] });
function ergaenzen(svg, t, { n, X = 6, px, halb = n / 2, ecke = null, eckText = "", eckGr = halb, x = 90, streifen = "", oben = 0 }) {
  const S = X * px, B = n * px / 2, y = 20 + oben + B, add = leeren(svg, y + S + 62), u = t < 0 ? 0 : weich(t, 500, 1500), da = u === 1;
  const k = feld(add, [x, y, S, S], "A"); add(gross(schrift([x + S / 2, y + S / 2], "x²", "t-klein"))); mass(add, [x, y + S + 16], [x + S, y + S + 16], "x"); mass(add, [x - 16, y], [x - 16, y + S], "x");
  if (t < 0) { feld(add, [x + S, y, 2 * B, S], "R"); if (n === 10) for (const [p, q] of [[-14, S / 2 - 28], [S / 2 + 28, S + 6]]) add(linie([x + S + B, y + p], [x + S + B, y + q], { stroke: "var(--text)", "stroke-width": 4, "stroke-dasharray": "9 9" })); add(gross(schrift([x + S + B, y + S / 2], n + "x", "t-gross"))); mass(add, [x + S, y + S + 16], [x + S + 2 * B, y + S + 16], n + ""); }
  else {
    feld(add, [x + S, y, B, S], "R", .28); unterwegs(add, B, S, [x + S + 1.5 * B, y + S / 2, 1, 0], [x + S / 2, y - B / 2, 1, -90], u, "R", .28);
    mass(add, [x + S, y + S + 16], [x + S + B, y + S + 16], streifen); if (da) { mass(add, [x - 16, y - B], [x - 16, y], streifen); if (streifen !== "?") for (const p of [[x + S + B / 2, y + S / 2], [x + S / 2, y - B / 2]]) add(gross(schrift(p, streifen + "x", "t-gross"), 34)); }
    if (da) add(rechteck(x + S, y - B, B, B, { fill: "none", stroke: FB, "stroke-width": 4, "stroke-dasharray": "8 7" })); if (da && eckText === "?") add(gross(schrift([x + S + B / 2, y - B / 2], "?")));
  }
  return { add, x: x + S, y, B, k };
}
const R10 = { n: 10, px: 30 }; ergaenzen($("r1"), -1, R10);
kette($("a-r"), i => `<span class="t1">x²</span> + <span class="t3">10x</span> + ${kasten(i > 1 && "25", i === 1)} = (x + ${kasten(i > 0 && "5", i === 0)})²`, $("z-r"), [
  { frage: "Step 1 of 2: How wide is each of the two strips?", wert: 5, ok: "10 ÷ 2 = 5. Both strips are 5 wide and x long. Now only the purple corner is missing.", dann: () => spiel($("r1"), 2400, t => ergaenzen($("r1"), t, { ...R10, streifen: "5", eckText: "?" })),
    fehler: [{ wert: 10, text: "10 is the width of the whole rectangle. It is cut into two equal strips." }, { wert: 20, text: "You doubled. When you cut, the rectangle is halved." }, { wert: 25, text: "You will need 25 in a moment. First the question is how wide one strip is." }], sonst: "10 is cut into two equal parts.", hilfen: ["The blue rectangle is 10 wide.", "You cut it into two strips of the same width: 10 ÷ 2.", "10 ÷ 2 = 5."] },
  { frage: "Step 2 of 2: How big is the corner that completes the square?", wert: 25, ok: "5 · 5 = 25. The big square now has side x + 5. So: x² + 10x + 25 = (x + 5)². An expression like this is called a perfect square trinomial.",
    dann: () => spiel($("r1"), 2200, t => { const g = ergaenzen($("r1"), 1e6, { ...R10, streifen: "5" }), u = weich(t, 400, 1000), q = misch([540, g.y + 20], [g.x, g.y - g.B], u); const r = feld(g.add, [...q, g.B, g.B], "E", .35); g.add(gross(schrift([q[0] + g.B / 2, q[1] + g.B / 2], "25", "t-z"))); blinkt(r, t, 1300); }),
    fehler: [{ wert: 10, text: "You worked out 5 · 2. The corner is 5 long and 5 wide." }, { wert: 5, text: "5 is the width of the corner. The question asks for its area." }, { wert: 100, text: "You worked out 10 · 10. But the corner is only as wide as one strip." }, { wert: 20, text: "20 is the way around the corner. The question asks for the area." }], sonst: "The corner is as wide as one strip and just as high.", hilfen: ["The corner is 5 wide and 5 high.", "Its area is 5 · 5.", "5 · 5 = 25."] }]);
const R6 = { n: 6, X: 7.5, px: 30, x: 90, oben: 40 };
const allein = (add, p, s = 4 * 30) => { feld(add, [...p, s, s], "E", .3); add(gross(schrift([p[0] + s / 2, p[1] + s / 2], "16", "t-z"))); };
{ const g = ergaenzen($("r2"), -1, R6); allein(g.add, [560, 110]); }
auswahl($("a-probe"), { frage: "Is the professor right?", dann: () => spiel($("r2"), 4000, t => { const g = ergaenzen($("r2"), t, { ...R6, streifen: "3" }); allein(g.add, misch([560, 110], [g.x, g.y - 4 * 30], weich(t, 2300, 1000))); }), antworten: [
  ["Yes. There is a 16 at the end, and that is 4².", false, "That is not enough. Check the middle term: how many x does (x + 4)² have?"],
  ["No. (x + 4)² has 8x in the middle, not 6x.", true, "The strips are 3 wide, because 6 ÷ 2 = 3. Only 3 · 3 = 9 fits into the gap. The 16 is too big. x² + 6x + 9 goes with (x + 3)²."],
  ["No. (x + 4)² has 4x in the middle, not 6x.", false, "No is right. But there are two strips of 4x each. How much is that together?"]] });
const A2 = t => `<span class="t1">${t}</span>`, B2 = t => `<span class="t2">${t}</span>`, S2 = t => `<span class="t3">${t}</span>`, svg7 = $("s7");
const minusBild = (a, b, t, extra = {}) => wegnehmen(svg7, t, { a, b, neu: `${a} − ${b}`, ...extra });
const ARTEN = {
  plus() {
    const n = wuerfel([6, 7, 8, 9]), bild = txt => teile(svg7, { w: [n * 1.5, n], px: 300 / (2.5 * n), unten: ["x", n + ""], txt: { A: "x²", ...txt } });
    return { was: `Write (x + ${n})² without parentheses. In the picture, x is some length.`, bild: () => bild({ R: "?", T: "?" }), zeile: i => `(x + ${n})² = ${A2("x²")} + ${kasten(i > 0 && 2 * n, i === 0)}${S2("x")} + ${kasten(i > 1 && n * n, i === 1)}`, schritte: [
      { frage: "Step 1 of 2: Which number goes in front of the x? Add up both blue strips.", wert: 2 * n, ok: `2 · ${n} = ${2 * n}, so ${2 * n}x.`, dann: () => bild({ R: n + "x", T: n + "x", E: "?" }), fehler: [{ wert: n, text: `${n}x is only one strip. There are two.` }, { wert: n * n, text: "That is the corner. The question asks for the strips." }], sonst: `One strip is x long and ${n} wide. There are two.`, hilfen: [`One strip is x long and ${n} wide, so ${n}x.`, `There are two strips: 2 · ${n} = ${2 * n}.`] },
      { frage: "Step 2 of 2: Which number goes at the end?", wert: n * n, ok: `${n} · ${n} = ${n * n}. So (x + ${n})² = x² + ${2 * n}x + ${n * n}.`, dann: () => bild({ R: n + "x", T: n + "x", E: n * n + "" }), fehler: [{ wert: 2 * n, text: `You worked out ${n} · 2. But ${n}² means ${n} · ${n}.` }, { wert: n, text: `The corner is ${n} long and ${n} wide.` }], sonst: `The corner is ${n} long and ${n} wide.`, hilfen: [`The corner is a square with side ${n}.`, `${n} · ${n} = ${n * n}.`] }] };
  },
  rueck() {
    const n = wuerfel([6, 7, 8, 9, 10]), m = 2 * n, q = n * n, gr = { w: [n * 1.5, n], px: 300 / (2.5 * n) }, bild = s => teile(svg7, { ...gr, unten: ["x", s], txt: { A: "x²", E: q + "" } });
    return { was: `Write x² + ${m}x + ${q} as a square. The two strips together are ${m}x.`, bild: () => bild("?"), zeile: i => `${A2("x²")} + ${S2(m + "x")} + ${B2(q)} = (x + ${kasten(i > 0 && n, i === 0)})²`, schritte: [
      { frage: "Which number goes in the parentheses?", wert: n, ok: `${m} ÷ 2 = ${n}, and ${n} · ${n} = ${q}. Both fit.`, dann: () => bild(n + ""), fehler: [{ wert: m, text: `${m}x is both strips together. How wide is one?` }, { wert: q, text: `${q} is the area of the corner. How long is its side?` }, { wert: q / 2, text: `You halved ${q}. Halve the number in front of x.` }], sonst: `Two equal strips together are ${m}x. How wide is one?`, hilfen: [`Two strips together are ${m}x. One is half of that.`, `${m} ÷ 2 = ${n}.`, `Check with the corner: ${n} · ${n} = ${q}. It fits, the number is ${n}.`] }] };
  },
  kopf() {
    const plus = Math.random() < .5, z = wuerfel([30, 40, 50]), b = wuerfel([1, 2]), a = plus ? z : z, zahlen = plus ? a + b : a - b, w = zahlen ** 2, v = plus ? "+" : "−", px = 300 / (a + (plus ? b : 0));
    const bild = l => plus ? duenn(svg7, { a, b, px, mittelText: l }) : duennMinus(svg7, { a, b, rest: l });
    return { was: `${zahlen} is ${a} ${v} ${b}. Work it out without a calculator.`, bild: () => bild(zahlen + "² = ?"), zeile: i => `${zahlen}² = (${a} ${v} ${b})² = ${kasten(i > 0 && w, i === 0)}`, schritte: [
      { frage: `What is ${zahlen}²?`, wert: w, ok: `${a * a} ${v} ${2 * a * b} + ${b * b} = ${w}.`, dann: () => bild(w + ""), fehler: [{ wert: a * a + b * b, text: `You only worked out ${a}² and ${b}². The two strips are missing.` }, { wert: a * a - b * b, text: "The two strips are missing, and the corner is added at the end." }, { wert: plus ? a * a + a * b + b * b : a * a - a * b + b * b, text: "You counted only one strip. There are two." }, { wert: a * a - 2 * a * b - b * b, text: `The corner is not subtracted. It is part of both strips, so ${b * b} gets added back.` }, { wert: 2 * zahlen, text: `${zahlen}² means ${zahlen} · ${zahlen}, not times 2.` }],
        sonst: `a is ${a}, and b is ${b}. Use the ${plus ? "square of a sum" : "square of a difference"}.`, hilfen: [`${a} · ${a} = ${a * a}.`, `Two strips: 2 · ${a} · ${b} = ${2 * a * b}. ${plus ? "They are added." : "They are subtracted."}`, `The corner is added: ${b} · ${b} = ${b * b}. So ${a * a} ${v} ${2 * a * b} + ${b * b} = ${w}.`] }] };
  },
  minus() {
    const n = wuerfel([6, 7, 8, 9]);
    return { was: `Write (x − ${n})² without parentheses. In the picture, x is some length.`, bild: () => minusBild("x", n + "", -1), zeile: i => `(x − ${n})² = ${A2("x²")} − ${kasten(i > 0 && 2 * n, i === 0)}${S2("x")} + ${B2(n * n)}`, schritte: [
      { frage: "Which number is missing in front of x?", wert: 2 * n, ok: `Two strips of ${n}x each: 2 · ${n} = ${2 * n}.`, dann: () => minusBild("x", n + "", 1e6, { s1: n + "x", e: n * n + "", konto: KONTO("x²", n + "x", n * n + "") }), fehler: [{ wert: n, text: `${n}x is only one strip. You take away two.` }, { wert: -2 * n, text: `${2 * n} is right. The minus is already there, so type only the number.` }, { wert: n * n, text: "That is the corner. The question asks for the strips." }], sonst: `One strip is x long and ${n} wide. There are two.`, hilfen: [`One strip is x long and ${n} wide, so ${n}x.`, `There are two strips: 2 · ${n} = ${2 * n}.`] }] };
  },
  ecke() {
    const n = wuerfel([4, 6, 7, 8, 9]), m = 2 * n, gr = { w: [n * 1.5, n], px: 300 / (2.5 * n) }, bild = (s, e) => teile(svg7, { ...gr, unten: ["x", s], txt: { A: "x²", E: e } });
    return { was: `The two strips together are ${m}x. Which corner turns this into a complete square?`, bild: () => bild("", "?"), zeile: i => `${A2("x²")} + ${S2(m + "x")} + ${kasten(i > 0 && n * n, i === 0)}`, schritte: [
      { frage: "Which number is missing at the end?", wert: n * n, ok: `${m} ÷ 2 = ${n}, and ${n} · ${n} = ${n * n}. So x² + ${m}x + ${n * n} = (x + ${n})².`, dann: () => bild(n + "", n * n + ""), fehler: [{ wert: n, text: `${n} is the width of the corner. The question asks for its area.` }, { wert: m * m, text: `You worked out ${m} · ${m}. But one strip is only half as wide.` }, { wert: m, text: `Halve ${m} first. Then multiply it by itself.` }], sonst: `How wide is one strip? The corner is just as wide and just as high.`, hilfen: [`Two strips together are ${m}x. So each is ${m} ÷ 2 = ${n} wide.`, `The corner is ${n} wide and ${n} high.`, `${n} · ${n} = ${n * n}.`] }] };
  },
  dritte() {
    const n = wuerfel([3, 4, 5, 6, 7, 8, 9]), bild = (u, i) => umlegen(svg7, u, { a: 8, b: 2.4, px: 40, ecke: i, txt: { unten: `x + ${n}`, links: `x − ${n}` } });
    return { was: `Write (x + ${n}) · (x − ${n}) without parentheses. The orange rectangle is as big as x² without the purple corner.`, bild: () => bild(1, "?"), zeile: i => `(x + ${n}) · (x − ${n}) = ${A2("x²")} − ${kasten(i > 0 && n * n, i === 0)}`, schritte: [
      { frage: "Which number is missing?", wert: n * n, ok: `${n} · ${n} = ${n * n}. Nothing is left in the middle, because + ${n}x and − ${n}x cancel out.`, dann: () => bild(1, n * n + ""), fehler: [{ wert: 2 * n, text: `You worked out ${n} · 2. But ${n}² means ${n} · ${n}.` }, { wert: n, text: `You subtract the square: ${n} · ${n}.` }, { wert: -n * n, text: `${n * n} is right. The minus is already there, so type only the number.` }], sonst: `a is x, and b is ${n}. Work out b².`, hilfen: [`Use the difference of squares: a is x, and b is ${n}.`, `b² is subtracted: ${n} · ${n} = ${n * n}.`] }] };
  },
  vielfach() {
    const k = wuerfel([3, 4, 5]), n = wuerfel([2, 3, 4, 6].filter(v => v !== k)), kk = k * k, m = 2 * k * n, bild = txt => teile(svg7, { w: [6, 3], px: 34, unten: [k + "x", n + ""], txt });
    return { was: `Write (${k}x + ${n})² without parentheses. Here a is ${k}x. In the picture, x is some length.`, bild: () => bild({ A: "?" }), zeile: i => `(${k}x + ${n})² = ${kasten(i > 0 && kk, i === 0)}${A2("x²")} + ${kasten(i > 1 && m, i === 1)}${S2("x")} + ${B2(n * n)}`, schritte: [
      { frage: `Step 1 of 2: Work out (${k}x)². Which number goes in front of x²?`, wert: kk, ok: `${k}x · ${k}x = ${kk}x².`, dann: () => bild({ A: kk + "x²", R: "?", T: "?" }), fehler: [{ wert: k, text: `The ${k} gets squared too: ${k}x · ${k}x.` }, { wert: 2 * k, text: `You worked out ${k} · 2. Work out ${k} · ${k}.` }], sonst: `Work out ${k}x · ${k}x.`, hilfen: [`(${k}x)² means ${k}x · ${k}x.`, `${k} · ${k} = ${kk}, so ${kk}x².`] },
      { frage: "Step 2 of 2: Which number goes in front of the x? Add up both blue strips.", wert: m, ok: `One strip is ${k}x · ${n} = ${k * n}x, and two are ${m}x.`, dann: () => bild({ A: kk + "x²", R: k * n + "x", T: k * n + "x", E: n * n + "" }), fehler: [{ wert: k * n, text: `${k * n}x is only one strip. There are two.` }, { wert: 2 * n, text: `One strip is ${k}x long, not just x.` }], sonst: `One strip is ${k}x long and ${n} wide. There are two.`, hilfen: [`One strip is ${k}x long and ${n} wide, so ${k * n}x.`, `There are two strips: 2 · ${k * n} = ${m}.`] }] };
  }
};
function duennMinus(svg, { a, b, rest = "19² = ?", fertig = false }) {
  const S = 300, B = Math.max(6, S * b / a), K = S - B, x = 130, y = 56, add = leeren(svg, y + S + 62), i = `${a - b}`;
  add(rechteck(x, y + B, K, K, { fill: "var(--text)", "fill-opacity": .07, stroke: "var(--text)", "stroke-width": 3 })); feld(add, [x, y, S, B], "T", .3, { "stroke-width": 1.5 }); feld(add, [x + K, y, B, S], "R", .3, { "stroke-width": 1.5 });
  mass(add, [x - 16, y], [x - 16, y + S], a + ""); mass(add, [x, y + S + 16], [x + S, y + S + 16], a + "");
  massAussen(add, [x + 18, y + B + 6], [x + 18, y + S - 34], i).setAttribute("y", y + S * .68); massAussen(add, [x + 34, y + S - 18], [x + K - 6, y + S - 18], i);
  add(linie([x + S + 40, y + S / 2], [x + S - B / 2, y + S / 2], { stroke: FS, "stroke-width": 3 })); add(schrift([x + S + 48, y + S / 2], `${b} gone`, "t-gross", "start")); add(linie([x + S * .4, 40], [x + S * .4, y + B / 2], { stroke: FS, "stroke-width": 3 })); add(schrift([x + S * .4, 22], `${b} gone`, "t-gross"));
  add(gross(schrift([x + K / 2 + 16, y + S * .42], rest), 40));
  if (fertig) { add(linie([x + S + 30, 26], [x + S - B / 2, y + B / 2], { stroke: FB, "stroke-width": 3 })); feld(add, [x + K, y, B, B], "E", .8); add(schrift([x + S + 38, 22], "+ 1", "t-z", "start")); }
  return add;
}
const PLAN = [], UEBEN = sortenZiel({ plus: "(a + b)²", minus: "(a − b)²", dritte: "Sum times difference", rueck: "Backward" }, { warm: 0 }), MOEGLICH = ["plus", "rueck", "kopf", "minus", "ecke", "dritte", "vielfach"];
let nr = 0, akt = null, soll = 0;
function ueben() {
  const art = PLAN[nr] || UEBEN.naechste() || wuerfel(MOEGLICH); let a; do a = ARTEN[art](); while (akt && a.zeile(0) === akt.zeile(0)); akt = a; nr++;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was; svg7.setAttribute("aria-label", "Drawing for the problem: " + a.was); a.bild();
  let verraten = false;
  const schritte = a.schritte.map((s, i) => ({ ...s, offen: true, fehler: s.fehler.filter((f, k, alle) => f.wert !== s.wert && !alle.slice(0, k).some(g => g.wert === f.wert)),
    dann: (v, stufe) => {
      if (stufe >= s.hilfen.length) verraten = true; s.dann && s.dann(); if (i < a.schritte.length - 1) { soll = a.schritte[i + 1].wert; return; }
      UEBEN.erledigt(art);
    } }));
  soll = a.schritte[0].wert; kette($("a-ueben"), a.zeile, $("ueb-zeile"), schritte);
}
$("ueb-neu").onclick = () => { ueben(); svg7.scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll;
const E19 = { a: 20, b: 1 }; duennMinus($("e1"), E19); duennMinus($("e2"), E19);
erwisch([["19 is 20 − 1. So 19² = (20 − 1)².", "This line is correct. 20 − 1 = 19."], ["The big square: 20² = 400.", "This line is correct. 20 · 20 = 400."], ["Two strips, each 20 long and 1 wide: 2 · 20 · 1 = 40. I subtract them.", "This line is correct. Both strips go away."], ["The corner: 1² = 1. I subtract it.", null], ["19² = 400 − 40 − 1 = 359.", "Wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 4: "The corner: 1² = 1. It gets added back once.", 5: "" }, tipp: "Think about the corner. In how many strips is it?", ok: "The corner is in both strips, so it has already been subtracted twice. It has to be added back once." });
aufgabe($("a-erwisch"), { frage: "What is 19²?", einheit: "", wert: 361, dann: () => duennMinus($("e2"), { ...E19, rest: "361", fertig: true }), ok: "400 − 40 + 1 = 361.",
  fehler: [{ wert: 359, text: "That is his result. The corner gets added at the end." }, { wert: 360, text: "Almost. The corner is still missing: it was subtracted twice and gets added back once." }, { wert: 399, text: "You worked out 20² − 1². But two whole strips go away." }, { wert: 401, text: "You worked out 20² + 1². You still have to subtract the two strips." }, { wert: 381, text: "You subtracted only one strip. There are two." }, { wert: 38, text: "You worked out 19 · 2. But 19² means 19 · 19." }],
  sonst: "Work out: big square minus two strips plus corner.", hilfen: ["The big square: 20 · 20 = 400.", "Two strips, 20 long and 1 wide: 2 · 20 · 1 = 40. So 400 − 40 = 360.", "The corner gets added back: 360 + 1 = 361."] });
szeneNetz();
nachAntwort("a-ganz", { satz: "“20 m² without a net. The chickens worked that out faster than I did.”" });
nachHilfe("a-21", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“I cut off the corner three times. There was only one.”" });
starten();

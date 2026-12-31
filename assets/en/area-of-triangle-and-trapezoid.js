/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const GELB = "var(--fl-bild)", HD = "var(--hd)", BLAU = "var(--gross)", LILA = "var(--z)", ORANGE = "var(--klein)", GRAU = "var(--leise)", TEXT = "var(--text)";
const fest = t => t.replace(/\b([A-Zbhlwx][₁₂]?) = /g, "$1\u00a0=\u00a0").replace(/ ([×÷]) (?=\S)/g, "\u00a0$1\u00a0").replace(/(\d) (?=(?:cm|m)(?:²|\b))/g, "$1\u00a0");
const vieleck = (ps, attr) => el("polygon", { points: punkte(ps), "stroke-linejoin": "round", ...attr });
const weg = (d, attr) => el("path", { d, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round", ...attr });
const mitte = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const drehUm = (p, m, grad) => { const w = grad * Math.PI / 180, x = p[0] - m[0], y = p[1] - m[1]; return [m[0] + x * Math.cos(w) - y * Math.sin(w), m[1] + x * Math.sin(w) + y * Math.cos(w)]; };
function feld(svg, passt, { dreh = 0, b = 480, h = 240, oben = 50, unten = 76 } = {}) {
  const r = p => drehUm(p, [0, 0], dreh), q = passt.map(r), xs = q.map(p => p[0]), ys = q.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const m = Math.min(b / (x1 - x0), h / (y1 - y0)), H = Math.round(oben + (y1 - y0) * m + unten);
  svg.setAttribute("viewBox", `0 0 720 ${H}`); svg.replaceChildren();
  const P = p => { const s = r(p); return [360 + (s[0] - (x0 + x1) / 2) * m, oben + (y1 - s[1]) * m]; };
  return { add: e => (svg.append(e), e), P, m, H };
}
const flaeche = (add, ps, f = GELB, deck = .4, rand = TEXT, dick = 4) => add(vieleck(ps, { fill: f, "fill-opacity": deck, stroke: rand, "stroke-width": dick }));
const kante = (add, p, q, f, dick = 7) => add(linie(p, q, { stroke: f, "stroke-width": dick }));
function karos(add, P, x0, x1, y0, y1) {
  const s = { stroke: GRAU, "stroke-width": 1.5, opacity: .55 };
  for (let x = x0; x <= x1; x++) add(linie(P([x, y0]), P([x, y1]), s)); for (let y = y0; y <= y1; y++) add(linie(P([x0, y]), P([x1, y]), s));
}
function rechterWinkel(add, R, p, q, r = 24) {
  const e = z => { const l = Math.hypot(z[0] - R[0], z[1] - R[1]); return [(z[0] - R[0]) / l * r, (z[1] - R[1]) / l * r]; }, a = e(p), b = e(q);
  return add(weg(`M${R[0] + a[0]} ${R[1] + a[1]}L${R[0] + a[0] + b[0]} ${R[1] + a[1] + b[1]}L${R[0] + b[0]} ${R[1] + b[1]}`, { stroke: TEXT, "stroke-width": 3 }));
}
function neben(add, p, q, t, M, kl = "", ab = 26) {
  const o = mitte(p, q), l = Math.hypot(q[0] - p[0], q[1] - p[1]); let n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; if ((o[0] - M[0]) * n[0] + (o[1] - M[1]) * n[1] < 0) n = n.map(v => -v);
  const d = ab + Math.abs(n[0]) * String(t).length * 8; return add(schrift([o[0] + n[0] * d, o[1] + n[1] * d], t, kl));
}
function mass(add, p, q, t, ab, kl = "", farbe = TEXT) {
  const l = Math.hypot(...ab), n = [ab[0] / l, ab[1] / l], v = r => [r[0] + ab[0], r[1] + ab[1]], s = { stroke: farbe, "stroke-width": 5 }; p = v(p); q = v(q);
  add(linie(p, q, s)); for (const r of [p, q]) add(linie([r[0] - n[0] * 9, r[1] - n[1] * 9], [r[0] + n[0] * 9, r[1] + n[1] * 9], { ...s, "stroke-width": 3 }));
  return add(schrift([(p[0] + q[0]) / 2 + n[0] * 18, (p[1] + q[1]) / 2 + n[1] * 30], t, kl, n[0] > .4 ? "start" : n[0] < -.4 ? "end" : "middle"));
}
function hoehe(add, oben, fuss, hin, t, { seit = 1, dick = 6, bei = .5 } = {}) {
  const e = kante(add, fuss, oben, HD, dick); rechterWinkel(add, fuss, oben, hin);
  if (!t) return { e };
  const l = Math.hypot(hin[0] - fuss[0], hin[1] - fuss[1]), n = [(hin[0] - fuss[0]) / l * seit, (hin[1] - fuss[1]) / l * seit], o = misch(fuss, oben, bei), d = 18 + Math.abs(n[0]) * String(t).length * 8 + Math.abs(n[1]) * 10;
  return { e, text: add(schrift([o[0] + n[0] * d, o[1] + n[1] * d - 4 * Math.abs(n[0])], t, "t-hd")) };
}
const spaet = (e, t, ab) => { e.setAttribute("opacity", weich(t, ab, 400)); return e; };
const frag = (ziel, o) => { const tol = o.tol ?? .01, l = o.fehler || []; aufgabe(ziel, { ...o, tol, frage: fest(o.frage), ok: fest(o.ok || ""), hilfen: o.hilfen.map(fest), sonst: typeof o.sonst === "function" ? n => fest(o.sonst(n)) : fest(o.sonst),
  fehler: l.filter((f, i) => Math.abs(f.wert - o.wert) > 2 * tol && !l.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6)).map(f => ({ ...f, text: fest(f.text) })) }); };
function schritte(ziel, liste, i = 0) {
  const s = liste[i], ende = liste[liste.length - 1], frage = liste.length > 1 ? `Step ${i + 1} of ${liste.length}: ${s.frage}` : s.frage; ziel.dataset.soll = s.wert;
  if (i === liste.length - 1) return frag(ziel, { ...s, frage });
  frag(ziel, { ...s, frage, offen: true, dann: () => { s.nach && s.nach(); schritte(ziel, liste, i + 1); ziel.querySelector("input").focus({ preventScroll: true }); inSicht(ziel); } });
  ziel.querySelector("form").addEventListener("submit", ev => {
    const t = ziel.querySelector("input").value, n = liesEn(t); if (nahe(n, s.wert, .01) || !nahe(n, ende.wert, .01)) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); for (let j = i; j < liste.length - 1; j++) liste[j].nach && liste[j].nach();
    schritte(ziel, liste, liste.length - 1); ziel.querySelector("input").value = t; ziel.querySelector("form").requestSubmit(); }, true);
}
function vorfrage(ziel, { frage, antworten, dann }) {
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`; const aus = ziel.querySelector(".antwort");
  for (const [t, stimmt, rueck] of antworten) { const b = document.createElement("button"); b.type = "button"; b.textContent = fest(t); ziel.querySelector(".auswahl").append(b);
    b.onclick = () => { if (stimmt) return dann(); aus.className = "antwort hinweis"; aus.innerHTML = `<p>${fest(rueck)}</p>`; inSicht(aus); }; }
}
const wahl = (id, frage, antworten, dann) => auswahl($(id), { frage: fest(frage), antworten: antworten.map(([t, s, r]) => [fest(t), s, fest(r)]), dann });
const heft = (id, zeilen) => { $(id).innerHTML = heftSchritte(zeilen.map(z => z.map(fest))); };
function para(svg, { g, h, v }, { u = 0, schnitt = u > 0, text = {}, karo = false, platz = g + v, hoch = 220, t = 1e6, malen = null } = {}) {
  const { add, P, m, H } = feld(svg, [[0, 0], [platz, h]], { h: hoch, unten: text.g ? 76 : 24, oben: 26 }), x = u * g;
  if (karo) karos(add, P, 0, platz, 0, h);
  if (malen) malen(add, P, m, H);
  if (schnitt) { flaeche(add, [[v, 0], [g, 0], [g + v, h], [v, h]].map(P)); flaeche(add, [[x, 0], [x + v, 0], [x + v, h]].map(P), ORANGE, .45); }
  else flaeche(add, [[0, 0], [g, 0], [g + v, h], [v, h]].map(P));
  let hh = null; if (text.h) hh = hoehe(add, P([v, h]), P([v, 0]), P([g, 0]), text.h);
  if (text.s) neben(add, P([x, 0]), P([x + v, h]), text.s, P([x + v, 0]));
  let gg = null; if (text.g) gg = mass(add, P([u * v, 0]), P([g + u * v, 0]), text.g, [0, 18], "t-gross", BLAU);
  return { add, P, m, H, gg, hh };
}
const zwilling = (ps, w, i = 1) => { const M = mitte(ps[i], ps[(i + 1) % ps.length]); return ps.map(p => drehUm(p, M, -w)); };
const ERDE = "#a9805a", GRAS = "#5fae45", GRASD = "#3f8a2c", KIES = "#e9dfc6";
const BEET = [[0, 0], [12, 0], [9, 4], [3, 4]];
function rasen(svg, { bahnen = 0, text = {}, kasten = false, rest = 0, ergebnis = null } = {}) {
  const { add, P, m, H } = feld(svg, [[0, 0], [12, kasten ? 5 : 4]], { b: 500, h: 240, oben: kasten ? 100 : 62, unten: 78 });
  svg.insertBefore(el("rect", { width: 720, height: H, fill: KIES }), null); flaeche(add, BEET.map(P), ERDE, 1, "#6d4c31", 4);
  if (bahnen) { const id = svg.id + "-form", c = el("clipPath", { id }); c.append(vieleck(BEET.map(P), {})); add(c); const g = add(el("g", { "clip-path": `url(#${id})` }));
    for (let i = 0; i < 4; i++) { const u = Math.min(Math.max(bahnen - i, 0), 1), o = P([0, i + 1]); if (u) g.append(el("rect", { x: o[0], y: o[1], width: 12 * m * u, height: m + .5, fill: i % 2 ? GRAS : "#6fbd54" })); }
    add(vieleck(BEET.map(P), { fill: "none", stroke: GRASD, "stroke-width": 4 })); }
  if (kasten) { const k = [[0, 0], [12, 0], [12, 5], [0, 5]].map(P);
    if (rest) for (const s of [[[0, 0], [3, 4], [9, 4], [12, 0], [12, 5], [0, 5]]]) add(vieleck(s.map(P), { fill: GRAS, "fill-opacity": .75 * rest }));
    add(vieleck(k, { fill: "none", stroke: "#24221f", "stroke-width": 3, "stroke-dasharray": "12 9" })); }
  if (text.a) mass(add, P([0, 0]), P([12, 0]), text.a, [0, 18], "t-gross", BLAU);
  if (text.s) kasten ? add(schrift(P([.98, 3.05]), text.s)) : neben(add, P([0, 0]), P([3, 4]), text.s, P([4, 0]), "", 22);
  if (text.c) { kante(add, P([3, 4]), P([9, 4]), LILA); add(schrift([P([6, 4])[0], P([6, 4])[1] - 24], text.c, "t-z")); }
  if (text.h) hoehe(add, P([4, 4]), P([4, 0]), P([9, 0]), text.h);
  if (ergebnis) add(schrift(P(kasten ? [6, 2] : [7.6, 2]), ergebnis)); if (rest === 1) add(schrift(P([6, 4.5]), "too much"));
  return { add, P };
}
const spricht = (blase, t) => { blase.innerHTML = `<small>Professor Thumb:</small> ${t}`; blase.hidden = false; };
const profBei = (g, x, y, sx, w = 0, gr = 1.5, wie = "steht") => { const p = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) rotate(${w}) scale(${gr * sx} ${gr})` }); p.innerHTML = profBild(wie); g.append(p); return p; };
const FILMTEXT = "An empty garden bed with a low wall. The bottom is 12 meters long, and the slanted edge is 5 meters long. Professor Thumb wonders how many square meters of sod he needs. In his head he stands the slanted edge straight up. That turns the bed into a rectangle: 12 times 5 equals 60. He crams 60 square meters of sod into the bed. The sod gets bumps. He stomps one bump flat, and another one pops up. Then the sod lifts him up on a hill. 12 times 5 is crossed out: that is the rectangle around the bed. At the end he asks: how much sod fits exactly into the bed?";
beimZeigen["rasen-1"] = einmal(filmBuehne($("rasen-1"), szeneFilm("dreieck-trapez-1", FILMTEXT)));
rasen($("t1"), { kasten: true, ergebnis: "? m²", text: { a: "12 m", s: "5 m" } });
wahl("a-t1", "How much sod does he need for the brown bed?", [
  ["Less than 60 m²", true, "The whole bed lies inside the dashed rectangle and does not fill it. All the green is extra. We still need the height, measured straight up, not along the slant. We also need the length of the top. At the end you will work it out."],
  ["Exactly 60 m²", false, "The dashed rectangle has an area of 60 m². Does the bed fill all of it?"], ["More than 60 m²", false, "The dashed rectangle has an area of 60 m². Does the bed stick out of it anywhere?"]],
  () => bewegung($("t1"), 1900, t => rasen($("t1"), { kasten: true, ergebnis: "? m²", text: { a: "12 m", s: "5 m" }, rest: t >= 1900 ? 1 : .999 * Math.sin(Math.min(t / 1900, 1) * 2.5 * Math.PI) ** 2 })));
function kaestchen(svg, reihen = 0) {
  const { add, P, m } = feld(svg, [[0, 0], [6, 4]], { h: 230, oben: 22 }), n = Math.floor(reihen + 1e-9); flaeche(add, [[0, 0], [6, 0], [6, 4], [0, 4]].map(P), GELB, .12);
  for (let i = 0; i < 4; i++) { const u = Math.min(Math.max(reihen - i, 0), 1), o = P([0, i + 1]); if (u) add(el("rect", { x: o[0], y: o[1], width: 6 * m * u, height: m, fill: GELB, "fill-opacity": .55 })); }
  karos(add, P, 0, 6, 0, 4); add(vieleck([[0, 0], [6, 0], [6, 4], [0, 4]].map(P), { fill: "none", stroke: TEXT, "stroke-width": 4 }));
  const da = reihen >= 4; mass(add, P([0, 0]), P([6, 0]), da ? "l = 6 cm" : "6 cm", [0, 18], "t-gross", BLAU); mass(add, P([0, 0]), P([0, 4]), da ? "w = 4 cm" : "4 cm", [-20, 0], "t-hd", HD);
  for (let i = 0; i < n; i++) add(schrift([P([6, 0])[0] + 16, P([0, i + .5])[1]], `${6 * (i + 1)}`, "t-fl", "start"));
  if (n) { const z = add(schrift([360, 340], n === 1 ? "1 row of 6 squares" : `${n} rows of 6 squares`)); svg.setAttribute("viewBox", "0 0 720 376"); }
}
kaestchen($("k1"));
frag($("a-k1"), { frage: "What is the area of this rectangle?", einheit: "cm²", wert: 24, dann: () => { $("k1-merke").hidden = false; bewegung($("k1"), 3200, t => kaestchen($("k1"), Math.min(t / 750, 4))); },
  ok: "4 rows of 6 squares: 6 × 4 = 24. So you multiply length times width. Lengths are measured in cm, areas in cm².",
  fehler: [{ wert: 10, text: "You added 6 + 4. But there are 4 rows, and each row has 6 squares." }, { wert: 20, text: "20 cm is the distance around the outside. The question asks how many squares are inside." }],
  sonst: "How many squares are in one row? How many rows are there?", hilfen: ["There are 6 squares in one row.", "There are 4 rows: 6 × 4 = 24."] });
$("schieb").oninput = () => {
  const s = +$("schieb").value, t = $("schieb-text"), da = s === 6; para($("p1"), { g: 6, h: 4, v: 3 }, { u: s / 6, schnitt: true, karo: true, platz: 11, hoch: 230 });
  t.classList.toggle("gut", da); $("schieb").setAttribute("aria-valuetext", zahl(s) + " squares to the right");
  t.textContent = da ? fest("That is a rectangle: 6 squares long and 4 squares wide, so 24 squares. Nothing was added and nothing was taken away. So the parallelogram had 24 squares, too.") : s === 0 ? "" : s < 6 ? "The triangle is still on top of the yellow part. Keep sliding." : "Too far. There is a gap between the pieces.";
  if (da) fertigMit($("para-1"));
};
$("schieb").oninput();
const P2 = { g: 10, h: 4, v: 3 }, P2T = { g: "10 cm", h: "4 cm", s: "5 cm" };
para($("p2"), P2, { text: P2T });
wahl("a-p2", "How long and how wide is this rectangle?", [
  ["10 cm long and 4 cm wide", true, "The 10 cm is called the base b, and the 4 cm is called the height h. The area is 10 × 4 = 40 cm². The slanted side ends up inside the rectangle. You do not need its 5 cm."],
  ["10 cm long and 5 cm wide", false, "The 5 cm belongs to the slanted side. Where is that side after the triangle arrives on the right? On the edge of the rectangle or inside it?"],
  ["5 cm long and 4 cm wide", false, "The 5 cm belongs to the slanted side. How long is the bottom if you take a piece away on the left and add the same piece on the right?"]],
  () => bewegung($("p2"), 4600, t => { const u = weich(t, 500, 1700), r = para($("p2"), P2, { u, schnitt: true, text: { ...P2T, g: t > 2500 ? "b = 10 cm" : "10 cm", h: t > 3400 ? "h = 4 cm" : "4 cm" } });
    if (t > 2500) nameFliegt(r.gg, t, 2500, [470, 110], []); if (t > 3400) { nameFliegt(r.hh.text, t, 3400, [r.hh.text.getAttribute("x") * 1 + 120, 60], [r.hh.e]); } }, 93));
function stapel(svg, v, { pfeil: pf = false, A = null } = {}) {
  const { add, P, m } = feld(svg, [[0, 0], [12, 4]], { h: 220, oben: 54 }), n = 16;
  add(vieleck([[0, 0], [7, 0], [7, 4], [0, 4]].map(P), { fill: "none", stroke: GRAU, "stroke-width": 3, "stroke-dasharray": "9 8" }));
  for (let i = 0; i < n; i++) { const o = P([v * (i + .5) / n, 4 * (i + 1) / n]); add(el("rect", { x: o[0], y: o[1], width: 7 * m, height: 4 * m / n, fill: i % 2 ? "#f0b400" : "#f7d36a", stroke: "#24221f", "stroke-width": 1.5 })); }
  mass(add, P([0, 0]), P([7, 0]), "7 cm", [0, 18], "t-gross", BLAU); mass(add, P([0, 0]), P([0, 4]), "4 cm", [-20, 0], "t-hd", HD);
  if (pf) { add(vieleck([[0, 0], [7, 0], [12, 4], [5, 4]].map(P), { fill: "none", stroke: TEXT, "stroke-width": 4, "stroke-dasharray": "12 9" })); const a = P([1.5, 4]); add(weg(`M${a[0]} ${a[1] - 26}h150m-16-13l16 13l-16 13`, { stroke: TEXT, "stroke-width": 5 })); }
  if (A) { const s = schrift(P([3.5 + v / 2, 2]), A); s.style.stroke = "#fff"; s.style.fill = "#24221f"; s.style.strokeWidth = "9px"; add(s); }
}
stapel($("p3"), 0, { pfeil: true });
wahl("a-p3", "You see the front of the stack. What happens to its area?", [
  ["It gets bigger.", false, "It is true that the slanted sides get longer. But is a card added?"], ["It stays the same.", true, "They are the same cards, just shifted. The area stays 7 × 4 = 28 cm², even though the slanted side gets longer. Only the base and the height matter."],
  ["It gets smaller.", false, "The stack looks thinner. But is a card taken away or made shorter?"]],
  () => bewegung($("p3"), 4600, t => stapel($("p3"), t < 2600 ? 5 * weich(t, 300, 1700) : t < 3800 ? 5 - 3.5 * weich(t, 2600, 900) : 1.5 + 3.5 * weich(t, 3800, 800), { A: "28 cm²" })));
para($("p4"), { g: 7, h: 3, v: 4 }, { text: { g: "b = 7 cm", h: "h = 3 cm", s: "5 cm" } });
heft("heft-p", [["Find the base and the height. The height is at a right angle to the base. The 5 cm is slanted, so you don’t need it.", "b = 7 cm, h = 3 cm"], ["Multiply base times height, just like for a rectangle.", "A = 7 cm × 3 cm"], ["Work it out. Area is in cm².", "A = 21 cm²"]]);
const B5 = { g: 8, h: 4, v: 3 }, wege = (add, P, m, H) => { const o = P([0, 4])[1], u = P([0, 0])[1]; add(el("rect", { width: 720, height: H, fill: "#a9d18e" })); for (const y of [o - 30, u]) add(el("rect", { y, width: 720, height: 30, fill: KIES })); };
const blumen = (add, P) => [[2.2, .6, 0], [3.9, .7, 1], [6, .6, 2], [7.2, 1.2, 0], [7.6, 2.5, 1], [9.4, 3.3, 2], [8, 3.4, 0], [6.6, 3.3, 1]].forEach(([x, y, f]) => { const p = P([x, y]); add(el("circle", { cx: p[0], cy: p[1], r: 9, fill: ["#d6402b", "#f7c600", "#fff"][f], stroke: "#2f7d46", "stroke-width": 4 })); });
function beet(u = 0, A = null) {
  const { add, P, m, H } = feld($("p5"), [[0, 0], [11, 4]], { h: 220, oben: 56, unten: 96 }), g = 8, v = 3, x = u * g; wege(add, P, m, H);
  if (u) { flaeche(add, [[v, 0], [g, 0], [g + v, 4], [v, 4]].map(P), "#b98f66", 1, "#6d4c31"); flaeche(add, [[x, 0], [x + v, 0], [x + v, 4]].map(P), "#d9a877", 1, "#6d4c31"); } else { flaeche(add, [[0, 0], [g, 0], [g + v, 4], [v, 4]].map(P), "#b98f66", 1, "#6d4c31"); blumen(add, P); }
  hoehe(add, P([v, 4]), P([v, 0]), P([g, 0]), "4 m"); neben(add, P([x, 0]), P([x + v, 4]), "5 m", P([x + v, 0])); mass(add, P([u * v, 0]), P([g + u * v, 0]), "8 m", [0, 38], "t-gross", BLAU);
  if (A) add(schrift(P([6.6, 2]), A)); for (const [y, t] of [[4, -15], [0, 15]]) { const s = add(schrift([66, P([0, y])[1] + t], "Path")); s.style.fontSize = "24px"; }
}
beet();
frag($("a-p5"), { frage: "What is the area of the garden bed?", einheit: "m²", wert: 32, dann: () => bewegung($("p5"), 2600, t => beet(Math.max(.001, weich(t, 400, 1700)), t > 2200 ? "32 m²" : null)),
  ok: "b = 8 m and h = 4 m. A = 8 m × 4 m = 32 m². You don’t need the 5 m slanted edge.",
  fehler: [{ wert: 40, text: "You worked out 8 × 5. But 5 m is the slanted edge. Which length is at a right angle to the base?" }, { wert: 20, text: "You worked out 5 × 4. But the 5 m is the slanted edge. Which side is the base?" }, { wert: 26, text: "26 m is the distance around the bed. The question asks for the area." }, { wert: 12, text: "You added 8 + 4. To find the area you have to multiply." }, { wert: 16, text: "You took half at the end. But a parallelogram turns into a whole rectangle." }, { wert: 160, text: "You multiplied all three numbers. You don’t need one of them." }],
  sonst: "Look for the right angle in the picture. That is where the base and the height meet.", hilfen: ["The base is the edge along the path: b = 8 m.", "The height is perpendicular to it. That is the distance between the paths: h = 4 m.", "A = bh = 8 × 4 = 32."] });
const D1 = [[0, 0], [6, 0], [2, 5]];
function zweiDreiecke(svg, w, { text = {}, A1 = null, blass = 0, oben = 7.35 } = {}) {
  const { add, P } = feld(svg, [[0, text.g ? 0 : -.75], [8, oben]], { h: text.g ? 230 : 340, oben: 26, unten: text.g ? 76 : 16 }), Z = zwilling(D1, w), M = mitte(D1[1], D1[2]);
  flaeche(add, D1.map(P)); const z = flaeche(add, Z.map(P), ORANGE, .4 * (1 - .8 * blass)); if (blass) z.setAttribute("stroke-opacity", 1 - .75 * blass);
  if (!text.g) add(el("circle", { cx: P(M)[0], cy: P(M)[1], r: 9, fill: TEXT }));
  let hh, gg; if (text.h) hh = hoehe(add, P(D1[2]), P([2, 0]), P([6, 0]), text.h, { bei: .47 }); if (text.g) gg = mass(add, P([0, 0]), P([6, 0]), text.g, [0, 18], "t-gross", BLAU);
  if (A1) add(schrift(P([3.62, .95]), A1, "t-fl")); return { gg, hh };
}
$("dreh").oninput = () => {
  const w = +$("dreh").value, t = $("dreh-text"), da = w === 180; zweiDreiecke($("d1"), w); t.classList.toggle("gut", da); $("dreh").setAttribute("aria-valuetext", w + " degrees turned");
  t.textContent = da ? "That is a parallelogram. It is made of two identical triangles." : w === 0 ? "" : w < 180 ? "Not a parallelogram yet. Keep turning." : "Too far. Turn back a little.";
  if (da) fertigMit($("drei-1"));
};
$("dreh").oninput();
const D2T = { g: "6 cm", h: "5 cm" }; zweiDreiecke($("d2"), 180, { text: D2T, oben: 5, A1: "?" });
frag($("a-d2"), { frage: "What is the area of the yellow triangle?", einheit: "cm²", wert: 15, ok: "The parallelogram has an area of 6 × 5 = 30 cm². The two triangles are the same size, so each is half: 30 ÷ 2 = 15. That gives the triangle formula: A = ½bh.",
  dann: () => bewegung($("d2"), 2200, t => zweiDreiecke($("d2"), 180, { oben: 5, blass: weich(t, 300, 1000), text: D2T, A1: t > 1500 ? "15 cm²" : "?" })),
  sonst: "What is the area of the whole parallelogram? How much of it is yellow?", hilfen: ["The area of the parallelogram is base times height: 6 × 5 = 30.", "It is made of two identical triangles.", "One of them is half: 30 ÷ 2 = 15."],
  fehler: [{ wert: 30, text: "30 cm² is both triangles together. The question asks only for the yellow one." }, { wert: 60, text: "You doubled. But one triangle is smaller than the parallelogram." }, { wert: 11, text: "You added 6 + 5. To find the area you have to multiply." }] });
const D3 = [[0, 0], [10, 0], [4, 6]], D3W = 25;
const lot = (p, a, b) => { const u = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2); return [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]; };
function dreiLinien(svg, seite = null, name = false) {
  const { add, P } = feld(svg, D3, { dreh: D3W, h: 300, oben: 26, unten: 46 }), M = P([4.7, 2]); flaeche(add, D3.map(P), GELB, .25);
  if (seite === null) { kante(add, P(D3[0]), P(D3[1]), BLAU, 9); [["p", 4 - 6 * Math.tan(D3W * Math.PI / 180)], ["q", 4], ["r", 7]].forEach(([n, x]) => { add(linie(P(D3[2]), P([x, 0]), { stroke: TEXT, "stroke-width": 5, "stroke-dasharray": "12 10" })); const f = P([x, -.75]); add(schrift(f, n)); }); return; }
  const a = D3[seite], b = D3[(seite + 1) % 3], c = D3[(seite + 2) % 3], f = lot(c, a, b); kante(add, P(a), P(b), BLAU, 9); hoehe(add, P(c), P(f), P(b), name ? "h" : null); if (name) neben(add, P(a), P(b), "b", M, "t-gross", 24);
}
function drehHoehe(w) {
  const { add, P } = feld($("d3a"), [[-4.3, -4], [4.3, 2.7]], { b: 480, h: 270, oben: 12, unten: 14 }), Q = p => P(drehUm([p[0] - 4, p[1] - 1.6], [0, 0], w)), A = Q([0, 0]), B = Q([8, 0]), C = Q([5, 4]);
  flaeche(add, [A, B, C], GELB, .25); kante(add, A, B, BLAU, 9); hoehe(add, C, Q([5, 0]), A, "h"); neben(add, A, B, "b", C, "t-gross", 24);
}
drehHoehe(0); beimZeigen["drei-3"] = einmal(() => { $("d3a").closest(".rahmen").classList.add("vorher"); bewegung($("d3a"), 3000, t => drehHoehe(35 * weich(t, 600, 2000))); });
dreiLinien($("d3"));
wahl("a-d3", "Which line is the height to the blue side?", [
  ["p", false, "p goes straight down in the picture. But does p meet the blue side at a right angle?"], ["q", true, "q meets the blue side at a right angle. Look at the picture: any side can be the base. Each one has its own height. The area is always the same."], ["r", false, "r meets the blue side at a slant. You need the right angle."]],
  () => mitTipp($("d3"), [0, 1, 2].map(s => [100, () => dreiLinien($("d3"), s, true), s < 2 ? "Use the next side as the base" : ""])));
function einDreieck(svg, { g, h, s, text = {}, passt = null }) {
  const { add, P } = feld(svg, passt || [[0, 0], [Math.max(g, s), h]], { b: 550, h: 220, oben: 30 }), C = [s, h], M = P([(g + s) / 3, h / 3]); if (passt) add(vieleck([[g, 0], [g + s, h], C].map(P), { fill: "none", stroke: GRAU, "stroke-width": 4, "stroke-dasharray": "11 9" })); flaeche(add, [[0, 0], [g, 0], C].map(P));
  const r = hoehe(add, P(C), P([s, 0]), P([g, 0]), text.h, { bei: .3 }); mass(add, P([0, 0]), P([g, 0]), text.g, [0, 18], "t-gross", BLAU);
  if (text.links) neben(add, P([0, 0]), P(C), text.links, M); return r;
}
einDreieck($("d4"), { g: 9, h: 4, s: 3, passt: [[0, 0], [12, 4]], text: { g: "b = 9 cm", h: "h = 4 cm", links: "5 cm" } });
heft("heft-d", [["Find the base and the height. They are at a right angle to each other. The 5 cm is slanted, so you don’t need it.", "b = 9 cm, h = 4 cm"], ["Plug in: one half times base times height.", "A = ½ × 9 cm × 4 cm"], ["9 × 4 = 36. That is the area of two triangles, the whole parallelogram.", "A = ½ × 36 cm²"], ["One triangle is half.", "A = 18 cm²"]]);
const D5 = [[0, 0], [7, 0], [10, 4]];
function aussenBild(w = null, platz = 0, A = null) {
  const { add, P } = feld($("d5"), [[0, -2.2 * platz], [10, 4 + 3.6 * platz]], { b: 480, h: 900, oben: 30 }), b = P(D5[1]), c = P(D5[2]);
  if (w !== null) flaeche(add, zwilling(D5, w, 2).map(P), ORANGE, .4); flaeche(add, D5.map(P)); add(linie(b, P([10, 0]), { stroke: TEXT, "stroke-width": 3, "stroke-dasharray": "9 8" }));
  hoehe(add, c, P([10, 0]), P([0, 0]), "4 cm", { seit: -1 }); mass(add, P([0, 0]), b, "7 cm", [0, 18], "t-gross", BLAU);
  const m = mitte(b, c), s = add(schrift([m[0] - 19, m[1] - 14], "5 cm")); s.setAttribute("transform", `rotate(${Math.atan2(c[1] - b[1], c[0] - b[0]) * 180 / Math.PI} ${m[0] - 19} ${m[1] - 14})`);
  if (A) add(schrift(P([4.6, .8]), A, "t-fl"));
}
aussenBild();
frag($("a-d5"), { frage: "What is the area of the yellow triangle?", einheit: "cm²", wert: 14,
  dann: () => bewegung($("d5"), 3600, t => aussenBild(t < 700 ? 0 : 180 * weich(t, 700, 1700), weich(t, 0, 500) * (1 - weich(t, 2500, 400)), t > 3000 ? "14 cm²" : null)),
  ok: "A = ½ × 7 × 4 = 14. Look at the picture: here, too, two identical triangles make a parallelogram with b = 7 cm and h = 4 cm. One is half of it.",
  fehler: [{ wert: 28, text: "7 × 4 is the whole parallelogram. The triangle is half of it." }, { wert: 17.5, text: "You used 5 cm. That is the slanted side. Which length is at a right angle to the base?" }, { wert: 35, text: "You worked out 7 × 5. But 5 cm is the slanted side. And you still need to take half at the end." }, { wert: 11, text: "You added 7 + 4. To find the area you have to multiply and then take half." }, { wert: 10, text: "You worked out ½ × 5 × 4. But the base is the blue length." }],
  sonst: "Look for the right angle. That is where the height is.", hilfen: ["The base is 7 cm. The dashed extension is not part of it.", "The height is 4 cm. It is perpendicular to the extended base.", "A = ½bh = ½ × 7 × 4 = 14."] });
const T1 = [[0, 0], [8, 0], [5, 5], [1, 5]];
function trapezPaar(svg, w, { unten = "?", A = null, eins = null, t = 1e6 } = {}) {
  const hoch = w === null ? 5 : 5 + 4.6 * weich(t, 0, 400) * (1 - weich(t, 2300, 300)), { add, P } = feld(svg, [[0, 0], [13, hoch]], { b: 530, h: 900, oben: 48, unten: 132 });
  flaeche(add, T1.map(P)); if (w === null) add(vieleck(zwilling(T1, 180).map(P), { fill: "none", stroke: GRAU, "stroke-width": 4, "stroke-dasharray": "11 9" }));
  else { const Z = zwilling(T1, w); flaeche(add, Z.map(P), ORANGE, .4); kante(add, P(Z[2]), P(Z[3]), LILA); if (w === 180) add(schrift([P([10, 0])[0], P([0, 0])[1] + 30], "b₂", "t-z")); }
  kante(add, P([0, 0]), P([8, 0]), BLAU); kante(add, P([1, 5]), P([5, 5]), LILA); add(schrift([P([4, 0])[0], P([0, 0])[1] + 30], "b₁ = 8 cm", "t-gross")); add(schrift([P([3, 5])[0] + 6, P([0, 5])[1] - 26], "b₂ = 4 cm", "t-z"));
  hoehe(add, P([1, 5]), P([1, 0]), P([8, 0]), "h = 5 cm"); mass(add, P([0, 0]), P([12, 0]), unten, [0, 66]); if (A) add(schrift(P([9.6, 2.5]), A)); if (eins) add(schrift(P([4.6, 1.2]), eins, "t-fl"));
}
trapezPaar($("v1"), null); let trapezStand = {};
const drehTrapez = () => bewegung($("v1"), 2600, t => trapezPaar($("v1"), t < 700 ? 0 : 180 * weich(t, 700, 1600), { t, unten: t > 2300 ? "12 cm" : "?", ...(t > 2300 ? trapezStand : {}) }));
schritte($("a-v1"), [{ frage: "How long is the bottom of the whole parallelogram?", einheit: "cm", wert: 12, nach: drehTrapez, sonst: "Along the bottom, two sides sit end to end. The first one is b₁. Which side of the flipped trapezoid comes after it?", hilfen: ["The second trapezoid is upside down. Its b₂ is on the bottom.", "So b₁ and b₂ sit end to end along the bottom: 8 + 4 = 12."],
    fehler: [{ wert: 16, text: "You added 8 + 8. But the second trapezoid is upside down. Which of its sides is on the bottom?" }, { wert: 8, text: "8 cm is only the side b₁ of the first trapezoid. The second one is still next to it." }, { wert: 13, text: "You added 8 + 5. But 5 cm is the height." }] },
  { frage: "The bottom of the parallelogram is 12 cm long and its height is 5 cm. What is its area?", einheit: "cm²", wert: 60, nach: () => { trapezStand = { A: "60 cm²" }; trapezPaar($("v1"), 180, { unten: "12 cm", ...trapezStand }); }, sonst: "The area of a parallelogram is base times height.", hilfen: ["A = bh. The base is 12 cm and the height is 5 cm.", "12 × 5 = 60."], fehler: [{ wert: 40, text: "You worked out 8 × 5. But the bottom of the whole parallelogram is 12 cm long." }, { wert: 17, text: "You added 12 + 5. To find the area you have to multiply." }] },
  { frage: "The two trapezoids together have an area of 60 cm². What is the area of one?", einheit: "cm²", wert: 30, dann: () => { trapezStand = { eins: "30 cm²" }; drehTrapez(); }, ok: "They are the same size, so 60 ÷ 2 = 30. You added b₁ and b₂, multiplied by h and took half.",
    sonst: "The parallelogram is made of two identical trapezoids.", hilfen: ["The two trapezoids are the same size.", "60 ÷ 2 = 30."], fehler: [{ wert: 60, text: "60 cm² is both of them together. The question asks for only one." }, { wert: 120, text: "You doubled. But one trapezoid is smaller than the two together." }] }]);
{ const T2 = [[0, 0], [10, 0], [7, 4], [1, 4]], { add, P } = feld($("v2"), [[0, 0], [17, 4]], { b: 570, h: 240, oben: 56, unten: 60 }), unten = (x, t, k) => add(schrift([P([x, 0])[0], P([x, 0])[1] + 30], t, k));
  add(vieleck(zwilling(T2, 180).map(P), { fill: "none", stroke: GRAU, "stroke-width": 4, "stroke-dasharray": "11 9" })); flaeche(add, T2.map(P)); kante(add, P([0, 0]), P([10, 0]), BLAU); kante(add, P([1, 4]), P([7, 4]), LILA);
  add(linie(P([10, 0]), P([16, 0]), { stroke: LILA, "stroke-width": 5, "stroke-dasharray": "12 11" })); unten(5, "b₁ = 10 cm", "t-gross"); unten(13, "b₂", "t-z"); add(schrift([P([4, 4])[0], P([4, 4])[1] - 26], "b₂ = 6 cm", "t-z")); hoehe(add, P([1, 4]), P([1, 0]), P([10, 0]), "h = 4 cm"); add(schrift([P([8.5, 2])[0] + 24, P([8.5, 2])[1]], "5 cm", "", "start")); }
heft("heft-t", [["Find the two parallel sides and the height. The 5 cm is slanted, so you don’t need it.", "b₁ = 10 cm, b₂ = 6 cm, h = 4 cm"], ["Add b₁ and b₂. That is the length of the bottom of the parallelogram.", "10 cm + 6 cm = 16 cm"], ["Plug in: one half, times that sum, times the height.", "A = ½ × 16 cm × 4 cm"], ["16 × 4 = 64. That is the area of two trapezoids, the whole parallelogram.", "A = ½ × 64 cm²"], ["One trapezoid is half.", "A = 32 cm²"]]);
function tisch(A = null) {
  const { add, P, H } = feld($("v3"), [[0, 0], [120, 52]], { h: 260, oben: 74, unten: 82 }); $("v3").insertBefore(el("rect", { width: 720, height: H, fill: "#e6eef2" }), null);
  for (const [x, y] of [[8, 4], [112, 4], [36, 47], [84, 47]]) add(el("circle", { cx: P([x, y])[0], cy: P([x, y])[1] + 5, r: 13, fill: "#8b8fa0" }));
  flaeche(add, [[0, 0], [120, 0], [90, 52], [30, 52]].map(P), "#e8c48f", 1, "#8a6a3e", 5); if (A) add(schrift(P([73, 31]), A));
  mass(add, P([0, 0]), P([120, 0]), "120 cm", [0, 20], "t-gross", BLAU); mass(add, P([30, 52]), P([90, 52]), "60 cm", [0, -14], "t-z", LILA); hoehe(add, P([42, 52]), P([42, 0]), P([90, 0]), null); add(schrift([P([42, 0])[0] + 16, P([42, 14])[1]], "52 cm", "t-hd", "start"));
}
tisch();
frag($("a-v3"), { frage: "What is the area of the tabletop?", einheit: "cm²", wert: 4680, tol: .5, dann: () => bewegung($("v3"), 900, t => tisch(t > 400 ? "4,680 cm²" : null)),
  ok: "A = ½ × (120 + 60) × 52. First 180 × 52 = 9,360. That is two tables like this. One is half: 4,680.",
  fehler: [{ wert: 9360, text: "That is twice as much as it should be. Did you forget to take half?" }, { wert: 6240, text: "You worked out 120 × 52. But the back of the table is only 60 cm long." }, { wert: 3120, text: "You worked out 60 × 52. But the front of the table is 120 cm long." }, { wert: 7200, text: "You worked out 120 × 60. Those two sides are parallel. Add them." }, { wert: 1680, text: "You forgot the parentheses. Do them first: 120 + 60." }, { wert: 180, text: "180 cm is both parallel edges added together. Now multiply by the height and take half." }],
  sonst: "Which two edges are parallel? Add them, then multiply by the height and take half.", hilfen: ["The parallel sides are b₁ = 120 cm and b₂ = 60 cm. The height is h = 52 cm.", "120 + 60 = 180. And 180 × 52 = 9,360.", "Take half of that: 9,360 ÷ 2 = 4,680. You may use a calculator."] });
function drache(svg, { e, f, q, name, R = null, A = null, ein = 0 }) {
  const { add, P } = feld(svg, [[0, 0], [e, f]], { b: 270, h: 380, oben: 22, unten: 82 }), L = [0, q], O = [e / 2, f], r = [e, q], U = [e / 2, 0], z = (y, t, kl = "") => add(schrift([24, y], t, kl, "start"));
  flaeche(add, [L, O, r, U].map(P));
  [[[0, f], L, O], [[e, f], O, r], [[e, 0], r, U], [[0, 0], U, L]].forEach((d, i) => { const u = Math.min(1, Math.max(0, ein - i)), p = d.map(P), m = mitte(p[1], p[2]); if (ein) add(vieleck(p.map(s => drehUm(s, m, 180 * u)), { fill: ORANGE, "fill-opacity": .45, stroke: ORANGE, "stroke-width": 3 })); });
  add(vieleck([[0, 0], [e, 0], [e, f], [0, f]].map(P), { fill: "none", stroke: GRAU, "stroke-width": 4, "stroke-dasharray": "11 9" }));
  kante(add, P(L), P(r), BLAU); kante(add, P(U), P(O), LILA); rechterWinkel(add, P([e / 2, q]), P(r), P(O));
  mass(add, P([0, 0]), P([e, 0]), `d₁ = ${e} cm`, [0, 20], "t-gross", BLAU); mass(add, P([e, 0]), P([e, f]), `d₂ = ${f} cm`, [26, 0], "t-z", LILA);
  if (R) { z(110, "Rectangle:"); z(150, R); } if (A) { z(230, name); z(270, A, "t-fl"); }
}
{ const svg = $("dr1"), D = { e: 60, f: 90, q: 60, name: "Kite:" }, W = { e: 6, f: 10, q: 5, name: "Rhombus:" }, sag = t => svg.setAttribute("aria-label", t);
  const eins = () => { drache(svg, { ...D, R: "? cm²" }); sag("A kite with two sticks that are perpendicular to each other. Stick d₁ goes across and is 60 centimeters long. Stick d₂ goes lengthwise and is 90 centimeters long. A dashed rectangle is drawn around the kite. We want the area of the rectangle."); }, zwei = () => { drache(svg, { ...D, R: "5,400 cm²", A: "? cm²" }); sag("The same kite. The rectangle is 5,400 square centimeters. We want the area of the kite."); };
  const raute = () => { $("dr1-text").innerHTML = "A <strong>rhombus</strong> has four sides of the same length. Its diagonals are perpendicular to each other, too. This rhombus is a pattern on a sweater."; drache(svg, { ...W, A: "? cm²" }); sag("A rhombus, 6 centimeters wide and 10 centimeters high. The diagonals are perpendicular to each other. A dashed rectangle is drawn around the rhombus. We want the area of the rhombus."); };
  const innen = (o, A, dann) => bewegung(svg, 4600, t => { if (dann && t >= 4600) return dann(); drache(svg, { ...o, ein: t < 500 ? .001 : [0, 1, 2, 3].reduce((s, i) => s + weich(t, 500 + i * 700, 600), 0), A: t > 3400 ? A : "? cm²" }); });
  eins();
  schritte($("a-dr1"), [{ frage: "What is the area of the dashed rectangle around the kite?", einheit: "cm²", wert: 5400, nach: zwei, sonst: "The rectangle is as wide as stick d₁ and as high as stick d₂.", hilfen: ["The rectangle is 60 cm wide and 90 cm high.", "60 × 90 = 5,400."], fehler: [{ wert: 150, text: "You worked out 60 + 90. For the area, multiply." }, { wert: 300, text: "That is the perimeter of the rectangle. For the area, multiply width times height." }, { wert: 540, text: "Check the zeros: 6 × 9 = 54. For 60 × 90, add two zeros." }, { wert: 54000, text: "One zero too many: 6 × 9 = 54. For 60 × 90, add two zeros." }] },
    { frage: "The sticks divide the rectangle. Next to each triangle of the kite there is one of the same size outside. How much fabric is on the kite?", einheit: "cm²", wert: 2700, nach: () => { $("dr1-merke").hidden = $("dr1-neben").hidden = false; innen(D, "2,700 cm²", raute); }, sonst: "The rectangle is 5,400 cm². There is just as much outside as inside. What part is the kite?", hilfen: ["Look for the pairs: There are 4 triangles inside and 4 matching ones outside.", "So the kite is half of the rectangle.", "5,400 ÷ 2 = 2,700."], fehler: [{ wert: 5400, text: "That is the whole rectangle. The four triangles outside are not part of the kite." }, { wert: 1350, text: "You halved twice. The kite is half of the rectangle, not one fourth." }, { wert: 10800, text: "You doubled it. But the kite is smaller than the rectangle." }] },
    { frage: "The kite is half of the rectangle: 5,400 ÷ 2 = 2,700 cm². Now the rhombus: It is 6 cm wide and 10 cm high. What is its area?", einheit: "cm²", wert: 30, dann: () => { raute(); innen({ ...W, R: "60 cm²" }, "30 cm²"); }, ok: "A = ½d₁d₂ = ½ × 6 × 10 = 30 cm². Here, too, the four outer triangles fit exactly inside.", sonst: "Imagine the rectangle around the rhombus, 6 cm wide and 10 cm high. The rhombus is half of it.", hilfen: ["d₁ = 6 cm and d₂ = 10 cm are the diagonals.", "The rectangle around it is 6 × 10 = 60 cm².", "The rhombus is half of that: 60 ÷ 2 = 30."], fehler: [{ wert: 60, text: "That is the rectangle around the rhombus. Take half of it." }, { wert: 15, text: "You took half of both diagonals. Work out 6 × 10 and take half only once." }, { wert: 16, text: "You worked out 6 + 10. Multiply the two diagonals and then take half." }, { wert: 8, text: "You added 6 and 10 and took half. Multiply the two diagonals, then take half." }] }]); }
function haus(svg, { auf = 0, R = null, D = null, ganz = null, teile = false } = {}) {
  const { add, P, H } = feld(svg, [[0, 0], [10, 11]], { h: 370, oben: 18, unten: 80 }), k = [360, 0]; $("w1").insertBefore(el("rect", { width: 720, height: H, fill: "#cdeafc" }), null); add(el("rect", { y: P([0, 0])[1], width: 720, height: 100, fill: "#a9d18e" }));
  const d = [[0, 6 + auf], [10, 6 + auf], [5, 10 + auf]].map(P); if (teile) { flaeche(add, [[0, 0], [10, 0], [10, 6], [0, 6]].map(P), "#f3e3c3", 1, "#8a6a3e"); flaeche(add, d, "#f7cf9d", 1, "#8a6a3e"); }
  else { flaeche(add, [[0, 0], [10, 0], [10, 6], [5, 10], [0, 6]].map(P), "#f3e3c3", 1, "#8a6a3e"); add(linie(d[0], d[1], { stroke: "#8a6a3e", "stroke-width": 3, "stroke-dasharray": "9 8" })); }
  add(el("polyline", { points: punkte([P([-.6, 5.52 + auf]), P([5, 10 + auf]), P([10.6, 5.52 + auf])]), fill: "none", stroke: "#b5532f", "stroke-width": 12, "stroke-linejoin": "round", "stroke-linecap": "round" }));
  mass(add, P([0, 0]), P([10, 0]), "10 m", [0, 18], "t-gross", BLAU); mass(add, P([10, 0]), P([10, 6]), "6 m", [24, 0], "t-hd", HD); rechterWinkel(add, P([0, 0]), P([1, 0]), P([0, 1])); rechterWinkel(add, P([10, 0]), P([9, 0]), P([10, 1]));
  hoehe(add, P([5, 10 + auf]), P([5, 6 + auf]), P([10, 6 + auf]), null); add(schrift([P([5, 0])[0] + 12, P([5, 7.35 + auf])[1]], "4 m", "t-hd", "start"));
  if (R) add(schrift(P([5, 3]), R)); if (D) add(schrift([P([-.6, 9])[0], P([0, 9])[1]], D)); if (ganz) add(schrift(P([5, 3]), ganz));
}
haus($("w1")); let hausStand = {}; const zerlegt = o => haus($("w1"), { teile: true, auf: .9, ...o });
vorfrage($("a-w1"), { frage: "Which calculation gives you the area of the whole wall?", antworten: [
  ["10 × 6 + ½ × 10 × 4", true, ""], ["10 × 6 + 10 × 4", false, "10 × 6 is the rectangle, that part is right. But 10 × 4 would be another whole rectangle. On top there is a triangle."], ["10 × 6 × 4", false, "The wall has two parts. Find the area of each part and add them."]],
  dann: () => { bewegung($("w1"), 1500, t => haus($("w1"), { teile: true, auf: .9 * weich(t, 200, 1000), ...(t >= 1500 ? hausStand : {}) }));
    schritte($("a-w1"), [{ frage: "Correct, a rectangle and a triangle. What is the area of the rectangle at the bottom?", einheit: "m²", wert: 60, nach: () => zerlegt(hausStand = { R: "60 m²" }), sonst: "The rectangle is 10 m wide and 6 m tall.", hilfen: ["Rectangle: length times width.", "10 × 6 = 60."], fehler: [{ wert: 16, text: "You added 10 + 6. To find the area you have to multiply." }, { wert: 100, text: "You used a height of 10 m. The wall is that tall only at the tip." }] },
      { frage: "What is the area of the triangle on top?", einheit: "m²", wert: 20, nach: () => zerlegt(hausStand = { R: "60 m²", D: "20 m²" }), sonst: "For a triangle, A = ½bh.", hilfen: ["The base is 10 m and the height is 4 m.", "10 × 4 = 40, and half of that is 20."], fehler: [{ wert: 40, text: "10 × 4 would be a whole rectangle. The triangle is half of it." }] },
      { frage: "The rectangle is 60 m² and the triangle is 20 m². What is the area of the whole wall?", einheit: "m²", wert: 80, ok: "60 + 20 = 80. You can do this with any shape made of parts: split it up, find each area, then add.", dann: () => bewegung($("w1"), 1500, t => haus($("w1"), { teile: t < 1300, auf: .9 * (1 - weich(t, 200, 1000)), ...(t < 1300 ? hausStand : { ganz: "80 m²" }) })),
        sonst: "Add the two parts.", hilfen: ["60 + 20 = 80."], fehler: [{ wert: 100, text: "Then you didn’t take half for the triangle. It is only 20 m²." }, { wert: 40, text: "You subtracted. Both parts belong to the wall." }] }]); } });
function boot({ h = "h = ?", doppelt = 0 } = {}) {
  const { add, P, H } = feld($("w2"), [[-1.4, -1.2], [5, 5]], { h: 390, oben: 24, unten: 34 }); add(el("rect", { width: 720, height: H, fill: "#cdeafc" })); const w = P([0, -1])[1];
  add(el("rect", { y: w, width: 720, height: H - w, fill: "#4a9ad0" })); add(weg(`M${P([-1.4, -.75]).join(" ")}L${P([4.9, -.75]).join(" ")}L${P([4.2, -1.25]).join(" ")}L${P([-.6, -1.25]).join(" ")}Z`, { fill: "#b5532f", stroke: "#6d2f18", "stroke-width": 4 }));
  add(linie(P([0, -.75]), P([0, 5.15]), { stroke: "#7a4b2a", "stroke-width": 11 })); flaeche(add, [[0, 0], [4, 0], [0, 5]].map(P), "#ffffff", 1, "#24221f");
  if (doppelt) { const M = [2, 2.5]; add(vieleck([[0, 0], [4, 0], [0, 5]].map(p => P(drehUm(p, M, -180 * doppelt))), { fill: GELB, "fill-opacity": .45, stroke: TEXT, "stroke-width": 3, "stroke-dasharray": "9 8" })); }
  kante(add, P([0, 0]), P([4, 0]), BLAU); kante(add, P([0, 0]), P([0, 5]), HD); rechterWinkel(add, P([0, 0]), P([4, 0]), P([0, 5])); add(schrift([P([2, 0])[0], P([2, 0])[1] + 27], "4 m", "t-gross")); add(schrift([P([0, 2.6])[0] - 16, P([0, 2.6])[1]], h, "t-hd", "end")); add(schrift(P([1.2, 1.2]), "10 m²", "t-fl"));
}
boot();
schritte($("a-w2"), [{ frage: "How many m² of cloth are two sails like this together?", einheit: "m²", wert: 20, nach: () => bewegung($("w2"), 1700, t => boot({ doppelt: Math.max(.001, weich(t, 300, 1300)) })), sonst: "One sail is 10 m². How much are two?", hilfen: ["One sail is 10 m². Two of them make a rectangle. That will help you in a moment.", "Two sails are 2 × 10 = 20."], fehler: [{ wert: 40, text: "You worked out 10 × 4. But 10 m² is already the area of one sail." }] },
  { frage: "Two sails make the dashed rectangle. Its area is 20 m² and its bottom is 4 m long. How tall is it?", einheit: "m", wert: 5, ok: "4 × 5 = 20, so h = 5 m. The sail is just as tall. Check: ½ × 4 × 5 = 10. That is right.", dann: () => { $("segel-heft").hidden = false; bewegung($("w2"), 1500, t => boot({ doppelt: 1, h: t > 500 ? "h = 5 m" : "h = ?" })); },
    sonst: "4 times what number is 20?", hilfen: ["Base times height is 20. The base is 4.", "4 × h = 20. The opposite of multiplying is dividing.", "20 ÷ 4 = 5."], fehler: [{ wert: 80, text: "You multiplied. But you already know the area. Work backward." }, { wert: 2.5, text: "You worked out 10 ÷ 4. But the rectangle is 20 m²." }, { wert: 16, text: "You worked out 20 − 4. But base and height are multiplied." }] }]);
heft("heft-r", [["Write down the formula and plug in what you know.", "10 m² = 4 m × h ÷ 2"], ["The ½ has to go. Multiply both sides of the equation by 2.", "20 m² = 4 m × h"], ["The “4 m” has to go. Divide both sides of the equation by 4 m.", "20 m² ÷ 4 m = h"], ["Work it out.", "h = 5 m"]]);
function fahne(h = "1 m", A = "?") {
  const { add, P, H } = feld($("w3"), [[0, 0], [100, 60]], { b: 440, h: 270, oben: 36, unten: 40 }); $("w3").insertBefore(el("rect", { width: 720, height: H, fill: "#cdeafc" }), null); const o = P([0, 60]), u = P([0, 0]);
  add(linie([o[0], 14], [o[0], H], { stroke: "#7a4b2a", "stroke-width": 14 })); flaeche(add, [[0, 0], [0, 60], [100, 30]].map(P), "#f7cf5a", 1, "#24221f"); kante(add, u, o, BLAU, 9);
  hoehe(add, P([100, 30]), P([0, 30]), o, null); add(schrift([P([38, 30])[0], P([38, 30])[1] - 22], h, "t-hd")); add(schrift([o[0] - 18, P([0, 30])[1]], "60 cm", "t-gross", "end")); if (A) add(schrift([P([36, 30])[0], P([36, 30])[1] + 24], A, "t-fl"));
}
fahne();
frag($("a-w3"), { frage: "What is the area of the flag?", einheit: "cm²", wert: 3000, tol: .5, ok: "1 m = 100 cm. A = ½ × 60 cm × 100 cm = 3,000 cm². Both lengths need the same unit before you multiply.", dann: () => bewegung($("w3"), 1700, t => fahne(t > 400 ? "100 cm" : "1 m", t > 1200 ? "3,000 cm²" : "?")),
  sonst: "First change 1 m to centimeters. The flag is a triangle: A = ½bh.", hilfen: ["1 m is 100 cm. The 60 cm is already fine.", "The base is 60 cm and the height is 100 cm: 60 × 100 = 6,000.", "The triangle is half of that: 6,000 ÷ 2 = 3,000."],
  fehler: [{ wert: 6000, text: "60 × 100 is the whole rectangle. The flag is half of it." }, { wert: 30, text: "You used 1. But that is in meters. How many centimeters is it?" }, { wert: 60, text: "You worked out 60 × 1. But the 1 is in meters. Change it to centimeters, and take half at the end." }, { wert: .3, tol: .001, text: "0.3 m² is also right. But this question asks for cm²." }, { wert: 300, text: "1 m is more than 10 cm. Think of a meterstick." }, { wert: 160, text: "You added. To find the area you have to multiply." }] });
const PLAN = [["D", true], ["H", true], ["T", true], ["P", false], ["D", false]], SCHRAEG = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13]], WINKEL = [0, 20, 90, 160, 180, 200, 270, 335];
let richtig = 0, nr = 0, zuletzt = "";
const ganzzahl = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const trifft = (p, q, k) => { let u = 0, v = 1; for (const [a, d, lo, hi] of [[p[0], q[0] - p[0], k.x, k.x + k.width], [p[1], q[1] - p[1], k.y, k.y + k.height]]) { if (Math.abs(d) < 1e-9) { if (a < lo || a > hi) return false; continue; } const s = [(lo - a) / d, (hi - a) / d].sort((x, y) => x - y); u = Math.max(u, s[0]); v = Math.min(v, s[1]); } return u < v; };
const innen = (p, ps) => ps.reduce((da, a, i) => { const b = ps[(i + 1) % ps.length]; return (a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0] ? !da : da; }, false);
function uebBild(f, { A = "?", w = "?", paar = null, ganz = false } = {}) {
  const { art, g, h, v, s, a, c, dreh, form, aussen, bunt, e } = f, S = form === "T" ? [[0, 0], [a, 0], [v + c, h], [v, h]] : form === "P" ? [[0, 0], [g, 0], [g + v, h], [v, h]] : [[0, 0], [g, 0], [aussen ? g + v : v, h]], Z = bunt ? zwilling(S, 180) : [];
  const top = form === "D" ? S[2] : S[3], fuss = [top[0], 0], svg = $("s7"), { add, P, H } = feld(svg, [...S, ...Z, fuss], { dreh, b: bunt ? 520 : 430, h: 270, oben: 58, unten: 100 }), M = P([S.reduce((x, p) => x + p[0], 0) / S.length, h / 2]), z = n => zahl(n) + "\u00a0" + e, B = S.map(P), kanten = B.map((p, i) => [p, B[(i + 1) % B.length]]);
  if (bunt) add(vieleck(Z.map(P), { fill: ganz ? ORANGE : "none", "fill-opacity": .3, stroke: GRAU, "stroke-width": 4, "stroke-dasharray": "11 9" }));
  flaeche(add, B); if (aussen) { add(linie(P([g, 0]), P(fuss), { stroke: TEXT, "stroke-width": 3, "stroke-dasharray": "9 8" })); kanten.push([P([g, 0]), P(fuss)]); }
  kanten.push([P(top), P(fuss)]); const rechts = form === "D" && !aussen && g - v < v;
  hoehe(add, P(top), P(fuss), P(aussen || rechts ? [fuss[0] - 1, 0] : [fuss[0] + 1, 0]), art === "H" ? w : z(h), { seit: aussen ? -1 : 1, bei: form === "D" && !aussen ? .36 : .5 });
  kante(add, P([0, 0]), P(S[1]), BLAU); const gt = art === "G" ? w : z(form === "T" ? a : g); if (gt) neben(add, P([0, 0]), P(S[1]), gt, M, "t-gross"); if (form === "T") { kante(add, P(S[2]), P(S[3]), LILA); neben(add, P(S[2]), P(S[3]), z(c), M, "t-z"); }
  let klar = true;
  if (s && aussen) {
    let p = P(S[1]), q = P(top); if (q[0] < p[0]) [p, q] = [q, p]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]), r = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; let n = [-r[1], r[0]]; const o = mitte(p, q); if ((M[0] - o[0]) * n[0] + (M[1] - o[1]) * n[1] < 0) n = n.map(x => -x);
    const m = [o[0] + n[0] * 26, o[1] + n[1] * 26], t = add(schrift(m, z(s))), b = t.getBBox(); t.setAttribute("transform", `rotate(${Math.atan2(r[1], r[0]) * 180 / Math.PI} ${m[0]} ${m[1]})`);
    klar = [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([x, y]) => innen([m[0] + r[0] * x * b.width / 2 - r[1] * y * 14, m[1] + r[1] * x * b.width / 2 + r[0] * y * 14], B)); }
  else if (s) neben(add, P(S[0]), P(top), z(s), P([Math.max(v, g || a), 0]), "", 22);
  const texte = [...svg.querySelectorAll("text")], frei = texte.every(t => t.hasAttribute("transform") || !kanten.some(([p, q]) => trifft(p, q, rand(t, -5))));
  if (paar) { const m = P(mitte(S[1], S[2])), t = schrift(m, paar); add(t); const k = rand(t, 0), b = Math.max(k.width + 22, 46); svg.insertBefore(el("rect", { x: m[0] - b / 2, y: m[1] - 23, width: b, height: 46, rx: 23, fill: "var(--papier)", stroke: TEXT, "stroke-width": 3 }), t);
    if (texte.some(x => { const q = rand(x, 2); return q.x < m[0] + b / 2 && m[0] - b / 2 < q.x + q.width && q.y < m[1] + 23 && m[1] - 23 < q.y + q.height; }) || trifft(P(top), P(fuss), { x: m[0] - b / 2, y: m[1] - 23, width: b, height: 46 })) klar = false; }
  let eng = zuEng(svg);
  if (A) {
    const t = add(schrift([0, 0], fest(A), "t-fl")), b = t.getBBox(), belegt = [...svg.querySelectorAll("text")].filter(x => x !== t).map(x => rand(x, x.textContent === paar ? 16 : 6)); let best = null, weit = 0; const xs = B.map(p => p[0]), ys = B.map(p => p[1]);
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 8) for (let y = Math.min(...ys); y < Math.max(...ys); y += 8) { if (!innen([x, y], B)) continue;
      let r = 0; for (; r <= 60; r += 5) { const k = { x: x - b.width / 2 - r, y: y - b.height / 2 - r, width: b.width + 2 * r, height: b.height + 2 * r }; if (kanten.some(([p, q]) => trifft(p, q, k)) || belegt.some(q => k.x < q.x + q.width && q.x < k.x + k.width && k.y < q.y + q.height && q.y < k.y + k.height)) break; } if (r > weit) { weit = r; best = [x, y]; } }
    if (!best) { best = [360, H - 26]; t.textContent = fest(`${{ D: "Triangle", P: "Parallelogram", T: "Trapezoid" }[form]}: ${A}`); } t.setAttribute("x", best[0]); t.setAttribute("y", best[1]); }
  return klar && frei && !eng && !zuEng(svg);
}
const rand = (t, r) => { const b = t.getBBox(); return { x: b.x - r, y: b.y - r, width: b.width + 2 * r, height: b.height + 2 * r }; };
function ueben() {
  const [art, gefuehrt] = PLAN[nr] || [wuerfel(["D", "P", "T", "T", "H", "G"]), false], svg = $("s7"), e = wuerfel(["cm", "m"]), q = e + "²"; let f, neu, A; nr++;
  for (let k = 0; k < 4000; k++) {
    const form = art === "H" || art === "G" ? gefuehrt ? "D" : wuerfel(["D", "P"]) : art, mitS = gefuehrt ? false : Math.random() < .7, [v, h, s] = mitS ? wuerfel(SCHRAEG) : [ganzzahl(1, 6), ganzzahl(3, 10), 0], aussen = form === "D" && !gefuehrt && Math.random() < .35;
    f = { art, form, v, h, s, aussen, e, dreh: gefuehrt ? 0 : wuerfel(WINKEL), bunt: gefuehrt };
    if (form === "T") { f.c = ganzzahl(3, gefuehrt ? 6 : 9); f.a = ganzzahl(f.c + 2, gefuehrt ? 11 : 16); if (v + f.c > f.a || (f.a + f.c) % 2 || f.c === h || f.a === h) continue; } else { f.g = ganzzahl(4, 16); if ((!aussen && v >= f.g) || (form === "P" && f.g - v < 2) || f.g === h || f.g === s || (form === "D" && f.g * h % 2)) continue; }
    const br = form === "T" ? f.a : form === "P" || aussen ? f.g + v : f.g; if (br / h > 2.8 || br / h < .7 || (form !== "D" && f.g - v < 2)) continue;
    if (form === "D" && !aussen && (v < 1 || f.g - v < 1)) continue;
    A = form === "T" ? (f.a + f.c) / 2 * h : form === "P" ? f.g * h : f.g * h / 2; if (A === (form === "T" ? f.a * f.c : form === "D" ? f.g + h : 2 * (f.g + s))) continue; neu = art + br + "-" + h; if (neu === zuletzt) continue;
    const gut = art === "H" || art === "G"; if ((!gefuehrt || uebBild(f, { A: gut ? `${A} ${q}` : null, w: null, paar: "?", ganz: true })) && uebBild(f, gut ? { A: `${A} ${q}`, paar: gefuehrt ? `${2 * A} ${q}` : null } : {}) && uebBild(f, { A: `${A} ${q}`, w: `${art === "G" ? f.g : h} ${e}`, paar: gefuehrt && gut ? `${2 * A} ${q}` : null })) break;
  }
  zuletzt = neu; const { form, g, h, s, a, c } = f, NAME = { D: "Triangle", P: "Parallelogram", T: "Trapezoid" }[form], x = art === "G" ? h : g, was = art === "G" ? "base" : "height", dop = form === "D" ? 2 * A : A, L2 = art === "G" ? g : h;
  const geg = art === "H" || art === "G" ? `This ${NAME} has an area of ${A} ${q}. ` : `This is a ${NAME}.` + (form === "T" ? " The blue side and the purple side are parallel." : ""), rueck = art === "H" || art === "G", vorher = gefuehrt ? { A: rueck ? `${A} ${q}` : null, w: null, paar: "?", ganz: true } : { A: rueck ? `${A} ${q}` : "?" };
  uebBild(f, vorher); $("ueb-gegeben").textContent = fest(geg); svg.setAttribute("aria-label", fest(`${geg} ${form === "T" ? `The parallel sides are ${a} and ${c} long.` : art === "G" ? "Find the base." : `The base is ${g} long.`} ${art === "H" ? "Find the height." : `The height is ${h}.`}${s ? ` A slanted side is ${s} long.` : ""}`)); $("ueb-neu").classList.remove("haupt");
  const merk = (t, bild) => () => { uebBild(f, bild); $("ueb-gegeben").innerHTML = `${fest(geg)} <strong>${fest(t)}</strong>`; }, schief = s ? ` The ${s} ${e} is a slanted side, so you don’t need it.` : "", ganz = { wert: g + h, text: "You added. To find the area you have to multiply." }; let liste;
  if (art === "D") liste = [...(gefuehrt ? [{ frage: "The yellow triangle and the dashed triangle are identical. What is the area of the whole parallelogram?", einheit: q, wert: g * h, nach: merk(`Together, the two triangles have an area of ${g * h} ${q}.`, {}), sonst: "Base times height.", hilfen: [`The base is ${g} ${e} and the height is ${h} ${e}.`, `${g} × ${h} = ${g * h}.`], fehler: [ganz] }] : []),
    { frage: "What is the area of the triangle?", einheit: q, wert: A, ok: `A = ½bh = ½ × ${g} × ${h} = ${A}.${schief}`, sonst: "Look for the right angle. That is where the base and the height meet. Take half at the end.", hilfen: [`The base is ${g} ${e} and the height is ${h} ${e}.${schief}`, `${g} × ${h} = ${g * h}. That is two triangles.`, `One triangle is half: ${g * h} ÷ 2 = ${A}.`],
      fehler: [{ wert: g * h, text: `${g} × ${h} is the whole parallelogram. The triangle is half of it.` }, ...(s ? [{ wert: g * s / 2, text: `You used ${s} ${e}. That is the slanted side. The height is at a right angle to the base.` }, { wert: g * s, text: `You worked out ${g} × ${s}. That is the slanted side. Use the height, and take half at the end.` }, { wert: h * s / 2, text: `The ${s} ${e} is not the base. Which side is at a right angle to the height?` }] : []), ganz] }];
  else if (art === "P") liste = [{ frage: "What is the area of the parallelogram?", einheit: q, wert: A, ok: `A = bh = ${g} × ${h} = ${A}.${schief}`, sonst: "Look for the right angle. That is where the base and the height meet.", hilfen: [`The base is ${g} ${e} and the height is ${h} ${e}.${schief}`, `A = bh = ${g} × ${h} = ${A}.`],
    fehler: [{ wert: g * h / 2, text: "You took half. But a parallelogram turns into a whole rectangle." }, ...(s ? [{ wert: g * s, text: `You used ${s} ${e}. That is the slanted side. The height is at a right angle to the base.` }, { wert: h * s, text: `The ${s} ${e} is not the base. Which side is at a right angle to the height?` }, { wert: 2 * (g + s), text: "That is the distance around the outside. The question asks for the area." }] : []), ganz] }];
  else if (art === "T") { const S2 = a + c; liste = [...(gefuehrt ? [{ frage: "The yellow trapezoid and the dashed trapezoid are identical. What is the area of the whole parallelogram?", einheit: q, wert: 2 * A, nach: merk(`Together, the two trapezoids have an area of ${2 * A} ${q}.`, {}), sonst: "How long is the bottom of the parallelogram? b₁ and b₂ sit end to end there.", hilfen: [`Along the bottom, b₁ and b₂ sit end to end: ${a} + ${c} = ${S2}.`, `Multiply by the height: ${S2} × ${h} = ${2 * A}.`],
      fehler: [{ wert: a * h, text: `You worked out ${a} × ${h}. But the bottom also has the side b₂ of the second trapezoid.` }, { wert: S2, text: "That is the length of the bottom of the parallelogram. Now you still need the height." }, { wert: 2 * a * h, text: "The second trapezoid is upside down. Its b₂ is on the bottom." }] }] : []),
    { frage: "What is the area of the trapezoid?", einheit: q, wert: A, ok: `A = ½(b₁ + b₂)h = ½ × (${a} + ${c}) × ${h} = ${A}.${schief}`, sonst: "Add the parallel sides, then multiply by the height and take half.", hilfen: [`The parallel sides are ${a} ${e} and ${c} ${e}, and the height is ${h} ${e}.${schief}`, `${a} + ${c} = ${S2}. And ${S2} × ${h} = ${2 * A}. That is two trapezoids.`, `One of them is half: ${2 * A} ÷ 2 = ${A}.`],
      fehler: [{ wert: 2 * A, text: "That is twice as much. Did you forget to take half?" }, { wert: a * h, text: `That would be a rectangle with a length of ${a} ${e}. But the other parallel side is shorter.` }, { wert: c * h, text: `That would be a rectangle with a length of ${c} ${e}. But the other parallel side is longer.` }, { wert: a * c, text: "You multiplied the parallel sides. Add them instead." }, { wert: a + c * h / 2, text: "Parentheses come first: add b₁ and b₂ before anything else." }, { wert: S2, text: "That is the two parallel sides added together. Now multiply by the height and take half." }, ...(s ? [{ wert: S2 * s / 2, text: `You used ${s} ${e}. That is the slanted side. The height is at a right angle to the parallel sides.` }] : [])] }]; }
  else { const zwei = [`${A} × 2 = ${dop}. That is the area of two of these triangles, a parallelogram.`]; liste = [...(gefuehrt ? [{ frage: "The yellow triangle and the dashed triangle are identical. What is the area of the whole parallelogram?", einheit: q, wert: dop, nach: merk(`Together, the two triangles have an area of ${dop} ${q}.`, { A: `${A} ${q}`, paar: `${dop} ${q}` }), sonst: `One triangle has an area of ${A} ${q}. How much is two?`, hilfen: [`One triangle has an area of ${A} ${q}.`, `2 × ${A} = ${dop}.`], fehler: [{ wert: A / 2, text: "You took half. But two triangles are bigger than one." }, { wert: A * x, text: `You worked out ${A} × ${x}. But ${A} ${q} is already the area of one triangle.` }] }] : []),
    { frage: `What is the ${was}?`.replace("long is the height", "tall is the height"), einheit: e, wert: L2, ok: `${form === "D" ? `${A} × 2 = ${dop}, and ` : ""}${dop} ÷ ${x} = ${L2}.${schief}`, sonst: "You already know the area. Work backward.", hilfen: [...(form === "D" ? zwei : []), `Base times height is ${dop}. ${art === "G" ? "The height" : "The base"} is ${x} ${e}.${schief}`, `${dop} ÷ ${x} = ${L2}.`],
      fehler: [...(form === "D" ? [{ wert: A / x, text: `You worked out ${A} ÷ ${x}. But ${A} ${q} is only one triangle. Multiply by 2 first.` }, { wert: A / 2 / x, text: "You took half. To work backward you have to double." }] : [{ wert: 2 * A / x, text: "You doubled. You only need that for a triangle." }]), { wert: A * x, text: "You multiplied. But you already know the area. Work backward." }, { wert: A - x, text: "You subtracted. But base and height are multiplied. The opposite is dividing." }, ...(s ? [{ wert: dop / s, text: `You divided by ${s}. That is the slanted side.` }] : [])] }]; }
  const ende = liste[liste.length - 1]; ende.offen = true;
  ende.dann = (versuche, stufe) => { uebBild(f, { A: `${A} ${q}`, w: `${L2} ${e}`, paar: gefuehrt && rueck ? `${dop} ${q}` : null });
    if (stufe >= ende.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); };
  schritte($("a-ueben"), liste);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => +$("a-ueben").dataset.soll;
function giebel(svg, { t = null, A = null } = {}) {
  const { add, P, H } = feld(svg, [[0, 0], [8, 3]], { b: 480, h: 240, oben: 40, unten: 110 }); svg.insertBefore(el("rect", { width: 720, height: H, fill: "#cdeafc" }), null); const u = P([0, 0])[1];
  add(el("rect", { x: P([0, 0])[0], y: u, width: P([8, 0])[0] - P([0, 0])[0], height: H - u, fill: "#f3e3c3" })); flaeche(add, [[0, 0], [8, 0], [4, 3]].map(P), "#e0b27a", 1, "#8a6a3e");
  const r = hoehe(add, P([4, 3]), P([4, 0]), P([8, 0]), "3 m"); neben(add, P([0, 0]), P([4, 3]), "5 m", P([4, 0])); mass(add, P([0, 0]), P([8, 0]), "8 m", [0, 24], "t-gross", BLAU); if (t !== null) { blinkt(r.e, t, 300); blinkt(r.e, t, 1300); } if (A) add(schrift(P([2.75, .6]), A));
}
giebel($("e1")); giebel($("e2"));
erwisch([["The gable is a triangle. The base is at the bottom: b = 8 m", "This line is correct. The gable is 8 m wide at the bottom."], ["The height is h = 5 m", null], ["g × h = 8 × 5 = 40", "That is wrong, yes. But there is a mistake in an earlier line."], ["Half of that: A = 20 m²", "The answer is wrong, yes. But there is a mistake in an earlier line."]].map(z => z.map(x => x && fest(x))),
  { richtig: { 2: fest("The height is h = 3 m"), 3: fest("g × h = 8 × 3 = 24"), 4: "" }, tipp: "Look for the right angle in the picture.", ok: fest("5 m is the slanted edge of the roof. The height is at a right angle to the base. It is blinking in the picture.") });
$("zeilen").querySelectorAll("button")[1].addEventListener("click", ev => { const b = ev.currentTarget; if (!b.dataset.lief) { b.dataset.lief = 1; bewegung($("e1"), 2300, t => giebel($("e1"), { t })); } });
frag($("a-erwisch"), { frage: "What is the area of the gable?", einheit: "m²", wert: 12, dann: () => giebel($("e2"), { A: "12 m²" }), ok: "b = 8 m and h = 3 m. A = ½ × 8 × 3 = 12.",
  fehler: [{ wert: 20, text: "The professor also got 20 m². He used the slanted edge of the roof. Where is the height?" }, { wert: 24, text: "8 × 3 is the whole rectangle. The triangle is half of it." }, { wert: 40, text: "You worked out 8 × 5. But 5 m is the slanted edge of the roof. And you still need to take half at the end." }, { wert: 7.5, text: "You worked out ½ × 5 × 3. But the base is at the bottom." }, { wert: 6, text: "That is only one half of the gable. The base goes all the way across." }],
  sonst: "Look for the right angle. That is where the base and the height meet.", hilfen: ["The base is 8 m and the height is 3 m. You don’t need the 5 m.", "8 × 3 = 24.", "The triangle is half: 24 ÷ 2 = 12."] });
const XT = { a: "12 m", c: "6 m", h: "4 m", s: "5 m" }; rasen($("x1"), { text: XT });
function wohnzimmer() {
  const svg = $("szene-ende").appendChild(el("svg", { viewBox: "0 0 720 430", role: "img", "aria-label": "Professor Thumb’s living room. The whole floor is covered with grass. He is standing next to the sofa and watering it." })), add = e => (svg.append(e), e);
  add(el("rect", { width: 720, height: 290, fill: "#f6e6cf" })); add(el("rect", { y: 280, width: 720, height: 12, fill: "#c9a878" })); add(el("rect", { y: 292, width: 720, height: 138, fill: GRAS }));
  for (let i = 0; i < 70; i++) { const x = (i * 97) % 715 + 3, y = 306 + (i * 53) % 118; add(weg(`M${x} ${y}l-4-12M${x} ${y}l1-15M${x} ${y}l6-11`, { stroke: GRASD, "stroke-width": 3 })); }
  add(el("rect", { x: 70, y: 40, width: 150, height: 120, fill: "#cdeafc", stroke: "#8a6a3e", "stroke-width": 9 })); add(el("rect", { x: 138, y: 128, width: 12, height: 22, fill: "#7a4b2a" })); add(el("path", { d: "M104 132L144 66L184 132Z", fill: "#2f7d46" }));
  add(el("rect", { x: 40, y: 205, width: 270, height: 95, rx: 22, fill: "#8a1660" })); add(el("rect", { x: 30, y: 260, width: 290, height: 72, rx: 16, fill: "#a52a78" })); for (const x of [22, 292]) add(el("rect", { x, y: 238, width: 36, height: 94, rx: 14, fill: "#74104f" }));
  for (const x of [48, 292]) add(el("rect", { x, y: 328, width: 12, height: 22, fill: "#5a3a20" }));
  const p = profBei(svg, 590, 408, 1, 0, 1.75, ["steht", { arm: [107, 107], hand: "faust", gesicht: "stolz" }]);
  add(weg("M508 206q-20-30-46 0", { stroke: "#1259a8", "stroke-width": 8 })); add(el("path", { d: "M452 206H512L506 258H458Z", fill: "#3f86c9", stroke: "#1259a8", "stroke-width": 4 })); add(weg("M456 240L416 214", { stroke: "#1259a8", "stroke-width": 11 })); add(weg("M408 226L424 204", { stroke: "#1259a8", "stroke-width": 8 }));
  for (const [x, y] of [[404, 238], [396, 262], [408, 278], [388, 300], [402, 318], [380, 336]]) { const d = add(el("circle", { cx: x, cy: y, r: 5, fill: "#4a9ad0" })); if (!ruhig) d.animate([{ transform: "translateY(-12px)", opacity: 1 }, { transform: "translateY(26px)", opacity: .2 }], { duration: 700, iterations: 14 }); }
  spricht($("blase-ende"), fest("“The rest is in the living room. 6 m by 4 m: it was a perfect fit.”"));
}
frag($("a-ende"), { frage: "How much sod does he really need?", einheit: "m²", wert: 36, ok: "b₁ = 12 m, b₂ = 6 m, h = 4 m. A = ½ × (12 + 6) × 4 = 72 ÷ 2 = 36. He bought 60 m². 60 − 36 = 24, so 24 m² is left over.",
  dann: () => { $("ende-merke").hidden = false; wohnzimmer(); bewegung($("x1"), 3800, t => rasen($("x1"), { text: XT, bahnen: 4 * Math.min(Math.max((t - 400) / 2800, 0), 1), ergebnis: t > 3300 ? "36 m²" : null })); },
  fehler: [{ wert: 60, text: "The professor got 60 m² by using the slanted edge. The shape is a trapezoid. What is its height?" }, { wert: 72, text: "That is twice as much as it should be. Did you forget to take half?" }, { wert: 48, text: "You worked out 12 × 4. But the top of the shape is only 6 m long." }, { wert: 24, text: "You worked out 6 × 4. But the bottom of the shape is 12 m long." }, { wert: 45, text: "You used the slanted edge. The height is at a right angle to the parallel sides." }, { wert: 18, text: "18 m is the two parallel sides added together. Now multiply by the height and take half." }],
  sonst: "What shape is this? Which two sides are parallel?", hilfen: ["The shape is a trapezoid: b₁ = 12 m, b₂ = 6 m, h = 4 m. You don’t need the 5 m.", "12 + 6 = 18. And 18 × 4 = 72.", "Take half of that: 72 ÷ 2 = 36."] });
nachAntwort("a-p5", { satz: "“I don’t need the 5 m? That was the hardest one to measure.”" });
nachHilfe("a-d5", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“8 m² too much. Good thing it wasn’t sod this time.”" });
starten();

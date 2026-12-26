/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const SEITE = "var(--klein)", FLAECHE = "var(--gross)", LILA = "var(--z)";
const GRAS = "#79b356", GRAS2 = "#5f9a40", MATSCH = "#8f6644", MATSCH2 = "#7a5436";
const leeren = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const rechteck = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };
const fragt = t => /\?|^x/.test(t);
const imBild = (p, t, anker = "middle", farbe = "#24221f") => { const e = schrift(p, t, "", anker); e.style.fill = farbe; e.style.stroke = "#fff"; return e; };
function mass(add, p, q, t, { farbe = null, garten = false } = {}) {
  const w = p[1] === q[1], f = garten ? "#24221f" : farbe || (fragt(t) ? LILA : SEITE), s = { stroke: f, "stroke-width": 4 };
  add(linie(p, q, s)); for (const r of [p, q]) add(w ? linie([r[0], r[1] - 9], [r[0], r[1] + 9], s) : linie([r[0] - 9, r[1]], [r[0] + 9, r[1]], s));
  const o = w ? [(p[0] + q[0]) / 2, p[1] + 32] : [p[0] - 16, (p[1] + q[1]) / 2], e = garten ? imBild(o, t, w ? "middle" : "end") : schrift(o, t, fragt(t) ? "t-z" : "t-klein", w ? "middle" : "end");
  return add(e);
}
function gitter(add, x, y, b, h, spalten, reihen, farbe = FLAECHE, w = 2) {
  for (let i = 1; i < spalten; i++) add(linie([x + b * i / spalten, y], [x + b * i / spalten, y + h], { stroke: farbe, "stroke-width": w, opacity: .75 }));
  for (let i = 1; i < reihen; i++) add(linie([x, y + h * i / reihen], [x + b, y + h * i / reihen], { stroke: farbe, "stroke-width": w, opacity: .75 }));
}
function quadrat(svg, { fl = "", s = "", n = 0, g = 270, x = 360 - g / 2, zaun = null, blinken = 0 } = {}) {
  const y = 22, add = leeren(svg, y + g + (s ? 66 : 22));
  const e = add(rechteck(x, y, g, g, { fill: FLAECHE, "fill-opacity": .18, stroke: zaun === null ? FLAECHE : "#a5692f", "stroke-width": zaun === null ? 4 : 9 }));
  if (n) gitter(add, x, y, g, g, n, n);
  const f = fl && add(gross(schrift([x + g / 2, y + g / 2], fl, fragt(fl) ? "t-z" : "t-gross"))), m = s && mass(add, [x, y + g + 20], [x + g, y + g + 20], s);
  if (zaun) { add(schrift([x + g + 24, y + g / 2 - 20], "all around", "", "start")); add(schrift([x + g + 24, y + g / 2 + 22], zaun, fragt(zaun) ? "t-z" : "t-klein", "start")); }
  return { add, x, y, g, feld: e, text: f, mass: m };
}
const TIEF = Y => 1 / (1 + .0337 * Y), ORT = (X, Y) => [360 + (X - 6.25) * 43.2 * TIEF(Y), -404 + 844 * TIEF(Y)];
function garten(svg, { s = 12.5, ab = [0, 0], seil = 1, ganz = false }) {
  const add = leeren(svg, 490), P = (x, y) => ORT(x + ab[0], y + ab[1]);
  add(rechteck(0, 0, 720, 150, { fill: "#cdeafc" })); add(el("circle", { cx: 560, cy: 50, r: 26, fill: "#ffd23f" }));
  for (let i = 0; i < 13; i++) add(el("ellipse", { cx: i * 60, cy: 142, rx: 44, ry: 34 + (i * 7) % 11, fill: i % 2 ? "#3f8a48" : "#4a9852" }));
  add(rechteck(0, 150, 720, 340, { fill: MATSCH }));
  for (const [x, y, r] of [[60, 190, 30], [660, 215, 38], [40, 330, 34], [690, 380, 30], [300, 215, 36], [480, 260, 44], [220, 280, 40], [400, 330, 34]]) add(el("ellipse", { cx: x, cy: y, rx: r, ry: r * .25, fill: MATSCH2 }));
  if (ganz) { add(el("polygon", { points: punkte([P(0, 0), P(s, 0), P(s, s), P(0, s)]), fill: GRAS })); for (let i = 1; i < s; i++) add(linie(P(0, i), P(s, i), { stroke: GRAS2, "stroke-width": 2 })); }
  const E = [P(0, 0), P(s, 0), P(s, s), P(0, s)];
  if (seil) for (let i = 0; i < 4; i++) { const u = Math.min(1, Math.max(0, seil * 4 - i)); if (u) add(linie(E[i], misch(E[i], E[(i + 1) % 4], u), { stroke: "#fff6c9", "stroke-width": 4 })); add(linie(E[i], [E[i][0], E[i][1] - 20], { stroke: "#f7c600", "stroke-width": 7 })); }
  return P;
}
function figur(svg, wie = "steht") { const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(wie); svg.append(g); return g; }
const stelle = (g, p, gr, blick = 1, tiefer = 0) => g.setAttribute("transform", `translate(${p[0]} ${p[1] + tiefer}) scale(${gr * blick} ${gr})`);
const FILMTEXT = "Professor Thumb stands in the mud next to a roll of grass, 50 square meters in size and 1 meter wide. He asks himself: how long is one side if the grass becomes a square? He counts four sides and works out 50 divided by 4 equals 12.5 meters. He lays four strips, each 12.5 meters long and 1 meter wide. They cover only the edge. In the middle there is mud. There he sits happily in a deck chair, drinks juice and sinks in up to his chest. 50 divided by 4 is crossed out. At the end he asks: how long is one side if the whole square is grass?";
function szeneFertig() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "The square is smaller and completely covered with grass. Professor Thumb stands next to it, with only a sock on one foot. There is a bump under the grass, and the tip of a shoe peeks out." })), ab = [2.6, 1.6], s = Math.sqrt(50);
  const P = garten(svg, { s, ab, ganz: true }), v = P(s / 2, 0), b = P(5.2, .35);
  svg.append(imBild([v[0], v[1] + 30], "≈ 7.07 m"));
  svg.append(el("path", { d: `M${b[0] - 24} ${b[1] + 14}l-13 0q-5 -11 13 -12z`, fill: "#3a2a1f" }), el("path", { d: `M${b[0] - 30} ${b[1] + 14}q8 -25 34 -23q24 1 30 23z`, fill: GRAS, stroke: GRAS2, "stroke-width": 3 }));
  const p = figur(svg, "verlegen"); p.querySelector(".bein1").lastElementChild.remove(); stelle(p, ORT(11.2, 2.4), .72);
  $("blase-ende").textContent = "Professor Thumb: “The grass fits exactly. Only my shoe is under it.”"; $("blase-ende").hidden = false;
}
function draufsicht(svg, s) {
  const add = leeren(svg, 470), m = 31, x = 206, u = 412, voll = Math.min(s, 50 / s), rest = Math.round(4 * Math.max(0, 50 - s * s)) / 4;
  add(rechteck(0, 0, 720, 470, { fill: MATSCH })); for (const [a, b, r] of [[60, 60, 34], [600, 120, 50], [560, 330, 40], [300, 60, 46], [430, 150, 38], [40, 440, 34]]) add(el("ellipse", { cx: a, cy: b, rx: r, ry: r * .4, fill: MATSCH2 }));
  add(rechteck(x, u - voll * m, s * m, voll * m, { fill: GRAS })); for (let i = 1; i < voll; i++) add(linie([x, u - i * m], [x + s * m, u - i * m], { stroke: GRAS2, "stroke-width": 2 }));
  add(rechteck(x, u - s * m, s * m, s * m, { fill: "none", stroke: "#fff6c9", "stroke-width": 5 }));
  for (let i = 0; i < rest; i++) { const h = Math.min(1, rest - i); add(rechteck(606 + i % 3 * 34, u - (Math.floor(i / 3)) * 34 - m * h, m, m * h, { fill: GRAS, stroke: GRAS2, "stroke-width": 2 })); }
  if (rest) add(imBild([622, 443], "Left over"));
  mass(add, [x, u + 16], [x + s * m, u + 16], zahl(s) + " m", { garten: true }).setAttribute("y", u + 38); add(imBild([x - 10, u - s * m / 2], zahl(s) + " m", "end"));
  const o = 176, k = el("clipPath", { id: "matsch-oben" }), g = el("g", { "clip-path": "url(#matsch-oben)" }); k.append(rechteck(590, 0, 130, o)); add(k); add(el("ellipse", { cx: 652, cy: o, rx: 40, ry: 9, fill: MATSCH2 })); add(g); stelle(figur(g, "verlegen"), [652, o], .6, 1, 23);
}
$("seite").oninput = () => {
  const s = +$("seite").value, t = $("seite-text"), genau = s === 7; draufsicht($("l1"), s);
  $("seite").setAttribute("aria-valuetext", zahl(s) + " meters"); t.classList.toggle("gut", genau);
  t.textContent = genau ? "7 m: The grass covers the whole square. A little bit is left over. You will find out later how to use every last piece." : s > 7 ? `${zahl(s)} m: There is not enough grass. Part of it stays mud.` : `${zahl(s)} m: There is enough grass. But a lot is left over. Can you go bigger?`;
  if (genau) fertigMit($("rasen-1"));
};
$("seite").oninput();
beimZeigen["rasen-1"] = einmal(filmBuehne($("rasen-1"), szeneFilm("wurzeln-1", FILMTEXT)));
function zaunRasen(svg, lauf = 0) {
  const add = leeren(svg, 372), g = 220, y = 80;
  add(schrift([190, 34], "Picture A")); add(schrift([540, 34], "Picture B"));
  add(rechteck(80, y, g, g, { fill: "none", stroke: "#a5692f", "stroke-width": 9 })); for (let i = 0; i <= 8; i++) for (const o of [y, y + g]) add(linie([80 + i * g / 8, o - 9], [80 + i * g / 8, o + 7], { stroke: "#a5692f", "stroke-width": 6 }));
  add(schrift([190, y + g / 2 - 20], "Fence")); add(schrift([190, y + g / 2 + 22], "50 m"));
  add(rechteck(430, y, g, g, { fill: GRAS })); add(imBild([540, y + g / 2 - 20], "Grass")); add(imBild([540, y + g / 2 + 22], "50 m²"));
  if (!lauf) return;
  const E = [[80, y + g], [80 + g, y + g], [80 + g, y], [80, y]], T = [[190, y + g + 36], [80 + g + 12, y + g / 2, "start"], [190, y + 32], [68, y + g / 2, "end"]];
  for (let i = 0; i < 4; i++) { const u = Math.min(1, lauf * 4 - i); if (u <= 0) break; add(linie(E[i], misch(E[i], E[(i + 1) % 4], u), { stroke: SEITE, "stroke-width": 9 })); if (u === 1) { const [a, b, k] = T[i]; add(schrift([a, b], i % 2 ? "12.5" : "12.5 m", "t-klein", k)); } }
}
zaunRasen($("l2"));
auswahl($("a-zaun"), { frage: "In which square is one side 50 ÷ 4 = 12.5 m long?", dann: () => bewegung($("l2"), 3400, t => zaunRasen($("l2"), Math.min(1, Math.max(0, t - 300) / 2800))), antworten: [
  ["In picture A", true, "The fence is split into 4 sides of equal length: 50 ÷ 4 = 12.5. The length all around is the perimeter. But the grass is inside. That is the area, and for it you need a different calculation."],
  ["In picture B", false, "Check it: with sides 12.5 m long, the square would have an area of 12.5 × 12.5 = 156.25 m². But picture B has only 50 m²."]] });
function dreiHochZwei(svg, an = null) {
  const add = leeren(svg, an === null ? 310 : 352), k = 76, y = 66;
  [[2, 190, "Picture A"], [3, 520, "Picture B"]].forEach(([n, m, t]) => { const x = m - n * k / 2; add(schrift([m, 32], t));
    for (let i = 0; i < 3 * n; i++) add(rechteck(x + i % n * k, y + Math.floor(i / n) * k, k, k, { fill: FLAECHE, "fill-opacity": n === 3 && an > i ? .5 : .12, stroke: FLAECHE, "stroke-width": 3 }));
    if (an !== null && (n === 2 || an >= 9)) add(schrift([m, y + 3 * k + 34], n === 2 ? "3 × 2 = 6" : "3² = 3 × 3 = 9", n === 2 ? "" : "t-gross")); });
}
dreiHochZwei($("q1"));
auswahl($("a-hoch"), { frage: "Which picture shows 3²?", dann: () => bewegung($("q1"), 2600, t => dreiHochZwei($("q1"), Math.floor(Math.max(0, t - 300) / 220))), antworten: [
  ["Picture A", false, "Picture A has 3 rows with 2 squares each. That is 3 × 2. We want 3 × 3."],
  ["Picture B", true, "3² means 3 × 3, which is 9. Not 3 × 2. The small squares form a square. That is why 9 is called a perfect square."]] });
function wachsen(svg, n, u = 1) {
  const add = leeren(svg, 330), g = Math.min(56, 290 / Math.max(n, 1)), x = 40, y = 310;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const neu = u > 0 && (i === n - 1 || j === n - 1); add(rechteck(x + i * g, y - (j + 1) * g, g, g, { fill: neu ? SEITE : FLAECHE, "fill-opacity": neu ? .18 + .3 * u : .25, stroke: FLAECHE, "stroke-width": n > 9 ? 1.5 : 2.5 })); }
  add(gross(schrift([530, 130], `${n} × ${n}`, "t-klein"))); add(gross(schrift([530, 200], `= ${n * n}`, "t-gross")));
}
wachsen($("q2"), 5, 0);
const LISTE15 = `<ul class="tab15">${Array.from({ length: 15 }, (_, i) => `<li>${i + 1}² = ${(i + 1) ** 2}</li>`).join("")}</ul>`;
(() => {
  const ziel = $("a-zahlen"), zahlen = [20, 36, 50, 144, 8, 64, 121, 90, 16], quad = n => Number.isInteger(Math.sqrt(n)), alle = zahlen.filter(quad).length; let da = 0;
  ziel.innerHTML = `<div class="aufgabe"><p>Tap all ${alle} perfect squares.</p><div class="felder"></div><button type="button" class="hilfe" data-symbol="lightbulb">Help me</button><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe");
  h.onclick = () => { aus.className = "antwort hinweis"; aus.innerHTML = `<p>Here are the first 15 perfect squares:</p>${LISTE15}`; inSicht(aus); };
  zahlen.forEach(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; box.querySelector(".felder").append(b);
    b.onclick = () => { if (b.className || box.classList.contains("geloest")) return; const w = Math.floor(Math.sqrt(n));
      if (!quad(n)) { b.className = "nein"; aus.className = "antwort hinweis"; aus.innerHTML = `<p>${n} is not a perfect square. ${w} × ${w} = ${w * w} is too small, and ${w + 1} × ${w + 1} = ${(w + 1) ** 2} is too big.</p>`; return inSicht(aus); }
      b.className = "ja"; b.innerHTML = `${n}<small>${w} × ${w}</small>`; da++;
      if (da < alle) { aus.className = "antwort ok"; aus.innerHTML = `<p>${n} = ${w} × ${w}. You have found ${da} of ${alle}.</p>`; return inSicht(aus); }
      box.classList.add("geloest"); h.hidden = true; aus.className = "antwort ok"; aus.innerHTML = `<div><p><strong>Correct.</strong> That’s all ${alle}. You should know these 15 when you see them:</p>${LISTE15}</div>`; geloest(ziel, aus); inSicht(aus);
      bewegung($("q2"), 7000, t => { const x = Math.min(14.99, Math.max(0, t - 300) / 440); wachsen($("q2"), 1 + Math.floor(x), t >= 7000 ? 0 : 1 - x % 1); }, 92); }; });
})();
const zurSeite = (svg, bild, s, zusatz = null) => t => {
  const q = quadrat(svg, { ...bild, s: " " }), m = q.mass, y = +m.getAttribute("y"); m.remove();
  const e = q.add(schrift([360, y], s, "t-klein")), l = q.add(linie([q.x, q.y + q.g], [q.x + q.g, q.y + q.g], { stroke: SEITE, "stroke-width": 7 }));
  nameFliegt(e, t, 300, [360, q.y + q.g / 2 + 40], [l]); zusatz && zusatz(q, t);
};
quadrat($("w1"), { fl: "36 m²", s: "?" });
aufgabe($("a-zimmer"), { frage: "How long is one side?", wert: 6, dann: () => bewegung($("w1"), 2300, zurSeite($("w1"), { fl: "36 m²" }, "√36 = 6, so 6 m")),
  ok: "6 × 6 = 36. You worked backward: you had the area and were looking for the side. This is called “taking the square root.” We write √36 = 6 and read it as “the square root of 36 is 6.”",
  fehler: [{ wert: 9, text: "You worked out 36 ÷ 4. That works if the distance all around is 36 m. But 36 m² is the area inside." }, { wert: 18, text: "You took half. 18 m times 18 m would be 324 m². We want a number that gives 36 when you multiply it by itself." }, { wert: 36, text: "36 m² is the area. We want the length of one side." }, { wert: 1296, text: "You worked out 36 × 36. We want the number that gives 36 when you multiply it by itself." }],
  sonst: "Check it: your number times itself has to equal 36.", hilfen: ["Area of a square: side times side. Both are the same length.", "Which number times itself gives 36? 5 × 5 = 25 is too small, and 7 × 7 = 49 is too big.", "6 × 6 = 36."] });
const hinZurueck = t => {
  const add = leeren($("w2"), 330), pf = (x1, x2, y, b, f) => { const r = x2 > x1 ? 1 : -1; add(el("path", { d: `M${x1} ${y}Q${(x1 + x2) / 2} ${y + b} ${x2} ${y}`, fill: "none", stroke: f, "stroke-width": 5, "stroke-linecap": "round" })); add(el("path", { d: `M${x2 - r * 18} ${y + (b < 0 ? -20 : 4)}L${x2} ${y}L${x2 - r * 22} ${y + (b < 0 ? -2 : 22)}`, fill: "none", stroke: f, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" })); };
  mass(add, [40, 165], [200, 165], "8 m"); add(schrift([120, 128], "Side", "t-klein"));
  add(rechteck(500, 85, 160, 160, { fill: FLAECHE, "fill-opacity": .18, stroke: FLAECHE, "stroke-width": 4 })); add(schrift([580, 145], "Area", "t-gross")); add(schrift([580, 185], "64 m²", "t-gross"));
  pf(220, 480, 120, -70, "var(--text)"); pf(480, 220, 220, 70, "var(--text)"); add(schrift([350, 40], "times itself")); 
  const zurueck = $("w2").querySelectorAll("path")[2], n = add(schrift([310, 300], "Square root", "t-z")), z = add(gross(schrift([436, 298], "√", "t-z"), 40));
  nameFliegt(n, t, 400, [350, 165], [zurueck]); nameFliegt(z, t, 1700, [350, 165], [zurueck]);
};
hinZurueck(1e6); beimZeigen["wurzel-2"] = einmal(() => bewegung($("w2"), 3400, hinZurueck, 92));
quadrat($("w3"), { fl: "?", s: "8 m" });
const achtMalAcht = t => {
  const q = quadrat($("w3"), { s: "8 m", fl: t < 900 ? "64 m²" : "" }), k = q.g / 2; if (t < 900) return;
  const u = i => weich(t, 900 + i * 700, 600), zeichne = (a, b, v, txt) => { if (!v) return; q.add(rechteck(q.x + a, q.y + b, k, k, { fill: FLAECHE, "fill-opacity": .3 * v, stroke: FLAECHE, "stroke-width": 4 })); if (v === 1 || txt) q.add(schrift([q.x + a + k / 2, q.y + b + k / 2], "16 m²", "t-gross")); };
  zeichne(0, k, 1, true); if (u(1)) zeichne(k * u(1), k, 1); if (u(2)) zeichne(0, k - k * u(2), 1); if (u(3)) zeichne(k, k - k * u(3), 1);
  if (t > 3600) { q.add(linie([q.x - 18, q.y + k], [q.x - 18, q.y + q.g], { stroke: SEITE, "stroke-width": 4 })); q.add(schrift([q.x - 32, q.y + k * 1.5], "4 m", "t-klein", "end")); }
};
aufgabe($("a-halb"), { frage: "What is the area of a square with sides 8 m long?", einheit: "m²", wert: 64, dann: () => bewegung($("w3"), 4000, achtMalAcht),
  ok: "8 × 8 = 64. That is much more than 16 m². So √16 is not 8. The right answer is √16 = 4 because 4 × 4 = 16. A square root is not the same as half.",
  fehler: [{ wert: 16, text: "You worked out 8 + 8 or 8 × 2. The area is side times side." }, { wert: 32, text: "32 m is the distance all around. The question asks for the area inside." }, { wert: 4, text: "4 m would be the right side for 16 m². But here we are checking the professor’s 8 m: how big will his square be?" }],
  sonst: "The area is side times side.", hilfen: ["The square is 8 m long and 8 m wide.", "Area: 8 × 8.", "8 × 8 = 64."] });
function rasenSieben(svg, { rest = "?", u = 0, unten = "7 m", rolle = false, gestrichelt = null, neben = "" }) {
  const add = leeren(svg, 420), m = 40, g = 7 * m, x = 150, y = 340;
  add(rechteck(0, 0, 720, 420, { fill: MATSCH })); for (const [a, b, r] of [[60, 60, 34], [640, 70, 40], [560, 370, 40], [60, 390, 34]]) add(el("ellipse", { cx: a, cy: b, rx: r, ry: r * .4, fill: MATSCH2 }));
  if (gestrichelt) { const G = gestrichelt * m; add(imBild([x + G / 2, y - G - 22], "Square made of 50 m²")); add(imBild([590, 322], "Edge drawn")); add(imBild([590, 358], "too wide")); add(rechteck(x, y - G, G, G, { fill: "none", stroke: "#fff6c9", "stroke-width": 4, "stroke-dasharray": "11 9" })); }
  add(rechteck(x, y - g, g, g, { fill: GRAS })); for (let i = 1; i < 7; i++) add(linie([x, y - i * m], [x + g, y - i * m], { stroke: GRAS2, "stroke-width": 2 }));
  if (rolle) { add(linie([545, 190], [605, 190], { stroke: GRAS2, "stroke-width": 44, "stroke-linecap": "butt" })); add(el("circle", { cx: 545, cy: 190, r: 22, fill: GRAS, stroke: GRAS2, "stroke-width": 5 })); add(el("path", { d: "M545 190m-9 0a9 9 0 1 1 9 9", fill: "none", stroke: GRAS2, "stroke-width": 4 })); }
  else {
    const a = [560, 170, m, m / 2], b = [560, 170 + m / 2, m, m / 2], z1 = [x + g, y - g, 14, g], z2 = [x, y - g - 14, g + 14, 14];
    for (const [von, nach] of [[a, z2], [b, z1]]) { const [X, Y, B, H] = misch(von, nach, u); add(rechteck(X, Y, B, H, { fill: "#a4dd77", stroke: u === 1 || !u ? "none" : GRAS2, "stroke-width": 2 })); }
  }
  if (u < .05 && rest) { add(imBild([580, 112], "Left over")); add(imBild([580, 246], rest, "middle", fragt(rest) ? "#8a1660" : "#24221f")); }
  const breit = (gestrichelt || 7) * m; if (gestrichelt && u === 0) add(imBild([x + g / 2, y - g / 2], "7 m by 7 m")); mass(add, [x, y + 16], [x + breit, y + 16], unten, { garten: true }); if (neben) add(imBild([x - 12, y - g / 2], neben, "end"));
  return add;
}
rasenSieben($("f1"), { rolle: true, neben: "7 m" });
aufgabe($("a-rest"), { frage: "How many square meters of grass are left over?", einheit: "m²", wert: 1, tol: .01, dann: () => rasenSieben($("f1"), { rest: "1 m²", neben: "7 m" }),
  ok: "7 × 7 = 49, and 50 − 49 = 1. With 8 m there is not enough grass: 8 × 8 = 64. So the side we want is between 7 m and 8 m.",
  fehler: [{ wert: 49, text: "49 m² is already in the square. How much of the 50 m² is left over?" }, { wert: 22, text: "You worked out 50 − 28. 28 m is the distance all around. Use the area inside." }, { wert: 43, text: "You worked out 50 − 7. First work out how much grass is in the square." }, { wert: 36, text: "You worked out 50 − 14. But 7² means 7 × 7." }],
  sonst: "How much grass is in the square? The rest is left over.", hilfen: ["First work out how much grass is in the square: 7 × 7.", "7 × 7 = 49. He bought 50 m².", "50 − 49 = 1."] });
function strahl(svg, { von, schritt, lo, hi, st, breite = 10 * schritt, fein = 0 }) {
  const add = leeren(svg, 252), X = v => 70 + (v - von) / breite * 580, y = 118, t = v => v.toFixed(st);
  add(linie([30, y], [690, y], { stroke: "var(--leise)", "stroke-width": 4 }));
  for (let i = 0; i <= 10; i++) { const x = X(von + i * schritt); if (x > 25 && x < 695) add(linie([x, y - 13], [x, y + 13], { stroke: "var(--text)", "stroke-width": 3 })); }
  if (fein) for (let i = 1; i < 10; i++) { const x = X(lo + i * (hi - lo) / 10); add(linie([x, y - 9], [x, y + 9], { stroke: "var(--text)", "stroke-width": 2, opacity: fein })); }
  const a = X(lo), b = X(hi), m = (a + b) / 2, eng = b - a < 170, tl = Math.max(108, m - 8), tr = Math.max(tl + 16, m + 8);
  add(linie([a, y], [b, y], { stroke: LILA, "stroke-width": 11 }));
  const p = [[a, eng ? tl : a, eng ? "end" : "middle", lo, "enough"], [b, eng ? tr : b, eng ? "start" : "middle", hi, "not enough"]];
  for (const [x, tx, an, v, w] of p) { add(el("circle", { cx: x, cy: y, r: 10, fill: LILA })); add(schrift([tx, y - 38], t(v), "t-klein", an)); add(schrift([an === "middle" ? Math.min(610, tx) : tx, y - 80], w, "", an)); }
  add(el("path", { d: `M${a} ${y + 24}V${y + 38}H${b}V${y + 24}M${m} ${y + 38}V${y + 54}`, fill: "none", stroke: LILA, "stroke-width": 4 }));
  add(schrift([Math.min(530, Math.max(190, m)), y + 86], "√50 is in here", "t-z"));
}
function schachtel(ziel, svg, { von, st, frage, hilfe, ok }) {
  const schritt = 10 ** -st, wert = i => rund(von + i * schritt, st), text = v => v.toFixed(st), getippt = new Set(); let lo = von, hi = wert(10);
  const mal = extra => strahl(svg, { von, schritt, lo, hi, st, ...extra }); mal();
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="felder"></div><button type="button" class="hilfe" data-symbol="lightbulb">Help me</button><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe");
  const nachbarn = () => hi - lo < 1.5 * schritt, fehlt = () => nachbarn() && (getippt.has(lo) ? !getippt.has(hi) && hi : lo), zeig = (html, art = "hinweis") => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); };
  h.onclick = () => { const v = fehlt() || wert(Math.round(((lo + hi) / 2 - von) / schritt)); zeig(`<p>${hilfe} Tap ${text(v)} next.</p>`); };
  for (let i = 0; i < 11; i++) { const b = document.createElement("button"), v = wert(i); b.type = "button"; b.textContent = text(v); box.querySelector(".felder").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; const q = rund(v * v, 2 * st), klein = q < 50; getippt.add(v);
      if (klein) lo = Math.max(lo, v); else hi = Math.min(hi, v); mal();
      b.className = klein ? "ja" : "nein"; b.innerHTML = `${text(v)}<small>${klein ? "reicht" : "reicht nicht"}</small>`;
      const zeile = `${text(v)} × ${text(v)} = ${zahl(q, 4)}. That is ${klein ? "less" : "more"} than 50, so ${klein ? "there is enough grass" : "there is not enough grass"}.`;
      if (!nachbarn()) return zeig(`<p>${zeile} Keep looking between ${text(lo)} and ${text(hi)}.</p>`);
      if (fehlt()) return zeig(`<p>${zeile} ${fehlt() === lo ? "Now you still need the smaller neighbor, where there is enough grass." : "Now you still need the bigger neighbor, where there is not enough grass anymore."}</p>`);
      box.classList.add("geloest"); h.hidden = true; zeig(`<div><p><strong>Found it.</strong> ${ok}</p></div>`, "ok"); geloest(ziel, aus);
      bewegung(svg, 2700, t => { const u = weich(t, 700, 1700); mal({ von: von + (lo - von) * u, breite: 10 * schritt * .1 ** u, fein: u, lo, hi }); }, 50); }; }
}
const PAAR = "At one length 50 m² is still enough, and at the next one it is not. Tap these two lengths.", REICHT = "If you get less than 50, there is enough grass. If you get more, there is not.";
schachtel($("a-zehntel"), $("f2"), { von: 7, st: 1, frage: PAAR, hilfe: REICHT, ok: "7.0 × 7.0 = 49 is less than 50, and 7.1 × 7.1 = 50.41 is more than 50. So √50 is between 7.0 and 7.1." });
schachtel($("a-hundertstel"), $("f3"), { von: 7, st: 2, frage: PAAR, hilfe: REICHT, ok: "7.07 × 7.07 = 49.9849 is just under 50, and 7.08 × 7.08 = 50.1264 is more than 50. So √50 is between 7.07 and 7.08. You can keep going like this. It never comes out exactly." });
const FAST = { gestrichelt: 7.35, unten: "?", rest: "1 m²" }, STREIFEN = { gestrichelt: 7.35, rest: "" };
rasenSieben($("f4"), FAST);
aufgabe($("a-taste"), { frage: "Type √50 into your calculator. How long is one side? Round to two decimal places.", wert: 7.07, tol: .001,
  dann: () => bewegung($("f4"), 3300, t => { const u = weich(t, 500, 1900); rasenSieben($("f4"), { ...STREIFEN, u, unten: u === 1 ? "≈ 7.07 m" : " " }); }, 92),
  ok: "√50 = 7.071… ≈ 7.07. The third decimal place is a 1, so round down. In the picture, the leftover grass becomes two strips along the edge. In real life they are only about 7 cm wide. Now all of the grass is used up.",
  fehler: [{ wert: 7.1, tol: .004, text: "That is rounded to one decimal place. The question asks for two decimal places." }, { wert: 7.08, tol: .002, text: "The third decimal place is a 1. So you round down." }, { wert: 7, tol: .001, text: "7 × 7 is only 49. There is 1 m² left over. Look at the decimal places." }, { wert: 25, text: "25 is half of 50. We want the number that gives 50 when you multiply it by itself." }, { wert: 12.5, text: "That’s the professor’s calculation: 50 ÷ 4. It only works for the distance all around." }, { wert: 2500, text: "You worked out 50 × 50. Look for the key with the square root sign √." }],
  sonst: "Check it: your number times itself has to be about 50.", hilfen: ["The side is between 7 m and 7.1 m.", "The calculator shows 7.0710678…", "The third decimal place is a 1. You round down: 7.07."] });
quadrat($("h1"), { fl: "30 m²", s: "a", g: 200 });
$("heft-1").innerHTML = heftSchritte([["The area of a square is side times side. Write down what you know.", "a² = 30"], ["You know the area and want the side. Take the square root.", "a = √30"], ["Type √30 into the calculator and round.", "a ≈ 5.48"], ["Check: multiply your result by itself. It has to be about 30.", "5.48² ≈ 30.03"], ["Write the answer with its unit.", "One side is about 5.48 m long."]]);
function viertel(svg, s, u = 0) {
  const add = leeren(svg, 390), g = 260, x = 110, y = 66, k = g / 2, X = x + (430 - x) * u, Y = y + k;
  add(rechteck(x, y, g, g, { fill: "none", stroke: "var(--leise)", "stroke-width": 4 })); gitter(add, x, y, g, g, 2, 2, "var(--leise)", 4);
  mass(add, [x, y - 18], [x + g, y - 18], "", { farbe: "var(--text)" }); add(schrift([x + g / 2, 22], "1 m")); mass(add, [x - 18, y], [x - 18, y + g], "", { farbe: "var(--text)" }); add(schrift([x - 34, y + g / 2], "1 m", "", "end"));
  add(rechteck(X, Y, k, k, { fill: FLAECHE, "fill-opacity": .22, stroke: FLAECHE, "stroke-width": 5 })); add(schrift([X + k / 2, Y + k / 2], "0.25 m²", "t-gross"));
  const m = mass(add, [X, Y + k + 18], [X + k, Y + k + 18], s); return { add, m, mitte: [X + k / 2, Y + k / 2], feld: [X, Y, k] };
}
viertel($("k1"), "√0.25 = ?");
aufgabe($("a-komma"), { frage: "√0.25 is the length of the blue side in meters. What is √0.25?", einheit: "", wert: .5, tol: .004, dann: () => bewegung($("k1"), 3000, t => { const v = viertel($("k1"), t > 1500 ? "0.5 m" : " ", weich(t, 300, 1100)); if (t > 1500) { blinkt(v.add(linie([v.feld[0], v.feld[1] + v.feld[2]], [v.feld[0] + v.feld[2], v.feld[1] + v.feld[2]], { stroke: SEITE, "stroke-width": 6 })), t, 1600); v.add(schrift([v.mitte[0], v.feld[1] - 60], "√0.25 = 0.5", "t-klein")); } }, 78),
  ok: "0.5 × 0.5 = 0.25, so √0.25 = 0.5. The number 0.5 is bigger than 0.25! The square is half as long and half as wide as a square meter. That is why it has only a fourth of the area. This happens with all numbers between 0 and 1: the square root is bigger than the number.",
  fehler: [{ wert: .125, tol: .006, text: "You took half. But 0.25 m² is an area. Look at the picture: what part of 1 m is the blue side?" }, { wert: .0625, tol: .004, text: "Dividing by 4 only works for the distance all around. Look at the picture: what part of 1 m is the blue side?" }, { wert: .25, text: "0.25 m² is the area. How long is the side? Compare it with 1 m in the picture." }, { wert: .05, text: "0.05 × 0.05 = 0.0025. That is too small. Compare the side with 1 m in the picture." }, { wert: 5, text: "5 m would be longer than the whole square meter. Watch the decimal point." }, { wert: 50, text: "50 cm is right. But √0.25 is the length in meters." }],
  sonst: "Compare the blue side with 1 m in the picture.", hilfen: ["The whole square meter is 1 m wide. 2 small squares fit side by side.", "So one side is half of 1 m.", "That is 0.5 m. Check: 0.5 × 0.5 = 0.25."] });
function hinauf(svg, beide = 0, u = 0) {
  const add = leeren(svg, 330), y = 250, X = v => 360 + v * 52;
  add(linie([40, y], [680, y], { stroke: "var(--text)", "stroke-width": 4 })); for (let v = -6; v <= 6; v++) add(linie([X(v), y - 9], [X(v), y + 9], { stroke: "var(--text)", "stroke-width": 2.5 }));
  add(schrift([X(0), y + 40], "0")); add(gross(schrift([360, 48], "25", "t-gross")));
  if (!beide) { add(schrift([360, 120], "? × ? = 25", "t-z")); for (const v of [-6, 6]) add(schrift([X(v), y + 40], zahl(v))); return; }
  for (const [v, t] of [[-5, "(−5) × (−5)"], [5, "5 × 5"]]) { add(linie([X(v), y - 16], misch([X(v), y - 16], [360 + Math.sign(v) * 62, 62], beide), { stroke: "var(--leise)", "stroke-width": 4 })); add(el("circle", { cx: X(v), cy: y, r: 10, fill: SEITE })); add(schrift([X(v), y + 40], zahl(v), "t-klein")); add(schrift([v < 0 ? 112 : 590, 116], t)); }
  if (!u) return; const a = [378, 84], z = [X(5) - 26, y - 14], e = misch(a, z, u), n = Math.hypot(z[0] - a[0], z[1] - a[1]), d = [(z[0] - a[0]) / n, (z[1] - a[1]) / n];
  add(linie(a, e, { stroke: LILA, "stroke-width": 7 })); if (u > .1) add(el("polygon", { points: punkte([[e[0] + d[0] * 14, e[1] + d[1] * 14], [e[0] - d[0] * 12 - d[1] * 13, e[1] - d[1] * 12 + d[0] * 13], [e[0] - d[0] * 12 + d[1] * 13, e[1] - d[1] * 12 - d[0] * 13]]), fill: LILA })); if (u === 1) add(schrift([400, 196], "√25 = 5", "t-z"));
}
hinauf($("m1"));
(() => {
  const ziel = $("a-minus"); ziel.innerHTML = '<div class="aufgabe"><p>Step 1 of 2: Which numbers give 25 when you multiply them by themselves?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>';
  const box = ziel.firstChild, aus = box.querySelector(".antwort"); let zu = false;
  [["Only 5", "5 × 5 = 25 is right. But check the negative numbers, too: what is (−5) × (−5)?"], ["Only −5", "(−5) × (−5) = 25 is right. And what is 5 × 5?"], ["5 and −5", null]].forEach(([t, r]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (zu) return; if (r) { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${r}</p>`; return inSicht(aus); }
      zu = true; bewegung($("m1"), 1500, t => hinauf($("m1"), Math.max(.01, weich(t, 200, 1100))));
      auswahl(ziel, { frage: '<span style="font-weight:400"><strong>Correct.</strong> 5 × 5 = 25 and (−5) × (−5) = 25. The sign √ should always mean just one number. So people agreed: √ stands for the one that is 0 or greater. It is called the principal square root.</span><br>Step 2 of 2: What is √25?', dann: () => bewegung($("m1"), 2200, t => hinauf($("m1"), 1, weich(t, 400, 1400))), antworten: [
        ["5", true, "√25 is only 5. But if someone asks for all numbers with x² = 25, there are two: 5 and −5."], ["−5", false, "−5 is less than 0. √ always means the number that is 0 or greater."], ["5 and −5", false, "Both give 25 when you multiply them by themselves. But the sign √ means only one of them: the number that is 0 or greater."]] }); inSicht(ziel); }; });
})();
function beete(svg, { a, b, texte, s = "?", u = null }) {
  const c = Math.hypot(a, b), m = 560 / (a + b + c), y = 24 + c * m, add = leeren(svg, y + 74), xa = 24, xb = xa + a * m + 52, xc = xb + b * m + 52;
  add(rechteck(xc, y - c * m, c * m, c * m, { fill: "none", stroke: FLAECHE, "stroke-width": 4, "stroke-dasharray": u ? "none" : "12 9" }));
  [[a, xa], [b, xb]].forEach(([n, x]) => add(rechteck(x, y - n * m, n * m, n * m, { fill: FLAECHE, "fill-opacity": u ? .05 : .2, stroke: FLAECHE, "stroke-width": 4 })));
  add(gross(schrift([xb - 26, y - a * m / 2], "+"), 36)); add(gross(schrift([xc - 26, y - a * m / 2], "="), 36));
  if (u) { let i = 0; const zwei = [[], []]; for (let r = 0; r < c; r++) for (let k = 0; k < c; k++) zwei[r < a && k < a ? 0 : 1].push([k, r]);
    [[a, xa], [b, xb]].forEach(([n, x], j) => { for (let q = 0; q < n * n; q++) { const [k, r] = zwei[j][q], p = misch([x + q % n * m, y - (Math.floor(q / n) + 1) * m], [xc + k * m, y - (r + 1) * m], u(i++)); add(rechteck(p[0], p[1], m, m, { fill: j ? FLAECHE : SEITE, "fill-opacity": .4, stroke: j ? FLAECHE : SEITE, "stroke-width": 2 })); } }); }
  [[a, xa, texte[0]], [b, xb, texte[1]]].forEach(([n, x, t]) => add(schrift([x + n * m / 2, u ? y + 34 : y - n * m / 2], t, "t-gross")));
  if (texte[2]) add(schrift([xc + c * m / 2, y - c * m / 2], texte[2], "t-gross")); mass(add, [xc, y + 18], [xc + c * m, y + 18], s);
}
const BEET = { a: 3, b: 4, texte: ["9 m²", "16 m²", ""] };
beete($("s1"), BEET);
aufgabe($("a-summe"), { frage: "How long is one side of the new bed?", wert: 5, dann: () => bewegung($("s1"), 3900, t => beete($("s1"), { ...BEET, s: t > 3500 ? "5 m" : "?", texte: ["9 m²", "16 m²", t > 3500 ? "25 m²" : ""], u: i => weich(t, 300 + i * 100, 700) })),
  ok: "First the areas: 9 + 16 = 25. Then the square root: √(9 + 16) = √25 = 5. Taken one at a time it would be √9 + √16 = 3 + 4 = 7. That is too much, because 7 × 7 = 49. Add first, then take the square root: that is how you do it with the Pythagorean theorem, too.",
  fehler: [{ wert: 7, text: "You worked out 3 + 4, so you added the sides. Check: 7 × 7 = 49 m². But the two beds together have only 25 m²." }, { wert: 25, text: "25 m² is the area of the new bed. How long is one side of it?" }, { wert: 12.5, text: "You took half of 25. We want the number that gives 25 when you multiply it by itself." }, { wert: 6.25, tol: .06, text: "You worked out 25 ÷ 4. That only works for the distance all around." }],
  sonst: "What is the area of the new bed?", hilfen: ["The new bed has as much area as both old beds together.", "9 + 16 = 25. The new bed has an area of 25 m².", "5 × 5 = 25. One side is 5 m long."] });
function terrasse(svg, s, reihen = 0) {
  const q = quadrat(svg, { g: 288, s, fl: reihen ? "" : "144 tiles" }), k = q.g / 12; q.feld.setAttribute("stroke", "var(--text)"); if (q.text) gross(q.text, 34);
  if (!reihen) { for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2]]) q.add(rechteck(q.x + i * k + 1, q.y + q.g - (j + 1) * k + 1, k - 2, k - 2, { fill: FLAECHE, "fill-opacity": .5 })); q.add(schrift([q.x + 3.9 * k, q.y + q.g - 14], "…")); }
  for (let i = 0; i < reihen * 12; i++) q.add(rechteck(q.x + i % 12 * k + 1, q.y + q.g - (Math.floor(i / 12) + 1) * k + 1, k - 2, k - 2, { fill: i < 12 ? SEITE : FLAECHE, "fill-opacity": .5 }));
}
terrasse($("t1"), "? tiles");
aufgabe($("a-platten"), { frage: "How many tiles are in one row?", einheit: "tiles", wert: 12, dann: () => bewegung($("t1"), 2900, t => terrasse($("t1"), "12 tiles", Math.min(12, 1 + Math.floor(t / 230)))),
  ok: "√144 = 12. There are 12 tiles in each row, and there are 12 rows: 12 × 12 = 144.",
  fehler: [{ wert: 36, text: "You worked out 144 ÷ 4. But the tiles are not just along the edge. They cover the whole area." }, { wert: 72, text: "You took half. Then there would be only 2 rows with 72 tiles each. That would not be a square." }, { wert: 144, text: "144 is the total number of tiles. How many are in one row?" }],
  sonst: "Check it: your number times itself has to equal 144.", hilfen: ["A square has as many rows as there are tiles in one row.", "Which number times itself gives 144?", "12 × 12 = 144."] });
function zimmer(svg, leiste, { s = "", u = 0 } = {}) {
  const q = quadrat(svg, { fl: "20 m²", s: s || " ", x: 110, g: 260, zaun: leiste }), E = [[0, 1], [1, 1], [1, 0], [0, 0]].map(([a, b]) => [q.x + a * q.g, q.y + b * q.g]);
  if (!s) q.mass.parentNode && [...svg.children].slice(-6).forEach(e => { if (e === q.mass || (e.tagName === "line" && +e.getAttribute("y1") > q.y + q.g + 5)) e.remove(); });
  for (let i = 0; i < u; i++) q.add(linie(E[i], misch(E[i], E[(i + 1) % 4], Math.min(1, u - i)), { stroke: SEITE, "stroke-width": 11 }));
}
zimmer($("t2"), "Baseboard: ?"); zimmer($("t3"), "Baseboard: ?");
auswahl($("a-leiste1"), { frage: "Which calculation gives you the length of the whole baseboard?", dann: () => bewegung($("t2"), 3400, t => zimmer($("t2"), "4 × √20", { s: "√20", u: Math.min(4, Math.max(0, t - 400) / 700) })), antworten: [
  ["20 ÷ 4", false, "20 m² is the area of the floor. It is not split among the 4 sides. How can you first get one side from the area?"],
  ["√20", false, "That is only one side of the room. But the baseboard runs along every wall."],
  ["4 × √20", true, "√20 gives you one side from the area. The baseboard runs along 4 sides of equal length. So multiply by 4."],
  ["4 × 20", false, "20 is the area in m², not a length. How can you first get one side from the area?"]] });
aufgabe($("a-leiste2"), { frage: "How long is the whole baseboard? Round to whole meters only at the very end.", wert: 18, tol: .13, dann: () => bewegung($("t3"), 3400, t => zimmer($("t3"), "≈ 18 m", { s: "≈ 4.47 m", u: Math.min(4, Math.max(0, t - 400) / 700) })),
  ok: "One side: √20 ≈ 4.47. All four sides: 4 × √20 = 17.88… ≈ 18.",
  fehler: [{ wert: 4.47, tol: .04, text: "That is one side. The baseboard runs along all 4 walls." }, { wert: 5, text: "You worked out 20 ÷ 4. But 20 m² is the area of the floor, not the distance all around." }, { wert: 16, text: "You already rounded the side to 4 m. That leaves you almost 2 m short at the end. Round only at the very end." }, { wert: 17.6, text: "You rounded too early. Keep working with the whole result on your calculator." }, { wert: 80, text: "You worked out 4 × 20. But 20 m² is the area, not one side." }, { wert: 20, text: "You worked out 5 × 4, or used the area. Check: 5 × 5 = 25, but the room has only 20 m²." }, { wert: 17, text: "Almost. Round the exact result: 17.88… is closer to the next whole number." }],
  sonst: "First work out one side. Then all four together.", hilfen: ["First one side. The room has an area of 20 m², so it is √20.", "√20 ≈ 4.47. One side is about 4.47 m long.", "4 × √20 = 17.88… Rounded, that is 18 m."] });
const PLAN = ["seite", "rund", "flaeche"], ARTEN = ["seite", "rund", "rund", "flaeche", "klein", "umfang", "summe"];
let richtig = 0, nr = 0, fig = {};
const sauber = (alle, l) => alle.filter((f, i) => Math.abs(f.wert - l) > .02 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6)).map(f => ({ ...f, tol: .005 }));
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const HALB = "You took half. We want the number that gives the area when you multiply it by itself.", VIER = "You divided by 4. That works if you know the distance all around. Here you know the area inside.";
function neueAufgabe(art) {
  const svg = $("s7"), z = n => zahl(n, 4), Q = n => `A square has an area of ${n} m².`, probe = "Check it: your number times itself has to equal the area.";
  if (art === "seite") { const l = zwischen(4, 15), A = l * l; return { l, einheit: "m", geg: Q(A), frage: "How long is one side?", mal: x => quadrat(svg, { fl: A + " m²", s: x }), ok: `√${A} = ${l} because ${l} × ${l} = ${A}.`,
    hilfen: [`Which number times itself gives ${A}?`, `${l - 1} × ${l - 1} = ${(l - 1) ** 2} is too small, and ${l + 1} × ${l + 1} = ${(l + 1) ** 2} is too big.`, `${l} × ${l} = ${A}.`], fehler: [{ wert: A / 4, text: VIER }, { wert: A / 2, text: HALB }, { wert: A, text: "That is the area. We want the length of one side." }], sonst: probe }; }
  if (art === "flaeche") { const s = zwischen(3, 15), l = s * s; return { l, einheit: "m²", geg: `Each side of a square is ${s} m long.`, frage: "What is the area?", mal: x => quadrat(svg, { fl: x, s: s + " m" }), ok: `${s}² = ${s} × ${s} = ${l}.`,
    hilfen: ["This time you know the side and want the area. So no square root.", `Area: side times side, ${s} × ${s}.`, `${s} × ${s} = ${l}.`], fehler: [{ wert: s * 2, text: `You worked out ${s} × 2. But ${s}² means ${s} × ${s}.` }, { wert: s * 4, text: `You worked out ${s} × 4. That is the distance all around. The question asks for the area inside.` }, { wert: rund(Math.sqrt(s)), text: "You took the square root. But you already know the side. We want the area." }], sonst: "The area is side times side." }; }
  if (art === "klein") { const s = zwischen(2, 9) / 10, A = rund(s * s); return { l: s, einheit: "m", geg: Q(z(A)), frage: "How long is one side?", mal: x => quadrat(svg, { fl: z(A) + " m²", s: x }), ok: `√${z(A)} = ${z(s)} because ${z(s)} × ${z(s)} = ${z(A)}. Here the square root is bigger than the number.`,
    hilfen: [`First work without the decimal point: which number times itself gives ${Math.round(A * 100)}?`, `That is ${Math.round(s * 10)}. So for ${z(A)} it is ${z(s)}.`, `Check: ${z(s)} × ${z(s)} = ${z(A)}.`], fehler: [{ wert: s / 10, text: `The decimal point is in the wrong place. Check: ${z(s / 10)} × ${z(s / 10)} = ${z(s * s / 100)}.` }, { wert: s * 10, text: `Watch the decimal point. ${z(s * 10)} × ${z(s * 10)} = ${z(s * s * 100)}.` }, { wert: A / 2, text: HALB }, { wert: A / 4, text: VIER }, { wert: A, text: "That is the area. We want the length of one side." }], sonst: probe }; }
  if (art === "umfang") { const s = zwischen(3, 12), A = s * s, l = 4 * s; return { l, einheit: "m", geg: `A square garden bed has an area of ${A} m². A fence goes all the way around it.`, frage: "How long is the fence?", mal: x => quadrat(svg, { fl: A + " m²", x: 90, zaun: x === "?" ? "Fence: ?" : "Fence: " + x }), ok: `One side: √${A} = ${s}. All four sides: ${s} × 4 = ${l}.`,
    hilfen: [`First one side: which number times itself gives ${A}?`, `√${A} = ${s}. One side is ${s} m long.`, `The fence goes around 4 sides: ${s} × 4 = ${l}.`], fehler: [{ wert: s, text: "That is one side. But the fence goes around all 4 sides." }, { wert: A / 4, text: "You divided the area by 4. First use the square root to find one side." }, { wert: A, text: `${A} m² is the area inside. The fence goes around the outside.` }, { wert: 4 * A, text: "You multiplied the area by 4. First use the square root to find one side." }, { wert: 2 * s, text: "That is only 2 sides. The fence goes around all 4." }], sonst: "First work out one side. How many sides does the fence have?" }; }
  if (art === "summe") { const [a, b, l] = wuerfel([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]), A = a * a, B = b * b, C = l * l; return { l, einheit: "m", geg: `All three garden beds are squares. The new bed is as big as the two beds of ${A} m² and ${B} m² together.`, frage: "How long is one side of the new bed?", mal: x => beete(svg, { a, b, s: x, texte: [A + " m²", B + " m²", ""] }), ok: `${A} + ${B} = ${C}. And √${C} = ${l}.`,
    hilfen: ["First add the two areas.", `${A} + ${B} = ${C}. The new bed has an area of ${C} m².`, `√${C} = ${l} because ${l} × ${l} = ${C}.`], fehler: [{ wert: a + b, text: `You worked out ${a} + ${b}, so you added the sides. Add the areas first, then take the square root.` }, { wert: C, text: "That is the area of the new bed. How long is one side?" }, { wert: C / 2, text: HALB }, { wert: C / 4, text: VIER }], sonst: "What is the area of the new bed?" }; }
  let A; do A = zwischen(6, 200); while (Number.isInteger(Math.sqrt(A))); const g = Math.sqrt(A), l = rund(g), w = Math.floor(g), genau = String(Math.floor(g * 1e5) / 1e5) + "…";
  return { l, rund: true, einheit: "m", geg: Q(A), frage: "How long is one side? Round to two decimal places.", mal: x => quadrat(svg, { fl: A + " m²", s: x }), ok: `√${A} = ${genau} ≈ ${z(l)}.`,
    hilfen: [`${w} × ${w} = ${w * w} and ${w + 1} × ${w + 1} = ${(w + 1) ** 2}. So the side is between ${w} m and ${w + 1} m long.`, `Type √${A} into your calculator: ${genau}`, `Rounded to two decimal places: ${z(l)}.`],
    fehler: [{ wert: A / 4, text: VIER }, { wert: A / 2, text: HALB }, { wert: w, text: `${w} × ${w} is only ${w * w}. You are still missing the decimal places.` }, { wert: w + 1, text: `${w + 1} × ${w + 1} is already ${(w + 1) ** 2}. That is too big.` }], sonst: n => Math.abs(n - g) < .06 ? "Almost. Check your rounding again: two decimal places." : probe,
    vor: { l: w, frage: `Step 1 of 2: One side is between two whole numbers of meters. Which whole number is just a bit too small?`, ok: `${w} × ${w} = ${w * w} is too small, and ${w + 1} × ${w + 1} = ${(w + 1) ** 2} is too big.`,
      hilfen: ["Find the biggest perfect square that is still less than " + A + ".", `${w} × ${w} = ${w * w} is less than ${A}. ${w + 1} × ${w + 1} = ${(w + 1) ** 2} is greater.`, `So ${w} is just a bit too small.`], fehler: [{ wert: w + 1, text: `${w + 1} × ${w + 1} = ${(w + 1) ** 2} is already too big. The question asks for the number before it.` }, { wert: w * w, text: `${w * w} is the perfect square. Which number times itself gives ${w * w}?` }, { wert: A / 4, text: VIER }, { wert: A / 2, text: HALB }], sonst: `Multiply your number by itself. The result has to be just under ${A}.` } };
}
function ueben() {
  const art = PLAN[nr] || wuerfel(ARTEN), gefuehrt = art === "rund" && nr < 3, vorher = $("s7").getAttribute("aria-label"); let a; nr++;
  do a = neueAufgabe(art); while (a.geg + " " + a.frage === vorher);
  a.mal("?"); $("s7").setAttribute("aria-label", a.geg + " " + a.frage); $("ueb-gegeben").textContent = a.geg; $("ueb-neu").classList.remove("haupt");
  const zaehlen = verraten => {
    a.mal((a.rund ? "≈ " : "") + zahl(a.l) + " " + a.einheit);
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  };
  const lang = (schritt = "") => { const hilfen = schritt ? a.hilfen.slice(1) : a.hilfen; fig = { l: a.l };
    aufgabe($("a-ueben"), { frage: schritt + a.frage, einheit: a.einheit, offen: true, wert: a.l, tol: .001, ok: a.ok, hilfen, fehler: sauber(a.fehler, a.l), sonst: a.sonst, dann: (v, stufe) => zaehlen(stufe >= hilfen.length) }); };
  if (!gefuehrt) return lang();
  const v = a.vor; fig = { l: v.l };
  aufgabe($("a-ueben"), { ...v, einheit: "m", offen: true, wert: v.l, auch: a.l, tol: .001, fehler: sauber(v.fehler, v.l), dann: () => {
    if (Math.abs(liesEn($("a-ueben").querySelector("input").value) - v.l) > .01) { $("a-ueben").querySelector(".antwort").innerHTML = `<p><strong>Correct.</strong> That is already the final answer: ${a.ok}</p>`; return zaehlen(false); }
    $("ueb-gegeben").innerHTML = `<strong>Correct.</strong> ${v.ok} ${a.geg}`; lang("Step 2 of 2: "); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.l;
const E1 = { a: 6, b: 8, texte: ["36 m²", "64 m²", ""] };
for (const i of ["e1", "e2"]) beete($(i), E1);
erwisch([["The first bed has an area of 36 m². √36 = 6, so it is 6 m long.", "This line is right. 6 × 6 = 36."], ["The second bed has an area of 64 m². √64 = 8, so it is 8 m long.", "This line is right. 8 × 8 = 64."], ["The new bed is 6 + 8 = 14 m long.", null], ["The fence around the new bed is 14 × 4 = 56 m long.", "Yes, 56 m is wrong. But a line before this one is already wrong."]],
  { richtig: { 3: "The new bed has an area of 36 + 64 = 100 m². Its square root is the length.", 4: "" }, tipp: "Check each length: multiply it by itself.", ok: "A bed with sides 14 m long has an area of 14 × 14 = 196 m². But the two beds together have only 36 + 64 = 100 m²." });
aufgabe($("a-erwisch"), { frage: "How long is one side of the new bed?", wert: 10, dann: () => bewegung($("e2"), 4200, t => beete($("e2"), { ...E1, s: t > 3900 ? "10 m" : "?", texte: ["36 m²", "64 m²", t > 3900 ? "100 m²" : ""], u: i => weich(t, 300 + i * 28, 700) })),
  ok: "First the areas: 36 + 64 = 100. Then the square root: √100 = 10.",
  fehler: [{ wert: 14, text: "That is his result. He added the sides. Add the areas first." }, { wert: 100, text: "100 m² is the area of the new bed. How long is one side?" }, { wert: 50, text: "You took half of 100. We want the number that gives 100 when you multiply it by itself." }, { wert: 25, text: "You worked out 100 ÷ 4. That only works for the distance all around." }],
  sonst: "What is the area of the new bed?", hilfen: ["First add the two areas.", "36 + 64 = 100. The new bed has an area of 100 m².", "10 × 10 = 100. One side is 10 m long."] });
szeneFertig();
nachAntwort("a-rest", { satz: "“1 m² is left over. I’ll stand on it until the mud is dry.”" });
nachHilfe("a-komma", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“A 14 m bed, but only enough soil for 10 m. I painted the rest.”" });
starten();

/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const X = "x", xb = '<span class="x">x</span>';
const neu = (svg, h, oben = 0) => { svg.setAttribute("viewBox", `0 ${-oben} 720 ${h + oben}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };
const Z = id => $("z-" + id);
const formel = s => s.replace(/([\w?·²]+|\([^)]*\))\/(\([^)]*\)|[\w?]+)/g, (_, o, u) => bruch(o.replace(/^\(|\)$/g, ""), u.replace(/[()]/g, ""))).replace(/(?<![a-zäöü"])x(?![a-zäöü])/g, xb);
const nb = s => s.replace(/(\w) ([·÷]) (?=\w)/g, "$1\u00a0$2\u00a0").replace(/ = (?=[\d−(])/g, " =\u00a0");
const T = s => nb(s.replace(/\{([^{}]+)\}/g, (_, g) => `<span class="nowrap">${formel(g)}</span>`)).replace(/≠/g, '<span style="font-family:sans-serif">≠</span>');
const zahlFrage = (ziel, o) => aufgabe(ziel, { ...o, frage: T(o.frage), ok: T(o.ok), sonst: T(o.sonst), hilfen: o.hilfen.map(T), fehler: o.fehler.map(f => ({ ...f, text: T(f.text) })) });
const wahl = (ziel, o) => { auswahl(ziel, { ...o, frage: T(o.frage), antworten: o.antworten.map(([t, s, r]) => [t, s, T(r)]) }); ziel.querySelectorAll(".auswahl button").forEach(b => { b.innerHTML = T(b.textContent); }); };
const heft = (id, zeilen) => { $(id).innerHTML = heftSchritte(zeilen.map(([s, z, um]) => [T(s), formel(z) + (um ? `<span class="um">| ${formel(um)}</span>` : "")])); };
function glBild(svg, teile, { px = 60, h = 0 } = {}) {
  const namen = teile.some(t => t.n), add = neu(svg, h || (namen ? 270 : 180)), y = 90, farbe = (s, k) => k || (/x|\?/.test(s) ? "t-z" : ""), b = s => String(s).length * px * .54;
  const breit = teile.map(t => typeof t === "string" ? 50 : Math.max(t.u !== undefined ? Math.max(b(t.o), b(t.u), 60) + 16 : b(t.z), ...[t.n || []].flat().map(s => s.length * 17.5)) + 14), ort = [];
  let x = 360 - breit.reduce((a, c) => a + c, 0) / 2;
  teile.forEach((t, i) => { const m = x + breit[i] / 2; x += breit[i]; ort.push(m);
    if (typeof t === "string") return void add(gross(schrift([m, y], t), px));
    if (t.u !== undefined) { const w = Math.max(b(t.o), b(t.u), 60) / 2 + 6; add(linie([m - w, y], [m + w, y], { stroke: "var(--text)", "stroke-width": 4 })); add(gross(schrift([m, y - px * .62], t.o, farbe(t.o, t.k)), px)); add(gross(schrift([m, y + px * .72], t.u, farbe(t.u, t.k)), px)); }
    else add(gross(schrift([m, y], t.z, farbe(t.z, t.k)), px));
    [t.n || []].flat().forEach((s, j) => add(schrift([m, 196 + j * 40], s)));
  });
  return { add, ort };
}
const PREIS = (a, x, b) => [{ o: String(a), u: String(x), n: ["Price ÷ people"] }, "=", { z: String(b), n: ["each pays"] }];
const TEMPO = (a, x, b) => [{ o: String(a), u: String(x), n: ["Distance ÷ speed"] }, "=", { z: String(b), n: ["Time"] }];
const PAUSE = (a, x, c, b) => [{ o: String(a), u: String(x), n: ["walking"] }, "+", { z: String(c), n: ["Break"] }, "=", { z: String(b), n: ["total"] }];
const PIZZA = (a, x, c, b) => [{ o: String(a), u: String(x), n: ["Pizza"] }, "+", { z: String(c), n: ["Drink"] }, "=", { z: String(b), n: ["each pays"] }];
const HEMD = ["#2f7d46", "#1259a8", "#8a1660", "#5d6470", "#a8322b", "#3b7f8c"], HAUT = ["#f2c6a0", "#a8683a", "#e0aa7c", "#7a4b2a"], HAAR = ["#3a2a1f", "#b8730a", "#24221f", "#8a4b2a"];
const beinLaenge = kg => Math.max(14, 66 - 2.6 * kg);
function mensch(add, x, y, i, bein, { ruck = false, arme = true } = {}) {
  const g = add(el("g", { transform: `translate(${x} ${y - bein - 6})` })), a = e => g.append(e), hemd = HEMD[i % 6], haut = HAUT[i % 4], knie = Math.max(0, 40 - bein) * .5;
  for (const q of [-8, 8]) { a(el("path", { d: `M${q} -4L${q + Math.sign(q) * knie} ${bein / 2}L${q} ${bein}`, fill: "none", stroke: "#3a5682", "stroke-width": 11, "stroke-linejoin": "round", "stroke-linecap": "round" })); a(linie([q - 5, bein + 3], [q + 6, bein + 3], { stroke: "#3a2a1f", "stroke-width": 8 })); }
  if (ruck) a(el("rect", { x: -24, y: -46, width: 48, height: 38, rx: 9, fill: "#f08a1d", stroke: "#a8560a", "stroke-width": 2.5 }));
  if (arme) for (const q of [-1, 1]) { a(linie([q * 16, -40], [q * 21, -92], { stroke: hemd, "stroke-width": 9 })); a(el("circle", { cx: q * 21, cy: -92, r: 6, fill: haut })); }
  a(el("path", { d: "M-19 0v-34q0-16 19-16t19 16v34z", fill: hemd }));
  if (ruck) for (const q of [-11, 11]) a(linie([q, -48], [q, -14], { stroke: "#f08a1d", "stroke-width": 5 }));
  a(el("circle", { cy: -65, r: 16, fill: haut })); a(el("path", { d: "M-17-66q-2-20 17-20t17 20q-8-10-17-10t-17 10z", fill: HAAR[(i + 1) % 4] }));
  for (const q of [-6, 6]) a(el("circle", { cx: q, cy: -64, r: 2.2, fill: "#222" })); a(el("path", { d: "M-5-57q5 4 10 0", fill: "none", stroke: "#222", "stroke-width": 2 }));
}
function sofaBild(add, x, y, b = 560, kipp = 0) {
  const g = add(el("g", { transform: `rotate(${kipp} ${x + b - 30} ${y})` })), r = (x0, y0, w, h, f, rx = 12) => g.append(el("rect", { x: x + x0, y: y + y0, width: w, height: h, rx, fill: f, stroke: "#1f5552", "stroke-width": 3 }));
  for (const q of [24, b - 36]) g.append(el("rect", { x: x + q, y: y - 12, width: 12, height: 12, fill: "#6b4720" }));
  r(16, -86, b - 32, 74, "#3f8f8a", 16); r(34, -44, b / 2 - 34, 32, "#58aaa4"); r(b / 2, -44, b / 2 - 34, 32, "#58aaa4"); r(0, -62, 40, 52, "#3f8f8a", 14); r(b - 40, -62, 40, 52, "#3f8f8a", 14);
  const t = gross(schrift([x + b / 2, y - 48], "40 kg"), 38); t.style.fill = "#fff"; t.style.stroke = "#1f5552"; g.append(t);
}
function wiese(add, n, { oben = 0, h = 440, prof = false, ruck = false } = {}) {
  const boden = h - 44, kg = n ? 40 / n : 0, bein = beinLaenge(kg), b = 560, x0 = 80;
  add(el("rect", { y: oben, width: 720, height: h - oben, fill: "#cdeafc" })); add(el("path", { d: `M0 ${boden - 74}Q180 ${boden - 98} 380 ${boden - 78}T720 ${boden - 88}V${h}H0Z`, fill: "#8cc36c" }));
  const p = (x, arm, arm2, g) => { const f = add(el("g", { transform: `translate(${x} ${boden + 4}) scale(-1 1)`, "stroke-linecap": "round", "stroke-linejoin": "round" })); f.innerHTML = (ruck ? '<rect x="-27" y="-92" width="54" height="44" rx="9" fill="#f08a1d" stroke="#a8560a" stroke-width="2.5"/>' : "") + profBild({ arm, arm2, gesicht: g }); };
  if (n === 0) return sofaBild(add, x0, boden);
  if (n === 1) { sofaBild(add, x0 + 26, boden, b, 7); if (prof) return p(70, [75, 80], [60, 70], "verlegen"); mensch(add, 74, boden, 0, 44, { ruck, arme: false });
    for (const [y, q] of [[-90, 0], [-84, 14]]) { add(linie([84 + q / 2, boden + y], [124 + q, boden - 68], { stroke: HEMD[0], "stroke-width": 9 })); add(el("circle", { cx: 126 + q, cy: boden - 67, r: 6, fill: HAUT[0] })); } return; }
  for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * b / n; prof && !i ? p(x - 8, [200, 178, 1.65], [160, 182, 1.65], "stolz") : mensch(add, x, boden, i, bein, { ruck }); }
  sofaBild(add, x0, boden - bein - 6 - 90);
}
function sofaTeilen(svg, n) {
  const add = neu(svg, 530), b = 620 / Math.max(n, 1);
  add(schrift([360, 26], n ? `Couch: 40 kg, ${40 / n} kg each` : "Couch: 40 kg for everyone together"));
  for (let i = 0; i < Math.max(n, 1); i++) { const r = add(el("rect", { x: 50 + i * b, y: 50, width: b, height: 62, fill: "var(--klein)", "fill-opacity": .2, stroke: "var(--klein)", "stroke-width": 4 })); add(gross(schrift([50 + (i + .5) * b, 83], `${n ? 40 / n : 40}${n > 5 ? "" : " kg"}`, "t-klein"), 40)); if (!n) r.setAttribute("stroke-dasharray", "10 8"); }
  const g = add(el("g", { class: "hell" })), a = e => (g.append(e), e); wiese(a, n, { oben: 138, h: 530 });
  const e = a(gross(schrift([360, 510], n === 1 ? "1 person" : `${n} people`), 34)); e.style.fill = "#24221f"; e.style.stroke = "#fff";
  if (!n) a(gross(schrift([360, 240], "each carries ?", "t-z"), 44));
  svg.setAttribute("aria-label", n ? `At the top a bar: 40 kg, split between ${n === 1 ? "1 person" : n + " people"}, ${40 / n} kg each. Below, ${n === 1 ? "one person lifts only one end of the couch" : `${n} people carry the couch`}.` : "The couch stands on the lawn and nobody carries it. At the top is the weight: 40 kg. 0 people, each one carries question mark.");
}
function mitRucksack(svg, n) {
  const add = neu(svg, 470), zeilen = ["Couch: 40 kg in all", "Backpack: 1 kg each", n === 1 ? "x people: 5 kg each" : `${n} people: 5 kg each`]; svg.classList.add("hell"); wiese(add, n, { h: 470, prof: true, ruck: true });
  add(el("rect", { x: 12, y: 10, width: 440, height: 22 + 3 * 42, rx: 12, fill: "#fff", stroke: "#24221f", "stroke-width": 3 })); zeilen.forEach((s, i) => { const e = add(schrift([30, 42 + i * 42], s, "", "start")); e.style.fill = i === 2 ? "#8a1660" : "#24221f"; e.style.stroke = "#fff"; });
}
const FILMTEXT = "Professor Thumb and three helpers are carrying a couch. It weighs 40 kg, and each one carries 10 kg. He wants to carry only 5 kg and thinks: half as many people, so half as much weight. With two people the couch hangs low, and each one has 20 kg. A card shows that “2 people, 5 kg each” is wrong, because that is only 10 kg. At the end he stands in front of the couch and wonders how many people have to carry it if each one has 5 kg.";
function szeneFertig() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "Ten people carry the couch over their heads, Professor Thumb too. Each one has a backpack. Each one carries 5 kilograms in all." }));
  mitRucksack(svg, 10); $("blase-ende").textContent = "“Exactly 5 kg each. Where were we going again?”"; $("blase-ende").hidden = false;
}
const TRAEGER = [1, 2, 4, 5, 8, 10];
$("leute").oninput = () => {
  const n = TRAEGER[+$("leute").value], t = $("leute-text"), passt = n === 8, j = 40 / n;
  sofaTeilen($("b1"), n); $("leute").setAttribute("aria-valuetext", n === 1 ? "1 person" : n + " people");
  t.classList.toggle("gut", passt);
  t.innerHTML = nb(passt ? `40 ÷ 8 = 5. With 8 people, each carries exactly 5 kg. The more people carry, the less each one has. With ${xb} for the number of people, that means: 40 ÷ ${xb} = 5.` : n === 1 ? "40 ÷ 1 = 40. One person alone has 40 kg. They can only lift one end." : `40 ÷ ${n} = ${j}. Each carries ${j} kg. That is ${j > 5 ? "too much" : "less than 5 kg"}.`);
  if (passt) fertigMit($("sofa-1"));
};
$("leute").oninput();
beimZeigen["sofa-1"] = einmal(filmBuehne($("sofa-1"), szeneFilm("bruchgleichungen-1", FILMTEXT)));
sofaTeilen(Z("null"), 0);
wahl($("a-null"), { frage: "Which is right?", antworten: [
  ["40 ÷ 0 = 0", false, "Try it: 0 · 0 = 0. But you would need 40."], ["40 ÷ 0 = 40", false, "Try it: 40 · 0 = 0. But you would need 40."],
  ["40 ÷ 0 is not possible.", true, "Times 0 always gives 0, never 40. So you can’t divide by 0. That means x in {40/x} can’t be 0. We write {x ≠ 0}. The sign ≠ means “is not equal to.”"]] });
function xWandert(t = null) {
  const svg = Z("unten-1"), { add, ort } = glBild(svg, PREIS(90, X, 10), { h: 360 }); if (t === null) { svg.setAttribute("viewBox", "0 0 720 230"); return; }
  const y = 310; add(linie([60, 240], [660, 240], { stroke: "var(--linie)", "stroke-width": 4 })); [[ort[0], "90"], [ort[1], "="], [ort[2] - 45, "10"]].forEach(([x, s]) => add(gross(schrift([x, y], s), 60)));
  if (t > 1100) add(gross(schrift([ort[2] + 12, y], "·"), 60)); nameFliegt(add(gross(schrift([ort[2] + 50, y], X, "t-z"), 60)), t, 300, [ort[0], 133]);
}
xWandert();
wahl($("a-weg"), { frage: "What do you do to both sides so that x is no longer in the denominator?", dann: () => bewegung(Z("unten-1"), 1700, xWandert, 92), antworten: [
  ["times x", true, "“Divided by x” and “times x” undo each other. That leaves 90 on the left and 10 · x on the right. So x = 90 ÷ 10 = 9. 9 people are going."],
  ["times 10", false, "Then the left side is {90 · 10}, divided by x. The x is still in the denominator. What is the left side divided by?"],
  ["minus x", false, "The left side is divided by x. Subtracting does not undo “divided by.”"]] });
glBild(Z("unten-2"), PREIS(84, X, 12));
heft("heft-1", [
  ["Write the equation: price divided by people is what each person pays. You can’t divide by 0, so x is not 0.", "84/x = 12", "· x"],
  ["The left side is divided by x. Times x undoes that. Now the right side is also times x.", "84 = 12 · x", "÷ 12"],
  ["x is multiplied by 12. Divide both sides of the equation by 12.", "7 = x"],
  ["Checking means: put your number in and work it out. Put 7 in for x in the first line. 84 ÷ 7 is 12. It works.", "84/7 = 12"]]);
glBild(Z("unten-3"), TEMPO(45, X, 3));
zahlFrage($("a-rad"), { frage: "How fast do you ride on average?", einheit: "km/h", wert: 15, dann: () => glBild(Z("unten-3"), TEMPO(45, "15", 3)),
  ok: "{45/x = 3}. Multiply both sides of the equation by x: {45 = 3 · x}. Then divide by 3: x = 15. Check: 45 ÷ 15 = 3.",
  fehler: [{ wert: 135, text: "You worked out 45 · 3. No bike goes 135 km/h. First multiply both sides of the equation by x." }, { wert: 42, text: "You subtracted 3. But the left side says “divided by x.”" }, { wert: 1 / 15, tol: .004, text: "You worked out 3 ÷ 45. After “times x” you have {45 = 3 · x}. What number times 3 is 45?" }],
  sonst: "First get x to the top: multiply both sides of the equation by x.", hilfen: ["The left side is divided by x. Multiply both sides of the equation by x.", "Now you have {45 = 3 · x}.", "Divide by 3: 45 ÷ 3 = 15."] });
function spruenge(t = null) {
  const add = neu(Z("nenner-1"), 260), P = n => 38 + n * 46, y = 130;
  const bogen = (a, w, s, k, matt) => { const m = (P(a) + P(a + w)) / 2; add(el("path", { d: `M${P(a) + 3} ${y - s * 26}Q${m} ${y - s * 104} ${P(a + w) - 3} ${y - s * 26}`, fill: "none", stroke: `var(--${k})`, "stroke-width": 6, "stroke-linecap": "round", ...(matt ? { opacity: .6, "stroke-dasharray": "3 13" } : {}) })); if (!a) add(schrift([m, y - s * 92], "+ " + w, "t-" + k)); };
  for (let a = 0; a < 12; a += 3) { const da = !a || t !== null && t > a / 3 * 500; if (da || a === 3) bogen(a, 3, 1, "klein", !da); }
  for (let a = 0; a < 12; a += 4) { const da = !a || t !== null && t > a / 4 * 660; if (da || a === 4) bogen(a, 4, -1, "gross", !da); }
  if (t !== null && t > 2100) add(el("circle", { cx: P(12), cy: y, r: 30, fill: "var(--z)", "fill-opacity": .18, stroke: "var(--z)", "stroke-width": 5 }));
  for (let n = 0; n <= 14; n++) add(schrift([P(n), y], String(n), n === 12 && t > 2100 ? "t-z" : ""));
}
spruenge();
zahlFrage($("a-haupt"), { frage: "What is the first number after 0 that both rows hit?", einheit: "", wert: 12, dann: () => bewegung(Z("nenner-1"), 2400, spruenge, 92),
  ok: "3, 6, 9, 12 and 4, 8, 12. Both 3 and 4 divide into 12. A number like this for all the denominators is called the <b>least common denominator</b>, or LCD.",
  fehler: [{ wert: 7, text: "You worked out 3 + 4. But 7 is in neither row: 3, 6, 9 … and 4, 8 …" }, { wert: 0, text: "Both start at 0. We want the next number they share." }, { wert: 24, text: "Both rows hit 24 too. But there is a smaller one." }],
  sonst: "Count both rows: 3, 6, 9 … and 4, 8 …", hilfen: ["The top row hits 3, 6, 9, 12.", "The bottom row hits 4, 8, 12.", "Both hit 12."] });
function weg(svg, p, q, c, { x = X, tage = ["Sat", "Sun"], einheit = "km", zaun = false } = {}) {
  const add = neu(svg, 330), L = 40, W = 640, a = W / p, b = W / q, y = 130, h = 56;
  if (zaun) for (let i = 0; i < 45; i++) { const xx = L + i * W / 45 + 1.5; add(el("path", { d: `M${xx} ${y + h + 6}V${y}l5.6-9l5.6 9V${y + h + 6}Z`, fill: xx < L + a - 3 ? "var(--klein)" : xx < L + a + b - 3 ? "var(--gross)" : "var(--papier)", "fill-opacity": xx < L + a + b - 3 ? .75 : 1, stroke: "var(--leise)", "stroke-width": 1.5 })); }
  else { add(el("rect", { x: L, y, width: W, height: h, rx: 8, fill: "var(--papier)", stroke: "var(--leise)", "stroke-width": 3, "stroke-dasharray": "9 7" })); [[L, a, "klein"], [L + a, b, "gross"]].forEach(([s, w, k]) => add(el("rect", { x: s, y, width: w, height: h, fill: `var(--${k})`, "fill-opacity": .3, stroke: `var(--${k})`, "stroke-width": 4 }))); }
  [[L + a / 2, p, tage[0], "klein"], [L + a + b / 2, q, tage[1], "gross"]].forEach(([m, n, t, k]) => {
    if (zaun) add(el("rect", { x: m - 32, y: y + 9, width: 64, height: 40, rx: 8, fill: "var(--papier)" })); add(schrift([m, y + h / 2 + 2], t, "t-" + k));
    add(linie([m - 17, 60], [m + 17, 60], { stroke: "var(--text)", "stroke-width": 3 })); add(gross(schrift([m, 38], X, "t-z"), 38)); add(gross(schrift([m, 86], n), 38)); });
  const klammer = (r, yy, t, k) => { add(linie([L, yy], [r, yy], { stroke: "var(--text)", "stroke-width": 3 })); for (const s of [L, r]) add(linie([s, yy - 9], [s, yy + 9], { stroke: "var(--text)", "stroke-width": 3 })); add(gross(schrift([(L + r) / 2, yy + 32], t, k), 38)); };
  klammer(L + a + b, 212, `${c} ${einheit}`, ""); klammer(L + W, 278, `${x} ${einheit}`, "t-z");
}
function malZwoelf(t) {
  const { add, ort } = glBild(Z("nenner-2"), [{ o: X, u: "3" }, "+", { o: X, u: "4" }, "=", { z: "7" }], { h: 330 }), y = 290;
  [[0, "4x"], [2, "3x"], [4, "84"]].forEach(([i, s], j) => { const ab = 300 + j * 900, u = weich(t, ab, 500); if (t < ab) return;
    const m = ort[i]; add(linie([m, 175], [m, 175 + 70 * u], { stroke: "var(--klein)", "stroke-width": 5 })); if (u === 1) { add(el("path", { d: `M${m - 11} 233l11 13l11-13`, fill: "none", stroke: "var(--klein)", "stroke-width": 5, "stroke-linecap": "round" })); add(gross(schrift([m, y], s, i < 4 ? "t-z" : ""), 56)); } add(gross(schrift([m + 14, 208], "· 12", "t-klein", "start"), 34)); });
  if (t > 1700) add(gross(schrift([ort[1], y], "+"), 56)); if (t > 2600) add(gross(schrift([ort[3], y], "="), 56));
}
weg(Z("nenner-2"), 3, 4, 7);
zahlFrage($("a-glied"), { offen: true, frage: "Step 1 of 2: {x/3} becomes 4x. How many x does {x/4} become when you multiply it by 12?", einheit: "x", wert: 3, ok: "12 ÷ 4 = 3. {x/4} becomes 3x.",
  fehler: [{ wert: 48, text: "You worked out 12 · 4. But x is divided by 4 and multiplied by 12: 12 ÷ 4." }, { wert: 4, text: "{x/3} becomes 4x. {x/4} has a 4 in the denominator: what is 12 ÷ 4?" }, { wert: 12, text: "Times 12 is right. But it is still divided by 4 too." }], sonst: "Do it like {x/3}: there, 12 ÷ 3 = 4.",
  hilfen: ["x is divided by 4 and multiplied by 12.", "Work out 12 ÷ 4.", "12 ÷ 4 = 3. It is 3x."], dann: () => { schrittZwei(); inSicht($("a-glied2")); } });
const schrittZwei = () => wahl($("a-glied2"), { frage: "Step 2 of 2: What do you have when both sides of the equation are multiplied by 12?", dann: () => bewegung(Z("nenner-2"), 2900, malZwoelf, 92), antworten: [
  ["{4x + 3x = 7}", false, "The left side is now 12 times as much, but the right side stayed the same. Then the equation is no longer true."],
  ["{4x + 3x = 84}", true, "Every part is multiplied by 12, also the 7: 7 · 12 = 84. These parts are called <b>terms</b>. Now 7x = 84, so x = 12. The trail is 12 km long."],
  ["{4x + 3x = 19}", false, "On the right, 12 was added. But the left side was multiplied by 12."]] });
weg(Z("nenner-3"), 2, 5, 14);
heft("heft-2", [
  ["Write the equation. 2 and 5 both divide into 10. This 10 is the LCD.", "x/2 + x/5 = 14", "· 10"],
  ["A term is each piece between +, − and =. Multiply every term by 10: 10 ÷ 2 = 5, 10 ÷ 5 = 2, and the 14 is multiplied by 10 too.", "5x + 2x = 140"],
  ["Add up the x’s: 5x and 2x are 7x.", "7x = 140", "÷ 7"],
  ["Divide both sides of the equation by 7.", "x = 20"],
  ["Check in the first line: half of 20 is 10, one fifth is 4. That is 14 in all. It works.", "10 + 4 = 14"]]);
weg(Z("nenner-4"), 2, 3, 15);
zahlFrage($("a-fluss"), { frage: "How long is the whole path?", einheit: "km", wert: 18, dann: () => weg(Z("nenner-4"), 2, 3, 15, { x: "18" }),
  ok: "Times 6: {3x + 2x = 90}. So 5x = 90 and x = 18. Check: 18 ÷ 2 = 9 and 18 ÷ 3 = 6. 9 + 6 = 15.",
  fehler: [{ wert: 3, text: "The path has to be longer than 15 km. Did you multiply the 15 by 6 too?" }, { wert: 90, text: "15 · 6 = 90 is right. But the left side has 5x. Now divide by 5." }, { wert: 37.5, text: "You added the denominators. Instead, multiply every term by 6." }, { wert: 75, text: "You worked out 15 · 5. Look for a number that both 2 and 3 divide into." }, { wert: 30, text: "It would be 30 km if 15 km were only half of it. But the 15 km also include the third." }],
  sonst: "Which number do both 2 and 3 divide into? Multiply every term by it.", hilfen: ["2 and 3 both divide into 6. Multiply every term by 6.", "6 ÷ 2 = 3 and 6 ÷ 3 = 2. On the right, 15 · 6 = 90. So {3x + 2x = 90}.", "5x = 90. Divide by 5: 90 ÷ 5 = 18."] });
glBild(Z("plus-1"), PAUSE(12, X, 1, 4));
heft("heft-3", [
  ["Write the equation: distance divided by speed is the walking time. Then add the 1-hour break. x is not 0.", "12/x + 1 = 4", "− 1"],
  ["First get rid of the break, on both sides of the equation. Then the fraction is alone.", "12/x = 3", "· x"],
  ["Now it works like before: times x.", "12 = 3 · x", "÷ 3"],
  ["Divide both sides of the equation by 3.", "4 = x"],
  ["Check in the first line: 12 ÷ 4 = 3, plus the 1-hour break is 4 in all. It works.", "12/4 + 1 = 4"]]);
glBild(Z("plus-2"), PIZZA(24, X, 2, 8));
zahlFrage($("a-pizza"), { frage: "How many people share the pizza?", einheit: "people", wert: 4, dann: () => glBild(Z("plus-2"), PIZZA(24, "4", 2, 8)),
  ok: "Without the drink each person pays 8 − 2 = €6. So {24/x = 6}, then {24 = 6 · x} and x = 4. Check: 24 ÷ 4 = 6 and 6 + 2 = 8.",
  fehler: [{ wert: 3, text: "You worked out 24 ÷ 8. But the €8 also includes the drink." }, { wert: 6, text: "Each person pays €6 for the pizza. So how many people are there?" }, { wert: 2.4, text: "You added the €2. The drink is already in the €8, so it has to come out." }],
  sonst: "How much does each person pay just for the pizza, without the drink?", hilfen: ["Subtract 2 from both sides of the equation: {24/x = 6}.", "Multiply both sides of the equation by x: {24 = 6 · x}.", "Divide by 6: 24 ÷ 6 = 4."] });
function tueten(t = null) {
  const add = neu(Z("klammer-1"), t === null ? 270 : 370);
  for (let i = 0; i < 3; i++) { const m = 130 + i * 230; add(el("path", { d: `M${m - 88} 40l11 14l11-14l11 14l11-14l11 14l11-14l11 14l11-14l11 14l11-14l11 14l11-14l11 14l11-14l11 14l11-14V250H${m - 88}Z`, fill: "#e9d3ae", stroke: "#8a5a20", "stroke-width": 4, "stroke-linejoin": "round" }));
    const e = add(gross(schrift([m, 110], "x"), 60)); e.style.fill = "#8a1660"; e.style.stroke = "#e9d3ae";
    for (let j = 0; j < 2; j++) { const u = t === null ? 0 : weich(t, 300 + i * 500, 700), zx = 400 + (i * 2 + j) * 52, x = m - 34 + j * 68, y = 196; if (u) add(el("circle", { cx: x, cy: y, r: 23, fill: "none", stroke: "#8a5a20", "stroke-width": 2, "stroke-dasharray": "5 5" })); keks(add, x + (zx - x) * u, y + (315 - y) * u); } }
  if (t !== null) { nameFliegt(add(gross(schrift([215, 318], "3x", "t-z"), 60)), t, 300, [130, 110]); if (t > 1900) add(gross(schrift([315, 318], "+"), 60)); }
}
const keks = (add, x, y) => { add(el("circle", { cx: x, cy: y, r: 23, fill: "#c98a3a", stroke: "#6b3f10", "stroke-width": 3 })); for (const [a, b] of [[-8, -7], [8, -4], [-3, 9], [10, 10]]) add(el("circle", { cx: x + a, cy: y + b, r: 3.5, fill: "#3a2a1f" })); };
tueten();
zahlFrage($("a-tuete"), { frage: "{3 · (x + 2) = 3x + ?} Which number goes where the question mark is?", einheit: "", wert: 6, dann: () => bewegung(Z("klammer-1"), 2500, tueten, 92),
  ok: "3 times x is 3x, and 3 times 2 cookies is 6. The 3 multiplies everything in the parentheses (distributive property): {3 · (x + 2) = 3x + 6}.",
  fehler: [{ wert: 2, text: "In one bag, 2 cookies are added to the x. But there are 3 bags." }, { wert: 5, text: "You worked out 3 + 2. Count the cookies added to the x’s in all 3 bags." }],
  sonst: "How many cookies are added to the x’s in all 3 bags?", hilfen: ["In each bag, 2 cookies are added to the x.", "There are 3 bags.", "3 · 2 = 6."] });
function krug(svg, r, k, x = X) {
  const add = neu(svg, 250), glas = (X0, y, f) => add(el("path", { d: `M${X0 - 17} ${y - 20}h34l-5 40h-24z`, fill: f, stroke: "var(--text)", "stroke-width": 3, "stroke-linejoin": "round" }));
  [[20, 300, "Recipe", r[0], [r[1]]], [345, 355, "In the pitcher at the end", k[0], [k[1], x]]].forEach(([l, w, t, s, wa], i) => {
    add(el("rect", { x: l, y: 12, width: w, height: 226, rx: 12, fill: "none", stroke: "var(--linie)", "stroke-width": 4 })); add(schrift([l + w / 2, 46], t));
    glas(l + 42, 112, "#d9455f"); glas(l + 42, 186, "#a9d8f2"); add(gross(schrift([l + 78, 114], `${s} juice`, "", "start"), 38));
    const e = add(gross(schrift([l + 78, 188], "", "", "start"), 38));
    if (i) { const a = el("tspan", {}, x); a.style.fill = "var(--z)"; e.append(a, el("tspan", {}, ` + ${wa[0]} water`)); } else e.textContent = `${wa[0]} water`;
  });
}
krug(Z("klammer-2"), [2, 5], [6, 3]);
heft("heft-4", [
  ["Juice on top, water below, the pitcher on the left, the recipe on the right. In the end there are x + 3 cups of water in the pitcher, so never 0.", "6/(x + 3) = 2/5"],
  ["Cross multiplying means: multiply both sides of the equation by 5 and by {(x + 3)}. Then there is no fraction left. Put parentheses around x + 3, because all of it is multiplied by 2.", "6 · 5 = 2 · (x + 3)"],
  ["The 2 multiplies the x and the 3: 2 · x and 2 · 3.", "30 = 2x + 6", "− 6"],
  ["Subtract 6 from both sides of the equation.", "24 = 2x", "÷ 2"],
  ["Divide by 2. You still need 12 cups of water.", "12 = x"],
  ["Check: 12 + 3 is 15 cups of water. 6 to 15 is 3 times the recipe of 2 to 5. It works.", "6/15 = 2/5"]]);
krug(Z("klammer-3"), [2, 3], [8, 2]);
zahlFrage($("a-krug"), { frage: "How many more cups of water do you have to pour in?", einheit: "cups", wert: 10, dann: () => krug(Z("klammer-3"), [2, 3], [8, 2], "10"),
  ok: "Cross multiply: {24 = 2 · (x + 2)}, so {24 = 2x + 4}. Then 20 = 2x and x = 10. Check: 10 + 2 = 12, and 8 to 12 is 4 times the recipe of 2 to 3.",
  fehler: [{ wert: 12, text: "12 cups of water are in the pitcher at the end. 2 of them are already in it." }, { wert: 11, text: "The 2 in front of the parentheses multiplies everything inside: {2 · (x + 2) = 2x + 4}." }, { wert: 14, text: "The 4 has to come off, not be added: {24 = 2x + 4}. Subtract 4 from both sides of the equation." }, { wert: 20, text: "20 = 2x is right. Now divide by 2." }],
  sonst: "Cross multiply and put parentheses around x + 2.", hilfen: ["Cross multiply: {8 · 3 = 2 · (x + 2)}.", "Clear the parentheses: {24 = 2x + 4}.", "Subtract 4: 20 = 2x. Divide by 2: x = 10."] });
function verboten(zeig = false) {
  const add = neu(Z("verbot-1"), 330), B = (m, y, o, u, px, k = "") => { const w = Math.max(String(u).length, 2) * px * .28 + 6; add(linie([m - w, y], [m + w, y], { stroke: "var(--text)", "stroke-width": 4 })); add(gross(schrift([m, y - px * .62], o), px)); add(gross(schrift([m, y + px * .72], u, k), px)); };
  B(150, 165, "12", "x − 3", 60, "t-z"); add(linie([300, 30], [300, 300], { stroke: "var(--linie)", "stroke-width": 4 }));
  [["x = 6", "12 ÷ 3 = 4", ""], ["x = 5", "12 ÷ 2 = 6", ""], [zeig ? "x = 3" : "x = ?", zeig ? "12 ÷ 0" : "excluded", "t-z"]].forEach(([a, b, k], i) => { const y = 65 + i * 100; add(gross(schrift([335, y], a, k, "start"), 38)); add(gross(schrift([480, y], b, k, "start"), 38)); });
  if (zeig) add(linie([474, 280], [604, 250], { stroke: "var(--z)", "stroke-width": 6 }));
}
verboten();
zahlFrage($("a-verbot"), { frage: "Which number can’t you put in for x?", einheit: "", wert: 3, dann: () => verboten(true),
  ok: "3 − 3 = 0, and you can’t divide by 0. We write {x ≠ 3}. All other numbers are allowed. <br><small>A number you can’t use is called an <b>excluded value</b>.</small>",
  fehler: [{ wert: 0, text: "0 is allowed here: 0 − 3 = −3, and you can divide by −3. The denominator has to come out as 0." }, { wert: -3, text: "−3 − 3 = −6. That is not 0. Which number minus 3 is 0?" }],
  sonst: "Put your number in for x. Do you really get 0 from x − 3?", hilfen: ["The denominator must not come out as 0.", "For which number is x − 3 = 0?", "3 − 3 = 0. So 3 is excluded."] });
glBild(Z("verbot-2"), [{ o: "2x", u: "x − 4" }, "=", { o: "8", u: "x − 4" }]);
heft("heft-5", [["In this equation both denominators are the same.", "2x/(x − 4) = 8/(x − 4)", "· (x − 4)"], ["Multiplying by {(x − 4)} gets rid of the denominators.", "2x = 8", "÷ 2"], ["Divide both sides of the equation by 2.", "x = 4"]]);
wahl($("a-schein"), { frage: "Is x = 4 right?", dann: () => { const b = $("heft-5").querySelector("li:last-child b"); b.innerHTML = `<b class="urteil">✗ wrong:</b> <s>${b.innerHTML}</s>`; $("heft-5").insertAdjacentHTML("beforeend", '<p class="berichtigt"><b>✓ Correct:</b> x = 4 is excluded because 4 − 4 = 0. It is an extraneous solution. The equation has no solution: { }</p>'); glBild(Z("verbot-2"), [{ o: "8", u: "0", k: "t-z" }, "=", { o: "8", u: "0", k: "t-z" }]); }, antworten: [
  ["Yes, x = 4 is the solution.", false, "Put in 4 and work out the denominator: 4 − 4. What is under the fraction bar then?"],
  ["No, the solution is x = 0.", false, "Put in 0: the left side is then 0 ÷ (−4), which is 0. The right side is 8 ÷ (−4), which is −2. They are not equal."],
  ["No, the equation has no solution.", true, "4 − 4 = 0. Then the denominator is 0, so 4 is excluded. No other number came out. The equation has <b>no solution</b>. That is why you always check."]] });
const kl = l => `&#123;${l.length ? l.map(v => zahl(v)).join(", ") : "&nbsp;"}&#125;`, auf = l => [...l].sort((a, b) => a - b);
const DM = l => `<span class="nowrap">x ≠ ${l.map(v => zahl(v)).join(", ")}</span>`, LM = l => `<span class="nowrap">${kl(auf(l))}</span>`;
const glied = (n, was = "") => n === 0 ? "" : ` ${n < 0 ? "−" : "+"} ${Math.abs(n) === 1 && was ? "" : zahl(Math.abs(n))}${was}`;
const quad = (a, b, c) => `${a === 1 ? "" : a}x²${glied(b, "x")}${glied(c)}`, unten = p => `x ${p < 0 ? "+" : "−"} ${Math.abs(p)}`, neg = n => n < 0 ? `(${zahl(n)})` : zahl(n);
function liesZahlen(t) {
  const s = gemischtAlsKomma(t).replace(/[−–—‐‑]/g, "-").replace(/[a-z]\s*_?[12₁₂]?\s*=/gi, " ").replace(/(\d)\.(\d)/g, "$1,$2");
  return [...new Set([...s.matchAll(/([-+])?\s*(\d+(?:,\d+)?)/g)].map(m => +m[2].replace(",", ".") * (m[1] === "-" ? -1 : 1) + 0))];
}
let offenJetzt = null;
function zahlen(ziel, { frage, soll, mehrere = soll.length > 1, ok, fehler = [], probe, fehlt, hilfen, dann, offen = false }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><form class="eingabe"><span class="gefunden" hidden></span><input type="text" class="${mehrere ? "breit" : ""}" inputmode="decimal" autocomplete="off" aria-label="Your answer">
    <span class="tasten"><button type="button" aria-label="Insert a minus sign">−</button>${mehrere ? '<button type="button">and</button>' : ""}</span>
    ${mehrere ? '<span class="hinweis-klein">Separate several numbers with “and”.</span>' : ""}<button class="haupt">${symbol("check")}Check</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Help me</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), da = [], schon = box.querySelector(".gefunden"), passt = v => soll.find(s => nahe(s, v, .001)), z = v => `<span class="nowrap">${zahl(v)}</span>`;
  let feld = box.querySelector("input"), versuche = 0, stufe = 0, zu = false; if (ziel.id === "a-ueben") offenJetzt = () => soll.find(s => !da.includes(s));
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); }, hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${T(t)}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step"; };
  h.onclick = () => { mehr(); zeig(hilfeText(), "hinweis"); };
  box.querySelectorAll(".tasten button").forEach(b => { b.onpointerdown = e => e.preventDefault();
    b.onclick = () => { if (zu) return; feld.focus({ preventScroll: true }); feld.setRangeText(b.textContent === "and" ? " and " : b.textContent, feld.selectionStart, feld.selectionEnd, "end"); }; });
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    if (/√|root|sqrt/i.test(feld.value)) return zeig("<p>Work out the square root first. Type in the number.</p>", "hinweis");
    const n = liesZahlen(feld.value); if (!n.length) return zeig("<p>Please type a number, no words.</p>", "hinweis");
    const gut = n.map(passt).filter(v => v !== undefined), falsch = n.filter(v => passt(v) === undefined);
    if (!falsch.length) {
      const neu = gut.filter(v => !da.includes(v)); da.push(...neu);
      if (da.length === soll.length) {
        schon.hidden = true; feld.value = da.map(v => zahl(v)).join(" and "); zu = true; feld.readOnly = true; box.classList.add("geloest"); box.querySelector(".haupt").hidden = h.hidden = box.querySelector(".tasten").hidden = true; box.querySelector(".hinweis-klein")?.remove();
        zeig(`<p><strong>Correct.</strong> ${T(ok)}</p>`, "ok"); if (!offen) geloest(ziel, aus); dann && dann(versuche, stufe); return;
      }
      const leer = feld.cloneNode(); leer.value = ""; feld.replaceWith(leer); feld = leer; schon.hidden = false; schon.textContent = `Found: ${da.map(v => zahl(v)).join(" and ")}`; feld.focus({ preventScroll: true });
      return zeig(`<p>${z(da[0])} ${neu.length ? "is right. But one number is still missing." : "was already found. There is still another number missing."} ${T(fehlt(da[0]))}</p>`, "hinweis");
    }
    versuche++; const v = falsch[0], f = naechsterFehler(fehler, v, .02);
    let t = `<p>${gut.length ? `${z(gut[0])} is right. ${z(v)} is not right. ` : ""}${T(f ? f.text : probe(v))}</p>`;
    if (versuche >= 2) { mehr(); t += "<p><strong>Let’s go through it together:</strong></p>" + hilfeText(); }
    zeig(t, "hinweis"); feld.select();
  };
}
function kette(ziel, liste, i = 0, vorher = "") {
  const s = liste[i], letzter = i === liste.length - 1, offen = !letzter || s.offen; s.bild?.();
  const frage = `${vorher ? `<span class="schon"><strong>Correct.</strong> ${T(vorher)}</span>` : ""}${liste.length > 1 ? `Step ${i + 1} of ${liste.length}: ` : ""}${T(s.frage)}`;
  const weiter = (v, h) => { s.dann?.(v, h); if (letzter) return; kette(ziel, liste, i + 1, s.ok); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel.firstChild); };
  if (!s.antworten) return zahlen(ziel, { ...s, frage, offen, dann: weiter });
  ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.querySelector(".antwort");
  for (const [t, stimmt, r] of s.antworten) { const b = document.createElement("button"); b.type = "button"; b.innerHTML = T(t); box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Correct.</strong> " : ""}${T(stimmt ? s.ok : r)}</p>`; inSicht(aus);
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; if (!offen) geloest(ziel, aus); weiter(0, 0); } }; }
}
function strahl(add, y, von, bis, { loch = [], pkt = [], alle = true, faellt = 0, da = 1 } = {}) {
  const P = v => 50 + (v - von) / (bis - von) * 600; add(linie([24, y], [682, y], { stroke: "var(--text)", "stroke-width": 4 })); add(el("path", { d: `M700 ${y}l-18-10v20z`, fill: "var(--text)" }));
  for (let v = von; v <= bis; v++) { const wichtig = loch.includes(v) || pkt.includes(v); add(linie([P(v), y - 9], [P(v), y + 9], { stroke: "var(--text)", "stroke-width": 3 })); if (alle || wichtig || v === 0) add(schrift([P(v), y + 42], zahl(v), wichtig && da === 1 ? "t-z" : "")); }
  for (const v of loch) if (da) { const r = 15 * da; add(el("circle", { cx: P(v), cy: y, r, fill: "var(--papier)", stroke: "var(--z)", "stroke-width": 5 })); }
  const frei = loch.filter(v => !pkt.includes(v)), nah = frei.length > 1 && Math.abs(P(frei[0]) - P(frei[1])) < 130;
  if (da === 1) for (const x of nah ? [(P(frei[0]) + P(frei[1])) / 2] : frei.map(P)) add(gross(schrift([Math.max(x, 66), y - 36], "excluded", "t-z"), 26));
  for (const v of pkt) { const u = loch.includes(v) ? faellt : 0; add(el("circle", { cx: P(v), cy: y + 190 * u * u, r: 12, fill: "var(--gut)", opacity: u > .6 ? (1 - u) / .4 : 1 })); }
}
const verbotSchritt = (p, mitNull, mehr = {}) => ({ frage: mitNull ? "Which two numbers are excluded values for x?" : "Which number is an excluded value for x?", soll: mitNull ? [0, p] : [p],
  ok: `${mitNull ? "At x = 0 the denominator x equals 0. " : ""}At x = ${zahl(p)} the denominator {${unten(p)}} equals 0. So ${DM(mitNull ? [0, p] : [p])}.`,
  fehler: [{ wert: -p, text: `Put ${zahl(-p)} into {${unten(p)}}: you get ${zahl(-2 * p)}, not 0. Watch the sign.` }, ...(mitNull ? [] : [{ wert: 0, text: `0 is allowed here: if you put 0 into {${unten(p)}}, the denominator is ${zahl(-p)}.` }])],
  probe: v => `Put in ${zahl(v)}: {${unten(p)}} is then ${zahl(v - p)}. So the denominator is not 0. We want the numbers that make a denominator 0.`, fehlt: d => d ? "Look at the other fraction: there the denominator is just x." : `Look at the other fraction: when does {${unten(p)}} equal 0?`,
  hilfen: [...(mitNull ? ["Under the first fraction bar there is just x. So x can’t be 0."] : []), `When is {${unten(p)} = 0}?`, `At x = ${zahl(p)}. ${mitNull ? `The excluded values are 0 and ${zahl(p)}.` : `The excluded value is ${zahl(p)}.`}`], ...mehr });
function loesSchritt([a, b, c], vor, tabu, mehr = {}) {
  const w = Math.sqrt(b * b - 4 * a * c), n = 2 * a, x = [(-b + w) / n, (-b - w) / n], L = x.filter(v => !tabu.includes(v)), weg = x.filter(v => tabu.includes(v)), g = `{${quad(a, b, c)} = 0}`;
  const schluss = weg.length ? `${zahl(weg[0])} is excluded, so you cross out ${zahl(weg[0])}. It is an extraneous solution. Solution set: ${LM(L)}` : `Both numbers are allowed. Solution set: ${LM(L)}`, formelZ = `{x₁,₂ = (${zahl(-b)} ± ${w})/${n}}`;
  return { frage: "Work on paper. Which numbers solve the equation? Give all the ones that are allowed.", soll: L, mehrere: true, ok: `In standard form: ${g}. ${formelZ}, so ${zahl(x[0])} and ${zahl(x[1])}. ${schluss}.`,
    fehler: [...weg.map(v => ({ wert: v, text: `At ${zahl(v)} a denominator becomes 0. So ${zahl(v)} is excluded and is not a solution.` })), ...tabu.map(v => ({ wert: v, text: `${zahl(v)} is excluded, because it makes a denominator 0.` })), ...[(b + w) / n, (b - w) / n].map(v => ({ wert: v, text: `Watch the −b in the quadratic formula: in standard form the equation is ${g}. b is ${zahl(b)}, so −b = ${zahl(-b)}.` })), ...[-b + w, -b - w].map(v => ({ wert: v, text: `At the end, divide by 2a, which is ${n}.` }))].filter((f, i, l) => !L.includes(f.wert) && l.findIndex(q => q.wert === f.wert) === i),
    probe: v => `Check ${zahl(v)} in the standard form ${g}: the left side comes to ${zahl(a * v * v + b * v + c)}, not 0.`, fehlt: () => "The quadratic formula has ±: work it out once with plus and once with minus.",
    hilfen: [...vor, `Move everything to one side: ${g}.`, `Quadratic formula with a = ${a}, b = ${zahl(b)} and c = ${zahl(c)}: ${formelZ}.`, `These are ${zahl(x[0])} and ${zahl(x[1])}. ${schluss}.`], ...mehr };
}
const GD = [{ o: "6", u: X }, "=", { o: "4", u: "x − 5" }];
const defBild = (t = null) => { const { add } = glBild(Z("def-1"), GD, { h: 330 }); strahl(add, 252, -2, 8, t === null ? {} : { loch: [0, 5], da: weich(t, 300, 900) }); };
defBild();
kette($("a-def"), [verbotSchritt(5, true),
  { frage: `How do you write the excluded values? An example: if 2 and 7 are excluded, you write ${DM([2, 7])}.`, ok: `${DM([0, 5])} means: x can be any number except 0 and 5. The number line has holes at these two places.`, dann: () => bewegung(Z("def-1"), 1300, defBild), antworten: [
    ["<span class=\"nowrap\">x = 0, 5</span>", false, "That would mean x equals 0 or 5. But these are exactly the two numbers x can’t be."],
    [DM([5]), false, "5 is right. But the first fraction bar has just x under it. So which other number is excluded?"],
    [DM([0, 5]), true]] }]);
function terrasse(t = null) {
  const { add, ort } = glBild(Z("quadrat-1"), [{ o: "15", u: X }, "=", { z: "x − 2" }], { h: t === null ? 400 : 330 });
  if (t === null) { add(el("rect", { x: 210, y: 200, width: 260, height: 140, fill: "var(--gross)", "fill-opacity": .18, stroke: "var(--gross)", "stroke-width": 5 })); add(gross(schrift([340, 270], "15 m²", "t-gross"), 38)); add(gross(schrift([340, 372], "x m", "t-z"), 38)); add(gross(schrift([490, 270], "(x − 2) m", "t-z", "start"), 38)); return; }
  [["15 = x · (x − 2)", 300, 222], ["15 = x² − 2x", 1500, 292]].forEach(([s, ab, y]) => { const u = weich(t, ab, 600); if (u) { const e = add(gross(schrift([360, y], s), 52)); e.setAttribute("opacity", u); } });
}
terrasse();
kette($("a-quadrat1"), [{ frage: "Multiply both sides of the equation by x. What do you have then?", dann: () => bewegung(Z("quadrat-1"), 2300, terrasse), ok: "On the right, every term is multiplied by x, and x · x is x². Now there is an x². Move everything to one side: {x² − 2x − 15 = 0}. The quadratic formula gives 5 and −3. A length is never negative: the patio is 5 m long and 3 m wide.", antworten: [
  ["{15 = x² − 2x}", true],
  ["{15 = x² − 2}", false, "The x was multiplied by x, but the 2 was not. Put parentheses around x − 2: {x · (x − 2)}."],
  ["{15 = 2x − 2x}", false, "2x is x + x. But here it is x times x, which is x²."]] }]);
function malBeide(zeilen, t = 1e6) {
  const { add, ort } = glBild(Z("quadrat-2"), [{ o: "4", u: X }, "+", { o: "1", u: "x − 3" }, "=", { z: "1" }], { h: 390 }), y = 344, M = [140, 366, 576];
  add(gross(schrift([360, 196], "each term · x · (x − 3)", "t-klein"), 36));
  zeilen.forEach((s, i) => { const a = ort[i * 2], ab = 200 + i * 900, u = weich(t, ab, 500); if (!s || t < ab) return; const p = [a + (M[i] - a) * .2, 224], q = [p[0] + (M[i] - p[0]) * u, 224 + 78 * u];
    add(linie(p, q, { stroke: "var(--klein)", "stroke-width": 5 })); if (u === 1) { add(el("circle", { cx: q[0], cy: q[1], r: 6, fill: "var(--klein)" })); add(gross(schrift([M[i], y], s, "t-z"), s === "?" ? 56 : 42)); } });
  if (zeilen.every(s => s && s !== "?") && t > 2300) { add(gross(schrift([274, y], "+"), 42)); add(gross(schrift([446, y], "="), 42)); }
}
kette($("a-quadrat2"), [
  { frage: "What does {4/x} become when you multiply it by {x · (x − 3)}?", bild: () => malBeide(["?", "", ""]), ok: "“Divided by x” and “times x” undo each other, so x divides out. You are left with times {(x − 3)}. In the second fraction, x − 3 divides out, leaving {1 · x}.", antworten: [
    ["{4 · x}", false, "The denominator is x. So the x divides out, not the parentheses. What is left of the LCD?"],
    ["{4}", false, "The x divides out. But you still have to multiply by {(x − 3)}."],
    ["{4 · (x − 3)}", true]] },
  { frage: "On the right is the 1, without a fraction. What does it become?", bild: () => malBeide(["4 · (x − 3)", "1 · x", "?"]), dann: () => bewegung(Z("quadrat-2"), 2900, t => malBeide(["4 · (x − 3)", "1 · x", "x · (x − 3)"], t)), ok: "The 1 is multiplied too: {1 · x · (x − 3)}. Now there is no fraction left: {4 · (x − 3) + 1 · x = x · (x − 3)}. On the right you get an x² again. The next page shows how to continue.", antworten: [
    ["{1}", false, "Then everything on the left would be multiplied, but not the right side. The equation is only true if you multiply every term."],
    ["{x · (x − 3)}", true],
    ["{x − 3}", false, "The 1 has no x in a denominator, so nothing divides out. The whole LCD stays."]] }]);
glBild(Z("quadrat-3"), [{ o: "3", u: X }, "+", { o: "2", u: "x − 2" }, "=", { z: "1" }]);
const WURZEL = s => `√<span class="ol">${s}</span>`;
heft("heft-6", [
  ["First write down the excluded values. The denominators are x and x − 2. So 0 and 2 are excluded.", DM([0, 2])],
  ["The LCD is {x · (x − 2)}. Multiply every term by it.", "3/x + 2/(x − 2) = 1", "· x · (x − 2)"],
  ["In the first fraction x divides out, in the second x − 2. The 1 is multiplied too.", "3 · (x − 2) + 2 · x = x · (x − 2)"],
  ["Clear the parentheses. x · x is x².", "3x − 6 + 2x = x² − 2x"]]);
heft("heft-7", [
  ["Add the x’s on the left: 3x and 2x are 5x.", "5x − 6 = x² − 2x", "− 5x + 6"],
  ["Move everything to one side and leave 0 on the other. On the right: −2x − 5x = −7x.", "0 = x² − 7x + 6"],
  ["Read off: a = 1, b = −7, c = 6. Put them into the quadratic formula. −b is 7.", `x₁,₂ = ${bruch("7 ± " + WURZEL("(−7)² − 4 · 1 · 6"), "2 · 1")}`],
  ["Under the square root is 49 − 24 = 25. The square root of 25 is 5.", `x₁,₂ = ${bruch("7 ± 5", "2")}`],
  ["Once with plus: 12 ÷ 2. Once with minus: 2 ÷ 2.", "x₁ = 6, x₂ = 1"],
  ["Compare with the excluded values: 6 and 1 are not excluded. Check 6 in the original equation:", "3/6 + 2/4 = 1"],
  ["Check 1: the second denominator is 1 − 2 = −1, so 3 − 2 = 1. It works. Write down the solution set.", LM([1, 6])]]);
const GJ = [{ o: "4", u: X }, "+", { o: "3", u: "x + 3" }, "=", { z: "1" }];
const mitStrahl = (svg, teile, loch, pkt, mehr = {}) => { const alle = [0, ...loch, ...pkt], von = Math.min(...alle) - 1, bis = Math.max(...alle) + 1, { add } = glBild(svg, teile, { h: 330 }); strahl(add, 252, von, bis, { loch, pkt, alle: bis - von < 11, ...mehr }); };
glBild(Z("quadrat-4"), GJ);
kette($("a-quadrat4"), [verbotSchritt(-3, true),
  { frage: "The LCD is {x · (x + 3)}. What do you have when every term is multiplied by it?", ok: "{4 · (x + 3) + 3x = x · (x + 3)}. No fractions left.", antworten: [
    ["{4 · (x + 3) + 3x = 1}", false, "The left side is right. But the 1 on the right is also multiplied by {x · (x + 3)}."],
    ["{4x + 3 · (x + 3) = x · (x + 3)}", false, "Something is swapped on the left. In {4/x} the x divides out. What is left of the LCD?"],
    ["{4 · (x + 3) + 3x = x · (x + 3)}", true]] },
  loesSchritt([1, -4, -12], ["Clear the parentheses: {4x + 12 + 3x = x² + 3x}."], [0, -3], { dann: () => mitStrahl(Z("quadrat-4"), GJ, [0, -3], [6, -2]) })]);
const GS = [{ o: "x²", u: "x − 3" }, "=", { o: "x + 6", u: "x − 3" }];
const scheinBild = (t = null, pkt = []) => { const { add } = glBild(Z("quadrat-5"), GS, { h: 380 }); strahl(add, 262, -4, 5, { loch: t === null ? [] : [3], pkt, faellt: t === null ? 0 : weich(t, 1100, 1100) }); };
scheinBild();
kette($("a-quadrat5"), [verbotSchritt(3, false),
  { ...loesSchritt([1, -1, -6], ["Multiply both sides of the equation by {(x − 3)}: {x² = x + 6}."], []), bild: () => scheinBild(0), frage: "Multiply both sides of the equation by {(x − 3)}. Then you have {x² = x + 6}. Which two numbers do you get for x?", ok: "Standard form: {x² − x − 6 = 0}. {x₁,₂ = (1 ± 5)/2}, so 3 and −2.",
    hilfen: ["Move everything to one side: {x² − x − 6 = 0}.", "Quadratic formula with a = 1, b = −1 and c = −6: {x₁,₂ = (1 ± 5)/2}.", "6 ÷ 2 = 3 and −4 ÷ 2 = −2."] },
  { frage: `You got 3 and −2. At the start you found: ${DM([3])}. What is the solution set?`, bild: () => scheinBild(0, [3, -2]), dann: () => bewegung(Z("quadrat-5"), 2400, t => scheinBild(t, [3, -2])), ok: `3 is excluded, so it drops out. It is an extraneous solution. Only −2 is left: ${LM([-2])}. Check −2: left side 4 ÷ (−5), right side 4 ÷ (−5). It works.`, antworten: [
    [LM([-2, 3]), false, "Compare with the excluded values: is each of the two numbers allowed?"],
    [LM([-2]), true],
    [LM([3]), false, "Put 3 into the denominator x − 3. What do you get?"],
    [LM([]), false, "Empty braces mean: no solution. Check the two numbers one at a time: is −2 excluded too?"]] }]);
const X2 = []; for (let p = -5; p <= 5; p++) if (p) for (let a = 1; a <= 12; a++) for (let b = 1; b <= 10; b++) for (const c of [1, 2]) { const B = -(c * p + a + b), C = a * p, w = Math.sqrt(B * B - 4 * c * C), l = [(-B + w) / 2 / c, (-B - w) / 2 / c]; if (w > 0 && B && l.every(v => Number.isInteger(v) && Math.abs(v) <= 9) && Math.max(0, p, ...l) - Math.min(0, p, ...l) < 12 && ![[3, 2, 2, 1], [4, 1, 3, 1], [4, 3, -3, 1]].some(q => q.join() === [a, b, p, c].join())) X2.push([a, b, p, c, B, C, l]); }
const SCHEIN = []; for (let p = -6; p <= 6; p++) for (let s = -6; s <= 6; s++) if (p * s < 0 && p + s > 0 && !(p === 3 && s === -2)) SCHEIN.push([p, s]);
function stelleX2(art) {
  const text = "Solve the rational equation. ";
  if (art === "schein") {
    const [p, s] = wuerfel(SCHEIN), m = p + s, n = -p * s, u = unten(p), r = `${m === 1 ? "" : m}x + ${n}`, teile = [{ o: "x²", u }, "=", { o: r, u }];
    return { art, x: `s${p},${s}`, text: `${text}{x²/(${u}) = (${r})/(${u})}`, frage: "", malen: v => v === undefined ? glBild($("s7"), teile) : mitStrahl($("s7"), teile, [p], [s]),
      kette: [verbotSchritt(p, false), loesSchritt([1, -m, -n], [`Both denominators are the same. Multiply both sides of the equation by {(${u})}: {x² = ${r}}.`], [p])] };
  }
  const c2 = Math.random() < .3 ? 2 : 1, [a, b, p, c, B, C, l] = wuerfel(X2.filter(q => q[3] === c2)), u = unten(p), teile = [{ o: String(a), u: X }, "+", { o: String(b), u }, "=", { z: String(c) }];
  return { art, x: `q${a},${b},${p},${c}`, text: `${text}{${a}/x + ${b}/(${u}) = ${c}}`, frage: "", malen: v => v === undefined ? glBild($("s7"), teile) : mitStrahl($("s7"), teile, [0, p], l),
    kette: [verbotSchritt(p, true), loesSchritt([c, B, C], [`The LCD is {x · (${u})}. Multiply every term by it: {${a} · (${u}) + ${b} · x = ${c === 1 ? "" : c + " · "}x · (${u})}.`, `Clear the parentheses: {${a === 1 ? "" : a}x${glied(-a * p)} + ${b === 1 ? "" : b}x = ${c === 1 ? "" : c}x²${glied(-c * p, "x")}}.`], [0, p])] };
}
function laden(svg, x = X) {
  const add = neu(svg, 250), L = 40, a = 100, W = 640;
  [[L, a, "klein"], [L + a, W - a, "gross"]].forEach(([s, w, k]) => add(el("rect", { x: s, y: 86, width: w, height: 66, fill: `var(--${k})`, "fill-opacity": .25, stroke: `var(--${k})`, "stroke-width": 4 })));
  add(schrift([L, 30], "connect", "t-klein", "start")); add(schrift([L + a + 270, 62], `240 MB, ${x} MB per second`, "t-gross")); add(gross(schrift([L + a / 2, 121], "5 s", "t-klein"), 38)); add(gross(schrift([L + a + (W - a) / 2, 121], "download", "t-gross"), 38));
  add(linie([L, 184], [L + W, 184], { stroke: "var(--text)", "stroke-width": 3 })); for (const s of [L, L + W]) add(linie([s, 175], [s, 193], { stroke: "var(--text)", "stroke-width": 3 })); add(gross(schrift([360, 218], "35 s in all"), 38));
}
laden(Z("alltag"));
wahl($("a-laden"), { frage: "Which equation fits?", dann: () => laden(Z("alltag"), "8"), antworten: [
  ["{240/x + 5 = 35}", true, "Loading time plus 5 seconds is 35 seconds. Without the 5 you have {240/x = 30}, so {240 = 30 · x} and x = 8. The phone downloads 8 MB per second. Check: 240 ÷ 8 = 30 and 30 + 5 = 35."],
  ["{x/240 + 5 = 35}", false, "Here the speed is divided by the amount. Loading time is amount divided by speed: at 10 MB per second it would be 240 ÷ 10 = 24 seconds."],
  ["{240/(x + 5) = 35}", false, "Here the 5 is added to the speed x. But the 5 is seconds, so it belongs to the time."]] });
const zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const PLAN = ["unten", "nenner"], UEBEN = sortenZiel({ plus: "Fraction plus a number", unten: "x in the denominator", klammer: "Sum in the denominator", nenner: "Numbers on the bottom" }), MOEGLICH = ["unten", "nenner", "rueck", "x2", "plus", "klammer", "schein"];
function stelle(art) {
  if (art === "x2" || art === "schein") return stelleX2(art);
  if (art === "unten" || art === "komma") {
    const rad = art === "komma" || Math.random() < .5; let x, b, text, einheit, frage;
    if (art === "komma") { [x, b] = wuerfel([[4.5, 4], [3.5, 4], [4.5, 2], [5.5, 2], [5.5, 4], [3.5, 2]]); text = `A hike is ${x * b} km long and takes ${b} hours. x is the speed in km/h. The answer is a decimal.`; }
    else if (rad) { x = wuerfel([12, 14, 15, 16, 18, 20]); b = zf(2, 5); text = `A bike trip is ${x * b} km long and takes ${b} hours. x is the speed in km/h.`; }
    else { x = zf(4, 9); do b = zf(6, 15); while (b === x); text = `${wuerfel(["A minibus", "A present", "A sports court"])} costs €${x * b} for everyone together. Each person pays €${b}. x is the number of people.`; }
    [einheit, frage] = rad ? ["km/h", "What is the speed x?"] : ["people", "How many people are there?"]; const a = x * b, form = rad ? TEMPO : PREIS;
    return { x, einheit, frage, text, malen: v => glBild($("s7"), form(a, v ?? X, b)), hilfen: [`Multiply both sides of the equation by x: {${a} = ${b} · x}.`, `Divide by ${b}: ${a} ÷ ${b} = ${zahl(x)}.`], probe: `${a} ÷ ${zahl(x)} = ${b}`,
      fehler: [[a * b, `You worked out ${a} · ${b}. After “times x” you have {${a} = ${b} · x}. What number times ${b} is ${a}?`], [a - b, "You subtracted. But the left side says “divided by x.”"], [b / a, `Something is swapped here. Divide ${a} by ${b}.`]],
      schritt: { frage: "Multiply both sides of the equation by x. What do you have then?", steht: `${a} = ${b} · x`, antworten: [[`{${a} = ${b} · x}`, true], [`{${a} · x = ${b}}`, false, `The left side is divided by x. Times x undoes that, so only ${a} is left. And what happens on the right?`], [`{${a} = ${b}}`, false, "The left side is right. But on the right you have to multiply by x too."]] } };
  }
  if (art === "nenner") {
    const [p, q, h] = wuerfel([[2, 3, 6], [2, 5, 10], [3, 4, 12], [2, 4, 4], [3, 6, 6], [3, 5, 15], [4, 6, 12]]), k = zf(h < 7 ? 2 : 1, h < 7 ? 6 : 3), s = h / p + h / q, x = h * k, c = s * k, N = c * h, wo = wuerfel(["A bike path", "A hiking trail", "A lakeside path"]), teil = n => n === 2 ? "half of it" : `one ${{ 3: "third", 4: "quarter", 5: "fifth", 6: "sixth" }[n]}`;
    return { x, einheit: "km", frage: "How long is the whole path?", text: `${wo} is x km long. On Saturday you cover ${teil(p)}, on Sunday ${teil(q)}. Together that is ${c} km. {x/${p} + x/${q} = ${c}}`, malen: v => weg($("s7"), p, q, c, { x: v ?? X }),
      hilfen: [`${p} and ${q} both divide into ${h}. Multiply every term by ${h}.`, `Then you have {${h / p}x + ${h / q}x = ${N}}.`, `Together: ${s}x = ${N}. Divide by ${s}: ${N} ÷ ${s} = ${x}.`], probe: `${x / p} + ${x / q} = ${c}`,
      fehler: [[c / s, `The path can’t be that short, because you have already covered ${c} km. Did you multiply the ${c} by ${h} too?`], [N, `${c} · ${h} = ${N} is right. But the left side has ${s}x. Now divide by ${s}.`], [c * (p + q) / 2, "You added the denominators. Instead, multiply every term by the LCD."], [c * (p + q), `You multiplied by ${p + q}. Look for a number that both ${p} and ${q} divide into.`]],
      schritt: { frage: `The LCD is ${h}. Multiply every term by ${h}. What number is on the right then?`, wert: N, steht: `${h / p}x + ${h / q}x = ${N}`, ok: `${c} · ${h} = ${N}. The left side is {${h / p}x + ${h / q}x}.`, hilfen: [`On the right is ${c}. This number is multiplied by ${h} too.`, `${c} · ${h} = ${N}.`], fehler: [[c, `You have to multiply the ${c} by ${h} as well, or the equation is not true anymore.`], [c + h, "You added. Here you multiply."]] } };
  }
  if (art === "rueck") {
    const x = zf(3, 6), c = zf(2, 3); let d; do d = zf(4, 8); while (d === x); const b = c + d, a = d * x;
    return { x: a, einheit: "€", frage: "How much does the pizza cost for everyone together?", text: `This time you already know x: there are ${x} people. Each person pays €${b}, and €${c} of that is for their drink. The rest is for the pizza. Find the number above the fraction bar.`, malen: v => glBild($("s7"), PIZZA(v ?? "?", x, c, b)),
      hilfen: [`Without the drink each person pays ${b} − ${c} = €${d}. So {?/${x} = ${d}}.`, `The opposite of “divided by ${x}” is “times ${x}.”`, `${d} · ${x} = ${a}.`], probe: `${a} ÷ ${x} + ${c} = ${b}`,
      fehler: [[b * x, `The €${b} includes the drink too. Subtract it first.`], [d, `Each person pays €${d} for the pizza. But there are ${x} people.`], [(b + c) * x, `The drink is already in the €${b}. It has to come out, not be added.`], [b * x - c, `Every person has a drink, not just one. Subtract the €${c} first.`]] };
  }
  if (art === "plus") {
    const rad = Math.random() < .5, c = rad ? 1 : zf(2, 3); let x, d; if (rad) { x = wuerfel([12, 15, 16, 18, 20]); d = zf(2, 4); } else { x = zf(3, 7); do d = zf(4, 7); while (d === x); } const b = c + d, a = x * d;
    return { x, einheit: rad ? "km/h" : "people", frage: rad ? "What is the riding speed x?" : "How many people share the pizza?", text: rad ? `A bike trip is ${a} km long. There is also a 1-hour break. Altogether it takes ${b} hours. x is your riding speed in km/h.` : `A giant pizza costs €${a} for everyone together. Each person also gets a drink for €${c}. Each person pays €${b}. x is the number of people.`, malen: v => glBild($("s7"), (rad ? PAUSE : PIZZA)(a, v ?? X, c, b)),
      hilfen: [`Subtract ${c} from both sides of the equation: {${a}/x = ${d}}.`, `Multiply both sides of the equation by x: {${a} = ${d} · x}.`, `Divide by ${d}: ${a} ÷ ${d} = ${x}.`], probe: `${a} ÷ ${x} + ${c} = ${b}`,
      fehler: [[a / b, `You worked out ${a} ÷ ${b}. But the ${b} still includes the ${c}. Take it away first.`], [d, `${d} is the value of the whole fraction. We want x: what number times ${d} is ${a}?`], [a / (b + c), `The ${c} has to come off, not be added.`], [a * d, `After “times x” you have {${a} = ${d} · x}. Now divide, don’t multiply.`]] };
  }
  const [p, q] = wuerfel([[2, 3], [2, 5], [3, 4], [3, 5], [2, 7]]), n = zf(2, 4), w = zf(1, 4), P = p * n, x = q * n - w, N = P * q;
  return { x, einheit: "cups", frage: "How many more cups of water do you have to pour in?", text: `Recipe: ${p} cups of juice for ${q} cups of water. There are already ${P} cups of juice and ${w} ${w === 1 ? "cup" : "cups"} of water in the pitcher. You pour in x more cups of water. It should taste like the recipe. {${P}/(x + ${w}) = ${p}/${q}}`, malen: v => krug($("s7"), [p, q], [P, w], v ?? X),
    hilfen: [`Cross multiply: {${P} · ${q} = ${p} · (x + ${w})}.`, `Clear the parentheses: {${N} = ${p}x + ${p * w}}.`, `Subtract ${p * w}: ${N - p * w} = ${p}x. Divide by ${p}: x = ${x}.`], probe: `${x} + ${w} = ${q * n}, and ${P} to ${q * n} is ${n} times the recipe`,
    fehler: [[x + w, `There are ${x + w} cups of water at the end. ${w} of them ${w === 1 ? "is" : "are"} already in the pitcher.`], [(N - w) / p, `The ${p} in front of the parentheses multiplies the x and also the ${w}.`], [N - p * w, `${N - p * w} = ${p}x is right. Now divide by ${p}.`], [q * n + w, `${p * w} has to come off, not be added.`]] };
}
const irrwege = (liste, x) => liste.filter(([w], i) => w > 0 && Math.abs(w - x) > .02 && !liste.slice(0, i).some(([v]) => Math.abs(v - w) < 1e-6)).map(([wert, text]) => ({ wert, text, tol: .01 }));
const zufall = (f, g) => (f.fehler || []).some(([w]) => Math.abs(w - f.x) < 1e-6) || g && (f.schritt.wert === f.x || (f.schritt.fehler || []).some(([w]) => w === f.x || w === f.schritt.wert));
let nr = 0, fig = null;
function ueben(wunsch = "") {
  const art = wunsch || PLAN[nr] || UEBEN.naechste() || wuerfel([...MOEGLICH, ...(nr > 5 ? ["komma"] : [])]), gefuehrt = !wunsch && nr < 2, vorher = fig?.x; if (!wunsch) nr++;
  do fig = { ...stelle(art), nun: 0 }; while (fig.x === vorher || zufall(fig, gefuehrt));
  const f = fig, z = f.kette ? "" : zahl(f.x), ziel = $("a-ueben");
  f.malen(); $("s7").setAttribute("aria-label", f.text.replace(/\{.*?\}/g, "") + " " + f.frage); $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").innerHTML = T(f.text.replace(/ (\{[^{}]+\})$/, '<br><b>$1</b>'));
  const fertigDann = (alle, stufe) => {
    f.malen(z);
    UEBEN.erledigt(art, { gefuehrt });
  };
  if (f.kette) { let hilfe = false;
    return kette(ziel, f.kette.map((s, i) => ({ ...s, offen: true, dann: (_, stufe) => { hilfe ||= stufe >= s.hilfen.length; if (i === f.kette.length - 1) fertigDann(1, hilfe ? 1 : 0); } }))); }
  const lang = () => { const hilfen = f.nun ? f.hilfen.slice(-1) : f.hilfen; if (f.nun && hilfen.length < 2) hilfen.unshift("Get rid of the number in front of x. It is multiplied, so you divide.");
    zahlFrage(ziel, { offen: true, frage: (f.nun ? "Step 2 of 2: " : "") + f.frage, einheit: f.einheit, wert: f.x, tol: .004, ok: `${f.hilfen.join(" ")} Check: ${f.probe}.`, hilfen, fehler: irrwege(f.fehler, f.x), sonst: f.nun ? hilfen[0] : f.hilfen[0], dann: (_, stufe) => fertigDann(hilfen.length, stufe) }); };
  if (!gefuehrt) return lang();
  f.nun = 1; const s = f.schritt;
  const zwei = () => { f.nun = 2; $("ueb-gegeben").insertAdjacentHTML("beforeend", T(`<br><strong>Correct.</strong> Now you have: <b>{${s.steht}}</b>`)); lang(); ziel.querySelector("input").focus({ preventScroll: true }); };
  if (s.antworten) {
    ziel.innerHTML = `<div class="aufgabe"><p>Step 1 of 2: ${T(s.frage)}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`; const aus = ziel.querySelector(".antwort");
    for (const [t, stimmt, r] of s.antworten) { const b = document.createElement("button"); b.type = "button"; b.innerHTML = T(t); b.onclick = () => { if (stimmt) return zwei(); aus.className = "antwort hinweis"; aus.innerHTML = `<p>${T(r)}</p>`; inSicht(aus); }; ziel.querySelector(".auswahl").append(b); }
    return;
  }
  zahlFrage(ziel, { offen: true, einheit: "", wert: s.wert, auch: f.x, tol: .004, frage: "Step 1 of 2: " + s.frage, ok: `${s.ok} ${f.hilfen[f.hilfen.length - 1]} Check: ${f.probe}.`, hilfen: s.hilfen, fehler: irrwege(s.fehler, s.wert).filter(e => e.wert !== f.x), sonst: s.hilfen[0],
    dann: () => {
      if (nahe(liesEn(ziel.querySelector("input").value), f.x, .006)) return fertigDann(1, 0);
      zwei();
    } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
$("ueb-x2").onclick = () => { ueben(fig?.art === "x2" ? wuerfel(["x2", "schein"]) : "x2"); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(() => ueben());
window.pruefLoesung = () => fig.kette ? offenJetzt() : fig.nun === 1 ? fig.schritt.wert : fig.x;
const ZAUN = x => ({ zaun: true, einheit: "m", tage: ["Mon", "Tue"], x });
weg(Z("erwisch-1"), 3, 5, 16, ZAUN(X)); weg(Z("erwisch-2"), 3, 5, 16, ZAUN(X));
const ZEILEN = [["One third and one fifth together are 16 m: {x/3 + x/5 = 16}", "This line is right. It says exactly what has been painted."], ["I multiply by 15: {5x + 3x = 16}", null], ["5x and 3x are 8x: {8x = 16}", "Here he worked correctly from the line before. But something is wrong earlier."], ["I divide by 8: {x = 2}. The fence is 2 m long.", "2 m is wrong, yes. But there is a mistake in an earlier line."]];
erwisch(ZEILEN, { form: T, richtig: { 2: T("I multiply every term by 15: {5x + 3x = 240}"), 3: "", 4: "" }, tipp: "Check each term: did he multiply it by 15?", ok: T("He multiplied the fractions by 15 but forgot the 16. The right line is {5x + 3x = 240}.") });
zahlFrage($("a-zaun"), { frage: "The whole fence is this long:", einheit: "m", wert: 30, dann: () => weg(Z("erwisch-2"), 3, 5, 16, ZAUN("30")),
  ok: "Times 15: {5x + 3x = 240}, so 8x = 240 and x = 30. Check: 30 ÷ 3 = 10 and 30 ÷ 5 = 6. 10 + 6 = 16.",
  fehler: [{ wert: 2, text: "That is his answer. Multiply the 16 by 15 too." }, { wert: 240, text: "16 · 15 = 240 is right. But the left side has 8x. Now divide by 8." }, { wert: 64, text: "You added the denominators. Instead, multiply every term by 15." }, { wert: 48, text: "It would be 48 m if the 16 m were only Monday’s third. But the 16 m also include Tuesday." }],
  sonst: "3 and 5 both divide into 15. Multiply every term by 15.", hilfen: ["3 and 5 both divide into 15. Multiply every term by 15, the 16 too.", "16 · 15 = 240. So {5x + 3x = 240}, which is 8x = 240.", "Divide by 8: 240 ÷ 8 = 30."] });
mitRucksack(Z("sofa"), 1);
zahlFrage($("a-sofa"), { frage: "How many people have to carry it so that each one has exactly 5 kg in all?", einheit: "people", wert: 10, dann: () => mitRucksack(Z("sofa"), 10),
  ok: "{40/x + 1 = 5}. Without the backpack: {40/x = 4}. Times x: {40 = 4 · x}, so x = 10. Check: 40 ÷ 10 = 4 and 4 + 1 = 5.",
  fehler: [{ wert: 8, text: "You worked out 40 ÷ 5. But the 5 kg also includes the backpack." }, { wert: 4, text: "Each person has 4 kg of the couch. So how many people are there?" }, { wert: 9, text: "Did you leave out the professor? He is carrying too." }, { wert: 6.67, text: "You added the 1 kg. The backpack is already in the 5 kg, so it has to come out." }],
  sonst: "How much can each person carry just from the couch, without the backpack?", hilfen: ["Couch divided by people, plus the backpack: {40/x + 1 = 5}.", "Subtract 1 from both sides of the equation: {40/x = 4}. Then times x: {40 = 4 · x}.", "Divide by 4: 40 ÷ 4 = 10."] });
szeneFertig();
nachHilfe("a-fluss", { seite: "links" });
nachAntwort("a-pizza", { satz: "“By myself I would have paid €26. And had the whole pizza.”" });
nachAntwort("a-zaun", { gesicht: "verlegen", satz: "“A fence that is 2 m long. And 16 m of it were already painted.”" });
starten();

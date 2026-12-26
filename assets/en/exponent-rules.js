/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const GRUND = "var(--klein)", HOCH = "var(--gross)", LILA = "var(--z)", TXT = "var(--text)";
const HM = /\^(\{[^}]*\}|[\da-z?])/g, ohne = s => s.replace(/[{}]/g, "");
const fest = s => s.replace(/[^\s<>]+(?: · [^\s<>]+)+/g, k => k.split(" · ").length < 4 ? k.replaceAll(" ", "\u00a0") : k).replace(/(\d) (mm|cm)\b/g, "$1\u00a0$2");
const H = s => typeof s === "string" ? fest(s).replace(HM, (_, e) => `<sup>${ohne(e)}</sup>`) : s;
const leeren = (svg, h, oben = 14) => { svg.setAttribute("viewBox", `0 ${-oben} 720 ${h + oben}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const zeigt = (e, u) => (e.setAttribute("opacity", Math.min(Math.max(u, 0), 1)), e);
const verteilt = (n, abst, mitte = 360) => i => mitte + (i - (n - 1) / 2) * abst;
function term(p, src, { g = 44, anker = "middle", kl = "", farbig = true } = {}) {
  const e = schrift(p, "", kl, anker); e.style.fontSize = g + "px";
  const teil = (t, k, mehr = {}) => t.split(/(\?)/).forEach(s => { if (s) { e.append(el("tspan", { ...mehr, class: s === "?" ? "t-z" : k }, s)); mehr = {}; } });
  let zurueck = 0;
  src.split(/(\^\{[^}]*\}|\^[\da-z?])/).forEach((s, i, alle) => {
    if (!s) return;
    if (s[0] === "^") { teil(ohne(s.slice(1)), farbig ? "t-gross" : kl, { dy: -g * .38, style: `font-size:${g * .66}px` }); [...e.children].slice(-1)[0].style.fontSize = g * .66 + "px"; zurueck = g * .38; return; }
    const m = farbig && alle[i + 1] && s.match(/^(.*?)(\([^()]*\)|[\dab]+|\?)$/s), dy = zurueck ? { dy: zurueck } : {}; zurueck = 0;
    if (m) { if (m[1]) { teil(m[1], kl, dy); teil(m[2], "t-klein"); } else teil(m[2], "t-klein", dy); } else teil(s, kl, dy);
  });
  return e;
}
function faktor(x, y, t, { b = 62, g = 40, op = 1, farbe = GRUND, kl = "t-klein" } = {}) {
  const k = el("g", { opacity: op }); k.append(el("rect", { x: x - b / 2, y: y - 31, width: b, height: 62, rx: 8, fill: farbe, "fill-opacity": .15, stroke: farbe, "stroke-width": 3.5 }), term([x, y + 2], t, { g, kl })); return k;
}
const punkt = (x, y, u = 1) => zeigt(el("circle", { cx: x, cy: y, r: 5, fill: TXT }), u);
const spange = (x1, x2, y, h = 12) => el("path", { d: `M${x1} ${y + h}V${y}H${x2}V${y + h}`, fill: "none", stroke: HOCH, "stroke-width": 4, "stroke-linecap": "round" });
const offen = (id, sag, bild) => { $(id).setAttribute("aria-label", sag); bild(-1); };
const laeuft = (id, ms, bild, sag, links = null) => () => { if (sag) $(id).setAttribute("aria-label", sag); bewegung($(id), ms, bild, links); };
const rechne = (ziel, o) => { aufgabe(ziel, { ...o, frage: H(o.frage), ok: H(o.ok), sonst: typeof o.sonst === "function" ? z => H(o.sonst(z)) : H(o.sonst), hilfen: (o.hilfen || []).map(H), fehler: (o.fehler || []).map(f => ({ ...f, text: H(f.text) })) });
  if (o.zeichen) ziel.querySelector("input").setAttribute("inputmode", "text"); };
function waehle(ziel, { frage, antworten, dann, weiter = false, hilfe = "" }) {
  if (!weiter) auswahl(ziel, { frage: H(frage), antworten: antworten.map(([t, s, r]) => [t, s, H(r)]), dann });
  else {
    ziel.innerHTML = `<div class="aufgabe"><p>${H(frage)}</p><div class="auswahl"></div>${hilfe && '<p><button type="button" class="hilfe" data-symbol="lightbulb">Hilf mir</button></p>'}<div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"); if (h) h.onclick = () => { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${H(hilfe)}</p>`; h.hidden = true; inSicht(aus); };
    antworten.forEach(([t, stimmt, r]) => { const b = document.createElement("button"); b.type = "button"; box.querySelector(".auswahl").append(b);
      b.onclick = () => { if (box.classList.contains("geloest")) return; aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Correct.</strong> " : ""}${H(r)}</p>`; if (stimmt) { box.classList.add("geloest"); if (h) h.hidden = true; b.style.borderColor = "var(--gut)"; dann(); } inSicht(aus); }; });
  }
  ziel.querySelectorAll(".auswahl button").forEach((b, i) => { b.innerHTML = H(antworten[i][0]); });
}
const HOCHFRAGE = "Which exponent goes in place of “?”";
const BODEN = 420, WAND = "#e9e2f3", DIELE = "#c9a27a", HOLZ = "#9a6a3c";
function zimmer(add, { kipp = 0, stapel = 0, tasse = null, blatt = null }) {
  add(el("rect", { width: 720, height: 480, fill: WAND })); add(el("rect", { y: BODEN - 14, width: 720, height: 80, fill: DIELE })); add(linie([0, BODEN - 14], [720, BODEN - 14], { stroke: "#a37c55", "stroke-width": 4 }));
  add(el("rect", { x: 470, y: 60, width: 150, height: 120, fill: "#cdeafc", stroke: "#fff", "stroke-width": 9 })); add(linie([545, 60], [545, 180], { stroke: "#fff", "stroke-width": 6 }));
  const y = BODEN - stapel, k = add(el("g", { transform: `rotate(${kipp} 440 ${y})` }));
  if (stapel) for (const x of [440, 640]) { add(el("rect", { x: x - 18, y, width: 36, height: stapel, fill: "#fff", stroke: "#77706a", "stroke-width": 1.5 })); for (let i = 3; i < stapel; i += 3) add(linie([x - 17, y + i], [x + 17, y + i], { stroke: "#c9c3b8", "stroke-width": 1 })); }
  for (const x of [440, 640]) k.append(el("rect", { x: x - 7, y: y - 104, width: 14, height: x === 640 ? 102 : 104, fill: HOLZ }));
  k.append(el("rect", { x: 415, y: y - 113, width: 250, height: 12, rx: 3, fill: "#b9834d" }));
  if (tasse) { const g = el("g", { transform: `translate(${tasse.x} ${tasse.y}) rotate(${tasse.w || 0})` }); g.append(el("path", { d: "M12 -20q14 0 12 9q-2 7 -13 6", fill: "none", stroke: "#b3261e", "stroke-width": 4 }), el("path", { d: "M-13 -26H13L10 0H-10Z", fill: "#d6402b" })); (tasse.frei ? { append: add } : k).append(g); }
  if (blatt) add(blatt);
}
function figur(svg, wie = "steht") { const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(wie); svg.append(g); return g; }
const stelle = (g, x, y, w = 0, blick = -1) => g.setAttribute("transform", `translate(${x} ${y}) rotate(${w}) scale(${1.62 * blick} 1.62)`);
function offenesPapier(add, x, y, frage) {
  add(el("rect", { x: x - 72, y: -10, width: 144, height: y + 10, fill: "#fff" })); add(el("path", { d: `M${x - 72} -10V${y}H${x + 72}V-10`, stroke: "#55504a", "stroke-width": 3, fill: "none" }));
  for (let i = 9; i < y; i += 9) add(linie([x - 69, y - i], [x + 69, y - i], { stroke: "#cfc9bd", "stroke-width": 2 }));
  frage.forEach((s, i) => { add(schrift([x - 220, 62 + i * 44], s, "t-z")).style.fontSize = "38px"; });
}
function fuss(svg, k = null, text = "", frage = ["How thick?"]) {
  const add = leeren(svg, 372, 0), y = 312, m = k === null ? 3.4 : 2.4;
  add(el("rect", { y, width: 720, height: 60, fill: DIELE })); add(linie([0, y], [720, y], { stroke: "#a37c55", "stroke-width": 3 }));
  add(el("rect", { x: 50, y: 0, width: 120, height: y - 2 * m, fill: HOLZ })); const h = add(schrift([110, 206], "Table leg")); h.style.cssText = "fill:#fff;stroke:none"; h.setAttribute("transform", "rotate(-90 110 206)");
  add(schrift([194, 218], "The gap:", "", "start")); add(schrift([194, 256], "2 mm", "", "start")); add(el("path", { d: `M220 276L182 ${y - 5}m4 -17l-4 17l17 -5`, fill: "none", stroke: TXT, "stroke-width": 4, "stroke-linecap": "round" }));
  const u = add(schrift([540, y + 32], `folded ${k === null ? 10 : Math.floor(k)} times`)); u.style.cssText = "fill:#24221f;stroke:#fff";
  if (k === null) return offenesPapier(add, 540, y, frage);
  const d = .1 * 2 ** k * m; add(el("rect", { x: 468, y: y - d, width: 144, height: d, fill: "#fff", stroke: "#55504a", "stroke-width": Math.min(3, d) }));
  for (let i = 5; i < d - 3; i += 5) add(linie([471, y - i], [609, y - i], { stroke: "#cfc9bd", "stroke-width": 1.5 }));
  if (text) add(schrift([540, y - d - 26], text, "t-klein"));
}
const FUSS = "A table leg up close. It is 2 millimeters short of the floor. Next to it is paper folded 10 times. It sticks out of the top of the picture. How thick is it?";
$("p1").setAttribute("aria-label", FUSS); fuss($("p1"));
beimZeigen["papier-1"] = einmal(filmBuehne($("papier-1"), szeneFilm("potenzen-1", "Professor Thumb is holding a sheet of paper. His table wobbles, with a 2 millimeter gap under one leg. He wonders how thick the paper will be if he folds it 10 times. He thinks each fold makes it thicker by the same amount, so after 10 folds it will be exactly 2 millimeters. He folds. From the side you can see that the paper gets twice as thick each time. Soon it is taller than 2 millimeters, but he keeps folding. After 7 folds, he can’t go on. He pushes it under the leg. The gap and the stack are drawn equally enlarged. The table tilts, and the cup slides onto his shoes. The question is how thick the paper would be after 10 folds.")));
let tipp = "";
{ const ziel = $("a-tipp"); ziel.innerHTML = '<div class="aufgabe"><p>What’s your guess: how thick would the paper be if you could fold it in half 10 times?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>'; const aus = ziel.querySelector(".antwort");
  ["exactly 2 mm", "about 1 cm", "about 10 cm", "about 1 m"].forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t[0].toUpperCase() + t.slice(1);
    b.onclick = () => { const neu = !tipp; tipp = t; ziel.querySelectorAll(".auswahl button").forEach(x => { x.style.borderColor = x === b ? "var(--akzent)" : ""; });
      aus.className = "antwort hinweis" + (neu ? "" : " mit-pfeil"); const p = aus.querySelector("p") || aus.appendChild(document.createElement("p")); p.innerHTML = `Your guess: <strong>${t}</strong>. At the end, you’ll work out for yourself whether it’s right.`; if (neu) geloest(ziel, aus); inSicht(aus); };
    ziel.querySelector(".auswahl").append(b); }); }
let gefaltet = 0;
function falten(k, u = 0, ergebnis = "?") {
  const add = leeren($("p2"), 330), x = 40, y = 290, d = 17, n = 2 ** k, w = 330 / n, h = n * d;
  const lagen = (g, x0, b) => { for (let i = 0; i < n; i++) g.append(el("rect", { x: x0, y: y - (i + 1) * d, width: b, height: d, fill: "#fff", stroke: "#55504a", "stroke-width": 2.5 })); };
  add(linie([20, y + 2], [400, y + 2], { stroke: "var(--leise)", "stroke-width": 4 }));
  const g = add(el("g")); if (!u) lagen(g, x, w); else { lagen(g, x, w / 2); const r = add(el("g", { transform: `rotate(${-180 * u} ${x + w / 2} ${y - h})` })); lagen(r, x + w / 2, w / 2); }
  for (let i = 0; i < 4; i++) { const da = i <= k, t = `${i === 1 ? "1 fold" : i + " folds"}: `; const e = add(schrift([440, 60 + i * 66], t, i === 3 ? "t-z" : "", "start")); e.append(el("tspan", { class: i === 3 && !da ? "t-z" : "t-klein" }, i === 3 && !da ? "? layers" : da ? `${2 ** i} ${i ? "layers" : "layer"}` : "…")); if (!da && i < 3) e.setAttribute("opacity", .5); if (da && i === 3) e.setAttribute("class", ""); }
}
offen("p2", "A sheet of paper seen from the side. On the right, a list: folded 0 times 1 layer, folded 3 times question mark.", () => falten(0));
$("falten").onclick = () => { const k = gefaltet; if (k >= 2) return; gefaltet++; if (gefaltet === 2) $("falten").hidden = true;
  const t0 = performance.now(); $("falten").disabled = true;
  (function s(t) { const u = ruhig ? 1 : weich(t - t0, 0, 900); if (gefaltet > 2) return; falten(k, u); if (u < 1) requestAnimationFrame(s); else { falten(k + 1); $("falten").disabled = false; $("falten").textContent = "Fold again"; $("p2").setAttribute("aria-label", `Number of folds: ${k + 1}. Number of layers: ${2 ** (k + 1)}. Find the number of layers after 3 folds.`); } })(t0); };
rechne($("a-lagen3"), { frage: "Imagine you fold the sheet 3 times in all, always in half. How many layers are there then?", einheit: "layers", wert: 8, tol: .01,
  dann: () => { gefaltet = 3; $("falten").hidden = true; laeuft("p2", 5200, t => { const i = Math.min(2, Math.floor(Math.max(t - 300, 0) / 1600)), u = weich(t, 300 + i * 1600, 1000); t >= 5000 || (i === 2 && u === 1) ? falten(3) : u === 1 ? falten(i + 1) : falten(i, u); }, "The paper is folded 3 times and has 8 layers.", 33)(); },
  ok: "Each fold doubles the number of layers: 1, 2, 4, 8. So you calculate 2 · 2 · 2 = 8. The thickness grows the same way: it doubles each time.",
  fehler: [{ wert: 6, text: "You calculated 2 · 3 or added 2 each time. Look at the picture: after folding, every layer is there twice." }, { wert: 4, text: "There are 4 layers after 2 folds. Now it gets folded once more." }, { wert: 3, text: "After just 2 folds there are already 4 layers. The third fold makes more." }, { wert: 16, text: "It takes 4 folds to get 16 layers." }],
  sonst: "Fold in the picture or with a real sheet. What happens to the layers each time?", hilfen: ["After 1 fold there are 2 layers, after 2 folds there are 4.", "After folding, every layer is there twice. So there are twice as many.", "4 · 2 = 8."] });
function kurz(t, namen = 1e6) {
  const add = leeren($("k1"), 340), y = 116;
  for (let i = 0; i < 3; i++) { const x = 130 + i * 84; add(term([x, y], "2", { g: 58, kl: "t-klein" })); if (i) add(punkt(x - 42, y + 2)); zeigt(add(schrift([x, y + 54], i + 1, "t-gross")), (namen - 1300 - i * 400) / 200); } add(term([366, y], "=", { g: 58 })); const a = add(term([412, y], "2", { g: 84, anker: "start", kl: "t-klein" })), b = add(term([462, y - 36], "3", { g: 54, anker: "start", kl: "t-gross" }));
  const h = add(schrift([510, 58], "exponent", "t-gross", "start")), g = add(schrift([436, y + 66], "base", "t-klein"));
  nameFliegt(g, namen, 400, [170, 36]); nameFliegt(h, namen, 2600, [170, 36]);
  add(linie([30, 214], [690, 214], { stroke: "var(--linie)", "stroke-width": 3 }));
  const X = i => 90 + i * 88; for (let i = 0; i < 4; i++) { add(term([X(i), 266], "7", { g: 54, kl: "t-klein" })); if (i) add(punkt(X(i) - 44, 268)); if (t >= 0) zeigt(add(schrift([X(i), 316], i + 1, "t-gross")), (t - 300 - i * 350) / 200); }
  add(term([424, 266], "=", { g: 54 })); add(t > 1800 ? term([500, 266], "7^4", { g: 64 }) : term([500, 266], "?", { g: 64 }));
}
offen("k1", "2 times 2 times 2 equals 2 to the power of 3. The 2 is called the base, the 3 is called the exponent. Below that: 7 times 7 times 7 times 7 equals question mark.", kurz);
beimZeigen["kurz-1"] = einmal(() => { if (!$("a-kurz").querySelector(".geloest")) bewegung($("k1"), 3900, t => kurz(-1, t)); });
waehle($("a-kurz"), { frage: "How do you write 7 · 7 · 7 · 7 the short way?", dann: laeuft("k1", 2300, t => kurz(t), "7 times 7 times 7 times 7 equals 7 to the power of 4"), antworten: [
  ["7 · 4", false, "7 · 4 means 7 + 7 + 7 + 7. But here we are multiplying."], ["4^7", false, "Here 4 is the base. That would be 4 · 4 · 4 · 4 · 4 · 4 · 4. But the number being multiplied is 7."],
  ["7^4", true, "7 is the number being multiplied, so it is the base. It appears 4 times, so 4 is the exponent. You read it as “7 to the fourth power.”"], ["28", false, "28 is 7 · 4, which is 7 + 7 + 7 + 7. But here we are multiplying."]] });
function kette(add, t, { y, t0 = 0, ms = 600, basis, n, abst = 100, mitte = 360, b = 62, werte = [], g = 40 }) {
  const X = verteilt(n, abst, mitte);
  for (let i = 0; i < n; i++) { const ab = t0 + i * ms, u = i ? weich(t, ab, ms * .6) : 1; if (t < ab && i) break; if (t < t0) break; add(faktor(X(i) - (1 - u) * abst, y, basis, { b, g })); if (i) add(punkt(X(i) - abst / 2, y, (u - .7) * 4)); if (werte[i]) zeigt(add(schrift([X(i), y + 58], werte[i], i === n - 1 ? "t-gross" : "")), (t - ab - ms * .6) / 150); }
}
function fuenf(t) {
  const add = leeren($("k2"), 330);
  if (t < 0) return void add(term([360, 170], "5^3 = ?", { g: 110 }));
  add(term([360, 50], t > 2100 ? "5^3 = 125" : "5^3 = ?", { g: 64 })); kette(add, t, { y: 140, t0: 200, basis: "5", n: 3, abst: 130, werte: ["5", "25", "125"] });
  if (t > 2700) zeigt(add(term([360, 282], "5 · 3 = 5 + 5 + 5 = 15", { g: 40, kl: "" })), (t - 2700) / 300);
}
offen("k2", "5 to the third power equals question mark", fuenf);
rechne($("a-wert"), { frage: "What is 5^3?", einheit: "", wert: 125, tol: .01, dann: laeuft("k2", 3200, fuenf, "5 to the third power is 5 times 5 times 5, which is 125. But 5 times 3 is 15."),
  ok: "5^3 = 5 · 5 · 5. First 5 · 5 = 25, then 25 · 5 = 125. 5 · 3 is something else: that is 5 + 5 + 5 = 15.",
  fehler: [{ wert: 15, text: "You calculated 5 · 3. But the exponent tells you how many times 5 appears, with multiplication signs in between." }, { wert: 243, text: "You calculated 3^5. The big number is the one being multiplied, so here it’s 5." }, { wert: 25, text: "25 is 5 · 5, which is 5^2. In 5^3, there is one more 5." }, { wert: 8, text: "You calculated 5 + 3. The exponent tells you how many times 5 appears, with multiplication signs in between." }, { wert: 625, text: "625 is 5^4. That’s one 5 too many." }],
  sonst: "Write out the power: how many times does 5 appear?", hilfen: ["The exponent is 3. So 5 appears 3 times: 5 · 5 · 5.", "5 · 5 = 25.", "25 · 5 = 125."] });
function vergleich(t) {
  const add = leeren($("k3"), 330, t < 0 ? 14 : 64);
  if (t < 0) { add(term([190, 160], "2^5", { g: 120 })); add(term([540, 160], "5^2", { g: 120 })); const o = add(schrift([360, 165], "or")); add(term([360, 270], "Which is more?", { g: 40, kl: "t-z" })); return o; }
  add(term([70, 80], "2^5", { g: 60 })); kette(add, t, { y: 70, t0: 300, ms: 450, basis: "2", n: 5, abst: 94, mitte: 360, werte: ["2", "4", "8", "16", "32"] });
  add(term([70, 240], "5^2", { g: 60 })); kette(add, t, { y: 230, t0: 2900, ms: 450, basis: "5", n: 2, abst: 94, mitte: 219, werte: ["5", "25"] });
  if (t > 2600) add(term([640, 72], "= 32", { g: 46 })); if (t > 3900) add(term([640, 232], "= 25", { g: 46 }));
}
offen("k3", "2 to the fifth power or 5 to the second power: which is more?", vergleich);
waehle($("a-vergleich"), { frage: "Which is more?", dann: laeuft("k3", 4300, vergleich, "2 to the fifth power is 32, 5 to the second power is 25"), antworten: [
  ["2^5", true, "2^5 = 2 · 2 · 2 · 2 · 2 = 32 and 5^2 = 5 · 5 = 25. So you can’t just swap the base and the exponent."], ["5^2", false, "5^2 = 5 · 5 = 25. Now write out 2^5: how many times does 2 appear?"],
  ["They are equal", false, "2 · 5 and 5 · 2 give the same answer. But here we have exponents. Write out both."]] });
function minusKlammer(t) {
  const add = leeren($("m1"), 300); add(term([360, 66], t > 3200 ? "(−2)^4 = 16" : "(−2)^4 = ?", { g: 76 }));
  if (t < 0) { const X = verteilt(4, 166); for (let i = 0; i < 4; i++) { add(faktor(X(i), 190, "(−2)", { b: 112 })); if (i) add(punkt(X(i) - 83, 190)); } } else kette(add, t, { y: 190, t0: 200, ms: 750, basis: "(−2)", n: 4, abst: 166, b: 112, werte: ["−2", "4", "−8", "16"] });
}
offen("m1", "Negative 2 in parentheses to the fourth power equals question mark. Written out: negative 2 times negative 2 times negative 2 times negative 2.", minusKlammer);
rechne($("a-minus1"), { frage: "What is (−2)^4?", einheit: "", zeichen: true, wert: 16, tol: .01, dann: laeuft("m1", 3600, minusKlammer, "Results along the way: negative 2, 4, negative 8, 16"),
  ok: "Step by step: −2, then 4, then −8, then 16. The sign changes every time. When a negative number is in parentheses: an even exponent (2, 4, 6 …) gives a positive result, an odd exponent (1, 3, 5 …) gives a negative result.",
  fehler: [{ wert: -16, text: "The number 16 is right. Check the sign: two negatives multiplied make a positive. Here there are four." }, { wert: -8, text: "Either you calculated −2 · 4, or one (−2) is still missing. It appears 4 times." }, { wert: 8, text: "(−2) appears 4 times, with multiplication signs in between. Work it out step by step." }],
  sonst: "Work step by step: first (−2) · (−2), then multiply the result by (−2) again.", hilfen: ["(−2) · (−2) = 4. A negative times a negative is positive.", "4 · (−2) = −8.", "−8 · (−2) = 16."] });
function minusOhne(t) {
  const add = leeren($("m2"), 300);
  if (t < 0) { add(term([360, 80], "(−2)^4 = 16", { g: 60 })); return void add(term([360, 210], "−2^4 = ?", { g: 100 })); }
  add(term([360, 66], t > 3300 ? "−2^4 = −16" : "−2^4 = ?", { g: 76 })); kette(add, t, { y: 190, t0: 200, ms: 550, basis: "2", n: 4, abst: 104, mitte: 390, werte: ["2", "4", "8", "16"] });
  if (t > 2500) { const u = weich(t, 2500, 600), x = 60 + 100 * u; add(term([x, 190], "−", { g: 64 })); if (u === 1) { add(term([190, 190], "(", { g: 76 })); add(term([590, 190], ")", { g: 76 })); } }
}
offen("m2", "For comparison: negative 2 in parentheses to the fourth power equals 16. The question: minus, 2 to the fourth power, without parentheses, equals question mark.", minusOhne);
rechne($("a-minus2"), { frage: "What is −2^4?", einheit: "", zeichen: true, wert: -16, tol: .01, dann: laeuft("m2", 3700, minusOhne, "Minus, open parenthesis, 2 times 2 times 2 times 2, close parenthesis, equals negative 16"),
  ok: "Only the 2 is right in front of the exponent. So first 2^4 = 16, then put the minus sign in front: −16. With parentheses it is 16, without parentheses −16.",
  fehler: [{ wert: 16, text: "16 is (−2)^4, with parentheses. What is right in front of the exponent here: −2 or just 2?" }, { wert: -8, text: "You calculated −2 · 4. But 2^4 means 2 · 2 · 2 · 2." }, { wert: 8, text: "2^4 means 2 · 2 · 2 · 2. And don’t forget the minus sign in front." }],
  sonst: "First work out 2^4. The minus sign comes after that.", hilfen: ["Only the 2 is right in front of the exponent. The minus sign is not part of it.", "2^4 = 2 · 2 · 2 · 2 = 16.", "Now the minus sign in front: −16."] });
const zaehler = (add, x, y, i, t, ab, ms = 260) => zeigt(add(schrift([x, y], i + 1, "t-gross")), (t - ab - i * ms) / 150);
function malnehmen(t) {
  const add = leeren($("r1"), 300), u = t < 0 ? 0 : weich(t, 300, 900), X = i => verteilt(6, 96)(i) + (i < 2 ? -22 : 22) * (1 - u), y = 190;
  add(term([360, 44], t > 3300 ? "3^2 · 3^4 = 3^6" : "3^2 · 3^4 = 3^?", { g: 58 }));
  for (const [a, b, s] of [[0, 1, "3^2"], [2, 5, "3^4"]]) { add(zeigt(spange(X(a) - 28, X(b) + 28, 142), 1 - u)); zeigt(add(term([(X(a) + X(b)) / 2, 114], s, { g: 38 })), 1 - u); }
  for (let i = 0; i < 6; i++) { add(faktor(X(i), y, "3")); if (i) add(punkt((X(i) + X(i - 1)) / 2, y)); if (t >= 0) zaehler(add, X(i), 254, i, t, 1300); }
}
offen("r1", "3 to the second power times 3 to the fourth power equals 3 to the power of question mark. Written out: two 3s, then four 3s.", malnehmen);
const HF = (wert, text) => ({ wert, text });
rechne($("a-mal"), { frage: "3^2 · 3^4 = 3^{?}<br>" + HOCHFRAGE, einheit: "", wert: 6, tol: .01, dann: laeuft("r1", 3700, malnehmen, "Six 3s in a row: 3 to the sixth power"),
  ok: "Two 3s and four more 3s make six 3s in all. When you multiply powers with the same base, you add the exponents: <span class=\"regel\">a<sup>m</sup> · a<sup>n</sup> = a<sup>m + n</sup></span>",
  fehler: [HF(8, "You calculated 2 · 4. Count again: how many 3s are in the picture?"), HF(729, "729 is the value, that’s right. But the question only asks for the exponent."), HF(2, "2 is only the first exponent. Count all the 3s.")],
  sonst: "Count how many times 3 appears in the picture.", hilfen: ["3^2 means 3 · 3. That is two 3s.", "3^4 means 3 · 3 · 3 · 3. That is four more 3s.", "2 + 4 = 6. That makes six 3s in all, so 3^6."] });
function teilen(t) {
  const add = leeren($("r2"), 330), X = verteilt(6, 100), Y = 130, Z = 236;
  add(term([360, 44], t > 3200 ? "5^6 ÷ 5^2 = 5^4" : "5^6 ÷ 5^2 = 5^?", { g: 58 })); add(linie([X(0) - 40, 183], [X(5) + 40, 183], { stroke: TXT, "stroke-width": 5 }));
  for (let i = 0; i < 6; i++) for (const y of i < 2 ? [Y, Z] : [Y]) { const u = i === 0 ? 1 : t < 0 || i > 1 ? 0 : weich(t, 500, 700); add(faktor(X(i), y, "5", { op: 1 - .65 * u })); if (u) add(linie([X(i) - 30 , y + 30], [X(i) - 30 + 60 * u, y + 30 - 60 * u], { stroke: LILA, "stroke-width": 6 })); if (i) add(punkt(X(i) - 50, y)); }
  add(schrift([X(0), 294], "5 ÷ 5 = 1", "t-z")); if (t > 1100) zeigt(add(schrift([X(1) + 66, 294], "and another 1", "t-z", "start")), (t - 1100) / 200);
  if (t >= 0) for (let i = 2; i < 6; i++) zeigt(add(schrift([X(i), 224], i - 1, "t-gross")), (t - 1900 - (i - 2) * 260) / 150);
}
offen("r2", "5 to the sixth power divided by 5 to the second power equals 5 to the power of question mark. As a fraction: six 5s on top, two 5s on the bottom. One pair is already crossed out, 5 divided by 5 is 1.", teilen);
rechne($("a-geteilt"), { frage: "5^6 ÷ 5^2 = 5^{?}<br>" + HOCHFRAGE, einheit: "", wert: 4, tol: .01, dann: laeuft("r2", 3500, teilen, "Two 5s have canceled. Four 5s are left on top: 5 to the fourth power"),
  ok: "Out of six 5s, 2 cancel. 4 are left. When you divide powers with the same base, you subtract the exponents: <span class=\"regel\">a<sup>m</sup> ÷ a<sup>n</sup> = a<sup>m − n</sup></span>",
  fehler: [HF(3, "You calculated 6 ÷ 2. Cancel in the picture: how many 5s are left on top?"), HF(8, "You added the exponents. That works for multiplying. Here you are dividing."), HF(625, "625 is the value, that’s right. But the question only asks for the exponent.")],
  sonst: "Cancel each 5 on the bottom with a 5 on top. How many are left on top?", hilfen: ["One pair is already crossed out. There is still one 5 on the bottom. Cross it out with a 5 on top, too.", "There are two 5s on the bottom. So two go away on top, too.", "6 − 2 = 4. That leaves 5^4."] });
function hochhoch(t) {
  const add = leeren($("r3"), 300), y = 176, C = [190, 530];
  add(term([360, 44], t > 3300 ? "(4^3)^2 = 4^6" : "(4^3)^2 = 4^?", { g: 58 })); add(punkt(360, y));
  C.forEach((c, j) => { const u = t < 0 ? 0 : weich(t, 400 + j * 500, 800), k = el("g"); zeigt(k, 1 - 3 * u); k.append(el("rect", { x: c - 95, y: y - 44, width: 190, height: 88, rx: 10, fill: HOCH, "fill-opacity": .12, stroke: HOCH, "stroke-width": 4 }), term([c, y + 2], "4^3", { g: 58 })); add(k);
    if (u) for (let i = 0; i < 3; i++) { const x = c + (i - 1) * 96 * u; zeigt(add(faktor(x, y, "4")), u * 2); if (i && u === 1) add(punkt(x - 48, y)); zaehler(add, x, 244, j * 3 + i, t, 1700); } });
}
offen("r3", "4 to the third power in parentheses, squared, equals 4 to the power of question mark. Below, two equal blocks: 4 to the third power times 4 to the third power.", hochhoch);
rechne($("a-hoch"), { frage: "(4^3)^2 = 4^{?}<br>" + HOCHFRAGE, einheit: "", wert: 6, tol: .01, dann: laeuft("r3", 3700, hochhoch, "Each block has three 4s, six in all: 4 to the sixth power"),
  ok: "There are 2 blocks with three 4s each, so 3 · 2 = six 4s. For a power of a power, you multiply the exponents: <span class=\"regel\">(a<sup>m</sup>)<sup>n</sup> = a<sup>m · n</sup></span>",
  fehler: [HF(5, "You calculated 3 + 2. Write out both blocks: how many 4s are there?"), HF(9, "You calculated 3 · 3. But there are 2 blocks with three 4s each."), HF(4096, "4096 is the value, that’s right. But the question only asks for the exponent.")],
  sonst: "Write out both blocks and count the 4s.", hilfen: ["(4^3)^2 means 4^3 · 4^3. That is 2 blocks.", "Each block has three 4s.", "2 blocks with three 4s each: 3 · 2 = 6. So 4^6."] });
function paare(t) {
  const add = leeren($("r4"), 310), y = 170, A = i => verteilt(6, 100)(i), Z = i => { const j = i % 3; return 360 + (j - 1) * 222 + (i < 3 ? -43 : 43); }, u = t < 0 ? 0 : weich(t, 400, 1500);
  add(term([360, 48], t > 3100 ? "2^3 · 5^3 = 10^3" : "2^3 · 5^3 = ?^3", { g: 58 }));
  const W = Array.from({ length: 6 }, (_, i) => A(i) + (Z(i) - A(i)) * u), hub = Math.sin(Math.PI * u) * 34;
  for (let i = 0; i < 6; i++) add(faktor(W[i], y - (i < 3 ? 0 : hub), i < 3 ? "2" : "5"));
  if (!u) for (let i = 1; i < 6; i++) add(punkt(A(i) - 50, y));
  if (u === 1) for (let j = 0; j < 3; j++) { const c = 360 + (j - 1) * 222; add(punkt(c, y)); if (j) add(punkt(c - 111, y)); zeigt(add(el("path", { d: `M${c - 74} 212v12h148v-12`, fill: "none", stroke: HOCH, "stroke-width": 4 })), (t - 2000 - j * 300) / 200); zeigt(add(term([c, 258], "10", { g: 44, kl: "t-klein" })), (t - 2100 - j * 300) / 200); }
}
offen("r4", "2 to the third power times 5 to the third power equals question mark to the third power. Written out: three 2s, then three 5s.", paare);
rechne($("a-klammer"), { frage: "2^3 · 5^3 = ?^3<br>Which base goes in place of “?”", einheit: "", wert: 10, tol: .01, dann: laeuft("r4", 3600, paare, "One 2 and one 5 always make a pair. Three pairs: 10 times 10 times 10"),
  ok: "One 2 times one 5 is always 10. So 10 appears 3 times, with multiplication signs: 10 · 10 · 10 = 10^3 = 1000. When the exponents are the same, you multiply the bases: <span class=\"regel\">(a · b)<sup>n</sup> = a<sup>n</sup> · b<sup>n</sup></span>",
  fehler: [HF(7, "You calculated 2 + 5. But there are multiplication signs between the numbers."), HF(1000, "1000 is the value, that’s right. The question asks for the base: what number to the third power is 1000?")],
  sonst: "Make pairs: one 2 and one 5 each.", hilfen: ["Reorder: 2 · 5 · 2 · 5 · 2 · 5. You may do that when you multiply.", "Each pair is 2 · 5 = 10. There are 3 pairs.", "10 · 10 · 10 = 10^3."] });
{ const svg = $("r5"), add = leeren(svg, 548); svg.setAttribute("aria-label", "Four rules. a to the m times a to the n equals a to the m plus n. a to the m divided by a to the n equals a to the m minus n. a to the m, in parentheses, to the n equals a to the m times n. a times b, in parentheses, to the n equals a to the n times b to the n. Next to each rule is the example with numbers.");
  [["Multiply: add exponents", "a^m · a^n = a^{m + n}", "3^2 · 3^4 = 3^6"], ["Divide: subtract exponents", "a^m ÷ a^n = a^{m − n}", "5^6 ÷ 5^2 = 5^4"], ["Power of a power: multiply", "(a^m)^n = a^{m · n}", "(4^3)^2 = 4^6"], ["Same exponent: multiply the bases", "a^n · b^n = (a · b)^n", "2^3 · 5^3 = 10^3"]].forEach(([w, f, b], i) => { const y = i * 136; if (i) add(linie([30, y + 4], [690, y + 4], { stroke: "var(--linie)", "stroke-width": 3 })); add(schrift([36, y + 36], w, "", "start")); add(term([198, y + 98], f, { g: 46 })); add(term([556, y + 98], b, { g: 38 })); }); }
{ const add = leeren($("h1"), 130); $("h1").setAttribute("aria-label", "5 to the second power times 5 to the fourth power divided by 5 to the third power equals question mark"); add(term([360, 72], "5^2 · 5^4 ÷ 5^3 = ?", { g: 62 })); }
$("heft-1").innerHTML = heftSchritte([["Look at the bases. It is 5 everywhere, so you can combine the exponents.", "5^2 · 5^4 ÷ 5^3"], ["Multiplying: add the exponents, 2 + 4 = 6.", "= 5^6 ÷ 5^3"], ["Dividing: subtract the exponents, 6 − 3 = 3.", "= 5^3"], ["Write out the power and calculate.", "= 5 · 5 · 5 = 125"]].map(z => z.map(H)));
function plus(t) {
  const add = leeren($("s1"), 300);
  if (t < 0) return void add(term([360, 150], "2^2 + 2^3 = ?", { g: 92 }));
  add(term([360, 50], t > 2600 ? "2^2 + 2^3 = 12" : "2^2 + 2^3 = ?", { g: 60 })); const u = weich(t, 1000, 1200), k = 44, A = i => i < 4 ? 70 + i * k : 316 + (i - 4) * k, y = 130;
  for (let i = 0; i < 12; i++) add(el("rect", { x: A(i) + (96 + i * k - A(i)) * u, y, width: k - 5, height: k - 5, rx: 5, fill: i < 4 ? GRUND : HOCH, "fill-opacity": .4, stroke: i < 4 ? GRUND : HOCH, "stroke-width": 3 }));
  zeigt(add(schrift([156, 210], "4", "t-klein")), 1 - u); zeigt(add(schrift([490, 210], "8", "t-gross")), 1 - u); zeigt(add(schrift([360, 210], "4 + 8 = 12")), (t - 2300) / 300); zeigt(add(term([360, 262], "2^5 = 32", { g: 38 })), (t - 3000) / 300);
}
offen("s1", "2 to the second power plus 2 to the third power equals question mark", plus);
rechne($("a-plus"), { frage: "Is that right? What is 2^2 + 2^3?", einheit: "", wert: 12, tol: .01, dann: laeuft("s1", 3500, plus, "4 and 8 make 12. 2 to the fifth power would be 32."),
  ok: "2^2 = 4 and 2^3 = 8, which makes 12. 2^5 would be 32. So the professor is wrong: you only add exponents when you multiply. a^2 + a^3 stays as it is. You can’t combine it.",
  fehler: [HF(32, "32 is 2^5, and that’s how the professor did it. But there is a plus sign between the powers. Work out each one separately."), HF(64, "You multiplied the exponents: 2^6. But there is a plus sign between the powers. Work out each one separately."), HF(1024, "You calculated 4^5. Work out 2^2 and 2^3 separately."), HF(10, "For one power, you multiplied by the exponent. 2^3 means 2 · 2 · 2.")],
  sonst: "Work out 2^2 and 2^3 separately. Then add.", hilfen: ["2^2 = 2 · 2 = 4.", "2^3 = 2 · 2 · 2 = 8.", "4 + 8 = 12."] });
function muster(id, zeilen, loesung) {
  return t => {
    const n = zeilen.length, add = leeren($(id), n * 78 + 20), Y = i => 48 + i * 78, da = t > 600 * n;
    zeilen.forEach(([a, b], i) => { const letzte = i === n - 1; add(term([318, Y(i)], a, { g: 56, anker: "end" })); add(term([350, Y(i)], "=", { g: 50 })); add(term([384, Y(i)], letzte ? da ? loesung : "?" : b, { g: 56, anker: "start" })); });
    if (t >= 0) for (let i = 0; i < n - 1; i++) { const u = (t - 200 - i * 600) / 250, m = (Y(i) + Y(i + 1)) / 2;
      for (const [x, r, s, kl] of [[190, -1, "− 1", "t-gross"], [510, 1, "÷ 2", "t-klein"]]) { zeigt(add(el("path", { d: `M${x} ${Y(i) + 8}q${r * 34} 31 0 62m${r * 17} -4l${-r * 17} 4l${r * 3} -17`, fill: "none", stroke: TXT, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" })), u); zeigt(add(schrift([x + r * 32, m + 2], s, kl, r < 0 ? "end" : "start")), u); } }
  };
}
const n1 = muster("n1", [["2^3", "8"], ["2^2", "4"], ["2^1", "2"], ["2^0", ""]], "1"), n2 = muster("n2", [["2^3", "8"], ["2^2", "4"], ["2^1", "2"], ["2^0", "1"], ["2^{−1}", ""]], "½");
offen("n1", "2 to the third power equals 8, 2 to the second power equals 4, 2 to the first power equals 2, 2 to the power of 0 equals question mark", n1); offen("n2", "2 to the third power equals 8, 2 to the second power equals 4, 2 to the first power equals 2, 2 to the power of 0 equals 1, 2 to the power of negative 1 equals question mark", n2);
rechne($("a-null"), { frage: "What is 2^0?", einheit: "", wert: 1, tol: .001, dann: laeuft("n1", 2700, n1, "From line to line, the exponent goes down by 1 and the result is divided by 2. 2 to the power of 0 is 1."),
  ok: "From line to line, you divide by 2: 8, 4, 2, 1. It fits the paper too: folded 0 times is 1 layer. This works with every base except 0, because you can’t divide by 0: <span class=\"regel\">a<sup>0</sup> = 1</span>",
  fehler: [HF(0, "Many people think so. Look at the results: from 8 to 4 to 2, what happens each time?"), HF(2, "2 is 2^1. The next line is even smaller."), HF(.5, "You went one line too far. What comes right after 2?")],
  sonst: "Look at the results: 8, 4, 2. What happens from line to line?", hilfen: ["From 8 to 4 and from 4 to 2: it is cut in half each time.", "Cut in half once more: 2 ÷ 2.", "2 ÷ 2 = 1. So 2^0 = 1."] });
rechne($("a-eins"), { frage: "What is 2^{−1}? You may type a decimal or a fraction like 3/4.", einheit: "", zeichen: true, wert: .5, tol: .001, dann: laeuft("n2", 3300, n2, "From line to line, you divide by 2. 2 to the power of negative 1 is one half."),
  ok: "1 ÷ 2 = ½ = 0.5. So a negative exponent does not make the result a negative number. For every base except 0: <span class=\"regel\">a<sup>−1</sup> = <span class=\"bruch\"><i>1</i><i>a</i></span></span>",
  fehler: [HF(-2, "You calculated 2 · (−1). But the exponent is not a number you multiply by. Look at the pattern 8, 4, 2, 1."), HF(-1, "Nothing is subtracted in the pattern. 8, 4, 2, 1: what happens each time?"), HF(0, "From 2 to 1 it looks like “1 less.” But from 8 to 4 it is 4 less. What is really happening?"), HF(-.5, "The number is almost right. When you cut 1 in half, does it turn negative?"), HF(.25, "That is one line too far. What comes right after 1?")],
  sonst: "Look at the results: 8, 4, 2, 1. What happens from line to line?", hilfen: ["From 8 to 4, from 4 to 2 and from 2 to 1: you divide by 2 each time.", "The next line is 1 ÷ 2.", "1 ÷ 2 = 0.5. That is one half."] });
function folge(ziel, schritte, i = 0, schon = "") {
  const s = schritte[i], letzter = i === schritte.length - 1, kopf = `${schon ? `<span class="schon"><strong>Correct.</strong> ${schon}</span>` : ""}Step ${i + 1} of ${schritte.length}: `;
  const dann = () => { s.dann?.(); if (letzter) return; folge(ziel, schritte, i + 1, s.ok || s.antworten.find(a => a[1])[2]); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel.firstChild); };
  if (s.antworten) return waehle(ziel, { frage: kopf + s.frage, antworten: s.antworten, dann, weiter: !letzter, hilfe: s.hilfe });
  rechne(ziel, { ...s, frage: kopf + s.frage, einheit: "", tol: .01, zeichen: true, offen: !letzter, fehler: treffer(s.fehler, s.wert), dann });
}
const treffer = (alle, l) => alle.filter((f, i) => Math.abs(f[0] - l) > .002 && !alle.slice(0, i).some(g => g[0] === f[0])).map(([w, t]) => HF(w, t));
const br = (o, u) => `<span class="bruch"><i>${o}</i><i>${u}</i></span>`, MZ = n => String(n).replace("-", "−"), kl = n => n < 0 ? `(${MZ(n)})` : MZ(n);
function bruchBild(id, o, u, rechts) {
  const add = leeren($(id), 210), g = 56; add(term([210, 58], o, { g, farbig: false })); add(linie([50, 106], [370, 106], { stroke: TXT, "stroke-width": 5 })); add(term([210, 162], u, { g, farbig: false })); add(term([400, 108], "= " + rechts, { g: Math.min(g, 560 / rechts.replace(/[\^{}]/g, "").length), anker: "start", farbig: false }));
}
function sortiert(t) {
  const add = leeren($("b1"), 250), u = t < 0 ? 0 : weich(t, 300, 1300), y = 170, teile = ["3", "x", "x", "4", "x", "x", "x", "x", "x"], platz = [0, 2, 3, 1, 4, 5, 6, 7, 8], X = verteilt(9, 77);
  add(term([360, 50], t > 1700 ? "3x^2 · 4x^5 = 12x^7" : "3x^2 · 4x^5 = ?x^?", { g: 56, farbig: false }));
  teile.forEach((s, i) => { const x = X(i) + (X(platz[i]) - X(i)) * u, zahl = i % 3 === 0 && i < 4; add(faktor(x, y - (i === 3 ? Math.sin(Math.PI * u) * 66 : 0), s, { b: 54, farbe: zahl ? LILA : GRUND, kl: zahl ? "t-z" : "t-klein" })); if (i && (!u || u === 1)) add(punkt(X(i) - 38.5, y)); });
}
offen("b1", "3 x squared times 4 x to the fifth power. Written out: 3 times x times x times 4 times x times x times x times x times x.", sortiert);
folge($("a-buch1"), [
  { frage: "3x^2 · 4x^5<br>First multiply just the numbers. What do you get?", wert: 12, ok: "3 · 4 = 12.", fehler: [[7, "You calculated 3 + 4. But there is a multiplication sign between them."]], sonst: "The numbers are 3 and 4. Multiply them.", hilfen: ["The numbers in front of the letters are 3 and 4.", "3 · 4 = 12."] },
  { frage: "3x^2 · 4x^5 = 12x^{?}<br>" + HOCHFRAGE, wert: 7, dann: laeuft("b1", 2000, sortiert, "The numbers are in front, followed by x seven times: 12 x to the seventh power"), ok: "2 + 5 = 7. So 3x^2 · 4x^5 = 12x^7. You multiply the numbers and add the exponents of like letters.", fehler: [[10, "You calculated 2 · 5. Count in the picture: how many times does x appear?"], [12, "12 is the number in front. The question asks how many times x appears."]], sonst: "Count in the picture how many times x appears.", hilfen: ["In 3x^2, x appears 2 times. In 4x^5, it appears 5 times.", "2 + 5 = 7."] }]);
function unten(t) {
  const add = leeren($("b2"), 250), X = i => 176 + i * 68, Y = 60, Z = 168; add(linie([138, 114], [486, 114], { stroke: TXT, "stroke-width": 5 }));
  for (let i = 0; i < 5; i++) for (const y of i < 3 ? [Y, Z] : [Z]) { const u = t < 0 || i > 2 ? 0 : weich(t, 300 + i * 400, 400); add(faktor(X(i), y, "x", { b: 50, op: 1 - .65 * u })); if (u) add(linie([X(i) - 27, y + 28], [X(i) - 27 + 54 * u, y + 28 - 56 * u], { stroke: LILA, "stroke-width": 6 })); if (i) add(punkt(X(i) - 34, y)); }
  if (t > 1700) { add(term([530, 116], "=", { g: 50 })); add(term([620, 74], "1", { g: 50 })); add(linie([570, 114], [670, 114], { stroke: TXT, "stroke-width": 5 })); add(term([620, 168], "x^2", { g: 50, farbig: false })); }
}
offen("b2", "x to the third power divided by x to the fifth power as a fraction: x three times on top, x five times on the bottom.", unten);
folge($("a-buch2"), [
  { frage: "Use the rule for dividing: x^3 ÷ x^5 = x^{?}<br>" + HOCHFRAGE, wert: -2, ok: "3 − 5 = −2, so x^{−2}. You’ll see what that means in the fraction.", fehler: [[2, "Subtract the second exponent from the first: 3 − 5. That is less than 0."], [8, "You added the exponents. That works for multiplying. Here you are dividing."]], sonst: "When you divide, you subtract the exponents: first minus second.", hilfen: ["First exponent minus second exponent.", "3 − 5 = −2."] },
  { frage: "Look at the fraction in the picture. You always cross out one x on top together with one x on the bottom. What is left?", hilfe: "There are 3 x’s on top and 5 on the bottom. Three pairs go away. Each pair equals 1.", dann: laeuft("b2", 2300, unten, "Three pairs have canceled. 1 is left on top, x squared on the bottom."), antworten: [
    [br(1, "x^2"), true, `1 is left on top, 2 x’s are left on the bottom. So x^{−2} and ${br(1, "x^2")} are the same. This works for every base a except 0: <span class="regel">a<sup>−n</sup> = ${br(1, "a<sup>n</sup>")}</span>`], ["x^2", false, "2 x’s are left, that’s right. But they are on the bottom of the fraction."], ["−x^2", false, "Canceling doesn’t create a negative sign. Look where the 2 x’s are left: on top or on the bottom?"]] }]);
function klammerBuch(t) { const add = leeren($("b3"), 200); add(term([360, 56], t < 0 ? "(5x^3)^2 = ?x^?" : "(5x^3)^2 = 25x^6", { g: 60, farbig: false })); add(term([360, 146], "(5 · x · x · x) · (5 · x · x · x)", { g: 42, farbig: false })); }
offen("b3", "5 x to the third power in parentheses, squared. Below that, two sets of parentheses: 5 times x times x times x, times 5 times x times x times x.", klammerBuch);
folge($("a-buch3"), [
  { frage: "(5x^3)^2<br>Which number ends up in front of the x?", wert: 25, ok: "The 5 is inside the parentheses too, so 5 · 5 = 25.", fehler: [[5, "“Squared” applies to everything in the parentheses, including the 5."], [10, "You calculated 5 · 2. 5^2 means 5 · 5."]], sonst: "Look at the picture: 5 appears 2 times, with a multiplication sign in between.", hilfen: ["There is one 5 in each set of parentheses.", "5 · 5 = 25."] },
  { frage: "(5x^3)^2 = 25x^{?}<br>" + HOCHFRAGE, wert: 6, ok: "3 · 2 = 6. So (5x^3)^2 = 25x^6.", dann: laeuft("b3", 300, klammerBuch, "5 x to the third power in parentheses, squared, equals 25 x to the sixth power"), fehler: [[5, "You calculated 3 + 2. There are 2 sets of parentheses with 3 x’s each."], [9, "You calculated 3 · 3. But there are 2 sets of parentheses with 3 x’s each."]], sonst: "Count all the x’s in both sets of parentheses.", hilfen: ["Each set of parentheses has x 3 times.", "There are 2 sets of parentheses: 3 · 2 = 6."] }]);
bruchBild("b4", "12x^5y^2", "4x^2y^{−3}", "?"); $("b4").setAttribute("aria-label", "Fraction: on top 12 x to the fifth power y to the second power, on the bottom 4 x to the second power y to the power of negative 3");
$("heft-2").innerHTML = heftSchritte([["Split up the fraction: numbers, x and y each get their own fraction.", `${br("12x^5y^2", "4x^2y^{−3}")} = ${br("12", "4")} · ${br("x^5", "x^2")} · ${br("y^2", "y^{−3}")}`], ["Divide the numbers.", "12 ÷ 4 = 3"], ["For x: subtract the exponents, top minus bottom.", "5 − 2 = 3, so x^3"], ["Same for y. The bottom has −3, so you subtract −3. Minus a negative becomes plus.", "2 − (−3) = 2 + 3 = 5, so y^5"], ["Put it all together.", '<span class="t2">= 3x^3y^5</span>']].map(z => z.map(H)));
const B5 = ["15x^4y^{−1}", "5x^{−2}y^2"]; bruchBild("b5", ...B5, "?"); $("b5").setAttribute("aria-label", "Fraction: on top 15 x to the fourth power y to the power of negative 1, on the bottom 5 x to the power of negative 2 y to the second power");
folge($("a-buch4"), [
  { frage: "Divide the numbers. What goes in front?", wert: 3, ok: "15 ÷ 5 = 3.", dann: () => bruchBild("b5", ...B5, "3x^?y^?"), fehler: [[10, "You calculated 15 − 5. But the fraction bar means divide."]], sonst: "The numbers in front of the letters are 15 and 5. Calculate 15 ÷ 5.", hilfen: ["15 is on top, 5 is on the bottom.", "15 ÷ 5 = 3."] },
  { frage: "What exponent does x get?", wert: 6, ok: "4 − (−2) = 4 + 2 = 6.", dann: () => bruchBild("b5", ...B5, "3x^6y^?"), fehler: [[2, "The bottom has −2, not 2. Calculate 4 − (−2)."], [-8, "When you divide, you subtract the exponents. You don’t multiply them."], [-2, "That is only the exponent from the bottom. Calculate top minus bottom."]], sonst: "Top minus bottom: 4 − (−2).", hilfen: ["x^4 is on top, x^{−2} on the bottom.", "4 − (−2): minus a negative becomes plus.", "4 + 2 = 6."] },
  { frage: "What exponent does y get?", wert: -3, ok: `−1 − 2 = −3. So the fraction is 3x^6y^{−3}. You can also write ${br("3x^6", "y^3")}. It means the same.`, dann: () => { bruchBild("b5", ...B5, "3x^6y^{−3}"); $("b5").setAttribute("aria-label", "The fraction equals 3 x to the sixth power y to the power of negative 3"); }, fehler: [[1, "You calculated −1 + 2. But you are subtracting the 2."], [3, "−1 − 2 is less than 0."], [-2, "You calculated −1 · 2. When you divide, you subtract the exponents."]], sonst: "Top minus bottom: −1 − 2.", hilfen: ["y^{−1} is on top, y^2 on the bottom.", "−1 − 2 = −3."] }]);
const BARTEN = ["mal", "bruch", "klammer"], von = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), hz = n => `^{${MZ(n)}}`, tn = (v, n) => n === 1 ? v : v + hz(n);
let bNr = 0, bRichtig = 0, bAlt = "";
function buchAufgabe(art) {
  if (art === "mal") { const a = von(2, 7), b = von(2, 7), m = von(2, 6), n = wuerfel([-4, -3, -2, 2, 3, 4, 5]), vorn = Math.random() < .35, e = m + n; if (!e || e === 1) return buchAufgabe(art);
    return { q: `${a}x${hz(m)} · ${b}x${hz(n)}`, r: vorn ? `?x${hz(e)}` : `${a * b}x^?`, voll: `${a * b}x${hz(e)}`, l: vorn ? a * b : e, ok: vorn ? `${a} · ${b} = ${a * b}.` : `${m} + ${kl(n)} = ${MZ(e)}.`, sonst: vorn ? "Multiply the numbers in front of the letters." : "Add the exponents of x.", hilfen: vorn ? [`The numbers in front are ${a} and ${b}.`, `${a} · ${b} = ${a * b}.`] : [`The exponents are ${m} and ${MZ(n)}.`, `${m} + ${kl(n)} = ${MZ(e)}.`],
      fehler: vorn ? [[a + b, `You calculated ${a} + ${b}. Here you multiply.`]] : [[m * n, "You multiplied the exponents. When you multiply powers with the same base, you add the exponents."], [m - n, n < 0 ? "Watch out for the negative sign in the second exponent." : "Subtracting works for dividing. Here you are multiplying."], [-e, "Check the sign."]] }; }
  if (art === "klammer") { const a = von(2, 5), m = wuerfel([-3, -2, 2, 3, 4, 5]), n = a < 4 ? wuerfel([2, 3]) : 2, vorn = Math.random() < .5, w = a ** n, e = m * n;
    return { q: `(${a}x${hz(m)})^${n}`, r: vorn ? `?x${hz(e)}` : `${w}x^?`, voll: `${w}x${hz(e)}`, l: vorn ? w : e, ok: vorn ? `The ${a} is inside the parentheses too: ${a}^${n} = ${w}.` : `${MZ(m)} · ${n} = ${MZ(e)}.`, sonst: vorn ? `The exponent ${n} applies to the ${a} too.` : "For a power of a power, you multiply the exponents.", hilfen: vorn ? [`Write the parentheses ${n} times. Then the ${a} also appears ${n} times.`, `${Array(n).fill(a).join(" · ")} = ${w}.`] : [`The exponents are ${MZ(m)} and ${n}.`, `${MZ(m)} · ${n} = ${MZ(e)}.`],
      fehler: vorn ? [[a, `The exponent ${n} applies to everything in the parentheses, including the ${a}.`], [a * n, `You calculated ${a} · ${n}. ${a}^${n} means ${Array(n).fill(a).join(" · ")}.`]] : [[m + n, "You added the exponents. That works for multiplying two powers."], [m, `Write the parentheses ${n} times. Then the exponent ${MZ(m)} also counts ${n} times.`], [-e, "Check the sign."]] }; }
  let c, d, m, n, p, q; do { c = von(2, 6); d = von(2, 6); m = von(2, 7); n = wuerfel([-3, -2, -1, 2, 3, 4]); p = wuerfel([-3, -2, -1, 2, 3, 4]); q = wuerfel([-4, -3, -2, 2, 3, 5]); } while ([0, 1].includes(m - n) || [0, 1].includes(p - q));
  const wo = von(0, 2), ex = m - n, ey = p - q, l = [c, ex, ey][wo], [h, k] = wo === 1 ? [m, n] : [p, q], v = "xy"[wo - 1];
  return { o: `${c * d}${tn("x", m)}${tn("y", p)}`, u: `${d}${tn("x", n)}${tn("y", q)}`, r: `${wo ? c : "?"}x${wo === 1 ? "^?" : hz(ex)}y${wo === 2 ? "^?" : hz(ey)}`, voll: `${c}x${hz(ex)}y${hz(ey)}`, l,
    ok: wo ? `For ${v}: ${MZ(h)} − ${kl(k)} = ${MZ(l)}.` : `${c * d} ÷ ${d} = ${c}.`, sonst: wo ? `Look only at ${v}. Calculate the top exponent minus the bottom exponent.` : "Divide only the numbers in front of the letters.", hilfen: wo ? [`On top, ${v} has the exponent ${MZ(h)}, on the bottom ${MZ(k)}.`, `${MZ(h)} − ${kl(k)} = ${MZ(l)}.`] : [`${c * d} is on top, ${d} is on the bottom.`, `${c * d} ÷ ${d} = ${c}.`],
    fehler: wo ? [[h + k, k < 0 ? `The bottom has a negative exponent. Calculate ${MZ(h)} − ${kl(k)}.` : "You added the exponents. When you divide, you subtract them."], [k - h, "Calculate top minus bottom, not the other way around."], [h * k, "When you divide, you subtract the exponents. You don’t multiply them."]] : [[c * d - d, "The fraction bar means divide, not subtract."], [c * d, `You still need to divide by the ${d} on the bottom.`]] };
}
function buchUeben() {
  const art = BARTEN[bNr] || wuerfel(["mal", "bruch", "bruch", "klammer"]); bNr++; let a; do a = buchAufgabe(art); while ((a.q || a.o + a.u) === bAlt || a.fehler.some(f => f[0] === a.l)); bAlt = a.q || a.o + a.u;
  const bild = r => { if (a.o) bruchBild("b6", a.o, a.u, r); else { const add = leeren($("b6"), 150), s = `${a.q} = ${r}`; add(term([360, 80], s, { g: Math.min(66, 1250 / s.replace(/[\^{}]/g, "").length), farbig: false })); } $("b6").setAttribute("aria-label", alsText((a.o ? `Fraction: on top ${a.o}, on the bottom ${a.u}` : a.q) + ` = ${r}`)); };
  bild(a.r); $("buch-neu").classList.remove("haupt");
  rechne($("a-buch5"), { frage: `${a.o ? br(a.o, a.u) : a.q} = ${a.r.replace("^?", "^{?}")}<br>Which number goes in place of “?”`, einheit: "", zeichen: true, offen: true, wert: a.l, tol: .01, ok: a.ok + ` The result is ${a.voll}.`, sonst: a.sonst, hilfen: a.hilfen, fehler: treffer(a.fehler, a.l), dann: (v, stufe) => {
    bild(a.voll); if (stufe >= a.hilfen.length) { $("buch-neu").classList.add("haupt"); $("buch-stand").textContent = `That one was already shown in the hint. Try another. ${bRichtig} of 3 problems correct.`; return; }
    bRichtig++; $("buch-stand").textContent = bRichtig >= 3 ? `${bRichtig} correct. That’s enough. Keep going if you like.` : `${bRichtig} of 3 problems correct.`; if (bRichtig >= 3) fertigMit($("buch-ueben")); else $("buch-neu").classList.add("haupt"); } });
}
$("buch-neu").onclick = () => { buchUeben(); $("b6").scrollIntoView({ block: "center" }); };
function leute(add, y, n, u = 1, farbe = GRUND) { const s = 400 / n, r = Math.max(.6, Math.min(11, s * .38)), g = el("g", { fill: farbe }); for (let i = 0; i < n; i++) g.append(n > 100 ? el("rect", { x: 170 + i * s, y: y - 12, width: s * .6, height: 24 }) : el("circle", { cx: 170 + (i + .5) * s, cy: y, r })); return zeigt(add(g), u); }
function runden(t) {
  const add = leeren($("t1"), 392);
  for (let i = 0; i < 6; i++) { const y = 36 + i * 64, n = 3 ** i, u = i < 3 ? 1 : t < 0 ? 0 : (t - 300 - (i - 3) * 800) / 300; add(schrift([20, y], i ? `Round ${i}` : "You", "", "start")); if (u > 0) leute(add, y, n, u);
    if (i && i < 3) add(schrift([696, y], n, "t-klein", "end")); else if (i && u > 0) zeigt(add(schrift([696, y], n, i === 5 ? "t-gross" : "t-klein", "end")), u); else if (i === 5) { const f = add(schrift([370, y], "How many?", "t-z")); f.style.fontSize = "38px"; } else if (i) add(schrift([370, y], "…")); }
}
offen("t1", "You send the message to 3 people. In round 2, 9 people get it. Find round 5.", runden);
waehle($("a-nachricht1"), { frage: "Step 1 of 2: how do you calculate how many people get the message in round 5?", weiter: true, dann: () => { $("a-nachricht2").hidden = false; }, antworten: [
  ["3^5", true, "Each round has 3 times as many as the one before. So in round 5, 3 appears 5 times."], ["3 · 5", false, "Then each round would only add 3 more. But in round 2 it is already 3 · 3 = 9."], ["5^3", false, "You always multiply by 3, because each person sends it to 3 people. The 5 only counts the rounds."]] });
rechne($("a-nachricht2"), { frage: "Step 2 of 2: how many new people get the message in round 5?", einheit: "people", wert: 243, tol: .01, dann: laeuft("t1", 2600, runden, "Round 3: 27, round 4: 81, round 5: 243 people", 92),
  ok: "3^5 = 3 · 3 · 3 · 3 · 3 = 243. By round 10 it would be 59,049. On a calculator, the power key is labeled x^y, y^x or ^. You type 3, then that key, then 5.",
  fehler: [HF(15, "You calculated 3 · 5. But each round has 3 times as many as the one before."), HF(125, "You calculated 5^3. The number being multiplied is 3."), HF(81, "81 is round 4. Go one more round."), HF(363, "That is everyone from rounds 1 through 5 combined. The question only asks for the new ones in round 5."), HF(364, "That is everyone, including you. The question only asks for the new ones in round 5."), HF(729, "729 is round 6. That is one round too many.")],
  sonst: "Go round by round: 3, then 9, then keep multiplying by 3.", hilfen: ["Round 1: 3. Round 2: 3 · 3 = 9. Round 3: 9 · 3 = 27.", "Round 4: 27 · 3 = 81.", "Round 5: 81 · 3 = 243."] });
$("a-nachricht2").hidden = true;
function turnier(t) {
  if (t < 0) { const add = leeren($("t2"), 300); add(schrift([20, 60], "Start", "", "start")); leute(add, 60, 32); add(schrift([696, 60], "32", "t-klein", "end")); add(el("path", { d: "M370 92V208m-14 -16l14 16l14 -16", fill: "none", stroke: LILA, "stroke-width": 5, "stroke-linecap": "round" })); for (const [y, s] of [[128, "How many"], [170, "rounds?"]]) add(schrift([400, y], s, "t-z", "start")).style.fontSize = "38px"; add(schrift([20, 246], "End", "", "start")); leute(add, 246, 1); add(schrift([696, 246], "1", "t-klein", "end")); return; }
  const add = leeren($("t2"), 392, 84); for (let i = 0; i < 6; i++) { const y = 36 + i * 64, n = 32 / 2 ** i, u = i ? (t - i * 600) / 300 : 1; if (u <= 0) break; zeigt(add(schrift([20, y], i ? `Round ${i}` : "Start", i === 5 ? "t-gross" : "", "start")), u); leute(add, y, n, u); zeigt(add(schrift([696, y], n, "t-klein", "end")), u); }
}
offen("t2", "32 people are in at the start, and 1 person is left at the end. How many rounds are in between?", turnier);
waehle($("a-turnier1"), { frage: "Step 1 of 2: which problem gives you the number of rounds? The ? stands for the rounds.", hilfe: "Think backward, from the end to the start: at the end there is 1 person, before that 2, before that 4 …", weiter: true, dann: () => { $("a-turnier2").hidden = false; }, antworten: [
  ["2 · ? = 32", false, "Then each round would only add 2 more. But going backward, the number doubles each time."], ["?^2 = 32", false, "That would be looking for the base. But you always double, which means times 2. You want to know how many times."], ["2^? = 32", true, "Going backward, the number doubles in every round. You want to know how many times: “2 to what power is 32?”"]] });
rechne($("a-turnier2"), { frage: "Step 2 of 2: how many rounds does the tournament have?", einheit: "rounds", wert: 5, tol: .01, dann: laeuft("t2", 3500, turnier, "32, 16, 8, 4, 2, 1: that is 5 rounds.", 92),
  ok: "2 · 2 · 2 · 2 · 2 = 32, so 2^5 = 32. The exponent is the number of rounds: 5.",
  fehler: [HF(16, "You divided 32 by 2. That is how many people are left after round 1. How many times does this continue?"), HF(6, "Count only the steps from 1 to 32: 1 to 2, 2 to 4 and so on."), HF(4, "2^4 = 16. You need to double once more."), HF(31, "There are 31 matches in all. The question asks for rounds.")],
  sonst: "Keep doubling until you get to 32. Count as you go.", hilfen: ["Double: 2, 4, 8 …", "2, 4, 8, 16, 32. Count how many numbers that is.", "That is 5 numbers, so 2^5 = 32."] });
$("a-turnier2").hidden = true;
const PLAN = ["wert", "rueck", "mal"], ARTEN = ["wert", "rueck", "mal", "geteilt", "hoch", "minus", "minus", "null", "basis", "summe"];
const WERTE = [[2, 3], [2, 4], [2, 5], [2, 6], [3, 3], [3, 4], [4, 3], [5, 3], [6, 3], [10, 3], [10, 4]];
let richtig = 0, nr = 0, fig = {};
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), aus = (a, n) => Array(n).fill(a).join(" · "), Z = n => zahl(n, 4);
const pot = (a, n) => `${a}^{${n}}`, sauber = (alle, l) => alle.filter((f, i) => Math.abs(f[0] - l) > .002 && !alle.slice(0, i).some(g => Math.abs(g[0] - f[0]) < 1e-6)).map(([wert, text]) => ({ wert, text, tol: .001 }));
function neueAufgabe(art) {
  if (art === "wert") { const [a, n] = wuerfel(WERTE), l = a ** n; return { l, q: `${pot(a, n)} = ?`, frage: `What is ${pot(a, n)}?`, wie: aus(a, n), ok: `${pot(a, n)} = ${aus(a, n)} = ${l}.`, sonst: `Write out the power: how many times does ${a} appear?`,
    hilfen: [`${a} appears ${n} times: ${aus(a, n)}.`, `${a} · ${a} = ${a * a}. Then keep multiplying by ${a}.`, `${aus(a, n)} = ${l}.`],
    fehler: [[a * n, `You calculated ${a} · ${n}. The exponent tells you how many times ${a} appears, with multiplication signs in between.`], ...(a === n ? [] : [[n ** a, `You calculated ${pot(n, a)}. The big number is the one being multiplied, here ${a}.`]]), [a ** (n - 1), `That is ${pot(a, n - 1)}. You need to multiply by ${a} once more.`], [a ** (n + 1), `That is ${pot(a, n + 1)}. That’s one ${a} too many.`], [a + n, `You calculated ${a} + ${n}. Here you multiply.`]],
    vor: { l: a * a, bild: [`${pot(a, n)} = ${aus(a, n)}`, `${a} · ${a} = ?`], frage: `Step 1 of 2: what is ${a} · ${a}?`, ok: `${a} · ${a} = ${a * a}. ${pot(a, n)} means ${aus(a, n)}.`, hilfen: [`${pot(a, n)} means ${aus(a, n)}.`, `The first two: ${a} · ${a} = ${a * a}.`], fehler: [[2 * a, `That is ${a} + ${a}. The question is ${a} · ${a}.`], [a * n, `You calculated ${a} · ${n}. The question is ${a} · ${a}.`]], sonst: `Just calculate ${a} · ${a}.` } }; }
  if (art === "rueck") { const [a, n] = wuerfel(WERTE), w = a ** n; return { l: n, q: `${a}^? = ${w}`, frage: `${a} to what power is ${w}?`, wie: `${aus(a, n)} = ${w}`, ok: `${aus(a, n)} = ${w}. ${a} appears ${n} times, so ${pot(a, n)} = ${w}.`, sonst: `Check it: multiply ${a} as many times as your number says. Do you get ${w}?`,
    hilfen: [`Start small: ${a} · ${a} = ${a * a}. Keep multiplying by ${a} until you get ${w}.`, `The results are: ${Array.from({ length: n }, (_, i) => a ** (i + 1)).join(", ")}.`, `That is ${n} numbers, so ${pot(a, n)}.`],
    fehler: [[w / a, `You calculated ${w} ÷ ${a}. The question is how many times ${a} appears.`], [n - 1, `${pot(a, n - 1)} is only ${a ** (n - 1)}.`], [n + 1, `${pot(a, n + 1)} is already ${a ** (n + 1)}.`], [w, "That is the value. You want the exponent."]] }; }
  if (art === "mal") { const a = zwischen(2, 9), m = zwischen(2, 5), n = zwischen(2, 5), l = m + n; return { l, q: `${pot(a, m)} · ${pot(a, n)} = ${a}^?`, frage: HOCHFRAGE, wie: `${m} + ${n} = ${l}`, ok: `${a} appears ${m} times and then ${n} more times: ${m} + ${n} = ${l}.`, sonst: `How many times does ${a} appear in all?`,
    hilfen: [`${pot(a, m)} means ${aus(a, m)}.`, `${pot(a, n)} means ${aus(a, n)}.`, `In all, ${a} appears ${m} + ${n} = ${l} times.`], fehler: [[m * n, `You calculated ${m} · ${n}. Write out both powers and count how many times ${a} appears.`], [a ** l, "That is the value. The question only asks for the exponent."], [Math.abs(m - n), "You subtracted. That works for dividing. Here you are multiplying."]] }; }
  if (art === "geteilt") { const a = zwischen(2, 9), n = zwischen(2, 4), l = zwischen(2, 4), m = n + l; return { l, q: `${pot(a, m)} ÷ ${pot(a, n)} = ${a}^?`, frage: HOCHFRAGE, wie: `${m} − ${n} = ${l}`, ok: `Out of ${m} factors of ${a}, ${n} cancel: ${m} − ${n} = ${l}.`, sonst: `Write it as a fraction and cancel. How many times is ${a} left?`,
    hilfen: [`On top, ${a} appears ${m} times, on the bottom ${n} times.`, `${n} of them cancel.`, `${m} − ${n} = ${l}.`], fehler: [[m / n, `You calculated ${m} ÷ ${n}. Write it as a fraction and cancel.`], [m + n, "You added. That works for multiplying. Here you are dividing."], [a ** l, "That is the value. The question only asks for the exponent."]] }; }
  if (art === "hoch") { const a = zwischen(2, 9), m = zwischen(2, 5), n = zwischen(2, 4), l = m * n; return { l, q: `(${pot(a, m)})^{${n}} = ${a}^?`, frage: HOCHFRAGE, wie: `${m} · ${n} = ${l}`, ok: `There are ${n} blocks, and ${a} appears ${m} times in each: ${m} · ${n} = ${l}.`, sonst: "Write out the blocks and count.",
    hilfen: [`The parentheses appear ${n} times: ${aus(pot(a, m), n)}.`, `In each block, ${a} appears ${m} times.`, `${m} · ${n} = ${l}.`], fehler: [[m + n, `You calculated ${m} + ${n}. But there are ${n} blocks, and ${a} appears ${m} times in each.`], [m ** n, `You calculated ${pot(m, n)}. Count how many times ${a} appears in all the blocks.`]] }; }
  if (art === "minus") { const [a, n] = wuerfel([[2, 3], [2, 4], [3, 2], [3, 3], [4, 2], [5, 2], [10, 2], [10, 3]]), kl = Math.random() < .6, w = a ** n, l = kl && n % 2 === 0 ? w : -w, s = kl ? `(−${a})^{${n}}` : `−${pot(a, n)}`; return { l, zeichen: true, q: `${s} = ?`, frage: `What is ${s}?`, wie: kl ? aus(`(−${a})`, n) : `−(${aus(a, n)})`, ok: kl ? `The parentheses appear ${n} times. ${n % 2 ? "The exponent is odd, so one negative sign is left over" : "The exponent is even, so the result is positive"}: ${Z(l)}.` : `Without parentheses, the exponent belongs only to the ${a}: ${pot(a, n)} = ${w}, then the minus sign in front: ${Z(l)}.`, sonst: "What is right in front of the exponent: parentheses or just the number?",
    hilfen: [kl ? "The exponent belongs to everything in the parentheses, including the negative sign." : `The exponent belongs only to the ${a}. The minus sign comes after.`, kl ? `Written out: ${aus(`(−${a})`, n)}.` : `${aus(a, n)} = ${w}.`, `That gives ${Z(l)}.`],
    fehler: [[-l, kl ? "The number is right. Check the sign: two negatives multiplied make a positive." : "The number is right. Check the sign: there are no parentheses here."], [-a * n, `You calculated −${a} · ${n}. The exponent tells you how many times the number appears.`], [a * n, `You calculated ${a} · ${n}. The exponent tells you how many times the number appears.`]] }; }
  if (art === "null") { const eins = Math.random() < .5, a = eins ? wuerfel([2, 4, 5, 10]) : zwischen(3, 12), l = eins ? 1 / a : 1, s = eins ? `${a}^{−1}` : `${a}^0`; return { l, zeichen: true, q: `${s} = ?`, frage: `What is ${s}?${eins ? " You may type a decimal or a fraction." : ""}`, wie: eins ? `1 ÷ ${a}` : `${a} ÷ ${a}`, ok: eins ? `From ${a}^0 = 1, divide by ${a} once more: 1 ÷ ${a} = 1/${a} = ${Z(l)}.` : `From ${a}^1 = ${a}, divide by ${a} once: ${a} ÷ ${a} = 1.`, sonst: `Write down the pattern: ${a}^2 = ${a * a}, ${a}^1 = ${a}. What happens each time?`,
    hilfen: [`The pattern: ${a}^2 = ${a * a}, ${a}^1 = ${a}. You divide by ${a} each time.`, `${a}^0 = ${a} ÷ ${a} = 1.`, eins ? `${a}^{−1} = 1 ÷ ${a} = ${Z(l)}.` : "So 1."], fehler: [[0, `Keep dividing by ${a} in the pattern. You never get zero.`], [-a, `You calculated ${a} · (−1). A negative exponent means: divide by ${a} once more.`], [a, `${a} is ${a}^1.`], ...(eins ? [[1, `1 is ${a}^0. Go one step further.`]] : []), [-1 / a, "The result is not negative. You are dividing 1 by a number greater than 0."]] }; }
  if (art === "basis") { const [a, b] = wuerfel([[2, 5], [3, 2], [4, 5], [2, 4], [4, 25], [3, 10], [5, 6]]), n = zwischen(2, 4), l = a * b; return { l, q: `${pot(a, n)} · ${pot(b, n)} = ?^{${n}}`, frage: "Which base goes in place of “?”", wie: `${a} · ${b} = ${l}`, ok: `One ${a} and one ${b} always make a pair: ${a} · ${b} = ${l}.`, sonst: `Make pairs: one ${a} and one ${b} each.`,
    hilfen: ["Both exponents are the same. You may make pairs.", `Each pair is ${a} · ${b}.`, `${a} · ${b} = ${l}.`], fehler: [[a + b, `You calculated ${a} + ${b}. There are multiplication signs between the numbers.`], [l ** n, "That is the value. The question only asks for the base."]] }; }
  const a = wuerfel([2, 3, 4, 5, 10]), l = a * a + a ** 3; return { l, q: `${a}^2 + ${a}^3 = ?`, frage: `What is ${a}^2 + ${a}^3?`, wie: `${a * a} + ${a ** 3}`, ok: `${a}^2 = ${a * a} and ${a}^3 = ${a ** 3}, which makes ${l}. With a plus sign, you can’t add the exponents.`, sonst: "Work out each power separately. Then add.",
    hilfen: [`${a}^2 = ${a} · ${a} = ${a * a}.`, `${a}^3 = ${a} · ${a} · ${a} = ${a ** 3}.`, `${a * a} + ${a ** 3} = ${l}.`], fehler: [[a ** 5, `That is ${a}^5. But there is a plus sign between the powers. Work out each one separately.`], [a ** 6, `That is ${a}^6. But there is a plus sign between the powers. Work out each one separately.`], [5 * a, "The exponent is not a number you multiply by. Write out both powers."]] };
}
function uebBild(a, geloest = false) {
  const add = leeren($("s7"), 230), lang = a.q.replace(/\^|[{}]/g, "").length, t = geloest ? a.q.replace("?", Z(a.l)) : a.q;
  if (geloest) { const hoch = a.q.includes("^?"); add(term([360, 90], hoch ? a.q.replace("^?", `^{${a.l}}`) : t, { g: Math.min(84, 1000 / lang) })); add(schrift([360, 184], a.wie, "")).style.fontSize = "44px"; } else add(term([360, 118], a.q, { g: Math.min(96, 1100 / lang) }));
}
function schrittBild([oben, jetzt]) { const add = leeren($("s7"), 230); add(term([360, 44], oben, { g: 44 })); add(term([360, 150], jetzt, { g: 92 })); $("s7").setAttribute("aria-label", alsText(jetzt)); }
let letzte = "";
const zufall = a => a.fehler.some(([w]) => Math.abs(w - a.l) < 1e-6);
const alsText = s => s.replace(/\^/g, " to the power of ").replace(/[{}]/g, "").replace("?", "question mark");
function ueben() {
  const art = PLAN[nr] || wuerfel(ARTEN), gefuehrt = nr === 0; let a; nr++;
  do a = neueAufgabe(art); while (a.q === letzte || (gefuehrt && a.l > 300) || zufall(a) || (gefuehrt && a.vor && zufall(a.vor)));
  letzte = a.q; $("ueb-gegeben").textContent = ""; $("ueb-neu").classList.remove("haupt");
  const zaehlen = verraten => {
    uebBild(a, true);
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  };
  const ganz = (schritt = "") => { uebBild(a); $("s7").setAttribute("aria-label", alsText(a.q)); fig = { l: a.l }; rechne($("a-ueben"), { frage: schritt + a.frage, einheit: "", zeichen: a.zeichen, offen: true, wert: a.l, tol: .0011, ok: a.ok, hilfen: a.hilfen, fehler: sauber(a.fehler, a.l), sonst: a.sonst, dann: (v, stufe) => zaehlen(stufe >= a.hilfen.length) }); };
  if (!gefuehrt) return ganz();
  const v = a.vor; fig = { l: v.l }; schrittBild(v.bild);
  rechne($("a-ueben"), { ...v, einheit: "", offen: true, wert: v.l, auch: a.l, tol: .001, fehler: sauber(v.fehler, v.l), dann: () => {
    if (Math.abs(liesEn($("a-ueben").querySelector("input").value) - v.l) > .01) { $("a-ueben").querySelector(".antwort").innerHTML = `<p><strong>Correct.</strong> That is already the final answer: ${H(a.ok)}</p>`; return zaehlen(false); }
    $("ueb-gegeben").innerHTML = `<strong>Correct.</strong> ${H(v.ok)}`; ganz("Step 2 of 2: "); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben); beimZeigen["buch-ueben"] = einmal(buchUeben);
window.pruefLoesung = () => fig.l;
fuss($("e1"), null, "", ["Where is", "the mistake?"]); $("e1").setAttribute("aria-label", "A table leg up close. It is 2 millimeters short of the floor. Next to it is folded paper. Where is the mistake in the calculation?");
fuss($("e2"), null, "", ["How many", "layers?"]); $("e2").setAttribute("aria-label", "A table leg up close. Next to it is paper folded 10 times. How many layers are there?");
erwisch([["After 1 fold there are 2 layers.", "This line is right. After folding, every layer is there twice."], ["After 2 folds there are 2 · 2 = 4 layers.", "This line is right. 2 layers become 4."], ["After 10 folds there are 2 · 10 = 20 layers.", null], ["20 layers are 20 · 0.1 mm = 2 mm thick.", "Yes, 2 mm is wrong. But an earlier line is already wrong."]],
  { richtig: { 3: H("After 10 folds there are 2^{10} layers. The 2 appears 10 times, always multiplied."), 4: 0 }, tipp: "Figure out how many layers there are after 3 folds. Does his method match?", ok: H("He calculated 2 · 10 instead of 2^{10}. You don’t add 2 layers each time. The number doubles each time.") });
const waechst = t => { const k = Math.min(10, Math.floor(Math.max(0, t - 300) / 420)); fuss($("e2"), k, k === 10 ? "102.4 mm" : ""); };
rechne($("a-lagen10"), { frage: "Step 1 of 2: how many layers are there after 10 folds?", einheit: "layers", wert: 1024, auch: 102.4, tol: .01, offen: true, ok: "2^{10} = 1024 layers.",
  dann: () => { const e = $("a-lagen10").querySelector("input"); if (Math.abs(liesEn(e.value) - 102.4) > 1) { $("a-dick").hidden = false; fuss($("e2"), null, "", ["1024 layers:", "How thick?"]); $("e2").setAttribute("aria-label", FUSS); return; }
    const r = $("a-lagen10").querySelector(".antwort"); r.innerHTML = `<p><strong>Correct.</strong> Here is the thickness in mm: ${H("2^{10} = 1024 layers")}, and 1024 · 0.1 mm = 102.4 mm. That is about 10 cm.</p>`; geloest($("a-lagen10"), r); laeuft("e2", 4900, waechst, "The paper folded 10 times is 102.4 millimeters thick.", 33)(); },
  fehler: [HF(20, "That’s how the professor did it: 2 · 10. But the number doubles each time."), HF(100, "You calculated 10^2. You double, so you multiply by 2, and you do it 10 times."), HF(512, "512 layers is after 9 folds."), HF(2048, "2048 layers is after 11 folds."), HF(128, "128 layers is after 7 folds."), HF(1.024, "Please type a whole number, like 1024 or 1,024.")],
  sonst: "Double 10 times in a row. Start with 1.", hilfen: ["The number doubles each time. So 2 appears 10 times in the calculation: 2^{10}.", "Double: 2, 4, 8, 16, 32. That was 5 times.", "Keep going: 64, 128, 256, 512, 1024. That was 10 times."] });
rechne($("a-dick"), { frage: "Step 2 of 2: one layer is 0.1 mm thick. How thick are 1024 layers together?", einheit: "mm", wert: 102.4, tol: .01,
  dann: () => laeuft("e2", 4900, waechst, "The paper folded 10 times is 102.4 millimeters thick.", 33)(),
  ok: "1024 · 0.1 mm = 102.4 mm. That is about 10 cm. You solved the professor’s problem.",
  fehler: [HF(10.24, "10.24 cm is right. The question asks for the thickness in mm."), HF(1024, "That is the number of layers. But each one is only 0.1 mm thick."), HF(10240, "You divided by 0.1 or multiplied by 10. One layer is thinner than 1 mm."), HF(2, "2 mm is what the professor got. But he only counted 20 layers."), HF(102, "Almost. Calculate exactly, including the decimal place.")],
  sonst: "Each layer is 0.1 mm thick. Multiply that by 1024.", hilfen: ["10 layers together are 1 mm thick, because 10 · 0.1 mm = 1 mm.", "So you need to divide 1024 by 10.", "1024 ÷ 10 = 102.4. The paper is 102.4 mm thick."] });
$("a-dick").hidden = true;
beimZeigen.ende = () => { const o = $("schaetzung"); if (tipp && o) o.textContent = `Your guess was: ${tipp}.`; };
{ const svg = $("szene-ende").appendChild(el("svg", { viewBox: "110 100 600 380", role: "img", "aria-label": "There are stacks of paper under the table legs, each about 10 centimeters tall. The table is taller than before and still tilted. Professor Thumb stands next to it with the cup upside down on his head." }));
  zimmer(e => (svg.append(e), e), { stapel: 15, kipp: 1.6 }); const p = figur(svg, ["steht", { gesicht: "verlegen" }]); stelle(p, 210, BODEN);
  const c = el("g", { transform: `translate(212 ${BODEN - 268}) rotate(172) scale(1.5)` }); c.append(el("path", { d: "M12 -20q14 0 12 9q-2 7 -13 6", fill: "none", stroke: "#b3261e", "stroke-width": 4 }), el("path", { d: "M-13 -26H13L10 0H-10Z", fill: "#d6402b" })); svg.append(c);
  const y = BODEN - 15, hell = (p, t, a) => { const s = schrift(p, t, "", a); s.style.cssText = "fill:#24221f;stroke:#fff;font-size:28px"; svg.append(s); };
  svg.append(el("path", { d: `M500 ${y}V${y - 98}m-9 0h18m-18 98h18M676 ${BODEN}V${y}m-8 0h16m-16 15h16`, fill: "none", stroke: "#24221f", "stroke-width": 3 })); hell([514, y - 46], "75 cm", "start"); hell([696, BODEN + 34], "Stack: 102.4 mm", "end");
  $("blase-ende").textContent = "Professor Thumb: “Four stacks. It wobbles the same as before.”"; $("blase-ende").hidden = false; }
nachAntwort("a-lagen3", { satz: "“3 folds are easy. From 7 on, it’s a workout.”" });
nachHilfe("a-minus1", { seite: "links" });
nachAntwort("zeilen-text", { gesicht: "verlegen" });
starten();

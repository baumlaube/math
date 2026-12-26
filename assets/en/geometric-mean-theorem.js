/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const HF = { a: "var(--klein)", p: "var(--klein)", b: "var(--z)", q: "var(--z)", c: "var(--gross)", h: "var(--gut)" }, HK = { a: "t-klein", p: "t-klein", b: "t-z", q: "t-z", c: "t-gross", h: "t-h" };
const blatt = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const mittel = (P, Q, t = .5) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t], plusV = (P, n, d) => [P[0] + n[0] * d, P[1] + n[1] * d];
const einsV = (P, Q) => { const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); return [(Q[0] - P[0]) / l, (Q[1] - P[1]) / l]; };
const gross44 = e => { e.style.fontSize = "44px"; return e; };
function satzbild(svg, { p, q, dreh = 0, spiegel = false, text = {}, farbig = true, ecken = false, voll = null, breit = 440, hoch = 250 }) {
  const h = Math.sqrt(p * q), g = dreh * Math.PI / 180, um = (x, y) => { if (spiegel) x = -x; return [x * Math.cos(g) - y * Math.sin(g), x * Math.sin(g) + y * Math.cos(g)]; };
  const roh = { A: um(-q, 0), B: um(p, 0), C: um(0, -h), H: [0, 0] }, w = [0, 1].map(i => { const v = Object.values(roh).map(z => z[i]); return Math.max(...v) - Math.min(...v); });
  const m = Math.min(breit / w[0], hoch / w[1]), P = {}; for (const n in roh) P[n] = roh[n].map(v => v * m);
  svg.replaceChildren(); const add = e => (svg.append(e), e), ext = [1e9, 1e9, -1e9, -1e9], weit = (z, b = 8, k = 8) => { ext[0] = Math.min(ext[0], z[0] - b); ext[1] = Math.min(ext[1], z[1] - k); ext[2] = Math.max(ext[2], z[0] + b); ext[3] = Math.max(ext[3], z[1] + k); };
  Object.values(P).forEach(z => weit(z));
  const f = n => farbig ? HF[n] : "var(--text)", k = n => farbig ? HK[n] : "", unten = um(0, 1), lang = t => String(t ?? "").length * 9;
  add(el("polygon", { points: punkte([P.A, P.B, P.C]), fill: "var(--gross)", opacity: .08 }));
  if (voll) add(el("polygon", { points: punkte([P[voll === "p" ? "B" : "A"], P.C, P.H]), fill: HF[voll], opacity: .3 }));
  const r = Math.min(26, Math.min(p, q, h) * m / 3), eck = (V, X, Y) => { const u = einsV(V, X), v = einsV(V, Y); add(el("path", { d: `M${plusV(V, u, r)}L${plusV(plusV(V, u, r), v, r)}L${plusV(V, v, r)}`, fill: "none", stroke: "var(--text)", "stroke-width": 3 })); };
  eck(P.C, P.A, P.B); eck(P.H, p < q ? P.B : P.A, P.C);
  const kante = (n, X, Y, d) => { const e = linie(X, Y, { stroke: f(n), "stroke-width": d, "stroke-linecap": n === "p" || n === "q" ? "butt" : "round" }); e.dataset.kante = n; add(e); };
  kante("h", P.C, P.H, 6); kante("p", P.H, P.B, 10); kante("q", P.A, P.H, 10); kante("a", P.B, P.C, 6); kante("b", P.A, P.C, 6);
  if (farbig) add(linie(plusV(P.H, unten, -9), plusV(P.H, unten, 9), { stroke: "var(--papier)", "stroke-width": 3 }));
  const label = (n, O, nn, d = 16) => { const t = text[n]; if (t === undefined) return; const b = lang(t), z = plusV(O, nn, d + Math.abs(nn[0]) * b + Math.abs(nn[1]) * 17); const s = add(schrift(z, t, k(n))); s.dataset.name = n; weit(z, b + 6, 22); };
  const aussen = (X, Y) => { const e = einsV(X, Y), n = [-e[1], e[0]], M = mittel(mittel(P.A, P.B), P.C, 1 / 3); return (X[0] - M[0]) * n[0] + (X[1] - M[1]) * n[1] < 0 ? [-n[0], -n[1]] : n; };
  label("a", mittel(P.B, P.C), aussen(P.B, P.C)); label("b", mittel(P.A, P.C), aussen(P.A, P.C));
  for (const [n, Z] of [["p", P.B], ["q", P.A]]) if (text[n] !== undefined) { const e = einsV(P.H, Z), X = plusV(plusV(P.H, e, 4), unten, 22), Y = plusV(Z, unten, 22), s = { stroke: f(n), "stroke-width": 3 }; add(linie(X, Y, s)); for (const U of [X, Y]) add(linie(plusV(U, unten, -8), plusV(U, unten, 8), s)); label(n, mittel(P.H, Z), unten, 34); }
  label("h", mittel(P.H, P.C, .36), einsV(P.H, p >= q ? P.B : P.A), 12);
  if (text.c !== undefined) {
    const eng = text.p !== undefined || text.q !== undefined, d = (eng ? 66 + 2 * (Math.abs(unten[0]) * Math.max(lang(text.p), lang(text.q)) + Math.abs(unten[1]) * 17) : 42) + Math.abs(unten[0]) * lang(text.c), s = { stroke: f("c"), "stroke-width": 4 }, X = plusV(P.A, unten, d), Y = plusV(P.B, unten, d);
    for (const [U, V] of [[P.A, X], [P.B, Y]]) add(linie(plusV(U, unten, eng ? d - 28 : 14), V, { stroke: "var(--leise)", "stroke-width": 2, "stroke-dasharray": "3 8" }));
    add(linie(X, Y, s)).dataset.kante = "c"; for (const U of [X, Y]) { add(linie(plusV(U, unten, -9), plusV(U, unten, 9), s)); weit(U, 12, 12); }
    const z = mittel(X, Y), e = add(aufLinie(z, text.c, k("c"))); e.dataset.name = "c"; weit(z, lang(text.c) + 8, 22);
  }
  if (ecken) for (const n of "ABCH") { const M = mittel(P.A, P.B), z = n === "H" ? plusV(P.H, unten, 30) : n === "C" ? plusV(P.C, unten, -28) : plusV(P[n], einsV(M, P[n]), 26); add(schrift(z, n)); weit(z, 16, 20); }
  const b = Math.max(720, ext[2] - ext[0] + 24), y = ext[3] - ext[1] + 24; svg.setAttribute("viewBox", `${((ext[0] + ext[2] - b) / 2).toFixed(1)} ${(ext[1] - 12).toFixed(1)} ${b.toFixed(1)} ${y.toFixed(1)}`);
  return { P, add, m, unten };
}
function winkelAn(add, V, X, Y, t, kl, farbe, r = 46, weg = 80) {
  const u = einsV(V, X), v = einsV(V, Y), A = plusV(V, u, r), B = plusV(V, v, r), s = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
  add(el("path", { d: `M${A}A${r} ${r} 0 0 ${s} ${B}`, fill: "none", stroke: farbe, "stroke-width": 5 }));
  const l = Math.hypot(u[0] + v[0], u[1] + v[1]); add(schrift([V[0] + (u[0] + v[0]) / l * weg, V[1] + (u[1] + v[1]) / l * weg], t, kl));
}
const DACH = { m: 62, links: 2, h: 3, A: 290, C: 414, B: 693, boden: 448, wind: 1.4 };
function trifft(x, dach) {
  let y = DACH.boden;
  for (const [[x1, y1], [x2, y2]] of dach) { const dx = x2 - x1, dy = y2 - y1, w = DACH.wind, n = dx - w * dy, u = (x + w * y1 - x1) / n; if (Math.abs(n) > .001 && u >= 0 && u <= 1) y = Math.min(y, y1 + dy * u - 8); }
  return y;
}
function dachszene(svg, { laenge = 6.5, regen = null, prof = null, text = "", masse = true, nass = 0, sonne = false, oben: ueber = "" }) {
  const { m, A, B, C, boden } = DACH, add = blatt(svg, 530), hoch = Math.max(laenge - DACH.h, 0) * m, a = [A, boden - hoch], b = [B, boden - hoch], c = [C, boden - DACH.h * m - hoch], oben = boden - laenge * m;
  add(el("rect", { width: 720, height: boden, fill: regen === null ? "#cdeafc" : "#b4c6d3" })); add(el("rect", { y: boden, width: 720, height: 90, fill: "#8cc36c" }));
  if (sonne) add(el("circle", { cx: 90, cy: 70, r: 34, fill: "#ffd23f" }));
  if (nass) add(el("ellipse", { cx: C + 90, cy: boden + 5, rx: 95 * nass, ry: 10 * nass, fill: "#4a9ad0" }));
  add(linie([C, boden], [C, Math.max(oben, boden - m)], { stroke: "#5d6470", "stroke-width": 17, "stroke-linecap": "butt" }));
  if (laenge > 1) add(linie([C, boden - m], [C, oben + 6], { stroke: "#8b93a0", "stroke-width": 9, "stroke-linecap": "butt" }));
  { const w = laenge * 7 + .6, k = [C, boden - 62], g = [k[0] + 22 * Math.cos(w), k[1] + 22 * Math.sin(w)]; add(linie(k, g, { stroke: "#d6402b", "stroke-width": 7 })); add(el("circle", { cx: k[0], cy: k[1], r: 6, fill: "#d6402b" })); add(el("circle", { cx: g[0], cy: g[1], r: 7.5, fill: "#ffd34d", stroke: "#24221f", "stroke-width": 2 })); }
  if (prof) { const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${prof[1]} ${boden + 4}) scale(.73)` })); g.innerHTML = profBild(prof[0]); }
  add(el("path", { d: `M${a}L${c}L${b}`, fill: "none", stroke: "#8f3f22", "stroke-width": 17, "stroke-linejoin": "miter", "stroke-linecap": "butt" })); add(el("path", { d: `M${a}L${c}L${b}`, fill: "none", stroke: "#c9623a", "stroke-width": 9, "stroke-linecap": "butt" }));
  const u = einsV(c, a), v = einsV(c, b), c2 = plusV(c, [0, 1], 13), r = 24; add(el("path", { d: `M${plusV(c2, u, r)}L${plusV(plusV(c2, u, r), v, r)}L${plusV(c2, v, r)}`, fill: "none", stroke: "#24221f", "stroke-width": 3 }));
  if (regen !== null) { let d = ""; for (let i = 0, x = -640; x < 720; x += 31, i++) { const y1 = trifft(x, [[a, c], [c, b]]); for (let y = (regen * .55 + i * 53) % 96 - 96; y < y1; y += 96) { const s = Math.max(y, 0), e = Math.min(y + 26, y1); if (e > s) d += `M${(x + s * DACH.wind).toFixed(0)} ${s.toFixed(0)}L${(x + e * DACH.wind).toFixed(0)} ${e.toFixed(0)}`; } } add(el("path", { d, stroke: "#2f6f9f", "stroke-width": 3, "stroke-linecap": "round", opacity: .75 })); }
  const t = (x, y, s, f, an) => { const e = add(schrift([x, y], s, "", an)); e.style.fill = f; e.style.stroke = "#fff"; };
  if (masse) { const s = { stroke: "#24221f", "stroke-width": 3 }; add(linie([A, boden + 24], [B, boden + 24], s)); for (const x of [A, C, B]) add(linie([x, boden + 14], [x, boden + 34], s)); t((A + C) / 2, boden + 58, "2\u00a0m", "#8a1660"); t((C + B) / 2, boden + 58, "4.5\u00a0m", "#b84a00"); }
  if (ueber) t(C, c[1] - 34, ueber, "#1d6b34");
  [].concat(text || []).forEach((z, i) => t(C + 22, boden - Math.max(laenge * m * .55, 98) + i * 38, z, "#1d6b34", "start"));
}
const FALSCH = ["6.5\u00a0m", "too long"];
const KURBELT = w => ["steht", { arm: [80 + 14 * Math.sin(w), 96 + 22 * Math.cos(w)], arm2: [52 + 12 * Math.sin(w), 100 + 20 * Math.cos(w)] }];
function szeneTrocken() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "The roof is on the ground, and the post is 3 meters long and fits exactly under it. The professor stands under it and stays dry. Outside the sun is shining." }));
  dachszene(svg, { laenge: 3, prof: ["stolz", DACH.C + 68], sonne: true, oben: "Post: h = 3\u00a0m" });
  $("blase-ende").textContent = "“The post fits. And now it has stopped raining.”"; $("blase-ende").hidden = false;
}
function schritte(basis, liste, { ab = 1, von = liste.length + ab - 1, vor = "", offen = false, dann } = {}) {
  const letzter = liste.length - 1, feld = i => $(`${basis}-${i + ab}`);
  const los = i => {
    const s = liste[i], ziel = feld(i); s.bild?.(); if (i || ab > 1) ziel.closest(".seite").querySelector(".rahmen").classList.add("klebt");
    aufgabe(ziel, { ...s, frage: `<span class="schritt">${vor}Step ${i + ab} of ${von}</span>${s.frage}`, offen: offen || i < letzter, dann: () => {
      s.dann?.(); if (i < letzter) { los(i + 1); inSicht(feld(i + 1)); feld(i + 1).querySelector("input").focus({ preventScroll: true }); } else dann?.(); } });
    if (i < letzter) ziel.addEventListener("submit", e => {
      const z = liste[letzter], n = liesEn(ziel.querySelector("input").value); if (einheitSatz(ziel.querySelector("input").value, z.einheit) || ziel.querySelector(".geloest") || !nahe(n, z.wert, z.tol ?? .05) || nahe(n, s.wert, s.tol ?? .05)) return;
      e.preventDefault(); e.stopPropagation(); ziel.innerHTML = `<p class="antwort ok">You are already past this. ${zahl(z.wert)} ${z.einheit} belongs to the last step.</p>`;
      los(letzter); const f = feld(letzter).querySelector("form"); f.querySelector("input").value = zahl(z.wert); f.requestSubmit();
    }, true);
  };
  los(0);
}
function weiterKnopf(id, name, los) { const aus = $(id).querySelector(".antwort"), w = document.createElement("button"); w.type = "button"; w.className = "haupt weiter-frage"; w.textContent = name; w.onclick = los; aus.append(w); inSicht(aus); }
function fragen(id, liste, { offen = false, dann } = {}) {
  const ziel = $(id), los = i => {
    const f = liste[i]; f.bild?.();
    ziel.innerHTML = `<div class="aufgabe"><p>${f.kopf ? `<span class="schritt">${f.kopf}</span>` : ""}${f.frage}</p><div class="auswahl"></div>${f.hilfe ? `<p><button type="button" class="hilfe">${symbol("lightbulb")}<span>Help me</span></button></p>` : ""}<div class="antwort" role="status"></div></div>`;
    const box = ziel.firstChild, aus = box.querySelector(".antwort"), hi = box.querySelector(".hilfe");
    if (hi) hi.onclick = () => { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${f.hilfe}</p>`; hi.parentNode.hidden = true; inSicht(aus); };
    for (const [t, stimmt, rueck] of f.antworten) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
      b.onclick = () => { if (box.classList.contains("geloest")) return;
        aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Correct.</strong> " : ""}${rueck}</p>`;
        if (stimmt) { box.classList.add("geloest"); if (hi) hi.parentNode.hidden = true; b.style.borderColor = "var(--gut)"; f.dann?.();
          if (i < liste.length - 1) { const w = document.createElement("button"); w.type = "button"; w.className = "haupt weiter-frage"; w.textContent = "Next question"; w.onclick = () => { los(i + 1); ziel.closest(".seite").querySelector(".rahmen").scrollIntoView({ block: "nearest" }); }; aus.append(w); }
          else { if (!offen) geloest(ziel, aus); dann?.(); } }
        inSicht(aus); }; }
  };
  los(0);
}
const FILMTEXT = "A thatched roof whose peak makes a right angle. On the ground it is 1 meter to the left of the peak and 4 meters to the right. It is raining. An ostrich is 2.5 meters tall and wants to get under the roof. Professor Thumb thinks: The roof is 2.5 meters high, halfway between 1 and 4. The ostrich walks in, and its head pokes out through the top of the roof. The head is now the chimney, and the professor drinks tea underneath. A height of 2.5 meters is wrong, that is too much. How tall is the roof?";
function hausbild(svg, h) {
  const m = 122, A = 55, C = A + m, B = C + 4 * m, boden = 432, add = blatt(svg, 520), S = [C, boden - h * m], u = einsV(S, [A, boden]), v = einsV(S, [B, boden]), grad = Math.round(Math.acos(u[0] * v[0] + u[1] * v[1]) * 180 / Math.PI), passt = Math.abs(h - 2) < .01;
  add(el("rect", { width: 720, height: boden, fill: "#d9ecf8" })); add(el("rect", { y: boden, width: 720, height: 88, fill: "#a5d492" }));
  add(el("path", { d: `M${A} ${boden}L${S}L${B} ${boden}Z`, fill: "#efe0c2" }));
  add(linie([C, boden], S, { stroke: "#1d6b34", "stroke-width": 7, "stroke-dasharray": "14 9" }));
  for (const [f, d] of [["#24221f", 22], ["#e0b04a", 15]]) add(el("path", { d: `M${A} ${boden}L${S}L${B} ${boden}`, fill: "none", stroke: f, "stroke-width": d, "stroke-linejoin": "round", "stroke-linecap": "round" }));
  const r = 54, a = plusV(S, u, r), b = plusV(S, v, r); add(el("path", { d: passt ? `M${a}L${plusV(a, v, r)}L${b}` : `M${a}A${r} ${r} 0 0 0 ${b}`, fill: "none", stroke: passt ? "#1d6b34" : "#8a1660", "stroke-width": 7 }));
  const t = (x, y, s, f, an) => { const e = gross44(add(schrift([x, y], s, "", an))); e.style.fill = f; e.style.stroke = "#fff"; };
  t(S[0] + 40, Math.max(S[1] - 14, 40), `${grad}°`, passt ? "#1d6b34" : "#8a1660", "start"); t(C + 18, boden - 34, "? m", "#1d6b34", "start");
  for (const [x, y, f, s] of [[A, C, "#1259a8", "1\u00a0m"], [C, B, "#b84a00", "4\u00a0m"]]) { add(linie([x + 4, boden + 24], [y - 4, boden + 24], { stroke: f, "stroke-width": 7 })); t((x + y) / 2, boden + 66, s, f); }
  svg.setAttribute("aria-label", `A roof shaped like a triangle. On the ground it is 1 meter to the left of the peak and 4 meters to the right. The angle at the top is ${grad} degrees. You need the height from the ground to the peak.`); return grad;
}
$("spitze").oninput = () => {
  const h = +$("spitze").value, t = $("spitze-text"), grad = hausbild($("d1"), h), genau = grad === 90; t.classList.toggle("gut", genau);
  t.textContent = genau ? "It fits. At the top there is exactly 90°. How many meters high is that? You can figure it out from 1\u00a0m and 4\u00a0m. You are about to find out how." : grad < 90 ? `${grad}° is too small. The top is too pointed.` : `${grad}° is too big. The top is too flat.`;
  $("spitze").setAttribute("aria-valuetext", genau ? "90 degrees, fits exactly" : `${grad} degrees, ${grad < 90 ? "too pointed" : "too flat"}`); if (genau) fertigMit($("stuetze-1"));
};
$("spitze").oninput();
beimZeigen["stuetze-1"] = einmal(filmBuehne($("stuetze-1"), szeneFilm("hoehensatz-1", FILMTEXT)));
const T1 = { p: 9, q: 5 };
satzbild($("t1"), { ...T1, farbig: false, text: { a: "a", b: "b", c: "c", h: "h", q: "Piece 1", p: "Piece 2" } });
function namenT1() {
  bewegung($("t1"), 3200, t => { const { m } = satzbild($("t1"), { ...T1, text: { a: "a", b: "b", c: "c", h: "h", p: "p", q: "q" } }), s = $("t1"), n = x => s.querySelector(`[data-name=${x}]`), k = x => s.querySelector(`[data-kante=${x}]`);
    nameFliegt(n("p"), t, 200, [0, -2.5 * m], [k("p"), k("a")]); nameFliegt(n("q"), t, 1700, [0, -2.5 * m], [k("q"), k("b")]); });
}
fragen("a-t1", [{ frage: "Which piece of the hypotenuse is called p?", dann: namenT1, antworten: [
  ["Piece 1", false, "Piece 1 touches leg b. But p is next to a. Find side a in the picture and follow it down to the hypotenuse."],
  ["Piece 2", true, "Piece 2 touches leg a. So it is called p. Piece 1 touches leg b and is called q."]] }]);
const T2 = { p: Math.tan(55 * Math.PI / 180), q: 1 / Math.tan(55 * Math.PI / 180), farbig: false, ecken: true, hoch: 290, breit: 560 };
function winkelbild(fertig) {
  const { P, add } = satzbild($("t2"), { ...T2, voll: "q" });
  winkelAn(add, P.A, P.B, P.C, "55°", "t-klein", HF.a, 44, 84);
  winkelAn(add, P.C, P.A, P.H, fertig ? "35°" : "?", "t-gross", HF.c, 62, fertig ? 112 : 96);
  if (fertig) { winkelAn(add, P.B, P.A, P.C, "35°", "t-gross", HF.c, 62, 112); winkelAn(add, P.C, P.H, P.B, "55°", "t-klein", HF.a, 44, 86); }
}
winkelbild(false);
aufgabe($("a-t2"), { frage: "The angle at A is 55°, the angle at H is 90°. How big is the angle with the question mark?", einheit: "°", wert: 35, dann: () => { $("t2").parentNode.classList.add("klebt"); winkelbild(true); },
  ok: "180 − 90 − 55 = 35. And the right triangle? At the top that leaves 90 − 35 = 55, so 55°. At H there is 90°, and then 35° at B. All three triangles have 55°, 90° and 35°.",
  fehler: [{ wert: 55, text: "55° is the angle at A. You need the angle at the top, at C, in the left triangle." }, { wert: 125, text: "You only subtracted 55. There is also a right angle of 90° at H." }, { wert: 90, text: "90° is the whole angle at C. The question mark means only the left part of it." }, { wert: 45, text: "The altitude does not split the right angle into two equal parts. Use 180°." }, { wert: 145, text: "Together with the 55° and the 90° it has to make 180°." }],
  sonst: "The three angles in the left triangle add up to 180°.", hilfen: ["You know two angles in the left triangle: 55° at A and 90° at H.", "Together that is 55 + 90 = 145.", "180 − 145 = 35."] });
function drehbild(t, frage = false) {
  const add = blatt($("t3"), 380), m = 37, H = [230, 300], q = 4, h = 6, p = 9, u = weich(t, 500, 1800), v = weich(t, 3000, 1500), w = u * Math.PI / 2, k = (1 + .5 * v) * m;
  const fest = (x, y) => [H[0] + x * m, H[1] - y * m], bew = (x, y, dx = 0, dy = 0) => { const X = x * k + dx, Y = -y * k + dy; return [H[0] + X * Math.cos(w) - Y * Math.sin(w), H[1] + X * Math.sin(w) + Y * Math.cos(w)]; };
  add(el("polygon", { points: punkte([fest(0, 0), fest(p, 0), fest(0, h)]), fill: "var(--klein)", "fill-opacity": .14, stroke: "var(--text)", "stroke-width": 4, "stroke-linejoin": "round" }));
  add(linie(fest(0, 0), fest(p, 0), { stroke: HF.p, "stroke-width": 10 })); add(linie(fest(0, 0), fest(0, h), { stroke: HF.h, "stroke-width": 7 }));
  if (t > 500) add(el("polygon", { points: punkte([fest(0, 0), fest(-q, 0), fest(0, h)]), fill: "none", stroke: "var(--leise)", "stroke-width": 2, "stroke-dasharray": "6 8" }));
  add(el("polygon", { points: punkte([bew(0, 0), bew(-q, 0), bew(0, h)]), fill: "var(--z)", "fill-opacity": .25, stroke: "var(--text)", "stroke-width": 4, "stroke-linejoin": "round" }));
  add(linie(bew(0, 0), bew(-q, 0), { stroke: HF.q, "stroke-width": 8 })); if (t > 500) add(linie(bew(0, 0), bew(0, h), { stroke: HF.h, "stroke-width": 8 }));
  add(schrift(fest(p / 2, -.85), "p", "t-klein")); add(schrift(fest(.65, h * .42), "h", "t-h")); add(schrift(fest(5.2, 3.5), "a", "t-klein")); const ecke90 = (f, s) => add(el("path", { d: `M${f(.6 * s, 0)}L${f(.6 * s, .6)}L${f(0, .6)}`, fill: "none", stroke: "var(--text)", "stroke-width": 3 })); ecke90(fest, 1); ecke90(bew, -1); add(schrift(bew(-q / 2, 0, 0, 31), "q", "t-z")); if (t > 500) add(schrift(bew(0, h * .4, -25, 0), "h", "t-h"));
  const bogen = (V, X, Y, r, fa) => { const a = plusV(V, einsV(V, X), r), b = plusV(V, einsV(V, Y), r), u = einsV(V, X), z = einsV(V, Y); add(el("path", { d: `M${a}A${r} ${r} 0 0 ${u[0] * z[1] - u[1] * z[0] > 0 ? 1 : 0} ${b}`, fill: "none", stroke: fa, "stroke-width": 6 })); };
  const g = [fest(0, 0), fest(p, 0), fest(0, h)], z = [bew(0, 0), bew(-q, 0), bew(0, h)]; bogen(g[1], g[0], g[2], 58, HF.c); bogen(z[2], z[0], z[1], 58, HF.c); bogen(g[2], g[0], g[1], 40, "var(--text)"); bogen(z[1], z[0], z[2], 40, "var(--text)");
  add(el("circle", { cx: H[0], cy: H[1], r: 8, fill: "var(--text)" })); add(schrift([H[0] + 4, H[1] + 34], "H"));
  if (frage) { const r = 172, z = g => [H[0] + r * Math.cos(g), H[1] + r * Math.sin(g)], a = z(Math.PI * 1.12), b = z(Math.PI * 1.36); add(el("path", { d: `M${a}A${r} ${r} 0 0 1 ${b}m-22-5l22 5l-7 22`, fill: "none", stroke: "var(--text)", "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" })); }
}
drehbild(0, true);
fragen("a-t3", [{ frage: "Which segment does q lie on after the turn?", dann: () => bewegung($("t3"), 5000, t => drehbild(t)), antworten: [
  ["on p", false, "q is to the left of H. After a half turn q would lie on p. But we only make a quarter turn."],
  ["on h", true, "q now points up and lies on h. And the old h lies on p. If you enlarge the turned triangle, it fits exactly onto the right one."],
  ["on a", false, "a is the slanted side on the far right. It does not go through H. q turns around H and still starts at H afterward."]] }]);
function paarbild(t, wert, mal) {
  const add = blatt($("t4"), 340), m = 34, y = 270, x1 = 92, x2 = 392, u = weich(t, 400, 1500), v = weich(t, 2100, 1300);
  const eck = (x, b, h, f, o = {}) => add(el("polygon", { points: punkte([[x, y], [x + b * m, y], [x, y - h * m]]), fill: f, "fill-opacity": .2, stroke: "var(--text)", "stroke-width": 4, "stroke-linejoin": "round", ...o }));
  const stand = (x, h, n, s, f, kl) => { add(linie([x, y], [x, y - h * m], { stroke: f, "stroke-width": 9 })); add(schrift([x - 48, y - h * m / 2 - 18], n, kl)); add(schrift([x - 48, y - h * m / 2 + 18], s, kl)); };
  const lieg = (x, b, s, f, kl) => { add(linie([x, y], [x + b * m, y], { stroke: f, "stroke-width": 9 })); add(schrift([x + b * m / 2, y + 38], s, kl)); };
  eck(x1, 6, 4, HF.q); eck(x2, 9, 6, HF.p); stand(x1, 4, "q", "4\u00a0cm", HF.q, "t-z"); lieg(x1, 6, "h = 6\u00a0cm", HF.h, "t-h"); stand(x2, 6, "h", "6\u00a0cm", HF.h, "t-h"); lieg(x2, 9, wert, HF.p, "t-klein");
  add(linie([x1 + 60, 62], [x2 - 34, 62], { stroke: "var(--text)", "stroke-width": 4 })); add(el("path", { d: `M${x2 - 48} 51l14 11l-14 11`, fill: "none", stroke: "var(--text)", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" })); add(schrift([(x1 + x2) / 2 + 13, 32], mal, mal.includes("?") ? "t-gross" : ""));
  for (const x of [x1, x2]) add(el("path", { d: `M${x + 24} ${y}v-24h-24`, fill: "none", stroke: "var(--text)", "stroke-width": 3 }));
  if (t > 0) { const k = 1 + .5 * v; eck(x1 + (x2 - x1) * u, 6 * k, 4 * k, HF.q, { "fill-opacity": .4, stroke: HF.q, "stroke-width": 6 }); }
}
schritte("a-t4", [{ bild: () => paarbild(0, "p", "times ?"), frage: "The upright side is 4\u00a0cm long in the small triangle and 6\u00a0cm in the big one. What number is 4 multiplied by?", einheit: "", wert: 1.5, tol: .01, ok: "4\u00a0·\u00a01.5 = 6. So all sides of the small triangle are multiplied by 1.5.",
  fehler: [{ wert: 2, text: "You added 2. You need a number to multiply by: 4\u00a0·\u00a0? = 6." }, { wert: .67, tol: .01, text: "You did 4 ÷ 6. It is the other way around: 4 has to become 6." }, { wert: 24, text: "You did 4\u00a0·\u00a06. You need the number in between: 4\u00a0·\u00a0? = 6." }], sonst: "4\u00a0·\u00a0? = 6. Divide 6 by 4.", hilfen: ["4 times what number gives 6?", "Divide: 6 ÷ 4.", "6 ÷ 4 = 1.5."] },
  { bild: () => paarbild(0, "p = ?", "times 1.5"), frage: "The flat side is 6\u00a0cm long in the small triangle. In the big one it is called p. How long is p?", einheit: "cm", wert: 9, dann: () => bewegung($("t4"), 3600, t => paarbild(t, "p = 9\u00a0cm", "times 1.5"), 6),
  ok: "This side is multiplied by 1.5 too: 6\u00a0·\u00a01.5 = 9.",
  fehler: [{ wert: 8, text: "You added 2\u00a0cm. With similar triangles you multiply, you do not add: 4 times what is 6?" }, { wert: 4, text: "You divided by 1.5. But p belongs to the bigger triangle, so multiply." }, { wert: 24, text: "You did 4\u00a0·\u00a06. Compare: 4 times what is 6?" }, { wert: 1.5, text: "1.5 is the number you multiply by. So how long is p?" }, { wert: 6, text: "6\u00a0cm is the altitude h. You need the flat side of the right triangle." }, { wert: 10, text: "You did 4 + 6. Compare: 4 times what is 6?" }],
  sonst: "Multiply the flat side by 1.5 too.", hilfen: ["The flat side of the small triangle is 6\u00a0cm long.", "All sides are multiplied by 1.5.", "6\u00a0·\u00a01.5 = 9."] }]);
function flaechenbild(svg, { p, q, oben, s, lang, breit, namen, farbe, t = null, zahlen = ["", "?"] }) {
  const h = Math.sqrt(p * q), mo = 440 / (p + q), add = blatt(svg, 100), x0 = 140 + q * mo, y0 = 40 + h * mo, m = 540 / (s + lang), xq = 48, xr = 48 + s * m + 74, y = y0 + (oben.c ? 116 : 64), F = HF[farbe], K = HK[farbe];
  const A = [x0 - q * mo, y0], B = [x0 + p * mo, y0], C = [x0, y0 - h * mo], N = [x0, y0]; svg.setAttribute("viewBox", `0 0 720 ${Math.round(y + s * m + 52)}`);
  add(el("polygon", { points: punkte([A, B, C]), fill: "var(--gross)", opacity: .08 })); if (farbe === "a") add(el("polygon", { points: punkte([N, B, C]), fill: HF.a, opacity: .3 })); const r = 20; add(el("path", { d: `M${plusV(C, einsV(C, A), r)}L${plusV(plusV(C, einsV(C, A), r), einsV(C, B), r)}L${plusV(C, einsV(C, B), r)}`, fill: "none", stroke: "var(--text)", "stroke-width": 3 }));
  for (const [n, X, Y, d] of [["b", A, C, 6], ["a", B, C, 6], ["h", C, N, 6], ["q", A, N, 10], ["p", N, B, 10]]) add(linie(X, Y, { stroke: oben[n] ? HF[n] : "var(--text)", "stroke-width": oben[n] ? d : 4 }));
  if (oben.p) add(schrift([(N[0] + B[0]) / 2, y0 + 34], oben.p, "t-klein")); if (oben.q) add(schrift([(N[0] + A[0]) / 2, y0 + 34], oben.q, "t-z")); if (oben.h) add(schrift([x0 + 54, y0 - h * mo * .32], oben.h, "t-h")); if (oben.a) add(schrift([(B[0] + C[0]) / 2 + 66, (B[1] + C[1]) / 2 - 12], oben.a, "t-klein"));
  if (oben.b) add(schrift([(A[0] + C[0]) / 2 - 16, (A[1] + C[1]) / 2 - 22], oben.b, "t-z"));
  if (oben.c) { const l = { stroke: HF.c, "stroke-width": 4 }; add(linie([A[0], y0 + 76], [B[0], y0 + 76], l)); for (const X of [A, B]) add(linie([X[0], y0 + 67], [X[0], y0 + 85], l)); add(aufLinie([(A[0] + B[0]) / 2 - 30, y0 + 76], oben.c, "t-gross")); }
  const rahmen = (x, w, hh, dick = 5) => add(el("rect", { x, y, width: w * m, height: hh * m, fill: "none", stroke: F, "stroke-width": dick })), stein = (x, yy, op = .28) => add(el("rect", { x, y: yy, width: m, height: m, fill: F, "fill-opacity": op, stroke: F, "stroke-width": 1.5 }));
  let da = 0; const n = s * s, an = [];
  for (let i = 0; i < n; i++) { const u = t === null ? 0 : weich(t, 500 + i * 70, 700), a = [xq + i % s * m, y + Math.floor(i / s) * m], b = [xr + i % lang * m, y + Math.floor(i / lang) * m]; if (u === 1) da++; an.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }
  if (t === null) for (let i = 0; i < lang * breit; i++) stein(xr + i % lang * m, y + Math.floor(i / lang) * m, .12);
  an.forEach(z => stein(...z)); rahmen(xq, s, s); rahmen(xr, lang, breit);
  add(schrift([xq + s * m / 2, y + s * m + 30], namen[0], K)); add(schrift([xq - 25, y + s * m / 2], namen[0], K)); add(schrift([xr + lang * m / 2, y + breit * m + 30], namen[1], HK[namen[1]])); add(schrift([xr + lang * m + 24, y + breit * m / 2], namen[2], HK[namen[2]]));
  if (t === null ? zahlen[0] : da < n) add(gross44(schrift([xq + s * m / 2, y + s * m / 2], t === null ? zahlen[0] : n - da, K))); if (t === null ? zahlen[1] : da) add(gross44(schrift([xr + lang * m / 2, y + breit * m / 2], t === null ? zahlen[1] : da, K)));
}
const FH = { p: 9, q: 4, oben: { p: "p = 9", q: "q = 4", h: "h = 6" }, s: 6, lang: 9, breit: 4, namen: ["h", "p", "q"], farbe: "h" }, FK = { p: 3, q: 9, oben: { p: "p = 3", q: "q = 9", b: "b", a: "a = 6", c: "c = 12" }, s: 6, lang: 12, breit: 3, namen: ["a", "c", "p"], farbe: "a" };
flaechenbild($("h1"), FH);
aufgabe($("a-h1"), { frage: "The rectangle is 9 squares long and 4 squares wide. How many squares does it have?", einheit: "squares", wert: 36, tol: .01, dann: () => bewegung($("h1"), 3900, t => flaechenbild($("h1"), { ...FH, t }), 6),
  ok: "9\u00a0·\u00a04 = 36. The square has 6\u00a0·\u00a06 = 36 squares, exactly as many. Look at the picture: They fill the rectangle exactly. So h\u00a0·\u00a0h is the same as p\u00a0·\u00a0q.",
  fehler: [{ wert: 13, text: "You did 9 + 4. But there are 4 rows with 9 squares each." }, { wert: 26, text: "26 is the distance once around the outside. The question asks for the squares inside." }],
  sonst: "There are 4 rows. How many squares does each one have?", hilfen: ["There are 9 squares in one row.", "There are 4 rows with 9 squares each.", "9\u00a0·\u00a04 = 36."] });
flaechenbild($("h2"), { ...FH, zahlen: ["36", "36"] });
satzbild($("h2h"), { p: 16, q: 4, text: { p: "p = 16\u00a0cm", q: "q = 4\u00a0cm", h: "h = ?" }, hoch: 210 });
$("heft-1").innerHTML = heftSchritte([["Put in the two segments: 16\u00a0cm and 4\u00a0cm.", "h² = 16\u00a0·\u00a04"], ["Calculate 16\u00a0·\u00a04. That is the square on h, not h itself yet.", "h² = 64"], ["Which number times itself equals 64? That is the square root.", "h = √64 = 8"]]) + "<p>h is 8\u00a0cm long.</p>";
$("warum-h").innerHTML = `<p>The two small triangles are similar. When we turned one, q landed on h and h landed on p. So q : h is the same as h : p. With the numbers from before: 4 : 6 = 6 : 9.</p><p class="rechnung">${bruch("q", "h")} = ${bruch("h", "p")}</p><p>Cross multiply: h\u00a0·\u00a0h = p\u00a0·\u00a0q, so h² = p\u00a0·\u00a0q. With numbers: 6\u00a0·\u00a06 = 9\u00a0·\u00a04.</p>`;
const wurzelIrr = (n, w) => [{ wert: n, text: `${zahl(n)} is the square. Which number times itself equals ${zahl(n)}?` }, { wert: n / 2, text: "You took half. You need the square root: Which number times itself gives that?" }].filter(f => Math.abs(f.wert - w) > .06);
const wurzelHilfe = (n, w) => [`Which number times itself equals ${zahl(n)}?`, `You may use your calculator. The key is called √.`, `√${zahl(n)} = ${zahl(w)}.`];
const H3 = { p: 20, q: 5 }, bildH3 = h => () => satzbild($("h3"), { ...H3, text: { p: "p = 20\u00a0cm", q: "q = 5\u00a0cm", h } });
schritte("a-h3", [{ bild: bildH3("h = ?"), frage: "What is h²?", einheit: "cm²", wert: 100, ok: "20\u00a0·\u00a05 = 100. The square on h has an area of 100\u00a0cm².",
  fehler: [{ wert: 25, text: "You did 20 + 5. But the altitude theorem uses times." }, { wert: 425, text: "You did 20² + 5². That would be Pythagoras. The altitude theorem says p\u00a0·\u00a0q." }, { wert: 15, text: "You did 20 − 5. The altitude theorem says p\u00a0·\u00a0q." }], sonst: "The altitude theorem says p\u00a0·\u00a0q. How long are p and q in the picture?", hilfen: ["p is 20\u00a0cm long, q is 5\u00a0cm long.", "h² = 20\u00a0·\u00a05.", "20\u00a0·\u00a05 = 100."] },
  { bild: bildH3("h = ?"), frage: "How long is h?", einheit: "cm", wert: 10, ok: "√100 = 10, because 10\u00a0·\u00a010 = 100.", dann: bildH3("h = 10\u00a0cm"), fehler: [...wurzelIrr(100, 10), { wert: 25, text: "25\u00a0cm is p and q together. You need h: Which number times itself equals 100?" }], sonst: "Try it out: Your number times itself has to make 100.", hilfen: wurzelHilfe(100, 10) }],
  { vor: "Problem 1: find h. ", offen: true, dann: () => weiterKnopf("a-h3-2", "Problem 2", () => { $("a-h3-1").hidden = $("a-h3-2").hidden = true; $("h3-text").textContent = "Now backward: You know the altitude h and the segment q, and you need p."; rueck1(); $("hoehe-3").scrollIntoView({ block: "start" }); }) });
const bildR1 = p => () => satzbild($("h3"), { p: 18, q: 8, text: { h: "h = 12\u00a0cm", q: "q = 8\u00a0cm", p } });
function rueck1() {
  schritte("a-r1", [{ bild: bildR1("p = ?"), frage: "You need p. First calculate what you can: What is h²?", einheit: "cm²", wert: 144, ok: "12\u00a0·\u00a012 = 144. So p\u00a0·\u00a08 has to be 144 too.",
  fehler: [{ wert: 24, text: "You did 12\u00a0·\u00a02. But h² means 12\u00a0·\u00a012." }, { wert: 96, text: "You did 12\u00a0·\u00a08. h² means 12\u00a0·\u00a012." }], sonst: "h² means h times h. h is 12\u00a0cm long.", hilfen: ["h² means h\u00a0·\u00a0h.", "12\u00a0·\u00a012 = 144."] },
  { frage: "144 = p\u00a0·\u00a08. How long is p?", einheit: "cm", wert: 18, ok: "144 ÷ 8 = 18. Check: 18\u00a0·\u00a08 = 144.", dann: bildR1("p = 18\u00a0cm"),
    fehler: [{ wert: 1152, text: "You multiplied. But 144 is already the result of p\u00a0·\u00a08. You are looking for p." }, { wert: 136, text: "You subtracted 8. There is a times between p and 8, so dividing helps." }, { wert: 4, text: "You did 12 − 8. Use 144 = p\u00a0·\u00a08." }, { wert: 12, text: "12\u00a0cm is h. Which number times 8 gives 144?" }, { wert: 4.24, tol: .06, text: "You took one more square root. p has no ², so you don’t need one." }], sonst: "Which number times 8 gives 144?", hilfen: ["Which number times 8 gives 144?", "Divide by 8.", "144 ÷ 8 = 18."] }], { vor: "Problem 2: find p. " });
}
function wendebild(t, wert) {
  const svg = $("k1"), { P, add } = satzbild(svg, { p: 3, q: 9, voll: "p", text: { a: "a = 6\u00a0cm", p: wert, c: "c = 12\u00a0cm" }, breit: 500, hoch: 260 });
  add(el("polygon", { points: punkte([P.A, P.B, P.C]), fill: "none", stroke: HF.c, "stroke-width": 7, "stroke-linejoin": "round" })); add(linie(P.H, P.B, { stroke: HF.p, "stroke-width": 9 })); const zB = schrift(plusV(P.B, [1, 0], 24), "B"); add(zB); add(schrift(plusV(P.C, [0, -1], 24), "C")); add(schrift(plusV(P.A, [-1, 0], 24), "A"));
  const v = svg.getAttribute("viewBox").split(" ").map(Number); svg.setAttribute("viewBox", `${v[0]} ${v[1] - 34} ${v[2]} ${v[3] + 34}`);
  if (!t) { add(el("polygon", { points: punkte([P.H, P.B, P.C]), fill: "none", stroke: HF.p, "stroke-width": 7, "stroke-linejoin": "round" })); return; }
  const e1 = einsV(P.B, P.C), e2 = einsV(P.B, P.A), l = Math.hypot(e1[0] + e2[0], e1[1] + e2[1]), ax = [(e1[0] + e2[0]) / l, (e1[1] + e2[1]) / l], n = [-ax[1], ax[0]], c = Math.cos(Math.PI * weich(t, 400, 1700)), k = 1 + weich(t, 2500, 1500);
  const um = Z => { const d = [Z[0] - P.B[0], Z[1] - P.B[1]], s = d[0] * ax[0] + d[1] * ax[1], r = (d[0] * n[0] + d[1] * n[1]) * c; return [P.B[0] + (ax[0] * s + n[0] * r) * k, P.B[1] + (ax[1] * s + n[1] * r) * k]; };
  const X = [P.H, P.B, P.C].map(um); add(el("polygon", { points: punkte(X), fill: HF.p, "fill-opacity": .4, stroke: HF.p, "stroke-width": 7, "stroke-linejoin": "round" }));
  add(schrift(plusV(mittel(X[1], X[0]), einsV(X[0], X[2]), 26), "p", "t-klein")); const z = mittel(X[1], X[2], .62); add(schrift(plusV(z, einsV(z, X[0]), 28), "a", "t-klein"));
}
wendebild(0, "p = ?");
aufgabe($("a-k1"), { frage: "In the whole triangle the longest side is twice as long as the shortest: 12 and 6. In the orange triangle the longest side is a = 6\u00a0cm. How long is its shortest side p?", einheit: "cm", wert: 3, dann: () => bewegung($("k1"), 4600, t => wendebild(t || 1, "p = 3\u00a0cm"), 6),
  ok: "In the orange triangle a is also twice as long as p: 6 ÷ 2 = 3. Flipped and enlarged, it fits exactly onto the whole one.",
  fehler: [{ wert: 12, text: "You doubled. But p is shorter than a. Check which side is the longest in the orange triangle." }, { wert: 6, text: "6\u00a0cm is side a. p is only the orange part at the bottom." }, { wert: 0, text: "You subtracted. With similar triangles you multiply or divide." }, { wert: 2, text: "2 is the number you divide by. So how long is p?" }], sonst: "In the whole triangle: 12 is twice as much as 6. In the orange one, a = 6 is the double. Of what?",
  hilfen: ["In the whole triangle c = 12 is twice as long as a = 6.", "In the orange triangle a = 6 is twice as long as p.", "6 ÷ 2 = 3."] });
flaechenbild($("k2"), { ...FK, zahlen: ["36", "36"] });
beimZeigen["kathete-2"] = () => { if (ruhig) return; bewegung($("k2"), 3900, t => flaechenbild($("k2"), { ...FK, t }), 6); $("k2").parentNode.classList.remove("klebt"); };
$("warum-k").innerHTML = `<p>The whole triangle and the orange one were similar. So c : a is the same as a : p. With the numbers from before: 12 : 6 = 6 : 3.</p><p class="rechnung">${bruch("c", "a")} = ${bruch("a", "p")}</p><p>Cross multiply, that is, top left times bottom right and top right times bottom left:</p><p class="rechnung">c\u00a0·\u00a0p = a\u00a0·\u00a0a</p><p>You write a\u00a0·\u00a0a as a². Turned around it says:</p><p class="rechnung">a² = c\u00a0·\u00a0p</p><p>With numbers: 6\u00a0·\u00a06 = 12\u00a0·\u00a03.</p>`;
satzbild($("k3"), { p: 8, q: 10, text: { a: "a = ?", p: "p = 8\u00a0cm", c: "c = 18\u00a0cm" } });
$("heft-2").innerHTML = heftSchritte([["The segment that is 8\u00a0cm long touches a. So it goes with a. 18\u00a0cm is the whole hypotenuse.", "a² = 18\u00a0·\u00a08"], ["Calculate 18\u00a0·\u00a08. That is the square on a, not a itself yet.", "a² = 144"], ["Which number times itself equals 144? That is the square root.", "a = √144 = 12"]]) + "<p>a is 12\u00a0cm long.</p>";
const bildK4 = (a, c, was = "a") => () => satzbild($("k4"), { p: 5, q: 15, text: { [was]: a, p: "p = 5\u00a0cm", q: "q = 15\u00a0cm", c } });
schritte("a-k4", [{ bild: bildK4("a", "c = ?"), frage: "How long is the whole hypotenuse c?", einheit: "cm", wert: 20, ok: "c is made of the two segments: 5 + 15 = 20.",
  fehler: [{ wert: 75, text: "You did 5\u00a0·\u00a015. c is the whole side at the bottom. It is made of two pieces." }, { wert: 15.8, text: "You used Pythagoras. But p and q lie on one line, one after the other." }], sonst: "c is the whole side at the bottom. Which two pieces is it made of?", hilfen: ["c is made of p and q.", "5 + 15 = 20."] },
  { bild: bildK4("a = ?", "c = 20\u00a0cm"), frage: "What is a²?", einheit: "cm²", wert: 100, ok: "20\u00a0·\u00a05 = 100. The segment that is 5\u00a0cm long touches a.",
    fehler: [{ wert: 300, text: "You took the 15\u00a0cm segment. That one touches b. Which segment touches a?" }, { wert: 75, text: "You did 5\u00a0·\u00a015. That is h², the altitude theorem. You need the leg a." }, { wert: 25, text: "Here you multiply: whole hypotenuse times segment." }, { wert: 425, text: "You did 20² + 5². The leg rule says c\u00a0·\u00a0p." }, { wert: 375, text: "You did 20² − 5². But both segments lie on one line, so Pythagoras does not help." }], sonst: "Whole hypotenuse times the segment that touches a.", hilfen: ["a is on the right. At the bottom, a touches the 5\u00a0cm segment.", "a² = 20\u00a0·\u00a05.", "20\u00a0·\u00a05 = 100."] },
  { bild: bildK4("a = ?", "c = 20\u00a0cm"), frage: "How long is a?", einheit: "cm", wert: 10, ok: "√100 = 10.", dann: bildK4("a = 10\u00a0cm", "c = 20\u00a0cm"), fehler: wurzelIrr(100, 10), sonst: "Try it out: Your number times itself has to make 100.", hilfen: wurzelHilfe(100, 10) }]);
const bildR2 = c => () => satzbild($("r1"), { p: 16, q: 9, text: { b: "b = 15\u00a0cm", q: "q = 9\u00a0cm", c } });
schritte("a-r2", [{ bild: bildR2("c = ?"), frage: "You need the whole hypotenuse c. First calculate what you can: What is b²?", einheit: "cm²", wert: 225, ok: "15\u00a0·\u00a015 = 225. So c\u00a0·\u00a09 has to be 225 too.",
    fehler: [{ wert: 30, text: "You did 15\u00a0·\u00a02. But b² means 15\u00a0·\u00a015." }, { wert: 135, text: "You did 15\u00a0·\u00a09. b² means 15\u00a0·\u00a015." }], sonst: "b² means b times b. b is 15\u00a0cm long.", hilfen: ["b² means b\u00a0·\u00a0b.", "15\u00a0·\u00a015 = 225."] },
    { frage: "225 = c\u00a0·\u00a09. How long is c?", einheit: "cm", wert: 25, ok: "225 ÷ 9 = 25. Check: 25\u00a0·\u00a09 = 225.", dann: bildR2("c = 25\u00a0cm"),
      fehler: [{ wert: 2025, text: "You multiplied. But 225 is already the result of c\u00a0·\u00a09. You are looking for c." }, { wert: 216, text: "You subtracted 9. There is a times between c and 9, so dividing helps." }, { wert: 5, text: "You took one more square root. c has no ², so you don’t need one." }, { wert: 16, text: "16\u00a0cm is only the other segment. You need the whole hypotenuse c." }, { wert: 24, text: "You did 15 + 9. Which number times 9 gives 225?" }], sonst: "Which number times 9 gives 225?", hilfen: ["Which number times 9 gives 225?", "Divide by 9.", "225 ÷ 9 = 25."] }]);
const SAETZE = ["h² = p\u00a0·\u00a0q", "b² = c\u00a0·\u00a0q", "p² + h² = a²", "a² + b² = c²"];
const satzFrage = (i, geo, text, gesucht, bekannt, richtig, ok) => ({ kopf: `Triangle ${i} of 4`, frage: `You need ${gesucht}. You know ${bekannt}. Which equation gets you there in one step?`, hilfe: "Find the equation that has the two known lengths and the one you need, and no other unknown.", bild: () => satzbild($("w1"), { ...geo, text }),
  antworten: SAETZE.map((s, j) => [s, j === richtig, j === richtig ? ok : (() => { const rein = [["h", "p", "q"], ["b", "c", "q"], ["p", "h", "a"], ["a", "b", "c"]][j], fremd = rein.filter(n => n !== gesucht && !bekannt.split(" and ").includes(n)); return !rein.includes(gesucht) ? `${gesucht} does not even appear in this equation. But that is what you need.` : `This equation also contains ${fremd.join(" and ")}. You do not know that length.`; })()]) });
fragen("a-w1", [
  satzFrage(1, { p: 12, q: 3 }, { p: "p = 12\u00a0cm", q: "q = 3\u00a0cm", h: "h = ?", a: "a", b: "b", c: "c" }, "h", "p and q", 0, "h, p and q: That is the altitude theorem."),
  satzFrage(2, { p: 7, q: 9, dreh: 180 }, { c: "c = 16\u00a0cm", q: "q = 9\u00a0cm", b: "b = ?", a: "a", p: "p", h: "h" }, "b", "c and q", 1, "b, c and the segment next to b: That is the leg rule."),
  satzFrage(3, { p: 9, q: 16 }, { a: "a = 15\u00a0cm", p: "p = 9\u00a0cm", h: "h = ?", b: "b", c: "c", q: "q" }, "h", "a and p", 2, "The small triangle made of p, h and a also has a right angle, between p and h. a is its longest side. So the Pythagorean theorem fits."),
  satzFrage(4, { p: 3.6, q: 6.4, dreh: 90 }, { a: "a = 6\u00a0cm", b: "b = 8\u00a0cm", c: "c = ?", p: "p", q: "q", h: "h" }, "c", "a and b", 3, "a and b are the legs of the whole triangle, c is the hypotenuse. That is the Pythagorean theorem.")]);
const B1 = { p: 4, q: 9, dreh: 180 };
satzbild($("b1"), { ...B1, farbig: false, text: { p: "a = 4\u00a0cm", q: "b = 9\u00a0cm", h: "c = ?" } });
function umtaufen() {
  const svg = $("b1"); bewegung(svg, 4300, t => {
    const { m } = satzbild(svg, { ...B1, text: { p: "p = 4\u00a0cm", q: "q = 9\u00a0cm", h: "h = 6\u00a0cm" } }), v = svg.getAttribute("viewBox").split(" ").map(Number); svg.setAttribute("viewBox", `${v[0]} ${v[1] - 40} ${v[2]} ${v[3] + 40}`);
    [["h", "c", 200], ["p", "a", 1500], ["q", "b", 2800]].forEach(([n, war, ab]) => { const s = svg.querySelector(`[data-name=${n}]`), x = +s.getAttribute("x"), y = +s.getAttribute("y"), o = Math.min(Math.max((t - ab) / 400, 0), 1);
      const w = schrift([x, y + (n === "h" ? 33 : -33)], "was " + war); w.style.fontSize = "25px"; w.setAttribute("opacity", o); s.setAttribute("opacity", o); svg.append(w); blinkt(svg.querySelector(`[data-kante=${n}]`), t, ab + 200); });
  });
}
fragen("a-b1", [{ kopf: "Question 1 of 2", frage: "Which segment is the altitude to the longest side here?", antworten: [["a", false, "a lies on the longest side. The altitude is perpendicular to it and starts at the right angle."], ["b", false, "b lies on the longest side. The altitude is perpendicular to it and starts at the right angle."], ["c", true, "c starts at the right angle and meets the longest side at a right angle. a and b are the two segments."]] },
  { kopf: "Question 2 of 2", frage: "You need the segment that is called c here. Which calculation is right?", dann: umtaufen, antworten: [
  ["c² = 4\u00a0·\u00a09", true, "Here c is the altitude. The line that goes from the right angle perpendicular to the longest side is always your h, no matter which letter is on it. 4\u00a0·\u00a09 = 36, and √36 = 6."],
  ["c² = 4² + 9²", false, "That looks like a² + b² = c². But here a and b are not legs, they are the two pieces of the longest side. Which line is c?"],
  ["4² = c\u00a0·\u00a09", false, "That looks like the leg rule. But here c is not the hypotenuse. Which line is c?"]] }]);
satzbild($("g1"), { p: 5, q: 10, dreh: 25, farbig: false, text: { a: "e", b: "f", c: "g", h: "k", p: "m", q: "n" } });
const urteil = (i, g, stimmt, ja, nein) => ({ kopf: `Equation ${i} of 6`, frage: `Is the equation true?<br><span class="rechnung">${g}</span>`, antworten: [["True", stimmt, stimmt ? ja : nein], ["Not true", !stimmt, stimmt ? nein : ja]] });
fragen("a-g1", [
  urteil(1, "k² = m\u00a0·\u00a0n", true, "k is the altitude, m and n are the two segments. That is the altitude theorem.", "Find the altitude: It goes from the right angle perpendicular to the longest side. What is it called? And what are the two segments called?"),
  urteil(2, "e² = g\u00a0·\u00a0n", false, "n is the wrong segment. It is next to f, not next to e.", "g is the whole hypotenuse. Look closely: Which segment touches e?"),
  urteil(3, "f² = g\u00a0·\u00a0n", true, "f is a leg, g is the whole hypotenuse, and n touches f. That is the leg rule.", "Which segment touches f? And which side is the whole hypotenuse?"),
  urteil(4, "k² = m + n", false, "There has to be a times between the segments, not a plus.", "Say the altitude theorem to yourself and compare every symbol."),
  { kopf: "Equation 5 of 6", frage: "What is missing?<br><span class=\"rechnung\">e² = g\u00a0·\u00a0?</span>", antworten: [["m", true, "m is the segment that touches e."], ["n", false, "n touches f. Which segment touches e?"], ["k", false, "k is the altitude. The leg rule uses a segment of the hypotenuse."]] },
  { kopf: "Equation 6 of 6", frage: "What is missing?<br><span class=\"rechnung\">e² + f² = ?</span>", antworten: [["k²", false, "k is the altitude. e and f are the legs of the whole triangle. What is the longest side there called?"], ["g²", true, "e and f are the legs, g is the hypotenuse. That is the Pythagorean theorem."], ["m\u00a0·\u00a0n", false, "m\u00a0·\u00a0n is the square on the altitude k. e and f are the legs of the whole triangle."]] }]);
function bogenbild({ r = false, c = null, q = null, h = null, voll = false }) {
  const m = 54, y = 300, X = v => 90 + v * m, add = blatt($("m1"), 440), A = [X(0), y], B = [X(10), y], H = [X(8), y], C = [X(8), y - 4 * m], M = [X(5), y];
  add(el("path", { d: `M${A}A${5 * m} ${5 * m} 0 0 1 ${B}`, fill: "none", stroke: "var(--leise)", "stroke-width": 4 })); add(el("polygon", { points: punkte([A, B, C]), fill: "var(--gross)", "fill-opacity": voll ? .3 : .08, stroke: "var(--text)", "stroke-width": 5, "stroke-linejoin": "round" }));
  add(linie(H, C, { stroke: HF.h, "stroke-width": 6 })); const e = einsV(C, A), f = einsV(C, B); add(el("path", { d: `M${plusV(C, e, 24)}L${plusV(plusV(C, e, 24), f, 24)}L${plusV(C, f, 24)}`, fill: "none", stroke: "var(--text)", "stroke-width": 3 })); add(el("path", { d: `M${H[0] - 22} ${y}v-22h22`, fill: "none", stroke: "var(--text)", "stroke-width": 3 }));
  if (r) { add(el("circle", { cx: M[0], cy: y, r: 7, fill: "var(--text)" })); add(schrift([M[0], y - 26], "M")); }
  for (const [n, z] of [["A", [A[0] - 26, y]], ["B", [B[0] + 26, y]], ["C", [C[0] + 16, C[1] - 28]], ["H", [H[0] + 22, y - 24]]]) add(schrift(z, n));
  const mass = (a, b, yy, t, kl, fa) => { const s = { stroke: fa, "stroke-width": 4 }; add(linie([a[0], yy], [b[0], yy], s)); for (const u of [a, b]) add(linie([u[0], yy - 9], [u[0], yy + 9], s)); add(schrift([(a[0] + b[0]) / 2, yy + 28], t, kl)); };
  mass(H, B, y + 24, "2\u00a0cm", "t-klein", HF.p); if (q) mass(A, H, y + 24, q, "t-z", HF.q); if (r) mass(M, B, y + 88, "5\u00a0cm", "", "var(--text)"); else if (c) mass(A, B, y + 88, c, "t-gross", HF.c);
  if (r && c) add(schrift([X(1.6), y + 34], "AB = ?", "t-gross")); if (h) add(schrift([H[0] - 14, y - 1.35 * m], h, "t-h", "end")); if (voll) add(gross44(schrift([X(4.5), y - 42], voll, "t-gross")));
}
schritte("a-m1", [{ bild: () => bogenbild({ r: true, c: "?" }), frage: "M is the midpoint of AB. How long is AB?", einheit: "cm", wert: 10, ok: "From M to A is also 5\u00a0cm: 5 + 5 = 10.", fehler: [{ wert: 5, text: "5\u00a0cm only reaches from M to B. AB goes on to A." }, { wert: 7, text: "The 2\u00a0cm are already part of the 5\u00a0cm from M to B." }], sonst: "It is just as far from M to A as from M to B.", hilfen: ["M is the midpoint. From M to A is also 5\u00a0cm.", "5 + 5 = 10."] },
  { bild: () => bogenbild({ c: "10\u00a0cm", q: "?" }), frage: "How long is segment AH?", einheit: "cm", wert: 8, ok: "AB is 10\u00a0cm long, and 2\u00a0cm of that belong to HB: 10 − 2 = 8.", fehler: [{ wert: 3, text: "3\u00a0cm only reaches from M to H. AH starts at A." }, { wert: 12, text: "You added. But HB is a part of AB." }, { wert: 5, text: "The 5\u00a0cm only reach to the midpoint. AH goes to H." }], sonst: "AH and HB together make AB.", hilfen: ["AH and HB together are 10\u00a0cm long.", "10 − 2 = 8."] },
  { bild: () => bogenbild({ c: "10\u00a0cm", q: "8\u00a0cm", h: "?" }), frage: "How long is the altitude HC?", einheit: "cm", wert: 4, ok: "Altitude theorem: 8\u00a0·\u00a02 = 16, and √16 = 4.", fehler: [{ wert: 16, text: "16 is the square on the altitude. You still need the square root." }, { wert: 10, text: "You did 8 + 2. The altitude theorem uses times." }, { wert: 8, text: "You took half, or you took segment AH. Which number times itself equals 8\u00a0·\u00a02?" }, { wert: 8.2, tol: .06, text: "You used Pythagoras. But AH and HB lie on one line." }, { wert: 5, text: "The altitude is shorter than the radius, because C is not above M. Use the altitude theorem." }], sonst: "You know both segments. Which theorem connects them to the altitude?", hilfen: ["You know both segments. So the altitude theorem fits.", "altitude² = 8\u00a0·\u00a02 = 16.", "√16 = 4."] },
  { bild: () => bogenbild({ c: "10\u00a0cm", h: "4\u00a0cm", voll: "?" }), frage: "What is the area of triangle ABC?", einheit: "cm²", wert: 20, ok: "Base times height divided by 2: 10\u00a0·\u00a04 ÷ 2 = 20.", dann: () => bogenbild({ c: "10\u00a0cm", h: "4\u00a0cm", voll: "20\u00a0cm²" }), fehler: [{ wert: 40, text: "10\u00a0·\u00a04 is the area of the whole rectangle. The triangle is half that big." }, { wert: 16, text: "You only used 8\u00a0cm. The base is the whole segment AB." }, { wert: 14, text: "For the area you multiply, you do not add." }], sonst: "Base times height, then divide by 2.", hilfen: ["Area of a triangle: base times height divided by 2.", "The base AB is 10\u00a0cm long, the height is 4\u00a0cm.", "10\u00a0·\u00a04 = 40, and 40 ÷ 2 = 20."] }]);
function geruest({ boden = "?", rutsche = "", rot = false }) {
  const m = 112, y = 345, xA = 80, X = v => xA + v * m, add = blatt($("p1"), 480), A = [xA, y], N = [X(1.8), y], B = [X(5), y], C = [X(1.8), y - 2.4 * m];
  add(el("rect", { width: 720, height: y, fill: "#cdeafc" })); add(el("rect", { y, width: 720, height: 140, fill: "#d9c08a" })); add(linie(N, C, { stroke: "#7a4b2a", "stroke-width": 13, "stroke-linecap": "butt" }));
  add(el("path", { d: `M${C}L${B}`, stroke: "#8a5a00", "stroke-width": 19, "stroke-linecap": "round" })); add(el("path", { d: `M${C}L${B}`, stroke: "#f7c600", "stroke-width": 12, "stroke-linecap": "round" }));
  const r = einsV(A, C), n = [-r[1] * 11, r[0] * 11], l = 3 * m; for (const v of [1, -1]) add(linie([A[0] + n[0] * v, A[1] + n[1] * v], [C[0] + n[0] * v, C[1] + n[1] * v], { stroke: "#1259a8", "stroke-width": 6 })); for (let d = 26; d < l - 10; d += 34) add(linie(plusV(plusV(A, r, d), n, 1), plusV(plusV(A, r, d), n, -1), { stroke: "#1259a8", "stroke-width": 5 }));
  const f = einsV(C, B), s = 34; add(el("path", { d: `M${plusV(C, r, -s)}L${plusV(plusV(C, r, -s), f, s)}L${plusV(C, f, s)}`, fill: "none", stroke: "#24221f", "stroke-width": 4 })); add(el("path", { d: `M${N[0] + 7} ${y - 26}h26v26`, fill: "none", stroke: "#24221f", "stroke-width": 3 }));
  const t = (z, w, fa) => { const e = add(schrift(z, w)); e.style.fill = fa; e.style.stroke = "#fff"; }, mass = (a, b, yy, w, fa) => { const st = { stroke: fa, "stroke-width": 4 }; add(linie([a[0], yy], [b[0], yy], st)); for (const u of [a, b]) add(linie([u[0], yy - 9], [u[0], yy + 9], st)); t([(a[0] + b[0]) / 2, yy + 28], w, fa); };
  t([126, 112], "ladder 3\u00a0m", "#1259a8"); t([500, 130], rutsche ? "slide: " + rutsche : "slide", "#24221f"); mass(A, N, y + 18, "1.8\u00a0m", "#8a1660"); mass(A, B, y + 82, boden, "#24221f");
}
geruest({});
fragen("a-p1-1", [{ kopf: "Step 1 of 3", frage: "Which calculation gives you the length on the ground?", antworten: [
  ["3² = ground\u00a0·\u00a01.8", true, "The ladder and the slide are the legs, the ground is the hypotenuse. The 1.8\u00a0m touches the ladder. That is the leg rule."],
  ["ground² = 3\u00a0·\u00a01.8", false, "In the leg rule the ² goes on the leg, so on the ladder."],
  ["ground² = 3² + 1.8²", false, "The ladder and the ground do not meet at a right angle. The right angle is at the top, between the ladder and the slide."],
  ["ground = 3 + 1.8", false, "Then the ladder would be something like a piece of the ground. But it is a leg."]] }], { offen: true, dann: () => { schritte("a-p1", [
  { bild: () => geruest({}), frage: "How long is the ground from the foot of the ladder to the end of the slide?", wert: 5, ok: "3² = 9, and 9 ÷ 1.8 = 5.", fehler: [{ wert: 16.2, text: "You did 9\u00a0·\u00a01.8. But 9 is already the result of ground\u00a0·\u00a01.8. You are looking for the ground." }, { wert: 3.2, text: "3.2\u00a0m is only the piece to the right of the post. The piece on the left belongs to it too." }, { wert: 1.67, tol: .04, text: "You did 3 ÷ 1.8. You have to square the 3 first: 3\u00a0·\u00a03." }, { wert: 3.33, tol: .04, text: "You did 3\u00a0·\u00a02. But 3² means 3\u00a0·\u00a03." }, { wert: 2.24, tol: .04, text: "You took one more square root. The ground has no ², so you don’t need one." }, { wert: 3.5, text: "The ladder and the ground do not meet at a right angle. Use 3² = ground\u00a0·\u00a01.8." }, { wert: 4.8, text: "You did 3 + 1.8. Use 3² = ground\u00a0·\u00a01.8." }], sonst: "3² = ground\u00a0·\u00a01.8. What is 3²? And which number times 1.8 gives that?", hilfen: ["3² = 3\u00a0·\u00a03 = 9. So 9 = ground\u00a0·\u00a01.8.", "Divide by 1.8.", "9 ÷ 1.8 = 5."], tol: .02 },
  { bild: () => geruest({ boden: "5\u00a0m", rutsche: "?" }), frage: "How long is the slide?", wert: 4, ok: "Pythagoras: 5² − 3² = 25 − 9 = 16, and √16 = 4. The leg rule works too: 5\u00a0·\u00a03.2 = 16.", dann: () => geruest({ boden: "5\u00a0m", rutsche: "4\u00a0m" }), fehler: [{ wert: 16, text: "16 is the square on the slide. You still need the square root." }, { wert: 8, text: "You took half. Which number times itself equals 16?" }, { wert: 5.83, tol: .05, text: "You added the squares. But the ground is the hypotenuse, the longest side." }, { wert: 2, text: "You did 5 − 3. Use the squares." }, { wert: 3, text: "You took the segment next to the ladder, or the ladder itself. The slide is next to the other piece of the ground." }, { wert: 3.2, text: "3.2\u00a0m is the piece of ground under the slide. The slide itself is longer." }], sonst: "Now you know the ground (hypotenuse) and the ladder (leg). Which theorem helps?", hilfen: ["The ground is the hypotenuse, the ladder is a leg. The slide is the other leg.", "Pythagoras: 5² − 3² = 25 − 9 = 16.", "√16 = 4."], tol: .02 }], { ab: 2 }); inSicht($("a-p1-2")); } });
const PAARE = [[3, 12], [9, 16], [6, 24], [12, 27], [16, 25], [18, 32], [7, 28], [9, 25]];
const KPAARE = [[4, 12], [4, 5], [9, 7], [16, 9], [12, 15], [18, 14], [8, 24], [6, 18], [9, 27]];
const PYTH = [[5, 4], [10, 8], [10, 6], [15, 12], [20, 16], [20, 12], [25, 20], [17, 15]];
const PLUSMAL = "You added. There has to be a times between the two lengths.", OHNEW = "That is x², the square. You still need the square root.", HALB = "You took half at the end. You need the square root: Which number times itself gives that?", PY = "You used Pythagoras. But both segments lie on one line, so there is no right angle between them.";
const zz = n => zahl(n), ungef = (n, w) => `√${zz(n)} ${Math.abs(w - rund(w, 1)) < 1e-9 ? "=" : "≈"} ${zz(rund(w, 1))}`;
const ARTEN = {
  hoehe: (s, t) => ({ geg: { p: s, q: t }, x: "h", wert: Math.sqrt(s * t), quad: s * t, r: `${zz(s)}\u00a0·\u00a0${zz(t)} = ${zz(s * t)}`, hilfen: ["x is the altitude. You know both segments. That is the altitude theorem.", `x² = ${zz(s)}\u00a0·\u00a0${zz(t)} = ${zz(s * t)}.`],
    fehler: [[s + t, PLUSMAL], [Math.hypot(s, t), PY], [Math.sqrt(s + t), PLUSMAL], ...((s + t) / 2 - Math.sqrt(s * t) < .15 ? [] : [[(s + t) / 2, "You took the number halfway between the two. The altitude theorem uses times: x² = segment times segment."]])] }),
  kathete: (s, t) => ({ geg: { p: s, c: s + t }, x: "a", wert: Math.sqrt((s + t) * s), quad: (s + t) * s, r: `${zz(s + t)}\u00a0·\u00a0${zz(s)} = ${zz((s + t) * s)}`, hilfen: [`x is a leg. ${zz(s + t)}\u00a0cm is the whole hypotenuse, ${zz(s)}\u00a0cm is the segment that touches x. That is the leg rule.`, `x² = ${zz(s + t)}\u00a0·\u00a0${zz(s)} = ${zz((s + t) * s)}.`],
    fehler: [[s + t + s, PLUSMAL], [Math.sqrt(s * t), "That is the altitude. You need the leg: whole hypotenuse times segment."], [Math.sqrt((s + t) * t), "You took the wrong segment. Which one touches x?"], [Math.sqrt((s + t) ** 2 - s * s), PY], [Math.hypot(s + t, s), PY], [t, "You subtracted the two lengths. That is the other segment."]] }),
  abschnitt: (s, t) => ({ geg: { h: Math.sqrt(s * t), q: t }, x: "p", wert: s, r: `${zz(Math.sqrt(s * t))}² = ${zz(s * t)} and ${zz(s * t)} ÷ ${zz(t)} = ${zz(s)}`, hilfen: ["x is a segment. You know the altitude and the other segment. That is the altitude theorem.", `${zz(Math.sqrt(s * t))}² = x\u00a0·\u00a0${zz(t)}, so ${zz(s * t)} = x\u00a0·\u00a0${zz(t)}.`, `${zz(s * t)} ÷ ${zz(t)} = ${zz(s)}.`],
    fehler: [[s * t, "That is the square on the altitude. It equals x times the other segment."], [Math.sqrt(s * t) * t, "You did altitude times segment. The rule is: altitude² = x\u00a0·\u00a0segment."], [Math.sqrt(Math.sqrt(s * t) * t), "You did altitude times segment. The rule is: altitude² = x\u00a0·\u00a0segment."], [Math.abs(Math.sqrt(s * t) - t), "You subtracted the lengths. The rule is: altitude² = x\u00a0·\u00a0segment."], [Math.sqrt(s * t) + t, "You added the lengths. The rule is: altitude² = x\u00a0·\u00a0segment."], [s + t, "That is the whole hypotenuse. You only need the segment x."], [Math.hypot(Math.sqrt(s * t), t), "That is the leg, found with Pythagoras. You need the other segment."], [Math.sqrt(s), "You took one square root too many. Here x has no ²."], [Math.sqrt(s * t) / t, "You have to square the altitude first and then divide."]] }),
  ganz: (s, t) => { const c = s + t, k = Math.sqrt(c * s); return { geg: { a: k, p: s }, x: "c", wert: c, r: `${zz(k)}² = ${zz(k * k)} and ${zz(k * k)} ÷ ${zz(s)} = ${zz(c)}`, hilfen: ["x is the whole hypotenuse. You know a leg and the segment that touches it. That is the leg rule.", `${zz(k)}² = x\u00a0·\u00a0${zz(s)}, so ${zz(k * k)} = x\u00a0·\u00a0${zz(s)}.`, `${zz(k * k)} ÷ ${zz(s)} = ${zz(c)}.`],
    fehler: [[t, "That is only the other segment. You need the whole hypotenuse."], [k * k, "That is the square on the leg. It equals x times the segment."], [k + s, "You added the lengths. The rule is: leg² = x\u00a0·\u00a0segment."], [k * s, "You did leg times segment. The rule is: leg² = x\u00a0·\u00a0segment."], [Math.sqrt(k * s), "You did leg times segment. The rule is: leg² = x\u00a0·\u00a0segment."], [Math.hypot(k, s), "You used Pythagoras. But there is no right angle between the leg and the segment."], [Math.sqrt(c), "You took one square root too many. Here x has no ²."], [k / s, "You have to square the leg first and then divide."]] }; },
  beide: (s, t) => { const c = s + t; return { geg: { p: s, q: t }, x: "a", wert: Math.sqrt(c * s), r: `${zz(s)} + ${zz(t)} = ${zz(c)} and ${zz(c)}\u00a0·\u00a0${zz(s)} = ${zz(c * s)}`, w: c * s, hilfen: ["x is a leg. You need the whole hypotenuse and the segment that touches x.", `The whole hypotenuse: ${zz(s)} + ${zz(t)} = ${zz(c)}.`, `x² = ${zz(c)}\u00a0·\u00a0${zz(s)} = ${zz(c * s)}.`],
    fehler: [[c, "That is the whole hypotenuse. Now you still need the leg rule."], [c * s, OHNEW], [c * s / 2, HALB], [Math.sqrt(s * t), "You did segment times segment. That is the altitude. But x is a leg."], [s * t, "You did segment times segment. But x is a leg."], [Math.sqrt(c * t), "You took the wrong segment. Which one touches x?"], [Math.hypot(s, t), PY]] }; },
  fern: (s, t) => { const c = s + t; return { geg: { c, q: t }, x: "a", wert: Math.sqrt(c * s), r: `${zz(c)} − ${zz(t)} = ${zz(s)} and ${zz(c)}\u00a0·\u00a0${zz(s)} = ${zz(c * s)}`, w: c * s, hilfen: [`x is a leg. But the ${zz(t)}\u00a0cm segment does not touch x. How long is the other one?`, `The other segment: ${zz(c)} − ${zz(t)} = ${zz(s)}.`, `x² = ${zz(c)}\u00a0·\u00a0${zz(s)} = ${zz(c * s)}.`],
    fehler: [[s, "That is the segment that touches x. Now you still need the leg rule."], [c * s, OHNEW], [c * s / 2, HALB], [Math.sqrt(c * t), "You took the wrong segment. This one does not touch x."], [c * t, "You took the wrong segment. This one does not touch x."], [Math.sqrt(s * t), "You did segment times segment. That is the altitude. But x is a leg."], [Math.sqrt(c * c - t * t), PY]] }; },
  teil: (s, t) => { const c = s + t, k = Math.sqrt(c * s); return { geg: { a: k, c }, x: "p", wert: s, r: `${zz(k)}² = ${zz(k * k)} and ${zz(k * k)} ÷ ${zz(c)} = ${zz(s)}`, hilfen: ["x is the segment next to this leg. You know the whole hypotenuse too. That is the leg rule.", `${zz(k)}² = ${zz(c)}\u00a0·\u00a0x, so ${zz(k * k)} = ${zz(c)}\u00a0·\u00a0x.`, `${zz(k * k)} ÷ ${zz(c)} = ${zz(s)}.`],
    fehler: [[t, "That is the other segment. x touches the known leg."], [k * k, "That is the square on the leg. It equals the whole hypotenuse times x."], [c - k, "You subtracted the lengths. The rule is: leg² = hypotenuse\u00a0·\u00a0x."], [Math.sqrt(c * c - k * k), "That is the other leg, found with Pythagoras. You need a segment of the hypotenuse."], [Math.sqrt(s), "You took one square root too many. Here x has no ²."], [Math.sqrt(k * c), "The rule is: leg² = hypotenuse\u00a0·\u00a0x."]] }; },
  pyth: (s, t, k) => ({ geg: { a: k, p: s }, x: "h", wert: Math.sqrt(k * k - s * s), r: `${zz(k)}² − ${zz(s)}² = ${zz(k * k)} − ${zz(s * s)} = ${zz(k * k - s * s)}`, w: k * k - s * s, hilfen: ["You only know one segment, so the altitude theorem does not work right away. Look at the small triangle made of the leg, the segment and the altitude. Where is its right angle?", `The right angle is between x and the segment. ${zz(k)}\u00a0cm is the longest side there. Pythagoras: x² = ${zz(k)}² − ${zz(s)}².`, `x² = ${zz(k * k)} − ${zz(s * s)} = ${zz(k * k - s * s)}.`],
    fehler: [[Math.sqrt(k * s), "You did leg times segment. For the altitude theorem you need both segments. Here Pythagoras helps."], [k * s, "You did leg times segment. Here Pythagoras helps."], [k - s, "You subtracted the sides from each other. Use the squares."], [k * k - s * s, OHNEW], [(k * k - s * s) / 2, HALB], [Math.hypot(k, s), "You added the squares. But in the small triangle the leg is already the longest side."]] }),
  flaeche: (s, t) => { const h = Math.sqrt(s * t), c = s + t; return { geg: { p: s, q: t }, x: null, wert: c * h / 2, einheit: "cm²", frage: "What is the area of the whole triangle?", r: `The altitude is √${zz(s * t)} = ${zz(h)}, the hypotenuse is ${zz(s)} + ${zz(t)} = ${zz(c)}. Then ${zz(c)}\u00a0·\u00a0${zz(h)} ÷ 2 = ${zz(c * h / 2)}`, hilfen: ["Area of a triangle: base times height divided by 2. Use the whole hypotenuse as the base.", `The hypotenuse: ${zz(s)} + ${zz(t)} = ${zz(c)}. The altitude: √${zz(s * t)} = ${zz(h)}.`, `${zz(c)}\u00a0·\u00a0${zz(h)} ÷ 2 = ${zz(c * h / 2)}.`],
    fehler: [[c * h, "You forgot to divide by 2."], [h, "That is the altitude. You still need the area."], [s * t, "That is the square on the altitude, not the area of the triangle."], [s * t / 2, "You only used the segments. You need the altitude and the whole hypotenuse."], [c * s * t / 2, "You forgot the square root. The altitude is smaller."], [c, "That is the whole hypotenuse. Now you still need the altitude."]] }; }
};
const PLAN = ["hoehe", "kathete", "abschnitt", "beide"], ALLE = Object.keys(ARTEN), DREHEN = [0, 25, 90, 155, 180, 205, 270, 335], FREMD = ["a", "b", "c", "e", "f", "g", "k", "m", "n", "r", "s", "u", "v"];
let richtig = 0, nr = 0, letzte = "", stapel = [], soll = 0;
function ueben() {
  if (!stapel.length) stapel = ALLE.map(a => [Math.random(), a]).sort().map(a => a[1]).filter(a => a !== letzte.split(" ")[0]);
  const art = PLAN[nr] || stapel.pop(), gefuehrt = nr < 2, glattMuss = nr < 4 || !["hoehe", "kathete", "beide", "fern"].includes(art), glatt = glattMuss || Math.random() < .5; let s, t, k, key;
  do {
    if (art === "pyth") { [k, s] = wuerfel(PYTH); t = (k * k - s * s) / s; }
    else if (glatt) { [s, t] = wuerfel(["hoehe", "abschnitt", "flaeche"].includes(art) ? PAARE : KPAARE); if (["hoehe", "abschnitt", "flaeche"].includes(art) && Math.random() < .5) [s, t] = [t, s]; }
    else { s = wuerfel([2, 3, 4, 5, 6, 7, 8, 9, 10]); t = wuerfel([3, 4, 5, 6, 7, 8, 9, 10, 11]); }
    key = `${art} ${s} ${t}`;
  } while (key === letzte || s / t > 3.6 || t / s > 4 || s === t || (!glatt && Number.isInteger(rund(ARTEN[art](s, t).wert, 6))));
  letzte = key; nr++;
  const A = ARTEN[art](s, t, k), l = rund(A.wert, 1), einheit = A.einheit || "cm", fremd = nr > 3 && Math.random() < .5, namen = fremd ? FREMD.map(n => [Math.random(), n]).sort().map(n => n[1]) : [];
  const text = {}; let i = 0; for (const n in A.geg) text[n] = (fremd ? namen[i++] + " = " : "") + zz(A.geg[n]) + " cm"; if (A.x) text[A.x] = "x"; else text.h = undefined;
  satzbild($("s1"), { p: s, q: t, text, farbig: false, dreh: gefuehrt ? 0 : wuerfel(DREHEN), spiegel: Math.random() < .5, hoch: 290 });
  const WORT = { p: "one segment of the hypotenuse", q: "the other segment", c: "the whole hypotenuse", a: "the leg next to the first segment", h: "the altitude" };
  $("s1").setAttribute("aria-label", `Right triangle with the altitude to the hypotenuse. ${Object.keys(A.geg).map(n => `${WORT[n]} is ${zz(A.geg[n])} centimeters long`).join(", ")}. ${A.x ? `x is ${WORT[A.x]}.` : "You need the area."}`);
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = fremd ? "The letters in the picture are different from the ones on your formula sheet. Go by position." : "The altitude is perpendicular to the hypotenuse.";
  const wz = A.x && ["h", "a"].includes(A.x) ? ungef(A.quad ?? A.w, A.wert) : "", ok = wz ? `${A.r}. And ${wz}.` : A.r + ".", alleH = wz ? [...A.hilfen, wz + "."] : A.hilfen;
  const roh = [...(A.quad ? [[A.quad, OHNEW], [A.quad / 2, HALB]] : []), ...A.fehler], fehler = roh.filter(([w], j) => Math.abs(w - A.wert) > .15 && !roh.slice(0, j).some(([v]) => Math.abs(v - w) < .11)).map(([wert, text]) => ({ wert, text, tol: .055 }));
  const lang = () => { soll = l; $("a-ueben").onsubmit = null; const hilfen = gefuehrt ? [`Which number times itself equals ${zz(A.quad)}?`, wz + "."] : alleH; aufgabe($("a-ueben"), { offen: true, einheit, wert: l, auch: A.wert, tol: .011, fehler, ok, hilfen, frage: (gefuehrt ? '<span class="schritt">Step 2 of 2</span>' : "") + (A.frage || "How long is x?") + (glatt ? "" : " Round to one decimal place."),
    sonst: n => Math.abs(n - A.wert) < .11 ? "Almost. Check your rounding again." : { h: "x is the altitude. What else do you know: both segments or a leg?", a: "x is a leg. Which segment touches x, and how long is the whole hypotenuse?", p: "x is a segment of the hypotenuse. Which equation connects x with what you know?", c: "x is the whole hypotenuse. Which equation connects x with what you know?" }[A.x] || "You need two lengths: the whole hypotenuse and the altitude.",
    dann: (v, stufe) => {
      if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } }); };
  if (!gefuehrt) return lang();
  soll = A.quad;
  aufgabe($("a-ueben"), { offen: true, einheit: "cm²", wert: A.quad, tol: .01, ok: A.r + ".", hilfen: A.hilfen, frage: '<span class="schritt">Step 1 of 2</span>What is x²?', fehler: A.fehler.map(([w, t]) => ({ wert: w, text: t, tol: .055 })).filter(f => Math.abs(f.wert - A.quad) > .1), sonst: art === "hoehe" ? "x is the altitude. The altitude theorem says segment times segment." : "x is a leg. The leg rule says: whole hypotenuse times segment.",
    dann: () => { $("ueb-gegeben").innerHTML = `<strong>Correct.</strong> x² = ${zz(A.quad)}.`; lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("a-ueben").addEventListener("submit", e => {
  if (!/x²/.test($("a-ueben").querySelector(".aufgabe>p").textContent)) return; const f = $("a-ueben").querySelector("input"), n = liesEn(f.value), x = Math.sqrt(soll); if (einheitSatz(f.value, f.nextSibling?.textContent) || !nahe(n, x, .011)) return;
  e.preventDefault(); e.stopPropagation(); f.value = zahl(soll); const form = f.closest("form"); setTimeout(() => { form.requestSubmit(); const g = $("a-ueben").querySelector("input"); g.value = zahl(x); g.closest("form").requestSubmit(); });
}, true);
$("ueb-neu").onclick = () => { ueben(); $("s1").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll;
dachszene($("e1"), { text: "6.5\u00a0m" }); satzbild($("z1"), { p: 9, q: 5, text: { a: "a", b: "b", c: "c", h: "h", p: "p", q: "q" } });
erwisch([["The roof and the ground form a right triangle. The ground is the hypotenuse.", "This line is correct. The ground is across from the right angle."], ["The post is the altitude. It splits the ground into 2\u00a0m and 4.5\u00a0m.", "This line is correct. 2\u00a0m and 4.5\u00a0m are the two segments."], ["For the post I add the two segments: 2 + 4.5 = 6.5.", null], ["The post has to be 6.5\u00a0m long.", "Wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "For the post I multiply the two segments: h² = 2 · 4.5.", 4: "" }, tipp: "Which symbol goes between p and q in the altitude theorem?", ok: "2 + 4.5 = 6.5 is just the length of the ground. The post would be as long as the whole ground. The altitude theorem says p\u00a0·\u00a0q." });
const falschesDach = () => dachszene($("e2"), { text: [...FALSCH, "correct: h = ?"] });
schritte("a-e2", [{ bild: falschesDach, frage: "What is h²?", einheit: "m²", wert: 9, tol: .01, ok: "2\u00a0·\u00a04.5 = 9. That is not the length of the post yet.", fehler: [{ wert: 6.5, text: "That is what the professor did: 2 + 4.5. The altitude theorem uses times." }, { wert: 24.25, text: "You did 2² + 4.5². That would be Pythagoras. The altitude theorem says p\u00a0·\u00a0q." }], sonst: "The altitude theorem says p\u00a0·\u00a0q. The segments are 2\u00a0m and 4.5\u00a0m.", hilfen: ["The two segments are 2\u00a0m and 4.5\u00a0m.", "h² = 2\u00a0·\u00a04.5.", "2\u00a0·\u00a04.5 = 9."] },
  { bild: falschesDach, frage: "How long does the post have to be?", einheit: "m", wert: 3, tol: .01, ok: "√9 = 3, because 3\u00a0·\u00a03 = 9. The professor cranked it out to 6.5\u00a0m, which is 3.5\u00a0m too much.", dann: () => bewegung($("e2"), 3000, t => { const u = weich(t, 700, 2000); dachszene($("e2"), { laenge: 6.5 - 3.5 * u, oben: u === 1 ? "Post: h = 3\u00a0m" : "", prof: [t > 700 && t < 2700 ? KURBELT(-t / 110) : "stolz", DACH.C + 68] }); }, 6),
    fehler: [{ wert: 9, text: "9 is the square on the post. Which number times itself equals 9?" }, { wert: 4.5, text: "You took half. You need the square root: Which number times itself equals 9?" }, { wert: 6.5, text: "That is his result. With it the roof hangs in the air." }, { wert: 81, text: "You did 9\u00a0·\u00a09. It is the other way around: Which number times itself equals 9?" }], sonst: "Which number times itself equals 9?", hilfen: ["Which number times itself equals 9?", "√9 = 3."] }]);
szeneTrocken();
nachAntwort("a-k4-3", { gesicht: "verlegen", satz: "“I would have done 5 + 15.”" });
nachHilfe("a-r1-2", { seite: "links" });
nachAntwort("a-e2-2", { gesicht: "stolz", satz: "“Cranking it back is much easier.”" });
starten();

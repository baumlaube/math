"use strict";
/* Lektion Höhensatz und Kathetensatz: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: a und p orange, b und q lila, c blau, die Höhe h grün. C ist der rechte Winkel, H der Fußpunkt der Höhe. */
const HF = { a: "var(--klein)", p: "var(--klein)", b: "var(--z)", q: "var(--z)", c: "var(--gross)", h: "var(--gut)" }, HK = { a: "t-klein", p: "t-klein", b: "t-z", q: "t-z", c: "t-gross", h: "t-h" };
const blatt = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const mittel = (P, Q, t = .5) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t], plusV = (P, n, d) => [P[0] + n[0] * d, P[1] + n[1] * d];
const einsV = (P, Q) => { const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); return [(Q[0] - P[0]) / l, (Q[1] - P[1]) / l]; };
const gross44 = e => { e.style.fontSize = "44px"; return e; };

/* Rechtwinkliges Dreieck mit Höhe auf der Hypotenuse, beliebig gedreht. text: { a, b, c, p, q, h }, c als Maßlinie über die ganze Hypotenuse.
   farbig: jede Strecke in ihrer Farbe. ecken: Namen A, B, C, H. voll: Teildreieck "p" oder "q" einfärben. Gibt die Punkte und add zurück. */
function satzbild(svg, { p, q, dreh = 0, spiegel = false, text = {}, farbig = true, ecken = false, voll = null, breit = 440, hoch = 250 }) {
  const h = Math.sqrt(p * q), g = dreh * Math.PI / 180, um = (x, y) => { if (spiegel) x = -x; return [x * Math.cos(g) - y * Math.sin(g), x * Math.sin(g) + y * Math.cos(g)]; };
  const roh = { A: um(-q, 0), B: um(p, 0), C: um(0, -h), H: [0, 0] }, w = [0, 1].map(i => { const v = Object.values(roh).map(z => z[i]); return Math.max(...v) - Math.min(...v); });
  const m = Math.min(breit / w[0], hoch / w[1]), P = {}; for (const n in roh) P[n] = roh[n].map(v => v * m);
  svg.replaceChildren(); const add = e => (svg.append(e), e), ext = [1e9, 1e9, -1e9, -1e9], weit = (z, b = 8, k = 8) => { ext[0] = Math.min(ext[0], z[0] - b); ext[1] = Math.min(ext[1], z[1] - k); ext[2] = Math.max(ext[2], z[0] + b); ext[3] = Math.max(ext[3], z[1] + k); };
  Object.values(P).forEach(z => weit(z));
  const f = n => farbig ? HF[n] : "var(--text)", k = n => farbig ? HK[n] : "", unten = um(0, 1), lang = t => String(t ?? "").length * 9;
  add(el("polygon", { points: punkte([P.A, P.B, P.C]), fill: "var(--gross)", opacity: .08 }));
  if (voll) add(el("polygon", { points: punkte([P[voll === "p" ? "B" : "A"], P.C, P.H]), fill: HF[voll], opacity: .3 }));
  // rechte Winkel bei C und H
  const r = Math.min(26, Math.min(p, q, h) * m / 3), eck = (V, X, Y) => { const u = einsV(V, X), v = einsV(V, Y); add(el("path", { d: `M${plusV(V, u, r)}L${plusV(plusV(V, u, r), v, r)}L${plusV(V, v, r)}`, fill: "none", stroke: "var(--text)", "stroke-width": 3 })); };
  eck(P.C, P.A, P.B); eck(P.H, p < q ? P.B : P.A, P.C);
  const kante = (n, X, Y, d) => { const e = linie(X, Y, { stroke: f(n), "stroke-width": d, "stroke-linecap": n === "p" || n === "q" ? "butt" : "round" }); e.dataset.kante = n; add(e); };
  kante("h", P.C, P.H, 6); kante("p", P.H, P.B, 10); kante("q", P.A, P.H, 10); kante("a", P.B, P.C, 6); kante("b", P.A, P.C, 6);
  if (farbig) add(linie(plusV(P.H, unten, -9), plusV(P.H, unten, 9), { stroke: "var(--papier)", "stroke-width": 3 }));
  const label = (n, O, nn, d = 16) => { const t = text[n]; if (t === undefined) return; const b = lang(t), z = plusV(O, nn, d + Math.abs(nn[0]) * b + Math.abs(nn[1]) * 17); const s = add(schrift(z, t, k(n))); s.dataset.name = n; weit(z, b + 6, 22); };
  const aussen = (X, Y) => { const e = einsV(X, Y), n = [-e[1], e[0]], M = mittel(mittel(P.A, P.B), P.C, 1 / 3); return (X[0] - M[0]) * n[0] + (X[1] - M[1]) * n[1] < 0 ? [-n[0], -n[1]] : n; };
  label("a", mittel(P.B, P.C), aussen(P.B, P.C)); label("b", mittel(P.A, P.C), aussen(P.A, P.C)); // Maßlinie unter jedem Abschnitt: So kann die Zahl nicht für die ganze Hypotenuse gehalten werden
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
/* Winkelbogen bei V zwischen X und Y, Text auf der Winkelhalbierenden */
function winkelAn(add, V, X, Y, t, kl, farbe, r = 46, weg = 80) {
  const u = einsV(V, X), v = einsV(V, Y), A = plusV(V, u, r), B = plusV(V, v, r), s = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
  add(el("path", { d: `M${A}A${r} ${r} 0 0 ${s} ${B}`, fill: "none", stroke: farbe, "stroke-width": 5 }));
  const l = Math.hypot(u[0] + v[0], u[1] + v[1]); add(schrift([V[0] + (u[0] + v[0]) / l * weg, V[1] + (u[1] + v[1]) / l * weg], t, kl));
}

/* ---------- Dach, Stütze, Regen, Professor ---------- */
const DACH = { m: 62, links: 2, h: 3, A: 290, C: 414, B: 693, boden: 448, wind: 1.4 };
/* Wo trifft ein Regentropfen auf? Er fliegt von (x, 0) schräg nach rechts unten, je Pixel nach unten um wind nach rechts. Zurück kommt die Höhe y im Bild. */
function trifft(x, dach) {
  let y = DACH.boden;
  for (const [[x1, y1], [x2, y2]] of dach) { const dx = x2 - x1, dy = y2 - y1, w = DACH.wind, n = dx - w * dy, u = (x + w * y1 - x1) / n; if (Math.abs(n) > .001 && u >= 0 && u <= 1) y = Math.min(y, y1 + dy * u - 8); }
  return y;
}
/* laenge: Stütze in m. Bis 3 m liegt das Dach am Boden, danach hebt sie es hoch. regen: Uhr in ms. prof: [Haltung, x]. text: an der Stütze */
function dachszene(svg, { laenge = 6.5, regen = null, prof = null, text = "", masse = true, nass = 0, sonne = false, oben: ueber = "", film = false }) {
  const { m, A, B, C, boden } = DACH, add = blatt(svg, 530), hoch = Math.max(laenge - DACH.h, 0) * m, a = [A, boden - hoch], b = [B, boden - hoch], c = [C, boden - DACH.h * m - hoch], oben = boden - laenge * m;
  add(el("rect", { width: 720, height: boden, fill: regen === null ? "#cdeafc" : "#b4c6d3" })); add(el("rect", { y: boden, width: 720, height: 90, fill: "#8cc36c" }));
  if (sonne) add(el("circle", { cx: 90, cy: 70, r: 34, fill: "#ffd23f" }));
  if (nass) add(el("ellipse", { cx: C + 90, cy: boden + 5, rx: 95 * nass, ry: 10 * nass, fill: "#4a9ad0" }));
  add(linie([C, boden], [C, Math.max(oben, boden - m)], { stroke: "#5d6470", "stroke-width": 17, "stroke-linecap": "butt" }));
  if (laenge > 1) add(linie([C, boden - m], [C, oben + 6], { stroke: "#8b93a0", "stroke-width": 9, "stroke-linecap": "butt" }));
  { const w = laenge * 7 + .6, k = [C, boden - 62], g = [k[0] + 22 * Math.cos(w), k[1] + 22 * Math.sin(w)]; add(linie(k, g, { stroke: "#d6402b", "stroke-width": 7 })); add(el("circle", { cx: k[0], cy: k[1], r: 6, fill: "#d6402b" })); add(el("circle", { cx: g[0], cy: g[1], r: 7.5, fill: "#ffd34d", stroke: "#24221f", "stroke-width": 2 })); } // Kurbel mit Griff, dreht sich mit der Länge
  if (prof) { const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${prof[1]} ${boden + 4}) scale(.73)` })); g.innerHTML = profBild(prof[0]); }
  add(el("path", { d: `M${a}L${c}L${b}`, fill: "none", stroke: "#8f3f22", "stroke-width": 17, "stroke-linejoin": "miter", "stroke-linecap": "butt" })); add(el("path", { d: `M${a}L${c}L${b}`, fill: "none", stroke: "#c9623a", "stroke-width": 9, "stroke-linecap": "butt" }));
  const u = einsV(c, a), v = einsV(c, b), c2 = plusV(c, [0, 1], 13), r = 24; add(el("path", { d: `M${plusV(c2, u, r)}L${plusV(plusV(c2, u, r), v, r)}L${plusV(c2, v, r)}`, fill: "none", stroke: "#24221f", "stroke-width": 3 }));
  if (regen !== null) { let d = ""; for (let i = 0, x = -640; x < 720; x += 31, i++) { const y1 = trifft(x, [[a, c], [c, b]]); for (let y = (regen * .55 + i * 53) % 96 - 96; y < y1; y += 96) { const s = Math.max(y, 0), e = Math.min(y + 26, y1); if (e > s) d += `M${(x + s * DACH.wind).toFixed(0)} ${s.toFixed(0)}L${(x + e * DACH.wind).toFixed(0)} ${e.toFixed(0)}`; } } add(el("path", { d, stroke: "#2f6f9f", "stroke-width": 3, "stroke-linecap": "round", opacity: .75 })); }
  const t = (x, y, s, f, an) => { const e = add(schrift([x, y], s, "", an)); e.style.fill = f; e.style.stroke = "#fff"; };
  if (masse) { const s = { stroke: "#24221f", "stroke-width": 3 }; add(linie([A, boden + 24], [B, boden + 24], s)); for (const x of [A, C, B]) add(linie([x, boden + 14], [x, boden + 34], s)); t((A + C) / 2, boden + 58, "2\u00a0m", film ? LINKS : "#8a1660"); t((C + B) / 2, boden + 58, "4,5\u00a0m", "#b84a00"); }
  if (ueber) t(C, c[1] - 34, ueber, "#1d6b34");
  [].concat(text || []).forEach((z, i) => t(C + 22, boden - Math.max(laenge * m * .55, 98) + i * (film ? 46 : 38), z, film ? "#b3261e" : "#1d6b34", "start"));
  if (film) svg.querySelectorAll("text").forEach(e => { e.style.fontSize = "42px"; });
}
const FALSCH = ["6,5\u00a0m", "zu lang"];
/* Denkblase: das Dach am Boden, wie lang ist die Stütze? Danach sein Denkfehler: beide Strecken übereinander. Am Schluss nur noch Dach und Stütze */
const DACH_BLASE = { x: 40, y: 2, b: 560, h: 244, kopf: [474, 344] }, DACH_ENDE = { x: 4, y: 14, b: 276, h: 216, kopf: [462, 346] };
const dachLinie = (g, x, y, m) => g.append(el("path", { d: `M${x} ${y}L${x + 2 * m} ${y - 3 * m}L${x + 6.5 * m} ${y}`, fill: "none", stroke: "#c9623a", "stroke-width": 11, "stroke-linejoin": "miter" }), linie([x + 2 * m, y], [x + 2 * m, y - 3 * m + 12], { stroke: DENKFRAGE, "stroke-width": 9 }));
const strecke = (g, p, q, f) => g.append(linie(p, q, { stroke: f, "stroke-width": 11 }));
const LINKS = "#1259a8", RECHTS = "#b84a00";
const wieLang = g => { dachLinie(g, 178, 170, 40); strecke(g, [178, 178], [257, 178], LINKS); strecke(g, [259, 178], [438, 178], RECHTS); denkText(g, 218, 208, "2 m", 38, LINKS); denkText(g, 348, 208, "4,5 m", 38, RECHTS); denkText(g, 316, 134, "? m", 44, DENKFRAGE); };
const aufeinander = g => { strecke(g, [220, 212], [220, 166], LINKS); strecke(g, [220, 164], [220, 40], RECHTS); denkText(g, 282, 190, "2 m", 42, LINKS); denkText(g, 296, 102, "4,5 m", 42, RECHTS); denkText(g, 446, 126, "6,5 m", 60); };
const nurDieStuetze = g => { dachLinie(g, 62, 168, 24); denkText(g, 178, 72, "? m", 58, DENKFRAGE); };
const KURBELT = w => ["steht", { arm: [80 + 14 * Math.sin(w), 96 + 22 * Math.cos(w)], arm2: [52 + 12 * Math.sin(w), 100 + 20 * Math.cos(w)] }];
async function szeneDach(ziel, blase, fertig = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = false; };
  blase.hidden = true;
  ziel.innerHTML = '<svg class="hell" role="img" aria-label="Professor Daumen steht unter einem Dach, das am Boden steht. In seiner Denkblase ist das Dach mit einer Stütze unter der Spitze. Links von der Stütze sind es 2 Meter, rechts 4,5 Meter. Wie lang ist die Stütze? Dann stellt er in Gedanken beide Strecken aufeinander: 6,5 Meter. Er kurbelt die Stütze aus. Sie wird immer länger und hebt das ganze Dach in die Luft. Es fängt an zu regnen, der Regen weht unter das Dach, und er wird nass. An der Stütze steht: 6,5 Meter, zu lang. In der Denkblase steht das Dach am Boden, und an der Stütze ist ein Fragezeichen."></svg>';
  const svg = ziel.firstChild, bild = o => dachszene(svg, { film: true, ...o }), X = DACH.C + 58, NASS = ["verlegen", { gesicht: "erschrocken" }];
  const ende = t => { bild({ regen: t, prof: [NASS, X], nass: 1, text: FALSCH }); return denkBlase(svg, DACH_ENDE, nurDieStuetze); };
  if (ruhig) { ende(300); sag("„Eben war es hier noch trocken.“"); return fertig(); }
  const lauf = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, u * ms); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  bild({ laenge: 1, prof: ["steht", X] }); await warte(500); if (alt()) return;
  await denkAblauf(svg, alt, DACH_BLASE, wieLang, aufeinander); if (alt()) return;
  await lauf(3300, (u, t) => bild({ laenge: 1 + 5.5 * u, prof: [KURBELT(t / 110), X] })); if (alt()) return;
  bild({ prof: ["stolz", X], text: "6,5\u00a0m" }); sag("„6,5\u00a0m. Fertig.“"); await warte(1100); if (alt()) return;
  blase.hidden = true;
  await lauf(1300, (u, t) => bild({ regen: t, prof: [["steht", { gesicht: "freundlich" }], X], nass: u * .5, text: "6,5\u00a0m" })); if (alt()) return;
  sag("„Eben war es hier noch trocken.“");
  await lauf(2000, (u, t) => bild({ regen: 1300 + t, prof: [NASS, X], nass: .5 + u * .5, text: "6,5\u00a0m" })); if (alt()) return;
  await denkBlende(ende(3300), 0, 1); await warte(1300); if (!alt()) fertig();
}
function szeneTrocken() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "Das Dach steht am Boden, die Stütze ist 3 Meter lang und passt genau darunter. Der Professor steht trocken darunter. Draußen scheint die Sonne." }));
  dachszene(svg, { laenge: 3, prof: ["stolz", DACH.C + 68], sonne: true, oben: "Stütze: h = 3\u00a0m" });
  $("blase-ende").textContent = "„Die Stütze passt. Jetzt hat es aufgehört zu regnen.“"; $("blase-ende").hidden = false;
}

/* ---------- Aufgaben in Schritten und Fragen hintereinander ---------- */
/* Je Schritt ein eigenes Feld: basis-1, basis-2, … Das Bild zeigt immer, was dieser Schritt fragt (bild).
   Wer gleich das Endergebnis eintippt, springt dorthin. dann: was nach dem letzten Schritt kommt; offen: Seite ist danach noch nicht fertig. */
function schritte(basis, liste, { ab = 1, von = liste.length + ab - 1, vor = "", offen = false, dann } = {}) {
  const letzter = liste.length - 1, feld = i => $(`${basis}-${i + ab}`);
  const los = i => {
    const s = liste[i], ziel = feld(i); s.bild?.(); if (i || ab > 1) ziel.closest(".seite").querySelector(".rahmen").classList.add("klebt"); // das Bild bleibt oben stehen, während unten gerechnet wird
    aufgabe(ziel, { ...s, frage: `<span class="schritt">${vor}Schritt ${i + ab} von ${von}</span>${s.frage}`, offen: offen || i < letzter, dann: () => {
      s.dann?.(); if (i < letzter) { los(i + 1); inSicht(feld(i + 1)); feld(i + 1).querySelector("input").focus({ preventScroll: true }); } else dann?.(); } });
    if (i < letzter) ziel.addEventListener("submit", e => {
      const z = liste[letzter], n = lies(ziel.querySelector("input").value); if (einheitSatz(ziel.querySelector("input").value, z.einheit) || ziel.querySelector(".geloest") || !nahe(n, z.wert, z.tol ?? .05) || nahe(n, s.wert, s.tol ?? .05)) return;
      e.preventDefault(); e.stopPropagation(); ziel.innerHTML = `<p class="antwort ok">Du bist schon weiter. ${zahl(z.wert)} ${z.einheit} gehört zum letzten Schritt.</p>`;
      los(letzter); const f = feld(letzter).querySelector("form"); f.querySelector("input").value = zahl(z.wert); f.requestSubmit();
    }, true);
  };
  los(0);
}
/* Knopf in der letzten Antwort, der auf derselben Seite die nächste Aufgabe öffnet */
function weiterKnopf(id, name, los) { const aus = $(id).querySelector(".antwort"), w = document.createElement("button"); w.type = "button"; w.className = "haupt weiter-frage"; w.textContent = name; w.onclick = los; aus.append(w); inSicht(aus); }
/* Mehrere Auswahlfragen auf einer Seite. liste: [{ kopf, frage, antworten: [[Text, stimmt, Rückmeldung]], bild, dann }] */
function fragen(id, liste, { offen = false, dann } = {}) {
  const ziel = $(id), los = i => {
    const f = liste[i]; f.bild?.();
    ziel.innerHTML = `<div class="aufgabe"><p>${f.kopf ? `<span class="schritt">${f.kopf}</span>` : ""}${f.frage}</p><div class="auswahl"></div>${f.hilfe ? `<p><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></p>` : ""}<div class="antwort" role="status"></div></div>`;
    const box = ziel.firstChild, aus = box.querySelector(".antwort"), hi = box.querySelector(".hilfe");
    if (hi) hi.onclick = () => { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${f.hilfe}</p>`; hi.parentNode.hidden = true; inSicht(aus); };
    for (const [t, stimmt, rueck] of f.antworten) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
      b.onclick = () => { if (box.classList.contains("geloest")) return;
        aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${rueck}</p>`;
        if (stimmt) { box.classList.add("geloest"); if (hi) hi.parentNode.hidden = true; b.style.borderColor = "var(--gut)"; f.dann?.();
          if (i < liste.length - 1) { const w = document.createElement("button"); w.type = "button"; w.className = "haupt weiter-frage"; w.textContent = "Nächste Frage"; w.onclick = () => { los(i + 1); ziel.closest(".seite").querySelector(".rahmen").scrollIntoView({ block: "nearest" }); }; aus.append(w); }
          else { if (!offen) geloest(ziel, aus); dann?.(); } }
        inSicht(aus); }; }
  };
  los(0);
}

/* ---------- 1 Die Stütze ---------- */
$("kurbel").oninput = () => {
  const l = +$("kurbel").value, t = $("kurbel-text"), genau = Math.abs(l - 3) < .01;
  dachszene($("d1"), { laenge: l, regen: 300, text: genau ? "" : "?", nass: l > 3.01 ? Math.min((l - 3) / 2, 1) : 0 }); t.classList.toggle("gut", genau);
  t.textContent = genau ? "Passt. Wie viele Meter sind das? Das kannst du mit 2\u00a0m und 4,5\u00a0m ausrechnen. Gleich findest du heraus, wie." : l > 3 ? "Zu lang. Das Dach hängt in der Luft, und der Regen weht darunter." : "Zu kurz. Die Stütze kommt nicht bis unter die Dachspitze.";
  $("kurbel").setAttribute("aria-valuetext", genau ? "passt genau" : l > 3 ? "zu lang" : "zu kurz"); if (genau) fertigMit($("stuetze-1"));
};
$("kurbel").oninput();
beimZeigen["stuetze-1"] = einmal(filmBuehne($("stuetze-1"), szeneDach));

/* ---------- 2 Drei Dreiecke ---------- */
const T1 = { p: 9, q: 5 };
satzbild($("t1"), { ...T1, farbig: false, text: { a: "a", b: "b", c: "c", h: "h", q: "Stück 1", p: "Stück 2" } });
function namenT1() {
  bewegung($("t1"), 3200, t => { const { m } = satzbild($("t1"), { ...T1, text: { a: "a", b: "b", c: "c", h: "h", p: "p", q: "q" } }), s = $("t1"), n = x => s.querySelector(`[data-name=${x}]`), k = x => s.querySelector(`[data-kante=${x}]`);
    nameFliegt(n("p"), t, 200, [0, -2.5 * m], [k("p"), k("a")]); nameFliegt(n("q"), t, 1700, [0, -2.5 * m], [k("q"), k("b")]); });
}
fragen("a-t1", [{ frage: "Welches Stück der Hypotenuse heißt p?", dann: namenT1, antworten: [
  ["Stück 1", false, "Stück 1 berührt die Kathete b. p liegt aber an a. Such im Bild die Seite a und geh an ihr entlang bis zur Hypotenuse."],
  ["Stück 2", true, "Stück 2 berührt die Kathete a. Also heißt es p. Stück 1 berührt die Kathete b und heißt q."]] }]);

const T2 = { p: Math.tan(55 * Math.PI / 180), q: 1 / Math.tan(55 * Math.PI / 180), farbig: false, ecken: true, hoch: 290, breit: 560 };
function winkelbild(fertig) {
  const { P, add } = satzbild($("t2"), { ...T2, voll: "q" });
  winkelAn(add, P.A, P.B, P.C, "55°", "t-klein", HF.a, 44, 84);
  winkelAn(add, P.C, P.A, P.H, fertig ? "35°" : "?", "t-gross", HF.c, 62, fertig ? 112 : 96);
  if (fertig) { winkelAn(add, P.B, P.A, P.C, "35°", "t-gross", HF.c, 62, 112); winkelAn(add, P.C, P.H, P.B, "55°", "t-klein", HF.a, 44, 86); }
}
winkelbild(false);
aufgabe($("a-t2"), { frage: "Bei A sind es 55°, bei H sind es 90°. Wie groß ist der Winkel mit dem Fragezeichen?", einheit: "°", wert: 35, dann: () => { $("t2").parentNode.classList.add("klebt"); winkelbild(true); },
  ok: "180 − 90 − 55 = 35. Und das rechte Dreieck? Oben bleiben dort 90 − 35 = 55, also 55°. Bei H sind es 90°, bei B dann 35°. Alle drei Dreiecke haben 55°, 90° und 35°.",
  fehler: [{ wert: 55, text: "55° ist der Winkel bei A. Gesucht ist der Winkel oben bei C, im linken Dreieck." }, { wert: 125, text: "Du hast nur 55 abgezogen. Bei H ist auch noch ein rechter Winkel mit 90°." }, { wert: 90, text: "90° ist bei C der ganze Winkel. Das Fragezeichen meint nur den linken Teil davon." }, { wert: 45, text: "Die Höhe teilt den rechten Winkel nicht in zwei gleiche Teile. Rechne mit 180°." }, { wert: 145, text: "Zusammen mit den 55° und den 90° muss 180° herauskommen." }],
  sonst: "Die drei Winkel im linken Dreieck sind zusammen 180°.", hilfen: ["Im linken Dreieck kennst du zwei Winkel: 55° bei A und 90° bei H.", "Zusammen sind das 55 + 90 = 145.", "180 − 145 = 35."] });

/* Das linke Dreieck dreht sich um H (0 bis 1), dann wird es 1,5-mal so groß und passt genau auf das rechte. */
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
fragen("a-t3", [{ frage: "Auf welcher Strecke liegt q nach der Drehung?", dann: () => bewegung($("t3"), 5000, t => drehbild(t)), antworten: [
  ["auf p", false, "q liegt links von H. Nach einer halben Drehung läge q auf p. Wir drehen aber nur eine Vierteldrehung."],
  ["auf h", true, "q zeigt jetzt nach oben und liegt auf h. Und das alte h liegt auf p. Wird das gedrehte Dreieck größer, passt es genau auf das rechte."],
  ["auf a", false, "a ist die schräge Seite rechts außen. Sie geht nicht durch H. q dreht sich um H und beginnt auch danach bei H."]] }]);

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
schritte("a-t4", [{ bild: () => paarbild(0, "p", "mal ?"), frage: "Die stehende Seite ist im kleinen Dreieck 4\u00a0cm lang, im großen 6\u00a0cm. Mit welcher Zahl wird 4 malgenommen?", einheit: "", wert: 1.5, tol: .01, ok: "4\u00a0·\u00a01,5 = 6. Alle Seiten vom kleinen Dreieck werden also mit 1,5 malgenommen.",
  fehler: [{ wert: 2, text: "Du hast 2 dazugezählt. Gesucht ist eine Zahl zum Malnehmen: 4\u00a0·\u00a0? = 6." }, { wert: .67, tol: .01, text: "Du hast 4 : 6 gerechnet. Andersherum: Aus 4 soll 6 werden." }, { wert: 24, text: "Du hast 4\u00a0·\u00a06 gerechnet. Gesucht ist die Zahl dazwischen: 4\u00a0·\u00a0? = 6." }], sonst: "4\u00a0·\u00a0? = 6. Teile 6 durch 4.", hilfen: ["4 mal welche Zahl ergibt 6?", "Teile: 6 : 4.", "6 : 4 = 1,5."] },
  { bild: () => paarbild(0, "p = ?", "mal 1,5"), frage: "Die liegende Seite ist im kleinen Dreieck 6\u00a0cm lang. Im großen heißt sie p. Wie lang ist p?", einheit: "cm", wert: 9, dann: () => bewegung($("t4"), 3600, t => paarbild(t, "p = 9\u00a0cm", "mal 1,5"), 6),
  ok: "Auch diese Seite wird mit 1,5 malgenommen: 6\u00a0·\u00a01,5 = 9.",
  fehler: [{ wert: 8, text: "Du hast 2\u00a0cm dazugezählt. Bei ähnlichen Dreiecken nimmst du mal, nicht plus: Mal wie viel wird aus 4 die 6?" }, { wert: 4, text: "Du hast durch 1,5 geteilt. p gehört aber zum größeren Dreieck, also malnehmen." }, { wert: 24, text: "Du hast 4\u00a0·\u00a06 gerechnet. Vergleiche: Mal wie viel wird aus 4 die 6?" }, { wert: 1.5, text: "1,5 ist die Zahl, mit der du malnimmst. Wie lang ist dann p?" }, { wert: 6, text: "6\u00a0cm ist die Höhe h. Gesucht ist die liegende Seite im rechten Dreieck." }, { wert: 10, text: "Du hast 4 + 6 gerechnet. Vergleiche: Mal wie viel wird aus 4 die 6?" }],
  sonst: "Auch die liegende Seite nimmst du mit 1,5 mal.", hilfen: ["Die liegende Seite im kleinen Dreieck ist 6\u00a0cm lang.", "Alle Seiten werden mit 1,5 malgenommen.", "6\u00a0·\u00a01,5 = 9."] }]);

/* ---------- 3 Höhensatz ---------- */
/* Oben das Dreieck, unten ein Quadrat und ein Rechteck aus gleich großen Kästchen. Mit der Zeit t wandern alle Kästchen vom Quadrat in das Rechteck. */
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
aufgabe($("a-h1"), { frage: "Das Rechteck ist 9 Kästchen lang und 4 Kästchen breit. Wie viele Kästchen hat es?", einheit: "Kästchen", wert: 36, tol: .01, dann: () => bewegung($("h1"), 3900, t => flaechenbild($("h1"), { ...FH, t }), 6),
  ok: "9\u00a0·\u00a04 = 36. Das Quadrat hat 6\u00a0·\u00a06 = 36 Kästchen, genauso viele. Schau ins Bild: Sie füllen das Rechteck genau aus. Also ist h\u00a0·\u00a0h dasselbe wie p\u00a0·\u00a0q.",
  fehler: [{ wert: 13, text: "Du hast 9 + 4 gerechnet. Es sind aber 4 Reihen mit je 9 Kästchen." }, { wert: 26, text: "26 ist der Weg einmal außen herum. Gefragt sind die Kästchen darin." }],
  sonst: "Es sind 4 Reihen. Wie viele Kästchen hat jede?", hilfen: ["In einer Reihe liegen 9 Kästchen.", "Es sind 4 Reihen mit je 9 Kästchen.", "9\u00a0·\u00a04 = 36."] });
flaechenbild($("h2"), { ...FH, zahlen: ["36", "36"] });
satzbild($("h2h"), { p: 16, q: 4, text: { p: "p = 16\u00a0cm", q: "q = 4\u00a0cm", h: "h = ?" }, hoch: 210 });
$("heft-1").innerHTML = heftSchritte([["Setz die beiden Abschnitte ein: 16\u00a0cm und 4\u00a0cm.", "h² = 16\u00a0·\u00a04"], ["Rechne 16\u00a0·\u00a04 aus. Das ist das Quadrat an h, noch nicht h selbst.", "h² = 64"], ["Welche Zahl mal sich selbst ergibt 64? Das ist die Wurzel.", "h = √64 = 8"]]) + "<p>h ist 8\u00a0cm lang.</p>";
$("warum-h").innerHTML = `<p>Die beiden kleinen Dreiecke sind ähnlich. Beim Drehen lag q auf h und h auf p. Also ist q : h dasselbe wie h : p. Mit den Zahlen von vorhin: 4 : 6 = 6 : 9.</p><p class="rechnung">${bruch("q", "h")} = ${bruch("h", "p")}</p><p>Über Kreuz malgenommen: h\u00a0·\u00a0h = p\u00a0·\u00a0q, also h² = p\u00a0·\u00a0q. Mit Zahlen: 6\u00a0·\u00a06 = 9\u00a0·\u00a04.</p>`;
const wurzelIrr = (n, w) => [{ wert: n, text: `${zahl(n)} ist das Quadrat. Welche Zahl mal sich selbst ergibt ${zahl(n)}?` }, { wert: n / 2, text: "Du hast halbiert. Gesucht ist die Wurzel: Welche Zahl mal sich selbst ergibt das?" }].filter(f => Math.abs(f.wert - w) > .06);
const wurzelHilfe = (n, w) => [`Welche Zahl mal sich selbst ergibt ${zahl(n)}?`, `Den Taschenrechner darfst du nehmen. Die Taste heißt √.`, `√${zahl(n)} = ${zahl(w)}.`];
const H3 = { p: 20, q: 5 }, bildH3 = h => () => satzbild($("h3"), { ...H3, text: { p: "p = 20\u00a0cm", q: "q = 5\u00a0cm", h } });
schritte("a-h3", [{ bild: bildH3("h = ?"), frage: "Wie groß ist h²?", einheit: "cm²", wert: 100, ok: "20\u00a0·\u00a05 = 100. Das Quadrat an h ist 100\u00a0cm² groß.",
  fehler: [{ wert: 25, text: "Du hast 20 + 5 gerechnet. So hat es auch der Professor gemacht. Im Höhensatz steht aber mal." }, { wert: 425, text: "Du hast 20² + 5² gerechnet. Das wäre Pythagoras. Im Höhensatz steht p\u00a0·\u00a0q." }, { wert: 15, text: "Du hast 20 − 5 gerechnet. Im Höhensatz steht p\u00a0·\u00a0q." }], sonst: "Im Höhensatz steht p\u00a0·\u00a0q. Wie lang sind p und q im Bild?", hilfen: ["p ist 20\u00a0cm lang, q ist 5\u00a0cm lang.", "h² = 20\u00a0·\u00a05.", "20\u00a0·\u00a05 = 100."] },
  { bild: bildH3("h = ?"), frage: "Wie lang ist h?", einheit: "cm", wert: 10, ok: "√100 = 10, denn 10\u00a0·\u00a010 = 100.", dann: bildH3("h = 10\u00a0cm"), fehler: [...wurzelIrr(100, 10), { wert: 25, text: "25\u00a0cm sind p und q zusammen. Gesucht ist h: Welche Zahl mal sich selbst ergibt 100?" }], sonst: "Probier aus: Deine Zahl mal sich selbst muss 100 ergeben.", hilfen: wurzelHilfe(100, 10) }],
  { vor: "Aufgabe 1: h gesucht. ", offen: true, dann: () => weiterKnopf("a-h3-2", "Aufgabe 2", () => { $("a-h3-1").hidden = $("a-h3-2").hidden = true; $("h3-text").textContent = "Jetzt rückwärts: Die Höhe h und der Abschnitt q sind bekannt, p ist gesucht."; rueck1(); $("hoehe-3").scrollIntoView({ block: "start" }); }) });
const bildR1 = p => () => satzbild($("h3"), { p: 18, q: 8, text: { h: "h = 12\u00a0cm", q: "q = 8\u00a0cm", p } });
function rueck1() {
  schritte("a-r1", [{ bild: bildR1("p = ?"), frage: "p ist gesucht. Rechne zuerst aus, was du kannst: Wie groß ist h²?", einheit: "cm²", wert: 144, ok: "12\u00a0·\u00a012 = 144. Also muss p\u00a0·\u00a08 auch 144 sein.",
  fehler: [{ wert: 24, text: "Du hast 12\u00a0·\u00a02 gerechnet. h² heißt aber 12\u00a0·\u00a012." }, { wert: 96, text: "Du hast 12\u00a0·\u00a08 gerechnet. h² heißt 12\u00a0·\u00a012." }], sonst: "h² heißt h mal h. h ist 12\u00a0cm lang.", hilfen: ["h² heißt h\u00a0·\u00a0h.", "12\u00a0·\u00a012 = 144."] },
  { frage: "144 = p\u00a0·\u00a08. Wie lang ist p?", einheit: "cm", wert: 18, ok: "144 : 8 = 18. Probe: 18\u00a0·\u00a08 = 144.", dann: bildR1("p = 18\u00a0cm"),
    fehler: [{ wert: 1152, text: "Du hast malgenommen. 144 ist aber schon das Ergebnis von p\u00a0·\u00a08. Du suchst p." }, { wert: 136, text: "Du hast 8 abgezogen. Zwischen p und 8 steht mal, also hilft teilen." }, { wert: 4, text: "Du hast 12 − 8 gerechnet. Rechne mit 144 = p\u00a0·\u00a08." }, { wert: 12, text: "12\u00a0cm ist h. Welche Zahl mal 8 ergibt 144?" }, { wert: 4.24, tol: .06, text: "Du hast noch eine Wurzel gezogen. p steht ohne ², also brauchst du keine." }], sonst: "Welche Zahl mal 8 ergibt 144?", hilfen: ["Welche Zahl mal 8 ergibt 144?", "Teile durch 8.", "144 : 8 = 18."] }], { vor: "Aufgabe 2: p gesucht. " });
}
/* ---------- 4 Kathetensatz ---------- */
/* Das orange Dreieck wird gewendet (gespiegelt an der Winkelhalbierenden bei B) und wächst dann, bis es genau auf dem ganzen liegt. */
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
aufgabe($("a-k1"), { frage: "Im ganzen Dreieck ist die längste Seite doppelt so lang wie die kürzeste: 12 und 6. Im orangen Dreieck ist die längste Seite a = 6\u00a0cm. Wie lang ist seine kürzeste Seite p?", einheit: "cm", wert: 3, dann: () => bewegung($("k1"), 4600, t => wendebild(t || 1, "p = 3\u00a0cm"), 6),
  ok: "Im orangen Dreieck ist a auch doppelt so lang wie p: 6 : 2 = 3. Gewendet und vergrößert passt es genau auf das ganze.",
  fehler: [{ wert: 12, text: "Du hast verdoppelt. p ist aber kürzer als a. Schau, welche Seite im orangen Dreieck die längste ist." }, { wert: 6, text: "6\u00a0cm ist die Seite a. p ist nur der untere orange Teil." }, { wert: 0, text: "Du hast abgezogen. Bei ähnlichen Dreiecken nimmst du mal oder teilst." }, { wert: 2, text: "2 ist die Zahl, durch die du teilst. Wie lang ist dann p?" }], sonst: "Im ganzen Dreieck: 12 ist doppelt so viel wie 6. Im orangen ist a = 6 das Doppelte. Wovon?",
  hilfen: ["Im ganzen Dreieck ist c = 12 doppelt so lang wie a = 6.", "Im orangen Dreieck ist a = 6 doppelt so lang wie p.", "6 : 2 = 3."] });
flaechenbild($("k2"), { ...FK, zahlen: ["36", "36"] });
beimZeigen["kathete-2"] = () => { if (ruhig) return; bewegung($("k2"), 3900, t => flaechenbild($("k2"), { ...FK, t }), 6); $("k2").parentNode.classList.remove("klebt"); };
$("warum-k").innerHTML = `<p>Das ganze und das orange Dreieck waren ähnlich. Darum ist c : a dasselbe wie a : p. Mit den Zahlen von vorhin: 12 : 6 = 6 : 3.</p><p class="rechnung">${bruch("c", "a")} = ${bruch("a", "p")}</p><p>Über Kreuz malgenommen, also oben links mal unten rechts und oben rechts mal unten links:</p><p class="rechnung">c\u00a0·\u00a0p = a\u00a0·\u00a0a</p><p>a\u00a0·\u00a0a schreibt man a². Umgedreht steht da:</p><p class="rechnung">a² = c\u00a0·\u00a0p</p><p>Mit Zahlen: 6\u00a0·\u00a06 = 12\u00a0·\u00a03.</p>`;
satzbild($("k3"), { p: 8, q: 10, text: { a: "a = ?", p: "p = 8\u00a0cm", c: "c = 18\u00a0cm" } });
$("heft-2").innerHTML = heftSchritte([["Der Abschnitt mit 8\u00a0cm berührt a. Also gehört er zu a. 18\u00a0cm ist die ganze Hypotenuse.", "a² = 18\u00a0·\u00a08"], ["Rechne 18\u00a0·\u00a08 aus. Das ist das Quadrat an a, noch nicht a selbst.", "a² = 144"], ["Welche Zahl mal sich selbst ergibt 144? Das ist die Wurzel.", "a = √144 = 12"]]) + "<p>a ist 12\u00a0cm lang.</p>";
const bildK4 = (a, c, was = "a") => () => satzbild($("k4"), { p: 5, q: 15, text: { [was]: a, p: "p = 5\u00a0cm", q: "q = 15\u00a0cm", c } });
schritte("a-k4", [{ bild: bildK4("a", "c = ?"), frage: "Wie lang ist die ganze Hypotenuse c?", einheit: "cm", wert: 20, ok: "c besteht aus den beiden Abschnitten: 5 + 15 = 20.",
  fehler: [{ wert: 75, text: "Du hast 5\u00a0·\u00a015 gerechnet. c ist die ganze Strecke unten. Sie besteht aus zwei Stücken." }, { wert: 15.8, text: "Du hast Pythagoras benutzt. p und q liegen aber auf einer Linie hintereinander." }], sonst: "c ist die ganze Strecke unten. Aus welchen zwei Stücken besteht sie?", hilfen: ["c besteht aus p und q.", "5 + 15 = 20."] },
  { bild: bildK4("a = ?", "c = 20\u00a0cm"), frage: "Wie groß ist a²?", einheit: "cm²", wert: 100, ok: "20\u00a0·\u00a05 = 100. Der Abschnitt mit 5\u00a0cm berührt a.",
    fehler: [{ wert: 300, text: "Du hast den Abschnitt mit 15\u00a0cm genommen. Der berührt b. Welcher Abschnitt berührt a?" }, { wert: 75, text: "Du hast 5\u00a0·\u00a015 gerechnet. Das ist h², der Höhensatz. Gesucht ist die Kathete a." }, { wert: 25, text: "Hier wird malgenommen: ganze Hypotenuse mal Abschnitt." }, { wert: 425, text: "Du hast 20² + 5² gerechnet. Im Kathetensatz steht c\u00a0·\u00a0p." }, { wert: 375, text: "Du hast 20² − 5² gerechnet. Die beiden Strecken liegen aber auf einer Linie, da hilft Pythagoras nicht." }], sonst: "Ganze Hypotenuse mal den Abschnitt, der a berührt.", hilfen: ["a liegt rechts. Unten berührt a den Abschnitt mit 5\u00a0cm.", "a² = 20\u00a0·\u00a05.", "20\u00a0·\u00a05 = 100."] },
  { bild: bildK4("a = ?", "c = 20\u00a0cm"), frage: "Wie lang ist a?", einheit: "cm", wert: 10, ok: "√100 = 10.", dann: bildK4("a = 10\u00a0cm", "c = 20\u00a0cm"), fehler: wurzelIrr(100, 10), sonst: "Probier aus: Deine Zahl mal sich selbst muss 100 ergeben.", hilfen: wurzelHilfe(100, 10) }]);
/* Rückwärts: c aus b und q */
const bildR2 = c => () => satzbild($("r1"), { p: 16, q: 9, text: { b: "b = 15\u00a0cm", q: "q = 9\u00a0cm", c } });
schritte("a-r2", [{ bild: bildR2("c = ?"), frage: "Die ganze Hypotenuse c ist gesucht. Rechne zuerst aus, was du kannst: Wie groß ist b²?", einheit: "cm²", wert: 225, ok: "15\u00a0·\u00a015 = 225. Also muss c\u00a0·\u00a09 auch 225 sein.",
    fehler: [{ wert: 30, text: "Du hast 15\u00a0·\u00a02 gerechnet. b² heißt aber 15\u00a0·\u00a015." }, { wert: 135, text: "Du hast 15\u00a0·\u00a09 gerechnet. b² heißt 15\u00a0·\u00a015." }], sonst: "b² heißt b mal b. b ist 15\u00a0cm lang.", hilfen: ["b² heißt b\u00a0·\u00a0b.", "15\u00a0·\u00a015 = 225."] },
    { frage: "225 = c\u00a0·\u00a09. Wie lang ist c?", einheit: "cm", wert: 25, ok: "225 : 9 = 25. Probe: 25\u00a0·\u00a09 = 225.", dann: bildR2("c = 25\u00a0cm"),
      fehler: [{ wert: 2025, text: "Du hast malgenommen. 225 ist aber schon das Ergebnis von c\u00a0·\u00a09. Du suchst c." }, { wert: 216, text: "Du hast 9 abgezogen. Zwischen c und 9 steht mal, also hilft teilen." }, { wert: 5, text: "Du hast noch eine Wurzel gezogen. c steht ohne ², also brauchst du keine." }, { wert: 16, text: "16\u00a0cm ist nur der andere Abschnitt. Gesucht ist die ganze Hypotenuse c." }, { wert: 24, text: "Du hast 15 + 9 gerechnet. Welche Zahl mal 9 ergibt 225?" }], sonst: "Welche Zahl mal 9 ergibt 225?", hilfen: ["Welche Zahl mal 9 ergibt 225?", "Teile durch 9.", "225 : 9 = 25."] }]);

/* ---------- 5 Anwenden ---------- */
const SAETZE = ["h² = p\u00a0·\u00a0q", "b² = c\u00a0·\u00a0q", "p² + h² = a²", "a² + b² = c²"];
const satzFrage = (i, geo, text, gesucht, bekannt, richtig, ok) => ({ kopf: `Dreieck ${i} von 4`, frage: `Gesucht ist ${gesucht}. Bekannt sind ${bekannt}. Mit welcher Gleichung bist du in einem Schritt fertig?`, hilfe: "Such die Gleichung, in der die beiden bekannten Längen und die gesuchte vorkommen, und sonst nichts Unbekanntes.", bild: () => satzbild($("w1"), { ...geo, text }),
  antworten: SAETZE.map((s, j) => [s, j === richtig, j === richtig ? ok : (() => { const rein = [["h", "p", "q"], ["b", "c", "q"], ["p", "h", "a"], ["a", "b", "c"]][j], fremd = rein.filter(n => n !== gesucht && !bekannt.includes(n)); return !rein.includes(gesucht) ? `In dieser Gleichung kommt ${gesucht} gar nicht vor. Das suchst du aber.` : `In dieser Gleichung steht auch ${fremd.join(" und ")}. Diese Länge kennst du nicht.`; })()]) });
fragen("a-w1", [
  satzFrage(1, { p: 12, q: 3 }, { p: "p = 12\u00a0cm", q: "q = 3\u00a0cm", h: "h = ?", a: "a", b: "b", c: "c" }, "h", "p und q", 0, "h, p und q: Das ist der Höhensatz."),
  satzFrage(2, { p: 7, q: 9, dreh: 180 }, { c: "c = 16\u00a0cm", q: "q = 9\u00a0cm", b: "b = ?", a: "a", p: "p", h: "h" }, "b", "c und q", 1, "b, c und der Abschnitt an b: Das ist der Kathetensatz."),
  satzFrage(3, { p: 9, q: 16 }, { a: "a = 15\u00a0cm", p: "p = 9\u00a0cm", h: "h = ?", b: "b", c: "c", q: "q" }, "h", "a und p", 2, "Das kleine Dreieck aus p, h und a hat auch einen rechten Winkel, zwischen p und h. a ist darin die längste Seite. Also passt der Satz des Pythagoras."),
  satzFrage(4, { p: 3.6, q: 6.4, dreh: 90 }, { a: "a = 6\u00a0cm", b: "b = 8\u00a0cm", c: "c = ?", p: "p", q: "q", h: "h" }, "c", "a und b", 3, "a und b sind die Katheten im ganzen Dreieck, c ist die Hypotenuse. Das ist der Satz des Pythagoras.")]);

const B1 = { p: 4, q: 9, dreh: 180 };
satzbild($("b1"), { ...B1, farbig: false, text: { p: "a = 4\u00a0cm", q: "b = 9\u00a0cm", h: "c = ?" } });
function umtaufen() {
  const svg = $("b1"); bewegung(svg, 4300, t => {
    const { m } = satzbild(svg, { ...B1, text: { p: "p = 4\u00a0cm", q: "q = 9\u00a0cm", h: "h = 6\u00a0cm" } }), v = svg.getAttribute("viewBox").split(" ").map(Number); svg.setAttribute("viewBox", `${v[0]} ${v[1] - 40} ${v[2]} ${v[3] + 40}`);
    [["h", "c", 200], ["p", "a", 1500], ["q", "b", 2800]].forEach(([n, war, ab]) => { const s = svg.querySelector(`[data-name=${n}]`), x = +s.getAttribute("x"), y = +s.getAttribute("y"), o = Math.min(Math.max((t - ab) / 400, 0), 1);
      const w = schrift([x, y + (n === "h" ? 33 : -33)], "vorher " + war); w.style.fontSize = "25px"; w.setAttribute("opacity", o); s.setAttribute("opacity", o); svg.append(w); blinkt(svg.querySelector(`[data-kante=${n}]`), t, ab + 200); });
  });
}
fragen("a-b1", [{ kopf: "Frage 1 von 2", frage: "Welche Strecke ist hier die Höhe auf der längsten Seite?", antworten: [["a", false, "a liegt auf der längsten Seite. Die Höhe steht senkrecht darauf und beginnt am rechten Winkel."], ["b", false, "b liegt auf der längsten Seite. Die Höhe steht senkrecht darauf und beginnt am rechten Winkel."], ["c", true, "c beginnt am rechten Winkel und trifft die längste Seite senkrecht. a und b sind die beiden Abschnitte."]] },
  { kopf: "Frage 2 von 2", frage: "Gesucht ist die Strecke, die hier c heißt. Welche Rechnung stimmt?", dann: umtaufen, antworten: [
  ["c² = 4\u00a0·\u00a09", true, "c ist hier die Höhe. Die Linie, die vom rechten Winkel senkrecht auf die längste Seite geht, setzt du immer für h ein, egal welcher Buchstabe daran steht. 4\u00a0·\u00a09 = 36, und √36 = 6."],
  ["c² = 4² + 9²", false, "Das sieht aus wie a² + b² = c². a und b sind hier aber keine Katheten, sondern die beiden Stücke der längsten Seite. Welche Linie ist c?"],
  ["4² = c\u00a0·\u00a09", false, "Das sieht aus wie ein Kathetensatz. c ist hier aber nicht die Hypotenuse. Welche Linie ist c?"]] }]);

satzbild($("g1"), { p: 5, q: 10, dreh: 25, farbig: false, text: { a: "e", b: "f", c: "g", h: "k", p: "m", q: "n" } });
const urteil = (i, g, stimmt, ja, nein) => ({ kopf: `Gleichung ${i} von 6`, frage: `Stimmt die Gleichung?<br><span class="rechnung">${g}</span>`, antworten: [["Stimmt", stimmt, stimmt ? ja : nein], ["Stimmt nicht", !stimmt, stimmt ? nein : ja]] });
fragen("a-g1", [
  urteil(1, "k² = m\u00a0·\u00a0n", true, "k ist die Höhe, m und n sind die beiden Abschnitte. Das ist der Höhensatz.", "Such die Höhe: Sie geht vom rechten Winkel senkrecht auf die längste Seite. Wie heißt sie? Und wie heißen die beiden Abschnitte?"),
  urteil(2, "e² = g\u00a0·\u00a0n", false, "n ist der falsche Abschnitt. Er liegt an f, nicht an e.", "g ist die ganze Hypotenuse. Schau genau: Welcher Abschnitt berührt e?"),
  urteil(3, "f² = g\u00a0·\u00a0n", true, "f ist eine Kathete, g die ganze Hypotenuse, und n berührt f. Das ist der Kathetensatz.", "Welcher Abschnitt berührt f? Und welche Strecke ist die ganze Hypotenuse?"),
  urteil(4, "k² = m + n", false, "Zwischen den Abschnitten muss mal stehen, nicht plus.", "Sag dir den Höhensatz vor und vergleiche jedes Zeichen."),
  { kopf: "Gleichung 5 von 6", frage: "Was fehlt?<br><span class=\"rechnung\">e² = g\u00a0·\u00a0?</span>", antworten: [["m", true, "m ist der Abschnitt, der e berührt."], ["n", false, "n berührt f. Welcher Abschnitt berührt e?"], ["k", false, "k ist die Höhe. Im Kathetensatz steht ein Abschnitt der Hypotenuse."]] },
  { kopf: "Gleichung 6 von 6", frage: "Was fehlt?<br><span class=\"rechnung\">e² + f² = ?</span>", antworten: [["k²", false, "k ist die Höhe. e und f sind die Katheten im ganzen Dreieck. Wie heißt dort die längste Seite?"], ["g²", true, "e und f sind die Katheten, g ist die Hypotenuse. Das ist der Satz des Pythagoras."], ["m\u00a0·\u00a0n", false, "m\u00a0·\u00a0n ist das Quadrat an der Höhe k. e und f sind die Katheten im ganzen Dreieck."]] }]);

/* Halbkreis: A bis B 10 cm, H 2 cm vor B, Höhe 4 cm */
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
schritte("a-m1", [{ bild: () => bogenbild({ r: true, c: "?" }), frage: "M ist die Mitte von AB. Wie lang ist AB?", einheit: "cm", wert: 10, ok: "Von M bis A sind es auch 5\u00a0cm: 5 + 5 = 10.", fehler: [{ wert: 5, text: "5\u00a0cm geht nur von M bis B. AB geht weiter bis A." }, { wert: 7, text: "Die 2\u00a0cm stecken schon in den 5\u00a0cm von M bis B." }], sonst: "Von M bis A ist es genauso weit wie von M bis B.", hilfen: ["M ist die Mitte. Von M bis A sind es auch 5\u00a0cm.", "5 + 5 = 10."] },
  { bild: () => bogenbild({ c: "10\u00a0cm", q: "?" }), frage: "Wie lang ist der Abschnitt AH?", einheit: "cm", wert: 8, ok: "AB ist 10\u00a0cm lang, davon gehören 2\u00a0cm zu HB: 10 − 2 = 8.", fehler: [{ wert: 3, text: "3\u00a0cm geht nur von M bis H. AH beginnt bei A." }, { wert: 12, text: "Du hast zusammengezählt. HB ist aber ein Teil von AB." }, { wert: 5, text: "Die 5\u00a0cm gehen nur bis zur Mitte. AH geht bis H." }], sonst: "AH und HB sind zusammen AB.", hilfen: ["AH und HB sind zusammen 10\u00a0cm lang.", "10 − 2 = 8."] },
  { bild: () => bogenbild({ c: "10\u00a0cm", q: "8\u00a0cm", h: "?" }), frage: "Wie lang ist die Höhe HC?", einheit: "cm", wert: 4, ok: "Höhensatz: 8\u00a0·\u00a02 = 16, und √16 = 4.", fehler: [{ wert: 16, text: "16 ist das Quadrat an der Höhe. Jetzt fehlt noch die Wurzel." }, { wert: 10, text: "Du hast 8 + 2 gerechnet. Im Höhensatz steht mal." }, { wert: 8, text: "Du hast halbiert oder den Abschnitt AH genommen. Welche Zahl mal sich selbst ergibt 8\u00a0·\u00a02?" }, { wert: 8.2, tol: .06, text: "Du hast Pythagoras benutzt. AH und HB liegen aber auf einer Linie." }, { wert: 5, text: "Die Höhe ist kürzer als der Radius, weil C nicht über M liegt. Rechne mit dem Höhensatz." }], sonst: "Du kennst beide Abschnitte. Welcher Satz verbindet sie mit der Höhe?", hilfen: ["Du kennst beide Abschnitte. Also passt der Höhensatz.", "Höhe² = 8\u00a0·\u00a02 = 16.", "√16 = 4."] },
  { bild: () => bogenbild({ c: "10\u00a0cm", h: "4\u00a0cm", voll: "?" }), frage: "Wie groß ist die Fläche vom Dreieck ABC?", einheit: "cm²", wert: 20, ok: "Grundseite mal Höhe durch 2: 10\u00a0·\u00a04 : 2 = 20.", dann: () => bogenbild({ c: "10\u00a0cm", h: "4\u00a0cm", voll: "20\u00a0cm²" }), fehler: [{ wert: 40, text: "10\u00a0·\u00a04 ist die Fläche vom ganzen Rechteck. Das Dreieck ist halb so groß." }, { wert: 16, text: "Du hast nur mit 8\u00a0cm gerechnet. Die Grundseite ist die ganze Strecke AB." }, { wert: 14, text: "Für die Fläche brauchst du mal, nicht plus." }], sonst: "Grundseite mal Höhe, dann durch 2.", hilfen: ["Fläche vom Dreieck: Grundseite mal Höhe durch 2.", "Die Grundseite ist AB mit 10\u00a0cm, die Höhe ist 4\u00a0cm.", "10\u00a0·\u00a04 = 40, und 40 : 2 = 20."] }]);

function geruest({ boden = "?", rutsche = "", rot = false }) {
  const m = 112, y = 345, xA = 80, X = v => xA + v * m, add = blatt($("p1"), 480), A = [xA, y], N = [X(1.8), y], B = [X(5), y], C = [X(1.8), y - 2.4 * m];
  add(el("rect", { width: 720, height: y, fill: "#cdeafc" })); add(el("rect", { y, width: 720, height: 140, fill: "#d9c08a" })); add(linie(N, C, { stroke: "#7a4b2a", "stroke-width": 13, "stroke-linecap": "butt" }));
  add(el("path", { d: `M${C}L${B}`, stroke: "#8a5a00", "stroke-width": 19, "stroke-linecap": "round" })); add(el("path", { d: `M${C}L${B}`, stroke: "#f7c600", "stroke-width": 12, "stroke-linecap": "round" }));
  const r = einsV(A, C), n = [-r[1] * 11, r[0] * 11], l = 3 * m; for (const v of [1, -1]) add(linie([A[0] + n[0] * v, A[1] + n[1] * v], [C[0] + n[0] * v, C[1] + n[1] * v], { stroke: "#1259a8", "stroke-width": 6 })); for (let d = 26; d < l - 10; d += 34) add(linie(plusV(plusV(A, r, d), n, 1), plusV(plusV(A, r, d), n, -1), { stroke: "#1259a8", "stroke-width": 5 }));
  const f = einsV(C, B), s = 34; add(el("path", { d: `M${plusV(C, r, -s)}L${plusV(plusV(C, r, -s), f, s)}L${plusV(C, f, s)}`, fill: "none", stroke: "#24221f", "stroke-width": 4 })); add(el("path", { d: `M${N[0] + 7} ${y - 26}h26v26`, fill: "none", stroke: "#24221f", "stroke-width": 3 }));
  const t = (z, w, fa) => { const e = add(schrift(z, w)); e.style.fill = fa; e.style.stroke = "#fff"; }, mass = (a, b, yy, w, fa) => { const st = { stroke: fa, "stroke-width": 4 }; add(linie([a[0], yy], [b[0], yy], st)); for (const u of [a, b]) add(linie([u[0], yy - 9], [u[0], yy + 9], st)); t([(a[0] + b[0]) / 2, yy + 28], w, fa); };
  t([126, 112], "Leiter 3\u00a0m", "#1259a8"); t([500, 130], rutsche ? "Rutsche: " + rutsche : "Rutsche", "#24221f"); mass(A, N, y + 18, "1,8\u00a0m", "#8a1660"); mass(A, B, y + 82, boden, "#24221f");
}
geruest({});
fragen("a-p1-1", [{ kopf: "Schritt 1 von 3", frage: "Mit welcher Rechnung findest du die Länge am Boden?", antworten: [
  ["3² = Boden\u00a0·\u00a01,8", true, "Leiter und Rutsche sind die Katheten, der Boden ist die Hypotenuse. Die 1,8\u00a0m berühren die Leiter. Das ist der Kathetensatz."],
  ["Boden² = 3\u00a0·\u00a01,8", false, "Im Kathetensatz steht das ² an der Kathete, also an der Leiter."],
  ["Boden² = 3² + 1,8²", false, "Leiter und Boden stehen nicht im rechten Winkel zueinander. Der rechte Winkel ist oben, zwischen Leiter und Rutsche."],
  ["Boden = 3 + 1,8", false, "Dann wäre die Leiter so etwas wie ein Stück vom Boden. Sie ist aber eine Kathete."]] }], { offen: true, dann: () => { schritte("a-p1", [
  { bild: () => geruest({}), frage: "Wie lang ist der Boden vom Fuß der Leiter bis zum Ende der Rutsche?", wert: 5, ok: "3² = 9, und 9 : 1,8 = 5.", fehler: [{ wert: 16.2, text: "Du hast 9\u00a0·\u00a01,8 gerechnet. 9 ist aber schon das Ergebnis von Boden\u00a0·\u00a01,8. Du suchst den Boden." }, { wert: 3.2, text: "3,2\u00a0m ist nur das Stück rechts vom Pfosten. Das Stück links gehört auch dazu." }, { wert: 1.67, tol: .04, text: "Du hast 3 : 1,8 gerechnet. Die 3 musst du vorher quadrieren: 3\u00a0·\u00a03." }, { wert: 3.33, tol: .04, text: "Du hast 3\u00a0·\u00a02 gerechnet. 3² heißt aber 3\u00a0·\u00a03." }, { wert: 2.24, tol: .04, text: "Du hast noch eine Wurzel gezogen. Der Boden steht ohne ², also brauchst du keine." }, { wert: 3.5, text: "Leiter und Boden stehen nicht im rechten Winkel zueinander. Nimm 3² = Boden\u00a0·\u00a01,8." }, { wert: 4.8, text: "Du hast 3 + 1,8 gerechnet. Nimm 3² = Boden\u00a0·\u00a01,8." }], sonst: "3² = Boden\u00a0·\u00a01,8. Was ist 3²? Und welche Zahl mal 1,8 ergibt das?", hilfen: ["3² = 3\u00a0·\u00a03 = 9. Also 9 = Boden\u00a0·\u00a01,8.", "Teile durch 1,8.", "9 : 1,8 = 5."], tol: .02 },
  { bild: () => geruest({ boden: "5\u00a0m", rutsche: "?" }), frage: "Wie lang ist die Rutsche?", wert: 4, ok: "Pythagoras: 5² − 3² = 25 − 9 = 16, und √16 = 4. Mit dem Kathetensatz geht es auch: 5\u00a0·\u00a03,2 = 16.", dann: () => geruest({ boden: "5\u00a0m", rutsche: "4\u00a0m" }), fehler: [{ wert: 16, text: "16 ist das Quadrat an der Rutsche. Jetzt fehlt noch die Wurzel." }, { wert: 8, text: "Du hast halbiert. Welche Zahl mal sich selbst ergibt 16?" }, { wert: 5.83, tol: .05, text: "Du hast die Quadrate zusammengezählt. Der Boden ist aber die Hypotenuse, die längste Seite." }, { wert: 2, text: "Du hast 5 − 3 gerechnet. Rechne mit den Quadraten." }, { wert: 3, text: "Du hast den Abschnitt an der Leiter genommen, oder die Leiter selbst. An der Rutsche liegt das andere Stück vom Boden." }, { wert: 3.2, text: "3,2\u00a0m ist das Stück Boden unter der Rutsche. Die Rutsche selbst ist länger." }], sonst: "Du kennst jetzt den Boden (Hypotenuse) und die Leiter (Kathete). Welcher Satz hilft?", hilfen: ["Der Boden ist die Hypotenuse, die Leiter eine Kathete. Die Rutsche ist die andere Kathete.", "Pythagoras: 5² − 3² = 25 − 9 = 16.", "√16 = 4."], tol: .02 }], { ab: 2 }); inSicht($("a-p1-2")); } });

/* ---------- 6 Üben ---------- */
/* Immer liegt der Abschnitt s an der Kathete k, der andere Abschnitt heißt t, c = s + t. Gezeichnet wird gespiegelt und gedreht. */
const PAARE = [[3, 12], [9, 16], [6, 24], [12, 27], [16, 25], [18, 32], [7, 28], [9, 25]]; // s · t ist eine Quadratzahl
const KPAARE = [[4, 12], [4, 5], [9, 7], [16, 9], [12, 15], [18, 14], [8, 24], [6, 18], [9, 27]]; // (s + t) · s ist eine Quadratzahl
const PYTH = [[5, 4], [10, 8], [10, 6], [15, 12], [20, 16], [20, 12], [25, 20], [17, 15]]; // Kathete, Abschnitt: Höhe ist ganz
const PLUSMAL = "Du hast plus gerechnet. Zwischen den beiden Längen muss mal stehen.", OHNEW = "Das ist x², das Quadrat. Jetzt fehlt noch die Wurzel.", HALB = "Du hast am Ende halbiert. Gesucht ist die Wurzel: Welche Zahl mal sich selbst ergibt das?", PY = "Du hast Pythagoras benutzt. Die beiden Strecken liegen aber auf einer Linie, da ist kein rechter Winkel dazwischen.";
const zz = n => zahl(n), ungef = (n, w) => `√${zz(n)} ${Math.abs(w - rund(w, 1)) < 1e-9 ? "=" : "≈"} ${zz(rund(w, 1))}`;
const ARTEN = {
  hoehe: (s, t) => ({ geg: { p: s, q: t }, x: "h", wert: Math.sqrt(s * t), quad: s * t, r: `${zz(s)}\u00a0·\u00a0${zz(t)} = ${zz(s * t)}`, hilfen: ["x ist die Höhe. Du kennst die beiden Abschnitte. Das ist der Höhensatz.", `x² = ${zz(s)}\u00a0·\u00a0${zz(t)} = ${zz(s * t)}.`],
    fehler: [[s + t, PLUSMAL], [Math.hypot(s, t), PY], [Math.sqrt(s + t), PLUSMAL], [(s + t) / 2, "Du hast die Mitte zwischen beiden genommen. Im Höhensatz steht mal: x² = Abschnitt mal Abschnitt."]] }),
  kathete: (s, t) => ({ geg: { p: s, c: s + t }, x: "a", wert: Math.sqrt((s + t) * s), quad: (s + t) * s, r: `${zz(s + t)}\u00a0·\u00a0${zz(s)} = ${zz((s + t) * s)}`, hilfen: [`x ist eine Kathete. ${zz(s + t)}\u00a0cm ist die ganze Hypotenuse, ${zz(s)}\u00a0cm der Abschnitt, der x berührt. Das ist der Kathetensatz.`, `x² = ${zz(s + t)}\u00a0·\u00a0${zz(s)} = ${zz((s + t) * s)}.`],
    fehler: [[s + t + s, PLUSMAL], [Math.sqrt(s * t), "Das ist die Höhe. Gesucht ist die Kathete: ganze Hypotenuse mal Abschnitt."], [Math.sqrt((s + t) * t), "Du hast den falschen Abschnitt genommen. Welcher berührt x?"], [Math.sqrt((s + t) ** 2 - s * s), PY], [Math.hypot(s + t, s), PY], [t, "Du hast die beiden Längen abgezogen. Das ist der andere Abschnitt."]] }),
  abschnitt: (s, t) => ({ geg: { h: Math.sqrt(s * t), q: t }, x: "p", wert: s, r: `${zz(Math.sqrt(s * t))}² = ${zz(s * t)} und ${zz(s * t)} : ${zz(t)} = ${zz(s)}`, hilfen: ["x ist ein Abschnitt. Du kennst die Höhe und den anderen Abschnitt. Das ist der Höhensatz.", `${zz(Math.sqrt(s * t))}² = x\u00a0·\u00a0${zz(t)}, also ${zz(s * t)} = x\u00a0·\u00a0${zz(t)}.`, `${zz(s * t)} : ${zz(t)} = ${zz(s)}.`],
    fehler: [[s * t, "Das ist das Quadrat an der Höhe. Es ist so groß wie x mal der andere Abschnitt."], [Math.sqrt(s * t) * t, "Du hast Höhe mal Abschnitt gerechnet. Es gilt: Höhe² = x\u00a0·\u00a0Abschnitt."], [Math.sqrt(Math.sqrt(s * t) * t), "Du hast Höhe mal Abschnitt gerechnet. Es gilt: Höhe² = x\u00a0·\u00a0Abschnitt."], [Math.abs(Math.sqrt(s * t) - t), "Du hast die Längen abgezogen. Es gilt: Höhe² = x\u00a0·\u00a0Abschnitt."], [Math.sqrt(s * t) + t, "Du hast die Längen zusammengezählt. Es gilt: Höhe² = x\u00a0·\u00a0Abschnitt."], [s + t, "Das ist die ganze Hypotenuse. Gesucht ist nur der Abschnitt x."], [Math.hypot(Math.sqrt(s * t), t), "Das ist die Kathete, ausgerechnet mit Pythagoras. Gesucht ist der andere Abschnitt."], [Math.sqrt(s), "Du hast eine Wurzel zu viel gezogen. x steht hier ohne ²."], [Math.sqrt(s * t) / t, "Du musst die Höhe erst quadrieren und dann teilen."]] }),
  ganz: (s, t) => { const c = s + t, k = Math.sqrt(c * s); return { geg: { a: k, p: s }, x: "c", wert: c, r: `${zz(k)}² = ${zz(k * k)} und ${zz(k * k)} : ${zz(s)} = ${zz(c)}`, hilfen: ["x ist die ganze Hypotenuse. Du kennst eine Kathete und den Abschnitt, der sie berührt. Das ist der Kathetensatz.", `${zz(k)}² = x\u00a0·\u00a0${zz(s)}, also ${zz(k * k)} = x\u00a0·\u00a0${zz(s)}.`, `${zz(k * k)} : ${zz(s)} = ${zz(c)}.`],
    fehler: [[t, "Das ist nur der andere Abschnitt. Gesucht ist die ganze Hypotenuse."], [k * k, "Das ist das Quadrat an der Kathete. Es ist so groß wie x mal der Abschnitt."], [k + s, "Du hast die Längen zusammengezählt. Es gilt: Kathete² = x\u00a0·\u00a0Abschnitt."], [k * s, "Du hast Kathete mal Abschnitt gerechnet. Es gilt: Kathete² = x\u00a0·\u00a0Abschnitt."], [Math.sqrt(k * s), "Du hast Kathete mal Abschnitt gerechnet. Es gilt: Kathete² = x\u00a0·\u00a0Abschnitt."], [Math.hypot(k, s), "Du hast Pythagoras benutzt. Zwischen der Kathete und dem Abschnitt ist aber kein rechter Winkel."], [Math.sqrt(c), "Du hast eine Wurzel zu viel gezogen. x steht hier ohne ²."], [k / s, "Du musst die Kathete erst quadrieren und dann teilen."]] }; },
  beide: (s, t) => { const c = s + t; return { geg: { p: s, q: t }, x: "a", wert: Math.sqrt(c * s), r: `${zz(s)} + ${zz(t)} = ${zz(c)} und ${zz(c)}\u00a0·\u00a0${zz(s)} = ${zz(c * s)}`, w: c * s, hilfen: ["x ist eine Kathete. Du brauchst die ganze Hypotenuse und den Abschnitt, der x berührt.", `Die ganze Hypotenuse: ${zz(s)} + ${zz(t)} = ${zz(c)}.`, `x² = ${zz(c)}\u00a0·\u00a0${zz(s)} = ${zz(c * s)}.`],
    fehler: [[c, "Das ist die ganze Hypotenuse. Jetzt brauchst du noch den Kathetensatz."], [c * s, OHNEW], [c * s / 2, HALB], [Math.sqrt(s * t), "Du hast Abschnitt mal Abschnitt gerechnet. Das ist die Höhe. x ist aber eine Kathete."], [s * t, "Du hast Abschnitt mal Abschnitt gerechnet. x ist aber eine Kathete."], [Math.sqrt(c * t), "Du hast den falschen Abschnitt genommen. Welcher berührt x?"], [Math.hypot(s, t), PY]] }; },
  fern: (s, t) => { const c = s + t; return { geg: { c, q: t }, x: "a", wert: Math.sqrt(c * s), r: `${zz(c)} − ${zz(t)} = ${zz(s)} und ${zz(c)}\u00a0·\u00a0${zz(s)} = ${zz(c * s)}`, w: c * s, hilfen: [`x ist eine Kathete. Der Abschnitt mit ${zz(t)}\u00a0cm berührt x aber nicht. Wie lang ist der andere?`, `Der andere Abschnitt: ${zz(c)} − ${zz(t)} = ${zz(s)}.`, `x² = ${zz(c)}\u00a0·\u00a0${zz(s)} = ${zz(c * s)}.`],
    fehler: [[s, "Das ist der Abschnitt, der x berührt. Jetzt brauchst du noch den Kathetensatz."], [c * s, OHNEW], [c * s / 2, HALB], [Math.sqrt(c * t), "Du hast den falschen Abschnitt genommen. Dieser berührt x nicht."], [c * t, "Du hast den falschen Abschnitt genommen. Dieser berührt x nicht."], [Math.sqrt(s * t), "Du hast Abschnitt mal Abschnitt gerechnet. Das ist die Höhe. x ist aber eine Kathete."], [Math.sqrt(c * c - t * t), PY]] }; },
  teil: (s, t) => { const c = s + t, k = Math.sqrt(c * s); return { geg: { a: k, c }, x: "p", wert: s, r: `${zz(k)}² = ${zz(k * k)} und ${zz(k * k)} : ${zz(c)} = ${zz(s)}`, hilfen: ["x ist der Abschnitt an dieser Kathete. Du kennst auch die ganze Hypotenuse. Das ist der Kathetensatz.", `${zz(k)}² = ${zz(c)}\u00a0·\u00a0x, also ${zz(k * k)} = ${zz(c)}\u00a0·\u00a0x.`, `${zz(k * k)} : ${zz(c)} = ${zz(s)}.`],
    fehler: [[t, "Das ist der andere Abschnitt. x berührt die bekannte Kathete."], [k * k, "Das ist das Quadrat an der Kathete. Es ist so groß wie die ganze Hypotenuse mal x."], [c - k, "Du hast die Längen abgezogen. Es gilt: Kathete² = Hypotenuse\u00a0·\u00a0x."], [Math.sqrt(c * c - k * k), "Das ist die andere Kathete, ausgerechnet mit Pythagoras. Gesucht ist ein Abschnitt der Hypotenuse."], [Math.sqrt(s), "Du hast eine Wurzel zu viel gezogen. x steht hier ohne ²."], [Math.sqrt(k * c), "Es gilt: Kathete² = Hypotenuse\u00a0·\u00a0x."]] }; },
  pyth: (s, t, k) => ({ geg: { a: k, p: s }, x: "h", wert: Math.sqrt(k * k - s * s), r: `${zz(k)}² − ${zz(s)}² = ${zz(k * k)} − ${zz(s * s)} = ${zz(k * k - s * s)}`, w: k * k - s * s, hilfen: ["Du kennst nur einen Abschnitt, also geht der Höhensatz nicht gleich. Schau auf das kleine Dreieck aus Kathete, Abschnitt und Höhe. Wo ist sein rechter Winkel?", `Der rechte Winkel ist zwischen x und dem Abschnitt. ${zz(k)}\u00a0cm ist dort die längste Seite. Pythagoras: x² = ${zz(k)}² − ${zz(s)}².`, `x² = ${zz(k * k)} − ${zz(s * s)} = ${zz(k * k - s * s)}.`],
    fehler: [[Math.sqrt(k * s), "Du hast Kathete mal Abschnitt gerechnet. Für den Höhensatz brauchst du beide Abschnitte. Hier hilft Pythagoras."], [k * s, "Du hast Kathete mal Abschnitt gerechnet. Hier hilft Pythagoras."], [k - s, "Du hast die Seiten voneinander abgezogen. Rechne mit den Quadraten."], [k * k - s * s, OHNEW], [(k * k - s * s) / 2, HALB], [Math.hypot(k, s), "Du hast die Quadrate zusammengezählt. Im kleinen Dreieck ist die Kathete aber schon die längste Seite."]] }),
  flaeche: (s, t) => { const h = Math.sqrt(s * t), c = s + t; return { geg: { p: s, q: t }, x: null, wert: c * h / 2, einheit: "cm²", frage: "Wie groß ist die Fläche vom ganzen Dreieck?", r: `Die Höhe ist √${zz(s * t)} = ${zz(h)}, die Hypotenuse ${zz(s)} + ${zz(t)} = ${zz(c)}. Dann ${zz(c)}\u00a0·\u00a0${zz(h)} : 2 = ${zz(c * h / 2)}`, hilfen: ["Fläche vom Dreieck: Grundseite mal Höhe durch 2. Nimm die ganze Hypotenuse als Grundseite.", `Die Hypotenuse: ${zz(s)} + ${zz(t)} = ${zz(c)}. Die Höhe: √${zz(s * t)} = ${zz(h)}.`, `${zz(c)}\u00a0·\u00a0${zz(h)} : 2 = ${zz(c * h / 2)}.`],
    fehler: [[c * h, "Du hast vergessen, durch 2 zu teilen."], [h, "Das ist die Höhe. Jetzt fehlt noch die Fläche."], [s * t, "Das ist das Quadrat an der Höhe, nicht die Fläche vom Dreieck."], [s * t / 2, "Du hast nur die Abschnitte genommen. Du brauchst die Höhe und die ganze Hypotenuse."], [c * s * t / 2, "Du hast die Wurzel vergessen. Die Höhe ist kleiner."], [c, "Das ist die ganze Hypotenuse. Jetzt brauchst du noch die Höhe."]] }; }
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
  const WORT = { p: "ein Abschnitt der Hypotenuse", q: "der andere Abschnitt", c: "die ganze Hypotenuse", a: "die Kathete am ersten Abschnitt", h: "die Höhe" };
  $("s1").setAttribute("aria-label", `Rechtwinkliges Dreieck mit der Höhe auf der Hypotenuse. ${Object.keys(A.geg).map(n => `${WORT[n]} ist ${zz(A.geg[n])} Zentimeter lang`).join(", ")}. ${A.x ? `x ist ${WORT[A.x]}.` : "Gesucht ist die Fläche."}`);
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = fremd ? "Die Buchstaben im Bild sind andere als in der Formelsammlung. Geh nach der Lage." : "Die Höhe steht senkrecht auf der Hypotenuse.";
  const wz = A.x && ["h", "a"].includes(A.x) ? ungef(A.quad ?? A.w, A.wert) : "", ok = wz ? `${A.r}. Und ${wz}.` : A.r + ".", alleH = wz ? [...A.hilfen, wz + "."] : A.hilfen;
  const roh = [...(A.quad ? [[A.quad, OHNEW], [A.quad / 2, HALB]] : []), ...A.fehler], fehler = roh.filter(([w], j) => Math.abs(w - A.wert) > .15 && !roh.slice(0, j).some(([v]) => Math.abs(v - w) < .11)).map(([wert, text]) => ({ wert, text, tol: .055 }));
  const lang = () => { soll = l; $("a-ueben").onsubmit = null; const hilfen = gefuehrt ? [`Welche Zahl mal sich selbst ergibt ${zz(A.quad)}?`, wz + "."] : alleH; aufgabe($("a-ueben"), { offen: true, einheit, wert: l, auch: A.wert, tol: .011, fehler, ok, hilfen, frage: (gefuehrt ? '<span class="schritt">Schritt 2 von 2</span>' : "") + (A.frage || "Wie lang ist x?") + (glatt ? "" : " Runde auf eine Stelle nach dem Komma."),
    sonst: n => Math.abs(n - A.wert) < .11 ? "Fast. Schau noch einmal auf das Runden." : { h: "x ist die Höhe. Was kennst du noch: beide Abschnitte oder eine Kathete?", a: "x ist eine Kathete. Welcher Abschnitt berührt x, und wie lang ist die ganze Hypotenuse?", p: "x ist ein Abschnitt der Hypotenuse. Welche Gleichung verbindet x mit dem, was du kennst?", c: "x ist die ganze Hypotenuse. Welche Gleichung verbindet x mit dem, was du kennst?" }[A.x] || "Du brauchst zwei Längen: die ganze Hypotenuse und die Höhe.",
    dann: (v, stufe) => {
      if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } }); };
  if (!gefuehrt) return lang();
  soll = A.quad;
  aufgabe($("a-ueben"), { offen: true, einheit: "cm²", wert: A.quad, tol: .01, ok: A.r + ".", hilfen: A.hilfen, frage: '<span class="schritt">Schritt 1 von 2</span>Wie groß ist x²?', fehler: A.fehler.map(([w, t]) => ({ wert: w, text: t, tol: .055 })).filter(f => Math.abs(f.wert - A.quad) > .1), sonst: art === "hoehe" ? "x ist die Höhe. Im Höhensatz steht Abschnitt mal Abschnitt." : "x ist eine Kathete. Im Kathetensatz steht: ganze Hypotenuse mal Abschnitt.",
    dann: () => { $("ueb-gegeben").innerHTML = `<strong>Richtig.</strong> x² = ${zz(A.quad)}.`; lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
/* Geführte Aufgabe: Wer in Schritt 1 gleich x eintippt, liegt nicht falsch. */
$("a-ueben").addEventListener("submit", e => {
  if (!/x²/.test($("a-ueben").querySelector(".aufgabe>p").textContent)) return; const f = $("a-ueben").querySelector("input"), n = lies(f.value), x = Math.sqrt(soll); if (einheitSatz(f.value, f.nextSibling?.textContent) || !nahe(n, x, .011)) return;
  e.preventDefault(); e.stopPropagation(); f.value = zahl(soll); const form = f.closest("form"); setTimeout(() => { form.requestSubmit(); const g = $("a-ueben").querySelector("input"); g.value = zahl(x); g.closest("form").requestSubmit(); });
}, true);
$("ueb-neu").onclick = () => { ueben(); $("s1").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 7 Erwisch ihn ---------- */
dachszene($("e1"), { text: "6,5\u00a0m" }); satzbild($("z1"), { p: 9, q: 5, text: { a: "a", b: "b", c: "c", h: "h", p: "p", q: "q" } });
erwisch([["Dach und Boden bilden ein rechtwinkliges Dreieck. Der Boden ist die Hypotenuse.", "Diese Zeile stimmt. Der Boden liegt gegenüber vom rechten Winkel."], ["Die Stütze ist die Höhe. Sie teilt den Boden in 2\u00a0m und 4,5\u00a0m.", "Diese Zeile stimmt. 2\u00a0m und 4,5\u00a0m sind die beiden Abschnitte."], ["Für die Stütze rechne ich beide Abschnitte zusammen: 2 + 4,5 = 6,5.", null], ["Die Stütze muss 6,5\u00a0m lang sein.", "Falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Für die Stütze nehme ich beide Abschnitte mal: h² = 2 · 4,5.", 4: "" }, tipp: "Welches Zeichen steht im Höhensatz zwischen p und q?", ok: "2 + 4,5 = 6,5 ist nur die Länge vom Boden. Die Stütze wäre so lang wie der ganze Boden. Im Höhensatz steht p\u00a0·\u00a0q." });
const falschesDach = () => dachszene($("e2"), { text: [...FALSCH, "richtig: h = ?"] });
schritte("a-e2", [{ bild: falschesDach, frage: "Wie groß ist h²?", einheit: "m²", wert: 9, tol: .01, ok: "2\u00a0·\u00a04,5 = 9. Das ist noch nicht die Länge der Stütze.", fehler: [{ wert: 6.5, text: "Das hat auch der Professor gerechnet: 2 + 4,5. Im Höhensatz steht mal." }, { wert: 24.25, text: "Du hast 2² + 4,5² gerechnet. Das wäre Pythagoras. Im Höhensatz steht p\u00a0·\u00a0q." }], sonst: "Im Höhensatz steht p\u00a0·\u00a0q. Die Abschnitte sind 2\u00a0m und 4,5\u00a0m.", hilfen: ["Die beiden Abschnitte sind 2\u00a0m und 4,5\u00a0m.", "h² = 2\u00a0·\u00a04,5.", "2\u00a0·\u00a04,5 = 9."] },
  { bild: falschesDach, frage: "Wie lang muss die Stütze sein?", einheit: "m", wert: 3, tol: .01, ok: "√9 = 3, denn 3\u00a0·\u00a03 = 9. Der Professor hat 6,5\u00a0m ausgefahren, das sind 3,5\u00a0m zu viel.", dann: () => bewegung($("e2"), 3000, t => { const u = weich(t, 700, 2000); dachszene($("e2"), { laenge: 6.5 - 3.5 * u, oben: u === 1 ? "Stütze: h = 3\u00a0m" : "", prof: [t > 700 && t < 2700 ? KURBELT(-t / 110) : "stolz", DACH.C + 68] }); }, 6),
    fehler: [{ wert: 9, text: "9 ist das Quadrat an der Stütze. Welche Zahl mal sich selbst ergibt 9?" }, { wert: 4.5, text: "Du hast halbiert. Gesucht ist die Wurzel: Welche Zahl mal sich selbst ergibt 9?" }, { wert: 6.5, text: "Das ist sein Ergebnis. Damit hängt das Dach in der Luft." }, { wert: 81, text: "Du hast 9\u00a0·\u00a09 gerechnet. Andersherum: Welche Zahl mal sich selbst ergibt 9?" }], sonst: "Welche Zahl mal sich selbst ergibt 9?", hilfen: ["Welche Zahl mal sich selbst ergibt 9?", "√9 = 3."] }]);
szeneTrocken();
/* Der Professor schaut als Gast herein: nach einer richtigen Antwort und einmal nach „Hilf mir“ */
nachAntwort("a-k4-3", { gesicht: "verlegen", satz: "„Ich hätte 5 + 15 gerechnet.“" });
nachHilfe("a-r1-2", { seite: "links" });
nachAntwort("a-e2-2", { gesicht: "stolz", satz: "„Zurückkurbeln geht viel leichter.“" });
starten();

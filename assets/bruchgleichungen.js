"use strict";
/* Lektion Gleichungen mit Brüchen: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Bewegung in bewegung.js, Professor in professor.js.
   Farben durchgehend: x lila, Handgriffe orange. Leute im Boot tragen orange Westen. */
const X = "x", xb = '<span class="x">x</span>';
const neu = (svg, h, oben = 0) => { svg.setAttribute("viewBox", `0 ${-oben} 720 ${h + oben}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };
const Z = id => $("z-" + id);

/* Schreibweise im Quelltext: {90/x = 15} wird zu einer Gleichung mit Bruchstrich und lila x, die nicht umbricht */
const formel = s => s.replace(/([\w?·]+)\/(\([^)]*\)|[\w?]+)/g, (_, o, u) => bruch(o, u.replace(/[()]/g, ""))).replace(/(?<![a-zäöü"])x(?![a-zäöü])/g, xb);
const nb = s => s.replace(/(\w) ([·:]) (?=\w)/g, "$1\u00a0$2\u00a0").replace(/ = (?=[\d−(])/g, " =\u00a0");
const T = s => nb(s.replace(/\{([^{}]+)\}/g, (_, g) => `<span class="nowrap">${formel(g)}</span>`)).replace(/≠/g, '<span style="font-family:sans-serif">≠</span>'); // in manchen system-ui-Schriften ist ≠ kaputt
const zahlFrage = (ziel, o) => aufgabe(ziel, { ...o, frage: T(o.frage), ok: T(o.ok), sonst: T(o.sonst), hilfen: o.hilfen.map(T), fehler: o.fehler.map(f => ({ ...f, text: T(f.text) })) });
const wahl = (ziel, o) => { auswahl(ziel, { ...o, frage: T(o.frage), antworten: o.antworten.map(([t, s, r]) => [t, s, T(r)]) }); ziel.querySelectorAll(".auswahl button").forEach(b => { b.innerHTML = T(b.textContent); }); };
const heft = (id, zeilen) => { $(id).innerHTML = heftSchritte(zeilen.map(([s, z, um]) => [T(s), formel(z) + (um ? `<span class="um">| ${formel(um)}</span>` : "")])); };

/* ---------- Gleichung groß zeichnen ---------- */
/* teile: "+" oder "=" oder { o, u } (Bruch) oder { z } (Zahl), dazu n: was es ist (eine oder zwei Zeilen). k: Farbe */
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
const PREIS = (a, x, b) => [{ o: String(a), u: String(x), n: ["Preis : Leute"] }, "=", { z: String(b), n: ["jeder zahlt"] }];
const TEMPO = (a, x, b) => [{ o: String(a), u: String(x), n: ["Weg : Tempo"] }, "=", { z: String(b), n: ["Zeit"] }];
const PAUSE = (a, x, c, b) => [{ o: String(a), u: String(x), n: ["unterwegs"] }, "+", { z: String(c), n: ["Pause"] }, "=", { z: String(b), n: ["zusammen"] }];
const PIZZA = (a, x, c, b) => [{ o: String(a), u: String(x), n: ["Pizza"] }, "+", { z: String(c), n: ["Getränk"] }, "=", { z: String(b), n: ["jeder zahlt"] }];

/* ---------- Boot, Leute, Fluss ---------- */
const HEMD = ["#2f7d46", "#1259a8", "#8a1660", "#5d6470", "#a8322b", "#3b7f8c"], HAUT = ["#f2c6a0", "#a8683a", "#e0aa7c", "#7a4b2a"], HAAR = ["#3a2a1f", "#b8730a", "#24221f", "#8a4b2a"];
/* Eine Person, Hüfte bei y. Orange Weste. */
function mensch(add, x, y, i, m = 1, weste = true) {
  const g = add(el("g", { transform: `translate(${x} ${y}) scale(${m})` })), a = e => g.append(e);
  a(el("path", { d: "M-19 0v-34q0-16 19-16t19 16v34z", fill: HEMD[i % 6] }));
  if (weste) { a(el("path", { d: "M-15 0v-44l9-5l6 12l6-12l9 5v44z", fill: "#f08a1d", stroke: "#a8560a", "stroke-width": 2 })); a(linie([0, -36], [0, -2], { stroke: "#a8560a", "stroke-width": 2 })); }
  a(el("circle", { cy: -65, r: 16, fill: HAUT[i % 4] })); a(el("path", { d: "M-17-66q-2-20 17-20t17 20q-8-10-17-10t-17 10z", fill: HAAR[(i + 1) % 4] }));
  for (const q of [-6, 6]) a(el("circle", { cx: q, cy: -64, r: 2.2, fill: "#222" })); a(el("path", { d: "M-5-57q5 4 10 0", fill: "none", stroke: "#222", "stroke-width": 2 }));
}
const rumpf = (add, x, l, y) => { add(el("path", { d: `M${x} ${y}H${x + l}Q${x + l - 8} ${y + 52} ${x + l - 46} ${y + 54}H${x + 40}Q${x + 6} ${y + 50} ${x} ${y}Z`, fill: "#a8683a", stroke: "#5a3415", "stroke-width": 4, "stroke-linejoin": "round" })); add(linie([x + 14, y + 18], [x + l - 14, y + 18], { stroke: "#7a4b2a", "stroke-width": 4 })); };
/* Kleines Boot: Oben der Preis als Balken, für jeden ein gleich großes Stück. */
function kleinesBoot(svg, n, preis = 60) {
  const add = neu(svg, 440), b = 620 / Math.max(n, 1);
  add(schrift([360, 26], `Boot: ${preis} € für alle zusammen`));
  for (let i = 0; i < Math.max(n, 1); i++) { const r = add(el("rect", { x: 50 + i * b, y: 50, width: b, height: 62, fill: "var(--klein)", "fill-opacity": .2, stroke: "var(--klein)", "stroke-width": 4 })); add(gross(schrift([50 + (i + .5) * b, 83], n ? `${zahl(preis / n)} €` : `${preis} €`, "t-klein"), 40)); if (!n) r.setAttribute("stroke-dasharray", "10 8"); }
  const g = add(el("g", { class: "hell" })), a = e => (g.append(e), e);
  a(el("rect", { y: 138, width: 720, height: 302, fill: "#cdeafc" })); a(el("path", { d: "M0 262Q180 238 380 256T720 246V300H0Z", fill: "#8cc36c" })); a(el("rect", { y: 288, width: 720, height: 152, fill: "#5aa6d8" }));
  for (let i = 0; i < n; i++) mensch(a, 50 + (i + .5) * b, 338, i, 1.15, false);
  rumpf(a, 40, 640, 334); a(el("rect", { y: 374, width: 720, height: 66, fill: "#4a9ad0", opacity: .85 }));
  const e = a(gross(schrift([360, 412], n === 1 ? "1 Person" : `${n} Leute`), 36)); e.style.fill = "#24221f"; e.style.stroke = "#fff";
  if (!n) a(gross(schrift([360, 212], "jeder zahlt ?", "t-z"), 44));
}

/* Das große Boot vom Professor: Steg links, Boot bx, Leute an festen Plätzen (oder unterwegs), Tafel oben links */
const OHNE_BEINE = profBild({ arm: [112, 160], gesicht: "erschrocken" }).replace(/<g class="bein1">[\s\S]*?<\/g>/, "").replace(/<g class="bein2">[\s\S]*?<\/g>/, "");
const WESTE = '<path d="M-16-90L-7-94L0-72L7-94L16-90L20-42H-20Z" fill="#f08a1d" stroke="#a8560a" stroke-width="2"/><path d="M0-72V-44" stroke="#a8560a" stroke-width="2"/>';
const mitWeste = p => p.replace('<path d="M12-86Q26-70', WESTE + '<path d="M12-86Q26-70');
function fluss(svg, { bx = 200, lang = 490, leute = [], prof = null, spagat = null, tafel = [], paddel = false, u = 0 }) {
  const add = neu(svg, 420);
  add(el("rect", { width: 720, height: 420, fill: "#cdeafc" })); add(el("path", { d: "M0 262Q180 232 380 252T720 240V310H0Z", fill: "#8cc36c" })); add(el("rect", { y: 294, width: 720, height: 126, fill: "#5aa6d8" }));
  for (const x of [26, 160]) add(el("rect", { x, y: 338, width: 16, height: 72, fill: "#6b4423" }));
  add(el("rect", { x: -10, y: 328, width: 200, height: 16, fill: "#b98a5a", stroke: "#6b4423", "stroke-width": 3 }));
  if (tafel.length) { add(el("rect", { x: 12, y: 10, width: 408, height: 22 + tafel.length * 42, rx: 12, fill: "#fff", stroke: "#24221f", "stroke-width": 3 })); tafel.forEach((s, i) => { const e = add(schrift([30, 42 + i * 42], s, "", "start")); e.style.fill = i === 2 ? "#8a1660" : "#24221f"; e.style.stroke = "#fff"; }); }
  if (paddel) for (const [x, y] of [[26, 318], [44, 306]]) { add(linie([x, y], [x + 100, y], { stroke: "#7a4b2a", "stroke-width": 7 })); add(el("ellipse", { cx: x + 112, cy: y, rx: 24, ry: 8, fill: "#e0a04a", stroke: "#7a4b2a", "stroke-width": 3 })); }
  leute.forEach(p => mensch(add, p.x, p.y ?? 336, p.i, p.m ?? 1.05));
  const figur = (x, y, innen) => { const g = add(el("g", { transform: `translate(${x} ${y}) scale(1.25)`, "stroke-linecap": "round", "stroke-linejoin": "round" })); g.innerHTML = mitWeste(innen); };
  if (prof) figur(prof.x, prof.y ?? 372, profBild({ arm: prof.arm || [14, 2], gesicht: prof.g || "freundlich" })); // ohne arm2, sonst findet mitWeste die Stelle nicht
  rumpf(add, bx, lang, 334);
  if (spagat) { const [l, r] = spagat, m = (l + r) / 2, hy = 278 + 34 * Math.min((r - l) / 200, 1);
    for (const [f, fy, c, s, d] of [[l, 324, "#3a5682", "#d6402b", -1], [r, 330, "#2f4870", "#2f9c57", 1]]) { add(linie([m + d * 9, hy], [f, fy - 12], { stroke: c, "stroke-width": 13 })); add(linie([f - d * 14, fy - 12 - 4], [f, fy - 12], { stroke: s, "stroke-width": 12 })); add(linie([f - 10, fy - 6], [f + 8, fy - 6], { stroke: "#3a2a1f", "stroke-width": 11 })); }
    figur(m, hy + 47, OHNE_BEINE); }
  add(el("rect", { y: 372, width: 720, height: 48, fill: "#4a9ad0", opacity: .85 }));
  for (let x = -40; x < 720; x += 90) add(el("path", { d: `M${x + 20 * Math.sin(u)} 392q12-9 24 0t24 0`, fill: "none", stroke: "#d6eefb", "stroke-width": 4 }));
}
const PREISE = n => ["Boot: 120 € zusammen", "Weste: 3 € für jeden", n === null ? "" : n === "?" ? "? Leute: jeder 15 €" : n === 0 ? "0 Leute: jeder ? €" : n === 1 ? "1 Person: 123 €" : `${n} Leute: jeder ${120 / n + 3} €`].filter(Boolean);
async function szeneBoot(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = !t; };
  sag("");
  ziel.innerHTML = '<svg role="img" aria-label="Sechs Leute sitzen im Boot, auch Professor Daumen. Jeder zahlt 23 Euro. Er schickt Leute weg, bei drei Leuten zahlt jeder 43 Euro, allein zahlt er 123 Euro. Er steigt selbst aus, das Boot treibt weg, und er hängt mit einem Fuß am Steg und mit einem im Boot."></svg>';
  const svg = ziel.firstChild, PL = i => ({ x: 350 + i * 68, i }), P = { x: 262 }, ende = "„0 Leute. Und wer zahlt jetzt?“";
  const schluss = (g, n = 0) => fluss(svg, { bx: 200 + 150 * g, leute: [], spagat: [165, 235 + 150 * g], tafel: PREISE(n), u: g * 6 });
  if (ruhig) { schluss(1, "?"); sag(ende); return fertig(); }
  const zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, t - t0); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  /* Die Letzten in der Reihe steigen nacheinander aus und gehen über den Steg davon */
  const gehen = (von, bis, n) => zeit(1500 + (von - bis) * 350, (_, t) => { const da = []; for (let i = 0; i < von; i++) { if (i < bis) { da.push(PL(i)); continue; }
    const v = Math.max(0, t - (von - 1 - i) * 350) / 1500, x = PL(i).x - v * (PL(i).x + 60); if (x > -50) da.push({ x, i, y: 336 - (v ? 10 * Math.abs(Math.sin(v * 22)) + (x < 215 ? 8 : 0) : 0) }); } fluss(svg, { leute: da, prof: P, tafel: PREISE(n) }); });
  fluss(svg, { leute: [0, 1, 2, 3, 4].map(PL), prof: P, tafel: PREISE(null) }); sag("„Ich habe 15 € dabei. Das reicht bestimmt.“"); await warte(3000); if (alt()) return;
  fluss(svg, { leute: [0, 1, 2, 3, 4].map(PL), prof: P, tafel: PREISE(6) }); sag("„23 €? Weniger Leute, weniger Geld!“"); await warte(3000); if (alt()) return;
  await gehen(5, 2, null); if (alt()) return;
  fluss(svg, { leute: [0, 1].map(PL), prof: { ...P, g: "erschrocken" }, tafel: PREISE(3) }); sag("„43 €? Es sind immer noch zu viele.“"); await warte(3000); if (alt()) return;
  await gehen(2, 0, null); if (alt()) return;
  fluss(svg, { prof: { ...P, g: "erschrocken" }, tafel: PREISE(1) }); sag("„123 €? Dann bin ich auch einer zu viel.“"); await warte(3200); if (alt()) return;
  sag(""); await zeit(700, u => fluss(svg, { prof: { x: 262 - 42 * u, y: 372 - 12 * Math.sin(u * 3.14) }, tafel: PREISE(1) })); if (alt()) return;
  schluss(0); await warte(600); if (alt()) return;
  await zeit(2300, u => schluss(u * u * (3 - 2 * u))); if (alt()) return;
  sag(ende); await zeit(1800, u => schluss(1 + .05 * Math.sin(u * 19) * (1 - u))); if (!alt()) { schluss(1, "?"); fertig(); }
}
function szeneFertig() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "Zehn Leute sitzen im großen Boot, auch Professor Daumen. Jeder zahlt 15 Euro. Das Boot hat abgelegt. Die Paddel liegen noch auf dem Steg." }));
  fluss(svg, { bx: 226, lang: 488, leute: Array.from({ length: 9 }, (_, i) => ({ x: 340 + i * 41, i, m: .92 })), prof: { x: 276, g: "stolz" }, tafel: PREISE(10), paddel: true });
  $("blase-ende").textContent = "„Genau 15 €. Jetzt fehlen nur noch die Paddel.“"; $("blase-ende").hidden = false;
}

/* ---------- 1 Das Boot ---------- */
$("leute").oninput = () => {
  const n = +$("leute").value, t = $("leute-text"), passt = n === 5, j = 60 / n;
  kleinesBoot($("b1"), n); $("leute").setAttribute("aria-valuetext", n === 1 ? "1 Person" : n + " Leute");
  t.classList.toggle("gut", passt);
  t.textContent = nb(passt ? "60 : 5 = 12. Bei 5 Leuten zahlt jeder genau 12 €. Je mehr Leute teilen, desto weniger zahlt jeder." : `60 : ${n} = ${j}. ${n === 1 ? "Eine Person allein zahlt" : "Jeder zahlt"} ${j} €. Das ist ${j > 12 ? "zu viel" : "weniger als 12 €"}.`);
  if (passt) fertigMit($("boot-1"));
};
$("leute").oninput();
beimZeigen["boot-1"] = einmal(filmBuehne($("boot-1"), szeneBoot));
kleinesBoot(Z("null"), 0);
wahl($("a-null"), { frage: "Was stimmt?", antworten: [
  ["60 : 0 = 0", false, "Probier es: 0 · 0 = 0. Es müssten aber 60 herauskommen."], ["60 : 0 = 60", false, "Probier es: 60 · 0 = 0. Es müssten aber 60 herauskommen."],
  ["60 : 0 geht nicht.", true, "Mal 0 ergibt immer 0, nie 60. Darum kann man durch 0 nicht teilen. In {60/x} darf x also nicht 0 sein. Man schreibt {x ≠ 0}. Das Zeichen ≠ heißt „ist nicht gleich“."]] });

/* ---------- 2 x unten ---------- */
/* Nach der Antwort: Das x wandert von unten links nach rechts neben die Zahl */
function xWandert(t = null) {
  const svg = Z("unten-1"), { add, ort } = glBild(svg, PREIS(90, X, 10), { h: 360 }); if (t === null) { svg.setAttribute("viewBox", "0 0 720 230"); return; }
  const y = 310; add(linie([60, 240], [660, 240], { stroke: "var(--linie)", "stroke-width": 4 })); [[ort[0], "90"], [ort[1], "="], [ort[2] - 45, "10"]].forEach(([x, s]) => add(gross(schrift([x, y], s), 60)));
  if (t > 1100) add(gross(schrift([ort[2] + 12, y], "·"), 60)); nameFliegt(add(gross(schrift([ort[2] + 50, y], X, "t-z"), 60)), t, 300, [ort[0], 133]);
}
xWandert();
wahl($("a-weg"), { frage: "Was tust du auf beiden Seiten der Gleichung, damit x nicht mehr unter dem Bruchstrich steht?", dann: () => bewegung(Z("unten-1"), 1700, xWandert, 92), antworten: [
  ["mal 10", false, "Links steht dann {90 · 10}, geteilt durch x. Das x ist immer noch unten. Wodurch wird links geteilt?"],
  ["mal x", true, "„Geteilt durch x“ und „mal x“ heben sich auf. Links bleibt 90, rechts steht 10 · x. Also ist x = 90 : 10 = 9. Es fahren 9 Leute mit."],
  ["minus x", false, "Links wird durch x geteilt. Minus hebt „geteilt“ nicht auf."]] });
glBild(Z("unten-2"), PREIS(84, X, 12));
heft("heft-1", [
  ["Schreib die Gleichung auf: Preis geteilt durch Leute ist, was jeder zahlt. Durch 0 darf man nicht teilen, also ist x nicht 0.", "84/x = 12", "· x"],
  ["Links wird durch x geteilt. Mal x hebt das auf. Rechts steht jetzt auch mal x.", "84 = 12 · x", ": 12"],
  ["x wird mal 12 genommen. Teile beide Seiten der Gleichung durch 12.", "7 = x"],
  ["Probe heißt: einsetzen und nachrechnen. Setz 7 für x in die erste Zeile ein. 84 : 7 ist 12. Es stimmt.", "84/7 = 12"]]);
glBild(Z("unten-3"), TEMPO(45, X, 3));
zahlFrage($("a-rad"), { frage: "Wie schnell fährst du im Schnitt?", einheit: "km/h", wert: 15, dann: () => glBild(Z("unten-3"), TEMPO(45, "15", 3)),
  ok: "{45/x = 3}. Beide Seiten der Gleichung mal x: {45 = 3 · x}. Dann durch 3: x = 15. Probe: 45 : 15 = 3.",
  fehler: [{ wert: 135, text: "Du hast 45 · 3 gerechnet. Mit 135 km/h fährt kein Rad. Nimm zuerst beide Seiten der Gleichung mal x." }, { wert: 42, text: "Du hast 3 abgezogen. Links steht aber „geteilt durch x“." }, { wert: 1 / 15, tol: .004, text: "Du hast 3 : 45 gerechnet. Nach „mal x“ steht da {45 = 3 · x}. Welche Zahl mal 3 ist 45?" }],
  sonst: "Hol zuerst das x nach oben: beide Seiten der Gleichung mal x.", hilfen: ["Links wird durch x geteilt. Nimm beide Seiten der Gleichung mal x.", "Jetzt steht da {45 = 3 · x}.", "Teile durch 3: 45 : 3 = 15."] });

/* ---------- 3 Zahlen unten ---------- */
function spruenge(t = null) { // oben in 3er-Sprüngen, unten in 4er-Sprüngen
  const add = neu(Z("nenner-1"), 260), P = n => 38 + n * 46, y = 130;
  const bogen = (a, w, s, k, matt) => { const m = (P(a) + P(a + w)) / 2; add(el("path", { d: `M${P(a) + 3} ${y - s * 26}Q${m} ${y - s * 104} ${P(a + w) - 3} ${y - s * 26}`, fill: "none", stroke: `var(--${k})`, "stroke-width": 6, "stroke-linecap": "round", ...(matt ? { opacity: .6, "stroke-dasharray": "3 13" } : {}) })); if (!a) add(schrift([m, y - s * 92], "+ " + w, "t-" + k)); };
  for (let a = 0; a < 12; a += 3) { const da = !a || t !== null && t > a / 3 * 500; if (da || a === 3) bogen(a, 3, 1, "klein", !da); }
  for (let a = 0; a < 12; a += 4) { const da = !a || t !== null && t > a / 4 * 660; if (da || a === 4) bogen(a, 4, -1, "gross", !da); }
  if (t !== null && t > 2100) add(el("circle", { cx: P(12), cy: y, r: 30, fill: "var(--z)", "fill-opacity": .18, stroke: "var(--z)", "stroke-width": 5 }));
  for (let n = 0; n <= 14; n++) add(schrift([P(n), y], String(n), n === 12 && t > 2100 ? "t-z" : ""));
}
spruenge();
zahlFrage($("a-haupt"), { frage: "Welche Zahl nach 0 treffen beide Reihen als erste?", einheit: "", wert: 12, dann: () => bewegung(Z("nenner-1"), 2400, spruenge, 92),
  ok: "3, 6, 9, 12 und 4, 8, 12. Durch 3 und durch 4 lässt sich 12 teilen. So eine Zahl für alle Nenner heißt <b>Hauptnenner</b>.",
  fehler: [{ wert: 7, text: "Du hast 3 + 4 gerechnet. Die 7 trifft aber keine der beiden Reihen: 3, 6, 9 … und 4, 8 …" }, { wert: 0, text: "Bei 0 starten beide. Gesucht ist die nächste gemeinsame Zahl." }, { wert: 24, text: "Die 24 treffen auch beide. Es gibt aber eine kleinere." }],
  sonst: "Zähl beide Reihen auf: 3, 6, 9 … und 4, 8 …", hilfen: ["Die obere Reihe trifft 3, 6, 9, 12.", "Die untere Reihe trifft 4, 8, 12.", "Beide treffen die 12."] });

/* Ein Weg (oder Zaun), x lang. Erst der p-te Teil, dann der q-te Teil, zusammen c. */
function weg(svg, p, q, c, { x = X, tage = ["Sa", "So"], einheit = "km", zaun = false } = {}) {
  const add = neu(svg, 330), L = 40, W = 640, a = W / p, b = W / q, y = 130, h = 56;
  if (zaun) for (let i = 0; i < 45; i++) { const xx = L + i * W / 45 + 1.5; add(el("path", { d: `M${xx} ${y + h + 6}V${y}l5.6-9l5.6 9V${y + h + 6}Z`, fill: xx < L + a - 3 ? "var(--klein)" : xx < L + a + b - 3 ? "var(--gross)" : "var(--papier)", "fill-opacity": xx < L + a + b - 3 ? .75 : 1, stroke: "var(--leise)", "stroke-width": 1.5 })); }
  else { add(el("rect", { x: L, y, width: W, height: h, rx: 8, fill: "var(--papier)", stroke: "var(--leise)", "stroke-width": 3, "stroke-dasharray": "9 7" })); [[L, a, "klein"], [L + a, b, "gross"]].forEach(([s, w, k]) => add(el("rect", { x: s, y, width: w, height: h, fill: `var(--${k})`, "fill-opacity": .3, stroke: `var(--${k})`, "stroke-width": 4 }))); }
  [[L + a / 2, p, tage[0], "klein"], [L + a + b / 2, q, tage[1], "gross"]].forEach(([m, n, t, k]) => {
    if (zaun) add(el("rect", { x: m - 32, y: y + 9, width: 64, height: 40, rx: 8, fill: "var(--papier)" })); add(schrift([m, y + h / 2 + 2], t, "t-" + k));
    add(linie([m - 17, 60], [m + 17, 60], { stroke: "var(--text)", "stroke-width": 3 })); add(gross(schrift([m, 38], X, "t-z"), 38)); add(gross(schrift([m, 86], n), 38)); });
  const klammer = (r, yy, t, k) => { add(linie([L, yy], [r, yy], { stroke: "var(--text)", "stroke-width": 3 })); for (const s of [L, r]) add(linie([s, yy - 9], [s, yy + 9], { stroke: "var(--text)", "stroke-width": 3 })); add(gross(schrift([(L + r) / 2, yy + 32], t, k), 38)); };
  klammer(L + a + b, 212, `${c} ${einheit}`, ""); klammer(L + W, 278, `${x} ${einheit}`, "t-z");
}
/* Die Gleichung, darunter dieselbe mal 12: Von jedem Glied führt ein Pfeil „· 12“ nach unten */
function malZwoelf(t) {
  const { add, ort } = glBild(Z("nenner-2"), [{ o: X, u: "3" }, "+", { o: X, u: "4" }, "=", { z: "7" }], { h: 330 }), y = 290; // Glieder bei 0, 2, 4
  [[0, "4x"], [2, "3x"], [4, "84"]].forEach(([i, s], j) => { const ab = 300 + j * 900, u = weich(t, ab, 500); if (t < ab) return;
    const m = ort[i]; add(linie([m, 175], [m, 175 + 70 * u], { stroke: "var(--klein)", "stroke-width": 5 })); if (u === 1) { add(el("path", { d: `M${m - 11} 233l11 13l11-13`, fill: "none", stroke: "var(--klein)", "stroke-width": 5, "stroke-linecap": "round" })); add(gross(schrift([m, y], s, i < 4 ? "t-z" : ""), 56)); } add(gross(schrift([m + 14, 208], "· 12", "t-klein", "start"), 34)); });
  if (t > 1700) add(gross(schrift([ort[1], y], "+"), 56)); if (t > 2600) add(gross(schrift([ort[3], y], "="), 56));
}
weg(Z("nenner-2"), 3, 4, 7);
zahlFrage($("a-glied"), { offen: true, frage: "Schritt 1 von 2: Aus {x/3} wird 4x. Wie viele x werden aus {x/4}, wenn du es mal 12 nimmst?", einheit: "x", wert: 3, ok: "12 : 4 = 3. Aus {x/4} wird 3x.",
  fehler: [{ wert: 48, text: "Du hast 12 · 4 gerechnet. x wird aber durch 4 geteilt und mal 12 genommen: 12 : 4." }, { wert: 4, text: "4x wird aus {x/3}. Bei {x/4} steht unten eine 4: Was ist 12 : 4?" }, { wert: 12, text: "Mal 12 stimmt. Geteilt durch 4 wird aber auch noch." }], sonst: "Mach es wie bei {x/3}: Dort war 12 : 3 = 4.",
  hilfen: ["x wird durch 4 geteilt und mal 12 genommen.", "Rechne 12 : 4.", "12 : 4 = 3. Es sind 3x."], dann: () => { schrittZwei(); inSicht($("a-glied2")); } });
const schrittZwei = () => wahl($("a-glied2"), { frage: "Schritt 2 von 2: Was steht da, wenn beide Seiten der Gleichung mal 12 genommen sind?", dann: () => bewegung(Z("nenner-2"), 2900, malZwoelf, 92), antworten: [
  ["{4x + 3x = 7}", false, "Die linke Seite ist jetzt 12-mal so viel, die rechte ist gleich geblieben. Dann stimmt die Gleichung nicht mehr."],
  ["{4x + 3x = 84}", true, "Jeder Teil wird mal 12 genommen, auch die 7: 7 · 12 = 84. Die Teile heißen <b>Glieder</b>. Jetzt ist 7x = 84, also x = 12. Der Weg ist 12 km lang."],
  ["{4x + 3x = 19}", false, "Rechts wurde 12 dazugezählt. Links wurde aber mal 12 genommen."]] });
weg(Z("nenner-3"), 2, 5, 14);
heft("heft-2", [
  ["Schreib die Gleichung auf. 2 und 5 passen beide in 10. Diese 10 heißt Hauptnenner.", "x/2 + x/5 = 14", "· 10"],
  ["Glied heißt jedes Stück zwischen +, − und =. Nimm jedes Glied mal 10: 10 : 2 = 5, 10 : 5 = 2, und auch die 14 mal 10.", "5x + 2x = 140"],
  ["Zähl die x zusammen: 5x und 2x sind 7x.", "7x = 140", ": 7"],
  ["Teile beide Seiten der Gleichung durch 7.", "x = 20"],
  ["Probe in der ersten Zeile: Die Hälfte von 20 ist 10, ein Fünftel ist 4. Zusammen 14. Es stimmt.", "10 + 4 = 14"]]);
weg(Z("nenner-4"), 2, 3, 15);
zahlFrage($("a-fluss"), { frage: "Wie lang ist der ganze Weg?", einheit: "km", wert: 18, dann: () => weg(Z("nenner-4"), 2, 3, 15, { x: "18" }),
  ok: "Mal 6: {3x + 2x = 90}. Also 5x = 90 und x = 18. Probe: 18 : 2 = 9 und 18 : 3 = 6. 9 + 6 = 15.",
  fehler: [{ wert: 3, text: "Der Weg muss länger als 15 km sein. Hast du die 15 auch mal 6 genommen?" }, { wert: 90, text: "15 · 6 = 90 stimmt. Links stehen aber 5x. Teile noch durch 5." }, { wert: 37.5, text: "Du hast die Nenner zusammengezählt. Nimm lieber jedes Glied mal 6." }, { wert: 75, text: "Du hast 15 · 5 gerechnet. Suche eine Zahl, die sich durch 2 und durch 3 teilen lässt." }, { wert: 30, text: "30 km wären es, wenn 15 km nur die Hälfte wären. In den 15 km steckt aber auch noch das Drittel." }],
  sonst: "Welche Zahl lässt sich durch 2 und durch 3 teilen? Nimm jedes Glied damit mal.", hilfen: ["2 und 3 passen beide in 6. Nimm jedes Glied mal 6.", "6 : 2 = 3 und 6 : 3 = 2. Rechts 15 · 6 = 90. Also {3x + 2x = 90}.", "5x = 90. Teile durch 5: 90 : 5 = 18."] });

/* ---------- 4 x und mehr ---------- */
glBild(Z("plus-1"), PAUSE(12, X, 1, 4));
heft("heft-3", [
  ["Schreib die Gleichung auf: Weg geteilt durch Tempo ist die Gehzeit. Dazu 1 Stunde Pause. x ist nicht 0.", "12/x + 1 = 4", "− 1"],
  ["Nimm zuerst die Pause weg, auf beiden Seiten der Gleichung. Dann steht der Bruch allein.", "12/x = 3", "· x"],
  ["Jetzt geht es wie vorher: mal x.", "12 = 3 · x", ": 3"],
  ["Teile beide Seiten der Gleichung durch 3.", "4 = x"],
  ["Probe in der ersten Zeile: 12 : 4 = 3, dazu 1 Stunde Pause, zusammen 4. Es stimmt.", "12/4 + 1 = 4"]]);
glBild(Z("plus-2"), PIZZA(24, X, 2, 8));
zahlFrage($("a-pizza"), { frage: "Wie viele Leute teilen sich die Pizza?", einheit: "Leute", wert: 4, dann: () => glBild(Z("plus-2"), PIZZA(24, "4", 2, 8)),
  ok: "Ohne Getränk zahlt jeder 8 − 2 = 6 €. Also {24/x = 6}, dann {24 = 6 · x} und x = 4. Probe: 24 : 4 = 6 und 6 + 2 = 8.",
  fehler: [{ wert: 3, text: "Du hast 24 : 8 gerechnet. In den 8 € steckt aber auch das Getränk." }, { wert: 6, text: "6 € zahlt jeder für die Pizza. Wie viele Leute sind es dann?" }, { wert: 2.4, text: "Du hast die 2 € dazugezählt. In den 8 € ist das Getränk schon drin, es muss weg." }],
  sonst: "Wie viel zahlt jeder nur für die Pizza, ohne Getränk?", hilfen: ["Nimm auf beiden Seiten der Gleichung 2 weg: {24/x = 6}.", "Beide Seiten der Gleichung mal x: {24 = 6 · x}.", "Teile durch 6: 24 : 6 = 4."] });

function tueten(t = null) { // nach der Antwort wandern die runden Kekse zusammen
  const add = neu(Z("klammer-1"), t === null ? 270 : 370);
  for (let i = 0; i < 3; i++) { const m = 130 + i * 230; add(el("path", { d: `M${m - 88} 40l11 14l11-14l11 14l11-14l11 14l11-14l11 14l11-14l11 14l11-14l11 14l11-14l11 14l11-14l11 14l11-14V250H${m - 88}Z`, fill: "#e9d3ae", stroke: "#8a5a20", "stroke-width": 4, "stroke-linejoin": "round" }));
    const e = add(gross(schrift([m, 110], "x"), 60)); e.style.fill = "#8a1660"; e.style.stroke = "#e9d3ae";
    for (let j = 0; j < 2; j++) { const u = t === null ? 0 : weich(t, 300 + i * 500, 700), zx = 400 + (i * 2 + j) * 52, x = m - 34 + j * 68, y = 196; if (u) add(el("circle", { cx: x, cy: y, r: 23, fill: "none", stroke: "#8a5a20", "stroke-width": 2, "stroke-dasharray": "5 5" })); keks(add, x + (zx - x) * u, y + (315 - y) * u); } }
  if (t !== null) { nameFliegt(add(gross(schrift([215, 318], "3x", "t-z"), 60)), t, 300, [130, 110]); if (t > 1900) add(gross(schrift([315, 318], "+"), 60)); }
}
const keks = (add, x, y) => { add(el("circle", { cx: x, cy: y, r: 23, fill: "#c98a3a", stroke: "#6b3f10", "stroke-width": 3 })); for (const [a, b] of [[-8, -7], [8, -4], [-3, 9], [10, 10]]) add(el("circle", { cx: x + a, cy: y + b, r: 3.5, fill: "#3a2a1f" })); };
tueten();
zahlFrage($("a-tuete"), { frage: "{3 · (x + 2) = 3x + ?} Welche Zahl gehört an die Stelle vom Fragezeichen?", einheit: "", wert: 6, dann: () => bewegung(Z("klammer-1"), 2500, tueten, 92),
  ok: "3-mal x sind 3x, und 3-mal 2 Kekse sind 6. Die 3 gilt für beides in der Klammer: {3 · (x + 2) = 3x + 6}.",
  fehler: [{ wert: 2, text: "2 Kekse kommen in einer Tüte zu den x dazu. Es sind aber 3 Tüten." }, { wert: 5, text: "Du hast 3 + 2 gerechnet. Zähl in allen 3 Tüten die Kekse, die zu den x dazukommen." }],
  sonst: "Wie viele Kekse kommen in allen 3 Tüten zu den x dazu?", hilfen: ["In jeder Tüte kommen 2 Kekse zu den x dazu.", "Es sind 3 Tüten.", "3 · 2 = 6."] });

/* Rezeptkarte und Krug. r: [Saft, Wasser], k: [Saft, Wasser schon da], x: Text für das Wasser, das dazukommt */
function krug(svg, r, k, x = X) {
  const add = neu(svg, 250), glas = (X0, y, f) => add(el("path", { d: `M${X0 - 17} ${y - 20}h34l-5 40h-24z`, fill: f, stroke: "var(--text)", "stroke-width": 3, "stroke-linejoin": "round" }));
  [[20, 300, "Rezept", r[0], [r[1]]], [345, 355, "am Ende im Krug", k[0], [k[1], x]]].forEach(([l, w, t, s, wa], i) => {
    add(el("rect", { x: l, y: 12, width: w, height: 226, rx: 12, fill: "none", stroke: "var(--linie)", "stroke-width": 4 })); add(schrift([l + w / 2, 46], t));
    glas(l + 42, 112, "#d9455f"); glas(l + 42, 186, "#a9d8f2"); add(gross(schrift([l + 78, 114], `${s} Saft`, "", "start"), 38));
    const e = add(gross(schrift([l + 78, 188], "", "", "start"), 38));
    if (i) { const a = el("tspan", {}, x); a.style.fill = "var(--z)"; e.append(a, el("tspan", {}, ` + ${wa[0]} Wasser`)); } else e.textContent = `${wa[0]} Wasser`;
  });
}
krug(Z("klammer-2"), [2, 5], [6, 3]);
heft("heft-4", [
  ["Saft nach oben, Wasser nach unten, links der Krug, rechts das Rezept. Im Krug sind am Ende x + 3 Becher Wasser, also nie 0.", "6/(x + 3) = 2/5"],
  ["Über Kreuz heißt: beide Seiten der Gleichung mal 5 und mal {(x + 3)}. Dann ist kein Bruch mehr da. Um x + 3 kommt eine Klammer, denn alles zusammen wird mal 2 genommen.", "6 · 5 = 2 · (x + 3)"],
  ["Die 2 gilt für x und für die 3: 2 · x und 2 · 3.", "30 = 2x + 6", "− 6"],
  ["Nimm auf beiden Seiten der Gleichung 6 weg.", "24 = 2x", ": 2"],
  ["Teile durch 2. Es fehlen noch 12 Becher Wasser.", "12 = x"],
  ["Probe: 12 + 3 sind 15 Becher Wasser. 6 zu 15 ist 3-mal das Rezept 2 zu 5. Es stimmt.", "6/15 = 2/5"]]);
krug(Z("klammer-3"), [2, 3], [8, 2]);
zahlFrage($("a-krug"), { frage: "Wie viele Becher Wasser musst du noch dazugießen?", einheit: "Becher", wert: 10, dann: () => krug(Z("klammer-3"), [2, 3], [8, 2], "10"),
  ok: "Über Kreuz: {24 = 2 · (x + 2)}, also {24 = 2x + 4}. Dann 20 = 2x und x = 10. Probe: 10 + 2 = 12, und 8 zu 12 ist 4-mal das Rezept 2 zu 3.",
  fehler: [{ wert: 12, text: "12 Becher Wasser sind es am Ende. 2 davon sind schon im Krug." }, { wert: 11, text: "Die 2 vor der Klammer gilt für beides in der Klammer: {2 · (x + 2) = 2x + 4}." }, { wert: 14, text: "4 muss weg, nicht dazu: {24 = 2x + 4}. Nimm auf beiden Seiten der Gleichung 4 weg." }, { wert: 20, text: "20 = 2x stimmt. Teile noch durch 2." }],
  sonst: "Nimm über Kreuz mal und setz um x + 2 eine Klammer.", hilfen: ["Über Kreuz: {8 · 3 = 2 · (x + 2)}.", "Klammer auflösen: {24 = 2x + 4}.", "Nimm 4 weg: 20 = 2x. Teile durch 2: x = 10."] });

/* ---------- 5 Verboten ---------- */
function verboten(zeig = false) {
  const add = neu(Z("verbot-1"), 330), B = (m, y, o, u, px, k = "") => { const w = Math.max(String(u).length, 2) * px * .28 + 6; add(linie([m - w, y], [m + w, y], { stroke: "var(--text)", "stroke-width": 4 })); add(gross(schrift([m, y - px * .62], o), px)); add(gross(schrift([m, y + px * .72], u, k), px)); };
  B(150, 165, "12", "x − 3", 60, "t-z"); add(linie([300, 30], [300, 300], { stroke: "var(--linie)", "stroke-width": 4 }));
  [["x = 6", "12 : 3 = 4", ""], ["x = 5", "12 : 2 = 6", ""], [zeig ? "x = 3" : "x = ?", zeig ? "12 : 0" : "verboten", "t-z"]].forEach(([a, b, k], i) => { const y = 65 + i * 100; add(gross(schrift([335, y], a, k, "start"), 38)); add(gross(schrift([480, y], b, k, "start"), 38)); });
  if (zeig) add(linie([474, 280], [604, 250], { stroke: "var(--z)", "stroke-width": 6 }));
}
verboten();
zahlFrage($("a-verbot"), { frage: "Welche Zahl darfst du für x nicht einsetzen?", einheit: "", wert: 3, dann: () => verboten(true),
  ok: "3 − 3 = 0, und durch 0 kann man nicht teilen. Man schreibt {x ≠ 3}. Alle anderen Zahlen sind erlaubt. <br><small>Alle erlaubten Zahlen zusammen heißen <b>Definitionsmenge</b>.</small>",
  fehler: [{ wert: 0, text: "0 ist hier erlaubt: 0 − 3 = −3, und durch −3 kann man teilen. Unten muss 0 herauskommen." }, { wert: -3, text: "−3 − 3 = −6. Das ist nicht 0. Welche Zahl minus 3 ist 0?" }],
  sonst: "Setz deine Zahl für x ein. Kommt bei x − 3 wirklich 0 heraus?", hilfen: ["Unten darf nicht 0 herauskommen.", "Für welche Zahl ist x − 3 = 0?", "3 − 3 = 0. Also ist 3 verboten."] });
glBild(Z("verbot-2"), [{ o: "2x", u: "x − 4" }, "=", { o: "8", u: "x − 4" }]);
heft("heft-5", [["In dieser Gleichung sind beide Nenner gleich.", "2x/(x − 4) = 8/(x − 4)", "· (x − 4)"], ["Mal {(x − 4)} hebt die Nenner auf.", "2x = 8", ": 2"], ["Teile beide Seiten der Gleichung durch 2.", "x = 4"]]);
wahl($("a-schein"), { frage: "Stimmt x = 4?", dann: () => glBild(Z("verbot-2"), [{ o: "8", u: "0", k: "t-z" }, "=", { o: "8", u: "0", k: "t-z" }]), antworten: [
  ["Ja, x = 4 ist die Lösung.", false, "Setz 4 ein und rechne den Nenner aus: 4 − 4. Was steht dann unter dem Bruchstrich?"],
  ["Nein, die Lösung ist x = 0.", false, "Setz 0 ein: Links steht dann 0 : (−4), das ist 0. Rechts steht 8 : (−4), das ist −2. Das ist nicht gleich."],
  ["Nein, die Gleichung hat keine Lösung.", true, "4 − 4 = 0. Unten steht dann 0, also ist 4 verboten. Eine andere Zahl kam nicht heraus. Die Gleichung hat <b>keine Lösung</b>. Darum gehört die Probe immer dazu."]] });

/* ---------- 6 Im Alltag ---------- */
function laden(svg, x = X) {
  const add = neu(svg, 250), L = 40, a = 100, W = 640;
  [[L, a, "klein"], [L + a, W - a, "gross"]].forEach(([s, w, k]) => add(el("rect", { x: s, y: 86, width: w, height: 66, fill: `var(--${k})`, "fill-opacity": .25, stroke: `var(--${k})`, "stroke-width": 4 })));
  add(schrift([L, 30], "verbinden", "t-klein", "start")); add(schrift([L + a + 270, 62], `240 MB, ${x} MB pro Sekunde`, "t-gross")); add(gross(schrift([L + a / 2, 121], "5 s", "t-klein"), 38)); add(gross(schrift([L + a + (W - a) / 2, 121], "laden", "t-gross"), 38));
  add(linie([L, 184], [L + W, 184], { stroke: "var(--text)", "stroke-width": 3 })); for (const s of [L, L + W]) add(linie([s, 175], [s, 193], { stroke: "var(--text)", "stroke-width": 3 })); add(gross(schrift([360, 218], "zusammen 35 s"), 38));
}
laden(Z("alltag"));
wahl($("a-laden"), { frage: "Welche Gleichung passt?", dann: () => laden(Z("alltag"), "8"), antworten: [
  ["{x/240 + 5 = 35}", false, "Hier wird das Tempo durch die Menge geteilt. Die Ladezeit ist Menge geteilt durch Tempo: Bei 10 MB pro Sekunde wären es 240 : 10 = 24 Sekunden."],
  ["{240/x + 5 = 35}", true, "Ladezeit plus 5 Sekunden sind 35 Sekunden. Ohne die 5 bleibt {240/x = 30}, also {240 = 30 · x} und x = 8. Das Handy lädt 8 MB pro Sekunde. Probe: 240 : 8 = 30 und 30 + 5 = 35."],
  ["{240/(x + 5) = 35}", false, "Hier kommt die 5 zum Tempo x dazu. Die 5 sind aber Sekunden, sie gehören zur Zeit."]] });

/* ---------- 7 Üben ---------- */
const zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const PLAN = ["unten", "nenner", "rueck", "plus", "klammer"];
/* Jede Aufgabe: text, frage, x (Lösung), malen(x), hilfen (letzte = Lösung), fehler [[Wert, Text]], dazu schritt: { frage, wert, hilfen, fehler, dann } für die geführten */
function stelle(art) {
  if (art === "unten" || art === "komma") {
    const rad = art === "komma" || Math.random() < .5; let x, b, text, einheit, frage;
    if (art === "komma") { [x, b] = wuerfel([[4.5, 4], [3.5, 4], [4.5, 2], [5.5, 2], [5.5, 4], [3.5, 2]]); text = `Eine Wanderung ist ${x * b} km lang und dauert ${b} Stunden. x ist das Tempo in km/h. Das Ergebnis ist eine Kommazahl.`; }
    else if (rad) { x = wuerfel([12, 14, 15, 16, 18, 20]); b = zf(2, 5); text = `Eine Radtour ist ${x * b} km lang und dauert ${b} Stunden. x ist das Tempo in km/h.`; }
    else { x = zf(4, 9); do b = zf(6, 15); while (b === x); text = `${wuerfel(["Ein Kleinbus", "Ein Geschenk", "Ein Ballspielplatz"])} kostet ${x * b} € für alle zusammen. Jeder zahlt ${b} €. x ist die Zahl der Leute.`; }
    [einheit, frage] = rad ? ["km/h", "Wie groß ist das Tempo x?"] : ["Leute", "Wie viele Leute sind es?"]; const a = x * b, form = rad ? TEMPO : PREIS;
    return { x, einheit, frage, text, malen: v => glBild($("s7"), form(a, v ?? X, b)), hilfen: [`Beide Seiten der Gleichung mal x: {${a} = ${b} · x}.`, `Teile durch ${b}: ${a} : ${b} = ${zahl(x)}.`], probe: `${a} : ${zahl(x)} = ${b}`,
      fehler: [[a * b, `Du hast ${a} · ${b} gerechnet. Nach „mal x“ steht da {${a} = ${b} · x}. Welche Zahl mal ${b} ist ${a}?`], [a - b, "Du hast abgezogen. Links steht aber „geteilt durch x“."], [b / a, `Hier ist etwas vertauscht. Teile ${a} durch ${b}.`]],
      schritt: { frage: "Nimm beide Seiten der Gleichung mal x. Was steht dann da?", steht: `${a} = ${b} · x`, antworten: [[`{${a} · x = ${b}}`, false, `Links wird durch x geteilt. Mal x hebt das auf, links bleibt nur ${a}. Und was passiert rechts?`], [`{${a} = ${b} · x}`, true], [`{${a} = ${b}}`, false, "Links stimmt es. Rechts musst du aber auch mal x nehmen."]] } };
  }
  if (art === "nenner") {
    const [p, q, h] = wuerfel([[2, 3, 6], [2, 5, 10], [3, 4, 12], [2, 4, 4], [3, 6, 6], [3, 5, 15], [4, 6, 12]]), k = zf(h < 7 ? 2 : 1, h < 7 ? 6 : 3), s = h / p + h / q, x = h * k, c = s * k, N = c * h, wo = wuerfel(["Ein Radweg", "Ein Wanderweg", "Ein Uferweg"]), teil = n => n === 2 ? "die Hälfte" : `ein ${{ 3: "Drittel", 4: "Viertel", 5: "Fünftel", 6: "Sechstel" }[n]}`;
    return { x, einheit: "km", frage: "Wie lang ist der ganze Weg?", text: `${wo} ist x km lang. Am Samstag schaffst du ${teil(p)}, am Sonntag ${teil(q)}. Zusammen sind das ${c} km. {x/${p} + x/${q} = ${c}}`, malen: v => weg($("s7"), p, q, c, { x: v ?? X }),
      hilfen: [`${p} und ${q} passen beide in ${h}. Nimm jedes Glied mal ${h}.`, `Dann steht da {${h / p}x + ${h / q}x = ${N}}.`, `Zusammen: ${s}x = ${N}. Teile durch ${s}: ${N} : ${s} = ${x}.`], probe: `${x / p} + ${x / q} = ${c}`,
      fehler: [[c / s, `So kurz kann der Weg nicht sein, denn ${c} km hast du schon geschafft. Hast du die ${c} auch mal ${h} genommen?`], [N, `${c} · ${h} = ${N} stimmt. Links stehen aber ${s}x. Teile noch durch ${s}.`], [c * (p + q) / 2, "Du hast die Nenner zusammengezählt. Nimm lieber jedes Glied mal den Hauptnenner."], [c * (p + q), `Du hast mal ${p + q} genommen. Suche eine Zahl, die sich durch ${p} und durch ${q} teilen lässt.`]],
      schritt: { frage: `Der Hauptnenner ist ${h}. Nimm jedes Glied mal ${h}. Welche Zahl steht dann rechts?`, wert: N, steht: `${h / p}x + ${h / q}x = ${N}`, ok: `${c} · ${h} = ${N}. Links steht {${h / p}x + ${h / q}x}.`, hilfen: [`Rechts steht ${c}. Auch diese Zahl wird mal ${h} genommen.`, `${c} · ${h} = ${N}.`], fehler: [[c, `Auch die ${c} musst du mal ${h} nehmen, sonst stimmt die Gleichung nicht mehr.`], [c + h, "Du hast dazugezählt. Hier wird malgenommen."]] } };
  }
  if (art === "rueck") {
    const x = zf(3, 6), c = zf(2, 3); let d; do d = zf(4, 8); while (d === x); const b = c + d, a = d * x;
    return { x: a, einheit: "€", frage: "Wie viel kostet die Pizza für alle zusammen?", text: `Diesmal kennst du x schon: Es sind ${x} Leute. Jeder zahlt ${b} €, davon ${c} € für sein Getränk. Der Rest ist für die Pizza. Gesucht ist die Zahl über dem Bruchstrich.`, malen: v => glBild($("s7"), PIZZA(v ?? "?", x, c, b)),
      hilfen: [`Ohne Getränk zahlt jeder ${b} − ${c} = ${d} €. Also {?/${x} = ${d}}.`, `Das Gegenteil von „geteilt durch ${x}“ ist „mal ${x}“.`, `${d} · ${x} = ${a}.`], probe: `${a} : ${x} + ${c} = ${b}`,
      fehler: [[b * x, `In den ${b} € steckt auch das Getränk. Zieh es zuerst ab.`], [d, `${d} € zahlt jeder für die Pizza. Es sind aber ${x} Leute.`], [(b + c) * x, `In den ${b} € ist das Getränk schon drin. Es muss weg, nicht dazu.`], [b * x - c, `Jeder hat ein Getränk, nicht nur einer. Zieh die ${c} € zuerst ab.`]] };
  }
  if (art === "plus") {
    const rad = Math.random() < .5, c = rad ? 1 : zf(2, 3); let x, d; if (rad) { x = wuerfel([12, 15, 16, 18, 20]); d = zf(2, 4); } else { x = zf(3, 7); do d = zf(4, 7); while (d === x); } const b = c + d, a = x * d;
    return { x, einheit: rad ? "km/h" : "Leute", frage: rad ? "Wie groß ist das Tempo x beim Fahren?" : "Wie viele Leute teilen sich die Pizza?", text: rad ? `Eine Radtour ist ${a} km lang. Dazu kommt 1 Stunde Pause. Alles zusammen dauert ${b} Stunden. x ist das Tempo beim Fahren in km/h.` : `Eine riesige Pizza kostet ${a} € für alle zusammen. Dazu nimmt jeder ein Getränk für ${c} €. Jeder zahlt ${b} €. x ist die Zahl der Leute.`, malen: v => glBild($("s7"), (rad ? PAUSE : PIZZA)(a, v ?? X, c, b)),
      hilfen: [`Nimm auf beiden Seiten der Gleichung ${c} weg: {${a}/x = ${d}}.`, `Beide Seiten der Gleichung mal x: {${a} = ${d} · x}.`, `Teile durch ${d}: ${a} : ${d} = ${x}.`], probe: `${a} : ${x} + ${c} = ${b}`,
      fehler: [[a / b, `Du hast ${a} : ${b} gerechnet. In der ${b} steckt aber noch die ${c}. Nimm sie zuerst weg.`], [d, `${d} ist der Wert vom ganzen Bruch. Gesucht ist x: Welche Zahl mal ${d} ist ${a}?`], [a / (b + c), `Die ${c} muss weg, nicht dazu.`], [a * d, `Nach „mal x“ steht da {${a} = ${d} · x}. Jetzt teilen, nicht malnehmen.`]] };
  }
  const [p, q] = wuerfel([[2, 3], [2, 5], [3, 4], [3, 5], [2, 7]]), n = zf(2, 4), w = zf(1, 4), P = p * n, x = q * n - w, N = P * q; // klammer
  return { x, einheit: "Becher", frage: "Wie viele Becher Wasser musst du noch dazugießen?", text: `Rezept: ${p} Becher Saft auf ${q} Becher Wasser. Im Krug sind schon ${P} Becher Saft und ${w} Becher Wasser. x Becher Wasser gießt du noch dazu. Es soll schmecken wie im Rezept. {${P}/(x + ${w}) = ${p}/${q}}`, malen: v => krug($("s7"), [p, q], [P, w], v ?? X),
    hilfen: [`Über Kreuz: {${P} · ${q} = ${p} · (x + ${w})}.`, `Klammer auflösen: {${N} = ${p}x + ${p * w}}.`, `Nimm ${p * w} weg: ${N - p * w} = ${p}x. Teile durch ${p}: x = ${x}.`], probe: `${x} + ${w} = ${q * n}, und ${P} zu ${q * n} ist ${n}-mal das Rezept`,
    fehler: [[x + w, `${x + w} Becher Wasser sind es am Ende. ${w} davon ${w === 1 ? "ist" : "sind"} schon im Krug.`], [(N - w) / p, `Die ${p} vor der Klammer gilt für x und auch für die ${w}.`], [N - p * w, `${N - p * w} = ${p}x stimmt. Teile noch durch ${p}.`], [q * n + w, `${p * w} muss weg, nicht dazu.`]] };
}
/* Nur Irrwege, die nicht zufällig richtig sind und nicht doppelt vorkommen */
const irrwege = (liste, x) => liste.filter(([w], i) => w > 0 && Math.abs(w - x) > .02 && !liste.slice(0, i).some(([v]) => Math.abs(v - w) < .02)).map(([wert, text]) => ({ wert, text, tol: .01 }));
let richtig = 0, nr = 0, fig = null;
function ueben() {
  const art = PLAN[nr] || wuerfel([...PLAN, ...(nr > 5 ? ["komma"] : [])]), gefuehrt = nr < 2, vorher = fig?.x; nr++;
  do fig = { ...stelle(art), nun: 0 }; while (fig.x === vorher || gefuehrt && fig.schritt.wert === fig.x);
  const f = fig, z = zahl(f.x), ziel = $("a-ueben");
  f.malen(); $("s7").setAttribute("aria-label", f.text.replace(/\{.*?\}/g, "") + " " + f.frage); $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").innerHTML = T(f.text.replace(/ (\{[^{}]+\})$/, '<br><b>$1</b>'));
  const fertigDann = (alle, stufe) => {
    f.malen(z);
    if (stufe >= alle) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  };
  const lang = () => { const hilfen = f.nun ? f.hilfen.slice(-1) : f.hilfen; if (f.nun && hilfen.length < 2) hilfen.unshift("Bring die Zahl vor dem x weg. Sie wird malgenommen, also teilst du.");
    zahlFrage(ziel, { offen: true, frage: (f.nun ? "Schritt 2 von 2: " : "") + f.frage, einheit: f.einheit, wert: f.x, tol: .004, ok: `${f.hilfen.join(" ")} Probe: ${f.probe}.`, hilfen, fehler: irrwege(f.fehler, f.x), sonst: f.nun ? hilfen[0] : f.hilfen[0], dann: (_, stufe) => fertigDann(hilfen.length, stufe) }); };
  if (!gefuehrt) return lang();
  f.nun = 1; const s = f.schritt;
  const zwei = () => { f.nun = 2; $("ueb-gegeben").insertAdjacentHTML("beforeend", T(`<br><strong>Richtig.</strong> Jetzt steht da: <b>{${s.steht}}</b>`)); lang(); ziel.querySelector("input").focus({ preventScroll: true }); };
  if (s.antworten) { // auswahl() aus kurs.js würde die Seite schon als fertig zählen
    ziel.innerHTML = `<div class="aufgabe"><p>Schritt 1 von 2: ${T(s.frage)}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`; const aus = ziel.querySelector(".antwort");
    for (const [t, stimmt, r] of s.antworten) { const b = document.createElement("button"); b.type = "button"; b.innerHTML = T(t); b.onclick = () => { if (stimmt) return zwei(); aus.className = "antwort hinweis"; aus.innerHTML = `<p>${T(r)}</p>`; inSicht(aus); }; ziel.querySelector(".auswahl").append(b); }
    return;
  }
  zahlFrage(ziel, { offen: true, einheit: "", wert: s.wert, auch: f.x, tol: .004, frage: "Schritt 1 von 2: " + s.frage, ok: `${s.ok} ${f.hilfen[f.hilfen.length - 1]} Probe: ${f.probe}.`, hilfen: s.hilfen, fehler: irrwege(s.fehler, s.wert).filter(e => e.wert !== f.x), sonst: s.hilfen[0],
    dann: () => {
      if (nahe(lies(ziel.querySelector("input").value), f.x, .006)) return fertigDann(1, 0); // gleich das Endergebnis eingetippt
      zwei();
    } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.nun === 1 ? fig.schritt.wert : fig.x; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn ---------- */
const ZAUN = x => ({ zaun: true, einheit: "m", tage: ["Mo", "Di"], x });
weg(Z("erwisch-1"), 3, 5, 16, ZAUN(X)); weg(Z("erwisch-2"), 3, 5, 16, ZAUN(X));
const ZEILEN = [["Ein Drittel und ein Fünftel sind zusammen 16 m: {x/3 + x/5 = 16}", "Diese Zeile stimmt. Sie sagt genau, was gestrichen ist."], ["Ich nehme mal 15: {5x + 3x = 16}", null], ["5x und 3x sind 8x: {8x = 16}", "Hier hat er mit der Zeile davor richtig weitergerechnet. Aber schon vorher stimmt etwas nicht."], ["Ich teile durch 8: {x = 2}. Der Zaun ist 2 m lang.", "2 m ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]];
erwisch(ZEILEN, { tipp: "Prüf bei jedem Glied, ob er es mal 15 genommen hat.", ok: T("Er hat die Brüche mal 15 genommen, aber die 16 vergessen. Richtig ist {5x + 3x = 240}.") });
// kurs.js schreibt die Zeilen als reinen Text, hier werden daraus Brüche mit Bruchstrich, auch nach dem Antippen
$("zeilen").querySelectorAll("button").forEach((b, i) => { const s = () => { b.innerHTML = `${b.classList.contains("falsch") ? "✗ " : ""}${i + 1}. ${T(ZEILEN[i][0])}`; }; s(); b.addEventListener("click", s); });
zahlFrage($("a-zaun"), { frage: "So lang ist der ganze Zaun:", einheit: "m", wert: 30, dann: () => weg(Z("erwisch-2"), 3, 5, 16, ZAUN("30")),
  ok: "Mal 15: {5x + 3x = 240}, also 8x = 240 und x = 30. Probe: 30 : 3 = 10 und 30 : 5 = 6. 10 + 6 = 16.",
  fehler: [{ wert: 2, text: "Das ist sein Ergebnis. Nimm auch die 16 mal 15." }, { wert: 240, text: "16 · 15 = 240 stimmt. Links stehen aber 8x. Teile noch durch 8." }, { wert: 64, text: "Du hast die Nenner zusammengezählt. Nimm lieber jedes Glied mal 15." }, { wert: 48, text: "48 m wären es, wenn 16 m nur das Drittel vom Montag wären. In den 16 m steckt aber auch der Dienstag." }],
  sonst: "3 und 5 passen beide in 15. Nimm jedes Glied mal 15.", hilfen: ["3 und 5 passen beide in 15. Nimm jedes Glied mal 15, auch die 16.", "16 · 15 = 240. Also {5x + 3x = 240}, das sind 8x = 240.", "Teile durch 8: 240 : 8 = 30."] });

const boot = x => fluss(Z("boot"), x ? { bx: 226, lang: 488, leute: Array.from({ length: 9 }, (_, i) => ({ x: 340 + i * 41, i, m: .92 })), prof: { x: 276, g: "stolz" }, tafel: PREISE(10) } : { bx: 350, spagat: [165, 385], tafel: [...PREISE(null), "x Leute: jeder 15 €"] });
boot();
zahlFrage($("a-boot"), { frage: "Wie viele Leute müssen im Boot sein, damit jeder genau 15 € zahlt?", einheit: "Leute", wert: 10, dann: () => boot(true),
  ok: "{120/x + 3 = 15}. Ohne Weste: {120/x = 12}. Mal x: {120 = 12 · x}, also x = 10. Probe: 120 : 10 = 12 und 12 + 3 = 15. Die anderen ziehen das Boot heran, der Professor sitzt wieder drin.",
  fehler: [{ wert: 8, text: "Du hast 120 : 15 gerechnet. In den 15 € steckt aber auch die Weste." }, { wert: 12, text: "12 € zahlt jeder für das Boot. Wie viele Leute sind es dann?" }, { wert: 9, text: "Hast du den Professor weggelassen? Er sitzt auch im Boot und zahlt mit." }, { wert: 6.67, text: "Du hast die 3 € dazugezählt. In den 15 € ist die Weste schon drin, sie muss weg." }],
  sonst: "Wie viel darf jeder nur für das Boot zahlen, ohne Weste?", hilfen: ["Boot geteilt durch Leute, dazu die Weste: {120/x + 3 = 15}.", "Nimm auf beiden Seiten der Gleichung 3 weg: {120/x = 12}. Dann mal x: {120 = 12 · x}.", "Teile durch 12: 120 : 12 = 10."] });
szeneFertig();
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-fluss", { seite: "links" });
nachAntwort("a-pizza", { satz: "„Allein hätte ich 26 € bezahlt. Und die ganze Pizza gehabt.“" });
nachAntwort("a-zaun", { gesicht: "verlegen", satz: "„Ein Zaun mit 2 m. Und 16 m davon waren schon gestrichen.“" });
starten();

"use strict";
/* Lektion Parabeln: Wurfmaschine und Koordinatensystem. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js.
   Farben durchgehend: d lila, e orange, Kurve blau. */
const OR = "var(--klein)", LI = "var(--z)", BL = "var(--gross)", GR = "var(--gut)", TX = "var(--text)";
const gross = (p, t, kl = "", anker = "middle", px = 38) => { const e = schrift(p, t, kl, anker); e.style.fontSize = px + "px"; return e; };
const nw = t => `<span class="nowrap">${t}</span>`, mi = n => zahl(n);
/* Gleichungen schreiben: kl(3) = (x − 3)², kl(−2) = (x + 2)², pm(−4) = „ − 4“ */
const pm = n => n > 0 ? ` + ${n}` : n < 0 ? ` − ${-n}` : "";
const kl = d => d ? `(x${pm(-d)})²` : "x²";
const gl = (d, e, vor = "") => `y = ${vor}${kl(d)}${pm(e)}`;

/* ---------- Koordinatensystem ----------
   x: [von, bis], y: [von, bis], beide Achsen mit gleich großen Kästchen. u: größte Kästchenbreite.
   kurven: [{ d, e, a, farbe, strich, von, bis, name: [Text, x, dx, dy] }], punkte: [[x, y, Text, Farbe, dx, dy]],
   achse: x der Symmetrieachse, wege: [[x1, y1, x2, y2, Text, Farbklasse]] mit Pfeil, marke: angetippter Punkt, vor/nach: eigene Zeichnung. */
function koord(svg, o) {
  const [x0, x1] = o.x, [y0, y1] = o.y, li = x0 < 0 ? 26 : 64, re = 58, ob = 58, un = y0 < 0 ? 26 : 56;
  const u = Math.min((720 - li - re) / (x1 - x0), o.u || 88), X0 = li + (720 - li - re - u * (x1 - x0)) / 2 - x0 * u, Y0 = ob + y1 * u, H = ob + (y1 - y0) * u + un, P = (a, b) => [X0 + a * u, Y0 - b * u];
  svg.setAttribute("viewBox", `0 0 720 ${H.toFixed(0)}`); svg.replaceChildren(); svg._k = { X0, Y0, u, x0, x1, y0, y1 };
  const add = e => (svg.append(e), e), gi = { stroke: "var(--linie)", "stroke-width": 2 };
  for (let i = x0; i <= x1; i++) add(linie(P(i, y0), P(i, y1), gi));
  if (!o.skizze) for (let j = y0; j <= y1; j++) add(linie(P(x0, j), P(x1, j), gi));
  o.vor?.(add, P);
  const a = { stroke: TX, "stroke-width": 4 }, xe = P(x1, 0)[0], ye = P(0, y1)[1];
  add(linie(P(x0, 0), [xe + 24, Y0], a)); add(linie(P(0, y0), [X0, ye - 20], a));
  add(el("path", { d: `M${xe + 36} ${Y0}l-18 -10v20zM${X0} ${ye - 32}l-10 18h20z`, fill: TX }));
  add(schrift([xe + 42, Y0 + 30], "x")); add(schrift([X0 + 26, 24], "y"));
  if (o.achse != null) { add(linie(P(o.achse, y0), P(o.achse, y1), { stroke: GR, "stroke-width": 5, "stroke-dasharray": "14 12" })); }
  for (const k of o.kurven || []) {
    const { d = 0, e = 0, a: w = 1, farbe = BL } = k, grenze = w > 0 ? y1 + .3 : y0 - .3, r = Math.sqrt(Math.max(0, (grenze - e) / w)), l = Math.max(x0 - .3, d - r, k.von ?? -99), z = Math.min(x1 + .3, d + r, k.bis ?? 99), q = [];
    for (let i = 0; i <= 90; i++) { const x = l + (z - l) * i / 90; q.push(P(x, w * (x - d) ** 2 + e)); }
    add(el("polyline", { points: punkte(q), fill: "none", stroke: farbe, "stroke-width": k.breite || (k.strich ? 9 : 6), "stroke-linecap": "round", "stroke-linejoin": "round", ...(k.strich ? { "stroke-dasharray": "2 16" } : {}) }));
  }
  for (const [ax, ay, bx, by, t, k = "t-klein"] of o.wege || []) {
    const A = P(ax, ay), B = P(bx, by), f = k === "t-z" ? LI : k === "t-klein" ? OR : TX, s = { stroke: f, "stroke-width": 7 }, w = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
    add(linie(A, B, s)); add(el("path", { d: "M0 0l-20 -12v24z", fill: f, transform: `translate(${B[0]} ${B[1]}) rotate(${w})` }));
    if (t) add(ay === by ? schrift([(A[0] + B[0]) / 2, A[1] + 28], t, k) : schrift([B[0] + (bx < (o.mitte ?? -99) ? -16 : 16), (A[1] + B[1]) / 2], t, k, bx < (o.mitte ?? -99) ? "end" : "start"));
  }
  for (let i = x0; i <= x1; i++) if (i) add(schrift([P(i, 0)[0], Y0 + (o.zahlenOben ? -26 : 28)], mi(i)));
  if (!o.skizze) for (let j = y0; j <= y1; j++) if (j) add(schrift([X0 + (o.zahlenRechts ? 14 : -14), P(0, j)[1] + 2], mi(j), "", o.zahlenRechts ? "start" : "end"));
  add(schrift([X0 + (o.zahlenRechts ? 14 : -14), Y0 + 28], "0", "", o.zahlenRechts ? "start" : "end"));
  if (o.marke) { const [x, y] = o.marke, s = { stroke: LI, "stroke-width": 5, "stroke-dasharray": "3 11" }; add(linie(P(x, 0), P(x, y), s)); add(linie(P(0, y), P(x, y), s)); add(el("circle", { cx: P(x, y)[0], cy: P(x, y)[1], r: 14, fill: LI })); }
  for (const [x, y, t, f = TX, dx = 20, dy = 26] of o.punkte || []) { add(el("circle", { cx: P(x, y)[0], cy: P(x, y)[1], r: 11, fill: f })); if (t) { const e = schrift([P(x, y)[0] + dx, P(x, y)[1] + dy], t, "", dx < 0 ? "end" : dx ? "start" : "middle"); e.style.fill = f; add(e); } }
  o.nach?.(add, P);
}
/* ---------- Bewegung nach der Antwort ----------
   zeichne(t) malt das ganze Bild zur Zeit t in ms, bei t = ms steht das Endbild. Ein Knopf im Bild wiederholt. Wer keine Bewegung will, sieht gleich das Endbild. */
const laeufe = new Map(), halt = svg => laeufe.set(svg, (laeufe.get(svg) || 0) + 1);
function nochmal(svg, f) {
  const r = svg.closest(".rahmen"); let b = r.querySelector(".wieder");
  if (!b) { r.classList.add("mit-ecke"); r.insertAdjacentHTML("beforeend", `<div class="ecke wieder"><button type="button" class="rund" aria-label="Bewegung noch mal ansehen" title="Noch mal ansehen">${symbol("arrow-clockwise")}</button></div>`); b = r.querySelector(".wieder"); }
  b.hidden = ruhig; b.firstChild.onclick = f;
}
function bewegung(svg, ms, zeichne) {
  const los = () => { halt(svg); const n = laeufe.get(svg); if (ruhig) return zeichne(ms); zeichne(0);
    const t0 = performance.now();
    (function s(t) { if (laeufe.get(svg) !== n) return; const z = Math.min(Math.max(t - t0, 0), ms); zeichne(z); if (z < ms) requestAnimationFrame(s); })(t0); };
  if (svg.closest("[data-aufgabe]")) svg.closest(".rahmen").classList.add("klebt"); // bleibt oben stehen, während man die Rückmeldung liest
  if (!svg.closest(".wechsel")) nochmal(svg, los); los(); // auf der ersten Seite wiederholt der Film
}
const stufe = (t, a, b) => { const u = Math.min(Math.max((t - a) / (b - a), 0), 1); return u * u * (3 - 2 * u); }; // 0 vor a, 1 nach b, dazwischen weich
const blink = (t, a) => t > a && t < a + 900 ? Math.abs(Math.sin((t - a) / 900 * Math.PI * 2)) : 0;
/* Name fliegt aus der Bildmitte an sein Ding. ziel in Bildpunkten, u = 0 … 1 */
function name(add, svg, text, ziel, u, farbe = TX, anker = "start", px) {
  if (!u) return; const k = svg._k, m = [(k ? k.X0 + (k.x0 + k.x1) / 2 * k.u : 360), (k ? k.Y0 - (k.y0 + k.y1) / 2 * k.u : 150)], e = schrift([m[0] + (ziel[0] - m[0]) * u, m[1] + (ziel[1] - m[1]) * u], text, "", anker);
  e.style.fill = farbe; if (px) e.style.fontSize = px + "px"; e.style.opacity = Math.min(1, u * 4); add(e);
}
const punkt = (add, q, farbe, mehr = 0) => add(el("circle", { cx: q[0], cy: q[1], r: 11 + 12 * mehr, fill: farbe }));
function strecke(add, A, B, farbe, u = 1) { // Pfeil von A nach B, wächst mit u
  if (u <= .02) return; const C = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], w = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
  add(linie(A, C, { stroke: farbe, "stroke-width": 7 })); add(el("path", { d: "M2 0l-20 -12v24z", fill: farbe, transform: `translate(${C[0]} ${C[1]}) rotate(${w})` }));
}
/* Die Normalparabel wandert vom Nullpunkt zum Scheitel (d|e): erst d zur Seite, dann e nach oben oder unten. */
function wandern(svg, o, d, e, { a = 1, text = `S(${zahl(d)}|${zahl(e)})`, dt = zahl(d), et = zahl(e), mehr } = {}) {
  bewegung(svg, 4300, t => { const u = stufe(t, 500, 1700), v = stufe(t, 1900, 3100), b = blink(t, 3400);
    koord(svg, { ...o, punkte: [], kurven: [{ a, farbe: "var(--leise)", strich: true, breite: 5 }, { d: d * u, e: e * v, a, breite: 6 + 6 * b }], nach: (add, P) => {
      strecke(add, P(0, 0), P(d, 0), LI, u); strecke(add, P(d, 0), P(d, e), OR, v);
      if (u === 1 && d) { const q = schrift([P(d / 2, 0)[0], P(0, 0)[1] - 26], dt, "t-z"); add(q); } if (v === 1 && Math.abs(e) > 1) add(schrift([P(d, 0)[0] + (d < 0 ? -18 : 18), P(0, e / 2)[1]], et, "t-klein", d < 0 ? "end" : "start"));
      punkt(add, P(d * u, e * v), TX, b); if (text) name(add, svg, text, a > 0 && e > 0 ? [P(d, 0)[0] + (d < 0 ? -16 : 16), P(0, e)[1] + 28] : [P(d, 0)[0], P(0, e)[1] + (a < 0 ? -36 : 38)], stufe(t, 3000, 3600), TX, a > 0 && e > 0 ? d < 0 ? "end" : "start" : "middle"); mehr?.(add, P, t); } }); });
}
/* Karte: große Zeilen in der Mitte, [[Text, Farbklasse, Größe], …] */
function karte(svg, zeilen) {
  const H = 60 + zeilen.length * 72; svg.setAttribute("viewBox", `0 0 720 ${H}`); svg.replaceChildren();
  svg.append(el("rect", { x: 40, y: 12, width: 640, height: H - 24, rx: 16, fill: "var(--papier)", stroke: "var(--leise)", "stroke-width": 4 }));
  zeilen.forEach(([t, k = "", px = 48], i) => svg.append(gross([360, 68 + i * 72], t, k, "middle", px)));
}
function tabelle(svg, kopf, xs, ys, { an = [], blinken = 0, boegen = 0 } = {}) {
  const L = 150, w = (708 - L) / xs.length; svg.setAttribute("viewBox", "0 0 720 " + (boegen ? 262 : 180)); svg.replaceChildren(); const add = e => svg.append(e);
  for (const [i, y] of [[0, 12], [1, 90]]) {
    add(el("rect", { x: 8, y, width: 700, height: 78, fill: i ? "none" : "var(--tipp)", stroke: "var(--leise)", "stroke-width": 3 })); add(gross([8 + (L - 8) / 2, y + 40], kopf[i], "", "middle", 36));
    [xs, ys][i].forEach((v, j) => { add(linie([L + j * w, y], [L + j * w, y + 78], { stroke: "var(--leise)", "stroke-width": 3 })); add(gross([L + (j + .5) * w, y + 40], typeof v === "number" ? mi(v) : v, i ? v === "?" ? "t-z" : "t-gross" : "", "middle", 36)); });
  }
  for (const j of an) add(el("rect", { x: L + j * w + 3, y: 93, width: w - 6, height: 72, fill: "none", stroke: LI, "stroke-width": 6 + 8 * blinken }));
  if (boegen === 1) { const [a, b] = an.map(j => L + (j + .5) * w); add(el("path", { d: `M${a} 174Q${(a + b) / 2} 236 ${b} 174`, fill: "none", stroke: LI, "stroke-width": 5 })); add(schrift([(a + b) / 2, 236], "gleich", "t-z")); }
}

/* ---------- Punkt antippen und prüfen ----------
   schritte: [{ frage, soll: [x, y], fehler: [[x, y, Text]], sonst, hilfen, ok, bild, nachher }] */
function tippen(ziel, svg, basis, schritte) {
  let n = 0, cur = null, stufe = 0, versuche = 0, zu = false;
  const zeichne = () => (halt(svg), koord(svg, { ...basis, ...schritte[n].bild, marke: cur }));
  ziel.innerHTML = `<div class="aufgabe"><p></p><div class="knoepfe"><button type="button" class="haupt">${symbol("check")} Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")} <span>Hilf mir</span></button></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), pr = box.querySelector(".haupt");
  const zeig = (t, art) => { aus.className = "antwort " + art; aus.innerHTML = t; inSicht(aus); }, hilfe = () => schritte[n].hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, schritte[n].hilfen.length); if (stufe === schritte[n].hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; };
  const start = () => { box.querySelector("p").innerHTML = (schritte.length > 1 ? `Schritt ${n + 1} von ${schritte.length}: ` : "") + schritte[n].frage; stufe = versuche = 0; h.hidden = false; h.lastChild.textContent = "Hilf mir"; zeichne(); schritte[n].anfang?.(); };
  h.onclick = () => { mehr(); zeig(hilfe(), "hinweis"); };
  svg.classList.add("tippbar"); svg.tabIndex = 0;
  const setz = (x, y) => { const k = svg._k; cur = [Math.max(k.x0, Math.min(k.x1, x)) + 0, Math.max(k.y0, Math.min(k.y1, y)) + 0]; zeichne(); };
  svg.addEventListener("click", e => { if (zu) return; const r = svg.getBoundingClientRect(), s = 720 / r.width, k = svg._k; setz(Math.round(((e.clientX - r.left) * s - k.X0) / k.u), Math.round((k.Y0 - (e.clientY - r.top) * s) / k.u)); });
  svg.addEventListener("keydown", e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (zu) return; if (e.key === "Enter") return pr.click(); if (!d) return; e.preventDefault(); setz((cur?.[0] ?? 0) + d[0], (cur?.[1] ?? 0) + d[1]); });
  pr.onclick = () => {
    if (!cur) return zeig("<p>Tipp zuerst im Bild auf eine Stelle, an der sich zwei Linien kreuzen.</p>", "hinweis");
    const s = schritte[n], [x, y] = cur;
    if (x === s.soll[0] && y === s.soll[1]) {
      cur = null; n++;
      if (n < schritte.length) { start(); return zeig(`<p><strong>Richtig.</strong> ${s.ok}</p>`, "ok"); }
      zu = true; box.classList.add("geloest"); pr.parentNode.hidden = true; svg.classList.remove("tippbar"); svg.removeAttribute("tabindex"); if (s.schluss) s.schluss(); else koord(svg, { ...basis, ...s.nachher });
      zeig(`<p><strong>Richtig.</strong> ${s.ok}</p>`, "ok"); geloest(ziel, aus); return;
    }
    versuche++; const f = s.fehler.find(q => q[0] === x && q[1] === y); let t = `<p>${f ? f[2] : typeof s.sonst === "function" ? s.sonst(x, y) : s.sonst}</p>`;
    if (versuche >= 2) { mehr(); t += "<p><strong>Wir gehen es zusammen durch:</strong></p>" + hilfe(); }
    zeig(t, "hinweis");
  };
  start();
}
/* Regler, der eine Parabel auf eine gepunktete schiebt. Geprüft wird beim Loslassen.
   ziele: [Wert, …], bild(v, ziel) zeichnet, text(v, ziel) ist der Hinweis, passt: [Satz je Ziel], fertig() am Ende. */
function schieben(id, { ziele, bild, gleichung, text, passt, wertVon = v => v, fertig }) {
  const r = $("r-" + id), aus = $("t-" + id); let n = 0;
  const v = () => wertVon(+r.value), z = () => ziele[Math.min(n, ziele.length - 1)];
  const malen = () => { halt($("v1")); halt($("v2")); halt($("s1")); bild(v(), z()); $("g-" + id).textContent = gleichung(v()); r.setAttribute("aria-valuetext", gleichung(v())); };
  r.oninput = () => { malen(); if (n < ziele.length) { aus.className = "meldung"; aus.textContent = text(v(), z()); } };
  r.onchange = () => {
    if (n >= ziele.length || v() !== z()) return;
    aus.className = "meldung gut"; aus.innerHTML = passt[n];
    if (n + 1 === ziele.length) { n++; fertig(); return inSicht(aus); }
    r.disabled = true; const b = document.createElement("button"); b.type = "button"; b.className = "haupt weiter"; b.textContent = "Jetzt die zweite Parabel";
    b.onclick = () => { n++; r.disabled = false; malen(); aus.className = "meldung"; aus.textContent = "Schieb die blaue Parabel wieder auf die gepunktete."; r.focus({ preventScroll: true }); };
    aus.append(b); inSicht(aus);
  };
  malen(); aus.textContent = "Noch liegen die Parabeln nicht aufeinander.";
}

/* ---------- Die Wurfmaschine: 1 m = 98 Einheiten, x = 0 an der Maschine, Kurve y = −(x − 2)² + 5 ----------
   ball: [[x, y], …] in Metern, spur: bis zu diesem x ist die Bahn gezeichnet, kopf: Korb auf dem Kopf (0 … 1 = Flug dorthin), kx: Stelle vom Korb */
const M = 98, SX = x => 72 + x * M, SY = y => 566 - y * M, hoehe = x => 5 - (x - 2) ** 2;
const KORB = '<path d="M-36 0L-27 92H27L36 0Z" fill="#9aa3b0" stroke="#4a5260" stroke-width="5" stroke-linejoin="round"/><path d="M-20 6l5 80M0 6v80M20 6l-5 80M-33 26h66M-31 48h62M-29 70h58" stroke="#4a5260" stroke-width="3" fill="none"/><path d="M-38 0h76" stroke="#4a5260" stroke-width="8"/>';
function wurfszene(svg, { ball = [], spur = 0, von = 0, kx = 2, kopf = 0, kipp = 0, prof = true, korb = true, nach, vor }) {
  svg.setAttribute("viewBox", "0 0 720 668"); svg.replaceChildren(); svg.classList.add("hell"); const add = e => (svg.append(e), e);
  add(el("rect", { width: 720, height: 668, fill: "#cdeafc" })); add(el("rect", { y: SY(0), width: 720, height: 110, fill: "#8cc36c" }));
  add(el("path", { d: "M690 566V320H730V566Z", fill: "#c4785a" })); add(el("path", { d: "M690 361h30M690 402h30M690 443h30M690 484h30M690 525h30M706 320v41M700 361v41M712 402v41M700 443v41M712 484v41M700 525v41", stroke: "#8f4d35", "stroke-width": 3 }));
  vor?.(add);
  if (spur > von) { const q = []; for (let i = 0; i <= 60; i++) { const x = von + (spur - von) * i / 60; q.push([SX(x), SY(hoehe(x))]); } add(el("polyline", { points: punkte(q), fill: "none", stroke: "#1259a8", "stroke-width": 6, "stroke-linecap": "round" })); }
  const b = ([x, y]) => add(el("g", { transform: `translate(${SX(x)} ${SY(y)}) rotate(${x * 70})` })).innerHTML = '<circle r="21" fill="#e8781e" stroke="#24221f" stroke-width="3.5"/><path d="M-21 0H21M0-21V21M-14-15Q0 0-14 15M14-15Q0 0 14 15" fill="none" stroke="#24221f" stroke-width="2.5"/>';
  ball.forEach(b);
  // Maschine
  add(el("path", { d: `M${SX(0) - 34} 556L${SX(0) - 24} ${SY(1) - 2}h48L${SX(0) + 26} 556Z`, fill: "#3d4a63", stroke: "#24221f", "stroke-width": 4, "stroke-linejoin": "round" }));
  add(el("path", { d: `M${SX(0) - 24} ${SY(1)}h48`, stroke: "#f5b800", "stroke-width": 9, "stroke-linecap": "round" })); add(el("circle", { cx: SX(0) - 4, cy: 518, r: 11, fill: "#d6402b" }));
  for (const x of [-20, 16]) add(el("circle", { cx: SX(0) + x, cy: 554, r: 12, fill: "#24221f" }));
  if (prof && profAn) {
    const px = SX(kx) + 92, p = add(el("g", { class: "prof-figur", "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${px} 566) rotate(${kipp}) scale(1.05)` })); p.innerHTML = profBild(!korb ? "steht" : !kopf ? ["steht", { arm: [107, 107], hand: "faust", ...(kx % 1 ? { schritt: -kx * 9 } : {}) }] : kopf < 1 ? "erschrickt" : ["steht", { arm: [78 + kipp * 3, 92], arm2: [62 - kipp * 3, 84] }]);
    if (korb) { const v = kopf, f = [-88, -94], z = [0, -88], g = el("g", { transform: `translate(${f[0] + (z[0] - f[0]) * v} ${f[1] + (z[1] - f[1]) * v - 260 * v * (1 - v)}) rotate(${180 * v})` }); g.innerHTML = KORB; p.append(g); if (v === 1) p.append(p.querySelector(".arm")); }
  } else if (korb) add(el("g", { transform: `translate(${SX(kx)} ${SY(1)})` })).innerHTML = KORB;
  const w = { stroke: "#24221f", "stroke-width": 3 }; add(linie([SX(0), 600], [SX(6), 600], w));
  for (let i = 0; i <= 6; i++) { add(linie([SX(i), 591], [SX(i), 609], w)); add(schrift([SX(i), 636], i === 6 ? "6 m" : i)); }
  nach?.(add);
}
const verlauf = (ms, f, alt) => new Promise(g => { if (ruhig) { f(1); return g(); } const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
const sanft = u => u * u * (3 - 2 * u);
/* Denkblase: Der Ball ist oben. Wo kommt er herunter? Danach sein Denkfehler: gerade nach unten */
const WURF_BLASE = { x: 96, y: 14, b: 610, h: 344, kopf: [372, 410] };
const halberBogen = g => { const q = []; for (let i = 0; i <= 20; i++) q.push([222 + i * 7, 104 + 190 * (1 - i / 20) ** 2]); g.append(linie([190, 304], [610, 304], { stroke: "#4f8f33", "stroke-width": 9, "stroke-linecap": "round" }), el("polyline", { points: punkte(q), fill: "none", stroke: "#1259a8", "stroke-width": 8, "stroke-linecap": "round" })); };
const denkBall = (g, x, y) => { const b = el("g", { transform: `translate(${x} ${y})` }); b.innerHTML = '<circle r="24" fill="#e8781e" stroke="#24221f" stroke-width="4"/><path d="M-24 0H24M0-24V24M-16-17Q0 0-16 17M16-17Q0 0 16 17" fill="none" stroke="#24221f" stroke-width="3"/>'; g.append(b); };
const woHerunter = g => { halberBogen(g); denkBall(g, 362, 104); denkText(g, 484, 200, "?", 130, DENKFRAGE); };
const geradeHerunter = g => { halberBogen(g); const k = el("g", { transform: "translate(362 226) scale(.82)" }); k.innerHTML = KORB; g.append(k, el("path", { d: "M362 140V206M346 190l16 18l16-18", fill: "none", stroke: "#8a1660", "stroke-width": 8, "stroke-linecap": "round", "stroke-linejoin": "round" })); denkBall(g, 362, 104); };
/* Schlussbild: seine gerade Linie und die echte Kurve */
const vergleich = add => { gipfel(add); for (const [t, x, y, f, px] of [["ganz oben", 2, 5.42, "#24221f", 34], ["?", 4.35, 3.5, "#1259a8", 110]]) { const e = schrift([SX(x), SY(y)], t); e.style.cssText = `font-size:${px}px;font-weight:700;fill:${f};stroke:#fff`; add(e); } };
const gipfel = add => { add(linie([SX(2), SY(5)], [SX(2), SY(1) - 12], { stroke: "#8a1660", "stroke-width": 5, "stroke-dasharray": "4 14" })); };
async function szeneWurf(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = false; };
  ziel.innerHTML = '<svg role="img" aria-label="Neben einer Wurfmaschine steht Professor Daumen mit einem Papierkorb. In seiner Denkblase ist ein Ball ganz oben. Wo kommt er herunter? Er denkt: gerade nach unten. Die Maschine schießt einen Ball. 2 Meter weiter ist er ganz oben, genau über dem Papierkorb. Dann fliegt er im Bogen über den Professor hinweg, prallt am Boden und an der Mauer ab und trifft ihn von hinten. Der Papierkorb landet auf seinem Kopf. Ein zweiter Ball fliegt genauso und trifft ihn noch einmal. Am Ende sieht man seine gerade Linie und die echte Kurve mit einem Fragezeichen."></svg>';
  const svg = ziel.firstChild, W = o => wurfszene(svg, o), ende = Math.sqrt(5) + 2, schluss = () => W({ spur: ende, kopf: 1, ball: [[ende, .21]], vor: vergleich }); blase.hidden = true;
  if (ruhig) { schluss(); return fertig(); }
  W({}); await warte(500); if (alt()) return;
  await denkAblauf(svg, alt, WURF_BLASE, woHerunter, geradeHerunter); if (alt()) return;
  await verlauf(900, u => W({ spur: 2 * u, ball: [[2 * u, hoehe(2 * u)]] }), alt); if (alt()) return;
  W({ spur: 2, ball: [[2, 5]], vor: gipfel }); sag("„Hier fällt er herunter.“"); await warte(1500); if (alt()) return; blase.hidden = true;
  // vom Boden an die Mauer, von der Mauer an seinen Hinterkopf
  const bg = (a, b, h) => u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4 * h * u * (1 - u)], b1 = bg([ende, .21], [6.08, 1.6], .5), b2 = bg([6.08, 1.6], [3.28, 1.35], .45), b3 = bg([3.28, 1.35], [ende, .21], .3);
  const s = { spur: ende, vor: gipfel }, flugAb = x0 => u => { const x = x0 + (ende - .05 - x0) * u; return [x, Math.max(.21, hoehe(x))]; };
  await verlauf(1000, u => { const b = flugAb(2)(u); W({ ...s, spur: b[0], ball: [b] }); }, alt); if (alt()) return;
  await verlauf(520, u => W({ ...s, ball: [b1(u)] }), alt); if (alt()) return;
  await verlauf(620, u => W({ ...s, ball: [b2(u)] }), alt); if (alt()) return;
  await verlauf(900, u => W({ ...s, ball: [b3(Math.min(1, u * 1.3))], kopf: Math.max(.001, sanft(u)), kipp: -9 * Math.sin(Math.PI * u) }), alt); if (alt()) return;
  W({ ...s, kopf: 1, ball: [[ende, .21]] }); await warte(900); if (alt()) return;
  // Die Maschine wirft jeden Ball gleich: Der zweite trifft ihn genauso. Der erste rollt vorher weg
  await verlauf(1300, u => W({ ...s, kopf: 1, ball: [flugAb(0)(u), [ende + 3 * u, .21]] }), alt); if (alt()) return;
  await verlauf(420, u => W({ ...s, kopf: 1, ball: [b1(u)] }), alt); if (alt()) return;
  await verlauf(480, u => W({ ...s, kopf: 1, ball: [b2(u)] }), alt); if (alt()) return;
  await verlauf(900, u => W({ ...s, kopf: 1, ball: [b3(Math.min(1, u * 1.3))], kipp: -8 * Math.sin(u * 9) * (1 - u) }), alt); if (alt()) return;
  await warte(400); if (alt()) return; schluss(); await warte(1000); if (!alt()) fertig();
}

/* ---------- 1 Der Wurf ---------- */
const wege = nur => add => {
  const s = { "stroke-width": 7, "stroke-dasharray": "5 15", fill: "none", "stroke-linecap": "round" }, q = []; for (let i = 0; i <= 40; i++) { const x = 2 + Math.sqrt(5) * i / 40; q.push([SX(x), SY(hoehe(x))]); }
  if (!nur) add(linie([SX(2), SY(5) + 26], [SX(2), SY(0)], { ...s, stroke: "#8a1660" })); add(el("polyline", { points: punkte(q.slice(nur ? 0 : 3)), ...s, stroke: "#1259a8", ...(nur ? { "stroke-dasharray": "none" } : {}) })); if (!nur) add(linie([SX(2) + 28, SY(4.72)], [SX(5.6), SY(0)], { ...s, stroke: "#b84a00" }));
  for (const [t, x, y, f] of nur ? [["B", 3.85, 2.5, "#1259a8"]] : [["A", 1.72, 2.3, "#8a1660"], ["B", 3.12, 2.9, "#1259a8"], ["C", 4.75, 1.9, "#b84a00"]]) { const e = gross([SX(x), SY(y)], t, "", "middle", 50); e.style.fill = f; e.style.stroke = "#fff"; add(e); }
};
const L1 = () => wurfszene($("l1"), { spur: 2, ball: [[2, 5]], prof: false, korb: false, nach: wege(false) });
L1(); beimZeigen["wurf-1"] = einmal(filmBuehne($("wurf-1"), szeneWurf));
const flug = () => bewegung($("l1"), 2200, t => { const b = Math.sqrt(5) + 2, x = 2 + (b - 2) * Math.min(1, t / 1900); wurfszene($("l1"), { spur: x, ball: [[x, Math.max(.21, hoehe(x))]], prof: false, korb: false, nach: t < 1900 ? wege(false) : wege(true) }); });
auswahl($("a-film"), { frage: "Der Ball ist gerade ganz oben. Welche Kurve fliegt er von hier aus weiter: A, B oder C?", antworten: [
  ["A: gerade nach unten", false, "So hat es sich der Professor gedacht. Der Ball bewegt sich aber auch ganz oben noch nach vorn."],
  ["B: im Bogen nach unten", true, "Der Ball fliegt weiter nach vorn und wird dabei nach unten immer schneller. (Die Luft bremst ihn ein wenig, das lassen wir weg.)"],
  ["C: schräg auf einer geraden Linie", false, "Der Ball fällt nicht gleichmäßig. Oben sinkt er langsam, weiter unten immer schneller."]], dann: flug });

/* ---------- 2 y = x² ---------- */
const Q = (a, b, o) => tabelle($("q1"), ["x", "y = x²"], [-2, -1, 0, 1, 2, 3], [b, 1, 0, 1, 4, a], o);
const gleich = () => bewegung($("q1"), 6200, t => Q(9, 4, t < 3300 ? { an: [0, 4], blinken: blink(t, 300), boegen: t > 900 ? 1 : 2 } : { an: [1, 3], blinken: blink(t, 3400), boegen: t > 4000 ? 1 : 2 }));
Q("?", "?", { an: [5] }); aufgabe($("a-quad"), { offen: true, frage: "Schritt 1 von 2: Welche Zahl gehört in das umrandete Feld unter der 3? Rechne 3².", einheit: "", wert: 9, ok: "3 · 3 = 9.",
  fehler: [{ wert: 6, text: "6 ist 3 · 2. Hoch 2 heißt aber: die Zahl mal sich selbst." }, { wert: 5, text: "Du hast 3 + 2 gerechnet. Hoch 2 heißt: die Zahl mal sich selbst." }], sonst: "Hoch 2 heißt: die Zahl mal sich selbst.", hilfen: ["x² heißt x · x.", "Setz 3 ein: 3 · 3 = 9."],
  dann: () => { Q(9, "?", { an: [0] }); aufgabe($("a-quad"), { frage: "<strong>Richtig, 3² = 9.</strong> Schritt 2 von 2: Welche Zahl gehört in das umrandete Feld unter der −2? Rechne (−2)².", einheit: "", wert: 4, dann: gleich,
    ok: "(−2) · (−2) = 4. Minus mal minus ergibt plus. Darum steht unter −2 und 2 dieselbe Zahl, genauso unter −1 und 1. Am Taschenrechner brauchst du die Klammern.",
    fehler: [{ wert: -4, text: "2 · 2 = 4 stimmt. Aber das Minus kommt zweimal vor: (−2) · (−2). Was ergibt minus mal minus?" }, { wert: 0, text: "Du hast −2 + 2 gerechnet. Hoch 2 heißt: die Zahl mal sich selbst." }], sonst: "Rechne die Zahl mal sich selbst: (−2) · (−2).", hilfen: ["Schreib es als Mal-Aufgabe: (−2) · (−2).", "Minus mal minus ergibt plus.", "2 · 2 = 4. Also (−2)² = 4."] }); $("a-quad").querySelector("input").focus({ preventScroll: true }); } });

tippen($("a-kurve"), $("q2"), { x: [-3, 3], y: [0, 5], punkte: [[-1, 1], [0, 0], [1, 1], [2, 4]], nach: (add, P) => add(el("circle", { cx: P(-2, 0)[0], cy: P(0, 0)[1] + 27, r: 27, fill: "none", stroke: LI, "stroke-width": 5 })) }, [{ frage: "Es fehlt der Punkt für x = −2 (lila Kreis). Tipp im Bild auf diese Stelle. Drück dann auf „Prüfen“.", soll: [-2, 4],
  fehler: [[-2, 0, "x = −2 stimmt. Jetzt fehlt y. Rechne (−2)² und geh so weit nach oben."], [-2, 2, "x = −2 stimmt. Hoch 2 heißt aber: die Zahl mal sich selbst, (−2) · (−2)."], [2, 4, "Das ist der Punkt für x = 2. Den gibt es schon. Minus 2 liegt links von der 0."], [-3, 5, "Du bist bei x = −3. Gesucht ist x = −2."]],
  sonst: (x, y) => x !== -2 ? "Such zuerst auf der x-Achse die Stelle −2. Sie liegt links von der 0." : "Rechne y aus: (−2)² = (−2) · (−2). So weit geht es nach oben.",
  hilfen: ["Geh auf der x-Achse 2 nach links.", "(−2)² = 4. Geh von dort 4 nach oben und tipp hin."],
  ok: "So eine Kurve heißt <strong>Parabel</strong>. Diese hier, y = x², ist die einfachste. Sie heißt <strong>Normalparabel</strong>. Auch der Ball fliegt eine Parabel, nur andersherum.",
  schluss: () => bewegung($("q2"), 4400, t => { const b = blink(t, 3400); koord($("q2"), { x: [-3, 3], y: [0, 5], kurven: t > 300 ? [{ bis: -2.35 + 4.7 * stufe(t, 300, 2300), breite: 6 + 8 * b }] : [], punkte: [[-2, 4], [-1, 1], [0, 0], [1, 1], [2, 4]], nach: (add, P) => name(add, $("q2"), "Normalparabel", P(.92, .42), stufe(t, 2500, 3300), BL, "start", 30) }); }) }]);

const SA = { x: [-2, 4], y: [0, 7] }, SK = [{ d: 1, e: 2 }];
/* bs, ba: wie weit die Namen Scheitel und Symmetrieachse geflogen sind, am: gezeichneter Teil der Achse, f: Faltung 0 … 1 */
const symm = ({ bs = 1, ba = 1, am = 1, blS = 0, blA = 0, f = 0, zwei = 0, marke = null, P: mitP = true, neu = false }) => koord($("q3"), { ...SA, kurven: SK, marke, vor: (add, P) => {
    if (f > 0 && f < 1) { const c = Math.cos(Math.PI * f), [mx, u] = [P(1, 0)[0], P(0, 0)[1]], X = x => mx + (P(x, 0)[0] - mx) * c; add(el("polygon", { points: punkte([[mx, u], [X(4), u], [X(4), P(0, 7)[1]], [mx, P(0, 7)[1]]]), fill: GR, opacity: .16 })); }
  }, nach: (add, P) => {
    if (am) add(linie(P(1, 7), P(1, 7 - 7 * am), { stroke: GR, "stroke-width": 5 + 8 * blA, "stroke-dasharray": "14 12" }));
    if (f > 0 && f < 1) { const c = Math.cos(Math.PI * f), q = []; for (let i = 0; i <= 40; i++) { const x = i / 40 * 2.3; q.push(P(1 + x * c, x * x + 2)); } add(el("polyline", { points: punkte(q), fill: "none", stroke: GR, "stroke-width": 8, "stroke-linecap": "round" })); punkt(add, P(1 + 2 * c, 6), GR); }
    if (zwei) { strecke(add, P(1, 6), P(3 - .12, 6), LI, zwei); strecke(add, P(1, 6), P(-1 + .12, 6), LI, zwei); if (zwei === 1) for (const x of [1.95, .42]) add(schrift([P(x, 6)[0], P(0, 6)[1] - 26], "2", "t-z")); }
    punkt(add, P(1, 2), TX, blS); if (mitP) { punkt(add, P(3, 6), TX); add(schrift([P(3, 6)[0] + 22, P(3, 6)[1] + 26], "P", "", "start")); } if (neu) punkt(add, P(-1, 6), TX);
    name(add, $("q3"), "Scheitel", P(1.2, 1.42), bs); name(add, $("q3"), "Symmetrieachse", P(1.15, .5), ba, GR);
  } });
tippen($("a-scheitel"), $("q3"), { ...SA, kurven: SK }, [
  { frage: "Tipp auf den tiefsten Punkt der Parabel. Drück dann auf „Prüfen“.", soll: [1, 2], ok: "Der tiefste Punkt (1|2) heißt <strong>Scheitel</strong>. Die senkrechte Linie durch den Scheitel heißt <strong>Symmetrieachse</strong>.",
    fehler: [[0, 3, "Hier trifft die Parabel die y-Achse. Gesucht ist ihr tiefster Punkt."], [2, 1, "Du hast die Zahlen vertauscht. Tipp direkt auf den tiefsten Punkt der blauen Kurve."], [1, 0, "Du bist auf der x-Achse. Geh nach oben, bis du auf die blaue Kurve triffst."]], sonst: "Such den tiefsten Punkt der blauen Kurve.", hilfen: ["Fahr mit dem Finger auf der blauen Kurve nach unten, bis es wieder nach oben geht.", "Das ist bei 1 nach rechts und 2 nach oben."] },
  { frage: "P liegt auf der Parabel. Auf der linken Seite liegt ein anderer Punkt der Parabel genauso hoch wie P. Tipp ihn an.", soll: [-1, 6], bild: { nach: (add, P) => { add(linie(P(1, 7), P(1, 0), { stroke: GR, "stroke-width": 5, "stroke-dasharray": "14 12" })); punkt(add, P(1, 2), TX); punkt(add, P(3, 6), TX); add(schrift([P(3, 6)[0] + 22, P(3, 6)[1] + 26], "P", "", "start")); add(schrift(P(1.2, 1.42), "Scheitel", "", "start")); const s = schrift(P(1.15, .5), "Symmetrieachse", "", "start"); s.style.fill = GR; add(s); } },
    anfang: () => bewegung($("q3"), 4400, t => symm({ bs: stufe(t, 200, 1000), blS: blink(t, 1100), am: stufe(t, 1900, 2700), ba: stufe(t, 2700, 3400), blA: blink(t, 3450), P: t > 4200 })),
    ok: "Falte das Blatt an der Symmetrieachse: Beide Hälften liegen aufeinander. <strong>Punkte auf gleicher Höhe sind gleich weit von der Mitte weg</strong>, hier 2 nach rechts und 2 nach links.",
    fehler: [[-3, 6, "Zähl von der grünen Linie aus, nicht von der y-Achse."], [-2, 6, "Zähl von der grünen Linie aus: Wie viele Kästchen sind es bis P?"], [3, 6, "Das ist P selbst. Gesucht ist der Punkt auf der linken Seite."]], sonst: "Er muss auf der blauen Kurve liegen und so hoch sein wie P.", hilfen: ["P liegt 2 Kästchen rechts von der grünen Linie.", "Geh auf der Höhe von P von der grünen Linie aus 2 Kästchen nach links."],
    schluss: () => bewegung($("q3"), 4600, t => symm({ f: stufe(t, 400, 2600), neu: true, zwei: stufe(t, 2900, 3900) })) }]);

/* ---------- 3 Verschieben ---------- */
const gestrichelt = o => ({ farbe: TX, strich: true, ...o });
schieben("e", { ziele: [3, -2], gleichung: v => v ? gl(0, v) : "y = x² + 0", bild: (v, z) => koord($("v1"), { x: [-3, 3], y: [-3, 6], u: 76, kurven: [gestrichelt({ e: z }), { e: v }], punkte: [[0, v, "", OR]] }),
  text: (v, z) => `Noch nicht. Die gepunktete Parabel liegt ${v < z ? "höher" : "tiefer"}.`,
  passt: ["Geschafft. + 3 heißt: 3 nach oben.", "Passt! − 2 heißt: 2 nach unten. Zu jedem y kommt dieselbe Zahl dazu, darum verschiebt sich die ganze Parabel nach oben oder unten."], fertig: () => { fertigMit($("hoch-1")); bewegung($("v1"), 3000, t => { const v = -2 * stufe(t, 500, 2300); koord($("v1"), { x: [-3, 3], y: [-3, 6], u: 76, kurven: [{ farbe: "var(--leise)", strich: true, breite: 5 }, { e: v }], nach: (add, P) => { for (const x of [-2, -1, 0, 1, 2]) strecke(add, P(x, x * x), P(x, x * x - 2), OR, v / -2); if (v === -2) add(schrift([P(0, -1)[0] + 18, P(0, -1)[1]], "− 2", "t-klein", "start")); } }); }); } });
schieben("d", { ziele: [2, -3], gleichung: v => v ? gl(v, 0) : "y = (x − 0)²", bild: (v, z) => koord($("v2"), { x: [-5, 4], y: [0, 5], kurven: [gestrichelt({ d: z }), { d: v }], punkte: [[v, 0, "", LI]] }),
  text: (v, z) => `Noch nicht. Die gepunktete Parabel liegt weiter ${v < z ? "rechts" : "links"}.`,
  passt: ["Geschafft. Lies die Gleichung über dem Regler: Wohin ist die Parabel gewandert, und welches Zeichen steht in der Klammer?", "Passt! Vergleich noch einmal das Zeichen in der Klammer mit der Richtung. Beantworte dann die Frage."],
  fertig: () => { auswahl($("a-rechts"), { dann: () => { $("g-d").textContent = gl(4, 0); wandern($("v2"), { x: [-3, 6], y: [0, 5] }, 4, 0, { text: "", dt: "4 nach rechts" }); }, frage: "Eine Normalparabel wird um 4 nach rechts geschoben. Wie heißt ihre Gleichung?", antworten: [
    ["y = (x + 4)²", false, "Plus sieht nach rechts aus, ist hier aber links. Schieb den Regler nach rechts und lies die Gleichung."], ["y = (x − 4)²", true, "In der Klammer ist es andersherum, als man denkt: Minus schiebt nach rechts, Plus nach links."], ["y = x² + 4", false, "Ohne Klammer verschiebt die 4 nach oben."], ["y = x² − 4", false, "Ohne Klammer verschiebt die 4 nach unten."]] }); inSicht($("a-rechts")); } });
karte($("v3"), [["( ? − 3 )² = 0", "", 64]]);
aufgabe($("a-null"), { frage: "Welche Zahl muss statt ? in der Klammer stehen, damit 0 herauskommt?", einheit: "", wert: 3, dann: () => bewegung($("v3"), 4000, t => koord($("v3"), { x: [-1, 6], y: [0, 5], kurven: t > 300 ? [{ d: 3, bis: .65 + 4.7 * stufe(t, 300, 2000) }] : [], nach: (add, P) => { if (t > 2100) punkt(add, P(3, 0), LI, blink(t, 3000)); if (t > 2100) { name(add, $("v3"), "tiefster Punkt", P(3, 3), stufe(t, 2100, 2900), LI, "middle", 30); name(add, $("v3"), "x = 3", P(3, 2.3), stufe(t, 2100, 2900), LI, "middle", 30); } } })),
  ok: "3 − 3 = 0. Ein Quadrat ist nie kleiner als 0. Also ist y = 0 der tiefste Punkt der Parabel, und er liegt bei x = 3. Darum liegt der Scheitel rechts, obwohl in der Klammer ein Minus steht.",
  fehler: [{ wert: -3, text: "−3 − 3 ist −6. Hoch 2 wären das 36. In der Klammer muss 0 stehen." }, { wert: 0, text: "0 − 3 ist −3. Hoch 2 wären das 9. In der Klammer muss 0 stehen." }], sonst: "Nur 0 · 0 ergibt 0. Also muss in der Klammer 0 herauskommen.", hilfen: ["Nur 0² ist 0. Also muss die Klammer 0 ergeben.", "Welche Zahl minus 3 ist 0?", "3 − 3 = 0."] });

/* ---------- 4 Scheitelform ---------- */
beimZeigen["form-1"] = einmal(() => wandern($("f1"), { x: [-5, 2], y: [-5, 1], u: 80, zahlenOben: true, zahlenRechts: true }, -2, -3, { dt: "", mehr: (add, P, t) => { if (t > 1700) add(schrift([P(-1, 0)[0], P(0, .85)[1]], "−2", "t-z")); const e = gross([P(-4.95, 0)[0], P(0, -4.55)[1]], "y = (x + 2)² − 3", "", "start", 30); e.style.fill = BL; add(e); } }));
$("heft-s").innerHTML = heftSchritte([["Schreib die Gleichung ab.", "y = (x + 2)² − 3"], ["Bei der Scheitelform steht in der Klammer x − d. Schreib das Plus darum als Minus mit einer Minuszahl.", "x + 2 = x − (−2)"], ["Lies d ab: 2 nach links. Das Vorzeichen in der Klammer dreht sich also um.", '<span class="t2">d = −2</span>'], ["Schau hinter die Klammer. Dort steht − 3, das heißt: 3 nach unten. Dieses Vorzeichen bleibt.", '<span class="t1">e = −3</span>'], ["Schreib den Scheitel auf, zuerst d, dann e.", 'S(<span class="t2">−2</span>|<span class="t1">−3</span>)']]);
const FORM = { x: [-4, 3], y: [-1, 5] };
tippen($("a-form"), $("f2"), FORM, [
  { frage: `Wo liegt der Scheitel von ${nw("y = (x − 2)² + 1")}? Tipp auf die Stelle und drück auf „Prüfen“.`, soll: [2, 1], ok: "− 2 in der Klammer: 2 nach rechts. + 1 dahinter: 1 nach oben. S(2|1).",
    fehler: [[-2, 1, "In der Klammer ist es andersherum: Minus heißt nach rechts."], [1, 2, "Du hast die beiden Zahlen vertauscht. Die Zahl in der Klammer geht nach rechts oder links, die Zahl dahinter nach oben oder unten."], [2, -1, "2 nach rechts stimmt. Hinter der Klammer steht aber + 1, also nach oben."]], sonst: "Die Zahl in der Klammer schiebt nach rechts oder links, die Zahl dahinter nach oben oder unten.", hilfen: ["In der Klammer steht − 2: Geh von 0 aus 2 nach rechts.", "Dahinter steht + 1: Geh von dort 1 nach oben."] },
  { frage: `Wo liegt der Scheitel von ${nw("y = (x + 1)² + 3")}?`, soll: [-1, 3], ok: "+ 1 in der Klammer: 1 nach links. + 3 dahinter: 3 nach oben. S(−1|3).", schluss: () => wandern($("f2"), { ...FORM, y: [-1, 6], u: 80 }, -1, 3, { dt: "−1", et: "+ 3" }),
    fehler: [[1, 3, "In der Klammer ist es andersherum: Plus heißt nach links."], [3, 1, "Du hast die beiden Zahlen vertauscht. Schau zuerst in die Klammer."], [3, -1, "Du hast die beiden Zahlen vertauscht. Schau zuerst in die Klammer."], [-3, 1, "Du hast die beiden Zahlen vertauscht. Schau zuerst in die Klammer."]], sonst: "Die Zahl in der Klammer schiebt nach rechts oder links, die Zahl dahinter nach oben oder unten.", hilfen: ["In der Klammer steht + 1: Geh von 0 aus 1 nach links.", "Dahinter steht + 3: Geh von dort 3 nach oben."] }]);
koord($("f3"), { x: [-4, 5], y: [-2, 4], kurven: [{ d: 3, e: -1 }], punkte: [[3, -1, "S", TX, 0, 30]] });
auswahl($("a-bild"), { dann: () => wandern($("f3"), { x: [-4, 5], y: [-2, 4] }, 3, -1), frage: "Welche Gleichung gehört zu dieser Parabel?", antworten: [
  ["y = (x + 3)² − 1", false, "− 1 stimmt. Aber + 3 in der Klammer schiebt nach links. Diese Parabel liegt rechts."], ["y = (x + 1)² + 3", false, "Hier sind die Zahlen vertauscht. In die Klammer gehört, wie weit es nach rechts oder links geht."], ["y = (x − 3)² − 1", true, `Der Scheitel ist ${nw("S(3|−1)")}: 3 nach rechts ergibt − 3 in der Klammer, 1 nach unten ergibt − 1 dahinter.`], ["y = (x − 3)² + 1", false, "Die Klammer stimmt. Aber liegt der Scheitel über oder unter der x-Achse?"]] });
koord($("p1"), { x: [-2, 5], y: [-1, 12], u: 60, kurven: [{ d: 1, e: 2 }], punkte: [[4, 11, "(4|11)", OR, -22, -2]] });
$("heft-p").innerHTML = heftSchritte([["Der Punkt (4|11) sagt: x ist 4 und y ist 11. Setz zuerst x = 4 in die Gleichung ein.", "y = (4 − 1)² + 2"], ["Rechne die Klammer aus.", "y = 3² + 2"], ["Rechne das Quadrat aus, danach plus.", "y = 9 + 2 = 11"], ["Vergleich mit dem y vom Punkt.", "11 = 11 ✓"], ["Schreib den Antwortsatz.", '<span style="white-space:normal">Der Punkt (4|11) liegt auf der Parabel.</span>']]);
const PB = { x: [-3, 4], y: [-3, 8], u: 66 };
koord($("p2"), { ...PB, punkte: [[3, 6, "(3|6)", OR]] });
const daneben = () => bewegung($("p2"), 3900, t => koord($("p2"), { ...PB, kurven: t > 300 ? [{ e: -2, bis: -3.2 + 6.4 * stufe(t, 300, 2300) }] : [], punkte: [[3, 6, "(3|6)", OR]], nach: (add, P) => { if (t > 2400) { punkt(add, P(3, 7), BL, blink(t, 2900)); name(add, $("p2"), "(3|7)", [P(3, 7)[0] - 24, P(3, 7)[1] - 8], stufe(t, 2400, 2900), BL, "end"); } } }));
aufgabe($("a-punkt"), { offen: true, frage: `Schritt 1 von 2: Setz x = 3 in ${nw("y = x² − 2")} ein. Wie groß ist y?`, einheit: "", wert: 7, ok: "3² − 2 = 9 − 2 = 7.",
  fehler: [{ wert: 4, text: "Du hast 3 · 2 gerechnet. 3² ist aber 3 · 3." }, { wert: 9, text: "3² = 9 stimmt. Es fehlt noch − 2." }, { wert: 1, text: "Du hast zuerst 3 − 2 gerechnet. Hier ist keine Klammer: zuerst das Quadrat, dann minus 2." }, { wert: 11, text: "Hinten steht − 2, nicht + 2." }, { wert: 6, text: "6 ist das y vom Punkt. Rechne aus, welches y die Gleichung für x = 3 ergibt." }], sonst: "Zuerst 3 · 3, dann minus 2.", hilfen: ["Setz 3 für x ein: y = 3² − 2.", "3² = 3 · 3 = 9.", "9 − 2 = 7."],
  dann: () => auswahl($("a-punkt"), { frage: `<strong>Richtig, bei x = 3 ist y = 7.</strong> Schritt 2 von 2: Liegt der Punkt (3|6) auf der Parabel ${nw("y = x² − 2")}?`, dann: daneben, antworten: [["Ja", false, "Vergleich: Dein ausgerechnetes y ist 7. Wie groß ist das y vom Punkt (3|6)?"], ["Nein", true, "Bei x = 3 ist die Parabel bei y = 7. Der Punkt (3|6) liegt knapp darunter."]] }) });

/* ---------- 5 Zeichnen ---------- */
/* Vom Scheitel aus: erst 1 zur Seite und 1 hoch, dann 2 zur Seite und 4 hoch, auf beiden Seiten, zuletzt die Kurve */
beimZeigen["zeichnen-1"] = einmal(() => bewegung($("z1"), 7600, t => koord($("z1"), { x: [0, 6], y: [0, 6], u: 92, kurven: t > 5400 ? [{ d: 3, e: 1, bis: .6 + 4.8 * stufe(t, 5400, 7200) }] : [], nach: (add, P) => {
  const weg = (n, h, f, tief, a) => { for (const s of [1, -1]) { const p = (x, y) => { const q = P(x, y); return [q[0], q[1] + tief]; }, x = 3 + s * n, sx = stufe(t, a, a + 700), sy = stufe(t, a + 700, a + 1500); strecke(add, p(3, 1), p(x, 1), f, sx); if (sy) strecke(add, p(x, 1), P(x, 1 + h - .1), f, sy); const kl = n === 2 ? "t-z" : "t-klein";
    if (sx === 1) add(schrift([P(3 + s * (n - .5), 0)[0], P(0, 1)[1] + 32], n, kl)); if (sy === 1) { add(schrift([P(x, 0)[0] + s * 20, P(0, 1 + h / 2)[1]], h, kl, s > 0 ? "start" : "end")); punkt(add, P(x, 1 + h), TX, blink(t, a + 1500)); } } };
  weg(2, 4, LI, 9, 3000); weg(1, 1, OR, 0, 700); punkt(add, P(3, 1), TX, blink(t, 0)); add(schrift([P(3, 0)[0], P(0, 1)[1] + 36], "S")); } })));
$("heft-z").innerHTML = heftSchritte([["Lies den Scheitel ab und mach dort einen Punkt.", "S(3|1)"], ["Geh vom Scheitel aus 1 zur Seite und 1 nach oben. Einmal rechts, einmal links.", "(4|2) und (2|2)"], ["Geh wieder zurück zum Scheitel. Jetzt 2 zur Seite und 4 nach oben, denn 2² = 4. Rechts und links.", "(5|5) und (1|5)"], ["Verbinde die Punkte mit der Hand zu einer runden Kurve. Unten ist sie rund, nicht spitz.", "y = (x − 3)² + 1"]]);
const Z0 = [1, -2, "S", TX, 0, 32];
tippen($("a-zeichnen"), $("z2"), { x: [-3, 4], y: [-3, 4] }, [
  { frage: "Tipp auf den Scheitel. Drück dann auf „Prüfen“.", soll: [1, -2], ok: "Der Scheitel ist S(1|−2). Hier geht es los.", fehler: [[-1, -2, "In der Klammer ist es andersherum: Minus heißt nach rechts."], [-2, 1, "Du hast die beiden Zahlen vertauscht. Schau zuerst in die Klammer."], [-2, -1, "Du hast die beiden Zahlen vertauscht. Schau zuerst in die Klammer."], [1, 2, "1 nach rechts stimmt. Hinter der Klammer steht − 2, also nach unten."]], sonst: "Die Zahl in der Klammer schiebt nach rechts oder links, die Zahl dahinter nach oben oder unten.", hilfen: ["In der Klammer steht − 1: Geh von 0 aus 1 nach rechts.", "Dahinter steht − 2: Geh von dort 2 nach unten."] },
  { frage: "Geh vom Scheitel S aus 1 nach rechts. Wo liegt dort der Punkt der Parabel? Tipp ihn an.", soll: [2, -1], bild: { punkte: [Z0] }, ok: "1 zur Seite, 1 nach oben.", fehler: [[2, -2, "1 nach rechts stimmt. Die Parabel geht dort aber schon nach oben. Wie weit?"], [2, 0, "Du bist 2 nach oben gegangen. 1² = 1, also nur 1 nach oben."], [1, 1, "Beginne beim Scheitel S, nicht bei 0."], [1, 0, "Beginne beim Scheitel S, nicht bei 0."]], sonst: "Beginne bei S. Geh 1 nach rechts. 1² sagt dir, wie weit es nach oben geht.", hilfen: ["Beginne bei S und geh 1 nach rechts.", "1² = 1. Geh 1 nach oben und tipp hin."] },
  { frage: "Geh vom Scheitel S aus 2 nach links. Wo liegt dort der Punkt der Parabel? Tipp ihn an.", soll: [-1, 2], bild: { punkte: [Z0, [2, -1]] }, ok: "2 zur Seite, 4 nach oben. Den Rest gibt die Symmetrie. Zeichne die Parabel jetzt auch auf Papier.", schluss: () => bewegung($("z2"), 3000, t => koord($("z2"), { x: [-3, 4], y: [-3, 4], kurven: t > 1300 ? [{ d: 1, e: -2, bis: -1.5 + 5 * stufe(t, 1300, 2900) }] : [], punkte: [Z0, [2, -1], [-1, 2], ...(t > 500 ? [[0, -1]] : []), ...(t > 900 ? [[3, 2]] : [])] })),
    fehler: [[-1, 0, "Du bist 2 nach oben gegangen. Es sind aber 2², also 2 · 2."], [-1, -2, "2 nach links stimmt. Jetzt fehlt noch der Weg nach oben: 2²."], [0, 3, "Du bist vom letzten Punkt aus losgegangen. Geh immer zurück zum Scheitel S."], [3, 2, "Der Punkt liegt auf der Parabel, aber rechts von S. Geh nach links."], [-1, -1, "Du bist 1 nach oben gegangen. Bei 2 zur Seite sind es 2², also 2 · 2."], [0, -1, "Du bist nur 1 nach links gegangen. Gesucht ist der Punkt 2 weiter links."]], sonst: "Beginne bei S. Geh 2 nach links. 2² sagt dir, wie weit es nach oben geht.", hilfen: ["Beginne bei S und geh 2 nach links.", "2² = 4. Geh 4 nach oben und tipp hin."] }]);

/* ---------- 6 Schmal, breit, nach unten ---------- */
const AW = [-2, -1, -.5, .5, 1, 2], vorA = a => a === .5 ? "½ · " : a === -.5 ? "−½ · " : mi(a) + " · ";
schieben("a", { ziele: [2, -.5], wertVon: i => AW[i], gleichung: a => gl(0, 0, vorA(a)), bild: (a, z) => koord($("s1"), { x: [-3, 3], y: [-5, 5], u: 70, kurven: [gestrichelt({ a: z }), { a }] }),
  text: (a, z) => a * z < 0 ? `Noch nicht. Die gepunktete Parabel ist nach ${z > 0 ? "oben" : "unten"} offen.` : `Noch nicht. Die gepunktete Parabel ist ${Math.abs(a) < Math.abs(z) ? "schmaler" : "breiter"}.`,
  passt: ["Geschafft. Mit 2 wird jedes y doppelt so groß. Darum ist die Parabel schmaler.", "Passt! Mit ½ wird sie breiter, und das Minus dreht sie nach unten."], fertig: () => { $("a-merke").hidden = false; fertigMit($("form-a"));
    bewegung($("s1"), 5200, t => { const a = 1 - .5 * stufe(t, 500, 1900) - stufe(t, 2600, 4200), g = t >= 4200; koord($("s1"), { x: [-3, 3], y: [-5, 5], u: 70, kurven: [{ farbe: "var(--leise)", strich: true, breite: 5 }, { a: Math.abs(a) < .001 ? .001 : a }], nach: (add, P) => { const s = gross([P(-3, 0)[0], P(0, g ? 2.4 : -3.5)[1]], t < 500 ? "a = 1" : t < 1900 ? "" : t < 2600 ? "a = ½" : g ? "a = −½" : "", "", "start", 30); s.style.fill = BL; add(s); if (g) punkt(add, P(0, 0), TX, blink(t, 4250)); } }); }); } });
const MT = (v, b = null) => tabelle($("s2"), ["x", "y = −x²"], [0, 1, 2, 3], [0, -1, -4, v], { an: [3], blinken: b, boegen: b === null ? 0 : 2 });
MT("?"); aufgabe($("a-minus"), { frage: "Welche Zahl gehört in das umrandete Feld unter der 3? Rechne −3².", einheit: "", wert: -9, dann: () => bewegung($("s2"), 4200, t => MT(t < 2700 ? "−3²" : -9, blink(t, 2800))), ok: "3² = 9, davor das Minus: −9. Nur wenn das Minus mit in der Klammer steht, wird es mit quadriert: (−3)² = 9.",
  fehler: [{ wert: 9, text: "Du hast das Minus mitquadriert. Hier steht aber keine Klammer. Rechne zuerst 3², dann kommt das Minus davor." }, { wert: -6, text: "Du hast 3 · 2 gerechnet. 3² ist aber 3 · 3." }, { wert: 6, text: "3² ist 3 · 3, nicht 3 · 2. Und davor steht noch ein Minus." }], sonst: "Zuerst 3², dann das Minus davor.", hilfen: ["Lass das Minus zuerst weg: 3² = 3 · 3 = 9.", "Jetzt kommt das Minus davor: −9."] });
/* Zwei Würfe: auf Seite 17 Scheitel (3|5), auf Seite 18 Scheitel (2|6) mit einem 4 m hohen Zaun bei x = 3 */
const balle = (add, P, x, y) => { const q = P(x, y); add(el("circle", { cx: q[0], cy: q[1], r: 20, fill: "#e8781e", stroke: "#24221f", "stroke-width": 3 })); };
koord($("w1"), { x: [0, 6], y: [0, 6], kurven: [{ d: 3, e: 5, a: -1, von: 1, bis: 3 + Math.sqrt(5) }], nach: (add, P) => balle(add, P, 3, 5) });
auswahl($("a-wurf"), { dann: () => wandern($("w1"), { x: [-1, 6], y: [-1, 6] }, 3, 5, { a: -1 }), frage: "Welche Gleichung passt zu dieser Flugbahn?", antworten: [
  ["y = (x − 3)² + 5", false, "Der Scheitel stimmt. Diese Parabel wäre aber nach oben offen. Der Ball kommt wieder herunter."], ["y = −(x + 3)² + 5", false, "Das Minus vorne stimmt. Aber + 3 in der Klammer schiebt nach links."], ["y = −(x − 3)² + 5", true, "Das Minus vorne öffnet sie nach unten, − 3 in der Klammer schiebt nach rechts, + 5 nach oben. Der Scheitel S(3|5) ist hier der höchste Punkt."], ["y = −(x − 5)² + 3", false, "Hier sind die beiden Zahlen vertauscht. Lies den Scheitel ab: zuerst nach rechts, dann nach oben."]] });
const HB = x => 6 - (x - 2) ** 2, BB = Math.sqrt(6) + 2, ZB = { x: [0, 6], y: [0, 7] };
const W2 = v => koord($("w2"), { ...ZB, skizze: true, kurven: [{ d: 2, e: 6, a: -1, von: 0, bis: 3 }], nach: (add, P) => {
  const q = P(3, 5), s = { stroke: LI, "stroke-width": 5 }; add(linie(P(3, 0), [q[0], q[1] + 24], s)); add(linie([q[0] - 14, P(0, 0)[1]], [q[0] + 14, P(0, 0)[1]], s)); add(linie([q[0] - 14, q[1] + 24], [q[0] + 14, q[1] + 24], s)); balle(add, P, 3, 5); add(gross([q[0] + 20, P(0, 2.5)[1]], v, "t-z", "start")); } });
W2("? m");
/* Der Zaun wächst aus dem Boden, der Ball fliegt darüber */
const drueber = () => bewegung($("w2"), 3900, t => { const z = 4 * stufe(t, 300, 1200), x = BB * Math.min(1, Math.max(0, (t - 1500) / 2000)); koord($("w2"), { ...ZB, kurven: t > 1500 ? [{ d: 2, e: 6, a: -1, von: 0, bis: Math.max(.02, x) }] : [], nach: (add, P) => {
  if (z) add(linie(P(3, 0), P(3, z), { stroke: "#4c7a3f", "stroke-width": 12 })); if (z === 4) { add(aufLinie(P(3, 2), "4 m")); add(schrift([P(3, 0)[0] - 18, P(0, .5)[1]], "Zaun", "", "end")); }
  if (x >= 3) { punkt(add, P(3, 5), LI, blink(t, 3000)); add(schrift([P(3, 5)[0] + 20, P(3, 5)[1] - 14], "5 m", "t-z", "start")); } balle(add, P, x, Math.max(.2, HB(x))); } }); });
aufgabe($("a-zaun"), { offen: true, frage: "Schritt 1 von 2: Wie hoch ist der Ball bei x = 3?", einheit: "m", wert: 5, ok: "",
  fehler: [{ wert: 7, text: "Du hast 1 dazugezählt. Vor der Klammer steht aber ein Minus: −1 + 6." }, { wert: 4, text: "4 m hoch ist der Zaun. Gefragt ist die Höhe vom Ball. Hast du gerechnet? Dann denk daran: 1² = 1 · 1." }, { wert: 6, text: "6 m sind es am höchsten Punkt, bei x = 2. Bis x = 3 ist der Ball schon wieder gesunken." }, { wert: 3, text: "3 ist das x, also wie weit rechts der Ball ist. Gefragt ist y, seine Höhe." }, { wert: -19, text: "In der Klammer steht 3 − 2, nicht 3 + 2." }], sonst: "Setz x = 3 ein: zuerst die Klammer, dann das Quadrat, dann das Minus davor.", hilfen: ["Setz 3 für x ein: y = −(3 − 2)² + 6.", "Die Klammer ist 1, und 1² = 1. Mit dem Minus davor: −1.", "−1 + 6 = 5."],
  dann: () => { W2("5 m"); auswahl($("a-zaun"), { frage: "<strong>Richtig, −1 + 6 = 5. Der Ball ist dort 5 m hoch.</strong> Schritt 2 von 2: Der Zaun bei x = 3 ist 4 m hoch. Fliegt der Ball darüber?", dann: drueber, antworten: [["Ja", true, "5 m ist höher als 4 m. Der Ball fliegt 1 m über dem Zaun."], ["Nein", false, "Vergleich die beiden Höhen: Der Ball ist dort 5 m hoch, der Zaun 4 m."]] }); } });

/* ---------- 7 Üben ---------- */
const PLAN = ["scheitel", "gleichung", "wert", "spiegel", "minus", "faktor", "gleichung"];
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), ohne0 = (a, b) => { let n; do n = zwischen(a, b); while (!n); return n; };
let richtig = 0, nr = 0, fig = null;
const sauber = (alle, l) => alle.filter((f, i) => Math.abs(f.wert - l) > .06 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < .06));
const lage = n => `${Math.abs(n)} ${n > 0 ? "rechts" : "links"} von der y-Achse`, ueber = n => `${Math.abs(n)} ${n > 0 ? "über" : "unter"} der x-Achse`;
const seite = (n, a, b) => `${Math.abs(n)} nach ${n > 0 ? a : b}`;
function ueben() {
  const alt = fig, art = PLAN[nr] || wuerfel([...new Set(PLAN)].filter(a => a !== alt?.art)), leicht = nr < 1, svg = $("s7"); nr++; $("ueb-neu").classList.remove("haupt"); halt(svg); svg.closest(".rahmen").classList.remove("klebt"); svg.closest(".rahmen").querySelector(".wieder")?.remove();
  let d, e, x, schritte, geg = "", titel = "", G = "";
  const letzte = (o, i, alle) => aufgabe($("a-ueben"), { offen: true, ...o, fehler: sauber(o.fehler, o.wert), dann: (v, stufe) => {
    o.nach?.(); fig.hilfe ||= stufe >= o.hilfen.length;
    if (i + 1 < alle.length) { fig.nr = i + 1; $("ueb-gegeben").innerHTML = `<strong>Richtig.</strong> ${o.ok}`; letzte(alle[i + 1], i + 1, alle); $("a-ueben").querySelector("input").focus({ preventScroll: true }); return; }
    if (fig.hilfe) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  } });
  const sicht = () => ({ x: [Math.min(-1, d - 2), Math.max(1, d + 2)], y: [Math.min(-1, e - 1), Math.max(2, e + 4)], u: 76, kurven: [{ d, e }], punkte: [[d, e, "S", TX, 0, 30]] });
  if (art === "scheitel" || art === "gleichung") {
    do { d = leicht ? zwischen(1, 4) : ohne0(-4, 4); e = leicht ? zwischen(1, 4) : ohne0(-4, 4); } while (Math.abs(d) === Math.abs(e) || (alt?.d === d && alt?.e === e)); G = gl(d, e);
    if (art === "scheitel") {
      const k = (a, b) => karte(svg, [[G, "", 54], [`S( ${a} | ${b} )`, "t-z", 54]]); k("?", "?"); titel = `Die Gleichung ${G}. Gesucht ist der Scheitel S.`; geg = "Lies aus der Gleichung den Scheitel ab.";
      schritte = [{ frage: "Schritt 1 von 2: Welche Zahl steht in S(?|?) vorne?", einheit: "", wert: d, nach: () => k(mi(d), "?"), ok: `In der Klammer steht ${pm(-d).trim()}, das heißt ${seite(d, "rechts", "links")}.`,
        fehler: [{ wert: -d, text: `In der Klammer ist es andersherum: ${d > 0 ? "Minus heißt nach rechts" : "Plus heißt nach links"}.` }, { wert: e, text: "Diese Zahl steht in S hinten. Für vorne brauchst du die Zahl in der Klammer." }], sonst: "Vorne steht, wie weit es nach rechts oder links geht. Schau in die Klammer.", hilfen: ["Schau in die Klammer und dreh das Vorzeichen um.", `Aus ${pm(-d).trim()} wird ${mi(d)}.`] },
      { frage: "Schritt 2 von 2: Welche Zahl steht in S(?|?) hinten?", einheit: "", wert: e, nach: () => wandern(svg, { x: sicht().x, y: sicht().y, u: 76 }, d, e), ok: `Der Scheitel ist S(${mi(d)}|${mi(e)}).`,
        fehler: [{ wert: -e, text: "Hinter der Klammer bleibt das Vorzeichen, wie es ist." }, { wert: d, text: "Diese Zahl steht schon vorne. Schau hinter die Klammer." }], sonst: "Schau auf die Zahl hinter der Klammer.", hilfen: ["Die Zahl hinter der Klammer schiebt nach oben oder unten. Das Vorzeichen bleibt.", `Dort steht ${pm(e).trim()}, also ${mi(e)}.`] }];
    } else {
      koord(svg, sicht()); titel = `Eine Normalparabel mit dem Scheitel S(${mi(d)}|${mi(e)}).`; geg = "Eine verschobene Normalparabel. Gesucht ist ihre Gleichung y = (x …)² …";
      schritte = [{ frage: "Schritt 1 von 2: Welche Zahl steht in der Klammer hinter dem x? Tipp sie mit Vorzeichen ein, zum Beispiel +7 oder −7.", einheit: "", wert: -d, ok: `Der Scheitel liegt ${lage(d)}. Also heißt es ${nw(kl(d))}.`,
        fehler: [{ wert: d, text: `Die Parabel liegt ${lage(d)}. In der Klammer ist das Vorzeichen andersherum.` }, { wert: e, text: `${mi(e)} ist die Höhe vom Scheitel. In die Klammer gehört, wie weit er rechts oder links liegt.` }, { wert: -e, text: "Du hast die Höhe vom Scheitel genommen. In die Klammer gehört, wie weit er rechts oder links liegt." }], sonst: "Wie weit liegt der Scheitel S rechts oder links von der y-Achse?", hilfen: [`Der Scheitel S liegt ${lage(d)}.`, `${d > 0 ? "Nach rechts heißt minus" : "Nach links heißt plus"}: ${pm(-d).trim()}.`] },
      { frage: `Schritt 2 von 2: Welche Zahl steht hinter der Klammer, also ${nw(`y = ${kl(d)} …`)}? Tipp sie mit Vorzeichen ein.`, einheit: "", wert: e, nach: () => wandern(svg, { x: sicht().x, y: sicht().y, u: 76 }, d, e), ok: `Die Gleichung heißt ${nw(G)}.`, fehler: [{ wert: -e, text: "Schau noch einmal: Liegt S über oder unter der x-Achse? Hier bleibt das Vorzeichen, wie es ist." }, { wert: d, text: "So weit liegt S rechts oder links. Jetzt ist die Höhe gefragt." }], sonst: "Wie weit liegt S über oder unter der x-Achse?", hilfen: [`Der Scheitel S liegt ${ueber(e)}.`, `Also ${pm(e).trim()}.`] }];
    }
  } else if (art === "spiegel") {
    const w = zwischen(2, 5); x = zwischen(1, 4); d = x + w; const l = d + w;
    const bild = (t, z = 0) => { svg.setAttribute("viewBox", "0 0 720 330"); svg.replaceChildren(); const add = q => svg.append(q), q = []; for (let i = -100; i <= 100; i += 4) q.push([360 + i * 2.4, 40 + (i / 100) ** 2 * 200]);
      add(linie([60, 240], [660, 240], { stroke: "var(--leise)", "stroke-width": 4 })); add(linie([360, 40], [360, 240], { stroke: GR, "stroke-width": 5, "stroke-dasharray": "14 12" })); add(el("polyline", { points: punkte(q), fill: "none", stroke: BL, "stroke-width": 6 }));
      for (const [a, b, tt, k] of [[120, 240, `x = ${x}`, ""], [360, 40, "", ""], [600, 240, `x = ${t}`, "t-z"]]) { add(el("circle", { cx: a, cy: b, r: 12, fill: k ? LI : TX })); if (tt) add(gross([a, 284], tt, k, "middle", 40)); } add(gross([360, 284], `x = ${d}`, "", "middle", 40)); if (z) for (const s of [-1, 1]) { strecke(add, [360, 240], [360 + s * 226, 240], LI, z); if (z === 1) add(gross([360 + s * 105, 208], w, "t-z", "middle", 40)); } };
    bild("?"); titel = `Flugbahn eines Balls, eine Parabel. Abwurf bei x = ${x}, höchster Punkt bei x = ${d}. Gesucht: die Stelle, an der der Ball wieder so hoch ist wie beim Abwurf.`; geg = `Ein Ball fliegt auf einer Parabel. Abgeworfen wird er bei x = ${x}. Ganz oben ist er bei x = ${d}.`;
    schritte = [{ frage: "Bei welchem x ist der Ball wieder so hoch wie beim Abwurf?", einheit: "", wert: l, nach: () => bewegung(svg, 1700, t => bild(l, stufe(t, 300, 1500))), ok: `Bis zur Mitte sind es ${w}. Danach noch einmal ${w}: ${d} + ${w} = ${l}.`,
      fehler: [{ wert: 2 * d, text: "Du hast das x in der Mitte verdoppelt. Das passt nur, wenn der Abwurf bei x = 0 ist." }, { wert: w, text: "So weit ist es vom Abwurf bis zur Mitte. Gefragt ist die Stelle rechts." }, { wert: 2 * w, text: `So weit fliegt der Ball. Er ist aber bei x = ${x} losgeflogen.` }, { wert: d + x, text: "Zähl nicht das x vom Abwurf dazu, sondern den Abstand bis zur Mitte." }, { wert: d, text: "Dort ist der Ball ganz oben. Gefragt ist die Stelle rechts." }], sonst: "Die Parabel ist symmetrisch. Rechts von der Mitte ist es genauso weit wie links.", hilfen: [`Vom Abwurf bis zur Mitte: ${d} − ${x} = ${w}.`, `Von der Mitte noch einmal so weit: ${d} + ${w} = ${l}.`] }];
  } else {
    const minus = art === "minus", a = art === "faktor" ? wuerfel([2, 3, 4, -2]) : minus ? -1 : 1; let k;
    do { if (art === "faktor") { d = e = 0; x = zwischen(3, 5); } else { d = minus ? wuerfel([0, 1, 2]) : nr < 4 ? zwischen(1, 3) : ohne0(-3, 3); k = minus ? zwischen(3, 4) : nr < 4 ? 3 : wuerfel([3, 4, 5, -3, -1]); x = d + k; e = minus ? zwischen(3, 20) : ohne0(-6, 9); } k = x - d; } while ((alt?.art === art && alt.x === x && alt.a === a) || (!minus && art !== "faktor" && (!x || Math.abs(x) > 6)));
    G = gl(d, e, a === 1 ? "" : a === -1 ? "−" : mi(a) + " · "); const l = a * k * k + e, q = k * k, K = k < 0 ? `(${mi(k)})` : k, bild = v => karte(svg, [[G, "", 54], [`x = ${mi(x)},  y = ${v}`, "t-z", 48]]);
    bild("?"); titel = `Die Gleichung ${G}. x ist ${mi(x)}, y ist gesucht.`; geg = "Setz x in die Gleichung ein.";
    const X = x < 0 ? `(${mi(x)})` : x, ein = d ? `(${mi(x)}${pm(-d)})²` : `${X}²`, vor = a === 1 ? "" : a === -1 ? "−" : mi(a) + " · ", hin = [];
    hin.push(`Setz ${mi(x)} für x ein: y = ${vor}${ein}${pm(e)}.`); if (d) hin.push(`Zuerst die Klammer: ${mi(x)}${pm(-d)} = ${mi(k)}.`);
    hin.push(`Dann das Quadrat: ${K} · ${K} = ${q}.`); if (a !== 1 && e === 0) hin.push(`Zuletzt mal ${a < 0 ? `(${mi(a)})` : a}: ${l < 0 ? mi(l) : l}.`); else hin.push(`${minus ? "Das Minus davor: " : "Zuletzt: "}${mi(a * q)}${pm(e)} = ${mi(l)}.`);
    schritte = [{ frage: `Wie groß ist y, wenn x = ${mi(x)} ist?`, einheit: "", wert: l, nach: () => bild(mi(l)), ok: `y = ${vor}${ein}${pm(e)} = ${mi(a * q)}${pm(e)}${e ? " = " + mi(l) : ""}.`,
      fehler: [...(minus ? [{ wert: q + e, text: "Vor dem Quadrat steht ein Minus. Rechne zuerst das Quadrat, dann kommt das Minus davor." }] : []), ...(art === "faktor" ? [{ wert: a * a * x * x, text: `Nur x wird quadriert, nicht ${nw(`${mi(a)} · x`)}. Rechne zuerst ${x}², dann mal ${mi(a)}.` }, { wert: -l, text: a < 0 ? "Vor der 2 steht ein Minus. Es bleibt stehen." : "Hier kommt kein Minus vor." }, { wert: q, text: `${x}² stimmt. Es fehlt noch: mal ${mi(a)}.` }] : []),
        { wert: a * 2 * k + e, text: `Du hast mal 2 gerechnet. Hoch 2 heißt: ${K} · ${K}.` }, ...(k < 0 ? [{ wert: -q + e, text: `${K} · ${K}: Minus mal minus ergibt plus.` }] : []), ...(d ? [{ wert: a * (x + d) ** 2 + e, text: `Achte auf das Vorzeichen in der Klammer: ${mi(x)}${pm(-d)}.` }] : []), ...(e ? [{ wert: a * q, text: `Fast fertig. Es fehlt noch ${pm(e).trim()}.` }, { wert: a * q - e, text: `Hinten steht ${pm(e).trim()}. Achte auf das Vorzeichen.` }] : [])],
      sonst: d ? "Zuerst die Klammer, dann das Quadrat, dann der Rest." : "Zuerst das Quadrat, dann der Rest.", hilfen: hin }]; fig = { a };
  }
  fig = { a: fig?.a, art, d, e, x, nr: 0, hilfe: false, loes: schritte.map(s => s.wert) };
  svg.setAttribute("aria-label", titel); $("ueb-gegeben").textContent = geg; letzte(schritte[0], 0, schritte);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.loes[fig.nr]; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn, Ende ---------- */
const E1 = { x: [-4, 4], y: [0, 6] };
koord($("e1"), { ...E1, kurven: [{ d: 2, e: 3, farbe: "var(--leise)" }], punkte: [[2, 3, "S(2|3)", "var(--leise)", 0, 34]], nach: (add, P) => add(schrift([P(-1.9, 0)[0], P(0, 4.5)[1]], "✗ falsch", "t-falsch", "start")) });
erwisch([["In der Klammer steht + 2, dahinter steht + 3.", "Diese Zeile stimmt. Lies in der Gleichung nach."], ["+ 3 dahinter heißt: 3 nach oben.", "Diese Zeile stimmt. Hinter der Klammer bleibt das Vorzeichen."], ["+ 2 in der Klammer heißt: 2 nach rechts.", null], ["Der Scheitel ist S(2|3).", "Der Scheitel ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "+ 2 in der Klammer heißt: 2 nach links.", 4: "" }, tipp: "Denk an den Regler: Welches Zeichen stand in der Klammer, als die Parabel rechts lag?", ok: "Plus in der Klammer schiebt nach links, nicht nach rechts." });
tippen($("a-erwisch"), $("e2"), E1, [{ frage: `Wo liegt der Scheitel von ${nw("y = (x + 2)² + 3")} wirklich? Tipp auf die Stelle und drück auf „Prüfen“.`, soll: [-2, 3], ok: "2 nach links, 3 nach oben: S(−2|3).", schluss: () => bewegung($("e2"), 3000, t => { const d = 2 - 4 * stufe(t, 500, 2100); koord($("e2"), { ...E1, kurven: [{ d: 2, e: 3, farbe: "var(--leise)", strich: true, breite: 5 }, { d, e: 3 }], nach: (add, P) => { punkt(add, P(d, 3), TX, blink(t, 2100)); if (d === -2) add(schrift([P(-2, 0)[0], P(0, 3)[1] + 36], "S(−2|3)")); } }); }),
  fehler: [[2, 3, "Das ist der Scheitel vom Professor. + 2 in der Klammer schiebt aber nach links."], [3, 2, "Du hast die beiden Zahlen vertauscht. Schau zuerst in die Klammer."], [-3, 2, "Du hast die beiden Zahlen vertauscht. Schau zuerst in die Klammer."]], sonst: "Die Zahl in der Klammer schiebt nach rechts oder links, die Zahl dahinter nach oben oder unten.", hilfen: ["In der Klammer steht + 2: Geh von 0 aus 2 nach links.", "Dahinter steht + 3: Geh von dort 3 nach oben."] }]);

const SZ = o => wurfszene($("sz"), o), einMeter = add => { add(linie([SX(0) + 30, SY(1)], [SX(6), SY(1)], { stroke: "#b84a00", "stroke-width": 4, "stroke-dasharray": "4 14" })); };
const szText = (add, x, y, s, f, px = 36) => { const e = gross([SX(x), SY(y)], s, "", "middle", px); e.style.fill = f; e.style.stroke = "#fff"; add(e); };
const START = { spur: 2, ball: [[2, 5]], kx: 2, vor: einMeter };
SZ({ ...START, nach: add => { szText(add, .72, 1.27, "1 m", "#b84a00"); szText(add, 2.1, 2.1, "← x = ? →", "#8a1660"); } });
/* Endbild: gleich weit vom Scheitel, 2 m links und 2 m rechts */
const mass = u => add => { for (const s of [-1, 1]) { strecke(add, [SX(2), SY(1)], [SX(2 + s * 1.78), SY(1)], "#8a1660", u); if (u === 1) szText(add, 2 + s * .9, 1.32, "2 m", "#8a1660"); } add(linie([SX(2), SY(5)], [SX(2), SY(1)], { stroke: "#1d6b34", "stroke-width": 5, "stroke-dasharray": "14 12" })); };
let fangLauf = 0;
async function fangen() {
  const n = ++fangLauf, alt = () => n !== fangLauf, sag = t => { $("blase-ende").textContent = t; $("blase-ende").hidden = !t; }, voll = [[4, 1.06], [4, 1.46], [4, 1.86]], letztes = "„Und wo schaltet man die Maschine aus?“";
  $("ende-titel").textContent = "Gefangen!"; $("ende-rest").hidden = false; $("sz").setAttribute("aria-label", "Der Papierkorb steht bei 4 Metern, 2 Meter rechts vom höchsten Punkt. Darin liegen drei Basketbälle übereinander. Professor Daumen steht daneben.");
  nochmal($("sz"), fangen); $("sz").closest(".rahmen").classList.add("klebt");
  if (ruhig) { SZ({ kx: 4, spur: 4, ball: voll, nach: mass(1) }); return sag(letztes); }
  sag(""); SZ(START); await warte(700); if (alt()) return; 
  await verlauf(1100, u => SZ({ ...START, nach: mass(u) }), alt); if (alt()) return;
  await verlauf(1500, u => SZ({ kx: 2 + 2 * sanft(u), kipp: 2 * Math.sin(u * 22) * (1 - u), nach: mass(1) }), alt); if (alt()) return;
  for (let i = 0; i < 3; i++) {
    if (i === 1) { sag("„Gefangen!“"); await warte(1100); if (alt()) return; }
    const z = 2 + Math.sqrt(5 - voll[i][1]);
    await verlauf(1500 - i * 300, u => { const x = z * u; SZ({ kx: 4, spur: i ? 4 : x, ball: [...voll.slice(0, i), [x, hoehe(x)]], nach: mass(1) }); }, alt); if (alt()) return;
    SZ({ kx: 4, spur: 4, ball: voll.slice(0, i + 1), nach: mass(1) }); await warte(250); if (alt()) return;
  }
  sag(letztes);
}
aufgabe($("a-ende"), { frage: "Bei welchem x muss der Korb stehen, damit der Ball hineinfällt?", einheit: "", wert: 4, dann: fangen, ok: "Abwurf und Korb sind gleich hoch, also gleich weit von der Mitte weg: 2 m links und 2 m rechts, also x = 4. Probe: −(4 − 2)² + 5 = 1.",
  fehler: [{ wert: 2, text: "Dort steht der Korb jetzt. Bei x = 2 ist der Ball ganz oben, 5 m hoch." }, { wert: 5, text: "5 m ist die größte Höhe vom Ball. Gefragt ist, wie weit rechts der Korb steht." }, { wert: 3, text: "Prüf es: −(3 − 2)² + 5 = 4. Dort ist der Ball noch 4 m hoch." }, { wert: 1, text: "1 m ist die Höhe vom Korb. Gefragt ist, wie weit rechts er steht." }, { wert: 0, text: "Dort steht die Maschine." }],
  sonst: "Punkte auf gleicher Höhe sind gleich weit von der Mitte weg. Wo ist die Mitte?", hilfen: ["Lies den Scheitel ab: S(2|5). Die Mitte ist bei x = 2.", "Der Ball startet bei x = 0 in 1 m Höhe. Bis zur Mitte sind es 2 m.", "Auf der anderen Seite ist er nach noch einmal 2 m wieder 1 m hoch: 2 + 2 = 4."] });
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-quad", { seite: "links" });
nachAntwort("a-zaun", { satz: "„1 m über dem Zaun. Dahinter stand ich.“" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„Ich habe rechts gewartet. Die Parabel war links.“" });
starten();

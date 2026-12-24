"use strict";
/* Lektion Den Scheitel finden: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Flächen: x² orange, Streifen blau, Ecke lila, lose Quadrate grau. Koordinatensystem: d lila, e orange, Kurve blau, Symmetrieachse grün. */
const OR = "var(--klein)", LI = "var(--z)", BL = "var(--gross)", GR = "var(--gut)", TX = "var(--text)", LE = "var(--leise)";
/* Wiederholknopf rechts oben: Links stehen Maße und Zahlen */
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 93);
const leeren = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const rechteck = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };
const nw = t => `<span class="nowrap">${t}</span>`, mi = n => zahl(n);
const kasten = (v, dran) => `<span class="luecke${dran ? " dran" : ""}">${v || "&nbsp;"}</span>`;
/* Gleichungen schreiben: pm(−4) = „ − 4“, glied(−6) = „ − 6x“, form(2, 3, −4) = „y = 2 · (x − 3)² − 4“ */
const pm = n => n > 0 ? ` + ${zahl(n)}` : n < 0 ? ` − ${zahl(-n)}` : "";
const glied = b => b ? `${b > 0 ? " + " : " − "}${Math.abs(b) === 1 ? "" : zahl(Math.abs(b))}x` : "";
const vor = a => a === 1 ? "" : a === -1 ? "−" : `${zahl(a)} · `;
const lang = (b, c, a = 1) => `y = ${a === 1 ? "" : a === -1 ? "−" : zahl(a)}x²${glied(b)}${pm(c)}`;
const form = (a, d, e) => `y = ${vor(a)}(x${pm(-d)})²${pm(e)}`;
const S = (d, e) => `S(${mi(d)}|${mi(e)})`;

/* Rechnungen in Sätzen nicht an unschönen Stellen umbrechen: Rechenzeichen bleiben bei ihrer Zahl, Klammern ganz, Einheiten auch */
const fest = t => String(t).replace(/\(([^()<>]{1,14})\)/g, m => m.replace(/ /g, "\u00a0")).replace(/ · /g, "\u00a0·\u00a0").replace(/ ([=+−:]) (?=[\d(x−y])/g, " $1\u00a0").replace(/(\d) (?=(?:m|m²|cm|s)\b)/g, "$1\u00a0");

/* ---------- Eingabe: ein Feld oder zwei getrennte, jedes für sich geprüft ----------
   felder: [{ vor, wert, einheit, name, fehler: [{ wert, text }], sonst }]. Ein richtiges Feld bleibt stehen, das andere darf man noch einmal versuchen.
   Die Taste „−“ setzt das Minus in das Feld, in dem man zuletzt war. */
function felder(ziel, { frage, felder: fs, nach = "", zeilen = false, ok, hilfen, dann, offen = false }) {
  ziel.hidden = false;
  const ein = (f, i) => `<input type="text" inputmode="decimal" autocomplete="off" data-i="${i}" aria-label="${f.name || "Deine Antwort"}${f.einheit ? " in " + f.einheit : ""}">`;
  ziel.innerHTML = `<div class="aufgabe"><p>${fest(frage)}</p><form class="eingabe"><span class="paar${zeilen ? " zeilen" : ""}">${fs.map((f, i) => zeilen ? `<label><span>${f.vor}</span><span class="nowrap">${ein(f, i)} ${f.einheit || ""}</span></label>` : `${f.vor || ""}${ein(f, i)}${f.einheit ? ` ${f.einheit}` : ""}`).join("")}${nach}</span>
    <button type="button" class="minus" aria-label="Minus einfügen oder wegnehmen">−</button><button class="haupt">${symbol("check")}Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), da = fs.map(() => false), feld = i => box.querySelector(`input[data-i="${i}"]`);
  let versuche = 0, stufe = 0, zu = false, zuletzt = 0;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = fest(html); inSicht(aus); }, hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; };
  h.onclick = () => { mehr(); zeig(hilfeText(), "hinweis"); };
  box.querySelectorAll("input").forEach(e => { e.onfocus = () => { zuletzt = +e.dataset.i; }; });
  const m = box.querySelector(".minus"); m.onpointerdown = e => e.preventDefault(); // das Feld behält den Cursor, die Tastatur bleibt offen
  m.onclick = () => { if (zu) return; const f = feld(zuletzt) || box.querySelector("input"); f.value = /^\s*[−–-]/.test(f.value) ? f.value.replace(/^\s*[−–-]\s*/, "") : "−" + f.value; f.focus({ preventScroll: true }); f.setSelectionRange(f.value.length, f.value.length); };
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    if (fs.length === 2 && !da[0] && !da[1] && !feld(1).value.trim()) { const t = feld(0).value.replace(/[sS()\s]/g, "").split(/[|;/]/); if (t.length === 2 && t[1]) { feld(0).value = t[0]; feld(1).value = t[1]; } }
    const voll = fs.map((f, i) => i).filter(i => !da[i] && feld(i).value.trim());
    if (!voll.length || voll.some(i => isNaN(lies(feld(i).value)))) return zeig(`<p>Tipp bitte ${fs.length > 1 && !da.some(Boolean) ? "in jedes Feld eine Zahl" : "eine Zahl"} ein, zum Beispiel 7 oder −7.</p>`, "hinweis");
    let falsch = null, gut = [];
    for (const i of voll) { const n = lies(feld(i).value); if (nahe(n, fs[i].wert, .006)) { da[i] = true; gut.push(i); const b = document.createElement("b"); b.className = "fest"; b.textContent = mi(fs[i].wert); feld(i).replaceWith(b); } else falsch ??= [i, n]; }
    if (da.every(Boolean)) {
      zu = true; box.classList.add("geloest"); m.hidden = h.hidden = box.querySelector(".haupt").hidden = true;
      zeig(`<p><strong>Richtig.</strong> ${ok}</p>`, "ok"); if (!offen) geloest(ziel, aus); dann && dann(versuche, stufe); return;
    }
    const lob = gut.length ? `<strong>${mi(fs[gut[0]].wert)} stimmt.</strong> ` : "";
    if (!falsch) { const i = da.indexOf(false); zeig(`<p>${lob}Jetzt fehlt noch das andere Feld.</p>`, "hinweis"); feld(i).focus({ preventScroll: true }); return; }
    versuche++; const [i, n] = falsch, f = (fs[i].fehler || []).find(x => nahe(n, x.wert, x.tol ?? .02));
    let t = `<p>${lob}${f ? f.text : typeof fs[i].sonst === "function" ? fs[i].sonst(n) : fs[i].sonst}</p>`;
    if (versuche >= 2) { mehr(); t += "<p><strong>Wir gehen es zusammen durch:</strong></p>" + hilfeText(); }
    zeig(t, "hinweis"); feld(i).focus({ preventScroll: true }); feld(i).select();
  };
}
/* Auswahl wie in kurs.js, dazu Hilfe und offen (danach kommt noch ein Schritt) */
function wahl(ziel, { frage, antworten, hilfen = [], dann, offen = false }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${fest(frage)}</p><div class="auswahl"></div>${hilfen.length ? `<button type="button" class="hilfe wahl-hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button>` : ""}<div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"); let n = 0;
  if (h) h.onclick = () => { n++; aus.className = "antwort hinweis"; aus.innerHTML = fest(hilfen.slice(0, n).map(t => `<p>${t}</p>`).join("")); if (n === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; inSicht(aus); };
  for (const [t, stimmt, rueck] of antworten) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t;
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = fest(`<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${rueck}</p>`); inSicht(aus);
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; if (h) h.hidden = true; if (!offen) geloest(ziel, aus); dann && dann(); }
    };
    box.querySelector(".auswahl").append(b);
  }
}
/* Mehrere Schritte an derselben Stelle. Nach jedem richtigen Schritt steht die Rückmeldung über der nächsten Frage. */
/* danach: kommt noch ein weiterer Schritt in einem anderen Kasten, zeigt danach() ihn. */
function kette(ziel, schritte, zeile = () => {}, danach = null) {
  const los = (i, schon) => {
    zeile(i); const s = schritte[i], letzter = i + 1 === schritte.length, o = { ...s, offen: !letzter || !!danach, frage: `${schon ? `<span class="schon"><strong>Richtig.</strong> ${schon}</span>` : ""}Schritt ${i + 1} von ${schritte.length + (danach ? 1 : 0)}: ${s.frage}`,
      dann: (...a) => { s.dann?.(...a); if (letzter) { zeile(i + 1); return danach?.(); } los(i + 1, s.ok || s.antworten.find(q => q[1])[2]); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel.firstChild); } };
    s.antworten ? wahl(ziel, o) : felder(ziel, o);
  };
  los(0);
}
/* Kurzform für ein einzelnes Zahlenfeld und für S( | ) */
const einFeld = ({ wert, fehler, sonst, einheit, vor, ...o }) => ({ ...o, felder: [{ wert, fehler, sonst, einheit, vor }] });
const punktFeld = ({ d, e, fd = [], fe = [], sd, se, ...o }) => ({ ...o, nach: ")", felder: [{ vor: "S(", wert: d, fehler: fd, sonst: sd, name: "S, erste Zahl" }, { vor: "|", wert: e, fehler: fe, sonst: se, name: "S, zweite Zahl" }] });

/* ---------- Koordinatensystem ----------
   x, y: [von, bis]. ux, uy: Pixel je Einheit (ohne uy sind beide Achsen gleich). sx, sy: jede wievielte Zahl steht dran.
   kurven: [{ a, d, e, farbe, strich, von, bis, breite }], punkte: [[x, y, Text, Farbe, dx, dy]], achse: [x, Anteil], deckel: [x0, x1, y0, y1, Anteil, x vom „?“: neben der gesuchten Stelle, sonst verrät es sie], nach(add, P) */
function koord(svg, o) {
  const [x0, x1] = o.x, [y0, y1] = o.y, li = x0 < 0 ? 30 : 76, re = 66, un = y0 < 0 ? 26 : 58, ux = Math.min((720 - li - re) / (x1 - x0), o.ux || 62), uy = o.uy || ux;
  const X0 = li + (720 - li - re - ux * (x1 - x0)) / 2 - x0 * ux, Y0 = 58 + y1 * uy, P = (a, b) => [X0 + a * ux, Y0 - b * uy], add = leeren(svg, 58 + (y1 - y0) * uy + un), gi = { stroke: "var(--linie)", "stroke-width": 2 }, sx = o.sx || 1, sy = o.sy || 1;
  for (let i = x0; i <= x1; i++) add(linie(P(i, y0), P(i, y1), gi));
  for (let j = Math.ceil(y0 / sy) * sy; j <= y1; j += o.gitter || sy) add(linie(P(x0, j), P(x1, j), gi));
  const a = { stroke: TX, "stroke-width": 4 }, xe = P(x1, 0)[0], ye = P(0, y1)[1];
  add(linie(P(x0, 0), [xe + 24, Y0], a)); add(linie(P(0, y0), [X0, ye - 20], a)); add(el("path", { d: `M${xe + 36} ${Y0}l-18 -10v20zM${X0} ${ye - 32}l-10 18h20z`, fill: TX }));
  add(schrift([xe + 44, Y0 + 32], o.xn || "x")); add(schrift([X0 + 20, 24], o.yn || "y", "", "start"));
  if (o.achse && o.achse[1] > 0) add(linie(P(o.achse[0], y1), P(o.achse[0], y1 + (y0 - y1) * o.achse[1]), { stroke: GR, "stroke-width": 5, "stroke-dasharray": "14 12" }));
  for (const k of o.kurven || []) {
    const { a: w = 1, d = 0, e = 0 } = k, r = Math.sqrt(Math.max(0, ((w > 0 ? y1 + .3 * sy : y0 - .3 * sy) - e) / w)), l = Math.max(x0 - .3, d - r, k.von ?? -99), z = Math.min(x1 + .3, d + r, k.bis ?? 99), q = [];
    if (z > l) { for (let i = 0; i <= 90; i++) { const x = l + (z - l) * i / 90; q.push(P(x, w * (x - d) ** 2 + e)); }
      add(el("polyline", { points: punkte(q), fill: "none", stroke: k.farbe || BL, "stroke-width": k.breite || 7, "stroke-linecap": "round", "stroke-linejoin": "round", ...(k.strich ? { "stroke-dasharray": "2 16" } : {}) })); }
  }
  const zahlAn = (p, t, anker) => add(schrift(p, t, "", anker)).style.strokeWidth = "10px"; // erst nach den Kurven, mit breitem hellem Rand: So bleibt jede Zahl lesbar
  for (let i = x0; i <= x1; i++) if (i && i % sx === 0) zahlAn([P(i, 0)[0], Y0 + (o.oben ? -26 : 30)], mi(i));
  for (let j = Math.ceil(y0 / sy) * sy; j <= y1; j += sy) if (j && j !== o.ohne && !(uy < 80 && j === (o.oben ? 1 : -1))) zahlAn([X0 + (o.rechts ? 14 : -(o.weg || 14)), P(0, j)[1] + 2], mi(j), o.rechts ? "start" : "end");
  if (ux >= (o.rechts ? 46 : 72) || x0 === 0) zahlAn([X0 + (o.rechts ? 14 : -14), Y0 + (o.oben ? -26 : 30)], "0", o.rechts ? "start" : "end");
  if (o.deckel && o.deckel[4] > 0) { const [a0, a1, b0, b1, u, fx] = o.deckel, A = P(a0, b1), B = P(a1, b0), g = add(el("g", { opacity: u })); g.append(rechteck(A[0], A[1], B[0] - A[0], B[1] - A[1], { rx: 14, fill: "var(--tipp)", stroke: LE, "stroke-width": 4 }), gross(schrift([P(fx, 0)[0], (A[1] + B[1]) / 2 + 2], "?", "t-z"), 54)); }
  for (const [x, y, t, f = TX, dx = 20, dy = 26] of o.punkte || []) { const q = P(x, y); add(el("circle", { cx: q[0], cy: q[1], r: 11, fill: f })); if (t) { const e = schrift([q[0] + dx, q[1] + dy], t, "", dx < 0 ? "end" : dx ? "start" : "middle"); e.style.fill = f; add(e); } }
  o.nach?.(add, P); svg._P = P; return { add, P };
}
function strecke(add, A, B, farbe, u = 1) { // Pfeil von A nach B, wächst mit u
  if (u <= .03) return; const C = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], w = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
  add(linie(A, C, { stroke: farbe, "stroke-width": 7 })); add(el("path", { d: "M2 0l-20 -12v24z", fill: farbe, transform: `translate(${C[0]} ${C[1]}) rotate(${w})` }));
}
/* S(d|e) mit d in lila und e in orange, fliegt aus der Bildmitte an den Scheitel, der Punkt blinkt. Steht über einem höchsten und unter einem tiefsten Punkt. */
function scheitelName(add, svg, P, a, d, e, t, ab, seite = 0) {
  const q = P(d, e), p = add(el("circle", { cx: q[0], cy: q[1], r: 11, fill: TX })), s = add(schrift([q[0] + seite, q[1] + (a > 0 ? 38 : -34)], "")), v = svg.viewBox.baseVal;
  for (const [x, f] of [["S(", TX], [mi(d), LI], ["|", TX], [mi(e), OR], [")", TX]]) { const n = el("tspan", {}, x); n.style.fill = f; s.append(n); }
  nameFliegt(s, t, ab, [v.width / 2, v.height / 2], [p]);
}
/* Die Parabel wandert vom Nullpunkt zum Scheitel: erst d zur Seite, dann e nach oben oder unten */
const wandern = (svg, o, a, d, e, ab = 0) => spiel(svg, 4600 + ab, z => { const t = z - ab, u = weich(t, 400, 1200), v = weich(t, 1800, 1200);
  koord(svg, { ...o, kurven: [{ a, farbe: LE, strich: true, breite: 6 }, { a, d: d * u, e: e * v }], nach: (add, P) => { strecke(add, P(0, 0), P(d, 0), LI, u); strecke(add, P(d, 0), P(d, e), OR, v); if (v === 1) scheitelName(add, svg, P, a, d, e, t, 3000); else { const q = P(d * u, e * v); add(el("circle", { cx: q[0], cy: q[1], r: 11, fill: TX })); } } }); });
/* Der Deckel verschwindet, Symmetrieachse und gleich lange Pfeile von A und B zur Mitte erscheinen, dann der Name vom Scheitel */
const aufdecken = (svg, o, { a, d, e, w, h, wt, seite = 0 }) => spiel(svg, 4800, t => koord(svg, { ...o, deckel: [...o.deckel.slice(0, 4), 1 - weich(t, 300, 800)], achse: [d, weich(t, 2400, 700)], nach: (add, P) => { const u = weich(t, 1300, 900);
  for (const s of [-1, 1]) { strecke(add, P(d + s * w, h), P(d + s * .06, h), LI, u); if (u === 1 && wt) add(schrift([P(d + s * w / 2, h)[0], P(d, h)[1] + (a > 0 ? -28 : 32)], wt, "t-z")); }
  if (t > 3000) scheitelName(add, svg, P, a, d, e, t, 3100, seite); o.nach?.(add, P); } }));

/* ---------- Flächenbild ---------- */
const FARBE = { A: OR, E: LI, R: BL }, feld = (add, x, y, b, h, art, op = .22) => add(rechteck(x, y, b, h, { fill: FARBE[art], "fill-opacity": op, stroke: FARBE[art], "stroke-width": 3 }));
function mass(add, p, q, t) { // Maßlinie, waagrecht mit Text darunter oder senkrecht mit Text links
  const w = p[1] === q[1], s = { stroke: LE, "stroke-width": 3 }; add(linie(p, q, s)); for (const r of [p, q]) add(w ? linie([r[0], r[1] - 8], [r[0], r[1] + 8], s) : linie([r[0] - 8, r[1]], [r[0] + 8, r[1]], s));
  return add(w ? schrift([(p[0] + q[0]) / 2, p[1] + 30], t) : schrift([p[0] - 14, (p[1] + q[1]) / 2], t, "", "end"));
}
/* x² mit zwei Streifen, oben rechts die Ecke. x, y: linke obere Ecke vom ganzen Quadrat. h: Breite der Streifen als Text und in Pixeln. */
function ganz(add, { x, y, Q, B, h, streifen = h + "x", ecke = "?", px = 38 }) {
  const m = (a, b, t, k) => t && add(gross(schrift([a, b], t, k), px));
  feld(add, x, y + B, Q, Q, "A"); feld(add, x + Q, y + B, B, Q, "R"); feld(add, x, y, Q, B, "R"); add(rechteck(x + Q, y, B, B, { fill: "none", stroke: LI, "stroke-width": 4, "stroke-dasharray": "8 7" }));
  m(x + Q / 2, y + B + Q / 2, "x²", "t-klein"); m(x + Q + B / 2, y + B + Q / 2, streifen, "t-gross"); m(x + Q / 2, y + B / 2, streifen, "t-gross"); m(x + Q + B / 2, y + B / 2, ecke, "t-z");
  const u = y + B + Q + 16; mass(add, [x, u], [x + Q, u], "x"); mass(add, [x + Q, u], [x + Q + B, u], h); mass(add, [x - 16, y + B], [x - 16, y + B + Q], "x"); mass(add, [x - 16, y], [x - 16, y + B], h);
  return { ex: x + Q, ey: y, B };
}
/* x² + 6x + 5 mit kleinen Quadraten. Zeitleiste: 300–1900 die 9 Quadrate der Ecke fallen hinein, 2300–3200 neun Lücken (− 9) rutschen nach rechts,
   3700–5600 die 5 losen Quadrate füllen fünf der Lücken, danach bleiben 4 Lücken. */
const PX = 40, T1 = 2000, T2 = 3500, T3 = 6600;
function sechs(svg, t) {
  const add = leeren(svg, 384), g = ganz(add, { x: 74, y: 16, Q: 176, B: 3 * PX, h: "3", ecke: t < 250 ? "?" : "" }), hx = 470, hy = 50, k = (x, y, attr) => add(rechteck(x + 2, y + 2, PX - 4, PX - 4, attr));
  let n = 0;
  for (let i = 0; i < 9; i++) { const u = weich(t, 300 + i * 130, 500); if (!u) continue; if (u === 1) n++; k(g.ex + i % 3 * PX + (1 - u) * 120, g.ey + Math.floor(i / 3) * PX - (1 - u) * 90, { fill: LI, "fill-opacity": .35, stroke: LI, "stroke-width": 3, opacity: u }); }
  if (n) add(gross(schrift([g.ex + 60, g.ey + 60], n, "t-z")));
  const v = weich(t, 2300, 900), rest = [], alle = 5;
  for (let i = 0; i < 9; i++) if (v) {
    const voll = i < alle ? weich(t, 3700 + i * 320, 550) : 0; k(misch([g.ex], [hx], v)[0] + i % 3 * PX, misch([g.ey], [hy], v)[0] + Math.floor(i / 3) * PX, { fill: "var(--papier)", "fill-opacity": .6, stroke: LI, "stroke-width": 4, "stroke-dasharray": "7 6" });
    rest.push(voll);
  }
  for (let i = 0; i < alle; i++) { const u = rest[i] || 0, p = misch([450 + i * 46, 262], [hx + i % 3 * PX, hy + Math.floor(i / 3) * PX], u); k(p[0], p[1], { fill: TX, "fill-opacity": .3, stroke: TX, "stroke-width": 3 }); }
  if (!rest[0]) add(gross(schrift([562, 336], "+ 5"), 40));
  if (v === 1) { const s = add(gross(schrift([hx + 134, hy + 60], t < 5600 ? "− 9" : "− 4", "t-z", "start"), 44)); if (t >= 5600) s.setAttribute("opacity", weich(t, 5600, 400)); }
  if (t >= 5900) { const s = add(gross(schrift([hx + 86, 214], "5 da, 9 gebraucht"), 30)); s.setAttribute("opacity", weich(t, 5900, 400)); }
}
const stueck = (svg, von, bis) => spiel(svg, bis - von, t => sechs(svg, von + t));

/* ---------- Der Garten: 1 m = 190 Einheiten, Schlauch bei x = 0 in 1 m Höhe, Strahl y = −x² + 2x + 1 ----------
   spur: bis zu diesem x fließt Wasser. prof: x vom Professor, hoch: Sprung in Metern, trifft: [x, y] mit Spritzern, marken: A, B, C am Boden */
const MG = 190, GX = x => 72 + x * MG, GY = y => 516 - y * MG, wasser = x => -x * x + 2 * x + 1, LANDE = 1 + Math.sqrt(2), WA = "#2f86c4";
const imBild = (p, t, farbe = "#24221f", px, anker = "middle") => { const e = schrift(p, t, "", anker); e.style.fill = farbe; e.style.stroke = "#fff"; if (px) e.style.fontSize = px + "px"; return e; };
function garten(svg, { spur = 0, prof = null, hoch = 0, kipp = 0, trifft = null, t = 0, nass = false, marken = false, zettel = true, pfuetze = null, nach, wie = trifft ? "erschrickt" : nass ? "verlegen" : "steht" } = {}) {
  svg.classList.add("hell"); const add = leeren(svg, 600);
  add(rechteck(0, 0, 720, 600, { fill: "#cdeafc" })); add(rechteck(0, GY(0), 720, 90, { fill: "#8cc36c" }));
  for (const [x, y] of [[250, 548], [515, 540], [690, 556]]) add(el("path", { d: `M${x} ${y}l-7 -13M${x} ${y}v-16M${x} ${y}l7 -13`, stroke: "#5f9444", "stroke-width": 3, "stroke-linecap": "round" }));
  if (pfuetze !== null) add(el("ellipse", { cx: GX(pfuetze), cy: GY(0) + 12, rx: 74, ry: 11, fill: WA, opacity: .6 }));
  if (prof !== null && profAn) { const p = add(el("g", { class: "prof-figur", "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${GX(prof)} ${GY(hoch) + 4}) rotate(${kipp}) scale(2.14)` })); p.innerHTML = profBild(wie);
    if (nass) p.insertAdjacentHTML("beforeend", `<g fill="${WA}">${[[-24, -84], [20, -100], [-16, -44], [22, -40], [-50, -84], [4, -66]].map(([x, y], i) => { const f = (t / 700 + i * .37) % 1; return `<path d="M${x} ${y + f * 26}q-4 7 0 9q4 -2 0 -9z" opacity="${1 - f * .7}"/>`; }).join("")}</g>`); }
  if (spur > 0) { const q = []; for (let i = 0; i <= 60; i++) { const x = spur * i / 60; q.push([GX(x), GY(wasser(x))]); } const s = { points: punkte(q), fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }; add(el("polyline", { ...s, stroke: WA, "stroke-width": 13 })); add(el("polyline", { ...s, stroke: "#bfe4fb", "stroke-width": 4, "stroke-dasharray": "22 16", "stroke-dashoffset": -t / 6 })); }
  if (trifft) for (let i = 0; i < 11; i++) { const f = (t / 520 + i * .29) % 1, w = (i * 47 % 170 + 5) * Math.PI / 180, r = 22 + 74 * f; add(el("circle", { cx: GX(trifft[0]) + Math.cos(w) * r * (i % 2 ? 1 : .8), cy: GY(trifft[1]) - Math.sin(w) * r + 80 * f * f, r: 7 - 3 * f, fill: WA, opacity: 1 - .8 * f })); }
  // Schlauch: liegt am Boden, geht am Ständer hoch, die Düse zeigt schräg nach oben
  add(el("path", { d: `M0 ${GY(0) + 26}H${GX(0) - 30}Q${GX(0) - 12} ${GY(0) + 24} ${GX(0) - 14} ${GY(.5)}V${GY(.93)}`, fill: "none", stroke: "#2f7d46", "stroke-width": 13, "stroke-linecap": "round" }));
  add(linie([GX(0) + 2, GY(0) + 4], [GX(0) - 6, GY(.86)], { stroke: "#6b4a2c", "stroke-width": 11 })); add(linie([GX(-.09), GY(.8)], [GX(0) - 2, GY(1) + 3], { stroke: "#d6402b", "stroke-width": 22 })); 
  const w = { stroke: "#24221f", "stroke-width": 4 }; if (!marken) { add(linie([GX(0), 556], [GX(3.2), 556], w)); for (const x of [0, 2]) { add(linie([GX(x), 546], [GX(x), 566], w)); add(imBild([GX(x) + (x ? 0 : 0), 584], x ? "2 m" : "0", undefined, 30)); } }
  if (marken) for (const [n, x] of [["A", .5], ["B", 1], ["C", 1.5]]) { add(el("path", { d: `M${GX(x)} ${GY(0) + 8}l-15 24h30z`, fill: "#8a1660" })); add(imBild([GX(x), GY(0) + 56], n, "#8a1660", 46)); }
  if (zettel) { add(rechteck(14, 14, 336, 62, { fill: "#fff", stroke: "#24221f", "stroke-width": 3 })); add(imBild([182, 47], "y = −x² + 2x + 1", undefined, 38)); }
  nach?.(add);
}
const verlauf = (ms, f, alt = () => false) => new Promise(g => { if (ruhig) { f(1, 0); return g(); } const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, t); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
/* ---------- Film: Das Foto ----------
   Drehbuch: entwurf/drehbuecher/scheitel.md. Gezeichnet in 390 × 314 Punkten, unten bleiben rund 54 für die Knöpfe frei.
   Das Wasser fliegt genau auf y = −x² + 2x + 1, 1 m = 80 Punkte, der Professor ist 1,80 m groß. 1 m und die Höhe 2 m kommen nie vor, dort steht auch niemand. */
const strahlFilm = (() => {
  const R = "#3b2c21", D = "#24221f", LI = "#8a1660", m0 = 720 / 390, mix = (a, b, u) => a + (b - a) * u;
  const G = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, F = (d, fill, a = {}) => el("path", { d, fill, ...a }), Z = (d, st = R, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const K = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), C = (cx, cy, r, fill, a = {}) => el("circle", { cx, cy, r, fill, ...a }), T = (x, y, t, gr, f = D, an = "middle") => { const e = el("text", { x, y, "text-anchor": an, "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
  /* Was sich nicht ändert, wird nur einmal gezeichnet. Das schont langsame Handys */
  const lager = new Map(), einmalig = (k, f) => { if (!lager.has(k)) lager.set(k, f()); return lager.get(k); };
  const wolke = ({ x, y, b, h, kopf }, op, ...inhalt) => { const g = G({ opacity: op }); gedankenblase(e => g.append(G({ transform: "scale(.5)" }, e)), { x: 2 * x, y: 2 * y, b: 2 * b, h: 2 * h, kopf: kopf.map(v => 2 * v) }); g.append(...inhalt); return g; };
  /* Professor: hand, hand2 = Punkte für die vordere und hintere Hand, dreh um die Füße */
  function prof({ x, y, gr = 150, spiegel = false, haltung = "steht", ge, hand, hand2, dreh = 0, schritt }) {
    const m = gr / 160, o = { ...PROFFIGUR.HALTUNG[haltung] }; if (ge) { PROFFIGUR.GESICHT.film = PROFFIGUR.GESICHT[ge] || GE[ge]; o.gesicht = "film"; } if (schritt !== undefined) o.schritt = schritt;
    const arm = (z, sx) => { const r = dreh * Math.PI / 180, p = z[0] - x, q = z[1] - y, dx = (p * Math.cos(r) + q * Math.sin(r)) / m * (spiegel ? -1 : 1) - sx, dy = (q * Math.cos(r) - p * Math.sin(r)) / m + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI, l = Math.hypot(dx, dy) / 44, k = Math.acos(Math.min(1, l)) * 180 / Math.PI, s = sx < 0 ? 1 : -1; return [w - k * s, w + k * s, Math.max(1, l)]; };
    if (hand) o.arm = arm(hand, -10); if (hand2) o.arm2 = arm(hand2, 12); const g = G({ class: "prof-figur", transform: `translate(${x} ${y}) rotate(${dreh}) scale(${spiegel ? -m : m} ${m})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(o); return g;
  }
  function kind({ x, y, gr = 104, blick = [0, 0], mund = "ernst", hand, hand2, schritt = 0, vor = -1 }) {
    const m = gr / 102, p = (z, w) => z ? [(z[0] - x) / m, (z[1] - y) / m] : w, g = G({ transform: `translate(${x} ${y}) scale(${m})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: R, "stroke-width": 1.6 });
    g.append(Z(`M-6-34L${-7 - schritt} 0M6-34L${7 + schritt} 0`, "#2f4870", 9), Z(`M${-7 - schritt}-2h${6 * vor}M${7 + schritt}-2h${6 * vor}`, "#37312e", 7), F("M-14-36Q-14-68 0-70Q14-68 14-36Z", HEMD), C(0, -84, 15, "#f2c6a0"), F("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", HAAR));
    for (const q of [-5.6, 5.6]) g.append(C(q, -83, 4.3, "#fff", { "stroke-width": 1 }), C(q + blick[0] * 2.2, -83 + blick[1] * 2.2, 2, "#1d1a19", { stroke: "none" }));
    g.append(Z({ froh: "M-5-75.5Q0-71 5-75.5", ernst: "M-4-75H5", offen: "M-2-75.5a2.2 2.4 0 1 0 4 0z" }[mund], R, 1.6), Z(`M-11-60L${p(hand, [-24, -42])}M11-60L${p(hand2, [24, -42])}`, "#f2c6a0", 7)); return g;
  }
  const HEMD = "#e8730c", HAAR = "#6b4320", B = "#2f86c4", O = { x: 52, y: 232, m: 80 }, X2 = O.x + 2 * O.m, GR = 1.8 * O.m, KX = 356;
  const GE = (() => { const r = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, g = "#8f8779", a = (x, dx, dy, k = 1) => `<ellipse cx="${x}" cy="-116" rx="${5 * k}" ry="${6 * k}" fill="#fff" stroke="${r}" stroke-width="1.2"/><circle cx="${x + dx}" cy="${-116 + dy}" r="2.1" fill="#1d1a19"/>`;
    return { schaut: a(-9.8, .2, -3.2) + a(3.8, .2, -3.2) + s("M-13.6-125.6q3-2 6-.8M.6-126.2q4-2.4 7.2.4", g, 2.6) + s("M-6-98H1.6", r, 1.7),
      stolz: s("M-15-115q4.6-5 9.4 0M-.6-115q4.6-5 9.4 0", r, 2.2) + s("M-15.6-124q4.6-3.4 9-1M0-125q4.6-3 9.6.4", g, 2.6) + s("M-9.4-100.6Q-2.6-94 4.8-101.4", r, 2),
      selig: s("M-15-116q4.6 4.6 9.4 0M-.6-116q4.6 4.6 9.4 0", r, 2.2) + s("M-15.6-125q4.6-3.4 9-1M0-126q4.6-3 9.6.4", g, 2.6) + s("M-8.6-100Q-2.6-95 4-100.6", r, 2),
      platsch: s("M-15.4-118.6l7 2.8-7 2.8M9.4-118.6l-7 2.8 7 2.8", r, 2.2) + s("M-16-126l8 2M10-126.4l-8 2.4", g, 2.6) + `<ellipse cx="-2.6" cy="-97.6" rx="3.4" ry="3" fill="#6b1d1d" stroke="${r}" stroke-width="1.1"/>`,
      erschrickt: a(-10.2, -1.6, .6, 1.2) + a(4.4, -1.6, .6, 1.2) + s("M-16-128q4-3.4 8-1.4M.4-129.4q4-3 8.4 0", g, 2.6) + `<ellipse cx="-2.6" cy="-96.8" rx="2.8" ry="3.2" fill="#6b1d1d" stroke="${r}" stroke-width="1.1"/>` }; })();
  const hoch = x => -x * x + 2 * x + 1, ort2 = (o, x, h = hoch(x)) => [o.x + x * o.m, o.y - h * o.m], LAND = 1 + Math.SQRT2;
  const wasserbahn = (o, bis, dick = 7, t = 0) => { const d = "M" + Array.from({ length: 41 }, (_, i) => ort2(o, bis * i / 40).map(v => v.toFixed(1)).join(" ")).join("L"); return G({}, Z(d, B, dick), Z(d, "#bfe4fb", dick * .32, { "stroke-dasharray": `${dick * 1.6} ${dick * 1.2}`, "stroke-dashoffset": (-t / 9).toFixed(1) })); };
  const schlauch = (o, von = -10) => { const { x, y, m } = o; return G({}, Z(`M${von} ${y + 12}H${x - m * .2}Q${x - m * .08} ${y + 10} ${x - m * .08} ${y - m * .5}V${y - m * .9}`, "#2f7d46", m * .075), Z(`M${x + 1} ${y + 2}L${x - m * .03} ${y - m * .86}`, "#6b4a2c", m * .06), Z(`M${x - m * .1} ${y - m * .8}L${x} ${y - m * .99}`, "#d6402b", m * .12, { "stroke-linecap": "butt" })); };
  const garten = () => einmalig("garten", () => { const g = G({}, K(0, 0, 390, 316, "#cdeafc"), K(0, 218, 390, 98, "#8cc36c")); for (const [x, y] of [[24, 292], [150, 282], [276, 270], [368, 262], [120, 226], [292, 226]]) g.append(Z(`M${x} ${y}l-4-7M${x} ${y}v-9M${x} ${y}l4-7`, "#5f9444", 1.8)); return g; });
  /* Maßband vom Schlauch bis zu ihm. u: 0 bis 1 ausgerollt. Das Schild hängt am Ende, nicht in der Mitte */
  const band = (u, schild = u === 1) => { const y = O.y + 13, x = O.x + 2 * O.m * u, g = G({}, Z(`M${O.x} ${y - 6}v12`, LI, 3), Z(`M${O.x} ${y}H${x}`, "#fff", 7, { "stroke-linecap": "butt" }), Z(`M${O.x} ${y}H${x}`, LI, 2.6, { "stroke-linecap": "butt" }), Z(`M${x} ${y - 6}v12`, LI, 3)); if (schild) g.append(K(x - 48, y - 11, 42, 22, "#fff", { rx: 4, stroke: LI, "stroke-width": 2 }), T(x - 27, y, "2 m", 16, LI)); return g; };
  const platz = () => el("ellipse", { cx: X2, cy: O.y + 1, rx: 27, ry: 6, fill: "#fff", stroke: LI, "stroke-width": 2.6 });
  const tropfenform = (x, y, m, w = 0, o = 1) => F("M0-8Q7 2 0 6Q-7 2 0-8Z", "#a9dcf5", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${w}) scale(${m})`, stroke: "#3f8fd2", "stroke-width": 1.4, opacity: o });
  /* Spritzer rund um die Stelle, an der das Wasser trifft */
  const spritzt = (x, y, t, m = 1) => G({}, ...Array.from({ length: 9 }, (_, i) => { const f = (t / 480 + i * .29) % 1, w = (i * 47 % 170 + 5) * Math.PI / 180, r = (9 + 34 * f) * m; return tropfenform(x + Math.cos(w) * r, y - Math.sin(w) * r + 34 * f * f * m, (1.05 - .4 * f) * m, Math.cos(w) * 60, 1 - .7 * f); }));
  const tropft = (x, y, m, t) => G({ class: "prof-figur" }, ...[[-26, -84], [28, -92], [-22, -46], [23, -50], [-32, -108], [32, -66]].map(([a, b], i) => { const f = (t / 900 + i * .37) % 1; return tropfenform(x + a * m, y + (b + 26 * f) * m, .85 * m, 0, 1 - .7 * f); }));
  /* Regenschirm, x, y = Griff. dreh -90: quer nach links */
  const schirm = (x, y, m, dreh) => G({ class: "prof-figur", transform: `translate(${x} ${y}) rotate(${dreh}) scale(${m})` }, Z("M0-74V2q0 9-8 7", "#4a3a2c", 3.4), F("M-50-52Q-42-88 0-88Q42-88 50-52Q42-58 33-52Q25-58 17-52Q8-58 0-52Q-8-58-17-52Q-25-58-33-52Q-42-58-50-52Z", "#f7c600", { stroke: R, "stroke-width": 2.2 }), Z("M-17-52Q-14-80 0-88Q14-80 17-52M0-88v-7", R, 1.6));
  const kamera = (x, y, m) => G({ transform: `translate(${x} ${y}) scale(${m})` }, K(-13, -9, 26, 18, "#37424f", { rx: 3, stroke: "#15171c", "stroke-width": 1.8 }), K(-6, -13, 10, 5, "#37424f", { stroke: "#15171c", "stroke-width": 1.4 }), C(0, 0, 6.5, "#8fc7ea", { stroke: "#15171c", "stroke-width": 2 }));
  /* Kind mit Kamera. auge: 0 vor dem Bauch, 1 am Auge */
  const fotokind = (x, y, gr, { auge = 0, blick = [-1, -.2], mund = "froh" } = {}) => { const m = gr / 104, kx = x - mix(34, 19, auge) * m, ky = y - mix(62, 83, auge) * m; return G({}, kind({ x, y, gr, blick, mund, hand: [kx - 7 * m, ky + 7 * m], hand2: [kx + 9 * m, ky + 8 * m] }), kamera(kx, ky, 1.05 * m)); };
  /* Denkblase: Wo unten am Boden liegt der höchste Punkt? mass: mit Abstand vom Schlauch */
  const wo = (x, y, m, mass) => { const q = { x: x - 1.2 * m, y, m }, s = ort2(q, 1), g = G({}, Z(`M${q.x - 8} ${y}H${q.x + 2.8 * m}`, "#5f9444", 3), wasserbahn(q, LAND, 5), schlauch(q, q.x - 11)); g.append(Z(`M${s[0]} ${s[1] + 6}V${mass ? y : y - 23}`, LI, 2.4, { "stroke-dasharray": "4 5" }), C(...s, 4.6, LI));
    if (mass) g.append(Z(`M${q.x} ${y + 10}H${s[0]}M${q.x} ${y + 5}v10M${s[0]} ${y + 5}v10`, LI, 2.6), T(s[0] + 26, y + 14, "? m", 21, LI)); else g.append(T(s[0], y - 12, "?", 24, LI)); return g; };
  const steht = (ge, o = {}) => prof({ x: X2, y: O.y + 3, gr: GR, ge, ...o }), wasser = (bis, t) => wasserbahn(O, bis, 8, t);
  /* Der Zettel, die 2 steht als eigenes Stück darin */
  const breit = (e, b) => { e.setAttribute("textLength", b); return e; }, zettel = () => G({}, K(8, 10, 215, 48, "#fff", { stroke: D, "stroke-width": 2, rx: 2 }), breit(T(20, 35, "y = −x² +", 25, D, "start"), 101), T(139, 35, "2", 25), breit(T(147, 35, "x + 1", 25, D, "start"), 56));
  const TEIL = {
    /* Ein Foto unter dem Wasserbogen: Wo ist er am höchsten? */
    frage(add, t, ms) { add(garten()); add(schlauch(O)); add(fotokind(KX, 244, 112)); add(prof({ x: 262, y: O.y + 3, gr: GR, ge: "schaut" })); add(wolke({ x: 72, y: 5, b: 160, h: 118, kopf: [238, 108] }, weich(t, 100, 250) * (1 - weich(t, ms - 180, 180)), wo(152, 96, 36))); },
    /* Er nimmt die 2 aus der Gleichung und misst 2 m vom Schlauch ab */
    misst(add, t) {
      const kreis = weich(t, 250, 350), flug = weich(t, 750, 1200), roll = weich(t, 1300, 700), geh = weich(t, 1650, 750); add(garten()); if (roll === 1) add(platz()); if (roll) add(band(roll)); add(schlauch(O)); add(fotokind(KX, 244, 112)); add(zettel());
      if (kreis) add(C(139, 35, mix(24, 13, kreis), "none", { stroke: LI, "stroke-width": 3.4, opacity: kreis }));
      add(prof({ x: mix(262, X2, geh), y: O.y + 3, gr: GR, ge: geh === 1 ? "stolz" : "schaut", ...(geh > 0 && geh < 1 ? { schritt: t / 90 } : {}) })); if (flug && roll < 1) add(T(mix(139, X2 - 34, flug), mix(35, O.y + 13, flug), "2", mix(25, 18, flug) + 12 * Math.sin(Math.PI * flug), LI));
    },
    /* Wasser an, mitten ins Gesicht */
    nass(add, t) { const u = Math.min(1, t / 480), trifft = u === 1; add(garten()); add(platz()); add(band(1)); add(fotokind(KX, 244, 112, { mund: trifft ? "offen" : "froh" })); add(steht(trifft ? "platsch" : "stolz", { dreh: trifft ? 2.4 * Math.sin(t / 45) : 0 })); add(wasser(1.86 * u, t)); add(schlauch(O)); if (trifft) { const p = ort2(O, 1.86); add(spritzt(p[0] + 3, p[1], t, .9)); add(tropft(X2, O.y, .95, t)); } },
    /* Mit Schirm. Das Wasser kommt darunter durch, er ist zufrieden */
    schirm(add, t) { const h = [X2 + 27, 116 + 1.6 * Math.sin(t / 260)], p = ort2(O, 1.9), auf = weich(t, 0, 300); add(garten()); add(platz()); add(band(1)); add(fotokind(KX, 244, 112, { mund: "offen" })); add(schirm(h[0], h[1], 1.1 * mix(.6, 1, auf), -9)); add(steht("selig", { hand2: h })); add(wasser(1.9, t)); add(schlauch(O)); add(spritzt(p[0] + 3, p[1], t, .85)); add(tropft(X2, O.y, .95, t)); },
    /* Schirm quer: Der Strahl schiebt ihn aus dem Bild. Das Kind drückt ab */
    schiebt(add, t) {
      const dreh = weich(t, 150, 350), s = Math.max(0, t - 480) / 1350, weg = 56 * dreh + 24 * Math.min(1, s * 2) + 160 * s * s, x = X2 + weg, h = [mix(X2 + 27, x - 20, dreh), mix(116, 140, dreh)], spitze = (h[0] - 88 * .8 - O.x) / O.m, bis = dreh < 1 ? mix(1.9, spitze + .06, dreh) : (spitze > 2.05 ? LAND : spitze + .06), p = ort2(O, bis), blitz = t > 1420 && t < 1560;
      add(garten()); add(platz()); add(band(1)); if (weg > 45) add(Z(`M${X2 + 32} ${O.y + 3}H${x - 6}M${X2 + 38} ${O.y + 8}H${x + 4}`, "#6b4a2c", 3)); add(prof({ x, y: O.y + 3, gr: GR, ge: "erschrickt", dreh: 11 * dreh, [dreh > .5 ? "hand" : "hand2"]: h })); add(schirm(h[0], h[1], mix(1.1, .8, dreh), mix(-9, -80, dreh))); add(wasser(bis, t)); add(schlauch(O)); if (bis < LAND - .02) add(spritzt(p[0] - 3, p[1], t, .95));
      if (weg > 45) add(Z(`M${x - 34} 190h-22M${x - 30} 204h-32M${x - 26} 218h-20`, D, 3)); add(fotokind(KX, 246, 114, { auge: weich(t, 700, 350), mund: "ernst" })); if (t > 1420) { add(C(KX - 20, 153, 15, "#fff", { opacity: 1 - weich(t, 1500, 300) })); add(T(KX - 26, 66, "Klick!", 24)); } if (blitz) add(K(0, 0, 390, 316, "#fff", { opacity: .75 }));
    },
    /* Das Foto: ein schöner Bogen, am Rand ein Schuh und eine rote Socke */
    foto(add, t) {
      const u = weich(t, 0, 320); add(einmalig("wiese", () => K(0, 0, 390, 316, "#b9dca0"))); add(G({ transform: `translate(195 ${mix(300, 132, u)}) rotate(${mix(12, -3, u)}) scale(1.12) translate(-183 -122)` }, einmalig("foto", () => { const q = { x: 104, y: 168, m: 58 }, clip = el("clipPath", { id: "fotorand" }); clip.append(K(66, 32, 234, 154, "#fff"));
        return G({}, clip, K(52, 18, 262, 208, "#fff", { stroke: "#8d8573", "stroke-width": 2.5 }), G({ "clip-path": "url(#fotorand)" }, K(66, 32, 234, 154, "#cdeafc"), K(66, 158, 234, 28, "#8cc36c"), wasserbahn(q, LAND, 6), schlauch(q, 60), G({ class: "prof-figur" }, F("M306 124L276 135L281 151L306 144Z", "#d6402b", { stroke: R, "stroke-width": 1.8 }), F("M281 133L271 117Q261 114 263 124L272 151Q277 157 284 152Z", "#37312e", { stroke: R, "stroke-width": 1.8 })))); })));
      add(Z(`M356 330L${mix(340, 322, u)} ${mix(330, 236, u)}`, "#f2c6a0", 20)); if (t > 700) add(C(195 + 92 * 1.12, 134, 27 + 2 * Math.sin(t / 110), "none", { stroke: LI, "stroke-width": 3.4, opacity: weich(t, 700, 200), class: "prof-figur" }));
    },
    /* Bei 2 m war es falsch. Wie weit weg vom Schlauch ist die richtige Stelle? */
    schluss(add, t) { add(garten()); add(platz()); add(band(1)); add(wasser(LAND, t)); add(schlauch(O)); add(prof({ x: 330, y: O.y + 3, gr: 118, ge: "schaut" })); add(tropft(330, O.y + 3, .8, t)); add(wolke({ x: 222, y: 3, b: 166, h: 104, kopf: [330, 118] }, 1, wo(296, 74, 27, true))); }
  };
  return { fotokind, bild: (svg, teil, t = 0, ms = 0) => { svg.setAttribute("viewBox", "0 0 720 580"); svg.replaceChildren(G({ transform: `scale(${m0})` })); const g = svg.firstChild; TEIL[teil](e => (g.append(e), e), t, ms); } };
})();
const FOTOTEXT = "Ein Kind möchte Professor Daumen unter einem Wasserbogen fotografieren. Auf einem Zettel steht y = −x² + 2x + 1. Er nimmt die 2 aus + 2x, misst 2 Meter vom Schlauch ab und stellt sich dort hin. Das Wasser trifft ihn im Gesicht. Mit Regenschirm trifft es ihn darunter. Als er den Schirm quer hält, schiebt ihn der Strahl aus dem Bild, und das Kind drückt ab. Auf dem Foto sieht man nur den Bogen, einen Schuh und eine Socke. Die Frage ist noch offen: Wie weit weg vom Schlauch ist die Stelle, über der das Wasser am höchsten ist?";
const FOTOABLAUF = [["frage", 2950], ["misst", 3000], ["nass", 1750], ["schirm", 2300], ["schiebt", 2050], ["foto", 2200], ["schluss", 1400]];
async function szeneFoto(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf; blase.hidden = true; ziel.innerHTML = `<svg role="img" aria-label="${FOTOTEXT}"></svg>`; const svg = ziel.firstChild;
  if (ruhig) { strahlFilm.bild(svg, "schluss"); return fertig(); }
  for (const [teil, ms] of FOTOABLAUF) {
    await new Promise(f => { const t0 = performance.now(); let vor = -99; (function s(jetzt) { const t = Math.min(Math.max(jetzt - t0, 0), ms); if (t - vor > 24 || t === ms) { strahlFilm.bild(svg, teil, t, ms); vor = t; } t < ms && !alt() ? requestAnimationFrame(s) : f(); })(t0); });
    if (alt()) return;
  }
  fertig();
}

/* ---------- 1 Der Wasserstrahl ---------- */
const L1 = o => garten($("l1"), { spur: LANDE, prof: 2.98, nass: true, marken: true, ...o }); L1();
beimZeigen["strahl-1"] = einmal(filmBuehne($("strahl-1"), szeneFoto));
auswahl($("a-film"), { frage: "Über welcher Stelle ist das Wasser am höchsten: A, B oder C?", antworten: [
  ["A", false, "Über A steigt das Wasser noch. Es wird danach noch höher."],
  ["B", true, "Über B ist der höchste Punkt. Der Strahl beginnt am Schlauch in 1 m Höhe. Dort, wo der Professor stand, ist er wieder 1 m hoch. B liegt genau in der Mitte dazwischen."],
  ["C", false, "Über C fällt das Wasser schon wieder."]],
  dann: () => { const f = $("strahl-1").querySelector(".ecke"); f.className = "film-ecke"; $("film-noch").hidden = true; bewegung($("l1"), 3600, t => { const o = Math.min(1, Math.max(0, (t - 2200) / 300)); L1({ t, nach: add => {
    const u = weich(t, 300, 800), v = weich(t, 1300, 900); add(linie([GX(1), GY(2)], [GX(1), GY(2 - 2 * u)], { stroke: "#1d6b34", "stroke-width": 6, "stroke-dasharray": "14 12" }));
    for (const x of [0, 2]) { const q = add(el("circle", { cx: GX(x), cy: GY(1), r: 12, fill: "#8a1660" })); blinkt(q, t, 1000); strecke(add, [GX(x), GY(1)], [GX(1 + (x - 1) * .04), GY(1)], "#8a1660", v); }
    if (o) for (const x of [.5, 1.5]) add(imBild([GX(x), GY(1) + 34], "gleich", "#8a1660", 32)).setAttribute("opacity", o); } }); }, 72); } });

/* ---------- 2 Die Mitte ---------- */
const M1 = { x: [0, 8], y: [0, 7], ux: 66, kurven: [{ d: 5, e: 2 }], punkte: [[3, 6, "A", TX, -20, 0], [7, 6, "B", TX, 20, 0]], deckel: [.3, 7.1, .3, 5.4, 1, 1.5] };
koord($("m1"), M1);
felder($("a-mitte"), einFeld({ frage: "An welcher Stelle x liegt der Scheitel?", vor: "x =", wert: 5, dann: () => aufdecken($("m1"), M1, { a: 1, d: 5, e: 2, w: 2, h: 6, wt: "2" }),
  ok: "Eine Parabel ist spiegelgleich. Der Scheitel liegt genau in der Mitte zwischen zwei gleich hohen Punkten. Von A bis B sind es 4, die Hälfte ist 2, und 3 + 2 = 5. Die grüne Linie ist die Symmetrieachse.",
  fehler: [{ wert: 2, text: "2 ist es von A bis zur Mitte. Aber A liegt nicht bei 0, sondern bei 3." }, { wert: 4, text: "4 ist der Abstand von A bis B. Gesucht ist die Stelle auf der x-Achse." }, { wert: 10, text: "Du hast 3 und 7 zusammengezählt. Für die Mitte brauchst du davon die Hälfte." }, { wert: 6, text: "6 ist die Höhe von A und B. Gefragt ist, wie weit rechts der Scheitel liegt." }, { wert: 3, text: "Bei 3 liegt A. Dort ist die Parabel noch 6 hoch." }, { wert: 7, text: "Bei 7 liegt B. Dort ist die Parabel schon wieder 6 hoch." }],
  sonst: "Links und rechts vom Scheitel sieht die Parabel gleich aus. Wie weit ist es von A bis B?", hilfen: ["A liegt bei x = 3 und B bei x = 7. Beide sind gleich hoch.", "Der Scheitel liegt genau in der Mitte. Von A bis B sind es 4, bis zur Mitte also 2.", "3 + 2 = 5."] }));

function tabelle(svg, ys, t = -1) {
  const add = leeren(svg, 336), L = 74, w = 91; const xs = [-6, -5, -4, -3, -2, -1, 0];
  add(rechteck(6, 16, 708, 66, { fill: "var(--tipp)", stroke: LE, "stroke-width": 3 })); add(rechteck(6, 82, 708, 66, { fill: "none", stroke: LE, "stroke-width": 3 })); add(gross(schrift([40, 49], "x"), 38)); add(gross(schrift([40, 115], "y"), 38));
  xs.forEach((x, i) => { const m = L + (i + .5) * w; add(linie([L + i * w, 16], [L + i * w, 148], { stroke: LE, "stroke-width": 3 })); add(gross(schrift([m, 50], mi(x)), 38)); add(gross(schrift([m, 116], typeof ys[i] === "number" ? mi(ys[i]) : ys[i], ys[i] === "…" ? "" : "t-gross"), 38)); });
  if (t >= 0) { [[0, 6, 120, 1100], [1, 5, 70, 300]].forEach(([a, b, h, ab]) => { const u = weich(t, ab, 700), m = L + 3.5 * w; if (u) for (const i of [a, b]) { const x = L + (i + .5) * w; add(el("path", { d: `M${x} 156Q${x} ${156 + h} ${x + (m - x) * u} ${156 + h * u}`, fill: "none", stroke: LI, "stroke-width": 5 })); } });
    const f = add(rechteck(L + 3 * w + 4, 20, w - 8, 124, { fill: "none", stroke: GR, "stroke-width": 7, opacity: weich(t, 1900, 300) })); blinkt(f, t, 2200); }
}
const TAB = [5, 0, "…", "…", "…", 0, 5]; tabelle($("m2"), TAB);
const KM = { x: [-7, 1], y: [-5, 6], ux: 58, rechts: true, oben: true };
kette($("a-tab"), [
  einFeld({ frage: "An welcher Stelle x liegt der Scheitel?", vor: "x =", wert: -3, dann: () => spiel($("m2"), 3200, t => tabelle($("m2"), TAB, t)), ok: "Gleiche y heißt gleich hoch: 0 und 0, 5 und 5. In der Mitte dazwischen liegt −3.",
    fehler: [{ wert: 3, text: "In der Tabelle sind alle x kleiner als 0. Da fehlt ein Minus. Die Taste dafür steht neben dem Feld." }, { wert: 0, text: "Bei x = 0 ist y = 5. Bei x = −1 ist y schon kleiner." }, { wert: -4, text: "Fast. Zähl ab: Von −5 bis −4 ist es 1 Schritt, von −4 bis −1 sind es 3." }, { wert: -2, text: "Fast. Zähl ab: Von −5 bis −2 sind es 3 Schritte, von −2 bis −1 nur 1." }, { wert: -6, text: "Du hast −5 und −1 zusammengezählt. Für die Mitte brauchst du davon die Hälfte." }],
    sonst: "Such in der unteren Zeile zwei gleiche Zahlen. Die Punkte sind dann gleich hoch.", hilfen: ["Bei x = −5 und bei x = −1 ist y = 0. Die beiden Punkte sind gleich hoch.", "Der Scheitel liegt in der Mitte zwischen −5 und −1.", "Von −5 bis −1 sind es 4 Schritte. Die Hälfte ist 2: −5 + 2 = −3."] }),
  einFeld({ frage: `Wie groß ist y dort? Setz x = −3 in ${nw("y = x² + 6x + 5")} ein.`, vor: "y =", wert: -4,
    dann: () => spiel($("m2"), 4800, t => { const n = Math.min(7, Math.floor((t - 200) / 220)), P7 = [[-6, 5], [-5, 0], [-4, -3], [-3, -4], [-2, -3], [-1, 0], [0, 5]]; koord($("m2"), { ...KM, kurven: t > 1900 ? [{ d: -3, e: -4, bis: -5.6 + 5.6 * weich(t, 1900, 1100) + .3 }] : [], punkte: P7.slice(0, Math.max(0, n)), nach: (add, P) => { if (t > 3000) scheitelName(add, $("m2"), P, 1, -3, -4, t, 3100); } }); }),
    ok: `(−3)² + 6 · (−3) + 5 = 9 − 18 + 5 = −4. Der Scheitel ist ${nw("S(−3|−4)")}. Das war viel Arbeit. Es geht auch ohne Tabelle.`,
    fehler: [{ wert: 32, text: "Du hast 9 + 18 + 5 gerechnet. 6 · (−3) ist aber −18." }, { wert: -22, text: "(−3)² ist +9, denn minus mal minus ergibt plus." }, { wert: 4, text: "Der Betrag stimmt. Rechne noch einmal: 9 − 18 ist kleiner als 0." }, { wert: -9, text: "9 − 18 = −9 stimmt. Jetzt fehlt noch + 5." }, { wert: -3, text: "−3 ist die Stelle x. Setz sie in die Gleichung ein." }],
    sonst: "Rechne Stück für Stück: zuerst (−3)², dann 6 · (−3), dann + 5.", hilfen: ["(−3)² = (−3) · (−3) = 9.", "6 · (−3) = −18.", "9 − 18 + 5 = −4."] })]);

/* ---------- 3 Die Ecke ---------- */
sechs($("e1"), 0);
felder($("a-ecke"), einFeld({ frage: "Wie viele kleine Quadrate passen in die lila Ecke?", wert: 9, dann: () => stueck($("e1"), 0, T1), ok: `3 · 3 = 9. Mit der Ecke wird es ein ganzes Quadrat. Jede Seite ist x + 3 lang: ${nw("x² + 6x + 9 = (x + 3)².")}`,
  fehler: [{ wert: 6, text: "Du hast 3 + 3 oder 3 · 2 gerechnet. Die Ecke ist 3 breit und 3 hoch." }, { wert: 3, text: "3 passen in eine Reihe. Wie viele Reihen sind es?" }, { wert: 5, text: "5 liegen daneben. In die Ecke passen mehr." }, { wert: 4, text: "4 fehlen noch, wenn du die 5 hineinlegst. Gefragt ist aber die ganze Ecke." }, { wert: 36, text: "Du hast 6 · 6 gerechnet. Die Ecke ist aber nur so breit wie ein Streifen." }],
  sonst: "Die Ecke ist so breit wie ein Streifen und genauso hoch.", hilfen: ["Jeder Streifen ist 3 breit. Darum ist die Ecke 3 breit und 3 hoch.", "Das sind 3 Reihen mit je 3 Quadraten: 3 · 3 = 9."] }));

sechs($("e2"), T1);
kette($("a-weg"), [
  { frage: "Wir legen die 9 dazu. Was müssen wir noch tun, damit y gleich bleibt?", dann: () => stueck($("e2"), T1, T2), hilfen: ["Setz zur Probe x = 0 ein. Vorher ist y = 0 + 0 + 5 = 5.", "Mit der 9 wäre y = 0 + 0 + 9 + 5 = 14, also um 9 zu groß."], antworten: [
    ["Nichts, das Quadrat ist jetzt voll.", false, "Setz zur Probe x = 0 ein. Vorher ist y = 5. Mit der 9 wäre y = 9 + 5 = 14. Das ist nicht mehr dieselbe Parabel."],
    ["Die 9 gleich wieder abziehen.", true, "+ 9 und − 9 sind zusammen 0. So ändert sich nichts, und trotzdem ist das Quadrat voll. Die neun gestrichelten Quadrate werden abgezogen."],
    ["Die 5 weglassen.", false, "Setz zur Probe x = 0 ein. Vorher ist y = 5. Ohne die 5 und mit der 9 wäre y = 9."]] },
  einFeld({ frage: "Hinter dem Quadrat steht noch − 9 + 5. Wie viel ist das zusammen?", wert: -4, dann: () => stueck($("e2"), T2, T3), ok: `9 abziehen und 5 dazu: Es bleiben 4, die fehlen. Also ${nw("y = (x + 3)² − 4.")}`,
    fehler: [{ wert: 4, text: "Es wird mehr abgezogen als dazukommt. Das Ergebnis ist kleiner als 0." }, { wert: -14, text: "Du hast 9 und 5 abgezogen. Die 5 wird aber dazugezählt." }, { wert: 14, text: "Vor der 9 steht ein Minus." }, { wert: -5, text: "Zähl auf dem Zahlenstrahl: Start bei −9, dann 5 nach rechts." }],
    sonst: "Start bei −9, dann 5 dazu.", hilfen: ["Von den neun Quadraten, die abgezogen werden, gleichen die fünf losen Quadrate fünf aus.", "9 − 5 = 4. Vier fehlen noch, also −4."] })],
  i => { $("z-ecke").innerHTML = ["y = x² + 6x + 5", `y = <span class="t1">x²</span> + <span class="t3">6x</span> <span class="t2">+ 9 − 9</span> + 5`, "y = (x + 3)² − 4"][i]; });

const K3 = { x: [-6, 6], y: [-5, 2], ux: 52, oben: true }, E3 = (o = {}) => koord($("e3"), { ...K3, kurven: [{ d: -3, e: -4 }, { d: 3, e: -4, farbe: LE }], nach: (add, P) => { add(gross(schrift(P(-3, -2), "A", "t-gross"), 46)); const b = add(gross(schrift(P(3, -2), "B"), 46)); b.style.fill = LE; }, ...o });
E3();
kette($("a-seite"), [
  { frage: "Welche Parabel gehört zu der Gleichung, A oder B?", hilfen: ["Beim Scheitel ist die Klammer 0, also x + 3 = 0.", "Setz ein: Für x = 3 ist 3 + 3 = 6. Für x = −3 ist −3 + 3 = 0."], antworten: [
    ["A, links", true, "Setz x = −3 ein: (−3 + 3)² − 4 = 0 − 4 = −4. Hier ist die Klammer 0."], ["B, rechts", false, "Setz zur Probe x = 3 ein: (3 + 3)² − 4 = 36 − 4 = 32. So hoch liegt der Scheitel von B nicht. Wann ist die Klammer 0?"]] },
  punktFeld({ frage: `Schreib den Scheitel von ${nw("y = (x + 3)² − 4")} auf.`, d: -3, e: -4, dann: () => wandern($("e3"), K3, 1, -3, -4), ok: `${nw("S(−3|−4)")}, genau wie mit der Tabelle. In der Klammer steht + 3, der Scheitel liegt aber bei −3. Hinter der Klammer bleibt das Vorzeichen.`,
    fd: [{ wert: 3, text: "In der Klammer steht + 3. Null wird sie aber für x = −3, denn −3 + 3 = 0." }, { wert: -4, text: "−4 ist die Höhe. Vorne steht, wie weit links oder rechts der Scheitel liegt." }], sd: "Für welches x ist x + 3 = 0? Diese Zahl steht vorne.", fe: [{ wert: 4, text: "Der Scheitel liegt unter der x-Achse. Welches Vorzeichen steht vor der 4?" }, { wert: -3, text: "−3 ist die Stelle x. Hinten steht die Höhe." }], se: "Die Klammer ist beim Scheitel 0. Was bleibt dann übrig?",
    hilfen: ["Vorne: Für x = −3 ist die Klammer 0.", "Hinten: 0² − 4 = −4. Also S(−3|−4)."] })]);

/* ---------- 4 Scheitelform ---------- */
/* Kurzfassung für die Regel: neun Plätze in der Ecke, die fünf losen Quadrate legen sich hinein, vier Plätze bleiben leer */
function fuenf(svg, t) {
  const add = leeren(svg, 384), g = ganz(add, { x: 74, y: 16, Q: 176, B: 3 * PX, h: "3", ecke: "" }), k = (x, y, attr) => add(rechteck(x + 2, y + 2, PX - 4, PX - 4, attr)), art = o => ({ fill: TX, "fill-opacity": .3, stroke: TX, "stroke-width": 3, ...o });
  for (let i = 0; i < 9; i++) k(g.ex + i % 3 * PX, g.ey + Math.floor(i / 3) * PX, { fill: LI, "fill-opacity": .12, stroke: LI, "stroke-width": 3, "stroke-dasharray": "7 6" });
  for (let i = 0; i < 5; i++) { const u = weich(t, 600 + i * 450, 700), p = misch([432 + i * 46, 262], [g.ex + i % 3 * PX, g.ey + Math.floor(i / 3) * PX], u); k(p[0], p[1], art()); }
  if (t < 600) add(gross(schrift([545, 336], "+ 5"), 40));
  for (const [y, w, ab, kl, px] of [[60, "9 gebraucht", 0, "t-z", 34], [110, "5 da", 3100, "", 34], [172, "4 fehlen: − 4", 3700, "t-z", 34]]) if (t >= ab) add(gross(schrift([530, y], w, kl), px)).setAttribute("opacity", ab ? weich(t, ab, 400) : 1);
}
fuenf($("r1"), 4200); beimZeigen["regel-1"] = einmal(() => spiel($("r1"), 4200, t => fuenf($("r1"), t)));
{ const add = leeren($("h1"), 384); ganz(add, { x: 90, y: 16, Q: 170, B: 126, h: "4", ecke: "16" }); add(gross(schrift([520, 230], "+ 10"))); $("h1").querySelectorAll("rect")[3].setAttribute("fill", LI); $("h1").querySelectorAll("rect")[3].setAttribute("fill-opacity", .22); }
$("heft-1").innerHTML = heftSchritte([["Schreib die Gleichung ab.", "y = x² + 8x + 10"], ["Such die Ecke: Halbiere die Zahl vor dem x, dann hoch 2.", '8 : 2 = 4 &nbsp; <span class="t2">4² = 16</span>'], ["Schreib die Ecke dazu und zieh sie gleich wieder ab. So bleibt y gleich.", 'y = x² + 8x <span class="t2">+ 16 − 16</span> + 10'], ["Die ersten drei Teile sind zusammen ein Quadrat.", "y = (x + 4)² − 16 + 10"], ["Rechne den Rest zusammen.", "y = (x + 4)² − 6"], ["Lies den Scheitel ab. Die Klammer ist 0 für x = −4.", 'S(<span class="t2">−4</span>|<span class="t1">−6</span>)']]);

/* x² + 10x + 28: t = −2: nichts bekannt, t = −1: Breite 5 bekannt, Ecke gesucht. 0–1500 fliegt die 25 in die Ecke, 1500–2600 rutscht − 25 nach rechts; ab 3000 wird daraus + 3 */
function zehn(t) {
  const add = leeren($("s1"), 392), g = ganz(add, { x: 80, y: 16, Q: 168, B: 136, h: t < -1 ? "?" : "5", streifen: t < -1 ? "" : "5x", ecke: t < -1 || t >= 1200 ? "" : "?" }), u = weich(t, 300, 900), v = weich(t, 1500, 800);
  if (u) { const p = misch([540, 40], [g.ex, g.ey], u); const r = add(rechteck(...p, 136, 136, { fill: LI, "fill-opacity": .3, stroke: LI, "stroke-width": 3 })); add(gross(schrift([p[0] + 68, p[1] + 68], "25", "t-z"))); blinkt(r, t, 1200); }
  if (v && t < 3300) { const p = misch([g.ex + 68, g.ey + 68], [560, 190], v); add(gross(schrift(p, "− 25", "t-z"))); }
  if (t < 3300) add(gross(schrift([560, 250], "+ 28"))); else { const s = add(gross(schrift([560, 220], "+ 3", "t-klein"), 52)); s.setAttribute("opacity", weich(t, 3300, 400)); }
}
zehn(-2);
kette($("a-s1"), [
  einFeld({ frage: "Wie breit ist ein Streifen?", wert: 5, dann: () => zehn(-1), ok: "Die Hälfte von 10 ist 5. Jeder Streifen ist 5 breit und x lang, also 5x groß.",
    fehler: [{ wert: 10, text: "10x haben beide Streifen zusammen. Wie breit ist einer?" }, { wert: 20, text: "Du hast verdoppelt. Es sind zwei gleiche Streifen, also halbiere die 10." }, { wert: 25, text: "25 ist die Ecke, die brauchst du gleich. Gefragt ist zuerst die Breite von einem Streifen." }, { wert: 28, text: "Die 28 gehört nicht zu den Streifen." }], sonst: "Beide Streifen zusammen sind 10x groß. Wie viel hat einer?", hilfen: ["Beide Streifen zusammen sind 10x. Sie sind gleich groß.", "Halbiere: 10 : 2 = 5. Ein Streifen ist 5 breit."] }),
  einFeld({ frage: "Welche Zahl kommt in die Ecke?", wert: 25, dann: () => spiel($("s1"), 2500, zehn), ok: "5 · 5 = 25. Die 25 kommt dazu und gleich wieder weg.",
    fehler: [{ wert: 5, text: "5 ist die Breite von einem Streifen. Die Ecke ist 5 breit und 5 hoch." }, { wert: 100, text: "Du hast 10² gerechnet. Ein Streifen ist aber nur halb so breit." }, { wert: 10, text: "10x haben beide Streifen zusammen. Wie breit ist einer?" }, { wert: 20, text: "Du hast verdoppelt. Ein Streifen ist 5 breit, die Ecke auch. Rechne 5 · 5." }, { wert: -25, text: "Die Ecke kommt zuerst dazu. Tipp sie ohne Minus ein." }, { wert: 28, text: "28 steht schon da. In die Ecke gehört eine andere Zahl." }],
    sonst: "Die Ecke ist so breit wie ein Streifen und genauso hoch.", hilfen: ["Ein Streifen ist 5 breit.", "Die Ecke ist 5 breit und 5 hoch: 5 · 5 = 25."] }),
  einFeld({ frage: "Rechne den Rest zusammen: − 25 + 28. Was kommt heraus?", wert: 3, dann: () => spiel($("s1"), 1300, t => zehn(2500 + t)), ok: `${nw("y = (x + 5)² + 3")}`,
    fehler: [{ wert: -3, text: "28 kommen dazu, nur 25 gehen weg. Es bleibt etwas übrig." }, { wert: 53, text: "Vor der 25 steht ein Minus." }, { wert: -53, text: "Vor der 28 steht ein Plus." }, { wert: 28, text: "Du hast vergessen, die Ecke wieder abzuziehen." }], sonst: "Start bei −25, dann 28 dazu.", hilfen: ["− 25 + 28 ist dasselbe wie 28 − 25.", "28 − 25 = 3."] }),
  punktFeld({ frage: `Schreib den Scheitel von ${nw("y = (x + 5)² + 3")} auf.`, d: -5, e: 3, dann: () => wandern($("s1"), { x: [-8, 2], y: [0, 7], ux: 60, rechts: true }, 1, -5, 3), ok: `${nw("S(−5|3)")}. Die Klammer ist 0 für x = −5.`,
    fd: [{ wert: 5, text: "Setz x = 5 ein: 5 + 5 = 10. Die Klammer soll aber 0 sein." }, { wert: 3, text: "3 ist die Höhe. Sie steht hinten." }], sd: "Für welches x ist x + 5 = 0?", fe: [{ wert: -3, text: "Hinter der Klammer bleibt das Vorzeichen, wie es ist." }, { wert: 28, text: "Von der 28 gehen noch 25 ab. In der Gleichung steht hinten + 3." }], se: "Schau auf die Zahl hinter der Klammer.", hilfen: ["Vorne: x + 5 = 0 für x = −5.", "Hinten: + 3 bleibt 3. Also S(−5|3)."] })],
  i => { $("z-s1").innerHTML = ["y = x² + 10x + 28", `y = x² + 10x + ${kasten("", true)} − ${kasten("")} + 28`, `y = (x + 5)² − 25 + 28`, "y = (x + 5)² + 3", "y = (x + 5)² + 3"][i]; });

/* Wie bei den binomischen Formeln: Vom Quadrat x² werden zwei Streifen in voller Länge x weggenommen, in beiden steckt die Ecke.
   t < 0: nichts bewegt. Danach: erster Streifen weg, zweiter weg, die Ecke fehlt doppelt, eine kommt zurück. Unten wächst die Rechnung mit. */
function massAussen(add, p, q, t) { // Text über oder rechts von der Maßlinie
  const e = mass(add, p, q, t), w = p[1] === q[1]; e.setAttribute(w ? "y" : "x", w ? p[1] - 24 : p[0] + 14); if (!w) e.setAttribute("text-anchor", "start");
}
function weniger(t) {
  const x = 150, S = 270, B = 90, K = S - B, vor = t < 0, y = vor ? 60 : 158, add = leeren($("s2"), y + S + (vor ? 62 : 128)), u1 = vor ? 0 : weich(t, 500, 1000), u2 = vor ? 0 : weich(t, 2100, 1000), u3 = vor ? 0 : weich(t, 4400, 1100), dx = 115 * u1, dy = 102 * u2, m = (a, b, w, kl, px, anker) => add(gross(schrift([a, b], w, kl, anker), px));
  mass(add, [x, y + S + 16], [x + K, y + S + 16], "x − 7"); mass(add, [x + K, y + S + 16], [x + S, y + S + 16], "7"); mass(add, [x - 16, y + B], [x - 16, y + S], "x − 7"); mass(add, [x - 16, y], [x - 16, y + B], "7");
  if (u1) add(rechteck(x, y, S, S, { fill: "none", stroke: OR, "stroke-width": 3, "stroke-dasharray": "9 8" }));
  const kern = feld(add, x, y + B, K, K, "A"); m(x + K / 2, y + B + K / 2, "(x − 7)²", "t-klein", 36); blinkt(kern, t, 5600);
  if (u1 && !u2) add(rechteck(x, y, K, B, { fill: BL, "fill-opacity": .12 }));
  if (u2 === 1 && u3 < 1) { add(rechteck(x + K, y, B, B, { fill: "none", stroke: LI, "stroke-width": 5, "stroke-dasharray": "8 7" })); if (u3 < .6) m(x + K + B / 2, y + B / 2, "− 49", "t-z", 28); } // die Ecke ist einmal zu viel weg
  const streifen = (a, b, w, h, ex, ey) => { add(rechteck(a, b, w, h, { fill: "var(--papier)" })); add(rechteck(a, b, w, h, { fill: BL, "fill-opacity": .3 })); add(rechteck(ex, ey, B, B, { fill: "var(--papier)" })); feld(add, ex, ey, B, B, "E", .4); add(rechteck(a, b, w, h, { fill: "none", stroke: BL, "stroke-width": 5 })); };
  streifen(x, y - dy, S, B, x + K, y - dy); streifen(x + K + dx, y, B, S, x + K + dx, y);
  if (!u1) { massAussen(add, [x, y - 16], [x + S, y - 16], "x"); massAussen(add, [x + S + 18, y], [x + S + 18, y + S], "x"); m(x + K + B / 2, y + B / 2, vor ? "?" : "49", "t-z", vor ? 44 : 30); }
  else {
    if (u1 === 1) { massAussen(add, [x + S + dx + 16, y], [x + S + dx + 16, y + S], "x"); m(x + K + dx + B / 2, y + S + 30, "− 7x", "t-gross", 34); }
    if (u2 === 1) { massAussen(add, [x, y - dy - 14], [x + S, y - dy - 14], "x"); m(x + S + 16, y - dy + B / 2, "− 7x", "t-gross", 34, "start"); }
    m(x + K + dx + B / 2, y + B / 2, "49", "t-z", 30); if (u2) m(x + K + B / 2, y - dy + B / 2, "49", "t-z", 30);
  }
  if (u3) { const q = misch([590, y + S - B], [x + K, y], u3); add(rechteck(...q, B, B, { fill: "var(--papier)" })); feld(add, ...q, B, B, "E", .5); m(q[0] + B / 2, q[1] + B / 2, "+ 49", "t-z", 28); }
  if (!vor) { const o = m(360, y + S + 98, "", "", 36); o.setAttribute("xml:space", "preserve"); [["x² ", "t-klein", 0], ["− 7x ", "t-gross", 1500], ["− 7x ", "t-gross", 3100], ["+ 49 ", "t-z", 5500], ["= (x − 7)²", "t-klein", 5800]].forEach(([w, f, ab]) => { const n = el("tspan", { class: f }, w); if (t < ab) n.setAttribute("visibility", "hidden"); o.append(n); }); }
}
weniger(-1);
kette($("a-s2"), [
  einFeld({ frage: "Wie groß ist die lila Ecke?", wert: 49, dann: () => spiel($("s2"), 6600, weniger), ok: `7 · 7 = 49. Auch hier kommt die Ecke dazu: ${nw("x² − 14x + 49 = (x − 7)².")} Danach gleich wieder weg.`,
    fehler: [{ wert: -49, text: "Minus mal minus ergibt plus: (−7) · (−7) = 49. Die Ecke kommt dazu." }, { wert: 7, text: "7 ist die Breite. Die Ecke ist 7 breit und 7 hoch." }, { wert: 196, text: "Du hast 14² gerechnet. Halbiere die 14 zuerst." }, { wert: 14, text: "Du hast 7 · 2 gerechnet. Hoch 2 heißt aber 7 · 7." }, { wert: 28, text: "28 ist der Weg um die Ecke herum. Gefragt ist die Fläche." }], sonst: "Halbiere die Zahl vor dem x. Dann hoch 2.", hilfen: ["14 : 2 = 7. Jeder Streifen ist 7 breit.", "Die Ecke ist 7 breit und 7 hoch: 7 · 7 = 49."] }),
  einFeld({ frage: "Rechne den Rest zusammen: − 49 + 46. Was kommt heraus?", wert: -3, ok: nw("y = (x − 7)² − 3"), fehler: [{ wert: 3, text: "Es gehen 49 weg, aber nur 46 kommen dazu. Das Ergebnis ist kleiner als 0." }, { wert: 95, text: "Vor der 49 steht ein Minus." }, { wert: -95, text: "Vor der 46 steht ein Plus." }], sonst: "Start bei −49, dann 46 dazu.", hilfen: ["49 − 46 = 3.", "Es geht mehr weg als dazukommt, also −3."] }),
  punktFeld({ frage: `Schreib den Scheitel von ${nw("y = (x − 7)² − 3")} auf.`, d: 7, e: -3, dann: () => wandern($("s2"), { x: [-1, 10], y: [-4, 4], ux: 56, oben: true }, 1, 7, -3), ok: `${nw("S(7|−3)")}. Die Klammer ist 0 für x = 7.`,
    fd: [{ wert: -7, text: "Setz x = −7 ein: −7 − 7 = −14. Die Klammer soll aber 0 sein." }, { wert: -3, text: "−3 ist die Höhe. Sie steht hinten." }], sd: "Für welches x ist x − 7 = 0?", fe: [{ wert: 3, text: "Hinter der Klammer bleibt das Vorzeichen, wie es ist." }], se: "Schau auf die Zahl hinter der Klammer.", hilfen: ["Vorne: x − 7 = 0 für x = 7.", "Hinten: − 3 bleibt −3. Also S(7|−3)."] })],
  i => { $("z-s2").innerHTML = [`y = x² − 14x + ${kasten("", true)} − ${kasten("")} + 46`, "y = (x − 7)² − 49 + 46", "y = (x − 7)² − 3", "y = (x − 7)² − 3"][i]; });

/* ---------- 5 Zahl vor x² ---------- */
function zwei(t) {
  const add = leeren($("z1"), 330); [62, 366].forEach((x, i) => { const g = ganz(add, { x, y: 12, Q: 122, B: 84, h: "3", ecke: t < 1100 + i * 700 ? "?" : "", px: 34 }), u = weich(t, 300 + i * 700, 800); if (!u) return; const p = misch([330, 200], [g.ex, g.ey], u), r = add(rechteck(...p, 84, 84, { fill: LI, "fill-opacity": .35, stroke: LI, "stroke-width": 3 })); add(gross(schrift([p[0] + 42, p[1] + 42], "9", "t-z"))); blinkt(r, t, 1100 + i * 700); });
  add(gross(schrift([662, 180], "+ 5"), 40));
  if (t > 2100) add(gross(schrift([345, 306], "2 · 9 = 18", "t-z"), 40)).setAttribute("opacity", weich(t, 2100, 400));
}
zwei(0);
kette($("a-zwei"), [
  einFeld({ frage: "In jede Ecke passt 9. Wie viel kommt insgesamt dazu?", wert: 18, dann: () => spiel($("z1"), 2700, zwei), ok: "Die Ecke liegt zweimal da: 2 · 9 = 18. Darum müssen wir auch 18 wieder abziehen, nicht nur 9.",
    fehler: [{ wert: 9, text: "9 ist eine Ecke. Das Bild liegt aber zweimal da." }, { wert: 81, text: "Du hast 9 · 9 gerechnet. Es sind zwei Ecken mit je 9." }, { wert: 11, text: "Du hast 9 + 2 gerechnet. Die Ecke liegt zweimal da, also mal 2." }, { wert: 23, text: "Die 5 gehört nicht zu den Ecken." }], sonst: "Wie viele Ecken sind es, und wie groß ist jede?", hilfen: ["Es sind zwei Ecken, jede ist 9 groß.", "2 · 9 = 18."] }),
  einFeld({ frage: "Rechne den Rest zusammen: − 18 + 5. Was kommt heraus?", wert: -13, ok: `${nw("y = 2 · (x + 3)² − 13.")} Der Scheitel ist ${nw("S(−3|−13).")} Die 2 vor der Klammer ändert ihn nicht mehr.`,
    fehler: [{ wert: 13, text: "Es wird mehr abgezogen als dazukommt. Das Ergebnis ist kleiner als 0." }, { wert: -23, text: "Vor der 5 steht ein Plus." }, { wert: 23, text: "Vor der 18 steht ein Minus." }, { wert: -4, text: "Du hast nur eine Ecke abgezogen, also 9. Dazugekommen sind aber 18." }], sonst: "Start bei −18, dann 5 dazu.", hilfen: ["18 − 5 = 13.", "Es geht mehr weg als dazukommt, also −13."] })],
  i => { $("z-zwei").innerHTML = ["y = 2 · (x² + 6x) + 5", "y = 2 · (x + 3)² − 18 + 5", "y = 2 · (x + 3)² − 13"][i]; });

koord($("h2"), { x: [-1, 7], y: [-6, 4], ux: 58, oben: true, kurven: [{ a: 3, d: 3, e: -5 }], nach: (add, P) => { strecke(add, P(0, 0), P(3, 0), LI); strecke(add, P(3, 0), P(3, -5), OR); scheitelName(add, $("h2"), P, 1, 3, -5, 1e6, 0); } });
$("heft-2").innerHTML = heftSchritte([["Schreib die Gleichung ab.", "y = 3x² − 18x + 22"], ["Klammere die 3 bei den Teilen mit x aus. Teile dafür durch die 3: 18 : 3 = 6. Die 22 bleibt draußen.", "y = 3 · (x² − 6x) + 22"], ["Such in der Klammer die Ecke. Halbiere dafür die 6, das ist 3, dann hoch 2: 3² = 9. Schreib sie dazu und zieh sie gleich wieder ab.", 'y = 3 · (x² − 6x <span class="t2">+ 9 − 9</span>) + 22'], ["Bilde das Quadrat. Die − 9 kommt aus der Klammer heraus. Vor der Klammer steht mal 3, also wird daraus − 27.", 'y = 3 · (x − 3)² <span class="t2">− 27</span> + 22'], ["Rechne den Rest zusammen.", "y = 3 · (x − 3)² − 5"], ["Lies den Scheitel ab.", 'S(<span class="t2">3</span>|<span class="t1">−5</span>)']]);

/* Höchster oder tiefster Punkt: vier Gleichungen einsortieren */
const SORT = [["y = x² − 6x + 2", 1, "x² − 6x + 2"], ["y = −x² + 8x − 3", -1, "−x² + 8x − 3"], ["y = −2 · (x + 1)² + 4", -1, "−2 · (x + 1)² + 4"], ["y = 5x² − 7", 1, "5x² − 7"]];
function offen(t) {
  const add = leeren($("o1"), 392), k = (x, s) => { const q = [], y0 = s > 0 ? 226 : 66; for (let i = -40; i <= 40; i++) q.push([x + i * 3, y0 - s * (i / 40) ** 2 * 170]); add(el("polyline", { points: punkte(q), fill: "none", stroke: BL, "stroke-width": 8, "stroke-linecap": "round" })); return add(el("circle", { cx: x, cy: y0, r: 13, fill: LI })); };
  const a = k(180, 1), b = k(540, -1); add(schrift([180, 256], t > 200 ? "tiefster Punkt" : "?", "t-z")); add(schrift([540, 34], t > 200 ? "höchster Punkt" : "?", "t-z")); blinkt(a, t, 300); blinkt(b, t, 300);
  if (t > 0) [[0, 180, 312], [3, 180, 362], [1, 540, 312], [2, 540, 362]].forEach(([i, x, y], n) => { const s = add(gross(schrift([x, y], SORT[i][2], "t-gross"), i === 2 ? 31 : 34)); nameFliegt(s, t, 1200 + n * 600, [360, 150]); });
}
/* y = x² gepunktet, y = −x² entsteht aus den Punkten, die man ausrechnet. da: ausgerechnete Stellen, t: die Kurve wächst */
const minusBild = (da, t = -1) => koord($("o1"), { x: [-3, 3], y: [-5, 5], ux: 62, kurven: [{ farbe: LE, strich: true, breite: 6 }, ...(t > 200 ? [{ a: -1, von: -2.4, bis: -2.4 + 4.8 * weich(t, 200, 1400) }] : [])],
  punkte: [[2, 4, "", LE], [1, 1, "", LE], [0, 0, "", LE], [-1, 1, "", LE], [-2, 4, "", LE], ...da.map(x => [x, -x * x, "", LI])], nach: (add, P) => { add(schrift([P(2.45, 0)[0], P(0, 3.2)[1]], "y = x²", "", "start")).style.fill = LE; if (t > 1600) add(schrift([P(2.3, 0)[0], P(0, -3.3)[1]], "y = −x²", "t-gross", "start")); } });
minusBild([1]);
const quad = (x, r) => ({ frage: `Wie groß ist y = −x² für ${nw(`x = ${mi(x)}?`)}`, vor: "y =", wert: -4, sonst: "Rechne zuerst x mal x. Schreib dann das Minus davor.", hilfen: [`Zuerst hoch 2: ${r} = 4.`, "Dann das Minus davor: −4."],
  fehler: [{ wert: 4, text: x > 0 ? "2 · 2 = 4 stimmt. Jetzt fehlt noch das Minus vor dem Quadrat." : "(−2) · (−2) = 4 stimmt. Vor dem Quadrat steht aber noch ein Minus." }, { wert: 0, text: "Hoch 2 heißt: die Zahl mal sich selbst." }] });
kette($("a-hoch"), [
  einFeld({ ...quad(2, "2 · 2"), dann: () => minusBild([1, 2]), ok: "−(2 · 2) = −4. Bei y = x² ist es +4, hier liegt der Punkt 4 unter der x-Achse." }),
  einFeld({ ...quad(-2, "(−2) · (−2)"), dann: () => spiel($("o1"), 2200, t => minusBild([-2, -1, 0, 1, 2], t)), ok: "−((−2) · (−2)) = −4. Alle Punkte von y = −x² liegen gespiegelt unter der x-Achse." }),
  { frage: "Schau dir die blaue Kurve y = −x² an. Was ist ihr Scheitel bei (0|0)?", hilfen: ["Kein Punkt der blauen Kurve liegt höher als die x-Achse."], antworten: [["der höchste Punkt", true, "Das Minus vor x² öffnet die Parabel nach unten. Dann ist der Scheitel der höchste Punkt."], ["der tiefste Punkt", false, "Das gilt für die gepunktete Kurve y = x². Die blaue geht vom Scheitel aus nach unten."]] }],
  () => {}, () => { $("sorten-kasten").hidden = false; laeufe.set($("o1"), (laeufe.get($("o1")) || 0) + 1); });
(() => {
  const aus = $("t-sorten"); let gut = 0;
  SORT.forEach(([g, s]) => { const z = document.createElement("div"); z.innerHTML = `<b>${g}</b>`;
    for (const [t, w] of [["höchster Punkt", -1], ["tiefster Punkt", 1]]) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.setAttribute("aria-label", `${g}: ${t}`); z.append(b);
      b.onclick = () => { if (z.dataset.gut) return; const ja = w === s; b.className = ja ? "ja" : "nein"; const mal = g.startsWith("y = x²") ? "Vor x² steht nichts, das heißt 1." : g.startsWith("y = 5") ? "Vor x² steht 5." : g.startsWith("y = −2") ? "Vor dem Quadrat steht −2." : "Vor x² steht ein Minus, das heißt −1.";
        aus.className = "antwort " + (ja ? "ok" : "hinweis"); aus.innerHTML = `<p>${ja ? "<strong>Richtig.</strong> " : ""}${mal} ${ja ? s > 0 ? "Die Parabel ist nach oben offen." : "Die Parabel ist nach unten offen." : "Ist die Parabel dann nach oben oder nach unten offen? Die anderen Zahlen sind dafür egal."}</p>`;
        if (ja) { z.dataset.gut = 1; gut++; }
        if (gut === 4) { aus.innerHTML = `<p><strong>Richtig.</strong> Es zählt nur a, die Zahl vor dem Quadrat:<br>a größer als 0: nach oben offen, <strong>tiefster</strong> Punkt.<br>a kleiner als 0: nach unten offen, <strong>höchster</strong> Punkt.</p>`; aus.closest(".aufgabe").classList.add("geloest"); geloest(aus, aus); bewegung($("o1"), 4200, offen, 50); }
        inSicht(aus); }; }
    $("sorten").append(z); });
})();

const N1 = { x: [-1, 5], y: [-1, 6], ux: 66, kurven: [{ a: -1, d: 2, e: 5 }], punkte: [[0, 1], [4, 1]], deckel: [.55, 4.9, 2.3, 5.9, 1, 4.2] };
koord($("n1"), N1);
kette($("a-minus"), [
  { frage: `Klammere −1 aus: Was wird aus ${nw("−x² + 4x?")}`, hilfen: ["Mach die Probe: Rechne die Klammer wieder aus. Das Minus davor dreht jedes Vorzeichen in der Klammer um.", "Aus +4x muss in der Klammer −4x werden, denn minus mal minus ergibt plus."], antworten: [
    ["−(x² + 4x)", false, "Probe: Minus mal + 4x ergibt − 4x. In der Gleichung steht aber + 4x."], ["−(x² − 4x)", true, "Probe: Minus mal x² ergibt −x², und minus mal − 4x ergibt + 4x. Passt."], ["(x² − 4x)", false, "Das Minus vor der Klammer fehlt. So käme x² − 4x heraus."]] },
  { frage: `Die Ecke in der Klammer ist 4: ${nw("−(x² − 4x + 4 − 4) + 1.")} Die − 4 kommt aus der Klammer heraus. Was wird aus ihr?`, hilfen: ["Vor der Klammer steht ein Minus. Es gilt auch für die − 4.", "−(−4) = + 4."], antworten: [
    ["− 4", false, "Vor der Klammer steht ein Minus. Es gilt für alles, was in der Klammer steht, auch für die − 4."], ["+ 4", true, `Minus mal minus ergibt plus: ${nw("y = −(x − 2)² + 4 + 1.")}`], ["Sie fällt weg.", false, "Dann hätten wir die Ecke dazugelegt und nicht wieder weggenommen. y würde sich ändern."]] },
  punktFeld({ frage: "Rechne den Rest zusammen. Wo liegt der höchste Punkt?", d: 2, e: 5, dann: () => aufdecken($("n1"), N1, { a: -1, d: 2, e: 5, w: 2, h: 1, wt: "2" }), ok: `${nw("y = −(x − 2)² + 5,")} also ${nw("S(2|5).")} Probe mit der Mitte: Bei x = 0 und bei x = 4 ist y = 1. In der Mitte liegt 2.`,
    fd: [{ wert: -2, text: "Setz x = −2 ein: −2 − 2 = −4. Die Klammer soll aber 0 sein." }, { wert: 4, text: "Bei x = 4 ist y wieder 1, siehst du es im Bild? Für welches x ist x − 2 = 0?" }, { wert: 5, text: "5 ist die Höhe. Sie steht hinten." }], sd: "Für welches x ist x − 2 = 0?", fe: [{ wert: -3, text: "Aus der Klammer kommt + 4, nicht − 4." }, { wert: 1, text: "1 ist y bei x = 0. Es fehlen noch die + 4 aus der Klammer." }, { wert: 4, text: "4 + 1 ist noch nicht zusammengerechnet." }, { wert: -5, text: "Hinten steht + 4 + 1." }], se: "Rechne 4 + 1.", hilfen: ["Vorne: x − 2 = 0 für x = 2.", "Hinten: 4 + 1 = 5. Also S(2|5)."] })],
  i => { $("z-minus").innerHTML = ["y = −x² + 4x + 1", "y = −(x² − 4x + 4 − 4) + 1", "y = −(x − 2)² + 4 + 1", "y = −(x − 2)² + 5"][i]; });

const K1 = { x: [-3, 5], y: [-4, 4], ux: 62, oben: true, weg: 32, kurven: [{ a: 2, d: 1, e: -3 }] }, kreis = (P, r = 20) => el("circle", { cx: P(0, -1)[0], cy: P(0, -1)[1], r, fill: "none", stroke: LI, "stroke-width": 6 });
koord($("k1"), { ...K1, nach: (add, P) => { scheitelName(add, $("k1"), P, 1, 1, -3, 1e6, 0); add(kreis(P)); } });
kette($("a-rueck"), [
  einFeld({ frage: `Jetzt jeden Teil in der Klammer mal 2: ${nw("2 · (x² − 2x + 1) − 3.")} Welche Zahl steht dann vor dem x? Mit Vorzeichen.`, wert: -4, ok: "2 · (−2x) = −4x.", fehler: [{ wert: 4, text: "Vor der 2x in der Klammer steht ein Minus." }, { wert: -2, text: "In der Klammer steht −2x. Das nimmst du noch mal 2." }, { wert: 2, text: "2 steht vor x². Gefragt ist die Zahl vor dem x." }], sonst: "Rechne 2 · (−2x).", hilfen: ["In der Klammer steht − 2x.", "2 · (−2x) = −4x. Die Zahl ist −4."] }),
  einFeld({ frage: "Welche Zahl steht ganz hinten, ohne x?", wert: -1, ok: `2 · 1 − 3 = −1. Also ${nw("y = 2x² − 4x − 1.")} Bei x = 0 ist y = −1. Genau dort trifft die Parabel die y-Achse.`, dann: () => spiel($("k1"), 3000, t => koord($("k1"), { ...K1, ohne: t > 500 ? -1 : null, nach: (add, P) => { scheitelName(add, $("k1"), P, 1, 1, -3, 1e6, 0); const q = P(0, -1), r = add(kreis(P)); blinkt(r, t, 1700); add(el("circle", { cx: q[0], cy: q[1], r: 11, fill: LI })); const s = add(gross(schrift([q[0] - 32, q[1] + 2], "−1", "t-z", "end"), 44)); nameFliegt(s, t, 500, [360, 30], []); } })),
    fehler: [{ wert: -2, text: "Du hast 1 − 3 gerechnet. Die 1 steht in der Klammer, sie wird auch mal 2 genommen." }, { wert: -3, text: "−3 ist die Höhe vom Scheitel. Dazu kommt noch 2 · 1 aus der Klammer." }, { wert: 5, text: "Hinter der Klammer steht − 3, nicht + 3." }, { wert: 1, text: "Rechne 2 · 1 − 3 noch einmal. Das Ergebnis ist kleiner als 0." }, { wert: -4, text: "2 · (1 − 3) ist nicht gemeint. Die − 3 steht hinter der Klammer, sie wird nicht mal 2 genommen." }],
    sonst: "Rechne 2 · 1 und dann − 3.", hilfen: ["Aus der Klammer kommt 2 · 1 = 2.", "Dahinter steht − 3: 2 − 3 = −1."] })],
  i => { $("z-rueck").innerHTML = ["y = 2 · (x − 1)² − 3", `y = 2x² − 4x ${kasten("", true)}`, "y = 2x² − 4x − 1"][i]; });

/* ---------- 6 Alltag ---------- */
const BALL = '<circle r="24" fill="#fff" stroke="#24221f" stroke-width="3.5"/><path d="M-24 0Q0-10 24 0M-12-21Q-14 0 8 23M12-21Q-2-4-20 14" fill="none" stroke="#1259a8" stroke-width="3.5"/>';
const B1 = { x: [0, 3], y: [0, 8], ux: 128, uy: 62, xn: "s", yn: "m", kurven: [{ a: -5, d: 1, e: 7, von: 0, bis: 1 + Math.sqrt(1.4) }], punkte: [[0, 2], [2, 2]], deckel: [.17, 2.9, 3.6, 7.6, 1, 2.4] };
const ballBild = (h, o = {}) => koord($("b1"), { ...B1, ...o, nach: (add, P) => { const q = P(0, h), x = 34; add(linie([8, P(0, 0)[1]], [x + 34, P(0, 0)[1]], { stroke: TX, "stroke-width": 4 })); add(linie([38, P(0, 0)[1] - 8], [38, P(0, 8.5)[1]], { stroke: LE, "stroke-width": 3, "stroke-dasharray": "2 12" })); add(el("g", { transform: `translate(38 ${q[1]})` })).innerHTML = BALL; o.nach?.(add, P); } });
ballBild(2);
kette($("a-ball"), [
  { frage: "Gesucht ist der höchste Punkt. Klammere zuerst −5 aus. Was wird aus −5x² + 10x?", hilfen: ["Teile beide Teile durch −5.", "10 : (−5) = −2. In der Klammer steht also − 2x."], antworten: [
    ["−5 · (x² + 10x)", false, "Probe: −5 · 10x wäre −50x. Du musst auch die 10 durch −5 teilen."], ["−5 · (x² + 2x)", false, "Probe: −5 · 2x ist −10x. In der Gleichung steht aber + 10x."], ["−5 · (x² − 2x)", true, "Probe: −5 · (−2x) = + 10x. Passt."]] },
  einFeld({ frage: `Die Ecke ist 1: ${nw("−5 · (x² − 2x + 1 − 1) + 2.")} Die − 1 kommt aus der Klammer heraus. Welche Zahl wird aus ihr?`, wert: 5, ok: `−5 · (−1) = + 5. Also ${nw("y = −5 · (x − 1)² + 5 + 2.")}`, fehler: [{ wert: -1, text: "Vor der Klammer steht mal −5. Das gilt auch für die − 1." }, { wert: -5, text: "Minus mal minus ergibt plus." }, { wert: 1, text: "Vor der Klammer steht mal −5, nicht nur ein Minus." }, { wert: 7, text: "7 ist schon das Ergebnis mit der + 2. Gefragt ist erst, was aus der − 1 wird." }], sonst: "Rechne −5 · (−1).", hilfen: ["Vor der Klammer steht −5. Die − 1 wird damit malgenommen.", "−5 · (−1) = 5."] }),
  { frage: "Wann ist der Ball ganz oben, und wie hoch ist er dann?", zeilen: true, felder: [
    { vor: "Zeit x", name: "Zeit", einheit: "s", wert: 1, fehler: [{ wert: -1, text: "Die Zeit läuft ab 0. Für welches x ist x − 1 = 0?" }, { wert: 2, text: "Nach 2 s ist der Ball wieder 2 m hoch, siehst du es im Bild? Ganz oben ist er vorher." }, { wert: 7, text: "7 ist die Höhe. Sie gehört in das andere Feld." }], sonst: "Für welches x ist x − 1 = 0?" },
    { vor: "Höhe y", name: "Höhe", einheit: "m", wert: 7, fehler: [{ wert: 5, text: "Zu den 5 m kommen noch die 2 m, in denen der Schlag beginnt." }, { wert: 3, text: "Es heißt + 5, denn −5 · (−1) = 5." }, { wert: -3, text: "Aus der Klammer kommt + 5, nicht − 5." }, { wert: 2, text: "Aus 2 m Höhe geht es los. Ganz oben ist der Ball höher." }], sonst: "Rechne 5 + 2." }],
    dann: () => spiel($("b1"), 5200, t => { const s = Math.min(1 + Math.sqrt(1.4), Math.max(0, (t - 1200) / 1000)); ballBild(-5 * (s - 1) ** 2 + 7, { deckel: [...B1.deckel.slice(0, 4), 1 - weich(t, 200, 700)], nach: (add, P) => { const q = P(s, -5 * (s - 1) ** 2 + 7); add(el("circle", { cx: q[0], cy: q[1], r: 14, fill: OR })); if (t > 3500) scheitelName(add, $("b1"), P, -1, 1, 7, t, 3600); } }); }),
    ok: "Nach 1 Sekunde ist er ganz oben, 7 m hoch. Der Luftwiderstand ist dabei nicht mitgerechnet.", hilfen: ["Die Klammer ist 0 für x = 1.", "Dann bleibt 5 + 2 = 7."] }],
  i => { $("z-ball").innerHTML = ["y = −5x² + 10x + 2", "y = −5 · (x² − 2x) + 2", "y = −5 · (x − 1)² + 5 + 2", "y = −5 · (x − 1)² + 7"][i]; });

const HUHN = `<path d="M-6-3v-12M6-3v-12" stroke="#d98a12" stroke-width="4"/><path d="M22-34q16-12 14-20q-16 2-22 12z" fill="#e9e2d2" stroke="#8b8272" stroke-width="2"/><ellipse cx="4" cy="-26" rx="22" ry="15" fill="#fff" stroke="#8b8272" stroke-width="2"/><circle cx="-17" cy="-42" r="10" fill="#fff" stroke="#8b8272" stroke-width="2"/><path d="M-24-52q3-8 7-1q4-7 7 2z" fill="#d6402b"/><path d="M-27-43l-10 4l10 3z" fill="#e8930c"/><circle cx="-20" cy="-44" r="2" fill="#222"/>`;
/* Rechteck aus 20 m Zaun von oben: hoch = linke Seite in Metern, unten = 10 − hoch */
function zaunbild(add, { hoch, cx, cy, m, links, unten, mitte: text, huehner = true }) {
  const b = (10 - hoch) * m, h = hoch * m, x = cx - b / 2, y = cy - h / 2; add(rechteck(x, y, b, h, { fill: "#a9d58c", stroke: "#6b4a2c", "stroke-width": 6 }));
  for (let i = 0; i <= 10 - hoch + .01; i++) for (const q of [y, y + h]) add(el("circle", { cx: x + i * m, cy: q, r: 5, fill: "#6b4a2c" })); for (let i = 1; i < hoch - .01; i++) for (const q of [x, x + b]) add(el("circle", { cx: q, cy: y + i * m, r: 5, fill: "#6b4a2c" }));
  if (huehner) for (const [u, s] of [[.27, 1], [.73, -1]]) add(el("g", { transform: `translate(${x + b * u} ${cy + 26}) scale(${s} 1)`, "stroke-linecap": "round", "stroke-linejoin": "round" })).innerHTML = HUHN;
  if (links) add(imBild([x - 18, cy], links, "#8a1660", 42, "end")); if (unten) add(imBild([cx, y + h + 34], unten, "#24221f", 42)); if (text) add(imBild([cx, y - 34], text, "#24221f", 38));
}
function zaun1(t) {
  const svg = $("w1"); svg.classList.add("hell"); const add = leeren(svg, 390); add(rechteck(0, 0, 720, 390, { fill: "#dcefd0" }));
  const u = weich(t, 1500, 1600), h = 3 + (t < 0 ? 0 : u); zaunbild(add, { hoch: h, cx: 390, cy: 195, m: 58, links: t < 0 ? "x" : t < 1300 ? "3 m" : u === 1 ? "4 m" : "", unten: t < 0 ? "?" : t < 1300 ? "10 − 3 = 7 m" : u === 1 ? "10 − 4 = 6 m" : "" });
}
zaun1(-1);
wahl($("a-seiten"), { frage: "Wie lang ist die untere Seite (Fragezeichen)?", dann: () => spiel($("w1"), 3300, zaun1), hilfen: ["Das Rechteck hat vier Seiten, zusammen 20 m. Links und unten zusammen ist das die Hälfte, also 10 m.", "Von den 10 m ist die linke Seite x lang. Für unten bleibt 10 − x."], antworten: [
  ["20 − x", false, "20 m reichen für alle vier Seiten. Links und unten zusammen ist das nur die Hälfte."], ["20 − 2x", false, "So lang sind die obere und die untere Seite zusammen. Gefragt ist nur die untere."], ["10 − x", true, "Links und unten sind zusammen 10 m lang, die Hälfte vom Zaun. Ist x zum Beispiel 3 m, bleiben unten 7 m. Die Fläche ist dann x · (10 − x)."]] });

const W2 = { x: [0, 10], y: [0, 30], ux: 57, uy: 14, sy: 5, xn: "x", yn: "y", kurven: [{ a: -1, d: 5, e: 25, von: 0, bis: 10 }], deckel: [2.2, 9.9, 17.2, 29, 1, 8.7] };
koord($("w2"), W2);
felder($("a-zaun"), { frage: "Wie lang muss die Seite x sein, damit die Fläche am größten ist? Und wie groß ist sie dann?", zeilen: true, felder: [
  { vor: "Seite x", name: "Seite x", einheit: "m", wert: 5, fehler: [{ wert: 10, text: "Bei x = 10 bleibt für die andere Seite 10 − 10 = 0. Dann gibt es gar keine Fläche." }, { wert: -5, text: "Eine Seite kann nicht −5 m lang sein. Für welches x ist x − 5 = 0?" }, { wert: 25, text: "25 ist die Fläche. Sie gehört in das andere Feld." }], sonst: "Klammere das Minus aus und such die Ecke. Oder nimm die Mitte zwischen x = 0 und x = 10." },
  { vor: "Fläche y", name: "Fläche", einheit: "m²", wert: 25, fehler: [{ wert: -25, text: "Vor der Klammer steht ein Minus. Aus − 25 wird draußen + 25." }, { wert: 5, text: "5 m ist die Seite. Wie groß ist die Fläche, wenn auch die andere Seite 5 m lang ist?" }, { wert: 100, text: "Eine Seite ist nicht 10 m lang. Beide Seiten zusammen sind 10 m." }, { wert: 20, text: "20 m ist der Zaun außen herum. Gefragt ist die Fläche innen." }], sonst: "Setz dein x in y = −x² + 10x ein." }],
  hilfen: [`Klammere das Minus aus: ${nw("y = −(x² − 10x).")}`, `Die Ecke ist 5² = 25: ${nw("y = −(x² − 10x + 25 − 25).")}`, `Aus − 25 wird draußen + 25: ${nw("y = −(x − 5)² + 25.")} Also x = 5 und y = 25.`],
  ok: "Der Scheitel ist S(5|25). Beide Seiten sind dann 5 m lang: Das Rechteck mit der größten Fläche ist hier ein Quadrat, 25 m² groß.",
  dann: () => spiel($("w2"), 5700, t => { const x = 1 + 4 * weich(t, 1000, 2800); koord($("w2"), { ...W2, deckel: [...W2.deckel.slice(0, 4), 1 - weich(t, 200, 700)], nach: (add, P) => { const q = P(x, 10 * x - x * x); zaunbild(add, { hoch: x, cx: P(5, 0)[0], cy: P(0, 9)[1], m: 23, huehner: false }); add(el("circle", { cx: q[0], cy: q[1], r: 13, fill: OR })); if (t > 3900) scheitelName(add, $("w2"), P, -1, 5, 25, t, 4000); } }); }) });

/* ---------- 7 Üben ---------- */
const PLAN = ["plus", "minus", "rueck", "faktor", "mitte", "ball", "faktor"];
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), ohne0 = (a, b) => { let n; do n = zwischen(a, b); while (!n); return n; };
let richtig = 0, nr = 0, fig = null;
/* Ein erkannter Irrweg gilt nur, wenn er nicht zufällig die Lösung ist oder dieselbe Zahl hat wie ein früherer */
const sauber = (alle, l) => alle.filter((f, i) => Math.abs(f.wert - l) > .01 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < .01));
/* Karte mit großen Zeilen, [Text, Farbklasse] */
function karte(svg, zeilen) { const add = leeren(svg, 40 + zeilen.length * 74); add(rechteck(20, 10, 680, 20 + zeilen.length * 74, { rx: 16, fill: "var(--papier)", stroke: LE, "stroke-width": 4 })); zeilen.forEach(([t, k = ""], i) => add(gross(schrift([360, 58 + i * 74], t, k), Math.min(50, 1150 / t.length)))); }
const sicht = (a, d, e) => ({ x: [Math.min(-1, d - 3), Math.max(1, d + 3)], y: a > 0 ? [Math.min(-1, e - 1), Math.max(1, e + 5)] : [Math.min(-1, e - 5), Math.max(1, e + 1)], ux: 58, rechts: d < 0, oben: e < 0 });
function ueben() {
  const alt = fig?.art, art = PLAN[nr] || wuerfel([...new Set(PLAN)].filter(a => a !== alt)), leicht = nr < 1, svg = $("s7"), r = svg.closest(".rahmen"); nr++;
  $("ueb-neu").classList.remove("haupt"); laeufe.set(svg, (laeufe.get(svg) || 0) + 1); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove();
  let schritte, geg, titel, a = 1, d, e, vorher = "";
  const S2 = (von, a, d, e, danach, G = form(a, d, e)) => [ // die letzten beiden Schritte: S vorne, S hinten
    { frage: `Welche Zahl steht in ${nw("S( ? | ? )")} vorne?`, wert: d, ok: `Die Klammer ist 0 für ${nw(`x = ${mi(d)}.`)}`, fehler: [{ wert: -d, text: `Setz ${mi(-d)} für x ein. Die Klammer wird dann nicht 0.` }, { wert: e, text: "Das ist die Zahl für hinten. Vorne steht das x, für das die Klammer 0 ist." }], sonst: "Vorne steht das x, für das die Klammer 0 ist.", hilfen: [`Für welches x ist ${nw(`x${pm(-d)} = 0?`)}`, `Für ${nw(`x = ${mi(d)}.`)}`], nach: () => von(1) },
    { frage: `Welche Zahl steht in ${nw("S( ? | ? )")} hinten? Rechne den Rest zusammen.`, wert: e, ok: `${nw(G)}, also ${nw(S(d, e) + ".")}`, ...danach }];
  if (art === "plus" || art === "minus") {
    let h, c; do { h = leicht ? 3 : zwischen(3, 7); e = leicht ? zwischen(1, 5) : ohne0(-6, 6); d = art === "plus" ? -h : h; c = h * h + e; } while (Math.abs(e) === h); const n = -2 * d, q = h * h;
    vorher = lang(n, c); const v = i => karte(svg, [[vorher], [i ? `y = (x${pm(-d)})² − ${q}${pm(c)}` : `y = x²${glied(n)} + ? − ?${pm(c)}`, "t-z"]]); v(0); titel = `Die Gleichung ${vorher}. Gesucht ist der Scheitel.`; geg = "Finde den Scheitel S dieser Parabel.";
    schritte = [{ frage: "Welche Zahl gehört in die Ecke? Sie kommt dazu und gleich wieder weg.", wert: q, ok: `Die Hälfte von ${2 * h} ist ${h}, und ${h}² = ${q}.`, nach: () => v(1), fehler: [{ wert: h, text: `${h} ist die Hälfte. Rechne sie noch hoch 2.` }, { wert: 4 * q, text: `Du hast ${2 * h}² gerechnet. Halbiere zuerst.` }, { wert: -q, text: "Die Ecke kommt zuerst dazu. Tipp sie ohne Minus ein." }, { wert: 2 * h, text: `Halbiere die ${2 * h}, dann rechne hoch 2.` }, { wert: c, text: "Diese Zahl steht schon da. Schau auf die Zahl vor dem x." }], sonst: "Halbiere die Zahl vor dem x, dann hoch 2.", hilfen: [`Vor dem x steht ${2 * h}. Die Hälfte ist ${h}.`, `${h}² = ${h} · ${h} = ${q}.`] },
      ...S2(() => {}, 1, d, e, { fehler: [{ wert: c, text: `Du hast vergessen, die ${q} wieder abzuziehen.` }, { wert: -e, text: `Rechne noch einmal: −${q}${pm(c)}.` }, { wert: q + c, text: `Vor der ${q} steht ein Minus.` }], sonst: `Rechne −${q}${pm(c)}.`, hilfen: [`Hinter der Klammer steht −${q}${pm(c)}.`, `Das ist zusammen ${mi(e)}.`], nach: () => wandern(svg, sicht(1, d, e), 1, d, e) })];
  } else if (art === "faktor") {
    let c; do { a = wuerfel([2, 3, -1, -2]); d = ohne0(-3, 3); e = ohne0(-6, 6); c = a * d * d + e; } while (!c || Math.abs(d) === Math.abs(e)); const b = -2 * a * d, k = -2 * d, q = d * d, weg = -a * q; vorher = lang(b, c, a); const vo = a === -1 ? "−" : `${mi(a)} · `;
    const v = i => karte(svg, [[vorher], [[`y = ${vo}(x² ? x)${pm(c)}`, `y = ${vo}(x²${glied(k)} + ${q} − ${q})${pm(c)}`, `y = ${vo}(x${pm(-d)})² ?${pm(c)}`, `y = ${vo}(x${pm(-d)})²${pm(weg)}${pm(c)}`][i], "t-z"]]); v(0); titel = `Die Gleichung ${vorher}. Gesucht ist der Scheitel.`; geg = "Vor x² steht eine Zahl. Klammere sie bei den Teilen mit x zuerst aus.";
    schritte = [{ frage: `Klammere ${mi(a)} aus. Welche Zahl steht in der Klammer vor dem x? Mit Vorzeichen.`, wert: k, ok: `${mi(b)} : ${a < 0 ? `(${mi(a)})` : a} = ${mi(k)}.`, nach: () => v(2), fehler: [{ wert: -k, text: "Achte auf das Vorzeichen. Mach die Probe: Rechne die Klammer wieder aus." }, { wert: b, text: `Teile auch ${mi(b)} durch ${mi(a)}.` }, { wert: a * b, text: "Beim Ausklammern teilst du. Du hast malgenommen." }], sonst: `Teile die Zahl vor dem x durch ${mi(a)}.`, hilfen: [`Vor dem x steht ${mi(b)}. Teile durch ${mi(a)}.`, `${mi(b)} : ${a < 0 ? `(${mi(a)})` : a} = ${mi(k)}.`] },
      { frage: `In der Klammer steht jetzt ${nw(`x²${glied(k)} + ${q} − ${q}.`)} Die − ${q} kommt aus der Klammer heraus. Welche Zahl wird aus ihr? Mit Vorzeichen.`, wert: weg, ok: `Mal ${mi(a)}: ${mi(a)} · (−${q}) = ${mi(weg)}.`, nach: () => v(3), fehler: [{ wert: -q, text: `Vor der Klammer steht mal ${mi(a)}. Das gilt auch für die − ${q}.` }, { wert: -weg, text: "Achte auf das Vorzeichen." }, { wert: e, text: "Das ist schon der ganze Rest. Gefragt ist erst, was aus der Ecke wird." }], sonst: `Rechne ${mi(a)} · (−${q}).`, hilfen: [`Vor der Klammer steht mal ${mi(a)}.`, `${mi(a)} · (−${q}) = ${mi(weg)}.`] },
      ...S2(() => {}, a, d, e, { fehler: [{ wert: c - q, text: `Die Ecke wird mal ${mi(a)} genommen, bevor sie herauskommt.` }, { wert: c, text: "Es fehlt noch die Zahl, die aus der Klammer kommt." }, { wert: -e, text: "Achte auf das Vorzeichen." }], sonst: `Rechne ${mi(weg)}${pm(c)}.`, hilfen: [`Hinter der Klammer steht ${nw(`${pm(weg).trim()}${pm(c)}.`)}`, `Das ist zusammen ${mi(e)}.`], nach: () => wandern(svg, sicht(a, d, e), a, d, e) })];
  } else if (art === "rueck") {
    do { d = ohne0(-4, 4); e = ohne0(-5, 5); } while (Math.abs(d) === Math.abs(e) || !(d * d + e) || (Math.abs(d) === 2)); const b = -2 * d, c = d * d + e; koord(svg, { ...sicht(1, d, e), kurven: [{ d, e }], nach: (add, P) => scheitelName(add, svg, P, 1, d, e, 1e6, 0) }); titel = `Eine verschobene Normalparabel mit dem Scheitel ${S(d, e)}.`; geg = `Rückwärts: Der Scheitel ist ${S(d, e)}, die Zahl vor x² ist 1. Gesucht ist die Gleichung ohne Klammer, ${nw("y = x² … x …")}`;
    schritte = [{ frage: `Die Scheitelform ist ${nw(form(1, d, e) + ".")} Löse die Klammer auf. Welche Zahl steht dann vor dem x? Mit Vorzeichen.`, wert: b, ok: nw(`(x${pm(-d)})² = x²${glied(b)} + ${d * d}.`), fehler: [{ wert: -b, text: `In der Klammer steht ${pm(-d).trim()}. Dieses Vorzeichen hat auch der mittlere Teil.` }, { wert: -d, text: "Es sind zwei Streifen. Nimm die Zahl in der Klammer mal 2." }, { wert: d * d, text: "Das ist die Ecke, sie steht ohne x." }], sonst: "Nimm die Zahl in der Klammer mal 2.", hilfen: [`In der Klammer steht ${pm(-d).trim()}. Es sind zwei gleiche Streifen.`, `2 · ${-d < 0 ? `(${mi(-d)})` : -d} = ${mi(b)}.`] },
      { frage: "Welche Zahl steht ganz hinten, ohne x?", wert: c, ok: `${nw(lang(b, c) + ".")} Bei x = 0 trifft die Parabel die y-Achse bei ${mi(c)}.`, fehler: [{ wert: d * d, text: `${d * d} ist die Ecke. Dazu kommt noch ${pm(e).trim()} hinter der Klammer.` }, { wert: e, text: `Aus der Klammer kommt noch ${d * d} dazu.` }, { wert: d * d - e, text: `Hinter der Klammer steht ${pm(e).trim()}.` }, { wert: -d * d + e, text: "Ein Quadrat ist nie kleiner als 0. Die Ecke kommt dazu." }], sonst: "Rechne die Ecke und die Zahl hinter der Klammer zusammen.", hilfen: [`Die Ecke ist ${Math.abs(d)}² = ${d * d}.`, `${d * d}${pm(e)} = ${mi(c)}.`] }];
  } else if (art === "mitte") {
    const w = zwischen(1, 3); a = w < 3 ? 1 : 2 / 3; const ho = Math.round(a * w * w); do { d = ohne0(-4, 4); } while (d - w === 0 || d + w === 0 || d === w); const h = ho + 1, e0 = h - ho; const p = d - w, q = d + w;
    const o = { x: [Math.min(-1, p - 1), Math.max(1, q + 1)], y: [0, h + 1], ux: 58, rechts: d < 0, kurven: [{ a, d, e: e0 }], punkte: [[p, h], [q, h]], deckel: [p + .25, q + .85, .15, h - .35, 1, q + .3] }; koord(svg, o); titel = `Eine Parabel, unten verdeckt. Bei x = ${mi(p)} und x = ${mi(q)} ist sie gleich hoch.`; geg = `Bei x = ${mi(p)} und bei x = ${mi(q)} ist die Parabel gleich hoch. Unten ist sie verdeckt.`;
    schritte = [{ frage: "An welcher Stelle x liegt der Scheitel?", wert: d, ok: `Die Mitte zwischen ${mi(p)} und ${mi(q)} ist ${mi(d)}.`, fehler: [{ wert: p + q, text: "Du hast beide Stellen zusammengezählt. Nimm davon die Hälfte." }, { wert: 2 * w, text: "So weit sind die Punkte auseinander. Gesucht ist die Stelle in der Mitte." }, { wert: w, text: `So weit ist es von ${mi(p)} bis zur Mitte. Geh von ${mi(p)} aus so weit nach rechts.` }, { wert: -d, text: "Achte auf das Vorzeichen: Liegt die Mitte links oder rechts von der y-Achse?" }], sonst: "Der Scheitel liegt genau in der Mitte zwischen den beiden Punkten.", hilfen: [`Von ${mi(p)} bis ${mi(q)} sind es ${2 * w}. Bis zur Mitte also ${w}.`, `${mi(p)} + ${w} = ${mi(d)}.`], nach: () => aufdecken(svg, o, { a, d, e: e0, w, h }) }];
  } else {
    const k = zwischen(1, 2), c = zwischen(1, 3), m = 5 * k * k; e = m + c; d = k; vorher = lang(10 * k, c, -5);
    const v = i => karte(svg, [[vorher], [[`y = −5 · (x²${glied(-2 * k)} + ${k * k} − ${k * k}) + ${c}`, `y = −5 · (x − ${k})² + ${m} + ${c}`][i], "t-z"], ["x: Zeit in Sekunden"], ["y: Höhe in Metern"]]); v(0); titel = `Die Höhe eines Balls: ${vorher}.`; geg = `Eine Maschine schießt einen Ball senkrecht nach oben. Er startet in ${c} m Höhe. Die Ecke steht schon in der Klammer.`;
    schritte = [{ frage: `Die − ${k * k} kommt aus der Klammer heraus. Welche Zahl wird aus ihr?`, wert: m, ok: `−5 · (−${k * k}) = + ${m}.`, nach: () => v(1), fehler: [{ wert: -m, text: "Minus mal minus ergibt plus." }, { wert: -k * k, text: "Vor der Klammer steht mal −5. Das gilt auch hier." }, { wert: k * k, text: "Vor der Klammer steht mal −5, nicht nur ein Minus." }], sonst: `Rechne −5 · (−${k * k}).`, hilfen: ["Vor der Klammer steht mal −5.", `−5 · (−${k * k}) = ${m}.`] },
      { frage: "Nach wie vielen Sekunden ist der Ball ganz oben?", einheit: "s", wert: k, ok: `Die Klammer ist 0 für x = ${k}.`, fehler: [{ wert: -k, text: "Für welches x ist die Klammer 0? Die Zeit läuft ab 0." }, { wert: 2 * k, text: `Dann ist er wieder ${c} m hoch, wie am Anfang. Ganz oben ist er in der Mitte der Zeit.` }, { wert: e, text: "Das ist die Höhe. Gefragt ist zuerst die Zeit." }], sonst: "Für welches x ist die Klammer 0?", hilfen: [`x − ${k} = 0 für x = ${k}.`] },
      { frage: "Wie hoch ist der Ball dann?", einheit: "m", wert: e, ok: `${m} + ${c} = ${e}. Ganz oben ist er ${e} m hoch.`, fehler: [{ wert: m, text: `Der Ball startet schon in ${c} m Höhe. Die kommen noch dazu.` }, { wert: m - c, text: "Beide Zahlen werden zusammengezählt." }, { wert: k, text: "Das ist die Zeit." }], sonst: `Rechne ${m} + ${c}.`, hilfen: [`Hinter der Klammer steht + ${m} + ${c}.`, `${m} + ${c} = ${e}.`],
        nach: () => { const o = { x: [0, 2 * k + 1], y: [0, k > 1 ? 25 : 10], ux: k > 1 ? 110 : 160, uy: k > 1 ? 19 : 46, sy: 5, xn: "s", yn: "m" }; spiel(svg, 3900, t => koord(svg, { ...o, kurven: [{ a: -5, d: k, e, von: 0, bis: Math.max(.01, (k + Math.sqrt(e / 5)) * Math.min(1, Math.max(0, (t - 200) / 2000))) }], nach: (add, P) => { if (t > 2200) scheitelName(add, svg, P, -1, k, e, t, 2200); } })); } }];
  }
  fig = { art, nr: 0, hilfe: false, loes: schritte.map(s => s.wert) }; svg.setAttribute("aria-label", titel); $("ueb-gegeben").innerHTML = geg;
  const los = (i, schon) => { const s = schritte[i], letzter = i + 1 === schritte.length; fig.nr = i;
    felder($("a-ueben"), { offen: true, frage: `${schon ? `<span class="schon"><strong>Richtig.</strong> ${schon}</span>` : ""}${schritte.length > 1 ? `Schritt ${i + 1} von ${schritte.length}: ` : ""}${s.frage}`, felder: [{ wert: s.wert, einheit: s.einheit, fehler: sauber(s.fehler, s.wert), sonst: s.sonst }], ok: s.ok, hilfen: s.hilfen, dann: (_, stufe) => {
      s.nach?.(); fig.hilfe ||= stufe >= s.hilfen.length; if (!letzter) { los(i + 1, s.ok); $("a-ueben").querySelector("input").focus({ preventScroll: true }); inSicht($("a-ueben").firstChild); return; }
      if (fig.hilfe) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } }); };
  los(0);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.loes[fig.nr]; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn, Ende ---------- */
const F1 = { x: [-2, 4], y: [0, 9], ux: 56 };
koord($("f1"), { ...F1, kurven: [{ a: 3, d: 1, e: 4, farbe: LE }], punkte: [[1, 4, "S(1|4)", LE, 0, 34]], nach: (add, P) => add(schrift([P(2.4, 0)[0], P(0, 5.5)[1]], "✗ falsch", "t-falsch", "start")) });
erwisch([["y = 3x² − 6x + 5", "Diese Zeile stimmt. Er hat die Gleichung nur abgeschrieben."], ["y = 3 · (x² − 2x) + 5", "Diese Zeile stimmt. Probe: 3 · (−2x) = −6x."], ["y = 3 · (x² − 2x + 1 − 1) + 5", "Diese Zeile stimmt. Die Ecke ist 1² = 1, sie kommt dazu und gleich wieder weg."], ["y = 3 · (x − 1)² − 1 + 5", null], ["y = 3 · (x − 1)² + 4, also S(1|4)", "Das Ergebnis ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 4: "y = 3 · (x − 1)² − 3 + 5", 5: "" }, tipp: "Vor der Klammer steht mal 3. Was passiert mit der − 1, wenn sie aus der Klammer herauskommt?", ok: "Die − 1 stand in der Klammer, und vor der Klammer steht mal 3. Das hat er vergessen." });
koord($("f2"), { ...F1, kurven: [{ a: 3, d: 1, e: 4, farbe: LE }], punkte: [[1, 4, "S(1|4)", LE, 0, 34]], nach: (add, P) => { for (const [a, b] of [[[-.6, 8.4], [2.9, 2.6]], [[-.6, 2.6], [2.9, 8.4]]]) add(linie(P(...a), P(...b), { stroke: LI, "stroke-width": 9 })); add(schrift([P(3, 0)[0], P(0, 5.5)[1]], "falsch", "t-z", "start")); } });
felder($("a-erwisch"), punktFeld({ frage: "Rechne von hier aus richtig weiter. Wo liegt der Scheitel?", d: 1, e: 2,
  dann: () => spiel($("f2"), 3400, t => { const e = 4 - 2 * weich(t, 400, 1300); koord($("f2"), { ...F1, kurven: [{ a: 3, d: 1, e: 4, farbe: LE, strich: true, breite: 6 }, { a: 3, d: 1, e }], nach: (add, P) => { if (t > 1700) scheitelName(add, $("f2"), P, 1, 1, 2, t, 1700); else add(el("circle", { cx: P(1, e)[0], cy: P(1, e)[1], r: 11, fill: TX })); } }); }),
  ok: `Aus − 1 wird 3 · (−1) = −3: ${nw("y = 3 · (x − 1)² − 3 + 5,")} also ${nw("S(1|2).")} Probe mit x = 1: 3 · 1 − 6 · 1 + 5 = 2.`,
  fd: [{ wert: -1, text: "Setz x = −1 ein: −1 − 1 = −2. Die Klammer soll aber 0 sein." }, { wert: 2, text: "2 ist die Höhe. Sie steht hinten." }], sd: "Das Quadrat ist (x − 1)². Für welches x ist x − 1 = 0?", fe: [{ wert: 4, text: "So hat der Professor gerechnet: − 1 + 5. Die − 1 wird aber noch mal 3 genommen." }, { wert: 8, text: "Aus der Klammer kommt − 3, nicht + 3." }, { wert: -3, text: "− 3 stimmt schon. Dazu kommt noch + 5." }, { wert: 5, text: "Die − 1 aus der Klammer darf nicht wegfallen." }], se: "Rechne 3 · (−1) und dann + 5.",
  hilfen: ["Vorne: Die Klammer (x − 1)² ist 0 für x = 1.", "Die − 1 kommt aus der Klammer heraus und wird mal 3 genommen: −3.", "Hinten: −3 + 5 = 2. Also S(1|2)."] }));

/* Jetzt gelingt das Foto. kind: 0 bis 1, so weit ist das Kind mit der Kamera ins Bild gekommen, auge: Kamera am Auge */
const SZ = ({ kind = 0, auge = 0, blitz = false, nach, ...o }) => garten($("sz"), { zettel: false, ...o, nach: add => { nach?.(add); if (kind) add(strahlFilm.fotokind(790 - 142 * kind, 536, 262, { auge, mund: auge ? "ernst" : "froh" })); if (blitz) add(rechteck(0, 0, 720, 600, { fill: "#fff", opacity: .7 })); } });
SZ({ prof: 2.95, nach: add => { add(imBild([GX(1), GY(1.35)], "?", "#8a1660", 90)); const x = GX(2.08), m = { stroke: "#24221f", "stroke-width": 4 }; add(linie([x, GY(0)], [x, GY(1.8)], m)); for (const y of [0, 1.8]) add(linie([x - 12, GY(y)], [x + 12, GY(y)], m)); add(imBild([x - 16, GY(.7)], "1,80 m", undefined, 36, "end")); } });
const massE = (add, u) => { if (u <= 0) return; const x = GX(1.62), s = { stroke: "#8a1660", "stroke-width": 5 }; add(linie([x, GY(0)], [x, GY(2 * u)], s)); if (u === 1) { add(linie([GX(1), GY(2)], [x + 12, GY(2)], { stroke: "#8a1660", "stroke-width": 4, "stroke-dasharray": "8 10" })); add(imBild([x + 16, GY(.62)], "2 m", "#8a1660", 38, "start")); } };
let endLauf = 0;
async function trocken() {
  const n = ++endLauf, alt = () => n !== endLauf || !$("sz").getBoundingClientRect().height, sag = t => { $("blase-ende").textContent = t; $("blase-ende").hidden = !t; }, r = $("sz").closest(".rahmen"), letztes = "„Den Sprung habe ich nicht mitgerechnet.“";
  $("ende-titel").textContent = "Trocken. Fast."; $("ende-rest").hidden = false; r.classList.add("klebt"); $("sz").setAttribute("aria-label", "Der Professor steht 1 Meter vom Schlauch entfernt, genau unter dem höchsten Punkt vom Wasserstrahl. Er springt vor Freude hoch und stößt mit dem Kopf in den Strahl. Rechts steht das Kind mit der Kamera.");
  if (!ruhig && !r.querySelector(".ecke")) { r.classList.add("mit-ecke"); r.insertAdjacentHTML("beforeend", `<div class="ecke" style="left:.3rem;right:auto"><button type="button" class="rund" aria-label="Noch mal ansehen" title="Noch mal ansehen">${symbol("arrow-clockwise")}</button></div>`); r.querySelector(".ecke button").onclick = trocken; }
  if (ruhig) { SZ({ prof: 1, spur: LANDE, nass: true, pfuetze: 1, kind: 1, nach: add => massE(add, 1) }); return sag(letztes); }
  sag(""); SZ({ prof: 2.95 }); await warte(800); if (alt()) return;
  await verlauf(2200, (u, t) => SZ({ prof: 2.95 - 1.95 * u, kipp: 2.5 * Math.sin(t / 90), wie: ["steht", { schritt: t / 90 }] }), alt); if (alt()) return;
  await verlauf(1100, (u, t) => SZ({ prof: 1, spur: LANDE * u, t, kind: weich(u, .1, .9) }), alt); if (alt()) return;
  await verlauf(1500, (u, t) => SZ({ prof: 1, spur: LANDE, t, kind: 1, auge: weich(u, .6, .4), nach: add => massE(add, Math.min(1, u * 1.6)) }), alt); if (alt()) return;
  sag("„Ich bin trocken!“"); await verlauf(1500, (u, t) => SZ({ prof: 1, spur: LANDE, t, wie: "stolz", kind: 1, auge: 1, blitz: u > .55 && u < .64, nach: add => massE(add, 1) }), alt); if (alt()) return;
  await verlauf(700, (u, t) => { const h = .34 * 4 * u * (1 - u), im = h > .17; SZ({ prof: 1, hoch: h, spur: im ? .96 : LANDE, trifft: im ? [1, 2] : null, nass: u > .5, t, kind: 1 }); }, alt); if (alt()) return;
  sag(letztes); await verlauf(3000, (u, t) => SZ({ prof: 1, spur: LANDE, t, nass: true, pfuetze: 1, kind: 1 }), alt);
}
felder($("a-ende"), { frage: "Wo muss er stehen, und wie hoch ist das Wasser dort?", zeilen: true, felder: [
  { vor: "Abstand x", name: "Abstand vom Schlauch", einheit: "m", wert: 1, fehler: [{ wert: 2, text: "Bei 2 m stand er am Anfang. Dort trifft ihn das Wasser. Die 2 in 2x musst du noch halbieren." }, { wert: -1, text: "Setz x = −1 ein: −1 − 1 = −2. Die Klammer soll aber 0 sein." }], sonst: "Klammere das Minus aus und such die Ecke. Für welches x ist die Klammer 0?" },
  { vor: "Höhe y", name: "Höhe", einheit: "m", wert: 2, fehler: [{ wert: 0, text: "Vor der Klammer steht ein Minus. Aus − 1 wird draußen + 1." }, { wert: 1, text: "In 1 m Höhe kommt das Wasser aus dem Schlauch. Dazu kommt noch + 1 aus der Klammer." }, { wert: 1.8, text: "1,80 m ist der Professor groß. Gefragt ist die Höhe vom Wasser." }], sonst: "Rechne den Rest hinter der Klammer zusammen." }],
  hilfen: [`Klammere das Minus aus: ${nw("y = −(x² − 2x) + 1.")}`, `Die Ecke ist 1: ${nw("y = −(x² − 2x + 1 − 1) + 1.")}`, `Aus − 1 wird draußen + 1: ${nw("y = −(x − 1)² + 1 + 1 = −(x − 1)² + 2.")} Also x = 1 und y = 2.`],
  ok: `${nw("y = −(x − 1)² + 2,")} also S(1|2). 1 m vom Schlauch entfernt ist das Wasser 2 m hoch. Der Professor ist 1,80 m groß und passt darunter. Es bleiben 20 cm.`, dann: trocken });
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-film", { satz: "„Bei B ist es am höchsten. Bei mir war es am nassesten.“" });
nachHilfe("a-ecke", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen" });
starten();

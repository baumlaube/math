"use strict";
/* Lektion Teilen. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js. Bausteine wie in einmaleins.js.
   Farben: Blau = was man schon weiß, Orange = was dazukommt oder weggeht, Lila = gesucht oder Rest. a · b heißt immer: a Reihen mit je b. */
const GR = "var(--gross)", KL = "var(--klein)", ZZ = "var(--z)", LEISE = "var(--leise)", GUT = "var(--gut)";
const BLAU = "#3b78b5", ORANGE = "#d9772b", LILA = "#a5418f", RAND = "#3b2c21";
const reihe = n => Array.from({ length: n }, (_, i) => i), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const neuBild = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const text = (add, x, y, t, px = 36, kl = "", anker = "middle") => add(gr(schrift([x, y], t, kl, anker), px));
const sicht = (e, u) => { e.setAttribute("opacity", u); return e; };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 7);
const still = svg => { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove(); };
const name = (svg, t) => svg.setAttribute("aria-label", t);
function spanne(add, x0, x1, y, t, { farbe = LEISE, kl = "", px = 34, u = 1 } = {}) { // waagerechte Klammer über dem Feld
  const g = add(el("g", { opacity: u })); g.append(el("path", { d: `M${x0} ${y + 12}V${y}H${x1}V${y + 12}`, fill: "none", stroke: farbe, "stroke-width": 4 })); g.append(gr(schrift([(x0 + x1) / 2, y - px * .5 - 8], t, kl), px)); return g;
}
function hoch(add, y0, y1, x, t, { farbe = LEISE, kl = "", px = 34, u = 1 } = {}) { // senkrechte Klammer links vom Feld
  const g = add(el("g", { opacity: u })); g.append(el("path", { d: `M${x + 12} ${y0}H${x}V${y1}H${x + 12}`, fill: "none", stroke: farbe, "stroke-width": 4 })); g.append(gr(schrift([x - 12, (y0 + y1) / 2], t, kl, "end"), px)); return g;
}
const punkt = (add, x, y, r, f = BLAU, u = 1) => add(el("circle", { cx: x, cy: y, r, fill: f, stroke: RAND, "stroke-width": 2, opacity: u }));
const leer = (add, x, y, r, f = LILA, u = 1) => add(el("circle", { cx: x, cy: y, r, fill: "none", stroke: f, "stroke-width": 3, "stroke-dasharray": "5 5", opacity: u }));
const reihen = n => n === 1 ? "1 Reihe" : n + " Reihen", kleinst = (v, a, b) => Math.min(Math.max(v, a), b);
/* Ein Feld aus zwei Teilen: oben p Reihen (blau), darunter q Reihen (orange), je n Punkte.
   art2: "voll", "leer" (nur gestrichelt), "weg" (durchgestrichen), "" (nichts). dy2, u2: Verschiebung und Deckkraft vom unteren Teil.
   rechts: [[Text, Klasse, Deckkraft], …] untereinander. strich: Linie zwischen den Teilen. */
function zwei(svg, { p, q = 0, n, art2 = "voll", dy2 = 0, dx2 = 0, u2 = 1, d = 34, rechts = [], strich = false, je = true, px = 34, wort = "" }) {
  const lang = wort.length > 8, x0 = lang ? 244 : 196, y0 = 66, l = q ? 14 : 0, h = Math.max(y0 + (p + q) * d + l + 16, rechts.length * 60 + 40), add = neuBild(svg, h), r = d * .36, X = j => x0 + (j + .5) * d, y2 = y0 + p * d + l;
  reihe(p).forEach(i => reihe(n).forEach(j => punkt(add, X(j), y0 + (i + .5) * d, r)));
  if (art2) reihe(q).forEach(i => reihe(n).forEach(j => (art2 === "leer" ? leer : punkt)(add, X(j) + dx2, y2 + (i + .5) * d + dy2, r, art2 === "leer" ? LILA : ORANGE, art2 === "weg" ? .35 * u2 : u2)));
  if (art2 === "weg") reihe(q).forEach(i => add(sicht(linie([x0 - 4, y2 + (i + .5) * d], [x0 + n * d + 4, y2 + (i + .5) * d], { stroke: KL, "stroke-width": 5 }), u2)));
  if (strich) add(linie([x0 - 14, y0 + p * d + l / 2], [x0 + n * d + 14, y0 + p * d + l / 2], { stroke: ZZ, "stroke-width": 5 }));
  if (je && n) spanne(add, x0 + 3, x0 + n * d - 3, 48, `je ${n}`, { px }); hoch(add, y0 + 3, y0 + p * d - 3, x0 - 26, reihen(p), { kl: "t-gross", farbe: GR, px });
  if (q && art2) hoch(add, y2 + 3, y2 + q * d - 3, x0 - 26, wort || reihen(q), { kl: art2 === "leer" ? "t-z" : "t-klein", farbe: art2 === "leer" ? ZZ : KL, px: lang ? 30 : px, u: Math.max(u2, art2 === "leer" ? 1 : 0) });
  const xr = (x0 + n * d + 712) / 2; rechts.forEach(([t, kl = "", u = 1], i) => { const e = sicht(text(add, xr, Math.max(50, (h - rechts.length * 60) / 2 + 20) + i * 60, t, 36, kl), u); if (t.length > (lang ? 10 : 11)) gr(e, lang ? 30 : 32); });
  name(svg, `${reihen(p)} mit je ${n} Punkten.` + (q && art2 ? ` ${art2 === "weg" ? "Durchgestrichen" : art2 === "leer" ? "Noch leer" : "Darunter"}: ${reihen(q)} mit je ${n}.` : "") + (rechts.length ? " " + rechts.filter(r => (r[2] ?? 1) > 0).map(r => r[0]).join("; ") : "")); return add;
}
/* Rechnungen nicht umbrechen */
const FEST = "\u00a0", festMachen = t => t.replace(/(\d) Rest (?=[\d?])/g, "$1\u00a0Rest\u00a0").replace(/(?<= )([+−·:=≈]) (?=[\d(?])/g, "$1" + FEST).replace(/([\d²)?]) (?=[+−·:=] )/g, "$1" + FEST).replace(/([\d²)?]) (?=[+−·:=]\u00a0)/g, "$1" + FEST);
function festIn(e) {
  if (e.nodeType === 3) { if (e.parentNode && !e.parentNode.closest?.("svg")) { const t = festMachen(e.data); if (t !== e.data && t.length < 400) e.data = t; } return; }
  if (e.nodeType === 1 && !e.closest("svg")) for (const k of [...e.childNodes]) festIn(k);
}
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(festIn))).observe(document.querySelector("main"), { childList: true, subtree: true });
festIn(document.querySelector("main"));

/* ---------- Fragen nacheinander ----------
   Arten: wert (Zahl), antworten (Auswahl), bau (eigener Baustein: bau(ziel, schritt), ruft schritt.fertig(aus, stufe)).
   zeig(i): Bild vor Schritt i, zeig(n): nach dem letzten. ende: Wer gleich das Endergebnis eintippt, ist fertig. */
function folge(ziel, schritte, { zeig = () => {}, ende = null, offen = false, nummer = true, dann = () => {} } = {}) {
  const n = schritte.length; let verraten = false, daneben = 0;
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : "") + (n > 1 && nummer ? `<span class="nr">Schritt ${i + 1} von ${n}</span>` : "") + s.frage;
    const ok = () => s.antworten ? s.antworten.find(a => a[1])[2] : s.ok;
    const fertig = (aus, stufe = 0, frueh = false) => {
      if (stufe >= (s.hilfen?.length || 99)) verraten = true;
      if (letzt || frueh) { if (!offen) geloest(ziel, aus); zeig(n); return dann(verraten, daneben); }
      los(i + 1, ok()); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel);
    };
    zeig(i);
    if (s.antworten) return wahl(ziel, { ...s, frage, fertig });
    if (s.bau) return s.bau(ziel, { ...s, frage, fertig });
    const fertigWert = !letzt && ende !== null && ende !== s.wert ? ende : null;
    aufgabe(ziel, { einheit: "", tol: .0004, ...s, auch: fertigWert ?? s.auch ?? s.wert, fehler: (s.fehler || []).filter(([w]) => !nahe(w, s.wert, 1e-6) && !nahe(w, s.auch ?? s.wert, 1e-6) && (fertigWert === null || !nahe(w, fertigWert, 1e-6))).map(([wert, text]) => ({ wert, text })), frage, offen: true, dann: (v, h) => { daneben += v;
      const aus = ziel.querySelector(".antwort"), frueh = fertigWert !== null && nahe(lies(ziel.querySelector("input").value), fertigWert, .006); if (frueh) aus.innerHTML = `<p><strong>Richtig, das ist schon das Endergebnis.</strong> ${schritte[n - 1].ok}</p>`; fertig(aus, h, frueh); } });
  };
  los(0);
}
function huelle(ziel, frage, innen) { ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p>${innen}<div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.querySelector(".antwort"); return { box, aus, sag: (gut, t) => { aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${gut ? "<strong>Richtig.</strong> " : ""}${t}</p>`; inSicht(aus); } }; }
function wahl(ziel, { frage, antworten, fertig }) {
  const { box, aus, sag } = huelle(ziel, frage, '<div class="auswahl"></div>');
  antworten.forEach(([t, stimmt, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; sag(stimmt, rueck); if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; fertig(aus); } }; });
}
/* Knopf „Hilf mir“, der Schritt für Schritt bis zur Lösung führt */
function hilfeKnopf(h, aus, hilfen) { let stufe = 0; h.onclick = () => { stufe = Math.min(stufe + 1, hilfen.length); aus.className = "antwort hinweis"; aus.innerHTML = hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join(""); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; inSicht(aus); }; return () => stufe; }
const HILFE = `<button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button>`, PRUEFEN = `<button type="button" class="haupt">${symbol("check")}Prüfen</button>`;
/* Mehrere Zahlen antippen. ist(n): gehört dazu? warum(n): Rückmeldung, wenn eine falsche dabei ist. fehlt(liste): Hinweis, wenn welche fehlen. */
function mehrfach(ziel, { frage, zahlen, ist, warum, fehlt, hilfen, ok, fertig, beiTipp = () => {} }) {
  const { box, aus, sag } = huelle(ziel, frage, `<div class="zahlen" role="group" aria-label="Zahlen zum Antippen"></div><div class="fuss-knoepfe">${PRUEFEN}${HILFE}</div>`), an = new Set(), h = box.querySelector(".hilfe"), stufe = hilfeKnopf(h, aus, hilfen);
  zahlen.forEach(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.setAttribute("aria-pressed", "false"); box.querySelector(".zahlen").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; an.has(n) ? an.delete(n) : an.add(n); b.classList.toggle("an", an.has(n)); b.setAttribute("aria-pressed", an.has(n)); if (an.has(n)) beiTipp(n); }; });
  box.querySelector(".haupt").onclick = () => { const falsch = zahlen.find(n => an.has(n) && !ist(n)), offen = zahlen.filter(n => ist(n) && !an.has(n));
    if (!an.size) return sag(false, "Tipp zuerst alle passenden Zahlen an. Dann auf „Prüfen“.");
    if (falsch !== undefined) return sag(false, warum(falsch) + " Tipp sie noch einmal an, dann ist sie wieder weg.");
    if (offen.length) return sag(false, `Alles, was du angetippt hast, stimmt. ${offen.length === 1 ? "Eine Zahl fehlt" : offen.length + " Zahlen fehlen"} noch. ${fehlt ? fehlt(offen) : ""}`);
    box.classList.add("geloest"); box.querySelector(".fuss-knoepfe").hidden = true; box.querySelectorAll(".an").forEach(b => { b.classList.add("gut"); }); sag(true, ok); fertig(aus, stufe()); };
}
/* Karten nacheinander zuordnen. arten: [[Schlüssel, Knopf]], karten: [{ t, art, ok, sonst }], beiKarte(i): Bild vor Karte i */
function sortiere(ziel, { frage, arten, karten, lang = false, beiKarte = () => {}, tipp, ok, fertig }) {
  const los = (i, vorher = "") => {
    const nr = `<span class="nr">Karte ${i + 1} von ${karten.length}</span>`, rein = frage.replace(/^<span class="schon">.*?<\/span>/, ""), kopf = i ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>${nr}` + rein.replace(/<span class="nr">.*?<\/span>/, "") : frage.slice(0, frage.length - rein.length) + rein.replace(/(<span class="nr">.*?<\/span>)?/, "$1" + nr);
    beiKarte(i); const k = karten[i], { box, aus, sag } = huelle(ziel, kopf, `<span class="karte${lang ? " lang" : ""}">${k.t}</span><div class="arten"></div><div class="fuss-knoepfe">${HILFE}</div>`), knopf = arten.find(a => a[0] === k.art)[1]; hilfeKnopf(box.querySelector(".hilfe"), aus, [tipp, `${k.ok} Tipp auf „${knopf}“.`]);
    arten.forEach(([a, t]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".arten").append(b);
      b.onclick = () => { if (box.classList.contains("geloest")) return; if (a !== k.art) return sag(false, typeof k.sonst === "string" ? k.sonst : k.sonst[a]); box.classList.add("geloest"); if (i < karten.length - 1) { los(i + 1, k.ok); return inSicht(ziel); } box.querySelector(".fuss-knoepfe").hidden = true; b.style.borderColor = "var(--gut)"; beiKarte(karten.length); sag(true, k.ok + " " + ok); fertig(aus); }; });
  };
  los(0);
}

/* Karten, jede mit eigenen Antwortknöpfen. karten: [{ t, wahl: [..], w: richtige, ok, sonst: { antwort: Text } }] */
function karten(ziel, { frage, karten: K, beiKarte = () => {}, tipp, fertig }) {
  const kern = frage.replace(/<span class="nr">.*?<\/span>/, "");
  const los = (i, vorher = "") => {
    beiKarte(i); const k = K[i], { box, aus, sag } = huelle(ziel, (i ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : "") + `<span class="nr">Karte ${i + 1} von ${K.length}</span>` + kern, `<span class="karte">${k.t}</span><div class="arten"></div><div class="fuss-knoepfe">${HILFE}</div>`);
    hilfeKnopf(box.querySelector(".hilfe"), aus, [tipp(k), `${k.ok} Tipp auf ${k.w}.`]);
    k.wahl.forEach(v => { const b = document.createElement("button"); b.type = "button"; b.textContent = v; box.querySelector(".arten").append(b);
      b.onclick = () => { if (box.classList.contains("geloest")) return; if (v !== k.w) return sag(false, k.sonst[v]); box.classList.add("geloest"); if (i < K.length - 1) { los(i + 1, k.ok); return inSicht(ziel); } box.querySelector(".fuss-knoepfe").hidden = true; b.style.borderColor = "var(--gut)"; beiKarte(K.length); sag(true, k.ok); fertig(aus); }; });
  };
  los(0);
}
const gruppe = (add, html) => { const g = add(el("g")); g.innerHTML = html; return g; };
const zeitlauf = alt => (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
/* Nur Text im Bild, eine Zeile je Eintrag: [Text, Klasse, Deckkraft] */
const zeilen = (svg, l) => { const add = neuBild(svg, 30 + l.length * 66); l.forEach(([t, kl = "", u = 1], i) => sicht(text(add, 360, 50 + i * 66, t, t.length > 24 ? 34 : l.length === 1 ? 56 : 42, kl), u)); name(svg, l.map(z => z[0]).join("; ")); };
const rahmenUm = (add, x, y, b, h, f = GUT, u = 1) => add(kasten(x, y, b, h, { rx: 14, fill: "none", stroke: f, "stroke-width": 4, opacity: u }));

/* ---------- Leute: Kopf mit Mitte 0|0, Radius 20. miene: -1 traurig, 0 ruhig, 1 froh ---------- */
const LEUTE = [["#f2c6a0", "#5b3a1e", "#c9562f", 1], ["#8d5a3b", "#1f1713", "#3f7d56", 3], ["#e8b48a", "#231a16", "#4f86b8", 0], ["#f6d3b5", "#c8882e", "#8a5aa8", 2], ["#c98d63", "#2b1c14", "#d3a029", 1], ["#f2c6a0", "#9a9a9a", "#5b7a80", 0], ["#6f4630", "#17110f", "#b8476a", 2], ["#f0c09a", "#a34a20", "#4b6a3c", 3]];
const kopf = (i, miene = 0) => { const [h, r, , a] = LEUTE[i % 8], st = 'stroke="#3b2c21" stroke-width="1.6"', haar = { 0: "", 1: `<path d="M-23-4Q-24-26 0-26Q24-26 23-4L25 20H-25Z" fill="${r}" ${st}/>`, 2: `<circle cx="0" cy="-26" r="9" fill="${r}" ${st}/>`, 3: [-19, -10, 0, 10, 19].map(x => `<circle cx="${x}" cy="${-14 - 8 * Math.cos(x / 14)}" r="9.500" fill="${r}" ${st}/>`).join("") }[a];
  return `${haar}<circle r="20" fill="${h}" ${st}/><path d="M-20-3Q-19-21 0-21Q19-21 20-3Q8-13-4-12Q-14-11-20-3Z" fill="${r}"/><circle cx="-7" cy="0" r="2.400" fill="#1d1a19"/><circle cx="7" cy="0" r="2.400" fill="#1d1a19"/><path d="${miene > 0 ? "M-8 7Q0 16 8 7" : miene < 0 ? "M-7 13Q0 6 7 13" : "M-6 10H6"}" fill="none" stroke="#3b2c21" stroke-width="2.200" stroke-linecap="round"/>`; };
const person = (x, y, i, miene = 0, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${kopf(i, miene)}</g>`;
const BF = ["#d6402b", "#f0b429", "#2f9c57", "#4f7fd0"];
const bonbon = (x, y, k, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><path d="M-3 0L-9-4V4ZM3 0L9-4V4Z" fill="${BF[k % 4]}" stroke="#3b2c21" stroke-width="1"/><circle r="4.800" fill="${BF[k % 4]}" stroke="#3b2c21" stroke-width="1.200"/></g>`;

/* ---------- 1 Der Tisch: 8 Leute, 56 Bonbons ---------- */
const TX = i => 240 + i * 63, HAUFEN = [9, 9, 8, 8, 7, 6, 5, 4].flatMap((n, r) => reihe(n).map(j => [160 + (j - (n - 1) / 2) * 10, 236 - r * 8.5]));
const platz = (i, j) => [(i === 8 ? 160 : TX(i)) + (j % 3 - 1) * 17, 279 - Math.floor(j / 3) * 9.5];
const HAND = [15, 13, 12, 10, 6], GEFUEHL = HAND.flatMap((n, i) => reihe(n).map(() => i));
/* Schüssel, Ursprung Mitte vom Boden, 104 breit, 54 hoch */
const schuessel = (x, y, w = 0) => `<g transform="translate(${x} ${y}) rotate(${w})"><path d="M-52-54H52Q50-6 22 0H-22Q-50-6-52-54Z" fill="#cfe3ea" stroke="#3b2c21" stroke-width="3" stroke-linejoin="round"/><path d="M-44-40H44" stroke="#8fb3c2" stroke-width="3"/></g>`;
function denkblase(add, u) { // Haufen mit 56, Pfeil, 8 gleiche Teller mit ?
  if (u <= 0) return; const g = add(el("g", { opacity: u })), K = [[262, 52, 38], [340, 42, 36], [420, 44, 38], [500, 40, 36], [580, 44, 38], [654, 56, 40], [664, 106, 36], [600, 134, 34], [510, 138, 34], [420, 138, 34], [330, 138, 34], [262, 116, 38], [296, 126, 38]];
  for (const [f, w] of [[RAND, 4], ["#fff", 0]]) { K.forEach(([x, y, r]) => g.append(el("circle", { cx: x, cy: y, r: r + w, fill: f }))); g.append(kasten(262 - w, 26 - w, 396 + 2 * w, 100 + 2 * w, { fill: f }), kasten(330 - w, 80 - w, 270 + 2 * w, 80 + 2 * w, { fill: f })); }
  [[196, 142, 11], [160, 158, 7]].forEach(([x, y, r]) => g.append(el("circle", { cx: x, cy: y, r, fill: "#fff", stroke: RAND, "stroke-width": 4 })));
  g.insertAdjacentHTML("beforeend", HAUFEN.map(([x, y], k) => bonbon(x + 128, y - 136, k)).join("") + `<path d="M352 84H392M380 72l13 12l-13 12" fill="none" stroke="#3b2c21" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` + reihe(8).map(i => { const x = 440 + (i % 4) * 66, y = 62 + Math.floor(i / 4) * 66; return `<ellipse cx="${x}" cy="${y + 10}" rx="27" ry="8" fill="#e8eef0" stroke="#3b2c21" stroke-width="2.500"/>`; }).join(""));
  reihe(8).forEach(i => g.append(gr(schrift([440 + (i % 4) * 66, 50 + Math.floor(i / 4) * 66], "?", "t-z"), 40))); g.append(gr(schrift([288, 134], "56"), 36));
}
/* ziele[k]: Platz von Bonbon k (8 = Professor), start(k): wann es losfliegt. t: Zeit. schale: [x, y, Winkel] oder "kopf" oder null */
function tisch(svg, { ziele = [], start = () => 0, t = 9e4, zahlen = [], frage = "", miene = () => 0, prof = null, schale = [160, 292, 0], blase = 0, liegt = [], lineal = false, zaehlKl = "" }) {
  svg.setAttribute("viewBox", "0 0 720 420"); svg.replaceChildren(); svg.classList.add("hell"); const add = e => (svg.append(e), e);
  add(kasten(0, 0, 720, 420, { fill: "#e6edf2" })); add(kasten(0, 346, 720, 74, { fill: "#c8b08e" })); add(linie([0, 346], [720, 346], { stroke: "#927a5e", "stroke-width": 4 }));
  gruppe(add, reihe(8).map(i => `<path d="M${TX(i) - 27} 296V256Q${TX(i) - 25} 228 ${TX(i)} 228Q${TX(i) + 25} 228 ${TX(i) + 27} 256V296Z" fill="${LEUTE[i][2]}" stroke="#3b2c21" stroke-width="2"/>` + person(TX(i), 206, i, miene(i))).join(""));
  add(kasten(100, 290, 618, 12, { fill: "#b98a4e", stroke: RAND, "stroke-width": 2.5 })); add(kasten(110, 302, 598, 60, { fill: "#cfa066", stroke: RAND, "stroke-width": 2.5 }));
  gruppe(add, reihe(8).map(i => `<ellipse cx="${TX(i)}" cy="286" rx="28" ry="5" fill="#fff" stroke="#3b2c21" stroke-width="1.800"/>`).join("") + (ziele.includes(8) || zahlen.length > 8 ? '<ellipse cx="160" cy="286" rx="28" ry="5" fill="#fff" stroke="#3b2c21" stroke-width="1.800"/>' : ""));
  const n = Array(9).fill(0), da = [], flug = []; let imTopf = "";
  reihe(56).forEach(k => { const z = ziele[k], u = z === undefined ? 0 : kleinst((t - start(k)) / 480, 0, 1), [x0, y0] = HAUFEN[55 - k]; if (z === undefined ? liegt.includes(k) : 0) return; if (u <= 0) { imTopf += bonbon(x0, y0, k); return; } const [x1, y1] = platz(z, n[z]++); u < 1 ? flug.push(bonbon(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - 90 * Math.sin(Math.PI * u), k)) : da.push(bonbon(x1, y1, k)); });
  gruppe(add, da.join("")); if (Array.isArray(schale)) { gruppe(add, imTopf); gruppe(add, schuessel(...schale)); } 
  if (prof) { const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: "translate(62 388) scale(-1.350 1.350)" })); g.innerHTML = profBild(prof); }
  if (schale === "kopf") gruppe(add, schuessel(64, 172, 180)); if (Array.isArray(schale) && schale[2]) gruppe(add, schuessel(...schale));
  gruppe(add, flug.join("") + liegt.map((k, j) => bonbon(190 + j * 34, 346, k, 1.6)).join(""));
  if (lineal) gruppe(add, `<g transform="translate(155 362)"><rect width="104" height="20" fill="#ffe08a" stroke="#3b2c21" stroke-width="2"/>${reihe(9).map(i => `<path d="M${12 + i * 10} 0v${i % 2 ? 7 : 11}" stroke="#3b2c21" stroke-width="1.600"/>`).join("")}</g>`);
  zahlen.forEach((z, i) => z !== null && text(add, i === 8 ? 160 : TX(i), 326, z, 34, zaehlKl || (z === 0 || z === "?" ? "t-z" : "")));
  if (frage) text(add, 330, 90, frage, 44, "t-z"); denkblase(add, blase);
}
const HALT = { gesicht: "freundlich", arm: [40, 80] }, wurf = u => ["steht", { arm: [40 + 70 * u, 70 + 70 * u, 1.1], gesicht: "freundlich" }];
const tischFrage = (svg, i) => { tisch(svg, { zahlen: Array(8).fill("?"), frage: i ? "56 : 8 = ?" : "56 Bonbons" }); name(svg, `Eine Schüssel mit 56 Bonbons. Dahinter sitzen 8 Leute mit leeren Tellern. Gesucht: Wie viele bekommt jeder? ${i ? "56 : 8" : ""}`); };
folge($("a-bonbons-1"), [{ frage: "Jeder soll gleich viele Bonbons bekommen. Welche Rechnung passt?", antworten: [["56 − 8", false, "Damit nimmst du nur einmal 8 Bonbons weg. Gefragt ist aber, wie viele jeder von den 8 Leuten bekommt."], ["56 · 8", false, "Dann wären es viel mehr Bonbons als vorher. Es sind aber nur 56 da, und sie werden aufgeteilt."], ["56 : 8", true, "Du verteilst 56 Bonbons auf 8 Leute. Das heißt <strong>56 geteilt durch 8</strong>. Wie du das Ergebnis findest, siehst du auf den nächsten Seiten."]] }], { zeig: i => tischFrage($("b-bonbons-1"), i) });
async function szeneBonbons(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; }, zeit = zeitlauf(alt);
  blase.hidden = true; ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen hat eine Schüssel mit 56 Bonbons. Am Tisch sitzen 8 Leute. Er überlegt, wie viele jeder bekommt, und teilt dann nach Gefühl aus. Die ersten fünf bekommen 15, 13, 12, 10 und 6 Bonbons. Dann ist die Schüssel leer, drei Leute haben nichts. Er hält die Schüssel über seinen Kopf und schaut hinein. Sie rutscht ihm über die Augen. Die Frage ist noch offen."></svg>';
  const svg = ziel.firstChild, start = k => { const h = GEFUEHL[k], j = k - HAND.slice(0, h).reduce((a, b) => a + b, 0); return h * 820 + 200 + j * 16; }, voll = { ziele: GEFUEHL, start }, froh = i => i < 5 ? 1 : -1, Z = [...HAND, 0, 0, 0], letzt = "„In der Schüssel ist auch nichts mehr. Nur ich.“";
  const schluss = b => tisch(svg, { ...voll, miene: froh, zahlen: Z, schale: "kopf", prof: ["verlegen", {}], blase: b });
  if (ruhig) { sag(letzt); schluss(1); return fertig(); }
  tisch(svg, { prof: "steht" }); await warte(1000); if (alt()) return;
  await zeit(350, u => tisch(svg, { prof: "steht", blase: u })); if (alt()) return; await warte(2500); if (alt()) return;
  sag("„Für jeden eine gute Handvoll.“");
  await zeit(4400, u => { const t = u * 4400, h = Math.floor(t / 820), v = (t % 820) / 820; tisch(svg, { ...voll, t, miene: i => i < 5 && t > i * 820 + 700 ? 1 : 0, prof: h < 5 ? wurf(Math.sin(Math.PI * Math.min(v * 1.6, 1))) : "steht" }); }); if (alt()) return;
  blase.hidden = true; tisch(svg, { ...voll, miene: froh, zahlen: Z, prof: "erschrickt" }); await warte(1300); if (alt()) return;
  const hoch2 = ["steht", { arm: [150, 172, 1.35], arm2: [-150, -172, 1.35], gesicht: "peilt" }];
  await zeit(800, u => { const v = u * u * (3 - 2 * u); tisch(svg, { ...voll, miene: froh, zahlen: Z, prof: v < .3 ? "steht" : hoch2, schale: [160 - 96 * v, 292 - 182 * v - 60 * Math.sin(Math.PI * v), -180 * v] }); }); if (alt()) return;
  await warte(700); if (alt()) return;
  await zeit(200, u => tisch(svg, { ...voll, miene: froh, zahlen: Z, prof: hoch2, schale: [64, 110 + 62 * u * u, -180] })); if (alt()) return;
  sag(letzt); schluss(0); await warte(500); if (alt()) return; await zeit(350, u => schluss(u)); if (alt()) return; schluss(1); await warte(600); if (!alt()) fertig();
}
beimZeigen["bonbons-1"] = einmal(filmBuehne($("bonbons-1"), szeneBonbons));

/* ---------- 2 Zwei Fragen ---------- */
const NAMEN = ["Ada", "Ben", "Cem", "Dina", "Eli"];
/* Links der Vorrat, rechts bekommt jeder eine Spalte. hat[i]: so viele hat Person i. zeilenZahl: Platz nach unten */
function austeilen(svg, { hat, vorrat, zeilenZahl, vorText = "noch da", unten = "", rahmen = false, br = 4 }) {
  const n = hat.length, x0 = n > 3 ? 236 : 270, c = Math.min(116, (712 - x0) / n), Y = j => 134 + j * 42, X = i => x0 + (i + .5) * c, add = neuBild(svg, Y(zeilenZahl) - 10 + (unten ? 50 : 0));
  text(add, 104, 40, vorText, 32); text(add, 104, 84, vorrat, 40); reihe(vorrat).forEach(k => punkt(add, br > 4 ? 24 + (k % br) * 36 : 41 + (k % br) * 42, Y(Math.floor(k / br)), 14, BLAU));
  hat.forEach((h, i) => { gruppe(add, person(X(i), 36, i)); text(add, X(i), 86, NAMEN[i], 30); if (rahmen) rahmenUm(add, X(i) - 27, 108, 54, zeilenZahl * 42 + 8); reihe(h).forEach(j => punkt(add, X(i), Y(j), 14, BLAU)); });
  if (unten) text(add, 360, Y(zeilenZahl) + 14, unten, 40, "t-z"); name(svg, `Vorrat: ${vorrat}. ${hat.map((h, i) => `${NAMEN[i]} hat ${h}`).join(", ")}.`); return X;
}
function gibBau(ziel, s) { // jemandem ein Bonbon geben, antippen im Bild oder mit Knopf
  const hat = [0, 0, 0], svg = $("b-verteilen-1"), { box, aus, sag } = huelle(ziel, s.frage, `<div class="arten">${reihe(3).map(i => `<button type="button" data-i="${i}">${NAMEN[i]} +1</button>`).join("")}</div><div class="fuss-knoepfe">${PRUEFEN}<button type="button" class="leg">Von vorn</button>${HILFE}</div>`), stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen), zu = () => box.classList.contains("geloest"), weg = () => 12 - hat.reduce((a, b) => a + b, 0), mal = () => austeilen(svg, { hat, vorrat: weg(), zeilenZahl: Math.max(4, ...hat), br: 6 });
  const gib = i => { if (zu()) return; if (!weg()) return sag(false, "Alle 12 Bonbons sind ausgeteilt. Hat jeder gleich viele? Dann auf „Prüfen“. Sonst auf „Von vorn“."); hat[i]++; mal(); };
  const leg = box.querySelector(".leg"); box.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => gib(+b.dataset.i); }); leg.onclick = () => { if (zu()) return; hat.fill(0); mal(); aus.className = "antwort"; aus.innerHTML = ""; };
  svg.onclick = e => { const r = svg.getBoundingClientRect(), i = Math.floor(((e.clientX - r.left) * 720 / r.width - 270) / 116); if (i >= 0 && i < 3) gib(i); };
  box.querySelector(".haupt").onclick = () => { if (zu()) return; if (weg()) return sag(false, `Es ${weg() === 1 ? "liegt noch 1 Bonbon" : `liegen noch ${weg()} Bonbons`} da. Teil alle aus.`); if (new Set(hat).size > 1) return sag(false, `${reihe(3).map(i => `${NAMEN[i]} hat ${hat[i]}`).join(", ")}. Jeder soll gleich viele haben. Drück auf „Von vorn“ und gib reihum jedem eins.`); box.classList.add("geloest"); svg.onclick = null; s.fertig(aus, stufe()); };
  mal();
}
folge($("a-verteilen-1"), [
  { frage: "Verteile alle 12 Bonbons so, dass jeder gleich viele hat. Drück auf einen Namen, dann bekommt diese Person ein Bonbon.", bau: gibBau, ok: "Alle haben gleich viele, und nichts ist übrig.", hilfen: ["Geh reihum: Ada eins, Ben eins, Cem eins. Dann wieder von vorn.", "Nach 4 Runden ist alles verteilt. Jeder hat 4."] },
  { frage: "12 geteilt durch 3 schreibt man <strong>12 : 3</strong>. Wie viele Bonbons bekommt jeder?", einheit: "Bonbons", wert: 4, ok: "<strong>12 : 3 = 4</strong>. Das heißt <strong>Verteilen</strong>: Du weißt, wie viele Leute es sind, und fragst, wie viele jeder bekommt.", fehler: [[12, "12 sind alle zusammen. Wie viele liegen in einer Spalte?"], [3, "3 Leute sind es. Wie viele Bonbons hat jeder?"], [9, "Du hast 12 − 3 gerechnet. Zähl die Bonbons in einer Spalte."]], sonst: "Zähl die Bonbons in einer Spalte.", hilfen: ["Jede Spalte gehört einer Person.", "In jeder Spalte liegen 4 Bonbons."] }],
  { zeig: i => i && austeilen($("b-verteilen-1"), { hat: [4, 4, 4], vorrat: 0, zeilenZahl: 4, rahmen: true, unten: i > 1 ? "12 : 3 = 4" : "12 : 3 = ?" }) });
/* 12 Sticker in 2 langen Reihen, gruppen: so viele Dreiergruppen sind umrahmt. t: danach wandern sie untereinander */
function tueten(svg, gruppen, t = -1) {
  const u = t < 0 ? 0 : weich(t, 500, 1300), add = neuBild(svg, 236 + 52 * u), P = k => { const g = Math.floor(k / 3), j = k % 3; return misch([(g % 2) * 360 + 60 + j * 120, 62 + Math.floor(g / 2) * 110], [170 + j * 56, 40 + g * 58], u); };
  reihe(12).forEach(k => { const [x, y] = P(k); punkt(add, x, y, 20 - 4 * u, BLAU); }); reihe(gruppen).forEach(g => { const [a, b] = [P(3 * g), P(3 * g + 2)], r = 34 - 8 * u; rahmenUm(add, a[0] - r, a[1] - r, b[0] - a[0] + 2 * r, 2 * r); });
  if (t >= 0) { sicht(hoch(add, 18, 236, 116, "?", { kl: "t-z", farbe: ZZ }), 0); reihe(4).forEach(g => sicht(text(add, 384, 40 + g * 58, `${g + 1}.`, 34), weich(t, 1700 + g * 250, 250))); sicht(text(add, 560, 128, gruppen && t > 9e4 ? "12 : 3 = 4" : "12 : 3 = ?", 42, "t-z"), u); }
  name(svg, `12 Sticker. ${gruppen} Tüten mit je 3 sind umrahmt.`);
}
function rahmenBau(ziel, s) {
  let g = 0; const svg = $("b-aufteilen-1"), { box, aus, sag } = huelle(ziel, s.frage, `<div class="fuss-knoepfe">${HILFE}</div>`), stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen);
  const tipp = k => { if (box.classList.contains("geloest")) return; if (k < 3 * g) return sag(false, "Dieser Sticker ist schon in einer Tüte. Nimm den nächsten freien."); const n = k - 3 * g + 1; if (n !== 3) return sag(false, `Dann ${n === 1 ? "wäre 1 Sticker" : `wären ${n} Sticker`} in dieser Tüte. Es sollen genau 3 sein. Zähl ab dem ersten freien Sticker.`); g++; aus.className = "antwort"; aus.innerHTML = ""; mal(k + 3); if (g === 4) { box.classList.add("geloest"); setTimeout(() => s.fertig(aus, stufe()), ruhig ? 0 : 450); } };
  const mal = vor => { tueten(svg, g); svg.setAttribute("role", "group"); reihe(12).forEach(k => { const a = Math.floor(k / 3), b = el("rect", { x: (a % 2) * 360 + 60 + (k % 3) * 120 - 58, y: 8 + Math.floor(a / 2) * 110, width: 116, height: 108, fill: "transparent", tabindex: 0, role: "button", "aria-label": `Sticker ${k + 1}` }); b.style.cursor = "pointer"; b.onclick = () => tipp(k); b.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tipp(k); } }; svg.append(b); if (k === vor && document.activeElement === document.body) b.focus({ preventScroll: true }); }); };
  mal();
}
folge($("a-aufteilen-1"), [
  { frage: "Tipp oben den <strong>dritten</strong> Sticker von links an. Dann kommt ein Rahmen um diese 3 Sticker, das ist die erste Tüte. Mach so weiter, bis alle eingepackt sind.", bau: rahmenBau, ok: "Alle 12 Sticker sind eingepackt.", hilfen: ["Zähl ab dem ersten freien Sticker: eins, zwei, drei. Das dritte tippst du an.", "Tipp der Reihe nach den 3., 6., 9. und 12. Sticker an."] },
  { frage: "Auch das schreibt man 12 : 3. Wie viele Tüten sind es?", einheit: "Tüten", wert: 4, ok: "<strong>12 : 3 = 4</strong>. Das heißt <strong>Aufteilen</strong>: Du weißt, wie viele in eine Gruppe kommen, und fragst, wie viele Gruppen es gibt.", fehler: [[3, "3 Sticker sind in jeder Tüte. Gefragt ist, wie viele Tüten es sind."], [12, "12 Sticker sind es. Gefragt sind die Tüten."], [9, "Du hast 12 − 3 gerechnet. Zähl die Rahmen."]], sonst: "Zähl die Rahmen.", hilfen: ["Jeder Rahmen ist eine Tüte.", "Es sind 4 Rahmen, also 4 Tüten."] }],
  { zeig: i => { const s = $("b-aufteilen-1"); if (i) s.setAttribute("role", "img"); if (i === 1) spiel(s, 2900, t => tueten(s, 4, t)); if (i === 2) { still(s); tueten(s, 4, 1e5); } } });
function zweiFelder(fertig) {
  const svg = $("b-zwei-fragen"); if (!fertig) { return zeilen(svg, [["20 : 5"], ["Was bedeutet hier die 5?", "t-z"]]); }
  const add = neuBild(svg, 366), d = 50, y0 = 74; [[60, "s"], [420, "r"]].forEach(([x, a]) => { reihe(20).forEach(k => punkt(add, x + (k % 5 + .5) * d, y0 + (Math.floor(k / 5) + .5) * d, 15)); if (a === "s") reihe(5).forEach(i => { rahmenUm(add, x + i * d + 4, y0 - 2, d - 8, 4 * d + 4, KL); gruppe(add, person(x + (i + .5) * d, 42, i, 0, .8)); }); else reihe(4).forEach(i => rahmenUm(add, x - 2, y0 + i * d + 4, 5 * d + 4, d - 8, GR)); text(add, x + 125, 308, a === "s" ? "jeder: 4" : "4 Gruppen", 36, a === "s" ? "t-klein" : "t-gross"); text(add, x + 125, 346, a === "s" ? "5 Leute" : "je 5", 32); });
  name(svg, "Zweimal dasselbe Feld aus 4 Reihen mit je 5 Punkten. Links ist jede Spalte umrahmt: 5 Leute, jeder bekommt 4. Rechts ist jede Reihe umrahmt: 4 Gruppen mit je 5.");
}
folge($("a-zwei-fragen"), [{ frage: "Welche Frage passt zu dieser Karte?", bau: (z, s) => sortiere(z, { ...s, lang: true, arten: [["v", "Wie viele bekommt jeder?"], ["a", "Wie viele Gruppen gibt es?"]], beiKarte: i => { zweiFelder(i === 4); $("regel-zwei").hidden = i < 4; }, tipp: "Was bedeutet die 5 auf der Karte? Sind es 5 Leute, die etwas bekommen? Oder kommen immer 5 zusammen?", ok: "Schau ins Bild: dasselbe Feld, einmal in Spalten und einmal in Reihen eingeteilt.", karten: [
  { t: "5 Leute teilen sich 20 Sticker.", art: "v", ok: "Die 5 sind Leute. Gesucht ist, wie viele Sticker jeder bekommt.", sonst: "Die 5 sagt hier, wie viele Leute es sind. Also stehen die Gruppen schon fest." },
  { t: "20 Stühle. An jeden Tisch kommen 5.", art: "a", ok: "Immer 5 Stühle gehören zusammen. Gesucht ist, wie viele Tische das gibt.", sonst: "Die 5 sagt hier schon, wie viele Stühle an jeden Tisch kommen. Was weißt du noch nicht?" },
  { t: "Ein Band ist 20 m lang. Du schneidest Stücke von 5 m ab.", art: "a", ok: "Jedes Stück hat 5 m. Gesucht ist, wie viele Stücke es gibt.", sonst: "Die 5 sagt hier schon, wie lang jedes Stück ist. Was weißt du noch nicht?" },
  { t: "5 Freunde teilen sich 20 € gerecht.", art: "v", ok: "Die 5 sind Leute. Gesucht ist, wie viel Euro jeder bekommt.", sonst: "Die 5 sagt hier, wie viele Leute es sind. Was weißt du noch nicht?" }] }) }]);

/* ---------- 3 Umkehren ---------- */
folge($("a-umkehrung-1"), [
  { frage: "Welche Aufgabe fragt dasselbe wie 24 : 6?", antworten: [["6 · 24 = ?", false, "Das sind 6 Reihen mit je 24. Es sind aber nur 24 Punkte da."], ["? · 6 = 24", true, "Wie viele Reihen mit je 6 ergeben 24?"], ["24 − 6 = ?", false, "Damit nimmst du nur eine Reihe weg. Gefragt ist, wie viele Reihen es insgesamt sind."]] },
  { frage: "Welche Zahl passt für das Fragezeichen: ? · 6 = 24", wert: 4, ok: "4 · 6 = 24. Also ist <strong>24 : 6 = 4</strong>. Teilen macht das Malnehmen rückgängig.", fehler: [[18, "Du hast 24 − 6 gerechnet. Wie oft musst du die 6 nehmen, damit 24 herauskommt?"], [3, "3 · 6 = 18. Das reicht noch nicht."], [5, "5 · 6 = 30. Das ist zu viel."], [6, "6 · 6 = 36. Das ist zu viel."], [30, "Du hast 24 + 6 gerechnet. Wie oft passt die 6 in die 24?"]], sonst: "Zähl in Sechserschritten bis 24.", hilfen: ["2 · 6 = 12. Verdopple das.", "4 · 6 = 24."] }],
  { zeig: i => { const s = $("b-umkehrung-1"); if (i < 2) { const add = neuBild(s, 220); spanne(add, 200, 464, 56, "je 6"); reihe(6).forEach(j => punkt(add, 222 + j * 44, 92, 15)); [0, 1, 2].forEach(k => add(el("circle", { cx: 332, cy: 128 + k * 20, r: 4, fill: LEISE }))); hoch(add, 78, 196, 174, "? Reihen", { kl: "t-z", farbe: ZZ }); text(add, 598, 100, "zusammen", 32); text(add, 598, 146, "24", 46); name(s, "Reihen mit je 6 Punkten, zusammen 24. Wie viele Reihen sind es?"); } else spiel(s, 1900, t => { const add = neuBild(s, 270); spanne(add, 200, 464, 56, "je 6"); reihe(24).forEach(k => { const r = Math.floor(k / 6), u = r ? weich(t, 200 + r * 300, 250) : 1; punkt(add, 222 + (k % 6) * 44, 92 + r * 44, 15, BLAU, u); }); hoch(add, 78, 240, 174, "4 Reihen", { kl: "t-z", farbe: ZZ, u: weich(t, 1300, 300) }); text(add, 598, 110, "4 · 6 = 24", 38); sicht(text(add, 598, 176, "24 : 6 = 4", 38, "t-z"), weich(t, 1300, 300)); name(s, "4 Reihen mit je 6 Punkten, zusammen 24."); }); } });
folge($("a-familie-1"), [{ frage: "Welche Zahl gehört für das Fragezeichen hin?", bau: (z, s) => karten(z, { ...s, tipp: k => k.tipp, beiKarte: i => { const svg = $("b-familie-1"), L = ["3 · 7 = 21", "7 · 3 = 21", "21 : 7 = 3", "21 : 3 = 7"]; $("regel-familie").hidden = i < 4; const add = neuBild(svg, 246), d = 44; spanne(add, 200, 502, 50, "je 7"); hoch(add, 72, 200, 174, "3 Reihen"); reihe(21).forEach(k => punkt(add, 196 + (k % 7 + .5) * d, 70 + (Math.floor(k / 7) + .5) * d, 15)); L.slice(0, i).forEach((t, j) => text(add, 614, 50 + j * 50, t, 34, j > 1 ? "t-z" : "")); name(svg, "3 Reihen mit je 7 Punkten. " + L.slice(0, i).join("; ")); }, karten: [
  { t: "3 · 7 = ?", wahl: [10, 21, 24], w: 21, tipp: "3 Reihen mit je 7: 7 + 7 + 7.", ok: "3 Reihen mit je 7 sind 21.", sonst: { 10: "10 ist 3 + 7. Es sind aber 3 Reihen mit je 7.", 24: "24 ist 3 · 8. In jeder Reihe liegen 7." } },
  { t: "7 · ? = 21", wahl: [3, 7, 14], w: 3, tipp: "Dreh das Feld in Gedanken: Dann sind es 7 Reihen. Wie viele liegen in jeder?", ok: "Gedreht sind es 7 Reihen mit je 3.", sonst: { 7: "7 · 7 = 49. Das ist zu viel.", 14: "14 + 7 = 21. Hier steht aber ein Malpunkt." } },
  { t: "21 : 7 = ?", wahl: [3, 7, 14], w: 3, tipp: "Welche Zahl mal 7 ergibt 21?", ok: "3 · 7 = 21, also 21 : 7 = 3.", sonst: { 7: "7 · 7 = 49, nicht 21.", 14: "14 ist 21 − 7. Hier wird geteilt." } },
  { t: "21 : ? = 7", wahl: [3, 7, 14], w: 3, tipp: "21 Punkte in 3 Reihen: 7 in jeder Reihe.", ok: "21 : 3 = 7, denn 7 · 3 = 21.", sonst: { 7: "21 : 7 = 3. Hier soll aber 7 herauskommen.", 14: "21 − 14 = 7. Hier steht aber ein Geteiltzeichen." } }] }) }]);

/* ---------- 4 Ergebnis finden ---------- */
const lose = k => [70 + (k % 8) * 74 + (k * 7 % 5) * 5, 276 + Math.floor(k / 8) * 38 + (k * 5 % 7) * 3];
function suchBild(i, t = 9e3) { // 5 Reihen liegen, 16 Punkte kommen lose dazu und ordnen sich zu Reihen
  const svg = $("b-suchen-1"), d = 34, x0 = 196, y0 = 66, add = neuBild(svg, i === 0 ? 252 : 352), u = i < 2 ? 0 : i === 2 ? weich(t, 300, 1000) : 1;
  spanne(add, x0 + 3, x0 + 8 * d - 3, 48, "je 8"); hoch(add, y0 + 3, y0 + 5 * d - 3, x0 - 26, "5 Reihen", { kl: "t-gross", farbe: GR }); reihe(40).forEach(k => punkt(add, x0 + (k % 8 + .5) * d, y0 + (Math.floor(k / 8) + .5) * d, 12));
  if (i) reihe(16).forEach(k => { const [x, y] = misch(lose(k), [x0 + (k % 8 + .5) * d, y0 + 5 * d + 14 + (Math.floor(k / 8) + .5) * d], u); punkt(add, x, y, 12, ORANGE); }); if (i > 1) hoch(add, y0 + 5 * d + 17, y0 + 7 * d + 11, x0 - 26, "2 Reihen", { kl: "t-klein", farbe: KL, u: i === 2 ? weich(t, 1200, 300) : 1 });
  const R = [["5 · 8 = 40", "t-gross"], [i ? "noch 16" : "bis 56: ?", i ? "t-klein" : "t-z"], ["56 : 8 = " + (i > 2 ? 7 : "?"), "t-z", i > 1 ? 1 : 0]]; R.forEach(([a, kl, v = 1], j) => sicht(text(add, 594, 90 + j * 58, a, 36, kl), v)); name(svg, `5 Reihen mit je 8 Punkten, das sind 40. ${i ? "Dazu 16 weitere." : "56 sollen es werden."} ${i > 1 ? "Die 16 bilden 2 Reihen." : ""}`);
}
folge($("a-suchen-1"), [
  { frage: "5 Reihen liegen schon, das sind 40 Punkte. Wie viele fehlen noch bis 56?", einheit: "Punkte", wert: 16, ok: "40 + 16 = 56. 16 Punkte fehlen noch.", fehler: [[6, "40 + 6 = 46. Bis 56 fehlt mehr."], [96, "Du hast 40 + 56 gerechnet. Gefragt ist, wie viele von 40 bis 56 fehlen."], [26, "40 + 26 = 66. Das ist zu viel."], [2, "Du denkst schon an die Reihen, die fehlen. Gefragt sind zuerst die Punkte."]], sonst: "Rechne 56 − 40.", hilfen: ["Von 40 bis 50 sind es 10, von 50 bis 56 sind es 6.", "10 + 6 = 16."] },
  { frage: "Wie viele Reihen mit je 8 kannst du aus den 16 Punkten legen?", einheit: "Reihen", wert: 2, ok: "2 · 8 = 16.", fehler: [[8, "8 Punkte liegen in jeder Reihe. Wie viele Reihen werden es?"], [16, "16 sind die Punkte. Immer 8 davon geben eine Reihe."]], sonst: "8 + 8 = 16.", hilfen: ["In jede Reihe kommen 8. 8 + 8 = 16.", "Das sind 2 Reihen."] },
  { frage: "Erst 5 Reihen, dann 2 Reihen dazu. Wie viel ist also 56 : 8?", wert: 7, ok: "5 + 2 = 7 Reihen. Also <strong>56 : 8 = 7</strong>, denn 7 · 8 = 56.", fehler: [[10, "Du hast 5 · 2 gerechnet. Die 2 Reihen kommen zu den 5 dazu."], [3, "Du hast 5 − 2 gerechnet. Die 2 Reihen kommen aber dazu."], [56, "56 sind alle Punkte. Gefragt ist, wie viele Reihen es sind."], [8, "8 · 8 = 64. Das ist zu viel."], [6, "6 · 8 = 48. Das reicht noch nicht."]], sonst: "Zähl die Reihen zusammen: 5 und 2.", hilfen: ["5 Reihen + 2 Reihen = 7 Reihen."] }],
  { ende: 7, zeig: i => { const s = $("b-suchen-1"); if (i === 2) return spiel(s, 1600, t => suchBild(2, t)); if (i > 2) still(s); suchBild(i); } });
zwei($("b-heft-1"), { p: 5, q: 3, n: 6, strich: true, rechts: [["30 : 6 = 5", "t-gross"], ["18 : 6 = 3", "t-klein"]] });
$("heft-a").innerHTML = heftSchritte([["Schreib die Aufgabe auf. Frag andersherum: Welche Zahl mal 6 ergibt 48?", "48 : 6 = ?"], ["Fang mit der Kernaufgabe 5 · 6 = 30 an. Von 30 bis 48 fehlen noch 18. So zerlegst du die 48.", "48 = 30 + 18"], ["Teile beide Zahlen durch 6: 30 : 6 = 5 und 18 : 6 = 3. Zähl die Ergebnisse zusammen.", "48 : 6 = 5 + 3 = 8"]]);
folge($("a-suchen-2"), [
  { frage: "Welche Kernaufgabe liegt näher an 63?", antworten: [["5 · 7 = 35", false, "Von 35 bis 63 fehlen 28. Das geht auch, der andere Weg ist aber kürzer."], ["10 · 7 = 70", true, "70 ist nur ein wenig zu groß."]] },
  { frage: "Wie viele Punkte sind 70 mehr als 63?", einheit: "Punkte", wert: 7, ok: "70 − 63 = 7. Das ist genau eine Reihe mit 7.", fehler: [[1, "Eine Reihe ist zu viel. Gefragt sind hier die Punkte."], [13, "63 + 13 = 76. Rechne noch einmal 70 − 63."], [133, "Du hast zusammengezählt. Wie groß ist der Unterschied zwischen 63 und 70?"]], sonst: "Rechne 70 − 63.", hilfen: ["Zähl von 63 bis 70 weiter.", "70 − 63 = 7."] },
  { frage: "10 Reihen sind eine zu viel. Wie viel ist also 63 : 7?", wert: 9, ok: "10 − 1 = 9. Also <strong>63 : 7 = 9</strong>, denn 9 · 7 = 63.", fehler: [[3, "Du hast 10 − 7 gerechnet. Es fällt aber nur eine Reihe weg."], [11, "Eine Reihe ist zu viel. Sie fällt weg."], [10, "10 Reihen wären 70 Punkte."], [8, "8 · 7 = 56. Das reicht noch nicht."]], sonst: "Nimm von 10 Reihen eine weg.", hilfen: ["10 Reihen − 1 Reihe = 9 Reihen."] }],
  { ende: 9, zeig: i => { const s = $("b-suchen-2"), g = { p: 9, q: 1, n: 7, d: 30, art2: "weg", wort: "1 weg" }; if (i < 1) { still(s); zeilen(s, [["63 : 7 = ?", "t-z"]]); } else if (i === 1) zwei(s, { p: 10, n: 7, d: 30, px: 30, rechts: [["10 · 7 = 70"], ["63 : 7 = ?", "t-z"]] }); else if (i === 2) zwei(s, { ...g, rechts: [["70 − 63 = 7", "t-klein"], ["63 : 7 = ?", "t-z"]] }); else spiel(s, 2200, t => zwei(s, { ...g, dx2: 240 * weich(t, 500, 900), u2: 1 - weich(t, 900, 500), rechts: [["70 − 7 = 63", "t-klein"], ["63 : 7 = 9", "t-z", weich(t, 1500, 300)]] })); } });
/* Streifen: 52 €, einmal halbiert, noch einmal halbiert */
function halbStreifen(i, t = 9e3) { // oben 52 € aus 50 und 2, darunter 2, dann 4 gleiche Teile
  const svg = $("b-halbieren-1"), add = neuBild(svg, 128 + Math.min(i, 2) * 84), x = 90, b = 540, weiss = (cx, y, tx, u = 1) => { const e = sicht(text(add, cx, y, tx, 34), u); e.style.fill = "#fff"; e.style.stroke = "none"; }, block = (bx, y, w, f, u = 1) => add(kasten(bx, y, w, 58, { rx: 6, fill: f, stroke: RAND, "stroke-width": 2.5, opacity: u })), g = b * 50 / 52;
  const stueck = (y, n, tx, f, u) => reihe(n).forEach(j => { const w = b / n; block(x + j * w + 2, y, w - 4, f, u); weiss(x + (j + .5) * w, y + 31, tx, u); });
  text(add, 360, 28, "52 €", 38); block(x, 54, g, BLAU); block(x + g, 54, b - g, "#7fb0df"); weiss(x + g / 2, 85, "50 €"); text(add, x + b + 14, 85, "2 €", 34, "", "start");
  if (i) stueck(138, 2, i > 1 ? "26 €" : "?", ORANGE, i === 1 ? weich(t, 200, 600) : 1); if (i > 1) stueck(222, 4, i > 2 ? "13 €" : "?", LILA, i === 2 ? weich(t, 200, 600) : 1);
  name(svg, `Ein Streifen für 52 €, zerlegt in 50 € und 2 €.${i ? ` Darunter 2 gleiche Teile${i > 1 ? " mit je 26 €" : ""}.` : ""}${i > 1 ? ` Darunter 4 gleiche Teile${i > 2 ? " mit je 13 €" : ""}.` : ""}`);
}
folge($("a-halbieren-1"), [
  { frage: "Teile das Geld zuerst in zwei gleiche Haufen. Wie viel ist die Hälfte von 52 €?", einheit: "€", wert: 26, ok: "Die Hälfte von 50 ist 25, die Hälfte von 2 ist 1. Zusammen 26.", fehler: [[50, "Du hast 2 abgezogen. Halbieren heißt: zwei gleiche Teile."], [25, "25 ist die Hälfte von 50. Die 2 € fehlen noch."], [104, "Du hast verdoppelt. Hier wird halbiert."], [48, "Du hast 4 abgezogen. Halbieren heißt: zwei gleiche Teile."]], sonst: "Zerleg die 52 in 50 und 2 und halbiere beides.", hilfen: ["Die Hälfte von 50 ist 25. Die Hälfte von 2 ist 1.", "25 + 1 = 26."] },
  { frage: "Teile jeden Haufen noch einmal in zwei gleiche. Jetzt sind es 4 Haufen. Wie viel ist also 52 : 4?", einheit: "€", wert: 13, ok: "Die Hälfte von 26 ist 13. Also <strong>52 : 4 = 13</strong>. Durch 4 teilen heißt: zweimal halbieren.", fehler: [[26, "26 € bekämen 2 Leute. Es sind aber 4. Halbiere noch einmal."], [24, "Du hast 2 abgezogen. Nimm die Hälfte von 26."], [48, "Du hast 52 − 4 gerechnet. Hier wird geteilt."], [6.5, "Du hast einmal zu viel halbiert. Für 4 Haufen reicht zweimal."]], sonst: "Halbiere die 26.", hilfen: ["Die Hälfte von 20 ist 10. Die Hälfte von 6 ist 3.", "10 + 3 = 13."] },
  { frage: "Halbierst du ein drittes Mal, hast du doppelt so viele Haufen. Durch welche Zahl hast du dann insgesamt geteilt?", wert: 8, ok: "Aus 4 Haufen werden 8. So geht auch 56 : 8: erst 28, dann 14, dann 7.", fehler: [[6, "Es kommen nicht 2 Haufen dazu. Jeder von den 4 Haufen wird zu zweien."], [3, "Dreimal halbiert, ja. Wie viele Haufen sind es dann?"], [2, "Durch 2 teilst du bei jedem einzelnen Halbieren. Gefragt sind alle drei Male zusammen."], [4, "4 Haufen waren es nach zweimal Halbieren."], [16, "16 wären es nach viermal Halbieren."]], sonst: "Erst 2 Haufen, dann 4. Wie viele beim nächsten Mal?", hilfen: ["Aus jedem Haufen werden zwei.", "4 Haufen · 2 = 8 Haufen."] }],
  { zeig: i => { const s = $("b-halbieren-1"); i && i < 3 ? spiel(s, 900, t => halbStreifen(i, t)) : halbStreifen(i); } });

/* ---------- 5 Probe ---------- */
const PK = [["63 : 9 = 8", "f", "8 · 9 = 72, nicht 63. Richtig ist 63 : 9 = 7, denn 7 · 9 = 63.", "Rechne 8 · 9. Kommt 63 heraus?"], ["54 : 6 = 9", "s", "9 · 6 = 54. Das passt.", "Rechne 9 · 6. Kommt 54 heraus?"], ["42 : 7 = 5", "f", "5 · 7 = 35, nicht 42. Das richtige Ergebnis rechnest du gleich selbst aus.", "Rechne 5 · 7. Kommt 42 heraus?"], ["36 : 4 = 9", "s", "9 · 4 = 36. Das passt.", "Rechne 9 · 4. Kommt 36 heraus?"]];
folge($("a-probe-1"), [
  { frage: "Mach die Probe: Nimm das Ergebnis mal die Zahl, durch die geteilt wurde. Stimmt die Rechnung?", bau: (z, s) => sortiere(z, { ...s, arten: [["s", "stimmt"], ["f", "stimmt nicht"]], tipp: "Nimm die letzte Zahl mal die mittlere. Kommt die erste Zahl heraus?", ok: "", beiKarte: i => i < 4 && zeilen($("b-probe-1"), [[PK[i][0]], ["Probe: ?", "t-z"]]), karten: PK.map(([t, art, ok, sonst]) => ({ t, art, ok, sonst })) }), ok: "9 · 4 = 36. Das passt." },
  { frage: "42 : 7 = 5 war falsch. Wie viel ist 42 : 7 wirklich?", wert: 6, ok: "6 · 7 = 42. Die Probe passt.", fehler: [[5, "5 · 7 = 35. Es fehlen noch 7 bis 42."], [7, "7 · 7 = 49. Das ist zu viel."], [35, "Du hast 42 − 7 gerechnet."]], sonst: "5 · 7 = 35. Wie viele Siebener fehlen noch bis 42?", hilfen: ["5 · 7 = 35. Bis 42 fehlen noch 7, also eine Reihe.", "5 + 1 = 6."] }],
  { nummer: false, zeig: i => i && zeilen($("b-probe-1"), i > 1 ? [["42 : 7 = 6", "t-z"], ["Probe: 6 · 7 = 42", "t-gross"]] : [["42 : 7 = ?", "t-z"], ["Probe: ? · 7 = 42"]]) });

/* ---------- 6 Rest ---------- */
function rundenBau(ziel, s) {
  let r = 0; const svg = $("b-rest-1"), { box, aus, sag } = huelle(ziel, s.frage, `<div class="arten"><button type="button">Eine Runde austeilen</button><button type="button">Fertig</button></div><div class="fuss-knoepfe">${HILFE}</div>`), stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen), [los, ende] = box.querySelectorAll(".arten button"), mal = () => austeilen(svg, { hat: Array(5).fill(r), vorrat: 17 - 5 * r, zeilenZahl: 5 });
  los.onclick = () => { if (box.classList.contains("geloest")) return; if (r === 3) return sag(false, "Es sind nur noch 2 Sticker da. Für eine Runde brauchst du 5. Drück auf „Fertig“."); r++; aus.className = "antwort"; aus.innerHTML = ""; mal(); };
  ende.onclick = () => { if (box.classList.contains("geloest")) return; if (r < 3) return sag(false, `Es sind noch ${17 - 5 * r} Sticker da. Das reicht für eine weitere Runde.`); box.classList.add("geloest"); s.fertig(aus, stufe()); }; mal();
}
folge($("a-rest-1"), [
  { frage: "In jeder Runde bekommt jeder einen Sticker. Teil aus, solange es für alle 5 reicht. Drück dann auf „Fertig“.", bau: rundenBau, ok: "3 Runden haben gereicht. 2 Sticker sind übrig.", hilfen: ["Jede Runde braucht 5 Sticker. Drück so oft auf „Eine Runde austeilen“, wie es geht.", "Nach 3 Runden sind 15 weg. 2 bleiben. Drück auf „Fertig“."] },
  { frage: "Was übrig bleibt, heißt <strong>Rest</strong>. Welche Zeile passt zum Bild?", antworten: [["17 : 5 = 2 Rest 3", false, "Hier sind die Zahlen vertauscht. Zuerst kommt, wie viele jeder hat. Dann der Rest."], ["17 : 5 = 3 Rest 2", true, "Jeder hat 3, und 2 bleiben übrig. Probe: 3 · 5 + 2 = 17."], ["17 : 5 = 3", false, "3 · 5 = 15. Es waren aber 17 Sticker. Der Rest fehlt."]] }],
  { zeig: i => i && austeilen($("b-rest-1"), { hat: Array(5).fill(3), vorrat: 2, vorText: i > 1 ? "Rest" : "übrig", zeilenZahl: 3, rahmen: true, unten: i > 1 ? "17 : 5 = 3 Rest 2" : "" }) });
function restBild(i, t = 9e3) {
  const svg = $("b-rest-2"), d = 46, x0 = 196, y0 = 70, add = neuBild(svg, 310), u = i ? weich(t, 300, 900) : 0, p = k => k < 8 ? [x0 + (k % 4 + .5) * d, y0 + (Math.floor(k / 4) + .5) * d] : misch([90 + (k - 8) * 74, 262], k < 12 ? [x0 + (k % 4 + .5) * d, y0 + 2.5 * d] : [x0 + (k - 12 + .5) * d, 262], u);
  spanne(add, x0 + 4, x0 + 4 * d - 4, 50, "je 4"); hoch(add, y0 + 4, y0 + 2 * d - 4, x0 - 26, "2 Reihen", { kl: "t-gross", farbe: GR }); if (i) sicht(text(add, x0 - 38, y0 + 2.5 * d, "+ 1 Reihe", 34, "t-klein", "end"), weich(t, 1000, 300));
  reihe(14).forEach(k => { const [x, y] = p(k); punkt(add, x, y, 16, k < 8 ? BLAU : k < 12 && i ? ORANGE : LILA); }); text(add, 560, 104, "14 : 4 =", 38); text(add, 560, 156, i > 1 ? "3 Rest 2" : i ? "3 Rest ?" : "2 Rest 6 ?", 38, "t-z"); if (i) sicht(text(add, x0 - 38, 262, "übrig", 34, "t-z", "end"), weich(t, 1000, 300)); name(svg, i ? "3 Reihen mit je 4 Punkten, darunter einzelne Punkte übrig." : "2 Reihen mit je 4 Punkten. Darunter liegen noch 6 einzelne Punkte.");
}
folge($("a-rest-2"), [
  { frage: "Mia hat aufgehört und schreibt: 14 : 4 = 2 Rest 6. Was sagst du dazu?", antworten: [["Das passt so.", false, "2 · 4 + 6 = 14, die Zahlen gehen auf. Aber Mia hat zu früh aufgehört. Schau dir die 6 übrigen Punkte an: Wie viele braucht sie für eine Reihe?"], ["Aus den 6 übrigen geht noch eine Reihe.", true, "Eine Reihe braucht 4 Punkte, und 6 sind da."], ["Es darf nie etwas übrig bleiben.", false, "Doch, das darf sein. Aber sind 6 übrige Punkte bei Reihen mit je 4 nicht zu viele?"]] },
  { frage: "Jetzt liegt die dritte Reihe. Wie groß ist der Rest wirklich?", wert: 2, ok: "6 − 4 = 2. Also 14 : 4 = 3 Rest 2.", fehler: [[6, "Von den 6 sind 4 in die neue Reihe gewandert."], [3, "3 Reihen liegen. Wie viele Punkte sind übrig?"], [4, "4 sind in die neue Reihe gewandert. Wie viele bleiben?"]], sonst: "Zähl die Punkte, die in keiner Reihe liegen.", hilfen: ["6 Punkte waren übrig. 4 davon bilden eine Reihe.", "6 − 4 = 2."] },
  { frage: "Beim Teilen durch 4 bleibt etwas übrig. Welche Reste sind möglich? Tipp alle an.", bau: mehrfach, zahlen: [1, 2, 3, 4, 5, 6], ist: n => n < 4, warum: n => `Bei ${n} übrigen Punkten geht noch eine Reihe mit 4.`, fehlt: () => "Aus welchen Anzahlen kannst du keine Reihe mit 4 legen?", hilfen: ["Sobald 4 übrig sind, geht noch eine Reihe.", "Übrig bleiben können 1, 2 oder 3."], ok: "1, 2 oder 3. Ab 4 geht noch eine Reihe. Bleibt nichts übrig, sagt man: Es geht auf." }],
  { zeig: i => { const s = $("b-rest-2"); $("regel-rest").hidden = i < 3; if (i === 1) spiel(s, 1500, t => restBild(1, t)); else { if (i > 1) still(s); restBild(i); } } });
{ const s = $("b-heft-2"), add = neuBild(s, 210); text(add, 360, 50, "75 : 8", 48); text(add, 360, 116, "9 · 8 = 72 passt noch", 36, "t-gross"); text(add, 360, 172, "10 · 8 = 80 ist zu viel", 36, "t-klein"); name(s, "75 : 8. 9 · 8 = 72 passt noch. 10 · 8 = 80 ist zu viel."); }
$("heft-b").innerHTML = heftSchritte([["Such das größte Ergebnis in der Achterreihe, das noch in die 75 passt.", "9 · 8 = 72"], ["Rechne aus, wie viel übrig bleibt.", "75 − 72 = 3"], ["Schreib das Ergebnis mit Rest auf. Schau nach: 3 ist kleiner als 8.", "75 : 8 = 9 Rest 3"], ["Mach die Probe: erst malnehmen, dann den Rest dazu.", "9 · 8 + 3 = 72 + 3 = 75"]]);

/* ---------- 7 Was tun mit dem Rest ---------- */
const auto = (add, x, y, voll, von = 0, f = "#4f86b8") => gruppe(add, `<g transform="translate(${x} ${y})"><path d="M0 74V22Q0 0 22 0H176Q206 6 212 40Q216 44 216 74Z" fill="${f}" stroke="#3b2c21" stroke-width="3"/><rect x="12" y="12" width="178" height="34" rx="6" fill="#dff0f8" stroke="#3b2c21" stroke-width="2"/>${reihe(voll).map(i => person(30 + i * 35, 31, von + i, 0, .62)).join("")}<circle cx="46" cy="76" r="15" fill="#37312e"/><circle cx="168" cy="76" r="15" fill="#37312e"/><circle cx="46" cy="76" r="6" fill="#c9d3d6"/><circle cx="168" cy="76" r="6" fill="#c9d3d6"/></g>`);
const muffin = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-11 0L-8 14H8L11 0Z" fill="#d9a05b" stroke="#3b2c21" stroke-width="1.600"/><path d="M-14 1Q-16-13 0-14Q16-13 14 1Z" fill="#7a4b2a" stroke="#3b2c21" stroke-width="1.600"/></g>`;
const karton = (add, x, y, voll) => gruppe(add, `<g transform="translate(${x} ${y})">${reihe(voll).map(i => muffin(28 + i * 37, 22, 1.1)).join("")}<path d="M0 28H204L196 76H8Z" fill="#e3b778" stroke="#3b2c21" stroke-width="3" stroke-linejoin="round"/></g>`);
function lageBild(i, t = 9e3) { // 0 Muffins gefragt, 1 Autos gefragt, 2 vier volle Autos, das fünfte kommt
  const svg = $("b-lage-1"), leute = i > 0, W = k => [14 + ((k + 1) % 3) * 236, 16 + Math.floor((k + 1) / 3) * 116];
  if (i < 2) { const add = neuBild(svg, 246); gruppe(add, reihe(23).map(k => { const x = 40 + (k % 12) * 58, y = 34 + Math.floor(k / 12) * 54; return leute ? person(x, y, k, 0, .95) : muffin(x, y, 1.4); }).join("")); leute ? auto(add, 60, 142, 0) : karton(add, 66, 150, 0); text(add, 500, 166, leute ? "23 Leute" : "23 Muffins", 38); text(add, 500, 214, leute ? "5 in jedes Auto" : "5 in jede Schachtel", 34); return name(svg, leute ? "23 Leute stehen vor einem leeren Auto. In jedes Auto passen 5." : "23 Muffins und eine leere Schachtel. In jede kommen 5."); }
  const add = neuBild(svg, 290), u = weich(t, 900, 900), v = t > 700 ? 1 : 0, [x, y] = W(4); reihe(4).forEach(k => auto(add, ...W(k), 5, k * 5));
  if (t < 1800) gruppe(add, reihe(3).map(k => person(x + 40 + k * 60, y + 38, 20 + k, v ? 1 : -1, 1.05)).join("")); if (v) auto(add, x + (1 - u) * 480, y, t < 1800 ? 0 : 3, 20, ORANGE); text(add, 360, 256, "4 volle Autos + 1 = 5 Autos", 38, "t-z"); name(svg, "4 volle Autos und ein fünftes mit 3 Leuten.");
}
folge($("a-lage-1"), [
  { frage: "Du verkaufst nur volle Schachteln. In jede kommen genau 5 Muffins. Wie viele Schachteln kannst du verkaufen?", einheit: "Schachteln", wert: 4, ok: "4 · 5 = 20. Übrig sind 3 Muffins: 23 : 5 = 4 Rest 3. Die 3 füllen keine Schachtel, also bleibt es bei 4.", fehler: [[5, "Für 5 volle Schachteln brauchst du 25 Muffins. Es sind nur 23."], [18, "Du hast 23 − 5 gerechnet. Wie oft passt die 5 in die 23?"], [3, "3 volle Schachteln sind 15 Muffins. 8 sind noch da, das reicht für eine weitere."], [4.6, "4,6 volle Schachteln gibt es nicht. Wie viele werden ganz voll?"]], sonst: "Zähl in Fünferschritten: 5, 10, 15 …", hilfen: ["4 · 5 = 20 und 5 · 5 = 25.", "25 ist zu viel. 4 Schachteln werden voll, 3 Muffins bleiben übrig."] },
  { frage: "Dieselben Zahlen, andere Sache: 23 Leute fahren zusammen weg. In jedes Auto passen 5, wer fährt, ist mitgezählt. Alle sollen mitkommen. Wie viele Autos braucht ihr mindestens?", einheit: "Autos", wert: 5, ok: "In 4 Autos sitzen 20 Leute. Für die 3 übrigen muss noch ein Auto her. Hier rundest du auf.", fehler: [[4, "In 4 Autos sitzen 20 Leute. 3 stehen noch auf der Straße."], [7, "Du hast 4 + 3 gerechnet. Die 3 übrigen Leute passen zusammen in ein Auto."], [4.6, "4,6 Autos gibt es nicht. Wie viele ganze braucht ihr?"]], sonst: "Rechne wieder 23 : 5. Was ist mit den Leuten, die übrig bleiben?", hilfen: ["23 : 5 = 4 Rest 3. 4 Autos sind voll, 3 Leute stehen noch da.", "Die 3 brauchen auch ein Auto. 4 + 1 = 5."] }],
  { zeig: i => { $("lage-titel").textContent = i ? "Wie viele Autos braucht ihr?" : "Wie viele volle Schachteln gibt das?"; i === 2 ? spiel($("b-lage-1"), 2000, t => lageBild(2, t)) : lageBild(i); } });
const LK = [
  { t: "30 Leute fahren mit Booten. In jedes passen 4. Alle sollen mit. Wie viele Boote braucht ihr mindestens?", w: "8", ok: "7 Boote sind voll. Die 2 übrigen brauchen auch eins: aufrunden auf 8.", sonst: { 7: "In 7 Booten sitzen 28 Leute. 2 stehen noch am Ufer.", "7 und ein halb": "Halbe Boote gibt es nicht." } },
  { t: "Ein Band ist 30 cm lang. Du schneidest Stücke von genau 4 cm ab. Wie viele ganze Stücke bekommst du?", w: "7", ok: "7 Stücke sind 28 cm. Die letzten 2 cm sind zu kurz: abrunden auf 7.", sonst: { 8: "Für 8 Stücke brauchst du 32 cm. Du hast nur 30.", "7 und ein halb": "Gefragt sind ganze Stücke." } },
  { t: "4 Leute teilen sich 30 € gerecht. Es soll kein Geld übrig bleiben. Wie viel Euro bekommt jeder?", w: "7 und ein halb", ok: "Jeder bekommt 7 €. Die übrigen 2 € reichen für 4 halbe Euro. Jeder bekommt noch einen halben, das sind 50 Cent.", sonst: { 7: "Dann liegen noch 2 € auf dem Tisch. Kannst du die auch noch verteilen?", 8: "4 · 8 € = 32 €. So viel Geld ist nicht da." } },
  { t: "Du klebst 30 Fotos in ein Album. Auf jede Seite passen 4. Wie viele Seiten brauchst du mindestens für alle?", w: "8", ok: "7 Seiten sind voll. Die 2 übrigen Fotos brauchen noch eine Seite: aufrunden auf 8.", sonst: { 7: "Auf 7 Seiten kleben 28 Fotos. 2 liegen noch da.", "7 und ein halb": "Eine halbe Seite gibt es im Album nicht einzeln. Wie viele Seiten blätterst du um?" } }];
folge($("a-lage-2"), [{ frage: "Welche Antwort passt?", bau: (z, s) => karten(z, { ...s, tipp: () => "7 · 4 = 28, es bleiben 2 übrig. Was passiert in dieser Geschichte mit den 2?", beiKarte: i => { $("regel-lage").hidden = i < 4; zeilen($("b-lage-2"), [["30 : 4 = 7 Rest 2"], [i < 4 ? "Was tun mit den 2?" : "Die Geschichte entscheidet.", "t-z"]]); }, karten: LK.map(k => ({ ...k, wahl: ["7", "7 und ein halb", "8"] })) }) }]);
document.querySelector("#a-lage-2").classList.add("lange-karten");

/* ---------- 8 Null, eins und Reihenfolge ---------- */
folge($("a-eins-null"), [
  { frage: "8 Bonbons für 1 Person. Wie viel ist 8 : 1?", wert: 8, ok: "Eine Person bekommt alles. Geteilt durch 1 bleibt die Zahl, wie sie ist.", fehler: [[1, "Probe: 1 · 1 = 1, nicht 8."], [7, "Du hast 8 − 1 gerechnet."], [0, "Probe: 0 · 1 = 0, nicht 8."]], sonst: "Wie viele bekommt die eine Person?", hilfen: ["Es ist nur eine Person da. Sie bekommt alle.", "8 : 1 = 8, denn 8 · 1 = 8."] },
  { frage: "8 Bonbons für 8 Leute. Wie viel ist 8 : 8?", wert: 1, ok: "Jeder bekommt eins. Eine Zahl geteilt durch sich selbst ergibt 1. Nur bei der 0 geht das nicht, dazu gleich mehr.", fehler: [[0, "0 ist 8 − 8. Hier bekommt aber jeder etwas."], [8, "Dann bräuchtest du 64 Bonbons."]], sonst: "Wie viele bekommt jeder?", hilfen: ["8 Bonbons, 8 Leute: für jeden eins.", "8 : 8 = 1, denn 1 · 8 = 8."] },
  { frage: "Die Schüssel ist leer: 0 Bonbons für 5 Leute. Wie viel ist 0 : 5?", wert: 0, ok: "Jeder bekommt 0. Probe: 0 · 5 = 0.", fehler: [[5, "5 Leute sind da. Gefragt ist, wie viele Bonbons jeder bekommt."], [1, "Dann bräuchtest du 5 Bonbons. Es ist keins da."]], sonst: "Es ist kein Bonbon da. Wie viele bekommt jeder?", hilfen: ["Es gibt nichts zu verteilen.", "0 : 5 = 0, denn 0 · 5 = 0."] }],
  { zeig: i => { const svg = $("b-eins-null"), [n, p] = [[8, 1], [8, 8], [0, 5]][Math.min(i, 2)], add = neuBild(svg, 250); reihe(p).forEach(k => gruppe(add, person(360 + (k - (p - 1) / 2) * 78, 150, k, 0, 1.3))); if (n) gruppe(add, reihe(n).map(k => bonbon(360 + (k - (n - 1) / 2) * 52, 70, k, 2.2)).join("")); text(add, 360, n ? 24 : 60, `${n} Bonbons`, 34); text(add, 360, 220, `${n} : ${p} = ${i > 2 ? 0 : "?"}`, 42, "t-z"); name(svg, `${n} Bonbons, ${p === 1 ? "1 Person" : p + " Leute"}.`); } });
folge($("a-durch-null"), [
  { frage: "Such das Ergebnis von 5 : 0 mit der Probe. Welche Zahl mal 0 ergibt 5?", antworten: [["0", false, "0 · 0 = 0. Es soll aber 5 herauskommen."], ["1", false, "1 · 0 = 0. Es soll aber 5 herauskommen."], ["5", false, "5 · 0 = 0. Es soll aber 5 herauskommen."], ["Keine Zahl passt.", true, "Jede Zahl mal 0 ergibt 0, nie 5. Darum hat 5 : 0 kein Ergebnis. Man sagt: Durch 0 kann man nicht teilen."]] },
  { frage: "Kommt hier 0 heraus, oder geht die Aufgabe gar nicht?", bau: (z, s) => sortiere(z, { ...s, arten: [["n", "ergibt 0"], ["g", "geht nicht"]], tipp: "Wo steht die 0? Vorn heißt: Es ist nichts da. Hinten heißt: geteilt durch 0.", ok: "", beiKarte: i => { $("regel-null").hidden = i < 4; zeilen($("b-durch-null"), i < 4 ? [[["0 : 7", "7 : 0", "3 : 0", "0 : 3"][i] + " = ?", "t-z"]] : [["0 : 3 = 0", "t-gross"], ["3 : 0 geht nicht", "t-klein"]]); }, karten: [
    { t: "0 : 7", art: "n", ok: "Probe: 0 · 7 = 0.", sonst: "Die 0 steht vorn. Nichts verteilt auf 7 Leute: Wie viel bekommt jeder?" }, { t: "7 : 0", art: "g", ok: "Keine Zahl mal 0 ergibt 7.", sonst: "Probe: 0 · 0 = 0, nicht 7." }, { t: "3 : 0", art: "g", ok: "Keine Zahl mal 0 ergibt 3.", sonst: "Probe: 0 · 0 = 0, nicht 3." }, { t: "0 : 3", art: "n", ok: "Probe: 0 · 3 = 0.", sonst: "Die 0 steht vorn. Nichts verteilt auf 3 Leute: Wie viel bekommt jeder?" }] }) }],
  { nummer: false, zeig: i => i || zeilen($("b-durch-null"), [["5 : 0 = ?", "t-z"], ["Probe: ? · 0 = 5"]]) });
const pizza = (x, y, r = 30, viertel = false) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#e0a24a" stroke="#3b2c21" stroke-width="2.500"/><circle r="${r * .8}" fill="#f5d06a"/>${[[-.35, -.35], [.35, -.3], [-.3, .38], [.38, .35]].map(([a, b]) => `<circle cx="${a * r}" cy="${b * r}" r="${r * .15}" fill="#b8402c"/>`).join("")}${viertel ? `<path d="M${-r} 0H${r}M0 ${-r}V${r}" stroke="#3b2c21" stroke-width="3"/>` : ""}</g>`;
function pizzaBild(i, t = 9e3) {
  const svg = $("b-reihenfolge-1"), add = neuBild(svg, i > 2 ? 200 : 290);
  if (i === 0) { gruppe(add, reihe(8).map(k => pizza(60 + k * 86, 60, 34)).join("") + person(290, 164, 0, 0, 1.6) + person(430, 164, 1, 0, 1.6)); text(add, 360, 250, "8 Pizzen, 2 Leute", 40); return name(svg, "8 Pizzen und 2 Leute."); }
  if (i === 1) { gruppe(add, pizza(280, 64, 46, t > 500) + pizza(440, 64, 46, t > 500) + reihe(8).map(k => person(60 + k * 86, 166, k, 0, 1.4)).join("")); text(add, 360, 250, t > 500 ? "2 : 8 = ein Viertel für jeden" : "2 Pizzen, 8 Leute", 40, t > 500 ? "t-z" : ""); return name(svg, "2 Pizzen und 8 Leute."); }
  if (i === 2) { gruppe(add, reihe(4).map(k => person(150 + k * 160, 60, k, 0, 1.4)).join("")); text(add, 360, 150, "4 Leute teilen sich 20 €", 40); text(add, 360, 220, "20 : 4 oder 4 : 20 ?", 42, "t-z"); return name(svg, "4 Leute teilen sich 20 Euro. 20 : 4 oder 4 : 20?"); }
  zeilen(svg, [["20 : 4 = 5"], ["Jeder bekommt 5 €.", "t-gross"]]);
}
folge($("a-reihenfolge-1"), [
  { frage: "8 Pizzen für 2 Leute. Wie viele Pizzen bekommt jeder?", einheit: "Pizzen", wert: 4, ok: "8 : 2 = 4. Jeder bekommt 4 ganze Pizzen.", fehler: [[6, "Du hast 8 − 2 gerechnet."], [16, "Du hast 8 · 2 gerechnet. Es sind aber nur 8 Pizzen da."], [.25, "Das wäre 2 : 8. Hier sind es aber 8 Pizzen für 2 Leute."]], sonst: "Verteile 8 Pizzen auf 2 Leute.", hilfen: ["Die Hälfte von 8 ist 4."] },
  { frage: "Jetzt umgekehrt: 2 Pizzen für 8 Leute, also 2 : 8. Bekommt jeder auch 4 Pizzen?", antworten: [["Ja, die Zahlen sind ja dieselben.", false, "Beim Malnehmen darfst du tauschen. Schau aber ins Bild: Nur 2 Pizzen für 8 Leute."], ["Nein, jeder bekommt mehr als 4.", false, "Es sind viel weniger Pizzen und mehr Leute."], ["Nein, jeder bekommt weniger als eine ganze.", true, "Jede Pizza reicht für 4 Leute. Jeder bekommt ein Viertel. Also ist 8 : 2 nicht dasselbe wie 2 : 8."]] },
  { frage: "4 Leute teilen sich 20 €. Welche Rechnung passt?", antworten: [["4 : 20", false, "Das hieße: 4 € werden auf 20 Leute verteilt."], ["20 : 4", true, "20 € werden verteilt, also steht die 20 vorn. 20 : 4 = 5, jeder bekommt 5 €."]] }],
  { zeig: i => { $("regel-folge").hidden = i < 3; const s = $("b-reihenfolge-1"); if (i > 2) still(s); if (i === 2) spiel(s, 3400, t => t < 3200 ? pizzaBild(1, t) : pizzaBild(2)); else pizzaBild(i, -1); // erst die Viertel zeigen, dann die nächste Frage
    } });

/* ---------- 9 Große Aufgaben ---------- */
const schein = (add, x, y, u = 1) => { const g = add(el("g", { opacity: u })); g.append(kasten(x, y, 42, 27, { rx: 5, fill: "#f3d27a", stroke: RAND, "stroke-width": 2 })); const e = gr(schrift([x + 21, y + 15], "10"), 21); e.style.fill = "#24221f"; e.style.stroke = "none"; g.append(e); };
const LOSE = reihe(32).map(k => [24 + (k * 13 % 32) % 11 * 61 + k * 7 % 13, 118 + Math.floor((k * 13 % 32) / 11) * 46 + k * 5 % 11]);
function grossBild(i, t = 9e3) { // 32 Zehner: 0 lose, 1 vier Spalten mit je 8, 2 Reihen mit je 40
  const svg = $("b-gross-1"), F = k => [150 + (k % 4) * 72, 66 + Math.floor(k / 4) * 34]; if (i > 2) { still(svg); return zeilen(svg, [["36 : 9 = 4"], ["360 : 9 = " + (i > 3 ? 40 : "?"), "t-z"]]); }
  const add = neuBild(svg, i ? 350 : 272), u = i === 1 ? weich(t, 300, 1100) : 1;
  if (!i) { reihe(4).forEach(k => gruppe(add, person(80 + k * 74, 52, k, 0, 1.3))); text(add, 540, 40, "4 Leute", 34); text(add, 540, 84, "32 Scheine", 34); LOSE.forEach(p => schein(add, ...p)); return name(svg, "32 Zehnerscheine liegen durcheinander. Davor 4 Leute."); }
  reihe(32).forEach(k => schein(add, ...misch(LOSE[k], F(k), u)));
  if (i === 1) { reihe(4).forEach(k => { rahmenUm(add, 143 + k * 72, 59, 56, 280, KL, u); gruppe(add, `<g opacity="${u}">${person(171 + k * 72, 30, k)}</g>`); }); sicht(text(add, 578, 130, "jeder:", 36), u); sicht(text(add, 578, 184, "8 Scheine", 36, "t-z"), weich(t, 1500, 300)); return name(svg, "4 Leute bekommen je 8 Zehnerscheine."); }
  rahmenUm(add, 143, 59, 272, 41, GR); text(add, 279, 32, "eine Karte: 40 €", 34, "t-gross"); text(add, 578, 130, "320 : 40", 36); text(add, 578, 184, "= ?", 36, "t-z"); name(svg, "32 Zehnerscheine in Reihen. In jeder Reihe liegen 4 Zehner, das sind 40 Euro.");
}
folge($("a-gross-1"), [
  { frage: "Verteile die 32 Scheine auf 4 Leute. Wie viele Scheine bekommt jeder?", einheit: "Scheine", wert: 8, ok: "32 : 4 = 8, denn 8 · 4 = 32.", fehler: [[28, "Du hast 32 − 4 gerechnet."], [80, "80 € sind es. Gefragt ist hier erst, wie viele Scheine."], [7, "7 · 4 = 28. Es sind noch 4 Scheine da."], [9, "9 · 4 = 36. So viele Scheine sind nicht da."]], sonst: "Welche Zahl mal 4 ergibt 32?", hilfen: ["Halbiere zweimal: Die Hälfte von 32 ist 16.", "Die Hälfte von 16 ist 8."] },
  { frage: "Jeder Schein ist 10 € wert. Wie viel Geld bekommt also jeder? Rechne 320 : 4.", einheit: "€", wert: 80, ok: "8 Zehner sind 80. Also <strong>320 : 4 = 80</strong>. Probe: 80 · 4 = 320.", fehler: [[8, "8 Scheine sind es. Jeder ist 10 € wert."], [800, "Probe: 800 · 4 = 3200. Das ist zu viel."], [18, "Du hast 10 dazugezählt. Es sind aber 8 Scheine mit je 10 €."], [316, "Du hast 320 − 4 gerechnet."]], sonst: "Jeder hat 8 Scheine mit je 10 €.", hilfen: ["8 Scheine mit je 10 €: 8 · 10.", "8 · 10 = 80."] },
  { frage: "Eine Konzertkarte kostet 40 €. Wie viele Karten bekommst du für die 320 €? Rechne 320 : 40.", einheit: "Karten", wert: 8, ok: "8 · 40 = 320. 32 Zehner : 4 Zehner ist dasselbe wie 32 : 4.", fehler: [[80, "Probe: 80 · 40 = 3200. Das ist zu viel. Wie oft passt die 40 in die 320?"], [280, "Du hast 320 − 40 gerechnet."], [4, "4 Scheine kostet eine Karte. Gefragt ist, wie viele Karten es sind."]], sonst: "Für eine Karte brauchst du 4 Zehnerscheine. Du hast 32.", hilfen: ["Eine Karte kostet 4 Zehner. Du hast 32 Zehner.", "32 : 4 = 8 Karten."] },
  { frage: "Du weißt: 36 : 9 = 4. Wie viel ist 360 : 9?", wert: 40, ok: "Zehnmal so viel zum Verteilen, also bekommt jeder zehnmal so viel. Probe: 40 · 9 = 360.", fehler: [[4, "4 ist 36 : 9. Jetzt ist zehnmal so viel zum Verteilen da."], [400, "Probe: 400 · 9 = 3600. Das ist zu viel."], [351, "Du hast 360 − 9 gerechnet."]], sonst: "36 Zehner : 9 = 4 Zehner.", hilfen: ["360 sind 36 Zehner. 36 : 9 = 4.", "4 Zehner sind 40."] }],
  { zeig: i => { const s = $("b-gross-1"); if (i === 1) return spiel(s, 1900, t => grossBild(1, t)); if (i > 1) still(s); grossBild(i); } });

/* ---------- 10 Üben ---------- */
const SU = $("b-ueben");
/* Feld mit Rest für die Rückmeldung */
const feldRest = (r, n, rest, l) => zwei(SU, { p: r, q: rest ? 1 : 0, n, d: 30, art2: "", rechts: l }) && (add => reihe(rest).forEach(j => punkt(add, 196 + (j + .5) * 30, 66 + r * 30 + 14 + 15, 10.8, LILA)))(e => (SU.append(e), e));
const hin = (e, b) => { const a = e / b, k = 5 * b; if (a === 5) return [`10 · ${b} = ${10 * b}. Die Hälfte davon ist ${k}.`, `5 · ${b} = ${e}, also ${e} : ${b} = 5.`];
  if (a === 9) return [`10 · ${b} = ${10 * b}. Das ist ${b} zu viel, also eine Reihe.`, `10 − 1 = 9. Also ${e} : ${b} = 9.`]; if (a > 5) return [`5 · ${b} = ${k}. Bis ${e} fehlen noch ${e - k}.`, `${e - k} : ${b} = ${a - 5}.`, `5 + ${a - 5} = ${a}. Also ${e} : ${b} = ${a}.`];
  return a === 2 ? [`${b} + ${b} = ${e}.`, `Also ${e} : ${b} = 2.`] : [`2 · ${b} = ${2 * b}. Bis ${e} fehlen noch ${e - 2 * b}.`, `${e - 2 * b} : ${b} = ${a - 2}. 2 + ${a - 2} = ${a}.`]; };
const irr = (e, b, a) => [[e - b, `Du hast ${e} − ${b} gerechnet. Gefragt ist, wie oft die ${b} in die ${e} passt.`], [a - 1, `Probe: ${a - 1} · ${b} = ${(a - 1) * b}. Es fehlen noch ${b}.`], [a + 1, `Probe: ${a + 1} · ${b} = ${(a + 1) * b}. Das ist zu viel.`]];
const probe = (e, b) => v => v > 0 && v < 100 && Number.isInteger(v) ? `Probe: ${v} · ${b} = ${v * b}. Es sollen ${e} sein.` : `Welche Zahl mal ${b} ergibt ${e}?`;
const teil = () => { let a, b; do { a = zw(3, 9); b = zw(3, 9); } while ([24, 42, 48, 56, 63].includes(a * b)); return [a * b, b, a]; };
const eins = (was, kurz, vor, nach, s, bild) => ({ was, kurz, zeig: i => i ? bild ? bild() : zeilen(SU, nach) : zeilen(SU, vor), schritte: [s] });
const ARTEN = {
  direkt() { const [e, b, a] = teil(), h = hin(e, b); return eins("Nimm einen Weg, der dir liegt.", `${e} : ${b}`, [[`${e} : ${b} = ?`, "t-z"]], 0, { frage: `Wie viel ist ${e} : ${b}?`, wert: a, ok: `Probe: ${a} · ${b} = ${e}.`, fehler: irr(e, b, a), sonst: probe(e, b), hilfen: h }, () => zwei(SU, { p: a, n: b, d: 30, rechts: [[`${a} · ${b} = ${e}`], [`${e} : ${b} = ${a}`, "t-z"]] })); },
  rueck() { const [e, b, a] = teil(); return eins("Rückwärts: Die erste Zahl fehlt.", `? : ${b} = ${a}`, [[`? : ${b} = ${a}`, "t-z"]], [[`${e} : ${b} = ${a}`, "t-z"], [`Probe: ${a} · ${b} = ${e}`, "t-gross"]], { frage: `Welche Zahl geteilt durch ${b} ergibt ${a}?`, wert: e, ok: `${a} · ${b} = ${e}. Malnehmen macht das Teilen rückgängig.`, fehler: [[a + b, `Du hast ${a} + ${b} gerechnet. Die Umkehrung vom Teilen ist Malnehmen.`], [a, `${a} ist schon das Ergebnis. Gesucht ist die Zahl, die geteilt wird.`], [b, `Durch ${b} wird geteilt. Gesucht ist die Zahl, die vorn steht.`]].filter(([v], i) => i !== 2 || a !== b), sonst: v => `Mach die Probe: Kommt bei ${a} · ${b} die Zahl ${zahl(v)} heraus?`, hilfen: [`Stell dir ${a} Reihen mit je ${b} vor. Wie viele Punkte sind das zusammen?`, `${a} · ${b} = ${e}.`] }); },
  rest() { let a, b, r, e; do { a = zw(2, 8); b = zw(3, 9); r = zw(1, b - 1); e = a * b + r; } while ([75, 23, 30, 17, 14, 47].includes(e)); return { was: "Hier bleibt etwas übrig.", kurz: `${e} : ${b}`, zeig: i => i > 1 ? feldRest(a, b, r, [[`${e} : ${b}`], [`= ${a} Rest ${r}`, "t-z"]]) : zeilen(SU, [[`${e} : ${b} = ${i ? a : "?"} Rest ${i ? "?" : "…"}`, "t-z"]]), schritte: [
    { frage: `Wie oft passt die ${b} ganz in die ${e}?`, wert: a, ok: `${a} · ${b} = ${a * b}. Noch einmal ${b} dazu wäre zu viel.`, fehler: [[a + 1, `${a + 1} · ${b} = ${(a + 1) * b}. Das ist mehr als ${e}.`], [a - 1, `${a - 1} · ${b} = ${(a - 1) * b}. Von ${e} bleiben dann ${r + b} übrig. Das reicht noch für eine Reihe.`], [e - b, `Du hast ${e} − ${b} gerechnet.`]], sonst: v => v > 0 && v < 100 && Number.isInteger(v) ? `${v} · ${b} = ${v * b}. Such das größte Ergebnis, das noch in ${e} passt.` : `Zähl in Schritten von ${b} bis kurz vor ${e}.`, hilfen: [`Such in der Reihe von ${b} die größte Zahl bis ${e}.`, `${a} · ${b} = ${a * b} passt, ${a + 1} · ${b} = ${(a + 1) * b} ist zu viel. Also ${a}-mal.`] },
    { frage: "Wie groß ist der Rest?", wert: r, ok: `${e} − ${a * b} = ${r}. Also ${e} : ${b} = ${a} Rest ${r}. Der Rest ist kleiner als ${b}.`, fehler: [[b - r, `${b - r} fehlen bis zur nächsten vollen Reihe. Gefragt ist, wie viele von ${a * b} bis ${e} übrig sind.`]], sonst: v => v >= b ? `Der Rest muss kleiner als ${b} sein. Rechne ${e} − ${a * b}.` : `Rechne ${e} − ${a * b}.`, hilfen: [`${a} · ${b} = ${a * b}. Zieh das von ${e} ab.`, `${e} − ${a * b} = ${r}.`] }] }; },
  null() { const n = zw(3, 9), [x, y, e, w] = wuerfel([[0, n, 0, "Wo nichts ist, bekommt jeder 0."], [n, 1, n, "Eine Person bekommt alles."], [n, n, 1, "Jeder bekommt eins."]]); return eins(`Denk dir ${x} Bonbons für ${y === 1 ? "1 Person" : y + " Leute"}.`, `${x} : ${y}`, [[`${x} : ${y} = ?`, "t-z"]], [[`${x} : ${y} = ${e}`, "t-z"]], { frage: `Wie viel ist ${x} : ${y}?`, wert: e, ok: `${w} Probe: ${e} · ${y} = ${x}.`, fehler: [], sonst: v => Number.isInteger(v) ? `Probe: ${zahl(v)} · ${y} = ${zahl(v * y)}. Es sollen ${x} sein.` : `Wie viele Bonbons bekommt jeder?`, hilfen: [`Es sind ${x} Bonbons da. Verteilt wird an ${y === 1 ? "1 Person" : y + " Leute"}.`, `${w} Also ${x} : ${y} = ${e}.`] }); },
  lage() { let a, b, r; do { a = zw(3, 8); b = zw(4, 9); r = zw(1, b - 1); } while ([23, 30].includes(a * b + r)); const e = a * b + r, auf = Math.random() < .5, [t, f, w] = auf ? wuerfel([[`${e} Leute wollen zelten. In jedes Zelt passen ${b}.`, "Wie viele Zelte braucht ihr mindestens, damit alle schlafen können?", "Zelte"], [`Du hast ${e} Bilder. In jede Hülle passen ${b}.`, "Wie viele Hüllen brauchst du mindestens für alle Bilder?", "Hüllen"]]) : wuerfel([[`Du hast ${e} Perlen. Für ein Armband brauchst du genau ${b}.`, "Wie viele ganze Armbänder kannst du machen?", "Armbänder"], [`Du hast ${e} €. Eine Karte kostet ${b} €.`, "Wie viele Karten kannst du höchstens kaufen?", "Karten"]]), z = auf ? a + 1 : a;
    return eins(t, `die Aufgabe mit ${e} und ${b}`, [[`${e} : ${b}`], [`${w}: ?`, "t-z"]], [[`${e} : ${b} = ${a} Rest ${r}`], [`${z} ${w}`, "t-z"]], { frage: f, einheit: w, wert: z, ok: auf ? `${e} : ${b} = ${a} Rest ${r}. Auch der Rest braucht einen Platz: aufrunden auf ${z}.` : `${e} : ${b} = ${a} Rest ${r}. Der Rest reicht nicht für noch eins: Es bleibt bei ${a}.`, fehler: [[auf ? a : a + 1, auf ? `${a} · ${b} = ${a * b}. Was ist mit den ${r} übrigen?` : `${a + 1} · ${b} = ${(a + 1) * b}. So viel hast du nicht.`], [a + r, `Du hast ${a} und den Rest ${r} zusammengezählt. Der Rest zählt anders: ${r} sind übrig.`]], sonst: `Rechne zuerst ${e} : ${b}. Überleg dann, was mit dem Rest passiert.`, hilfen: [`${a} · ${b} = ${a * b}. Es bleiben ${r} übrig.`, auf ? `Auch für die ${r} brauchst du noch eins: ${a} + 1 = ${z}.` : `${r} reicht nicht für noch eins. Also ${a}.`] }); },
  gross() { const [e, b, a] = teil(), beide = Math.random() < .5, x = e * 10, y = beide ? b * 10 : b, z = beide ? a : a * 10; return eins("Eine große Aufgabe. Darin steckt eine kleine.", `${x} : ${y}`, [[`${x} : ${y} = ?`, "t-z"]], [[`${e} : ${b} = ${a}`], [`${x} : ${y} = ${z}`, "t-z"]], { frage: `Wie viel ist ${x} : ${y}?`, wert: z, ok: `${e} : ${b} = ${a}. ${beide ? `${e} Zehner : ${b} Zehner = ${a}.` : `${e} Zehner : ${b} = ${a} Zehner, also ${z}.`} Probe: ${z} · ${y} = ${x}.`, fehler: [[beide ? a * 10 : a, `Probe: ${beide ? a * 10 : a} · ${y} = ${(beide ? a * 10 : a) * y}. Es sollen ${x} sein.`], [x - y, `Du hast ${x} − ${y} gerechnet.`]], sonst: `Rechne zuerst ${e} : ${b}. Mach dann die Probe mit ${y}.`, hilfen: [`Rechne zuerst die kleine Aufgabe: ${e} : ${b}.`, `${e} : ${b} = ${a}, denn ${a} · ${b} = ${e}.`, beide ? `Beide Zahlen sind zehnmal so groß. Dann bleibt das Ergebnis ${a}.` : `Zehnmal so viel zum Verteilen: ${a} · 10 = ${z}.`] }); },
  alltag() { const [e, b, a] = teil(), [t, f, w] = wuerfel([[`${b} Leute teilen sich ${e} € gerecht.`, "Wie viel Euro bekommt jeder?", "€"], [`${e} Stühle stehen in Reihen. In jeder Reihe sind ${b}.`, "Wie viele Reihen sind es?", "Reihen"], [`${e} Seiten sollst du lesen, jeden Tag ${b}.`, "Nach wie vielen Tagen bist du fertig?", "Tage"], [`${e} Karten werden an ${b} Leute verteilt. Alle bekommen gleich viele.`, "Wie viele Karten bekommt jeder?", "Karten"]]); return eins(t, `die Aufgabe mit ${e} und ${b}`, [[`${w === "€" ? "für jeden" : w}: ?`, "t-z"]], [[`${e} : ${b} = ${a}`, "t-z"]], { frage: f, einheit: w, wert: a, ok: `${e} : ${b} = ${a}. Probe: ${a} · ${b} = ${e}.`, fehler: [...irr(e, b, a), [e * b, `Du hast ${e} · ${b} gerechnet. Hier wird aber geteilt.`]], sonst: probe(e, b), hilfen: [`Hier wird geteilt: ${e} : ${b}.`, ...hin(e, b)] }); },
  halb() { let h; do h = zw(11, 24); while (h === 13); const e = h * 4; return eins("Tipp: Halbiere zweimal.", `${e} : 4`, [[`${e} : 4 = ?`, "t-z"]], [[`${e} : 2 = ${2 * h}`], [`${2 * h} : 2 = ${h}`], [`${e} : 4 = ${h}`, "t-z"]], { frage: `Wie viel ist ${e} : 4?`, wert: h, ok: `Die Hälfte von ${e} ist ${2 * h}, die Hälfte davon ist ${h}.`, fehler: [[2 * h, `${2 * h} ist erst die Hälfte. Halbiere noch einmal.`], [e - 4, `Du hast ${e} − 4 gerechnet.`]], sonst: `Halbiere ${e}. Halbiere dann das Ergebnis.`, hilfen: [`Die Hälfte von ${e} ist ${2 * h}.`, `Die Hälfte von ${2 * h} ist ${h}.`] }); }
};
const PLAN = ["direkt", "rueck", "rest", "null", "lage", "gross", "alltag", "halb"], wieder = [];
let richtig = 0, nr = 0, akt = null, soll = 0;
function naechste() {
  const i = wieder.findIndex(a => a !== akt); if (i >= 0) return Object.assign(wieder.splice(i, 1)[0], { nochmal: true });
  let a; do a = ARTEN[PLAN[nr] || wuerfel(PLAN)](); while (akt && a.kurz === akt.kurz); return a;
}
const standWieder = () => { const l = wieder.map(a => a.kurz); $("ueb-wieder").hidden = !l.length; $("ueb-wieder").textContent = "Kommt noch einmal: " + l.join(", "); };
function ueben() {
  const a = naechste(), n = a.schritte.length; akt = a; nr++; $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = (a.nochmal ? "Diese kennst du schon von vorhin. " : "") + a.was; standWieder();
  const alt = $("a-ueben"); alt.replaceWith(alt.cloneNode(false));
  folge($("a-ueben"), a.schritte.map(s => ({ ...s, fehler: s.fehler.filter(f => f[1]) })), { offen: true, zeig: i => { a.zeig(i); if (i < n) soll = a.schritte[i].wert; }, dann: (verraten, daneben) => {
    if (verraten || daneben) { wieder.push(a); standWieder(); }
    if (!verraten) richtig++; $("ueb-stand").textContent = verraten ? `Diese stand schon in der Hilfe. Sie kommt noch einmal. ${richtig} von 3 Aufgaben richtig.` : richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); if (richtig < 3 || wieder.length) $("ueb-neu").classList.add("haupt"); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 11 Erwisch ihn: 47 Bücher, 6 in jede Kiste ---------- */
const buch = (x, y, k, u = 0) => `<g transform="translate(${x} ${y})"><rect width="22" height="${46 - k % 3 * 4}" y="${k % 3 * 4}" fill="${["#b5482a", "#3b78b5", "#3f7d56", "#a5418f", "#d9a029"][k % 5]}" stroke="#3b2c21" stroke-width="2"/><path d="M4 ${14 + k % 3 * 4}H18" stroke="#fff" stroke-width="2.500"/></g>`;
function kisten(svg, n, t = 9e3, unten = "") { // n Kisten mit je 6 Büchern, Rest daneben; beim Schritt von 6 auf 7 wandern 6 Bücher
  const voll = Math.min(n, 6), add = neuBild(svg, unten ? 386 : 330), P = (i, j) => [18 + ((i + 1) % 4) * 176 + 9 + j * 24, 14 + Math.floor((i + 1) / 4) * 112], K = i => `<path d="M${14 + ((i + 1) % 4) * 176} ${44 + Math.floor((i + 1) / 4) * 112}h164v52h-164z" fill="#d9ae72" stroke="#3b2c21" stroke-width="3"/>`, L = k => [60 + k * 56, 254], u = n > 6 ? weich(t, 400, 900) : 0;
  gruppe(add, reihe(voll).flatMap(i => reihe(6).map(j => buch(...P(i, j), i * 6 + j))).join("") + reihe(voll).map(K).join("")); gruppe(add, reihe(11).map(k => k < 6 ? buch(...misch(L(k), P(6, k), u), 36 + k) : buch(...misch(L(k), L(k - 3), u), 36 + k)).join("") + (n > 6 ? K(6) : "")); if (unten) text(add, 360, 350, unten, 38, "t-z"); name(svg, `${n} Kisten mit je 6 Büchern. Daneben stehen ${47 - 6 * n} Bücher.`);
}
kisten($("b-erwisch-1"), 6);
erwisch([["Es sind 47 Bücher, 6 in jede Kiste. Ich rechne 47 : 6.", "Diese Zeile stimmt. Er teilt die Bücher in Sechsergruppen auf."], ["6 · 6 = 36, und 36 ist kleiner als 47.", "Diese Zeile stimmt. 6 volle Kisten sind möglich."], ["47 − 36 = 11", "Diese Zeile stimmt. Die Rechnung selbst ist richtig."], ["Also ist 47 : 6 = 6 Rest 11.", null], ["11 Bücher müssen zu Hause bleiben.", "Das ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 4: "Der Rest muss kleiner als 6 sein. 6 von den 11 Büchern kommen noch in eine Kiste.", 5: "" }, tipp: "Vergleiche den Rest mit der Zahl, durch die geteilt wird.", ok: "Der Rest 11 ist größer als 6. Aus den 11 Büchern geht noch eine volle Kiste. Er hat zu früh aufgehört." });
folge($("a-erwisch-2"), [
  { frage: "Wie viele Kisten kann er ganz voll machen? Schau auch auf die losen Bücher.", einheit: "Kisten", wert: 7, ok: "7 · 6 = 42. Das passt noch in die 47.", fehler: [[6, "Das sagt der Professor. Dann stehen aber noch 11 Bücher da. Das reicht für eine weitere Kiste."], [8, "8 · 6 = 48. Es sind aber nur 47 Bücher."], [41, "Du hast 47 − 6 gerechnet."]], sonst: "Such das größte Ergebnis in der Sechserreihe, das in die 47 passt.", hilfen: ["6 · 6 = 36, 7 · 6 = 42, 8 · 6 = 48.", "48 ist zu viel. 7 Kisten werden voll."] },
  { frage: "Wie viele Bücher bleiben übrig?", einheit: "Bücher", wert: 5, ok: "47 − 42 = 5. Also 47 : 6 = 7 Rest 5, und 5 ist kleiner als 6.", fehler: [[11, "Von den 11 sind 6 in die siebte Kiste gewandert."], [1, "1 Buch fehlt bis zur achten Kiste. Gefragt ist, wie viele übrig sind."], [6, "Aus 6 Büchern ginge noch eine Kiste."]], sonst: "Rechne 47 − 42.", hilfen: ["In 7 Kisten sind 7 · 6 = 42 Bücher.", "47 − 42 = 5."] }],
  { zeig: i => { const s = $("b-erwisch-2"); if (i === 1) return spiel(s, 1500, t => kisten(s, 7, t, "7 volle Kisten, übrig: ?")); if (i) still(s); kisten(s, i ? 7 : 6, 9e3, i ? "47 : 6 = 7 Rest 5" : "So hat der Professor gepackt."); } });

/* ---------- 12 Schluss ---------- */
const RUNDEN = reihe(56).map(k => k % 8), NEUN = reihe(54).map(k => k % 9), froh8 = () => 1;
folge($("a-ende"), [
  { frage: "Wie viele Bonbons bekommt jeder, wenn alle 8 gleich viele bekommen?", einheit: "Bonbons", wert: 7, ok: "56 : 8 = 7. Probe: 7 · 8 = 56.", fehler: [[48, "Du hast 56 − 8 gerechnet. Verteile die 56 auf 8 Leute."], [8, "8 · 8 = 64. So viele Bonbons sind nicht da."], [6, "6 · 8 = 48. Dann sind noch 8 Bonbons in der Schüssel. Das reicht für eine weitere Runde."], [15, "15 hat der Erste nach Gefühl bekommen. Darum hat es nicht für alle gereicht."]], sonst: v => v > 0 && v < 57 && Number.isInteger(v) ? `Probe: ${v} · 8 = ${v * 8}. Es sind 56 Bonbons.` : "Welche Zahl mal 8 ergibt 56?", hilfen: ["5 · 8 = 40. Bis 56 fehlen noch 16.", "16 : 8 = 2. Also 5 + 2 = 7."] },
  { frage: "Jetzt möchte der Professor auch mitmachen. Alle Bonbons kommen zurück in die Schüssel. Jeder von den 9 soll gleich viele bekommen, und zwar so viele wie möglich. Wie viele sind das?", einheit: "Bonbons", wert: 6, ok: "6 · 9 = 54. Eine weitere Runde geht nicht.", fehler: [[7, "7 · 9 = 63. So viele Bonbons sind nicht da."], [5, "5 · 9 = 45. Dann sind noch 11 da, das reicht für eine weitere Runde."], [47, "Du hast 56 − 9 gerechnet."]], sonst: "Such das größte Ergebnis in der Neunerreihe, das in die 56 passt.", hilfen: ["6 · 9 = 54 und 7 · 9 = 63.", "63 ist zu viel. Jeder bekommt 6."] },
  { frage: "Wie viele Bonbons bleiben dann übrig?", einheit: "Bonbons", wert: 2, ok: "56 − 54 = 2. Also 56 : 9 = 6 Rest 2. Der Rest ist kleiner als 9.", fehler: [[7, "7 Bonbons fehlen bis zur nächsten vollen Runde. Gefragt ist, wie viele übrig sind."], [0, "9 · 6 = 54. Es waren aber 56."]], sonst: "Rechne 56 − 54.", hilfen: ["6 · 9 = 54.", "56 − 54 = 2."] }],
  { zeig: i => { const s = $("b-ende"), b = $("blase-ende"), P = p => profAn ? p : null, sag = t => { b.textContent = "Professor Daumen: " + t; b.hidden = !profAn; b.style.setProperty("--sp", "9%"); }; $("ende-titel").textContent = ["Wie verteilst du 56 Bonbons gerecht auf 8 Leute?", "Und wenn der Professor mitmacht?", "Wie viele bleiben übrig?", "Geschafft. Alle haben gleich viele."][i];
    if (i === 0) tischFrage(s, 1);
    if (i === 1) { spiel(s, 6500, t => { if (t > 6400) { tisch(s, { zahlen: Array(9).fill("?"), prof: P("steht"), frage: "56 : 9 = ?" }); return name(s, "Die Schüssel mit 56 Bonbons. Am Tisch 8 Leute, dazu der Professor. Zusammen 9."); }
      const da = t > 4300; tisch(s, { ziele: RUNDEN, start: k => Math.floor(k / 8) * 520 + (k % 8) * 45, t, zahlen: da ? Array(8).fill(7) : [], miene: () => da ? 1 : 0, prof: P(da ? "erschrickt" : wurf(Math.abs(Math.sin(t / 165)))), frage: da ? "56 : 8 = 7" : "" }); }); sag("„Alle hatten 7. Nur ich hatte 0.“"); }
    if (i === 2) { still(s); tisch(s, { frage: "9-mal 6, übrig: ?", prof: P("steht") }); b.hidden = true; }
    if (i === 3) { $("schluss").hidden = false; const ende = t => { tisch(s, { ziele: NEUN, start: k => Math.floor(k / 9) * 520 + (k % 9) * 45, t, schale: t > 3600 ? null : [160, 292, 0], liegt: t > 3600 ? [54, 55] : [], lineal: t > 4300, zahlen: t > 3600 ? Array(9).fill(6) : [], miene: () => t > 3500 ? 1 : 0, prof: P(t > 4300 ? "peilt" : t > 3600 ? "verlegen" : wurf(Math.abs(Math.sin(t / 165)))), frage: t > 3600 ? "56 : 9 = 6 Rest 2" : "" }); name(s, "9 Leute mit je 6 Bonbons. 2 Bonbons liegen vor dem Professor, daneben ein Lineal."); }; spiel(s, 5000, ende); sag("„2 Bonbons für 9 Leute. Ich hole mein Lineal.“"); } } });

/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-rest-1", { gesicht: "stolz", satz: "„2 sind übrig. Ich passe auf sie auf.“" });
nachAntwort("a-durch-null", { gesicht: "verlegen", satz: "„Ich habe Bonbons für 0 Leute verteilt. Es kam niemand.“" });
nachAntwort("a-erwisch-2", { gesicht: "erschrocken", seite: "links", satz: "„Noch eine Kiste? Ich habe mich auf die 11 schon gesetzt.“" });
starten();

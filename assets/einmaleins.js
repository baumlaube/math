"use strict";
/* Lektion Einmaleins. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben: Blau = was man schon weiß, Orange = was dazukommt oder weggeht, Lila = gesucht. a · b heißt immer: a Reihen mit je b. */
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
/* Leichter Weg zu a · b: r Reihen mit je n = p Reihen und q Reihen dazu (q < 0: wieder weg) */
const WEGE = { 9: [10, -1], 6: [5, 1], 3: [2, 1], 4: [2, 2], 7: [5, 2], 8: [10, -2] };
function weg(a, b) { const r = [9, 6, 3, 4, 7, 8].find(v => a === v || b === v); if (!r) return null; const n = r === a ? b : a, [p, q] = WEGE[r], z = q < 0 ? "−" : "+", k = Math.abs(q);
  return { r, n, p, q, k, z, plan: `${r} · ${n} = ${p} · ${n} ${z} ${k} · ${n}`, rech: `${p * n} ${z} ${k * n} = ${r * n}`, tausch: r === a ? "" : `Tausche: ${a} · ${b} = ${b} · ${a}. ` }; }
function wegBild(svg, a, b, t) {
  const w = weg(a, b), u = weich(t, 500, 900), z = ([a, b, ab]) => [a, b, ab ? weich(t, ab, 350) : 1];
  zwei(svg, { p: w.q < 0 ? w.r : w.p, q: w.k, n: w.n, d: 30, art2: w.q < 0 ? "weg" : "voll", wort: w.q < 0 ? `${reihen(w.k)} weg` : "", dx2: w.q < 0 ? 0 : 220 * (1 - u), u2: u, rechts: [z([`${w.p} · ${w.n} = ${w.p * w.n}`, w.q < 0 ? "" : "t-gross", 0]), z([`${w.k} · ${w.n} = ${w.k * w.n}`, "t-klein", 1000]), z([w.rech, "", 1700])] });
}

/* Rechnungen nicht umbrechen */
const FEST = "\u00a0", festMachen = t => t.replace(/(?<= )([+−·:=≈]) (?=[\d(?])/g, "$1" + FEST).replace(/([\d²)?]) (?=[+−·:=] )/g, "$1" + FEST).replace(/([\d²)?]) (?=[+−·:=]\u00a0)/g, "$1" + FEST);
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

/* ---------- 1 Die Küken ---------- */
const BODEN = 352, SX = 48, SY = 40, CW = 36, RH = 43;
const EI = i => [SX + (i % 8 + .5) * CW, SY + (Math.floor(i / 8) + 1) * RH - 5];
const eiForm = (x, y, art, s = 1, u = 1) => art === "schale"
  ? `<g transform="translate(${x} ${y}) scale(${s})" opacity="${u}"><path d="M-10.500-12l4 4.500l3.500-4.500l3 4.500l3-4.500l3 4.500l4.500-4.500Q11 0 0 0Q-11 0-10.500-12Z" fill="#fff6e3" stroke="#6b5535" stroke-width="1.8"/></g>`
  : `<g transform="translate(${x} ${y}) scale(${s})" opacity="${u}"><path d="M0 0Q-11 0-11-12Q-9-29 0-29Q9-29 11-12Q11 0 0 0Z" fill="${art === "gezählt" ? "#ffd58a" : "#fff6e3"}" stroke="#6b5535" stroke-width="1.8"/>${art === "riss" ? '<path d="M-10-15l4 4l4-5l4 5l4-5l4 4" fill="none" stroke="#6b5535" stroke-width="1.8"/>' : ""}</g>`;
/* Küken, 25 hoch, Ursprung zwischen den Füßen, Blick nach links */
const kueken = (x, y, { s = 1, blick = 1, schritt: w = 0 } = {}) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${blick * s} ${s})"><path d="M-3-4L${(-3 + 3 * Math.sin(w)).toFixed(1)} 0M3-4L${(3 - 3 * Math.sin(w)).toFixed(1)} 0" stroke="#c4620a" stroke-width="2" stroke-linecap="round"/><path d="M-9-11Q-10-3 0-3Q10-3 12-14Q7-12 1-15Q3-26-7-26Q-15-25-13-17Q-12-14-9-11Z" fill="#ffd23f" stroke="#8a6410" stroke-width="1.5"/><path d="M-13-20l-6 2.500l6 1.500Z" fill="#e8730c"/><circle cx="-8.5" cy="-20" r="1.5" fill="#1d1a19"/><path d="M0-11q4 4 8 0" fill="none" stroke="#8a6410" stroke-width="1.5"/></g>`;
const gruppe = (add, html) => { const g = add(el("g")); g.innerHTML = html; return g; };
function schrank(add, art, dy = 0) {
  const b = 8 * CW, h = 7 * RH; add(kasten(SX - 14, SY - 14 + dy, b + 28, h + 28, { rx: 8, fill: "#c9d3d6", stroke: RAND, "stroke-width": 4 })); add(kasten(SX - 3, SY - 3 + dy, b + 6, h + 6, { fill: "#fde3b0", stroke: RAND, "stroke-width": 2 }));
  reihe(7).forEach(r => add(kasten(SX - 3, SY + (r + 1) * RH - 5 + dy, b + 6, 5, { fill: "#8b8f94" }))); gruppe(add, reihe(56).map(i => { const a = art(i), [x, y] = EI(i); return a ? eiForm(x, y + dy, a) : ""; }).join(""));
}
function kuekenFrage(svg, t, was = "Küken") { // Schrank mit leeren Schalen, dazu die Maße
  const add = neuBild(svg, 414), alt = add(el("g", { transform: "translate(166 54)" })), rein = e => (alt.append(e), e); schrank(rein, () => "schale");
  spanne(add, 166 + SX, 166 + SX + 8 * CW, 66, "je 8", { kl: "", px: 36 }); hoch(add, 54 + SY, 54 + SY + 7 * RH - 5, 176, "7 Reihen", { px: 36 });
  text(add, 620, 200, t < 0 ? was + ": ?" : "7 · 8", t < 0 ? 40 : 48, "t-z"); name(svg, "Ein Brutschrank mit 7 Reihen. In jeder Reihe liegen 8 leere Schalen. " + (t < 0 ? `Gesucht ist die Zahl: ${was}.` : "7 · 8"));
}
folge($("a-kueken-1"), [{ frage: "Mit welcher Rechnung findest du heraus, wie viele Küken es sind?", antworten: [["7 + 8", false, "7 + 8 = 15. Das wären eine Reihe mit 7 und eine mit 8. Schau noch einmal, wie viele Reihen es sind."], ["7 + 7 + 7 + 7 + 7 + 7 + 7", false, "Hier zählst du siebenmal die 7. In jeder Reihe liegen aber 8 Eierschalen."], ["8 + 8 + 8 + 8 + 8 + 8 + 8", true, "Siebenmal die 8, für jede Reihe eine. Kurz schreibt man <strong>7 · 8</strong>, sprich: 7 mal 8. Du musst also nicht zählen. Wie du das Ergebnis schnell findest, siehst du auf den nächsten Seiten."]] }], { zeig: i => kuekenFrage($("b-kueken-1"), i ? 1 : -1) });

/* Die Bühne im Film. zahl: bis wohin gezählt ist, tag: 0 hell bis 1 Nacht, blase: Deckkraft der Denkblase */
const PX = 446, ZIEL = reihe(56).map(i => i === 5 ? [PX + 2, 214] : i === 20 ? [300, 26] : i === 37 ? [140, 26] : i === 12 ? [648, 312] : (k => [22 + (k % 14) * 51 + Math.floor(k / 14) * 13 % 40 + (k * 7 % 11) - 5, 367 + Math.floor(k / 14) * 14 + (k * 5 % 9) - 4])(i * 25 % 56));
const START = i => i === 5 ? 0 : 1000 + (i * 29 % 56) * 22;
function denkblase(add, u) {
  if (u <= 0) return; const g = add(el("g", { opacity: u })), K = [[480, 60, 46], [540, 48, 44], [605, 50, 46], [660, 78, 42], [650, 124, 40], [590, 138, 42], [525, 138, 42], [474, 112, 42]];
  for (const [f, w] of [[RAND, 4], ["#fff", 0]]) { K.forEach(([x, y, r]) => g.append(el("circle", { cx: x, cy: y, r: r + w, fill: f }))); g.append(kasten(480, 50, 180, 90, { fill: f })); } [[474, 178, 9], [462, 200, 6]].forEach(([x, y, r]) => g.append(el("circle", { cx: x, cy: y, r, fill: "#fff", stroke: RAND, "stroke-width": 4 })));
  g.insertAdjacentHTML("beforeend", `<g>${reihe(56).map(i => `<ellipse cx="${462 + (i % 8) * 15}" cy="${46 + Math.floor(i / 8) * 17}" rx="5.5" ry="7" fill="#fff6e3" stroke="#6b5535" stroke-width="1.8"/>`).join("")}</g>`); const e = gr(schrift([636, 98], "= ?", "t-z"), 58); g.append(e);
}
function brutraum(svg, { zahl = 0, tag = 0, blase = 0, t = -1, prof = "steht", mond = .5, zeigZahl = "", war = 0 }) {
  svg.setAttribute("viewBox", "0 0 720 420"); svg.replaceChildren(); svg.classList.add("hell"); const add = e => (svg.append(e), e);
  add(kasten(0, 0, 720, 420, { fill: "#dfe9e4" })); add(kasten(0, 330, 720, 90, { fill: "#c8b08e" })); add(linie([0, 330], [720, 330], { stroke: "#927a5e", "stroke-width": 4 }));
  const nacht = tag > .5; add(kasten(596, 212, 104, 96, { fill: nacht ? "#27325e" : "#a9dcf7", stroke: "#8a6a3e", "stroke-width": 7 })); const mx = 610 + 76 * mond, my = 284 - 52 * Math.sin(Math.PI * mond); add(el("circle", { cx: mx, cy: my, r: 10, fill: nacht ? "#f4f1d8" : "#ffc928" })); if (nacht) add(el("circle", { cx: mx + 5, cy: my - 3, r: 9, fill: "#27325e" })); add(kasten(588, 306, 120, 9, { fill: "#8a6a3e" }));
  const da = i => t >= 0 ? t - START(i) : -1; schrank(add, i => da(i) > 0 ? "schale" : da(i) > -260 && t >= 0 || i === 5 && t === 0 ? "riss" : i < Math.max(zahl, war) ? "gezählt" : "ei");
  if (tag > 0) add(kasten(0, 0, 720, 420, { fill: "#141a3c", opacity: .34 * tag }));
  const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${PX} ${BODEN}) scale(.95)` })); g.innerHTML = profBild(prof);
  if (zahl && zahl < 57 && zeigZahl === "") { const [x, y] = EI(Math.ceil(zahl) - 1); add(el("circle", { cx: x, cy: y - 14, r: 20, fill: "none", stroke: "#8a1660", "stroke-width": 4 })); }
  if (zahl || zeigZahl) text(add, 556, 120, zeigZahl || Math.ceil(zahl), 84, "t-z");
  if (t >= 0) gruppe(add, reihe(56).map(i => ({ i, y: ZIEL[i][1] })).sort((a, b) => a.y - b.y).map(({ i }) => { const s = da(i); if (s <= 0) return ""; const [x0, y0] = EI(i), [x1, y1] = ZIEL[i], u = Math.min(s / 800, 1), v = Math.max(s - 800, 0), fest = i === 5 || i === 20 || i === 37 || i === 12, ruhe = Math.max(1 - v / 1900, 0), lauf = fest ? 0 : 34 * Math.sin(v / 210 + i) * ruhe * Math.min(v / 200, 1);
    return kueken(kleinst(x0 + (x1 - x0) * u + lauf, 14, 706), y0 + (y1 - y0) * u * u - 60 * Math.sin(Math.PI * u) * (1 - u * .3), { blick: (Math.cos(v / 210 + i) > 0 && ruhe > 0 && !fest ? -1 : i % 2 ? 1 : -1), schritt: ruhe && !fest ? v / 60 : 0 }); }).join(""));
  denkblase(add, blase);
}
const zeitlauf = alt => (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
/* Der vordere Arm zeigt auf Ei i */
const zeigtAuf = i => { const [x, y] = EI(i), w = Math.atan2(PX - 9.5 - x, y - 14 - (BODEN - 81.7)) * 180 / Math.PI; return ["steht", { arm: [w, w, 1.25], gesicht: "peilt" }]; };
async function szeneKueken(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; }, zeit = zeitlauf(alt);
  blase.hidden = true; ziel.innerHTML = '<svg role="img" aria-label="In einem Brutschrank liegen 7 Reihen mit je 8 Eiern. Professor Daumen überlegt, wie viele Eier es sind, und zählt sie einzeln. Vor dem Fenster wird es Nacht, Tag und wieder Nacht. Er ist bei 43, da schlüpft das erste Küken. Dann schlüpfen alle und laufen durcheinander. Eins sitzt auf seinem Kopf. Die Frage ist noch offen."></svg>';
  const svg = ziel.firstChild, ENDE = 6000, aus = "„Bei 43 war ich. Glaube ich.“", schluss = () => brutraum(svg, { t: ENDE, blase: 1, prof: "verlegen", mond: .5 });
  if (ruhig) { sag(aus); schluss(); return fertig(); }
  brutraum(svg, {}); await warte(1000); if (alt()) return;
  await zeit(350, u => brutraum(svg, { blase: u })); if (alt()) return; await warte(2450); if (alt()) return;
  sag("„Eins, zwei, drei …“");
  await zeit(4200, u => { const n = Math.max(1, 43 * (.35 * u + .65 * u * u)), z = u * 5, k = Math.floor(z); brutraum(svg, { zahl: Math.ceil(n), prof: zeigtAuf(Math.ceil(n) - 1), mond: z % 1, tag: k % 2 ? Math.min(1, 6 * Math.min(z % 1, 1 - z % 1)) : 0 }); }); if (alt()) return;
  blase.hidden = true;
  await zeit(3700, u => { const t = u * 3700; brutraum(svg, { t, war: t < 900 ? 43 : 0, zeigZahl: t < 900 ? "43" : t < 1900 ? "43 ?" : "?", prof: t < 250 ? zeigtAuf(42) : "erschrickt", mond: .5 }); }); if (alt()) return;
  sag(aus); await zeit(1100, u => brutraum(svg, { t: 3700 + u * 1100, blase: Math.min(u * 3, 1), prof: "verlegen" })); if (alt()) return;
  schluss(); await warte(500); if (!alt()) fertig();
}
beimZeigen["kueken-1"] = einmal(filmBuehne($("kueken-1"), szeneKueken));

/* ---------- 2 Punktefeld ---------- */
const FD = 42, FX = 150, FY = 74;
function feldStell(r, n, offen = true) {
  const svg = $("b-feld-1"), add = neuBild(svg, FY + 6 * FD + 16); svg.classList.toggle("offen", offen);
  reihe(6).forEach(i => reihe(8).forEach(j => { const x = FX + (j + .5) * FD, y = FY + (i + .5) * FD; i < r && j < n ? punkt(add, x, y, 15) : add(el("circle", { cx: x, cy: y, r: 5, fill: LEISE, opacity: .45 })); }));
  spanne(add, FX + 4, FX + n * FD - 4, 52, `je ${n}`); hoch(add, FY + 4, FY + r * FD - 4, FX - 14, r, {}); text(add, 606, 160, "Dein Feld:", 34); text(add, 606, 214, `${r} · ${n}`, 46, "t-z"); name(svg, `${reihen(r)} mit je ${n} Punkten: ${r} · ${n}`);
}
function feldBau(ziel, s) {
  let r = 2, n = 3; const svg = $("b-feld-1"), st = (w, a) => `<div class="stufen"><span class="was">${a}</span><button type="button" class="zahl" data-w="${w}" data-d="-1" aria-label="${a}: eins weniger">−</button><output data-o="${w}"></output><button type="button" class="zahl" data-w="${w}" data-d="1" aria-label="${a}: eins mehr">+</button></div>`;
  const { box, aus, sag } = huelle(ziel, s.frage, st("r", "Reihen") + st("n", "in jeder Reihe") + `<div class="fuss-knoepfe">${PRUEFEN}${HILFE}</div>`), stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen), zu = () => box.classList.contains("geloest") || !box.isConnected;
  const stell = () => { feldStell(r, n); box.querySelector("[data-o=r]").textContent = r; box.querySelector("[data-o=n]").textContent = n; };
  box.querySelectorAll(".zahl").forEach(b => { b.onclick = () => { if (zu()) return; if (b.dataset.w === "r") r = kleinst(r + +b.dataset.d, 1, 6); else n = kleinst(n + +b.dataset.d, 1, 8); stell(); }; });
  svg.onclick = e => { if (zu()) return; const k = svg.getBoundingClientRect(), m = 720 / k.width, x = Math.floor(((e.clientX - k.left) * m - FX) / FD), y = Math.floor(((e.clientY - k.top) * m - FY) / FD); if (x < 0 || x > 7 || y < 0 || y > 5) return; r = y + 1; n = x + 1; stell(); };
  box.querySelector(".haupt").onclick = () => { if (zu()) return;
    if (r === 6 && n === 4) return sag(false, "Das ist 6 · 4: 6 Reihen mit je 4. Gesucht ist 4 · 6. Die erste Zahl sagt, wie viele Reihen es sind.");
    if (r !== 4) return sag(false, `Bei 4 · 6 sind es 4 Reihen. Du hast ${reihen(r)}.`); if (n !== 6) return sag(false, `4 Reihen stimmen. In jeder Reihe sollen aber 6 liegen. Bei dir ${n === 1 ? "liegt 1" : "liegen " + n}.`);
    box.classList.add("geloest"); svg.onclick = null; s.fertig(aus, stufe()); };
  stell();
}
const feldZaehl = t => { const u = i => t < 0 ? 1 : weich(t, 300 + i * 600, 350), svg = $("b-feld-1"), add = neuBild(svg, FY + 4 * FD + 16); svg.classList.remove("offen"); reihe(4).forEach(i => { reihe(6).forEach(j => punkt(add, FX + (j + .5) * FD, FY + (i + .5) * FD, 15, i % 2 ? ORANGE : BLAU)); if (t >= 0) sicht(text(add, FX + 6 * FD + 40, FY + (i + .5) * FD, (i + 1) * 6, 38, i === 3 ? "t-z" : ""), u(i)); }); spanne(add, FX + 4, FX + 6 * FD - 4, 52, "je 6"); hoch(add, FY + 4, FY + 4 * FD - 4, FX - 14, 4); sicht(text(add, 590, 158, t < 0 ? "4 · 6 = ?" : "4 · 6 = 24", 42, "t-z"), t < 0 ? 1 : weich(t, 2700, 400)); name(svg, "4 Reihen mit je 6 Punkten. " + (t < 0 ? "4 · 6 ist gesucht." : "6, 12, 18, 24.")); };
folge($("a-feld-1"), [
  { frage: "Bau das Feld zu 4 · 6. Benutze minus und plus, oder tipp im Bild auf den Punkt, der unten rechts in der Ecke liegen soll.", bau: feldBau, ok: "4 Reihen, in jeder 6 Punkte.", hilfen: ["Die erste Zahl ist die 4. Also 4 Reihen.", "Die zweite Zahl ist die 6. Also liegen in jeder Reihe 6 Punkte."] },
  { frage: "Wie viele Punkte sind es zusammen?", einheit: "Punkte", wert: 24, ok: "Reihe für Reihe kommen 6 dazu: 6, 12, 18, 24. Also 4 · 6 = 24.", fehler: [[10, "Du hast 4 + 6 gerechnet. Es sind aber 4 ganze Reihen mit je 6."], [18, "Das sind erst 3 Reihen. Es fehlt noch eine."], [30, "Das wären 5 Reihen. Es sind nur 4."], [20, "4 · 5 = 20. In jeder Reihe liegen aber 6 Punkte."]], sonst: "Zähl die Reihen zusammen: 6 + 6 + 6 + 6.", hilfen: ["2 Reihen sind 6 + 6 = 12.", "Noch 2 Reihen, noch einmal 12.", "12 + 12 = 24."] }],
  { zeig: i => { if (i === 1) feldZaehl(-1); if (i === 2) spiel($("b-feld-1"), 3200, feldZaehl); } });

/* 3 Reihen mit je 8 drehen sich um 90 Grad */
function drehBild(w, i) {
  const svg = $("b-tauschen"), c = 40, add = neuBild(svg, 440), M = [270, 232], a = w * Math.PI / 2; reihe(24).forEach(k => { const x = (k % 8 - 3.5) * c, y = (Math.floor(k / 8) - 1) * c; punkt(add, M[0] + x * Math.cos(a) - y * Math.sin(a), M[1] + x * Math.sin(a) + y * Math.cos(a), 15, k < 8 ? ORANGE : BLAU); });
  if (w === 0) { spanne(add, M[0] - 156, M[0] + 156, M[1] - 78, "je 8"); hoch(add, M[1] - 57, M[1] + 57, M[0] - 176, 3); }
  if (w === 1) { spanne(add, M[0] - 57, M[0] + 57, M[1] - 176, "je 3"); hoch(add, M[1] - 157, M[1] + 157, M[0] - 80, i < 2 ? "?" : "8", { kl: i < 2 ? "t-z" : "" }); }
  text(add, 570, 170, i < 2 ? "3 · 8" : "3 · 8 = 24", 40); if (i >= 2) text(add, 570, 236, i < 3 ? "8 · 3 = ?" : "8 · 3 = 24", 40, "t-z"); name(svg, w === 0 ? "3 Reihen mit je 8 Punkten." : w === 1 ? `Das Feld ist gedreht. ${i < 2 ? "Jetzt liegen in jeder Reihe 3 Punkte." : "8 Reihen mit je 3 Punkten."}` : "Das Feld dreht sich.");
}
folge($("a-tauschen"), [
  { frage: "Dreh das Feld. Achte auf die orange Reihe.", ok: "Die orange Reihe steht jetzt senkrecht. Reihen zählst du immer von oben nach unten.", bau: (ziel, s) => { const { box, aus } = huelle(ziel, s.frage, `<div class="fuss-knoepfe"><button type="button" class="haupt">${symbol("arrow-clockwise")}Feld drehen</button></div>`), b = box.querySelector("button"); b.onclick = async () => { b.disabled = true; if (!ruhig) await zeitlauf(() => false)(1200, u => drehBild(u * u * (3 - 2 * u), 0)); s.fertig(aus); }; } },
  { frage: "Wie viele Reihen sind es jetzt?", einheit: "Reihen", wert: 8, ok: "8 Reihen mit je 3, also 8 · 3.", fehler: [[3, "3 Punkte liegen jetzt in jeder Reihe. Gefragt ist, wie viele Reihen es sind."], [24, "24 Punkte sind es zusammen. Gefragt sind die Reihen."]], sonst: "Zähl von oben nach unten.", hilfen: ["Vorher waren es 3 Reihen mit je 8.", "Nach dem Drehen liegen in jeder Reihe 3. Von oben nach unten sind es 8 Reihen."] },
  { frage: "Vorher waren es 24 Punkte. Wie viele sind es nach dem Drehen?", einheit: "Punkte", wert: 24, ok: "Kein Punkt kam dazu, keiner ging weg.", fehler: [[11, "Du hast 8 + 3 gerechnet. Es sind 8 Reihen mit je 3."]], sonst: "Beim Drehen kommt nichts dazu und nichts geht weg.", hilfen: ["Beim Drehen kommt kein Punkt dazu. Es geht auch keiner weg.", "Es bleiben 24."] },
  { frage: "Welche Aufgabe hat dasselbe Ergebnis wie 7 · 8?", antworten: [["8 · 7", true, "8 Reihen mit je 7 sind das gedrehte Feld. Kennst du eine der beiden Aufgaben, kennst du die andere auch."], ["7 + 8", false, "7 + 8 ist nur 15. Beim Drehen bleibt es malnehmen."], ["8 · 8", false, "8 · 8 hat eine Reihe mehr als 7 · 8."]] }],
  { zeig: i => { drehBild(i ? 1 : 0, i); $("regel-tausch").hidden = i < 4; } });

/* ---------- 3 Leichte Aufgaben ---------- */
/* 10 Reihen mit je 8, k Spalten sind schon in Zehnern gezählt */
function zehnerBild(k) {
  const svg = $("b-zehn-fuenf"), add = neuBild(svg, 386), x0 = 220, c = 58, d = 26, y0 = 66; reihe(80).forEach(i => punkt(add, x0 + (i % 8 + .5) * c, y0 + (Math.floor(i / 8) + .5) * d, 10, i % 8 < k ? ORANGE : BLAU));
  if (k) add(kasten(x0 + (k - 1) * c + 12, y0 - 4, c - 24, 10 * d + 8, { rx: 16, fill: "none", stroke: KL, "stroke-width": 4 })); reihe(k).forEach(j => text(add, x0 + (j + .5) * c, y0 + 10 * d + 32, (j + 1) * 10, 34, "t-klein")); if (k === 7) text(add, x0 + 7.5 * c, y0 + 10 * d + 32, "?", 38, "t-z");
  spanne(add, x0 + 8, x0 + 8 * c - 8, 48, "je 8"); hoch(add, y0 + 3, y0 + 10 * d - 3, x0 - 16, "10 Reihen"); name(svg, `10 Reihen mit je 8 Punkten. ${k ? `${k} Spalten sind gezählt: ${reihe(k).map(j => (j + 1) * 10).join(", ")}.` : "Jede Spalte hat 10 Punkte."}`);
}
function zehnerBau(ziel, s) {
  let k = 0; const { box, aus } = huelle(ziel, s.frage, `<div class="fuss-knoepfe"><button type="button" class="haupt">Nächste Spalte: 10 dazu</button></div>`), b = box.querySelector("button");
  b.onclick = () => { if (k === 7) return; zehnerBild(++k); aus.className = "antwort ok"; aus.innerHTML = `<p>${reihe(k).map(j => (j + 1) * 10).join(", ")}</p>`; if (k === 7) { b.disabled = true; setTimeout(() => s.fertig(aus), ruhig ? 0 : 900); } };
}
function halbBild(i, t = 9e3) {
  const svg = $("b-zehn-fuenf"), n = i < 2 ? 8 : 7, u = i === 2 ? 0 : weich(t, 200, 700), R = i === 1 ? [["10 · 8 = 80", ""], ["5 · 8 = ?", "t-z"]] : i === 2 ? [["10 · 7 = 70", ""], ["5 · 7 = ?", "t-z"]] : [["10 · 7 = 70", ""], ["5 · 7 = 35", "t-z"]];
  zwei(svg, { p: 5, q: 5, n, d: 31, strich: true, u2: 1 - .75 * (i === 1 || i === 3 ? u : 0), rechts: R });
}
folge($("a-zehn-fuenf"), [
  { frage: "Zähl in Zehnern. Tipp auf den Knopf, bis nur noch eine Spalte übrig ist.", bau: zehnerBau, ok: "7 Spalten sind 70 Punkte." },
  { frage: "Jetzt kommt die letzte Spalte dazu. Wie viel ist 10 · 8?", einheit: "Punkte", wert: 80, ok: "8 Spalten mit je 10 Punkten sind 8 Zehner: 10 · 8 = 80.", fehler: [[18, "Du hast 10 + 8 gerechnet. Es sind 10 Reihen mit je 8."], [70, "70 sind die 7 Spalten von vorhin. Es kommt noch eine dazu."], [40, "Das ist schon die Hälfte. Gefragt sind alle 10 Reihen."]], sonst: "7 Spalten sind 70. Es kommen noch 10 dazu.", hilfen: ["Zähl in Zehnern weiter: 10, 20, 30, 40, 50, 60, 70 …", "70 + 10 = 80. Also 10 · 8 = 80."] },
  { frage: "Die Linie teilt das Feld genau in der Mitte. Nimm nur die obere Hälfte. Wie viel ist 5 · 8?", einheit: "Punkte", wert: 40, ok: "5 Reihen sind die Hälfte von 10 Reihen. Die Hälfte von 80 ist 40.", fehler: [[13, "Du hast 5 + 8 gerechnet."], [75, "Du hast 5 abgezogen. Es fallen aber 5 ganze Reihen weg."], [35, "35 ist 5 · 7. In jeder Reihe liegen 8."], [160, "Du hast verdoppelt. 5 ist die Hälfte von 10."]], sonst: "5 ist die Hälfte von 10. Nimm auch von 80 die Hälfte.", hilfen: ["10 Reihen sind 80 Punkte. 5 Reihen sind halb so viele.", "Die Hälfte von 80 ist 40."] },
  { frage: "Jetzt liegen in jeder Reihe 7 Punkte. 10 · 7 sind 7 Zehner, also 70. Wie viel ist 5 · 7?", einheit: "Punkte", wert: 35, ok: "Die Hälfte von 70 ist 35.", fehler: [[12, "Du hast 5 + 7 gerechnet."], [30, "Die Hälfte von 60 ist 30. Hier sind es 70."], [40, "40 ist 5 · 8. In jeder Reihe liegen jetzt 7."], [65, "Du hast 5 abgezogen. Es fallen aber 5 ganze Reihen weg."]], sonst: "Nimm die Hälfte von 70.", hilfen: ["Die Hälfte von 60 ist 30, die Hälfte von 10 ist 5.", "30 + 5 = 35."] }],
  { zeig: i => { $("regel-fuenf").hidden = i < 4; $("text-zehn").hidden = i > 1; if (i < 2) zehnerBild(i * 7); else i === 4 ? spiel($("b-zehn-fuenf"), 1200, t => halbBild(3, t)) : halbBild(i - 1); } });

function brettBild(i) {
  const svg = $("b-eins-null"), add = neuBild(svg, 330), [r, n] = [[1, 7], [0, 7], [7, 0], [7, 0]][i], X0 = 60, erg = i === 3;
  reihe(r).forEach(k => { const y = r === 1 ? 170 : 62 + k * 40; add(linie([X0, y], [X0 + 330, y], { stroke: "#9a7040", "stroke-width": 9 })); if (n) gruppe(add, reihe(n).map(j => eiForm(X0 + 27 + j * 46, y - 5, "ei", 1.5)).join("")); });
  if (!r) text(add, X0 + 165, 150, "kein Brett", 36); text(add, 560, 80, r === 1 ? "1 Brett" : `${r} Bretter`, 36); text(add, 560, 134, n ? "je 7 Eier" : "je 0 Eier", 36); text(add, 560, 214, `${r} · ${n} = ${erg ? 0 : "?"}`, 44, "t-z"); name(svg, `${r} ${r === 1 ? "Brett" : "Bretter"} mit je ${n} Eiern.`);
}
folge($("a-eins-null"), [
  { frage: "Wie viel ist 1 · 7?", einheit: "Eier", wert: 7, ok: "1 · 7 = 7. Eine Reihe mit 7 sind einfach 7.", fehler: [[8, "Du hast 1 + 7 gerechnet. Es ist nur ein Brett mit 7 Eiern."], [1, "1 Brett. Gefragt sind die Eier."]], sonst: "Zähl die Eier auf dem einen Brett.", hilfen: ["Es gibt nur ein Brett. Darauf liegen 7 Eier.", "1 · 7 = 7."] },
  { frage: "Wie viel ist 0 · 7?", einheit: "Eier", wert: 0, ok: "0 · 7 = 0. Kein Brett, kein Ei.", fehler: [[7, "7 Eier lägen auf einem Brett. Hier gibt es aber kein Brett."], [1, "Hier gibt es kein Brett. Wo soll das Ei liegen?"]], sonst: "Kein Brett: Wie viele Eier können da liegen?", hilfen: ["0 · 7 heißt: 0 Bretter mit je 7 Eiern.", "Ohne Brett gibt es keine Eier. 0 · 7 = 0."] },
  { frage: "Wie viel ist 7 · 0?", einheit: "Eier", wert: 0, ok: "7 · 0 = 0. Es ist die getauschte Aufgabe zu 0 · 7.", fehler: [[7, "7 Bretter sind es. Gefragt sind aber die Eier."]], sonst: "Die Bretter sind leer. Wie viele Eier siehst du?", hilfen: ["Auf jedem Brett liegen 0 Eier.", "0 + 0 + 0 + 0 + 0 + 0 + 0 = 0."] }],
  { zeig: i => { $("regel-null").hidden = i < 3; brettBild(i); } });

/* Paare finden: erst links, dann rechts antippen */
const KP = [[1, 9], [2, 9], [5, 9], [10, 9]];
function kernBild(l) { const svg = $("b-kern-paare"), add = neuBild(svg, 340); let x = 26; KP.forEach(([r, n]) => { const d = 17, b = n * d, da = l.includes(r); reihe(r * n).forEach(k => add(el("circle", { cx: x + (k % n + .5) * d, cy: 80 + (Math.floor(k / n) + .5) * d, r: 6.5, fill: da ? "#3f9a4a" : BLAU, stroke: RAND, "stroke-width": 1.2 }))); text(add, x + b / 2, 40, `${r} · ${n}`, 34, da ? "" : "t-gross"); if (da) text(add, x + b / 2, 100 + r * d + 6, r * n, 38, "t-z"); x += b + 20; }); name(svg, "Vier Felder mit je 9 Punkten in einer Reihe: 1, 2, 5 und 10 Reihen."); }
function paare(ziel, s) {
  const L = [[5, 9], [1, 9], [10, 9], [2, 9]], R = [18, 90, 11, 45, 9, 14], { box, aus, sag } = huelle(ziel, s.frage, `<div class="paare"><div></div><div></div></div><div class="fuss-knoepfe">${HILFE}</div>`), [li, re] = box.querySelectorAll(".paare>div"), da = []; let an = null; const stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen);
  const knopf = (wo, t) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; wo.append(b); return b; };
  L.forEach(([a, n]) => { const b = knopf(li, `${a} · ${n}`); b.onclick = () => { if (b.classList.contains("gut")) return; li.querySelectorAll(".an").forEach(e => e.classList.remove("an")); an = { a, n, b }; b.classList.add("an"); }; });
  R.forEach(v => { const b = knopf(re, v); b.onclick = () => { if (b.classList.contains("gut")) return; if (!an) return sag(false, "Tipp zuerst links eine Aufgabe an."); const { a, n } = an;
    if (a * n !== v) return sag(false, v === a + n ? `${v} ist ${a} + ${n}. Gesucht ist ${a} · ${n}.` : a === 5 ? "5 · 9 ist die Hälfte von 10 · 9." : a === 2 ? "2 · 9 heißt: die 9 verdoppeln, 9 + 9." : a === 1 ? "Mal 1: Die Zahl bleibt, wie sie ist." : "Mal 10: Aus der 9 werden 9 Zehner.");
    da.push(a); an.b.classList.remove("an"); for (const e of [an.b, b]) { e.classList.add("gut"); } an.b.textContent = `${a} · ${n} = ${v}`; an = null; kernBild(da);
    if (da.length < 4) { aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Passt.</strong> ${a} · ${n} = ${v}. Noch ${4 - da.length}.</p>`; return inSicht(aus); } box.classList.add("geloest"); box.querySelector(".fuss-knoepfe").hidden = true; sag(true, s.ok); s.fertig(aus, stufe()); }; });
}
folge($("a-kern-paare"), [
  { frage: "Wie viel ist 2 · 8?", einheit: "Punkte", wert: 16, ok: "2 Reihen mit je 8: 8 + 8 = 16. Mal 2 ist das Doppelte.", fehler: [[10, "Du hast 2 + 8 gerechnet. Es sind 2 Reihen mit je 8."], [8, "Das ist nur eine Reihe. Es sind zwei."]], sonst: "Rechne 8 + 8.", hilfen: ["In jeder Reihe liegen 8 Punkte. Es sind 2 Reihen.", "8 + 8 = 16."] },
  { frage: "Tipp links eine Aufgabe an, dann rechts ihr Ergebnis. Zwei Zahlen bleiben übrig.", bau: paare, ok: "Mal 1 bleibt gleich, mal 2 ist das Doppelte, mal 10 sind Zehner, mal 5 ist die Hälfte davon. Übrig bleiben 11 = 2 + 9 und 14 = 5 + 9.", hilfen: ["1 · 9 bleibt 9. 2 · 9 = 9 + 9 = 18.", "10 · 9 = 90. Die Hälfte davon ist 5 · 9 = 45."] }], { zeig: i => { $("titel-kern").textContent = i ? "Welches Ergebnis gehört zu welcher Aufgabe?" : "Wie viel ist 2 · 8?"; if (!i) return zwei($("b-kern-paare"), { p: 1, q: 1, n: 8, wort: "noch 1", rechts: [["2 · 8 = ?", "t-z"]] }); if (i === 1) { $("text-kern").innerHTML = "Aufgaben mit 1, 2, 5 und 10 heißen <strong>Kernaufgaben</strong>. Sie helfen dir bei allen anderen Aufgaben."; kernBild([]); } } });

/* ---------- 4 Nachbarn ---------- */
folge($("a-nachbar-1"), [
  { frage: "Wie viele Punkte kommen mit der 6. Reihe dazu?", einheit: "Punkte", wert: 8, ok: "Die neue Reihe ist so lang wie die anderen: 8 Punkte.", fehler: [[6, "6 Reihen sind es am Ende. Schau, wie viele Punkte in einer Reihe liegen."], [1, "Eine Reihe kommt dazu, aber wie viele Punkte liegen darin?"], [48, "Das ist schon das Ergebnis von 6 · 8. Gefragt ist hier nur die neue Reihe."]], sonst: "In jeder Reihe liegen gleich viele Punkte. Auch in der neuen.", hilfen: ["6 · 8 heißt: 6 Reihen mit je 8.", "Die neue Reihe hat also 8 Punkte."] },
  { frage: "5 · 8 = 40. Wie viel ist 6 · 8?", wert: 48, ok: "40 + 8 = 48. Von 5 · 8 zu 6 · 8 kommt eine Reihe mit 8 dazu.", fehler: [[46, "Du hast 6 dazugezählt. In der neuen Reihe liegen aber 8 Punkte."], [45, "Du hast 5 dazugezählt. In der neuen Reihe liegen aber 8 Punkte."], [41, "Es kommt eine ganze Reihe dazu, nicht nur ein Punkt."], [56, "Das ist eine Reihe zu viel. Es kommt nur eine dazu."], [32, "Du hast eine Reihe weggenommen. 6 Reihen sind mehr als 5."]], sonst: "Zähl zu 40 die Punkte der neuen Reihe dazu.", hilfen: ["5 Reihen sind 40 Punkte. Eine Reihe hat 8 Punkte.", "40 + 8 = 48."] }],
  { ende: 48, zeig: i => { const s = $("b-nachbar-1"), g = { p: 5, q: 1, n: 8 }; if (i === 0) zwei(s, { ...g, art2: "leer", rechts: [["5 · 8 = 40", "t-gross"], ["dazu: ?", "t-z"]] }); if (i === 1) zwei(s, { ...g, rechts: [["5 · 8 = 40", "t-gross"], ["1 · 8 = 8", "t-klein"], ["6 · 8 = ?", "t-z"]] });
    if (i === 2) spiel(s, 2600, t => zwei(s, { ...g, dx2: 240 * (1 - weich(t, 300, 900)), u2: weich(t, 200, 300), rechts: [["5 · 8 = 40", "t-gross"], ["1 · 8 = 8", "t-klein", weich(t, 1100, 300)], ["6 · 8 = 48", "t-z", weich(t, 1900, 400)]] })); } });
folge($("a-nachbar-2"), [
  { frage: "Wie viele Punkte nimmst du weg?", einheit: "Punkte", wert: 7, ok: "Eine ganze Reihe, und darin liegen 7.", fehler: [[9, "9 Reihen bleiben übrig. Wie viele Punkte liegen in der Reihe, die wegfällt?"], [1, "Eine Reihe fällt weg, aber wie viele Punkte liegen darin?"], [10, "10 Reihen waren es. Wie viele Punkte liegen in einer Reihe?"], [63, "Das ist schon das Ergebnis von 9 · 7. Gefragt ist hier nur die Reihe, die wegfällt."]], sonst: "Schau die durchgestrichene Reihe an.", hilfen: ["9 · 7 heißt: 9 Reihen mit je 7.", "Eine Reihe mit 7 Punkten fällt weg."] },
  { frage: "10 · 7 = 70. Wie viel ist 9 · 7?", wert: 63, ok: "70 − 7 = 63. Von 10 · 7 zu 9 · 7 fällt eine Reihe mit 7 weg.", fehler: [[61, "Du hast 9 abgezogen. In der Reihe, die wegfällt, liegen aber 7 Punkte."], [77, "Du hast eine Reihe dazugezählt. 9 Reihen sind weniger als 10."], [69, "Es fällt eine ganze Reihe weg, nicht nur ein Punkt."], [60, "Du hast 10 abgezogen. In einer Reihe liegen aber 7 Punkte."]], sonst: "Nimm von 70 die Punkte einer Reihe weg.", hilfen: ["10 Reihen sind 70 Punkte. Eine Reihe hat 7 Punkte.", "70 − 7 = 63."] }],
  { ende: 63, zeig: i => { const s = $("b-nachbar-2"), g = { p: 9, q: 1, n: 7, d: 31, art2: "weg", wort: "1 Reihe weg" }; if (i === 0) zwei(s, { ...g, rechts: [["10 · 7 = 70", ""], ["weg: ?", "t-z"]] }); if (i === 1) zwei(s, { ...g, rechts: [["10 · 7 = 70", ""], ["1 · 7 = 7", "t-klein"], ["9 · 7 = ?", "t-z"]] });
    if (i === 2) spiel(s, 2400, t => zwei(s, { ...g, dx2: 260 * weich(t, 500, 900), u2: 1 - weich(t, 900, 500), rechts: [["10 · 7 = 70", ""], ["1 · 7 = 7", "t-klein"], ["9 · 7 = 63", "t-z", weich(t, 1600, 400)]] })); } });
const NK = [[6, 4, 5, 1], [6, 9, 5, 1], [9, 6, 10, -1], [3, 8, 2, 1], [4, 7, 5, -1]];
folge($("a-nachbar-3"), [{ frage: "Welche Zahl gehört für das Fragezeichen hin?", bau: (z, s) => karten(z, { ...s, tipp: k => k.tipp, beiKarte: i => { const j = Math.min(i, NK.length - 1), [r, n, p, v] = NK[j], da = i === NK.length; zwei($("b-nachbar-3"), { p: v < 0 ? r : p, q: 1, n, d: 30, art2: v < 0 ? "weg" : da ? "voll" : "leer", wort: v < 0 ? "1 Reihe weg" : "1 Reihe dazu", rechts: [[`${p} · ${n} = ${p * n}`, v < 0 ? "" : "t-gross"], [`${v < 0 ? "weg" : "dazu"}: ${da ? n : "?"}`, "t-z"], ...(da ? [[`${r} · ${n} = ${r * n}`, ""]] : [])] }); $("regel-nachbar").hidden = !da; $("titel-nachbar").textContent = v < 0 ? "Wie viele Punkte gehen weg?" : "Wie viele Punkte kommen dazu?"; },
  karten: NK.map(([r, n, p, v]) => ({ t: `${r} · ${n} = ${p} · ${n} ${v < 0 ? "−" : "+"} ?`, wahl: [...new Set([r, n, p])].sort((a, b) => a - b), w: n, tipp: `Wie viele Punkte liegen in einer Reihe? Bei ${r} · ${n} sind es ${r} Reihen mit je …`, ok: `In jeder Reihe liegen ${n}. ${r} · ${n} = ${p * n} ${v < 0 ? "−" : "+"} ${n} = ${r * n}.`, sonst: { [r]: `${r} ist die Zahl der Reihen. Gesucht ist, wie viele Punkte in einer Reihe liegen.`, [p]: `${p} ist die Zahl der Reihen in der Kernaufgabe. Gesucht ist, wie viele Punkte in einer Reihe liegen.` } })) }) }]);

/* ---------- 5 Zerlegen ---------- */
const ZD = 38, ZX0 = 200, ZY = 68;
function schnittBild(k, offen = true) {
  const svg = $("b-zerlegen-1"), add = neuBild(svg, ZY + 7 * ZD + 18), y = ZY + k * ZD, n = 8; svg.classList.toggle("offen", offen);
  reihe(56).forEach(i => punkt(add, ZX0 + (i % 8 + .5) * ZD, ZY + (Math.floor(i / 8) + .5) * ZD, 14, i < k * 8 ? BLAU : ORANGE)); spanne(add, ZX0 + 4, ZX0 + 8 * ZD - 4, 48, "je 8"); hoch(add, ZY + 4, y - 5, ZX0 - 22, reihen(k), { kl: "t-gross", farbe: GR }); hoch(add, y + 5, ZY + 7 * ZD - 4, ZX0 - 22, reihen(7 - k), { kl: "t-klein", farbe: KL });
  const g = add(el("g", { class: "griff" })); g.append(kasten(ZX0 - 10, y - 24, 8 * ZD + 66, 48, { fill: "transparent" }), linie([ZX0 - 8, y], [ZX0 + 8 * ZD + 16, y], { stroke: ZZ, "stroke-width": 6 })); if (offen) g.append(el("circle", { cx: ZX0 + 8 * ZD + 34, cy: y, r: 22, fill: ZZ }), el("path", { d: `M${ZX0 + 8 * ZD + 26} ${y - 5}l8-8l8 8M${ZX0 + 8 * ZD + 26} ${y + 5}l8 8l8-8`, fill: "none", stroke: "var(--papier)", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  text(add, 630, 100, `${k} · 8`, 42, "t-gross"); text(add, 630, 156, "und", 32); text(add, 630, 212, `${7 - k} · 8`, 42, "t-klein"); name(svg, `7 Reihen mit je 8 Punkten. Die Linie teilt sie in ${reihen(k)} und ${reihen(7 - k)}.`);
}
function schnittBau(ziel, s) {
  let k = 3, zieht = false; const svg = $("b-zerlegen-1"), { box, aus, sag } = huelle(ziel, s.frage, `<div class="stufen"><span class="was">Linie verschieben</span><button type="button" class="zahl" aria-label="Linie nach oben">↑</button><button type="button" class="zahl" aria-label="Linie nach unten">↓</button></div><div class="fuss-knoepfe">${PRUEFEN}${HILFE}</div>`), stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen), zu = () => box.classList.contains("geloest"), stell = v => { v = kleinst(v, 1, 6); if (v !== k) { k = v; schnittBild(k); } };
  const [auf, ab] = box.querySelectorAll(".zahl"), ort2 = e => { const r = svg.getBoundingClientRect(); stell(Math.round(((e.clientY - r.top) * 720 / r.width - ZY) / ZD)); }; auf.onclick = () => zu() || stell(k - 1); ab.onclick = () => zu() || stell(k + 1);
  svg.onpointerdown = e => { if (zu() || !e.target.closest(".griff")) return; zieht = true; svg.setPointerCapture(e.pointerId); }; svg.onpointermove = e => zieht && ort2(e); svg.onpointerup = svg.onpointercancel = () => { zieht = false; }; svg.onclick = e => { if (!zu() && !e.target.closest(".griff")) ort2(e); };
  box.querySelector(".haupt").onclick = () => { if (zu()) return; const u = 7 - k, L = [1, 2, 5, 10], f = [k, u].filter(v => !L.includes(v)); if (f.length) return sag(false, `${f[0]} · 8 ist keine Kernaufgabe. ${f.length === 2 ? `${f[1]} · 8 auch nicht. ` : ""}Du kannst so zerlegen, wenn du beide sicher weißt. Such jetzt aber einen Schnitt, bei dem oben und unten 1, 2 oder 5 Reihen sind.`); box.classList.add("geloest"); svg.onclick = svg.onpointerdown = svg.onpointermove = null; s.ok = `7 Reihen sind ${k} Reihen und ${u} Reihen: 7 · 8 = ${k} · 8 + ${u} · 8.`; schnittOk(s.ok); s.fertig(aus, stufe()); };
  schnittBild(k);
}
const SCHNITT = { frage: "Verschieb die Linie. Oben und unten sollen jeweils 1, 2, 5 oder 10 Reihen sein.", bau: schnittBau, ok: "", hilfen: ["Oben und unten zusammen sind es immer 7 Reihen. Welche zwei von den Zahlen 1, 2 und 5 geben zusammen 7?", "5 + 2 = 7. Schieb die Linie unter die 5. Reihe."] }, schnittOk = t => { SCHNITT.ok = t; };
function zerlegt(i, t) {
  const s = $("b-zerlegen-1"), r = [["5 · 8 = " + (i > 1 ? 40 : "?"), i > 1 ? "t-gross" : "t-z"], ["2 · 8 = " + (i > 2 ? 16 : "?"), i > 2 ? "t-klein" : i === 2 ? "t-z" : ""], ["7 · 8 = " + (i > 3 ? 56 : "?"), i > 2 ? "t-z" : "", i > 3 ? weich(t, 1300, 400) : 1]];
  s.classList.remove("offen"); zwei(s, { p: 5, q: 2, n: 8, d: 34, strich: i < 4, dy2: i > 3 ? 60 * (1 - weich(t, 300, 800)) - 8 * weich(t, 300, 800) : 0, rechts: r.slice(0, Math.max(i, 1)) });
}
folge($("a-zerlegen-1"), [SCHNITT,
  { frage: "Rechne zuerst die 5 Reihen. Wie viel ist 5 · 8?", wert: 40, ok: "5 · 8 = 40, die Hälfte von 80.", fehler: [[13, "Du hast 5 + 8 gerechnet."], [35, "35 ist 5 · 7. In jeder Reihe liegen 8."], [45, "45 ist 5 · 9. In jeder Reihe liegen 8."]], sonst: "10 · 8 = 80. 5 · 8 ist die Hälfte.", hilfen: ["10 · 8 = 80.", "Die Hälfte von 80 ist 40."] },
  { frage: "Jetzt die anderen 2 Reihen. Wie viel ist 2 · 8?", wert: 16, ok: "2 · 8 = 8 + 8 = 16.", fehler: [[10, "Du hast 2 + 8 gerechnet."], [14, "14 ist 2 · 7. In jeder Reihe liegen 8."], [18, "18 ist 2 · 9. In jeder Reihe liegen 8."]], sonst: "Verdopple die 8.", hilfen: ["2 Reihen mit je 8 sind 8 + 8.", "8 + 8 = 16."] },
  { frage: "Setz beide Teile zusammen: 40 und 16. Wie viel ist 7 · 8?", wert: 56, ok: "40 + 16 = 56. Also <strong>7 · 8 = 56</strong>. So findest du die Aufgabe jederzeit wieder.", fehler: [[48, "48 ist 6 · 8. Es fehlt noch eine Reihe."], [24, "Du hast abgezogen. Die 2 Reihen kommen dazu."], [54, "Rechne noch einmal: 40 + 16."], [46, "Rechne noch einmal: 40 + 16."], [64, "64 ist 8 · 8. Das ist eine Reihe zu viel."]], sonst: "Rechne plus: 40 + 16.", hilfen: ["40 + 10 = 50.", "50 + 6 = 56."] }],
  { ende: 56, zeig: i => { if (i === 4) spiel($("b-zerlegen-1"), 1900, t => zerlegt(4, t)); else if (i) zerlegt(i, 0); } });
zwei($("b-heft-1"), { p: 5, q: 2, n: 6, strich: true, rechts: [["5 · 6", "t-gross"], ["2 · 6", "t-klein"]] });
$("heft").innerHTML = heftSchritte([["Schreib die Aufgabe auf. Zerleg die 7 in 5 und 2. In jeder Reihe bleiben es 6.", "7 · 6 = 5 · 6 + 2 · 6"], ["Rechne beide Kernaufgaben aus: 5 · 6 = 30 und 2 · 6 = 12.", "= 30 + 12"], ["Rechne plus: 30 + 12.", "= 42"]]);
folge($("a-zerlegen-2"), [
  { frage: "Wie viel ist 5 · 7? Das ist die Hälfte von 10 · 7.", wert: 35, ok: "5 · 7 = 35.", fehler: [[12, "Du hast 5 + 7 gerechnet."], [30, "30 ist 5 · 6. In jeder Reihe liegen 7."], [40, "40 ist 5 · 8. In jeder Reihe liegen 7."]], sonst: "10 · 7 = 70. 5 · 7 ist die Hälfte.", hilfen: ["10 · 7 = 70.", "Die Hälfte von 70 ist 35."] },
  { frage: "Wie viel ist 2 · 7?", wert: 14, ok: "2 · 7 = 14.", fehler: [[9, "Du hast 2 + 7 gerechnet."], [12, "12 ist 2 · 6. In jeder Reihe liegen 7."]], sonst: "Verdopple die 7.", hilfen: ["7 + 7 = 14."] },
  { frage: "Wie viel ist also 7 · 7?", wert: 49, ok: "35 + 14 = 49.", fehler: [[42, "42 ist 6 · 7. Es fehlt noch eine Reihe."], [56, "56 ist 8 · 7. Das ist eine Reihe zu viel."], [14, "14 sind nur 2 Reihen, oder 7 + 7. Es sind aber 7 Reihen."], [21, "Du hast abgezogen. Die 2 Reihen kommen dazu."]], sonst: "Rechne plus: 35 + 14.", hilfen: ["35 + 10 = 45.", "45 + 4 = 49."] }],
  { ende: 49, zeig: i => { const s = $("b-zerlegen-2"), r = (t = 9e3) => [["5 · 7 = " + (i ? 35 : "?"), i ? "t-gross" : "t-z"], ["2 · 7 = " + (i > 1 ? 14 : "?"), i > 1 ? "t-klein" : i ? "t-z" : "", i ? 1 : 0], ["7 · 7 = " + (i > 2 ? 49 : "?"), "t-z", i > 2 ? weich(t, 1300, 400) : i > 1 ? 1 : 0]], g = { p: 5, q: 2, n: 7 }; i < 3 ? zwei(s, { ...g, strich: true, rechts: r() }) : spiel(s, 1900, t => zwei(s, { ...g, dy2: 60 * (1 - weich(t, 300, 800)) - 8 * weich(t, 300, 800), rechts: r(t) })); } });
/* Verdoppeln: Das Feld rutscht als Kopie nach unten */
function doppelBild(i, t = 9e3) {
  const s = $("b-doppelt-1"), u = weich(t, 200, 900), R = [["2 · 7 = " + (i ? 14 : "?"), i ? "" : "t-z"], ["4 · 7 = " + (i > 1 ? 28 : "?"), i > 1 ? "" : "t-z", i ? 1 : 0], ["8 · 7 = " + (i > 2 ? 56 : "?"), "t-z", i > 2 ? weich(t, 1100, 400) : i > 1 ? 1 : 0]];
  if (i === 0) zwei(s, { p: 2, n: 7, rechts: R }); else { const p = i === 1 ? 2 : 4; zwei(s, { p, q: p, n: 7, dy2: -(p * 34 + 14) * (1 - u), rechts: R, wort: `noch ${p}` }); }
}
folge($("a-doppelt-1"), [
  { frage: "Fang klein an. Wie viel ist 2 · 7?", wert: 14, ok: "2 · 7 = 14.", fehler: [[9, "Du hast 2 + 7 gerechnet."]], sonst: "Verdopple die 7.", hilfen: ["7 + 7 = 14."] },
  { frage: "Es kommen noch einmal 2 Reihen dazu. Wie viel ist 4 · 7?", wert: 28, ok: "Das Doppelte von 14 ist 28.", fehler: [[16, "Du hast 2 dazugezählt. Es kommen aber 2 ganze Reihen dazu, also noch einmal 14."], [21, "21 ist 3 · 7. Es sind aber 4 Reihen."], [11, "Du hast 4 + 7 gerechnet."], [18, "Du hast 4 dazugezählt. Es kommen aber noch einmal 14 dazu."]], sonst: "Verdopple die 14.", hilfen: ["2 Reihen sind 14. 4 Reihen sind doppelt so viele.", "14 + 14 = 28."] },
  { frage: "Es kommen noch einmal 4 Reihen dazu. Wie viel ist 8 · 7?", wert: 56, ok: "Das Doppelte von 28 ist 56. 8 · 7 ist die getauschte Aufgabe zu 7 · 8. Dort kam auch 56 heraus. Zwei Wege, ein Ergebnis.", fehler: [[42, "42 sind 6 Reihen. Du hast nur 2 Reihen dazugezählt. Es kommen 4 dazu."], [32, "Du hast 4 dazugezählt. Es kommen aber 4 ganze Reihen dazu, also noch einmal 28."], [46, "Rechne noch einmal: 28 + 28."], [15, "Du hast 8 + 7 gerechnet."]], sonst: "Verdopple die 28.", hilfen: ["20 + 20 = 40 und 8 + 8 = 16.", "40 + 16 = 56."] }],
  { ende: 56, zeig: i => i ? spiel($("b-doppelt-1"), i === 3 ? 1700 : 1200, t => doppelBild(Math.min(i, 3), t)) : doppelBild(0) });

/* ---------- 6 Prüfen ---------- */
/* Paare umrahmt: ein blauer Punkt und der orange darunter. Übrige Reihe lila, dort Paare nebeneinander */
function paarBild(r, n, mitte) {
  const svg = $("b-endziffer-1"), d = 44, x0 = 40, add = neuBild(svg, 40 + r * d + Math.ceil(r / 2) * 12), X = j => x0 + (j + .5) * d, Y = i => 28 + (i + .5) * d + Math.floor(i / 2) * 12, st = { rx: 18, fill: "none", stroke: GUT, "stroke-width": 4 };
  reihe(Math.floor(r / 2)).forEach(k => reihe(n).forEach(j => add(kasten(X(j) - 19, Y(2 * k) - 20, 38, d + 40, st)))); if (r % 2) reihe(Math.floor(n / 2)).forEach(k => add(kasten(X(2 * k) - 20, Y(r - 1) - 19, d + 40, 38, st)));
  reihe(r * n).forEach(i => { const z = Math.floor(i / n); punkt(add, X(i % n), Y(z), 13, r % 2 && z === r - 1 ? LILA : z % 2 ? ORANGE : BLAU); });
  text(add, 540, 80, `${r} Reihen`, 36); text(add, 540, 130, `je ${n}`, 36); text(add, 540, 196, mitte, 42, "t-z"); name(svg, `${r} Reihen mit je ${n} Punkten, immer zwei Punkte sind als Paar umrahmt.${r % 2 ? " Ein Punkt in der letzten Reihe bleibt allein." : " Kein Punkt bleibt allein."} ${mitte}`);
}
folge($("a-endziffer-1"), [
  { frage: "Ein Paar ist ein blauer Punkt und der orange darunter. Jedes Paar hat einen Rahmen. Ist das Ergebnis von 6 · 7 gerade oder ungerade?", antworten: [["gerade", true, "Jeder Punkt hat einen Partner, keiner bleibt allein. Also ist 6 · 7 gerade: 42."], ["ungerade", false, "Dann müsste ein Punkt allein bleiben. Schau: Jeder Punkt hat einen Partner darüber oder darunter."]] },
  { frage: "Hier ist eine lila Reihe übrig. In ihr liegen die Paare nebeneinander. Ist 5 · 7 gerade oder ungerade?", antworten: [["gerade", false, "Schau in die lila Reihe. Hat dort jeder Punkt einen Partner?"], ["ungerade", true, "Die 7 lila Punkte gehen nicht in Paare auf. Einer bleibt allein. Also ist 5 · 7 ungerade: 35."]] },
  { frage: "Die Fünferreihe: 5, 10, 15, 20, 25, 30 … Welche letzten Ziffern kommen vor? Tipp alle an.", bau: mehrfach, zahlen: reihe(10), ist: n => n % 5 === 0, warum: n => `Auf ${n} endet keine Zahl der Fünferreihe.`, fehlt: () => "Schau dir 5, 10, 15, 20 noch einmal an.", hilfen: ["5, 15, 25 enden auf 5.", "10, 20, 30 enden auf 0. Es sind also 0 und 5."], ok: "Nur 0 und 5, immer abwechselnd." }],
  { zeig: i => { $("regel-ziffer").hidden = i < 3; if (i === 0) paarBild(6, 7, "6 · 7 = ?"); if (i === 1) paarBild(5, 7, "5 · 7 = ?"); if (i > 1) { const add = neuBild($("b-endziffer-1"), 150); reihe(6).forEach(k => { const v = String((k + 1) * 5), x = 70 + k * 116; if (v.length > 1) text(add, x - 14, 74, v[0], 48); text(add, x + (v.length > 1 ? 14 : 0), 74, v.slice(-1), 48, i > 2 ? "t-z" : ""); }); name($("b-endziffer-1"), "Die Fünferreihe: 5, 10, 15, 20, 25, 30"); } } });
const RG = ["Mal 5: Die letzte Ziffer ist 0 oder 5.", "Eine der beiden Zahlen ist gerade: Das Ergebnis ist gerade.", "Beide Zahlen sind ungerade: Das Ergebnis ist ungerade."];
const EK = [["5 · 9 = 45", "m", 0, "45 endet auf 5.", "45 endet auf 5. Das ist bei mal 5 erlaubt."], ["5 · 8 = 42", "f", 0, "42 endet auf 2, nicht auf 0 oder 5. Richtig ist 5 · 8 = 40.", "42 endet auf 2. Geht das bei mal 5?"], ["6 · 7 = 43", "f", 1, "6 ist gerade, 43 aber ungerade. Richtig ist 6 · 7 = 42.", "6 ist gerade. Ist 43 auch gerade?"], ["7 · 9 = 64", "f", 2, "7 und 9 sind ungerade, 64 ist aber gerade. Richtig ist 7 · 9 = 63.", "7 und 9 sind ungerade. Ist 64 auch ungerade?"], ["7 · 8 = 54", "m", 1, "8 ist gerade und 54 auch.", "Schau nur auf die letzte Ziffer. 8 ist gerade, 54 auch. Die Ziffer passt also zur Regel. Ob 54 stimmt, prüfst du gleich."]];
/* Unter der neuen Karte steht die letzte falsche Aufgabe durchgestrichen, daneben die richtige */
const ekBild = i => { const add = neuBild($("b-endziffer-2"), 210), vor = EK[i - 1], t = i < 5 ? EK[i][0] : "7 · 8 = 54 ?"; text(add, 360, 76, t, 64, i < 5 ? "" : "t-z"); const ok = vor?.[1] === "f" && vor[3].match(/Richtig ist (.*?)\./)[1]; if (ok) { const f = add(schrift([190, 170], "✗ " + vor[0], "t-falsch")); add(linie([146, 171], [290, 171], { stroke: "var(--falsch)", "stroke-width": 4 })); const r = add(schrift([530, 170], "✓ " + ok, "t-gut")); f.style.fontSize = "34px"; r.style.cssText = "font-size:40px;font-weight:700;fill:var(--gut)"; } name($("b-endziffer-2"), t + (ok ? `. Falsch war: ${vor[0]}. Richtig ist ${ok}.` : "")); };
folge($("a-endziffer-2"), [
  { frage: "Passt die letzte Ziffer zur Regel?", bau: (z, s) => sortiere(z, { ...s, arten: [["m", "Ziffer passt"], ["f", "Ziffer passt nicht"]], beiKarte: i => i < 5 && ekBild(i), tipp: "Lies die Regel über der Aufgabe. Schau dann nur auf die letzte Ziffer vom Ergebnis.", ok: "", karten: EK.map(([t, art, g, ok, sonst]) => ({ t: `<span class="regel">Regel: ${RG[g]}</span>${t}`, art, ok, sonst })) }), ok: "8 ist gerade und 54 auch. Die Ziffer passt. Aber stimmt 54 wirklich?" },
  { frage: "Rechne nach: Wie viel ist 5 · 8 + 2 · 8?", wert: 56, ok: "40 + 16 = 56. Also ist 54 falsch, obwohl die letzte Ziffer passt.", fehler: [[54, "Das war die Behauptung. Rechne die beiden Teile aus: 5 · 8 und 2 · 8."], [48, "48 ist 6 · 8. Es fehlt noch eine Reihe."], [40, "Das sind erst die 5 Reihen."]], sonst: "Erst 5 · 8, dann 2 · 8, dann plus.", hilfen: ["5 · 8 = 40 und 2 · 8 = 16.", "40 + 16 = 56."] }],
  { nummer: false, zeig: i => { $("regel-probe").hidden = i < 2; if (i === 1) ekBild(5); if (i === 2) spiel($("b-endziffer-2"), 2400, t => wegBild($("b-endziffer-2"), 7, 8, t)); } });

/* ---------- 7 Mehr daraus ---------- */
function quadratBild(i, t = 9e3) {
  const s = $("b-quadrat-1");
  if (i === 0) { const add = neuBild(s, 250), d = 40; [[60, 3, 3, "3 · 3 = 9", "Quadrat"], [410, 2, 5, "2 · 5 = 10", "kein Quadrat"]].forEach(([x, r, n, a, b]) => { reihe(r * n).forEach(k => punkt(add, x + (k % n + .5) * d, 20 + (Math.floor(k / n) + .5) * d, 14, r === n ? BLAU : ORANGE)); text(add, x + n * d / 2, 172, a, 38); text(add, x + n * d / 2, 218, b, 32, r === n ? "t-gross" : "t-klein"); }); return name(s, "3 Reihen mit je 3 sind ein Quadrat. 2 Reihen mit je 5 sind keins."); }
  zwei(s, { p: 8, q: 1, n: 9, d: 30, art2: "weg", wort: "1 Reihe weg", dx2: i > 1 ? 160 * weich(t, 400, 800) : 0, u2: i > 1 ? 1 - weich(t, 700, 500) : 1, rechts: [["9 · 9 = 81", ""], ["8 · 9 = " + (i > 1 ? 72 : "?"), "t-z", i > 1 ? weich(t, 1300, 400) : 1]] });
}
/* Größtes Quadrat, das aus n Punkten geht, und was übrig bleibt */
function quadratVersuch(n) {
  const w = Math.floor(Math.sqrt(n)), u = n - w * w, d = 30, add = neuBild($("b-quadrat-1"), 250 + (w > 7 ? 20 : 0)); reihe(w * w).forEach(k => punkt(add, 40 + (k % w + .5) * d, 16 + (Math.floor(k / w) + .5) * d, 11)); reihe(u).forEach(k => punkt(add, 310 + (k % 4 + .5) * d, 120 + (Math.floor(k / 4) + .5) * d, 11, ORANGE)); if (u) text(add, 370, 86, `${u} übrig`, 34, "t-klein");
  text(add, 580, 70, `${n} Punkte`, 38); text(add, 580, 130, `${w} · ${w} = ${w * w}`, 38, "t-gross"); text(add, 580, 190, u ? "geht nicht auf" : "geht auf", 34, u ? "t-klein" : "t-z"); name($("b-quadrat-1"), `${n} Punkte: ${w} mal ${w} ist ${w * w}. ${u ? u + " Punkte bleiben übrig." : "Das ist ein Quadrat."}`);
}
folge($("a-quadrat-1"), [
  { frage: "Finde alle Quadratzahlen. Wenn du eine Zahl antippst, zeigt das Bild, ob sie als Quadrat aufgeht. Bleibt etwas übrig, tipp sie noch einmal an, dann ist sie wieder weg.", bau: mehrfach, beiTipp: quadratVersuch, zahlen: [4, 8, 12, 16, 20, 25, 36, 40, 48, 49, 56, 64], ist: n => Number.isInteger(Math.sqrt(n)), warum: n => { const w = Math.floor(Math.sqrt(n)); return `${n} geht nicht: ${w} · ${w} = ${w * w}, und ${w + 1} · ${w + 1} ist schon ${(w + 1) ** 2}.`; }, fehlt: o => `Rechne der Reihe nach: 2 · 2, 3 · 3, 4 · 4 und so weiter, bis 8 · 8.`, hilfen: ["2 · 2 = 4, 4 · 4 = 16, 5 · 5 = 25.", "6 · 6 = 36, 7 · 7 = 49, 8 · 8 = 64."], ok: "4 = 2 · 2, 16 = 4 · 4, 25 = 5 · 5, 36 = 6 · 6, 49 = 7 · 7, 64 = 8 · 8." },
  { frage: "Quadratzahlen helfen auch bei Nachbarn. 9 · 9 = 81. Wie viel ist 8 · 9?", wert: 72, ok: "Eine Reihe mit 9 fällt weg: 81 − 9 = 72.", fehler: [[73, "Du hast 8 abgezogen. In der Reihe, die wegfällt, liegen aber 9 Punkte."], [80, "Es fällt eine ganze Reihe weg, nicht nur ein Punkt."], [90, "Du hast eine Reihe dazugezählt. 8 Reihen sind weniger als 9."], [17, "Du hast 8 + 9 gerechnet."], [64, "64 ist 8 · 8. In jeder Reihe liegen aber 9."]], sonst: "Nimm von 81 eine Reihe mit 9 weg.", hilfen: ["8 · 9 hat eine Reihe weniger als 9 · 9. In der Reihe liegen 9.", "81 − 9 = 72."] }],
  { zeig: i => i === 2 ? spiel($("b-quadrat-1"), 1900, t => quadratBild(2, t)) : quadratBild(i) });

const zehnerKarte = (add, x, y) => { add(kasten(x, y, 62, 40, { rx: 6, fill: "#f3d27a", stroke: RAND, "stroke-width": 2 })); const e = text(add, x + 31, y + 21, 10, 32); e.style.fill = "#24221f"; e.style.stroke = "none"; };
function grossBild(i) {
  const s = $("b-gross-1");
  if (i < 2) { const n = i ? 12 : 6, add = neuBild(s, i ? 190 : 140); reihe(n).forEach(k => zehnerKarte(add, 28 + (k % 6) * 72, (i ? 40 : 48) + Math.floor(k / 6) * 56)); text(add, 580, i ? 94 : 70, `${n} · 10 = ?`, 42, "t-z"); return name(s, `${n} Karten, auf jeder steht 10. ${n} · 10 ist gesucht.`); }
  if (i === 2) { const add = neuBild(s, 216); [["6 · 10 = 60"], ["12 · 10 = 120"], ["56 · 10 = ?", "t-z"]].forEach(([t, k], j) => text(add, 360, 44 + j * 64, t, 46, k)); return name(s, "6 · 10 = 60, 12 · 10 = 120, 56 · 10 ist gesucht."); }
  if (i === 3) { const add = neuBild(s, 316), d = 12; reihe(10).forEach(k => { const x = 26 + (k % 5) * 138, y = 20 + Math.floor(k / 5) * 124; add(kasten(x, y, 8 * d + 16, 7 * d + 16, { rx: 8, fill: "none", stroke: LEISE, "stroke-width": 2 })); const g = add(el("g")); reihe(56).forEach(j => g.append(el("circle", { cx: x + 8 + (j % 8 + .5) * d, cy: y + 8 + (Math.floor(j / 8) + .5) * d, r: 4.5, fill: BLAU }))); }); text(add, 360, 286, "70 · 8 = ?", 42, "t-z"); return name(s, "10 Felder. Jedes hat 7 Reihen mit je 8 Punkten. Zusammen sind es 70 Reihen mit je 8. 70 · 8 ist gesucht."); }
  const add = neuBild(s, 372); reihe(56).forEach(k => zehnerKarte(add, 8 + (k % 8) * 65, 16 + Math.floor(k / 8) * 49)); text(add, 622, 150, "7 · 80", 40, i > 4 ? "" : "t-z"); text(add, 622, 204, i > 4 ? "= 560" : "= ?", 40, "t-z"); name(s, "7 Reihen mit je 8 Karten. Auf jeder steht 10." + (i > 4 ? " Zusammen 560." : ""));
}
folge($("a-gross-1"), [
  { frage: "Wie viel ist 6 · 10?", wert: 60, ok: "6 Zehner sind 60.", fehler: [[6, "6 Karten sind es. Auf jeder steht aber 10."], [16, "Du hast 6 + 10 gerechnet. Es sind 6 Karten mit je 10."], [600, "Das wären 6 Hunderter. Auf jeder Karte steht 10."]], sonst: "Zähl in Zehnern: 10, 20, 30 …", hilfen: ["10, 20, 30, 40, 50 …", "6 Zehner sind 60."] },
  { frage: "Wie viel ist 12 · 10?", wert: 120, ok: "10 Zehner sind 100, und noch 2 Zehner: 120.", fehler: [[12, "12 Karten sind es. Auf jeder steht aber 10."], [22, "Du hast 12 + 10 gerechnet. Es sind 12 Karten mit je 10."], [102, "Es sind noch 2 Zehner, nicht 2 Einer."], [1200, "Das ist hundertmal 12. Auf jeder Karte steht 10."]], sonst: "10 Zehner sind 100. Wie viele Zehner kommen noch dazu?", hilfen: ["10 Zehner sind 100.", "Noch 2 Zehner sind 20. 100 + 20 = 120."] },
  { frage: "Schau, was mit der 6 und der 12 passiert ist. Wie viel ist 56 · 10?", wert: 560, ok: "56 Zehner sind 560. Bei ganzen Zahlen kommt durch mal 10 hinten eine 0 dazu.", fehler: [[66, "Du hast 56 + 10 gerechnet. Es sind aber 56 Zehner."], [5600, "Das ist hundertmal 56."], [506, "Fast. 50 Zehner sind 500, und 6 Zehner sind 60."]], sonst: "50 Zehner sind 500. Dazu kommen noch 6 Zehner.", hilfen: ["50 Zehner sind 500. 6 Zehner sind 60.", "500 + 60 = 560."] },
  { frage: "Im Bild sind 10 Felder. Jedes ist 7 · 8 = 56. Zusammen sind es 70 Reihen mit je 8. Wie viel ist 70 · 8?", wert: 560, ok: "10-mal 56 ist 560. Rechne erst 7 · 8 und nimm das Ergebnis mal 10.", fehler: [[56, "56 ist nur ein Feld. Es sind aber 10."], [5600, "Das ist hundertmal 56. Es sind 10 Felder."], [78, "Du hast 70 + 8 gerechnet."], [66, "Du hast 10 dazugezählt. Es sind aber 10 Felder mit je 56."]], sonst: "Ein Feld hat 56 Punkte. Nimm das mal 10.", hilfen: ["Ein Feld hat 56 Punkte. Es sind 10 Felder.", "10 · 56 ist dasselbe wie 56 · 10, also 560."] },
  { frage: "Jetzt liegen in jeder der 7 Reihen 8 Zehner. Das sind 80 in jeder Reihe. Wie viel ist 7 · 80?", wert: 560, ok: "7 · 8 = 56, also sind es 56 Zehner. Das sind 560.", fehler: [[56, "56 Karten sind es. Auf jeder steht aber 10."], [87, "Du hast 7 + 80 gerechnet."], [5600, "56 Karten mit je 10 sind weniger."]], sonst: "Wie viele Karten sind es? Jede zählt 10.", hilfen: ["7 · 8 = 56 Karten, jede ist ein Zehner.", "56 Zehner sind 560."] }],
  { zeig: i => { const a = i < 3; $("titel-gross").textContent = a ? "Was passiert bei mal 10?" : "Wie hilft dir 7 · 8 bei großen Aufgaben?"; $("text-gross").textContent = a ? "Auf jeder Karte steht eine 10. Jede Karte ist ein Zehner." : "Du weißt schon: 7 · 8 = 56. Und du weißt, was bei mal 10 passiert."; grossBild(i); } });

/* Tafel: 100 Aufgaben, gestrichen werden Reihen und Spalten mit 1, 2, 5, 10, dann die getauschten */
const REST = [3, 4, 6, 7, 8, 9];
function tafelBild(weg2, i = 0, t = 9e3, neu = 0) { // neu: diese Reihe und Spalte sind gerade gestrichen
  const svg = $("b-tafel-1"), c = 62, x0 = 88, y0 = 104, add = neuBild(svg, y0 + 10 * c + 10), X = k => x0 + k * c, Y = k => y0 + k * c, um = i > 2 ? weich(t, 400, 1300) : 0;
  reihe(10).forEach(k => { const v = k + 1, a = weg2.has(v); sicht(text(add, X(k) + c / 2, 76, v, 36, a ? "" : "t-gross"), a ? .4 : 1); sicht(text(add, 50, Y(k) + c / 2, v, 36, a ? "" : "t-gross"), a ? .4 : 1); });
  reihe(100).forEach(k => { const r = Math.floor(k / 10), s = k % 10, a = weg2.has(r + 1) || weg2.has(s + 1), q = r === s; add(kasten(X(s) + 3, Y(r) + 3, c - 6, c - 6, { rx: 8, fill: a ? "none" : i > 1 && q ? LILA : BLAU, stroke: a ? LEISE : RAND, "stroke-width": a ? 1.5 : 2, opacity: a ? .4 : i > 2 && r > s ? .1 : 1 })); });
  if (um < 1 && i > 2) reihe(100).forEach(k => { const r = Math.floor(k / 10), s = k % 10; if (r <= s || weg2.has(r + 1) || weg2.has(s + 1)) return; add(kasten(X(s) + (X(r) - X(s)) * um + 3, Y(r) + (Y(s) - Y(r)) * um + 3, c - 6, c - 6, { rx: 8, fill: ORANGE, stroke: RAND, "stroke-width": 2, opacity: 1 - um * .8 })); });
  if (neu) { const k = neu - 1, st = { rx: 10, fill: "none", stroke: ZZ, "stroke-width": 6 }; add(kasten(x0 - 2, Y(k), 10 * c + 4, c, st)); add(kasten(X(k), y0 - 2, c, 10 * c + 4, st)); for (const [r, s] of [[k, 6], [6, k]]) add(el("circle", { cx: X(s) + c / 2, cy: Y(r) + c / 2, r: 15, fill: ZZ })); }
  name(svg, `Tafel mit 10 Reihen und 10 Spalten. ${i > 2 ? "21 Kästchen sind noch farbig." : weg2.size ? "Gestrichen sind die Reihen und Spalten mit " + [...weg2].join(", ") + "." : "Alle 100 Kästchen sind farbig."}`);
}
const ALLE4 = new Set([1, 2, 5, 10]);
folge($("a-tafel-1"), [
  { frage: "Streich alle Kernaufgaben. Tipp dafür alle vier Knöpfe an.", ok: "Alle Aufgaben mit 1, 2, 5 und 10 sind weg.", bau: (ziel, s) => { const { box, aus } = huelle(ziel, s.frage, '<div class="arten"></div>'), w = new Set(); [1, 2, 5, 10].forEach(v => { const b = document.createElement("button"); b.type = "button"; b.textContent = `mal ${v}`; box.querySelector(".arten").append(b); b.onclick = () => { if (w.has(v)) return; w.add(v); b.disabled = true; b.textContent = `✓ mal ${v}`; tafelBild(w, 0, 0, v); aus.className = "antwort ok"; aus.innerHTML = `<p>Weg sind Reihe ${v} und Spalte ${v}. ${v} · 7 steht in der Reihe, 7 · ${v} in der Spalte (die zwei Punkte). Es kommt dasselbe heraus.</p>`; if (w.size === 4) { const k = document.createElement("button"); k.type = "button"; k.className = "haupt"; k.textContent = "Fertig gestrichen"; k.onclick = () => s.fertig(aus); aus.append(k); } }; }); } },
  { frage: "Wie viele farbige Kästchen sind noch da?", einheit: "Kästchen", wert: 36, ok: "6 Reihen mit je 6: 6 · 6 = 36.", fehler: [[60, "4 Reihen und 4 Spalten sind weg. Du hast nur die Reihen abgezogen."], [20, "4 Reihen und 4 Spalten sind weg. Wo sie sich kreuzen, hast du doppelt abgezogen."], [96, "Es sind nicht 4 Kästchen weg, sondern 4 Reihen und 4 Spalten."], [12, "Du hast 6 + 6 gerechnet. Es sind 6 Reihen mit je 6."]], sonst: "Zähl nicht einzeln: Wie viele Reihen haben noch farbige Kästchen? Wie viele sind in jeder davon?", hilfen: ["Farbige Kästchen gibt es noch in den Reihen 3, 4, 6, 7, 8 und 9. Das sind 6 Reihen.", "In jeder davon sind 6 farbige Kästchen. 6 · 6 = 36."] },
  { frage: "Lila sind die 6 Quadratzahlen, zum Beispiel 3 · 3. Die anderen 30 Aufgaben stehen doppelt da: 3 · 4 und 4 · 3. Wie viele verschiedene Aufgaben bleiben, die Quadratzahlen mitgezählt?", einheit: "Aufgaben", wert: 21, ok: "Aus den 30 werden 15, dazu die 6 Quadratzahlen: 15 + 6 = 21. Von 100 Aufgaben bleiben also 21. Und auch zu denen kennst du jetzt Wege.", fehler: [[15, "15 ist die Hälfte von 30. Die 6 Quadratzahlen kommen noch dazu."], [18, "Du hast 36 halbiert. Die Quadratzahlen stehen aber nur einmal da."], [30, "Diese 30 stehen doppelt da. Wie viele sind es, wenn du jede nur einmal zählst?"], [24, "Zieh die 6 nicht ab. Nimm die Hälfte von 30 und zähl die 6 dazu."]], sonst: "Nimm von den 30 nur die Hälfte. Dann zähl die 6 Quadratzahlen dazu.", hilfen: ["Von 3 · 4 und 4 · 3 musst du dir nur eine merken. Die Hälfte von 30 ist 15.", "15 + 6 = 21."] }],
  { zeig: i => { if (i === 0) tafelBild(new Set()); else if (i < 3) tafelBild(ALLE4, i); else spiel($("b-tafel-1"), 2000, t => tafelBild(ALLE4, 3, t)); } });

/* Eigene Auswahl fürs Üben */
const merken = [];
(() => {
  const svg = $("b-tafel-2"), box = $("tafel-knoepfe"), aus = $("tafel-text"); { const add = neuBild(svg, 150); text(add, 360, 50, "Tipp unten eine Aufgabe an.", 36); text(add, 360, 104, "Hier siehst du dann den Weg.", 34, "t-gross"); name(svg, "Noch keine Aufgabe ausgewählt."); }
  $("tafel-alle").onclick = () => { fertigMit($("tafel-2")); zeige(jetzt + 1); };
  REST.forEach((a, i) => REST.slice(i).forEach(b => { const k = document.createElement("button"); k.type = "button"; k.textContent = `${a} · ${b}`; k.setAttribute("aria-pressed", "false"); box.append(k);
    k.onclick = () => { const j = merken.findIndex(m => m[0] === a && m[1] === b); if (j < 0) merken.push([a, b]); else merken.splice(j, 1); k.classList.toggle("an", j < 0); if (j < 0) fertigMit($("tafel-2")); k.setAttribute("aria-pressed", j < 0); if (j >= 0) { aus.textContent = `${a} · ${b} ist wieder abgewählt.`; return; } const w = weg(a, b); aus.innerHTML = `${w.tausch}${w.plan}, also ${w.rech}`; spiel(svg, 2200, t => wegBild(svg, a, b, t)); }; }));
})();

function kistenBild(i) {
  const svg = $("b-alltag-1"), add = neuBild(svg, i ? 400 : 330), d = 34; reihe(6).forEach(k => { const x = 60 + (k % 3) * 212, y = 16 + Math.floor(k / 3) * 156; add(kasten(x, y, 176, 136, { rx: 8, fill: "#c9562f", stroke: RAND, "stroke-width": 4 })); reihe(9).forEach(j => { const cx = x + 38 + (j % 3) * 50, cy = y + 28 + Math.floor(j / 3) * 40; add(el("circle", { cx, cy, r: 16, fill: "#3f7d56", stroke: RAND, "stroke-width": 2 })); add(el("circle", { cx, cy, r: 7, fill: "#e7e2d2" })); }); }); if (i) text(add, 360, 360, i > 1 ? "6 · 9 = 54 Flaschen" : "6 · 9 = ?", 42, "t-z"); name(svg, "6 Kisten von oben. In jeder stehen 9 Flaschen." + (i > 1 ? " Zusammen 54." : ""));
}
folge($("a-alltag-1"), [
  { frage: "Welche Rechnung passt?", antworten: [["6 + 9", false, "6 + 9 zählt Kisten und Flaschen zusammen. In jeder der 6 Kisten stehen aber 9 Flaschen."], ["6 · 9", true, "6 Kisten mit je 9 Flaschen, also 6 · 9."], ["9 − 6", false, "Es wird nichts weggenommen. Es sind 6 Kisten, und jede ist voll."]] },
  { frage: "Wie viele Flaschen sind es zusammen? Nimm einen Weg, der dir liegt.", einheit: "Flaschen", wert: 54, ok: "Zum Beispiel so: 5 · 9 + 9 = 45 + 9 = 54. Oder getauscht: 10 · 6 − 6 = 60 − 6 = 54.", fehler: [[15, "Du hast 6 + 9 gerechnet. Es sind 6 Kisten mit je 9."], [51, "Du hast zu 45 nur 6 dazugezählt. In der 6. Kiste stehen aber 9 Flaschen."], [45, "Das sind erst 5 Kisten. Es fehlt noch eine."], [63, "Das wären 7 Kisten. Es sind 6."], [48, "48 ist 6 · 8. In jeder Kiste stehen aber 9."], [56, "56 ist 7 · 8. Hier sind es 6 · 9."]], sonst: "Fang mit 5 Kisten an: 5 · 9 = 45. Dann kommt noch eine Kiste dazu.", hilfen: ["5 · 9 = 45. Das sind 5 Kisten.", "Die 6. Kiste hat 9 Flaschen: 45 + 9 = 54."] }], { zeig: kistenBild });

/* ---------- 8 Üben ---------- */
const SU = $("b-ueben");
const gross = l => { const add = neuBild(SU, 30 + l.length * 66); l.forEach(([t, kl = ""], i) => text(add, 360, 50 + i * 66, t, t.length > 24 ? 34 : l.length === 1 ? 56 : 42, kl)); name(SU, l.map(z => z[0]).join("; ")); };
/* Typische Irrwege bei a · b */
const irr = (a, b, dinge = "Punkten") => { const w = weg(a, b), l = [[a + b, `Du hast ${a} + ${b} gerechnet. ${a} · ${b} heißt aber: ${a} Reihen mit je ${b}.`]]; if (w) { const f = w.p * w.n + (w.q < 0 ? -1 : 1) * w.r, g = w.p * w.n; if (w.k === 1) l.push([f, `Du hast ${w.q < 0 ? "von" : "zu"} ${g} die ${w.r} ${w.q < 0 ? "abgezogen" : "dazugezählt"}. In einer Reihe liegen aber ${w.n}.`]); }
  l.push([(a - 1) * b, `${(a - 1) * b} ist ${a - 1} · ${b}. Es fehlt noch eine Reihe mit ${b}.`], [(a + 1) * b, `${(a + 1) * b} ist ${a + 1} · ${b}. Das ist eine Reihe zu viel.`], [a * (b - 1), `${a * (b - 1)} ist ${a} · ${b - 1}. In jeder Reihe liegen aber ${b}.`], [a * (b + 1), `${a * (b + 1)} ist ${a} · ${b + 1}. In jeder Reihe liegen aber ${b}.`]); return l; };
const hilf = (a, b) => { const w = weg(a, b); return [`${w.tausch}${w.plan}`, `${w.p} · ${w.n} = ${w.p * w.n} und ${w.k} · ${w.n} = ${w.k * w.n}.`, `${w.rech}.`]; };
const tipp = (a, b) => { const w = weg(a, b); return `Fang mit einer Kernaufgabe an: ${w.tausch}${w.plan}.`; };
const paar = () => { let a, b; do { a = wuerfel(REST); b = wuerfel(REST); } while (nr < 4 && [42, 56, 49, 48, 63].includes(a * b)); return [a, b]; };
const ARTEN = {
  direkt(vor) { const [a, b] = vor || paar(), w = weg(a, b); return { was: vor ? "Diese Aufgabe hast du dir ausgesucht." : "Nimm dir Zeit.", kurz: `${a} · ${b}`, zeig: (i, t) => i ? wegBild(SU, a, b, t) : gross([[`${a} · ${b} = ?`, "t-z"]]), film: 2200, frage: `Wie viel ist ${a} · ${b}?`, wert: a * b, ok: `${w.tausch}${w.plan}. Das ist ${w.rech}.`, fehler: irr(a, b), sonst: tipp(a, b), hilfen: hilf(a, b) }; },
  rueck() { const [r, n] = paar(), e = r * n; return { was: `Rückwärts: Es sind ${e} Punkte. In jeder Reihe liegen ${n}.`, kurz: `? · ${n} = ${e}`, zeig: i => gross([[`${i ? r : "?"} · ${n} = ${e}`, "t-z"]]), frage: "Wie viele Reihen sind es?", einheit: "Reihen", wert: r, ok: `${r} · ${n} = ${e}.`, fehler: [[e - n, `Du hast ${e} − ${n} gerechnet. Gesucht ist, wie oft die ${n} genommen wird.`], [r - 1, `${r - 1} · ${n} = ${(r - 1) * n}. Es fehlt noch eine Reihe.`], [r + 1, `${r + 1} · ${n} = ${(r + 1) * n}. Das ist zu viel.`], [n, n === r ? "" : `${n} Punkte liegen in jeder Reihe. Gefragt sind die Reihen.`]], sonst: v => v > 0 && v <= 12 && Number.isInteger(v) ? `${v} · ${n} = ${v * n}. Es sollen ${e} sein.` : `Fang bei 5 · ${n} = ${5 * n} an. Ist ${e} mehr oder weniger?`, hilfen: [`5 · ${n} = ${5 * n}.`, r === 5 ? "" : r > 5 ? `Von ${5 * n} bis ${e} fehlen noch ${e - 5 * n}. Das ${r === 6 ? "ist 1 Reihe" : `sind ${r - 5} Reihen`} mit ${n}.` : `${5 * n} ist zu viel, um ${5 * n - e}. Das ${r === 4 ? "ist 1 Reihe" : `sind ${5 - r} Reihen`} mit ${n}.`, `Also ${r} Reihen: ${r} · ${n} = ${e}.`] }; },
  nachbar() { const [p, r] = wuerfel([[5, 6], [10, 9], [5, 4], [2, 3]]), n = wuerfel(REST), v = r - p, g = p * n; return { was: `Du weißt: ${p} · ${n} = ${g}. Nimm das als Start.`, kurz: `${r} · ${n}`, zeig: (i, t) => i ? zwei(SU, { p: v < 0 ? r : p, q: 1, n, d: 30, art2: v < 0 ? "weg" : "voll", wort: v < 0 ? "1 Reihe weg" : "1 Reihe dazu", dx2: v < 0 ? 0 : 200 * (1 - weich(t, 300, 800)), rechts: [[`${p} · ${n} = ${g}`, v < 0 ? "" : "t-gross"], [`1 · ${n} = ${n}`, "t-klein"], [`${r} · ${n} = ${r * n}`, "t-z", weich(t, 1200, 300)]] }) : gross([[`${p} · ${n} = ${g}`, ""], [`${r} · ${n} = ?`, "t-z"]]), film: 1600, frage: `Wie viel ist ${r} · ${n}?`, wert: r * n, ok: `${g} ${v < 0 ? "−" : "+"} ${n} = ${r * n}. Eine Reihe mit ${n} ${v < 0 ? "fällt weg" : "kommt dazu"}.`, fehler: [[g + v * r, r === n ? "" : `Du hast ${r} ${v < 0 ? "abgezogen" : "dazugezählt"}. In einer Reihe liegen aber ${n}.`], [g - v * n, `Falsche Richtung: ${r} Reihen sind ${v < 0 ? "weniger" : "mehr"} als ${p}.`], [g + v, "Es geht um eine ganze Reihe, nicht um einen Punkt."]], sonst: `Eine Reihe mit ${n} ${v < 0 ? "fällt weg" : "kommt dazu"}.`, hilfen: [`${r} · ${n} hat eine Reihe ${v < 0 ? "weniger" : "mehr"} als ${p} · ${n}.`, `${g} ${v < 0 ? "−" : "+"} ${n} = ${r * n}.`] }; },
  null() { const n = zw(3, 9), [a, b] = wuerfel([[0, n], [n, 0], [1, n], [n, 1]]), e = a * b, w = a === 0 || b === 0; return { was: "Denk an Bretter mit Eiern.", kurz: `${a} · ${b}`, zeig: i => gross([[`${a} · ${b} = ${i ? e : "?"}`, "t-z"]]), frage: `Wie viel ist ${a} · ${b}?`, wert: e, ok: w ? `${a} ${a === 1 ? "Brett" : "Bretter"} mit je ${b} Eiern: Da liegt kein Ei.` : `Mal 1 bleibt die Zahl, wie sie ist.`, fehler: w ? [[n, `${a} · ${b} heißt: ${a} Bretter mit je ${b} Eiern. Wie viele Eier liegen da?`]] : [[n + 1, `Du hast ${a} + ${b} gerechnet.`], [1, `${a} · ${b} heißt: ${a === 1 ? "1 Brett" : a + " Bretter"} mit je ${b === 1 ? "1 Ei" : b + " Eiern"}.`]], sonst: "Stell dir die Bretter vor. Wie viele Eier liegen da?", hilfen: [`${a} · ${b} heißt: ${a === 1 ? "1 Brett" : a + " Bretter"} mit je ${b === 1 ? "1 Ei" : b + " Eiern"}.`, `${a} · ${b} = ${e}.`] }; },
  gross() { const [a, b] = paar(), vorn = Math.random() < .5, x = vorn ? a * 10 : a, y = vorn ? b : b * 10, k = a * b; return { was: "Eine große Aufgabe. Darin steckt eine kleine.", kurz: `${x} · ${y}`, zeig: i => gross(i ? [[`${a} · ${b} = ${k}`, ""], [`${x} · ${y} = ${k * 10}`, "t-z"]] : [[`${x} · ${y} = ?`, "t-z"]]), frage: `Wie viel ist ${x} · ${y}?`, wert: k * 10, ok: `${a} · ${b} = ${k}, und das mal 10 ist ${k * 10}.`, fehler: [[k, `${k} ist ${a} · ${b}. Hier ist eine Zahl 10-mal so groß.`], [k * 100, "Nur eine der beiden Zahlen ist 10-mal so groß, nicht beide."], [x + y, `Du hast ${x} + ${y} gerechnet.`]], sonst: v => v % 10 ? "Mal eine Zehnerzahl: Am Ende muss eine 0 stehen." : `Rechne zuerst ${a} · ${b}. Dann mal 10.`, hilfen: [`Rechne zuerst ohne die Null: ${a} · ${b}.`, `${weg(a, b).tausch}${weg(a, b).plan}. Das ist ${weg(a, b).rech}.`, `10 · ${k} = ${k * 10}.`] }; },
  alltag() { const [a, b] = paar(), [t, w] = wuerfel([[`In einem Karton sind ${b} Gläser. Du hast ${a} Kartons.`, "Gläser"], [`Eine Fahrkarte kostet ${b} €. Du kaufst ${a} Stück.`, "€"], [`Du übst ${a} Tage lang, jeden Tag ${b} Minuten.`, "Minuten"], [`Ein Regal hat ${a} Fächer. In jedes passen ${b} Bücher.`, "Bücher"]]); return { was: t, kurz: `die Aufgabe mit ${a} und ${b}`, zeig: (i, z) => i ? wegBild(SU, a, b, z) : gross([[`${w}: ?`, "t-z"]]), film: 2200, frage: w === "€" ? "Wie viel Euro kostet das zusammen?" : `Wie viele ${w} sind es zusammen?`, einheit: w, wert: a * b, ok: `${a} · ${b} = ${a * b}.`, fehler: [[a + b, `Du hast ${a} + ${b} gerechnet. Es ist aber ${a}-mal die ${b}.`]], sonst: `Es ist ${a}-mal die ${b}. ${tipp(a, b)}`, hilfen: [`Es ist ${a}-mal die ${b}, also ${a} · ${b}.`, ...hilf(a, b).slice(0, 1), `${weg(a, b).rech}.`] }; },
  doppelt() { const p = wuerfel([2, 4]), n = wuerfel(REST), g = p * n; return { was: `Du weißt: ${p} · ${n} = ${g}. Verdopple.`, kurz: `${2 * p} · ${n}`, zeig: (i, t) => i ? zwei(SU, { p, q: p, n, wort: `noch ${p}`, dy2: -(p * 34 + 14) * (1 - weich(t, 300, 900)), rechts: [[`${p} · ${n} = ${g}`, "t-gross"], [`${2 * p} · ${n} = ${2 * g}`, "t-z", weich(t, 1200, 300)]] }) : gross([[`${p} · ${n} = ${g}`, ""], [`${2 * p} · ${n} = ?`, "t-z"]]), film: 1600, frage: `Wie viel ist ${2 * p} · ${n}?`, wert: 2 * g, ok: `Doppelt so viele Reihen: ${g} + ${g} = ${2 * g}.`, fehler: [[g + p, `Du hast ${p} dazugezählt. Es kommen aber ${p} ganze Reihen dazu.`], [g + n, `Du hast nur eine Reihe dazugezählt. Es kommen ${p} dazu.`], [g + 2, "Verdoppeln heißt nicht 2 dazu, sondern noch einmal dasselbe."]], sonst: `Rechne ${g} + ${g}.`, hilfen: [`${2 * p} Reihen sind doppelt so viele wie ${p} Reihen.`, `${g} + ${g} = ${2 * g}.`] }; }
};
const PLAN = ["direkt", "rueck", "nachbar", "null", "direkt", "gross", "alltag", "doppelt"], wieder = [], gehabt = new Set();
let richtig = 0, nr = 0, akt = null, soll = 0;
function naechste() {
  const i = wieder.findIndex(a => a !== akt); if (i >= 0) return Object.assign(wieder.splice(i, 1)[0], { nochmal: true });
  const m = merken.find(([a, b]) => !gehabt.has(a * 100 + b)); if (m) { gehabt.add(m[0] * 100 + m[1]); return ARTEN.direkt(Math.random() < .5 ? m : [m[1], m[0]]); }
  let a; do a = ARTEN[PLAN[nr] || wuerfel(PLAN)](); while (akt && a.kurz === akt.kurz); return a;
}
const standWieder = () => { const l = wieder.map(a => a.kurz); $("ueb-wieder").hidden = !l.length; $("ueb-wieder").textContent = "Kommt noch einmal: " + l.join(", "); };
function ueben() {
  const a = naechste(); akt = a; nr++; still(SU); $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = (a.nochmal ? "Diese kennst du schon von vorhin. " : "") + (a.nochmal && a.was.startsWith("Diese") ? "" : a.was); standWieder();
  const alt = $("a-ueben"); alt.replaceWith(alt.cloneNode(false)); soll = a.wert;
  folge($("a-ueben"), [{ frage: a.frage, einheit: a.einheit || "", wert: a.wert, ok: a.ok, fehler: a.fehler.filter(f => f[1]), sonst: a.sonst, hilfen: a.hilfen.filter(Boolean) }], { offen: true, zeig: i => { if (!i) a.zeig(0); else a.film ? spiel(SU, a.film, t => a.zeig(1, t)) : a.zeig(1); }, dann: (verraten, daneben) => {
    if ((verraten || daneben) && (a.mal = (a.mal || 0) + 1) < 4) { wieder.push(a); standWieder(); } // höchstens dreimal, sonst hört es nie auf
    if (!verraten) richtig++; const st = `${richtig} von 3 Aufgaben richtig.`;
    $("ueb-stand").textContent = verraten ? `Diese stand schon in der Hilfe. ${wieder.includes(a) ? "Sie kommt noch einmal. " : ""}${richtig} von 3 Aufgaben richtig.` : richtig >= 3 && wieder.length ? `${richtig} richtig. Was nicht gleich geklappt hat, kommt noch einmal dran.` : richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : st; if (richtig >= 3 && !wieder.length) fertigMit($("ueben")); if (richtig < 3 || wieder.length) $("ueb-neu").classList.add("haupt"); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 9 Erwisch ihn ---------- */
function koerbe(svg, i, t = 9e3) {
  const add = neuBild(svg, 362); reihe(6).forEach(k => { const x = 130 + (k % 3) * 230, y = 148 + Math.floor(k / 3) * 128, u = i === 2 ? weich(t, 200 + k * 380, 300) : 0; gruppe(add, [-44, 0, 44].map(d => kueken(x + d, y - 26, { s: 1.5 })).join("")); add(el("path", { d: `M${x - 84} ${y - 40}H${x + 84}L${x + 66} ${y + 20}H${x - 66}Z`, fill: "#b98a4e", stroke: RAND, "stroke-width": 4, "stroke-linejoin": "round" })); const e = text(add, x, y - 9, "7 Küken", 34); e.style.fill = "#24221f"; e.style.stroke = "none"; if (i === 2) sicht(text(add, x + 80, y - 66, (k + 1) * 7, 34, k === 5 ? "t-z" : ""), u); });
  text(add, 360, 332, i === 0 ? "6 Körbe mit je 7 Küken" : i === 1 ? "6 · 7 = ?" : "6 · 7 = 42", 40, i ? "t-z" : ""); name(svg, "6 Körbe, in jedem sitzen 7 Küken." + (i === 2 ? " Zusammen 42." : ""));
}
koerbe($("b-erwisch-1"), 0);
erwisch([["6 Körbe mit je 7 Küken, also rechne ich 6 · 7.", "Diese Zeile stimmt. 6-mal die 7."], ["In 5 Körben sitzen 5 · 7 = 35 Küken.", "Diese Zeile stimmt. Die Hälfte von 70 ist 35."], ["Zu 35 kommt noch ein Korb dazu.", "Diese Zeile stimmt. Aus 5 Körben werden 6."], ["Mit dem 6. Korb sind es 35 + 6 = 41 Küken.", null], ["In den 6 Körben sitzen zusammen 41 Küken.", "Das ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 4: "Mit dem 6. Korb kommen 7 Küken dazu: 35 + 7.", 5: "" }, tipp: "Wie viele Küken sitzen in dem Korb, der dazukommt?", ok: "Er hat 6 dazugezählt. 6 ist aber die Zahl der Körbe. In dem Korb, der dazukommt, sitzen 7 Küken." });
folge($("a-erwisch-2"), [{ frage: "Wie viel ist 6 · 7 wirklich?", einheit: "Küken", wert: 42, ok: "35 + 7 = 42.", fehler: [[41, "Das sagt der Professor. In dem Korb, der dazukommt, sitzen aber 7 Küken, nicht 6."], [35, "Das sind erst 5 Körbe. Es fehlt noch einer."], [13, "Du hast 6 + 7 gerechnet. Es sind 6 Körbe mit je 7."], [49, "49 ist 7 · 7. Das ist ein Korb zu viel."], [48, "48 ist 6 · 8. In jedem Korb sitzen 7."], [36, "36 ist 6 · 6. In jedem Korb sitzen 7."]], sonst: "5 Körbe sind 35 Küken. Wie viele kommen mit dem 6. Korb dazu?", hilfen: ["5 · 7 = 35.", "Im 6. Korb sitzen 7 Küken: 35 + 7 = 42."] }], { zeig: i => i ? spiel($("b-erwisch-2"), 2700, t => koerbe($("b-erwisch-2"), 2, t)) : koerbe($("b-erwisch-2"), 1) });

/* ---------- 10 Schluss: Jedes Küken bekommt einen Napf ---------- */
const NX = 34, NY = 62, NW = 50, NH = 49, NAPF = i => [NX + (i % 8 + .5) * NW, NY + (Math.floor(i / 8) + 1) * NH - 4], FEHLT = 29;
const napf = (x, y, ring = false) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${ring ? '<circle cx="0" cy="-8" r="23" fill="none" stroke="#8a1660" stroke-width="4"/>' : ""}<path d="M-14-9H14Q11 0 0 0Q-11 0-14-9Z" fill="#4f86b8" stroke="#24405c" stroke-width="1.8"/><ellipse cx="0" cy="-9" rx="14" ry="4" fill="#e9c46a" stroke="#24405c" stroke-width="1.8"/></g>`;
function hof(svg, { t = 9e3, prof = null, ring = false }) {
  svg.setAttribute("viewBox", "0 0 720 420"); svg.replaceChildren(); svg.classList.add("hell"); const add = e => (svg.append(e), e); add(kasten(0, 0, 720, 420, { fill: "#a9d08a" })); add(kasten(0, 0, 720, 26, { fill: "#cdeafc" })); add(linie([0, 26], [720, 26], { stroke: "#6d8f55", "stroke-width": 4 }));
  let s = ""; reihe(56).forEach(i => { const [x, y] = NAPF(i), r = Math.floor(i / 8), v = r === 6 ? weich(t, 200, 900) : 1, st = 1100 + (i * 23 % 56) * 26, u = kleinst((t - st) / 1100, 0, 1), dx = (1 - u) * (740 - x + i % 5 * 12); if (i !== FEHLT && u > 0) s += kueken(x + 15 + dx, y - 5, { schritt: u < 1 ? t / 50 : 0, s: .95 }); s += napf(x + (1 - v) * -480, y, ring && i === FEHLT); }); 
  if (prof) { const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(596 392) scale(1.250)` })); g.innerHTML = profBild(prof); gruppe(add, kueken(600, 212, { s: 1.15 })); } gruppe(add, s);
}
function napfFrage() {
  const svg = $("b-ende"), add = neuBild(svg, 420); let s = ""; reihe(56).forEach(i => { const x = 196 + (i % 8 + .5) * 48, y = 84 + (Math.floor(i / 8) + 1) * 46 - 8; s += i < 48 ? napf(x, y) : `<circle cx="${x}" cy="${y - 7}" r="15" fill="none" stroke="${ZZ}" stroke-width="3" stroke-dasharray="5 5"/>`; }); gruppe(add, s);
  spanne(add, 200, 576, 60, "je 8"); hoch(add, 92, 352, 170, "6 Reihen"); hoch(add, 370, 402, 170, "fehlt: ?", { kl: "t-z", farbe: ZZ }); text(add, 648, 220, "48 da", 36); name(svg, "6 Reihen mit je 8 Näpfen stehen da, das sind 48. Die siebte Reihe fehlt.");
}
async function szeneNaepfe() {
  const svg = $("b-ende"), blase = $("blase-ende"), lauf = (laeufe.get(svg) || 0) + 1; laeufe.set(svg, lauf); const alt = () => laeufe.get(svg) !== lauf || !svg.getBoundingClientRect().height, zeit = zeitlauf(alt), sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = !profAn; blase.style.setProperty("--sp", "82%"); }, P = p => profAn ? p : null;
  svg.closest(".rahmen").classList.add("klebt"); name(svg, "7 Reihen mit je 8 Näpfen. An 55 Näpfen steht ein Küken, einer ist frei. Professor Daumen sucht das letzte Küken. Es sitzt auf seinem Kopf.");
  if (!ruhig) { await warte(600); if (alt()) return; await zeit(3900, u => hof(svg, { t: u * 3900, prof: P("steht") })); if (alt()) return; hof(svg, { ring: true, prof: P("erschrickt") }); sag("„Ein Napf ist frei. Also sind es 55. Wo ist Nummer 56?“"); await warte(2600); if (alt()) return; }
  sag("„Ein Napf ist frei. Also sind es 55. Wo ist Nummer 56?“"); hof(svg, { ring: true, prof: P("verlegen") });
}
folge($("a-ende"), [
  { frage: "Wie viele Näpfe braucht er für alle Küken?", einheit: "Näpfe", wert: 56, ok: "7 · 8 = 56, zum Beispiel als 5 · 8 + 2 · 8 = 40 + 16.", fehler: [[48, "48 ist 6 · 8. Du hast eine Reihe vergessen."], [54, "54 ist 6 · 9. Hier sind es 7 Reihen mit je 8. Rechne 5 · 8 + 2 · 8."], [64, "64 ist 8 · 8. Das ist eine Reihe zu viel."], [49, "49 ist 7 · 7. In jeder Reihe liegen aber 8."], [15, "Du hast 7 + 8 gerechnet. Es sind 7 Reihen mit je 8."], [43, "Bis 43 hat der Professor gezählt. Dann schlüpften die Küken. Rechne lieber: 7 · 8."], [47, "Du hast zu 40 nur 7 dazugezählt. Es fehlen noch 2 Reihen mit je 8."]], sonst: "Zerleg die 7 Reihen in 5 Reihen und 2 Reihen.", hilfen: ["5 · 8 = 40.", "2 · 8 = 16.", "40 + 16 = 56."] },
  { frage: "Der Professor hat erst 6 Reihen mit je 8 Näpfen hingestellt. Wie viele Näpfe fehlen noch?", einheit: "Näpfe", wert: 8, ok: "6 · 8 = 48. Bis 56 fehlt eine ganze Reihe, also 8 Näpfe.", fehler: [[1, "Eine Reihe fehlt. Gefragt sind die Näpfe in dieser Reihe."], [7, "7 Reihen sollen es werden. Wie viele Näpfe stehen in einer Reihe?"], [48, "48 stehen schon da. Wie viele fehlen bis 56?"], [6, "6 Reihen stehen da. Wie viele Näpfe hat die Reihe, die fehlt?"]], sonst: "Es fehlt eine Reihe. Wie viele Näpfe stehen in jeder Reihe?", hilfen: ["7 Reihen sollen es sein, 6 stehen da. Es fehlt eine Reihe.", "In jeder Reihe stehen 8 Näpfe. 56 − 48 = 8."] }],
  { zeig: i => { $("ende-titel").textContent = i ? "Wie viele Näpfe fehlen noch?" : "Wie viele Näpfe braucht der Professor?"; if (i === 0) kuekenFrage($("b-ende"), -1, "Näpfe"); if (i === 1) napfFrage(); if (i === 2) { $("schluss").hidden = false; szeneNaepfe(); } } });

/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-eins-null", { gesicht: "stolz", satz: "„Null Eier. Die habe ich auf Anhieb richtig gezählt.“" });
nachAntwort("a-tafel-1", { gesicht: "erschrocken", satz: "„Nur 21? Ich lerne seit Jahren alle 100.“" });
nachAntwort("a-erwisch-2", { gesicht: "verlegen", seite: "links", satz: "„42. Darum hatte ein Küken keinen Platz.“" });
starten();

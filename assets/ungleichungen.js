"use strict";
/* Lektion Ungleichungen. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js. Bausteine wie in geteilt.js.
   Farben: Blau = Lösungen auf dem Zahlenstrahl, Orange = was man auf beiden Seiten tut, Lila = gesucht, Rot = die Grenze am Aufzug. */
const GR = "var(--gross)", KL = "var(--klein)", ZZ = "var(--z)", LEISE = "var(--leise)", GUT = "var(--gut)", TX = "var(--text)", RAND = "#3b2c21", ROT = "#c22a22";
const reihe = n => Array.from({ length: n }, (_, i) => i), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), kleinst = (v, a, b) => Math.min(Math.max(v, a), b);
const neuBild = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const text = (add, x, y, t, px = 36, kl = "", anker = "middle") => add(gr(schrift([x, y], t, kl, anker), px));
const sicht = (e, u) => { e.setAttribute("opacity", u); return e; };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 7);
const still = svg => { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove(); };
const name = (svg, t) => svg.setAttribute("aria-label", t);
/* Ungleichungen nicht umbrechen */
const FEST = "\u00a0", festMachen = t => t.replace(/(?<= )([+−·:=≈<>≤≥]) (?=[\dx(?−{…])/g, "$1" + FEST).replace(/([\dx)?L]) (?=[+−·:=<>≤≥][ \u00a0])/g, "$1" + FEST).replace(/\{x \| (?=[x…])/g, "{x\u00a0|\u00a0").replace(/(\d) (?=kg|€|GB|cm|m\b)/g, "$1" + FEST);
function festIn(e) {
  if (e.nodeType === 3) { if (e.parentNode && !e.parentNode.closest?.("svg")) { const t = festMachen(e.data); if (t !== e.data && t.length < 500) e.data = t; } return; }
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
  zahlen.forEach(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = zahl(n); b.setAttribute("aria-pressed", "false"); box.querySelector(".zahlen").append(b);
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
/* ---------- Ungleichungen lesen und prüfen ---------- */
const DREH = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" }, STRICH = { "<": "≤", ">": "≥", "≤": "<", "≥": ">" }, rechtsVon = z => z === ">" || z === "≥", mitRand = z => z === "≤" || z === "≥";
const wahr = (a, z, b) => z === "<" ? a < b : z === ">" ? a > b : z === "≤" ? a <= b : a >= b;
const WORT = { "<": "kleiner als", ">": "größer als", "≤": "kleiner oder gleich", "≥": "größer oder gleich" };
/* „x ≥ −4“, „-4<=x“, „x>=-4“ → { z, w } mit x links. „zahl“: nur eine Zahl. null: nicht lesbar */
function liesUngl(t) {
  const s = t.toLowerCase().replace(/\s/g, "").replace(/[−–—]/g, "-").replace(/>=|=>/g, "≥").replace(/<=|=</g, "≤").replace(/×/g, "x"), m = s.match(/^(.+?)([<>≤≥=])(.+)$/);
  if (!m) return isNaN(lies(s)) ? null : "zahl"; const [, a, z, b] = m;
  if (a === "x" && !isNaN(lies(b))) return { z, w: lies(b) }; if (b === "x" && !isNaN(lies(a))) return { z: DREH[z] || z, w: lies(a) }; return null;
}
let probeU = null; const KENNZAHL = 918273; // nur für tools/pruefen.mjs: Das Werkzeug kann nur Zahlen eintippen
/* Ungleichung eintippen. s: { frage, loes: { z, w }, ok, dreh, rand, fehler: [[w, Text]], sonst, hilfen, fertig } */
function unglFrage(ziel, s) {
  const { box, aus, sag } = huelle(ziel, s.frage, `<form class="eingabe ungl"><div class="tasten" role="group" aria-label="Zeichen einfügen"></div><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Deine Ungleichung">${PRUEFEN.replace('type="button" ', "")}${HILFE}</form>`), feld = box.querySelector("input"), h = box.querySelector(".hilfe"), stufe = hilfeKnopf(h, aus, s.hilfen), L = s.loes; let daneben = 0;
  for (const [t, was] of [["x", "x"], ["<", "kleiner als"], ["≤", "kleiner oder gleich"], [">", "größer als"], ["≥", "größer oder gleich"], ["−", "Minus"]]) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.setAttribute("aria-label", was); box.querySelector(".tasten").append(b);
    b.onclick = () => { if (feld.readOnly) return; const a = feld.selectionStart ?? feld.value.length, e = feld.selectionEnd ?? a; feld.setRangeText(/[x−]/.test(t) ? t : ` ${t} `, a, e, "end"); feld.focus(); }; }
  box.querySelector("form").onsubmit = ev => { ev.preventDefault(); if (box.classList.contains("geloest")) return; if (probeU !== null && feld.value === String(KENNZAHL)) { feld.value = probeU; probeU = null; }
    const n = liesUngl(feld.value), nein = t => { daneben++; sag(false, t); if (daneben >= 2 && stufe() < s.hilfen.length) { aus.insertAdjacentHTML("beforeend", "<p><strong>„Hilf mir“ geht es Schritt für Schritt mit dir durch.</strong></p>"); } feld.select(); };
    if (n === null) return nein("Tipp x, dann das Zeichen und dann eine Zahl ein. Zum Beispiel: x > 70."); if (n === "zahl") return nein("Das ist erst die Zahl. Schreib auch x und das Zeichen davor.");
    if (n.z === "=") return nein("Mit = hätte x nur einen einzigen Wert. Eine Ungleichung hat meistens viele Lösungen. Welches Zeichen gehört hin?");
    if (nahe(n.w, L.w, 1e-6)) { if (n.z === L.z) { box.classList.add("geloest"); feld.readOnly = true; for (const b of [h, box.querySelector(".haupt"), box.querySelector(".tasten")]) b.hidden = true; sag(true, s.ok); return s.fertig(aus, stufe()); }
      return nein(rechtsVon(n.z) === rechtsVon(L.z) ? s.rand || `Die Zahl ${zahl(L.w)} und die Richtung stimmen. Setz jetzt ${zahl(L.w)} für x ein. Stimmt die Ungleichung vom Anfang dann? Davon hängt ab, ob ein Strich unter das Zeichen gehört.` : s.dreh || `Die Zahl ${zahl(L.w)} stimmt. Setz eine Zahl ein, die nach deiner Lösung passt. Stimmt die Ungleichung vom Anfang dann?`); }
    const f = (s.fehler || []).find(([w]) => nahe(w, n.w, 1e-6)); nein(f ? f[1] : s.sonst); };
}

/* ---------- Zahlenstrahl ---------- */
/* Gerader Strahl mit Zahlen. Gibt X(v) zurück: die Stelle der Zahl v im Bild */
function strahl(add, { von = -6, bis = 6, y = 90, px = 31, x0 = 46, x1 = 668, drueber = false } = {}) {
  const X = v => x0 + (v - von) * (x1 - x0) / (bis - von), s = { stroke: TX, "stroke-width": 3 };
  add(linie([12, y], [702, y], s)); add(el("path", { d: `M693 ${y - 9}L706 ${y}L693 ${y + 9}`, fill: "none", ...s, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  for (let v = von; v <= bis; v++) { add(linie([X(v), y - 10], [X(v), y + 10], { ...s, "stroke-width": 2.5 })); text(add, X(v) - (v < 0 ? 6 : 0), y + (drueber ? -34 : 40), zahl(v), px); } return X;
}
/* Lösungen färben: dick bis zum Rand vom Bild, mit Pfeil. u: wie weit schon gefärbt ist */
function faerben(add, X, { z, w }, y = 90, u = 1, farbe = GR) {
  const r = rechtsVon(z), a = X(w), e = r ? 706 : 10, b = a + (e - (r ? 12 : -12) - a) * u;
  if (u > 0) add(linie([a, y], [b, y], { stroke: farbe, "stroke-width": 13, "stroke-linecap": "butt" }));
  if (u === 1) add(el("path", { d: r ? `M${e - 16} ${y - 17}L${e + 8} ${y}L${e - 16} ${y + 17}Z` : `M${e + 16} ${y - 17}L${e - 8} ${y}L${e + 16} ${y + 17}Z`, fill: farbe }));
  return rand(add, a, y, mitRand(z), farbe);
}
const rand = (add, x, y, voll, farbe = GR) => add(el("circle", { cx: x, cy: y, r: 13, fill: voll ? farbe : "var(--papier)", stroke: farbe, "stroke-width": 5 }));
const zeichenAn = (add, x, y, gut) => { const e = text(add, x, y, gut ? "✓" : "✗", 40); e.style.fill = gut ? GUT : ZZ; return e; };
const sagt = ({ z, w }) => `x ${z} ${zahl(w)}`, beschreibt = ({ z, w }) => `Zahlenstrahl. ${rechtsVon(z) ? "Rechts" : "Links"} von ${zahl(w)} ist gefärbt, der Punkt bei ${zahl(w)} ist ${mitRand(z) ? "voll" : "leer"}.`;
/* Oben die Ungleichung(en), darunter der Zahlenstrahl mit der Lösung */
function loesBild(svg, oben, l, u = 1, opt = {}) {
  const y = 34 + oben.length * 62 + 34, add = neuBild(svg, y + 66); oben.forEach(([t, kl = "", v = 1], i) => sicht(text(add, 360, 44 + i * 62, t, 48, kl), v)); const X = strahl(add, { y, ...opt });
  if (l && u > 0) faerben(add, X, l, y, u); name(svg, oben.map(o => o[0]).join("; ") + ". " + (l ? beschreibt(l) : "Ein leerer Zahlenstrahl.")); return { add, X, y };
}
const loesSpiel = (svg, oben, l, opt) => spiel(svg, 1700, t => loesBild(svg, oben, l, weich(t, 400, 1100), opt));

/* Zahlenstrahl selbst färben: Punkt ziehen, Punkt umschalten, Seite wählen. s: { svg, loes, voll (am Anfang), oben, hilfen } */
function strahlBau(ziel, s) {
  const svg = s.svg, L = s.loes, { box, aus, sag } = huelle(ziel, s.frage, `<div class="stellen"><button type="button" data-n="-1">◀ Punkt</button><button type="button" data-n="1">Punkt ▶</button><button type="button" data-n="um"></button><button type="button" data-n="li">links färben</button><button type="button" data-n="re">rechts färben</button></div><div class="fuss-knoepfe">${PRUEFEN}${HILFE}</div>`), stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen);
  still(svg); let p = 0, voll = s.voll, seite = 0; const y = 130, add = neuBild(svg, 200), G = add(el("g")), griff = add(el("circle", { r: 40, cy: y, class: "griff", fill: "transparent", tabindex: 0, role: "button" })), K = n => box.querySelector(`[data-n="${n}"]`); let X;
  const mal = () => { G.replaceChildren(); const a = e => (G.append(e), e); text(a, 360, 40, s.oben, 48); X = strahl(a, { y }); if (seite) faerben(a, X, { z: seite > 0 ? ">" : "<", w: p }, y); rand(a, X(p), y, voll, seite ? GR : ZZ); a(el("circle", { cx: X(p), cy: y, r: 27, fill: "none", stroke: ZZ, "stroke-width": 3, "stroke-dasharray": "6 6" }));
    griff.setAttribute("cx", X(p)); griff.setAttribute("aria-label", `Punkt bei ${zahl(p)}, ${voll ? "voll" : "leer"}. Pfeiltasten verschieben, Eingabe schaltet um.`); K("um").innerHTML = `<i class="pkt${voll ? "" : " voll"}"></i> ${voll ? "leer machen" : "voll machen"}`; K("li").setAttribute("aria-pressed", seite < 0); K("re").setAttribute("aria-pressed", seite > 0); name(svg, `Zahlenstrahl von −6 bis 6. Der Punkt steht bei ${zahl(p)} und ist ${voll ? "voll" : "leer"}. ${seite ? (seite > 0 ? "Rechts" : "Links") + " davon ist gefärbt." : "Noch ist nichts gefärbt."}`); };
  const zu = () => box.classList.contains("geloest"), tu = f => { if (zu()) return; f(); if (aus.innerHTML) { aus.className = "antwort"; aus.innerHTML = ""; } mal(); }, setz = v => tu(() => { p = kleinst(v, -6, 6); }), um = () => tu(() => { voll = !voll; });
  const wo = ev => { const r = svg.getBoundingClientRect(); return -6 + ((ev.clientX - r.left) * 720 / r.width - 46) * 12 / 622; }; let zug = null;
  griff.onpointerdown = ev => { ev.preventDefault(); griff.setPointerCapture(ev.pointerId); zug = { x: ev.clientX, weit: false }; };
  griff.onpointermove = ev => { if (!zug) return; if (Math.abs(ev.clientX - zug.x) > 6) zug.weit = true; if (zug.weit) { const v = kleinst(Math.round(wo(ev)), -6, 6); if (v !== p) setz(v); } };
  griff.onpointerup = () => { if (zug && !zug.weit) um(); zug = null; }; griff.onpointercancel = () => { zug = null; };
  griff.onkeydown = ev => { const d = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]; if (d) { ev.preventDefault(); setz(p + d); } else if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); um(); } };
  svg.onclick = ev => { if (ev.target !== griff) { const v = wo(ev); tu(() => { seite = v > p ? 1 : -1; }); } };
  K(-1).onclick = () => setz(p - 1); K(1).onclick = () => setz(p + 1); K("um").onclick = um; K("li").onclick = () => tu(() => { seite = -1; }); K("re").onclick = () => tu(() => { seite = 1; });
  box.querySelector(".haupt").onclick = () => { if (zu()) return; const T = v => s.oben.replace("x", zahl(v));
    if (p !== L.w) return sag(false, `Der Punkt steht bei ${zahl(p)}. Er gehört an die Zahl, die in der Ungleichung steht. Dort ist die Grenze.`);
    if (!seite) return sag(false, "Der Punkt steht richtig. Färb jetzt die Seite, auf der die Lösungen liegen.");
    if ((seite > 0) !== rechtsVon(L.z)) return sag(false, `Nimm eine Zahl von der gefärbten Seite und setz sie ein: ${T(p + 2 * seite)}. Stimmt das?`);
    if (voll !== mitRand(L.z)) return sag(false, `Der Ort und die Seite stimmen. Setz jetzt die Grenzzahl ein: ${T(p)}. ${voll ? "Das stimmt nicht. Gehört die Zahl dann dazu?" : "Das stimmt, denn beide Seiten sind gleich. Gehört die Zahl dann dazu?"}`);
    box.classList.add("geloest"); box.querySelector(".fuss-knoepfe").hidden = box.querySelector(".stellen").hidden = true; griff.remove(); svg.onclick = null; sag(true, s.ok); s.fertig(aus, stufe()); };
  mal();
}

/* ---------- Der Aufzug ----------
   Rechts die Kabine mit der Waage darüber, links der Stapel. Boden bei y = 400. 12 Kisten zu je 25 kg, der Professor wiegt 75 kg. */
const BODEN = 400, KB = 50, KH = 42, VOR = 262, DRIN = 428;
const vomStapel = (k, h = 4) => [16 + (2 - k % 3) * KB, BODEN - (h - Math.floor(k / 3)) * KH], imAufzug = k => [642 - Math.floor(k / 3) * KB, BODEN - (k % 3 + 1) * KH];
const kiste = (x, y, b = 48, h = 41) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" stroke="${RAND}" stroke-width="2"><rect width="${b}" height="${h}" fill="#d9ae72"/><path d="M0 ${h * .3}H${b}M0 ${h * .7}H${b}" stroke="#a87f48"/><rect width="${b}" height="${h}" fill="none"/></g>`;
const gruppe2 = (add, html, attr = {}) => { const g = add(el("g", attr)); g.innerHTML = html; return g; };
const figur2 = (add, x, y, s, wie, rechts) => gruppe2(add, profBild(wie), { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${rechts ? -s : s} ${s})`, "stroke-linecap": "round", "stroke-linejoin": "round" });
/* Waage: Balken bis zur roten Marke bei 300 kg. lampe: 1 gut, -1 zu schwer, 0 aus */
function waage(add, kg, { x = 384, y = 78, lampe = 0, unten = "", kl = "" } = {}) {
  add(kasten(x - 18, y - 60, 340, 124, { rx: 10, fill: "#f7f3ea", stroke: RAND, "stroke-width": 3 })); text(add, x + 152, y - 32, "höchstens 300 kg", 32);
  add(kasten(x, y, 270, 24, { fill: "#fff", stroke: RAND, "stroke-width": 2.5 })); add(kasten(x + 1, y + 1.5, Math.max(kleinst(kg, 0, 385) * .7 - 1, 0), 21, { fill: kg > 300 ? ROT : "#3b78b5" })); add(linie([x + 210, y - 9], [x + 210, y + 33], { stroke: ROT, "stroke-width": 7 }));
  add(el("circle", { cx: x + 296, cy: y + 12, r: 17, fill: lampe > 0 ? "#2f9c57" : lampe < 0 ? ROT : "#cfc9bd", stroke: RAND, "stroke-width": 2.5 })); if (lampe) add(el("path", { d: lampe > 0 ? `M${x + 288} ${y + 12}l6 7l11-13` : `M${x + 289} ${y + 5}l14 14m0-14l-14 14`, fill: "none", stroke: "#fff", "stroke-width": 4, "stroke-linecap": "round" }));
  if (unten) text(add, x + 135, y + 46, unten, 32, kl);
}
/* Denkblase ohne Worte: Er und wie viele Kisten zusammen reichen genau bis zur roten Marke? */
function denkblase(add, u) {
  if (u <= 0) return; const g = add(el("g", { opacity: u })), a = e => (g.append(e), e), K = [[64, 62, 46], [130, 48, 40], [200, 50, 42], [272, 58, 46], [292, 112, 44], [226, 138, 40], [150, 142, 38], [76, 128, 46]];
  for (const [f, w] of [[RAND, 4], ["#fff", 0]]) { K.forEach(([x, y, r]) => a(el("circle", { cx: x, cy: y, r: r + w, fill: f }))); a(kasten(60, 40, 220, 110, { fill: f })); }
  [[246, 192, 9], [254, 211, 6]].forEach(([x, y, r]) => a(el("circle", { cx: x, cy: y, r, fill: "#fff", stroke: RAND, "stroke-width": 3 })));
  figur2(a, 68, 154, .72, "steht", true); text(a, 119, 112, "+", 44); gruppe2(a, kiste(142, 104, 56, 48)); text(a, 170, 72, "?", 58, "t-z");
  a(el("path", { d: "M212 104H242M232 93l11 11l-11 11", fill: "none", stroke: RAND, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  a(kasten(264, 36, 30, 118, { fill: "#fff", stroke: RAND, "stroke-width": 3 })); a(kasten(265.5, 68, 27, 84.5, { fill: "#3b78b5" })); a(linie([254, 68], [304, 68], { stroke: ROT, "stroke-width": 7 }));
}
/* da(k): 0 = Kiste k liegt im Stapel, 1 = im Aufzug, dazwischen fliegt sie. prof: { x, wie, rechts }. tuer, fahrt: 0 bis 1 */
function aufzug(svg, { n = 12, da = () => 0, prof = null, tuer = 0, fahrt = 0, kg = null, lampe = 0, tief = 0, blase = 0, unten = "", kl = "", masse = true, links = [], stapel = true, viele = false, fliege = null } = {}) {
  svg.setAttribute("viewBox", "0 0 720 456"); svg.replaceChildren(); svg.classList.add("hell"); const add = e => (svg.append(e), e);
  add(kasten(0, 0, 720, 456, { fill: "#e3ebf0" })); add(kasten(0, BODEN, 720, 56, { fill: "#cbb694" })); add(linie([0, BODEN], [720, BODEN], { stroke: "#927a5e", "stroke-width": 4 }));
  add(kasten(366, 146, 340, 254, { fill: "#6b6f78", stroke: RAND, "stroke-width": 3 })); const innen = add(el("g", { transform: `translate(0 ${tief})` })), rein = e => (innen.append(e), e);
  rein(kasten(376, 154, 320, 246, { fill: "#f2e3b8" })); const L = reihe(n).map(da), liegen = L.filter(u => u >= 1).length;
  if (!fahrt) gruppe2(rein, L.map((u, k) => u >= 1 ? kiste(...imAufzug(k)) : "").join("")); const drin = prof && prof.x > 360 && tuer < 1; if (drin) figur2(rein, prof.x, BODEN, 1.22, prof.wie, prof.rechts);
  if (tief) add(kasten(366, BODEN + 1, 340, tief + 2, { fill: "#6b6f78" }));
  if (tuer > 0) for (const s of [0, 1]) { const b = 160 * tuer, x = s ? 696 - b : 376; add(kasten(x, 152, b, 248, { fill: "#a9b4bd", stroke: RAND, "stroke-width": 2.5 })); if (tuer > .8) { const fx = s ? x + 34 : x + b - 74; add(kasten(fx, 186, 40, 110, { fill: "#2f3338", stroke: RAND, "stroke-width": 2.5 })); if (fahrt < 1) add(kasten(fx + 2, 188, 36, 106 * (1 - fahrt), { fill: "#f2e3b8" })); } }
  if (fahrt > 0) { add(el("path", { d: `M536 ${330 - 16 * (fahrt % 1)}l-26 30h52z`, fill: "#2f9c57", stroke: RAND, "stroke-width": 2.5 })); }
  waage(add, kg ?? 25 * liegen + (drin ? 75 : 0), { lampe, unten, kl });
  const vom = k => vomStapel(k, viele ? 5 : 4); if (stapel) gruppe2(add, (viele ? reihe(6).map(k => kiste(16 - KB, BODEN - (k + 1) * KH)).join("") : "") + reihe(viele ? 15 : 12).reverse().map(k => (L[k] ?? 0) <= 0 ? kiste(...vom(k)) : "").join("")); // viele: Der Stapel geht links aus dem Bild
  gruppe2(add, L.map((u, k) => u > 0 && u < 1 ? kiste(misch(vom(k), imAufzug(k), u)[0], misch(vom(k), imAufzug(k), u)[1] - 60 * Math.sin(Math.PI * u)) : "").join(""));
  if (prof && !drin && prof.x <= 360) figur2(add, prof.x, BODEN, 1.22, prof.wie, prof.rechts);
  if (masse) { if (stapel && L.some(u => u <= 0)) text(add, viele === "frage" ? 174 : 90, 430, viele === "frage" ? "viele Kisten, je 25 kg" : "je 25 kg", 32); else if (liegen && tuer < 1) text(add, 600, 430, "je 25 kg", 32); if (prof && tuer < 1 || prof && prof.x < 360) text(add, prof.x, 430, "75 kg", 32); }
  links.forEach(([t, k = "", u = 1], i) => sicht(text(add, 180, 132 + i * 52, t, 34, k), u));
  if (fliege) gruppe2(add, `<g transform="translate(${fliege[0]} ${fliege[1]})"><ellipse cx="-6" cy="-7" rx="9" ry="5" fill="#dfe9f2" stroke="${RAND}" stroke-width="1.5" transform="rotate(30 -6 -7)"/><ellipse cx="6" cy="-7" rx="9" ry="5" fill="#dfe9f2" stroke="${RAND}" stroke-width="1.5" transform="rotate(-30 6 -7)"/><ellipse rx="8" ry="6" fill="#26221f"/></g>`);
  denkblase(add, blase);
}
const WIRFT = u => ["steht", { arm: [40 + 70 * u, 70 + 70 * u, 1.1], gesicht: "freundlich" }];
async function szeneAufzug(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; }, zeit = zeitlauf(alt), voll = () => 1, letzt = "„Beim nächsten Mal will ich mitfahren.“";
  blase.hidden = true; ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen steht mit 12 Kisten vor einem Aufzug. Er überlegt, wie viele Kisten er mitnehmen kann. Dann lädt er alle 12 ein, die Waage im Aufzug steht genau auf der roten Marke. Er steigt dazu, die Waage geht über die Marke, die Lampe wird rot. Er steigt wieder aus. Die Tür schließt, und die Kisten fahren ohne ihn nach oben. Die Frage ist noch offen."></svg>';
  const svg = ziel.firstChild, steht = (wie, mehr = {}) => ({ prof: { x: VOR, wie, rechts: true }, ...mehr }), ende = b => aufzug(svg, steht("verlegen", { da: voll, tuer: 1, fahrt: 1, kg: 0, blase: b }));
  if (ruhig) { sag(letzt); ende(1); return fertig(); }
  aufzug(svg, steht("steht")); await warte(1000); if (alt()) return;
  await zeit(350, u => aufzug(svg, steht("steht", { blase: u }))); if (alt()) return; await warte(2600); if (alt()) return;
  sag("„Jede Kiste wiegt 25 kg. 300 : 25 = 12.“");
  await zeit(3000, u => { const t = u * 3000, da = k => kleinst((t - k * 220) / 480, 0, 1), n = reihe(12).filter(k => da(k) >= 1).length; aufzug(svg, steht(u < .9 ? WIRFT(Math.abs(Math.sin(t / 140))) : "steht", { da, lampe: n === 12 ? 1 : 0 })); }); if (alt()) return;
  sag("„12 Kisten. Genau 300 kg.“"); aufzug(svg, steht("stolz", { da: voll, lampe: 1 })); await warte(1200); if (alt()) return;
  await zeit(900, u => aufzug(svg, { da: voll, lampe: VOR + (DRIN - VOR) * u > 360 ? -1 : 1, kg: 300 + 75 * weich(u, .55, .4), prof: { x: VOR + (DRIN - VOR) * u, wie: ["steht", { schritt: u * 3 * Math.PI }], rechts: true } })); if (alt()) return;
  sag("„Ohne mich hat es noch gepasst.“");
  await zeit(1500, u => aufzug(svg, { da: voll, lampe: Math.floor(u * 6) % 2 ? 0 : -1, kg: 375, tief: 7 * weich(u, 0, .12), prof: { x: DRIN, wie: "erschrickt", rechts: true } })); if (alt()) return;
  await zeit(800, u => { const x = DRIN + (VOR - DRIN) * u; aufzug(svg, { da: voll, lampe: x > 360 ? -1 : 1, kg: 375 - 75 * weich(u, .3, .3), prof: { x, wie: ["steht", { schritt: u * 3 * Math.PI, gesicht: "verlegen" }], rechts: false } }); }); if (alt()) return;
  await zeit(500, u => aufzug(svg, steht("steht", { da: voll, lampe: 1, tuer: u }))); if (alt()) return; blase.hidden = true;
  await zeit(800, u => aufzug(svg, steht("erschrickt", { da: voll, lampe: 1, kg: 300, tuer: 1, fahrt: Math.max(u * .999, .001) }))); if (alt()) return;
  sag(letzt); await zeit(350, u => ende(u)); if (alt()) return; ende(1); await warte(700); if (!alt()) fertig();
}

/* ---------- 1 Der Aufzug ---------- */
const S1 = $("b-aufzug-1"), VOLL12 = { da: () => 1, stapel: false, masse: true };
const nachgerechnet = (t, ganz = t < 0) => { const u = ganz ? 0 : weich(t, 500, 1500); aufzug(S1, { ...VOLL12, prof: { x: DRIN, wie: ganz ? "steht" : t > 1900 ? "erschrickt" : "steht", rechts: true }, kg: 375 * u, lampe: t > 1700 ? -1 : 0, unten: ganz ? "? kg" : `${Math.round(375 * u / 25) * 25} kg`, kl: ganz ? "t-z" : "", links: [["12 Kisten,"], ["je 25 kg"], ["und der Professor"], ["mit 75 kg"]] }); name(S1, `Der Aufzug mit 12 Kisten und dem Professor. Auf dem Schild steht: höchstens 300 kg. ${ganz ? "Das Gewicht ist gesucht." : "Die Waage zeigt 375 kg, die Lampe ist rot."}`); };
folge($("a-aufzug-1"), [{ frage: "Wie viel kg waren im Aufzug, als der Professor dazugestiegen war?", einheit: "kg", wert: 375, ok: "12 · 25 = 300 und 300 + 75 = 375. Das ist mehr als 300 kg. Er hat nur die Kisten gerechnet und sich selbst vergessen.", fehler: [[300, "So viel wiegen die 12 Kisten allein. Der Professor steht aber auch im Aufzug."], [75, "Das ist nur der Professor. Dazu kommen 12 Kisten."], [100, "Das wäre eine Kiste und der Professor. Es sind aber 12 Kisten."], [225, "Du hast die 75 kg abgezogen. Der Professor kommt aber dazu."], [325, "Du hast nur 25 kg dazugezählt. Der Professor wiegt 75 kg."], [1200, "Du hast (25 + 75) · 12 gerechnet. Der Professor ist aber nur einmal da."]], sonst: "Rechne zuerst, wie viel die 12 Kisten wiegen. Zähl dann den Professor dazu.", hilfen: ["12 Kisten wiegen 12 · 25 = 300 kg.", "Dazu der Professor: 300 + 75 = 375 kg."] }], { zeig: i => i ? spiel(S1, 2600, nachgerechnet) : nachgerechnet(-1) });
beimZeigen["aufzug-1"] = einmal(filmBuehne($("aufzug-1"), szeneAufzug));

/* ---------- 2 Höchstens ---------- */
const S2 = $("b-hoechstens");
function schild(i, t = 9e3) {
  svgHell(S2); const add = neuBild(S2, 210), l = 560, X = kg => 40 + kg * l / 400, u = i ? weich(t, 300, 1300) : 0; add(kasten(0, 0, 720, 210, { fill: "#f7f3ea" }));
  add(kasten(40, 86, 620, 40, { fill: "#fff", stroke: RAND, "stroke-width": 2.5 })); if (u) add(kasten(41, 87.5, 420 * u - 1, 37, { fill: "#3b78b5" })); add(linie([X(300), 68], [X(300), 142], { stroke: ROT, "stroke-width": 8 })); text(add, 360, 34, i > 1 ? "x ≤ 300" : "höchstens 300 kg", 42, i > 1 ? "t-z" : "");
  for (const v of [0, 100, 200, 300, 400]) text(add, X(v) + (v ? 0 : 6), 172, v + "", 32); text(add, 664, 172, "kg", 32); if (u === 1) text(add, 250, 107, "erlaubt", 32); name(S2, `Ein Balken von 0 bis über 400 kg mit einer roten Marke bei 300.${i ? " Bis zur Marke ist er gefärbt." : ""}`);
}
function svgHell(s) { s.classList.add("hell"); }
folge($("a-hoechstens"), [
  { frage: "Der Aufzug misst das Gewicht. Tipp alle Gewichte in kg an, die erlaubt sind.", bau: (z, s) => mehrfach(z, { ...s, zahlen: [120, 299, 300, 301, 375, 50], ist: n => n <= 300, warum: n => `${n} kg ist mehr als 300 kg. Das ist zu schwer.`, fehlt: l => l.includes(300) ? "Denk an die Grenze: Genau 300 kg sind noch nicht zu viel." : "Ist weniger als 300 kg auch erlaubt?" }), ok: "50, 120, 299 und 300 kg sind erlaubt. Genau 300 kg gehört auch dazu.", hilfen: ["„Höchstens 300“ heißt: 300 oder weniger.", "Erlaubt sind 50, 120, 299 und 300 kg."] },
  { frage: "x ist das Gewicht in kg. „Kleiner oder gleich“ schreibt man mit ≤. Der Strich unter dem Zeichen steht für „oder gleich“. Wie schreibst du: höchstens 300 kg?", antworten: [["x < 300", false, "Dann wäre genau 300 kg verboten. Der Aufzug trägt aber auch genau 300 kg."], ["x = 300", false, "Dann wäre nur genau 300 kg erlaubt. Leichter darf der Aufzug aber auch sein."], ["x ≤ 300", true, "Lies: x ist kleiner oder gleich 300. So ein Satz mit &lt;, &gt;, ≤ oder ≥ heißt <strong>Ungleichung</strong>."], ["x ≥ 300", false, "Das heißt: größer oder gleich 300. Dann müsste der Aufzug mindestens so schwer sein."]] }],
  { zeig: i => i === 1 ? spiel(S2, 1700, t => schild(1, t)) : (i && still(S2), schild(i)) });

/* ---------- 3 Die Zeichen ---------- */
const S3 = $("b-zeichen"), ZP = [[4, 9, "<"], [7, 2, ">"], [0, -3, ">"], [-5, -2, "<"]];
function zeichenBild(i, t = 9e3) {
  const k = Math.min(i, 3), [a, b, z] = ZP[k], add = neuBild(S3, 236), da = i > 3, e = text(add, 360, 52, da ? z : "?", 70, "t-z"); text(add, 250, 52, zahl(a), 64); text(add, 470, 52, zahl(b), 64); const X = strahl(add, { von: -5, bis: 9, y: 160, px: 30 });
  if (da) { [[a, weich(t, 300, 400)], [b, weich(t, 900, 400)]].forEach(([v, u]) => { const c = rand(add, X(v), 160, true, ZZ); sicht(c, u); blinkt(c, t, v === a ? 500 : 1100); }); } name(S3, `${zahl(a)} ${da ? WORT[z] : "Fragezeichen"} ${zahl(b)}. Darunter ein Zahlenstrahl von −5 bis 9.`);
}
folge($("a-zeichen"), [{ frage: "Welches Zeichen gehört zwischen die beiden Zahlen?", bau: (z, s) => karten(z, { ...s, beiKarte: i => i > 3 ? spiel(S3, 2100, t => zeichenBild(4, t)) : zeichenBild(i), tipp: k => k.tipp, karten: ZP.map(([a, b, w]) => { const gross = Math.max(a, b), klein = Math.min(a, b); return { t: `${zahl(a)} ? ${zahl(b)}`, wahl: ["<", ">", "="], w, tipp: "Such beide Zahlen auf dem Zahlenstrahl. Welche liegt weiter rechts?", ok: `${zahl(a)} ${w} ${zahl(b)}, denn ${zahl(gross)} liegt weiter rechts als ${zahl(klein)}. ${a === -5 ? "−5 Grad sind auch kälter als −2 Grad." : `Lies: ${zahl(a)} ist ${WORT[w]} ${zahl(b)}.`}`, sonst: { [DREH[w]]: a === -5 ? "Bei negativen Zahlen täuscht das: 5 ist größer als 2, aber −5 liegt weiter links als −2." : `So zeigt die offene Seite zur ${zahl(klein)}. Sie muss zur größeren Zahl zeigen.`, "=": "Die beiden Zahlen sind nicht gleich." } }; }) }) }]);

/* ---------- 4 Wörter ---------- */
const S4 = $("b-woerter"), WK = [
  { t: "Der Bus ist leer. Höchstens 50 Leute passen hinein. x Leute steigen ein.<br><b>x ? 50</b>", art: "≤", wort: "höchstens", ok: "50 ist erlaubt, weniger auch: x ≤ 50.", sonst: { "<": "Dann dürften nur 49 Leute mit. 50 passen aber auch noch hinein.", ">": "Dann wären es mehr als 50 Leute. So viele passen nicht hinein.", "≥": "Dann wären es 50 oder mehr. „Höchstens“ setzt eine Grenze nach oben: 50 oder weniger." } },
  { t: "Für die Achterbahn musst du mindestens 140 cm groß sein. Du bist x cm groß und darfst mitfahren.<br><b>x ? 140</b>", art: "≥", wort: "mindestens", ok: "140 cm reicht, größer auch: x ≥ 140.", sonst: { "<": "Dann dürften nur Kleinere mitfahren. „Mindestens 140“ heißt: 140 oder mehr.", "≤": "Dann dürften nur Leute bis 140 cm mitfahren. Gemeint ist es umgekehrt: 140 oder mehr.", ">": "Die Richtung stimmt. Aber wer genau 140 cm groß ist, darf auch mit." } },
  { t: "Im Topf sind weniger als 3 Liter. Es sind x Liter.<br><b>x ? 3</b>", art: "<", wort: "weniger als", ok: "Genau 3 wäre nicht weniger als 3. Darum kein Strich: x < 3.", sonst: { "≤": "Dann könnten es auch genau 3 Liter sein. Es sind aber weniger als 3.", ">": "Das hieße: mehr als 3 Liter.", "≥": "Das hieße: 3 Liter oder mehr." } },
  { t: "Mina hat mehr als 20 Tore geschossen. Es waren x Tore.<br><b>x ? 20</b>", art: ">", wort: "mehr als", ok: "Genau 20 wäre nicht mehr als 20. Darum kein Strich: x > 20.", sonst: { "≥": "Dann könnten es auch genau 20 Tore sein. Es waren aber mehr.", "<": "Das hieße: weniger als 20 Tore.", "≤": "Das hieße: 20 Tore oder weniger." } },
  { t: "Wer unter 18 Jahre alt ist, zahlt weniger Eintritt. Du bist x Jahre alt und zahlst weniger.<br><b>x ? 18</b>", art: "<", wort: "unter", ok: "Mit 18 zahlst du den vollen Preis: x < 18.", sonst: { "≤": "An deinem 18. Geburtstag bist du nicht mehr unter 18. Gehört die 18 dann dazu?", ">": "Das hieße: älter als 18.", "≥": "Das hieße: 18 oder älter." } },
  { t: "Der Film ist ab 12 Jahren. Du bist x Jahre alt und darfst hinein.<br><b>x ? 12</b>", art: "≥", wort: "ab", ok: "Mit 12 darfst du hinein: x ≥ 12.", sonst: { ">": "Dann müsstest du schon 13 sein. „Ab 12“ heißt: Mit 12 darfst du auch.", "<": "Dann dürften nur Jüngere hinein.", "≤": "Dann dürften nur Leute bis 12 hinein. Gemeint ist: 12 oder älter." } }];
function woerterBild(i) {
  const add = neuBild(S4, 296); ["<", "≤", ">", "≥"].forEach((z, k) => { const y = 8 + k * 71, da = WK.slice(0, i).filter(w => w.art === z); add(kasten(8, y, 704, 66, { rx: 14, fill: "none", stroke: LEISE, "stroke-width": 3 })); text(add, 48, y + 33, z, 56, "t-gross"); text(add, 88, y + 34, WORT[z], 32, "", "start").style.fill = LEISE; if (da.length) text(add, 692, y + 34, da.map(w => w.wort).join(", "), 34, "", "end"); });
  name(S4, "Vier Felder: < kleiner als, ≤ kleiner oder gleich, > größer als, ≥ größer oder gleich. Einsortiert: " + (WK.slice(0, i).map(w => `${w.wort} bei ${w.art}`).join(", ") || "noch nichts")); $("regel-woerter").hidden = i < 6;
}
folge($("a-woerter"), [{ frage: "Welches Zeichen gehört für das Fragezeichen hin?", bau: (z, s) => sortiere(z, { ...s, lang: true, arten: ["<", "≤", ">", "≥"].map(v => [v, v]), karten: WK, beiKarte: woerterBild, tipp: "Ist die Zahl selbst auch erlaubt? Dann kommt ein Strich unter das Zeichen. Sind sonst kleinere oder größere Zahlen gemeint?", ok: "Alle Wörter sind einsortiert." }) }]);

/* ---------- 5 Einsetzen ---------- */
const S5 = $("b-einsetzen"), EW = [2, 7, 5, 6, -4, 3.5];
function einsetzBild(i, t = 9e3) {
  const add = neuBild(S5, 236); text(add, 360, 44, "x + 3 ≤ 8", 52); const y = 164, X = strahl(add, { von: -5, bis: 8, y, px: 30 }), u = i > 6 ? weich(t, 300, 1200) : 0; if (u) faerben(add, X, { z: "≤", w: 5 }, y, u);
  EW.forEach((v, k) => { if (k > i || i > 6) return; const g = v + 3 <= 8; if (k < i) { add(el("circle", { cx: X(v), cy: y, r: 9, fill: g ? GR : LEISE })); zeichenAn(add, X(v), y - 40, g); } else { add(el("circle", { cx: X(v), cy: y, r: 9, fill: ZZ })); text(add, X(v), y - 40, "?", 42, "t-z"); } });
  name(S5, `x + 3 ≤ 8 und ein Zahlenstrahl. ${i > 6 ? "Alle Zahlen bis 5 sind gefärbt." : "Geprüft: " + (EW.slice(0, i).map(v => `${zahl(v)} ${v <= 5 ? "passt" : "passt nicht"}`).join(", ") || "noch keine Zahl")}`);
}
folge($("a-einsetzen"), [
  { frage: "Setz die Zahl für x ein. Stimmt x + 3 ≤ 8 dann?", bau: (z, s) => sortiere(z, { ...s, arten: [["j", "stimmt"], ["n", "stimmt nicht"]], beiKarte: i => einsetzBild(i), karten: EW.map(v => { const e = `${zahl(v)} + 3 = ${zahl(v + 3)}`, g = v <= 5; return { t: `x = ${zahl(v)}`, art: g ? "j" : "n", ok: v === 5 ? "5 + 3 = 8, und 8 ≤ 8 stimmt. Der Strich heißt ja „oder gleich“." : v === -4 ? "−4 + 3 = −1, und −1 ist kleiner als 8." : v === 3.5 ? "3,5 + 3 = 6,5. Auch Kommazahlen können Lösungen sein." : `${e}, und ${zahl(v + 3)} ist ${g ? "kleiner" : "größer"} als 8.`, sonst: v === 5 ? "5 + 3 = 8. Was heißt der Strich unter dem Zeichen?" : `Rechne ${zahl(v)} + 3. Ist das Ergebnis kleiner oder gleich 8?` }; }), tipp: "Rechne die Zahl plus 3. Vergleich das Ergebnis mit 8.", ok: "" }) },
  { frage: "Wie viele Lösungen hat x + 3 ≤ 8, wenn alle Zahlen erlaubt sind?", antworten: [["Eine: die 5", false, "Die 5 ist eine Lösung. Aber 2, −4 und 3,5 haben auch gepasst."], ["Vier: −4, 2, 3,5 und 5", false, "Diese vier passen. Aber hast du auch 1 oder −100 ausprobiert?"], ["Unendlich viele", true, "Jede Zahl, die 5 oder kleiner ist, passt: 4, 0, −100, auch 1,7. Bei x + 3 = 8 passt nur die 5. Eine Ungleichung hat meistens viele Lösungen."], ["Keine", false, "Schau auf die Haken im Bild. Diese Zahlen haben gepasst."]] }],
  { zeig: i => i === 1 ? einsetzBild(6) : i === 2 && spiel(S5, 1700, t => einsetzBild(7, t)) });

/* ---------- 6 Färben ---------- */
const S6 = $("b-strahl-1");
folge($("a-strahl-1"), [
  { frage: "Zeig alle Lösungen von x ≤ 3. Zieh den Punkt an die richtige Stelle, stell ihn voll oder leer und färb die Seite mit den Lösungen.", bau: (z, s) => strahlBau(z, { ...s, svg: S6, oben: "x ≤ 3", loes: { z: "≤", w: 3 }, voll: false }), ok: "3 ≤ 3 stimmt, darum ist der Punkt voll. Alle kleineren Zahlen liegen links.", hilfen: ["Der Punkt gehört an die 3. Dort ist die Grenze.", "Ist 3 ≤ 3 richtig? Ja. Also ist der Punkt voll.", "Kleinere Zahlen liegen links. Färb links und drück auf „Prüfen“."] },
  { frage: "Zeig jetzt alle Lösungen von x > −2.", bau: (z, s) => strahlBau(z, { ...s, svg: S6, oben: "x > −2", loes: { z: ">", w: -2 }, voll: true }), ok: "−2 > −2 stimmt nicht, darum bleibt der Punkt leer. −1,9 gehört aber schon dazu.", hilfen: ["Der Punkt gehört an die −2.", "Ist −2 > −2 richtig? Nein, die Zahlen sind gleich. Also ist der Punkt leer.", "Größere Zahlen liegen rechts. Färb rechts und drück auf „Prüfen“."] }],
  { zeig: i => i === 2 && loesSpiel(S6, [["x > −2"]], { z: ">", w: -2 }) });

/* ---------- 7 Ablesen ---------- */
const S7 = $("b-strahl-2"), AB = [{ z: "≥", w: 2 }, { z: "<", w: 4 }, { z: "≤", w: -1 }];
folge($("a-strahl-2"), [
  { frage: "Welche Ungleichung gehört zu diesem Bild?", bau: (z, s) => karten(z, { ...s, beiKarte: i => loesBild(S7, [["x ? " + zahl(AB[Math.min(i, 2)].w), "t-z"]], AB[Math.min(i, 2)]), tipp: () => "Liegen die gefärbten Zahlen links oder rechts vom Punkt? Ein voller Punkt heißt „oder gleich“.", karten: AB.map(l => { const o = [`x < ${zahl(l.w)}`, `x ≤ ${zahl(l.w)}`, `x > ${zahl(l.w)}`, `x ≥ ${zahl(l.w)}`]; return { t: "x ? " + zahl(l.w), wahl: o, w: sagt(l), ok: `Gefärbt ist ${rechtsVon(l.z) ? "rechts, also größere" : "links, also kleinere"} Zahlen. Der Punkt ist ${mitRand(l.z) ? "voll" : "leer"}, die ${zahl(l.w)} gehört ${mitRand(l.z) ? "" : "nicht "}dazu: ${sagt(l)}.`.replace("Gefärbt ist rechts, also größere Zahlen", "Gefärbt sind die größeren Zahlen").replace("Gefärbt ist links, also kleinere Zahlen", "Gefärbt sind die kleineren Zahlen"), sonst: Object.fromEntries(["<", "≤", ">", "≥"].filter(q => q !== l.z).map(q => [`x ${q} ${zahl(l.w)}`, rechtsVon(q) !== rechtsVon(l.z) ? `Schau, welche Seite gefärbt ist. Liegen dort die kleineren oder die größeren Zahlen?` : `Die Richtung stimmt. Schau noch auf den Punkt: Ist er voll oder leer?`])) }; }) }) },
  { frage: "Manchmal steht x rechts. Zeig alle Lösungen von 1 ≤ x.", bau: (z, s) => strahlBau(z, { ...s, svg: S7, oben: "1 ≤ x", loes: { z: "≥", w: 1 }, voll: false }), ok: "1 ≤ x heißt: 1 ist kleiner oder gleich x. Also ist x größer oder gleich 1. Du kannst es umdrehen: <strong>x ≥ 1</strong>. Die offene Seite zeigt weiter zum x.", hilfen: ["Probier Zahlen aus: Stimmt 1 ≤ 5? Ja. Stimmt 1 ≤ 0? Nein.", "Der Punkt gehört an die 1. 1 ≤ 1 stimmt, also ist er voll.", "5 passt und liegt rechts. Färb rechts und drück auf „Prüfen“."] }],
  { zeig: i => i === 2 && spiel(S7, 2400, t => loesBild(S7, [["1 ≤ x"], ["x ≥ 1", "t-z", weich(t, 1300, 500)]], { z: "≥", w: 1 }, weich(t, 200, 900))) });

/* ---------- 8 Grundmenge ---------- */
const S8 = $("b-grundmenge");
function grundBild(i, t = 9e3) {
  const add = neuBild(S8, 236); text(add, 360, 44, i < 1 ? "x Kisten: x < 4" : "x Meter Schnur: x < 4", 46); const y = 160, X = strahl(add, { von: -2, bis: 6, y });
  if (i < 1 || i === 1) { if (i) { } } if (i === 1) text(add, X(2), y - 46, "?", 48, "t-z"); if (i === .5 || i === 1) reihe(4).forEach(v => add(sicht(el("circle", { cx: X(v), cy: y, r: 12, fill: GR }), i === 1 ? .35 : weich(t, 200 + v * 350, 250))));
  if (i === 2) { const u = weich(t, 300, 1200); add(linie([X(0), y], [X(0) + (X(4) - X(0)) * u, y], { stroke: GR, "stroke-width": 13, "stroke-linecap": "butt" })); rand(add, X(0), y, false); if (u === 1) rand(add, X(4), y, false); }
  name(S8, `${i < 1 ? "x Kisten" : "x Meter Schnur"}: x < 4. Ein Zahlenstrahl von −2 bis 6. ${i === .5 ? "Vier einzelne Punkte bei 0, 1, 2 und 3." : i === 2 ? "Die ganze Strecke zwischen 0 und 4 ist gefärbt." : ""}`);
}
folge($("a-grundmenge"), [
  { frage: "Du trägst x Kisten, weniger als 4. Auch gar keine ist erlaubt. Tipp alle Zahlen an, die für x möglich sind.", bau: (z, s) => mehrfach(z, { ...s, zahlen: [-2, 0, 1, 2, 2.5, 3, 4], ist: n => n >= 0 && n < 4 && Number.isInteger(n), warum: n => n === 4 ? "4 ist nicht weniger als 4." : n < 0 ? "−2 ist zwar kleiner als 4. Aber −2 Kisten kann man nicht tragen." : "2,5 ist zwar kleiner als 4. Aber halbe Kisten gibt es hier nicht.", fehlt: l => l.includes(0) ? "Und wenn du gar keine Kiste trägst?" : "Geh die Zahlen von 0 an durch." }), ok: "Möglich sind 0, 1, 2 und 3. Die Grundmenge sind hier die ganzen Zahlen ab 0. Man nennt sie <strong>natürliche Zahlen</strong>.", hilfen: ["Kisten zählt man: 0, 1, 2 und so weiter.", "Kleiner als 4 sind davon 0, 1, 2 und 3."] },
  { frage: "Jetzt schneidest du ein Stück Schnur ab. Es ist x Meter lang und kürzer als 4 m. Welche Längen sind möglich?", antworten: [["Nur 1 m, 2 m und 3 m", false, "Eine Schnur kannst du auch bei 2,5 m abschneiden."], ["Alle Längen über 0 m bis genau 4 m", false, "Fast. Genau 4 m ist aber nicht kürzer als 4 m."], ["Alle Längen zwischen 0 m und 4 m, auch 3,99 m", true, "Bei Längen zählen auch Kommazahlen. Darum ist die ganze Strecke gefärbt und nicht nur einzelne Punkte."]] }],
  { zeig: i => i ? spiel(S8, 1800, t => grundBild(i === 1 ? 1 : 2, t)) : grundBild(0) });

/* ---------- 9 Lösungsmenge ---------- */
const S9 = $("b-menge");
function mengeBild(i, t = 9e3) {
  if (i === 0 || i === 1) { const add = neuBild(S9, 220); text(add, 360, 44, i ? "L = {0; 1; 2}" : "x < 3", 50, i ? "t-z" : ""); const X = strahl(add, { von: -2, bis: 6, y: 148 }); if (i) reihe(3).forEach(v => sicht(rand(add, X(v), 148, true), weich(t, 200 + v * 350, 250))); return name(S9, i ? "L = {0; 1; 2}. Punkte bei 0, 1 und 2." : "x < 3 und ein Zahlenstrahl."); }
  loesBild(S9, [[i > 3 ? "L = {x | x ≥ −2}" : i === 3 ? "L = {x | ? }" : "L = {x | x > 5}", i > 2 ? "t-z" : ""]], i === 2 ? null : { z: "≥", w: -2 }, 1, i === 2 ? { von: -6, bis: 7 } : {});
}
folge($("a-menge"), [
  { frage: "Grundmenge sind die natürlichen Zahlen 0, 1, 2, 3 und so weiter. Welche Lösungsmenge gehört zu x < 3?", antworten: [["L = {2}", false, "2 ist die größte Lösung. In die Lösungsmenge kommen aber alle Lösungen."], ["L = {0; 1; 2; 3}", false, "Setz die 3 ein: 3 < 3 stimmt nicht."], ["L = {0; 1; 2}", true, "Alle drei passen, und mehr gibt es in dieser Grundmenge nicht."], ["L = {4; 5; 6}", false, "Diese Zahlen sind größer als 3."]] },
  { frage: "Jetzt sind alle Zahlen erlaubt, auch Kommazahlen. L = {x | x > 5}. Welche Zahl gehört zu L?", antworten: [["5", false, "Die 5 ist nicht größer als 5. Unter dem Zeichen ist kein Strich."], ["4,9", false, "4,9 ist kleiner als 5."], ["5,1", true, "5,1 ist größer als 5. Lies L so: alle Zahlen x, für die gilt: x ist größer als 5."], ["−6", false, "−6 liegt links von der 0, also ist sie kleiner als 5."]] },
  { frage: "Schau auf den Zahlenstrahl. L = {x | … }. Welche Ungleichung gehört hinter den Strich?", bau: unglFrage, loes: { z: "≥", w: -2 }, ok: "L = {x | x ≥ −2}. Der Punkt ist voll, also gehört die −2 dazu.", rand: "Schau auf den Punkt: Er ist voll. Gehört die −2 also dazu?", dreh: "Die −2 stimmt. Gefärbt ist aber die rechte Seite. Liegen dort die kleineren oder die größeren Zahlen?", fehler: [[2, "Der Punkt steht links von der 0. Dort sind die Zahlen negativ."]], sonst: "An welcher Zahl steht der Punkt?", hilfen: ["Der Punkt steht bei −2. Er ist voll, also „oder gleich“.", "Gefärbt sind die größeren Zahlen: x ≥ −2."] }],
  { zeig: i => i === 1 ? spiel(S9, 3000, t => t < 2200 ? mengeBild(1, t) : mengeBild(2)) : (i > 1 && still(S9), mengeBild(i > 1 ? i + 1 : i)) });

/* ---------- 10 Verschieben und Strecken ---------- */
const S10 = $("b-schieben"), OP = [[2, 5, "<", "+ 3", v => v + 3], [2, 5, "<", "− 6", v => v - 6], [2, 5, "<", "· 2", v => v * 2], [8, -4, ">", ": 4", v => v / 4]];
/* Oben die beiden Zahlen, unten, wo sie danach liegen. t: Sie wandern hinunter */
function wandern(svg, [a, b, z, op, f], t, { von = -5, bis = 10, fertig = false, px = 30 } = {}) {
  const add = neuBild(svg, 372), y1 = 146, y2 = 304; text(add, 360, 40, `${zahl(a)} ${z} ${zahl(b)}`, 48); const X = strahl(add, { von, bis, y: y1, px, drueber: true }); strahl(add, { von, bis, y: y2, px }); text(add, 14, 226, op, 42, "t-klein", "start");
  [[a, GR], [b, KL]].forEach(([v, c], i) => { const u = weich(t, 500 + i * 250, 1100), p = [X(v), y1], q = [X(f(v)), y2], m = misch(p, q, u); if (u > 0) add(linie(p, m, { stroke: c, "stroke-width": 4, "stroke-dasharray": "8 8" })); rand(add, ...p, true, c); if (u > 0) { rand(add, ...m, true, c); } });
  name(svg, `${zahl(a)} ${z} ${zahl(b)}. Beide Zahlen ${op}: Es entstehen ${zahl(f(a))} und ${zahl(f(b))}, gezeigt auf einem zweiten Zahlenstrahl.`);
}
folge($("a-schieben"), [{ frage: "Beide Seiten werden gleich verändert. Welches Zeichen gehört jetzt dazwischen?", bau: (z, s) => karten(z, { ...s, beiKarte: i => { $("regel-bleibt").hidden = i < 4; if (i < 4) spiel(S10, 1900, t => wandern(S10, OP[i], t)); }, tipp: () => "Schau auf den unteren Zahlenstrahl: Welche Zahl liegt weiter rechts?", karten: OP.map(([a, b, w, op, f], i) => ({ t: `<small>${zahl(a)} ${w} ${zahl(b)} &nbsp; beide Seiten ${op}</small><br>${zahl(f(a))} ? ${zahl(f(b))}`, wahl: ["<", ">", "="], w, ok: `${zahl(f(a))} ${w} ${zahl(f(b))}. Das Zeichen ist geblieben. ${["Beide Zahlen sind gleich weit nach rechts gerückt.", "Beide sind gleich weit nach links gerückt.", "Der Abstand ist größer geworden, die Reihenfolge ist gleich.", "Der Abstand ist kleiner geworden, die Reihenfolge ist gleich."][i]}`, sonst: { [DREH[w]]: `Welche Zahl liegt unten weiter rechts: ${zahl(f(a))} oder ${zahl(f(b))}?`, "=": "Die beiden Punkte liegen unten nicht aufeinander. Die Zahlen sind verschieden." } })) }) }]);

/* ---------- 11 Heft, 12 Jetzt du ---------- */
{ const svg = $("b-heft-1"), O = [["4x + 3 < 23"]], l = { z: "<", w: 5 }, R = { von: -2, bis: 8, px: 36 }; loesBild(svg, O, l, 1, R); beimZeigen["heft-1"] = einmal(() => loesSpiel(svg, O, l, R)); }
$("heft-a").innerHTML = heftSchritte([["Schreib die Ungleichung ab. Die + 3 muss links weg, also auf beiden Seiten − 3.", "4x + 3 < 23 &nbsp;| − 3"], ["23 − 3 = 20. Das Zeichen bleibt. Vor dem x steht noch „4 mal“, also teilst du beide Seiten durch 4.", "4x < 20 &nbsp;| : 4"], ["20 : 4 = 5. Durch 4 geteilt: Das Zeichen bleibt.", "x < 5"], ["Schreib die Lösungsmenge auf, wenn sie verlangt ist. In der Klammer heißt der Strich wieder „für die gilt“.", "L = {x | x < 5}"], ["Probe mit einer Zahl, die passen soll, zum Beispiel 0: 4 · 0 + 3 = 3.", "3 < 23 stimmt ✓"], ["Probe mit einer Zahl, die nicht passen soll, zum Beispiel 10: 4 · 10 + 3 = 43.", "43 < 23 stimmt nicht ✓"], ["Probe mit der Grenzzahl, hier 5: 4 · 5 + 3 = 23. Beide Seiten sind gleich, aber es steht kein Strich unter dem Zeichen. Die 5 gehört nicht dazu.", "23 < 23 stimmt nicht ✓"]]);
const S12 = $("b-jetzt-du");
folge($("a-jetzt-du"), [
  { frage: "Zuerst muss die − 4 weg: auf beiden Seiten + 4. Dann steht da 5x ≥ …?", wert: 15, ok: "11 + 4 = 15, also 5x ≥ 15.", fehler: [[7, "Du hast 11 − 4 gerechnet. Links steht − 4. Weg geht das mit + 4, und zwar auf beiden Seiten."], [11, "Auf der rechten Seite musst du auch + 4 rechnen."], [3, "3 ist schon die Zahl bei x. Hier geht es noch um 5x."]], sonst: "Rechne auf der rechten Seite 11 + 4.", hilfen: ["Links hebt sich − 4 + 4 auf. Rechts steht 11 + 4.", "11 + 4 = 15."] },
  { frage: "5x ≥ 15. Mach x allein und schreib die ganze Ungleichung auf.", bau: unglFrage, loes: { z: "≥", w: 3 }, ok: "Beide Seiten : 5, das Zeichen bleibt: x ≥ 3.", rand: "3 stimmt. Aber der Strich unter dem Zeichen ist verschwunden. Beim Teilen durch 5 bleibt das ganze Zeichen.", dreh: "3 stimmt. Du hast das Zeichen aber umgedreht. Beim Teilen durch 5 bleibt es.", fehler: [[10, "Du hast 15 − 5 gerechnet. 5x heißt 5 mal x. Das machst du mit : 5 rückgängig."], [75, "Du hast mal 5 gerechnet. Teile stattdessen durch 5."]], sonst: "Teile beide Seiten durch 5.", hilfen: ["15 : 5 = 3.", "5 ist größer als 0, das Zeichen bleibt: x ≥ 3."] },
  { frage: "Jetzt die Probe. Setz die Grenzzahl 3 für x ein: Wie viel ist 5 · 3 − 4?", wert: 11, ok: "11 ≥ 11 stimmt, wegen „oder gleich“. Die 3 gehört also dazu.", fehler: [[19, "Du hast + 4 gerechnet. In der Aufgabe steht − 4."], [15, "5 · 3 = 15. Zieh noch 4 ab."], [-5, "Du hast zuerst 3 − 4 gerechnet. Mal kommt vor Minus."]], sonst: "Rechne zuerst 5 · 3. Zieh dann 4 ab.", hilfen: ["5 · 3 = 15.", "15 − 4 = 11."] },
  { frage: "Die Grenzzahl zeigt noch nicht, ob die Richtung stimmt. Dafür brauchst du eine andere Zahl. Setz 0 ein: 5 · 0 − 4 = −4. Was sagt dir das?", antworten: [["−4 ≥ 11 stimmt. Die 0 ist eine Lösung.", false, "−4 ist kleiner als 11. Es liegt weit links davon."], ["−4 ≥ 11 stimmt nicht. Also habe ich mich verrechnet.", false, "−4 ≥ 11 stimmt wirklich nicht. Aber ist die 0 nach x ≥ 3 überhaupt eine Lösung?"], ["−4 ≥ 11 stimmt nicht. Die 0 ist keine Lösung, und das passt zu x ≥ 3.", true, "Die 0 ist kleiner als 3. Eine Zahl, die passen soll, ist zum Beispiel 10: 5 · 10 − 4 = 46, und 46 ≥ 11 stimmt."]] }],
  { zeig: i => i < 4 ? loesBild(S12, [["5x − 4 ≥ 11"], [["5x ≥ ?", "5x ≥ 15", "x ≥ 3", "x ≥ 3"][i], i ? "" : "t-z"]], null) : loesSpiel(S12, [["5x − 4 ≥ 11"], ["x ≥ 3", "t-z"]], { z: "≥", w: 3 }) });

/* ---------- 13 Spiegeln an der 0 ---------- */
const S13 = $("b-spiegeln");
/* Jede Zahl geht im Bogen über die 0 auf die andere Seite. fak: mit welcher Zahl malgenommen wird */
function umNull(a, b, z, fak, t, { bis = 6, frage = "", zweite = true } = {}) {
  const add = neuBild(S13, 330), y = 236, X = strahl(add, { von: -bis, bis, y }); text(add, 200, 44, `${zahl(a)} ${z} ${zahl(b)}`, 48); text(add, 360, 44, "→", 44, "t-klein"); text(add, 520, 44, frage, 48, "t-z"); text(add, 360, 96, `mal (${zahl(fak)})`, 34, "t-klein"); add(linie([X(0), y - 26], [X(0), y + 14], { stroke: TX, "stroke-width": 5 }));
  [[a, GR, 400], [b, KL, zweite ? 1700 : 1e9]].forEach(([v, c, ab]) => { const u = weich(t, ab, 1100), p = X(v), q = X(v * fak), m = (p + q) / 2, r = Math.abs(q - p) / 2, hoch = Math.min(r * .62, 118), w = Math.PI * u, s = Math.sign(p - q), W = k => [m + s * r * Math.cos(k), y - hoch * Math.sin(k)];
    if (u > 0) add(el("path", { d: "M" + reihe(25).map(k => W(w * k / 24).map(n => n.toFixed(1)).join(" ")).join("L"), fill: "none", stroke: c, "stroke-width": 4, "stroke-dasharray": "8 7" })); if (u > 0) { add(el("circle", { cx: p, cy: y, r: 13, fill: "var(--papier)", stroke: c, "stroke-width": 3, "stroke-dasharray": "5 5" })); rand(add, ...W(w), true, c); } else rand(add, p, y, true, c); });
  name(S13, `Ein Zahlenstrahl. ${zahl(a)} und ${zahl(b)} werden mit ${zahl(fak)} malgenommen und wandern auf die andere Seite von der 0.`);
}
/* Warum sich das Zeichen dreht: Ein Stab trägt beide Zahlen und schwingt um die 0. Was außen rechts war, ist danach außen links */
function schwung(t) {
  const add = neuBild(S13, 440), y = 330, X = strahl(add, { y }), P = (v, w) => [X(0) + v * 51.8 * Math.cos(w), y - v * 40 * Math.sin(w)], u = weich(t, 1500, 2200), w = Math.PI * u, da = u === 1;
  text(add, 200, 44, "2 < 5", 48); text(add, 360, 44, "→", 44, "t-klein"); if (da) text(add, 520, 44, "−2 > −5", 48, "t-z"); text(add, 360, 96, "mal (−1)", 34, "t-klein");
  if (u > 0) for (const [v, c] of [[2, GR], [5, KL]]) { add(el("path", { d: "M" + reihe(25).map(k => P(v, w * k / 24).map(n => n.toFixed(1)).join(" ")).join("L"), fill: "none", stroke: c, "stroke-width": 3, "stroke-dasharray": "8 7", opacity: .6 })); add(el("circle", { cx: X(v), cy: y, r: 13, fill: "var(--papier)", stroke: c, "stroke-width": 3, "stroke-dasharray": "5 5" })); }
  add(linie([X(0), y], P(5, w), { stroke: LEISE, "stroke-width": 8, "stroke-linecap": "round" })); add(linie([X(0), y - 26], [X(0), y + 14], { stroke: TX, "stroke-width": 5 }));
  for (const [v, c, ab] of [[2, GR, 300], [5, KL, 800]]) { const p = P(v, w), e = rand(add, ...p, true, c); blinkt(e, t, ab); if (u === 0 || da) text(add, p[0], p[1] - 40, zahl(da ? -v : v), 40).style.fill = c; }
  text(add, 360, 412, da ? "Nachher: −5 liegt links von −2." : u > 0 ? "Beide werden an der 0 gespiegelt." : "Vorher: 5 liegt rechts von 2.", 36);
  name(S13, "Ein Zahlenstrahl. Vorher liegt 5 rechts von 2. Beide Zahlen werden an der 0 gespiegelt. Nachher liegt −5 links von −2: Die Reihenfolge ist vertauscht, aus 2 < 5 wird −2 > −5.");
}
folge($("a-spiegeln"), [
  { frage: "2 mal (−1) ist −2. Und was ist 5 mal (−1)?", wert: -5, ok: "5 · (−1) = −5. Beide Zahlen springen über die 0 auf die andere Seite.", fehler: [[5, "Plus mal Minus ergibt Minus. Auf welcher Seite von der 0 landet die Zahl?"], [4, "Du hast 5 − 1 gerechnet. Hier steht mal (−1)."], [-1, "Nimm die 5 mit: 5 mal (−1)."]], sonst: "Die Zahl bleibt gleich weit von der 0 weg, wechselt aber die Seite.", hilfen: ["2 landet bei −2. Die 5 ist 5 Schritte von der 0 entfernt.", "Auf der anderen Seite sind 5 Schritte die −5."] },
  { frage: "Vorher: 2 < 5. Welches Zeichen gehört nachher zwischen −2 und −5?", antworten: [["−2 < −5", false, "Schau auf den Zahlenstrahl: −5 liegt weiter links als −2. Welche Zahl ist also größer?"], ["−2 > −5", true, "5 war weiter rechts als 2. Nach dem Sprung über die 0 ist −5 weiter links als −2. Die Reihenfolge hat sich umgedreht."], ["−2 = −5", false, "Die beiden Zahlen liegen an verschiedenen Stellen."]] },
  { frage: "Klappt das auch hier? Mal (−2) spiegelt an der 0 und verdoppelt den Abstand. Aus 3 wird −6, aus −1 wird 2. Vorher: 3 > −1. Welches Zeichen gehört nachher zwischen −6 und 2?", antworten: [["−6 > 2", false, "−6 liegt links von der 0, 2 liegt rechts. Welche Zahl ist größer?"], ["−6 < 2", true, "Auch hier hat sich das Zeichen umgedreht. Beim Teilen durch eine negative Zahl ist es genauso: −6 < 2 geteilt durch (−2) ergibt wieder 3 > −1."], ["−6 = 2", false, "Die beiden Zahlen liegen an verschiedenen Stellen."]] }],
  { zeig: i => { $("regel-dreht").hidden = i < 3; if (i === 0) umNull(2, 5, "<", -1, 1600, { zweite: false, frage: "−2 und ?" }); if (i === 1) spiel(S13, 3000, t => umNull(2, 5, "<", -1, t, { frage: "−2 ? −5" })); if (i === 2) spiel(S13, 3000, t => umNull(3, -1, ">", -2, t, { frage: "−6 ? 2" })); if (i === 3) spiel(S13, 4600, schwung); } });

/* ---------- 14 Bleibt oder dreht ---------- */
const S14 = $("b-dreht-es"), DK = [["x + 5 < 2", "− 5", "x ? −3", "<", "b", "Minus auf beiden Seiten: Beide Zahlen rücken gleich weit nach links.", "Hier wird abgezogen, nicht mit einer negativen Zahl malgenommen. Beide Zahlen rücken gleich weit nach links."], ["−5x < 20", ": (−5)", "x ? −4", "<", "d", "Geteilt durch −5, eine negative Zahl.", "Du teilst durch −5. Das ist eine negative Zahl. Was passiert dann mit der Reihenfolge?"], ["4x > −8", ": 4", "x ? −2", ">", "b", "Geteilt wird durch 4, und 4 ist größer als 0. Dass rechts −8 steht, ändert daran nichts.", "Die −8 ist zwar negativ. Geteilt wird aber durch 4."], ["x − 3 ≥ −1", "+ 3", "x ? 2", "≥", "b", "Plus auf beiden Seiten.", "Bei Plus rücken beide Zahlen gleich weit nach rechts."], ["x : (−2) ≤ 6", "· (−2)", "x ? −12", "≤", "d", "Mal −2, eine negative Zahl. Der Strich bleibt, aus ≤ wird ≥.", "Du nimmst beide Seiten mal −2. Das ist eine negative Zahl."], ["−x > 7", ": (−1)", "x ? −7", ">", "d", "−x heißt −1 · x. Du teilst durch −1.", "−x heißt −1 · x. Geteilt wird durch −1, eine negative Zahl."]];
const nachher = k => k[4] === "d" ? DREH[k[3]] : k[3];
function drehtBild(i) { const k = DK[Math.min(i, 5)], da = i > 5, add = neuBild(S14, 176); text(add, 690, 50, "| " + k[1], 46, "t-klein", "end"); text(add, 60, 50, k[0], 46, "", "start"); text(add, 60, 126, da ? k[2].replace("?", nachher(k)) : k[2], 46, "t-z", "start"); name(S14, `${k[0]}, auf beiden Seiten ${k[1]}. Darunter: ${da ? k[2].replace("?", nachher(k)) : k[2].replace("?", "Fragezeichen")}`); }
folge($("a-dreht-es"), [{ frage: "Bleibt das Zeichen oder dreht es sich um?", bau: (z, s) => sortiere(z, { ...s, arten: [["b", "bleibt"], ["d", "dreht sich um"]], beiKarte: drehtBild, tipp: "Wird mit einer negativen Zahl malgenommen oder durch eine geteilt? Nur dann dreht sich das Zeichen um.", ok: "", karten: DK.map(k => ({ t: `${k[0]} <span class="tu">| ${k[1]}</span>`, art: k[4], ok: `${k[5]} Also: ${k[2].replace("?", nachher(k))}.`, sonst: k[6] })) }) }]);

/* ---------- 15 Heft mit Minus, 16 Jetzt du ---------- */
{ const svg = $("b-heft-2"), O = [["3 − 2x ≤ 11"]], l = { z: "≥", w: -4 }, R = { von: -6, bis: 4, px: 36 }; loesBild(svg, O, l, 1, R); beimZeigen["heft-2"] = einmal(() => loesSpiel(svg, O, l, R)); }
$("heft-b").innerHTML = heftSchritte([["Die 3 muss links weg: auf beiden Seiten − 3. Links bleibt −2x übrig.", "3 − 2x ≤ 11 &nbsp;| − 3"], ["11 − 3 = 8. Bei − 3 bleibt das Zeichen. Vor dem x steht −2, also teilst du durch −2.", "−2x ≤ 8 &nbsp;| : (−2)"], ["8 : (−2) = −4. Durch eine negative Zahl geteilt: Aus ≤ wird ≥.", "x ≥ −4"], ["Probe mit einer Zahl, die passen soll, zum Beispiel 0: 3 − 2 · 0 = 3.", "3 ≤ 11 stimmt ✓"], ["Probe mit einer Zahl, die nicht passen soll, zum Beispiel −10: 3 − 2 · (−10) = 23.", "23 ≤ 11 stimmt nicht ✓"], ["Probe mit der Grenzzahl −4: 3 − 2 · (−4) = 3 + 8 = 11. „Oder gleich“ ist erlaubt.", "11 ≤ 11 stimmt ✓"]]);
const S16 = $("b-minus-du");
folge($("a-minus-du"), [
  { frage: "Zuerst muss die 7 weg: auf beiden Seiten − 7. Links bleibt −3x. Welche Zahl steht dann rechts?", wert: -6, ok: "1 − 7 = −6. Das ist die rechte Seite.", fehler: [[6, "1 − 7 ist kleiner als 0."], [8, "Du hast 1 + 7 gerechnet. Die 7 geht mit − 7 weg."], [-8, "Du hast −1 − 7 gerechnet. Rechts steht aber 1."], [2, "2 kommt später bei x heraus. Hier geht es noch um −3x."]], sonst: "Rechne auf der rechten Seite 1 − 7.", hilfen: ["Geh auf dem Zahlenstrahl von 1 aus 7 Schritte nach links.", "1 − 7 = −6."] },
  { frage: "Links steht jetzt −3x, rechts −6. Welches Zeichen gehört dazwischen? Vorher war es >.", antworten: [["−3x < −6", false, "Umdrehen musst du nur bei mal oder geteilt durch eine negative Zahl. Was hast du gerade auf beiden Seiten getan?"], ["−3x > −6", true, "Du hast 7 abgezogen. Bei Minus bleibt das Zeichen."], ["−3x ≥ −6", false, "In der Aufgabe steht kein Strich unter dem Zeichen. Durch − 7 kommt auch keiner dazu."]] },
  { frage: "−3x > −6. Mach x allein und schreib die ganze Ungleichung auf.", bau: unglFrage, loes: { z: "<", w: 2 }, ok: "Geteilt durch −3, darum dreht sich das Zeichen um: x < 2.", dreh: "2 stimmt. Du hast aber durch −3 geteilt, eine negative Zahl. Was passiert dann mit dem Zeichen?", rand: "2 und die Richtung stimmen. Woher kommt der Strich? In der Aufgabe steht > ohne Strich.", fehler: [[-2, "Minus geteilt durch Minus ergibt Plus: −6 : (−3)."], [-3, "Du hast −6 + 3 gerechnet. −3x heißt −3 mal x, also teilst du."], [18, "Du hast mal −3 gerechnet. Teile stattdessen durch −3."]], sonst: "Teile beide Seiten durch −3.", hilfen: ["−6 : (−3) = 2.", "Durch eine negative Zahl geteilt: Aus > wird <. Also x < 2."] },
  { frage: "Prüf die Richtung mit x = 0: Wie viel ist 7 − 3 · 0?", wert: 7, ok: "7 > 1 stimmt, die 0 ist eine Lösung. Das passt zu x < 2.", fehler: [[4, "3 · 0 ist 0, nicht 3."], [0, "Nur 3 · 0 ist 0. Die 7 bleibt."]], sonst: "Rechne zuerst 3 · 0.", hilfen: ["3 · 0 = 0.", "7 − 0 = 7."] }],
  { zeig: i => i < 4 ? loesBild(S16, [["7 − 3x > 1"], [["rechte Seite: ?", "−3x ? −6", "−3x > −6", "x < 2"][i], i < 2 ? "t-z" : ""]], null) : loesSpiel(S16, [["7 − 3x > 1"], ["x < 2", "t-z"]], { z: "<", w: 2 }) });

/* ---------- 17 x auf beiden Seiten, 18 Sonderfälle ---------- */
const S17 = $("b-beide");
folge($("a-beide"), [
  { frage: "Rechne auf beiden Seiten − 2x. Wie viele x bleiben links?", einheit: "x", wert: 4, ok: "6x − 2x = 4x. Rechts bleibt 13. Also 4x + 1 > 13.", fehler: [[8, "Du hast 6x + 2x gerechnet. Die 2x gehen weg."], [6, "Auch links musst du 2x abziehen."], [3, "Nimm nur 2x weg, die + 1 bleibt noch stehen. Wie viel ist 6x − 2x?"]], sonst: "Rechne 6x − 2x.", hilfen: ["Von 6x gehen 2x weg.", "6 − 2 = 4, also 4x."] },
  { frage: "4x + 1 > 13. Mach x allein und schreib die ganze Ungleichung auf.", bau: unglFrage, loes: { z: ">", w: 3 }, ok: "Erst − 1: 4x > 12. Dann : 4: x > 3. Probe mit 10: 61 > 33 stimmt.", dreh: "3 stimmt. Du hast das Zeichen aber umgedreht. Geteilt wird durch 4, und 4 ist größer als 0.", fehler: [[12, "4x > 12 ist richtig. Teile noch durch 4."], [3.5, "Du hast + 1 gerechnet. Die + 1 geht mit − 1 weg."], [3.25, "Zieh zuerst die 1 ab. Teile dann durch 4."], [8, "Nach − 1 steht da 4x > 12. 4x heißt 4 mal x, also teilst du."]], sonst: "Zieh zuerst 1 ab. Teile dann durch 4.", hilfen: ["13 − 1 = 12, also 4x > 12.", "12 : 4 = 3, also x > 3."] }],
  { zeig: i => i < 2 ? loesBild(S17, [["6x + 1 > 2x + 13"], [i ? "4x + 1 > 13" : "?x + 1 > 13", i ? "" : "t-z"]], null) : loesSpiel(S17, [["6x + 1 > 2x + 13"], ["x > 3", "t-z"]], { z: ">", w: 3 }) });
const S18 = $("b-sonder"), SF = [["x + 2 > x + 6", "2 > 6", "k", "2 > 6 stimmt nie, egal, was x ist. Es gibt keine Lösung. Man schreibt L = { }.", { a: "Zieh auf beiden Seiten x ab: 2 > 6. Stimmt das?", m: "Setz verschiedene Zahlen ein. Ist x + 2 jemals größer als x + 6?" }], ["x + 2 < x + 6", "2 < 6", "a", "2 < 6 stimmt immer. Du kannst jede Zahl einsetzen.", { k: "Zieh auf beiden Seiten x ab: 2 < 6. Stimmt das?", m: "Such eine Zahl, die nicht passt. Zieh auf beiden Seiten x ab, dann siehst du es." }], ["x + 2 < 6", "x < 4", "m", "Hier fällt x nicht weg: x < 4. Nur Zahlen unter 4 passen.", { k: "Setz 0 ein: 2 < 6. Stimmt das?", a: "Setz 10 ein: 12 < 6. Stimmt das?" }], ["2x + 1 ≥ 2x + 1", "1 ≥ 1", "a", "1 ≥ 1 stimmt immer, weil „oder gleich“ erlaubt ist.", { k: "Zieh auf beiden Seiten 2x ab: 1 ≥ 1. Was heißt der Strich unter dem Zeichen?", m: "Zieh auf beiden Seiten 2x ab. Kommt x dann noch vor?" }]];
const sonderBild = i => { const k = SF[Math.min(i, 3)], add = neuBild(S18, i > 3 ? 160 : 100); text(add, 360, 50, k[0], 52); if (i > 3) text(add, 360, 118, k[1], 48, "t-z"); name(S18, k[0] + (i > 3 ? ", daraus wird " + k[1] : "")); };
folge($("a-sonder"), [{ frage: "Welche Zahlen passen für x?", bau: (z, s) => sortiere(z, { ...s, arten: [["k", "keine"], ["m", "nur manche"], ["a", "alle"]], beiKarte: sonderBild, tipp: "Bring x weg oder allein auf eine Seite. Bleibt ein Satz ohne x übrig, dann schau, ob er stimmt.", ok: "", karten: SF.map(k => ({ t: k[0], art: k[2], ok: k[3], sonst: k[4] })) }) }]);

/* ---------- 19 Handyvertrag ---------- */
const S19 = $("b-text-1");
function geldBild(i, t = 9e3) {
  svgHell(S19); const add = neuBild(S19, 230), E = 30, x0 = 40, y = 92; add(kasten(0, 0, 720, 230, { fill: "#f7f3ea" })); const u = i > 1 ? 6 * weich(t, 300, 1600) : 0; text(add, x0 + 4 * E, 50, "fest", 32);
  add(kasten(x0, y, 8 * E, 56, { fill: "#9dbfe0", stroke: RAND, "stroke-width": 2.5 })); text(add, x0 + 4 * E, y + 29, "8 €", 34);
  if (i < 2) { add(kasten(x0 + 8 * E, y, 250, 56, { fill: "#f6d2b3", stroke: RAND, "stroke-width": 2.5, "stroke-dasharray": "8 6" })); text(add, x0 + 8 * E + 125, y + 29, "x-mal 2 €", 34, "t-klein"); } // Länge ohne Bedeutung: noch ist x offen
  else { reihe(Math.floor(u + 1e-6)).forEach(k => { add(kasten(x0 + (8 + 2 * k) * E, y, 2 * E, 56, { fill: "#f6d2b3", stroke: RAND, "stroke-width": 2.5 })); text(add, x0 + (9 + 2 * k) * E, y + 29, "2", 34); }); add(linie([x0 + 20 * E, y - 26], [x0 + 20 * E, y + 80], { stroke: ROT, "stroke-width": 8 })); text(add, x0 + 20 * E, 40, "20 €", 34); }
  text(add, 360, 196, i < 1 ? "zusammen höchstens 20 €" : i < 2 ? "2x + 8 ≤ 20" : "6-mal 2 € und 8 € sind 20 €", 36); name(S19, i < 2 ? "Ein Balken: 8 Euro fest und x-mal 2 Euro. Zusammen höchstens 20 Euro." : "Ein Balken: 8 Euro und sechsmal 2 Euro reichen genau bis zur Marke bei 20 Euro.");
}
folge($("a-text-1"), [
  { frage: "Welche Ungleichung passt?", antworten: [["2x + 8 ≥ 20", false, "Das hieße: Du gibst mindestens 20 € aus. Du willst aber höchstens 20 € ausgeben."], ["2x + 8 ≤ 20", true, "x Gigabyte kosten 2x Euro, dazu kommen 8 €. Zusammen höchstens 20 €."], ["8x + 2 ≤ 20", false, "Dann würde jedes Gigabyte 8 € kosten. Was kostet einmal, und was kostet jedes Gigabyte?"], ["2x ≤ 20", false, "Da fehlen die 8 €, die du jeden Monat zahlst. So hat auch der Professor sich selbst vergessen."]] },
  { frage: "Löse 2x + 8 ≤ 20. Wie viele GB kannst du im Monat höchstens verbrauchen?", einheit: "GB", wert: 6, ok: "− 8: 2x ≤ 12. Dann : 2: x ≤ 6. Mit 6 GB zahlst du genau 20 €. Weniger geht immer.", fehler: [[14, "Du hast + 8 gerechnet. Die 8 € gehen von den 20 € weg."], [10, "Du hast die 8 € vergessen, die fest dazukommen."], [12, "12 € bleiben für die Gigabyte. Jedes kostet 2 €."], [5, "5 GB kosten 18 €. Es geht noch eins."], [2, "Du hast durch 8 + 2 geteilt. Die 8 € zahlst du nur einmal."]], sonst: "Zieh zuerst 8 ab. Teile dann durch 2.", hilfen: ["20 − 8 = 12, also 2x ≤ 12.", "12 : 2 = 6, also x ≤ 6."] }],
  { zeig: i => i < 2 ? geldBild(i) : spiel(S19, 2200, t => geldBild(2, t)) });

/* ---------- 20 Runden ---------- */
const S20 = $("b-runden"), PARK = "Du hast 30 € für den Freizeitpark. Der Eintritt kostet 7 €, jede Fahrt kostet 4 €. x ist die Zahl der Fahrten: 4x + 7 ≤ 30.", HELM = "Du sparst auf ein Skateboard für 100 €. Du hast schon 15 € und legst jeden Monat 20 € dazu. x ist die Zahl der Monate: 20x + 15 ≥ 100.";
function rundBild(i, t = 9e3) { // 0, 1, 2: Freizeitpark; 3, 4, 5: Sparen
  const spar = i > 2, l = spar ? { z: "≥", w: 4.25 } : { z: "≤", w: 5.75 }, k = i % 3, add = neuBild(S20, k ? 300 : 116); text(add, 360, 48, spar ? "20x + 15 ≥ 100" : "4x + 7 ≤ 30", 50); if (!k) return text(add, 360, 98, spar ? "x ≥ ?" : "x ≤ ?", 40, "t-z"), S20.setAttribute("viewBox", "0 0 720 130"), name(S20, spar ? "20x + 15 ≥ 100" : "4x + 7 ≤ 30");
  text(add, 360, 112, `x ${l.z} ${zahl(l.w)}`, 46, k === 1 ? "" : ""); const y = 210, X = strahl(add, { von: 0, bis: 8, y }), a = X(l.w), e = spar ? 706 : X(0); add(linie([a, y], [e, y], { stroke: GR, "stroke-width": 13, "stroke-linecap": "butt" })); if (spar) add(el("path", { d: `M690 ${y - 17}L714 ${y}L690 ${y + 17}Z`, fill: GR })); else rand(add, X(0), y, true); rand(add, a, y, true); 
  if (k === 2) reihe(9).filter(v => wahr(v, l.z, l.w)).forEach((v, n, L) => { const best = v === (spar ? 5 : 5), c = add(sicht(el("circle", { cx: X(v), cy: y, r: best ? 17 : 11, fill: best ? ZZ : "var(--papier)", stroke: best ? ZZ : GR, "stroke-width": 4 }), weich(t, 200 + (best ? 900 : 0), 400))); if (best) blinkt(c, t, 1400); });
  name(S20, `x ${WORT[l.z]} ${zahl(l.w)} auf dem Zahlenstrahl.${k === 2 ? ` Markiert ist die ganze Zahl 5.` : ""}`);
}
folge($("a-runden"), [
  { frage: "Löse zuerst die Ungleichung: x ≤ …? Noch nicht runden, tipp die Kommazahl ein.", wert: 5.75, ok: "30 − 7 = 23 und 23 : 4 = 5,75. Also x ≤ 5,75.", fehler: [[6, "Runde noch nicht. Wie viel ist 23 : 4 genau?"], [5, "Runde noch nicht. Wie viel ist 23 : 4 genau?"], [9.25, "Du hast + 7 gerechnet. Der Eintritt geht von den 30 € weg."], [7.5, "Der Eintritt fehlt. Zieh zuerst 7 ab."], [23, "23 € bleiben für die Fahrten. Jede kostet 4 €."]], sonst: "Zieh zuerst 7 ab. Teile dann durch 4.", hilfen: ["30 − 7 = 23.", "23 : 4 = 5,75."] },
  { frage: "x ≤ 5,75. Wie viele Fahrten schaffst du höchstens?", einheit: "Fahrten", wert: 5, ok: "Eine angefangene Fahrt gibt es nicht. Bei 6 Fahrten wären es 31 €, das ist zu viel. Hier rundest du ab, auch wenn 5,75 näher an 6 liegt.", fehler: [[6, "6 Fahrten kosten 24 €, mit Eintritt 31 €. Du hast aber nur 30 €."], [5.75, "Eine Dreiviertelfahrt kannst du nicht kaufen."], [4, "4 Fahrten gehen. Es geht aber noch eine mehr."]], sonst: "Such die größte ganze Zahl, die noch kleiner als 5,75 ist.", hilfen: ["5 ist kleiner als 5,75, aber 6 ist schon größer.", "Also höchstens 5 Fahrten."] },
  { frage: "Jetzt sparst du. Löse 20x + 15 ≥ 100: x ≥ …? Noch nicht runden, tipp die Kommazahl ein.", wert: 4.25, ok: "100 − 15 = 85 und 85 : 20 = 4,25. Also x ≥ 4,25.", fehler: [[5, "Runde noch nicht. Wie viel ist 85 : 20 genau?"], [4, "Runde noch nicht. Wie viel ist 85 : 20 genau?"], [5.75, "Du hast + 15 gerechnet. Die 15 € hast du schon, sie gehen von den 100 € weg."], [85, "85 € fehlen noch. Jeden Monat kommen 20 € dazu."]], sonst: "Zieh zuerst 15 ab. Teile dann durch 20.", hilfen: ["100 − 15 = 85.", "85 : 20 = 4,25."] },
  { frage: "x ≥ 4,25. Das Geld kommt immer am Ende eines Monats. Nach wie vielen Monaten reicht es zum ersten Mal?", einheit: "Monate", wert: 5, ok: "Nach 4 Monaten hast du 95 €, nach 5 Monaten 115 €. Hier rundest du auf, auch wenn 4,25 näher an 4 liegt. Setz zur Kontrolle immer beide Zahlen ein.", fehler: [[4, "Nach 4 Monaten hast du 15 + 80 = 95 €. Das reicht noch nicht."], [4.25, "Das Geld kommt nur am Ende eines ganzen Monats."], [6, "Nach 6 Monaten reicht es. Aber reicht es nicht schon früher?"]], sonst: "Such die kleinste ganze Zahl, die größer als 4,25 ist.", hilfen: ["4 ist kleiner als 4,25. Das reicht nicht.", "5 ist die erste ganze Zahl, die passt."] }],
  { zeig: i => { $("t-runden").textContent = i < 2 ? PARK : HELM; $("h-runden").textContent = i < 2 ? "Wie viele Fahrten sind drin?" : "Wie viele Monate musst du sparen?"; if (i === 0) rundBild(0); if (i === 1) rundBild(1); if (i === 2) rundBild(3); if (i === 3) rundBild(4); if (i === 4) spiel(S20, 2400, t => rundBild(5, t)); } });

/* ---------- 21 Üben ---------- */
const SU = $("b-ueben"), pm = v => v < 0 ? `− ${-v}` : `+ ${v}`, kl0 = v => v < 0 ? `(${zahl(v)})` : zahl(v), alleZ = ["<", ">", "≤", "≥"];
/* a·x + c z d als Text, auch mit negativem a: „7 − 3x“ */
const links = (a, c) => a > 0 ? `${a}x ${pm(c)}` : `${c} − ${-a}x`;
const nachBild = (oben, l) => { const von = l.w > 0 ? Math.min(-2, 0) + Math.max(0, l.w - 6) : Math.min(-4, l.w - 2); return loesSpiel(SU, oben, l, { von, bis: von + 10, px: 36 }); };
const vorBild = oben => nurText(oben);
const nurText = l => { const add = neuBild(SU, 34 + l.length * 62); l.forEach(([t, kl = ""], i) => text(add, 360, 48 + i * 62, t, t.length > 22 ? 36 : 48, kl)); name(SU, l.map(z => z[0]).join("; ")); };
const drehT = (a, w) => a < 0 ? `${zahl(w)} stimmt. Du hast aber durch ${zahl(a)} geteilt, eine negative Zahl. Was passiert dann mit dem Zeichen?` : `${zahl(w)} stimmt. Du hast das Zeichen aber umgedreht. Geteilt wird durch ${a}, und ${a} ist größer als 0.`;
const GESEHEN = ["4x + 3 < 23", "5x − 4 ≥ 11", "3 − 2x ≤ 11", "7 − 3x > 1", "10 − 2x ≥ 4", "2x + 8 ≤ 20"];
function zahlen(neg, minusRechts) { let a, c, w, z, d; do { a = zw(2, 7) * (neg ? -1 : 1); w = minusRechts ? -zw(1, 6) : neg ? zw(-5, 6) : zw(2, 8); c = zw(1, 12) * (!neg && Math.random() < .4 ? -1 : 1); z = wuerfel(alleZ); d = a * w + c; } while (w === 0 || d === 0 || d === c || (minusRechts && a * w >= 0) || GESEHEN.includes(`${links(a, c)} ${z} ${zahl(d)}`)); return { a, c, w, z, d, e: a * w, T: `${links(a, c)} ${z} ${zahl(d)}` }; }
function loeseUeb(q, was) { // zwei Schritte: Zahl weg, dann x allein
  const { a, c, w, z, d, e, T } = q, zz = a < 0 ? DREH[z] : z, ax = zahl(a) + "x", weg = pm(-c), L = { z: zz, w };
  return { was, kurz: T, soll: [e, sagt(L)], zeig: i => i > 1 ? nachBild([[T], [sagt(L), "t-z"]], L) : vorBild([[T], [i ? `${ax} ${z} ${zahl(e)}` : `${ax} ${z} ?`, i ? "" : "t-z"]]), schritte: [
    { frage: `Mach zuerst die ${c > 0 ? c : `− ${-c}`} links weg. Dann steht da: ${ax} ${z} …?`, wert: e, ok: `${zahl(d)} ${weg} = ${zahl(e)}, also ${ax} ${z} ${zahl(e)}. Das Zeichen bleibt.`, fehler: [[d + c, `Du hast ${zahl(d)} ${pm(c)} gerechnet. Weg geht die Zahl mit ${weg}.`], [d, "Auf der rechten Seite musst du dasselbe tun wie links."], [w, `${zahl(w)} kommt später bei x heraus. Hier geht es noch um ${ax}.`], [-e, "Die Zahl stimmt, aber das Vorzeichen nicht."]], sonst: `Rechne auf der rechten Seite ${zahl(d)} ${weg}.`, hilfen: [`Links geht die Zahl mit ${weg} weg. Rechts rechnest du dasselbe.`, `${zahl(d)} ${weg} = ${zahl(e)}.`] },
    { frage: `${ax} ${z} ${zahl(e)}. Mach x allein und schreib die ganze Ungleichung auf.`, bau: unglFrage, loes: L, ok: a < 0 ? `${zahl(e)} : (${zahl(a)}) = ${zahl(w)}. Durch eine negative Zahl geteilt, darum dreht sich das Zeichen um: ${sagt(L)}.` : `${zahl(e)} : ${a} = ${zahl(w)}. ${a} ist größer als 0, das Zeichen bleibt: ${sagt(L)}.`, dreh: drehT(a, w), rand: `${zahl(w)} und die Richtung stimmen. Schau noch einmal: ${mitRand(z) ? "In der Aufgabe steht ein Strich unter dem Zeichen." : "In der Aufgabe steht kein Strich unter dem Zeichen."}`, fehler: [[-w, "Die Zahl stimmt fast. Prüf das Vorzeichen."], [e - a, `${ax} heißt ${kl0(a)} mal x. Weg geht das mit Teilen.`], [e, `Teile noch durch ${kl0(a)}.`]], sonst: `Teile beide Seiten durch ${kl0(a)}.`, hilfen: [`${zahl(e)} : ${kl0(a)} = ${zahl(w)}.`, `${a < 0 ? "Durch eine negative Zahl geteilt: Das Zeichen dreht sich um." : `${a} ist größer als 0, das Zeichen bleibt.`} ${sagt(L)}.`] }] };
}
const ARTEN = {
  plus: () => loeseUeb(zahlen(false), "Löse die Ungleichung. x soll allein stehen."),
  minus: () => loeseUeb(zahlen(true), "Löse die Ungleichung. Achte beim Teilen auf das Zeichen."),
  falle: () => loeseUeb(zahlen(false, true), "Löse die Ungleichung. Überleg genau, ob sich das Zeichen umdreht."),
  lesen() { let l; do l = { z: wuerfel(alleZ), w: zw(-5, 5) }; while (!l.w || (l.w === -2 && l.z !== "<") || (l.w === 2 && l.z === "≥")); return { was: "Lies die Ungleichung am Zahlenstrahl ab.", kurz: "Zahlenstrahl " + sagt(l), soll: [sagt(l)], zeig: i => loesBild(SU, [[i ? sagt(l) : "x …", "t-z"]], l, 1, { px: 36 }), schritte: [{ frage: "Welche Ungleichung gehört zu diesem Bild?", bau: unglFrage, loes: l, ok: `Der Punkt bei ${zahl(l.w)} ist ${mitRand(l.z) ? "voll" : "leer"}, gefärbt sind die ${rechtsVon(l.z) ? "größeren" : "kleineren"} Zahlen: ${sagt(l)}.`, rand: "Die Zahl und die Richtung stimmen. Schau auf den Punkt: Ist er voll oder leer?", dreh: `${zahl(l.w)} stimmt. Welche Seite ist gefärbt: die mit den kleineren oder die mit den größeren Zahlen?`, fehler: [[-l.w, "Auf welcher Seite von der 0 steht der Punkt?"]], sonst: "An welcher Zahl steht der Punkt?", hilfen: [`Der Punkt steht bei ${zahl(l.w)}. Er ist ${mitRand(l.z) ? "voll: Die Zahl gehört dazu" : "leer: Die Zahl gehört nicht dazu"}.`, `Gefärbt sind die ${rechtsVon(l.z) ? "größeren" : "kleineren"} Zahlen: ${sagt(l)}.`] }] }; },
  rueck() { let q; do q = zahlen(false); while (q.c < 0 && q.d < 0); const { a, c, w, z, d } = q, V = `${links(a, c)} ${z}`; return { was: "Rückwärts: Die Lösung kennst du, rechts fehlt eine Zahl.", kurz: V + " ? mit " + w, soll: [d], zeig: i => i ? loesSpiel(SU, [[`${V} ${zahl(d)}`], [`x ${z} ${w}`]], { z, w }, { von: -1, bis: 9, px: 36 }) : nurText([[`${V} ?`, "t-z"], [`Lösung: x ${z} ${w}`]]), schritte: [{ frage: `Die Lösung von ${V} … ist x ${z} ${w}. Welche Zahl fehlt rechts?`, wert: d, ok: `Setz die Grenzzahl ${w} ein: ${a} · ${w} ${pm(c)} = ${zahl(d)}. Dort sind beide Seiten gleich.`, fehler: [[a * w, `${a} · ${w} = ${a * w}. Links steht aber auch noch ${pm(c)}.`], [a * w - c, `Links steht ${pm(c)}. Du hast ${pm(-c)} gerechnet.`], [w, `${w} ist die Grenzzahl für x. Setz ihn links ein.`], [w + c, `Links steht ${a}x, nicht x.`]], sonst: `Bei der Grenzzahl sind beide Seiten gleich. Setz also ${w} für x ein.`, hilfen: [`Setz die Grenzzahl ${w} für x ein: ${a} · ${w} = ${a * w}.`, `${a * w} ${pm(c)} = ${zahl(d)}.`] }] }; },
  worte() { const n = zw(6, 40), [w, z, h] = wuerfel([["höchstens", "≤", `${n} oder weniger`], ["mindestens", "≥", `${n} oder mehr`], ["weniger als", "<", `${n} selbst ist nicht erlaubt, nur kleinere Zahlen`], ["mehr als", ">", `${n} selbst ist nicht erlaubt, nur größere Zahlen`], ["nicht mehr als", "≤", `${n} oder weniger`], ["nicht weniger als", "≥", `${n} oder mehr`]]), l = { z, w: n }; return { was: "Übersetze die Wörter in eine Ungleichung.", kurz: w + n, soll: [sagt(l)], zeig: i => nurText([[`x ist ${w} ${n}.`], [i ? sagt(l) : "x …", "t-z"]]), schritte: [{ frage: `x ist ${w} ${n}. Schreib das als Ungleichung.`, bau: unglFrage, loes: l, ok: `„${w[0].toUpperCase() + w.slice(1)} ${n}“ heißt: ${h}. Also ${sagt(l)}.`, rand: `Ist die ${n} selbst erlaubt, wenn x ${w} ${n} ist?`, dreh: `Nenn dir eine Zahl, die ${w} ${n} ist. Ist sie kleiner oder größer als ${n}?`, fehler: [], sonst: `Die Zahl ${n} bleibt stehen.`, hilfen: [`„${w[0].toUpperCase() + w.slice(1)} ${n}“ heißt: ${h}.`, `Also ${sagt(l)}.`] }] }; },
  hoechst() { let a, c, n, r, d; do { a = zw(3, 9); n = zw(3, 9); r = zw(1, a - 1); c = zw(2, 12); d = a * n + r + c; } while (r * 2 < a || d === 30); const [t, f, e, fest] = wuerfel([[`Du hast ${d} € für den Jahrmarkt. Die Fahrt dorthin kostet ${c} €, jede Runde Autoscooter kostet ${a} €.`, "Wie viele Runden kannst du höchstens fahren?", "Runden", "€"], [`Ein Rucksack darf höchstens ${d} kg wiegen. Leer wiegt er ${c} kg. Jedes Buchpaket wiegt ${a} kg.`, "Wie viele Pakete darfst du höchstens einpacken?", "Pakete", "kg"]].slice(0, d < 45 && c < 5 ? 2 : 1)); return textUeb({ t, f, e, fest, a, c, d, n, z: "≤" }); },
  mindest() { let a, c, n, r, d; do { a = zw(5, 20); n = zw(3, 8); r = zw(1, a - 1); c = zw(5, 30); d = a * n + r + c; } while (r * 2 >= a || d === 100); return textUeb({ t: `Du sparst auf etwas für ${d} €. Du hast schon ${c} € und bekommst am Ende von jedem Monat ${a} € dazu.`, f: "Nach wie vielen Monaten reicht es zum ersten Mal?", e: "Monate", fest: "€", a, c, d, n: n + 1, z: "≥" }); }
};
function textUeb({ t, f, e, fest, a, c, d, n, z }) { // höchstens: abrunden, zum ersten Mal: aufrunden. Die Zahlen sind so gewählt, dass normales Runden falsch wäre.
  const T = `${a}x + ${c} ${z} ${d}`, hoch = z === "≤", g = rund((d - c) / a, 2), anders = hoch ? n + 1 : n - 1, ist = (d - c) % a === 0 || Number.isInteger((d - c) / a * 100) ? "=" : "≈";
  return { was: t, kurz: T, soll: [n], zeig: i => nurText(i ? [[T], [`x ${z} ${ist === "≈" ? "≈ " : ""}${zahl(g)}`], [`${n} ${e}`, "t-z"]] : [[`${a}x + ${c} ? ${d}`, "t-z"], ["x: Zahl der " + e]]), schritte: [{ frage: f, einheit: e, wert: n, ok: `${T}, also ${a}x ${z} ${d - c}. ${d - c} : ${a} ${ist} ${zahl(g)}. ${hoch ? `Bei ${anders} wären es ${a * anders + c} ${fest}, das ist zu viel. Also abrunden auf ${n}.` : `Nach ${anders} Monaten sind es ${a * anders + c} €, das reicht nicht. Also aufrunden auf ${n}.`}`,
    fehler: [[anders, hoch ? `Setz ${anders} ein: ${a} · ${anders} + ${c} = ${a * anders + c}. Das ist mehr als ${d}.` : `Setz ${anders} ein: ${a} · ${anders} + ${c} = ${a * anders + c}. Das ist weniger als ${d}.`], [g, `Das ist die Grenze. Gefragt sind aber ganze ${e}.`], ...(hoch ? [[Math.floor(d / a), `Du hast die ${c} ${fest} vergessen, die einmal dazukommen.`], [n - 1, `${n - 1} geht. Es geht aber noch eins mehr.`]] : [[Math.ceil(d / a), `Du hast die ${c} € vergessen, die du schon hast.`], [n + 1, `Nach ${n + 1} Monaten reicht es. Aber reicht es nicht schon früher?`]])].filter(([v], i) => i < 2 || (v !== anders && v !== n)), sonst: `Stell die Ungleichung auf: ${a}x + ${c} ${z} ${d}.`, hilfen: [`${hoch ? "Höchstens" : "Mindestens"} ${d}: ${T}.`, `${d} − ${c} = ${d - c} und ${d - c} : ${a} ${ist} ${zahl(g)}.`, `${hoch ? `${anders} wäre zu viel` : `${anders} reicht noch nicht`}, also ${n}.`] }] };
}
const PLAN = ["plus", "lesen", "rueck", "minus", "falle", "hoechst", "worte", "mindest"];
/* Zwei Denkfehler können dieselbe Zahl ergeben: Es bleibt ein Hinweis je Zahl und keiner bei der richtigen */
const ohneDoppelte = a => { for (const s of a.schritte) { const da = [s.loes ? s.loes.w : s.wert]; s.fehler = s.fehler.filter(([w]) => !da.some(v => nahe(v, w, 1e-6)) && da.push(w)); } return a; };
let richtig = 0, nr = 0, akt = null, soll = 0;
function ueben() {
  let a; do a = ohneDoppelte(ARTEN[PLAN[nr] || wuerfel(PLAN)]()); while (akt && a.kurz === akt.kurz); akt = a; nr++;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was; still(SU); const alt = $("a-ueben"); alt.replaceWith(alt.cloneNode(false));
  folge($("a-ueben"), a.schritte, { offen: true, zeig: i => { a.zeig(i); if (i < a.soll.length) soll = a.soll[i]; }, dann: verraten => {
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => { if (typeof soll === "number") return soll; probeU = soll; return KENNZAHL; }; // für tools/pruefen.mjs

/* ---------- 22 Erwisch ihn: das Seil ---------- */
/* n Stücke sind ab, der Rest liegt daneben. Bis zur roten Marke müssen 4 m übrig bleiben */
function seil(svg, n, { t = 9e3, unten = "" } = {}) {
  const add = neuBild(svg, unten ? 300 : 250), M = 60, x0 = 50, y = 88, rest = 10 - 2 * n; text(add, x0 + 2 * M, 34, "muss übrig bleiben: 4 m", 32, "", "middle").setAttribute("x", 205);
  add(kasten(x0, y - 26, 4 * M, 52, { rx: 8, fill: GR, "fill-opacity": .14, stroke: GR, "stroke-width": 3, "stroke-dasharray": "8 6" }));
  if (rest > 0) add(linie([x0 + 4, y], [x0 + rest * M - 4, y], { stroke: "#b07a35", "stroke-width": 16 }));
  reihe(n).forEach(k => { const x = x0 + (10 - 2 * (k + 1)) * M, u = weich(t, 300 + k * 450, 400); add(linie([x + 8, y + 40 * u], [x + 2 * M - 8, y + 40 * u], { stroke: "#d9a25c", "stroke-width": 16 })); text(add, x + M, y + 40 * u + 34, "2 m", 32, "t-klein").setAttribute("opacity", u); });
  for (let k = 0; k <= 10; k++) add(linie([x0 + k * M, 190], [x0 + k * M, k % 2 ? 200 : 206], { stroke: LEISE, "stroke-width": 2.5 })); add(linie([x0, 190], [x0 + 10 * M, 190], { stroke: LEISE, "stroke-width": 2.5 })); [0, 2, 4, 6, 8, 10].forEach(k => text(add, x0 + k * M, 224, k + "", 32)); text(add, 702, 224, "m", 32); if (unten) text(add, 360, 274, unten, 38, "t-z");
  name(svg, `Ein Seil von 10 m. ${n} Stücke zu 2 m sind abgeschnitten, es bleiben ${rest} m. Mindestens 4 m müssen übrig bleiben.`);
}
seil($("b-erwisch-1"), 0);
erwisch([["Auf beiden Seiten − 10: −2x ≥ −6", "Diese Zeile stimmt. 4 − 10 = −6, und beim Abziehen bleibt das Zeichen."], ["Auf beiden Seiten : (−2): x ≥ 3", null], ["Probe mit der Grenzzahl 3: 10 − 2 · 3 = 4, und 4 ≥ 4 stimmt.", "Diese Rechnung stimmt. Die Grenzzahl allein zeigt aber nicht, ob die Richtung richtig ist."], ["Also schneide ich mindestens 3 Stücke ab.", "Das ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 2: "Auf beiden Seiten : (−2), das Zeichen dreht sich um: x ≤ 3", 4: "" }, tipp: "Durch welche Zahl wird geteilt?", ok: "Er hat durch −2 geteilt und das Zeichen nicht umgedreht. Mit der Grenzzahl allein merkt man das nicht. Man braucht auch eine Zahl, die passen soll." });
const S23 = $("b-erwisch-2");
folge($("a-erwisch-2"), [
  { frage: "Prüf seine Lösung x ≥ 3 mit x = 5. Wie viel Meter Seil bleiben dann übrig?", einheit: "m", wert: 0, ok: "10 − 2 · 5 = 0. Nichts bleibt übrig, es sollten aber mindestens 4 m sein. x ≥ 3 ist also falsch.", fehler: [[10, "5 Stücke zu 2 m werden abgeschnitten. Wie viel bleibt?"], [4, "4 m sollen übrig bleiben. Rechne, wie viel bei 5 Stücken wirklich bleibt."], [40, "Du hast zuerst 10 − 2 gerechnet. Mal kommt vor Minus."], [5, "Jedes Stück ist 2 m lang, nicht 1 m."]], sonst: "5 Stücke zu 2 m sind 10 m. Zieh sie vom Seil ab.", hilfen: ["5 · 2 = 10 m werden abgeschnitten.", "10 − 10 = 0."] },
  { frage: "Löse −2x ≥ −6 richtig und schreib die ganze Ungleichung auf.", bau: unglFrage, loes: { z: "≤", w: 3 }, ok: "Durch −2 geteilt, also dreht sich das Zeichen um: x ≤ 3. Er darf höchstens 3 Stücke abschneiden.", dreh: "Das ist die Lösung vom Professor. Durch −2 geteilt: Was passiert mit dem Zeichen?", rand: "Bei 3 Stücken bleiben genau 4 m. Ist das erlaubt, wenn mindestens 4 m übrig bleiben sollen?", fehler: [[-3, "−6 : (−2) ist positiv."], [12, "Du hast mal −2 gerechnet. Teile stattdessen durch −2."]], sonst: "Teile beide Seiten durch −2.", hilfen: ["−6 : (−2) = 3.", "Durch eine negative Zahl geteilt: Aus ≥ wird ≤. Also x ≤ 3."] }],
  { zeig: i => i === 1 ? spiel(S23, 2900, t => seil(S23, 5, { t, unten: "0 m übrig" })) : i ? spiel(S23, 2100, t => seil(S23, 3, { t, unten: "x ≤ 3" })) : seil(S23, 0, { unten: "bei 5 Stücken bleiben: ?" }) });

/* ---------- 24 Schluss ---------- */
const SE = $("b-ende"), ZIEL = "9 · 25 + 75 = 300";
function schlussFilm(t) { // 9 Kisten, er steigt ein, eine Fliege setzt sich dazu, dann geht es los
  const da = k => k < 9 ? kleinst((t - k * 220) / 480, 0, 1) : 0, geht = weich(t, 2500, 900), x = VOR + (DRIN - VOR) * geht, fu = t < 4300 ? 0 : t < 5200 ? weich(t, 4300, 900) : t < 6400 ? 1 : 1 + weich(t, 6400, 800), sitzt = fu === 1, tuer = weich(t, 7300, 500), fahrt = tuer < 1 ? 0 : kleinst((t - 7800) / 900, .001, 1);
  const f = fu <= 0 ? null : fu <= 1 ? [330 + (567 - 330) * fu + 10 * Math.sin(t / 60) * (1 - fu), 180 + 88 * fu + 14 * Math.sin(t / 90) * (1 - fu)] : [567 + (42 - 567) * (fu - 1), 268 + (309 - 268) * (fu - 1) - 120 * Math.sin(Math.PI * (fu - 1))];
  aufzug(SE, { viele: true, da, tuer, fahrt, fliege: f, kg: fahrt ? (fahrt < 1 ? 300 : 0) : 25 * reihe(9).filter(k => da(k) >= 1).length + 75 * weich(t, 2900, 400) + (sitzt ? 8 : 0), lampe: fahrt ? 0 : geht < 1 ? 0 : sitzt ? (Math.floor(t / 160) % 2 ? -1 : 0) : 1, prof: fahrt ? null : { x, wie: t < 2300 ? WIRFT(Math.abs(Math.sin(t / 140))) : geht < 1 && t > 2500 ? ["steht", { schritt: geht * 3 * Math.PI }] : sitzt ? "erschrickt" : t > 3400 ? "stolz" : "steht", rechts: true }, unten: "", links: geht === 1 ? [[ZIEL, "t-z"]] : [] });
  $("blase-ende").hidden = !profAn || t < 5400;
  name(SE, "9 Kisten und der Professor sind im Aufzug, zusammen genau 300 kg. Eine Fliege setzt sich dazu, die Lampe wird rot. Dann fliegt sie weg, und der Aufzug fährt nach oben. Die übrigen Kisten bleiben unten.");
}
const endeFrage = i => { aufzug(SE, { viele: "frage", prof: { x: DRIN, wie: "steht", rechts: true }, lampe: 0, kg: 75 }); const add = e => (SE.append(e), e); text(add, 600, 300, "?", 90, "t-z"); text(add, 180, 90, ["", "25x + 75 ≤ 300", "25x ≤ 225"][i], 42, "t-z"); name(SE, "Der Professor steht im Aufzug, daneben ein Fragezeichen. Die Waage zeigt 75 kg. Draußen stehen viele Kisten zu je 25 kg. Höchstens 300 kg sind erlaubt."); };
folge($("a-ende"), [
  { frage: "Welche Ungleichung passt?", antworten: [["25x ≤ 300", false, "So hat der Professor gerechnet. Wer fährt außer den Kisten noch mit?"], ["25x + 75 ≤ 300", true, "x Kisten wiegen 25x kg, dazu 75 kg für den Professor. Zusammen höchstens 300 kg."], ["75x + 25 ≤ 300", false, "Dann würde jede Kiste 75 kg wiegen."], ["25x + 75 ≥ 300", false, "Das hieße: mindestens 300 kg. So schwer darf der Aufzug aber höchstens sein."]] },
  { frage: "Rechne auf beiden Seiten − 75. Dann steht da 25x ≤ …?", wert: 225, ok: "300 − 75 = 225. So viel bleibt für die Kisten.", fehler: [[375, "Du hast + 75 gerechnet. Die + 75 geht mit − 75 weg."], [300, "Rechts musst du auch 75 abziehen."]], sonst: "Rechne 300 − 75.", hilfen: ["300 − 70 = 230.", "230 − 5 = 225."] },
  { frage: "25x ≤ 225. Wie viele Kisten darf der Professor höchstens mitnehmen?", einheit: "Kisten", wert: 9, ok: "225 : 25 = 9, also x ≤ 9. Genau 300 kg sind erlaubt. Die übrigen Kisten kommen bei der nächsten Fahrt dran.", fehler: [[12, "12 Kisten waren es ohne den Professor. Jetzt fährt er mit."], [8, "8 Kisten gehen. Aber auch genau 300 kg sind erlaubt."], [200, "25x heißt 25 mal x. Teile durch 25."], [10, "10 · 25 = 250. Das ist mehr als 225."]], sonst: "Teile 225 durch 25.", hilfen: ["4 Kisten wiegen 100 kg, 8 Kisten wiegen 200 kg.", "Dann passt noch eine: 9 · 25 = 225."] }],
  { zeig: i => { const b = $("blase-ende"); if (i < 3) return endeFrage(i); $("schluss").hidden = false; $("ende-titel").textContent = "Geschafft. 9 Kisten und der Professor."; $("ende-text").hidden = true; spiel(SE, 8900, schlussFilm); b.textContent = "Professor Daumen: „300 kg und eine Fliege sind mehr als 300 kg.“"; } });

/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-spiegeln", { gesicht: "verlegen", satz: "„Ich habe mein Regal auch umgedreht. Jetzt liegt alles unten.“" });
nachAntwort("a-runden", { gesicht: "stolz", satz: "„5,75 Fahrten? Bei mir hielt die Achterbahn wirklich kurz vor Schluss an.“" });
nachAntwort("a-erwisch-2", { gesicht: "erschrocken", seite: "links", satz: "„Ich habe 5 Stücke abgeschnitten. Übrig war nur der Knoten.“" });
starten();

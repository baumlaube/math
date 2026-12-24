"use strict";
/* Lektion Teiler und Primzahlen. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben: Blau und Orange = volle Gruppen, Lila = übrig oder gesucht, Grün = Primzahl. */
const KL = "var(--klein)", GR = "var(--gross)", ZZ = "var(--z)", LEISE = "var(--leise)", GUT = "var(--gut)";
const BLAU = "#3b78b5", ORANGE = "#d9772b", LILA = "#a5418f", RAND = "#3b2c21", HOLZ = "#d8a860";
const reihe = n => Array.from({ length: n }, (_, i) => i), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const neuBild = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const text = (add, x, y, t, px = 36, kl = "", anker = "middle") => add(gr(schrift([x, y], t, kl, anker), px));
const sicht = (e, u) => { e.setAttribute("opacity", u); return e; };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 93);
const still = svg => { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove(); };
const name = (svg, t) => svg.setAttribute("aria-label", t);
function spanne(add, x0, x1, y, t, { farbe = LEISE, kl = "", ueber = false, px = 34, u = 1 } = {}) {
  const h = ueber ? 14 : -14, g = add(el("g", { opacity: u })); g.append(el("path", { d: `M${x0} ${y + h}V${y}H${x1}V${y + h}`, fill: "none", stroke: farbe, "stroke-width": 4 }));
  if (t) g.append(gr(schrift([(x0 + x1) / 2, y + (ueber ? -1 : 1) * (px * .5 + 10)], t, kl), px)); return g;
}
/* Perle, Punkt oder Bonbon */
const perle = (add, x, y, r, f = BLAU, u = 1) => add(el("circle", { cx: x, cy: y, r, fill: f, stroke: RAND, "stroke-width": r > 8 ? 2 : 1.2, opacity: u }));
/* ---------- Rechnen ---------- */
const teilerVon = n => reihe(n).map(i => i + 1).filter(t => n % t === 0), prim = n => n > 1 && teilerVon(n).length === 2, ggt = (a, b) => b ? ggt(b, a % b) : a, kgv = (a, b) => a * b / ggt(a, b);
const quer = n => [...String(n)].reduce((s, z) => s + +z, 0), faktoren = n => { const f = []; for (let p = 2; n > 1; p++) while (n % p === 0) { f.push(p); n /= p; } return f; };
const und = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " und " + l[l.length - 1];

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
function folge(ziel, schritte, { zeig = () => {}, ende = null, offen = false, dann = () => {} } = {}) {
  const n = schritte.length; let verraten = false;
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon${schritte[i - 1].neutral ? " offen" : ""}">${schritte[i - 1].neutral ? "" : "<strong>Richtig.</strong> "}${vorher}</span>` : "") + (n > 1 ? `<span class="nr">Schritt ${i + 1} von ${n}</span>` : "") + s.frage;
    const ok = () => s.antworten ? s.antworten.find(a => a[1])[2] : s.ok;
    const fertig = (aus, stufe = 0, frueh = false) => {
      if (stufe >= (s.hilfen?.length || 99)) verraten = true;
      if (letzt || frueh) { if (!offen) geloest(ziel, aus); zeig(n); return dann(verraten); }
      los(i + 1, ok()); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel);
    };
    zeig(i);
    if (s.antworten) return wahl(ziel, { ...s, frage, fertig });
    if (s.bau) return s.bau(ziel, { ...s, frage, fertig });
    const fertigWert = !letzt && ende !== null && ende !== s.wert ? ende : null;
    aufgabe(ziel, { einheit: "", tol: .0004, ...s, auch: fertigWert ?? s.auch ?? s.wert, fehler: (s.fehler || []).filter(([w]) => !nahe(w, s.wert, 1e-6) && !nahe(w, s.auch ?? s.wert, 1e-6) && (fertigWert === null || !nahe(w, fertigWert, 1e-6))).map(([wert, text]) => ({ wert, text })), frage, offen: true, dann: (v, h) => {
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
function mehrfach(ziel, { frage, zahlen, ist, warum, fehlt, hilfen, ok, fertig }) {
  const { box, aus, sag } = huelle(ziel, frage, `<div class="zahlen" role="group" aria-label="Zahlen zum Antippen"></div><div class="fuss-knoepfe">${PRUEFEN}${HILFE}</div>`), an = new Set(), h = box.querySelector(".hilfe"), stufe = hilfeKnopf(h, aus, hilfen);
  zahlen.forEach(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.setAttribute("aria-pressed", "false"); box.querySelector(".zahlen").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; an.has(n) ? an.delete(n) : an.add(n); b.classList.toggle("an", an.has(n)); b.setAttribute("aria-pressed", an.has(n)); }; });
  box.querySelector(".haupt").onclick = () => { const falsch = zahlen.find(n => an.has(n) && !ist(n)), offen = zahlen.filter(n => ist(n) && !an.has(n));
    if (!an.size) return sag(false, "Tipp zuerst alle passenden Zahlen an. Dann auf „Prüfen“.");
    if (falsch !== undefined) return sag(false, warum(falsch) + " Tipp sie noch einmal an, dann ist sie wieder weg.");
    if (offen.length) return sag(false, `Alles, was du angetippt hast, stimmt. ${offen.length === 1 ? "Eine Zahl fehlt" : offen.length + " Zahlen fehlen"} noch. ${fehlt ? fehlt(offen) : ""}`);
    box.classList.add("geloest"); box.querySelector(".fuss-knoepfe").hidden = true; box.querySelectorAll(".an").forEach(b => { b.classList.add("gut"); }); sag(true, ok); fertig(aus, stufe()); };
}
/* Vermuten: Jede Antwort zählt, geprüft wird im nächsten Schritt. antworten: [[Knopf, Rückmeldung]] */
const vermute = antworten => ({ neutral: true, bau(ziel, s) { const { box } = huelle(ziel, s.frage, '<div class="auswahl"></div>'); antworten.forEach(([t, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b); b.onclick = () => { this.ok = rueck; s.fertig(box.querySelector(".antwort")); }; }); } });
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

/* ---------- 1 Das Podest ---------- */
function kiste(add, x, y, s, { f = HOLZ, dreh = 0 } = {}) { // x, y: links unten
  const g = add(el("g", { transform: `translate(${x} ${y}) rotate(${dreh} ${s} 0)` })); g.append(kasten(1.5, -s + 1.5, s - 3, s - 3, { rx: s * .06, fill: f, stroke: RAND, "stroke-width": s > 45 ? 4 : 3 }), el("path", { d: `M${s * .2} ${-s * .2}L${s * .8} ${-s * .8}M${s * .16} ${-s * .84}H${s * .84}M${s * .16} ${-s * .16}H${s * .84}`, stroke: RAND, "stroke-width": s * .05, "stroke-linecap": "round", opacity: .55, fill: "none" })); return g;
}
const UEBRIG = "#cf8fc3";
/* n Kisten in r Reihen übereinander. Gibt [x, y, übrig?] in Kistenbreiten zurück, y nach oben */
const podest = (n, r) => { const w = Math.floor(n / r); return reihe(n).map(i => i < r * w ? [i % w, Math.floor(i / w), false] : [w + .7 + (i - r * w) * 1.15, 0, true]); };
function kistenFrage(t) {
  const svg = $("b-kisten-1"), add = neuBild(svg, 350), s = 50, n = 13, b = 296, q = podest(n, 5), u = i => t < 0 ? 0 : weich(t, 400 + i * 170, 700);
  add(linie([20, b + 2], [700, b + 2], { stroke: LEISE, "stroke-width": 4 }));
  reihe(n).forEach(i => { const von = [32 + i * 50.4, b], [x, y, rest] = q[i], bis = [180 + x * s, b - y * s], p = misch(von, bis, u(i)); kiste(add, p[0], p[1] - 40 * Math.sin(Math.PI * u(i)), s - .5, { f: rest && u(i) > .5 ? UEBRIG : HOLZ }); });
  if (t < 0) { text(add, 360, 120, "5 Reihen übereinander", 38, ""); text(add, 360, 176, "übrig: ?", 40, "t-z"); text(add, 360, 330, "13 Kisten", 34); }
  else { const v = weich(t, 3300, 400); sicht(text(add, 490, 146, "13 : 5 = 2 Rest 3", 40, ""), v); sicht(text(add, 410, 210, "3 übrig", 40, "t-z"), v); sicht(text(add, 90, 170, "5 Reihen", 34, ""), v); sicht(text(add, 230, 326, "je 2", 34), v); }
  name(svg, t < 0 ? "13 Kisten stehen nebeneinander. Daraus sollen 5 gleich lange Reihen übereinander werden." : "5 Reihen übereinander mit je 2 Kisten. 3 Kisten sind übrig.");
}
folge($("a-kisten-1"), [{ frage: "Wie viele Kisten bleiben bei 5 Reihen übrig?", einheit: "Kisten", wert: 3, ok: "In jede Reihe kommen 2 Kisten. Das sind 5 · 2 = 10. Von 13 bleiben 3 übrig. Auch 5 Reihen gehen nicht auf.",
  fehler: [[1, "1 blieb bei 2, 3 und 4 Reihen übrig. Jetzt sind es 5 Reihen. Verteil die Kisten neu."], [2, "2 Kisten kommen in jede Reihe. Gefragt ist, wie viele übrig bleiben."], [8, "Dann wäre in jeder Reihe nur 1 Kiste. Es passen noch mehr hinein."], [0, "5 · 2 = 10 und 5 · 3 = 15. Die 13 liegt dazwischen."], [10, "10 Kisten stehen in den Reihen. Wie viele sind dann übrig?"], [2.6, "Kisten kannst du nicht zersägen. Wie viele ganze Kisten bleiben übrig?"]],
  sonst: "Gib jeder Reihe eine Kiste, dann noch eine. Reicht es für eine dritte Runde?", hilfen: ["5 Reihen mit je 1 Kiste sind 5 Kisten. 5 Reihen mit je 2 Kisten sind 10.", "Für 3 in jeder Reihe bräuchte er 15 Kisten. Es bleibt bei je 2.", "13 − 10 = 3."] }], { zeig: i => i ? spiel($("b-kisten-1"), 3800, kistenFrage) : kistenFrage(-1) });

/* Die Werkstatt im Film. kisten: [[x, y, Farbe, Drehung]] in Bildpunkten, links unten */
const BODEN = 352, KS = 40;
function werkstatt(svg, { kisten = [], prof = null, stern = 0, an = false, blick = "" }) {
  svg.setAttribute("viewBox", "0 0 720 420"); svg.replaceChildren(); svg.classList.add("hell"); const add = e => (svg.append(e), e);
  add(kasten(0, 0, 720, 420, { fill: "#e6eef0" })); add(kasten(0, 330, 720, 90, { fill: "#b9a083" })); add(linie([0, 330], [720, 330], { stroke: "#927a5e", "stroke-width": 4 }));
  add(kasten(40, 90, 120, 120, { fill: "#cdeafc", stroke: "#8a6a3e", "stroke-width": 8 })); add(el("path", { d: "M100 90V210M40 150H160", stroke: "#8a6a3e", "stroke-width": 5 }));
  add(linie([LX, 0], [LX, 34], { stroke: RAND, "stroke-width": 4 })); if (an) add(el("circle", { cx: LX, cy: 72, r: 46, fill: "#ffe88a", opacity: .75 })); add(el("circle", { cx: LX, cy: 66, r: 13, fill: an ? "#ffd23f" : "#c9c9c4", stroke: RAND, "stroke-width": 3 })); add(el("path", { d: `M${LX - 34} 60L${LX - 14} 32H${LX + 14}L${LX + 34} 60Z`, fill: "#4e7a68", stroke: RAND, "stroke-width": 3, "stroke-linejoin": "round" }));
  const malK = () => kisten.forEach(([x, y, f = HOLZ, d = 0]) => kiste(add, x, y, KS, { f, dreh: d })); malK();
  if (prof) { svg.closest(".seite")?.querySelector(".blase:not([hidden])")?.style.setProperty("--sp", Math.min(Math.max(prof.x / 7.2, 8), 92) + "%"); const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${prof.x} ${prof.y ?? BODEN}) rotate(${prof.dreh || 0}) scale(${(prof.blick || 1) * .95} .95)` })); g.innerHTML = profBild(prof.wie || "steht"); }
  if (stern) for (const i of reihe(5)) { const w = (i - 2) * .6 - Math.PI / 2, r = 40 + 40 * stern; add(sicht(linie([prof.x + Math.cos(w) * r, BODEN + 6 + Math.sin(w) * r * .4], [prof.x + Math.cos(w) * (r + 16), BODEN + 6 + Math.sin(w) * (r + 16) * .4], { stroke: "#7a5a30", "stroke-width": 5 }), 1 - stern)); }
}
const LX = 392;
const stand = (n, r, x0) => podest(n, r).map(([x, y, rest]) => [x0 + x * KS, BODEN - y * KS, rest ? UEBRIG : HOLZ, 0]);
const zug = (a, b, t) => a.map((p, i) => { const u = weich(t, i * 45, 600), q = b[i]; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u - 26 * Math.sin(Math.PI * u), u > .5 ? q[2] : p[2], 0]; });
const zeitlauf = alt => (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
/* Denkblase: 13 Kisten sollen gleich lange Reihen werden. Geht das? */
const PODEST_BLASE = { x: 430, y: -154, b: 284, h: 296, kopf: [612, 194] };
const dreizehn = g => { denkText(g, 546, -78, "13", 60); kiste(e => (g.append(e), e), 588, -54, 48); denkPfeil(g, [572, -38], [572, -8]); };
const gleicheReihen = g => { dreizehn(g); for (const i of reihe(3)) g.append(kasten(478, 6 + i * 36, 134, 29, { rx: 4, fill: "#f7ecd6", stroke: "#8a6a3e", "stroke-width": 4, "stroke-dasharray": "9 6" })); denkText(g, 654, 58, "?", 92, DENKFRAGE); };
const gehtAuf = g => { dreizehn(g); for (const i of reihe(12)) kiste(e => (g.append(e), e), 490 + i % 4 * 42, 39 + Math.floor(i / 4) * 42, 41); }; // sein Denkfehler: ein volles Rechteck, die übrige Kiste ahnt er nicht
async function szenePodest(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; }, zeit = zeitlauf(alt), X0 = 170, PX = 610;
  blase.hidden = true; ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen will an eine Lampe. In seiner Denkblase sollen aus 13 Kisten gleich lange Reihen werden, daneben steht ein Fragezeichen. Dann stellt er sich ein volles Rechteck aus Kisten vor. Er baut ein Podest mit 4, dann mit 3, dann mit 2 gleich langen Reihen. Jedes Mal bleibt eine Kiste übrig. Er stellt sie oben an den Rand und steigt darauf. Sie kippt, und er landet auf dem Boden. In der Denkblase steht wieder die Frage."></svg>';
  const svg = ziel.firstChild, R0 = reihe(13).map(i => [18 + i * KS, BODEN, HOLZ, 0]), R4 = stand(13, 4, 230), R3 = stand(13, 3, 210), R2 = stand(13, 2, X0), rechts = X0 + 6 * KS, oben = BODEN - 2 * KS;
  const auf = [rechts - 20, oben], mitExtra = (p, d = 0) => [...R2.slice(0, 12), [p[0], p[1], UEBRIG, d]], liegt = mitExtra([rechts + 34, BODEN]), unten = ["sitzt", { gesicht: "verlegen" }], aus = "„Die letzte war eine zu viel.“";
  const bild = o => { werkstatt(svg, o); denkRaum(svg, 164, "#e6eef0"); svg.firstChild.after(linie([LX, -164], [LX, 2], { stroke: RAND, "stroke-width": 4 })); svg.append(linie([LX, -2], [LX, 4], { stroke: RAND, "stroke-width": 4 })); }; // das Kabel der Lampe geht bis oben
  const frageAmEnde = () => denkBlase(svg, { ...PODEST_BLASE, kopf: [574, 232] }, gleicheReihen);
  if (ruhig) { sag(aus); bild({ kisten: liegt, prof: { x: 560, wie: unten } }); frageAmEnde(); return fertig(); }
  bild({ kisten: R0, prof: { x: PX, wie: ["steht", { arm: [40, 150] }] } }); await warte(600); if (alt()) return;
  await denkAblauf(svg, alt, PODEST_BLASE, gleicheReihen, gehtAuf); if (alt()) return;
  let vor = R0; for (const [r, ziel2, s] of [[4, R4, "„4 Reihen. Eine bleibt übrig.“"], [3, R3, "„3 Reihen. Wieder eine.“"], [2, R2, "„2 Reihen. Schon wieder!“"]]) {
    await zeit(600, u => { if (u > .6 && blase.dataset.r !== r + "") { sag(s); blase.dataset.r = r; } bild({ kisten: zug(vor, ziel2, u * 1200), prof: { x: PX } }); }); if (alt()) return;
    bild({ kisten: ziel2, prof: { x: PX, wie: r === 2 ? ["steht", { gesicht: "erschrocken" }] : "peilt" } }); await warte(500); if (alt()) return; vor = ziel2; }
  const a = R2[12]; delete blase.dataset.r; sag("„Dann kommt sie eben obendrauf.“"); await zeit(600, u => bild({ kisten: mitExtra([a[0] + (auf[0] - a[0]) * u, a[1] + (auf[1] - a[1]) * Math.sin(u * Math.PI / 2)]), prof: { x: PX, wie: "steht" } })); if (alt()) return;
  const P = [rechts + 4, oben - KS];
  await zeit(550, u => bild({ kisten: mitExtra(auf), prof: { x: PX + (P[0] - PX) * u, y: BODEN + (P[1] - BODEN) * Math.sin(u * Math.PI / 2) - 20 * Math.sin(u * Math.PI), wie: ["steht", { arm: [100, 150], arm2: [-60, -90] }] } })); if (alt()) return;
  await zeit(650, u => { const w = 5 * Math.sin(u * 3 * Math.PI) * u; bild({ kisten: mitExtra(auf, Math.max(w, 0)), prof: { x: P[0], y: P[1], dreh: w, wie: u < .4 ? ["steht", { arm: [150, 172, 1.1], arm2: [-50, -80] }] : ["erschrickt", {}] } }); }); if (alt()) return; blase.hidden = true;
  const F = [560, BODEN]; await zeit(420, u => bild({ kisten: mitExtra([auf[0] + (rechts + 34 - auf[0]) * u, auf[1] + (BODEN - auf[1]) * u * u], 90 * u), prof: { x: P[0] + (F[0] - P[0]) * u, y: P[1] + (F[1] - P[1]) * u * u, wie: "erschrickt" } })); if (alt()) return;
  await zeit(300, u => bild({ kisten: liegt, stern: Math.max(u, .01), prof: { x: F[0], wie: ["sitzt", { gesicht: "erschrocken" }] } })); if (alt()) return;
  sag(aus); bild({ kisten: liegt, prof: { x: F[0], wie: unten } }); await denkBlende(frageAmEnde(), 0, 1); await warte(1100); if (!alt()) fertig();
}
beimZeigen["kisten-1"] = einmal(filmBuehne($("kisten-1"), szenePodest));

/* ---------- 2 Teiler ---------- */
/* 12 Punkte in Reihen mit je w. Der Griff rechts wird gezogen. */
const ZELL = 34, TX = 20;
function punkteBild(w, n = 12) {
  const svg = $("b-teiler-1"), voll = Math.floor(n / w), rest = n % w, add = neuBild(svg, 446);
  reihe(n).forEach(i => { const r = Math.floor(i / w); perle(add, TX + (i % w + .5) * ZELL, 24 + (r + .5) * ZELL, 13, r < voll ? BLAU : LILA); });
  const x = TX + w * ZELL + 6; add(linie([x, 16], [x, 432], { stroke: ZZ, "stroke-width": 6 })); add(el("circle", { cx: x, cy: 300, r: 24, fill: ZZ })); add(el("path", { d: `M${x - 6} 291l-8 9l8 9M${x + 6} 291l8 9l-8 9`, fill: "none", stroke: "var(--papier)", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  text(add, 596, 70, `je Reihe: ${w}`, 35); text(add, 596, 126, voll === 1 ? "1 Reihe" : `${voll} Reihen`, 35, "t-gross"); text(add, 596, 182, rest ? `übrig: ${rest}` : "übrig: 0", 35, "t-z");
  name(svg, `12 Punkte in Reihen mit je ${w}. ${voll} volle ${voll === 1 ? "Reihe" : "Reihen"}, ${rest} übrig.`);
}
/* Nach dem Lösen: 2 Reihen mit je 6 drehen sich zu 6 Reihen mit je 2 */
function drehen(t) {
  const svg = $("b-teiler-1"), add = neuBild(svg, 380), c = 46, u = weich(t, 1300, 1300), w = Math.PI / 2 * u, M = [230, 190];
  reihe(12).forEach(i => { const x = (i % 6 - 2.5) * c, y = (Math.floor(i / 6) - .5) * c; perle(add, M[0] + x * Math.cos(w) - y * Math.sin(w), M[1] + x * Math.sin(w) + y * Math.cos(w), 17, i < 6 ? BLAU : ORANGE); });
  sicht(text(add, 550, 120, "2 · 6 = 12", 42), weich(t, 300, 400)); sicht(text(add, 550, 200, "6 · 2 = 12", 42), weich(t, 2700, 400)); sicht(text(add, 550, 280, "2 und 6", 42, "t-z"), weich(t, 3300, 400));
  name(svg, "2 Reihen mit je 6 Punkten drehen sich. Jetzt sind es 6 Reihen mit je 2 Punkten.");
}
(() => {
  const ziel = $("a-teiler-1"), alle = teilerVon(12), da = new Set(), svg = $("b-teiler-1"); let w = 5;
  const { box, aus, sag } = huelle(ziel, "Finde alle 6 Längen, bei denen kein Punkt übrig bleibt. Bleibt nichts übrig? Dann tipp auf „Geht auf“.", `<div class="stufen"><button type="button" class="zahl" aria-label="ein Punkt weniger je Reihe">−</button><output></output><button type="button" class="zahl" aria-label="ein Punkt mehr je Reihe">+</button><button type="button" class="haupt">${symbol("check")}Geht auf</button>${HILFE}</div><p class="gefunden">Gefunden: <span>noch keine</span></p>`);
  const zu = () => box.classList.contains("geloest"), stell = v => { if (zu()) return; w = Math.min(Math.max(v, 1), 12); punkteBild(w); box.querySelector("output").textContent = w; }, [weniger, mehr] = box.querySelectorAll(".zahl");
  weniger.onclick = () => stell(w - 1); mehr.onclick = () => stell(w + 1);
  let zieht = false; const ort2 = e => { const r = svg.getBoundingClientRect(); stell(Math.round(((e.clientX - r.left) / r.width * 720 - TX - 6) / ZELL)); };
  svg.addEventListener("pointerdown", e => { if (zu()) return; zieht = true; svg.setPointerCapture(e.pointerId); ort2(e); }); svg.addEventListener("pointermove", e => zieht && ort2(e)); for (const x of ["pointerup", "pointercancel"]) svg.addEventListener(x, () => { zieht = false; });
  box.querySelector(".haupt").onclick = () => { if (zu()) return;
    if (12 % w) return sag(false, `Bei ${w} je Reihe ${12 % w === 1 ? "bleibt 1 Punkt" : `bleiben ${12 % w} Punkte`} übrig, im Bild lila.`);
    if (da.has(w)) return sag(false, `Die ${w} hast du schon. Such weiter.`);
    da.add(w); box.querySelector(".gefunden span").textContent = [...da].sort((a, b) => a - b).join(", ");
    if (da.size < 6) { const k = alle.filter(v => !da.has(v)); aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Ja.</strong> 12 : ${w} = ${12 / w}, kein Rest. ${k.length === 1 ? "Eine fehlt" : k.length + " fehlen"} noch.${k.every(v => v === 1 || v === 12) ? " Denk auch an ganz kurze und ganz lange Reihen." : ""}</p>`; return inSicht(aus); }
    box.classList.add("geloest"); box.querySelector(".stufen").hidden = true; sag(true, "1, 2, 3, 4, 6 und 12 heißen <strong>Teiler von 12</strong>: Beim Teilen bleibt kein Rest. Die 1 und die 12 selbst gehören immer dazu. Dreh das Rechteck, dann hast du gleich zwei Teiler: 2 Reihen mit je 6 werden zu 6 Reihen mit je 2."); geloest(ziel, aus); svg.style.cursor = "auto"; spiel(svg, 3900, drehen); };
  box.querySelector(".hilfe").onclick = () => { const k = alle.find(v => !da.has(v)); stell(k); aus.className = "antwort hinweis"; aus.innerHTML = `<p>Stell ${k} je Reihe ein, so wie jetzt im Bild. Bleibt ein Punkt übrig? Wenn nicht, tipp auf „Geht auf“.</p>`; inSicht(aus); };
  stell(5);
})();

/* Teilerpaare mit Bögen */
function bogenBild(svg, n) {
  const l = teilerVon(n), k = l.length, add = neuBild(svg, 260), X = i => 70 + i * 580 / (k - 1), y = 206;
  reihe(k / 2).forEach(i => { const a = X(i), b = X(k - 1 - i); add(el("path", { d: `M${a} ${y - 28}C${a} ${y - 60 - (k / 2 - i) * 38} ${b} ${y - 60 - (k / 2 - i) * 38} ${b} ${y - 28}`, fill: "none", stroke: [GR, KL, ZZ][i % 3], "stroke-width": 5 })); });
  l.forEach((t, i) => text(add, X(i), y, t, 46)); name(svg, `Die Teiler von ${n}: ${l.join(", ")}. Bögen verbinden ${reihe(k / 2).map(i => `${l[i]} und ${l[k - 1 - i]}`).join(", ")}.`);
}
bogenBild($("b-heft-teiler"), 28);
$("heft-1").innerHTML = heftSchritte([["Fang bei 1 an. 1 mal 28 ist 28.", "1 · 28"], ["Dann die 2. 28 : 2 = 14, kein Rest.", "2 · 14"], ["Die 3: 28 : 3 = 9 Rest 1. Die 3 ist kein Teiler.", ""], ["Die 4: 28 : 4 = 7, kein Rest.", "4 · 7"], ["Die 5 und die 6 gehen nicht ohne Rest. Bei der 7 hörst du auf: 7 · 4 ist dasselbe Paar wie 4 · 7. Ab hier kommen nur noch dieselben Paare umgedreht.", ""], ["Jetzt alle der Größe nach. T(28) heißt: alle Teiler von 28. In den Klammern { } steht die Liste.", "T(28) = {1; 2; 4; 7; 14; 28}"]]);

function paare36(t) {
  const svg = $("b-teiler-3"), add = neuBild(svg, t < 0 ? 120 : 330);
  if (t < 0) { text(add, 360, 60, "? · ? = 36", 54); return name(svg, "Fragezeichen mal Fragezeichen gleich 36"); }
  [[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]].forEach(([a, b], i) => sicht(text(add, 360, 46 + i * 60, `${a} · ${b} = 36`, 44, i === 4 ? "t-z" : ""), weich(t, 300 + i * 600, 400))); name(svg, "1 mal 36, 2 mal 18, 3 mal 12, 4 mal 9, 6 mal 6");
}
folge($("a-teiler-3"), [{ frage: "Tipp alle Teiler von 36 an.", bau: mehrfach, zahlen: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 24, 36], ist: n => 36 % n === 0,
  warum: n => `${n} ist kein Teiler von 36: 36 : ${n} = ${Math.floor(36 / n)} Rest ${36 % n}.`, fehlt: o => o.includes(1) || o.includes(36) ? "Denk an die 1 und an die Zahl selbst." : o.includes(6) ? "Welche Zahl mal sich selbst ist 36?" : `Zu jedem Teiler gibt es einen Partner. ${36 / o[0]} · ? = 36`,
  hilfen: ["1 · 36 und 2 · 18 sind schon zwei Paare.", "3 · 12 und 4 · 9 gehen auch. Die 5 geht nicht.", "6 · 6 = 36. Die 6 zählt nur einmal. Alle Teiler: 1, 2, 3, 4, 6, 9, 12, 18, 36."], ok: "Die 36 hat 9 Teiler. Bei 6 · 6 sind beide Partner gleich, darum zählt die 6 nur einmal." }], { zeig: i => i ? spiel($("b-teiler-3"), 3200, paare36) : paare36(-1) });

/* Vielfache: Sprünge auf dem Zahlenstrahl, dann eine Tabelle zum Einsortieren */
function spruenge(t) {
  const svg = $("b-vielfache"), add = neuBild(svg, 190), X = n => 40 + n * 10.3, y = 120;
  add(linie([30, y], [700, y], { stroke: "var(--text)", "stroke-width": 4 })); reihe(6).forEach(i => { const n = i * 12, neu = i === 5; add(linie([X(n), y - 10], [X(n), y + 10], { stroke: neu ? ZZ : "var(--text)", "stroke-width": 4 })); if (i) add(el("path", { d: `M${X(n - 12)} ${y - 16}Q${X(n - 6)} ${y - 92} ${X(n)} ${y - 16}`, fill: "none", stroke: neu ? ZZ : GR, "stroke-width": 5, "stroke-dasharray": neu ? "9 7" : "none" })); text(add, X(n), y + 40, neu ? "?" : n, 38, neu ? "t-z" : ""); });
  name(svg, "Zahlenstrahl mit Sprüngen von 12: 12, 24, 36, 48. Die nächste Zahl fehlt.");
}
const VK = [[3, "t"], [24, "v"], [5, "k"], [1, "t"], [18, "k"], [120, "v"], [6, "t"]];
function vtafel(i) {
  const svg = $("b-vielfache"), add = neuBild(svg, 262), S = { t: [110, "Teiler", GR, 204], v: [361, "Vielfache", KL, 274], k: [612, "keins", LEISE, 204] }, z = { t: 0, v: 0, k: 0 };
  for (const a in S) { const [x, t, f, w] = S[a]; add(kasten(x - w / 2, 60, w, 190, { rx: 10, fill: "none", stroke: f, "stroke-width": 4 })); text(add, x, 32, t + (a === "k" ? "" : " von 12"), 31); }
  VK.slice(0, i).forEach(([n, a]) => { const k = z[a]++; text(add, S[a][0] - 52 + (k % 2) * 104, 106 + Math.floor(k / 2) * 64, n, 44); });
  if (i >= VK.length) { text(add, S.t[0] + 52, 170, 12, 44, "t-z"); text(add, S.v[0] - 52, 170, 12, 44, "t-z"); }
  name(svg, "Drei Felder: Teiler von 12, Vielfache von 12, keins von beiden. Einsortiert: " + (VK.slice(0, i).map(v => v[0]).join(", ") || "noch nichts"));
}
folge($("a-vielfache"), [
  { frage: "12, 24, 36, 48: Welches Vielfache von 12 kommt als nächstes?", wert: 60, ok: "48 + 12 = 60. Das ist 5 · 12.", fehler: [[50, "50 steht nicht in der Zwölferreihe. Spring um 12 weiter."], [6, "6 ist ein Teiler von 12. Gesucht ist die nächste Zahl in der Zwölferreihe."], [72, "Du hast eine Zahl übersprungen."], [96, "Du hast 48 verdoppelt. Es kommt nur 12 dazu."]], sonst: "Spring von 48 aus um 12 weiter.", hilfen: ["Jeder Sprung ist 12 lang.", "48 + 12 = 60."] },
  { frage: "Wohin gehört diese Zahl?", bau: (z, s) => sortiere(z, { ...s, arten: [["t", "Teiler von 12"], ["v", "Vielfaches von 12"], ["k", "keins von beiden"]], beiKarte: vtafel, tipp: "Zwei Fragen: Passt die Zahl ohne Rest in die 12 hinein? Oder steht sie in der Zwölferreihe?", ok: "Und die 12 selbst? Sie ist beides: Teiler von 12 und Vielfaches von 12, denn 1 · 12 = 12.", karten: [
    { t: "3", art: "t", ok: "12 : 3 = 4, kein Rest.", sonst: { v: "3 steht nicht in der Zwölferreihe. Aber passt die 3 in die 12 hinein?", k: "Teile 12 durch 3. Bleibt ein Rest?" } },
    { t: "24", art: "v", ok: "24 = 2 · 12.", sonst: { t: "24 ist größer als 12. Sie passt nicht in die 12 hinein. Aber die 12 passt in die 24.", k: "Schau in die Zwölferreihe." } },
    { t: "5", art: "k", ok: "12 : 5 = 2 Rest 2, und in der Zwölferreihe steht die 5 auch nicht.", sonst: { t: "12 : 5 = 2 Rest 2. Da bleibt etwas übrig.", v: "Das kleinste Vielfache von 12 ist hier die 12." } },
    { t: "1", art: "t", ok: "12 : 1 = 12. Die 1 ist Teiler von jeder ganzen Zahl.", sonst: { v: "Die Zwölferreihe beginnt erst bei 12.", k: "Teile 12 durch 1. Bleibt ein Rest?" } },
    { t: "18", art: "k", ok: "18 liegt zwischen 12 und 24. Und in die 12 passt sie nicht hinein.", sonst: { t: "18 ist größer als 12, sie passt nicht in die 12 hinein.", v: "12, 24, 36: Die 18 ist nicht dabei." } },
    { t: "120", art: "v", ok: "120 = 10 · 12.", sonst: { t: "120 ist viel größer als 12. Passt die 12 in die 120?", k: "Wie viel ist 10 · 12?" } },
    { t: "6", art: "t", ok: "12 : 6 = 2, kein Rest.", sonst: { v: "In die 6 passt keine 12 hinein. Aber umgekehrt?", k: "Teile 12 durch 6. Bleibt ein Rest?" } }] }) }],
  { zeig: i => { if (i === 0) spruenge(); if (i === 2) $("regel-v").hidden = false; } });

/* ---------- 3 Teilbarkeit ---------- */
/* 37 Perlen: 3 Stangen, 7 Einer. t: In jeder Stange trennen sich zwei Fünfer */
function fuenfer(t) {
  const svg = $("b-regel-10"), add = neuBild(svg, 350), u = t < 0 ? 0 : weich(t, 400, 900), v = t < 0 ? 0 : weich(t, 1600, 400);
  reihe(3).forEach(k => reihe(10).forEach(i => { const o = i >= 5; perle(add, 80 + k * 110, 36 + i * 24 + (o ? 16 * u : 0), 11, u > .5 && o ? ORANGE : BLAU); }));
  reihe(7).forEach(i => perle(add, ...misch([500 + (i % 2) * 40, 60 + Math.floor(i / 2) * 40], i < 5 ? [480, 44 + i * 38] : [580 + (i - 5) * 40, 100], u), 13, i > 4 && v > .5 ? LILA : BLAU));
  text(add, 190, 322, "3 Zehner", 36); text(add, 520, 322, "7 Einer", 36); if (v) { sicht(text(add, 524, 120, "5", 36, "t-gross"), v); sicht(text(add, 600, 160, "2 übrig", 40, "t-z"), v); sicht(text(add, 400, 72, "5", 36, "t-gross"), v); sicht(text(add, 400, 214, "5", 36, "t-klein"), v); }
  name(svg, t < 0 ? "37 Perlen: 3 Stangen mit je 10 und 7 einzelne." : "Jede Zehnerstange zerfällt in zwei Fünfer. Von den 7 einzelnen Perlen werden 5 ein Fünfer, 2 bleiben übrig.");
}
const ZT = [36, 45, 50, 67, 72, 85, 90, 13], endet = d => n => `${n} : ${d} geht nicht ohne Rest. Schau auf die letzte Ziffer.`;
folge($("a-regel-10"), [
  { frage: "Pack die 37 Perlen in Fünfer. Wie viele Perlen bleiben übrig?", einheit: "Perlen", wert: 2, ok: "Jeder Zehner sind genau zwei Fünfer. Aus den 7 Einern wird noch ein Fünfer, 2 bleiben übrig.", fehler: [[7, "Die Zehner gehen auf, das stimmt. Aus den 7 Einern kannst du aber noch einen Fünfer packen. Wie viele Perlen bleiben dann?"], [0, "Aus den Zehnern werden Fünfer. Was ist mit den 7 einzelnen Perlen?"], [3, "3 Perlen fehlen bis zum nächsten Fünfer. Gefragt ist, wie viele übrig bleiben."], [6, "Aus den Zehnern werden 6 Fünfer. Pack auch die 7 Einer. Was bleibt übrig?"], [8, "Der achte Fünfer wäre nicht voll. Gefragt ist, was übrig bleibt."]], sonst: "Teil zuerst jede Zehnerstange in Fünfer. Dann pack die 7 Einer.", hilfen: ["Eine Zehnerstange sind 2 Fünfer, da bleibt nichts übrig.", "Von den 7 Einern packst du 5 ein. 7 − 5 = 2."] },
  { frage: "Worauf musst du also schauen, um zu sehen, ob eine Zahl durch 5 teilbar ist?", antworten: [["Auf die letzte Ziffer", true, "Zehner gehen immer auf. Nur die Einer entscheiden. Das gilt auch für 2 und für 10, denn sie passen auch genau in einen Zehner."], ["Auf die erste Ziffer", false, "Die Zehner gehen immer auf. Sie entscheiden nichts."], ["Auf die Summe der Ziffern", false, "3 + 7 = 10, und 10 ist durch 5 teilbar. Trotzdem blieb bei 37 ein Rest. Die Summe hilft hier nicht."]] },
  { frage: "Tipp alle Zahlen an, die durch 2 teilbar sind.", bau: mehrfach, zahlen: ZT, ist: n => n % 2 === 0, warum: endet(2), fehlt: () => "Endet eine Zahl auf 0, 2, 4, 6 oder 8?", hilfen: ["2, 4, 6 und 8 gehen durch 2 auf, die 0 auch.", "Es sind 36, 50, 72 und 90."], ok: "Diese Zahlen heißen gerade Zahlen." },
  { frage: "Tipp alle Zahlen an, die durch 5 teilbar sind.", bau: mehrfach, zahlen: ZT, ist: n => n % 5 === 0, warum: endet(5), fehlt: () => "In der Fünferreihe enden die Zahlen auf 5 oder auf 0.", hilfen: ["5, 10, 15, 20: Die letzte Ziffer ist 5 oder 0.", "Es sind 45, 50, 85 und 90."], ok: "Sie enden auf 0 oder 5." },
  { frage: "Tipp alle Zahlen an, die durch 10 teilbar sind.", bau: mehrfach, zahlen: ZT, ist: n => n % 10 === 0, warum: endet(10), hilfen: ["Bei der 10 darf gar kein Einer übrig bleiben.", "Es sind 50 und 90."], ok: "Sie enden auf 0. Darum sind sie auch durch 2 und durch 5 teilbar." }],
  { zeig: i => { if (i === 0) fuenfer(-1); if (i === 1) spiel($("b-regel-10"), 2100, fuenfer); if (i === 5) $("regel-e").hidden = false; } });

/* Hunderterplatte, in Vierer-Päckchen (2 mal 2) zerlegt. u: wie weit die Päckchen auseinander sind */
function platte(add, x, y, c, u = 0, f = i => BLAU) { reihe(100).forEach(i => { const s = i % 10, z = Math.floor(i / 10), g = c * .34 * u; perle(add, x + s * c + Math.floor(s / 2) * g, y + z * c + Math.floor(z / 2) * g, c * .4, f(i, s, z)); }); }
const schach = u => (i, s, z) => u > .5 && (Math.floor(s / 2) + Math.floor(z / 2)) % 2 ? ORANGE : BLAU;
function vierer(stufe, t = 1e6) {
  const svg = $("b-regel-4"); let add;
  if (stufe < 0) { add = neuBild(svg, 170); reihe(10).forEach(i => perle(add, 90 + i * 60, 60, 24)); text(add, 360, 130, "1 Zehner", 38); return name(svg, "10 Perlen in einer Reihe."); }
  if (stufe < 1 || (stufe === 1 && t < 1e6)) { add = neuBild(svg, 350); const u = stufe ? weich(t, 300, 900) : 0; platte(add, 80, 30, 26, u, schach(u)); text(add, 560, 120, "1 Hunderter", 36); if (stufe) sicht(text(add, 560, 190, "25 Vierer", 40, "t-z"), weich(t, 1200, 400)); name(svg, stufe ? "Eine Platte mit 100 Perlen zerfällt in 25 Vierer." : "Eine Platte mit 10 mal 10 Perlen."); return; }
  if (stufe < 3) { add = neuBild(svg, 270); const u = stufe === 2 ? weich(t, 300, 700) : 0; reihe(3).forEach(k => platte(add, 20 + k * 186, 30, 14, .7, schach(1))); reihe(16).forEach(i => { const z = Math.floor(i / 2); perle(add, 614 + (i % 2) * 24, 24 + z * 22 + Math.floor(z / 2) * 9 * u, 9, u > .5 && Math.floor(z / 2) % 2 ? ORANGE : BLAU); });
    text(add, 280, 238, "3 Hunderter", 34); text(add, 634, 238, "?", 42, "t-z"); return name(svg, "316 Perlen: 3 Hunderterplatten aus Viererpäckchen und 16 einzelne."); }
  add = neuBild(svg, 230); reihe(5).forEach(k => platte(add, 16 + k * 112, 26, 8.4, .7, schach(1))); text(add, 280, 160, "500 geht auf", 36); text(add, 642, 74, stufe === 4 ? "32" : "??", 52, "t-z"); text(add, 634, 160, stufe === 4 ? "= 8 · 4" : "geht auf?", 31, "t-z"); name(svg, stufe === 4 ? "5 Hunderter gehen auf. 32 ist 8 mal 4, das geht auch auf." : "5 Hunderter aus Viererpäckchen. Die letzten zwei Ziffern sind offen.");
}
folge($("a-regel-4"), [
  { frage: "Pack einen Zehner in Vierer. Wie viele Perlen bleiben übrig?", einheit: "Perlen", wert: 2, ok: "10 = 4 + 4 + 2. Ein Zehner geht nicht auf. Darum reicht die letzte Ziffer nicht.", fehler: [[6, "Da passt noch ein Vierer hinein."], [0, "2 · 4 = 8 und 3 · 4 = 12. Die 10 liegt dazwischen."]], sonst: "4 + 4 = 8. Was fehlt bis 10?", hilfen: ["2 · 4 = 8.", "10 − 8 = 2."] },
  { frage: "Jetzt ein ganzer Hunderter. Wie viele Vierer passen in 100?", einheit: "Vierer", wert: 25, ok: "25 · 4 = 100. Jeder Hunderter geht durch 4 genau auf.", fehler: [[20, "20 · 4 = 80. Da passen noch welche hinein."], [40, "40 · 4 = 160. Das ist zu viel."], [400, "Du hast malgenommen. Teile 100 durch 4."]], sonst: "Teile 100 durch 4.", hilfen: ["Die Hälfte von 100 ist 50. Die Hälfte davon?", "100 : 4 = 25."] },
  { frage: "Jetzt die Zahl 316. Die 3 Hunderter gehen auf. Welche Zahl musst du noch durch 4 teilen?", wert: 16, ok: "316 = 300 + 16. Und 16 = 4 · 4. Also ist 316 durch 4 teilbar.", fehler: [[6, "Nur die Hunderter fallen weg. Der eine Zehner bleibt stehen."], [4, "Durch 4 wird geteilt. Aber welche Zahl ist noch übrig?"], [300, "Die 300 geht schon auf. Was bleibt von 316?"], [79, "316 : 4 = 79 stimmt. Einfacher geht es, wenn du die 300 weglässt. Was bleibt dann?"]], sonst: "Zieh von 316 die 3 Hunderter ab.", hilfen: ["316 = 300 + ?", "Es bleibt 16."] },
  { frage: "Welche dieser Zahlen ist durch 4 teilbar?", antworten: [["518", false, "18 : 4 = 4 Rest 2."], ["522", false, "22 : 4 = 5 Rest 2."], ["532", true, "32 = 8 · 4, also geht 532 durch 4 auf. Die 5 Hunderter musst du nicht anschauen."], ["542", false, "42 : 4 = 10 Rest 2."]] }],
  { zeig: i => { if (i < 2) vierer(i - 1); if (i === 2) vierer(1.5); if (i === 3) vierer(3); if (i === 4) { $("regel-f").hidden = false; vierer(4); } } });

/* 9 und 3: Von jedem Zehner und jedem Hunderter bleibt genau 1 übrig */
function neuner(stufe, t = 1e6) {
  const svg = $("b-regel-9"), GRAU = "#b9c4cc";
  if (stufe < 2) { const add = neuBild(svg, 370); if (stufe === 0) { reihe(10).forEach(i => perle(add, 90 + i * 60, 180, 24)); text(add, 360, 250, "1 Zehner", 38); return name(svg, "10 Perlen in einer Reihe."); }
    platte(add, 60, 40, 30); text(add, 550, 170, "1 Hunderter", 36); return name(svg, "Eine Platte mit 100 Perlen."); }
  if (stufe < 4) { const add = neuBild(svg, 348), u = stufe === 3 ? weich(t, 300, 500) : 0, v = stufe === 3 ? weich(t, 1300, 1100) : 0, w = stufe === 3 ? weich(t, 2500, 400) : 0, c = 17, eins = [];
    reihe(2).forEach(k => reihe(100).forEach(i => { const p = [28 + k * 190 + (i % 10) * c, 28 + Math.floor(i / 10) * c]; if (i === 99) eins.push(p); else perle(add, ...p, 7, u > .5 ? GRAU : BLAU); }));
    reihe(3).forEach(k => reihe(10).forEach(i => { const p = [430 + k * 42, 28 + i * c]; if (i === 9) eins.push(p); else perle(add, ...p, 7, u > .5 ? GRAU : BLAU); })); reihe(4).forEach(i => eins.push([610 + (i % 2) * 42, 60 + Math.floor(i / 2) * 42]));
    if (v < .5) { text(add, 200, 236, "2 Hunderter", 33); text(add, 470, 236, "3 Zehner", 33); text(add, 630, 236, "4 Einer", 33); }
    eins.forEach((p, i) => { const q = [60 + i * 40 + (i > 1 ? 24 : 0) + (i > 4 ? 24 : 0), 262]; perle(add, ...misch(p, q, v), 7 + 9 * v, u > .5 ? LILA : BLAU); }); if (w) sicht(text(add, 260, 310, "2  +  3  +  4  =  9 übrig", 36, "t-z"), w);
    return name(svg, stufe === 2 ? "234 Perlen: 2 Hunderterplatten, 3 Zehnerstangen, 4 einzelne." : "Von jeder Platte und jeder Stange bleibt eine Perle übrig, dazu die 4 einzelnen. Zusammen 9."); }
  const add = neuBild(svg, 170); reihe(9).forEach(i => perle(add, 90 + i * 62 + Math.floor(i / 3) * 26, 60, 24, [BLAU, ORANGE, "#5c9c57"][Math.floor(i / 3)])); text(add, 360, 130, "1 Neuner = 3 Dreier", 36); name(svg, "9 Perlen, aufgeteilt in 3 Dreier.");
}
const Q = n => `${[...String(n)].join(" + ")} = ${quer(n)}`;
folge($("a-regel-9"), [
  { frage: "Nimm einen Zehner. Pack 9 Perlen ein. Wie viele bleiben übrig?", einheit: "Perlen", wert: 1, ok: "10 = 9 + 1. Von jedem Zehner bleibt 1 Perle.", sonst: "Rechne 10 − 9.", hilfen: ["10 − 9 = 1."] },
  { frage: "Nimm einen Hunderter. Pack so viele Neuner wie möglich. Wie viele Perlen bleiben übrig?", einheit: "Perlen", wert: 1, ok: "100 = 99 + 1, und 99 = 11 · 9. Auch von jedem Hunderter bleibt nur 1 Perle.", fehler: [[10, "Aus 10 Zehnern bleiben 10 Perlen übrig. Davon kannst du noch einmal 9 einpacken."], [11, "11 Neuner werden voll. Wie viele Perlen bleiben dann übrig?"], [19, "Da passen noch mehr Neuner hinein: 11 · 9 = 99."]], sonst: "Wie weit kommst du mit der Neunerreihe? 10 · 9 = 90, 11 · 9 = 99.", hilfen: ["11 · 9 = 99.", "100 − 99 = 1."] },
  { frage: "Jetzt 234 Perlen: 2 Hunderter, 3 Zehner, 4 Einer. Von jedem Hunderter und jedem Zehner bleibt 1 Perle übrig. Dazu kommen die 4 Einer. Wie viele sind das zusammen?", einheit: "Perlen", wert: 9, auch: 9, ok: "2 + 3 + 4 = 9. Und 9 Perlen sind noch ein voller Neuner. Also ist 234 durch 9 teilbar. Du hast die Ziffern zusammengezählt, das nennt man Quersumme.", fehler: [[5, "Die 4 Einer liegen auch noch da."], [2, "2 Hunderter und 3 Zehner und 4 Einer: Zähl alles, was übrig ist."], [0, "Am Ende geht es auf, das stimmt. Aber wie viele Perlen sind es, bevor du den letzten Neuner packst?"]], sonst: "2 von den Hundertern, 3 von den Zehnern und die 4 Einer.", hilfen: ["Von 2 Hundertern bleiben 2, von 3 Zehnern bleiben 3.", "2 + 3 + 4 = 9."] },
  { frage: "Tipp alle Zahlen an, die durch 9 teilbar sind. Rechne die Quersumme aus.", bau: mehrfach, zahlen: [135, 261, 344, 478, 540, 613, 725, 819], ist: n => n % 9 === 0, warum: n => `Bei ${n} ist die Quersumme ${Q(n)}. Die 9 passt da nicht ohne Rest hinein.`, fehlt: () => "Auch 18 ist durch 9 teilbar.", hilfen: ["Beispiel: 135 hat die Quersumme 1 + 3 + 5 = 9. Passt.", "261: 9. 344: 11. 478: 19. 540: 9. 613: 10. 725: 14. 819: 18.", "Es sind 135, 261, 540 und 819."], ok: "Ihre Quersumme ist 9 oder 18." },
  { frage: "Ein Neuner sind 3 Dreier. Darum hilft die Quersumme auch bei der 3. Tipp alle Zahlen an, die durch 3 teilbar sind.", bau: mehrfach, zahlen: [57, 71, 84, 103, 111, 142, 213, 325], ist: n => n % 3 === 0, warum: n => `Bei ${n} ist die Quersumme ${Q(n)}. Das ist nicht durch 3 teilbar.`, fehlt: () => "Die Quersumme darf 3, 6, 9, 12 und so weiter sein.", hilfen: ["57: 5 + 7 = 12, und 12 = 4 · 3. Passt.", "71: 8. 84: 12. 103: 4. 111: 3. 142: 7. 213: 6. 325: 10.", "Es sind 57, 84, 111 und 213."], ok: "Ihre Quersumme ist 3, 6 oder 12." }],
  { zeig: i => { const s = $("b-regel-9"); if (i === 3) return spiel(s, 3000, t => neuner(3, t)); if (i !== 0) still(s); neuner(Math.min(i, 5) + (i === 5 ? 1 : i === 4 ? 1 : 0)); if (i === 5) $("regel-g").hidden = false; } });

function toms(stufe, t = 1e6) {
  const svg = $("b-falle-4"), add = neuBild(svg, stufe ? 230 : 300);
  if (stufe === 0) { reihe(2).forEach(k => reihe(10).forEach(i => perle(add, 150 + k * 60, 24 + i * 24, 11))); reihe(6).forEach(i => perle(add, 480 + i % 2 * 44, 60 + Math.floor(i / 2) * 44, 13)); text(add, 180, 276, "2 Zehner", 34); text(add, 502, 276, "6 Einer", 34); return name(svg, "26 Perlen: 2 Zehnerstangen und 6 einzelne."); }
  if (stufe === 2) { reihe(10).forEach(i => perle(add, 90 + i * 60, 110, 24)); text(add, 360, 190, "1 Zehner in Vierern: ? übrig", 34); return name(svg, "10 Perlen in einer Reihe."); }
  reihe(10).forEach(i => perle(add, 66 + i * 58 + Math.floor(i / 4) * 34, 110, 23, i < 4 ? BLAU : i < 8 ? ORANGE : LILA)); text(add, 153, 190, "4", 40); text(add, 420, 190, "4", 40); text(add, 627, 190, "2 übrig", 36, "t-z"); name(svg, "Ein Zehner sind zwei Vierer, 2 Perlen bleiben übrig.");
}
folge($("a-falle-4"), [
  { frage: "Pack 26 Perlen in Vierer. Wie viele bleiben übrig?", einheit: "Perlen", wert: 2, ok: "6 · 4 = 24, und 2 bleiben übrig. 26 ist nicht durch 4 teilbar. Tom hat also nicht recht.", fehler: [[6, "6 Vierer werden voll. Wie viele Perlen bleiben dann übrig?"], [0, "Geh die Viererreihe durch: 20, 24, 28. Ist die 26 dabei?"], [8, "8 ist die Quersumme. Pack die 26 Perlen wirklich in Vierer."]], sonst: "Geh die Viererreihe durch, bis kurz vor 26.", hilfen: ["6 · 4 = 24.", "26 − 24 = 2."] },
  { frage: "Woran liegt das? In der Quersumme zählt jeder Zehner nur als 1 Perle. Wie viele bleiben von einem Zehner wirklich übrig, wenn du Vierer packst?", einheit: "Perlen", wert: 2, ok: "10 = 4 + 4 + 2. Bei Neunern bleibt von jedem Zehner genau 1 Perle, darum hilft dort die Quersumme. Bei Vierern bleiben 2. Da hilft sie nicht.", fehler: [[1, "1 bleibt beim Packen in Neuner. Hier packst du Vierer."], [6, "Da passt noch ein Vierer hinein."]], sonst: "4 + 4 = 8. Was fehlt bis 10?", hilfen: ["2 · 4 = 8.", "10 − 8 = 2."] },
  { frage: "Bei welchen Teilern hilft dir die Quersumme?", antworten: [["Bei allen", false, "Bei der 4 ging es gerade schief."], ["Bei 4 und 8", false, "Bei der 4 ging es gerade schief. Von einem Zehner bleiben auch bei der 8 zwei Perlen übrig, nicht eine."], ["Bei 3 und 9", true, "Bei 2, 5 und 10 schaust du auf die letzte Ziffer, bei 4 auf die letzten zwei."]] }],
  { zeig: i => { toms([0, 2, 3, 3][i]); if (i === 3) $("regel-h").hidden = false; } });

/* ---------- 4 Primzahlen ---------- */
/* Zahlen 2 bis 13 als Reihen. t: Wer sich teilen lässt, zerfällt in gleich lange Stücke */
function reihenBild(t) {
  const svg = $("b-prim-1"), add = neuBild(svg, 460);
  reihe(12).forEach(k => { const n = k + 2, y = 26 + k * 37, p = prim(n), g = p ? n : n / faktoren(n)[0], u = t < 0 ? 0 : weich(t, 300 + k * 220, 500); text(add, 40, y, n, 34).style.fill = u > .5 && p ? GUT : "";
    reihe(n).forEach(i => perle(add, 100 + i * 36 + (p ? 0 : Math.floor(i / g) * 26 * u), y, 13, u > .5 ? (p ? "#4f9a57" : Math.floor(i / g) % 2 ? ORANGE : BLAU) : "#9fb3c4")); });
  reihe(12).forEach(i => perle(add, 520 + (i % 4) * 36, 36 + Math.floor(i / 4) * 36, 13, Math.floor(i / 4) % 2 ? ORANGE : BLAU)); text(add, 574, 154, "12 = 3 · 4", 36);
  name(svg, t < 0 ? "Die Zahlen 2 bis 13, jede als eine Reihe Punkte. Daneben 12 Punkte als 3 Reihen mit je 4." : "4, 6, 8, 9, 10 und 12 zerfallen in gleich lange Stücke. 2, 3, 5, 7, 11 und 13 bleiben ganz.");
}
folge($("a-prim-1"), [{ frage: "Welche Zahlen lassen sich <strong>nicht</strong> in mehrere gleich lange Reihen legen? Tipp sie alle an.", bau: mehrfach, zahlen: reihe(12).map(i => i + 2), ist: prim, warum: n => { const f = faktoren(n)[0]; return `${n} geht in mehreren Reihen: ${f} Reihen mit je ${n / f}.`; }, fehlt: o => o.includes(2) ? "Probier auch die kleinste Zahl: 2 Punkte." : "Findest du für jede Zahl, die du weggelassen hast, wirklich mehrere gleich lange Reihen?",
  hilfen: ["4 = 2 · 2, 6 = 2 · 3, 8 = 2 · 4. Diese Zahlen gehören nicht dazu.", "Auch 9 = 3 · 3, 10 = 2 · 5 und 12 = 3 · 4 gehören nicht dazu.", "Übrig bleiben 2, 3, 5, 7, 11 und 13."], ok: "Diese Zahlen heißen <strong>Primzahlen</strong>. Die 13 ist auch eine. Darum blieb beim Podest immer etwas übrig. Die anderen zerfallen im Bild in gleich lange Stücke." }],
  { zeig: i => { if (i) { $("regel-p").hidden = false; spiel($("b-prim-1"), 3400, reihenBild); } else reihenBild(-1); } });

function teilerTafel(stufe) {
  const svg = $("b-eins-zwei"), Z = stufe < 2 ? [1] : [1, 2, 4, 6, 8], add = neuBild(svg, 60 + Z.length * 56), S = n => ({ 1: stufe ? "1" : "?" })[n] ?? (stufe > 2 || n > 2 ? teilerVon(n).join(", ") : "?");
  text(add, 110, 30, "Zahl", 34); text(add, 330, 30, "Teiler", 34); text(add, 590, 30, "Wie viele?", 34); add(linie([30, 56], [690, 56], { stroke: LEISE, "stroke-width": 3 }));
  Z.forEach((n, i) => { const y = 88 + i * 56, l = S(n), da = l !== "?", zwei = da && teilerVon(n).length === 2; text(add, 110, y, n, 42, zwei ? "t-z" : ""); text(add, 330, y, l, 40, da ? "" : "t-z"); text(add, 590, y, da ? teilerVon(n).length : "?", 42, zwei || !da ? "t-z" : ""); });
  name(svg, "Tabelle: Zahl, ihre Teiler, wie viele Teiler. " + Z.map(n => `${n}: ${S(n)}`).join("; "));
}
folge($("a-eins-zwei"), [
  { frage: "Wie viele Teiler hat die 1?", einheit: "Teiler", wert: 1, ok: "Nur die 1 selbst.", fehler: [[2, "Die 1 und sie selbst sind hier dieselbe Zahl. Sie zählt nur einmal."], [0, "Doch, einen: 1 : 1 = 1, kein Rest."]], sonst: "Welche Zahlen passen ohne Rest in die 1?", hilfen: ["1 : 1 = 1. Größere Zahlen passen nicht in die 1.", "Es gibt nur einen Teiler: die 1."] },
  { frage: "Eine Primzahl hat genau zwei Teiler. Ist die 1 also eine Primzahl?", antworten: [["Ja, sie ist nur durch 1 und sich selbst teilbar", false, "Das klingt richtig. Aber „1“ und „sich selbst“ sind bei der 1 dasselbe. Es müssen zwei verschiedene Teiler sein."], ["Nein, sie hat nur einen Teiler", true, "Die 1 ist keine Primzahl. Die kleinste Primzahl ist die 2."]] },
  { frage: "Wie viele gerade Primzahlen gibt es?", einheit: "", wert: 1, ok: "Nur die 2. Jede andere gerade Zahl hat mindestens drei Teiler: die 1, die 2 und sich selbst.", fehler: [[0, "Zähl die Teiler der 2: Es sind die 1 und die 2. Also genau zwei."], [2, "Die 2 ist eine. Welche wäre die zweite? Jede größere gerade Zahl ist auch durch 2 teilbar."]], sonst: "Gerade Zahlen sind durch 2 teilbar. Welche davon haben trotzdem nur zwei Teiler?", hilfen: ["Die 4 hat drei Teiler: 1, 2 und 4. Bei 6, 8 und 10 ist die 2 auch dabei.", "Nur bei der 2 selbst sind es genau zwei: 1 und 2. Also gibt es 1 gerade Primzahl."] }],
  { zeig: teilerTafel });

/* Sieb des Eratosthenes, 1 bis 60 in Sechserreihen. Die ersten drei Vielfachen streicht man selbst, den Rest macht das Sieb. */
(() => {
  const feld = $("sieb-feld"), aus = $("sieb-text"), h = $("sieb-hilfe"), weg = new Set(), pr = new Set(), B = {}; let phase = "eins", p = 1, offen = 0, laeuft = false, fertig = false;
  const N = 60, naechste = () => reihe(N).map(i => i + 1).find(n => !weg.has(n) && !pr.has(n)), rest = () => reihe(N).map(i => i + 1).filter(n => n > p && n % p === 0 && !weg.has(n));
  const sag = (t, art = "") => { aus.className = "meldung " + (art ? "antwort " + art : "dein-auftrag"); aus.innerHTML = `<p>${t}</p>`; };
  const streich = n => { weg.add(n); B[n].classList.add("weg"); B[n].setAttribute("aria-label", n + ", gestrichen"); }, kreis = n => { pr.add(n); B[n].classList.add("prim"); B[n].setAttribute("aria-label", n + ", Primzahl"); };
  const suche = vor => { phase = "prim"; sag(vor + " <strong>Tipp jetzt die kleinste Zahl an, die noch übrig ist.</strong>"); };
  function schluss() {
    reihe(N).map(i => i + 1).filter(n => !weg.has(n)).forEach(kreis); fertig = true; h.hidden = true; aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Fertig, alles Übrige ist eine Primzahl.</strong> Als nächstes käme die 11. Ihre Vielfachen 22, 33, 44 und 55 sind aber schon weg. Neu wäre erst 11 · 11 = 121. Bis 60 gibt es ${pr.size} Primzahlen.</p>`; geloest($("sieb-feld"), aus); inSicht(aus);
  }
  async function raeumen() { laeuft = true; const l = rest(); for (const n of l) { streich(n); await warte(60); } laeuft = false; const q = p; if (q === 7) return schluss(); suche(`Alle Vielfachen von ${q} sind weg, nur die ${q} selbst bleibt.${q === 2 ? "" : q === 3 ? " Die 6 und die 12 waren schon weg, sie sind auch Vielfache von 2." : ""}`); }
  function tipp(n) {
    if (laeuft || fertig) return; const r = t => { sag(t, "hinweis"); };
    if (phase === "eins") { if (n !== 1) return r("Zuerst die 1 weg. Sie hat nur einen Teiler. Tipp die 1 an."); streich(1); return suche("Die 1 ist weg."); }
    if (weg.has(n)) return r(`Die ${n} ist schon gestrichen. ${phase === "prim" ? "Such die kleinste Zahl, die noch übrig ist." : `Such ein Vielfaches von ${p}, das noch da ist.`}`);
    if (phase === "prim") { const s = naechste(); if (n !== s) return r(pr.has(n) ? `Die ${n} ist schon eingekreist. Such die nächste.` : `Die ${n} ist noch übrig, aber es gibt eine kleinere. Fang oben links an.`); kreis(n); p = n; phase = "viel"; offen = Math.min(3, rest().length); return sag(`Die ${n} ist eine Primzahl, sie bleibt. Ihre anderen Vielfachen sind keine, denn sie haben ${n} als Teiler. ${n === 7 ? "<strong>Nur eine Zahl davon ist noch da. Tipp sie an.</strong>" : `<strong>Tipp drei Vielfache von ${n} an.</strong> Den Rest streicht das Sieb.`}`); }
    if (n === p) return r(`Die ${p} selbst bleibt stehen, sie ist eine Primzahl. Gesucht sind ihre Vielfachen, zum Beispiel ${p} · ${rest()[0] / p}.`);
    if (n % p) return r(`${n} ist kein Vielfaches von ${p}: ${n} : ${p} = ${Math.floor(n / p)} Rest ${n % p}.`);
    streich(n); offen--; if (offen > 0) return sag(`${n} = ${n / p} · ${p}, weg damit. <strong>Noch ${offen === 1 ? "eins" : offen}.</strong>`); sag(`${n} = ${n / p} · ${p}, weg damit.`); raeumen();
  }
  reihe(N).forEach(i => { const n = i + 1, b = document.createElement("button"); b.type = "button"; b.textContent = n; B[n] = b; b.onclick = () => tipp(n); feld.append(b); });
  h.onclick = () => { if (laeuft || fertig) return; const n = phase === "eins" ? 1 : phase === "prim" ? naechste() : rest()[0]; sag(phase === "eins" ? "Tipp die 1 an. Sie ist keine Primzahl." : phase === "prim" ? `Die kleinste Zahl, die noch übrig ist, ist die ${n}. Tipp sie an.` : `${n / p} · ${p} = ${n}. Tipp die ${n} an.`, "hinweis"); B[n].focus({ preventScroll: true }); };
  sag("Die 1 ist keine Primzahl. <strong>Tipp sie an, dann wird sie durchgestrichen.</strong>");
})();

function verdacht(stufe) {
  const svg = $("b-verdaechtig"), punkte2 = (add, z, w, c, y) => reihe(z * w).forEach(i => perle(add, 360 + (i % w - (w - 1) / 2) * c, y + Math.floor(i / w) * c, c * .4, Math.floor(i / w) % 2 ? ORANGE : BLAU));
  if (stufe < 0) { const add = neuBild(svg, 120); text(add, 360, 60, "51", 60); return name(svg, "Die Zahl 51"); }
  if (stufe === 0) { const add = neuBild(svg, 120); text(add, 360, 60, "51 = ? · ?", 54); return name(svg, "51 gleich Fragezeichen mal Fragezeichen"); }
  if (stufe === 1) { const add = neuBild(svg, 270); punkte2(add, 3, 17, 40, 34); text(add, 360, 166, "51 = 3 · 17", 40); text(add, 360, 230, "91 = ? · ?", 50, "t-z"); return name(svg, "51 Punkte in 3 Reihen mit je 17. Darunter: 91 gleich Fragezeichen mal Fragezeichen"); }
  if (stufe === 2) { const add = neuBild(svg, 330); [[2, 1], [3, 1], [5, 2], [7, 6]].forEach(([d, r], i) => text(add, 360, 46 + i * 58, `97 : ${d} = ${Math.floor(97 / d)} Rest ${r}`, 40)); text(add, 360, 288, "Und jetzt?", 40, "t-z"); return name(svg, "97 durch 2, 3, 5 und 7: Es bleibt immer ein Rest."); }
  const add = neuBild(svg, 360); punkte2(add, 7, 13, 34, 30); text(add, 360, 280, "91 = 7 · 13", 38); text(add, 360, 334, "97 ist eine Primzahl", 38).style.fill = GUT; name(svg, "91 Punkte in 7 Reihen mit je 13");
}
folge($("a-verdaechtig"), [
  { frage: "Was vermutest du: Ist 51 eine Primzahl?", ...vermute([["Ja", "Du vermutest: 51 ist eine Primzahl. Prüf es nach."], ["Nein", "Du vermutest: 51 ist keine Primzahl. Prüf es nach."]]) },
  { frage: "Such einen Teiler von 51, der nicht 1 und nicht 51 ist. Gibt es keinen, dann tipp 0 ein.", wert: 3, auch: 17, ok: "51 = 3 · 17. Die 51 ist keine Primzahl. Die Quersumme 5 + 1 = 6 hat es verraten.", fehler: [[0, "Doch, es gibt einen. Was sagt dir die Quersumme von 51?"], [1, "Die 1 passt immer. Such einen anderen Teiler."], [51, "Die Zahl selbst passt immer. Such einen anderen Teiler."], [7, "7 · 7 = 49. Die 51 steht nicht in der Siebenerreihe."]], sonst: n => n > 1 && Number.isInteger(n) && n < 51 ? `51 : ${n} = ${Math.floor(51 / n)} Rest ${51 % n}. Denk an die Quersumme.` : "Such eine ganze Zahl zwischen 1 und 51.", hilfen: ["Die Quersumme von 51 ist 5 + 1 = 6.", "6 ist durch 3 teilbar, also auch die 51. 51 : 3 = 17."] },
  { frage: "Und die 91? Such wieder einen Teiler, der nicht 1 und nicht 91 ist. Gibt es keinen, dann tipp 0 ein.", wert: 7, auch: 13, ok: "91 = 7 · 13. Auch die 91 ist keine Primzahl. Ungerade heißt also noch lange nicht prim.", fehler: [[0, "Doch, es gibt einen. Probier auch die 7."], [1, "Die 1 passt immer. Such einen anderen Teiler."], [91, "Die Zahl selbst passt immer. Such einen anderen Teiler."], [3, "Die Quersumme ist 9 + 1 = 10. Die 3 passt nicht."], [9, "Die Quersumme ist 9 + 1 = 10. Die 9 passt nicht."]], sonst: n => n > 1 && Number.isInteger(n) && n < 91 ? `91 : ${n} = ${Math.floor(91 / n)} Rest ${91 % n}. Probier der Reihe nach: 2, 3, 5, 7.` : "Such eine ganze Zahl zwischen 1 und 91.", hilfen: ["2, 3 und 5 passen nicht. Das siehst du an den Regeln. Probier die 7.", "70 = 10 · 7, dann fehlen 21 = 3 · 7. Zusammen 13 · 7 = 91."] },
  { frage: "Jetzt die 97. Durch 2, 3, 5 und 7 geht sie nicht ohne Rest. Reicht das, um sicher zu sein, dass sie eine Primzahl ist?", antworten: [["Nein, ich muss alle Zahlen bis 96 probieren", false, "So viele sind nicht nötig. Die nächste Primzahl ist die 11. Wie groß ist 11 · 11?"], ["Ja, das reicht", true, "Alle kleineren Primzahlen hast du probiert. Beide Zahlen in einer mal-Aufgabe müssten jetzt mindestens 11 sein. Aber 11 · 11 = 121, das ist schon mehr als 97. Also ist 97 eine Primzahl."]] }],
  { zeig: i => verdacht(i - 1) });

/* ---------- 5 Zerlegen ---------- */
/* Baum: { n, k: [links, rechts] }. Blätter gleichmäßig nebeneinander, Eltern darüber in der Mitte */
const blaetter = b => b.k ? b.k.flatMap(blaetter) : [b], tief = b => b.k ? 1 + Math.max(...b.k.map(tief)) : 0;
function baumBild(svg, b, { waehl = null, klick = null, stufen = 3, h = 40 } = {}) {
  const l = blaetter(b), add = neuBild(svg, 100 + stufen * 96 + h - 40), d = Math.min(160, 600 / l.length), ort3 = (k, t) => { k.y = 48 + t * 96; if (k.k) { k.k.forEach(c => ort3(c, t + 1)); k.x = (k.k[0].x + k.k[1].x) / 2; } }; l.forEach((k, i) => { k.x = 360 + (i - (l.length - 1) / 2) * d; }); ort3(b, 0);
  const kanten = k => k.k?.forEach(c => { add(linie([k.x, k.y], [c.x, c.y], { stroke: LEISE, "stroke-width": 5 })); kanten(c); }); kanten(b);
  const knoten = k => { const p = prim(k.n), g = add(el("g")), t = el("text", { x: k.x, y: k.y + 1, "text-anchor": "middle", "dominant-baseline": "middle" }, k.n); g.append(el("circle", { cx: k.x, cy: k.y, r: 38, fill: p ? "#2e7d46" : "var(--papier)", stroke: k === waehl ? ZZ : p ? "#1c5230" : KL, "stroke-width": k === waehl ? 8 : 4 }), gr(t, 40)); if (p) { t.style.fill = "#fff"; t.style.stroke = "none"; }
    if (klick && !p && !k.k) { g.setAttribute("class", "baum-knoten"); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", `${k.n} zerlegen`); g.onclick = () => klick(k); g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); klick(k); } }; } k.k?.forEach(knoten); }; knoten(b);
  svg.setAttribute("role", klick ? "group" : "img"); name(svg, `Baum: ${b.n} besteht zurzeit aus ${l.map(k => k.n).join(" mal ")}`); return add;
}
(() => {
  const svg = $("b-baum-1"), ziel = $("a-baum-1"), { box, aus, sag } = huelle(ziel, '<span class="nr"></span><span></span>', `<div class="zahlen baum-wahl"></div><div class="fuss-knoepfe">${HILFE}</div>`), hilf = box.querySelector(".fuss-knoepfe"), feld = box.querySelector(".baum-wahl"), [nr, frage] = box.querySelectorAll("p:first-child span"); let baum, akt, erste = null, runde = 1;
  feld.style.gridTemplateColumns = "repeat(2,1fr)";
  const zeige2 = () => { baumBild(svg, baum, { waehl: akt, klick: k => { akt = k; zeige2(); } }); frage.textContent = akt ? `Wie zerlegst du die ${akt.n}?` : ""; feld.replaceChildren(); hilf.hidden = !akt; if (!akt) return;
    const n = akt.n, paare = teilerVon(n).filter(t => t * t <= n).map(t => [t, n / t]); [...paare.slice(1), paare[0]].forEach(([a, b]) => { const k = document.createElement("button"); k.type = "button"; k.textContent = `${a} · ${b}`; feld.append(k); k.onclick = () => nimm(a, b, n); }); };
  const nimm = (a, b, n) => {
    if (a === 1) return sag(false, `1 · ${n} = ${n} stimmt. Hier hilft es dir nur nicht weiter, denn da steht wieder die ${n}. Nimm eine mal-Aufgabe ohne 1.`);
    if (n === 60 && runde === 2 && a === erste.k[0].n) return sag(false, "So hast du beim ersten Baum angefangen. Nimm diesmal einen anderen Anfang.");
    akt.k = [{ n: a }, { n: b }]; akt = blaetter(baum).find(k => !prim(k.n)) || null; aus.className = "antwort"; aus.innerHTML = ""; zeige2(); if (!akt) voll(); };
  const voll = () => { const l = blaetter(baum).map(k => k.n).join(" · ");
    if (runde === 1) { erste = baum; frage.textContent = "Der erste Baum ist fertig."; aus.className = "antwort ok"; aus.innerHTML = `<p><strong>60 = ${l}</strong>. Alle Blätter sind Primzahlen. Kommt etwas anderes heraus, wenn du anders anfängst?</p>`; const b = document.createElement("button"); b.type = "button"; b.className = "haupt weiter"; b.textContent = "Zweiten Baum anfangen"; b.onclick = () => { runde = 2; start(); inSicht(box); }; aus.append(b); return inSicht(aus); }
    box.classList.add("geloest"); frage.textContent = "Beide Bäume sind fertig."; const l1 = blaetter(erste).map(k => k.n).join(" · "); sag(true, `Dein erster Baum: ${l1}. Dein zweiter Baum: ${l}. Der Größe nach ist es beide Male <strong>60 = 2 · 2 · 3 · 5</strong>. Der Weg ist egal, es kommen immer dieselben Primzahlen heraus. Sie heißen <strong>Primfaktoren</strong>.`); geloest(ziel, aus);
    spiel(svg, 2400, t => { const add = baumBild(svg, baum, { stufen: 4 }), b = blaetter(baum), s = [...b].sort((x, y) => x.n - y.n); b.forEach(k => { const i = s.indexOf(k), u = weich(t, 500, 1300), [x, y] = misch([k.x, k.y], [360 + (i - 1.5) * 120, 430], u); if (u > 0) { const g = add(el("g")); g.append(el("circle", { cx: x, cy: y, r: 38, fill: "#2e7d46", stroke: "#1c5230", "stroke-width": 4 })); const q = gr(schrift([x, y + 1], k.n), 40); q.style.fill = "#fff"; q.style.stroke = "none"; g.append(q); if (i && u === 1) text(add, x - 60, y, "·", 50); } }); }); };
  hilf.firstChild.onclick = () => { const n = akt.n, a = teilerVon(n).find(t => t > 1 && !(n === 60 && runde === 2 && t === erste.k[0].n)); aus.className = "antwort hinweis"; aus.innerHTML = `<p>${n} : ${a} = ${n / a}, kein Rest. Tipp auf „${a} · ${n / a}“.</p>`; inSicht(aus); };
  const start = () => { baum = { n: 60 }; akt = baum; nr.textContent = `Baum ${runde} von 2`; aus.className = "antwort"; aus.innerHTML = runde === 2 ? "<p>Fang diesmal mit einer anderen mal-Aufgabe an.</p>" : ""; if (runde === 2) aus.className = "antwort hinweis"; zeige2(); };
  start();
})();
baumBild($("b-heft-baum"), { n: 84, k: [{ n: 2 }, { n: 42, k: [{ n: 2 }, { n: 21, k: [{ n: 3 }, { n: 7 }] }] }] });
$("heft-2").innerHTML = heftSchritte([["Die 84 ist gerade. Zieh eine 2 heraus: 84 : 2 = 42.", "84 = 2 · 42"], ["Die 42 ist auch gerade. 42 : 2 = 21.", "84 = 2 · 2 · 21"], ["Die 21 ist nicht gerade. Ihre Quersumme ist 3, also passt die 3. 21 : 3 = 7.", "84 = 2 · 2 · 3 · 7"], ["Die 7 ist eine Primzahl. Du bist fertig. Mach die Probe:", "2 · 2 · 3 · 7 = 4 · 3 · 7<br>= 12 · 7 = 84"]]);

/* ---------- 6 ggT und kgV ---------- */
/* n Tüten mit Keksen (braun) und Bonbons (rosa). Was übrig ist, liegt unten. */
const KEKS = "#b9742c", BONBON = "#e07aa5";
function ware(add, x, y, r, bonbon, u = 1) { if (bonbon) { const g = add(el("g", { opacity: u })); g.append(el("path", { d: `M${x - r * .5} ${y}l${-r * .6} ${-r * .5}v${r}zM${x + r * .5} ${y}l${r * .6} ${-r * .5}v${r}z`, fill: BONBON, stroke: RAND, "stroke-width": 1.5 }), el("circle", { cx: x, cy: y, r: r * .72, fill: BONBON, stroke: RAND, "stroke-width": 2 })); } else { perle(add, x, y, r, KEKS, u); for (const [a, b] of [[-.35, -.2], [.3, -.35], [.1, .4]]) add(el("circle", { cx: x + a * r, cy: y + b * r, r: r * .17, fill: "#4a2a12", opacity: u })); } }
function tuetenBild(n, a = 18, b = 24, t = 1e6) {
  const svg = $("b-tueten"), add = neuBild(svg, 330), W = 700 / n, ka = Math.floor(a / n), kb = Math.floor(b / n), ra = a % n, rb = b % n, c = Math.max(1, Math.floor((W - 24) / 34));
  reihe(n).forEach(k => { const x = 10 + k * W, m = Math.min(5, W * .06), innen = (x + W / 2); add(el("path", { d: `M${x + m} 34L${x + m + 3} 224H${x + W - m - 3}L${x + W - m} 34Z`, fill: "#e8d5ae", stroke: "#8a6a3e", "stroke-width": 3, "stroke-linejoin": "round" }));
    const lege = (anz, y0, bon, ab) => reihe(anz).forEach(i => { const z = Math.floor(i / c), inR = Math.min(c, anz - z * c), y = y0 + z * 28, u = weich(t, ab + k * 120 + i * 60, 450); ware(add, innen + (i % c - (inR - 1) / 2) * 34, y - 60 * (1 - u), 11, bon, u); }); lege(ka, 62, false, 200); lege(kb, 144, true, 700); });
  if (ra + rb) { text(add, 14, 284, "übrig:", 34, "t-z", "start"); let x = 146; reihe(ra).forEach(() => { ware(add, x, 284, 12, false); x += 32; }); x += 14; reihe(rb).forEach(() => { ware(add, x, 284, 12, true); x += 36; }); } else text(add, 360, 284, t < 1e6 ? "in jeder Tüte: 3 Kekse, 4 Bonbons" : "nichts übrig", 36, "t-z");
  name(svg, `${n} ${n === 1 ? "Tüte" : "Tüten"}, in jeder ${ka} Kekse und ${kb} Bonbons. Übrig: ${ra} Kekse und ${rb} Bonbons.`);
}
(() => {
  const ziel = $("a-tueten"), { box, aus, sag } = huelle(ziel, "Stell die größte Zahl von Tüten ein, bei der alles aufgeht.", `<div class="stufen"><button type="button" class="zahl" aria-label="eine Tüte weniger">−</button><output></output><button type="button" class="zahl" aria-label="eine Tüte mehr">+</button>${PRUEFEN}${HILFE}</div>`); let n = 4;
  const zu = () => box.classList.contains("geloest"), stell = v => { if (zu()) return; n = Math.min(Math.max(v, 1), 18); tuetenBild(n); box.querySelector("output").textContent = n; aus.className = "antwort"; aus.innerHTML = ""; }, [weniger, mehr] = box.querySelectorAll(".zahl"); weniger.onclick = () => stell(n - 1); mehr.onclick = () => stell(n + 1);
  hilfeKnopf(box.querySelector(".hilfe"), aus, ["18 Kekse gehen auf bei 1, 2, 3, 6, 9 oder 18 Tüten. Das sind die Teiler von 18.", "24 Bonbons gehen auf bei 1, 2, 3, 4, 6, 8, 12 oder 24 Tüten.", "In beiden Listen stehen 1, 2, 3 und 6. Die größte davon ist 6. Stell 6 Tüten ein."]);
  box.querySelector(".haupt").onclick = () => { if (zu()) return; const a = 18 % n, b = 24 % n; if (a || b) return sag(false, `Bei ${n} Tüten ${a + b === 1 ? "bleibt" : "bleiben"} ${[a && `${a} ${a === 1 ? "Keks" : "Kekse"}`, b && `${b} ${b === 1 ? "Bonbon" : "Bonbons"}`].filter(Boolean).join(" und ")} übrig.`); if (n < 6) return sag(false, `${n === 1 ? "1 Tüte geht" : n + " Tüten gehen"} auf. Aber es geht auch mit mehr Tüten.`);
    box.classList.add("geloest"); box.querySelector(".stufen").hidden = true; sag(true, "Bei 6 Tüten sind in jeder 3 Kekse und 4 Bonbons. 6 ist ein Teiler von 18 und ein Teiler von 24, und keine größere Zahl ist beides. Darum heißt die 6 der <strong>größte gemeinsame Teiler</strong> von 18 und 24."); $("regel-t").hidden = false; geloest(ziel, aus); spiel($("b-tueten"), 2600, t => tuetenBild(6, 18, 24, Math.min(t, 1e5))); };
  stell(4);
})();

/* Zwei Busse auf der Zeitachse. a, b: so viele Abfahrten sind eingetragen */
function busBild(a, b, treffer = 0) {
  const svg = $("b-busse"), add = neuBild(svg, 336), X = m => 50 + m * 12.6;
  const bus = (y, f) => { add(kasten(8, y - 50, 96, 40, { rx: 8, fill: f, stroke: RAND, "stroke-width": 3 })); reihe(3).forEach(i => add(kasten(17 + i * 27, y - 43, 21, 14, { fill: "#dff1fb" }))); for (const x of [30, 82]) add(el("circle", { cx: x, cy: y - 9, r: 9, fill: "#2b2b2b" })); };
  [[92, BLAU, 8, a, "alle 8 min", "t-gross"], [212, ORANGE, 12, b, "alle 12 min", "t-klein"]].forEach(([y, f, je, k, t, kl]) => { bus(y, f); text(add, 124, y - 30, t, 33, kl, "start"); add(linie([X(0), y + 14], [700, y + 14], { stroke: LEISE, "stroke-width": 4 })); reihe(k + 1).forEach(i => { const m = i * je; if (X(m) > 700) return; perle(add, X(m), y + 14, 11, treffer && m === 24 ? LILA : f); text(add, X(m), y + 46, m, 31, treffer && m === 24 ? "t-z" : ""); }); });
  text(add, 360, 306, treffer > .5 ? "nach 24 Minuten: beide zusammen" : "Minuten, nachdem beide abgefahren sind", 32, treffer > .5 ? "t-z" : ""); if (treffer) add(el("rect", { x: X(24) - 28, y: 86, width: 56, height: 192, rx: 14, fill: "none", stroke: ZZ, "stroke-width": 5, opacity: treffer }));
  name(svg, `Blauer Bus: Abfahrt nach ${reihe(a + 1).map(i => i * 8).join(", ")} Minuten. Oranger Bus: nach ${reihe(b + 1).map(i => i * 12).join(", ")} Minuten.`);
}
(() => { let a = 0, b = 0; busBild(0, 0); const zeichne = () => { if (!$("a-busse").querySelector(".geloest")) busBild(a, b); }; $("bus-a").onclick = () => { a = Math.min(a + 1, 6); zeichne(); }; $("bus-b").onclick = () => { b = Math.min(b + 1, 4); zeichne(); }; })();
folge($("a-busse"), [{ frage: "Nach wie vielen Minuten fahren zum ersten Mal wieder beide Busse gleichzeitig ab?", einheit: "Minuten", wert: 24, ok: "Der blaue Bus fährt nach 8, 16, <strong>24</strong> Minuten, der orange nach 12, <strong>24</strong>. 24 ist ein Vielfaches von 8 und von 12, und zwar das kleinste gemeinsame. Darum heißt es <strong>kleinstes gemeinsames Vielfaches</strong>.",
  fehler: [[96, "8 · 12 = 96. Da fahren auch beide, aber nicht zum ersten Mal. Es geht früher."], [48, "Da fahren beide zusammen, aber nicht zum ersten Mal."], [4, "4 ist der größte gemeinsame Teiler. Nach 4 Minuten fährt noch gar kein Bus."], [20, "Du hast 8 + 12 gerechnet. Nach 20 Minuten fährt keiner der beiden Busse."], [0, "Bei 0 sind beide gerade abgefahren. Gesucht ist das nächste Mal."], [16, "Nach 16 Minuten fährt nur der blaue Bus."], [12, "Nach 12 Minuten fährt nur der orange Bus."], [8, "Nach 8 Minuten fährt nur der blaue Bus."]],
  sonst: "Schreib beide Reihen auf: 8, 16, … und 12, 24, … Welche Zahl steht zuerst in beiden?", hilfen: ["Blauer Bus: 8, 16, 24, 32.", "Oranger Bus: 12, 24, 36.", "Die 24 steht als erste in beiden Reihen."] }],
  { zeig: i => { if (!i) return; $("bus-knoepfe").hidden = true; $("regel-b").hidden = false; spiel($("b-busse"), 3200, t => busBild(Math.min(Math.floor(t / 550), 3), Math.min(Math.floor(t / 800), 2), weich(t, 2100, 500))); } });

(() => {
  const svg = $("b-heft-ggt"), add = neuBild(svg, 262), zeile = (y, l, gem, x0, d) => l.forEach((n, i) => { const x = x0 + i * d; text(add, x, y, n, 36, gem.includes(n) ? "t-z" : ""); if (n === gem[gem.length - 1]) add(el("circle", { cx: x, cy: y - 1, r: 27, fill: "none", stroke: ZZ, "stroke-width": 4 })); });
  const Z = [[34, "T(12)", teilerVon(12), [1, 2, 4], 84], [92, "T(20)", teilerVon(20), [1, 2, 4], 84], [166, "12er", [12, 24, 36, 48, 60], [60], 100], [224, "20er", [20, 40, 60], [60], 100]]; Z.forEach(([y, t, l, g, d]) => { text(add, 16, y, t, 36, "", "start"); zeile(y, l, g, 220, d); }); add(linie([16, 129], [704, 129], { stroke: "var(--linie)", "stroke-width": 3 })); name(svg, "Teiler von 12: 1, 2, 3, 4, 6, 12. Teiler von 20: 1, 2, 4, 5, 10, 20. Größter gemeinsamer: 4. Vielfache von 12: 12, 24, 36, 48, 60. Vielfache von 20: 20, 40, 60. Kleinstes gemeinsames: 60.");
  $("heft-3").innerHTML = "<p><strong>Größter gemeinsamer Teiler</strong></p>" + heftSchritte([["Schreib alle Teiler von beiden Zahlen auf.", "T(12) = {1; 2; 3; 4; 6; 12}<br>T(20) = {1; 2; 4; 5; 10; 20}"], ["In beiden Listen stehen 1, 2 und 4. Nimm die größte.", "ggT(12; 20) = 4"]]) + "<p><strong>Kleinstes gemeinsames Vielfaches</strong></p>" + heftSchritte([["Schreib beide Reihen auf, bis eine Zahl in beiden steht.", "12, 24, 36, 48, 60<br>20, 40, 60"], ["60 ist die erste Zahl in beiden Reihen. 60 = 5 · 12 und 60 = 3 · 20.", "kgV(12; 20) = 60"]]);
})();

/* Vier Geschichten: Schnüre, Lampen, Fliesen, Türme */
function geschichte(i) {
  const svg = $("b-unterscheiden"), add = neuBild(svg, 290);
  if (i === 0) { [[30, 90, BLAU], [45, 190, ORANGE]].forEach(([l, y, f]) => { add(linie([30, y], [30 + l * 14.4, y], { stroke: f, "stroke-width": 14 })); text(add, 30 + l * 7.2, y - 36, `${l} cm`, 38); }); text(add, 360, 256, "alle Stücke gleich lang", 36, "t-z"); return name(svg, "Zwei Schnüre: 30 Zentimeter und 45 Zentimeter lang."); }
  if (i === 1) { [[200, "#c93b34", "alle 6 s"], [520, "#3f9a4a", "alle 10 s"]].forEach(([x, f, t]) => { add(kasten(x - 26, 150, 52, 40, { fill: "#8b8f94", stroke: RAND, "stroke-width": 3 })); add(el("path", { d: `M${x - 44} 150V96a44 44 0 0 1 88 0V150Z`, fill: f, stroke: RAND, "stroke-width": 4 })); text(add, x, 234, t, 38); }); return name(svg, "Eine rote Lampe blinkt alle 6 Sekunden, eine grüne alle 10 Sekunden."); }
  if (i === 2) { const m = 1.25; add(kasten(150, 26, 240 * m, 160 * m, { fill: "#cfe3ea", stroke: RAND, "stroke-width": 5 })); add(kasten(550, 90, 60, 60, { fill: "#8fc0cf", stroke: RAND, "stroke-width": 4 })); text(add, 580, 186, "? cm", 36, "t-z"); text(add, 300, 260, "240 cm", 36); text(add, 76, 126, "160 cm", 36); return name(svg, "Eine Wand, 240 Zentimeter breit und 160 Zentimeter hoch. Daneben eine quadratische Fliese, ihre Größe ist gesucht."); }
  const b = 236, m = 14, T = i === 5 ? [3, 2] : [1, 1]; add(linie([60, b + 2], [660, b + 2], { stroke: LEISE, "stroke-width": 4 })); [[190, 4, BLAU, T[0]], [450, 6, ORANGE, T[1]]].forEach(([x, h, f, k]) => { reihe(k).forEach(j => add(kasten(x - 60, b - (j + 1) * h * m, 120, h * m, { fill: f, stroke: RAND, "stroke-width": 4 }))); text(add, x + (x < 300 ? -70 : 70), b - h * m / 2, `${h} cm`, 34, "", x < 300 ? "end" : "start"); });
  if (i === 5) { add(linie([120, b - 12 * m], [520, b - 12 * m], { stroke: ZZ, "stroke-width": 4, "stroke-dasharray": "10 8" })); text(add, 320, b - 12 * m - 30, "12 cm", 38, "t-z"); } else text(add, 360, 60, "Türme gleich hoch: ? cm", 36, "t-z"); name(svg, i === 5 ? "3 blaue und 2 orange Steine: beide Türme sind 12 Zentimeter hoch." : "Ein blauer Stein, 4 Zentimeter hoch, und ein oranger, 6 Zentimeter hoch.");
}
folge($("a-unterscheiden"), [
  { frage: "Brauchst du hier den ggT oder das kgV?", bau: (z, s) => sortiere(z, { ...s, lang: true, arten: [["g", "ggT"], ["k", "kgV"]], beiKarte: i => geschichte(Math.min(i, 3)), tipp: "Wird etwas in gleiche Teile zerlegt? Oder wiederholt sich etwas, bis es wieder zusammen passt?", ok: "", karten: [
    { t: "Eine Schnur ist 30 cm lang, eine andere 45 cm. Du zerschneidest beide, nichts bleibt übrig. Alle Stücke von beiden Schnüren sollen gleich lang sein, und zwar so lang wie möglich.", art: "g", ok: "Du teilst auf. Die Länge muss ein Teiler von 30 und von 45 sein.", sonst: "Du schneidest etwas auf. Ein Stück kann nicht länger sein als die kürzere Schnur. Ein kgV wäre mindestens 45." },
    { t: "Eine rote Lampe blinkt alle 6 Sekunden, eine grüne alle 10 Sekunden. Gerade haben beide zusammen geblinkt. Wann blinken sie wieder zusammen?", art: "k", ok: "Beide wiederholen sich, bis es wieder zusammen passt.", sonst: "Hier wird nichts aufgeteilt. Beide Lampen blinken immer wieder. Es dauert mindestens 10 Sekunden." },
    { t: "Eine Wand ist 240 cm breit und 160 cm hoch. Sie bekommt quadratische Fliesen, alle gleich groß. Keine wird zerschnitten. Die Fliesen sollen so groß wie möglich sein.", art: "g", ok: "Die Wand wird aufgeteilt. Die Fliese muss in die Breite und in die Höhe passen.", sonst: "Die Fliesen müssen auf die Wand passen. Sie können also nicht größer als 160 cm sein." },
    { t: "Du baust zwei Türme. Der blaue hat Steine, die 4 cm hoch sind. Der orange hat Steine, die 6 cm hoch sind. Wann sind beide Türme zum ersten Mal gleich hoch?", art: "k", ok: "Stein auf Stein, bis beide gleich hoch sind.", sonst: "Die Türme wachsen. Beide sind höher als ein einzelner Stein." }] }), ok: "Das ist eine Aufgabe für das kgV: Stein auf Stein, bis beide gleich hoch sind." },
  { frage: "Der blaue Turm hat Steine mit 4 cm, der orange mit 6 cm. Bei welcher Höhe sind beide Türme zum ersten Mal gleich hoch?", einheit: "cm", wert: 12, ok: "12 = 3 · 4 und 12 = 2 · 6. Also kgV(4; 6) = 12.", fehler: [[24, "Bei 24 cm sind sie auch gleich hoch. Aber es geht schon früher."], [2, "2 ist der ggT. So niedrig kann kein Turm sein, ein Stein ist schon 4 cm hoch."], [10, "Du hast 4 + 6 gerechnet. 10 steht nicht in der Viererreihe."]], sonst: "Viererreihe und Sechserreihe: Welche Zahl steht zuerst in beiden?", hilfen: ["Blau: 4, 8, 12, 16. Orange: 6, 12, 18.", "Die 12 steht als erste in beiden Reihen."] }],
  { zeig: i => { if (i === 1) geschichte(3); if (i === 2) { $("regel-u").hidden = false; geschichte(5); } } });

/* Streifen mit 28 von 42 Teilen. t: Die feinen Striche verschwinden, 3 große Teile bleiben */
function streifen(t) {
  const svg = $("b-kuerzen"), add = neuBild(svg, 210), x = 24, B = 672, u = t < 0 ? 0 : weich(t, 500, 900), st = { stroke: RAND };
  add(kasten(x, 40, B, 80, { fill: "#fff" })); add(kasten(x, 40, B * 2 / 3, 80, { fill: ORANGE, opacity: .85 })); reihe(41).forEach(i => { const k = (i + 1) % 14 === 0; add(linie([x + (i + 1) * 16, 40], [x + (i + 1) * 16, 120], { ...st, "stroke-width": k ? 1.6 + 3 * u : 1.6, opacity: k ? 1 : 1 - u })); }); add(kasten(x, 40, B, 80, { fill: "none", ...st, "stroke-width": 5 }));
  text(add, 360, 166, u < .5 ? "28 von 42 gleich großen Teilen" : "2 von 3 gleich großen Teilen", 36, u < .5 ? "" : "t-z"); name(svg, t < 0 ? "Ein Streifen aus 42 gleichen Teilen, 28 sind orange." : "Derselbe Streifen aus 3 gleichen Teilen, 2 sind orange.");
}
const B2 = (a, b) => bruch(a, b);
folge($("a-kuerzen"), [
  { frage: "Wie groß ist der größte gemeinsame Teiler (ggT) von 28 und 42?", wert: 14, ok: "28 = 2 · 14 und 42 = 3 · 14.", fehler: [[7, "7 passt in beide. Es gibt aber einen größeren gemeinsamen Teiler."], [2, "2 passt in beide. Es gibt aber einen größeren gemeinsamen Teiler."], [84, "84 ist das kgV. Zum Kürzen brauchst du eine Zahl, die in beide hineinpasst."], [28, "28 passt nicht in die 42 ohne Rest."]], sonst: "Teiler von 28: 1, 2, 4, 7, 14, 28. Welche davon passen auch in die 42?", hilfen: ["Teiler von 28: 1, 2, 4, 7, 14, 28.", "Fang bei der größten an: 42 : 28 geht nicht ohne Rest. 42 : 14 = 3. Also 14."] },
  { frage: `Teile bei ${B2(28, 42)} oben und unten durch 14. Wie heißt der neue Zähler?`, wert: 2, ok: "28 : 14 = 2.", fehler: [[14, "Du hast halbiert. Teile durch 14."], [3, "Das ist der Nenner. Der Zähler steht oben."]], sonst: "Rechne 28 : 14.", hilfen: ["Der Zähler steht oben: 28.", "28 : 14 = 2."] },
  { frage: "Und wie heißt der neue Nenner?", wert: 3, ok: `42 : 14 = 3. Also ist ${B2(28, 42)} = ${B2(2, 3)}. Du kannst auch zweimal teilen: erst durch 2, dann durch 7. Mit dem ggT reicht einmal.`, fehler: [[21, "Du hast halbiert. Teile durch 14."], [2, "Das ist der Zähler. Der Nenner steht unten."]], sonst: "Rechne 42 : 14.", hilfen: ["Der Nenner steht unten: 42.", "42 : 14 = 3."] }],
  { zeig: i => i === 3 ? spiel($("b-kuerzen"), 1700, streifen) : streifen(-1) });

/* ---------- 7 Üben ---------- */
const SU = $("b-ueben");
/* Textbild: Zeilen [Text, Klasse], die lila Zeile ist gesucht oder gefunden */
const zeilenBild = l => { const add = neuBild(SU, 24 + l.length * 64); l.forEach(([t, kl = ""], i) => { const b = t.length * 21; if (Array.isArray(t)) t.forEach((z, j) => text(add, 105 + j * 170, 44 + i * 64, z, 42, kl)); else text(add, 360, 44 + i * 64, t, b > 680 ? 38 * 680 / b * 1.0 : 40, kl); }); };
const ARTEN = {
  teiler() { const n = wuerfel([18, 20, 30, 32, 40, 42, 44, 45, 50]), l = teilerVon(n), k = zw(1, l.length / 2 - 1), a = l[k], b = n / a, zeigA = Math.random() < .5, weg = zeigA ? b : a, bek = n / weg, m = l.length;
    return { was: `In der Liste stehen alle Teiler von ${n}, der Größe nach. Einer fehlt.`, zeig: i => zeilenBild([[`Teiler von ${n}:`], [l.map(t => t === weg && !i ? "?" : t).join(",  "), i ? "t-z" : ""]]), schritte: [{ frage: `Welcher Teiler von ${n} fehlt?`, wert: weg, ok: `${Math.min(a, b)} · ${Math.max(a, b)} = ${n}.`, sonst: v => v > 0 && Number.isInteger(v) && n % v === 0 ? `${v} ist ein Teiler, steht aber schon in der Liste.` : Number.isInteger(v) && v > 0 && v < n ? `${n} : ${v} = ${Math.floor(n / v)} Rest ${n % v}. Das ist kein Teiler.` : !Number.isInteger(v) || v < 1 ? "Ein Teiler ist eine ganze Zahl ab 1." : "Ein Teiler ist nie größer als die Zahl selbst.", fehler: [], hilfen: ["Teiler kommen zu zweit. Such zu jedem Teiler den Partner.", `Die ${bek} hat keinen Partner: ${bek} · ? = ${n}.`, `${n} : ${bek} = ${weg}.`] }] }; },
  rueck() { const f = wuerfel([[2, 3, 7], [2, 2, 5], [3, 3, 5], [2, 5, 7], [2, 3, 11], [2, 2, 2, 3], [3, 5, 5], [2, 3, 3, 5], [2, 2, 7]]), n = f.reduce((a, b) => a * b), s = f.reduce((a, b) => a + b), t = f.join(" · ");
    return { was: "Rückwärts: Eine Zahl wurde in Primfaktoren zerlegt.", zeig: i => zeilenBild([[`${i ? n : "?"} = ${t}`, "t-z"]]), schritte: [{ frage: "Welche Zahl war es?", wert: n, ok: `${t} = ${n}.`, fehler: [[s, "Du hast zusammengezählt. Zwischen den Zahlen steht mal."]], sonst: "Nimm alle Zahlen der Reihe nach mal.", hilfen: [`${f[0]} · ${f[1]} = ${f[0] * f[1]}.`, `Dann weiter: ${f[0] * f[1]} · ${f.slice(2).join(" · ")} = ${n}.`] }] }; },
  ggt() { const g = zw(3, 9), [a, b] = wuerfel([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]), x = g * a, y = g * b, [d1, d2, w1, w2] = wuerfel([["Äpfel", "Birnen", "Körbe", "Körben"], ["rote Perlen", "blaue Perlen", "Dosen", "Dosen"], ["Stifte", "Hefte", "Mappen", "Mappen"]]);
    if (x === 18 && y === 24 || x === 12 && y === 20) return ARTEN.ggt();
    return { was: `Du hast ${x} ${d1} und ${y} ${d2}. Du packst ${w1}. Überall soll genau dasselbe drin sein, und nichts darf übrig bleiben.`, zeig: i => zeilenBild(i ? [[`Teiler von ${x}: ${teilerVon(x).join(", ")}`], [`Teiler von ${y}: ${teilerVon(y).join(", ")}`], [`ggT(${x}; ${y}) = ${g}`, "t-z"]] : [[`${x} ${d1}`, "t-gross"], [`${y} ${d2}`, "t-klein"], [`Wie viele ${w1}?`, "t-z"]]), schritte: [{ frage: `Wie viele ${w1} kannst du höchstens packen?`, einheit: w1, wert: g, ok: `ggT(${x}; ${y}) = ${g}. In jedem Teil sind ${a} ${d1} und ${b} ${d2}.`, fehler: [[kgv(x, y), "Das ist das kgV. Beim Aufteilen brauchst du den ggT."], [a, `Das ist die Zahl der ${d1} in jedem Teil. Gefragt ist, wie viele ${w1} es sind.`], [b, `Das ist die Zahl der ${d2} in jedem Teil. Gefragt ist, wie viele ${w1} es sind.`]], sonst: v => v > 0 && x % v === 0 && y % v === 0 ? `Mit ${v} geht es auf. Es geht aber auch mit mehr.` : "Die Zahl muss ein Teiler von beiden sein.", hilfen: [`Teiler von ${x}: ${teilerVon(x).join(", ")}.`, `Teiler von ${y}: ${teilerVon(y).join(", ")}.`, `Die größte Zahl in beiden Listen ist ${g}.`] }] }; },
  kgv() { let a, b; do { a = zw(4, 10); b = a + zw(1, 6); } while (b > 12 || b % a === 0 || (a === 8 && b === 12) || (a === 4 && b === 6)); const k = kgv(a, b), [t1, t2] = wuerfel([["Eine rote Lampe blinkt", "eine blaue"], ["Der Bus fährt", "die Bahn"], ["Ein Frosch quakt", "ein anderer"]]), e = t1.startsWith("Der") ? "Minuten" : "Sekunden", v = n => reihe(k / n).map(i => (i + 1) * n);
    const kurz = l => l.length > 7 ? [...l.slice(0, 5), "…", ...l.slice(-1)] : l; return { was: `${t1} alle ${a} ${e}, ${t2} alle ${b} ${e}. Gerade war beides gleichzeitig.`, zeig: i => zeilenBild(i ? [[kurz(v(a)).join(", "), "t-gross"], [kurz(v(b)).join(", "), "t-klein"], [`kgV(${a}; ${b}) = ${k}`, "t-z"]] : [[`alle ${a} ${e}`, "t-gross"], [`alle ${b} ${e}`, "t-klein"], ["Wann wieder zusammen?", "t-z"]]), schritte: [{ frage: `Nach wie vielen ${e} passiert es zum ersten Mal wieder gleichzeitig?`, einheit: e, wert: k, ok: `${k} = ${k / a} · ${a} und ${k} = ${k / b} · ${b}.`, fehler: [[a * b, "Da passt es auch. Aber es geht schon früher."], [ggt(a, b), "Das ist der ggT. So früh ist noch nichts passiert."], [a + b, "Du hast zusammengezählt. Such eine Zahl, die in beiden Reihen steht."]], sonst: w => w > 0 && w % a === 0 && w % b === 0 ? "Da passt es auch. Aber es geht schon früher." : "Such die erste Zahl, die in beiden Reihen steht.", hilfen: [`Nimm die Reihe von ${b}: ${v(b).slice(0, 3).join(", ")} …`, `Prüf jedes Mal, ob die ${a} hineinpasst.`, `Bei ${k} passt es: ${k / a} · ${a} = ${k}.`] }] }; },
  regel() { const d = wuerfel([3, 4, 9]), ja = zw(12, 90) * d + (d === 4 ? 100 : 0), l = [ja]; while (l.length < 4) { const n = zw(101, 899); if (n % d && !l.includes(n)) l.push(n); } l.sort((a, b) => a - b); const wie = n => d === 4 ? `Die letzten zwei Ziffern von ${n} sind ${String(n).slice(-2)}. Durch 4 bleibt ein Rest.` : `Die Quersumme von ${n} ist ${Q(n)}. Durch ${d} bleibt ein Rest.`;
    return { was: `Nur eine der vier Zahlen ist durch ${d} teilbar.`, zeig: i => zeilenBild([[l], [i ? `${ja} = ${ja / d} · ${d}` : `Welche ist durch ${d} teilbar?`, "t-z"]]), schritte: [{ frage: `Welche ist durch ${d} teilbar? Tipp die Zahl ein.`, wert: ja, ok: d === 4 ? `${+String(ja).slice(-2)} ist durch 4 teilbar, also auch ${ja}.` : `Quersumme: ${Q(ja)}. Das ist durch ${d} teilbar.`, fehler: l.filter(n => n !== ja).map(n => [n, wie(n)]), sonst: "Tipp eine der vier Zahlen ein.", hilfen: [d === 4 ? "Schau bei jeder Zahl nur auf die letzten zwei Ziffern." : "Rechne bei jeder Zahl die Quersumme aus.", `Bei ${ja} passt es.`] }] }; },
  prim() { const p = wuerfel([41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83]), l = [p], alle = [33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93]; while (l.length < 4) { const n = wuerfel(alle); if (!l.includes(n)) l.push(n); } l.sort((a, b) => a - b);
    return { was: "Nur eine der vier Zahlen ist eine Primzahl.", zeig: i => zeilenBild([[l], [i ? `${p} ist eine Primzahl` : "Welche ist eine Primzahl?", "t-z"]]), schritte: [{ frage: "Welche ist die Primzahl? Tipp sie ein.", wert: p, ok: `${p} ist durch 2, 3, 5 und 7 nicht teilbar, und 11 · 11 ist schon mehr als ${p}.`, fehler: l.filter(n => n !== p).map(n => [n, `${n} = ${faktoren(n)[0]} · ${n / faktoren(n)[0]}. Das ist keine Primzahl.`]), sonst: "Tipp eine der vier Zahlen ein.", hilfen: ["Probier bei jeder Zahl die 3 (Quersumme) und die 7.", l.filter(n => n !== p).map(n => `${n} = ${faktoren(n)[0]} · ${n / faktoren(n)[0]}`).join(", ") + `. Übrig bleibt ${p}.`] }] }; },
  faktor() { const n = wuerfel([36, 48, 54, 66, 70, 72, 78, 90, 100, 120, 126, 132]), f = faktoren(n), i0 = zw(0, f.length - 1), x = f[i0], r = f.filter((_, i) => i !== i0), pr = r.reduce((a, b) => a * b), mit = w => f.map((v, i) => i === i0 ? w : v).join(" · ");
    return { was: `Die ${n} ist in Primfaktoren zerlegt. Einer fehlt.`, zeig: i => zeilenBild([[`${n} = ${mit(i ? x : "?")}`, "t-z"]]), schritte: [{ frage: "Welche Primzahl fehlt?", wert: x, ok: `${mit(x)} = ${n}.`, fehler: [[n - r.reduce((a, b) => a + b), "Zwischen den Zahlen steht mal, nicht plus."], [pr, `${pr} ergibt sich aus den Zahlen, die schon dastehen. Was fehlt noch bis ${n}?`]], sonst: "Nimm zuerst die Zahlen mal, die schon dastehen.", hilfen: [`${r.join(" · ")} = ${pr}.`, `${pr} · ? = ${n}. ${n} : ${pr} = ${x}.`] }] }; },
  kuerz() { const g = wuerfel([4, 6, 8, 9, 12, 15]), [a, b] = wuerfel([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]]), x = a * g, y = b * g;
    if (x === 28) return ARTEN.kuerz(); return { was: `Kürze ${x}/${y} so weit wie möglich.`, zeig: i => { const add = neuBild(SU, 150), br = (c, o, u, kl) => { text(add, c, 42, o, 42, kl); add(linie([c - 36, 74], [c + 36, 74], { stroke: "var(--text)", "stroke-width": 4 })); text(add, c, 110, u, 42, kl); }; br(250, x, y, ""); text(add, 360, 74, "=", 42); br(470, i ? a : "?", i > 1 ? b : "?", "t-z"); }, schritte: [
      { frage: `Wie groß ist der ggT von ${x} und ${y}?`, wert: g, ok: `${x} = ${a} · ${g} und ${y} = ${b} · ${g}.`, fehler: [[kgv(x, y), "Das ist das kgV. Zum Kürzen brauchst du den ggT."], [y - x, g === y - x ? "" : `${y - x} ist der Unterschied. Er passt nicht in beide Zahlen.`]], sonst: v => v > 0 && x % v === 0 && y % v === 0 ? `${v} passt in beide. Es gibt aber eine größere Zahl.` : "Die Zahl muss in beide ohne Rest hineinpassen.", hilfen: [`Teiler von ${x}: ${teilerVon(x).join(", ")}.`, `Der größte davon, der auch in ${y} passt, ist ${g}.`] },
      { frage: `Teile oben und unten durch ${g}. Wie heißt der neue Nenner, also die Zahl unten?`, wert: b, ok: `${x}/${y} = ${a}/${b}.`, fehler: [[a, "Das ist der Zähler. Der Nenner steht unten."]], sonst: `Rechne ${y} : ${g}.`, hilfen: [`${y} : ${g} = ${b}.`] }] }; },
  rest() { const k = zw(4, 9), v = zw(4, 8), r = zw(1, k - 1), n = k * v + r; if (n === 34 && k === 5 || n === 22 && k === 4 || r === v) return ARTEN.rest();
    return { was: `${n} Murmeln kommen in Reihen mit je ${k}. Nur die letzte Reihe wird nicht voll.`, zeig: i => { if (!i) return zeilenBild([[`${n} Murmeln, je Reihe ${k}`], ["übrig: ?", "t-z"]]); const c = 40, add = neuBild(SU, 40 + (v + 1) * c); reihe(n).forEach(j => perle(add, 60 + (j % k) * c, 30 + Math.floor(j / k) * c, 15, j < k * v ? (Math.floor(j / k) % 2 ? ORANGE : BLAU) : LILA)); text(add, 560, 60, `${v} · ${k} = ${k * v}`, 36); text(add, 560, 120, `${r} übrig`, 38, "t-z"); }, schritte: [{ frage: "Wie viele Murmeln liegen in der letzten Reihe?", einheit: "Murmeln", wert: r, ok: `${n} : ${k} = ${v} Rest ${r}. Also ist ${k} kein Teiler von ${n}.`, fehler: [[v, `So viele volle Reihen gibt es. Was bleibt übrig?`], [k - r, "So viele fehlen noch in der letzten Reihe. Gefragt ist, wie viele darin liegen."]], sonst: `Geh die Reihe von ${k} durch, bis kurz vor ${n}.`, hilfen: [`${v} · ${k} = ${k * v}.`, `${n} − ${k * v} = ${r}.`] }] }; }
};
const PLAN = ["teiler", "rueck", "ggt", "regel", "kgv", "prim", "kuerz", "faktor", "rest"];
const heikel = a => a.schritte.some(s => (s.fehler || []).some(([w]) => nahe(w, s.wert, 1e-6)));
const wuerfle = art => { let a; do a = ARTEN[art](); while (heikel(a)); return a; };
let richtig = 0, nr = 0, akt = null, soll = 0;
function ueben() {
  let a; do a = wuerfle(PLAN[nr] || wuerfel(PLAN)); while (akt && a.was === akt.was && a.schritte[0].wert === akt.schritte[0].wert); akt = a; nr++; still(SU); $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was;
  const n = a.schritte.length, alt = $("a-ueben"); alt.replaceWith(alt.cloneNode(false)); folge($("a-ueben"), a.schritte, { offen: true, zeig: i => { if (i < n) soll = a.schritte[i].wert; a.zeig(n > 1 ? i : i ? 1 : 0); name(SU, "Bild zur Aufgabe: " + [...SU.querySelectorAll("text")].map(t => t.textContent).join("; ")); }, dann: verraten => {
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn ---------- */
function saele(svg, t) {
  const add = neuBild(svg, 300), v = t < 0 ? 0 : weich(t, 1500, 400); text(add, 360, 34, "130 Stühle", 42);
  reihe(4).forEach(k => { const x = 14 + k * 176, u = t < 0 ? 0 : weich(t, 200 + k * 250, 350); add(kasten(x, 72, 164, 130, { rx: 6, fill: "#f0dfc0", stroke: RAND, "stroke-width": 4 })); const e = text(add, x + 82, 106, `Saal ${k + 1}`, 32), w = text(add, x + 82, 164, u > .5 ? "32" : "?", 46); for (const q of [e, w]) { q.style.fill = "#24221f"; q.style.stroke = "none"; } });
  if (v) { sicht(text(add, 370, 262, "2 Stühle übrig", 40, "t-z"), v); for (const x of [120, 172]) add(sicht(el("path", { d: `M${x} 284V258H${x + 22}V284M${x + 22} 258V232`, fill: "none", stroke: LILA, "stroke-width": 5, "stroke-linecap": "round" }), v)); } else if (svg.id === "b-erwisch-2") text(add, 360, 262, "übrig: ?", 40, "t-z");
  name(svg, t < 0 ? "130 Stühle sollen in 4 Säle." : "In jedem der 4 Säle stehen 32 Stühle. 2 Stühle sind übrig.");
}
saele($("b-erwisch-1"), -1);
erwisch([["Es geht nur auf, wenn 4 ein Teiler von 130 ist.", "Diese Zeile stimmt. Bei 4 Sälen muss 130 durch 4 teilbar sein."], ["Die Quersumme von 130 ist 1 + 3 + 0 = 4.", "Diese Zeile stimmt. Richtig zusammengezählt hat er."], ["Die Quersumme 4 ist durch 4 teilbar. Also ist auch 130 durch 4 teilbar.", null], ["Kein Stuhl bleibt übrig.", "Das ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Bei der 4 zählen die letzten zwei Ziffern. 30 ist nicht durch 4 teilbar. Also ist auch 130 nicht durch 4 teilbar.", 4: "Es bleiben Stühle übrig." }, tipp: "Bei welchen Teilern darfst du die Quersumme benutzen?", ok: "Die Quersumme hilft nur bei 3 und 9. Bei der 4 schaust du auf die letzten zwei Ziffern, hier 30. Und 30 steht nicht in der Viererreihe." });
folge($("a-erwisch-2"), [{ frage: "Wie viele Stühle bleiben übrig?", einheit: "Stühle", wert: 2, ok: "Der Hunderter geht auf. 30 : 4 = 7 Rest 2. In jedem Saal stehen 32 Stühle, 2 bleiben übrig.", fehler: [[0, "Das sagt der Professor. Teile 30 durch 4: Bleibt ein Rest?"], [32, "So viele Stühle kommen in jeden Saal. Wie viele bleiben übrig?"], [32.5, "Halbe Stühle gibt es nicht. In jeden Saal kommen 32. Wie viele bleiben übrig?"], [30, "Der Hunderter geht auf, das stimmt. Aber 30 Stühle kannst du noch weiter verteilen."], [6, "Du kannst noch jedem Saal einen Stuhl geben."], [7, "7 Vierer passen in die 30. Wie viele Stühle bleiben dann noch?"]], sonst: "Der Hunderter geht durch 4 auf. Schau dir nur noch die 30 an.", hilfen: ["100 : 4 = 25, das geht auf. Es bleiben 30 Stühle.", "7 · 4 = 28.", "30 − 28 = 2."] }],
  { zeig: i => i ? spiel($("b-erwisch-2"), 2200, t => saele($("b-erwisch-2"), t)) : saele($("b-erwisch-2"), -1) });

/* ---------- 9 Schluss: Podest aus 12 Kisten, die dreizehnte ist die Stufe ---------- */
function endeFrage(i) {
  const svg = $("b-ende"), add = neuBild(svg, 250), s = 50, b = 180; add(linie([20, b + 2], [700, b + 2], { stroke: LEISE, "stroke-width": 4 }));
  if (i === 0) { reihe(13).forEach(k => kiste(add, 32 + k * 50.4, b, s - .5)); text(add, 360, 216, "13 Kisten", 36); return name(svg, "13 Kisten in einer Reihe."); }
  reihe(12).forEach(k => kiste(add, 14 + k * 50.4, b, s - .5)); kiste(add, 652, b, s - .5, { f: UEBRIG }); text(add, 316, 216, "12 Kisten", 36); text(add, 660, 216, "1 weg", 34, "t-z"); text(add, 316, 70, "2 Reihen übereinander, je ?", 38, "t-z"); name(svg, "12 Kisten in einer Reihe, eine Kiste steht daneben. Aus den 12 sollen 2 Reihen übereinander werden.");
}
async function szeneEnde2() {
  const svg = $("b-ende"), blase = $("blase-ende"), nr = (laeufe.get(svg) || 0) + 1; laeufe.set(svg, nr); const alt = () => laeufe.get(svg) !== nr || !svg.getBoundingClientRect().height, zeit = zeitlauf(alt), sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = !profAn; }, X0 = 330, P = p => profAn ? p : null;
  svg.closest(".rahmen").classList.add("klebt"); name(svg, "12 Kisten sind ein Podest aus 2 Reihen mit je 6. Die dreizehnte Kiste steht als Stufe davor. Professor Daumen steht oben und erreicht die Lampe. Sie leuchtet.");
  const R0 = [...reihe(12).map(i => [20 + i * KS, BODEN, HOLZ, 0]), [530, BODEN, UEBRIG, 0]], R1 = [...reihe(12).map(i => [X0 + (i % 6) * KS, BODEN - Math.floor(i / 6) * KS, HOLZ, 0]), [X0 - KS, BODEN, UEBRIG, 0]], oben = BODEN - 2 * KS, ZX = LX + 36, greift = ["steht", { arm: [150, 168, 1.75], gesicht: "stolz" }];
  if (!ruhig) {
    await warte(700); if (alt()) return; await zeit(1300, u => werkstatt(svg, { kisten: zug(R0, R1, u * 1300), prof: P({ x: 680 }) })); if (alt()) return; sag("„Nichts übrig. Und die Dreizehnte wird die Stufe.“"); await warte(1500); if (alt()) return;
    await zeit(900, u => werkstatt(svg, { kisten: R1, prof: P({ x: 200 + 60 * u, blick: -1, wie: ["steht", { schritt: u * 2 * Math.PI }] }) })); if (alt()) return;
    for (const [a, b] of [[[260, BODEN], [X0 - 20, BODEN - KS]], [[X0 - 20, BODEN - KS], [X0 + 26, oben]]]) { await zeit(500, u => werkstatt(svg, { kisten: R1, prof: P({ x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * Math.sin(u * Math.PI / 2) - 12 * Math.sin(u * Math.PI), blick: -1, wie: ["steht", { bein1: [50, 0, 0], bein2: [-10, -10, 0] }] }) })); if (alt()) return; }
    await zeit(900, u => werkstatt(svg, { kisten: R1, prof: P({ x: X0 + 26 + (ZX - X0 - 26) * u, y: oben, blick: -1, wie: ["steht", { schritt: u * 3 * Math.PI }] }) })); if (alt()) return;
  }
  sag("„Zwölf zum Stehen, eine als Stufe. Das schreibe ich auf Seite 4.“"); werkstatt(svg, { kisten: R1, an: true, prof: P({ x: ZX, y: oben, wie: greift }) });
}
folge($("a-ende"), [
  { frage: "Warum gab es aus 13 Kisten kein Podest mit mehreren gleich langen Reihen und mindestens 2 Kisten je Reihe?", antworten: [["Weil 13 eine Primzahl ist", true, "Die Teiler von 13 sind nur 1 und 13. Es geht also nur 1 Reihe mit 13 Kisten, oder es sind 13 Reihen mit je 1 Kiste."], ["Weil 13 ungerade ist", false, "15 ist auch ungerade, und 3 Reihen mit je 5 gehen auf. Es liegt an etwas anderem."], ["Weil 13 zu groß ist", false, "24 ist größer, und 4 Reihen mit je 6 gehen auf."]] },
  { frage: "Er stellt eine Kiste beiseite. Aus den anderen baut er 2 gleich lange Reihen übereinander. Wie viele Kisten kommen in jede Reihe?", einheit: "Kisten", wert: 6, ok: "13 − 1 = 12, und 12 : 2 = 6. Alles geht auf.", fehler: [[6.5, "Das wäre 13 : 2. Eine Kiste steht aber beiseite."], [12, "12 Kisten sind es zusammen. Sie kommen in 2 Reihen."], [7, "2 · 7 = 14. So viele Kisten hat er nicht."], [24, "Du hast malgenommen. Die 12 Kisten werden auf 2 Reihen verteilt."]], sonst: "Wie viele Kisten sind noch da? Verteil sie auf 2 Reihen.", hilfen: ["13 − 1 = 12 Kisten.", "12 : 2 = 6."] }],
  { zeig: i => { $("ende-titel").textContent = i ? "Wie lang wird jede Reihe vom neuen Podest?" : "Warum klappte es mit 13 Kisten nicht?"; if (i < 2) return endeFrage(i); $("schluss").hidden = false; szeneEnde2(); } });

/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-prim-1", { gesicht: "stolz", satz: "„Die 13 war schuld. Ich wusste es.“" });
nachAntwort("a-busse", { gesicht: "verlegen", satz: "„Ich warte schon seit 23 Minuten auf beide.“" });
nachAntwort("a-erwisch-2", { gesicht: "verlegen", seite: "links", satz: "„Zwei Stühle stehen noch im Flur. Auf einem sitze ich.“" });
starten();

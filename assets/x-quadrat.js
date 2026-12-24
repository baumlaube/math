"use strict";
/* Lektion x² = 25: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: x und Lösungen lila, Zahlen und Parabel blau, Höhe und Umformungsstrich orange. */
const LILA = "var(--z)", BLAU = "var(--gross)", OR = "var(--klein)", TX = "var(--text)";
const leeren = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const rechteck = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };
const nw = t => `<span class="nowrap">${t}</span>`, um = t => `<span class="um">| ${t}</span>`;
const kreis = (x, y, r, fill) => el("circle", { cx: x, cy: y, r, fill });
/* Schrift auf der Wiese: gleiche Farben im hellen und im dunklen Modus */
const imBild = (p, t, farbe = "#24221f", anker = "middle") => { const e = schrift(p, t, "", anker); e.style.fill = farbe; e.style.stroke = "#fff"; return e; };

/* ---------- Eingabe: eine oder mehrere Zahlen, auch negative ----------
   Liest „5 und −5“, „-5; 5“, „±5“, „x₁ = 5, x₂ = −5“. Komma vor einer Stelle ist ein Dezimalkomma, sonst trennt es. */
function liesZahlen(t) {
  const s = t.replace(/[−–—‐‑]/g, "-").replace(/\+\s*\/?\s*-/g, "±").replace(/[a-z]\s*_?[12₁₂]?\s*=/gi, " ").replace(/(\d)\.(\d)/g, "$1,$2"), aus = [];
  for (const m of s.matchAll(/(±)?\s*([-+])?\s*(\d+(?:,\d+)?)/g)) { const v = +m[3].replace(",", ".") * (m[2] === "-" ? -1 : 1) + 0; aus.push(v); if (m[1]) aus.push(-v + 0); }
  return [...new Set(aus)];
}
/* soll: alle richtigen Zahlen. fehler: [{ wert, text, genau }], ohne genau zählt auch die Zahl mit dem anderen Vorzeichen. probe(v): Satz zur Probe einer falschen Zahl.
   mehrere: Die Frage verlangt alle Lösungen. Fehlt eine, bleibt die gefundene stehen und das Feld wird leer. */
let offenJetzt = null; // die noch gesuchte Zahl, für tools/pruefen.mjs
function zahlen(ziel, { frage, soll, einheit = "", mehrere = true, tol = .001, ok, fehler = [], sonst = "", probe, hilfen, dann, offen = false }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><form class="eingabe"><span class="gefunden" hidden></span><input type="text" class="${mehrere ? "breit" : ""}" inputmode="decimal" autocomplete="off" aria-label="Deine Antwort${einheit ? " in " + einheit : ""}">${einheit ? `<span>${einheit}</span>` : ""}
    <span class="tasten"><button type="button" aria-label="Minus einfügen">−</button>${mehrere ? '<button type="button" aria-label="Plus oder minus einfügen">±</button><button type="button">und</button>' : ""}</span>
    ${mehrere ? '<span class="hinweis-klein">Mehrere Zahlen trennst du mit „und“.</span>' : ""}<button class="haupt">${symbol("check")}Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), da = [], schon = box.querySelector(".gefunden"), passt = v => soll.find(s => nahe(s, v, tol));
  let feld = box.querySelector("input"), versuche = 0, stufe = 0, zu = false; const rest = () => soll.find(s => !da.includes(s)); if (ziel.id === "a-ueben") offenJetzt = rest;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); }, hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; };
  h.onclick = () => { mehr(); zeig(hilfeText(), "hinweis"); };
  box.querySelectorAll(".tasten button").forEach(b => { b.onpointerdown = e => e.preventDefault(); // das Feld behält den Cursor, die Tastatur bleibt offen
    b.onclick = () => { if (zu) return; const t = b.textContent === "und" ? " und " : b.textContent; feld.focus({ preventScroll: true }); feld.setRangeText(t, feld.selectionStart, feld.selectionEnd, "end"); }; });
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    if (/√|wurzel/i.test(feld.value)) return zeig("<p>Rechne die Wurzel noch aus. Tipp die Zahl ein.</p>", "hinweis");
    if (/kein/i.test(feld.value)) return zeig("<p>Hier passt mindestens eine Zahl. Such weiter.</p>", "hinweis");
    const n = liesZahlen(feld.value); if (!n.length) return zeig("<p>Tipp bitte eine Zahl ein, zum Beispiel 8 oder −8.</p>", "hinweis");
    const gut = n.map(passt).filter(v => v !== undefined), falsch = n.filter(v => passt(v) === undefined);
    if (!falsch.length) {
      const neu = gut.filter(v => !da.includes(v)); da.push(...neu);
      if (da.length === soll.length) {
        schon.textContent = `Gefunden: ${da.map(v => zahl(v)).join(" und ")}`;
        zu = true; feld.readOnly = true; box.classList.add("geloest"); box.querySelector(".haupt").hidden = h.hidden = true; box.querySelector(".tasten").hidden = true; box.querySelector(".hinweis-klein")?.remove();
        zeig(`<p><strong>Richtig.</strong> ${ok}</p>`, "ok"); if (!offen) geloest(ziel, aus); dann && dann(versuche, stufe); return;
      }
      // Eine Lösung stimmt, die andere fehlt: gefundene stehen lassen, neues leeres Feld
      const leer = feld.cloneNode(); leer.value = ""; feld.replaceWith(leer); feld = leer; schon.hidden = false; schon.textContent = `Gefunden: ${da.map(v => zahl(v)).join(" und ")}`; feld.focus({ preventScroll: true });
      return zeig(neu.length ? `<p>${zahl(da[0])} passt. Gefragt sind aber alle Lösungen, und eine fehlt noch. Welche andere Zahl hat dasselbe Quadrat?</p>` : `<p>${zahl(da[0])} hast du schon gefunden. Es fehlt noch eine andere Zahl.</p>`, "hinweis");
    }
    versuche++;
    const v = falsch[0], f = fehler.find(x => nahe(x.genau ? v : Math.abs(v), x.wert, x.tol ?? .02));
    let t = `<p>${gut.length ? `${zahl(gut[0])} passt. ${f ? "" : `${zahl(v)} passt nicht. `}` : ""}${f ? f.text : sonst}${!f && probe ? " " + probe(v) : ""}</p>`;
    if (versuche >= 2) { mehr(); t += "<p><strong>Wir gehen es zusammen durch:</strong></p>" + hilfeText(); }
    zeig(t, "hinweis"); feld.select();
  };
}
const inKlammer = v => v < 0 ? `(${zahl(v)})` : zahl(v), malSelbst = v => `${inKlammer(v)} · ${inKlammer(v)} = ${zahl(v * v)}`;
/* Hilfe zum Aufklappen für eine Auswahlfrage: ein Satz je Druck */
function hilfeDazu(ziel, saetze) {
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), b = document.createElement("button"); let n = 0;
  b.type = "button"; b.className = "hilfe"; b.innerHTML = `${symbol("lightbulb")}<span>Hilf mir</span>`; b.style.marginTop = ".6rem"; aus.before(b);
  b.onclick = () => { if (box.classList.contains("geloest")) return; n++; aus.className = "antwort hinweis"; aus.innerHTML = saetze.slice(0, n).map(t => `<p>${t}</p>`).join(""); if (n === saetze.length) b.hidden = true; else b.lastChild.textContent = "Noch ein Schritt"; inSicht(aus); };
}
const HALB = "Du hast halbiert. Gesucht ist aber eine Zahl, die mal sich selbst";

/* ---------- Die Wiese: Zahlengerade in Metern, 0 am Baum, Boden bei y = 300 ----------
   Gibt { p, mal } zurück. p ist der Professor, er bleibt stehen, während mal(o) alles andere neu zeichnet.
   o: zettel, loecher [[Stelle, Tiefe, Erde darin]], haufen [[Stelle, Höhe]], dose [x, y], marke, brocken [[x, y]] */
const WX = v => 360 + v * 52, BODEN = 300;
const DOSE = '<rect x="-14" y="-16" width="28" height="16" rx="3" fill="#d6402b" stroke="#24221f" stroke-width="2.5"/><path d="M-14 -10H14" stroke="#24221f" stroke-width="2.5"/><path d="M-5 -16v-4h10v4" fill="none" stroke="#24221f" stroke-width="2.5"/>';
const SPATEN = '<path d="M0 -62V-16" stroke="#7a4b2a" stroke-width="6"/><path d="M-9 -64H9" stroke="#7a4b2a" stroke-width="6"/><path d="M-10 -20H10V-6Q0 6 -10 -6Z" fill="#9aa3b0" stroke="#4a5260" stroke-width="2.5"/>';
function wiese(svg) {
  svg.setAttribute("viewBox", "0 0 720 470"); svg.replaceChildren(); const h = el("g"), p = el("g", { class: "prof-figur", "stroke-linecap": "round", "stroke-linejoin": "round" }), v = el("g"); p.innerHTML = profBild("steht"); svg.append(h, p, v);
  const mal = ({ zettel = "x² = 25", loecher = [], haufen = [], dose = null, marke = null, brocken = [], spaten = null } = {}) => {
    h.replaceChildren(); v.replaceChildren(); const a = e => (h.append(e), e), b = e => (v.append(e), e);
    a(rechteck(0, 0, 720, BODEN, { fill: "#cdeafc" })); a(kreis(470, 46, 25, "#ffd23f"));
    a(rechteck(353, BODEN - 44, 14, 48, { fill: "#7a4b2a" })); for (const [u, s, r] of [[36, 128, 62], [92, 180, 48], [146, 226, 34]]) a(el("polygon", { points: punkte([[360 - r, BODEN - u], [360, BODEN - s], [360 + r, BODEN - u]]), fill: "#2f7d46" }));
    a(rechteck(0, BODEN, 720, 95, { fill: "#8f6644" })); for (const [x, y, r] of [[60, 350, 9], [210, 372, 7], [270, 335, 6], [430, 360, 9], [500, 338, 6], [690, 366, 8]]) a(kreis(x, y, r, "#7a5436"));
    a(rechteck(0, BODEN - 7, 720, 14, { fill: "#79b356" }));
    for (const [x, t] of loecher) if (t > 0) a(rechteck(WX(x) - 27, BODEN - 8, 54, t + 8, { fill: "#4e3522" }));
    for (const [x, g] of haufen) if (g > 0) a(el("path", { d: `M${WX(x) - 42} ${BODEN - 4}Q${WX(x) - 22} ${BODEN - 4 - 1.7 * g} ${WX(x)} ${BODEN - 4 - 1.5 * g}Q${WX(x) + 24} ${BODEN - 4 - 1.6 * g} ${WX(x) + 42} ${BODEN - 4}Z`, fill: "#7a5436" }));
    if (spaten) a(el("g", { transform: `translate(${spaten[0]} ${spaten[1]}) rotate(${spaten[2] || 0})` })).innerHTML = SPATEN;
    for (const [x, , e] of loecher) if (e) b(rechteck(WX(x) - 27, BODEN + 85 - e, 54, e, { fill: "#7a5436" }));
    for (const [x, y] of brocken) b(kreis(x, y, 7, "#7a5436"));
    if (dose) b(el("g", { transform: `translate(${dose[0]} ${dose[1]}) rotate(${dose[2] || 0})` })).innerHTML = DOSE;
    b(rechteck(0, 392, 720, 78, { fill: "#fff8e3" })); b(linie([20, 408], [700, 408], { stroke: "#24221f", "stroke-width": 4 }));
    for (let i = -6; i <= 6; i++) { b(linie([WX(i), 399], [WX(i), 417], { stroke: "#24221f", "stroke-width": 3 })); const t = schrift([WX(i), 444], zahl(i)); t.style.fill = "#24221f"; t.style.stroke = "#fff8e3"; b(t); }
    const breit = zettel.length * 23 + 34, g = b(el("g", { transform: "rotate(-2 120 50)" })); g.append(rechteck(16, 16, breit, 66, { fill: "#fff", stroke: "#24221f", "stroke-width": 3 }), kreis(16 + breit / 2, 20, 6, "#d6402b")); const z = gross(imBild([16 + breit / 2, 52], zettel), 42); g.append(z);
    if (marke !== null) { const x = WX(marke), f = "#8a1660"; b(linie([x, 160], [x, 276], { stroke: f, "stroke-width": 7 })); b(el("path", { d: `M${x} ${BODEN - 4}l-15 -26h30z`, fill: f })); b(imBild([Math.min(650, Math.max(66, x)), 134], `x = ${zahl(marke)}`, f)); }
  };
  return { p, mal };
}
const PG = .6, stelle = (p, x, y = BODEN, blick = 1, dreh = 0) => p.setAttribute("transform", `translate(${x} ${y}) rotate(${dreh}) scale(${PG * blick} ${PG})`);
const zeit = (ms, f, alt = () => false) => new Promise(g => { if (ruhig) { f(1); return g(); } const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });

/* Film: Er gräbt bei 5, findet nichts, und die Erde rutscht zurück ins Loch */
/* Denkblase: x · x = 25, wo ist die Brotdose? Am Schluss: 5 war es nicht, welches x noch? */
const denkDose = (g, x, y, s) => { const e = el("g", { transform: `translate(${x} ${y + 9 * s}) scale(${s})` }); e.innerHTML = DOSE; g.append(e); };
const woDose = g => { denkText(g, 268, -98, "x · x = 25", 76); denkDose(g, 508, -98, 3.2); denkText(g, 592, -98, "?", 108, DENKFRAGE); };
const nurFuenf = g => denkText(g, 372, -98, "x = 5", 100, "#b84a00"); // sein Denkfehler: nur eine Stelle
const welchesNoch = g => { denkText(g, 440, -134, "x · x = 25", 70); denkText(g, 332, -52, "x = 5", 66); denkText(g, 550, -52, "x = ?", 76, DENKFRAGE); };
async function szeneDose(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; };
  blase.hidden = true; ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen steht auf einer Wiese mit Zahlengerade, auf einem Zettel steht x² = 25. In seiner Denkblase steht x mal x gleich 25, daneben eine Brotdose mit Fragezeichen. Dann denkt er: x gleich 5. Er geht auf der Zahlengeraden zur 5 und gräbt ein tiefes Loch. Die Brotdose ist nicht da. Dann rutscht der Erdhaufen zurück ins Loch, und er steckt bis zur Brust in der Erde. In der Denkblase steht jetzt: x mal x gleich 25, x gleich 5, x gleich Fragezeichen."></svg>';
  const svg = ziel.firstChild, { p, mal } = wiese(svg), q = s => p.querySelector(s), X = WX(5), H = 3.75, letzt = "„Die Erde ist wieder da. Die Dose nicht.“"; denkRaum(svg, 216, "#cdeafc");
  const ende = () => { mal({ loecher: [[5, 85, 52]], haufen: [[H, 8]], spaten: [WX(6.35), BODEN, 0] }); profHaltung(p, "verlegen"); stelle(p, X, BODEN + 85); }, frage = () => denkBlase(svg, { x: 190, y: -208, b: 506, h: 226, kopf: [622, 268] }, welchesNoch);
  if (ruhig) { ende(); frage(); sag(letzt); return fertig(); }
  mal(); profHaltung(p, ["steht", { arm: [40, 150] }]); stelle(p, WX(1.4), BODEN, -1); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, { x: 40, y: -206, b: 650, h: 216, kopf: [424, 194] }, woDose, nurFuenf); if (alt()) return;
  profHaltung(p, "steht"); sag("„Also liegt meine Brotdose bei 5.“"); laufen(q, 1000); await zeit(1000, u => stelle(p, WX(1.4 + 3.6 * u), BODEN, -1), alt); if (alt()) return;
  profHaltung(p, ["steht", { arm: [60, 130], arm2: [50, 110, 1.3], hand: "faust" }]); await zeit(2000, u => { // vier Stiche: Das Loch wird tiefer, die Erde fliegt auf den Haufen links
    const d = 85 * u, s = u * 4 % 1, w = Math.sin(s * Math.PI); stelle(p, X, BODEN + d - 5 * w, 1);
    const flug = [0, .14, .28].map(k => (s - k) / .7).filter(k => k > 0 && k < 1).map(k => [X - 20 - (X - WX(H) - 20) * k, BODEN - 10 - 330 * k * (1 - k) * .6]);
    mal({ loecher: [[5, d]], haufen: [[H, 52 * u]], brocken: flug, spaten: [X - 24, BODEN + d + 4 - 24 * w, -18 * w] }); }, alt); if (alt()) return;
  mal({ loecher: [[5, 85]], haufen: [[H, 52]], spaten: [WX(6.35), BODEN, 0] }); profHaltung(p, ["steht", { gesicht: "erschrocken" }]); sag("„Hier ist nur Erde.“"); await warte(700); if (alt()) return;
  profHaltung(p, "erschrickt"); await zeit(600, u => { const k = u * u; mal({ loecher: [[5, 85, 52 * k]], haufen: [[H, 52 - 44 * k]], spaten: [WX(6.35), BODEN, 0], brocken: [0, 1, 2, 3, 4].map(i => [WX(H) + 20 + (X - WX(H) - 10) * Math.min(1, k + i * .08), BODEN - 24 + 40 * k * k - i * 5]) }); }, alt); if (alt()) return;
  ende(); sag(letzt); await zeit(600, u => stelle(p, X, BODEN + 85, 1, 5 * Math.sin(u * 14) * (1 - u)), alt); if (alt()) return;
  await denkBlende(frage(), 0, 1); await warte(1300); if (!alt()) fertig();
}

/* ---------- 1 Die Brotdose ---------- */
const LOCH5 = { loecher: [[5, 85, 52]], haufen: [[3.75, 8]], spaten: [WX(6.35), BODEN, 0] };
(() => {
  const w = wiese($("l1")), r = $("stelle"), aus = $("stelle-text"); let da = false; profHaltung(w.p, "verlegen"); stelle(w.p, WX(5), BODEN + 85);
  const v = () => +r.value, satz = () => `Bei x = ${zahl(v())}: ${malSelbst(v())}.`;
  const mal = () => { w.mal({ ...LOCH5, marke: v() }); r.setAttribute("aria-valuetext", `x = ${zahl(v())}`); };
  const fund = t => { const u = weich(t, 300, 1200), k = weich(t, 1500, 800), hoch = 90 * Math.sin(Math.PI * k); w.mal({ ...LOCH5, loecher: [[5, 85, 52], [-5, 62 * u]], haufen: [[3.75, 8], [-6.05, 28 * u]], marke: t < 300 ? -5 : null, dose: t < 1300 ? null : [WX(-5), BODEN + 60 - 60 * k - hoch] }); if (k === 1) w.mal({ ...LOCH5, loecher: [[5, 85, 52], [-5, 62]], haufen: [[3.75, 8], [-6.05, 28]], dose: [WX(-5) + 46, BODEN - 5] }); };
  r.oninput = () => { if (da) return; mal(); aus.className = "meldung"; aus.textContent = satz(); };
  r.onchange = () => { if (da) return; const x = v();
    if (x === -5) { da = true; r.disabled = true; aus.className = "meldung gut"; aus.textContent = "Gefunden. (−5) · (−5) = 25, denn minus mal minus ergibt plus. Zum Zettel passen zwei Stellen: 5 und −5."; fertigMit($("dose-1")); $("l1").setAttribute("aria-label", "Bei minus 5 ist jetzt ein Loch. Daneben steht die Brotdose."); const e = $("dose-1").querySelector(".ecke"); e.className = "film-ecke"; $("film-noch").hidden = true; bewegung($("l1"), 2400, fund, 78); return inSicht(aus); }
    aus.textContent = x === 5 ? "Bei 5 hat der Professor schon gegraben. Welche andere Zahl ergibt mal sich selbst auch 25?" : `${satz()} ${x * x} ist zu ${Math.abs(x) === 6 ? "viel" : "wenig"}. Auf dem Zettel steht 25.`; inSicht(aus); };
  mal(); aus.textContent = "Der Pfeil steht bei 0.";
})();
beimZeigen["dose-1"] = einmal(filmBuehne($("dose-1"), szeneDose));

/* ---------- Parabel mit waagrechter Linie ----------
   xm: x von −xm bis xm, y von yu bis yo (nicht maßstäblich zu x). h: Höhe der Linie, breit: wie weit sie gezeichnet ist (0 bis 1),
   links/rechts: { t: Text am Fuß, u: so weit reicht die Linie nach unten }, name: Text an der Linie */
function parabel(svg, { xm = 6.2, yo = 32, yu = 0, h = null, breit = 1, links, rechts, name = h === null ? "" : `Höhe ${zahl(h)}`, H = 400, achse = [], add: nach }) {
  const X = v => 360 + v * 312 / xm, Y = v => 44 + (yo - v) * (H - 54) / (yo - yu), add = leeren(svg, H + (yu < 0 ? 10 : 52)), a = { stroke: TX, "stroke-width": 4 };
  add(linie([X(-xm), Y(0)], [X(xm) + 14, Y(0)], a)); add(el("path", { d: `M${X(xm) + 28} ${Y(0)}l-18 -10v20z`, fill: TX })); add(linie([360, Y(yu)], [360, 26], a)); add(el("path", { d: "M360 10l-10 18h20z", fill: TX })); add(schrift([338, 20], "y", "", "end")); add(schrift([X(xm) + 20, Y(0) - 28], "x"));
  for (let i = -Math.floor(xm); i <= xm; i++) if (i) add(linie([X(i), Y(0) - 8], [X(i), Y(0) + 8], { stroke: TX, "stroke-width": 3 }));
  for (const v of achse) add(schrift([X(v), Y(0) + 34], zahl(v)));
  const w = Math.min(xm, Math.sqrt(yo)), q = []; for (let i = -40; i <= 40; i++) q.push([X(w * i / 40), Y((w * i / 40) ** 2)]); add(el("polyline", { points: punkte(q), fill: "none", stroke: BLAU, "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  if (h !== null) {
    add(linie([360 - 312 * breit, Y(h)], [360 + 312 * breit, Y(h)], { stroke: OR, "stroke-width": 5, "stroke-dasharray": "14 11" }));
    if (name) add(schrift([376, Y(h) + (h < 5 ? 30 : -26)], name, "t-klein", "start"));
    const r = Math.sqrt(Math.max(h, 0));
    for (const [s, o] of [[-1, links], [1, rechts]]) if (o) { const x = X(s * r); if (o.u) add(linie([x, Y(h)], [x, Y(h * (1 - o.u))], { stroke: LILA, "stroke-width": 6 })); if (o.punkt !== false) add(kreis(x, Y(h), 11, LILA)); if (o.t) add(gross(schrift([x, Y(0) + 34], o.t, "t-z"), 38)); }
  }
  nach?.(add, X, Y); return { X, Y, add };
}
const P25 = { achse: [-3, 0, 3], xm: 6.9, h: 25, rechts: { t: "5", u: 1 }, links: { t: "?", u: 1 } };
parabel($("p1"), P25);
zahlen($("a-parabel"), { frage: "Bei welchem zweiten x ist die Parabel 25 hoch?", soll: [-5], mehrere: false,
  dann: () => bewegung($("p1"), 3000, t => parabel($("p1"), { achse: [-3, 0, 3], xm: 6.9, h: 25, breit: Math.max(.01, weich(t, 200, 1000)), rechts: t > 1100 ? { u: weich(t, 1200, 800), t: t > 2000 ? "5" : "" } : null, links: t > 1100 ? { u: weich(t, 1200, 800), t: t > 2000 ? "−5" : "" } : null }), 6),
  ok: "(−5)² = (−5) · (−5) = 25. Die Parabel ist links und rechts gleich. Die Linie in Höhe 25 trifft sie darum zweimal, bei 5 und bei −5. Deshalb hat x² = 25 zwei Lösungen.",
  fehler: [{ wert: 5, genau: true, text: "Bei 5 ist der Punkt rechts. Den kennst du schon. Gesucht ist die Stelle links vom Nullpunkt." }, { wert: 25, text: "25 ist die Höhe. Gesucht ist die Stelle x unten auf der Achse." }, { wert: 12.5, text: "Du hast 25 halbiert. Schau ins Bild: Beide Stellen sind gleich weit von der Mitte weg." }],
  sonst: "An deiner Stelle ist die Parabel nicht 25 hoch:", probe: v => malSelbst(v) + ".", hilfen: ["Die gesuchte Stelle liegt links von 0. Dort stehen die Minuszahlen.", "Die Parabel ist links und rechts gleich. Beide Stellen sind gleich weit von 0 weg.", "Rechts sind es 5 Schritte, also links auch: x = −5."] });

/* Zwei Karten: links das Zeichen, rechts die Gleichung. t: Zeit nach der Antwort */
function karten(svg, t = -1) {
  const add = leeren(svg, 300), da = t >= 0;
  for (const [x, a] of [[190, "√25"], [530, "x² = 25"]]) { add(rechteck(x - 150, 16, 300, 268, { rx: 16, fill: "none", stroke: "var(--leise)", "stroke-width": 4 })); add(gross(schrift([x, 78], a, "t-gross"), 56)); add(linie([x - 110, 130], [x + 110, 130], { stroke: "var(--linie)", "stroke-width": 4 })); if (!da) add(gross(schrift([x, 206], "?", "t-z"), 64)); }
  if (!da) return;
  for (const [x, y, s, ab, von] of [[190, 192, "5", 200, 190], [530, 192, "5 und −5", 1400, 530]]) { const e = add(gross(schrift([x, y], s, "t-z"), 54)); nameFliegt(e, t, ab, [von, 78]); }
  if (t > 1100) add(schrift([190, 250], "eine Zahl")); if (t > 2300) add(schrift([530, 250], "zwei Lösungen"));
}
karten($("k1"));
auswahl($("a-kern"), { frage: "Welche Aussage stimmt?", dann: () => bewegung($("k1"), 2500, t => karten($("k1"), t), 6), antworten: [
  ["√25 ist 5. Für x passt nur 5.", false, "√25 = 5 stimmt. Setz in die Gleichung x² = 25 aber auch −5 ein: (−5) · (−5) = 25. Passt das?"],
  ["√25 ist 5 und −5. Für x passen 5 und −5.", false, "Für x stimmt das. Das Zeichen √ meint aber immer nur eine Zahl, nämlich die ab 0."],
  ["√25 ist 5. Für x passen 5 und −5.", true, "√25 ist ein Zeichen für genau eine Zahl: die Zahl ab 0, also 5. Die Gleichung x² = 25 fragt nach allen Zahlen, die passen. Das sind zwei."]] });

/* ---------- Zahlengerade mit Weg zur Zahl oben ----------
   a: Lösung ohne Vorzeichen, oben: Text oben, frage: Text darunter, u: so weit sind die Wege von a und −a nach oben */
function strahl(svg, { m = 6, a = 0, oben, frage = "", u = 0, fuss = false }) {
  const add = leeren(svg, 330), y = 256, X = v => 360 + v * 312 / m;
  add(linie([30, y], [690, y], { stroke: TX, "stroke-width": 4 })); for (let i = -m; i <= m; i++) add(linie([X(i), y - 9], [X(i), y + 9], { stroke: TX, "stroke-width": 3 }));
  add(gross(schrift([360, 48], oben, "t-gross"), 50)); if (frage) add(gross(schrift([360, 130], frage, "t-z"), 44)); add(schrift([360, y + 42], "0"));
  if (!u) { for (const v of [-m, m]) add(schrift([X(v), y + 42], zahl(v))); return { add, X, y }; }
  for (const v of [-a, a]) { const A = [X(v), y - 14], Z = [360 + Math.sign(v) * 60, 84]; add(linie(A, misch(A, Z, u), { stroke: "var(--leise)", "stroke-width": 5 })); add(kreis(X(v), y, 12, LILA)); if (fuss) add(gross(schrift([X(v), y + 44], zahl(v), "t-z"), 38)); add(schrift([v < 0 ? 118 : 602, 140], v < 0 ? `(${zahl(v)}) · (${zahl(v)})` : `${v} · ${v}`)); }
  return { add, X, y };
}
const namen = t => { const s = strahl($("r1"), { a: 5, oben: "25", u: 1, fuss: true });
  for (const [v, n, ab] of [[5, "x₁", 300], [-5, "x₂", 1500]]) { const e = s.add(gross(schrift([s.X(v) + (v < 0 ? -34 : 34), s.y - 40], n, "t-z"), 42)); nameFliegt(e, t, ab, [360, 170], [[...$("r1").querySelectorAll("circle")][v < 0 ? 0 : 1]]); } };
namen(1e6); beimZeigen["regel-1"] = einmal(() => bewegung($("r1"), 3200, namen, 22));

strahl($("z1"), { m: 8, oben: "x² = 49", frage: "x = ?" });
zahlen($("a-zwei"), { frage: "Gib alle Lösungen von x² = 49 an.", soll: [7, -7], dann: () => bewegung($("z1"), 1500, t => strahl($("z1"), { m: 8, a: 7, oben: "49", u: Math.max(.01, weich(t, 200, 1200)), fuss: true }), 6),
  ok: `7 · 7 = 49 und (−7) · (−7) = 49. Im Heft: ${nw("x₁ = 7, x₂ = −7")} oder kurz ${nw("x = ±7")}.`,
  fehler: [{ wert: 24.5, text: HALB + " 49 ergibt." }, { wert: 49, text: "49 ist x², also schon das Quadrat. Welche Zahlen ergeben mal sich selbst 49?" }, { wert: 0, text: "Hast du 7 und −7 zusammengezählt? Du brauchst beide Zahlen einzeln." }],
  sonst: "Mach die Probe:", probe: v => malSelbst(v) + ". Es müssen 49 sein.", hilfen: ["Welche Zahl mal sich selbst ergibt 49? Eine findest du mit √49.", "√49 = 7, denn 7 · 7 = 49. Und welche Minuszahl passt auch?", "(−7) · (−7) = 49. Die Lösungen sind 7 und −7."] });

/* ---------- 3 Umformen ---------- */
/* Waage: links Kisten mit x², rechts 48 kg. t: Zeit nach der Antwort, dann zerfallen die 48 in drei Teile und zwei Paare verschwinden */
function waage(svg, t = -1) {
  const add = leeren(svg, 330), hol = { stroke: "#a5692f", "stroke-width": 10 }, y = 226, L = 180, R = 540, u = weich(t, 300, 700), w = weich(t, 1300, 700), z = weich(t, 2100, 700);
  add(linie([360, 70], [360, 300], hol)); add(linie([290, 306], [430, 306], { ...hol, "stroke-width": 14 })); add(linie([L, 70], [R, 70], hol)); add(kreis(360, 70, 13, "#a5692f"));
  for (const x of [L, R]) { add(linie([x, 70], [x - 118, y], { stroke: "var(--leise)", "stroke-width": 3 })); add(linie([x, 70], [x + 118, y], { stroke: "var(--leise)", "stroke-width": 3 })); add(linie([x - 136, y], [x + 136, y], { stroke: TX, "stroke-width": 9 })); }
  for (let i = 0; i < 3; i++) {
    const weg = i !== 1, o = weg ? 1 - w : 1, dy = weg ? -60 * w : 0, ab = (i - 1) * 80; if (!o) continue;
    const g = el("g", { opacity: o, transform: `translate(0 ${dy})` }); add(g);
    g.append(rechteck(L + ab - 36, y - 76, 72, 70, { fill: LILA, "fill-opacity": .18, stroke: LILA, "stroke-width": 4 }), gross(schrift([L + ab, y - 40], "x²", "t-z"), 38));
    if (u) g.append(rechteck(R + ab * (.9 + .1 * u) - 36, y - 76, 72, 70, { fill: BLAU, "fill-opacity": .18, stroke: BLAU, "stroke-width": 4 }), gross(schrift([R + ab, y - 40], "16", "t-gross"), 38));
  }
  if (!u) { add(rechteck(R - 110, y - 76, 220, 70, { fill: BLAU, "fill-opacity": .18, stroke: BLAU, "stroke-width": 4 })); add(gross(schrift([R, y - 40], "48 kg", "t-gross"), 42)); }
  if (z > .5) add(gross(schrift([360, 28], "x² = 16", "t-z"), 40)); 
}
waage($("m1")); waage($("h1"));
aufgabe($("a-mal"), { offen: true, frage: "Schritt 1 von 2: Wie viel ist x², also eine Kiste?", einheit: "kg", wert: 16, tol: .01, ok: "48 : 3 = 16.",
  fehler: [{ wert: 4, text: "4 ist schon eine Zahl für x. Hier ist erst x² gefragt, also das Gewicht einer Kiste." }, { wert: 45, text: "Du hast 3 abgezogen. 3x² heißt aber 3 mal x². Das Gegenteil von mal 3 ist geteilt durch 3." }, { wert: 6.93, tol: .08, text: "Du hast gleich die Wurzel aus 48 gezogen. 48 kg sind aber drei Kisten. Rechne zuerst aus, was eine wiegt." }, { wert: 24, text: "Du hast durch 2 geteilt. Links stehen aber 3 Kisten." }, { wert: 144, text: "Du hast mal 3 gerechnet. Die 48 kg verteilen sich auf 3 Kisten." }],
  sonst: "Die 48 kg verteilen sich gleich auf 3 Kisten.", hilfen: ["3 gleiche Kisten wiegen zusammen 48 kg.", "Teile beide Seiten der Gleichung durch 3: 48 : 3.", "48 : 3 = 16. Eine Kiste wiegt 16 kg."],
  dann: () => { bewegung($("m1"), 2900, t => waage($("m1"), t), 6);
    zahlen($("a-mal"), { frage: '<span style="font-weight:400"><strong>Richtig.</strong> 48 : 3 = 16. Jetzt steht x² allein: x² = 16.</span><br>Schritt 2 von 2: Gib alle Lösungen für x an.', soll: [4, -4],
      ok: "4 · 4 = 16 und (−4) · (−4) = 16. Die Kiste wiegt 16 kg, das ist x². Die Zahl x darf darum auch −4 sein.",
      fehler: [{ wert: 8, text: HALB + " 16 ergibt." }, { wert: 16, text: "16 ist x². Gesucht ist x: Welche Zahlen ergeben mal sich selbst 16?" }], sonst: "Mach die Probe:", probe: v => malSelbst(v) + ". Es müssen 16 sein.",
      hilfen: ["x² = 16. Welche Zahlen ergeben mal sich selbst 16?", "√16 = 4. Denk auch an die Minuszahl.", "4 und −4."] }); inSicht($("a-mal")); } });

$("heft-1").innerHTML = heftSchritte([["Links stört das mal 3. Das Gegenteil von mal 3 ist geteilt durch 3.", "3x² = 48" + um(": 3")],
  ["48 : 3 = 16. Jetzt steht x² allein. Erst jetzt ziehst du die Wurzel.", "x² = 16" + um("√")], ["Zwei Zahlen passen. Darum schreibst du ± vor die Wurzel.", "x = ±√16"], ["√16 = 4. Schreib beide Lösungen auf.", "x₁ = 4, x₂ = −4"],
  ["Probe: Setz beide Zahlen für x ein. Es muss 48 herauskommen.", "3 · 4² = 3 · 16 = 48<br>3 · (−4)² = 3 · 16 = 48"]]);

{ const s = el("svg", { role: "img", "aria-label": "Die Waage nach dem Teilen durch 3: links eine Kiste mit x², rechts 16 kg." }); waage(s, 1e6); $("heft-1").querySelectorAll("li")[1].append(s); } // Das Bild geht mit: oben drei Kisten, bei Zeile 2 nur noch eine

/* Gleichungen untereinander, das = immer an derselben Stelle. zeilen: [[links, rechts, hinter dem Strich]], n: so viele sind zu sehen */
function rechnung(svg, zeilen, { n = zeilen.length, frage = "", hoch = zeilen.length } = {}) {
  const add = leeren(svg, 34 + 68 * (hoch + (frage ? 1.1 : 0))), d = zeilen.some(z => z[2]) ? 0 : 50; // ohne Umformungsstrich rückt alles in die Mitte
  zeilen.slice(0, Math.ceil(n)).forEach(([l, r, s], i) => { const y = 50 + 68 * i, letzte = /^x$/.test(l), k = letzte ? "t-z" : "", o = Math.min(1, n - i);
    for (const [x, t, a, kl] of [[292, l, "end", k], [320, "=", "middle", k], [348, r, "start", k], ...(s ? [[540, "| " + s, "start", "t-klein"]] : [])]) add(gross(schrift([x + d, y], t, kl, a), 44)).setAttribute("opacity", o); });
  if (frage) add(gross(schrift([320 + d, 58 + 68 * zeilen.length], frage, "t-z"), 44));
}
const G1 = [["2x² − 6", "44", "+ 6"], ["2x²", "50", ": 2"], ["x²", "25", "√"], ["x", "±5"]], G2 = [["2x² − 8", "90", "+ 8"], ["2x²", "98", ": 2"], ["x²", "49", "√"], ["x", "±7"]];
const ohne = ([l, r]) => [[l, r]], zeilenweise = (svg, z) => t => rechnung(svg, z, { n: 1 + (z.length - 1) * Math.min(1, Math.max(0, t - 400) / (900 * (z.length - 1))) });
rechnung($("u1"), ohne(G1[0]), { frage: "Zuerst: ?" }); rechnung($("u2"), ohne(G1[0]), { frage: "x = ?" });
auswahl($("a-zuerst"), { frage: "Was machst du zuerst auf beiden Seiten der Gleichung?", dann: () => bewegung($("u1"), 1300, t => rechnung($("u1"), G1.slice(0, 2).map((z, i) => i ? z.slice(0, 2) : z), { n: 1 + weich(t, 400, 800) }), 6), antworten: [
  ["Die Wurzel ziehen", false, "Links steht noch mehr als x². Die Wurzel hilft erst, wenn x² allein steht."],
  ["Minus 6 rechnen", false, "Dann steht links 2x² − 12. Das Gegenteil von minus 6 ist …?"],
  ["Plus 6 rechnen", true, "Das Gegenteil von minus 6 ist plus 6. Links bleibt 2x², rechts 44 + 6 = 50. Danach kommt das mal 2 weg, erst ganz am Schluss die Wurzel."]] });
hilfeDazu($("a-zuerst"), ["Zuerst soll 2x² allein stehen. Dafür muss links die − 6 weg.", "Das Gegenteil von minus 6 ist plus 6."]);
zahlen($("a-plus"), { frage: "Gib alle Lösungen von 2x² − 6 = 44 an.", soll: [5, -5], dann: () => bewegung($("u2"), 3200, zeilenweise($("u2"), G1), 6),
  ok: "2x² = 50, dann x² = 25. Also x = ±5. Probe: 2 · 25 − 6 = 44. Weil 5² und (−5)² beide 25 sind, stimmt sie für beide.",
  fehler: [{ wert: 12.5, text: HALB + " 25 ergibt." }, { wert: 25, text: "25 ist x². Ein Schritt fehlt noch: Welche Zahlen ergeben mal sich selbst 25?" }, { wert: 7.07, tol: .08, text: "Du hast die Wurzel aus 50 gezogen. 50 ist aber 2x². Teile zuerst durch 2, dann steht x² allein." }, { wert: 3.54, tol: .05, text: "Du hast zuerst die Wurzel aus 50 gezogen und dann durch 2 geteilt. Es muss andersherum sein: erst durch 2, dann die Wurzel." }, { wert: 4.36, tol: .05, text: "Du hast 6 abgezogen. Das Gegenteil von minus 6 ist plus 6." }],
  sonst: "Form Zeile für Zeile um: zuerst plus 6, dann durch 2, zum Schluss die Wurzel.", hilfen: ["Auf beiden Seiten plus 6: 2x² = 50.", "Auf beiden Seiten geteilt durch 2: x² = 25.", "Jetzt steht x² allein. 5 · 5 = 25 und (−5) · (−5) = 25. Also 5 und −5."] });

/* ---------- 4 Zwei, eine, keine ---------- */
(() => {
  const r = $("hoehe"), aus = $("hoehe-text"), svg = $("n1"); let zu = false;
  const mal = () => { const h = +r.value, w = Math.sqrt(Math.max(h, 0)), glatt = Number.isInteger(w); parabel(svg, { xm: 5.2, yo: 19, yu: -11, h, H: 420, name: `Höhe ${zahl(h)}`, links: h > 0 ? {} : null, rechts: h >= 0 ? {} : null });
    r.setAttribute("aria-valuetext", `Höhe ${zahl(h)}`); return h > 0 ? `Höhe ${h}: zwei Treffer, bei ${glatt ? "" : "ungefähr "}${zahl(w)} und ${zahl(-w)}.` : h ? `Höhe ${zahl(h)}: Die Linie trifft die Parabel nicht.` : "Höhe 0: ein Treffer."; };
  r.oninput = () => { if (zu) return; aus.className = "meldung"; aus.textContent = mal(); };
  r.onchange = () => { if (zu || +r.value !== 0) return; zu = true; r.disabled = true; mal(); aus.className = "meldung gut"; aus.textContent = "Richtig, Höhe 0. Dort liegt der tiefste Punkt der Parabel. Nur 0 · 0 ergibt 0. Darum hat x² = 0 genau eine Lösung: x = 0. Liegt die Linie höher, sind es immer zwei."; fertigMit($("linie-1")); inSicht(aus);
    bewegung(svg, 1200, t => { mal(); blinkt(svg.querySelector("circle"), t, 200); }, 6); };
  aus.textContent = mal();
})();
strahl($("n2"), { oben: "x² = −9", frage: "x · x = −9" });
auswahl($("a-minus"), { frage: "Welche Zahl passt für x?", dann: () => bewegung($("n2"), 1800, t => parabel($("n2"), { xm: 5.2, yo: 19, yu: -13, h: -9, H: 420, breit: Math.max(.01, weich(t, 300, 1300)), name: t > 1500 ? "Höhe −9" : "" }), 6), antworten: [
  ["3", false, "3 · 3 = 9. Das ist plus 9, nicht minus 9."], ["−3", false, "(−3) · (−3) = 9, denn minus mal minus ergibt plus. Rechts steht aber −9."],
  ["3 und −3", false, "3 · (−3) = −9 stimmt. Das sind aber zwei verschiedene Zahlen. x · x heißt: zweimal dieselbe Zahl. 3 · 3 = 9 und (−3) · (−3) = 9."], ["Keine Zahl", true, "Plus mal plus ergibt plus, minus mal minus auch. Und 0 · 0 = 0. Eine Zahl mal sich selbst liegt also nie unter 0. x² = −9 hat keine Lösung. Die Linie in Höhe −9 liegt ganz unter der Parabel.<br><strong>Merke:</strong> Steht x² allein, schau auf die Zahl rechts. Größer als 0: zwei Lösungen. Gleich 0: eine Lösung. Kleiner als 0: keine Lösung."]] });

/* Drei Gleichungen untereinander. Vor der Antwort nur Gleichung und „?“, danach daneben eine Parabel mit Linie.
   da[i]: gelöst. In Zeile neu sinkt die Linie zur Zeit t von oben auf ihre Höhe. */
const DREI = [["x² = 36", 36, 2, "x² = 36: zwei Lösungen, 6 und −6."], ["x² − 4 = −4", 0, 1, "Plus 4 auf beiden Seiten: x² = 0. Nur 0 passt."], ["x² + 12 = 3", -9, 0, "Minus 12 auf beiden Seiten: x² = −9. Keine Zahl passt."]];
function dreiBilder(svg, da, neu = -1, t = 1e6) {
  const add = leeren(svg, 432);
  DREI.forEach(([g, h, n], i) => { const y = 8 + i * 142, u = i === neu ? weich(t, 200, 1100) : 1; if (i) add(linie([24, y - 3], [696, y - 3], { stroke: "var(--linie)", "stroke-width": 3 }));
    add(gross(schrift([36, y + 44], g, "t-gross", "start"), 42)); add(gross(schrift([36, y + 100], da[i] && u === 1 ? ["keine Lösung", "eine Lösung", "zwei Lösungen"][n] : "?", "t-z", "start"), 38)); if (!da[i]) return;
    const m = 582, X = v => m + v * 16, Y = v => y + 104 - v * 2, H = 50 + (h - 50) * u, q = []; for (let k = -20; k <= 20; k++) q.push([X(k * 7 / 20), Y((k * 7 / 20) ** 2)]);
    add(linie([m - 122, Y(0)], [m + 122, Y(0)], { stroke: TX, "stroke-width": 3 })); add(linie([m, y + 4], [m, y + 132], { stroke: TX, "stroke-width": 3 })); add(el("polyline", { points: punkte(q), fill: "none", stroke: BLAU, "stroke-width": 5 }));
    add(linie([m - 122, Y(H)], [m + 122, Y(H)], { stroke: OR, "stroke-width": 5, "stroke-dasharray": "12 9" })); if (u === 1 && n) for (const v of new Set([1, -1].map(s => s * Math.sqrt(h) + 0))) add(kreis(X(v), Y(h), 10, LILA)); });
}
(() => {
  const da = [false, false, false], ziel = $("a-anzahl"); dreiBilder($("n3"), da);
  ziel.innerHTML = '<div class="aufgabe"><p>Tipp in jeder Zeile an, wie viele Lösungen es gibt: 0, 1 oder 2.</p><div class="wieviele"></div><div class="antwort" role="status"></div></div>';
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), fl = [["Es ist x² = 36. Mach die Probe mit 6 und mit −6.", "Es ist x² = 36. Zwei verschiedene Zahlen ergeben mal sich selbst 36."], ["Rechne auf beiden Seiten plus 4. Was steht dann rechts?", "Rechne auf beiden Seiten plus 4. Dann steht da: x² = 0. Welche Zahl passt?"], ["Rechne auf beiden Seiten minus 12. Was steht dann rechts?", "Minus 12 auf beiden Seiten: x² = −9. Kann eine Zahl mal sich selbst unter 0 liegen?"]], daneben = [0, 0, 0];
  DREI.forEach(([g, , n, satz], i) => { const z = document.createElement("div"); z.innerHTML = `<b>${g}</b>`; box.querySelector(".wieviele").append(z);
    [0, 1, 2].forEach(k => { const b = document.createElement("button"); b.type = "button"; b.textContent = k; b.setAttribute("aria-label", `${g}: ${k} ${k === 1 ? "Lösung" : "Lösungen"}`); z.append(b);
      b.onclick = () => { if (da[i]) return; if (k !== n) { b.className = "nein"; aus.className = "antwort hinweis"; aus.innerHTML = `<p>${g}: ${fl[i][Math.min(1, daneben[i]++)]}</p>`; return inSicht(aus); }
        da[i] = true; b.className = "ja"; { const jetztDa = [...da]; bewegung($("n3"), 1500, t => dreiBilder($("n3"), jetztDa, i, t), 54); } aus.className = "antwort ok"; if (!da.every(Boolean)) { aus.innerHTML = `<p>${satz}</p>`; return inSicht(aus); }
        box.classList.add("geloest"); aus.innerHTML = `<div><p><strong>Richtig.</strong> ${satz}</p></div>`; geloest(ziel, aus); inSicht(aus); }; }); });
})();

/* ---------- 5 Im Alltag ---------- */
/* n gleiche Quadrate nebeneinander, zusammen A m². s: Text an einer Seite, t: Zeit nach der Antwort */
function flaechen(svg, n, A, s, { einzeln = "x²", farbe = BLAU } = {}) {
  const g = Math.min(240, (560 - (n - 1) * 24) / n), add = leeren(svg, g + 168), x0 = 390 - (n * g + (n - 1) * 24) / 2, y = 82, r = x0 + n * g + (n - 1) * 24;
  for (let i = 0; i < n; i++) { const x = x0 + i * (g + 24); add(rechteck(x, y, g, g, { fill: farbe, "fill-opacity": .18, stroke: farbe, "stroke-width": 5 })); if (einzeln) add(schrift([x + g / 2, y + g / 2], einzeln, "t-gross")); }
  add(el("path", { d: `M${x0} 68V56H${r}V68`, fill: "none", stroke: BLAU, "stroke-width": 4 })); add(schrift([(x0 + r) / 2, 32], `zusammen ${A} m²`, "t-gross"));
  const f = { stroke: LILA, "stroke-width": 5 }, Y = y + g + 22; add(linie([x0, Y], [x0 + g, Y], f)); for (const x of [x0, x0 + g]) add(linie([x, Y - 10], [x, Y + 10], f)); add(gross(schrift([x0 + g / 2, Y + 36], s, "t-z"), 40)); 
}
flaechen($("j1"), 2, 128, "x = ?");
const LAENGE = n => `−${n} löst zwar die Gleichung. Eine Seite kann aber nicht −${n} m lang sein.`;
zahlen($("a-judo"), { frage: "Schritt 1 von 2: Gib alle Lösungen von 2x² = 128 an.", soll: [8, -8], offen: true, ok: "x = ±8.",
  dann: () => { auswahl($("a-judo"), { frage: '<span style="font-weight:400"><strong>Richtig.</strong> 128 : 2 = 64, also x² = 64. Die Lösungen sind 8 und −8.</span><br>Schritt 2 von 2: Was davon passt als Länge einer Seite?', dann: () => bewegung($("j1"), 2200, t => flaechen($("j1"), 2, 128, t > 1500 ? "8 m" : "x = ?", { einzeln: t > 500 ? "64 m²" : "x²" }), 6), antworten: [
    ["Nur −8", false, "−8 löst die Gleichung. Aber kannst du mit dem Maßband −8 m messen?"], ["Nur 8", true, "Eine Länge ist nie kleiner als 0. Die Gleichung hat zwei Lösungen, zur Frage passt nur eine: Eine Seite ist 8 m lang."], ["8 und −8", false, "Beide lösen die Gleichung. Gefragt ist aber eine Länge. Kannst du mit dem Maßband −8 m messen?"]] }); inSicht($("a-judo")); },
  fehler: [{ wert: 64, text: "64 ist x², also die Fläche von einem Quadrat. Welche Zahlen ergeben mal sich selbst 64?" }, { wert: 32, text: HALB + " 64 ergibt." }, { wert: 16, text: "64 ist die Fläche von einem Quadrat. Durch 4 teilen passt nur, wenn du den Weg außen herum kennst." }, { wert: 11.31, tol: .1, text: "Du hast die Wurzel aus 128 gezogen. 128 m² sind aber zwei Quadrate. Teile zuerst durch 2." }],
  sonst: "Teile zuerst durch 2, dann steht x² allein.", hilfen: ["Teile beide Seiten der Gleichung durch 2: x² = 64.", "Welche Zahlen ergeben mal sich selbst 64? Eine findest du mit √64.", "8 · 8 = 64 und (−8) · (−8) = 64. Also 8 und −8."] });

/* Brunnenschacht: tief = Tiefe in m bis zum Wasser (null = kein Wasser zu sehen), bis = gezeigte Tiefe, marken: [[s, Text Zeit, Text Tiefe]], t: Fallzeit vom Stein */
function brunnen(svg, { bis, tief = null, marken = [], t = 0, masstext = "", unten = "", dazu = 0 }) {
  const add = leeren(svg, 440), Y = m => 66 + m * 330 / bis, tl = t === null ? null : 5 * t * t, f = { fill: "#9aa3b0", stroke: "#4a5260", "stroke-width": 3 };
  add(rechteck(0, 66, 720, 374, { fill: "#e6d3b3" })); add(rechteck(0, 58, 720, 14, { fill: "#79b356" })); add(rechteck(0, 0, 720, 58, { fill: "#cdeafc" }));
  add(rechteck(300, 40, 120, 400, { fill: "#33302c" })); for (const x of [284, 420]) add(rechteck(x, 34, 16, 406, f));
  if (tief) add(rechteck(300, Y(tief), 120, 440 - Y(tief), { fill: "#4a9ad0" }));
  for (const [s, z, m] of marken) { const y = Y(5 * s * s); add(linie([300, y], [420, y], { stroke: "#fff", "stroke-width": 3, "stroke-dasharray": "6 7" })); add(imBild([268, y], z, z.includes("?") ? "#8a1660" : "#24221f", "end")); add(imBild([452, y], m, m === "?" ? "#8a1660" : "#1259a8", "start")); }
  if (masstext) { const s = { stroke: "#24221f", "stroke-width": 4 }; add(linie([476, 68], [476, Y(tief)], s)); for (const y of [68, Y(tief)]) add(linie([464, y], [488, y], s)); add(imBild([498, (68 + Y(tief)) / 2], masstext, "#1259a8", "start")); if (dazu) add(imBild([498, (68 + Y(tief)) / 2 + 44], "= 5 · t²", "#1259a8", "start")).setAttribute("opacity", dazu); }
  if (unten) add(imBild([268, Y(tief) - 6], unten, "#8a1660", "end"));
  add(el("path", { d: "M-15 4L-9 -10L6 -13L15 -2L10 11L-8 12Z", fill: "#c9c4ba", stroke: "#24221f", "stroke-width": 3, transform: `translate(360 ${Y(Math.min(tl, bis))}) rotate(${tl * 9})` }));
}
brunnen($("f1"), { bis: 23, marken: [[1, "nach 1 s", "5 m"], [2, "nach 2 s", "?"]], t: 0 });
aufgabe($("a-weit"), { frage: "Wie weit ist der Stein nach 2 Sekunden gefallen?", wert: 20, tol: .01, dann: () => bewegung($("f1"), 2700, t => { const s = Math.min(2, Math.max(0, t - 300) / 1000); brunnen($("f1"), { bis: 23, t: s, marken: [[1, "nach 1 s", "5 m"], [2, "nach 2 s", s === 2 ? "20 m" : ""]] }); }, 6),
  ok: "5 · 2² = 5 · 4 = 20. In doppelter Zeit fällt er 4-mal so weit, nicht doppelt so weit, denn er wird immer schneller.",
  fehler: [{ wert: 10, text: "Doppelte Zeit heißt hier nicht doppelte Strecke, denn der Stein wird immer schneller. Rechne 5 · 2². Was ist 2²?" }, { wert: 100, text: "Du hast zuerst 5 · 2 gerechnet und dann quadriert. Das ² gehört aber nur zum t: erst 2², dann mal 5." }, { wert: 4, text: "4 ist t². Jetzt fehlt noch mal 5." }, { wert: 15, text: "In der ersten Sekunde waren es 5 m, danach kommen 15 m dazu. Wie weit ist er insgesamt gefallen?" }],
  sonst: "Setz 2 für t ein: 5 · 2².", hilfen: ["t ist 2. Rechne also 5 · 2².", "2² = 4.", "5 · 4 = 20."] });
const TIEF45 = { bis: 48, tief: 45, masstext: "45 m", unten: "t = ? s" };
brunnen($("f2"), { ...TIEF45, unten: "Gleichung: ?" }); brunnen($("f3"), TIEF45);
auswahl($("a-gleichung"), { frage: "Mit welcher Gleichung findest du t?", dann: () => bewegung($("f2"), 1300, t => brunnen($("f2"), { ...TIEF45, unten: t > 1100 ? "5t² = 45" : "", dazu: weich(t, 300, 800) }), 6), antworten: [
  ["5 · t = 45", false, "Dann würde er in jeder Sekunde gleich weit fallen. Er wird aber immer schneller. Darum steht t² in der Rechnung."],
  ["5 · 45² = t", false, "45 m ist die Strecke, nicht die Zeit. Die Zeit t kennst du noch nicht."],
  ["5 · t² = 45", true, "5 · t² ist die Strecke, und die Strecke ist 45 m. Gesucht ist die Zeit t. Kurz schreibt man 5t² = 45."]] });
hilfeDazu($("a-gleichung"), ["Denk an den ersten Brunnen: In t Sekunden fällt der Stein ungefähr 5 · t² Meter.", "Diese Strecke soll genau bis zum Wasser reichen, also 45 Meter."]);
zahlen($("a-zeit"), { frage: "Wie viele Sekunden fällt der Stein, bis er im Wasser ist?", soll: [3], einheit: "s", mehrere: false,
  dann: () => bewegung($("f3"), 3700, t => { const s = Math.min(3, Math.max(0, t - 300) / 1000); brunnen($("f3"), { ...TIEF45, t: s, unten: "", masstext: "45 m", marken: [1, 2, 3].filter(k => k <= s).map(k => [k, k + " s", ""]) }); }, 6),
  ok: "t² = 9, also t = ±3. Die Zeit zählt ab dem Loslassen, sie ist nie kleiner als 0. Darum passt hier nur 3. Probe: 5 · 3² = 5 · 9 = 45.",
  fehler: [{ wert: -3, genau: true, text: "−3 löst zwar die Gleichung. Eine Zeit unter 0 läge vor dem Loslassen. Da fällt der Stein noch nicht." }, { wert: 9, text: "9 ist t². Ein Schritt fehlt noch: Welche Zeit t passt?" }, { wert: 4.5, text: "Du hast 9 halbiert. Gesucht ist aber die Zahl, die mal sich selbst 9 ergibt." }, { wert: 6.71, tol: .08, text: "Du hast die Wurzel aus 45 gezogen. Links steht aber noch mal 5. Teile zuerst durch 5." }, { wert: 1.34, tol: .02, text: "Du hast zuerst die Wurzel gezogen und dann durch 5 geteilt. Es muss andersherum sein." }, { wert: 40, text: "Du hast 5 abgezogen. 5t² heißt aber 5 mal t². Teile durch 5." }],
  sonst: "Form um, bis t² allein steht. Dann zieh die Wurzel.", hilfen: ["Teile beide Seiten der Gleichung durch 5: t² = 9.", "Zwei Zahlen lösen t² = 9: 3 und −3.", "Eine Fallzeit ist nie kleiner als 0. Es sind 3 Sekunden."] });

/* ---------- 6 Üben ---------- */
const PLAN = ["mal", "rueck", "plus"], ARTEN = ["rein", "mal", "plus", "plus", "rueck", "anzahl", "flaeche", "fall"];
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), vor = a => a === 1 ? "" : a, mit = c => c > 0 ? ` + ${c}` : c < 0 ? ` − ${-c}` : "";
/* Irrwege ordnen: nichts, was richtig ist, und nichts doppelt */
const sauber = (alle, soll) => alle.filter((f, i) => Number.isFinite(f.wert) && !soll.some(s => Math.abs((f.genau ? f.wert : Math.abs(f.wert)) - (f.genau ? s : Math.abs(s))) < .03) && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < .03));
let richtig = 0, nr = 0, letzte = ["3x² = 48", "2x² − 6 = 44", "2x² − 8 = 90", "2x² − 3 = 29"]; // Beispiele aus der Lektion kommen beim Üben nicht vor
function neueAufgabe(art) {
  const svg = $("s7"), probe = (Q, x = "x") => ({ sonst: `Am Ende muss deine Zahl mal sich selbst ${Q} ergeben:`, probe: v => malSelbst(v) + "." });
  if (art === "anzahl") {
    const c = zwischen(2, 15), Q = wuerfel([-zwischen(1, 9), 0, 0, -16, zwischen(2, 9) ** 2]), n = Q > 0 ? 2 : Q ? 0 : 1, k = wuerfel([c, -c]), l = `x²${mit(k)}`, w = Math.sqrt(Math.max(0, Q));
    return { eine: true, titel: `${l} = ${zahl(Q + k)}`, geg: "Rechne nur so weit, bis x² allein steht.", frage: `Wie viele Lösungen hat ${nw(`${l} = ${zahl(Q + k)}`)}? Tipp 0, 1 oder 2 ein.`, l: n,
      mal: da => rechnung(svg, da ? [[l, zahl(Q + k), k > 0 ? `− ${k}` : `+ ${-k}`], ["x²", zahl(Q)]] : [[l, zahl(Q + k)]], { frage: da ? ["keine Lösung", "eine Lösung: 0", `zwei: ${w} und −${w}`][n] : "Wie viele Lösungen?" }),
      ok: `x² = ${zahl(Q)}. ${n === 2 ? `Zwei Zahlen passen: ${w} und −${w}.` : n ? "Nur 0 · 0 ergibt 0. Also passt nur die 0." : "Eine Zahl mal sich selbst liegt nie unter 0. Keine Zahl passt."}`, sonst: "Form um, bis x² allein steht. Ist die Zahl rechts über 0, genau 0 oder unter 0?",
      fehler: [{ wert: w, text: "Gefragt ist nicht die Lösung selbst, sondern wie viele es gibt." }], hilfen: [`Auf beiden Seiten ${k > 0 ? "minus" : "plus"} ${Math.abs(k)}: x² = ${zahl(Q)}.`, `${zahl(Q)} ist ${Q > 0 ? "größer als 0" : Q ? "kleiner als 0" : "genau 0"}. Welche Zahlen ergeben mal sich selbst ${zahl(Q)}?`, `Es gibt ${n === 2 ? `2: ${w} und −${w}` : n ? "1: die 0" : "0, also keine"}.`] };
  }
  if (art === "rueck") { const n = zwischen(3, 12), Q = n * n;
    return { eine: true, l: Q, titel: `x² = ? ${n}`, geg: `Eine Gleichung hat die beiden Lösungen ${n} und −${n}. Die Zahl rechts fehlt.`, frage: "Welche Zahl steht für das Fragezeichen?", mal: da => rechnung(svg, [["x²", da ? String(Q) : "?", "√"], ["x", "±" + n]]),
      ok: `${n} · ${n} = ${Q} und (−${n}) · (−${n}) = ${Q}. Also x² = ${Q}.`, sonst: `Setz ${n} für x ein: Was ist ${n} · ${n}?`, hilfen: ["Setz eine der Lösungen für x ein.", `x² ist dann ${n} · ${n}.`, `${n} · ${n} = ${Q}.`],
      fehler: [{ wert: 2 * n, text: `Du hast ${n} · 2 gerechnet. x² heißt aber x · x.` }, { wert: 0, text: `Du hast ${n} und −${n} zusammengezählt. Setz lieber eine der beiden Zahlen für x ein.` }, { wert: -Q, text: `(−${n}) · (−${n}) ist plus ${Q}, denn minus mal minus ergibt plus.` }, { wert: n, text: `${n} ist eine Lösung für x. Rechts steht aber x².` }] }; }
  if (art === "flaeche") { const m = zwischen(2, 4), n = zwischen(3, 9), Q = n * n, A = m * Q;
    return { soll: [n], einheit: "m", titel: `${m} Beete ${A}`, geg: `${m} gleich große quadratische Beete sind zusammen ${A} m² groß. x ist die Länge einer Seite in Metern: ${m}x² = ${A}.`, frage: "Wie lang ist eine Seite von einem Beet?", mal: da => flaechen(svg, m, A, da ? n + " m" : "x = ?", { einzeln: da ? `${Q} m²` : "x²" }),
      ok: `x² = ${Q}, also x = ±${n}. Eine Länge ist nie kleiner als 0, darum passt nur ${n}.`, hilfen: [`Teile beide Seiten der Gleichung durch ${m}: x² = ${Q}.`, `Zwei Zahlen lösen x² = ${Q}: ${n} und −${n}.`, `Eine Seite ist ${n} m lang.`], ...probe(Q),
      fehler: [{ wert: -n, genau: true, text: LAENGE(n) }, { wert: Q, text: `${Q} m² ist die Fläche von einem Beet. Wie lang ist eine Seite?` }, { wert: Q / 2, text: `${HALB} ${Q} ergibt.` }, { wert: Math.sqrt(A), tol: .06, text: `Du hast die Wurzel aus ${A} gezogen. Das sind aber alle ${m} Beete zusammen. Teile zuerst durch ${m}.` }] }; }
  if (art === "fall") { const n = wuerfel([2, 4, 5]), Q = n * n, A = 5 * Q;
    return { soll: [n], einheit: "s", titel: `Fall ${A}`, geg: `Ein Stein fällt in einen Brunnen. Bis zum Wasser sind es ${A} m. t ist die Zeit in Sekunden. Ohne Luftwiderstand gilt ungefähr: 5t² = ${A}.`, frage: "Wie viele Sekunden fällt der Stein?", mal: da => brunnen(svg, { bis: A * 1.07, tief: A, masstext: A + " m", unten: da ? n + " s" : "t = ? s", t: da ? n : 0 }),
      ok: `t² = ${Q}, also t = ±${n}. Eine Fallzeit ist nie kleiner als 0, darum passt nur ${n}.`, hilfen: [`Teile beide Seiten der Gleichung durch 5: t² = ${Q}.`, `Zwei Zahlen lösen t² = ${Q}: ${n} und −${n}.`, `Der Stein fällt ${n} Sekunden.`], ...probe(Q),
      fehler: [{ wert: -n, genau: true, text: `−${n} löst zwar die Gleichung. Eine Zeit unter 0 läge vor dem Loslassen. Da fällt der Stein noch nicht.` }, { wert: Q, text: `${Q} ist t². Welche Zeit t passt?` }, { wert: Q / 2, text: `${HALB} ${Q} ergibt.` }, { wert: Math.sqrt(A), tol: .06, text: `Du hast die Wurzel aus ${A} gezogen. Teile zuerst durch 5.` }] }; }
  const n = zwischen(art === "rein" ? 3 : 2, art === "rein" ? 12 : 9), Q = n * n, a = art === "rein" ? 1 : art === "mal" ? zwischen(2, 6) : zwischen(1, 5), c = art === "plus" ? (Math.random() < .5 ? zwischen(2, 20) : -zwischen(2, Math.min(20, a * Q - 1))) : 0, b = a * Q + c, l = `${vor(a)}x²${mit(c)}`, gl = `${l} = ${b}`;
  const z = [[l, String(b), c ? (c > 0 ? `− ${c}` : `+ ${-c}`) : a > 1 ? `: ${a}` : "√"]]; if (c && a > 1) z.push([`${a}x²`, String(a * Q), `: ${a}`]); if (c || a > 1) z.push(["x²", String(Q), "√"]); z.push(["x", "±" + n]);
  const wegC = `Auf beiden Seiten ${c > 0 ? "minus" : "plus"} ${Math.abs(c)}: ${vor(a)}x² = ${a * Q}.`, wegA = `Auf beiden Seiten geteilt durch ${a}: x² = ${Q}.`;
  const frueh = [{ wert: Math.sqrt(a * Q), tol: .06, text: `Du hast die Wurzel gezogen, bevor x² allein steht. Teile zuerst durch ${a}.` }, { wert: Math.sqrt(a * Q) / a, tol: .04, text: `Du hast zuerst die Wurzel gezogen und dann durch ${a} geteilt. Es muss andersherum sein.` }];
  return { soll: [n, -n], titel: gl, geg: "", frage: `Gib alle Lösungen von ${nw(gl)} an.`, mal: da => da ? rechnung(svg, z) : rechnung(svg, [[l, String(b)]], { frage: "x = ?" }), ...probe(Q),
    ok: `x² = ${Q}, also x = ±${n}. Denn ${n} · ${n} = ${Q} und (−${n}) · (−${n}) = ${Q}.`, hilfen: [...(c ? [wegC] : []), ...(a > 1 ? [wegA] : []), `Welche Zahlen ergeben mal sich selbst ${Q}? Eine findest du mit √${Q}.`, `${n} · ${n} = ${Q} und (−${n}) · (−${n}) = ${Q}. Also ${n} und −${n}.`],
    fehler: [{ wert: Q / 2, text: `${HALB} ${Q} ergibt.` }, { wert: Q, text: `${Q} ist x². Ein Schritt fehlt noch: die Wurzel.` }, ...(a > 1 ? frueh : []), ...(c ? [{ wert: Math.sqrt(b), tol: .06, text: `Du hast die Wurzel aus ${b} gezogen. Links steht aber noch mehr als x². Bring zuerst x² allein auf eine Seite.` }] : [])],
    erst: a > 1 || c ? { l: Q, hilfen: [...(c ? [wegC] : []), ...(a > 1 ? [wegA] : [])], ok: `x² = ${Q}.`, fehler: [{ wert: n, text: `${n} ist schon eine Zahl für x. Hier ist erst x² gefragt.` }, ...(a > 1 ? [{ wert: a * Q, text: `${a * Q} ist ${a}x². Teile noch durch ${a}.` }, { wert: a * Q - a, text: `Du hast ${a} abgezogen. ${a}x² heißt aber ${a} mal x². Teile durch ${a}.` }] : []), { wert: (b + c) / a, text: `Achte auf das Zeichen: Das Gegenteil von ${c > 0 ? "plus" : "minus"} ${Math.abs(c)} ist ${c > 0 ? "minus" : "plus"} ${Math.abs(c)}.` }], sonst: "Form um, bis x² allein auf einer Seite steht." } : null };
}
function ueben() {
  const art = PLAN[nr] || wuerfel(ARTEN), gefuehrt = nr < 3; let a; nr++;
  do a = neueAufgabe(art); while (letzte.includes(a.titel)); letzte[4] = a.titel;
  a.mal(false); $("s7").closest(".rahmen").classList.remove("klebt"); $("s7").setAttribute("aria-label", `${a.geg} ${a.frage.replace(/<[^>]+>/g, "")}`.trim()); $("ueb-gegeben").textContent = a.geg; $("ueb-gegeben").hidden = !a.geg; $("ueb-neu").classList.remove("haupt");
  const zaehlen = verraten => { a.mal(true);
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); };
  const ziel = $("a-ueben"), fertigText = (v, stufe, n) => zaehlen(stufe >= n);
  if (a.eine) { offenJetzt = () => a.l; return zahlen(ziel, { frage: a.frage, soll: [a.l], mehrere: false, offen: true, ok: a.ok, hilfen: a.hilfen, fehler: sauber(a.fehler, [a.l]).map(f => ({ ...f, genau: true })), sonst: a.sonst, dann: (v, s) => fertigText(v, s, a.hilfen.length) }); }
  const lang = (schritt = "") => { const hilfen = schritt ? a.hilfen.slice(a.erst.hilfen.length) : a.hilfen;
    zahlen(ziel, { frage: schritt + a.frage, soll: a.soll, einheit: a.einheit, mehrere: a.soll.length > 1, offen: true, ok: a.ok, hilfen, fehler: sauber(a.fehler, a.soll), sonst: a.sonst, probe: a.probe, dann: (v, s) => fertigText(v, s, hilfen.length) }); };
  if (!gefuehrt || !a.erst) return lang();
  offenJetzt = () => a.erst.l;
  aufgabe(ziel, { frage: "Schritt 1 von 2: Wie viel ist x²?", einheit: "", wert: a.erst.l, tol: .001, offen: true, ok: a.erst.ok, hilfen: a.erst.hilfen, fehler: sauber(a.erst.fehler, [a.erst.l]), sonst: a.erst.sonst,
    dann: () => { lang(`<span style="font-weight:400"><strong>Richtig.</strong> ${a.erst.ok}</span><br>Schritt 2 von 2: `); ziel.querySelector("input").focus({ preventScroll: true }); inSicht(ziel); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => offenJetzt(); // für tools/pruefen.mjs, bei zwei Lösungen erst die eine, dann die andere

/* ---------- 7 Erwisch ihn ---------- */
for (const [i, frage] of [["e1", "Welche Zeile?"], ["e2", "x = ?"]]) rechnung($(i), ohne(G2[0]), { frage });
erwisch([["Auf beiden Seiten plus 8: 2x² = 98", "Diese Zeile stimmt. 90 + 8 = 98."], ["Dann die Wurzel: 2x = √98 ≈ 9,9", null], ["Geteilt durch 2: x ≈ 4,95", "4,95 ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."], ["Die zweite Lösung ist x ≈ −4,95", "An die zweite Lösung hat er gedacht. Die Zahl ist falsch, weil schon vorher eine Zeile nicht stimmt."]],
  { richtig: { 2: "Zuerst durch 2 teilen: x² = 49. Erst dann die Wurzel.", 3: "", 4: "" }, tipp: "Wann darf man die Wurzel ziehen?", ok: "Links steht noch 2 · x², x² ist also nicht allein. Die Wurzel daraus ist nicht 2x, denn 2x · 2x wäre 4x². Er muss zuerst durch 2 teilen." });
zahlen($("a-erwisch"), { frage: "Gib alle Lösungen von 2x² − 8 = 90 an.", soll: [7, -7], dann: () => bewegung($("e2"), 3200, zeilenweise($("e2"), G2), 6),
  ok: "2x² = 98, dann durch 2: x² = 49. Erst jetzt die Wurzel: x = ±7. Probe: 2 · 49 − 8 = 90.",
  fehler: [{ wert: 4.95, tol: .06, text: "Das ist sein Ergebnis. Teile zuerst durch 2. Erst wenn x² allein steht, ziehst du die Wurzel." }, { wert: 9.9, tol: .05, text: "Das ist die Wurzel aus 98. Links steht aber noch 2x². Teile zuerst durch 2." }, { wert: 24.5, text: HALB + " 49 ergibt." }, { wert: 49, text: "49 ist x². Ein Schritt fehlt noch: die Wurzel." }, { wert: 6.4, tol: .05, text: "Du hast 8 abgezogen. Das Gegenteil von minus 8 ist plus 8." }],
  sonst: "Form um, bis x² allein steht:  zuerst plus 8, dann durch 2.", hilfen: ["Auf beiden Seiten plus 8: 2x² = 98.", "Auf beiden Seiten geteilt durch 2: x² = 49.", "7 · 7 = 49 und (−7) · (−7) = 49. Also 7 und −7."] });

const NEU = "2x² − 3 = 29";
{ const w = wiese($("g1")); w.mal({ zettel: NEU, spaten: [WX(2.1), BODEN, 0] }); stelle(w.p, WX(1.4), BODEN);
zahlen($("a-zettel"), { frage: "An welchen Stellen kann die Dose liegen? Gib alle an.", soll: [4, -4],
  dann: () => { $("g1").setAttribute("aria-label", "Bei 4 und bei minus 4 ist je ein Loch. Bei minus 4 steht die Brotdose."); bewegung($("g1"), 5000, t => { const a = weich(t, 300, 1100), hoch = weich(t, 1500, 300), geht = weich(t, 1700, 900), b = weich(t, 2600, 1100), k = weich(t, 3900, 800);
    const x = WX(4 - 8 * geht), y = BODEN + 62 * (geht ? b : a * (1 - hoch)), graebt = (t > 300 && t < 1400) || (t > 2600 && t < 3700) ? Math.abs(Math.sin(t / 130)) : 0; stelle(w.p, x, y - 5 * graebt);
    w.mal({ zettel: NEU, spaten: [x - 24, y + 4 - 18 * graebt, -14 * graebt], loecher: [[4, 62 * a], [-4, 62 * b]], haufen: [[5.3, 28 * a], [-5.3, 28 * b]], dose: t > 3900 ? [WX(-4) + 48 * k, BODEN + 58 - 63 * k - 80 * Math.sin(Math.PI * k)] : null }); }, 90); },
  ok: "2x² = 32, dann x² = 16. Also x = ±4. Der Professor gräbt an beiden Stellen. Die Dose lag bei −4.",
  fehler: [{ wert: 8, text: HALB + " 16 ergibt." }, { wert: 16, text: "16 ist x². Ein Schritt fehlt noch: die Wurzel." }, { wert: 5.66, tol: .06, text: "Du hast die Wurzel aus 32 gezogen. Links steht aber noch 2x². Teile zuerst durch 2." }, { wert: 2.83, tol: .05, text: "Du hast zuerst die Wurzel gezogen und dann durch 2 geteilt. Es muss andersherum sein." }, { wert: 3.61, tol: .05, text: "Du hast 3 abgezogen. Das Gegenteil von minus 3 ist plus 3." }, { wert: 5, text: "5 und −5 galten für den alten Zettel. Löse die neue Gleichung." }],
  sonst: "Form um, bis x² allein steht: zuerst plus 3, dann durch 2.", hilfen: ["Auf beiden Seiten plus 3: 2x² = 32.", "Auf beiden Seiten geteilt durch 2: x² = 16.", "4 · 4 = 16 und (−4) · (−4) = 16. Also bei 4 und bei −4."] }); }

/* Schluss: Er trägt die Dose nach Hause und vergisst das Loch bei 4 */
async function szeneEndeDose() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "Bei minus 4 und bei 4 sind Löcher. Professor Daumen steckt im Loch bei 4. Seine Brotdose sitzt auf seinem Kopf." })), { p, mal } = wiese(svg), b = $("blase-ende"), q = s => p.querySelector(s);
  const G = { zettel: NEU, loecher: [[-4, 62], [4, 62]], haufen: [[-5.3, 28], [5.3, 28]] }, hand = (x, y) => [x + 32, y - 40];
  const ende = () => { profHaltung(p, ["steht", { gesicht: "verlegen" }]); stelle(p, WX(4), BODEN + 60, -1); mal({ ...G, dose: [WX(4), BODEN - 28, -6] }); b.textContent = "Professor Daumen: „Das Loch bei 4 hatte ich vergessen.“"; b.hidden = false; };
  if (ruhig) return ende();
  profHaltung(p, ["steht", { arm: [62, 76] }]); stelle(p, WX(-2.8), BODEN, -1); mal({ ...G, dose: hand(WX(-2.8), BODEN) }); await warte(900); laufen(q, 2800);
  await zeit(2800, u => { const x = WX(-2.8 + 6.5 * u); stelle(p, x, BODEN, -1); mal({ ...G, dose: hand(x, BODEN) }); });
  profHaltung(p, "erschrickt"); await zeit(420, u => { stelle(p, WX(3.7 + .3 * u), BODEN + 60 * u * u, -1); mal({ ...G, dose: [WX(4) + 14 * (1 - u), BODEN - 40 - 90 * Math.sin(u * Math.PI / 2)] }); });
  await zeit(450, u => mal({ ...G, dose: [WX(4), BODEN - 130 + 102 * u * u, -6 * u] })); ende();
}
beimZeigen.ende = einmal(szeneEndeDose);
/* Kurze Rechnungen nicht am Zeilenende trennen: feste Leerzeichen um die Rechenzeichen */
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, t = n.data.replace(/ ([=≈·:+−]) (?=\S)/g, "\u00a0$1\u00a0"); if (t !== n.data) n.data = t; } };
document.querySelectorAll("main p, main h1, main h2").forEach(fest);
{ const o = new MutationObserver(l => new Set(l.map(m => m.target)).forEach(fest)); document.querySelectorAll('main [id^="a-"], .meldung, .blase, #ueb-gegeben').forEach(e => o.observe(e, { childList: true, subtree: true })); }
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-plus", { seite: "links" });
nachAntwort("a-minus", { satz: "„Keine Lösung. Dann grabe ich dort auch kein Loch.“" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„Bei 4,95 habe ich nur einen Regenwurm gefunden.“" });
starten();

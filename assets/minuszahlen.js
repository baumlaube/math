"use strict";
/* Lektion Minuszahlen. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: Minuszahlen blau, Pluszahlen orange, Gesuchtes lila. Ein Rechenzeichen bleibt schwarz, ein Vorzeichen hat die Farbe seiner Zahl.
   Jedes Bild ist eine Funktion von t: t < 0 heißt „Aufgabe noch offen“, danach läuft die Bewegung bis zum Endbild. */
const KALT = "var(--gross)", WARM = "var(--klein)", LILA = "var(--z)", TXT = "var(--text)";
const leeren = (svg, h, oben = 12) => { svg.setAttribute("viewBox", `0 ${-oben} 720 ${h + oben}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const zeigt = (e, u) => (e.setAttribute("opacity", Math.min(Math.max(u, 0), 1)), e);
const art = n => n < 0 ? "t-gross" : n > 0 ? "t-klein" : "", farbe = n => n < 0 ? KALT : n > 0 ? WARM : TXT;
const Z = n => zahl(n, 0), K = n => n < 0 ? `(${Z(n)})` : Z(n), ZE = n => (n > 0 ? "+" : "") + Z(n);
/* Rechnungen brechen im Text nur vor dem Gleichheitszeichen um */
const N = s => typeof s === "string" ? s.replace(/([\d)?²|]) ([·:+−<]) (?=[\d(−?|])/g, "$1\u00a0$2\u00a0").replace(/ = /g, " =\u00a0").replace(/(\d) (€|°C|cm|m|Grad|Stunden?|Minuten?|Schritte?|Stockwerke)(?![\wäöü])/g, "$1\u00a0$2") : s;
const text = (add, x, y, t, g = 36, kl = "", anker = "middle") => { const e = schrift([x, y], t, kl, anker); e.style.fontSize = g + "px"; return add(e); };

/* Rechnung in Farbe. Ein Minus gehört zur Zahl, wenn davor nichts, eine Klammer oder ein Rechenzeichen steht. */
function rechnung(add, x, y, s, g = 64, anker = "middle") {
  const e = schrift([x, y], "", "", anker); e.style.fontSize = g + "px"; e.setAttribute("xml:space", "preserve");
  let zahlDavor = false;
  for (const [t] of s.matchAll(/\?|[\d½¼¾]+(?:[.,]\d+)?²?(?: €)?|[^\d?\s]|\s+/g)) {
    if (/^\s/.test(t)) { e.append(el("tspan", {}, "\u00a0")); continue; }
    if (t === "?") { e.append(el("tspan", { class: "t-z" }, t)); zahlDavor = true; continue; }
    if (/^[\d½¼¾]/.test(t)) { const l = e.lastChild, minus = l?.dataset.vz && !t.includes("²"); if (minus) l.remove(); e.append(el("tspan", { class: minus ? "t-gross" : "t-klein" }, (minus ? "−" : "") + t)); zahlDavor = true; continue; }
    const a = el("tspan", {}, t); if (t === "−" && !zahlDavor) a.dataset.vz = 1; e.append(a);
    if (t !== "²") zahlDavor = t === ")";
  }
  return add(e);
}

/* ---------- Die Zahlengerade: überall dieselbe, nur der Ausschnitt wechselt ---------- */
function strahl(add, y, { von = -6, bis = 6, namen = "alle", g = 33 } = {}) {
  const b = 620 / (bis - von), X = n => 50 + (n - von) * b;
  add(el("path", { d: `M14 ${y}H706m-14 -11l14 11l-14 11M28 ${y - 11}l-14 11l14 11`, fill: "none", stroke: TXT, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  for (let n = von; n <= bis; n++) {
    add(linie([X(n), y - (n ? 11 : 18)], [X(n), y + (n ? 11 : 18)], { stroke: n ? TXT : TXT, "stroke-width": n ? 3 : 6 }));
    if (namen === "alle" || namen.includes(n)) text(add, X(n), y + 40, Z(n), g, art(n));
  }
  return X;
}
const marke = (add, x, y, f = LILA, r = 14) => add(el("circle", { cx: x, cy: y, r, fill: f, stroke: "var(--papier)", "stroke-width": 3 }));
/* Sprünge von a nach b, jeder s lang. u: 0 bis 1, so weit ist der ganze Weg */
function spruenge(add, X, y, a, b, s = 1, u = 1) {
  const r = Math.sign(b - a), n = Math.ceil(Math.abs(b - a) / s), f = r < 0 ? KALT : WARM, weit = u * n;
  for (let i = 0; i < n; i++) {
    const v = Math.min(1, weit - i); if (v <= 0) break;
    const x0 = X(a + r * i * s), x1 = X(a + r * Math.min((i + 1) * s, Math.abs(b - a))), h = Math.min(58, 24 + 12 * s), p = q => [x0 + (x1 - x0) * q, y - 14 - h * 4 * q * (1 - q)];
    const ps = Array.from({ length: 13 }, (_, k) => p(v * k / 12)); add(el("polyline", { points: punkte(ps), fill: "none", stroke: f, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    if (v === 1) add(el("path", { d: `M${x1 - r * 4} ${y - 30}l${r * 4} 15l${-r * 15} -5`, fill: "none", stroke: f, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  }
}

/* Kleiner Aufzugschacht rechts oben: Die Kabine steht immer im selben Stockwerk wie der Punkt auf der Zahlengeraden */
function schacht(add, n, von, bis) {
  const o = 2, h = 150 / (bis - von + 1), Y = k => o + (bis - k + .5) * h, b = Y(0) + h / 2;
  add(el("rect", { x: 640, y: o, width: 66, height: b - o, fill: "#cdeafc" })); add(el("rect", { x: 640, y: b, width: 66, height: o + 150 - b, fill: "#c9ad8c" })); add(el("rect", { x: 656, y: o, width: 34, height: 150, fill: "#4b5160" }));
  for (let k = von; k < bis; k++) add(linie([656, Y(k) - h / 2], [690, Y(k) - h / 2], { stroke: "#8a90a0", "stroke-width": 1 })); add(linie([640, b], [706, b], { stroke: "#5f8f45", "stroke-width": 4 }));
  add(linie([673, o], [673, Y(n)], { stroke: "#c9ccd4", "stroke-width": 2 })); add(el("rect", { x: 658, y: Y(n) - h / 2, width: 30, height: h, rx: 2, fill: "#ffe9a8", stroke: "#24221f", "stroke-width": 2 })); add(el("rect", { x: 640, y: o, width: 66, height: 150, fill: "none", stroke: "#6b6459", "stroke-width": 3 })); text(add, 630, Y(0), "0", 28, "", "end");
}
/* ---------- Aufgaben ---------- */
const offen = (id, sag, bild) => { $(id).setAttribute("aria-label", sag); bild(-1); };
const laeuft = (id, ms, bild, sag, links = null) => () => { if (sag) $(id).setAttribute("aria-label", sag); bewegung($(id), ms, bild, links); };
const F = (wert, t) => ({ wert, text: t });
const rechne = (ziel, o) => { aufgabe(ziel, { einheit: "", tol: .001, ...o, frage: N(o.frage), ok: N(o.ok), sonst: typeof o.sonst === "function" ? z => N(o.sonst(z)) : N(o.sonst), hilfen: (o.hilfen || []).map(N), fehler: (o.fehler || []).map(f => ({ ...f, text: N(f.text) })) });
  ziel.querySelector("input").setAttribute("inputmode", "text"); }; // Das Minus fehlt auf der Zahlentastatur vom Handy
function waehle(ziel, { frage, antworten, dann, weiter = false }) {
  auswahl(ziel, { frage: N(frage), antworten: antworten.map(([t, s, r]) => [N(t), s, N(r)]), dann: weiter ? null : dann });
  if (weiter) { // Schritt 1 von 2: Die Seite ist danach noch nicht fertig
    const box = ziel.firstChild, aus = box.querySelector(".antwort");
    box.querySelectorAll(".auswahl button").forEach((b, i) => { const [, stimmt, r] = antworten[i]; b.onclick = () => { if (box.classList.contains("geloest")) return; aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${N(r)}</p>`; if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; dann(); } else inSicht(aus); }; });
  }
}
/* Der nächste Schritt erscheint unter dem gelösten */
const naechster = ziel => { ziel.hidden = false; requestAnimationFrame(() => inSicht(ziel)); };

/* Gelöster Schritt verschwindet, seine Rückmeldung steht über der nächsten Frage */
function vorab(alt, neu) { const da = document.createElement("div"); da.className = "vorab"; da.append($(alt).querySelector(".antwort p")); $(neu).prepend(da); $(alt).hidden = true; naechster($(neu)); }

/* Zahlengerade zum Antippen und Ziehen: Der Punkt springt auf die nächste ganze Zahl, sie steht dann auch im Feld.
   zeichne(n) malt den offenen Stand. knoepfe: id der zwei Knöpfe für links und rechts */
function zumTippen(id, zielId, { von = -6, bis = 6, start = 0, schritt = 1, zeichne, knoepfe }) {
  const svg = $(id); let n = start; svg.classList.add("tippen"); zeichne(n);
  const ziel = () => $(typeof zielId === "function" ? zielId() : zielId), zu = () => !ziel() || !!ziel().querySelector(".geloest");
  const setze = m => { if (zu()) return; n = Math.min(bis, Math.max(von, m)); zeichne(n); const f = ziel().querySelector("input"); if (f) f.value = Z(n); };
  const wo = e => { const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal, x = (e.clientX - r.left) / r.width * v.width + v.x; setze(Math.round((x - 50) / (620 / (bis - von))) + von); };
  let zieht = false;
  svg.onpointerdown = e => { zieht = true; wo(e); }; svg.onpointermove = e => { if (zieht && (e.buttons || e.pointerType !== "mouse")) wo(e); }; svg.onpointerup = svg.onpointercancel = svg.onpointerleave = () => { zieht = false; };
  if (knoepfe) [...$(knoepfe).children].forEach((b, i) => { b.onclick = () => setze(n + (i ? schritt : -schritt)); });
  return { fertig: () => { svg.classList.remove("tippen"); if (knoepfe) $(knoepfe).hidden = true; }, setze: m => { n = m; } };
}
/* Eine Rechnung als Weg: a, dann d Schritte. Offen geht der Punkt so weit, wie man ihn schickt. */
function weg(nr, { von, bis, a, d, s = 1, kopf, wert, start = "Start", oben = 12, dazu = null }) {
  const id = "b-" + nr, H = 268, y = 206, rahmen = (x) => { const add = leeren($(id), H, oben); rechnung(add, 360, 44, x, 60); return add; };
  const schritteText = n => { const k = Math.abs(n - a); return !k ? "" : s > 1 ? k % s ? "" : `${k / s}‑mal ${s} nach ${n < a ? "links" : "rechts"}` : `${k} nach ${n < a ? "links" : "rechts"}`; };
  const offenBild = n => { const add = rahmen(kopf + " = ?"), X = strahl(add, y, { von, bis }); spruenge(add, X, y, a, n, s); schacht(add, n, von, bis); marke(add, X(a), y, farbe(a), 12); if (n === a) text(add, X(a), y - 42, start, 32); else { text(add, 360, 106, schritteText(n), 34, "t-z"); marke(add, X(n), y); } };
  const bild = t => { const u = weich(t, 300, 260 * Math.abs(d) / s + 300), da = u === 1, add = rahmen(kopf + " = " + (da ? Z(wert) : "?")), X = strahl(add, y, { von, bis }); spruenge(add, X, y, a, wert, s, u); schacht(add, a + d * u, von, bis); marke(add, X(a), y, farbe(a), 12); if (da) { text(add, 360, 106, schritteText(wert), 34, d < 0 ? "t-gross" : "t-klein"); marke(add, X(wert), y); dazu && dazu(add, X, y); } };
  $(id).setAttribute("aria-label", `Zahlengerade von ${Z(von)} bis ${Z(bis)}. Gefragt: ${kopf} gleich Fragezeichen. Der Punkt steht am Start bei ${Z(a)}, der Aufzug daneben auch.`);
  const tipp = zumTippen(id, "a-" + nr, { von, bis, start: a, schritt: s, zeichne: offenBild, knoepfe: "g-" + nr });
  return () => { tipp.fertig(); laeuft(id, 260 * Math.abs(d) / s + 1000, bild, `Vom Start bei ${Z(a)} geht es ${schritteText(wert)}. Der Punkt landet bei ${Z(wert)}.`, 6)(); };
}

/* ---------- Der Aufzug: Haus im Schnitt, Stockwerk −6 bis 6 ---------- */
const stock = n => 236 - n * 35, HAUSB = 600;
/* Zahlen und Linien bleiben hier auch im Dunkelmodus dunkel (Klasse haus) */
function haus(add, { kabine = 0, prof = true } = {}) {
  const b = stock(0) + 17;
  add(el("rect", { width: HAUSB, height: b, fill: "#cdeafc" })); add(el("rect", { y: b, width: HAUSB, height: 480 - b, fill: "#c9ad8c" })); add(linie([0, b], [HAUSB, b], { stroke: "#5f8f45", "stroke-width": 7 }));
  add(el("rect", { x: 14, y: 6, width: 168, height: 460, fill: "#f3ede0", stroke: "#6b6459", "stroke-width": 4 })); add(el("rect", { x: 100, y: 8, width: 72, height: 456, fill: "#4b5160" }));
  for (let n = -6; n <= 6; n++) { if (n < 6) add(linie([16, stock(n) - 17.5], [180, stock(n) - 17.5], { stroke: "#b8b0a1", "stroke-width": 2 })); const e = text(add, 58, stock(n) + 1, Z(n), 29, art(n)); e.style.stroke = "#f3ede0"; }
  if (kabine !== null) { const y = stock(kabine); add(linie([136, 8], [136, y - 16], { stroke: "#c9ccd4", "stroke-width": 3 })); add(el("rect", { x: 106, y: y - 16, width: 60, height: 32, rx: 3, fill: "#ffe9a8", stroke: "#24221f", "stroke-width": 3 }));
    if (prof) { const g = el("g", { transform: `translate(136 ${y + 15}) scale(-.185 .185)`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = PROFFIGUR.profBild("steht"); add(g); } }
}
/* mitBall: Der Ball vom Kind schaut heraus */
function tasche(add, x, y, k = 1, mitBall = false) { const g = el("g", { transform: `translate(${x} ${y}) scale(${k})` }); if (mitBall) g.append(FILM.ball(17, -56, 16)); g.append(el("path", { d: "M-14 -42q0 -14 14 -14t14 14", fill: "none", stroke: "#5b3417", "stroke-width": 6 }), el("rect", { x: -34, y: -44, width: 68, height: 44, rx: 6, fill: "#8d4f22", stroke: "#4a2a12", "stroke-width": 3 }), el("path", { d: "M-34 -26H34M-6 -30h12v10h-12z", fill: "#f0c04a", stroke: "#4a2a12", "stroke-width": 3 })); return add(g); }
function profFigur(add, x, y, k, w = 0, blick = 1, haltung = "steht") { const g = el("g", { transform: `translate(${x} ${y}) rotate(${w}) scale(${k * blick} ${k})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = PROFFIGUR.profBild(haltung); return add(g); }
/* Dunkler Keller mit leerem Regal */
function keller(add, x, y, b, h) {
  add(el("rect", { x, y, width: b, height: h, fill: "#454a5c" })); add(el("rect", { x, y: y + h - 26, width: b, height: 26, fill: "#353948" }));
  const r = x + b - Math.min(150, b * .42), o = y + h * .3; for (const i of [0, 1, 2]) add(el("rect", { x: r, y: o + i * h * .2, width: x + b - r - 14, height: 7, fill: "#8b7355" })); for (const v of [r, x + b - 21]) add(el("rect", { x: v, y: o - 8, width: 7, height: y + h - 26 - o + 8, fill: "#8b7355" }));
  add(el("path", { d: `M${x} ${y + 34}Q${x + 22} ${y + 24} ${x + 34} ${y}M${x} ${y + 62}Q${x + 42} ${y + 44} ${x + 62} ${y}M${x} ${y}l46 46`, fill: "none", stroke: "#a9aebd", "stroke-width": 2 }));
}
/* Streifen unter dem Haus: Wo die Tasche steht, darf das Bild nicht andeuten */
function taschenfrage(add) { add(el("rect", { y: 479, width: HAUSB, height: 91, fill: "#fff" })); add(linie([0, 480], [HAUSB, 480], { stroke: "#24221f", "stroke-width": 3 })); tasche(add, 60, 558, .98); text(add, 116, 510, "In welchem Stockwerk", 32, "t-z", "start"); text(add, 116, 548, "steht die Tasche?", 32, "t-z", "start"); }
/* ---------- Bild zur Schätzfrage und gezeichnete Teile ----------
   Der Film selbst ist gerechnet (assets/filme/minuszahlen-1, Quelle entwurf/3d/szenen/minuszahlen). Lila sind nur der Weg des Aufzugs und die Zeit.
   Nie zu sehen: Stockwerk 4 oder 6, die Rechnung, das Stockwerk beim Einsteigen. Ab Stockwerk 3 liegt der Schacht im Dunkeln. */
const FILM = (() => {
  const LILA = "#8a1660", RAND = "#3b2c21", TINTE = "#24221f", GELB = "#ffd84a";
  const gruppe = (attr, ...teile) => { const g = el("g", attr); g.append(...teile.filter(Boolean)); return g; };
  const flaeche = (d, fill, mehr = {}) => el("path", { d, fill, ...mehr }), kasten = (x, y, b, h, fill, mehr = {}) => el("rect", { x, y, width: b, height: h, fill, ...mehr });
  const zug = (d, stroke = RAND, w = 2, mehr = {}) => el("path", { d, fill: "none", stroke, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...mehr });
  const wort = (x, y, t, gr = 16, farbe = TINTE, anker = "middle") => { const e = el("text", { x, y, "text-anchor": anker, "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${farbe};stroke:none`; return e; };
  const pfeil = (d, ende, winkel, farbe, w = 4) => gruppe({}, zug(d, farbe, w), flaeche("M0 0L-11-7.5V7.5Z", farbe, { transform: `translate(${ende}) rotate(${winkel}) translate(6 0) scale(${w / 4})`, stroke: farbe, "stroke-width": 1, "stroke-linejoin": "round" }));
  /* senkrechter Pfeil, die Spitze endet genau bei y2 */
  const lot = (x, y1, y2, farbe = LILA, w = 5) => { const r = Math.sign(y2 - y1), l = 1.5 * w; return Math.abs(y2 - y1) < l + 1 ? null : pfeil(`M${x} ${y1}V${y2 - r * l * 1.2}`, [x, y2 - r * 1.5 * w], 90 * r, farbe, w); };
  const bogen = (cx, cy, r, von, bis) => { const P = w => [cx + r * Math.sin(w * Math.PI / 180), cy - r * Math.cos(w * Math.PI / 180)].map(v => v.toFixed(1)).join(" "); return `M${P(von)}A${r} ${r} 0 ${Math.abs(bis - von) > 180 ? 1 : 0} ${bis > von ? 1 : 0} ${P(bis)}`; };
  const kreispfeil = (cx, cy, r, von, bis, farbe, w) => { const a = bis * Math.PI / 180; return pfeil(bogen(cx, cy, r, von, bis - Math.sign(bis - von) * 4), [cx + r * Math.sin(a), cy - r * Math.cos(a)], bis > von ? bis : bis + 180, farbe, w); };

  /* greift: Punkt im Bild, dorthin geht die vordere Hand */
  Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, br = d => s(d, "#8f8779", 2.6), a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${R}" stroke-width="1.1"/>`; return {
    augenhoch: a(-9.8) + a(3.8) + '<circle cx="-9.6" cy="-119.4" r="2"/><circle cx="4" cy="-119.4" r="2"/>' + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + s("M-6-98H1.6", R, 1.7),
    staunt: a(-9.8) + a(3.8) + '<circle cx="-11" cy="-116" r="1.9"/><circle cx="2.6" cy="-116" r="1.9"/>' + br("M-14.6-127.6q3.4-3.4 6.8-1.4M.4-129q4-3 7.8 0") + s("M-6.4-97.6Q-2.8-99.6 1-97.6", R, 1.8) }; })());
  function professor({ x, y, gr = 150, gesicht, greift, spiegel = false }) {
    const m = gr / 160, o = { ...PROFFIGUR.HALTUNG.steht }; if (gesicht) o.gesicht = gesicht;
    if (greift) { const dx = (greift[0] - x) / m + 10, dy = (greift[1] - y) / m + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI; o.arm = [w - 6, w + 6, Math.hypot(dx, dy) / 43.8]; }
    const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = PROFFIGUR.profBild(o); return g;
  }
  /* Das Kind. zeigt: Arm nach rechts oben, 0 bis 1. haelt: beide Arme nach vorn */
  function kind({ x, y, gr = 88, zeigt = 0, spiegel = false, mund = "froh", haelt = false }) {
    const m = gr / 102, z = 24 + 12 * zeigt, h = 42 + 42 * zeigt, k = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: RAND, "stroke-width": 1.6 });
    k.append(zug("M-7 0V-34M7 0V-34", "#2f4870", 9), flaeche("M-14-36Q-14-68 0-70Q14-68 14-36Z", "#2f9c57"), zug(`M-11-60L${haelt ? "2-46L30-52" : "-24-42"}M11-60L${haelt ? "32-58" : `${z}-${h}`}`, "#f2c6a0", 7), el("circle", { cy: -84, r: 15, fill: "#f2c6a0" }), flaeche("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", "#2b211b"));
    for (const p of [-5, 5]) k.append(el("circle", { cx: p + (zeigt ? 2 : 0), cy: -82, r: 1.7, fill: "#1d1a19", stroke: "none" }));
    k.append(zug({ froh: "M-5-75.5Q0-72 5-75.5", ernst: "M-4-75H5", offen: "M-1-75.5a2.4 2.6 0 1 0 3 0z" }[mund], RAND, 1.6)); return k;
  }
  /* Stoppuhr mit 6 Minuten. feld: [von, bis] färbt Minuten ein. zurueck: Pfeil außen rückwärts, vor: vorwärts */
  function uhr({ x, y, r = 26, minute = 0, feld, zurueck, vor }) {
    const g = gruppe({}, kasten(x - r * .14, y - r * 1.3, r * .28, r * .4, "#6b6459"), el("circle", { cx: x, cy: y, r, fill: "#fff", stroke: TINTE, "stroke-width": Math.max(2, r * .1) }));
    if (feld && feld[1] - feld[0] > .01) g.append(flaeche(bogen(x, y, r * .9, feld[0] * 60, feld[1] * 60).replace("M", `M${x} ${y}L`) + "Z", LILA, { opacity: .32 }));
    for (let i = 0; i < 6; i++) { const w = i * Math.PI / 3; g.append(wort(x + r * .68 * Math.sin(w), y - r * .68 * Math.cos(w), i, r * .46)); }
    const w = minute * Math.PI / 3; g.append(linie([x, y], [x + r * .5 * Math.sin(w), y - r * .5 * Math.cos(w)], { stroke: "#d6402b", "stroke-width": r * .13 }), el("circle", { cx: x, cy: y, r: r * .1, fill: "#d6402b" }));
    if (zurueck) g.append(kreispfeil(x, y, r * 1.32, 125, 15, LILA, r * .14)); if (vor) g.append(kreispfeil(x, y, r * 1.32, 100, 172, LILA, r * .14)); return g;
  }
  /* Aufzugschacht im Schnitt. null0: y von Stockwerk 0, st: Höhe je Stockwerk, wo: Kabine, geist: blasse Kabinen, leer: niemand in der Kabine, alle: auch ungerade Stockwerke beschriften, hoch: Höhe der Kabine in Stockwerken */
  function schacht({ x, null0 = 122, st = 17, b = 84, wo, geist = [], dunkelAb = 3, frage = 38, von = -6, leer = false, alle = false, hoch = 1.4, gr = 18 }) {
    const Y = n => null0 - n * st, unten = Y(von) + st / 2 + 3, g = gruppe({}, kasten(x, 0, b, unten, "#f3ede0", { stroke: "#6b6459", "stroke-width": 3 }), kasten(x + b * .5, 0, b * .43, unten - 2, "#4b5160"));
    for (let n = von; n < dunkelAb; n++) { g.append(linie([x, Y(n) - st / 2], [x + b, Y(n) - st / 2], { stroke: "#b8b0a1", "stroke-width": 1 })); if (alle || n % 2 === 0) g.append(wort(x + b * .25, Y(n) + .5, Z(n), gr, TINTE)); }
    const kab = (n, op) => gruppe({ opacity: op }, linie([x + b * .715, 0], [x + b * .715, Y(n)], { stroke: "#c9ccd4", "stroke-width": 1.6 }), kasten(x + b * .53, Y(n) - st * hoch * .52, b * .37, st * hoch, "#ffe9a8", { rx: 2, stroke: TINTE, "stroke-width": 1.8 }));
    for (const n of geist) g.append(kab(n, .4));
    if (wo !== undefined) { g.append(kab(wo, 1)); if (!leer) g.append(professor({ x: x + b * .715, y: Y(wo) + st * hoch * .44, gr: st * hoch * .92, spiegel: true })); }
    const d = Y(dunkelAb) + st / 2; g.append(kasten(x - 1.5, 0, b + 3, d, "#1b2030")); if (frage) g.append(wort(x + b / 2, d / 2, "?", frage, GELB)); return g;
  }
  const ball = (x, y, r = 11) => gruppe({}, el("circle", { cx: x, cy: y, r, fill: "#fff", stroke: RAND, "stroke-width": 1.6 }), flaeche(`M${x - r} ${y}A${r} ${r} 0 0 1 ${x} ${y - r}V${y}ZM${x + r} ${y}A${r} ${r} 0 0 1 ${x} ${y + r}V${y}Z`, "#e2453b", { stroke: RAND, "stroke-width": 1.2 }));
  /* Tasche mit Ball, x, y = Mitte am Boden. fehlt: dasselbe Bild blass und gestrichelt, hier steht sie nicht */
  function tasche({ x, y, m = 1, mitBall = false, fehlt = false }) {
    const g = el("g", { transform: `translate(${x} ${y}) scale(${m})` }), voll = gruppe(fehlt ? { opacity: .3 } : {});
    if (mitBall) voll.append(ball(17, -56, 16));
    voll.append(zug("M-14-42q0-14 14-14t14 14", "#5b3417", 5), kasten(-34, -44, 68, 44, "#8d4f22", { rx: 6, stroke: "#4a2a12", "stroke-width": 2.5 }), flaeche("M-34-26H34M-6-30h12v10h-12z", "#f0c04a", { stroke: "#4a2a12", "stroke-width": 2.5 })); g.append(voll);
    if (fehlt) { const s = { "stroke-dasharray": "5 5" }; g.append(zug("M4.5-46A16 16 0 1 1 29.5-46", LILA, 2.8, s), zug("M-14-45q0-12 14-12", LILA, 2.8, s), kasten(-34, -44, 68, 44, "none", { rx: 6, stroke: LILA, "stroke-width": 2.8, ...s })); } return g;
  }
  const ente = (x, y, m = 1) => gruppe({ transform: `translate(${x} ${y}) scale(${m})`, stroke: RAND, "stroke-width": 1.4, "stroke-linejoin": "round" }, flaeche("M-14-9Q-16 0-4 0H8Q18-2 17-14Q11-9 4-11Q8-24-3-25Q-13-25-12-15Z", "#f7c600"), flaeche("M-12-19l-8 2.4l8 3z", "#e8730c"), el("circle", { cx: -6, cy: -19, r: 1.6, fill: "#1d1a19", stroke: "none" }), zug("M0-7q6 4 11-1", RAND, 1.3));
  /* Regal mit Fundsachen, keine davon ist eine Tasche */
  function fundregal({ x, y, b = 170, h = 190 }) {
    const g = gruppe({}, kasten(x, y, b, h, "#5c4d39")), f = h / 3; for (let i = 0; i < 4; i++) g.append(kasten(x - 4, y + i * f - (i ? 4 : 0), b + 8, 6, "#a5865a", { stroke: "#3f3323", "stroke-width": 1 })); const B = i => y + (i + 1) * f - 4, st = { stroke: RAND, "stroke-width": 1.6, "stroke-linejoin": "round" }, kreis = (cx, cy, r, fill, a = st) => el("circle", { cx: x + cx, cy, r, fill, ...a });
    g.append(flaeche(`M${x + 12} ${B(0)}V${B(0) - 34}h15v18q14 2 15 16z`, "#2f9c57", st), flaeche(`M${x + 50} ${B(0)}q0-24 22-24t22 24z`, "#3f8fd2", st), zug(`M${x + 50} ${B(0) - 2}h56`, "#3f8fd2", 5), kreis(138, B(0) - 17, 16, "#fff"), zug(`M${x + 138} ${B(0) - 28}v11h8`)); // Stiefel, Mütze, Wecker
    g.append(flaeche(`M${x + 14} ${B(1)}l5-30h22l5 30z`, "#e88f98", st), zug(`M${x + 20} ${B(1) - 26}q-12 2-4 18M${x + 42} ${B(1) - 22}l12-8`, RAND, 3), zug(`M${x + 66} ${B(1) - 4}L${x + 104} ${B(1) - 36}`, "#b3261e", 9), zug(`M${x + 104} ${B(1) - 36}q8-8 12 0`, RAND, 3)); // Kanne, Schirm
    g.append(el("ellipse", { cx: x + 136, cy: B(1) - 15, rx: 9, ry: 14, fill: "#c98a2c", ...st }), kreis(129, B(1) - 42, 3.6, "#c98a2c"), kreis(143, B(1) - 42, 3.6, "#c98a2c"), kreis(136, B(1) - 34, 9, "#c98a2c"), kreis(133, B(1) - 35, 1.3, RAND, {}), kreis(139, B(1) - 35, 1.3, RAND, {})); // Teddy
    g.append(flaeche(`M${x + 12} ${B(2)}v-24h30v24z`, "#4aa85a", st), flaeche(`M${x + 16} ${B(2) - 24}v-10h24v10z`, "#b04a9c", st), flaeche(`M${x + 62} ${B(2)}q-6-22 6-34h20q12 12 6 34z`, "#8fcdb0", st), zug(`M${x + 78} ${B(2) - 34}V${B(2) - 50}M${x + 72} ${B(2) - 44}q-6-2-6-8M${x + 84} ${B(2) - 44}q6-2 6-8`, "#2f7d46", 3), zug(`M${x + 118} ${B(2) - 10}h32`, "#e8730c", 5), kreis(122, B(2) - 7, 6, "#37312e", {}), kreis(146, B(2) - 7, 6, "#37312e", {})); return g; // Bücher, Vase, Rollbrett
  }

  /* Schlussbild vom Film: Der Aufzug steht bei 0, der Pfeil geht nach oben ins Dunkle. Dort sind keine Stockwerke zu sehen, die man zählen kann. */
  function ende(b) {
    b(kasten(0, 0, 390, 74, "#151a2a")); for (const i of [0, 1, 2]) { b(kasten(97, 74 + 62 * i, 293, 62, i % 2 ? "#f3dcb0" : "#fbeccd")); b(kasten(97, 131 + 62 * i, 293, 5, "#9a6f45")); }
    b(schacht({ x: 10, null0: 229, st: 62, von: 0, wo: 0, alle: true, frage: 0, hoch: .94, gr: 28 })); b(kasten(0, 0, 97, 74, "#151a2a")); b(lot(136, 247, 22, "#e8730c", 14));
    b(kasten(176, 10, 108, 54, "#fff", { rx: 10, stroke: TINTE, "stroke-width": 2 })); b(tasche({ x: 212, y: 57, m: .72 })); b(wort(262, 38, "?", 42));
    b(kasten(296, 4, 90, 88, "#fff", { rx: 10, stroke: TINTE, "stroke-width": 2 })); b(uhr({ x: 338, y: 51, r: 28, feld: [0, 3] })); b(kreispfeil(338, 51, 37, 125, 15, LILA, 4));
    b(kasten(316, 104, 50, 98, "#c3cad4", { rx: 10, stroke: TINTE, "stroke-width": 2 })); for (const [y, r, f] of [[129, 1, GELB], [176, -1, "#fff"]]) { b(el("circle", { cx: 341, cy: y, r: 19, fill: f, stroke: TINTE, "stroke-width": 2.5 })); b(flaeche(`M331 ${y + 6 * r}H351L341 ${y - 10 * r}Z`, TINTE)); }
    b(zug("M325 160L357 192M357 160L325 192", "#fff", 9)); b(zug("M325 160L357 192M357 160L325 192", "#d6402b", 5));
  }
  /* Bild zur Schätzfrage: das Schlussbild, darunter die zwei Angaben */
  function standbild(svg) {
    svg.classList.add("haus"); svg.setAttribute("viewBox", "0 0 390 330"); svg.replaceChildren(); const b = e => e && svg.append(e); ende(b);
    b(kasten(0, 260, 390, 70, "#fff")); b(lot(24, 266, 292, LILA, 4)); b(wort(44, 279, "2 Stockwerke pro Minute nach unten", 17, TINTE, "start")); b(uhr({ x: 24, y: 312, r: 10, minute: 3 })); b(wort(44, 312, "Eingestiegen: 3 Minuten, bevor er bei 0 war", 15.5, TINTE, "start"));
  }
  return { standbild, kind, ball, ente, fundregal };
})();
{ const svg = $("b-start"); FILM.standbild(svg); svg.setAttribute("aria-label", "Ein Haus im Schnitt. Der Aufzug steht im Stockwerk 0. Er fuhr 2 Stockwerke pro Minute nach unten. Eingestiegen ist der Professor 3 Minuten, bevor er bei Stockwerk 0 war. Ein großer Pfeil zeigt nach oben ins Dunkle über Stockwerk 2, dort stehen eine Tasche und ein Fragezeichen. Die Taste nach unten ist durchgestrichen. In welchem Stockwerk steht die Tasche?"); }
beimZeigen["aufzug-1"] = einmal(filmBuehne($("aufzug-1"), szeneFilm("minuszahlen-1", "In welchem Stockwerk steht seine Tasche? Er fährt nach unten, 2 Stockwerke in jeder Minute. Er will 3 Minuten zurück und drückt auf „runter“. „Runter“ ist falsch: Im Stockwerk −6 steht nur ein Badeentchen. Läuft die Zeit zurück, fährt der Aufzug nach oben. 3 Minuten zurück heißt nach oben. In welches Stockwerk?")));
let tipp = "";
{ const ziel = $("a-tipp"); ziel.innerHTML = '<div class="aufgabe"><p>Was schätzt du: In welchem Stockwerk steht die Tasche?</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>'; const aus = ziel.querySelector(".antwort");
  ["Stockwerk 6", "Stockwerk 1", "Stockwerk −1", "Stockwerk −5"].forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t;
    b.onclick = () => { const neu = !tipp; tipp = t; ziel.querySelectorAll(".auswahl button").forEach(x => { x.style.borderColor = x === b ? "var(--akzent)" : ""; });
      aus.className = "antwort hinweis" + (neu ? "" : " mit-pfeil"); const p = aus.querySelector("p") || aus.appendChild(document.createElement("p")); p.innerHTML = `Du schätzt: <strong>${t}</strong>. Ob das stimmt, rechnest du am Ende selbst aus. Zuerst schauen wir uns Zahlen mit Minus genau an.`; if (neu) geloest(ziel, aus); inSicht(aus); };
    ziel.querySelector(".auswahl").append(b); }); }

/* ---------- 2 Unter null ---------- */
const DREI = [{ n: -4, was: "4 °C unter null", kurz: "−4 °C" }, { n: -2, was: "2 Stockwerke unter der Erde", kurz: "Keller" }, { n: -5, was: "5 € Schulden", kurz: "−5 €" }];
let nullDa = 0;
/* Drei Fähnchen auf derselben Zahlengeraden, jedes in eigener Höhe */
function nullBild(n, t = 1e6) {
  const add = leeren($("b-null"), 368), y = 268, X = strahl(add, y), offenNr = nullDa < 3 && t > 1e5;
  DREI.slice(0, nullDa).forEach((d, i) => { const u = i === nullDa - 1 ? weich(t, 200, 700) : 1, h = [128, 76, 180][i], x = X(d.n); add(linie([x, y - 14], [x, h + 16], { stroke: KALT, "stroke-width": 3 })); const e = text(add, x, h, d.kurz, 34, "t-gross", "middle"); if (u < 1) e.setAttribute("transform", `translate(${(360 - x) * (1 - u)} ${(24 - h) * (1 - u)})`); marke(add, x, y, KALT, 12); });
  if (offenNr) { text(add, 20, 30, DREI[nullDa].was + ": Wo?", 35, "t-z", "start"); if (n !== null) marke(add, X(n), y); }
  text(add, X(-3), 346, "unter null", 32, "t-gross"); text(add, X(3), 346, "über null", 32, "t-klein");
}
$("b-null").setAttribute("aria-label", "Zahlengerade von −6 bis 6. Gesucht: 4 °C unter null.");
{ nullBild(null); const t = zumTippen("b-null", () => "a-null" + Math.min(3, nullDa + 1), { start: 0, zeichne: n => { nullBild(n); } }); nullBild(null);
  const weiter = i => () => { nullDa = i; t.setze(0); $("b-null").setAttribute("aria-label", "Zahlengerade. Markiert: " + DREI.slice(0, i).map(d => d.kurz + " bei " + Z(d.n)).join(", ")); const sp = i === 3; bewegung($("b-null"), 1000, x => nullBild(null, x >= 1000 && !sp ? 1e6 : x), 92); if (sp) $("b-null").classList.remove("tippen"); else vorab("a-null" + i, "a-null" + (i + 1)); };
  const vorz = w => F(-w, "Die Entfernung zur 0 stimmt. Das liegt aber über null. Geh auf die andere Seite. Zahlen unter null haben ein Minus davor.");
  rechne($("a-null1"), { frage: "1 von 3: Es hat 4 °C unter null. Tipp auf der Zahlengeraden auf diese Temperatur. Oder schreib sie mit Vorzeichen ins Feld.", einheit: "°C", wert: -4, offen: true, dann: weiter(1), ok: "4 °C unter null schreibt man −4 °C. Man sagt „minus 4 Grad“.", fehler: [vorz(-4)], sonst: "Zähl von der 0 aus 4 Schritte nach links.", hilfen: ["Unter null heißt: links von der 0.", "Geh von der 0 aus 4 Schritte nach links. Du landest bei −4."] });
  rechne($("a-null2"), { frage: "2 von 3: Das Erdgeschoss ist Stockwerk 0. Du fährst von dort 2 Stockwerke nach unten. Welches Stockwerk ist das?", einheit: "", wert: -2, offen: true, dann: weiter(2), ok: "Das ist Stockwerk −2. Es liegt auf derselben Zahlengeraden, nur heißt es hier „nach unten“ statt „kälter“.", fehler: [vorz(-2)], sonst: "Zähl von der 0 aus 2 Schritte nach links.", hilfen: ["Nach unten heißt hier: links von der 0.", "Geh von der 0 aus 2 Schritte nach links. Du landest bei −2."] });
  rechne($("a-null3"), { frage: "3 von 3: Du hast kein Geld und schuldest jemandem 5 €. Welche Zahl passt zu deinem Geld?", einheit: "€", wert: -5, dann: weiter(3), ok: "Schulden schreibt man mit Minus: −5 €. Kälte, Keller und Schulden liegen alle auf derselben Zahlengeraden links von der 0.", fehler: [F(5, "5 € wären Geld, das du hast. Du schuldest es aber."), F(0, "Bei 0 € hättest du nichts und müsstest auch nichts zurückgeben. Du schuldest aber 5 €.")], sonst: "Schulden liegen links von der 0. Zähl 5 Schritte.", hilfen: ["Bei 0 hast du nichts und schuldest nichts. Schulden sind weniger als das.", "Geh von der 0 aus 5 Schritte nach links. Du landest bei −5."] });
  $("a-null2").hidden = $("a-null3").hidden = true; }

function kaltBild(t) {
  const add = leeren($("b-kalt"), 330), u = weich(t, 300, 1100), y = 262;
  if (t >= 0) { const X = strahl(add, y, { von: -10, bis: 2, namen: [-10, -8, -6, -3, 0, 2] }); add(el("path", { d: `M560 40H200m16 -13l-16 13l16 13`, fill: "none", stroke: KALT, "stroke-width": 6, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: u })); zeigt(text(add, 380, 78, "kälter, also kleiner", 34, "t-gross"), u);
    for (const [v, x0] of [[-8, 190], [-3, 530]]) { const x = x0 + (X(v) - x0) * u; add(linie([x, 190], [x, y - 14], { stroke: KALT, "stroke-width": 4, opacity: u })); text(add, x, 160 + 0 * u, Z(v) + " °C", 46, "t-gross"); if (u === 1) marke(add, X(v), y, KALT, 13); } return; }
  for (const [v, x, s] of [[-8, 190, "Adlerhütte"], [-3, 530, "Seehütte"]]) {
    add(el("path", { d: `M${x - 118} 118L${x} 34L${x + 118} 118Z`, fill: "#9c4a33" })); add(el("rect", { x: x - 96, y: 118, width: 192, height: 150, fill: "#d9b382", stroke: "#8a6438", "stroke-width": 3 })); add(el("rect", { x: x - 76, y: 142, width: 152, height: 66, rx: 8, fill: "#fff", stroke: "#24221f", "stroke-width": 3 }));
    const e = text(add, x, 177, Z(v) + " °C", 46); e.style.cssText += ";fill:#1259a8;stroke:none"; const f = text(add, x, 238, s, 32); f.style.cssText += ";fill:#24221f;stroke:none"; }
  text(add, 360, 304, "Wo ist es kälter?", 38, "t-z");
}
offen("b-kalt", "Zwei Hütten. An der Adlerhütte steht −8 °C, an der Seehütte −3 °C. Wo ist es kälter?", kaltBild);
waehle($("a-kalt"), { frage: "Wo ist es kälter?", dann: laeuft("b-kalt", 1600, kaltBild, "Auf der Zahlengeraden liegt −8 weiter links als −3. Weiter links ist kälter, also kleiner.", 6), antworten: [
  ["Adlerhütte, −8 °C", true, "−8 liegt auf der Zahlengeraden weiter links als −3. Weiter links heißt kälter, also kleiner. Man schreibt −8 < −3. Die Spitze vom Zeichen < zeigt auf die kleinere Zahl."],
  ["Seehütte, −3 °C", false, "8 ist zwar mehr als 3. Aber hier geht es um Grad unter null. Bei welcher Hütte ist man weiter unter der 0?"], ["Beide gleich", false, "Beide liegen unter null, aber nicht gleich weit. Welche ist weiter von der 0 weg?"]] });

{ const KARTEN = [1, -6, 0, 4, -2], REIHE = [-6, -2, 0, 1, 4]; let da = 0;
  const bild = (t = 1e6) => { const add = leeren($("b-ordnen"), 230), y = 150, X = strahl(add, y); text(add, 360, 30, da < 5 ? da ? "Welche kommt als nächste?" : "Die kleinste zuerst" : "−6 < −2 < 0 < 1 < 4", 40, da < 5 ? "t-z" : ""); REIHE.slice(0, da).forEach((n, i) => { const u = i === da - 1 ? weich(t, 0, 500) : 1; marke(add, X(n), 60 + (y - 60) * u, n ? farbe(n) : TXT, 15); text(add, X(n), 60 + (y - 40 - 60) * u, i + 1 + ".", 32); }); };
  $("b-ordnen").setAttribute("aria-label", "Leere Zahlengerade von −6 bis 6"); bild();
  const ziel = $("a-ordnen"); ziel.innerHTML = '<div class="aufgabe"><p>Ordne die fünf Zahlen, die kleinste zuerst. Tipp sie der Reihe nach an.</p><div class="karten"></div><div class="antwort" role="status"></div></div>'; const box = ziel.firstChild, aus = box.querySelector(".antwort");
  KARTEN.forEach(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = Z(n); box.querySelector(".karten").append(b);
    b.onclick = () => { if (da === 5 || b.classList.contains("war")) return; const soll = REIHE[da];
      if (n !== soll) { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${soll < 0 && n > soll ? n === -2 ? "−2 liegt nur 2 Schritte unter der 0. Eine Zahl liegt noch weiter links." : `${Z(n)} ist nicht die kleinste. Zahlen links von der 0 sind noch kleiner.` : `Zwischen den fertigen Zahlen und ${Z(n)} liegt noch eine. Such auf der Zahlengeraden.`}</p>`; return inSicht(aus); }
      da++; b.classList.add("war"); aus.className = "antwort"; aus.innerHTML = "";
      if (ruhig) bild(); else { const t0 = performance.now(), d0 = da; (function s(t) { if (da !== d0) return; bild(t - t0); if (t - t0 < 600) requestAnimationFrame(s); })(t0); }
      if (da === 5) { box.classList.add("geloest"); aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Richtig.</strong> ${N("Von links nach rechts werden die Zahlen größer.")} Jede Minuszahl ist kleiner als 0. −6 ist kleiner als −2, denn −6 liegt weiter links.</p>`; $("b-ordnen").setAttribute("aria-label", "Von links nach rechts: −6, −2, 0, 1, 4"); geloest(ziel, aus); inSicht(aus); } }; }); }

function klammerMass(add, x1, x2, y, kl) { add(el("path", { d: `M${x1} ${y + 16}V${y}H${x2}V${y + 16}`, fill: "none", stroke: kl, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" })); }
function betragBild(t) {
  const add = leeren($("b-betrag"), 280), y = 210, X = strahl(add, y), da = t > 2100; rechnung(add, 360, 44, da ? "|−6| = 6" : "|−6| = ?", 60);
  if (t < 0) { klammerMass(add, X(-6), X(0), 140, LILA); text(add, X(-3), 112, "Wie weit?", 36, "t-z"); } else { spruenge(add, X, y, 0, -6, 1, weich(t, 300, 1800)); if (da) text(add, X(-3), 116, "6 Schritte", 36, "t-z"); } marke(add, X(-6), y, KALT, 13); marke(add, X(0), y, TXT, 9);
}
offen("b-betrag", "Zahlengerade. Von −6 bis 0 ist eine Strecke markiert: Wie weit?", betragBild);
rechne($("a-betrag"), { frage: "Wie viele Schritte sind es von −6 bis zur 0?", einheit: "Schritte", wert: 6, dann: laeuft("b-betrag", 2500, betragBild, "Von der 0 bis −6 sind es 6 Schritte. Der Betrag von −6 ist 6.", 92), ok: "Der Betrag von −6 ist 6. Man schreibt |−6| = 6. Auch die Zahl 6 hat den Betrag 6, denn sie ist genauso weit von der 0 weg.",
  fehler: [F(-6, "Die 6 stimmt. Gefragt ist aber, wie weit es ist. Eine Entfernung hat kein Minus."), F(7, "Zähl die Schritte, nicht die Striche: Von −6 bis −5 ist der erste Schritt."), F(5, "Fast. Der letzte Schritt geht von −1 bis zur 0. Der zählt auch.")], sonst: "Zähl die Schritte von −6 bis zur 0.", hilfen: ["Von −6 bis −5 ist 1 Schritt, bis −4 sind es 2.", "Weiter: bis −3 sind es 3, bis −2 sind es 4, bis −1 sind es 5.", "Bis zur 0 sind es 6 Schritte."] });

{ const bild = (n, t = -1) => { const add = leeren($("b-gegen"), 300), y = 220, X = strahl(add, y); const u = t < 0 ? 0 : weich(t, 300, 1200);
    if (t < 0) { text(add, 360, 40, "Wo ist die Gegenzahl von −5?", 38, "t-z"); if (n) marke(add, X(n), y); } else { const p = q => [X(-5 + 10 * q), y - 14 - 740 * q * (1 - q)]; add(el("polyline", { points: punkte(Array.from({ length: 31 }, (_, i) => p(u * i / 30))), fill: "none", stroke: LILA, "stroke-width": 5, "stroke-dasharray": "11 9" })); const e = p(u); marke(add, e[0], e[1] + 14 * u, u === 1 ? WARM : LILA, 15);
      if (t > 1700) { klammerMass(add, X(-5), X(0) - 5, 168, KALT); klammerMass(add, X(0) + 5, X(5), 168, WARM); text(add, X(-2.5), 140, "5", 44, "t-gross"); text(add, X(2.5), 140, "5", 44, "t-klein"); } }
    marke(add, X(-5), y, KALT, 13); };
  $("b-gegen").setAttribute("aria-label", "Zahlengerade. −5 ist markiert. Wo ist die Gegenzahl?"); const z = zumTippen("b-gegen", "a-gegen", { zeichne: n => bild(n) });
  rechne($("a-gegen"), { frage: "Tipp auf der Zahlengeraden auf die Gegenzahl von −5. Oder schreib sie ins Feld.", wert: 5, dann: () => { z.fertig(); laeuft("b-gegen", 1900, t => bild(0, t), "−5 und 5 sind beide 5 Schritte von der 0 entfernt, auf verschiedenen Seiten.", 6)(); }, ok: "5 ist die Gegenzahl von −5. Umgekehrt ist −5 die Gegenzahl von 5. Beide sind 5 Schritte von der 0 entfernt.",
    fehler: [F(-5, "Das ist die Zahl selbst. Ihre Gegenzahl liegt auf der anderen Seite der 0."), F(0, "Die 0 liegt in der Mitte. Geh von dort noch genauso weit weiter."), F(10, "Zähl die Schritte ab der 0, nicht ab −5.")], sonst: "Wie weit ist −5 von der 0 weg? Geh auf der anderen Seite genauso weit.", hilfen: ["−5 liegt 5 Schritte links von der 0.", "Geh von der 0 aus 5 Schritte nach rechts. Du landest bei 5."] }); }

/* ---------- 3 Plus und minus ---------- */
{ const f = weg("weg1", { von: -6, bis: 6, a: 3, d: -7, kopf: "3 − 7", wert: -4 });
  rechne($("a-weg1"), { frage: "Wie viel ist 3 − 7?", wert: -4, dann: f, ok: "Von 3 aus geht es 7 nach links, über die 0 hinweg. Nach 3 Schritten bist du bei 0, dann noch 4. Der Aufzug steht im Stockwerk −4.",
    fehler: [F(4, "Du hast 7 − 3 gerechnet. Hier startest du aber bei 3 und gehst 7 nach links. Auf welcher Seite der 0 landest du?"), F(10, "Du bist nach rechts gegangen. Der Aufzug fährt aber runter, das heißt nach links."), F(-10, "Du hast 7 und 3 zusammengezählt. Fang bei 3 an, nicht bei −3."), F(-3, "Zähl noch einmal. Der erste Schritt geht von 3 bis 2."), F(-5, "Zähl noch einmal. Der erste Schritt geht von 3 bis 2."), F(0, "Bei 0 bist du erst 3 Schritte gegangen. Es sind aber 7.")], sonst: "Fang bei 3 an und geh 7 Schritte nach links.", hilfen: ["Von 3 bis 0 sind es 3 Schritte nach links.", "7 Schritte sollen es sein. Es fehlen noch 4.", "Geh von 0 aus noch 4 nach links: −4."] }); }
{ const f = weg("weg2", { von: -6, bis: 6, a: -4, d: 6, kopf: "−4 + 6", wert: 2 });
  rechne($("a-weg2"), { frage: "Wie viel ist −4 + 6?", wert: 2, dann: f, ok: "Plus heißt: nach rechts gehen. Nach 4 Schritten bist du bei 0, dann noch 2. Der Aufzug steht im Stockwerk 2.",
    fehler: [F(-10, "Du bist nach links gegangen. Der Aufzug fährt aber rauf, das heißt nach rechts."), F(10, "Du hast 4 + 6 gerechnet. Der Start ist aber bei −4, also links von der 0."), F(-2, "Die 2 stimmt. Du gehst aber über die 0 hinweg nach rechts. Auf welcher Seite landest du?"), F(1, "Zähl noch einmal. Der erste Schritt geht von −4 bis −3."), F(3, "Zähl noch einmal. Der erste Schritt geht von −4 bis −3.")], sonst: "Fang bei −4 an und geh 6 Schritte nach rechts.", hilfen: ["Rauf heißt: nach rechts. Von −4 bis 0 sind es 4 Schritte.", "6 Schritte sollen es sein. Es fehlen noch 2.", "Geh von 0 aus noch 2 nach rechts: 2."] }); }
{ const f = weg("weg3", { von: -9, bis: 3, a: -2, d: -5, kopf: "−2 − 5", wert: -7 });
  rechne($("a-weg3"), { frage: "Wie viel ist −2 − 5?", wert: -7, dann: f, ok: "Du startest links von der 0 und gehst noch 5 weiter nach links. Der Aufzug steht im Stockwerk −7.",
    fehler: [F(-3, "Du bist 5 Schritte in die falsche Richtung gegangen oder hast 5 − 2 gerechnet. Der Aufzug fährt aber noch weiter runter."), F(3, "Du bist nach rechts gegangen. Der Aufzug fährt aber noch weiter runter."), F(7, "Die 7 stimmt. Ist der Aufzug am Ende über oder unter der 0?"), F(-6, "Zähl noch einmal. Der erste Schritt geht von −2 bis −3."), F(-8, "Zähl noch einmal. Der erste Schritt geht von −2 bis −3.")], sonst: "Fang bei −2 an und geh 5 Schritte nach links.", hilfen: ["Der Start ist −2. Minus 5 heißt: 5 Schritte nach links.", "−3, −4, −5 … Zähl weiter, bis es 5 Schritte sind.", "Du landest bei −7."] }); }
function unterBild(t) {
  const add = leeren($("b-unter"), 300), y = 224, X = strahl(add, y), da = t > 2600;
  if (t < 0) { klammerMass(add, X(-6), X(5), 150, LILA); text(add, X(-.5), 118, "Um wie viel wärmer?", 36, "t-z"); } else { spruenge(add, X, y, -6, 0, 1, weich(t, 300, 1200)); if (t > 1500) { text(add, X(-3), 134, "6", 40, "t-z"); spruenge(add, X, y, 0, 5, 1, weich(t, 1500, 1000)); } if (da) { text(add, X(2.5), 134, "5", 40, "t-z"); text(add, X(-.5), 86, "6 + 5 = 11", 44, "t-z"); } }
  text(add, X(-6) - 30, 30, "Nacht: −6 °C", 34, "t-gross", "start"); text(add, X(6), 30, "Mittag: 5 °C", 34, "t-klein", "end"); marke(add, X(-6), y, KALT, 13); marke(add, X(5), y, WARM, 13);
}
offen("b-unter", "Zahlengerade. In der Nacht −6 °C, am Mittag 5 °C. Um wie viel Grad ist es mittags wärmer?", unterBild);
rechne($("a-unter"), { frage: "Um wie viel Grad ist es mittags wärmer als in der Nacht?", einheit: "Grad", wert: 11, dann: laeuft("b-unter", 3000, unterBild, "Von −6 bis 0 sind es 6 Grad, von 0 bis 5 noch 5. Zusammen 11 Grad.", 50), ok: "Von −6 bis 0 sind es 6 Grad, von 0 bis 5 noch einmal 5. Zusammen ist es 11 Grad wärmer.",
  fehler: [F(1, "Du hast 6 − 5 gerechnet. −6 und 5 liegen aber auf verschiedenen Seiten der 0."), F(-1, "Du hast die beiden Temperaturen zusammengezählt. Gefragt ist, um wie viel es von −6 bis 5 wärmer wird."), F(-11, "Die 11 stimmt. −11 hieße aber: 11 Grad kälter."), F(12, "Zähl die Schritte, nicht die Striche.")], sonst: "Geh von −6 zuerst bis zur 0 und dann weiter bis 5. Zähl die Schritte.", hilfen: ["Von −6 bis 0 sind es 6 Schritte.", "Von 0 bis 5 sind es noch 5 Schritte.", "6 + 5 = 11."] });

/* ---------- 4 Klammern: Münzen und Schuldscheine ---------- */
function muenze(add, x, y, op = 1) { const g = el("g", { opacity: op }); g.append(el("circle", { cx: x, cy: y, r: 36, fill: WARM, "fill-opacity": .16, stroke: WARM, "stroke-width": 5 })); add(g); text(e => (g.append(e), e), x, y + 2, "+1", 34, "t-klein"); return g; }
function schein(add, x, y, op = 1, w = 0) { const g = el("g", { opacity: op, transform: `rotate(${w} ${x} ${y})` }); g.append(el("path", { d: `M${x - 38} ${y - 31}H${x + 26}L${x + 38} ${y - 19}V${y + 31}H${x - 38}Z`, fill: KALT, "fill-opacity": .16, stroke: KALT, "stroke-width": 5, "stroke-linejoin": "round" })); add(g); text(e => (g.append(e), e), x, y + 2, "−1", 34, "t-gross"); return g; }
{ let bezahlt = 0; const MX = i => 230 + i * 100;
  /* weg: so viele Paare sind schon verschwunden, u: das nächste ist unterwegs */
  const bild = (fertig, u = 0, loesung = "?") => { const add = leeren($("b-dazu"), 346), svg = $("b-dazu"); rechnung(add, 360, 44, "4 + (−3) = " + loesung, 60); text(add, 150, 140, "Geld", 32, "t-klein", "end"); text(add, 150, 256, "Schulden", 32, "t-gross", "end");
    for (let i = 0; i < 4; i++) { const j = 3 - i, los = j === fertig ? u : 0, war = j < fertig; muenze(add, MX(i), 140, war ? .12 : 1 - .88 * Math.max(0, los * 2 - 1)); if (i > 0) { const g = schein(add, MX(i), 256 - 90 * (war ? 0 : los), war ? .12 : 1 - .88 * Math.max(0, los * 2 - 1)); g.dataset.schein = 1; } } svg.querySelectorAll("[data-schein]").forEach(g => { g.style.cursor = "pointer"; });
    if (loesung !== "?") text(add, 360, 316, "Übrig bleibt 1 €.", 34); };
  $("b-dazu").setAttribute("aria-label", "4 Euro und 3 Schuldscheine über je 1 Euro. Wie viel bleibt?"); bild(0);
  const los = () => { if (bezahlt > 2) return; const k = bezahlt++; if (bezahlt === 3) $("zahlen").hidden = true; const t0 = performance.now(), d0 = bezahlt; if (ruhig) return bild(bezahlt); (function s(t) { if (d0 !== bezahlt || $("a-dazu").querySelector(".geloest")) return; const u = weich(t - t0, 0, 700); u < 1 ? (bild(k, u), requestAnimationFrame(s)) : bild(k + 1); })(t0); };
  $("zahlen").onclick = los; $("b-dazu").onclick = e => { if (e.target.closest("[data-schein]")) los(); };
  rechne($("a-dazu"), { frage: "Wie viel Geld bleibt dir, wenn du alle Schulden bezahlst? 4 + (−3) = ?", einheit: "€", wert: 1, dann: () => { bezahlt = 3; $("zahlen").hidden = true; laeuft("b-dazu", 2900, t => { const i = Math.min(2, Math.floor(Math.max(0, t - 300) / 800)), u = weich(t, 300 + i * 800, 650); t > 2750 ? bild(3, 0, "1") : bild(u === 1 ? i + 1 : i, u === 1 ? 0 : u); }, "Drei Münzen und drei Schuldscheine heben sich auf. 1 Euro bleibt.", 92)(); }, ok: "Mit jedem Euro bezahlst du 1 € Schulden. 3 € sind weg, 1 € bleibt. 3 € Schulden dazu ist also dasselbe wie 3 € weg: 4 + (−3) = 4 − 3.",
    fehler: [F(7, "Du hast 4 + 3 gerechnet. Es kommen aber Schulden dazu, kein Geld."), F(-7, "Du hast 4 € Geld, keine 4 € Schulden. Damit kannst du bezahlen."), F(-1, "Du hast mehr Geld als Schulden. Bleibt dann Geld übrig oder bleiben Schulden übrig?"), F(4, "Die 4 € hattest du am Anfang. Die Schulden musst du noch bezahlen.")], sonst: "Bezahl die Schuldscheine einen nach dem anderen. Was bleibt übrig?", hilfen: ["Eine Münze und ein Schuldschein heben sich auf.", "Du hast 3 Schuldscheine. Dafür brauchst du 3 Münzen.", "Von 4 Münzen bleibt 1 übrig."] }); }
{ let stand = 0; const MX = i => 72 + i * 96, NAMEN = ["2 € leihen", "1 € Schulden wegnehmen", "Noch 1 € wegnehmen"];
  /* stand 0: 5 Münzen. 1: zwei geliehene Münzen und zwei Schuldscheine dazu. 2, 3: je ein Schuldschein weniger. u: so weit ist der Übergang zum nächsten Stand */
  const bild = (n, u = 0, loesung = "?") => { const add = leeren($("b-wegn"), 392), svg = $("b-wegn"), da = n ? 1 : u; rechnung(add, 360, 44, "5 − (−2) = " + loesung, 60);
    for (let i = 0; i < 5; i++) muenze(add, MX(i), 140);
    for (let i = 0; i < 2; i++) { const v = weich(da, i * .5, .5); if (!v) continue; muenze(add, MX(5 + i) + 60 * (1 - v), 140, v); const weg = i === 1 ? (n > 1 ? 1 : n === 1 ? u : 0) : (n > 2 ? 1 : n === 2 ? u : 0); if (weg === 1) continue;
      const g = schein(add, MX(5 + i) + 60 * (1 - v) + 40 * weg, 262 + 110 * weg, v * (1 - weg), 40 * weg); if (n) { g.style.cursor = "pointer"; g.dataset.schein = 1; }
      if (v === 1 && !weg) add(el("path", { d: `M${MX(5 + i)} 182V224`, stroke: TXT, "stroke-width": 4, "stroke-dasharray": "7 6" })); }
    if (n === 1 && !u || !n && u > .6) text(add, 706, 328, "Je 1 € und 1 € Schulden", 30, "", "end"), text(add, 706, 366, "heben sich auf.", 30, "", "end");
    if (n < 2 && !(n === 1 && u)) { add(el("path", { d: `M${MX(0) - 40} 200v14H${MX(4) + 40}v-14`, fill: "none", stroke: TXT, "stroke-width": 4 })); text(add, MX(2), 252, "zusammen 5 € wert", 34); }
    else if (loesung !== "?") text(add, 360, 300, "zusammen 7 € wert", 36); else text(add, 264, 262, "Wie viel wert?", 36, "t-z"); };
  $("b-wegn").setAttribute("aria-label", "5 Münzen, zusammen 5 Euro wert. 2 Euro werden geliehen, danach werden die Schulden weggenommen. Wie viel ist alles dann wert?"); bild(0);
  const fertig = () => !!$("a-wegn").querySelector(".geloest"), los = () => { if (stand > 2 || fertig()) return; const k = stand++, d0 = stand; $("erlassen").textContent = NAMEN[stand] || ""; $("erlassen").hidden = stand > 2; if (ruhig) return bild(stand); const t0 = performance.now(); (function s(t) { if (d0 !== stand || fertig()) return; const u = weich(t - t0, 0, k ? 700 : 1400); u < 1 ? (bild(k, u), requestAnimationFrame(s)) : bild(k + 1); })(t0); };
  $("erlassen").onclick = los; $("b-wegn").onclick = e => { if (e.target.closest("[data-schein]")) los(); };
  rechne($("a-wegn"), { frage: "Die Schulden sind weg. Wie viel ist alles zusammen jetzt wert? 5 − (−2) = ?", einheit: "€", wert: 7, dann: () => { stand = 3; $("erlassen").hidden = true; laeuft("b-wegn", 6500, t => t < 1700 ? bild(0, weich(t, 300, 1400)) : t < 4300 ? bild(1) : t < 5000 ? bild(1, weich(t, 4300, 700)) : t < 5900 ? bild(2, weich(t, 5100, 700)) : bild(3, 0, "7"), "Beide Schuldscheine sind weg. Alles zusammen ist 7 Euro wert.", 92)(); }, ok: "Die geliehenen 2 € gehören jetzt dir. Schulden wegnehmen macht dich um 2 € reicher: 5 − (−2) = 5 + 2 = 7.",
    fehler: [F(3, "Du hast 5 − 2 gerechnet. Weggenommen wird aber kein Geld, sondern Schulden."), F(5, "So viel war es, als die Schulden noch da waren. Jetzt musst du nichts mehr zurückgeben."), F(9, "Die 2 geliehenen Münzen kommen nur einmal dazu. Weitere bekommst du nicht."), F(-3, "Du hast Geld übrig, keine Schulden."), F(2, "Um 2 € ändert es sich. Gefragt ist, wie viel alles zusammen wert ist.")], sonst: "Drück auf den Knopf unter dem Bild, bis alle Schulden weg sind. Wie viele Münzen gehören dir dann?", hilfen: ["Mit den 2 geliehenen Münzen und den 2 € Schulden war alles zusammen 5 € wert.", "Jetzt fallen die Schulden weg. Die 2 geliehenen Münzen darfst du behalten.", "5 € und noch 2 € sind 7 €."] }); }
function kurzBild(t) {
  const add = leeren($("b-kurz"), 290), da = t > 2600; rechnung(add, 360, 60, "−4 − (−6)", 72); if (t < 0) { text(add, 360, 134, "Wie schreibt man das ohne Klammer?", 34, "t-z"); }
  if (t >= 0) { zeigt(rechnung(add, 360, 132, "= −4 + 6" + (da ? " = 2" : ""), 60), (t - 300) / 300); const X = strahl(add, 230); marke(add, X(-4), 230, KALT, 12); spruenge(add, X, 230, -4, 2, 1, weich(t, 900, 1600)); if (da) marke(add, X(2), 230); }
}
offen("b-kurz", "Minus 4 minus, Klammer auf, minus 6, Klammer zu. Wie schreibt man das ohne Klammer?", kurzBild);
waehle($("a-kurz"), { frage: "Wie schreibt man −4 − (−6) ohne Klammer?", dann: laeuft("b-kurz", 3000, kurzBild, "Minus 4 plus 6. Von −4 geht es 6 nach rechts bis 2.", 6), antworten: [
  ["−4 + 6", true, "Minus 6 wegnehmen ist dasselbe wie 6 dazu. Die −4 am Anfang bleibt, wie sie ist. Jetzt ist es leicht: −4 + 6 = 2."], ["−4 − 6", false, "Das wäre −4 + (−6), also 6 Schulden dazu. Hier werden Schulden weggenommen."], ["4 + 6", false, "Der hintere Teil stimmt. Aber die −4 am Anfang darf ihr Minus nicht verlieren. Davor steht nichts, was es ändert."]] });

/* ---------- 5 Mal und geteilt ---------- */
{ const f = weg("mal", { von: -9, bis: 3, a: 0, d: -8, s: 2, kopf: "4 · (−2)", wert: -8 });
  rechne($("a-mal"), { frage: "Wie viel ist 4 · (−2)?", wert: -8, dann: f, ok: "4 · (−2) heißt −2 − 2 − 2 − 2. Das sind 4 Sprünge nach links, du landest bei −8. Plus mal minus ergibt minus.",
    fehler: [F(8, "Die 8 stimmt. Der Aufzug fährt aber runter. Ist er am Ende über oder unter der 0?"), F(2, "Du hast 4 + (−2) gerechnet. Hier steht aber ein Malzeichen: 4‑mal −2."), F(-6, "Das sind erst 3 Sprünge. Es sollen 4 sein."), F(-4, "Das sind erst 2 Sprünge. Es sollen 4 sein."), F(-2, "Das ist erst ein Sprung. Es sollen 4 sein.")], sonst: "Geh von der 0 aus 4‑mal 2 Schritte nach links.", hilfen: ["4‑mal −2 heißt: −2 − 2 − 2 − 2.", "Nach 2 Sprüngen bist du bei −4, nach 3 bei −6.", "Nach 4 Sprüngen bist du bei −8."] }); }
function reiheBild(t) {
  const add = leeren($("b-reihe"), 330), Y = i => 44 + i * 78, da = t > 2600; [["2 · (−3)", "−6"], ["1 · (−3)", "−3"], ["0 · (−3)", "0"], ["(−1) · (−3)", da ? "3" : "?"]].forEach(([a, b], i) => { rechnung(add, 336, Y(i), a, 54, "end"); text(add, 366, Y(i), "=", 50); const e = rechnung(add, 470, Y(i), b, 58, "end"); if (b === "0") e.firstChild.setAttribute("class", ""); });
  if (t >= 0) for (let i = 0; i < 3; i++) { const u = (t - 300 - i * 750) / 250, m = (Y(i) + Y(i + 1)) / 2; zeigt(add(el("path", { d: `M496 ${Y(i) + 6}q38 33 0 66m18 -4l-18 4l3 -18`, fill: "none", stroke: WARM, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" })), u); zeigt(text(add, 534, m + 2, "3 mehr", 36, "t-klein", "start"), u); }
}
offen("b-reihe", "2 mal minus 3 gleich minus 6. 1 mal minus 3 gleich minus 3. 0 mal minus 3 gleich 0. Minus 1 mal minus 3 gleich Fragezeichen.", reiheBild);
rechne($("a-reihe"), { frage: "Wie geht die Reihe weiter? (−1) · (−3) = ?", wert: 3, dann: laeuft("b-reihe", 2900, reiheBild, "Von Zeile zu Zeile wird das Ergebnis um 3 größer: −6, −3, 0, 3.", 8), ok: "Vorn wird es jedes Mal 1 weniger, also fällt einmal −3 weg. Das Ergebnis wird dadurch um 3 größer: −6, −3, 0, 3. Darum ist (−1) · (−3) = 3.",
  fehler: [F(-3, "Schau auf die Ergebnisse: −6, −3, 0. Werden sie größer oder kleiner? Nach der 0 geht es genauso weiter."), F(-4, "Du hast −1 und −3 zusammengezählt. Hier wird malgenommen. Schau auf die Ergebnisse: −6, −3, 0."), F(4, "Du hast 1 und 3 zusammengezählt. Schau auf die Ergebnisse: −6, −3, 0. Um wie viel wächst es jedes Mal?"), F(0, "0 ist das Ergebnis der Zeile darüber. Es geht noch einen Schritt weiter."), F(1, "Von −6 zu −3 zu 0: Um wie viel wächst es jedes Mal?"), F(6, "Das ist eine Zeile zu weit.")], sonst: "Schau auf die Ergebnisse: −6, −3, 0. Um wie viel ändern sie sich jedes Mal?", hilfen: ["Von −6 auf −3 sind es 3 mehr. Von −3 auf 0 sind es auch 3 mehr.", "Nach der 0 geht es genauso weiter: wieder 3 mehr.", "0 + 3 = 3."] });

{ let h = 0, teil = 1; const name = s => s === 0 ? "jetzt" : s > 0 ? `in ${s} Min.` : `vor ${-s} Min.`;
  /* Gleiche Zeitleiste, der Kasten ist die Kabine. gesehen: welche Minuten schon ausprobiert sind */
  const gesehen = new Set([0]), bild = (wo, t = -1) => { const add = leeren($("b-zeit"), 328), XS = s => 360 + s * 138, y0 = 140, T = n => y0 - n * 6.5; const loes = t >= 0;
    add(linie([20, y0], [700, y0], { stroke: TXT, "stroke-width": 3 })); 
    for (let s = -2; s <= 2; s++) { const da = gesehen.has(s) || loes, x = XS(s), frage = s === (teil === 1 ? 2 : -2) && !loes; { const k = frage || s === wo ? "t-z" : "", [a, b] = s ? [`${s > 0 ? "in" : "vor"} ${Math.abs(s)}`, Math.abs(s) > 1 ? "Minuten" : "Minute"] : ["jetzt", ""]; text(add, x, 272, a, 34, k); text(add, x, 306, b, 29, k); } add(linie([x, y0 - 8], [x, y0 + 8], { stroke: TXT, "stroke-width": 3 }));
      if (loes && s < wo) continue; if (frage) { add(el("rect", { x: x - 30, y: y0 - 34, width: 60, height: 68, fill: "var(--papier)" })); text(add, x, y0, "?", 64, "t-z"); continue; } if (!da) continue; const w = -4 * s; if (w) add(el("rect", { x: x - 17, y: Math.min(y0, T(w)), width: 34, height: Math.abs(w) * 6.5, fill: farbe(w), opacity: .55 })); add(el("rect", { x: x - 24, y: T(w) - 13, width: 48, height: 26, rx: 3, fill: "#ffe9a8", stroke: "#24221f", "stroke-width": 3 })); text(add, x, w > 0 ? T(w) - 34 : w < 0 ? T(w) + 34 : y0 - 36, Z(w), 36, art(w)); }
    if (loes && wo <= -2) { rechnung(add, 712, 36, "(−2) · (−4) = 8", 48, "end"); } else if (!loes && wo) rechnung(add, 712, 36, `${K(wo)} · (−4) = ${Z(-4 * wo)}`, 48, "end"); };
  $("b-zeit").setAttribute("aria-label", "Zeitleiste von vor 2 Minuten bis in 2 Minuten. Jetzt ist der Aufzug bei Stockwerk 0. In 2 Minuten: Fragezeichen."); bild(0);
  const [zur, vor] = $("uhr").children, geh = d => { if ($("a-zeit2").querySelector(".geloest")) return; h = Math.max(-1, Math.min(teil, h + d)); gesehen.add(h); zur.disabled = h === -1; vor.disabled = h === teil; bild(h); $("b-zeit").setAttribute("aria-label", `${name(h)}: Stockwerk ${Z(-4 * h)}. Gesucht: ${teil === 1 ? "in" : "vor"} 2 Minuten.`); }; zur.onclick = () => geh(-1); vor.onclick = () => geh(1);
  rechne($("a-zeit1"), { frage: "Schritt 1 von 2: In welchem Stockwerk ist der Aufzug in 2 Minuten? 2 · (−4) = ?", wert: -8, offen: true, dann: () => { teil = 2; gesehen.add(1); gesehen.add(2); h = 2; vor.disabled = true; zur.disabled = false; bild(2); $("b-zeit").setAttribute("aria-label", "In 2 Minuten: Stockwerk −8. Gesucht: vor 2 Minuten."); vorab("a-zeit1", "a-zeit2"); }, ok: "2 Minuten weiter, jede Minute 4 Stockwerke runter: 2 · (−4) = −8. Genauso rechnest du zurück, nur zählen die Minuten dann minus.",
    fehler: [F(8, "Die 8 stimmt. Der Aufzug fährt aber runter. Ist er dann über oder unter der 0?"), F(-4, "Bei −4 ist er schon in 1 Minute."), F(-2, "Du hast 2 und −4 zusammengezählt. Jede Minute sind es 4 Stockwerke nach unten, 2 Minuten lang."), F(-6, "Jede Minute sind es 4 Stockwerke nach unten, 2 Minuten lang.")], sonst: "Fang bei 0 an. Jede Minute geht es 4 Stockwerke runter.", hilfen: ["In 1 Minute ist er im Stockwerk −4.", "In der zweiten Minute fährt er noch einmal 4 Stockwerke runter: −8."] });
  rechne($("a-zeit2"), { frage: "Schritt 2 von 2: In welchem Stockwerk war der Aufzug vor 2 Minuten? (−2) · (−4) = ?", wert: 8, dann: () => { $("uhr").hidden = true; laeuft("b-zeit", 3300, t => bild(2 - Math.min(4, Math.floor(Math.max(0, t - 300) / 700)), t), "Minute für Minute zurück war der Aufzug 4 Stockwerke höher: −8, −4, 0, 4, 8.", 40)(); }, ok: "Der Aufzug fährt die ganze Zeit runter. Also war er vorher weiter oben: vor 1 Minute bei 4, vor 2 Minuten bei 8. Zurück in der Zeit (minus) und nach unten fahren (minus) ergibt zusammen plus: (−2) · (−4) = 8.",
    fehler: [F(-8, "Bei −8 ist er in 2 Minuten. Gefragt ist, wo er vor 2 Minuten war. War er da höher oder tiefer als jetzt?"), F(-6, "Du hast −2 und −4 zusammengezählt. Hier wird malgenommen. Geh in der Zeit zurück: War der Aufzug höher oder tiefer?"), F(4, "Bei 4 war er vor 1 Minute. Geh noch eine Minute zurück."), F(6, "Pro Minute sind es 4 Stockwerke. Geh 2 Minuten zurück.")], sonst: "Der Aufzug fährt jede Minute 4 Stockwerke runter. Geh in der Zeit zurück: Wo war er dann?", hilfen: ["Der Aufzug fährt runter. Also war er vorher höher als jetzt.", "Vor 1 Minute war er 4 Stockwerke höher: bei 4.", "Vor 2 Minuten war er noch einmal 4 Stockwerke höher: bei 8."] }); $("a-zeit2").hidden = true; }

{ const Q = [["4 · (−5)", -1, "4‑mal −5 dazu: Das sind Sprünge nach links. Also minus."], ["(−5) · 4", -1, "Tausche: Das ist dasselbe wie 4 · (−5), also 4‑mal −5."], ["(−4) · (−5)", 1, "Zwei Minuszahlen malgenommen: Denk an „vor 2 Minuten“. Da war der Aufzug noch über der 0. Also plus."], ["4 · 5", 1, "Das kennst du: 4 · 5 = 20, also plus."]], hat = [0, 0, 0, 0];
  const bild = () => { const add = leeren($("b-regel"), 310), Y = i => 46 + i * 73; Q.forEach(([q, v], i) => { rechnung(add, 390, Y(i), q, 52, "end"); text(add, 424, Y(i), "=", 48); if (hat[i]) rechnung(add, 456, Y(i), v < 0 ? "−20" : "+20", 54, "start"); else text(add, 456, Y(i), "? 20", 54, "t-z", "start"); }); $("b-regel").querySelectorAll("text").forEach(e => { if (e.textContent === "+20") [...e.children].forEach(c => c.setAttribute("class", "t-klein")); }); };
  $("b-regel").setAttribute("aria-label", "Vier Malaufgaben mit 4 und 5. Das Ergebnis ist jedes Mal 20, das Vorzeichen fehlt."); bild();
  const ziel = $("a-regel"); ziel.innerHTML = '<div class="aufgabe"><p>Die 20 stimmt überall. Welches Vorzeichen gehört davor?</p><div class="zeichen"></div><div class="antwort" role="status"></div></div>'; const box = ziel.firstChild, aus = box.querySelector(".antwort");
  Q.forEach(([q, v, warum], i) => { const z = document.createElement("div"); z.innerHTML = `<span>${N(q)}</span>`; for (const w of [1, -1]) { const b = document.createElement("button"); b.type = "button"; b.textContent = w < 0 ? "−" : "+"; b.setAttribute("aria-label", `${q}: ${w < 0 ? "minus" : "plus"}`); z.append(b);
    b.onclick = () => { if (hat[i]) return; if (w !== v) { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${N(q)}: ${["Du gehst 4‑mal nach links. Auf welcher Seite der 0 landest du?", "Tausche die beiden Zahlen: 4 · (−5). Wo landest du?", "Denk an die Reihe: 1 · (−3) = −3, 0 · (−3) = 0, (−1) · (−3) = 3. Zwei Minuszahlen, welches Vorzeichen?", "Hier steht gar kein Minus."].map(N)[i]}</p>`; return inSicht(aus); }
      hat[i] = 1; b.classList.add("war"); bild(); aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Richtig.</strong> ${N(warum)}</p>`;
      if (hat.every(Boolean)) { box.classList.add("geloest"); aus.firstChild.innerHTML += "<br><strong>Gleiche Vorzeichen: Das Ergebnis ist plus. Verschiedene Vorzeichen: Das Ergebnis ist minus.</strong> Ist eine der Zahlen 0, kommt 0 heraus."; $("kasten").hidden = false; $("b-regel").setAttribute("aria-label", "4 mal minus 5 gleich minus 20. Minus 5 mal 4 gleich minus 20. Minus 4 mal minus 5 gleich plus 20. 4 mal 5 gleich plus 20."); geloest(ziel, aus); } inSicht(aus); }; } box.querySelector(".zeichen").append(z); }); }

function teilenBild(t, teil = 1) {
  const add = leeren($("b-teilen"), 350);
  if (teil === 1) { const da = t > 1900, u = weich(t, 300, 1400); rechnung(add, 360, 44, da ? "−12 : 4 = −3" : "−12 : 4 = ?", 60); for (let p = 0; p < 4; p++) { add(el("rect", { x: 28 + p * 170, y: 212, width: 154, height: 72, rx: 10, fill: "none", stroke: TXT, "stroke-width": 3 })); text(add, 105 + p * 170, 318, da ? "−3 €" : "?", 42, da ? "t-gross" : "t-z"); }
    for (let i = 0; i < 12; i++) { const p = Math.floor(i / 3), x0 = 85 + i % 6 * 110, y0 = 112 + Math.floor(i / 6) * 60, x1 = 105 + p * 170 + (i % 3 - 1) * 44, y1 = 248; const g = schein(add, 0, 0); g.setAttribute("transform", `translate(${x0 + (x1 - x0) * u} ${y0 + (y1 - y0) * u}) scale(${.76 - .24 * u})`); }
    return; }
  const da = t > 600; rechnung(add, 360, 60, `−12 : (−4) = ${da ? "3" : "?"}`, 64); rechnung(add, 360, 170, da ? "3 · (−4) = −12" : "? · (−4) = −12", 56); if (t >= 0) { zeigt(text(add, 360, 226, "Die Probe passt.", 34), (t - 900) / 300); } else text(add, 360, 240, "Welche Zahl passt?", 34, "t-z");
}
offen("b-teilen", "12 Schuldscheine über je 1 Euro und 4 leere Kästen, einer für jeden Freund. Minus 12 geteilt durch 4 gleich Fragezeichen.", teilenBild);
rechne($("a-teilen1"), { frage: "Schritt 1 von 2: Wie viel Schulden hat jeder, mit Minus geschrieben? −12 : 4 = ?", einheit: "€", wert: -3, offen: true, dann: () => { laeuft("b-teilen", 2300, t => teilenBild(t), "Jeder der 4 Freunde hat 3 Schuldscheine: −3 Euro.", 92)(); const w = document.createElement("button"); w.type = "button"; w.className = "haupt"; w.textContent = "Zu Schritt 2"; w.onclick = () => { w.remove(); laeufe.set($("b-teilen"), -1); $("b-teilen").closest(".rahmen").querySelector(".ecke")?.remove(); $("b-teilen").setAttribute("aria-label", "Minus 12 geteilt durch minus 4 gleich Fragezeichen. Probe: Fragezeichen mal minus 4 gleich minus 12."); teilenBild(-1, 2); $("a-teilen1").hidden = true; naechster($("a-teilen2")); }; $("a-teilen1").querySelector(".antwort").append(w); }, ok: "Jeder hat 3 € Schulden: −12 : 4 = −3. Die Probe: 4 · (−3) = −12.",
  fehler: [F(3, "Die 3 stimmt. Geteilt werden aber Schulden. Hat danach jeder Geld oder Schulden?"), F(-48, "Du hast malgenommen. Die Schulden werden aber aufgeteilt."), F(-8, "Du hast −12 + 4 gerechnet. Hier wird geteilt."), F(-16, "Du hast 4 abgezogen. Hier wird geteilt.")], sonst: "Verteil die 12 Schuldscheine auf 4 Leute. Vergiss das Vorzeichen nicht.", hilfen: ["12 : 4 = 3. Jeder bekommt 3 Schuldscheine.", "Schulden schreibt man mit Minus: −3."] });
rechne($("a-teilen2"), { frage: "Schritt 2 von 2: Wie viel ist −12 : (−4)? Die Probe hilft: Welche Zahl mal −4 ergibt −12?", wert: 3, dann: laeuft("b-teilen", 1300, t => teilenBild(t, 2), "Minus 12 geteilt durch minus 4 gleich 3. Probe: 3 mal minus 4 gleich minus 12.", 92), ok: "3 · (−4) = −12, also −12 : (−4) = 3. Beim Teilen gelten dieselben Regeln wie beim Malnehmen: gleiche Vorzeichen plus, verschiedene Vorzeichen minus.",
  fehler: [F(-3, "Mach die Probe: (−3) · (−4) = 12. Es soll aber −12 herauskommen."), F(-8, "Du hast −12 − (−4) gerechnet. Hier wird geteilt."), F(-16, "Du hast die Zahlen zusammengezählt. Hier wird geteilt."), F(48, "Du hast malgenommen. Hier wird geteilt.")], sonst: "Such die Zahl, die mal −4 genau −12 ergibt.", hilfen: ["12 : 4 = 3. Es fehlt nur noch das Vorzeichen.", "Minus geteilt durch minus: Die Vorzeichen sind gleich, also plus.", "−12 : (−4) = 3. Probe: 3 · (−4) = −12."] });
$("a-teilen2").hidden = true;

/* ---------- 6 Fallen ---------- */
{ const f = weg("falle", { von: -9, bis: 3, a: -3, d: -4, kopf: "−3 − 4", wert: -7 });
  rechne($("a-falle"), { frage: "Wie viel ist −3 − 4 wirklich?", wert: -7, dann: f, ok: "Du startest links von der 0 und gehst weiter nach links: −7. „Minus und minus gibt plus“ stimmt nur, wenn du malnimmst oder teilst, oder wenn du eine Minuszahl abziehst: −3 − (−4) = −3 + 4.",
    fehler: [F(7, "So rechnet auch der Professor. Du startest aber links von der 0 und gehst weiter nach links."), F(1, "Du bist nach rechts gegangen. Minus 4 heißt: nach links."), F(-1, "Du hast 4 − 3 gerechnet. Starte bei −3 und geh 4 nach links."), F(12, "Du hast malgenommen. Zwischen −3 und 4 steht aber kein Malzeichen."), F(-12, "Du hast malgenommen. Zwischen −3 und 4 steht aber kein Malzeichen.")], sonst: "Fang bei −3 an und geh 4 Schritte nach links.", hilfen: ["Der Start ist −3, links von der 0.", "Minus 4 heißt: 4 Schritte nach links. −4, −5, −6 …", "Du landest bei −7."] }); }
{ const add = leeren($("b-heft"), 110); $("b-heft").setAttribute("aria-label", "5 minus 3 mal minus 4 plus minus 8 gleich Fragezeichen"); rechnung(add, 360, 58, "5 − 3 · (−4) + (−8) = ?", 56); }
$("heft-1").innerHTML = heftSchritte([["Schreib die Aufgabe ab.", "5 − 3 · (−4) + (−8)"], ["Mal kommt zuerst: 3 · (−4) = −12. Setz die −12 in Klammern, denn davor steht ein Minus.", "= 5 − (−12) + (−8)"], ["Erste Klammer weg: −12 abziehen ist dasselbe wie 12 dazu.", "= 5 + 12 + (−8)"], ["Zweite Klammer weg: −8 dazu ist dasselbe wie 8 weg.", "= 5 + 12 − 8"], ["Rechne von links nach rechts, zuerst 5 + 12.", "= 17 − 8"], ["Zieh 8 ab.", "= 9"]].map(z => z.map(N)));
function punktBild(t) {
  const add = leeren($("b-punkt"), t < 0 ? 180 : 300); if (t < 0) return void rechnung(add, 360, 92, "6 + 4 · (−3) = ?", 80);
  rechnung(add, 360, 50, "6 + 4 · (−3)", 64); const u = (t - 300) / 300; const g = $("b-punkt").querySelector("text").getBBox?.(); zeigt(add(el("path", { d: "M306 90v12H552v-12", fill: "none", stroke: LILA, "stroke-width": 5, "stroke-linejoin": "round" })), u); zeigt(text(add, 430, 128, "zuerst", 34, "t-z"), u); zeigt(rechnung(add, 360, 186, "= 6 + (−12)", 56), (t - 1000) / 300); zeigt(rechnung(add, 360, 254, "= 6 − 12 = −6", 56), (t - 1900) / 300);
}
offen("b-punkt", "6 plus 4 mal minus 3 gleich Fragezeichen", punktBild);
rechne($("a-punkt"), { frage: "Wie viel ist 6 + 4 · (−3)?", wert: -6, dann: laeuft("b-punkt", 2400, punktBild, "Zuerst 4 mal minus 3 gleich minus 12. Dann 6 minus 12 gleich minus 6.", 6), ok: "Zuerst mal: 4 · (−3) = −12. Dann 6 + (−12) = 6 − 12 = −6.",
  fehler: [F(-30, "Du hast zuerst 6 + 4 gerechnet. Mal kommt aber vor plus."), F(18, "Du hast mit 4 · 3 = 12 gerechnet. Welches Vorzeichen hat 4 · (−3)?"), F(6, "Die 6 stimmt. Prüf das Vorzeichen: Von 6 aus gehst du 12 nach links."), F(-18, "4 · (−3) = −12 ist richtig. Die 6 davor ist aber plus."), F(-12, "Das ist erst 4 · (−3). Die 6 fehlt noch."), F(7, "Zwischen 4 und (−3) steht ein Malzeichen.")], sonst: "Rechne zuerst 4 · (−3). Dann kommt die 6 dazu.", hilfen: ["4 · (−3) = −12. Verschiedene Vorzeichen, also minus.", "6 + (−12) ist dasselbe wie 6 − 12.", "6 − 12 = −6."] });
function quadratBild(t) {
  const add = leeren($("b-quadrat"), 300); rechnung(add, 360, 50, "(−3)² = (−3) · (−3) = 9", 50); add(linie([30, 104], [690, 104], { stroke: "var(--linie)", "stroke-width": 3 }));
  if (t < 0) return void rechnung(add, 360, 196, "−3² = ?", 90); zeigt(rechnung(add, 360, 160, "−3² = −(3 · 3)", 60), (t - 200) / 300); zeigt(rechnung(add, 360, 244, "−3² = −9", 60), (t - 1200) / 300);
}
offen("b-quadrat", "Klammer auf, minus 3, Klammer zu, hoch 2 gleich 9. Gefragt: minus 3 hoch 2 ohne Klammer.", quadratBild);
waehle($("a-quadrat"), { frage: "Mit Klammer sind es 9. Wie viel ist −3² ohne Klammer?", dann: laeuft("b-quadrat", 1700, quadratBild, "Minus 3 hoch 2 heißt minus, Klammer auf, 3 mal 3, Klammer zu, also minus 9.", 6), antworten: [["9", false, "9 ist (−3)², mit Klammer. Ohne Klammer wird nur die 3 mit sich selbst malgenommen."], ["−9", true, "Erst 3 · 3 = 9, dann das Minus davor: −9. Auch der Taschenrechner macht das so. Willst du −3 mal sich selbst, dann tipp die Klammern mit ein."], ["−6", false, "„Hoch 2“ heißt nicht mal 2. Es heißt: mal sich selbst, also 3 · 3."], ["6", false, "„Hoch 2“ heißt nicht mal 2. Es heißt: mal sich selbst, also 3 · 3."]] });

/* ---------- 7 Alltag ---------- */
function kontoBild(t) {
  const add = leeren($("b-konto"), t < 0 ? 290 : 460); [["Am Anfang", "−35 €", "t-gross"], ["Einzahlung", "+50 €", "t-klein"], ["Abbuchung", "−40 €", "t-gross"], ["Jetzt", t > 2400 ? "−25 €" : "? €", t > 2400 ? "t-gross" : "t-z"]].forEach(([a, b, k], i) => { const y = 42 + i * 66; if (i) add(linie([90, y - 33], [630, y - 33], { stroke: "var(--linie)", "stroke-width": i === 3 ? 6 : 3 })); text(add, 100, y, a, 38, "", "start"); text(add, 620, y, b, 44, k, "end"); });
  if (t < 0) return; const y = 406, X = n => 640 + (n - 20) * 9.6, bogen = (a, b, u, f, h) => { const p = q => [X(a + (b - a) * q), y - 12 - h * q * (1 - q)]; if (u > 0) add(el("polyline", { points: punkte(Array.from({ length: 21 }, (_, i) => p(u * i / 20))), fill: "none", stroke: f, "stroke-width": 5 })); }; add(linie([40, y], [690, y], { stroke: TXT, "stroke-width": 4 })); for (const n of [-35, -25, 0, 15]) { if (n === -25 && t <= 2400) continue; if (n === 15 && t < 1200) continue; add(linie([X(n), y - 11], [X(n), y + 11], { stroke: TXT, "stroke-width": 3 })); text(add, X(n), y + 36, Z(n), 32, art(n)); }
  bogen(-35, 15, weich(t, 300, 900), WARM, 400); bogen(15, -25, weich(t, 1400, 900), KALT, 230);
}
offen("b-konto", "Kontoauszug: am Anfang −35 Euro, Einzahlung 50 Euro, Abbuchung 40 Euro, jetzt Fragezeichen.", kontoBild);
waehle($("a-konto1"), { frage: "Schritt 1 von 2: Welche Rechnung passt?", weiter: true, dann: () => naechster($("a-konto2")), antworten: [
  ["35 + 50 − 40", false, "Am Anfang ist das Konto überzogen. Dort steht −35 und nicht 35."], ["−35 − 50 + 40", false, "Eine Einzahlung macht das Konto voller. Bei einer Abbuchung geht Geld weg."], ["−35 + 50 − 40", true, "Überzogen heißt minus, einzahlen heißt plus, abbuchen heißt minus."]] });
rechne($("a-konto2"), { frage: "Schritt 2 von 2: Wie viel Euro stehen jetzt auf dem Konto? Schreib das Vorzeichen mit, wenn es minus ist.", einheit: "€", wert: -25, dann: laeuft("b-konto", 2800, kontoBild, "Von −35 geht es 50 nach rechts bis 15, dann 40 nach links bis −25.", 6), ok: "−35 + 50 = 15. Danach 15 − 40 = −25. Das Konto ist also immer noch überzogen.",
  fehler: [F(25, "Die 25 stimmt. Von 15 € werden aber 40 € abgebucht. Ist das Konto danach im Plus oder im Minus?"), F(15, "So viel ist es nach der Einzahlung. Die Abbuchung kommt noch."), F(55, "Du hast 40 dazugezählt. Bei einer Abbuchung geht Geld weg."), F(45, "Du hast bei 35 angefangen. Das Konto steht aber am Anfang bei −35."), F(-45, "Du hast plus und minus vertauscht. Die 50 € werden eingezahlt."), F(-125, "Du hast die 50 € abgezogen. Sie werden aber eingezahlt."), F(-55, "Rechne zuerst −35 + 50. Du gehst über die 0 hinweg.")], sonst: "Rechne Schritt für Schritt: zuerst −35 + 50.", hilfen: ["−35 + 50: Bis zur 0 sind es 35, dann noch 15. Das ergibt 15.", "15 − 40: Bis zur 0 sind es 15, dann noch 25 nach links.", "Das ergibt −25."] });
$("a-konto2").hidden = true;
function seeBild(t) {
  const add = leeren($("b-see"), 330, 0), o = 84, h = 40, sp = t < 0 ? 0 : weich(t, 300, 2000) * 4; add(el("rect", { width: 720, height: 330, fill: "#cdeafc" })); add(el("rect", { y: o + sp * h, width: 720, height: 330 - o - sp * h, fill: "#4a9ad0" })); add(el("path", { d: "M0 60Q70 62 96 130T170 330H0Z", fill: "#8cc36c" })); add(linie([0, o], [720, o], { stroke: "#fff", "stroke-width": 3, "stroke-dasharray": "12 10" })); add(linie([110, o + 4 * h], [720, o + 4 * h], { stroke: "#fff", "stroke-width": 3, "stroke-dasharray": "12 10" }));
  add(el("path", { d: "M694 40H720V330H672Z", fill: "#8d8f96", stroke: "#5f6169", "stroke-width": 3 }));
  const w = (x, y, s, f = "#24221f", a = "start", g = 34) => { const e = text(add, x, y, s, g, "", a); e.style.fill = f; e.style.stroke = "#fff"; return e; }; w(180, o - 26, "heute"); w(180, o + 4 * h + 32, "nach 4 Tagen"); add(el("path", { d: `M640 ${o + 8}V${o + 4 * h - 8}m-13 -15l13 15l13 -15`, fill: "none", stroke: "#1259a8", "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" })); w(618, o + 2 * h, "−20 cm", "#1259a8", "end", 42);
  if (t < 0) w(180, o + 2 * h, "Pro Tag: ? cm", "#8a1660", "start", 38); else for (let i = 0; i < 4; i++) if (sp > i + .9) { if (i < 3) add(linie([190, o + (i + 1) * h], [440, o + (i + 1) * h], { stroke: "#fff", "stroke-width": 3 })); w(200, o + i * h + 21, `Tag ${i + 1}: −5 cm`, "#1259a8", "start", 33); }
}
offen("b-see", "Ein Stausee mit Staumauer. In 4 Tagen ändert sich der Wasserstand um minus 20 Zentimeter. Wie groß ist die Änderung pro Tag?", seeBild);
rechne($("a-see"), { frage: "Um wie viel cm ändert sich der Wasserstand an einem Tag? Gib die Zahl mit Vorzeichen an.", einheit: "cm", wert: -5, dann: laeuft("b-see", 2600, seeBild, "Jeden Tag minus 5 Zentimeter, viermal, zusammen minus 20 Zentimeter.", 92), ok: "−20 : 4 = −5. Das Minus sagt: Das Wasser sinkt. Die Probe: 4 · (−5) = −20.",
  fehler: [F(5, "Die 5 stimmt. +5 hieße aber: Das Wasser steigt."), F(-80, "Du hast mal 4 gerechnet. Die 20 cm sind aber die Änderung in allen 4 Tagen zusammen."), F(80, "Du hast mal 4 gerechnet. Die 20 cm sind aber die Änderung in allen 4 Tagen zusammen."), F(-16, "Du hast −20 + 4 gerechnet. Die 4 sind aber Tage, keine cm."), F(-24, "Du hast 4 abgezogen. Die 4 sind aber Tage, keine cm.")], sonst: "Verteil −20 cm gleichmäßig auf 4 Tage.", hilfen: ["In 4 Tagen sind es −20 cm. Jeden Tag gleich viel, also teilen: −20 : 4.", "20 : 4 = 5. Die Vorzeichen sind verschieden, also minus.", "−20 : 4 = −5."] });

/* Pegel am Fluss, 1 bis −1 Meter, ein kleiner Strich ist 0,1 m. In Schritt 3 stehen Brüche daran, ein Strich ist dann ¼ m.
   Nach der Antwort bewegt sich das Wasser. Das Ergebnis bleibt 2,6 Sekunden stehen, dann zeigt das Bild die nächste Frage. */
const PEGEL = [{ von: 0, bis: -.9, n: 3, a: ["jede Woche −0,3 m", "3 Wochen lang"], r: "3 · (−0,3)", alt: "0 m", neu: "−0,9 m", e: "−0,9" }, { von: -.9, bis: .5, n: 1, a: ["Regen:", "1,4 m höher"], r: "−0,9 + 1,4", alt: "−0,9 m", neu: "0,5 m", e: "0,5" }, { von: .5, bis: -.25, n: 1, a: ["wieder trocken:", "¾ m tiefer"], r: "½ − ¾", alt: "½ m", neu: "−¼ m", e: "−¼" }];
function pegelBild(i, t) {
  if (t > 4400 && i < 2) return pegelBild(i + 1, -1);
  const p = PEGEL[i], add = leeren($("b-pegel"), 404, 0), Y = v => 202 - 172 * v, u = t < 0 ? 0 : weich(t, 300, 1500), da = u === 1, jetzt = p.von + (p.bis - p.von) * u, r = Math.sign(p.bis - p.von), f = r < 0 ? "#1259a8" : "#b84a00";
  const w = (x, y, s, farbe = "#24221f", a = "start", g = 36) => { const e = text(add, x, y, s, g, "", a); e.style.fill = farbe; e.style.stroke = "#fff"; return e; };
  add(el("rect", { width: 340, height: 404, fill: "#e4f3fc" })); add(el("rect", { y: Y(jetzt), width: 340, height: 404 - Y(jetzt), fill: "#7dbde6" })); add(linie([0, Y(jetzt)], [340, Y(jetzt)], { stroke: "#1f6fa8", "stroke-width": 5, "stroke-linecap": "butt" }));
  add(el("rect", { x: 98, y: Y(1) - 14, width: 46, height: 404, fill: "#fff", "fill-opacity": .8, stroke: "#24221f", "stroke-width": 3 }));
  const T = i < 2 ? 10 : 4; for (let k = -T; k <= T; k++) { const lang = k % (T / 2) === 0; add(linie([98, Y(k / T)], [lang ? 144 : 120, Y(k / T)], { stroke: "#24221f", "stroke-width": lang ? 4 : 2.5, "stroke-linecap": "butt" })); if (lang) w(88, Y(k / T), i < 2 ? zahl(k / T) : ["−1", "−½", "0", "½", "1"][k / 2 + 2], "#24221f", "end", 34); }
  const stueck = (p.bis - p.von) / p.n; for (let k = 0; k < p.n; k++) { const v = Math.min(1, u * p.n - k); if (v <= .15) break; const y0 = Y(p.von + k * stueck) - r * 3, y1 = Y(p.von + (k + v) * stueck) + r * 3; add(el("path", { d: `M176 ${y0}V${y1}m-11 ${r * 14}l11 ${-r * 14}l11 ${r * 14}`, fill: "none", stroke: f, "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" })); }
  if (!u || da) w(204, Y(jetzt) - 26, da ? p.neu : p.alt, da ? f : "#24221f", "start", 40);
  text(add, 530, 124, p.a[0], 38); text(add, 530, 172, p.a[1], 38); rechnung(add, 530, 256, p.r, 56); rechnung(add, 530, 332, `= ${da ? p.e : "?"}`, 64);
}
/* Zur nächsten Frage nur rollen, wenn die Rückmeldung davor noch ganz unter das klebende Bild passt. Sonst bleibt die Rückmeldung im Blick. */
const pegelWeiter = (von, ziel) => { const z = $(ziel); z.hidden = false; requestAnimationFrame(() => { const a = $(von).querySelector(".antwort"), hoch = $("b-pegel").closest(".rahmen").offsetHeight; inSicht(z.getBoundingClientRect().bottom - a.getBoundingClientRect().top < innerHeight - hoch - 40 ? z : a); }); };
const pegelLos = (i, sag) => laeuft("b-pegel", i < 2 ? 4500 : 2000, t => pegelBild(i, t), sag, 92), BR = (o, u, v = "") => `<span class="nowrap">${v}${bruch(o, u)}</span>`;
offen("b-pegel", "Ein Pegel im Fluss, mit Strichen von −1 bis 1 Meter. Das Wasser steht bei 0. Jede Woche ändert sich der Wasserstand um −0,3 Meter, 3 Wochen lang. Gesucht ist der neue Wasserstand.", t => pegelBild(0, t));
rechne($("a-pegel1"), { frage: "Schritt 1 von 3: Das Wasser steht bei 0 m. Es regnet lange nicht. Der Wasserstand ändert sich jede Woche um −0,3 m. Bei wie viel Metern steht das Wasser nach 3 Wochen?", einheit: "m", offen: true, wert: -.9, dann: () => { pegelLos(0, "Das Wasser ist dreimal um 0,3 Meter gesunken, auf −0,9 Meter. Jetzt steigt es um 1,4 Meter. Gesucht ist der neue Wasserstand.")(); pegelWeiter("a-pegel1", "a-pegel2"); },
  ok: "3 · (−0,3) = −0,9. Das sind drei Schritte nach unten, jeder 0,3 m lang.", fehler: [F(.9, "Die 0,9 stimmt. Das Wasser sinkt aber. Liegt der neue Stand über oder unter der 0?"), F(-.3, "So steht es nach einer Woche. Geh noch zwei Wochen weiter nach unten."), F(-.6, "So steht es nach zwei Wochen. Eine Woche fehlt noch."), F(-9, "Prüf das Komma: 0,3 m sind 3 Zehntel. Wie viele Zehntel sind 3 mal so viel?"), F(-.09, "Prüf das Komma: 0,3 m sind 3 Zehntel. Wie viele Zehntel sind 3 mal so viel?"), F(-3.3, "Du hast 3 und 0,3 zusammengezählt. Die 3 sind aber Wochen. Rechne mal."), F(2.7, "Du hast 3 − 0,3 gerechnet. Die 3 sind aber Wochen. Rechne 3 · (−0,3).")],
  sonst: "Geh am Pegel von der 0 aus dreimal nach unten, jedes Mal 0,3 m.", hilfen: ["Ein kleiner Strich am Pegel ist 0,1 m. In einer Woche geht es 3 Striche nach unten.", "Rechne 3 · 0,3 = 0,9.", "Das Wasser liegt unter der 0, also −0,9."] });
rechne($("a-pegel2"), { frage: "Schritt 2 von 3: Dann regnet es stark. Das Wasser steigt von −0,9 m aus um 1,4 m. Bei wie viel Metern steht es jetzt?", einheit: "m", offen: true, wert: .5, dann: () => { pegelLos(1, "Das Wasser ist um 1,4 Meter gestiegen, von −0,9 auf 0,5 Meter. Das ist ein halber Meter. Jetzt sinkt es um drei viertel Meter. Gesucht ist der neue Wasserstand.")(); pegelWeiter("a-pegel2", "a-pegel3"); },
  ok: "−0,9 + 1,4 = 0,5. Bis zur 0 sind es 0,9 m, dann geht es noch 0,5 m weiter nach oben.", fehler: [F(-.5, "Die 0,5 stimmt. Bis zur 0 sind es aber nur 0,9 m. Das Wasser steigt mehr. Auf welcher Seite der 0 landet es?"), F(-2.3, "Du hast 1,4 abgezogen. Das Wasser steigt aber, also plus."), F(2.3, "Du hast bei 0,9 angefangen. Das Wasser steht aber bei −0,9, also unter der 0."), F(1.4, "Du hast bei der 0 angefangen. Das Wasser steht aber noch bei −0,9."), F(5, "Prüf das Komma: Es sind 14 Zehntel minus 9 Zehntel."), F(.05, "Prüf das Komma: Es sind 14 Zehntel minus 9 Zehntel.")],
  sonst: "Geh zuerst von −0,9 bis zur 0. Wie viel bleibt dann von den 1,4 m noch übrig?", hilfen: ["Von −0,9 bis zur 0 sind es 0,9 m.", "Von den 1,4 m bleiben noch 1,4 − 0,9 = 0,5 m.", "So weit geht es über die 0 hinaus: 0,5."] });
rechne($("a-pegel3"), { frage: `Schritt 3 von 3: 0,5 m ist dasselbe wie ${BR(1, 2)} m. Danach sinkt das Wasser um ${BR(3, 4)} m. Bei wie viel Metern steht es am Ende? Du darfst einen Bruch wie 2/3 eintippen.`, einheit: "m", wert: -.25, dann: () => { $("pegel-merke").hidden = false; pegelLos(2, "Das Wasser ist um drei viertel Meter gesunken, von ein halb auf minus ein Viertel Meter.")(); },
  ok: `${BR(1, 2)} sind ${BR(2, 4)}. Dann ist ${BR(2, 4)} − ${BR(3, 4)} = ${BR(1, 4, "−")}. Als Kommazahl sind das −0,25 m.`, fehler: [F(.25, `Die Größe stimmt. ${BR(3, 4)} ist aber mehr als ${BR(1, 2)}. Liegt das Wasser dann über oder unter der 0?`), F(1.25, "Du hast zusammengezählt. Das Wasser sinkt aber, also minus."), F(-1.25, `Du hast bei ${BR(1, 2, "−")} angefangen. Das Wasser steht aber bei ${BR(1, 2)}, über der 0.`), F(1, "Du hast oben und unten einzeln abgezogen. Mach zuerst die Nenner gleich: Wie viele Viertel sind ein Halbes?"), F(-1, "Du hast oben und unten einzeln abgezogen. Mach zuerst die Nenner gleich: Wie viele Viertel sind ein Halbes?"), F(-.5, `Mach zuerst Viertel daraus. ${BR(1, 2)} sind zwei Viertel, nicht eins.`), F(-.75, `Du hast bei der 0 angefangen. Das Wasser steht aber bei ${BR(1, 2)}.`)],
  sonst: "Mach aus dem Halben zuerst Viertel. Dann geh drei Viertel nach unten.", hilfen: [`${BR(1, 2)} sind ${BR(2, 4)}.`, `Von ${BR(2, 4)} aus sind es bis zur 0 zwei Viertel. Ein Viertel geht es noch weiter nach unten.`, `Also ${BR(1, 4, "−")}. Tipp −1/4 oder −0,25 ein.`] });
$("a-pegel2").hidden = $("a-pegel3").hidden = true;

/* ---------- 8 Üben ---------- */
const PLAN = ["runter", "rueck", "wegnehmen"], ARTEN = ["runter", "rauf", "weiter", "rueck", "wegnehmen", "dazu", "mal", "mal", "malrueck", "geteilt", "punkt", "unterschied", "groesser"];
const zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), vz = () => Math.random() < .5 ? -1 : 1;
/* Diese Rechnungen stehen schon in der Lektion */
const SCHON = new Set(["3 − 7", "−4 + 6", "−2 − 5", "4 + (−3)", "5 − (−2)", "−4 − (−6)", "4 · (−2)", "(−1) · (−3)", "2 · (−4)", "(−1) · (−4)", "(−2) · (−4)", "(−2) · (−3)", "(−3) · (−2)", "−12 : 4", "−12 : (−4)", "−3 − 4", "6 + 4 · (−3)", "−20 : 4", "4 · (−5)", "(−5) · 4", "(−4) · (−5)", "3 · (−4)", "2 · (−3)"]);
const sauber = (alle, l) => alle.filter((f, i) => f[0] !== l && Number.isInteger(f[0]) && !alle.slice(0, i).some(g => g[0] === f[0])).map(([wert, t]) => ({ wert, text: t }));
let richtig = 0, runde = 0, akt = {}, letzte = "";
const richtung = d => d < 0 ? "links" : "rechts", viele = n => `${n} ${n === 1 ? "Schritt" : "Schritte"}`;
/* a und b sind ganze Zahlen, gerechnet wird a + b. Der Weg über die 0 in Hilfen */
function gehHilfe(a, b, l) {
  const A = Math.abs(a), B = Math.abs(b), r = richtung(b);
  if (a && l && a * l < 0) return [`Fang bei ${Z(a)} an und geh ${viele(B)} nach ${r}.`, `Bis zur 0 ${A === 1 ? "ist es 1 Schritt" : `sind es ${A} Schritte`}. Dann ${B - A === 1 ? "fehlt noch 1" : `fehlen noch ${B - A}`}.`, `Du landest bei ${Z(l)}.`];
  return [`Fang bei ${Z(a)} an und geh ${viele(B)} nach ${r}.`, l === 0 ? "Du landest genau auf der 0." : a * b > 0 ? "Du gehst weiter von der 0 weg." : "Du kommst nicht über die 0 hinweg.", `Du landest bei ${Z(l)}.`];
}
function neueAufgabe(a0) {
  if (a0 === "runter") { const a = zw(2, 7), b = a + zw(2, 7), l = a - b; return { l, q: `${a} − ${b}`, weg: [a, l], hilfen: gehHilfe(a, -b, l), ok: `Von ${a} bis 0 sind es ${a}, dann noch ${b - a} nach links: ${Z(l)}.`, sonst: `Fang bei ${a} an und geh ${b} nach links.`,
    fehler: [[-l, `Du hast ${b} − ${a} gerechnet. Du startest aber bei ${a} und gehst ${b} nach links. Auf welcher Seite der 0 landest du?`], [a + b, "Du hast zusammengezählt. Minus heißt: nach links gehen."], [-a - b, `Du hast bei ${Z(-a)} angefangen. Der Start ist aber ${a}.`]],
    vor: { l: a, frage: `Teil 1 von 2: Du startest bei ${a} und gehst ${b} nach links. Wie viele davon brauchst du bis zur 0?`, ok: `Bis zur 0 brauchst du ${a}. Den Rest von den ${b} gehst du danach noch weiter nach links.`, sonst: `Zähl nur von ${a} bis zur 0. Den Rest gehst du in Teil 2.`, hilfen: [`Eine Zahl sagt schon, wie weit sie von der 0 weg ist.`, `Von ${a} bis zur 0 sind es also ${a}.`], fehler: [[b, `${b} gehst du insgesamt. Gefragt ist nur der Weg bis zur 0.`], [b - a, `So viele bleiben nach der 0 übrig. Gefragt ist der Weg bis zur 0.`]] } }; }
  if (a0 === "rauf") { const a = -zw(2, 9), b = zw(2, 12), l = a + b; return { l, q: `${Z(a)} + ${b}`, weg: [a, l], hilfen: gehHilfe(a, b, l), ok: `Von ${Z(a)} geht es ${b} nach rechts. Du landest bei ${Z(l)}.`, sonst: `Fang bei ${Z(a)} an und geh ${b} nach rechts.`,
    fehler: [[-l, "Die Zahl stimmt. Prüf, auf welcher Seite der 0 du landest."], [a - b, "Du bist nach links gegangen. Plus heißt: nach rechts."], [b - a, `Du hast ${-a} + ${b} gerechnet. Der Start ist aber ${Z(a)}.`]] }; }
  if (a0 === "weiter") { const a = -zw(2, 9), b = zw(2, 9), l = a - b; return { l, q: `${Z(a)} − ${b}`, weg: [a, l], hilfen: gehHilfe(a, -b, l), ok: `Du startest bei ${Z(a)} und gehst noch ${b} weiter nach links: ${Z(l)}.`, sonst: `Fang bei ${Z(a)} an und geh ${b} nach links.`,
    fehler: [[-l, "„Minus und minus gibt plus“ passt hier nicht, denn es wird nicht malgenommen. Du gehst von links der 0 noch weiter nach links."], [a + b, `Du bist nach rechts gegangen. Minus ${b} heißt: nach links.`], [-a - b, `Du startest bei ${Z(a)}, nicht bei ${-a}. Dann geht es weiter nach links.`]] }; }
  if (a0 === "wegnehmen") { const a = vz() * zw(1, 9), b = zw(2, 9), l = a + b; return { l, q: `${Z(a)} − (${Z(-b)})`, weg: [a, l], wie: `${Z(a)} + ${b} = ${Z(l)}`, hilfen: [`Eine Minuszahl abziehen ist wie Schulden wegnehmen: − (${Z(-b)}) wird zu + ${b}.`, `Rechne ${Z(a)} + ${b}.`, `${Z(a)} + ${b} = ${Z(l)}.`], ok: `− (${Z(-b)}) wird zu + ${b}: ${Z(a)} + ${b} = ${Z(l)}.`, sonst: `Schreib zuerst ohne Klammer. Was wird aus − (${Z(-b)})?`,
    fehler: [[a - b, `Du hast ${Z(a)} − ${b} gerechnet. In der Klammer steht aber ${Z(-b)}, und davor ein Minus.`], [-l, "Die Zahl stimmt. Prüf das Vorzeichen."], [a < 0 ? -a + b : -a - b, "Die erste Zahl hat ihr Vorzeichen verloren oder ein falsches bekommen. Sie bleibt, wie sie ist."]] }; }
  if (a0 === "dazu") { const a = vz() * zw(1, 9), b = zw(2, 9), l = a - b; return { l, q: `${Z(a)} + (${Z(-b)})`, weg: [a, l], wie: `${Z(a)} − ${b} = ${Z(l)}`, hilfen: [`Eine Minuszahl dazu ist wie Schulden dazu: + (${Z(-b)}) wird zu − ${b}.`, `Rechne ${Z(a)} − ${b}.`, `${Z(a)} − ${b} = ${Z(l)}.`], ok: `+ (${Z(-b)}) wird zu − ${b}: ${Z(a)} − ${b} = ${Z(l)}.`, sonst: `Schreib zuerst ohne Klammer. Was wird aus + (${Z(-b)})?`,
    fehler: [[a + b, `Du hast ${Z(a)} + ${b} gerechnet. Dazu kommen aber Schulden: ${Z(-b)}.`], [-l, "Die Zahl stimmt. Prüf das Vorzeichen."]] }; }
  if (a0 === "rueck") { let a, l; do { a = -zw(2, 8); l = zw(-9, 8); } while (Math.abs(l - a) < 2 || !l); const x = l - a, s = x > 0 ? `+ ${x}` : `− ${-x}`; return { l: x, q: `${Z(a)} + ? = ${Z(l)}`, ganz: true, weg: [a, l], loes: `${Z(a)} + ${K(x)} = ${Z(l)}`, frage: `Welche Zahl gehört an die Stelle vom ?`, hilfen: [`Du startest bei ${Z(a)} und willst zu ${Z(l)}. Geht es nach links oder nach rechts?`, `Es geht ${viele(Math.abs(x))} nach ${richtung(x)}.`, x > 0 ? `Nach rechts ist plus. Die Zahl ist ${x}.` : `Nach links ist minus. Die Zahl ist ${Z(x)}.`], ok: `Von ${Z(a)} bis ${Z(l)} geht es ${viele(Math.abs(x))} nach ${richtung(x)}. Die Zahl ist ${Z(x)}. Probe: ${Z(a)} ${s} = ${Z(l)}.`, sonst: `Mach die Probe: Setz deine Zahl ein. Kommt ${Z(l)} heraus?`,
    fehler: [[-x, "Die Zahl der Schritte stimmt. In welche Richtung gehst du? Rechts ist plus, links ist minus."], [l + a, `Du hast ${Z(a)} und ${Z(l)} verrechnet. Gesucht ist der Weg von ${Z(a)} bis ${Z(l)}.`], [-(l + a), `Gesucht ist der Weg von ${Z(a)} bis ${Z(l)}. Die 0 liegt ${a * l < 0 ? "dazwischen" : "nicht dazwischen"}.`]] }; }
  if (a0 === "mal") { let a = zw(2, 9), b = zw(2, 9); const [s, t] = wuerfel([[1, -1], [-1, 1], [-1, -1], [-1, -1]]); a *= s; b *= t; const l = a * b, A = Math.abs(a), B = Math.abs(b); return { l, q: `${K(a)} · ${K(b)}`, wie: s === t ? "minus mal minus = plus" : `${s < 0 ? "minus" : "plus"} mal ${t < 0 ? "minus" : "plus"} = minus`, hilfen: [`Zuerst ohne Vorzeichen: ${A} · ${B} = ${A * B}.`, s === t ? "Beide Vorzeichen sind gleich. Also ist das Ergebnis plus." : "Die Vorzeichen sind verschieden. Also ist das Ergebnis minus.", `Das ergibt ${Z(l)}.`], ok: `${A} · ${B} = ${A * B}. ${s === t ? "Gleiche Vorzeichen, also plus" : "Verschiedene Vorzeichen, also minus"}: ${Z(l)}.`, sonst: `Rechne zuerst ${A} · ${B} ohne Vorzeichen. Dann bestimm das Vorzeichen.`,
    fehler: [[-l, s === t ? "Die Zahl stimmt. Prüf das Vorzeichen: Hier werden zwei Minuszahlen malgenommen." : "Die Zahl stimmt. Prüf das Vorzeichen: Nur eine der beiden Zahlen ist minus."], [a + b, "Du hast zusammengezählt. Hier steht ein Malzeichen."]] }; }
  if (a0 === "malrueck") { const b = -zw(2, 9), x = vz() * zw(2, 9), l = x * b; return { l: x, q: `? · (${Z(b)}) = ${Z(l)}`, ganz: true, loes: `${K(x)} · (${Z(b)}) = ${Z(l)}`, frage: "Welche Zahl gehört an die Stelle vom ?", hilfen: [`Ohne Vorzeichen: ${Math.abs(x)} · ${-b} = ${Math.abs(l)}.`, l > 0 ? "Das Ergebnis ist plus. Also haben beide Zahlen dasselbe Vorzeichen." : "Das Ergebnis ist minus. Also haben die beiden Zahlen verschiedene Vorzeichen.", `Die Zahl ist ${Z(x)}.`], ok: `Die Probe: ${K(x)} · (${Z(b)}) = ${Z(l)}. ${l > 0 ? "Gleiche Vorzeichen ergeben plus." : "Verschiedene Vorzeichen ergeben minus."}`, sonst: `Mach die Probe: Nimm deine Zahl mal ${Z(b)}. Kommt ${Z(l)} heraus?`, fehler: [[-x, `Die Probe: ${K(-x)} · (${Z(b)}) = ${Z(-l)}. Es soll aber ${Z(l)} herauskommen.`], [l - b, `Du hast ${Z(l)} minus ${Z(b)} gerechnet. Hier steht aber ein Malzeichen.`]] }; }
  if (a0 === "geteilt") { let b = zw(2, 9), x = zw(2, 9); const [s, t] = wuerfel([[-1, 1], [1, -1], [-1, -1]]), g = s * b * x; b *= t; const l = g / b; return { l, q: `${Z(g)} : ${K(b)}`, probe: `Probe: ${K(l)} · ${K(b)} = ${Z(g)}`, hilfen: [`Zuerst ohne Vorzeichen: ${Math.abs(g)} : ${Math.abs(b)} = ${x}.`, s === t ? "Beide Vorzeichen sind gleich. Also ist das Ergebnis plus." : "Die Vorzeichen sind verschieden. Also ist das Ergebnis minus.", `Das ergibt ${Z(l)}.`], ok: `${Math.abs(g)} : ${Math.abs(b)} = ${x}. ${s === t ? "Gleiche Vorzeichen, also plus" : "Verschiedene Vorzeichen, also minus"}: ${Z(l)}.`, sonst: "Rechne zuerst ohne Vorzeichen. Dann bestimm das Vorzeichen.", fehler: [[-l, `Die Zahl stimmt. Das Vorzeichen nicht. Die Probe: ${K(-l)} · ${K(b)} = ${Z(-g)}.`], [g * b, "Du hast malgenommen. Hier wird geteilt."], [g + b, "Hier wird geteilt, nicht zusammengezählt."], [g - b, "Hier wird geteilt, nicht abgezogen."]] }; }
  if (a0 === "punkt") { const a = zw(2, 9), b = zw(2, 6), c = -zw(2, 6), minus = Math.random() < .4, p = b * c, l = minus ? a - p : a + p; return { l, q: `${a} ${minus ? "−" : "+"} ${b} · (${Z(c)})`, wie: minus ? `${a} + ${-p} = ${Z(l)}` : `${a} − ${-p} = ${Z(l)}`, hilfen: [`Mal kommt zuerst: ${b} · (${Z(c)}) = ${Z(p)}.`, minus ? `${a} − (${Z(p)}) ist dasselbe wie ${a} + ${-p}.` : `${a} + (${Z(p)}) ist dasselbe wie ${a} − ${-p}.`, `Das ergibt ${Z(l)}.`], ok: `Zuerst ${b} · (${Z(c)}) = ${Z(p)}. Dann ${a} ${minus ? "+" : "−"} ${-p} = ${Z(l)}.`, sonst: `Mal kommt zuerst: ${b} · (${Z(c)}).`,
    fehler: [[(minus ? a - b : a + b) * c, `Du hast zuerst ${a} ${minus ? "−" : "+"} ${b} gerechnet. Mal kommt aber zuerst.`], [minus ? a + p : a - p, minus ? `${b} · (${Z(c)}) ist minus, und davor steht noch ein Minus. Was wird aus − (${Z(p)})?` : `Welches Vorzeichen hat ${b} · (${Z(c)})?`], [p, `Das ist erst ${b} · (${Z(c)}). Die ${a} fehlt noch.`], [-l, "Die Zahl stimmt. Prüf das Vorzeichen."]] }; }
  if (a0 === "unterschied") { const a = -zw(2, 12), b = zw(2, 12), l = b - a; return { l, q: `${Z(a)} °C, dann ${b} °C`, text: true, mass: [a, b], wie: `${-a} + ${b} = ${l}`, einheit: "Grad", frage: `Morgens sind es ${Z(a)} °C, mittags ${b} °C. Um wie viel Grad ist es mittags wärmer?`, hilfen: [`Von ${Z(a)} bis 0 sind es ${-a} Grad.`, `Von 0 bis ${b} sind es noch ${b} Grad.`, `${-a} + ${b} = ${l}.`], ok: `Bis zur 0 sind es ${-a} Grad, dann noch ${b}: zusammen ${l} Grad.`, sonst: `Geh von ${Z(a)} zuerst bis zur 0, dann weiter bis ${b}.`, fehler: [[Math.abs(a + b), "Die beiden Temperaturen liegen auf verschiedenen Seiten der 0. Zähl den Weg bis zur 0 und den Weg danach zusammen."], [-Math.abs(a + b), `Du hast die Temperaturen verrechnet. Gefragt ist der Weg von ${Z(a)} bis ${b}.`], [-l, "Die Zahl stimmt. Mit Minus hieße es aber: Es ist kälter geworden."]] }; }
  const kleinste = Math.random() < .4, a = -zw(6, 12), b = -zw(1, 5), n = vz() < 0 ? [a, b] : [b, a], l = kleinste ? a : b; return { l, q: `${Z(n[0])} oder ${Z(n[1])}?`, text: true, mass: [a, b], nurMarken: true, wie: `${Z(a)} < ${Z(b)}`, frage: `Welche Zahl ist ${kleinste ? "kleiner" : "größer"}? Tipp diese Zahl ein.`, hilfen: [`Beide sind Minuszahlen. Denk sie dir auf der Zahlengeraden links von der 0.`, `${Z(a)} liegt weiter links als ${Z(b)}. Weiter links ist kleiner.`, `Also ist ${Z(l)} ${kleinste ? "kleiner" : "größer"}.`], ok: `${Z(a)} liegt weiter links als ${Z(b)}. Also ist ${Z(l)} ${kleinste ? "kleiner" : "größer"}.`, sonst: `Tipp eine der beiden Zahlen ein: ${Z(a)} oder ${Z(b)}. Denk an das Minus.`, fehler: [[kleinste ? b : a, `Denk an Temperaturen: Ist ${Z(kleinste ? b : a)} °C kälter oder wärmer als ${Z(l)} °C?`], [-a, "Vergiss das Minus nicht."], [-b, "Vergiss das Minus nicht."]] };
}
/* Offen steht nur die Rechnung da. Nach der Antwort zeigt die Zahlengerade den Weg. */
function uebBild(a, geloest = false) {
  const add = leeren($("b-ueben"), 280), voll = a.text || a.ganz ? a.q : a.q + " = ?", s = geloest && !a.text ? a.loes || `${a.q} = ${Z(a.l)}` : voll, g = Math.min(80, 1150 / s.length);
  if (!geloest) return void (rechnung(add, 360, 140, s, g));
  rechnung(add, 360, 50, s, Math.min(64, g)); const w = a.weg || a.mass, wort = a.wie || a.probe;
  if (!w) return void (wort && text(add, 360, 160, wort, Math.min(44, 1150 / wort.length)));
  if (wort) rechnung(add, 360, 112, wort, 42);
  const von = Math.min(...w, 0) - 1, bis = Math.max(...w, 0) + 1, X = strahl(add, 212, { von, bis, namen: [0, ...w].filter((n, i, l) => l.indexOf(n) === i && (n || l.every((m, j) => !j || Math.abs(m) > .06 * (bis - von)))) });
  if (a.nurMarken) { marke(add, X(w[0]), 212, a.l === w[0] ? LILA : KALT, 13); marke(add, X(w[1]), 212, a.l === w[1] ? LILA : KALT, 13); return; }
  if (a.mass) { klammerMass(add, X(w[0]), X(w[1]), 172, LILA); marke(add, X(w[0]), 212, KALT, 12); marke(add, X(w[1]), 212, WARM, 12); return; }
  spruenge(add, X, 212, w[0], w[1]); marke(add, X(w[0]), 212, farbe(w[0]), 11); marke(add, X(w[1]), 212);
}
/* Schritt 1: oben die ganze Aufgabe, darunter die Zahlengerade mit der Strecke, nach der gefragt ist */
function schrittBild(a) { const add = leeren($("b-ueben"), 280), [s] = a.weg; rechnung(add, 360, 46, a.q + " = ?", 60); const X = strahl(add, 212, { von: -8, bis: 8, namen: [0, s] }); klammerMass(add, X(0), X(s), 164, LILA); text(add, X(s / 2), 132, "Wie viele?", 34, "t-z"); marke(add, X(s), 212, WARM, 13); $("b-ueben").setAttribute("aria-label", `${a.q}. Wie weit ist es von ${s} bis zur 0?`); }
function ueben() {
  const a0 = PLAN[runde] || wuerfel(ARTEN), gefuehrt = runde === 0; let a; runde++;
  do a = neueAufgabe(a0); while (a.q === letzte || SCHON.has(a.q));
  letzte = a.q; $("ueb-gegeben").textContent = ""; $("ueb-neu").classList.remove("haupt");
  const zaehlen = verraten => {
    uebBild(a, true); $("b-ueben").setAttribute("aria-label", a.loes || (a.text ? a.wie : `${a.q} = ${Z(a.l)}`));
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  };
  const ganz = (schritt = "") => { uebBild(a); $("b-ueben").setAttribute("aria-label", a.q); akt = { l: a.l, q: a.q, fehler: sauber(a.fehler, a.l) }; rechne($("a-ueben"), { frage: schritt + (a.frage || `Wie viel ist ${a.q}?`), einheit: a.einheit || "", offen: true, wert: a.l, ok: a.ok, hilfen: a.hilfen, fehler: akt.fehler, sonst: a.sonst, dann: (v, stufe) => zaehlen(stufe >= a.hilfen.length) }); };
  if (!gefuehrt) return ganz();
  const v = a.vor; akt = { l: v.l, q: "vor " + a.q, fehler: sauber(v.fehler, v.l) }; schrittBild(a);
  rechne($("a-ueben"), { ...v, einheit: "", offen: true, wert: v.l, auch: a.l, fehler: akt.fehler, dann: () => {
    if (lies($("a-ueben").querySelector("input").value) !== v.l) { $("a-ueben").querySelector(".antwort").innerHTML = `<p><strong>Richtig.</strong> Das ist schon das Ergebnis der ganzen Aufgabe. ${N(a.ok)}</p>`; return zaehlen(false); }
    $("ueb-gegeben").innerHTML = `<strong>Richtig.</strong> ${N(v.ok)}`; ganz("Teil 2 von 2: "); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("b-ueben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => akt.l; // für tools/pruefen.mjs
window.pruefFehler = () => akt; // typische Irrwege der offenen Übungsaufgabe

/* ---------- 9 Erwisch ihn ---------- */
/* Haus mit dem Weg vom Aufzug. wo: Kabine, teil 1: Wo stieg er ein? teil 2: Wie weit hinauf? */
function hausBild(id, { teil, wo = -6, zeit = null, los = false, da = false }) {
  const svg = $(id); svg.classList.add("haus"); svg.setAttribute("viewBox", `0 0 ${HAUSB} ${teil === 1 && zeit === null ? 570 : 480}`); svg.replaceChildren(); const add = e => (svg.append(e), e); haus(add, { kabine: wo });
  const t = (x, y, s, kl = "", g = 30) => { const e = text(add, x, y, s, g, kl, "start"); e.style.stroke = y < 250 ? "#cdeafc" : "#c9ad8c"; return e; };
  if (teil === 1) { add(el("path", { d: "M212 268V356m-13 -15l13 15l13 -15", fill: "none", stroke: KALT, "stroke-width": 6, "stroke-linecap": "round", "stroke-linejoin": "round" })); t(236, 292, "2 Stockwerke"); t(236, 328, "pro Minute nach unten"); t(212, 226, "Bei 0 merkt er es."); t(212, stock(-6), "Hier sucht er.");
    if (zeit === null) { t(212, 50, "Eingestiegen ist er"); t(212, 88, "3 Minuten, bevor er"); t(212, 126, "bei 0 war."); taschenfrage(add); } else for (let i = 1; i <= zeit; i++) t(212, stock(2 * i), `${i} ${i > 1 ? "Minuten" : "Minute"} vorher: ${2 * i}`, i === 3 ? "t-z" : ""); if (zeit === 3) tasche(add, 556, stock(6) + 19, .58); return; }
  tasche(add, 226, stock(6) + 17, .55); t(268, stock(6), "Hier steht die Tasche."); if (!los) t(212, stock(-6), "Hier steht er.");
  if (!los) { add(el("path", { d: `M200 ${stock(6) + 34}h20V${stock(-6) - 20}h-20`, fill: "none", stroke: LILA, "stroke-width": 5 })); t(240, 192, "Wie viele", "t-z", 34); t(240, 232, "Stockwerke?", "t-z", 34); }
  else { const b = Math.min(wo, 0), y = (a, c, s, f) => { add(el("path", { d: `M212 ${stock(a)}V${stock(c) + 6}`, fill: "none", stroke: f, "stroke-width": 9, "stroke-linecap": "round" })); if (s) t(236, (stock(a) + stock(c)) / 2 + 10, s, f === KALT ? "t-gross" : "t-klein", 32); }; if (b > -6) y(-6, b, b === 0 ? "6 bis zur 0" : "", KALT); if (wo > .3) y(0, Math.min(wo, 5.2), da ? "noch 6" : "", WARM); if (da) t(236, stock(-4.6), "6 + 6 = 12", "t-z", 40); }
}
hausBild("b-erw1", { teil: 1 }); $("b-erw1").setAttribute("aria-label", "Haus mit Stockwerken von −6 bis 6. Der Aufzug fährt 2 Stockwerke pro Minute nach unten. Bei Stockwerk 0 merkt der Professor, dass die Tasche fehlt. Eingestiegen ist er 3 Minuten, bevor er bei 0 war. In welchem Stockwerk steht die Tasche?");
hausBild("b-erw2", { teil: 1 }); $("b-erw2").setAttribute("aria-label", $("b-erw1").getAttribute("aria-label"));
erwisch([["2 Stockwerke pro Minute nach unten schreibe ich als −2.", "Diese Zeile stimmt. Nach unten ist minus."], ["3 Minuten, bevor ich bei 0 war, schreibe ich als −3.", "Diese Zeile stimmt. Was vorbei ist, zählen wir minus."], ["(−3) · (−2) = −6", null], ["Die Tasche steht im Stockwerk −6.", "Das Stockwerk ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]].map(([a, b]) => [N(a), b]), { tipp: "Der Aufzug fährt nach unten. War er 3 Minuten, bevor er bei 0 war, höher oder tiefer als 0?", ok: "Minus mal minus wird plus: (−3) · (−2) = 6. Es passt auch zum Aufzug: Er fährt nach unten, also war er vorher weiter oben." });
waehle($("a-erw0"), { frage: "Schritt 1 von 3: Mit welcher Rechnung findest du das Stockwerk mit der Tasche?", weiter: true, dann: () => vorab("a-erw0", "a-erw1"), antworten: [
  ["3 · (−2)", false, "So findest du, wo der Aufzug 3 Minuten nach der 0 ist. Eingestiegen ist der Professor aber vorher."], ["(−3) + (−2)", false, "Minuten und Stockwerke darfst du nicht zusammenzählen. In jeder der 3 Minuten sind es 2 Stockwerke."], ["(−3) · (−2)", true, "3 Minuten vor der 0 sind −3. Pro Minute nach unten sind es −2."]] });
rechne($("a-erw1"), { frage: "Schritt 2 von 3: In welchem Stockwerk steht die Tasche? (−3) · (−2) = ?", wert: 6, offen: true, ok: "(−3) · (−2) = 6. 1 Minute, bevor er bei 0 war, war der Aufzug bei 2. 2 Minuten vorher war er bei 4, 3 Minuten vorher bei 6.",
  dann: () => { laeuft("b-erw2", 2600, t => hausBild("b-erw2", { teil: 1, zeit: Math.min(3, Math.floor(Math.max(0, t) / 750)) }), "1 Minute vor der 0 war der Aufzug bei 2, 2 Minuten vorher bei 4, 3 Minuten vorher bei 6. Dort steht die Tasche.", 93)(); const w = document.createElement("button"); w.type = "button"; w.className = "haupt"; w.textContent = "Zu Schritt 3"; w.onclick = () => { laeufe.set($("b-erw2"), -1); $("b-erw2").closest(".rahmen").querySelector(".ecke")?.remove(); hausBild("b-erw2", { teil: 2 }); $("b-erw2").setAttribute("aria-label", "Der Professor steht im Stockwerk −6, die Tasche im Stockwerk 6. Wie viele Stockwerke muss er hinauf?"); $("a-erw1").hidden = true; naechster($("a-erw2")); }; $("a-erw1").querySelector(".antwort").append(w); },
  fehler: [F(-6, "Dort war der Professor schon. Der Aufzug fährt nach unten. War er vor der 0 höher oder tiefer?"), F(-5, "Du hast −3 und −2 zusammengezählt. Pro Minute sind es 2 Stockwerke, und das 3 Minuten lang."), F(5, "Pro Minute sind es 2 Stockwerke, und das 3 Minuten lang. Also mal."), F(1, "Hier wird malgenommen: 3 Minuten mit je 2 Stockwerken."), F(-1, "Hier wird malgenommen: 3 Minuten mit je 2 Stockwerken.")], sonst: "Geh in Gedanken zurück: Wo war der Aufzug 1 Minute, bevor er bei 0 war? Und 2 Minuten vorher?", hilfen: ["Der Aufzug fährt nach unten. 1 Minute, bevor er bei 0 war, war er also 2 Stockwerke höher: bei 2.", "2 Minuten vorher war er bei 4.", "3 Minuten vorher war er bei 6. Minus mal minus wird plus: (−3) · (−2) = 6."] });
rechne($("a-erw2"), { frage: "Schritt 3 von 3: Der Professor steht im Stockwerk −6. Die Tasche steht im Stockwerk 6. Wie viele Stockwerke muss er hinauf?", einheit: "Stockwerke", wert: 12, dann: laeuft("b-erw2", 3600, t => { const u = weich(t, 300, 2800); hausBild("b-erw2", { teil: 2, los: true, wo: -6 + 12 * u, da: u === 1 }); }, "Der Aufzug fährt von −6 bis 0 und weiter bis 6. Das sind 12 Stockwerke.", 93), ok: "Bis zur 0 sind es 6 Stockwerke, dann noch einmal 6. Als Rechnung: 6 − (−6) = 6 + 6 = 12.",
  fehler: [F(0, "Du hast −6 und 6 zusammengezählt. Gefragt ist, wie weit der Weg von −6 bis 6 ist."), F(6, "Damit ist er erst bei Stockwerk 0."), F(-12, "Die 12 stimmt. Gefragt ist, wie viele Stockwerke es sind. Dafür brauchst du kein Minus."), F(13, "Zähl die Schritte zwischen den Stockwerken, nicht die Stockwerke selbst."), F(11, "Zähl noch einmal: zuerst von −6 bis 0, dann von 0 bis 6.")], sonst: "Zähl zuerst von −6 bis 0, dann von 0 bis 6.", hilfen: ["Von −6 bis 0 sind es 6 Stockwerke.", "Von 0 bis 6 sind es noch einmal 6.", "6 + 6 = 12."] });
$("a-erw1").hidden = $("a-erw2").hidden = true;

beimZeigen.ende = () => { const o = $("schaetzung"); if (tipp && o) o.textContent = `Geschätzt hattest du: ${tipp}.`; };
{ const svg = $("szene-ende").appendChild(el("svg", { class: "haus", viewBox: `0 0 ${HAUSB} 480`, role: "img", "aria-label": "Professor Daumen steht im Stockwerk 6 neben seiner Tasche, auf dem Kopf ein gelbes Entchen. Im Stockwerk −6 ist jetzt niemand mehr." })), add = e => (svg.append(e), e);
  haus(add, { kabine: 6 }); add(el("path", { d: `M174 ${stock(6)}H206`, stroke: "#24221f", "stroke-width": 3 })); add(el("rect", { x: 206, y: 14, width: 380, height: 216, fill: "#fff4d9", stroke: "#24221f", "stroke-width": 4 })); add(el("rect", { x: 208, y: 208, width: 376, height: 20, fill: "#b98a5a" })); profFigur(add, 330, 210, .98, 0, -1, "stolz"); add(FILM.ente(327, 62, 1.5)); tasche(add, 424, 210, 1.1, false);
  add(el("path", { d: `M174 ${stock(-6)}H206`, stroke: "#24221f", "stroke-width": 3 })); keller(add, 206, 290, 380, 176); add(el("rect", { x: 206, y: 290, width: 380, height: 176, fill: "none", stroke: "#24221f", "stroke-width": 4 }));
  const e = text(add, 226, 44, "6", 38, "", "start"), f = text(add, 566, 318, "−6", 38, "", "end"); e.style.cssText += ";stroke:#fff4d9;fill:#b84a00"; f.style.cssText += ";stroke:none;fill:#fff";
  $("blase-ende").textContent = "Professor Daumen: „Die Tasche habe ich. Das Entchen habe ich auch behalten.“"; $("blase-ende").hidden = false; }
starten();
